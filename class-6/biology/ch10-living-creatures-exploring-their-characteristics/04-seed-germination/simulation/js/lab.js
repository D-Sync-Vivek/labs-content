/* Seed germination and the conditions it needs lab. Needs three.js r128 (three.min.js). Includes three.js r128 example add-ons (MIT). */
/* ===== lib/OrbitControls ===== */
( function () {

	// Unlike TrackballControls, it maintains the "up" direction object.up (+Y by default).
	//
	//    Orbit - left mouse / touch: one-finger move
	//    Zoom - middle mouse, or mousewheel / touch: two-finger spread or squish
	//    Pan - right mouse, or left mouse + ctrl/meta/shiftKey, or arrow keys / touch: two-finger move

	const _changeEvent = {
		type: 'change'
	};
	const _startEvent = {
		type: 'start'
	};
	const _endEvent = {
		type: 'end'
	};

	class OrbitControls extends THREE.EventDispatcher {

		constructor( object, domElement ) {

			super();
			if ( domElement === undefined ) console.warn( 'THREE.OrbitControls: The second parameter "domElement" is now mandatory.' );
			if ( domElement === document ) console.error( 'THREE.OrbitControls: "document" should not be used as the target "domElement". Please use "renderer.domElement" instead.' );
			this.object = object;
			this.domElement = domElement; // Set to false to disable this control

			this.enabled = true; // "target" sets the location of focus, where the object orbits around

			this.target = new THREE.Vector3(); // How far you can dolly in and out ( PerspectiveCamera only )

			this.minDistance = 0;
			this.maxDistance = Infinity; // How far you can zoom in and out ( OrthographicCamera only )

			this.minZoom = 0;
			this.maxZoom = Infinity; // How far you can orbit vertically, upper and lower limits.
			// Range is 0 to Math.PI radians.

			this.minPolarAngle = 0; // radians

			this.maxPolarAngle = Math.PI; // radians
			// How far you can orbit horizontally, upper and lower limits.
			// If set, the interval [ min, max ] must be a sub-interval of [ - 2 PI, 2 PI ], with ( max - min < 2 PI )

			this.minAzimuthAngle = - Infinity; // radians

			this.maxAzimuthAngle = Infinity; // radians
			// Set to true to enable damping (inertia)
			// If damping is enabled, you must call controls.update() in your animation loop

			this.enableDamping = false;
			this.dampingFactor = 0.05; // This option actually enables dollying in and out; left as "zoom" for backwards compatibility.
			// Set to false to disable zooming

			this.enableZoom = true;
			this.zoomSpeed = 1.0; // Set to false to disable rotating

			this.enableRotate = true;
			this.rotateSpeed = 1.0; // Set to false to disable panning

			this.enablePan = true;
			this.panSpeed = 1.0;
			this.screenSpacePanning = true; // if false, pan orthogonal to world-space direction camera.up

			this.keyPanSpeed = 7.0; // pixels moved per arrow key push
			// Set to true to automatically rotate around the target
			// If auto-rotate is enabled, you must call controls.update() in your animation loop

			this.autoRotate = false;
			this.autoRotateSpeed = 2.0; // 30 seconds per orbit when fps is 60
			// The four arrow keys

			this.keys = {
				LEFT: 'ArrowLeft',
				UP: 'ArrowUp',
				RIGHT: 'ArrowRight',
				BOTTOM: 'ArrowDown'
			}; // Mouse buttons

			this.mouseButtons = {
				LEFT: THREE.MOUSE.ROTATE,
				MIDDLE: THREE.MOUSE.DOLLY,
				RIGHT: THREE.MOUSE.PAN
			}; // Touch fingers

			this.touches = {
				ONE: THREE.TOUCH.ROTATE,
				TWO: THREE.TOUCH.DOLLY_PAN
			}; // for reset

			this.target0 = this.target.clone();
			this.position0 = this.object.position.clone();
			this.zoom0 = this.object.zoom; // the target DOM element for key events

			this._domElementKeyEvents = null; //
			// public methods
			//

			this.getPolarAngle = function () {

				return spherical.phi;

			};

			this.getAzimuthalAngle = function () {

				return spherical.theta;

			};

			this.listenToKeyEvents = function ( domElement ) {

				domElement.addEventListener( 'keydown', onKeyDown );
				this._domElementKeyEvents = domElement;

			};

			this.saveState = function () {

				scope.target0.copy( scope.target );
				scope.position0.copy( scope.object.position );
				scope.zoom0 = scope.object.zoom;

			};

			this.reset = function () {

				scope.target.copy( scope.target0 );
				scope.object.position.copy( scope.position0 );
				scope.object.zoom = scope.zoom0;
				scope.object.updateProjectionMatrix();
				scope.dispatchEvent( _changeEvent );
				scope.update();
				state = STATE.NONE;

			}; // this method is exposed, but perhaps it would be better if we can make it private...


			this.update = function () {

				const offset = new THREE.Vector3(); // so camera.up is the orbit axis

				const quat = new THREE.Quaternion().setFromUnitVectors( object.up, new THREE.Vector3( 0, 1, 0 ) );
				const quatInverse = quat.clone().invert();
				const lastPosition = new THREE.Vector3();
				const lastQuaternion = new THREE.Quaternion();
				const twoPI = 2 * Math.PI;
				return function update() {

					const position = scope.object.position;
					offset.copy( position ).sub( scope.target ); // rotate offset to "y-axis-is-up" space

					offset.applyQuaternion( quat ); // angle from z-axis around y-axis

					spherical.setFromVector3( offset );

					if ( scope.autoRotate && state === STATE.NONE ) {

						rotateLeft( getAutoRotationAngle() );

					}

					if ( scope.enableDamping ) {

						spherical.theta += sphericalDelta.theta * scope.dampingFactor;
						spherical.phi += sphericalDelta.phi * scope.dampingFactor;

					} else {

						spherical.theta += sphericalDelta.theta;
						spherical.phi += sphericalDelta.phi;

					} // restrict theta to be between desired limits


					let min = scope.minAzimuthAngle;
					let max = scope.maxAzimuthAngle;

					if ( isFinite( min ) && isFinite( max ) ) {

						if ( min < - Math.PI ) min += twoPI; else if ( min > Math.PI ) min -= twoPI;
						if ( max < - Math.PI ) max += twoPI; else if ( max > Math.PI ) max -= twoPI;

						if ( min <= max ) {

							spherical.theta = Math.max( min, Math.min( max, spherical.theta ) );

						} else {

							spherical.theta = spherical.theta > ( min + max ) / 2 ? Math.max( min, spherical.theta ) : Math.min( max, spherical.theta );

						}

					} // restrict phi to be between desired limits


					spherical.phi = Math.max( scope.minPolarAngle, Math.min( scope.maxPolarAngle, spherical.phi ) );
					spherical.makeSafe();
					spherical.radius *= scale; // restrict radius to be between desired limits

					spherical.radius = Math.max( scope.minDistance, Math.min( scope.maxDistance, spherical.radius ) ); // move target to panned location

					if ( scope.enableDamping === true ) {

						scope.target.addScaledVector( panOffset, scope.dampingFactor );

					} else {

						scope.target.add( panOffset );

					}

					offset.setFromSpherical( spherical ); // rotate offset back to "camera-up-vector-is-up" space

					offset.applyQuaternion( quatInverse );
					position.copy( scope.target ).add( offset );
					scope.object.lookAt( scope.target );

					if ( scope.enableDamping === true ) {

						sphericalDelta.theta *= 1 - scope.dampingFactor;
						sphericalDelta.phi *= 1 - scope.dampingFactor;
						panOffset.multiplyScalar( 1 - scope.dampingFactor );

					} else {

						sphericalDelta.set( 0, 0, 0 );
						panOffset.set( 0, 0, 0 );

					}

					scale = 1; // update condition is:
					// min(camera displacement, camera rotation in radians)^2 > EPS
					// using small-angle approximation cos(x/2) = 1 - x^2 / 8

					if ( zoomChanged || lastPosition.distanceToSquared( scope.object.position ) > EPS || 8 * ( 1 - lastQuaternion.dot( scope.object.quaternion ) ) > EPS ) {

						scope.dispatchEvent( _changeEvent );
						lastPosition.copy( scope.object.position );
						lastQuaternion.copy( scope.object.quaternion );
						zoomChanged = false;
						return true;

					}

					return false;

				};

			}();

			this.dispose = function () {

				scope.domElement.removeEventListener( 'contextmenu', onContextMenu );
				scope.domElement.removeEventListener( 'pointerdown', onPointerDown );
				scope.domElement.removeEventListener( 'wheel', onMouseWheel );
				scope.domElement.removeEventListener( 'touchstart', onTouchStart );
				scope.domElement.removeEventListener( 'touchend', onTouchEnd );
				scope.domElement.removeEventListener( 'touchmove', onTouchMove );
				scope.domElement.ownerDocument.removeEventListener( 'pointermove', onPointerMove );
				scope.domElement.ownerDocument.removeEventListener( 'pointerup', onPointerUp );

				if ( scope._domElementKeyEvents !== null ) {

					scope._domElementKeyEvents.removeEventListener( 'keydown', onKeyDown );

				} //scope.dispatchEvent( { type: 'dispose' } ); // should this be added here?

			}; //
			// internals
			//


			const scope = this;
			const STATE = {
				NONE: - 1,
				ROTATE: 0,
				DOLLY: 1,
				PAN: 2,
				TOUCH_ROTATE: 3,
				TOUCH_PAN: 4,
				TOUCH_DOLLY_PAN: 5,
				TOUCH_DOLLY_ROTATE: 6
			};
			let state = STATE.NONE;
			const EPS = 0.000001; // current position in spherical coordinates

			const spherical = new THREE.Spherical();
			const sphericalDelta = new THREE.Spherical();
			let scale = 1;
			const panOffset = new THREE.Vector3();
			let zoomChanged = false;
			const rotateStart = new THREE.Vector2();
			const rotateEnd = new THREE.Vector2();
			const rotateDelta = new THREE.Vector2();
			const panStart = new THREE.Vector2();
			const panEnd = new THREE.Vector2();
			const panDelta = new THREE.Vector2();
			const dollyStart = new THREE.Vector2();
			const dollyEnd = new THREE.Vector2();
			const dollyDelta = new THREE.Vector2();

			function getAutoRotationAngle() {

				return 2 * Math.PI / 60 / 60 * scope.autoRotateSpeed;

			}

			function getZoomScale() {

				return Math.pow( 0.95, scope.zoomSpeed );

			}

			function rotateLeft( angle ) {

				sphericalDelta.theta -= angle;

			}

			function rotateUp( angle ) {

				sphericalDelta.phi -= angle;

			}

			const panLeft = function () {

				const v = new THREE.Vector3();
				return function panLeft( distance, objectMatrix ) {

					v.setFromMatrixColumn( objectMatrix, 0 ); // get X column of objectMatrix

					v.multiplyScalar( - distance );
					panOffset.add( v );

				};

			}();

			const panUp = function () {

				const v = new THREE.Vector3();
				return function panUp( distance, objectMatrix ) {

					if ( scope.screenSpacePanning === true ) {

						v.setFromMatrixColumn( objectMatrix, 1 );

					} else {

						v.setFromMatrixColumn( objectMatrix, 0 );
						v.crossVectors( scope.object.up, v );

					}

					v.multiplyScalar( distance );
					panOffset.add( v );

				};

			}(); // deltaX and deltaY are in pixels; right and down are positive


			const pan = function () {

				const offset = new THREE.Vector3();
				return function pan( deltaX, deltaY ) {

					const element = scope.domElement;

					if ( scope.object.isPerspectiveCamera ) {

						// perspective
						const position = scope.object.position;
						offset.copy( position ).sub( scope.target );
						let targetDistance = offset.length(); // half of the fov is center to top of screen

						targetDistance *= Math.tan( scope.object.fov / 2 * Math.PI / 180.0 ); // we use only clientHeight here so aspect ratio does not distort speed

						panLeft( 2 * deltaX * targetDistance / element.clientHeight, scope.object.matrix );
						panUp( 2 * deltaY * targetDistance / element.clientHeight, scope.object.matrix );

					} else if ( scope.object.isOrthographicCamera ) {

						// orthographic
						panLeft( deltaX * ( scope.object.right - scope.object.left ) / scope.object.zoom / element.clientWidth, scope.object.matrix );
						panUp( deltaY * ( scope.object.top - scope.object.bottom ) / scope.object.zoom / element.clientHeight, scope.object.matrix );

					} else {

						// camera neither orthographic nor perspective
						console.warn( 'WARNING: OrbitControls.js encountered an unknown camera type - pan disabled.' );
						scope.enablePan = false;

					}

				};

			}();

			function dollyOut( dollyScale ) {

				if ( scope.object.isPerspectiveCamera ) {

					scale /= dollyScale;

				} else if ( scope.object.isOrthographicCamera ) {

					scope.object.zoom = Math.max( scope.minZoom, Math.min( scope.maxZoom, scope.object.zoom * dollyScale ) );
					scope.object.updateProjectionMatrix();
					zoomChanged = true;

				} else {

					console.warn( 'WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.' );
					scope.enableZoom = false;

				}

			}

			function dollyIn( dollyScale ) {

				if ( scope.object.isPerspectiveCamera ) {

					scale *= dollyScale;

				} else if ( scope.object.isOrthographicCamera ) {

					scope.object.zoom = Math.max( scope.minZoom, Math.min( scope.maxZoom, scope.object.zoom / dollyScale ) );
					scope.object.updateProjectionMatrix();
					zoomChanged = true;

				} else {

					console.warn( 'WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.' );
					scope.enableZoom = false;

				}

			} //
			// event callbacks - update the object state
			//


			function handleMouseDownRotate( event ) {

				rotateStart.set( event.clientX, event.clientY );

			}

			function handleMouseDownDolly( event ) {

				dollyStart.set( event.clientX, event.clientY );

			}

			function handleMouseDownPan( event ) {

				panStart.set( event.clientX, event.clientY );

			}

			function handleMouseMoveRotate( event ) {

				rotateEnd.set( event.clientX, event.clientY );
				rotateDelta.subVectors( rotateEnd, rotateStart ).multiplyScalar( scope.rotateSpeed );
				const element = scope.domElement;
				rotateLeft( 2 * Math.PI * rotateDelta.x / element.clientHeight ); // yes, height

				rotateUp( 2 * Math.PI * rotateDelta.y / element.clientHeight );
				rotateStart.copy( rotateEnd );
				scope.update();

			}

			function handleMouseMoveDolly( event ) {

				dollyEnd.set( event.clientX, event.clientY );
				dollyDelta.subVectors( dollyEnd, dollyStart );

				if ( dollyDelta.y > 0 ) {

					dollyOut( getZoomScale() );

				} else if ( dollyDelta.y < 0 ) {

					dollyIn( getZoomScale() );

				}

				dollyStart.copy( dollyEnd );
				scope.update();

			}

			function handleMouseMovePan( event ) {

				panEnd.set( event.clientX, event.clientY );
				panDelta.subVectors( panEnd, panStart ).multiplyScalar( scope.panSpeed );
				pan( panDelta.x, panDelta.y );
				panStart.copy( panEnd );
				scope.update();

			}

			function handleMouseUp( ) { // no-op
			}

			function handleMouseWheel( event ) {

				if ( event.deltaY < 0 ) {

					dollyIn( getZoomScale() );

				} else if ( event.deltaY > 0 ) {

					dollyOut( getZoomScale() );

				}

				scope.update();

			}

			function handleKeyDown( event ) {

				let needsUpdate = false;

				switch ( event.code ) {

					case scope.keys.UP:
						pan( 0, scope.keyPanSpeed );
						needsUpdate = true;
						break;

					case scope.keys.BOTTOM:
						pan( 0, - scope.keyPanSpeed );
						needsUpdate = true;
						break;

					case scope.keys.LEFT:
						pan( scope.keyPanSpeed, 0 );
						needsUpdate = true;
						break;

					case scope.keys.RIGHT:
						pan( - scope.keyPanSpeed, 0 );
						needsUpdate = true;
						break;

				}

				if ( needsUpdate ) {

					// prevent the browser from scrolling on cursor keys
					event.preventDefault();
					scope.update();

				}

			}

			function handleTouchStartRotate( event ) {

				if ( event.touches.length == 1 ) {

					rotateStart.set( event.touches[ 0 ].pageX, event.touches[ 0 ].pageY );

				} else {

					const x = 0.5 * ( event.touches[ 0 ].pageX + event.touches[ 1 ].pageX );
					const y = 0.5 * ( event.touches[ 0 ].pageY + event.touches[ 1 ].pageY );
					rotateStart.set( x, y );

				}

			}

			function handleTouchStartPan( event ) {

				if ( event.touches.length == 1 ) {

					panStart.set( event.touches[ 0 ].pageX, event.touches[ 0 ].pageY );

				} else {

					const x = 0.5 * ( event.touches[ 0 ].pageX + event.touches[ 1 ].pageX );
					const y = 0.5 * ( event.touches[ 0 ].pageY + event.touches[ 1 ].pageY );
					panStart.set( x, y );

				}

			}

			function handleTouchStartDolly( event ) {

				const dx = event.touches[ 0 ].pageX - event.touches[ 1 ].pageX;
				const dy = event.touches[ 0 ].pageY - event.touches[ 1 ].pageY;
				const distance = Math.sqrt( dx * dx + dy * dy );
				dollyStart.set( 0, distance );

			}

			function handleTouchStartDollyPan( event ) {

				if ( scope.enableZoom ) handleTouchStartDolly( event );
				if ( scope.enablePan ) handleTouchStartPan( event );

			}

			function handleTouchStartDollyRotate( event ) {

				if ( scope.enableZoom ) handleTouchStartDolly( event );
				if ( scope.enableRotate ) handleTouchStartRotate( event );

			}

			function handleTouchMoveRotate( event ) {

				if ( event.touches.length == 1 ) {

					rotateEnd.set( event.touches[ 0 ].pageX, event.touches[ 0 ].pageY );

				} else {

					const x = 0.5 * ( event.touches[ 0 ].pageX + event.touches[ 1 ].pageX );
					const y = 0.5 * ( event.touches[ 0 ].pageY + event.touches[ 1 ].pageY );
					rotateEnd.set( x, y );

				}

				rotateDelta.subVectors( rotateEnd, rotateStart ).multiplyScalar( scope.rotateSpeed );
				const element = scope.domElement;
				rotateLeft( 2 * Math.PI * rotateDelta.x / element.clientHeight ); // yes, height

				rotateUp( 2 * Math.PI * rotateDelta.y / element.clientHeight );
				rotateStart.copy( rotateEnd );

			}

			function handleTouchMovePan( event ) {

				if ( event.touches.length == 1 ) {

					panEnd.set( event.touches[ 0 ].pageX, event.touches[ 0 ].pageY );

				} else {

					const x = 0.5 * ( event.touches[ 0 ].pageX + event.touches[ 1 ].pageX );
					const y = 0.5 * ( event.touches[ 0 ].pageY + event.touches[ 1 ].pageY );
					panEnd.set( x, y );

				}

				panDelta.subVectors( panEnd, panStart ).multiplyScalar( scope.panSpeed );
				pan( panDelta.x, panDelta.y );
				panStart.copy( panEnd );

			}

			function handleTouchMoveDolly( event ) {

				const dx = event.touches[ 0 ].pageX - event.touches[ 1 ].pageX;
				const dy = event.touches[ 0 ].pageY - event.touches[ 1 ].pageY;
				const distance = Math.sqrt( dx * dx + dy * dy );
				dollyEnd.set( 0, distance );
				dollyDelta.set( 0, Math.pow( dollyEnd.y / dollyStart.y, scope.zoomSpeed ) );
				dollyOut( dollyDelta.y );
				dollyStart.copy( dollyEnd );

			}

			function handleTouchMoveDollyPan( event ) {

				if ( scope.enableZoom ) handleTouchMoveDolly( event );
				if ( scope.enablePan ) handleTouchMovePan( event );

			}

			function handleTouchMoveDollyRotate( event ) {

				if ( scope.enableZoom ) handleTouchMoveDolly( event );
				if ( scope.enableRotate ) handleTouchMoveRotate( event );

			}

			function handleTouchEnd( ) { // no-op
			} //
			// event handlers - FSM: listen for events and reset state
			//


			function onPointerDown( event ) {

				if ( scope.enabled === false ) return;

				switch ( event.pointerType ) {

					case 'mouse':
					case 'pen':
						onMouseDown( event );
						break;
        // TODO touch

				}

			}

			function onPointerMove( event ) {

				if ( scope.enabled === false ) return;

				switch ( event.pointerType ) {

					case 'mouse':
					case 'pen':
						onMouseMove( event );
						break;
        // TODO touch

				}

			}

			function onPointerUp( event ) {

				switch ( event.pointerType ) {

					case 'mouse':
					case 'pen':
						onMouseUp( event );
						break;
        // TODO touch

				}

			}

			function onMouseDown( event ) {

				// Prevent the browser from scrolling.
				event.preventDefault(); // Manually set the focus since calling preventDefault above
				// prevents the browser from setting it automatically.

				scope.domElement.focus ? scope.domElement.focus() : window.focus();
				let mouseAction;

				switch ( event.button ) {

					case 0:
						mouseAction = scope.mouseButtons.LEFT;
						break;

					case 1:
						mouseAction = scope.mouseButtons.MIDDLE;
						break;

					case 2:
						mouseAction = scope.mouseButtons.RIGHT;
						break;

					default:
						mouseAction = - 1;

				}

				switch ( mouseAction ) {

					case THREE.MOUSE.DOLLY:
						if ( scope.enableZoom === false ) return;
						handleMouseDownDolly( event );
						state = STATE.DOLLY;
						break;

					case THREE.MOUSE.ROTATE:
						if ( event.ctrlKey || event.metaKey || event.shiftKey ) {

							if ( scope.enablePan === false ) return;
							handleMouseDownPan( event );
							state = STATE.PAN;

						} else {

							if ( scope.enableRotate === false ) return;
							handleMouseDownRotate( event );
							state = STATE.ROTATE;

						}

						break;

					case THREE.MOUSE.PAN:
						if ( event.ctrlKey || event.metaKey || event.shiftKey ) {

							if ( scope.enableRotate === false ) return;
							handleMouseDownRotate( event );
							state = STATE.ROTATE;

						} else {

							if ( scope.enablePan === false ) return;
							handleMouseDownPan( event );
							state = STATE.PAN;

						}

						break;

					default:
						state = STATE.NONE;

				}

				if ( state !== STATE.NONE ) {

					scope.domElement.ownerDocument.addEventListener( 'pointermove', onPointerMove );
					scope.domElement.ownerDocument.addEventListener( 'pointerup', onPointerUp );
					scope.dispatchEvent( _startEvent );

				}

			}

			function onMouseMove( event ) {

				if ( scope.enabled === false ) return;
				event.preventDefault();

				switch ( state ) {

					case STATE.ROTATE:
						if ( scope.enableRotate === false ) return;
						handleMouseMoveRotate( event );
						break;

					case STATE.DOLLY:
						if ( scope.enableZoom === false ) return;
						handleMouseMoveDolly( event );
						break;

					case STATE.PAN:
						if ( scope.enablePan === false ) return;
						handleMouseMovePan( event );
						break;

				}

			}

			function onMouseUp( event ) {

				scope.domElement.ownerDocument.removeEventListener( 'pointermove', onPointerMove );
				scope.domElement.ownerDocument.removeEventListener( 'pointerup', onPointerUp );
				if ( scope.enabled === false ) return;
				handleMouseUp( event );
				scope.dispatchEvent( _endEvent );
				state = STATE.NONE;

			}

			function onMouseWheel( event ) {

				if ( scope.enabled === false || scope.enableZoom === false || state !== STATE.NONE && state !== STATE.ROTATE ) return;
				event.preventDefault();
				scope.dispatchEvent( _startEvent );
				handleMouseWheel( event );
				scope.dispatchEvent( _endEvent );

			}

			function onKeyDown( event ) {

				if ( scope.enabled === false || scope.enablePan === false ) return;
				handleKeyDown( event );

			}

			function onTouchStart( event ) {

				if ( scope.enabled === false ) return;
				event.preventDefault(); // prevent scrolling

				switch ( event.touches.length ) {

					case 1:
						switch ( scope.touches.ONE ) {

							case THREE.TOUCH.ROTATE:
								if ( scope.enableRotate === false ) return;
								handleTouchStartRotate( event );
								state = STATE.TOUCH_ROTATE;
								break;

							case THREE.TOUCH.PAN:
								if ( scope.enablePan === false ) return;
								handleTouchStartPan( event );
								state = STATE.TOUCH_PAN;
								break;

							default:
								state = STATE.NONE;

						}

						break;

					case 2:
						switch ( scope.touches.TWO ) {

							case THREE.TOUCH.DOLLY_PAN:
								if ( scope.enableZoom === false && scope.enablePan === false ) return;
								handleTouchStartDollyPan( event );
								state = STATE.TOUCH_DOLLY_PAN;
								break;

							case THREE.TOUCH.DOLLY_ROTATE:
								if ( scope.enableZoom === false && scope.enableRotate === false ) return;
								handleTouchStartDollyRotate( event );
								state = STATE.TOUCH_DOLLY_ROTATE;
								break;

							default:
								state = STATE.NONE;

						}

						break;

					default:
						state = STATE.NONE;

				}

				if ( state !== STATE.NONE ) {

					scope.dispatchEvent( _startEvent );

				}

			}

			function onTouchMove( event ) {

				if ( scope.enabled === false ) return;
				event.preventDefault(); // prevent scrolling

				switch ( state ) {

					case STATE.TOUCH_ROTATE:
						if ( scope.enableRotate === false ) return;
						handleTouchMoveRotate( event );
						scope.update();
						break;

					case STATE.TOUCH_PAN:
						if ( scope.enablePan === false ) return;
						handleTouchMovePan( event );
						scope.update();
						break;

					case STATE.TOUCH_DOLLY_PAN:
						if ( scope.enableZoom === false && scope.enablePan === false ) return;
						handleTouchMoveDollyPan( event );
						scope.update();
						break;

					case STATE.TOUCH_DOLLY_ROTATE:
						if ( scope.enableZoom === false && scope.enableRotate === false ) return;
						handleTouchMoveDollyRotate( event );
						scope.update();
						break;

					default:
						state = STATE.NONE;

				}

			}

			function onTouchEnd( event ) {

				if ( scope.enabled === false ) return;
				handleTouchEnd( event );
				scope.dispatchEvent( _endEvent );
				state = STATE.NONE;

			}

			function onContextMenu( event ) {

				if ( scope.enabled === false ) return;
				event.preventDefault();

			} //


			scope.domElement.addEventListener( 'contextmenu', onContextMenu );
			scope.domElement.addEventListener( 'pointerdown', onPointerDown );
			scope.domElement.addEventListener( 'wheel', onMouseWheel, {
				passive: false
			} );
			scope.domElement.addEventListener( 'touchstart', onTouchStart, {
				passive: false
			} );
			scope.domElement.addEventListener( 'touchend', onTouchEnd );
			scope.domElement.addEventListener( 'touchmove', onTouchMove, {
				passive: false
			} ); // force an update at start

			this.update();

		}

	} // This set of controls performs orbiting, dollying (zooming), and panning.
	// Unlike TrackballControls, it maintains the "up" direction object.up (+Y by default).
	// This is very similar to OrbitControls, another set of touch behavior
	//
	//    Orbit - right mouse, or left mouse + ctrl/meta/shiftKey / touch: two-finger rotate
	//    Zoom - middle mouse, or mousewheel / touch: two-finger spread or squish
	//    Pan - left mouse, or arrow keys / touch: one-finger move


	class MapControls extends OrbitControls {

		constructor( object, domElement ) {

			super( object, domElement );
			this.screenSpacePanning = false; // pan orthogonal to world-space direction camera.up

			this.mouseButtons.LEFT = THREE.MOUSE.PAN;
			this.mouseButtons.RIGHT = THREE.MOUSE.ROTATE;
			this.touches.ONE = THREE.TOUCH.PAN;
			this.touches.TWO = THREE.TOUCH.DOLLY_ROTATE;

		}

	}

	THREE.MapControls = MapControls;
	THREE.OrbitControls = OrbitControls;

} )();

/* ===== lib/CopyShader ===== */
( function () {

	/**
 * Full-screen textured quad shader
 */
	var CopyShader = {
		uniforms: {
			'tDiffuse': {
				value: null
			},
			'opacity': {
				value: 1.0
			}
		},
		vertexShader:
  /* glsl */
  `

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,
		fragmentShader:
  /* glsl */
  `

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			if ( ! ( dot( texel, vec4( 1.0 ) ) >= 0.0 && dot( texel, vec4( 1.0 ) ) < 60000.0 ) ) texel = vec4( 0.0, 0.0, 0.0, 1.0 );
			gl_FragColor = opacity * texel;

		}`
	};

	THREE.CopyShader = CopyShader;

} )();

/* ===== lib/LuminosityHighPassShader ===== */
( function () {

	/**
 * Luminosity
 * http://en.wikipedia.org/wiki/Luminosity
 */

	const LuminosityHighPassShader = {
		shaderID: 'luminosityHighPass',
		uniforms: {
			'tDiffuse': {
				value: null
			},
			'luminosityThreshold': {
				value: 1.0
			},
			'smoothWidth': {
				value: 1.0
			},
			'defaultColor': {
				value: new THREE.Color( 0x000000 )
			},
			'defaultOpacity': {
				value: 0.0
			}
		},
		vertexShader:
  /* glsl */
  `

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,
		fragmentShader:
  /* glsl */
  `

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			if ( ! ( dot( texel, vec4( 1.0 ) ) >= 0.0 && dot( texel, vec4( 1.0 ) ) < 60000.0 ) ) texel = vec4( 0.0, 0.0, 0.0, 1.0 );

			vec3 luma = vec3( 0.299, 0.587, 0.114 );

			float v = dot( texel.xyz, luma );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`
	};

	THREE.LuminosityHighPassShader = LuminosityHighPassShader;

} )();

/* ===== lib/Pass ===== */
( function () {

	class Pass {

		constructor() {

			// if set to true, the pass is processed by the composer
			this.enabled = true; // if set to true, the pass indicates to swap read and write buffer after rendering

			this.needsSwap = true; // if set to true, the pass clears its buffer before rendering

			this.clear = false; // if set to true, the result of the pass is rendered to screen. This is set automatically by EffectComposer.

			this.renderToScreen = false;

		}

		setSize( ) {}

		render( ) {

			console.error( 'THREE.Pass: .render() must be implemented in derived pass.' );

		}

	} // Helper for passes that need to fill the viewport with a single quad.


	const _camera = new THREE.OrthographicCamera( - 1, 1, 1, - 1, 0, 1 ); // https://github.com/mrdoob/three.js/pull/21358


	const _geometry = new THREE.BufferGeometry();

	_geometry.setAttribute( 'position', new THREE.Float32BufferAttribute( [ - 1, 3, 0, - 1, - 1, 0, 3, - 1, 0 ], 3 ) );

	_geometry.setAttribute( 'uv', new THREE.Float32BufferAttribute( [ 0, 2, 0, 0, 2, 0 ], 2 ) );

	class FullScreenQuad {

		constructor( material ) {

			this._mesh = new THREE.Mesh( _geometry, material );

		}

		dispose() {

			this._mesh.geometry.dispose();

		}

		render( renderer ) {

			renderer.render( this._mesh, _camera );

		}

		get material() {

			return this._mesh.material;

		}

		set material( value ) {

			this._mesh.material = value;

		}

	}

	THREE.FullScreenQuad = FullScreenQuad;
	THREE.Pass = Pass;

} )();

/* ===== lib/UnrealBloomPass ===== */
( function () {

	/**
 * UnrealBloomPass is inspired by the bloom pass of Unreal Engine. It creates a
 * mip map chain of bloom textures and blurs them with different radii. Because
 * of the weighted combination of mips, and because larger blurs are done on
 * higher mips, this effect provides good quality and performance.
 *
 * Reference:
 * - https://docs.unrealengine.com/latest/INT/Engine/Rendering/PostProcessEffects/Bloom/
 */

	class UnrealBloomPass extends THREE.Pass {

		constructor( resolution, strength, radius, threshold ) {

			super();
			this.strength = strength !== undefined ? strength : 1;
			this.radius = radius;
			this.threshold = threshold;
			this.resolution = resolution !== undefined ? new THREE.Vector2( resolution.x, resolution.y ) : new THREE.Vector2( 256, 256 ); // create color only once here, reuse it later inside the render function

			this.clearColor = new THREE.Color( 0, 0, 0 ); // render targets

			const pars = {
				minFilter: THREE.LinearFilter,
				magFilter: THREE.LinearFilter,
				format: THREE.RGBAFormat
			};
			this.renderTargetsHorizontal = [];
			this.renderTargetsVertical = [];
			this.nMips = 5;
			let resx = Math.round( this.resolution.x / 2 );
			let resy = Math.round( this.resolution.y / 2 );
			this.renderTargetBright = new THREE.WebGLRenderTarget( resx, resy, pars );
			this.renderTargetBright.texture.name = 'UnrealBloomPass.bright';
			this.renderTargetBright.texture.generateMipmaps = false;

			for ( let i = 0; i < this.nMips; i ++ ) {

				const renderTargetHorizonal = new THREE.WebGLRenderTarget( resx, resy, pars );
				renderTargetHorizonal.texture.name = 'UnrealBloomPass.h' + i;
				renderTargetHorizonal.texture.generateMipmaps = false;
				this.renderTargetsHorizontal.push( renderTargetHorizonal );
				const renderTargetVertical = new THREE.WebGLRenderTarget( resx, resy, pars );
				renderTargetVertical.texture.name = 'UnrealBloomPass.v' + i;
				renderTargetVertical.texture.generateMipmaps = false;
				this.renderTargetsVertical.push( renderTargetVertical );
				resx = Math.round( resx / 2 );
				resy = Math.round( resy / 2 );

			} // luminosity high pass material


			if ( THREE.LuminosityHighPassShader === undefined ) console.error( 'THREE.UnrealBloomPass relies on THREE.LuminosityHighPassShader' );
			const highPassShader = THREE.LuminosityHighPassShader;
			this.highPassUniforms = THREE.UniformsUtils.clone( highPassShader.uniforms );
			this.highPassUniforms[ 'luminosityThreshold' ].value = threshold;
			this.highPassUniforms[ 'smoothWidth' ].value = 0.01;
			this.materialHighPassFilter = new THREE.ShaderMaterial( {
				uniforms: this.highPassUniforms,
				vertexShader: highPassShader.vertexShader,
				fragmentShader: highPassShader.fragmentShader,
				defines: {}
			} ); // Gaussian Blur Materials

			this.separableBlurMaterials = [];
			const kernelSizeArray = [ 3, 5, 7, 9, 11 ];
			resx = Math.round( this.resolution.x / 2 );
			resy = Math.round( this.resolution.y / 2 );

			for ( let i = 0; i < this.nMips; i ++ ) {

				this.separableBlurMaterials.push( this.getSeperableBlurMaterial( kernelSizeArray[ i ] ) );
				this.separableBlurMaterials[ i ].uniforms[ 'texSize' ].value = new THREE.Vector2( resx, resy );
				resx = Math.round( resx / 2 );
				resy = Math.round( resy / 2 );

			} // Composite material


			this.compositeMaterial = this.getCompositeMaterial( this.nMips );
			this.compositeMaterial.uniforms[ 'blurTexture1' ].value = this.renderTargetsVertical[ 0 ].texture;
			this.compositeMaterial.uniforms[ 'blurTexture2' ].value = this.renderTargetsVertical[ 1 ].texture;
			this.compositeMaterial.uniforms[ 'blurTexture3' ].value = this.renderTargetsVertical[ 2 ].texture;
			this.compositeMaterial.uniforms[ 'blurTexture4' ].value = this.renderTargetsVertical[ 3 ].texture;
			this.compositeMaterial.uniforms[ 'blurTexture5' ].value = this.renderTargetsVertical[ 4 ].texture;
			this.compositeMaterial.uniforms[ 'bloomStrength' ].value = strength;
			this.compositeMaterial.uniforms[ 'bloomRadius' ].value = 0.1;
			this.compositeMaterial.needsUpdate = true;
			const bloomFactors = [ 1.0, 0.8, 0.6, 0.4, 0.2 ];
			this.compositeMaterial.uniforms[ 'bloomFactors' ].value = bloomFactors;
			this.bloomTintColors = [ new THREE.Vector3( 1, 1, 1 ), new THREE.Vector3( 1, 1, 1 ), new THREE.Vector3( 1, 1, 1 ), new THREE.Vector3( 1, 1, 1 ), new THREE.Vector3( 1, 1, 1 ) ];
			this.compositeMaterial.uniforms[ 'bloomTintColors' ].value = this.bloomTintColors; // copy material

			if ( THREE.CopyShader === undefined ) {

				console.error( 'THREE.UnrealBloomPass relies on THREE.CopyShader' );

			}

			const copyShader = THREE.CopyShader;
			this.copyUniforms = THREE.UniformsUtils.clone( copyShader.uniforms );
			this.copyUniforms[ 'opacity' ].value = 1.0;
			this.materialCopy = new THREE.ShaderMaterial( {
				uniforms: this.copyUniforms,
				vertexShader: copyShader.vertexShader,
				fragmentShader: copyShader.fragmentShader,
				blending: THREE.AdditiveBlending,
				depthTest: false,
				depthWrite: false,
				transparent: true
			} );
			this.enabled = true;
			this.needsSwap = false;
			this._oldClearColor = new THREE.Color();
			this.oldClearAlpha = 1;
			this.basic = new THREE.MeshBasicMaterial();
			this.fsQuad = new THREE.FullScreenQuad( null );

		}

		dispose() {

			for ( let i = 0; i < this.renderTargetsHorizontal.length; i ++ ) {

				this.renderTargetsHorizontal[ i ].dispose();

			}

			for ( let i = 0; i < this.renderTargetsVertical.length; i ++ ) {

				this.renderTargetsVertical[ i ].dispose();

			}

			this.renderTargetBright.dispose();

		}

		setSize( width, height ) {

			let resx = Math.round( width / 2 );
			let resy = Math.round( height / 2 );
			this.renderTargetBright.setSize( resx, resy );

			for ( let i = 0; i < this.nMips; i ++ ) {

				this.renderTargetsHorizontal[ i ].setSize( resx, resy );
				this.renderTargetsVertical[ i ].setSize( resx, resy );
				this.separableBlurMaterials[ i ].uniforms[ 'texSize' ].value = new THREE.Vector2( resx, resy );
				resx = Math.round( resx / 2 );
				resy = Math.round( resy / 2 );

			}

		}

		render( renderer, writeBuffer, readBuffer, deltaTime, maskActive ) {

			renderer.getClearColor( this._oldClearColor );
			this.oldClearAlpha = renderer.getClearAlpha();
			const oldAutoClear = renderer.autoClear;
			renderer.autoClear = false;
			renderer.setClearColor( this.clearColor, 0 );
			if ( maskActive ) renderer.state.buffers.stencil.setTest( false ); // Render input to screen

			if ( this.renderToScreen ) {

				this.fsQuad.material = this.basic;
				this.basic.map = readBuffer.texture;
				renderer.setRenderTarget( null );
				renderer.clear();
				this.fsQuad.render( renderer );

			} // 1. Extract Bright Areas


			this.highPassUniforms[ 'tDiffuse' ].value = readBuffer.texture;
			this.highPassUniforms[ 'luminosityThreshold' ].value = this.threshold;
			this.fsQuad.material = this.materialHighPassFilter;
			renderer.setRenderTarget( this.renderTargetBright );
			renderer.clear();
			this.fsQuad.render( renderer ); // 2. Blur All the mips progressively

			let inputRenderTarget = this.renderTargetBright;

			for ( let i = 0; i < this.nMips; i ++ ) {

				this.fsQuad.material = this.separableBlurMaterials[ i ];
				this.separableBlurMaterials[ i ].uniforms[ 'colorTexture' ].value = inputRenderTarget.texture;
				this.separableBlurMaterials[ i ].uniforms[ 'direction' ].value = UnrealBloomPass.BlurDirectionX;
				renderer.setRenderTarget( this.renderTargetsHorizontal[ i ] );
				renderer.clear();
				this.fsQuad.render( renderer );
				this.separableBlurMaterials[ i ].uniforms[ 'colorTexture' ].value = this.renderTargetsHorizontal[ i ].texture;
				this.separableBlurMaterials[ i ].uniforms[ 'direction' ].value = UnrealBloomPass.BlurDirectionY;
				renderer.setRenderTarget( this.renderTargetsVertical[ i ] );
				renderer.clear();
				this.fsQuad.render( renderer );
				inputRenderTarget = this.renderTargetsVertical[ i ];

			} // Composite All the mips


			this.fsQuad.material = this.compositeMaterial;
			this.compositeMaterial.uniforms[ 'bloomStrength' ].value = this.strength;
			this.compositeMaterial.uniforms[ 'bloomRadius' ].value = this.radius;
			this.compositeMaterial.uniforms[ 'bloomTintColors' ].value = this.bloomTintColors;
			renderer.setRenderTarget( this.renderTargetsHorizontal[ 0 ] );
			renderer.clear();
			this.fsQuad.render( renderer ); // Blend it additively over the input texture

			this.fsQuad.material = this.materialCopy;
			this.copyUniforms[ 'tDiffuse' ].value = this.renderTargetsHorizontal[ 0 ].texture;
			if ( maskActive ) renderer.state.buffers.stencil.setTest( true );

			if ( this.renderToScreen ) {

				renderer.setRenderTarget( null );
				this.fsQuad.render( renderer );

			} else {

				renderer.setRenderTarget( readBuffer );
				this.fsQuad.render( renderer );

			} // Restore renderer settings


			renderer.setClearColor( this._oldClearColor, this.oldClearAlpha );
			renderer.autoClear = oldAutoClear;

		}

		getSeperableBlurMaterial( kernelRadius ) {

			return new THREE.ShaderMaterial( {
				defines: {
					'KERNEL_RADIUS': kernelRadius,
					'SIGMA': kernelRadius
				},
				uniforms: {
					'colorTexture': {
						value: null
					},
					'texSize': {
						value: new THREE.Vector2( 0.5, 0.5 )
					},
					'direction': {
						value: new THREE.Vector2( 0.5, 0.5 )
					}
				},
				vertexShader: `varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,
				fragmentShader: `#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 texSize;
				uniform vec2 direction;

				float gaussianPdf(in float x, in float sigma) {
					return 0.39894 * exp( -0.5 * x * x/( sigma * sigma))/sigma;
				}
				void main() {
					vec2 invSize = 1.0 / texSize;
					float fSigma = float(SIGMA);
					float weightSum = gaussianPdf(0.0, fSigma);
					vec3 diffuseSum = texture2D( colorTexture, vUv).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianPdf(x, fSigma);
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`
			} );

		}

		getCompositeMaterial( nMips ) {

			return new THREE.ShaderMaterial( {
				defines: {
					'NUM_MIPS': nMips
				},
				uniforms: {
					'blurTexture1': {
						value: null
					},
					'blurTexture2': {
						value: null
					},
					'blurTexture3': {
						value: null
					},
					'blurTexture4': {
						value: null
					},
					'blurTexture5': {
						value: null
					},
					'dirtTexture': {
						value: null
					},
					'bloomStrength': {
						value: 1.0
					},
					'bloomFactors': {
						value: null
					},
					'bloomTintColors': {
						value: null
					},
					'bloomRadius': {
						value: 0.0
					}
				},
				vertexShader: `varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,
				fragmentShader: `varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform sampler2D dirtTexture;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`
			} );

		}

	}

	UnrealBloomPass.BlurDirectionX = new THREE.Vector2( 1.0, 0.0 );
	UnrealBloomPass.BlurDirectionY = new THREE.Vector2( 0.0, 1.0 );

	THREE.UnrealBloomPass = UnrealBloomPass;

} )();

/* ===== core/kit ===== */
/* Geometry, materials and SDF modelling toolkit. Every model in the lab is generated here at run time. */
(function () {
  const LAB = window.LAB = window.LAB || {};
  LAB.tabs = [];
  const T = THREE;
  const K = LAB.kit = {};
  /* r128 reads hex colours as linear light. Convert them from sRGB, as newer three.js versions do. */
  const rawHex = T.Color.prototype.setHex; T.Color.prototype.setHex = function (h) { return rawHex.call(this, h).convertSRGBToLinear(); };
  const clamp = K.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  K.lerp = (a, b, t) => a + (b - a) * t;
  K.smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  K.rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const memo = {};
  K.once = (key, make) => memo[key] || (memo[key] = make());

  /* ---------- number formatting ---------- */
  const minus = s => String(s).replace(/-/g, '−');
  LAB.fmt = (v, d = 1) => { const s = v.toFixed(d); return minus(+s === 0 ? s.replace('-', '') : s); };
  LAB.dirText = v => Math.abs(v) < .005 ? 'at rest' : LAB.fmt(Math.abs(v)) + ' m/s ' + (v > 0 ? '→' : '←');

  /* ---------- textures ---------- */
  K.canvasTex = (w, h, draw, o = {}) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    if (!o.data) t.encoding = T.sRGBEncoding;
    if (o.repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
    t.anisotropy = 8;
    return t;
  };
  function speckle(g, w, h, base, spread, n, seed, max = 2) {
    const r = K.rng(seed);
    g.fillStyle = `rgb(${base},${base},${base})`; g.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      const v = clamp(base + (r() - .5) * spread, 0, 255) | 0, s = .5 + r() * max;
      g.fillStyle = `rgba(${v},${v},${v},.7)`; g.fillRect(r() * w, r() * h, s, s);
    }
  }
  const grain = (name, base, spread, rep, max) => K.once('tx' + name, () => K.canvasTex(256, 256, (g, w, h) => speckle(g, w, h, base, spread, 9000, 7, max), { data: true, repeat: [rep, rep] }));
  const woodTex = tone => K.canvasTex(512, 512, (g, w, h) => {
    const r = K.rng(5); g.fillStyle = tone[0]; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const y = r() * h, a = r() * .16; g.strokeStyle = (r() > .5 ? tone[1] : tone[2]); g.globalAlpha = a; g.lineWidth = .5 + r() * 2.5;
      g.beginPath(); const ph = r() * 6, am = 1 + r() * 4;
      for (let x = 0; x <= w; x += 16) g.lineTo(x, y + Math.sin(x / w * Math.PI * 2 + ph) * am);
      g.stroke();
    }
    g.globalAlpha = 1;
  }, { repeat: [1, 1] });

  /* ---------- materials (cached, shared between scenes) ---------- */
  const std = o => new T.MeshStandardMaterial(o), phy = o => new T.MeshPhysicalMaterial(o);
  const M = K.mat = {
    paint: c => K.once('paint' + c, () => phy({ color: c, metalness: .25, roughness: .38, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: .75 })),
    satin: c => K.once('satin' + c, () => std({ color: c, roughness: .55, metalness: .05 })),
    matte: c => K.once('matte' + c, () => std({ color: c, roughness: .92 })),
    cloth: c => K.once('cloth' + c, () => std({ color: c, roughness: .95, bumpMap: grain('cloth', 128, 120, 9, 1.4), bumpScale: .0015 })),
    skin: c => K.once('skin' + c, () => phy({ color: c, roughness: .55, clearcoat: .12, clearcoatRoughness: .6 })),
    metal: (c = 0xb9c0c6, r = .28) => K.once('metal' + c + r, () => std({ color: c, metalness: 1, roughness: r })),
    rubber: () => K.once('rubber', () => std({ color: 0x15171a, roughness: .82 })),
    dark: () => K.once('dark', () => std({ color: 0x101316, roughness: .6, metalness: .2 })),
    glow: (c, i = 1) => K.once('glow' + c + i, () => std({ color: 0x000000, emissive: c, emissiveIntensity: i, roughness: .6 })),
    glass: (c = 0xcfe6ee, op = .16) => K.once('glass' + c + op, () => phy({ color: c, roughness: .03, metalness: 0, clearcoat: 1, clearcoatRoughness: .02, transparent: true, opacity: op, depthWrite: false, envMapIntensity: 1.6 })),
    asphalt: () => K.once('asphalt', () => std({ color: 0x3a3e43, roughness: .96, bumpMap: grain('asph', 128, 190, 1.2, 2.4), bumpScale: .006 })),
    concrete: (c = 0x8b8d8c) => K.once('conc' + c, () => std({ color: c, roughness: .9, bumpMap: grain('conc', 128, 90, .8, 3), bumpScale: .004 })),
    grass: () => K.once('grass', () => std({ color: 0x3c5a37, roughness: 1, bumpMap: grain('grass', 110, 255, 1.6, 4), bumpScale: .02 })),
    wood: () => K.once('wood', () => phy({ map: woodTex(['#6a4529', '#3b2413', '#9a6b42']), roughness: .5, clearcoat: .35, clearcoatRoughness: .3 })),
    bark: () => K.once('bark', () => std({ color: 0x5a4636, roughness: 1, bumpMap: grain('bark', 110, 255, 3, 5), bumpScale: .02 })),
    leaf: () => K.once('leaf', () => std({ vertexColors: true, roughness: .75, side: T.DoubleSide }))
  };

  /* ---------- geometry ---------- */
  function metricUV(g) { // planar UVs in metres, so textures keep one scale on every object
    const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      if (ay >= ax && ay >= az) { uv[2 * i] = x; uv[2 * i + 1] = z; } else if (az >= ax) { uv[2 * i] = x; uv[2 * i + 1] = y; } else { uv[2 * i] = z; uv[2 * i + 1] = y; }
    }
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    return g;
  }
  K.metricUV = metricUV;
  K.rbox = (w, h, d, r = .02, s = 2) => {
    const n = s * 2 + 1, g = new T.BoxGeometry(1, 1, 1, n, n, n).toNonIndexed(), half = .5 / n;
    r = Math.min(r, w / 2, h / 2, d / 2);
    const bx = [w / 2 - r, h / 2 - r, d / 2 - r], p = g.attributes.position.array, nr = g.attributes.normal.array, v = new T.Vector3();
    for (let i = 0; i < p.length; i += 3) {
      const s3 = [Math.sign(p[i]), Math.sign(p[i + 1]), Math.sign(p[i + 2])];
      v.set(p[i] - s3[0] * half, p[i + 1] - s3[1] * half, p[i + 2] - s3[2] * half).normalize();
      for (let k = 0; k < 3; k++) { const c = v.getComponent(k); p[i + k] = bx[k] * s3[k] + c * r; nr[i + k] = c; }
    }
    return metricUV(g);
  };
  K.box = (w, h, d) => metricUV(new T.BoxGeometry(w, h, d));
  K.cyl = (r1, r2, h, s = 32) => new T.CylinderGeometry(r1, r2, h, s);
  K.lathe = (pts, s = 40) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), s);
  K.tube = (pts, r, seg = 40, rs = 10, closed = false, ten = .2) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), closed, 'catmullrom', ten), seg, r, rs, closed);
  K.extrude = (pts, depth, bevel = .01) => {
    const s = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1])));
    const g = new T.ExtrudeGeometry(s, { depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 });
    g.translate(0, 0, -depth / 2 + bevel); return metricUV(g);
  };
  K.mesh = (g, m, pos, rot, shadow = true) => {
    const o = new T.Mesh(g, m);
    if (pos) o.position.set(...pos); if (rot) o.rotation.set(...rot);
    o.castShadow = shadow; o.receiveShadow = true; return o;
  };

  /* Static parts are merged per material to keep draw calls low. */
  K.Batch = class {
    constructor() { this.m = new Map(); }
    add(g, mat, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], noShadow) {
      const mx = new T.Matrix4().compose(new T.Vector3(...pos), new T.Quaternion().setFromEuler(new T.Euler(...rot)), new T.Vector3(...scale));
      const key = mat.uuid + (noShadow ? 'n' : '');
      if (!this.m.has(key)) this.m.set(key, { mat, noShadow, list: [] });
      let q = g.index ? g.toNonIndexed() : g.clone(); q.applyMatrix4(mx); this.m.get(key).list.push(q); return this;
    }
    build(parent) {
      for (const { mat, noShadow, list } of this.m.values()) {
        const out = new T.BufferGeometry();
        for (const [a, n] of [['position', 3], ['normal', 3], ['uv', 2]].concat(mat.vertexColors ? [['color', 3]] : [])) {
          const len = list.reduce((s, g) => s + g.attributes.position.count * n, 0), arr = new Float32Array(len); let o = 0;
          for (const g of list) { if (g.attributes[a]) arr.set(g.attributes[a].array, o); o += g.attributes.position.count * n; }
          out.setAttribute(a, new T.BufferAttribute(arr, n));
        }
        parent.add(K.mesh(out, mat, null, null, !noShadow && !mat.transparent));
      }
      return parent;
    }
  };

  /* ---------- signed distance fields, meshed with surface nets ---------- */
  const len3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
  const S = LAB.sdf = {
    smin: (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; },
    smax: (a, b, k) => -S.smin(-a, -b, k),
    ell: (x, y, z, cx, cy, cz, rx, ry, rz) => {
      x -= cx; y -= cy; z -= cz; const k0 = len3(x / rx, y / ry, z / rz), k1 = len3(x / rx / rx, y / ry / ry, z / rz / rz);
      return k1 < 1e-6 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1;
    },
    cap: (x, y, z, a, b, r1, r2 = r1) => {
      const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2];
      const h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz), 0, 1);
      return len3(px - bx * h, py - by * h, pz - bz * h) - (r1 + (r2 - r1) * h);
    },
    box: (x, y, z, cx, cy, cz, hx, hy, hz, r = 0) => {
      const qx = Math.abs(x - cx) - hx + r, qy = Math.abs(y - cy) - hy + r, qz = Math.abs(z - cz) - hz + r;
      return len3(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
    },
    poly: v => (x, y) => { // signed distance to a polygon
      let d = Infinity, s = 1;
      for (let i = 0, n = v.length, j = n - 1; i < n; j = i++) {
        const ex = v[j][0] - v[i][0], ey = v[j][1] - v[i][1], wx = x - v[i][0], wy = y - v[i][1];
        const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1), bx = wx - ex * t, by = wy - ey * t;
        d = Math.min(d, bx * bx + by * by);
        const a = y >= v[i][1], b = y < v[j][1], c = ex * wy > ey * wx;
        if ((a && b && c) || (!a && !b && !c)) s = -s;
      }
      return s * Math.sqrt(d);
    },
    mesh(f, lo, hi, h) {
      const N = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / h) + 1), [nx, ny, nz] = N, B = 6;
      const val = new Float32Array(nx * ny * nz).fill(1), id = (i, j, k) => i + nx * (j + ny * k);
      const R = B * h * Math.sqrt(3) / 2 * 1.5 + h;
      for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
        const c = f(lo[0] + (i + B / 2) * h, lo[1] + (j + B / 2) * h, lo[2] + (k + B / 2) * h), far = Math.abs(c) > R;
        for (let c3 = k; c3 < Math.min(k + B, nz); c3++) for (let b = j; b < Math.min(j + B, ny); b++) for (let a = i; a < Math.min(i + B, nx); a++)
          val[id(a, b, c3)] = far ? c : f(lo[0] + a * h, lo[1] + b * h, lo[2] + c3 * h);
      }
      const pos = [], nor = [], idx = [], vmap = new Int32Array(val.length).fill(-1), e = h * .3;
      for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        let mask = 0; const v = [];
        for (let c = 0; c < 8; c++) { const q = val[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; v.push(q); if (q < 0) mask |= 1 << c; }
        if (!mask || mask === 255) continue;
        let x = 0, y = 0, z = 0, n = 0;
        for (let c = 0; c < 8; c++) for (let b = 1; b < 8; b <<= 1) {
          if (c & b) continue; const o = c | b; if ((v[c] < 0) === (v[o] < 0)) continue;
          const t = v[c] / (v[c] - v[o]); x += (c & 1) + (b === 1 ? t : 0); y += (c >> 1 & 1) + (b === 2 ? t : 0); z += (c >> 2) + (b === 4 ? t : 0); n++;
        }
        let px = lo[0] + (i + x / n) * h, py = lo[1] + (j + y / n) * h, pz = lo[2] + (k + z / n) * h, gx, gy, gz;
        for (let it = 0; it < 2; it++) {
          gx = f(px + e, py, pz) - f(px - e, py, pz); gy = f(px, py + e, pz) - f(px, py - e, pz); gz = f(px, py, pz + e) - f(px, py, pz - e);
          const l = len3(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
          if (it) break; const d = clamp(f(px, py, pz), -h * .5, h * .5); px -= gx * d; py -= gy * d; pz -= gz * d;
        }
        vmap[id(i, j, k)] = pos.length / 3; pos.push(px, py, pz); nor.push(gx, gy, gz);
      }
      const st = [1, nx, nx * ny];
      for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
        const o = id(i, j, k), s0 = val[o] < 0;
        for (let a = 0; a < 3; a++) {
          if (s0 === (val[o + st[a]] < 0)) continue;
          const u = st[(a + 1) % 3], w = st[(a + 2) % 3], q = [vmap[o], vmap[o - u], vmap[o - u - w], vmap[o - w]];
          if (q.some(t => t < 0)) continue;
          if (s0) idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); else idx.push(q[0], q[2], q[1], q[0], q[3], q[2]);
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
      return metricUV(g);
    }
  };

  /* ---------- teaching glyphs ---------- */
  K.AMBER = 0xdc143c; K.CYAN = 0x1f74d6; K.WHITE = 0xe9eef0;
  /* Velocity arrow along ±x. Length is proportional to the speed it shows. */
  K.arrow = (color, r = .05) => {
    const g = new T.Group(), m = std({ color, emissive: color, emissiveIntensity: .55, roughness: .4 });
    const s = K.mesh(new T.CylinderGeometry(r, r, 1, 16), m, null, [0, 0, -Math.PI / 2], false), c = K.mesh(new T.ConeGeometry(r * 2.6, r * 6, 24), m, null, [0, 0, -Math.PI / 2], false);
    g.add(s, c);
    g.setLen = L => { const a = Math.abs(L), hd = r * 6; g.visible = a > .02; if (!g.visible) return; const k = Math.min(1, a / (hd * 1.4)); const sh = Math.max(a - hd * k, .001); s.scale.set(k, sh, k); s.position.x = sh / 2; c.scale.setScalar(k); c.position.x = sh + hd * k / 2; g.rotation.y = L < 0 ? Math.PI : 0; };
    g.setLen(1); return g;
  };
  /* Dimension line between two x-positions. */
  K.dim = (color, r = .025, tick = .22) => {
    const g = new T.Group(), m = std({ color, emissive: color, emissiveIntensity: .6, roughness: .4 });
    const s = K.mesh(new T.CylinderGeometry(r, r, 1, 10), m, null, [0, 0, Math.PI / 2], false), a = K.mesh(K.box(r * 1.6, tick, r * 1.6), m, null, null, false), b = a.clone(), c = K.mesh(new T.ConeGeometry(r * 3, r * 8, 16), m, null, null, false);
    g.add(s, a, b, c);
    g.set = (x0, x1) => { const L = Math.abs(x1 - x0), sg = Math.sign(x1 - x0) || 1; s.scale.y = Math.max(L, .001); s.position.x = (x0 + x1) / 2; a.position.x = x0; b.position.x = x1; c.visible = L > r * 12; c.position.x = x1 - sg * r * 4; c.rotation.z = -sg * Math.PI / 2; };
    return g;
  };
  const tilt = (g, h) => { g.translate(0, h / 2, 0); g.rotateX(-.75); return g; }; // leans back so the numbers face the viewer
  /* Metre scale strip. o.zero moves the zero mark away from the middle. */
  K.scale = (half, css, o = {}) => {
    const u = o.unit || 1, dec = o.dec || 0, every = o.every || 2, px = Math.min(110, 4096 / (2 * half)), w = Math.round(2 * half * px), ht = o.h || .5, H = Math.round(ht / u * px);
    const tx = K.canvasTex(w, H, g => {
      g.fillStyle = css; g.fillRect(0, 0, w, H); g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, Math.max(2, H * .04));
      g.font = `600 ${H * .5}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      for (let i = -half; i <= half; i++) { const x = (i + half) * px, big = i % every === 0; g.fillRect(x - 1, 0, i === 0 ? 4 : 2, H * (big ? .36 : .2)); if (big && Math.abs(i) < half) { const v = i - (o.zero || 0); g.fillText((v < 0 ? '−' : '') + (Math.abs(v) * u).toFixed(dec), x, H * .9); } }
    });
    const m = K.mesh(tilt(new T.PlaneGeometry(2 * half * u, ht), ht), std({ map: tx, color: 0xa8a8a8, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .12, roughness: .8 }), null, null, false);
    return m;
  };
})();

/* ===== core/engine ===== */
/* One renderer for all tabs: scene pass (one or two frames of reference), bloom, ACES tone mapping. */
(function () {
  const T = THREE, K = LAB.kit, E = LAB.engine = { dirty: true, adaptive: true, stats: {} };
  let ldr, fxaa, mirCam, mirRT, barH = 0, lvl = 0, R, cam, ctl, rt, bloom, quad, canvas, box, overlay, sim = null, W = 1, H = 1, pr = 1, bloomOn = true, envRT, zoomTo = null, flying = null, moved = false;
  /* Polished floor: the scene is drawn once more from below the floor and mixed into the floor material. */
  E.mirror = { tex: { value: null }, mat: { value: new T.Matrix4() }, on: { value: 1 } };
  E.polished = (m, k = .5) => { m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { mTex: E.mirror.tex, mMat: E.mirror.mat, mOn: E.mirror.on, mK: { value: k } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 mMat;varying vec4 vMir;varying vec3 vMp;').replace('#include <project_vertex>', '#include <project_vertex>\nvec4 mw=modelMatrix*vec4(transformed,1.);vMp=mw.xyz;vMir=mMat*mw;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D mTex;uniform float mOn,mK;varying vec4 vMir;varying vec3 vMp;').replace('#include <dithering_fragment>', `if(mOn>.5){vec2 q=vMir.xy/vMir.w;vec3 r=vec3(0.);float w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){float g=exp(-float(i*i+j*j)*.3);r+=min(texture2D(mTex,q+vec2(float(i)*.0016,float(j)*.0034)).rgb,vec3(3.))*g;w+=g;}
      vec3 V=normalize(cameraPosition-vMp);float f=.22+.78*pow(1.-clamp(V.y,0.,1.),3.);gl_FragColor.rgb+=r/w*f*mK;}\n#include <dithering_fragment>`);
  }; return m; };
  function drawMirror() {
    const y = sim.mirror.y, t = ctl.target, c = cam.position; mirCam.fov = cam.fov * 1.12; mirCam.aspect = cam.aspect; mirCam.near = cam.near; mirCam.far = cam.far; mirCam.updateProjectionMatrix();
    mirCam.position.set(c.x, 2 * y - c.y, c.z); mirCam.up.set(0, 1, 0).applyQuaternion(cam.quaternion); mirCam.up.y *= -1; mirCam.lookAt(t.x, 2 * y - t.y, t.z); mirCam.updateMatrixWorld();
    E.mirror.mat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mirCam.projectionMatrix).multiply(mirCam.matrixWorldInverse);
    const h = sim.mirror.hide.filter(o => o.visible); h.forEach(o => { o.visible = false; }); R.setRenderTarget(mirRT); R.clear(); R.render(sim.scene, mirCam); h.forEach(o => { o.visible = true; });
  }
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const v = new T.Vector3();

  function envScene() { // light panels of the laboratory, used only for reflections
    const s = new T.Scene(), add = (c, i, w, h, p) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){gl_FragColor=vec4(mix(vec3(.022,.03,.042),vec3(.12,.16,.21),smoothstep(-.3,1.,p.y)),1.);\n#include <encodings_fragment>\n}' })));
    add(0xffffff, 9, 9, 3, [4, 11, 6]); add(0xe6f4ff, 7, 12, 1.2, [-3, 12, -2]); add(0x9fdcff, 5, 1, 9, [-13, 4, 3]); add(0x9fdcff, 4, 1, 9, [13, 4, -2]); add(0xd6e8f5, 1.2, 12, 2, [0, 1.5, -13]); add(0xcfe8ff, 3, 1.2, 8, [9, 5, 11]);
    return s;
  }
  /* Reflections of the room lights. Drawn again if the browser takes the graphics context away and gives it back. */
  const stages = new Set(), lit = () => { const pm = new T.PMREMGenerator(R), es = envScene(); envRT = pm.fromScene(es, .03); pm.dispose(); es.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); stages.forEach(s => { s.environment = envRT.texture; }); };
  E.init = (cv, stage, ov) => {
    canvas = cv; box = stage; overlay = ov;
    R = E.renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    R.setClearColor(0, 0); R.toneMapping = T.NoToneMapping; R.outputEncoding = T.LinearEncoding;
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.info.autoReset = false;
    pr = Math.min(devicePixelRatio || 1, 1.5);
    lit();
    cam = E.camera = new T.PerspectiveCamera(28, 1, .1, 400);
    ctl = E.controls = new T.OrbitControls(cam, canvas);
    ctl.enableDamping = true; ctl.dampingFactor = .09; ctl.rotateSpeed = .6; ctl.panSpeed = .7; ctl.zoomSpeed = .7;
    ctl.addEventListener('start', () => { moved = true; zoomTo = null; flying = null; });
    ctl.addEventListener('change', () => { E.dirty = true; });
    const two = R.capabilities.isWebGL2;
    rt = new (two ? T.WebGLMultisampleRenderTarget : T.WebGLRenderTarget)(4, 4, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat });
    mirCam = new T.PerspectiveCamera(); mirRT = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); E.mirror.tex.value = mirRT.texture;
    bloom = new T.UnrealBloomPass(new T.Vector2(64, 64), .22, .5, 1.3);
    [bloom.renderTargetBright].concat(bloom.renderTargetsHorizontal, bloom.renderTargetsVertical).forEach(t => { t.texture.type = T.HalfFloatType; });
    Object.assign(bloom.materialCopy, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor }); // glow must not hide the backdrop
    quad = new T.FullScreenQuad(new T.ShaderMaterial({
      uniforms: { t: { value: rt.texture }, exposure: { value: 1.08 }, split: { value: 0 } }, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 u;uniform sampler2D t;uniform float exposure,split;
        vec3 fit(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.4329510)+.238081;return a/b;}
        vec3 aces(vec3 c){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777);const mat3 B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);return clamp(B*fit(A*(c*exposure/.6)),0.,1.);}
        void main(){vec4 s=texture2D(t,u);float a=clamp(s.a,0.,1.);vec3 c=aces(s.rgb/max(a,.002));vec2 q=u;if(split>.5)q.y=fract((1.-q.y)*split);q-=.5;
        c=mix(pow(c,vec3(.41666))*1.055-.055,c*12.92,vec3(lessThanEqual(c,vec3(.0031308))));
        vec3 bg=mix(vec3(1.),vec3(.933,.953,.976),clamp((length(vec2(q.x,q.y+(split>.5?0.:.0)))*1.42-.05)/.95,0.,1.));c=mix(bg,c,a);
        c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`
    }));
    ldr = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter }); // edge smoothing after tone mapping
    fxaa = new T.FullScreenQuad(new T.ShaderMaterial({ uniforms: { t: { value: ldr.texture }, p: { value: new T.Vector2() } }, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 u;uniform sampler2D t;uniform vec2 p;const vec3 L=vec3(.299,.587,.114);
        void main(){vec3 m=texture2D(t,u).rgb;float a=dot(texture2D(t,u+vec2(-1.,-1.)*p).rgb,L),b=dot(texture2D(t,u+vec2(1.,-1.)*p).rgb,L),c=dot(texture2D(t,u+vec2(-1.,1.)*p).rgb,L),d=dot(texture2D(t,u+vec2(1.,1.)*p).rgb,L),e=dot(m,L);
        float lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));if(hi-lo<max(.06,hi*.16)){gl_FragColor=vec4(m,1.);return;}vec2 q=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float r=max((a+b+c+d)*.03125,.0078);q=clamp(q/(min(abs(q.x),abs(q.y))+r),-8.,8.)*p;
        vec3 A=.5*(texture2D(t,u+q*(-.16667)).rgb+texture2D(t,u+q*.16667).rgb),B=A*.5+.25*(texture2D(t,u-q*.5).rgb+texture2D(t,u+q*.5).rgb);float l=dot(B,L);gl_FragColor=vec4(mix(m,l<lo||l>hi?A:B,.8),1.);}` }));
    new ResizeObserver(() => E.resize()).observe(box);
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); E.lost = true; document.body.classList.add('gl-lost'); });
    canvas.addEventListener('webglcontextrestored', () => { E.lost = false; document.body.classList.remove('gl-lost'); lit(); if (sim) { E.resize(); E.render(); } });
    E.resize();
  };
  /* A scene with the shared studio light rig. span = width in metres that shadows must cover. */
  E.stage = (span, o = {}) => {
    const s = new T.Scene(); s.environment = envRT.texture; stages.add(s); s.background = o.space ? new T.Color(0x01040c) : new T.Color(0x060b14);
    if (!o.space) {
      s.add(new T.HemisphereLight(0xb9d6ee, 0x1c232c, .3));
      const k = new T.DirectionalLight(0xfff4e6, 1.2), L = span; k.position.set(-L * .32, L * .95, L * .5); k.castShadow = true;
      k.shadow.mapSize.set(2048, 2048); const c = k.shadow.camera; c.left = -L * .62; c.right = L * .62; c.top = L * .45; c.bottom = -L * .45; c.near = L * .1; c.far = L * 2.2; k.shadow.bias = -.0004; k.shadow.normalBias = L * .0012; k.shadow.radius = 4;
      const r = new T.DirectionalLight(0x59b4ff, .95); r.position.set(L * .5, L * .4, -L * .7); s.add(k, r);
    }
    const root = new T.Group(); s.add(root); return { scene: s, root };
  };
  const plain = s => s.scene.traverse(o => { if (o.isDirectionalLight) o.castShadow = false; });
  E.setSim = s => { sim = s; if (s && lvl > 2) plain(s); overlay.textContent = ''; moved = false; if (s) { s.labels.forEach(l => { l.els = null; }); E.home(true); } E.dirty = true; };
  const insets = () => H < 420 ? [42, 44] : [40, 48];
  function homePose() {
    const c = sim.cam, n = sim.views ? sim.views.length : 1, h = n > 1 ? (H - barH) / n : H, [a, b] = n > 1 ? [8, 4] : insets(), asp = W / h, tv = Math.tan(cam.fov * Math.PI / 360);
    const narrow = K.clamp((1.25 - W / H) / .6, 0, 1), w = K.lerp(c.w, c.wNarrow || c.w, narrow);
    const d = Math.max(w / 2 / (tv * asp), c.h / 2 / (tv * (h - a - b) / h));
    const t = new T.Vector3(...c.target), dir = new T.Vector3(...c.dir).normalize(), eye = new T.PerspectiveCamera(cam.fov, asp, .01, 400), v = new T.Vector3(), B = []; let D = d; sim.scene.updateMatrixWorld(true); sim.scene.traverseVisible(o => { if (o.userData.board) B.push(o); }); for (let i = 0; i < 6 && B.length; i++) { eye.position.copy(dir).multiplyScalar(D).add(t); eye.lookAt(t); eye.updateMatrixWorld(true); let r = 0, l = 0; for (const o of B) for (const x of [-1, 1]) for (const y of [-1, 1]) { const q = v.set(x * o.userData.board[0], y * o.userData.board[1], 0).applyMatrix4(o.matrixWorld).project(eye).x; if (Math.abs(q) < 1.7) { r = Math.max(r, q - .98); l = Math.max(l, -q - .98); } } if (r + l < .003) break; t.x += (r - l) / 2 * D * tv * asp; D *= 1 + (r + l) / 2; } return { t, p: dir.multiplyScalar(D).add(t), d: D };
  }
  E.home = now => {
    if (!sim) return; const q = homePose(); moved = false; zoomTo = null;
    ctl.minDistance = q.d * (sim.cam.min || .3); ctl.maxDistance = q.d * (sim.cam.max || 1.6); ctl.maxPolarAngle = sim.cam.maxPolar || 1.48; ctl.minPolarAngle = .12;
    cam.near = q.d * .02; cam.far = Math.max(q.d * 12, 90); cam.updateProjectionMatrix();
    if (now || reduced()) { ctl.target.copy(q.t); cam.position.copy(q.p); ctl.update(); flying = null; } else flying = { u: 0, p0: cam.position.clone(), t0: ctl.target.clone(), ...q };
    E.dirty = true;
  };
  E.zoom = k => { moved = true; flying = null; const d = cam.position.distanceTo(ctl.target); zoomTo = K.clamp((zoomTo || d) * k, ctl.minDistance, ctl.maxDistance); E.dirty = true; };
  E.orbit = (da, dp) => { moved = true; flying = null; const o = cam.position.clone().sub(ctl.target), s = new T.Spherical().setFromVector3(o); s.theta += da; s.phi = K.clamp(s.phi + dp, ctl.minPolarAngle, ctl.maxPolarAngle); cam.position.copy(ctl.target).add(o.setFromSpherical(s)); E.dirty = true; };
  E.resize = () => {
    if (!R) return; const r = box.getBoundingClientRect(); W = Math.max(2, Math.round(r.width)); H = Math.max(2, Math.round(r.height)); 
    R.setPixelRatio(pr); R.setSize(W, H, false); const w = Math.round(W * pr), h = Math.round(H * pr); rt.setSize(w, h); bloom.setSize(w >> 1, h >> 1); ldr.setSize(w, h); fxaa.material.uniforms.p.value.set(1 / w, 1 / h); mirRT.setSize(w >> 1, h >> 1);
    if (sim && !moved) E.home(true); E.dirty = true; if (sim) E.render(); // a resized canvas is empty until it is drawn again
  };
  E.cameraTick = dt => {
    if (flying) { flying.u = Math.min(1, flying.u + dt / .6); const k = K.smooth(flying.u); cam.position.lerpVectors(flying.p0, flying.p, k); ctl.target.lerpVectors(flying.t0, flying.t, k); if (flying.u >= 1) flying = null; E.dirty = true; }
    if (zoomTo) { const o = cam.position.clone().sub(ctl.target), d = o.length(), n = reduced() ? zoomTo : d + (zoomTo - d) * Math.min(1, dt * 9); cam.position.copy(ctl.target).add(o.setLength(n)); if (Math.abs(n - zoomTo) < zoomTo * .002) zoomTo = null; E.dirty = true; }
    if (sim) { const p = sim.cam.pan || sim.cam.w * .3, c = sim.cam.target, t = ctl.target, ox = t.x, oy = t.y, oz = t.z; t.set(K.clamp(ox, c[0] - p, c[0] + p), K.clamp(oy, Math.max(c[1] - p * .3, sim.cam.floor || -9), c[1] + p * .5), K.clamp(oz, c[2] - p * .5, c[2] + p * .5)); cam.position.x += t.x - ox; cam.position.y += t.y - oy; cam.position.z += t.z - oz; }
    ctl.enableDamping = !flying; ctl.update(); // no leftover spin while the view returns home
  };
  E.render = () => {
    if (!sim || E.lost) return; const n = sim.views ? sim.views.length : 1, w = rt.width, h = rt.height; R.info.reset();
    const Hs = n > 1 ? H - barH : H; // split views stop above the control bar
    cam.aspect = W / (Hs / n);
    if (n === 1) { const [a, b] = insets(); cam.setViewOffset(W, H, 0, (b - a) / 2, W, H); } else cam.clearViewOffset();
    cam.near = cam.position.distanceTo(ctl.target) * .18; /* render targets hold 16-bit depth: a near plane further out stops thin layers flickering */ cam.updateProjectionMatrix(); cam.updateMatrixWorld(); if (sim.cull) sim.cull(cam.position); const mir = sim.mirror && lvl < 1; E.mirror.on.value = mir ? 1 : 0; R.shadowMap.autoUpdate = true; if (mir) { drawMirror(); R.shadowMap.autoUpdate = false; } R.setRenderTarget(rt); rt.scissorTest = false; R.clear();
    const hh = Math.floor(h * Hs / H / n), auto = R.autoClear; R.autoClear = n === 1;
    for (let i = 0; i < n; i++) {
      if (n > 1) { rt.viewport.set(0, h - hh * (i + 1), w, hh); rt.scissor.copy(rt.viewport); rt.scissorTest = true; } else rt.viewport.set(0, 0, w, h);
      R.setRenderTarget(rt);
      if (sim.view) sim.view(i);
      if (n > 1) R.clear();
      R.render(sim.scene, cam); layoutLabels(i, n, Hs);
    }
    rt.scissorTest = false; rt.viewport.set(0, 0, w, h); R.autoClear = false;
    if (bloomOn) bloom.render(R, null, rt, 0, false);
    R.autoClear = auto; quad.material.uniforms.t.value = rt.texture; quad.material.uniforms.split.value = n > 1 ? H / hh * pr : 0;
    R.setRenderTarget(ldr); quad.render(R); R.setRenderTarget(null); fxaa.render(R);
    E.stats.calls = R.info.render.calls; E.stats.tris = R.info.render.triangles; E.dirty = false;
  };
  /* Labels are DOM text so they stay sharp; they are pushed apart when they would overlap. */
  function layoutLabels(view, n, Hs) {
    const h = Hs / n, y0 = h * view, act = [];
    for (const l of sim.labels) {
      if (!l.els) l.els = [];
      let e = l.els[view];
      if (!e) { e = l.els[view] = document.createElement('div'); e.className = 'lb ' + (l.cls || ''); e.innerHTML = '<b></b><i></i>'; overlay.appendChild(e); e._t = null; }
      const txt = typeof l.text === 'function' ? l.text(view) : l.text; let show = !!txt && (!l.show || l.show(view));
      if (show) { l.at(v, view); v.project(cam); show = v.z < 1 && Math.abs(v.x) < 1.02 && Math.abs(v.y) < 1.0; }
      if (e._s !== show) { e.style.display = show ? '' : 'none'; e._s = show; }
      if (!show) continue;
      if (e._t !== txt) { e.firstChild.textContent = txt; e._t = txt; e._w = e.offsetWidth; e._h = e.firstChild.offsetHeight; }
      const x = (v.x * .5 + .5) * W, y = (-v.y * .5 + .5) * h; act.push({ e, x, y, w: e._w, h: e._h, pr: l.pr || 0, lift: l.lift === undefined ? 12 : l.lift });
    }
    act.sort((a, b) => b.pr - a.pr || b.y - a.y); const put = [], OB = (E.obs = E.obs || ['.caption', '.note', '.view-tools'].map(c => box.querySelector(c))).map(e => ({ l: e.offsetLeft - 5, r: e.offsetLeft + e.offsetWidth + 5, t: e.offsetTop - 5, b: e.offsetTop + e.offsetHeight + 6 })), meet = (o, a, cx) => o.r > o.l + 11 && cx - a.w / 2 < o.r && cx + a.w / 2 > o.l;
    for (const a of act) {
      const cx = K.clamp(a.x, a.w / 2 + 6, W - a.w / 2 - 6); let ty = a.y - a.lift - a.h, tries = 0, hit;
      const min = meet(OB[0], a, cx) ? OB[0].b : 10; ty = Math.min(ty, H - 8 - a.h); for (const o of OB.slice(1)) if (meet(o, a, cx) && ty + a.h > o.t) ty = Math.min(ty, o.t - a.h);
      do { hit = put.find(p => Math.abs(p.cx - cx) < (p.w + a.w) / 2 + 4 && ty < p.ty + p.h + 3 && ty + a.h + 3 > p.ty); if (hit) ty = hit.ty - a.h - 4; } while (hit && ++tries < 12);
      if (ty < min) { ty = min; if (put.some(p => Math.abs(p.cx - cx) < (p.w + a.w) / 2 + 4 && ty < p.ty + p.h + 3 && ty + a.h + 3 > p.ty)) { a.e.style.display = 'none'; a.e._s = false; continue; } } // no room: the more important label stays
      put.push({ cx, w: a.w, h: a.h, ty });
      a.e.style.transform = `translate(${(cx - a.w / 2).toFixed(1)}px,${(y0 + ty).toFixed(1)}px)`;
      const L = a.y - ty - a.h, i = a.e.lastChild; i.style.height = Math.max(0, L).toFixed(0) + 'px'; i.style.left = K.clamp(a.x - cx + a.w / 2, 4, a.w - 4).toFixed(0) + 'px';
    }
  }
  /* Step quality down on slow devices instead of dropping frames. */
  let acc = 0, cnt = 0;
  E.tune = ms => { if (!E.adaptive) return; acc += ms; if (++cnt < 45) return; const a = acc / cnt; acc = cnt = 0; if (a > 34 && lvl < 3) { lvl++; if (lvl === 1) { pr = Math.min(pr, 1); E.dirty = true; E.resize(); } if (lvl === 2) bloomOn = false; if (lvl === 3) { pr = .75; plain(sim); E.resize(); } } E.stats.level = lvl; };
  E.disposeSim = s => { stages.delete(s.scene); s.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { for (const k in m) if (m[k] && m[k].isTexture && k !== 'envMap') m[k].dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); if (o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } }); };
})();

/* ===== models/tools ===== */
/* Lofted hulls, aerofoils, trusses, clipping and scrolling for the moving-ground scenes, and the timing helper. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE;
  K.ACC = 0xdc143c; K.VEL = 0x1f74d6;
  /* Skin through a list of rings (arrays of [x, y, z] with equal length). Faces are turned outwards automatically. */
  K.loft = (rings, cap = true, uvOf) => {
    const m = rings.length, n = rings[0].length, P = [], U = [], I = [];
    rings.forEach((r, i) => { for (let j = 0; j <= n; j++) { const p = r[j % n]; P.push(p[0], p[1], p[2]); const q = uvOf ? uvOf(i, j / n) : [i / (m - 1), j / n]; U.push(q[0], q[1]); } });
    for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    let vol = 0; for (let k = 0; k < I.length; k += 3) { const [a, b, c] = [I[k] * 3, I[k + 1] * 3, I[k + 2] * 3]; vol += P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c]); }
    const flip = vol < 0; if (flip) for (let k = 0; k < I.length; k += 3) { const q = I[k]; I[k] = I[k + 1]; I[k + 1] = q; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const N = g.attributes.normal, v = new T.Vector3(), w = new T.Vector3();
    for (let i = 0; i < m; i++) { const a = i * (n + 1), b = a + n; v.fromBufferAttribute(N, a).add(w.fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); }
    if (!cap) return g;
    const q = g.toNonIndexed(), p2 = Array.from(q.attributes.position.array), n2 = Array.from(q.attributes.normal.array), u2 = Array.from(q.attributes.uv.array);
    for (const e of [0, m - 1]) {
      const r = rings[e], c = [0, 1, 2].map(k => r.reduce((s, p) => s + p[k], 0) / n), o = rings[e ? m - 2 : 1], oc = [0, 1, 2].map(k => o.reduce((s, p) => s + p[k], 0) / n), out = new T.Vector3(c[0] - oc[0], c[1] - oc[1], c[2] - oc[2]).normalize();
      for (let j = 0; j < n; j++) { let a = r[j], b = r[(j + 1) % n]; v.set(a[0] - c[0], a[1] - c[1], a[2] - c[2]).cross(w.set(b[0] - c[0], b[1] - c[1], b[2] - c[2])); if (v.dot(out) < 0) [a, b] = [b, a]; for (const p of [c, a, b]) { p2.push(...p); n2.push(out.x, out.y, out.z); u2.push(e ? 1 : 0, .5); } }
    }
    const f = new T.BufferGeometry(); f.setAttribute('position', new T.Float32BufferAttribute(p2, 3)); f.setAttribute('normal', new T.Float32BufferAttribute(n2, 3)); f.setAttribute('uv', new T.Float32BufferAttribute(u2, 2)); return f;
  };
  /* Smooth body along x. Station: [x, centre y, half width, height above centre, depth below centre, squareness (2 = ellipse), centre z].
     Texture u runs along x. Texture v runs round the section: 0 underside, 0.25 the +z side, 0.5 top, 0.75 the -z side. */
  K.hull = (st, o = {}) => {
    const M0 = o.along || 90, N = o.round || 48, f = st[0].length, rings = [], n = st.length, x0 = st[0][0], x1 = st[n - 1][0];
    const cr = (a, b, c, d, h0, h1, h2, t) => { // cubic with slopes limited so the skin never bulges between stations
      const s0 = (b - a) / h0, s1 = (c - b) / h1, s2 = (d - c) / h2, m1 = s0 * s1 <= 0 ? 0 : 2 * s0 * s1 / (s0 + s1), m2 = s1 * s2 <= 0 ? 0 : 2 * s1 * s2 / (s1 + s2), t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * b + (t3 - 2 * t2 + t) * h1 * m1 + (3 * t2 - 2 * t3) * c + (t3 - t2) * h1 * m2;
    };
    for (let i = 0; i <= M0; i++) {
      let u = i / M0; if (o.ends) u = K.lerp(u, .5 - .5 * Math.cos(Math.PI * u), o.ends);
      const x = K.lerp(x0, x1, u); let k = 0; while (k < n - 2 && Math.abs(x - x0) > Math.abs(st[k + 1][0] - x0)) k++;
      const A = st[Math.max(0, k - 1)], B = st[k], C = st[k + 1], D = st[Math.min(n - 1, k + 2)], h1 = C[0] - B[0], h0 = k ? B[0] - A[0] : h1, h2 = k < n - 2 ? D[0] - C[0] : h1, t = (x - B[0]) / h1, q = [x];
      for (let j = 1; j < f; j++) q.push(cr(k ? A[j] : 2 * B[j] - C[j], B[j], C[j], k < n - 2 ? D[j] : 2 * C[j] - B[j], h0, h1, h2, t));
      const e = 2 / (q[5] || 2), r = [];
      for (let j = 0; j < N; j++) { const a = -Math.PI / 2 + j / N * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), y = Math.sign(s) * Math.pow(Math.abs(s), e); r.push([x, q[1] + y * (s > 0 ? q[3] : q[4]), (q[6] || 0) + Math.sign(c) * Math.pow(Math.abs(c), e) * q[2]]); }
      rings.push(r);
    }
    const g = K.loft(rings, o.cap !== false, (i, v) => [(rings[i][0][0] - Math.min(x0, x1)) / Math.abs(x1 - x0), v]); return g;
  };
  /* Tapered wing with a rounded aerofoil section. The leading edge points to +x; the span runs along ±z (or up with o.up). */
  K.wing = o => {
    const N = 14, pr = []; for (let i = 0; i <= N; i++) { const x = .5 - .5 * Math.cos(Math.PI * i / N), y = 5 * (.2969 * Math.sqrt(x) - .126 * x - .3516 * x * x + .2843 * x ** 3 - .1036 * x ** 4); pr.push([x, y]); }
    const sec = [...pr.map(p => [p[0], p[1]]), ...pr.slice(1, -1).reverse().map(p => [p[0], -p[1]])], R = [], S = o.steps || 6;
    for (let i = 0; i <= S; i++) { const u = i / S, c = K.lerp(o.c0, o.c1, u), z = u * o.span, th = K.lerp(o.t0 || .12, o.t1 || o.t0 || .12, u) * c, le = -(o.sweep || 0) * u, d = (o.dih || 0) * u, cam = o.camber || 0;
      R.push(sec.map(([x, y]) => { const yy = y * th + cam * c * 4 * x * (1 - x), xx = -x * c, a = o.pitch || 0, X = le + xx * Math.cos(a) - yy * Math.sin(a), Y = xx * Math.sin(a) + yy * Math.cos(a); return o.up ? [X, z, Y] : [X, Y + d, z * (o.side || 1)]; })); }
    return K.loft(R);
  };
  K.rod = (b, mat, p, q, r = .02, s = 8) => { const a = new T.Vector3(...p), c = new T.Vector3(...q), d = c.clone().sub(a), L = d.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); a.add(c).multiplyScalar(.5); b.add(new T.CylinderGeometry(r, r, L, s), mat, a.toArray(), [e.x, e.y, e.z]); };
  /* Square lattice tower standing on (x, y, z) */
  K.truss = (b, mat, x, y, z, w, h, bays, r = .03) => {
    const h2 = w / 2, c = [[-h2, -h2], [h2, -h2], [h2, h2], [-h2, h2]];
    c.forEach(p => b.add(K.box(r * 2.4, h, r * 2.4), mat, [x + p[0], y + h / 2, z + p[1]]));
    for (let i = 0; i <= bays; i++) for (let k = 0; k < 4; k++) { const p = c[k], q = c[(k + 1) % 4], y0 = y + h * i / bays, y1 = y + h * (i + 1) / bays; K.rod(b, mat, [x + p[0], y0, z + p[1]], [x + q[0], y0, z + q[1]], r, 6); if (i < bays) K.rod(b, mat, i % 2 ? [x + p[0], y0, z + p[1]] : [x + q[0], y0, z + q[1]], i % 2 ? [x + q[0], y1, z + q[1]] : [x + p[0], y1, z + p[1]], r * .75, 6); }
  };
  const ZX = g => { g.rotateX(Math.PI / 2); return g; };
  K.zcyl = (r1, r2, h, s = 32) => ZX(K.cyl(r1, r2, h, s));
  K.zlathe = (p, s) => ZX(K.lathe(p, s));
  K.xlathe = (p, s) => { const g = K.lathe(p, s); g.rotateZ(-Math.PI / 2); return g; }; // profile axis along +x
  /* Paint with a drawn livery on a K.hull body */
  K.livery = (w, h, draw, o = {}) => new T.MeshPhysicalMaterial(Object.assign({ map: K.canvasTex(w, h, draw), metalness: .15, roughness: .32, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .8 }, o));
  /* Cuts everything in a group at x = ±half, the ends of the display base. */
  K.clip = (g, half) => {
    LAB.engine.renderer.localClippingEnabled = true;
    const pl = [new T.Plane(new T.Vector3(1, 0, 0), half), new T.Plane(new T.Vector3(-1, 0, 0), half)];
    g.traverse(o => { if (o.isMesh) o.material = K.once('clip' + half + o.material.uuid, () => { const m = o.material.clone(); m.clippingPlanes = pl; m.clipShadows = true; return m; }); }); return g;
  };
  /* Moving-ground scenery: the view travels with the vehicle, so the ground passes by exactly the distance travelled. */
  LAB.roller = (root, half) => {
    const it = [], tx = [];
    return {
      /* period P: the object returns every P metres. No period: it stands at one place, x0 metres ahead of the start. */
      add(g, x0, P) { K.clip(g, half); root.add(g); it.push({ g, x0, P }); return g; },
      /* make(): one stretch of scenery, len metres long and centred on x = 0. Two copies take turns, so the row never ends. */
      tile(make, len) { for (const k of [0, 1]) { const g = make(k); g.userData.r = len / 2; this.add(g, k * len, 2 * len); } },
      tex(t, P) { t.wrapS = T.RepeatWrapping; tx.push({ t, P }); return t; },
      set(s) { for (const o of it) { let x = (o.g.userData.x0 === undefined ? o.x0 : o.g.userData.x0) - s; if (o.P) x = ((x + o.P / 2) % o.P + o.P) % o.P - o.P / 2; o.g.position.x = x; o.g.visible = Math.abs(x) < half + (o.g.userData.r || 8); } for (const o of tx) o.t.offset.x = (s / o.P) % 1; }
    };
  };
  /* Flat ground strip with a drawn texture that repeats every P metres along x. */
  K.strip = (L, D, P, w, h, draw, mat = {}) => {
    const t = K.canvasTex(w, h, draw, { repeat: [1, 1] }); t.wrapT = T.ClampToEdgeWrapping; const g = new T.PlaneGeometry(L, D).rotateX(-Math.PI / 2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, (u.getX(i) - .5) * L / P);
    const m = K.mesh(g, new T.MeshStandardMaterial(Object.assign({ map: t, roughness: .92 }, mat)), null, null, false); m.tex = t; return m;
  };
  K.noise = (g, w, h, n, seed, a = .1) => { const r = K.rng(seed); for (let i = 0; i < n; i++) { const v = r() > .5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${r() * a})`; const s = 1 + r() * 2; g.fillRect(r() * w, r() * h, s, s); } };
  LAB.timed = (s, after) => {
    const end = () => { s.done = s.t >= s.tmax - 1e-6; if (after) after(); };
    s.t = 0; s.done = false; s.restart = () => { s.t = 0; s.done = false; };
    s.seek = t => { s.t = t > s.tmax - .05 * (s.fine || 1) ? s.tmax : t; end(); }; // the last slider step always reaches the end
    s.step = dt => { s.t = Math.min(s.tmax, s.t + dt); end(); };
    return s;
  };
  const F = LAB.fmt; LAB.sg = (v, d = 1) => (+v.toFixed(d) > 0 ? '+' : '') + F(v, d);
  K.base = (b, L, z0, z1, y, k = 1) => { const D = z1 - z0, z = (z0 + z1) / 2; b.add(K.rbox(L, .5 * k, D, .05 * k), M.satin(0x0a3058), [0, y - .25 * k, z]).add(K.box(L - .16 * k, .028 * k, .02 * k), M.glow(0xffc20e, .8), [0, y - .3 * k, z1 + .004 * k], [0, 0, 0], [1, 1, 1], true); };
})();

/* ===== models/parts ===== */
/* Shared materials, display screens, arrows and the view through the windows. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, E = LAB.engine;
  K.TAU = 2 * Math.PI; K.rad = d => d * Math.PI / 180; K.polar = (r, a, y = 0) => [r * Math.cos(a), y, -r * Math.sin(a)];
  K.PUSH = 0xff2f55; K.PULL = 0x2b95ff;
  const std = (k, o) => K.once(k, () => new T.MeshStandardMaterial(o)), phy = (k, o) => K.once(k, () => new T.MeshPhysicalMaterial(o));
  Object.assign(M, {
    shell: (c = 0xd9e1e8) => phy('shell' + c, { color: c, metalness: .1, roughness: .34, clearcoat: .8, clearcoatRoughness: .16, envMapIntensity: .9 }),
    frame: (c = 0x2a333f) => std('frame' + c, { color: c, metalness: .75, roughness: .42 }),
    steel: () => M.metal(0xc3ccd4, .22), chrome: () => M.metal(0xe6ecf0, .08), black: () => std('blk', { color: 0x12171d, metalness: .35, roughness: .5 }),
    copper: () => M.metal(0xd08a55, .3), cyan: (i = 1.6) => M.glow(0x46cfff, i), white: (i = 2) => M.glow(0xeaf6ff, i), gold: (i = 1.3) => M.glow(0xffb52e, i)
  });
  /* Screen with drawn content. set(key, draw) redraws only when the key changes. */
  K.screen = (w, h, px = 512, glow = .95) => {
    const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / w); const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    const m = K.mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: glow, roughness: .18 }), null, null, false); let key = null;
    m.userData.board = [w / 2, h / 2]; m.set = (k, draw) => { k += LAB.endKey || ''; if (k === key) return; key = k; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#04121f'; g.fillRect(0, 0, c.width, c.height); draw(g, c.width, c.height); t.needsUpdate = true; }; return m;
  };
  K.say = (m, a, b, col = '#7fe3ff') => m.set(a + '|' + b + col, (g, w, h) => { g.strokeStyle = 'rgba(90,200,255,.45)'; g.lineWidth = h * .02; g.strokeRect(h * .05, h * .05, w - h * .1, h * .9); g.textAlign = 'center'; g.fillStyle = '#a9c8dc'; g.font = `600 ${h * .19}px system-ui,sans-serif`; g.fillText(a, w / 2, h * .31); g.fillStyle = col; g.font = `800 ${h * .42}px system-ui,sans-serif`; g.fillText(b, w / 2, h * .76); });
  /* Force arrow. Red = push, blue = pull. put(point, heading, length, kind) */
  K.force = r => {
    const g = new T.Group(), mk = c => { const a = K.arrow(c, r), m = a.children[0].material; m.color.multiplyScalar(.3); m.emissiveIntensity = .72; g.add(a); return a; }, a = mk(K.PUSH), b = mk(K.PULL);
    g.put = (p, dir, len, push) => { g.position.set(...p); g.rotation.set(0, dir, 0); a.visible = b.visible = false; const q = push ? a : b; if (len > 1e-4) q.setLen(len); }; return g;
  };

  /* Straight rod between two points, updated every frame */
  K.link = (mat, r) => { const m = K.mesh(new T.CylinderGeometry(r, r, 1, 10), mat, null, null, false), a = new T.Vector3(), b = new T.Vector3(), up = new T.Vector3(0, 1, 0); m.put = (p, q) => { a.set(...p); b.set(...q); m.position.copy(a).add(b).multiplyScalar(.5); b.sub(a); const L = b.length(); m.visible = L > 1e-4; m.scale.y = Math.max(L, 1e-4); m.quaternion.setFromUnitVectors(up, b.normalize()); }; return m; };

  const city = () => K.canvasTex(4096, 1024, (g, w, h) => {
    const r = K.rng(11), s = g.createLinearGradient(0, 0, 0, h); [[0, '#061028'], [.4, '#12315c'], [.62, '#3f6f9c'], [.72, '#d9925a'], [.76, '#f0b070'], [1, '#1a2a44']].forEach(q => s.addColorStop(...q)); g.fillStyle = s; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 420; i++) { g.fillStyle = `rgba(255,255,255,${r() * .7})`; g.fillRect(r() * w, r() * h * .42, 1.6, 1.6); }
    for (let L = 0; L < 3; L++) { const c = [[62, 88, 120], [28, 48, 78], [9, 19, 38]][L]; g.fillStyle = `rgb(${c})`; let x = 0; g.beginPath(); g.moveTo(0, h);
      if (!L) { for (x = 0; x <= w; x += 8) g.lineTo(x, h * (.7 - .05 * Math.sin(x * .0046) - .035 * Math.sin(x * .0123 + 1) - .012 * Math.sin(x * .051))); g.lineTo(w, h); g.fill(); continue; }
      while (x < w) { const bw = 26 + r() * 74, bh = h * ((L === 1 ? .3 : .2) + r() * r() * (L === 1 ? .34 : .3)), y = h - bh; g.fillStyle = `rgb(${c})`; const k = r(); g.beginPath(); if (k < .3) { g.moveTo(x, h); g.lineTo(x + bw * .12, y); g.lineTo(x + bw * .5, y - bw * .55); g.lineTo(x + bw * .88, y); g.lineTo(x + bw, h); } else if (k < .5) { g.moveTo(x, h); g.quadraticCurveTo(x + bw * .2, y, x + bw * .5, y - 20); g.quadraticCurveTo(x + bw * .8, y, x + bw, h); } else g.rect(x, y, bw, bh); g.fill();
        for (let yy = y + 8; yy < h - 8; yy += 9) for (let xx = x + bw * .2; xx < x + bw * .8; xx += 7) if (r() < (L === 1 ? .16 : .24)) { g.fillStyle = r() < .7 ? `rgba(255,214,150,${.4 + r() * .6})` : 'rgba(130,220,255,.9)'; g.fillRect(xx, yy, 3.4, 3); }
        x += bw * (.75 + r() * .7); } }
  });
  LAB.city = city; LAB.std = std; LAB.phy = phy;
})();

/* ===== models/glassware ===== */
/* Bench instruments and glassware. Every function adds its parts to a batch, standing on (x, y, z). */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, W = LAB.ware = {}, one = [1, 1, 1];
  const glass = () => M.glass(0xd6eef8, .2), liq = c => LAB.phy('liq' + c, { color: c, roughness: .06, transparent: true, opacity: .74, clearcoat: 1, depthWrite: false });
  W.flask = (b, x, y, z, k = 1, c = 0x2f9fe0) => { // conical flask, 250 mL shape
    b.add(K.once('w-fl', () => K.lathe([[0, 0], [.04, 0], [.043, .004], [.041, .014], [.016, .092], [.0145, .1], [.0145, .128], [.018, .132]], 40)), glass(), [x, y, z], [0, 0, 0], [k, k, k]);
    b.add(K.once('w-fll', () => K.lathe([[0, .003], [.0405, .003], [.0395, .014], [.0275, .055], [0, .055]], 40)), liq(c), [x, y, z], [0, 0, 0], [k, k, k]);
  };
  W.beaker = (b, x, y, z, k = 1, c = 0xffb347) => {
    b.add(K.once('w-bk', () => K.lathe([[0, 0], [.034, 0], [.037, .004], [.037, .096], [.041, .1]], 40)), glass(), [x, y, z], [0, 0, 0], [k, k, k]);
    if (c) b.add(K.once('w-bkl', () => K.lathe([[0, .003], [.0352, .003], [.0352, .058], [0, .058]], 40)), liq(c), [x, y, z], [0, 0, 0], [k, k, k]);
  };
  W.cylinder = (b, x, y, z, c = 0x38d39f) => {
    b.add(K.once('w-cyb', () => K.lathe([[0, 0], [.034, 0], [.034, .006], [.014, .012], [0, .012]], 6)), M.shell(0x4aa3d8), [x, y, z]);
    b.add(K.once('w-cy', () => K.lathe([[0, .01], [.0135, .01], [.0135, .25], [.016, .256]], 32)), glass(), [x, y, z]).add(K.once('w-cyl', () => K.lathe([[0, .012], [.0125, .012], [.0125, .15], [0, .15]], 32)), liq(c), [x, y, z]);
  };
  W.bottle = (b, x, y, z, k = 1, c = 0x6b3b16, cap = 0x1f74d6) => {
    b.add(K.once('w-bo', () => K.lathe([[0, 0], [.038, 0], [.041, .004], [.041, .1], [.034, .118], [.017, .13], [.017, .142], [0, .142]], 32)), LAB.phy('bo' + c, { color: c, roughness: .12, clearcoat: 1, metalness: 0 }), [x, y, z], [0, 0, 0], [k, k, k]);
    b.add(K.once('w-boc', () => K.cyl(.0205, .0205, .024, 28)), M.satin(cap), [x, y + .15 * k, z], [0, 0, 0], [k, k, k]).add(K.once('w-bol', () => new T.CylinderGeometry(.0428, .0428, .05, 28, 1, true, -.9, 1.8)), M.satin(0xeef3f7), [x, y + .055 * k, z], [0, 0, 0], [k, k, k]);
  };
  W.tubes = (b, x, y, z) => {
    for (const e of [.035, .095]) b.add(K.rbox(.3, .01, .07, .004, 1), M.shell(0xdfe7ee), [x, y + e, z]); for (const s of [-1, 1]) b.add(K.rbox(.012, .11, .07, .004, 1), M.shell(0xdfe7ee), [x + s * .145, y + .055, z]);
    [0xe0405a, 0xffb347, 0x35c98f, 0x2f9fe0, 0x8a5be0, 0x35c98f].forEach((c, i) => { const q = x - .11 + i * .044; b.add(K.once('w-tt', () => K.lathe([[0, 0], [.006, .002], [.009, .009], [.009, .14], [.0105, .142]], 20)), glass(), [q, y + .006, z]).add(K.once('w-ttl', () => K.lathe([[0, .001], [.0075, .009], [.0075, .07], [0, .07]], 16)), liq(c), [q, y + .006, z]); });
  };
  W.microscope = (b, x, y, z, ry = 0) => {
    const c = Math.cos(ry), s = Math.sin(ry), at = (g, m, px, py, pz, rz = 0) => { const e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0, 0, rz)))); b.add(g, m, [x + px * c + pz * s, y + py, z - px * s + pz * c], [e.x, e.y, e.z]); }, w = M.shell(0xeaf0f4), d = M.black();
    at(K.rbox(.24, .045, .17, .018), w, 0, .023, 0); at(K.once('w-ma', () => K.extrude([[-.11, .04], [-.045, .04], [-.05, .2], [-.03, .28], [.07, .3], [.07, .34], [-.06, .345], [-.1, .29], [-.115, .16]], .062, .012)), w, 0, 0, 0);
    at(K.rbox(.15, .014, .14, .005), d, .03, .15, 0); at(K.cyl(.028, .034, .05, 28), d, .045, .115, 0); at(K.cyl(.034, .03, .03, 28), M.steel(), .045, .29, 0);
    for (const [q, r] of [[0, 0], [.024, .35], [-.024, -.35]]) at(K.cyl(.0075, .011, .06, 18), M.steel(), .045 + q, .255, 0, r); at(K.cyl(.017, .019, .13, 24), d, -.02, .4, .022, .6); at(K.cyl(.017, .019, .13, 24), d, -.02, .4, -.022, .6); at(K.rbox(.09, .05, .08, .02), w, .01, .35, 0);
    for (const e of [-1, 1]) at(K.zcyl(.024, .024, .02, 28), d, -.08, .1, e * .042); at(K.cyl(.014, .014, .006, 20), M.white(2.4), .045, .049, 0);
  };
  W.scope = (b, x, y, z) => {
    b.add(K.rbox(.4, .24, .2, .02), M.shell(0x5a6b7e), [x, y + .13, z]).add(K.rbox(.385, .22, .02, .008), M.black(), [x, y + .13, z + .095]);
    b.add(new T.PlaneGeometry(.23, .16), LAB.wave(0), [x - .06, y + .14, z + .111], [0, 0, 0], one, true); for (let i = 0; i < 6; i++) b.add(K.zcyl(.011, .012, .014, 20), M.steel(), [x + .085 + (i % 2) * .05, y + .19 - (i >> 1) * .05, z + .11]);
    for (let i = 0; i < 4; i++) b.add(K.zcyl(.008, .008, .02, 16), M.metal(0xd8b25a, .3), [x - .14 + i * .05, y + .038, z + .11]);
  };
  W.centrifuge = (b, x, y, z) => { b.add(K.lathe([[0, 0], [.15, 0], [.16, .02], [.16, .13], [.13, .19], [.05, .215], [0, .217]], 48), M.shell(0xe6edf2), [x, y, z]).add(new T.TorusGeometry(.158, .004, 8, 60), M.cyan(1.5), [x, y + .135, z], [Math.PI / 2, 0, 0], one, true).add(K.rbox(.12, .05, .03, .008), M.black(), [x, y + .06, z + .152]).add(K.box(.07, .02, .004), M.cyan(1.3), [x, y + .063, z + .169], [0, 0, 0], one, true); };
  W.tap = (b, x, y, z) => { b.add(K.rbox(.56, .03, .4, .02), M.steel(), [x, y - .005, z]).add(K.rbox(.48, .012, .32, .005), M.black(), [x, y + .008, z]).add(K.tube([[0, 0, -.17], [0, .2, -.17], [0, .33, -.15], [0, .36, -.07], [0, .3, -.01]], .012, 50, 14, false, .5), M.chrome(), [x, y, z]).add(K.cyl(.022, .026, .05, 24), M.chrome(), [x, y + .02, z - .17]); };
  W.stool = (b, x, z) => { // y = 0 is the floor
    b.add(K.cyl(.17, .165, .05, 48), M.rubber(), [x, .62, z]).add(new T.TorusGeometry(.168, .006, 8, 60), M.cyan(1.2), [x, .6, z], [Math.PI / 2, 0, 0], one, true).add(K.cyl(.025, .025, .5, 24), M.chrome(), [x, .34, z]).add(K.cyl(.04, .05, .1, 24), M.black(), [x, .1, z]); for (let i = 0; i < 5; i++) { const a = i * K.TAU / 5; b.add(K.rbox(.26, .03, .045, .012, 1), M.shell(0xb7c2cc), [x + .13 * Math.cos(a), .07, z - .13 * Math.sin(a)], [0, a, 0]).add(new T.SphereGeometry(.027, 16, 12), M.rubber(), [x + .25 * Math.cos(a), .027, z - .25 * Math.sin(a)]); }
  };
})();

/* ===== models/room ===== */
/* The science laboratory: counters, fume cupboard, glass cabinets, windows, shelves and light panels. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, E = LAB.engine, W = LAB.ware, one = [1, 1, 1], ZERO = [0, 0, 0];
  const wall = () => LAB.std('r-wall', { color: 0x46525f, roughness: .6, metalness: .05 }), panel = () => M.shell(0x6b7a8a), door = () => M.shell(0x74859a);
  LAB.wave = k => K.once('wave' + k, () => new T.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveIntensity: .75, roughness: .2, emissiveMap: K.canvasTex(512, 356, (g, w, h) => {
    g.fillStyle = '#04141f'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,190,230,.22)'; for (let x = 0; x <= w; x += 51) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += 51) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    ['#54e0ff', '#ffc04a'].forEach((c, j) => { g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); for (let x = 0; x < w; x += 3) g.lineTo(x, h * (.36 + j * .32) + Math.sin(x * (.035 + .02 * j + k * .01)) * h * .13); g.stroke(); });
  }) }));
  LAB.room = (sim, o = {}) => {
    const y = o.y === undefined ? -.9 : o.y, X = 5.2, ZB = -4.2, ZF = 5.4, H = 3.3, g = new T.Group(), side = [0, 1, 2, 3].map(() => new K.Batch()), up = new K.Batch(), b = side[0], b1 = side[1], low = new K.Batch(), lg = new T.Group(); g.position.y = y; sim.root.add(g); g.add(lg);
    // shell of the room: [axis length, position, turn]
    const walls = [[2 * X, [0, ZB], 0], [ZF - ZB, [-X, (ZB + ZF) / 2], Math.PI / 2], [ZF - ZB, [X, (ZB + ZF) / 2], -Math.PI / 2], [2 * X, [0, ZF], Math.PI]];
    const on = (w, geo, mat, u, yy, d, ns, rx = 0) => { const [, p, a] = walls[w], c = Math.cos(a), s = Math.sin(a), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromEuler(new T.Euler(0, a, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(rx, 0, 0)))); side[w].add(geo, mat, [p[0] + u * c + d * s, yy, p[1] - u * s + d * c], [e.x, e.y, e.z], one, ns); };
    const win = (w, u, wd) => { // window with the evening city behind it
      on(w, K.rbox(wd + .2, 1.62, .1, .03, 1), M.shell(0x7d8b9a), u, 1.95, .02); on(w, new T.PlaneGeometry(wd, 1.42), K.once('r-sky' + wd + w, () => { const m = new T.MeshBasicMaterial({ map: K.once('citytx', LAB.city) }); m.map = m.map.clone(); m.map.needsUpdate = true; m.map.repeat.set(wd * .1, .55); m.map.offset.set(.13 + w * .21, .16); m.color.setScalar(.95); return m; }), u, 1.95, .073, true);
      on(w, new T.PlaneGeometry(wd, 1.42), M.glass(0xcfe6ee, .06), u, 1.95, .09, true); const n = Math.round(wd / .95); for (let i = 1; i < n; i++) on(w, K.rbox(.05, 1.44, .07, .012, 1), M.shell(0x8d9aa8), u - wd / 2 + i * wd / n, 1.95, .09); on(w, K.rbox(wd + .3, .04, .18, .012, 1), M.shell(0xdfe7ee), u, 1.13, .1);
    };
    walls.forEach(([L], w) => {
      on(w, K.box(L, H, .1), wall(), 0, H / 2, -.05); on(w, K.rbox(L, .12, .06, .015, 1), M.black(), 0, .06, .03); on(w, K.box(L, .022, .02), M.cyan(1.1), 0, .135, .035, true); on(w, K.rbox(L, .2, .2, .03, 1), panel(), 0, H - .1, .1); on(w, K.box(L - .4, .03, .02), M.white(1.7), 0, H - .225, .14, true);
      const n = Math.round(L / 1.3); for (let i = 0; i < n; i++) on(w, K.rbox(L / n - .03, 2.72, .05, .02, 1), panel(), (i + .5 - n / 2) * L / n, 1.58, .012);
    });
    // counters with doors, along the back and the left wall
    const counter = (w, u0, u1) => { const L = u1 - u0, n = Math.round(L / .62), q = L / n, m = (u0 + u1) / 2; on(w, K.box(L, .1, .5), M.black(), m, .05, .29); on(w, K.box(L - .1, .014, .01), M.cyan(1.3), m, .085, .545, true); on(w, K.box(L, .74, .58), M.shell(0x4e5b69), m, .47, .3); on(w, K.rbox(L + .04, .045, .68, .012, 1), LAB.std('r-epoxy', { color: 0x1d252e, roughness: .28, metalness: .2 }), m, .868, .335); on(w, K.rbox(L, .1, .02, .006, 1), LAB.std('r-epoxy', {}), m, .94, .055);
      for (let i = 0; i < n; i++) { const u = u0 + (i + .5) * q; if (i % 3 === 1) for (let k = 0; k < 3; k++) { on(w, K.rbox(q - .016, .226, .025, .008, 1), door(), u, .235 + k * .236, .6); on(w, K.rbox(.2, .014, .02, .006, 1), M.steel(), u, .3 + k * .236, .622); } else { on(w, K.rbox(q - .016, .7, .025, .008, 1), door(), u, .472, .6); on(w, K.rbox(.014, .2, .02, .006, 1), M.steel(), u + (i % 3 ? -1 : 1) * (q / 2 - .06), .66, .622); } } };
    counter(0, -5.1, 5.1); counter(1, -2.6, 3.4);
    // glass wall cabinets
    const cab = (w, u, wd) => {
      on(w, K.box(wd, .84, .02), M.shell(0xcdd7e0), u, 1.98, .05); for (const e of [-1, 1]) on(w, K.rbox(.025, .86, .32, .008, 1), door(), u + e * wd / 2, 1.98, .2); for (const e of [1.555, 1.835, 2.115, 2.405]) on(w, K.rbox(wd, .02, .3, .006, 1), door(), u, e, .19); for (const e of [1.545, 2.385]) on(w, K.box(wd - .06, .008, .012), M.white(1.8), u, e, .33, true);
      for (const e of [-1, 1]) { on(w, new T.PlaneGeometry(wd / 2 - .02, .82), M.glass(0xcfe6ee, .09), u + e * wd / 4, 1.98, .355, true); on(w, K.rbox(.012, .16, .016, .005, 1), M.steel(), u + e * .035, 1.78, .365); on(w, K.rbox(.014, .84, .014, .004, 1), M.steel(), u + e * .012, 1.98, .355); }
      const [, p, a] = walls[w], c = Math.cos(a), s = Math.sin(a), r = K.rng(w * 7 + (u * 10 | 0)), C = [0x6b3b16, 0x1d5f8f, 0xdfe7ee, 0x6b3b16, 0x2f7d58];
      for (let k = 0; k < 3; k++) { const m = Math.floor(wd / .125); for (let i = 0; i < m; i++) { const q = u - wd / 2 + .08 + i * (wd - .12) / m, d = .17 + r() * .06, P = [p[0] + q * c + d * s, 1.566 + k * .28, p[1] - q * s + d * c], t = r(); if (t < .5) W.bottle(side[w], ...P, .9 + r() * .5, C[r() * 5 | 0], r() < .5 ? 0x1f74d6 : 0xdc143c); else if (t < .72) W.flask(side[w], ...P, 1.2, [0x2f9fe0, 0xffb347, 0x35c98f][r() * 3 | 0]); else if (t < .9) W.beaker(side[w], ...P, 1.3, r() < .5 ? 0x8a5be0 : 0xffb347); } }
    };
    cab(0, 2.35, 1.5); cab(0, 3.98, 1.5); cab(1, -1.7, 1.5); cab(1, 1.1, 1.5);
    // display wall
    cab(0, .15, 1.9);
    // fume cupboard
    { const u = -2.45, f = (geo, mat, du, yy, d, ns) => on(0, geo, mat, u + du, yy, d, ns); f(K.box(1.56, 1.5, .03), M.shell(0x8392a0), 0, 1.66, .07); for (const e of [-1, 1]) f(K.rbox(.09, 1.5, .72, .02), panel(), e * .78, 1.64, .38); f(K.rbox(1.66, .4, .76, .03), door(), 0, 2.4, .39); f(K.box(1.2, .02, .03), M.white(2.4), 0, 2.19, .5, true); f(K.rbox(1.0, .16, .02, .01), M.black(), -.1, 2.42, .775); f(new T.PlaneGeometry(.34, .12), LAB.wave(1), -.36, 2.42, .787, true); f(K.box(.28, .02, .004), M.cyan(1.5), .1, 2.42, .787, true);
      f(new T.PlaneGeometry(1.46, .66), M.glass(0xcfe6ee, .12), 0, 1.86, .7, true); f(K.rbox(1.48, .03, .03, .008, 1), M.steel(), 0, 1.53, .705); f(K.cyl(.17, .17, 1, 32), M.metal(0xa9b4be, .35), .3, 2.95, .36); f(K.cyl(.19, .19, .05, 32), M.black(), .3, 2.63, .36);
      W.flask(b, u - .4, .892, ZB + .34, 1.9, 0x35c98f); W.beaker(b, u - .08, .892, ZB + .42, 1.6, 0xffb347); b.add(K.rbox(.2, .05, .2, .012), M.shell(), [u + .36, .917, ZB + .36]).add(K.cyl(.07, .07, .008, 40), M.black(), [u + .36, .946, ZB + .36]); W.flask(b, u + .36, .95, ZB + .36, 1.6, 0xe0405a); }
    // instruments on the counters
    const yc = .892, zc = ZB + .36; W.microscope(b, -1.0, yc, zc, -.5); W.scope(b, -.35, yc, zc - .05); W.tubes(b, .22, yc, zc); W.flask(b, .55, yc, zc + .05, 1.5, 0x2f9fe0); W.beaker(b, .72, yc, zc - .06, 1.4, 0x8a5be0); W.tap(b, 1.5, yc, zc); W.cylinder(b, 2.0, yc, zc); W.cylinder(b, 2.12, yc, zc - .08, 0xffb347); W.centrifuge(b, 2.6, yc, zc); W.tubes(b, 3.15, yc, zc); W.bottle(b, 3.6, yc, zc, 1.3); W.bottle(b, 3.74, yc, zc - .05, 1.3, 0x1d5f8f, 0xdc143c); W.scope(b, 4.3, yc, zc - .05); W.bottle(b, -3.75, yc, zc, 1.4); W.flask(b, -4.0, yc, zc, 1.7, 0xffb347); W.centrifuge(b, -4.6, yc, zc);
    W.microscope(b1, -X + .36, yc, 2.2, .3); W.tubes(b1, -X + .36, yc, 1.4); W.scope(b1, -X + .4, yc, -.2); W.flask(b1, -X + .36, yc, .5, 1.8, 0x35c98f); W.beaker(b1, -X + .4, yc, .72, 1.6);
    // windows, door, shelves
    win(2, .4, 5.6); win(3, 1.6, 3.8); on(3, K.rbox(1.2, 2.3, .08, .03), M.black(), -2.6, 1.15, .04); for (const e of [-1, 1]) { on(3, K.rbox(.55, 2.14, .06, .02), door(), -2.6 + e * .28, 1.1, .08); on(3, K.box(.02, 1.4, .012), M.cyan(1.5), -2.6 + e * .05, 1.2, .115, true); }
    for (const u of [-3.1, 3.6]) { const w = 2; for (const e of [-.55, .55]) on(w, K.rbox(.04, 2.1, .42, .01, 1), M.frame(), u + e, 1.05, .24); for (let k = 0; k < 5; k++) { on(w, K.rbox(1.1, .03, .42, .01, 1), M.shell(0xb7c2cc), u, .12 + k * .47, .24); if (k < 4) for (let j = 0; j < 4; j++) on(w, K.rbox(.22, .16 + ((j + k) % 3) * .07, .3, .014, 1), [M.shell(0x3f77ad), door(), M.shell(0xd98a2b), M.frame(0x55647a)][(j + 2 * k) % 4], u - .39 + j * .26, .135 + (.16 + ((j + k) % 3) * .07) / 2 + k * .47, .24); } }
    // gas cylinders in a rack
    [[0x2f6fae], [0x3a8f63], [0x9aa5b0]].forEach(([c], i) => { const x = -X + .24, z = -2.1 - i * .27 - .3; b1.add(K.once('r-gas', () => K.lathe([[0, 0], [.105, 0], [.11, .02], [.11, 1.15], [.08, 1.27], [.03, 1.33], [0, 1.33]], 36)), M.paint(c), [x, 0, z]).add(K.cyl(.02, .02, .09, 18), M.metal(0xd8b25a, .3), [x, 1.37, z]).add(K.rbox(.09, .035, .035, .01, 1), M.metal(0xd8b25a, .3), [x + .04, 1.4, z]).add(K.zcyl(.03, .03, .02, 24), M.steel(), [x + .1, 1.42, z]); });
    // ceiling with light panels, a service carrier above the bench
    const lamp = M.white(2.1); for (const z of [-2.6, 0, 2.6]) for (const x of [-3.2, 0, 3.2]) up.add(K.rbox(2.3, .05, .5, .015, 1), M.shell(0x8795a6), [x, H - .03, z]).add(K.box(2.16, .02, .36), lamp, [x, H - .056, z], ZERO, one, true); for (const x of [-1.6, 1.6]) up.add(K.box(.02, .012, ZF - ZB - .5), M.cyan(1), [x, H - .01, .6], ZERO, one, true);
    for (const [z, r, m] of [[-1.35, .07, M.metal(0xb9c4cd, .35)], [-1.55, .035, M.copper()], [1.45, .05, M.metal(0xb9c4cd, .35)]]) up.add(K.cyl(r, r, 2 * X, 20), m, [0, H - .22, z], [0, 0, Math.PI / 2]);
    const [w0, w1, w2, w3, wu] = [...side, up].map(q => { const o = new T.Group(); q.build(o); o.children.forEach(m => { m.castShadow = m.receiveShadow = false; }); g.add(o); return o; });
    /* A wall or the ceiling is left out while the camera is outside it, so that it never blocks the view. */
    sim.cull = p => { w0.visible = p.z > ZB + .7; w1.visible = p.x > -X + .7; w2.visible = p.x < X - .5; w3.visible = p.z < ZF - .3; wu.visible = p.y < H + y - .4; }; W.stool(low, -1.75, -1.15); W.stool(low, 1.8, -1.0); low.build(lg);
    const ce = K.mesh(new T.PlaneGeometry(2 * X, ZF - ZB).rotateX(Math.PI / 2), LAB.std('r-ceil', { color: 0x55616e, roughness: .8, emissive: 0x55616e, emissiveIntensity: .12 }), [0, H, (ZF + ZB) / 2], null, false); ce.receiveShadow = false; g.add(ce);
    const f = K.mesh(new T.PlaneGeometry(2 * X, ZF - ZB).rotateX(-Math.PI / 2), LAB.std('r-floor', { roughness: .3, metalness: .1, envMapIntensity: .8, map: K.once('r-tiles', () => K.canvasTex(1024, 1024, (c, w) => { const r = K.rng(4); c.fillStyle = '#222b35'; c.fillRect(0, 0, w, w); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 62 + r() * 9 | 0; c.fillStyle = `rgb(${v - 14},${v},${v + 11})`; c.fillRect(i * 256 + 3, j * 256 + 3, 250, 250); } K.noise(c, w, w, 26000, 9, .1); }, { repeat: [4.6, 4.2] })) }), [0, 0, (ZF + ZB) / 2], null, false); g.add(f);
    return { g, hide: [f, lg] };
  };
  /* Laboratory island bench. Its polished top is at y = 0. */
  LAB.island = (sim, L, D, o = {}) => {
    const g = new T.Group(), b = new K.Batch(), h = .9; sim.root.add(g); const n = Math.round(L / .6), q = (L - .16) / n;
    b.add(K.rbox(L, .045, D, .014), LAB.std('r-epoxy', { color: 0x1d252e, roughness: .28, metalness: .2 }), [0, -.0285, 0]).add(K.box(L - .06, .012, .006), M.cyan(1.8), [0, -.058, D / 2 - .035], ZERO, one, true).add(K.box(L - .06, .012, .006), M.cyan(1.8), [0, -.058, -D / 2 + .035], ZERO, one, true).add(K.box(L - .14, .74, D - .16), M.shell(0x56636f), [0, -.425, 0]).add(K.box(L - .3, .1, D - .3), M.black(), [0, -.85, 0]);
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const x = (i + .5 - n / 2) * q; for (let k = 0; k < 3; k++) b.add(K.rbox(q - .014, .228, .02, .007, 1), door(), [x, -.19 - k * .238, s * (D / 2 - .075)]).add(K.rbox(.18, .013, .018, .005, 1), M.steel(), [x, -.125 - k * .238, s * (D / 2 - .058)]); }
    b.build(g);
    const top = K.mesh(new T.PlaneGeometry(L - .026, D - .026).rotateX(-Math.PI / 2), E.polished(new T.MeshStandardMaterial({ color: 0x252e39, roughness: .3, metalness: .2, envMapIntensity: .45 }), .42), [0, -.0048, 0], null, false); g.add(top);
    const r = LAB.room(sim, { y: -h, ...o }); sim.mirror = { y: -.005, hide: [g, ...r.hide] }; return g;
  };
})();

/* ===== models/rigs ===== */
/* Shared apparatus: arrows, motion paths, air jets, soft bodies, the air table and the hover puck. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, one = [1, 1, 1], ZERO = [0, 0, 0], AX = new T.Vector3(1, 0, 0), D = new T.Vector3();
  K.FORCE = 0xff2f55; K.SPEED = 0x2b95ff;
  /* Arrow for any direction. put(point, direction, length) */
  K.vec = (color, r) => { const g = new T.Group(), a = K.arrow(color, r), m = a.children[0].material; m.color.multiplyScalar(.3); m.emissiveIntensity = .78; g.add(a); g.put = (p, d, len) => { g.visible = len > 1e-4; if (!g.visible) return; g.position.set(...p); D.set(...d).normalize(); g.quaternion.setFromUnitVectors(AX, D); a.setLen(len); }; return g; };
  /* Motion in one line made of parts with constant acceleration: parts = [[duration, acceleration], ...] */
  K.motion = (x0, v0, parts) => {
    const q = []; let x = x0, v = v0, t = 0; for (const [d, a] of parts) { q.push({ t, d, a, x, v }); x += v * d + a * d * d / 2; v += a * d; t += d; }
    return { T: t, end: { x, v }, parts: q, at(u) { u = K.clamp(u, 0, t); let i = q.length - 1; while (i > 0 && u < q[i].t) i--; const p = q[i], w = u - p.t; return { x: p.x + p.v * w + p.a * w * w / 2, v: p.v + p.a * w, i }; } };
  };
  /* Air streaks that move along +x from x = 0 to x = len */
  LAB.jet = (n, len, spread, r = .0016, seed = 3) => {
    const g = new T.Group(), rnd = K.rng(seed), mt = new T.MeshBasicMaterial({ color: 0x9fe6ff, transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending }), geo = K.once('jetg', () => new T.CylinderGeometry(1, .3, 1, 6).rotateZ(Math.PI / 2)), it = [];
    for (let i = 0; i < n; i++) { const m = K.mesh(geo, mt, null, null, false); m.receiveShadow = false; g.add(m); it.push({ m, y: spread[0] * (rnd() - .5), z: spread[1] * (rnd() - .5), o: rnd(), k: .8 + rnd() * .5 }); }
    g.set = (t, on, speed = 1.2) => { g.visible = on; if (on) for (const q of it) { const u = (q.o + t * speed * q.k / len) % 1, w = Math.sin(Math.PI * u); q.m.position.set(u * len, q.y * (1 + u * .5), q.z * (1 + u * .1)); q.m.scale.set(Math.max(.001, len * .16 * w), r * w + 1e-5, r * w + 1e-5); } }; return g;
  };
  /* Soft ball. shape(top height, bottom height, top squareness, bottom squareness): the width follows from constant volume. */
  const I = n => { let s = 0; for (let i = 0; i < 48; i++) s += Math.pow(1 - Math.pow((i + .5) / 48, n), 2 / n); return s / 48; }, I2 = I(2);
  LAB.softBall = (r, mat, keep = 1) => {
    const g = new T.SphereGeometry(1, 56, 40), p = g.attributes.position, nr = g.attributes.normal, B = Float32Array.from(p.array), m = K.mesh(g, mat); m.frustumCulled = false; const sp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e); let last = '';
    m.shape = (ht, hb, nt = 2, nb = 2) => {
      const key = [ht, hb, nt, nb].map(v => v.toFixed(6)).join(); const b0 = r * Math.sqrt(2 * r * I2 / (ht * I(nt) + hb * I(nb))), b = m.width = r + (b0 - r) * keep; if (key === last) return; last = key;
      for (let i = 0; i < p.count; i++) { const x = B[3 * i], y = B[3 * i + 1], z = B[3 * i + 2], c = Math.hypot(x, z), up = y >= 0, n = up ? nt : nb, H = up ? ht : hb, q = Math.pow(c, 2 / n), Y = sp(y, 2 / n), cx = c > 1e-6 ? x / c : 0, cz = c > 1e-6 ? z / c : 0; p.setXYZ(i, b * q * cx, H * Y, b * q * cz); const a = Math.pow(q, n - 1) / b, d = sp(Y, n - 1) / H, l = Math.hypot(a, d) || 1; nr.setXYZ(i, a / l * cx, d / l, a / l * cz); }
      p.needsUpdate = nr.needsUpdate = true;
    }; m.shape(r, r); return m;
  };
  /* Air table: a flat top with many small holes. A puck floats on the air, so friction is almost zero. Surface at y = LAB.AIR. */
  LAB.AIR = .1;
  LAB.airTable = (root, b, hx, hz, dark) => {
    const Y = LAB.AIR, L = 2 * hx + .1, W = 2 * hz + .1; b.add(K.rbox(L, .05, W, .018), M.shell(0xdbe4eb), [0, Y - .034, 0]).add(K.box(L - .08, .007, .004), M.cyan(1.8), [0, Y - .036, W / 2 + .0005], ZERO, one, true).add(K.rbox(L - .16, .03, W - .14, .01), M.black(), [0, .035, 0]);
    for (const s of [-1, 1]) { for (const e of [-1, 1]) b.add(K.cyl(.028, .034, .03, 28), M.black(), [s * (hx - .1), .015, e * (hz - .08)]).add(K.cyl(.02, .02, .03, 24), M.steel(), [s * (hx - .1), .04, e * (hz - .08)]); b.add(K.rbox(L, .028, .03, .01), M.rubber(), [0, Y + .004, s * (hz + .032)]).add(K.rbox(.03, .028, W - .05, .01), M.rubber(), [s * (hx + .032), Y + .004, 0]); }
    const tx = K.canvasTex(2048, Math.round(2048 * hz / hx), (c, w, h) => { c.fillStyle = dark ? '#142130' : '#2f4254'; c.fillRect(0, 0, w, h); const q = w / 62; c.fillStyle = dark ? 'rgba(120,205,255,.34)' : 'rgba(190,220,240,.38)'; for (let y = q / 2; y < h; y += q) for (let x = q / 2; x < w; x += q) { c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); } c.strokeStyle = dark ? 'rgba(110,200,255,.35)' : 'rgba(150,200,235,.22)'; c.lineWidth = 3; for (let i = 1; i < 12; i++) { c.beginPath(); c.moveTo(i * w / 12, 0); c.lineTo(i * w / 12, h); c.stroke(); } for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(0, i * h / 8); c.lineTo(w, i * h / 8); c.stroke(); } });
    root.add(K.mesh(new T.PlaneGeometry(2 * hx, 2 * hz).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: tx, roughness: .32, metalness: .12, envMapIntensity: .7 }), [0, Y - .0075, 0], null, false));
  };
  LAB.puck = (r = .04, col = 0xff9d1e) => { const g = new T.Group(), b = new K.Batch(); b.add(K.lathe([[0, 0], [r * .94, 0], [r, .003], [r, .014], [r * .92, .018], [0, .018]], 56), M.shell(0xe6edf2)).add(new T.TorusGeometry(r * 1.0, .0026, 8, 56), M.black(), [0, .008, 0], [Math.PI / 2, 0, 0]).add(K.cyl(r * .72, r * .72, .004, 48), M.paint(col), [0, .019, 0]).add(new T.TorusGeometry(r * .5, .0018, 8, 48), M.cyan(2), [0, .0215, 0], [Math.PI / 2, 0, 0], one, true).add(K.cyl(r * .2, r * .24, .014, 28), M.steel(), [0, .027, 0]); return b.build(g); };
  /* Flat band on a surface, used to mark where a force acts */
  LAB.zone = (geo, color, op) => { const m = K.mesh(geo, new T.MeshBasicMaterial({ color, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide }), null, null, false); m.receiveShadow = false; return m; };
  /* Marks left at equal times, like a multi-flash photograph */
  LAB.dots = (root, n, r, col, op = 1) => { const m = new T.InstancedMesh(new T.RingGeometry(r * .55, r, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false }), n), o = new T.Object3D(); m.frustumCulled = false; root.add(m); m.put = list => { const c = Math.min(n, list.length); for (let i = 0; i < c; i++) { o.position.set(...list[i]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.count = c; m.instanceMatrix.needsUpdate = true; }; m.count = 0; return m; };
  /* Panel display on a stand */
  LAB.monitor = (root, b, w, h, x, y, z, px = 768) => { const s = K.screen(w, h, px); s.position.set(x, y, z); root.add(s); b.add(K.rbox(w + .024, h + .024, .016, .008), M.black(), [x, y, z - .0095]); if (y - h / 2 > .03) b.add(K.cyl(.007, .007, y - h / 2, 16), M.steel(), [x, (y - h / 2) / 2, z - .014]).add(K.cyl(.05, .056, .012, 40), M.black(), [x, .006, z - .014]); return s; };
})();

/* ===== models/beams ===== */
/* Apparatus for this chapter: glass tubes, glowing rays, moving particles, brass plates, coils, power supplies and stands. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, one = [1, 1, 1], ZERO = [0, 0, 0], HP = Math.PI / 2;
  K.NET = 0xffa51e; LAB.e = 1.602e-19;
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  /* Number in scientific notation */
  LAB.sci = (v, d = 2) => { if (!v) return '0'; let e = Math.floor(Math.log10(Math.abs(v)) + 1e-12), m = (v / 10 ** e).toFixed(d); if (Math.abs(+m) >= 10) { e++; m = (v / 10 ** e).toFixed(d); } return m.replace('-', '−') + ' × 10' + String(e).split('').map(c => SUP[c]).join(''); };
  M.brass = () => M.metal(0xd8b25a, .28);
  /* Bench with the laboratory around it. */
  LAB.bench = (span, L = 2.7, D = .95) => { const { scene, root } = LAB.engine.stage(span), s0 = { root }; LAB.island(s0, L, D, { plain: true }); const g = new T.Group(); root.add(g); return { scene, root, s0, g, b: new K.Batch() }; };
  /* A beam that is switched on and then stays on. Moving a control keeps it running. */
  LAB.beamRun = s => { Object.defineProperty(s, 'live', { get: () => s.t > 0 && s.done }); s.wake = () => { if (s.done || !s.t) s.t = s.ON; s.done = false; LAB.app.playing = true; }; return s; };
  /* Glass vessel turned about the x-axis. prof = [[x, radius], ...] joined by a smooth curve */
  LAB.vessel = (prof, n = 70) => { const c = new T.CatmullRomCurve3(prof.map(p => new T.Vector3(p[1], p[0], 0)), false, 'centripetal'); return K.xlathe(c.getPoints(n).map(p => [Math.max(0, p.x), p.y]), 64); };
  /* Glowing ray that follows f(u) = [x, y, z] from u = 0 to u = end. The path lies in an upright plane. */
  LAB.ray = (root, color, r = .004, halo = 3.6, dim = .2) => {
    const N = 72, S = 10, g = new T.Group(), hot = new T.Color(color).multiplyScalar(2.2), ix = []; for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; ix.push(a, b, a + S, b, b + S, a + S); }
    const mk = (rad, mat) => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(new Float32Array((N + 1) * S * 3), 3)); q.setIndex(ix); const m = new T.Mesh(q, mat); m.frustumCulled = false; g.add(m); return { q, rad, mat }; };
    const L = [mk(r, new T.MeshBasicMaterial({ color: hot, side: T.DoubleSide })), mk(r * halo, new T.MeshBasicMaterial({ color, transparent: true, opacity: dim, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }))]; root.add(g);
    g.tint = c => { L[0].mat.color.setHex(c).multiplyScalar(2.2); L[1].mat.color.setHex(c); };
    g.put = (f, end) => { g.visible = end > .001; if (!g.visible) return; for (const o of L) { const P = o.q.attributes.position; for (let i = 0; i <= N; i++) { const u = end * i / N, p = f(u), q = f(Math.min(1, u + .002)), w = f(Math.max(0, u - .002)); let tx = q[0] - w[0], ty = q[1] - w[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; for (let j = 0; j < S; j++) { const a = j / S * 2 * Math.PI, c = Math.cos(a) * o.rad, z = Math.sin(a) * o.rad; P.setXYZ(i * S + j, p[0] - ty * c, p[1] + tx * c, p[2] + z); } } P.needsUpdate = true; } };
    return g;
  };
  /* Many small glowing balls. put([[x, y, z, size?], ...]) */
  LAB.swarm = (root, n, r, color, k = 1.7) => { const m = new T.InstancedMesh(new T.SphereGeometry(r, 14, 10), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k) }), n), o = new T.Object3D(); m.frustumCulled = false; m.count = 0; root.add(m); m.tint = c => m.material.color.setHex(c).multiplyScalar(k); m.put = L => { const c = Math.min(n, L.length); for (let i = 0; i < c; i++) { o.position.set(L[i][0], L[i][1], L[i][2]); o.scale.setScalar(L[i][3] === undefined ? 1 : L[i][3]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.count = c; m.instanceMatrix.needsUpdate = true; }; return m; };
  /* Balls spaced evenly along a path, moving with time */
  LAB.along = (f, end, n, t, speed = .55) => { const L = []; for (let i = 0; i < n; i++) { const u = (i / n + t * speed) % 1; if (u <= end) L.push(f(u)); } return L; };
  /* Path of a charged particle: straight, curved between the plates, then straight again. All lengths in scene metres; shift = final height. */
  LAB.bent = (xs, x0, x1, xe, yc, z = 0) => { const L = x1 - x0, D = xe - x1, k = L / 2 + D, y = (x, h) => x <= x0 ? 0 : x <= x1 ? h * (x - x0) * (x - x0) / (2 * L * k) : h * (x - x1 + L / 2) / k; return { y, f: h => u => { const x = xs + (xe - xs) * u; return [x, yc + y(x, h), z]; } }; };
  /* Stand that holds a tube of radius r at height yc */
  LAB.cradle = (b, x, yc, r, z = 0) => { b.add(K.rbox(.12, .022, .24, .009), M.black(), [x, .012, z]).add(K.cyl(.011, .013, yc - r - .02, 20), M.steel(), [x, (yc - r) / 2, z]).add(new T.TorusGeometry(r + .007, .0075, 12, 60), M.shell(0x8d9aa8), [x, yc, z], [0, HP, 0]).add(K.rbox(.034, .034, .05, .008), M.paint(0x1f74d6), [x, yc - r - .018, z]); };
  /* Power supply with a display. Returns the display. */
  LAB.supply = (root, b, x, z, w = .27) => { b.add(K.rbox(w, .17, .19, .016), M.shell(0x5a6b7e), [x, .095, z]).add(K.rbox(w - .014, .152, .012, .006), M.black(), [x, .095, z + .093]).add(K.zcyl(.017, .019, .018, 28), M.steel(), [x + w / 2 - .036, .062, z + .107]).add(K.zcyl(.0085, .0085, .02, 18), M.paint(0xdc143c), [x + w / 2 - .036, .118, z + .106]).add(K.zcyl(.0085, .0085, .02, 18), M.paint(0x1f74d6), [x + w / 2 - .036, .142, z + .106]); const s = K.screen(w - .085, .1, 384); s.position.set(x - .024, .1, z + .1005); root.add(s); return s; };
  LAB.wire = (b, pts, c = 0xb3202f, r = .0052) => b.add(K.tube(pts, r, 60, 10, false, .5), M.satin(c));
  /* Pair of brass plates with holders, gap wide, from x0 to x1 */
  LAB.plates = (b, x0, x1, yc, gap, dz = .09) => { const x = (x0 + x1) / 2; for (const s of [-1, 1]) b.add(K.rbox(x1 - x0, .006, dz, .0025), M.brass(), [x, yc + s * (gap / 2 + .003), 0]).add(K.cyl(.004, .004, .05, 14), M.brass(), [x, yc + s * (gap / 2 + .03), 0]); };
  /* Pair of field coils facing each other across the tube */
  LAB.coils = (b, x, yc, R = .1, dz = .115) => { for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) b.add(new T.TorusGeometry(R + (i % 2) * .006, .0062, 10, 64), M.copper(), [x, yc, s * (dz + i * .0085)]); for (const e of [-.006, .032]) b.add(new T.TorusGeometry(R + .003, .0055, 8, 64), M.black(), [x, yc, s * (dz + e)]); b.add(K.rbox(.05, yc - R - .012, .04, .008), M.shell(0x8d9aa8), [x, (yc - R - .012) / 2, s * (dz + .012)]).add(K.rbox(.12, .02, .07, .008), M.black(), [x, .011, s * (dz + .012)]); } };
  /* Screen texture with a millimetre scale, seen from the front */
  LAB.spotView = (m, y, on, col, max, title) => m.set([y.toFixed(1), on, col, title].join(), (g, w, h) => {
    const cx = w * .5, cy = h * .56, k = h * .38 / max; g.strokeStyle = 'rgba(120,200,240,.2)'; g.lineWidth = 2; for (let i = -max; i <= max; i += 10) { g.beginPath(); g.moveTo(w * .2, cy - i * k); g.lineTo(w * .8, cy - i * k); g.stroke(); g.fillStyle = '#a9c8dc'; g.font = `600 ${h * .058}px system-ui,sans-serif`; g.textAlign = 'right'; g.fillText(LAB.fmt(i, 0), w * .17, cy - i * k + h * .02); }
    g.strokeStyle = 'rgba(230,248,255,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * .2, cy); g.lineTo(w * .8, cy); g.stroke(); g.textAlign = 'center'; g.fillStyle = '#dff3ff'; g.font = `700 ${h * .068}px system-ui,sans-serif`; g.fillText(title, cx, h * .095); g.textAlign = 'left'; g.fillStyle = '#a9c8dc'; g.font = `600 ${h * .052}px system-ui,sans-serif`; g.fillText('mm', w * .83, cy + h * .02);
    if (on) { const s = g.createRadialGradient(cx, cy - y * k, 0, cx, cy - y * k, h * .1); s.addColorStop(0, '#ffffff'); s.addColorStop(.25, col); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.fillRect(cx - h * .1, cy - y * k - h * .1, h * .2, h * .2); }
  });
  /* Soft round glow painted on a disc that faces along x. */
  LAB.glowDisc = (root, R, draw, pos) => { const m = K.mesh(new T.CircleGeometry(R, 64), new T.MeshBasicMaterial({ map: K.canvasTex(512, 512, draw), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), pos, [0, HP, 0], false); m.receiveShadow = false; root.add(m); return m; };
})();

/* ===== models/atoms ===== */
/* Shared parts for the atom labs: activity and mission frames, atom models, electron clouds, graphs, spectra and orbital boxes. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, F = LAB.fmt, one = [1, 1, 1], ZERO = [0, 0, 0];
  Object.assign(LAB, { h: 6.626e-34, c: 2.998e8, me: 9.109e-31, mp: 1.673e-27, eV: 1.602e-19, a0: 52.9 });
  LAB.PC = 0xff4a62; LAB.NC = 0xb9c6d2; LAB.EC = 0x4fb0ff;
  LAB.CAM = { target: [0, .37, .04], dir: [.14, .24, 1], w: 2.05, h: .98, wNarrow: 1.66, min: .28, max: 1.5, floor: .08 };
  const sup = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join(''); LAB.sup = sup;

  /* ---------- one activity ---------- */
  /* cfg.make(s, stage) builds the models and returns sync(), read(), labels and so on.
     cfg.live: 1 = switched on by the student and then follows every control; 2 = always running. */
  LAB.act = (cfg, here = cfg.place || (LAB.PLACE || [])[LAB.tabs.length]) => LAB.tabs.push(Object.assign({ hold: 1.6, note: '' }, cfg, { build() {
    const B = LAB.where(here, cfg.span || 3), s = { scene: B.scene, root: B.root, mirror: B.s0.mirror, cull: B.s0.cull, tmax: 5, ON: .6, k: 0, rows: [], labels: [], tried: '', cam: Object.assign({}, LAB.CAM, B.cam, cfg.cam), clock: () => s.t ? 'on' : 'ready', reset() { s.restart(); if (s.fresh) s.fresh(); }, clear() { s.rows.length = 0; }, manual() { Object.assign(s.P, cfg.start || {}); s.tried = ''; s.k = 0; s.reset(); if (cfg.live === 2) LAB.app.playing = true; }, note(row) { const k = row.join(); s.rows = s.rows.filter(r => r.join() !== k); s.rows.unshift(row); s.rows.length = Math.min(cfg.keep || 6, s.rows.length); } };
    LAB.timed(s, () => { if (s.after) s.after(); }); const st = s.step; s.step = dt => { s.k += dt; st(dt); };
    Object.assign(s, cfg.make(s, B)); if (cfg.live) { const op = s.onParam; LAB.beamRun(s); s.onParam = k => { s.tried = ''; if (op) op(k); if (cfg.live === 2 || s.t) s.wake(); }; }
    const sy = s.sync; s.sync = (...x) => { LAB.endKey = s.done ? '#' : ''; const r = sy.apply(s, x); LAB.endKey = ''; return r; }; // every board is drawn once more when a run ends
    B.b.build(B.g); return s;
  } }));

  /* ---------- five missions ---------- */
  /* missions[n] = { n: title, q: task, use: [controls], set: {start values}, check(P, s) → true or a hint, eff: why it works } */
  LAB.quest = cfg => {
    const Q = cfg.missions, got = new Set(), def = {}; cfg.params.forEach(p => { def[p.key] = p.def === undefined ? '' : p.def; });
    LAB.act(Object.assign({ nav: 'Challenge', startLabel: 'Check', pips: 5, hold: 2.6 }, cfg, {
      params: [{ key: 'm', type: 'choice', label: 'Mission', def: 1, physical: true, options: [1, 2, 3, 4, 5].map(v => ({ v, label: String(v) })) }, ...cfg.params.map(p => Object.assign({ physical: true, def: '' }, p, { show: s => Q[s.P.m].use.includes(p.key) })), { key: 'go', type: 'pad', label: 'Continue', options: [{ v: 'next', label: 'Next mission' }] }],
      make(s, B) {
        const o = cfg.make(s, B), rd = o.read, f0 = o.fresh, ns = { tmax: 2.2, clock: () => s.done ? 'checked' : s.t ? 'testing' : 'ready' };
        return Object.assign(ns, o, {
          passed: () => got, M: () => Q[s.P.m], ready: () => s.M().use.every(k => s.P[k] !== ''), fresh() { s.res = null; s.nudge = false; if (f0) f0(); }, load() { Object.assign(s.P, def, s.M().set || {}); s.reset(); }, manual() { s.load(); }, action() { s.P.m = s.P.m % 5 + 1; s.load(); return 'stop'; }, onParam(k) { LAB.app.playing = false; if (k === 'm') s.load(); },
          after() { if (!s.done || s.res) return; s.res = s.M().check(s.P, s); if (s.res === true && LAB.app.mode === 'manual') got.add(s.P.m); },
          read() { const m = s.P.m, q = s.M(); return { r: rd(), verdict: s.nudge ? ['equation', 'Choose first', q.q] : s.res === true ? ['equation rest', `Mission ${m} complete`, q.eff] : s.res ? ['equation', 'Not yet', s.res] : ['equation', `Mission ${m}: ${q.n}`, q.q] }; }
        });
      }
    }));
  };

  /* ---------- models ---------- */
  /* Round projector on the bench. The atom models float above it. */
  LAB.podium = (root, b, x = 0, z = 0, r = .2, top = .62) => {
    b.add(K.lathe([[0, 0], [r * 1.12, 0], [r * 1.12, .012], [r, .034], [r * .9, .04], [0, .04]], 64), M.black(), [x, 0, z]).add(new T.TorusGeometry(r * .95, .004, 8, 80), M.cyan(2.2), [x, .038, z], [HP, 0, 0], one, true).add(K.cyl(r * .55, r * .55, .006, 48), M.steel(), [x, .042, z]).add(K.cyl(r * .3, r * .3, .004, 40), M.cyan(1.2), [x, .046, z], ZERO, one, true);
    const g = new T.CylinderGeometry(r * 1.5, r * .32, top - .05, 48, 1, true), c = g.attributes.position, col = new Float32Array(c.count * 3); for (let i = 0; i < c.count; i++) { const v = c.getY(i) < 0 ? .16 : 0; col.set([v * .3, v * .75, v], i * 3); } g.setAttribute('color', new T.BufferAttribute(col, 3));
    const m = K.mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), [x, .05 + (top - .05) / 2, z], null, false); m.receiveShadow = false; root.add(m); return m;
  };
  /* Dark glass panel behind a floating model, so that small bright parts stand out. No height: a round panel of radius w. */
  LAB.backdrop = (root, b, x, y, w, h, z = -.15) => { const m = new T.MeshStandardMaterial({ color: 0x04101d, roughness: .5, metalness: .2, transparent: true, opacity: .985 }), t = .012; if (h) { root.add(K.mesh(K.rbox(w, h, .01, .005, 1), m, [x, y, z], null, false)); for (const s of [-1, 1]) b.add(K.rbox(w + .02, t, .018, .004), M.frame(0x3a4656), [x, y + s * h / 2, z]).add(K.rbox(t, h + .02, .018, .004), M.frame(0x3a4656), [x + s * w / 2, y, z]).add(K.cyl(.008, .008, y - h / 2, 14), M.steel(), [x + s * w * .36, (y - h / 2) / 2, z]).add(K.cyl(.04, .045, .012, 32), M.black(), [x + s * w * .36, .007, z]); } else { root.add(K.mesh(new T.CylinderGeometry(w, w, .01, 90).rotateX(HP), m, [x, y, z], null, false)); b.add(new T.TorusGeometry(w, .007, 10, 110), M.frame(0x3a4656), [x, y, z]).add(new T.TorusGeometry(w - .011, .0022, 8, 110), M.cyan(1.4), [x, y, z + .006], ZERO, one, true).add(K.cyl(.009, .009, y - w, 14), M.steel(), [x, (y - w) / 2, z]); } };
  const ball = (root, n, r, c, em = .12) => { const m = new T.InstancedMesh(new T.SphereGeometry(r, 26, 18), new T.MeshPhysicalMaterial({ color: c, roughness: .3, clearcoat: .8, emissive: c, emissiveIntensity: em }), n), o = new T.Object3D(); m.frustumCulled = false; m.count = 0; root.add(m); m.put = L => { const k = Math.min(n, L.length); for (let i = 0; i < k; i++) { o.position.set(L[i][0], L[i][1], L[i][2]); o.scale.setScalar(L[i][3] === undefined ? 1 : L[i][3]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; }; return m; };
  LAB.balls = ball;
  /* Close-packed cluster, nearest places first */
  const PACK = (() => { const L = []; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) for (let k = -5; k <= 5; k++) { const x = i + j * .5 + k * .5, y = j * .866 + k * .289, z = k * .8165; L.push([x + .21, y + .13, z + .07]); } return L.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)).slice(0, 240); })();
  /* Nucleus made of protons (red) and neutrons (grey). put(protons, neutrons, centre) */
  LAB.core = (root, r = .014, n = 120) => { const p = ball(root, n, r, LAB.PC), q = ball(root, n, r, LAB.NC); let key = ''; return { p, q, put(Z, N, c, sp = 1) { const k = [Z, N, c, sp].join(); if (k === key) return; key = k; const A = [], B = []; let z = 0; for (let i = 0; i < Z + N; i++) { const v = PACK[i], w = [c[0] + v[0] * r * 1.8 * sp, c[1] + v[1] * r * 1.8 * sp, c[2] + v[2] * r * 1.8 * sp]; if (Math.round((i + 1) * Z / (Z + N)) > z) { z++; A.push(w); } else B.push(w); } p.put(A); q.put(B); } }; };
  /* Electron shells drawn as rings that face the viewer. put([2, 8, 1], angle) */
  LAB.rings = (root, c, radii, col = LAB.EC, er = .0105) => { const mat = new T.MeshBasicMaterial({ color: 0x66c8ff, transparent: true, opacity: .55 }), R = radii.map(r => { const m = K.mesh(new T.TorusGeometry(r, .0017, 8, 110), mat, c, null, false); m.receiveShadow = false; root.add(m); return m; }), e = LAB.swarm(root, 60, er, col, 1.5); return { R, e, put(L, a) { const P = []; R.forEach((m, i) => { m.visible = !!L[i]; for (let k = 0; k < (L[i] || 0); k++) { const w = a * (1.5 / (i + 1)) * (i % 2 ? -1 : 1) + k / L[i] * 2 * Math.PI; P.push([c[0] + radii[i] * Math.cos(w), c[1] + radii[i] * Math.sin(w), c[2]]); } }); e.put(P); } }; };
  /* Wire ring facing the viewer; set(r) changes its size */
  LAB.hoop = (root, c, col = 0x66c8ff, op = .6, th = .0018) => { const m = K.mesh(new T.TorusGeometry(1, 1, 8, 120), new T.MeshBasicMaterial({ color: col, transparent: op < 1, opacity: op }), c, null, false), P = m.geometry.attributes.position, B = []; for (let i = 0; i <= 8; i++) for (let j = 0; j <= 120; j++) B.push([j / 120 * 2 * Math.PI, i / 8 * 2 * Math.PI]); m.frustumCulled = false; m.receiveShadow = false; root.add(m); let last = -1; m.size = r => { m.visible = r > .001; if (Math.abs(r - last) < 1e-5) return; last = r; B.forEach(([a, b], i) => { const q = r + th * Math.cos(b); P.setXYZ(i, q * Math.cos(a), q * Math.sin(a), th * Math.sin(b)); }); P.needsUpdate = true; }; return m; };
  /* Cloud of dots. set([x, y, z, ...], count, colour or function(i) → [r, g, b]) in metres round the centre */
  LAB.cloud = (root, n, size, c) => {
    const g = new T.BufferGeometry(), P = new Float32Array(n * 3), C = new Float32Array(n * 3), tx = K.once('dot', () => K.canvasTex(64, 64, (q, w) => { const r = q.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.45, 'rgba(255,255,255,.95)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, w, w); }));
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); const m = new T.Points(g, new T.PointsMaterial({ size, map: tx, vertexColors: true, transparent: true, depthWrite: false, alphaTest: .05, opacity: .9 })); m.position.set(...c); m.frustumCulled = false; root.add(m); g.setDrawRange(0, 0);
    m.fill = (L, col) => { const k = Math.min(n, L.length / 3); for (let i = 0; i < k * 3; i++) P[i] = L[i]; for (let i = 0; i < k; i++) { const q = col(i); C[3 * i] = q[0]; C[3 * i + 1] = q[1]; C[3 * i + 2] = q[2]; } g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; }; m.show = k => g.setDrawRange(0, Math.max(0, Math.min(n, k | 0))); return m;
  };

  /* ---------- light ---------- */
  /* Screen colour of light with a wavelength in nm */
  LAB.nm = l => { let r = 0, g = 0, b = 0; if (l < 380) return 0x7f5cff; if (l > 750) return 0x8a1c1c; if (l < 440) { r = (440 - l) / 60 * .75; b = 1; } else if (l < 490) { g = (l - 440) / 50; b = 1; } else if (l < 510) { g = 1; b = (510 - l) / 20; } else if (l < 580) { r = (l - 510) / 70; g = 1; } else if (l < 645) { r = 1; g = (645 - l) / 65; } else r = 1; const f = l < 420 ? .55 + .45 * (l - 380) / 40 : l > 700 ? .5 + .5 * (750 - l) / 50 : 1; return [r, g, b].reduce((s, v) => s * 256 + Math.round(255 * Math.pow(v * f, .8)), 0); };
  LAB.css = h => '#' + h.toString(16).padStart(6, '0');
  LAB.lightName = l => l < .01 ? 'gamma ray' : l < 10 ? 'X-ray' : l < 380 ? 'ultraviolet' : l < 435 ? 'violet' : l < 495 ? 'blue' : l < 570 ? 'green' : l < 590 ? 'yellow' : l < 620 ? 'orange' : l <= 750 ? 'red' : 'infrared';
  /* Wavy line of light from p to q, updated every frame. amp and wave are in metres. */
  LAB.wavy = (root, col, r = .003) => { const ray = LAB.ray(root, col, r, 3, .18); return { ray, tint: ray.tint, put(p, q, wave, amp, ph, end = 1) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L; ray.put(u => { const w = amp * Math.sin(2 * Math.PI * (u * L / wave - ph)) * Math.min(1, u * 8, (1.0001 - u) * 8); return [p[0] + ux * u * L - uy * w, p[1] + uy * u * L + ux * w, p[2] + (q[2] - p[2]) * u]; }, end); } }; };

  /* ---------- drawn screens ---------- */
  const font = (g, h, s, k = 600) => { g.font = `${k} ${h * s}px system-ui,sans-serif`; };
  /* Graph. o = { title, x: [min, max, name, ticks], y: [...], lines: [[points, colour, width, dash]], pts: [[x, y, colour]], bars: [[x, y, colour, half width]], text: [[x, y, words, colour]] } */
  LAB.graph = (m, key, o) => m.set(key, (g, w, h) => {
    const L = w * .13, R = w * .96, t = h * .16, B = h * .78, X = v => L + (v - o.x[0]) / (o.x[1] - o.x[0]) * (R - L), Y = v => B - (v - o.y[0]) / (o.y[1] - o.y[0]) * (B - t);
    g.textAlign = 'center'; g.fillStyle = '#dff3ff'; font(g, h, .07, 700); g.fillText(o.title, w / 2, h * .1); g.lineWidth = 2; g.fillStyle = '#a9c8dc'; font(g, h, .052);
    for (const v of o.x[3]) { g.strokeStyle = 'rgba(120,200,240,.16)'; g.beginPath(); g.moveTo(X(v), t); g.lineTo(X(v), B); g.stroke(); g.fillText(String(v).replace('-', '−'), X(v), B + h * .07); } g.textAlign = 'right'; for (const v of o.y[3]) { g.strokeStyle = 'rgba(120,200,240,.16)'; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(R, Y(v)); g.stroke(); g.fillText(String(v).replace('-', '−'), L - w * .012, Y(v) + h * .018); }
    g.strokeStyle = '#9fd4ec'; g.lineWidth = 3; g.beginPath(); g.moveTo(L, t); g.lineTo(L, B); g.lineTo(R, B); g.stroke(); g.textAlign = 'center'; font(g, h, .055, 700); g.fillStyle = '#cfe9f7'; g.fillText(o.x[2], (L + R) / 2, h * .955); g.textAlign = 'left'; g.fillText(o.y[2], L + w * .01, t - h * .015);
    g.save(); g.beginPath(); g.rect(L, t - 4, R - L + 6, B - t + 6); g.clip();
    for (const [x, y, c, d] of o.bars || []) { g.fillStyle = c; g.fillRect(X(x - d), Y(y), X(x + d) - X(x - d), B - Y(y)); }
    for (const [p, c, lw, dash] of o.lines || []) { g.strokeStyle = c; g.lineWidth = lw || 4; g.setLineDash(dash || []); g.beginPath(); p.forEach((q, i) => i ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1]))); g.stroke(); } g.setLineDash([]);
    for (const [x, y, c] of o.pts || []) { g.fillStyle = c; g.beginPath(); g.arc(X(x), Y(y), h * .024, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke(); } g.restore();
    for (const [x, y, s, c, al] of o.text || []) { g.fillStyle = c; g.textAlign = al || 'left'; font(g, h, .056, 700); g.fillText(s, X(x), Y(y)); }
  });
  /* Spectrum seen in a spectroscope. o = { title, lines: [[nm, strength]], band: continuous, dark: lines are missing, mark: nm } */
  LAB.spectrum = (m, key, o) => m.set(key, (g, w, h) => {
    const a = o.from || 380, z = o.to || 720, X = l => w * .04 + (l - a) / (z - a) * w * .92, t = h * .2, b = h * .72; g.textAlign = 'center'; g.fillStyle = '#dff3ff'; font(g, h, .085, 700); g.fillText(o.title, w / 2, h * .125); g.fillStyle = '#000'; g.fillRect(w * .04, t, w * .92, b - t);
    if (o.band) for (let x = X(Math.max(a, 380)); x < X(Math.min(z, 750)); x += 2) { const l = a + (x - w * .04) / (w * .92) * (z - a); g.fillStyle = LAB.css(LAB.nm(l)); g.fillRect(x, t, 2.5, b - t); }
    for (const [l, q] of o.lines || []) { if (l < a || l > z) continue; const x = X(l); if (o.dark) { g.fillStyle = `rgba(0,0,0,${.55 + .45 * q})`; g.fillRect(x - w * .003, t, w * .006, b - t); continue; } const c = LAB.css(l < 380 ? 0x8f74ff : LAB.nm(l)), k = g.createLinearGradient(x - w * .012, 0, x + w * .012, 0); k.addColorStop(0, 'rgba(0,0,0,0)'); k.addColorStop(.5, c); k.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = .3 + .7 * q; g.fillStyle = k; g.fillRect(x - w * .012, t, w * .024, b - t); g.fillStyle = c; g.fillRect(x - w * .0028, t, w * .0056, b - t); g.globalAlpha = 1; }
    font(g, h, .07); g.fillStyle = '#a9c8dc'; const st = z - a > 500 ? 200 : 50; for (let l = Math.ceil(a / st) * st; l <= z; l += st) { g.fillRect(X(l) - 1, b, 2, h * .035); g.fillText(l, X(l), b + h * .115); } g.fillText('wavelength in nm', w / 2, h * .955); if (o.mark) { g.fillStyle = '#ffd46a'; const x = X(o.mark); g.beginPath(); g.moveTo(x, t + 2); g.lineTo(x - h * .035, t - h * .055); g.lineTo(x + h * .035, t - h * .055); g.fill(); }
  });

  /* ---------- orbitals ---------- */
  /* Hydrogen-like wave functions, distances in Bohr radii. Only the shape matters, so the constants are left out. */
  const RAD = { '1s': r => Math.exp(-r), '2s': r => (2 - r) * Math.exp(-r / 2) * .177, '3s': r => (27 - 18 * r + 2 * r * r) * Math.exp(-r / 3) * .00712, '2p': r => r * Math.exp(-r / 2) * .102, '3p': r => r * (6 - r) * Math.exp(-r / 3) * .0157, '3d': r => r * r * Math.exp(-r / 3) * .00702 };
  const S3 = Math.sqrt(3), ANG = { s: () => 1, px: (x, y, z) => S3 * x, py: (x, y, z) => S3 * y, pz: (x, y, z) => S3 * z, dxy: (x, y, z) => 3.873 * x * y, dyz: (x, y, z) => 3.873 * y * z, dxz: (x, y, z) => 3.873 * x * z, dx2: (x, y, z) => 1.936 * (x * x - y * y), dz2: (x, y, z) => 1.118 * (3 * z * z - 1) };
  LAB.psi = (n, a) => { const R = RAD[n + a[0]], Y = ANG[a]; return (x, y, z) => { const r = Math.hypot(x, y, z) || 1e-6; return R(r) * Y(x / r, y / r, z / r); }; };
  LAB.radial = RAD;
  /* Dots taken at random with the chance |ψ|². Returns positions in Bohr radii and the sign of ψ. */
  LAB.sample = (n, a, count, seed = 5) => K.once(['smp', n, a, count, seed].join(), () => {
    const rnd = K.rng(seed), f = RAD[n + a[0]], Y = ANG[a], top = n * n * 3 + 8, NN = 900, cum = [0]; for (let i = 1; i <= NN; i++) { const r = top * (i - .5) / NN; cum.push(cum[i - 1] + r * r * f(r) ** 2); } const tot = cum[NN], P = new Float32Array(count * 3), sg = new Int8Array(count), R = new Float32Array(count), mx = a[0] === 's' ? 1 : a[0] === 'p' ? 3 : a === 'dz2' ? 5 : 3.75;
    for (let i = 0; i < count; i++) { const u = rnd() * tot; let lo = 0, hi = NN; while (hi - lo > 1) { const q = lo + hi >> 1; if (cum[q] < u) lo = q; else hi = q; } const r = top * (lo + rnd()) / NN; let x, y, z, v; do { z = 2 * rnd() - 1; const p = 2 * Math.PI * rnd(), q = Math.sqrt(1 - z * z); x = q * Math.cos(p); y = q * Math.sin(p); v = Y(x, y, z); } while (rnd() * mx > v * v); P.set([x * r, y * r, z * r], i * 3); sg[i] = f(r) * v < 0 ? -1 : 1; R[i] = r; } return { P, sg, R };
  });
  /* Smooth surface of an orbital that holds most of the electron. z points up in the scene. */
  LAB.lobes = (root, n, a, scale, iso, res = 44) => { const m = lobe(n, a, scale, iso, res).clone(); root.add(m); return m; };
  const lobe = (n, a, scale, iso, res) => K.once(['lobe', n, a, scale, iso].join(), () => {
    const f = LAB.psi(n, a), g = new T.Group(), L = (n * n * 1.5 + 5) * scale, h = 2 * L / res; for (const s of [1, -1]) { const geo = LAB.sdf.mesh((x, y, z) => (iso - s * f(x / scale, -z / scale, y / scale)) * 1e-3 / iso, [-L, -L, -L], [L, L, L], h); if (!geo.attributes.position.count) continue; const m = K.mesh(geo, new T.MeshPhysicalMaterial({ color: s > 0 ? 0xffa51e : 0x3a8fff, roughness: .28, clearcoat: .9, transparent: true, opacity: .9, side: T.FrontSide, emissive: s > 0 ? 0x6b3a00 : 0x062a66, emissiveIntensity: .5 }), null, null, false); g.add(m); } return g;
  });

  /* ---------- orbital boxes ---------- */
  /* The order of filling, with the number of boxes in each subshell */
  LAB.SUB = [['1s', 1], ['2s', 1], ['2p', 3], ['3s', 1], ['3p', 3], ['4s', 1], ['3d', 5], ['4p', 3]];
  LAB.EL = ' H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr'.split(' ');
  LAB.NAME = ',Hydrogen,Helium,Lithium,Beryllium,Boron,Carbon,Nitrogen,Oxygen,Fluorine,Neon,Sodium,Magnesium,Aluminium,Silicon,Phosphorus,Sulphur,Chlorine,Argon,Potassium,Calcium,Scandium,Titanium,Vanadium,Chromium,Manganese,Iron,Cobalt,Nickel,Copper,Zinc,Gallium,Germanium,Arsenic,Selenium,Bromine,Krypton'.split(',');
  /* Electrons in each subshell of a neutral atom in its ground state. rule = true gives the plain filling order (no exceptions). */
  LAB.fill = (Z, rule) => { const o = {}; let e = Z; for (const [n, k] of LAB.SUB) { const q = Math.min(e, 2 * k); if (q > 0) o[n] = q; e -= q; } if (!rule && Z === 24) { o['4s'] = 1; o['3d'] = 5; } if (!rule && Z === 29) { o['4s'] = 1; o['3d'] = 10; } return o; };
  /* Boxes for q electrons in k orbitals by Hund's rule: [[1], [1, -1], ...] */
  LAB.hund = (q, k) => Array.from({ length: k }, (_, i) => (q > i ? [1] : []).concat(q > k + i ? [-1] : []));
  const ORD = ['1s', '2s', '2p', '3s', '3p', '3d', '4s', '4p'];
  LAB.conf = (o, core) => { let L = ORD.filter(k => o[k]), pre = ''; if (core) for (const [s, c] of [['Ar', { '1s': 2, '2s': 2, '2p': 6, '3s': 2, '3p': 6 }], ['Ne', { '1s': 2, '2s': 2, '2p': 6 }], ['He', { '1s': 2 }]]) if (Object.keys(c).every(k => o[k] === c[k]) && L.length > Object.keys(c).length) { pre = `[${s}] `; L = L.filter(k => !c[k]); break; } return pre + L.map(k => k + sup(o[k])).join(' '); };
  LAB.lone = o => Object.entries(o).reduce((s, [k, q]) => { const n = LAB.SUB.find(x => x[0] === k)[1]; return s + (q > n ? 2 * n - q : q); }, 0);
  /* Rack of orbital boxes standing on the bench: higher boxes have more energy. put({ '1s': [[1, -1]], ... }, lit) */
  LAB.rack = (root, b, x0, z, subs = LAB.SUB, o = {}) => {
    const W = o.box || .108, gap = .008, AS = Math.min(2.4, W / .076), TS = Math.min(1.7, W / .1), Y = o.y || { '1s': .09, '2s': .23, '2p': .3, '3s': .42, '3p': .49, '4s': .61, '3d': .68, '4p': .81 }, XX = Object.assign({ '1s': 0, '2s': 0, '2p': .24, '3s': 0, '3p': .24, '4s': 0, '3d': .72, '4p': .24 }, o.x), sp = {}, arrow = (c) => { const pts = [[0, -.026], [.0042, -.026], [.0042, .006], [.0125, .006], [0, .028]], m = new T.InstancedMesh(K.lathe(pts, 18), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .9, roughness: .4 }), 40); m.frustumCulled = false; m.count = 0; root.add(m); return m; }, up = arrow(0xffa51e), dn = arrow(0x3f9dff), ob = new T.Object3D(), cell = {}, base = new T.MeshStandardMaterial({ color: 0x0b1c2e, roughness: .5, metalness: .2 });
    for (const [n, k] of subs) { const y = Y[n], x1 = x0 + XX[n]; sp[n] = []; cell[n] = []; for (let i = 0; i < k; i++) { const x = x1 + i * (W + gap); b.add(K.rbox(W, W * .92, .014, .006, 1), M.shell(0x8fa3b6), [x, y, z - .012]); const m = K.mesh(K.rbox(W - .012, W * .92 - .012, .012, .004, 1), base.clone(), [x, y, z - .007], null, false); root.add(m); cell[n].push(m); sp[n].push([x, y]); }
      const t = K.mesh(new T.PlaneGeometry(.1 * TS, .05 * TS), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: K.canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#ffffff'; g.font = `800 ${h * .84}px system-ui,sans-serif`; g.textAlign = 'center'; g.fillText(n, w / 2, h * .78); }) }), [x1 - W / 2 - .05 * TS, y, z + .002], null, false); t.receiveShadow = false; t.renderOrder = 5; root.add(t); }
    return { sp, cell, put(q, lit, bad) { let u = 0, d = 0; for (const n in sp) sp[n].forEach(([x, y], i) => { const e = (q[n] || [])[i] || []; cell[n][i].material.color.setHex(bad === n ? 0x6b1526 : lit === n || lit === n + i ? 0x0d5a86 : 0x0b1c2e); e.forEach((v, j) => { const g = v > 0 ? up : dn; ob.position.set(x + (e.length > 1 ? (j - .5) * W * .4 : 0), y, z + .012); ob.scale.setScalar(AS); ob.rotation.set(0, 0, v > 0 ? 0 : Math.PI); ob.updateMatrix(); g.setMatrixAt(v > 0 ? u++ : d++, ob.matrix); }); }); up.count = u; dn.count = d; up.instanceMatrix.needsUpdate = dn.instanceMatrix.needsUpdate = true; } };
  };
  /* Boxes of a whole atom from its configuration */
  LAB.boxesOf = o => { const r = {}; for (const [n, k] of LAB.SUB) r[n] = LAB.hund(o[n] || 0, k); return r; };
  /* Lamp housing that shines along +x */
  LAB.lamp = (b, x, y, z = 0) => { b.add(K.xlathe([[0, -.12], [.05, -.12], [.06, -.105], [.06, .04], [.05, .06], [.024, .07], [.024, .1], [.018, .1], [.018, .06], [0, .06]], 44), M.shell(0xe6edf2), [x, y, z]).add(new T.TorusGeometry(.0605, .004, 8, 50), M.paint(0x1f74d6), [x - .06, y, z], [0, HP, 0]).add(K.cyl(.01, .012, y - .05, 18), M.steel(), [x - .03, (y - .05) / 2, z]).add(K.rbox(.13, .02, .13, .008), M.black(), [x - .03, .011, z]); };
})();

/* ===== models/places ===== */
/* Where a scene happens. Bench experiments stay in the laboratory; everything else stands in a place that fits it:
   stage (open platform for models, cards and boards), mountain, river, farm, plant, track, kitchen. The ground or table top is y = 0. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, bench = LAB.bench, rnd = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const sm = u => u * u * (3 - 2 * u), noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = sm(x - i), b = sm(y - j), h = (p, q) => rnd(p * 1.37 + q * 57.31, 3); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
  const fbm = (x, y, n = 4) => { let v = 0, a = .5; for (let i = 0; i < n; i++) { v += a * noise(x, y); x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; a *= .5; } return v; }, ridge = (x, y, n = 5) => { let v = 0, a = .5; for (let i = 0; i < n; i++) { const q = 1 - Math.abs(2 * noise(x, y) - 1); v += a * q * q; x = x * 2.07 + 5.3; y = y * 2.07 + 1.9; a *= .5; } return v; };
  LAB.noise = { noise, fbm, ridge };
  /* Land from a height function. colour(x, z, height, steepness) */
  LAB.land = (x0, x1, z0, z1, nx, nz, h, colour, o = {}) => { const g = new T.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-HP), p = g.attributes.position, c = new Float32Array(p.count * 3), C = new T.Color(), e = (x1 - x0) / nx; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (x0 + x1) / 2, z = p.getZ(i) + (z0 + z1) / 2, y = h(x, z), s = Math.hypot(h(x + e, z) - y, h(x, z + e) - y) / e; p.setXYZ(i, x, y, z); C.setHex(colour(x, z, y, s)); c[3 * i] = C.r; c[3 * i + 1] = C.g; c[3 * i + 2] = C.b; } g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .96, metalness: 0, envMapIntensity: .25 }, o))); m.receiveShadow = true; return m; };
  /* Sky with soft clouds, drawn once */
  const sky = (top, low, cloud = .8, seed = 1) => { const t = K.canvasTex(1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(.5, low); g.addColorStop(1, low); c.fillStyle = g; c.fillRect(0, 0, w, h); if (cloud) for (let i = 0; i < 26; i++) { const x = rnd(i, seed) * w, y = h * (.3 + .17 * rnd(i, seed + 1)), s = 14 + 34 * rnd(i, seed + 2) * (1.3 - y / h); for (let k = 0; k < 16; k++) { const px = x + (rnd(i * 31 + k, 4) - .5) * s * 5, py = y + (rnd(i * 31 + k, 5) - .5) * s * .7, r = s * (.35 + .6 * rnd(i * 31 + k, 6)), q = c.createRadialGradient(px, py, 0, px, py, r); q.addColorStop(0, `rgba(255,255,255,${.2 * cloud})`); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; for (const d of [-w, 0, w]) { c.setTransform(1, 0, 0, 1, d, 0); c.fillRect(px - r, py - r, 2 * r, 2 * r); } c.setTransform(1, 0, 0, 1, 0, 0); } } }); const m = new T.Mesh(new T.SphereGeometry(70, 40, 24), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false })); m.renderOrder = -10; m.rotation.y = 2.2; return m; };
  /* Many equal things in one draw call. L = [[x, y, z, size, turn, colour?]] */
  const many = (g, m, L, shadow = true) => { const I = new T.InstancedMesh(g, m, L.length), o = new T.Object3D(), c = new T.Color(); L.forEach(([x, y, z, s, a = 0, col], i) => { o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = a; o.updateMatrix(); I.setMatrixAt(i, o.matrix); if (col !== undefined) I.setColorAt(i, c.setHex(col)); }); I.castShadow = shadow; I.receiveShadow = true; I.frustumCulled = false; return I; };
  const std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .9, metalness: 0, envMapIntensity: .3 }, o)), merge = L => { const n = L.reduce((s, g) => s + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3); let k = 0; L.forEach(g => { P.set(g.attributes.position.array, k); N.set(g.attributes.normal.array, k); k += g.attributes.position.array.length; }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g; };
  const pine = () => merge([[.34, .5, .38], [.27, .46, .62], [.18, .42, .86]].map(([r, h, y]) => new T.ConeGeometry(r, h, 9).translate(0, y, 0).toNonIndexed())), leafy = () => merge([[0, .78, 0, .34], [.22, .66, .06, .24], [-.22, .68, -.04, .25], [.03, .66, .22, .24], [0, 1, 0, .24]].map(([x, y, z, r]) => new T.IcosahedronGeometry(r, 1).translate(x, y, z).toNonIndexed())), trunk = () => new T.CylinderGeometry(.035, .05, .5, 8).translate(0, .22, 0);
  const wood = (root, kind, L) => { const C = kind === 'pine' ? [0x1c4a2a, 0x245a30, 0x173f27] : [0x3a7a2c, 0x4a8a30, 0x2f6c2a]; root.add(many(kind === 'pine' ? pine() : leafy(), std(0xffffff, { flatShading: true }), L.map((q, i) => [...q.slice(0, 4), q[4] || i, C[i % 3]])), many(trunk(), std(0x4a3222), L, false)); };
  LAB.wood = wood;
  const day = (S, span, o = {}) => { S.scene.fog = new T.Fog(o.fog || 0xa8cbe6, o.near || 9, o.far || 60); S.scene.background = new T.Color(o.fog || 0xa8cbe6); S.scene.traverse(q => { if (q.isHemisphereLight) { q.color.setHex(o.up || 0xbfe0ff); q.groundColor.setHex(o.down || 0x5a6a48); q.intensity = o.hemi || .62; } if (q.isDirectionalLight) { if (q.castShadow) { q.color.setHex(o.sun || 0xfff0d2); q.intensity = o.key || 1.5; } else q.intensity = .18; } }); };
  const scene = (span, o) => { const S = LAB.engine.stage(span), g = new T.Group(); S.root.add(g); return { scene: S.scene, root: S.root, s0: { root: S.root }, g, b: new K.Batch(), S }; };
  /* Table of planks with its top at y = 0 */
  const table = (root, L, D, h, c = 0x8a5a32) => { const b = new K.Batch(), n = 5, m = std(c, { roughness: .7 }), m2 = std(0x7a4c28, { roughness: .75 }); for (let i = 0; i < n; i++) b.add(K.rbox(L, .04, D / n - .008, .006, 1), i % 2 ? m : m2, [0, -.021, (i + .5 - n / 2) * D / n]); for (const x of [-1, 1]) for (const z of [-1, 1]) b.add(K.rbox(.07, h, .07, .008, 1), m2, [x * (L / 2 - .12), -.04 - h / 2, z * (D / 2 - .1)]); b.build(root); };
  const P = {
    stage(span) { const B = scene(span), { root, S } = B, W = K.canvasTex(512, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#04101e'); g.addColorStop(.36, '#0a2036'); g.addColorStop(.52, '#143a58'); g.addColorStop(.6, '#0a1f34'); g.addColorStop(1, '#030a14'); c.fillStyle = g; c.fillRect(0, 0, w, h); }), dome = new T.Mesh(new T.SphereGeometry(60, 32, 20), new T.MeshBasicMaterial({ map: W, side: T.BackSide, depthWrite: false, fog: false })), glow = K.canvasTex(512, 512, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(70,130,180,.55)'); g.addColorStop(.45, 'rgba(34,74,112,.4)'); g.addColorStop(1, 'rgba(6,18,32,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }); dome.renderOrder = -10; S.scene.background = new T.Color(0x04101e); root.add(dome);
      const top = new T.Mesh(new T.CircleGeometry(1.5, 96).rotateX(-HP), LAB.engine.polished(new T.MeshStandardMaterial({ color: 0x16283a, roughness: .35, metalness: .2, envMapIntensity: .35 }), .3)); top.position.y = -.0048; top.receiveShadow = true; const base = K.mesh(new T.CylinderGeometry(1.5, 1.56, .07, 96, 1, true), M.shell(0x2a4258), [0, -.04, 0]), rim = K.mesh(new T.TorusGeometry(1.5, .005, 10, 160).rotateX(HP), M.cyan(1.5), [0, -.004, 0], null, false), pool = K.mesh(new T.PlaneGeometry(9, 9).rotateX(-HP), new T.MeshBasicMaterial({ map: glow, transparent: true, depthWrite: false }), [0, -.08, 0], null, false); root.add(top, base, rim, pool); B.s0.mirror = { y: -.005, hide: [top, base, rim, pool, dome] }; return B; },
    mountain(span) { const B = scene(span), { root, S } = B; day(S, span, { near: 6, far: 48, fog: 0x8fbfe6 }); B.cam = { dir: [.12, .11, 1] };
      const far = (x, z) => { const d = Math.max(0, Math.min(1, (-z - 7) / 7)), e = 1 - Math.max(0, (-z - 22) / 14); return d * e * (.8 + 3.7 * ridge(x * .085 + 4, z * .085) * (.5 + .7 * noise(x * .06, 2))) - .4; }, near = (x, z) => .05 * (fbm(x * .5, z * .5) - .5) * Math.min(1, Math.hypot(x, z) / 1.4) - .012;
      root.add(sky('#1f6fc8', '#8cc4f0', .9, 2), LAB.land(-34, 34, -36, -6, 110, 48, far, (x, z, y, s) => { const n = noise(x * 1.3, z * 1.3) * .8; return y > 1.95 + n * .7 - s * .3 ? 0xf2f7fc : y > .95 + n * .7 || s > 1.0 ? (n > .4 ? 0x5a5f66 : 0x4c5058) : n > .4 ? 0x2e5a2e : 0x376a34; }, { flatShading: true }), LAB.land(-16, 16, -12, 5, 90, 50, near, (x, z) => { const n = fbm(x * 1.7, z * 1.7); return n > .52 ? 0x5c9038 : n > .42 ? 0x4c8030 : 0x3f7230; }));
      const L = []; for (let i = 0; i < 240; i++) { const a = rnd(i, 1), x = (rnd(i, 2) - .5) * 17, z = -1.3 - 7.5 * a; if (Math.abs(x) < .9 && z > -2.4) continue; L.push([x, near(x, z) - .02, z, .16 + .2 * rnd(i, 3), i]); } wood(root, 'pine', L); return B; },
    river(span) { const B = scene(span), { root, S } = B, G = -.72; day(S, span, { near: 8, far: 50, fog: 0xb4d6ea }); B.cam = { dir: [.14, .15, 1] }; table(root, 2.5, .95, .68);
      const bed = (x, z) => { const m = -3.6 + .7 * Math.sin(x * .28), d = Math.abs(z - m), f = Math.min(1, Math.max(0, (d - 1.15) / .8)); return G - .28 * (1 - f * f * (3 - 2 * f)) + .1 * f * (fbm(x * .6, z * .6) - .45) + (z < -6 ? (-z - 6) * .1 * fbm(x * .15, z * .15) * 2 : 0); };
      root.add(sky('#3a8ad6', '#cfe8f6', .8, 5), LAB.land(-26, 26, -30, 5, 130, 96, bed, (x, z, y) => { const n = fbm(x * 1.5, z * 1.5); return y < G - .1 ? 0x8a7a52 : n > .5 ? 0x5f9a3c : 0x4a8234; })); const w = new T.Mesh(new T.PlaneGeometry(52, 5, 1, 1).rotateX(-HP), new T.MeshPhysicalMaterial({ color: 0x2f7fa8, roughness: .12, metalness: .1, transparent: true, opacity: .86, envMapIntensity: 1.3 })); w.position.set(0, G - .12, -3.6); root.add(w);
      const L = []; for (let i = 0; i < 90; i++) { const x = (rnd(i, 1) - .5) * 30, z = -6.2 - 9 * rnd(i, 2); L.push([x, bed(x, z) - .03, z, .9 + .9 * rnd(i, 3), i]); } wood(root, 'leaf', L); root.add(many(new T.DodecahedronGeometry(.16, 0), std(0x8f9498, { flatShading: true }), Array.from({ length: 34 }, (_, i) => { const x = (rnd(i, 7) - .5) * 14, z = -3.6 + .7 * Math.sin(x * .28) + (i % 2 ? 1.35 : -1.4); return [x, bed(x, z) + .02, z, .5 + rnd(i, 8), i]; }))); return B; },
    farm(span) { const B = scene(span), { root, S } = B; day(S, span, { near: 7, far: 46, fog: 0xc2dcea }); B.cam = { dir: [.14, .15, 1] };
      const h = (x, z) => (z < -8 ? (-z - 8) * .12 * fbm(x * .12, z * .12) * 2 : 0) + (z > -8 ? .035 * Math.sin(x * 9) * Math.min(1, Math.max(0, (-z - .75) / .4)) : 0) - .012; root.add(sky('#3f90da', '#dcecf4', .7, 8), LAB.land(-24, 24, -30, 4, 300, 70, h, (x, z, y) => z < -7.5 ? fbm(x, z) > .47 ? 0x76a040 : 0x5a8a36 : fbm(x * 3, z * 3) > .5 ? 0x6a4a30 : 0x5a3d28));
      const leaf = merge([0, 1, 2, 3, 4].map(i => new T.ConeGeometry(.035, .3, 5).translate(0, .15, 0).rotateZ(.5).rotateY(i * 1.257).toNonIndexed())), L = []; for (let r = -16; r <= 16; r++) for (let k = 0; k < 12; k++) { const x = r * .698 + .175, z = -1.35 - k * .5 - .1 * rnd(r + 20, k); L.push([x, h(x, z), z, .8 + .4 * rnd(r, k + 3), k + r, k % 2 ? 0x4e9a34 : 0x3f8a2e]); } root.add(many(leaf, std(0xffffff), L)); const W = []; for (let i = 0; i < 60; i++) { const x = (rnd(i, 1) - .5) * 32, z = -9 - 8 * rnd(i, 2); W.push([x, h(x, z), z, .9 + .7 * rnd(i, 3), i]); } wood(root, 'leaf', W); const b = new K.Batch(); b.add(K.box(1.7, .9, 1.1), std(0x9a3626), [3.2, .45, -8]).add(new T.CylinderGeometry(.001, 1.12, .6, 4).rotateY(Math.PI / 4), std(0x4a4e54), [3.2, 1.2, -8]).add(K.box(.4, .6, .02), std(0xf0ece0), [3.2, .3, -7.44]).add(K.cyl(.34, .34, 1.7, 28), std(0xb8c0c6, { metalness: .4, roughness: .5 }), [4.6, .85, -8.2]).add(new T.SphereGeometry(.34, 24, 12, 0, 6.3, 0, HP), std(0xa8b2ba, { metalness: .4, roughness: .5 }), [4.6, 1.7, -8.2]); b.build(root); return B; },
    plant(span) { const B = scene(span), { root, S } = B; day(S, span, { near: 10, far: 60, fog: 0xa4c4da, hemi: .5, key: 1.25, down: 0x55585c }); B.cam = { dir: [.14, .11, 1] }; root.add(sky('#2f78bc', '#b4d4ea', .9, 11)); const g = K.mesh(new T.PlaneGeometry(80, 60).rotateX(-HP), std(0x5c6468), [0, -.012, -18]); g.receiveShadow = true; root.add(g); const b = new K.Batch(), st = std(0xb8c2ca, { metalness: .55, roughness: .4, envMapIntensity: .8 }), pale = std(0xd9dee0, { metalness: .15, roughness: .5 }), red = std(0xb8402c), dk = std(0x4c565e, { metalness: .4, roughness: .6 }), yl = std(0xd8a21c);
      [[-3.7, -6.5, .34, 3.1], [-2.7, -7.3, .26, 3.9], [2.5, -7.4, .3, 4.1], [3.5, -6.6, .4, 2.7], [6.4, -9, .36, 4], [-6.4, -9, .4, 3.4]].forEach(([x, z, r, h], i) => { b.add(K.cyl(r, r, h, 32), i % 2 ? pale : st, [x, h / 2, z]).add(new T.SphereGeometry(r, 28, 12, 0, 6.3, 0, HP), i % 2 ? pale : st, [x, h, z]); for (let k = 1; k < 5; k++) b.add(new T.TorusGeometry(r + .06, .018, 8, 40).rotateX(HP), yl, [x, h * k / 5, z]).add(K.cyl(r + .07, r + .07, .02, 32), dk, [x, h * k / 5 - .06, z]); });
      for (const [x, z, r] of [[-1, -8.6, .85], [1.05, -9.2, .85]]) { b.add(new T.SphereGeometry(r, 40, 28), pale, [x, r + .45, z]); for (let k = 0; k < 8; k++) b.add(K.cyl(.035, .035, r + .4, 8), dk, [x + r * .86 * Math.cos(k * .785), (r + .4) / 2, z + r * .86 * Math.sin(k * .785)]); }
      for (const x of [-8.4, 8.6]) { b.add(K.cyl(.13, .22, 6.4, 20), pale, [x, 3.2, -13]); for (const y of [4.6, 5.5]) b.add(K.cyl(.165, .17, .4, 20), red, [x, y, -13]); } for (let k = 0; k < 3; k++) b.add(K.cyl(.045, .045, 17, 12).rotateZ(HP), [st, yl, red][k], [0, .7 + k * .11, -5.4 - k * .02]); for (let x = -8; x <= 8; x += 2) b.add(K.box(.07, 1.02, .07), dk, [x, .51, -5.5]).add(K.box(.07, .05, .4), dk, [x, .62, -5.5]); b.add(K.box(3, 1.1, 1.4), std(0x9fb0ba), [-5.6, .55, -5.9]).add(K.box(2.4, 1.3, 1.4), std(0xa8b4b6), [5.8, .65, -5.7]); for (let i = 0; i < 5; i++) b.add(K.box(.32, .26, .02), dk, [-6.7 + i * .55, .72, -5.19]); for (let i = -9; i <= 9; i++) b.add(new T.PlaneGeometry(.018, 9).rotateX(-HP), dk, [i * 1.2 + .5, -.008, -1.8]); for (let i = 0; i < 6; i++) b.add(new T.PlaneGeometry(24, .018).rotateX(-HP), dk, [0, -.008, 1.8 - i * 1.2]); b.add(new T.PlaneGeometry(24, .07).rotateX(-HP), yl, [0, -.004, -1.05]).add(new T.PlaneGeometry(24, .07).rotateX(-HP), yl, [0, -.004, -4.6]); for (let i = 0; i < 7; i++) b.add(K.cyl(.09, .09, .26, 24), [std(0x2f6fb0), red, std(0x3a8a4a)][i % 3], [-2.9 + .21 * (i % 4) + (i > 3 ? 4.9 : 0), .13, -3.4 - .22 * (i % 2)]); b.build(root); return B; },
    track(span) { const B = scene(span), { root, S } = B; day(S, span, { near: 9, far: 50, fog: 0xb6d8ee }); B.cam = { dir: [.14, .13, 1] }; root.add(sky('#2f86d8', '#cfe8f6', .8, 14)); const g = K.mesh(new T.PlaneGeometry(80, 60).rotateX(-HP), std(0x4c8a34), [0, -.03, -18]); root.add(g); const b = new K.Batch(), tr = std(0xa8452e), wh = std(0xf2f2ee); b.add(new T.PlaneGeometry(50, 5.2).rotateX(-HP), tr, [0, -.012, -1.4]); for (let i = 0; i < 6; i++) b.add(new T.PlaneGeometry(50, .03).rotateX(-HP), wh, [0, -.006, 1.1 - i * 1.02]); for (let i = 0; i < 5; i++) b.add(K.box(16, .32, .6), std(0x9aa4ac), [0, .16 + i * .32, -9.4 - i * .6]); for (let i = 0; i < 5; i++) for (let k = 0; k < 30; k++) if (rnd(i * 40 + k, 2) > .25) b.add(K.rbox(.3, .2, .2, .04, 1), std([0x2f6fd0, 0xd0403a, 0xe8b020, 0xf0f0f0][(k + i) % 4]), [-7.6 + k * .52, .42 + i * .32, -9.35 - i * .6]); b.build(root); const W = []; for (let i = 0; i < 70; i++) { const x = (rnd(i, 1) - .5) * 40; W.push([x, 0, -13.5 - 5 * rnd(i, 2), 1.7 + 1.2 * rnd(i, 3), i]); } wood(root, 'leaf', W); return B; },
    road(span) { const B = scene(span), { root, S } = B; day(S, span, { near: 9, far: 50, fog: 0xb0d2ea }); B.cam = { dir: [.14, .13, 1] }; root.add(sky('#2f82d2', '#c4e0f2', .8, 17), K.mesh(new T.PlaneGeometry(80, 60).rotateX(-HP), std(0x4f8c38), [0, -.03, -20])); const b = new K.Batch(), wh = std(0xf0f0ea), dk = std(0x20262c), kerb = std(0xb4b8ba); b.add(new T.PlaneGeometry(60, 5).rotateX(-HP), std(0x474c51), [0, -.012, -.6]).add(new T.PlaneGeometry(60, 1.1).rotateX(-HP), kerb, [0, .03, -3.66]).add(K.box(60, .06, .08), std(0xd0d2d2), [0, .005, -3.12]); for (let i = -14; i < 14; i++) b.add(new T.PlaneGeometry(.7, .06).rotateX(-HP), wh, [i * 1.4, -.006, -1.35]);
      const wheel = [], car = (x, z, c) => { const m = std(c, { roughness: .3, metalness: .2, envMapIntensity: .8 }), g = std(0x9cc4dc, { roughness: .1, envMapIntensity: 1 }); b.add(K.rbox(1.9, .34, .8, .1, 2), m, [x, .33, z]).add(K.rbox(1.02, .32, .7, .12, 2), g, [x - .06, .6, z]).add(K.rbox(.9, .04, .66, .02, 1), m, [x - .06, .765, z]).add(K.box(.05, .28, .72), m, [x - .06, .6, z]).add(K.rbox(.05, .08, .16, .02, 1), wh, [x + .95, .38, z + .26]); for (const u of [-.6, .6]) b.add(K.cyl(.17, .17, .84, 28).rotateX(HP), dk, [x + u, .17, z]).add(K.cyl(.09, .09, .86, 20).rotateX(HP), kerb, [x + u, .17, z]); }; car(-2.4, -2.5, 0x2468b8); car(2.3, -2.55, 0xc8a020);
      [[-5.2, 0xe8d8b8, 1.5], [-2.6, 0xd8e2e6, 1.8], [.3, 0xe6c8a8, 1.4], [3, 0xdce4d0, 1.7], [5.8, 0xe8dcc4, 1.5]].forEach(([x, c, h], i) => { const z = -7.2 - .3 * (i % 2); b.add(K.box(2, h, 1.4), std(c), [x, h / 2, z]).add(new T.CylinderGeometry(.001, 1.55, .8, 4).rotateY(Math.PI / 4), std([0x9a3e2c, 0x5a6066, 0x8a4a2a][i % 3]), [x, h + .4, z]).add(K.box(.36, .72, .03), std(0x5a3a24), [x + .2, .36, z + .71]); for (const u of [-.6, .75]) b.add(K.box(.4, .4, .03), std(0x7fb0d0, { roughness: .2 }), [x + u, h * .62, z + .71]); }); b.build(root); const L = []; for (let i = 0; i < 40; i++) L.push([(rnd(i, 1) - .5) * 34, 0, (i % 3 ? -9.6 : -4.9) - 1.2 * rnd(i, 2), 1 + .9 * rnd(i, 3), i]); wood(root, 'leaf', L.filter(q => q[2] < -6 || Math.abs(q[0]) > 1.6)); return B; },
    kitchen(span) { const B = scene(span), { root, S } = B; S.scene.background = new T.Color(0xcfd8d8); S.scene.traverse(q => { if (q.isHemisphereLight) { q.color.setHex(0xfff2e0); q.groundColor.setHex(0x8a7660); q.intensity = .5; } if (q.isDirectionalLight && !q.castShadow) q.intensity = .2; }); const b = new K.Batch(), Z = -1.15, door = std(0xb98a55, { roughness: .6 }), wd = std(0x9a6a3c, { roughness: .6 }), wt = std(0xe8e2d4), st = M.steel(); table(root, 3.2, 1.05, .8, 0x9a6a3e);
      const tile = K.canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#4d7672'; c.fillRect(0, 0, w, h); for (let i = 0; i < 20; i++) for (let j = 0; j < 10; j++) { const v = Math.round(16 * rnd(i * 13 + j, 3)); c.fillStyle = `rgb(${104 + v},${150 + v},${144 + v})`; c.fillRect(i * w / 20 + 2, j * h / 10 + 2, w / 20 - 4, h / 10 - 4); } }), view = K.canvasTex(512, 384, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#5aa6e6'); g.addColorStop(.7, '#d8eef8'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.fillStyle = ['#3f7a34', '#4f8c3c', '#6aa448'][i % 3]; c.beginPath(); c.arc(rnd(i, 1) * w, h * (.8 + .22 * rnd(i, 2)), 16 + 34 * rnd(i, 3), 0, 7); c.fill(); } });
      root.add(K.mesh(new T.PlaneGeometry(9, 3.6), std(0xffffff, { map: tile, roughness: .4 }), [0, .7, Z], null, false), K.mesh(new T.PlaneGeometry(.98, .82), new T.MeshBasicMaterial({ map: view }), [-.35, .72, Z + .012], null, false), K.mesh(new T.PlaneGeometry(12, 6).rotateX(-HP), std(0x8a7256), [0, -.86, 0])); for (const [x, w] of [[-1.55, .62], [.72, .62], [1.36, .62], [-2.2, .62], [2, .62]]) b.add(K.rbox(w, .7, .3, .012), door, [x, 1.02, Z + .16]).add(K.rbox(w - .1, .56, .012, .006), std(0xc79a64, { roughness: .6 }), [x, 1.02, Z + .315]).add(K.cyl(.01, .01, .1, 12), st, [x + w / 2 - .1, .78, Z + .335]);
      b.add(K.box(1.08, .05, .06), wt, [-.35, .29, Z + .03]).add(K.box(1.08, .05, .06), wt, [-.35, 1.15, Z + .03]).add(K.box(.05, .9, .06), wt, [-.87, .72, Z + .03]).add(K.box(.05, .9, .06), wt, [.17, .72, Z + .03]).add(K.box(.025, .84, .04), wt, [-.35, .72, Z + .03]).add(K.box(7, .05, .5), std(0xd8d2c4, { roughness: .35 }), [0, .02, Z + .24]).add(K.box(7, .8, .44), door, [0, -.42, Z + .22]).add(K.rbox(1.3, .025, .14, .006), wd, [1.2, .5, Z + .08]); [0xc85a3a, 0xe0b040, 0x6a9a4a, 0xd8d0c0, 0x4a7aa8].forEach((c, i) => b.add(K.cyl(.045, .045, .11, 24), std(c, { roughness: .4 }), [.72 + i * .22, .568, Z + .08]).add(K.cyl(.047, .047, .018, 24), wd, [.72 + i * .22, .632, Z + .08])); b.add(K.lathe([[0, 0], [.12, 0], [.14, .05], [.13, .14], [.05, .2], [0, .2]], 36), std(0xb8322a, { roughness: .35, envMapIntensity: .6 }), [-1.5, .045, Z + .26]).add(K.cyl(.05, .06, .1, 26), std(0xb0623a), [.02, .36, Z + .1]).add(new T.IcosahedronGeometry(.09, 1), std(0x3f8a34, { flatShading: true }), [.02, .46, Z + .1]); b.build(root); return B; }
  };
  /* The one door to every place */
  LAB.where = (name, span, L, D) => { LAB.bright = !!name && name !== 'lab' && name !== 'stage'; if (!name || name === 'lab') return bench(span, L, D); if (!P[name]) throw Error('no place ' + name); return P[name](span); };
})();

/* Where each activity happens */
LAB.PLACE = ['lvporch','spsill','lvday','stage'];

/* ===== models/periodic table ===== */
(function () {
  const K = LAB.kit, T = THREE, ODD = { 24: '3d⁵ 4s¹', 29: '3d¹⁰ 4s¹', 41: '4d⁴ 5s¹', 42: '4d⁵ 5s¹', 44: '4d⁷ 5s¹', 45: '4d⁸ 5s¹', 46: '4d¹⁰', 47: '4d¹⁰ 5s¹', 58: '4f¹ 5d¹ 6s²', 59: '4f³ 6s²', 60: '4f⁴ 6s²', 64: '4f⁷ 5d¹ 6s²', 78: '4f¹⁴ 5d⁹ 6s¹', 79: '4f¹⁴ 5d¹⁰ 6s¹', 90: '6d² 7s²', 91: '5f² 6d¹ 7s²', 92: '5f³ 6d¹ 7s²', 93: '5f⁴ 6d¹ 7s²', 96: '5f⁷ 6d¹ 7s²' };
  LAB.SY = ' H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
  LAB.FULL = LAB.NAME.concat('Rubidium,Strontium,Yttrium,Zirconium,Niobium,Molybdenum,Technetium,Ruthenium,Rhodium,Palladium,Silver,Cadmium,Indium,Tin,Antimony,Tellurium,Iodine,Xenon,Caesium,Barium,Lanthanum,Cerium,Praseodymium,Neodymium,Promethium,Samarium,Europium,Gadolinium,Terbium,Dysprosium,Holmium,Erbium,Thulium,Ytterbium,Lutetium,Hafnium,Tantalum,Tungsten,Rhenium,Osmium,Iridium,Platinum,Gold,Mercury,Thallium,Lead,Bismuth,Polonium,Astatine,Radon,Francium,Radium,Actinium,Thorium,Protactinium,Uranium,Neptunium,Plutonium,Americium,Curium,Berkelium,Californium,Einsteinium,Fermium,Mendelevium,Nobelium,Lawrencium,Rutherfordium,Dubnium,Seaborgium,Bohrium,Hassium,Meitnerium,Darmstadtium,Roentgenium,Copernicium,Nihonium,Flerovium,Moscovium,Livermorium,Tennessine,Oganesson'.split(','));
  LAB.NOBLE = [0, 2, 10, 18, 36, 54, 86, 118];
  LAB.zOf = s => LAB.SY.indexOf(s);
  /* Seat of an element: period p, group g (0 for the two f rows), block b, drawing row and column */
  LAB.seat = Z => { let p = 1; while (LAB.NOBLE[p] < Z) p++; const k = Z - LAB.NOBLE[p - 1]; let g, b, r = p - 1, c; if (p === 1) { g = Z === 1 ? 1 : 18; b = 's'; } else if (p < 4) { g = k < 3 ? k : k + 10; b = k < 3 ? 's' : 'p'; } else if (p < 6) { g = k; b = k < 3 ? 's' : k < 13 ? 'd' : 'p'; } else if (k < 4) { g = k; b = k < 3 ? 's' : 'd'; } else if (k < 18) { g = 0; b = 'f'; r = p + 1.35; c = k - 1; } else { g = k - 14; b = g < 13 ? 'd' : 'p'; } return { p, g, b, r, c: c === undefined ? g - 1 : c, k }; };
  LAB.at = (p, g) => { for (let Z = LAB.NOBLE[p - 1] + 1; Z <= LAB.NOBLE[p]; Z++) if (LAB.seat(Z).g === g) return Z; return 0; };
  LAB.BC = { s: 0xd8344f, p: 0x2f7fe0, d: 0xd99a1c, f: 0x2c9c62 };
  /* Configuration of the outer part, for Z up to 118, by the plain order with the well-known exceptions of period 4 */
  LAB.outerConf = Z => { const { p, b, k } = LAB.seat(Z), S = LAB.sup, core = LAB.NOBLE[p - 1], pre = core ? `[${LAB.SY[core]}] ` : ''; if (ODD[Z]) return pre + ODD[Z]; const d0 = p < 4 ? 0 : p < 6 ? Math.max(0, Math.min(10, k - 2)) : k === 3 || k === 17 ? 1 : k < 18 ? 0 : Math.min(10, k - 16), s = Math.min(2, k), q = p === 1 ? 0 : Math.max(0, k - (p < 4 ? 2 : p < 6 ? 12 : 26)), ff = p > 5 && k > 3 ? Math.min(14, k - 2) : 0; return pre + [ff ? `${p - 2}f${S(ff)}` : '', d0 ? `${p - 1}d${S(d0)}` : '', `${p}s${S(s)}`, q ? `${p}p${S(q)}` : ''].filter(Boolean).join(' '); };
  LAB.sup = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  /* The table as a wall of tiles. x, y is the middle; w is the full width.
     paint(key, Z => colour or 0 for a dark tile or null for none); lift(Z, colour, text) brings one tile forward */
  LAB.ptable = (root, b, x, y, w = 1.5, o = {}) => {
    const rows = o.rows || 9.35, s = w / 18, h = s * 1.12, H = rows * h, z = o.z || 0, pos = Z => { const q = LAB.seat(Z); return [x - w / 2 + (q.c + .5) * s, y + H / 2 - (q.r + .5) * h, z]; };
    b.add(K.rbox(w + .05, H + .05, .014, .008), K.mat.satin(0x081523), [x, y, z - .022]); for (const e of [-1, 1]) b.add(K.cyl(.01, .01, y - H / 2, 14), K.mat.steel(), [x + e * w * .4, (y - H / 2) / 2, z - .03]).add(K.cyl(.05, .055, .014, 32), K.mat.black(), [x + e * w * .4, .008, z - .03]);
    const im = new T.InstancedMesh(K.rbox(s * .92, h * .92, .016, .004, 1), new T.MeshStandardMaterial({ roughness: .45, metalness: .1 }), 118), ob = new T.Object3D(), col = new T.Color(), max = o.max || 118; im.frustumCulled = false; root.add(im);
    const ink = K.mesh(new T.PlaneGeometry(w, H), new T.MeshBasicMaterial({ transparent: true, depthWrite: false }), [x, y, z + .0095], null, false); ink.receiveShadow = false; ink.renderOrder = 4; root.add(ink); let key = null, tex = null;
    const card = K.screen(s * 2.3, h * 2.3, 360), cz = z + .11; card.visible = false; root.add(card);
    const api = { pos, s, h, x, y, H, w, im, card, paint(k, f, txt) { if (k === key) return; key = k; const show = []; for (let Z = 1; Z <= 118; Z++) { const c = Z > max ? null : f(Z), p = pos(Z); ob.position.set(p[0], p[1], p[2]); ob.scale.setScalar(c === null ? 0 : 1); ob.updateMatrix(); im.setMatrixAt(Z - 1, ob.matrix); im.setColorAt(Z - 1, col.setHex(c || 0x16293c)); if (c !== null) show.push([Z, c]); } im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; if (tex) tex.dispose(); const PX = 1800; tex = K.canvasTex(PX, Math.round(PX * H / w), (g, W, Hh) => { g.textAlign = 'center'; for (const [Z, c] of show) { const p = pos(Z), X = (p[0] - x + w / 2) / w * W, Y = (y + H / 2 - p[1]) / H * Hh, t = txt ? txt(Z) : LAB.SY[Z]; g.fillStyle = c ? '#ffffff' : '#7f9bb0'; g.font = `700 ${t.length > 2 ? 34 : 46}px system-ui,sans-serif`; g.fillText(t, X, Y + 17); } }); ink.material.map = tex; ink.material.needsUpdate = true; },
      lift(Z, c, t1, t2) { card.visible = !!Z; if (!Z) return; const p = pos(Z), e = (w / 2) - s * 1.2; card.position.set(Math.max(x - e, Math.min(x + e, p[0])), p[1], cz); card.set([Z, c, t1, t2].join(), (g, W, Hh) => { g.fillStyle = LAB.css(c); g.fillRect(0, 0, W, Hh); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.strokeRect(5, 5, W - 10, Hh - 10); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = `600 ${Hh * .16}px system-ui,sans-serif`; g.fillText(t1 === undefined ? Z : t1, W / 2, Hh * .22); g.font = `800 ${Hh * .42}px system-ui,sans-serif`; g.fillText(LAB.SY[Z], W / 2, Hh * .64); g.font = `600 ${Hh * .13}px system-ui,sans-serif`; g.fillText(t2 === undefined ? '' : t2, W / 2, Hh * .87); }); } }; return api;
  };
  /* One free tile standing on the bench or on a stand: tile(root, w, h).set(key, top, big, low, colour) */
  LAB.card = (root, w, h, px = 320) => { const g = new T.Group(), p = K.screen(w, h, px), bk = K.mesh(K.rbox(w + .012, h + .012, .014, .004), K.mat.shell(0xe3eaf0), [0, 0, -.009]); g.add(p, bk); root.add(g); g.put = (t, big, low, c = 0x0d2b45) => p.set([t, big, low, c].join(), (q, W, H) => { q.fillStyle = LAB.css(c); q.fillRect(0, 0, W, H); q.fillStyle = '#ffffff'; q.textAlign = 'center'; q.font = `600 ${Math.min(H * .15, W * 1.55 / Math.max(6, String(t).length))}px system-ui,sans-serif`; q.fillText(t, W / 2, H * .21); q.font = `800 ${Math.min(H * (t === '' ? .62 : .4), W * (t === '' ? 1.45 : 1.25) / Math.max(2, String(big).length))}px system-ui,sans-serif`; q.fillText(big, W / 2, H * (t === '' ? .68 : .62)); q.font = `600 ${Math.min(H * .14, W * 1.6 / Math.max(6, String(low).length))}px system-ui,sans-serif`; q.fillText(low, W / 2, H * .87); }); return g; };
  /* Three large cards on stands for the challenges */
  LAB.trio = (root, b, X = [-.4, 0, .4], y = .5, w = .34) => X.map(x => { const c = LAB.card(root, w, w * .92, 460); c.position.set(x, y, 0); b.add(K.cyl(.009, .009, y - w * .46, 16), K.mat.steel(), [x, (y - w * .46) / 2, -.012]).add(K.cyl(.07, .078, .018, 40), K.mat.black(), [x, .01, -.012]); return c; });
  LAB.num = (v, d = 0) => LAB.fmt(v, d).replace('-', '−');
})();

/* ===== models/glassware ===== */
/* Vessels with liquid, burner, digital balance, molecules and small helpers for the wet-chemistry labs. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE;
  /* Outlines from the middle of the bottom to the rim: [radius, height] */
  LAB.SHAPE = {
    beaker: (r, h) => [[0, .004], [r - .012, .004], [r, .016], [r, h - .01], [r + .012, h]],
    conical: (r, h) => [[0, .004], [r - .012, .004], [r, .018], [r * .96, h * .1], [r * .3, h * .72], [r * .27, h * .8], [r * .27, h - .008], [r * .32, h]],
    volumetric: (r, h) => { const P = [[0, .004], [r * .5, .004]], c = h * .25; for (let i = 0; i <= 22; i++) { const a = -1.02 + i * .108; P.push([Math.max(r * .15, r * Math.cos(a)), c + (c - .004) / Math.sin(1.02) * Math.sin(a) * (a < 0 ? 1 : 1.02)]); } const t = P[P.length - 1][1]; P.push([r * .145, t + h * .03], [r * .14, h - .006], [r * .18, h]); return P.filter((p, i) => !i || p[1] >= P[i - 1][1]); },
    tube: (r, h) => [[0, 0], [r * .5, r * .13], [r * .87, r * .5], [r, r], [r, h - .006], [r * 1.15, h]],
    jar: (r, h) => [[0, .004], [r - .008, .004], [r, .012], [r, h]]
  };
  /* pot(root, outline, [x, y, z], { max: height of a full liquid }) → put(level 0..1, colour, opacity), top(level) */
  LAB.pot = (root, prof, pos, o = {}) => {
    const g = new T.Group(), H = o.max || prof[prof.length - 1][1] * .86, gm = new T.MeshPhysicalMaterial({ color: 0xe6f5ff, transparent: true, opacity: o.op || .13, roughness: .04, clearcoat: .4, envMapIntensity: .8, side: T.DoubleSide, depthWrite: false }), gl = K.mesh(K.lathe(prof, 56), gm, null, null, false); gl.renderOrder = 6; g.add(gl); g.position.set(...pos); root.add(g); const day = LAB.bright; if (day) { gm.color.setHex(0xa9cbdc); gm.envMapIntensity = .5; gm.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', 'float eg=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.2);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.16,.27,.34),eg*.7);gl_FragColor.a=clamp(gl_FragColor.a+eg*.62,0.,1.);\n#include <dithering_fragment>'); }; } // glass needs darker edges in daylight
    const lm = new T.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false }), lq = new T.Mesh(new T.BufferGeometry(), lm); lq.renderOrder = 4; lq.visible = false; g.add(lq); let key = '';
    const rad = y => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) { const [a, b] = [prof[i - 1], prof[i]], u = (y - a[1]) / Math.max(1e-6, b[1] - a[1]); return a[0] + (b[0] - a[0]) * u; } return prof[prof.length - 1][0]; };
    return { g, H, rad, top: k => k * H, lm, put(k, c = 0xdcefff, op = .34) { lm.color.setHex(c).multiplyScalar(op > .5 ? .26 : .7); lm.emissive.setHex(c).multiplyScalar(op > .5 ? .5 : .12); lm.opacity = op; if (day) { const w = lm.color, f = v => v * v * .8; w.setHex(c); w.setRGB(f(w.r), f(w.g), f(w.b)); lm.emissive.setHex(0); lm.opacity = Math.min(.86, op * 1.35 + .12); } if (o.tint) { const q = Math.max(0, op - .5) * 1.9 * Math.min(1, k * 1.2); gm.color.setHex(LAB.mix(0xe6f5ff, c, Math.min(1, q))); gm.envMapIntensity = .8 - .6 * Math.min(1, q); gm.opacity = (o.op || .13) * (1 + q); } const y = Math.round(k * H * 500) / 500; lq.visible = y > .006; if (!lq.visible || String(y) === key) return; key = String(y); const P = prof.filter(p => p[1] < y - .001).map(([r, q]) => [Math.max(0, r - .003), q + .002]); P.push([Math.max(0, rad(y) - .003), y], [0, y]); lq.geometry.dispose(); lq.geometry = K.lathe(P, 48); } };
  };
  /* Printed scale: marks from 0 to max along a height h, drawn on a thin strip in front of the glass */
  LAB.marks = (root, x, y, z, h, max, step, o = {}) => { const w = o.w || .1, m = new T.Mesh(new T.PlaneGeometry(w, h * 1.06), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: K.canvasTex(220, Math.round(220 * h * 1.06 / w), (g, W, H) => { g.strokeStyle = g.fillStyle = '#ffffff'; g.textAlign = 'right'; const n = Math.round(max / step), e = o.each || 2; g.lineWidth = 5; g.font = `700 ${o.font || 46}px system-ui,sans-serif`; for (let i = o.from || 1; i <= n; i++) { const Y = H - H * .03 - i / n * H * .94, big = i % e === 0; g.beginPath(); g.moveTo(W - 4, Y); g.lineTo(W - (big ? 62 : 34), Y); g.stroke(); if (big) g.fillText(String(+(i * step).toFixed(2)), W - 72, Y + 16); } }) })); m.position.set(x, y + h / 2, z); m.renderOrder = 8; root.add(m); return m; };
  /* Gas burner: fire(strength 0..1, clock) */
  LAB.burner = (root, b, x, z = 0, y = 0) => { b.add(K.lathe([[0, 0], [.075, 0], [.075, .02], [.024, .036], [.018, .13], [.021, .14], [0, .14]], 40), M.steel(), [x, y, z]).add(K.cyl(.006, .006, .09, 10).rotateZ(Math.PI / 2), M.brass(), [x + .05, y + .06, z]); const f = [[0x3f8dff, 1, .5], [0xffb347, .55, .75]].map(([c, k, op]) => { const m = new T.Mesh(K.lathe([[0, 0], [.024 * k, .02], [.028 * k, .05 * k], [.014 * k, .12 * k], [0, .17 * k]], 28), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false })); m.position.set(x, y + .14, z); m.renderOrder = 5; root.add(m); return m; }); return { fire(k, t) { f.forEach((m, i) => { m.visible = k > .01; m.scale.set(.7 + .4 * k, Math.max(.01, k * (1 + .07 * Math.sin(t * 23 + i * 2))), .7 + .4 * k); }); } }; };
  /* Tripod with a wire gauze at height y */
  LAB.tripod = (b, x, y, z = 0, r = .15) => { b.add(new T.TorusGeometry(r, .007, 10, 60).rotateX(Math.PI / 2), M.black(), [x, y - .006, z]).add(K.cyl(r - .004, r - .004, .003, 40), M.steel(), [x, y - .003, z]); for (let i = 0; i < 3; i++) { const a = i * 2.094 + .52; b.add(K.cyl(.006, .006, y, 10), M.black(), [x + r * Math.cos(a), y / 2, z + r * Math.sin(a)]); } };
  /* Digital balance: show(text). Things stand on it at height .078 */
  LAB.scales = (root, b, x, z = 0, w = .34) => { b.add(K.rbox(w, .056, w * .86, .014), M.shell(0xdfe7ed), [x, .032, z]).add(K.cyl(w * .4, w * .4, .01, 56), M.steel(), [x, .071, z]); const s = K.screen(w * .6, .04, 460); s.position.set(x, .033, z + w * .43 + .0015); root.add(s); return { y: .078, show: t => s.set(String(t), (g, W, H) => { g.fillStyle = '#04140c'; g.fillRect(0, 0, W, H); g.fillStyle = '#6dffa8'; g.textAlign = 'center'; g.font = `700 ${H * .82}px ui-monospace,monospace`; g.fillText(t, W / 2, H * .8); }) }; };
  /* Balloon with its neck at (0, 0, 0): size(radius) */
  LAB.balloon = (root, pos, c = 0xe0405c) => { const g = new T.Group(), m = K.mesh(K.lathe([[0, 2.24], [.42, 2.16], [.8, 1.86], [1, 1.36], [.9, .86], [.52, .34], [.16, .08], [.13, 0]].slice().reverse(), 48), new T.MeshPhysicalMaterial({ color: c, roughness: .3, clearcoat: .8, transparent: true, opacity: .9, side: T.DoubleSide })); g.add(m); g.position.set(...pos); root.add(g); return { g, size(r) { const k = Math.max(.02, r); m.scale.set(k, k, k); } }; };
  /* Atoms as balls, one instanced set per element: put([[symbol, x, y, z, scale]]) */
  LAB.CPK = { H: [0xf2f5f8, .62], C: [0x76828d, .84], N: [0x3f6df0, .8], O: [0xe23a3a, .78], S: [0xe8c62d, .98], Cl: [0x3fbf5f, .96], Na: [0xa06be0, 1.02], Mg: [0x7fd3c8, 1], Ca: [0x8fa3b5, 1.12], Fe: [0xc97a3a, 1], Cu: [0xd17a42, 1], K: [0x8a4fd0, 1.16], F: [0x8fe06a, .74], P: [0xf08a2a, .98], Br: [0xa3402a, 1.06], I: [0x7a3aa8, 1.18], B: [0xf0a0a0, .84], Al: [0xb9c2cc, 1], X: [0xffc94a, .8] };
  LAB.dots = (root, n, r, c) => { const m = new T.InstancedMesh(new T.SphereGeometry(r, 18, 12), new T.MeshLambertMaterial({ color: new T.Color(c).multiplyScalar(.5), emissive: new T.Color(c).multiplyScalar(.42) }), n), o = new T.Object3D(); m.frustumCulled = false; m.count = 0; root.add(m); m.tint = q => { m.material.color.setHex(q).multiplyScalar(.5); m.material.emissive.setHex(q).multiplyScalar(.42); }; m.put = L => { const k = Math.min(n, L.length); for (let i = 0; i < k; i++) { o.position.set(L[i][0], L[i][1], L[i][2]); o.scale.setScalar(L[i][3] === undefined ? 1 : L[i][3]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; }; return m; };
  LAB.atoms = (root, n = 60, r = .026, els = Object.keys(LAB.CPK)) => { const S = {}; els.forEach(e => { S[e] = LAB.dots(root, n, r * LAB.CPK[e][1], LAB.CPK[e][0]); }); return { put(L) { for (const e of els) S[e].put(L.filter(q => q[0] === e).map(q => q.slice(1))); } }; };
  /* Shapes of small molecules in units of one ball radius: [symbol, x, y, z] */
  LAB.MOL = { H2: [['H', -.62, 0, 0], ['H', .62, 0, 0]], O2: [['O', -.8, 0, 0], ['O', .8, 0, 0]], N2: [['N', -.75, 0, 0], ['N', .75, 0, 0]], Cl2: [['Cl', -.95, 0, 0], ['Cl', .95, 0, 0]], H2O: [['O', 0, 0, 0], ['H', -.95, -.7, 0], ['H', .95, -.7, 0]], CO2: [['C', 0, 0, 0], ['O', -1.4, 0, 0], ['O', 1.4, 0, 0]], CO: [['C', -.75, 0, 0], ['O', .75, 0, 0]], NH3: [['N', 0, .2, 0], ['H', -1.05, -.45, .3], ['H', 1.05, -.45, .3], ['H', 0, -1.02, .5]], CH4: [['C', 0, 0, 0], ['H', 0, 1.2, 0], ['H', -1.12, -.42, .3], ['H', 1.12, -.42, .3], ['H', .05, -1, .7]], HCl: [['Cl', -.45, 0, 0], ['H', .95, 0, 0]], NO: [['N', -.75, 0, 0], ['O', .75, 0, 0]], NO2: [['N', 0, .3, 0], ['O', -1.2, -.4, 0], ['O', 1.2, -.4, 0]], N2O: [['N', -1.45, 0, 0], ['N', 0, 0, 0], ['O', 1.45, 0, 0]], O: [['O', 0, 0, 0]], C: [['C', 0, 0, 0]], S: [['S', 0, 0, 0]], Fe: [['Fe', 0, 0, 0]], Mg: [['Mg', 0, 0, 0]] };
  /* Atoms of one molecule at a place, turned by an angle in the picture plane */
  LAB.place = (m, x, y, z, r = .026, a = 0, k = 1) => LAB.MOL[m].map(([e, u, v, w]) => [e, x + r * k * (u * Math.cos(a) - v * Math.sin(a)), y + r * k * (u * Math.sin(a) + v * Math.cos(a)), z + r * k * w, k]);
  LAB.ease = (t, a, b) => { const u = K.clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  LAB.mix = (a, b, u) => { const k = K.clamp(u, 0, 1), f = s => { const p = a >> s & 255, q = b >> s & 255; return Math.round(p + (q - p) * k) << s; }; return f(16) | f(8) | f(0); };
  /* Rising bubbles: list of points inside a round vessel */
  LAB.rise = (n, x, y0, y1, r, t, z = 0) => Array.from({ length: n }, (_, i) => { const u = (t * (.5 + (i * 37 % 11) / 14) + i * .618) % 1, a = i * 2.4, q = r * Math.sqrt((i * 29 % 17) / 17); return [x + q * Math.cos(a), y0 + (y1 - y0) * u, z + q * Math.sin(a)]; });
  /* pH paper colours */
  LAB.phc = p => { const S = [[0, 0xd01f2f], [2, 0xe5452b], [3, 0xf07a25], [5, 0xf2c230], [7, 0x4fae4a], [9, 0x2a8f9c], [11, 0x3558b8], [14, 0x5b2a8c]]; for (let i = 1; i < S.length; i++) if (p <= S[i][0]) return LAB.mix(S[i - 1][1], S[i][1], (p - S[i - 1][0]) / (S[i][0] - S[i - 1][0])); return S[7][1]; };
  /* Fixed pseudo-random numbers */
  LAB.rnd = (i, k = 1) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  LAB.yes = [{ v: 1, label: 'Yes' }, { v: 0, label: 'No' }];
  LAB.opt = (...L) => L.map(v => Array.isArray(v) ? { v: v[0], label: v[1] } : { v, label: String(v) });
})();

/* ===== molecules with bonds, lone pairs and dot symbols (Chapters 4 to 9) ===== */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, V = (...a) => new T.Vector3(...a);
  Object.assign(LAB.CPK, { Be: [0x9fd06a, .82], Li: [0xb06ae0, .95], Si: [0xc9a67a, 1], Xe: [0x4fb6c8, 1.15], Mn: [0x9a7ac8, 1], Cr: [0x8a99c8, 1], Zn: [0x8d93b8, 1], Ag: [0xd5dbe2, 1.05], R: [0xffc94a, .8] });
  /* Unit directions of the regular shapes */
  const s3 = 1 / Math.sqrt(3), q3 = Math.sqrt(3) / 2;
  LAB.DIR = { 2: [[-1, 0, 0], [1, 0, 0]], 3: [[0, 1, 0], [-q3, -.5, 0], [q3, -.5, 0]], 4: [[0, 1, 0], [0, -1 / 3, .9428], [-.8165, -1 / 3, -.4714], [.8165, -1 / 3, -.4714]], 5: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-.5, 0, q3], [-.5, 0, -q3]], 6: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]], cube: [s3] };
  const aM = (e, op) => { const c = (LAB.CPK[e] || LAB.CPK.X)[0], m = new T.MeshPhysicalMaterial({ color: new T.Color(c).multiplyScalar(.8), roughness: .32, clearcoat: .7, emissive: c, emissiveIntensity: .1 }); if (op < 1) { m.transparent = true; m.opacity = op; m.depthWrite = false; } return m; };
  /* model(root, [x, y, z], { k: size of 1 angstrom, r: ball size }).show(id, atoms, bonds, lone pairs)
     atoms [[symbol, [x, y, z]]] in angstrom, bonds [[i, j, order, colour?]], lone [[i, [direction]]] */
  LAB.model = (root, pos, o = {}) => {
    const G = new T.Group(), k = o.k || .11, R = o.r || .05, mats = {}, bm = new T.MeshStandardMaterial({ color: 0xb8c4cf, roughness: .35, metalness: .2 }), dm = new T.MeshStandardMaterial({ color: 0xffd35a, roughness: .4, transparent: true, opacity: .65 }), lm = new T.MeshPhysicalMaterial({ color: 0x2fd0c0, roughness: .3, transparent: true, opacity: .42, depthWrite: false, emissive: 0x0f8f84, emissiveIntensity: .4 }), em = new T.MeshBasicMaterial({ color: new T.Color(0xaef7ff).multiplyScalar(1.3) }); let key = null, A = [];
    G.position.set(...pos); root.add(G); const add = (g, m, p, q) => { const x = K.mesh(g, m, p); if (q) x.quaternion.copy(q); G.add(x); return x; }, up = V(0, 1, 0);
    const stick = (p, q, r, m) => { const d = q.clone().sub(p), L = d.length(); if (L < 1e-4) return; add(new T.CylinderGeometry(r, r, L, 14), m, p.clone().add(q).multiplyScalar(.5).toArray(), new T.Quaternion().setFromUnitVectors(up, d.normalize())); };
    return {
      G, k, get atoms() { return A; },
      show(id, atoms, bonds = [], lone = []) {
        if (id === key) return; key = id; while (G.children.length) { const c = G.children[0]; G.remove(c); if (c.geometry) c.geometry.dispose(); } A = atoms.map(a => V(...a[1]).multiplyScalar(k));
        atoms.forEach(([e], i) => { add(new T.SphereGeometry(R * (LAB.CPK[e] || LAB.CPK.X)[1], 30, 20), mats[e] = mats[e] || aM(e, 1), A[i].toArray()); });
        for (const [i, j, n = 1, c] of bonds) { const d = A[j].clone().sub(A[i]).normalize(); let w = V(0, 0, 1).cross(d); if (w.length() < .2) w = V(1, 0, 0).cross(d); w.normalize(); const m = c ? (mats['b' + c] = mats['b' + c] || new T.MeshStandardMaterial({ color: c, roughness: .4 })) : bm, N = Math.ceil(n), g = R * .42; for (let q = 0; q < N; q++) { const f = (q - (N - 1) / 2) * g; stick(A[i].clone().addScaledVector(w, f), A[j].clone().addScaledVector(w, f), N > 1 ? R * .13 : R * .2, q >= n - .01 || (n % 1 && q === N - 1) ? dm : m); } }
        for (const [i, d] of lone) { const u = V(...d).normalize(), q = new T.Quaternion().setFromUnitVectors(up, u), L = R * 2.5; add(K.lathe([[0, .1], [.12, .22], [.27, .5], [.32, .72], [.25, .92], [0, 1.02]].map(([a, b]) => [a * L, b * L]), 26), lm, A[i].toArray(), q).renderOrder = 3; const w = V(0, 0, 1).cross(u); if (w.length() < .2) w.set(1, 0, 0); w.normalize(); for (const z of [-1, 1]) add(new T.SphereGeometry(R * .13, 12, 8), em, A[i].clone().addScaledVector(u, L * .72).addScaledVector(w, z * L * .13).toArray()); }
      },
      at(i, v) { G.updateMatrixWorld(); return v.copy(A[i] || V(0, 0, 0)).applyMatrix4(G.matrixWorld); }
    };
  };
  /* Round disc with an element symbol. put(text, colour, small text) */
  LAB.token = (root, r = .09, px = 256) => { const p = K.screen(2 * r, 2 * r, px, .8); p.geometry = new T.CircleGeometry(r, 56); root.add(p); const e = K.mesh(new T.TorusGeometry(r, .005, 8, 60), M.frame(0x8fa6b8)); p.add(e); p.put = (t, c, low = '') => { p.visible = !!t; if (t) p.set([t, c, low].join(), (g, w, h) => { g.fillStyle = LAB.css(c); g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `800 ${h * (t.length > 2 ? .3 : .42)}px system-ui,sans-serif`; g.fillText(t, w / 2, h * (low ? .5 : .64)); g.font = `800 ${h * .32}px system-ui,sans-serif`; g.fillText(low, w / 2, h * .87); }); }; return p; };
  /* Places of up to 8 dots round a symbol: right, top, left, bottom, first single and then in pairs */
  LAB.slot = (i, r, o = [0, 1, 2, 3], gap = .021) => { const a = o[i % 4] * Math.PI / 2, s = i < 4 ? -1 : 1; return [r * Math.cos(a) - s * gap * Math.sin(a), r * Math.sin(a) + s * gap * Math.cos(a)]; };
  LAB.TINT = { H: 0x5b6b7c, Li: 0x7d3fb0, Be: 0x4f7a2a, B: 0xa85a5a, C: 0x3d4853, N: 0x2747b8, O: 0xb02525, F: 0x3f8a2a, Na: 0x6f3fb0, Mg: 0x2a7d74, Al: 0x66717d, Si: 0x8a6a3f, P: 0xb05a10, S: 0x9a7d08, Cl: 0x1f7f3a, K: 0x5f2aa0, Ca: 0x4f6478, Br: 0x7a2a1c, I: 0x55267a, Xe: 0x1f7f90 };
  LAB.VAL = { H: 1, Li: 1, Be: 2, B: 3, C: 4, N: 5, O: 6, F: 7, Na: 1, Mg: 2, Al: 3, Si: 4, P: 5, S: 6, Cl: 7, K: 1, Ca: 2, Br: 7, I: 7, Xe: 8 };
  LAB.subs = n => n > 1 ? String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]) : '';
  /* Card on a pole. put(top, big, low, colour) */
  LAB.sign = (root, b, x, y = .54, w = .36, h = .34, z = 0) => { const c = LAB.card(root, w, h, 480); c.position.set(x, y, z); b.add(K.cyl(.009, .009, y - h / 2, 14), M.steel(), [x, (y - h / 2) / 2, z - .012]).add(K.cyl(.07, .078, .018, 40), M.black(), [x, .01, z - .012]); return c; };
  LAB.half = v => v === .5 ? '½' : v % 1 ? Math.floor(v) + '½' : LAB.num(v, 0);
  LAB.GOOD = 0x176b45; LAB.BAD = 0x8a2a3c; LAB.ASK = 0x5b4713; LAB.MID = 0x8a4a12;
  LAB.pick = (...L) => L.map(v => Array.isArray(v) ? { v: v[0], label: String(v[1]) } : { v, label: String(v) });
  /* Note a result once for every finished run made by hand */
  LAB.once = (s, f) => { if (s.done && !s.seen && LAB.app.mode === 'manual') { s.seen = 1; s.note(f()); } };
  /* Five missions with three cards. cards[n] = [left, right, solution], each [top, big, low]; units by control */
  LAB.quiz = (cfg, cards, units = {}) => LAB.quest(Object.assign({ startLabel: 'Check', cam: { target: [0, .44, 0], w: 1.5, wNarrow: 1.5, h: .88 }, reads: [{ k: 'a', label: 'Left card' }, { k: 'b', label: 'Right card' }, { k: 'y', label: 'Your answer', c: 'amber' }, { k: 's', label: 'Result', c: 'net' }], note: 'Rounded values.', make(s, { root, b }) { const c = LAB.trio(root, b), key = () => s.M().use[0], val = () => { const v = s.P[key()]; return v === '' ? '' : LAB.num(v, 9).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '') + (units[key()] || ''); }, show = () => typeof s.P[key()] === 'number' ? val() : String(s.P[key()]); return { tmax: 1.4, sync() { const q = cards[s.P.m], ok = s.res === true; c[0].put(...q[0]); c[2].put(...q[1]); if (ok) c[1].put(...q[2], LAB.GOOD); else c[1].put('your answer', '?', show(), LAB.ASK); }, read() { const q = cards[s.P.m], j = e => e[0] + ': ' + e[1]; return { a: j(q[0]), b: j(q[1]), y: show() || '–', s: s.res === true ? 'right' : s.res ? 'not yet' : '–' }; }, labels: [] }; } }, cfg));
  /* Orbitals with signs: s ball, p dumbbell, h hybrid. put(kind, position, direction, sign, size, fade) */
  const PLUS = 0xff8a4a, MINUS = 0x4f9dff;
  LAB.orb = (root, op = .5) => { const mk = c => new T.MeshPhysicalMaterial({ color: new T.Color(c).multiplyScalar(.7), emissive: c, emissiveIntensity: .28, roughness: .35, transparent: true, opacity: op, depthWrite: false, clearcoat: .4 }), m = [mk(PLUS), mk(MINUS)], ball = new T.SphereGeometry(1, 40, 28), tear = K.lathe([[0, 0], [.1, .12], [.25, .34], [.36, .58], [.37, .76], [.28, .92], [.14, .985], [0, 1]], 40), G = new T.Group(), S = K.mesh(ball, m[0], null, null, false), A = K.mesh(tear, m[0], null, null, false), B = K.mesh(tear, m[1], null, [Math.PI, 0, 0], false), up = new T.Vector3(0, 1, 0), D = new T.Vector3(); [S, A, B].forEach(o => { o.renderOrder = 3; G.add(o); }); root.add(G);
    return { G, m, put(kind, p, d = [0, 1, 0], sign = 1, size = .12, fade = 1) { G.visible = !!kind; if (!kind) return; G.position.set(...p); G.quaternion.setFromUnitVectors(up, D.set(...d).normalize()); const s = kind === 's', h = kind === 'h' ? .34 : 1; S.visible = s; A.visible = B.visible = !s; S.material = A.material = m[sign > 0 ? 0 : 1]; B.material = m[sign > 0 ? 1 : 0]; m.forEach(q => { q.opacity = op * fade; }); S.scale.setScalar(size); A.scale.setScalar(size); B.scale.setScalar(size * h); } }; };
})();

/* ===== models/heat ===== */
/* Gas cylinder, thermometer, displays and charts for Chapters 5 to 9 */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE;
  /* Small display. put(text, colour) */
  LAB.lcd = (root, pos, w = .22, h = .08) => { const s = K.screen(w, h, Math.round(w * 1900)), b = K.mesh(K.rbox(w + .02, h + .02, .016, .005), M.black(), [0, 0, -.01]); s.add(b); s.position.set(...pos); root.add(s); s.put = (t, c = '#6dffa8') => s.set(t + c, (g, W, H) => { g.fillStyle = '#04140c'; g.fillRect(0, 0, W, H); g.fillStyle = c; g.textAlign = 'center'; g.font = `700 ${Math.min(H * .66, W / (String(t).length * .62))}px ui-monospace,monospace`; g.fillText(t, W / 2, H * .72); }); return s; };
  /* Thermometer standing at pos, height h. put(0..1) */
  LAB.thermo = (root, pos, h = .4) => { const g = new T.Group(), red = new T.MeshLambertMaterial({ color: 0xd02030, emissive: 0x801018 }), gl = new T.MeshPhysicalMaterial({ color: 0xeaf6ff, transparent: true, opacity: .28, roughness: .1, depthWrite: false }), c = K.mesh(new T.CylinderGeometry(.0045, .0045, 1, 12), red); g.add(K.mesh(new T.SphereGeometry(.014, 20, 14), red), c, K.mesh(K.cyl(.0105, .0105, h, 20), gl, [0, h / 2, 0])); g.position.set(...pos); root.add(g); return { g, put(f) { const L = Math.max(.002, Math.min(1, f) * (h - .03)); c.scale.y = L; c.position.y = L / 2 + .01; } }; };
  /* Cylinder with a moving piston. put({ v: filling 0..1, t: temperature in K, n: number of dots, w: weights 0..6, k: clock, c: colour }) */
  LAB.piston = (root, b, x, o = {}) => {
    const r = o.r || .14, h = o.h || .5, y0 = o.y || .05, z = o.z || 0, pot = LAB.pot(root, LAB.SHAPE.jar(r, h), [x, y0, z], {}), g = new T.Group(), dots = LAB.balls(root, 60, .012, 0x7fd0ff, .5), W = Array.from({ length: 6 }, (_, i) => K.mesh(K.cyl(.062, .062, .022, 36), M.brass(), [0, .12 + i * .024, 0]));
    g.add(K.mesh(K.cyl(r - .006, r - .006, .03, 48), M.steel(), [0, .015, 0]), K.mesh(K.cyl(.012, .012, .1, 20), M.steel(), [0, .07, 0]), K.mesh(K.cyl(.07, .07, .012, 40), M.steel(), [0, .112, 0]), ...W); root.add(g); b.add(K.cyl(r + .03, r + .04, y0, 48), o.base ? M.shell(o.base) : M.black(), [x, y0 / 2, z]);
    const tri = q => { const f = q - Math.floor(q); return 1 - 4 * Math.abs(f - .5); };
    return { g, pot, top: v => y0 + v * (h - .06), put(q) { const H = Math.max(.02, q.v * (h - .06)), L = [], sp = Math.sqrt(Math.max(1, q.t) / 300), n = Math.min(60, q.n === undefined ? 30 : q.n); g.position.set(x, y0 + H, z); W.forEach((m, i) => { m.visible = i < (q.w || 0); }); for (let i = 0; i < n; i++) { const a = LAB.rnd(i, 1) * 6.28, rr = (r - .03) * tri(LAB.rnd(i, 2) + q.k * sp * (.12 + .1 * LAB.rnd(i, 3))); L.push([x + rr * Math.cos(a), y0 + .02 + (H - .035) * (.5 + .5 * tri(LAB.rnd(i, 4) + q.k * sp * (.1 + .14 * LAB.rnd(i, 5)))), z + rr * Math.sin(a), 1]); } dots.material.color.setHex(q.c || 0x7fd0ff); if (dots.material.emissive) dots.material.emissive.setHex(q.c || 0x7fd0ff); dots.put(L); } };
  };
  const F = (g, s, w = 700) => { g.font = `${w} ${s}px system-ui,sans-serif`; };
  /* Bars up and down. o = { title, y: [min, max], bars: [[label, value, colour, text?, outline?]] } */
  LAB.bars = (mon, key, o) => mon.set(key, (g, w, h) => { const n = o.bars.length, [a, b] = o.y, Y = v => h * (.84 - (v - a) / (b - a) * .64), bw = w * .9 / n; g.fillStyle = '#071526'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#dff3ff'; F(g, h * .07); g.fillText(o.title, w / 2, h * .1); g.fillStyle = '#5b7fa3'; g.fillRect(w * .04, Y(0) - 1, w * .92, 3); o.bars.forEach(([t, v, c, s, hol], i) => { const x = w * .05 + bw * (i + .5), W = Math.min(bw * .66, w * .2), y0 = Y(0), y1 = Y(Math.max(a, Math.min(b, v))); g.globalAlpha = hol ? .35 : 1; g.fillStyle = c; g.fillRect(x - W / 2, Math.min(y0, y1), W, Math.abs(y1 - y0)); g.globalAlpha = 1; if (hol) { g.strokeStyle = c; g.lineWidth = 4; g.setLineDash([12, 8]); g.strokeRect(x - W / 2, Math.min(y0, y1), W, Math.abs(y1 - y0)); g.setLineDash([]); } g.fillStyle = '#fff'; F(g, Math.min(h * .064, bw * .24)); g.fillText(s === undefined ? LAB.num(v, 0) : s, x, v < 0 ? y1 + h * .065 : y1 - h * .022); g.fillStyle = '#cfe9ff'; F(g, Math.min(h * .056, bw * .21), 600); g.fillText(t, x, h * .945); }); });
  /* Energy levels with arrows. o = { title, y: [min, max], lev: [[x0, x1, value, text, colour, below?]], arr: [[x, from, to, colour, text]] }, x from 0 to 1 */
  LAB.levels = (mon, key, o) => mon.set(key, (g, w, h) => { const [a, b] = o.y, Y = v => h * (.92 - (v - a) / (b - a) * .74); g.fillStyle = '#071526'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#dff3ff'; F(g, h * .066); g.fillText(o.title, w / 2, h * .1); for (const [x0, x1, v, t, c, lo] of o.lev) { g.fillStyle = c || '#8fc7ff'; g.fillRect(w * x0, Y(v) - 3, w * (x1 - x0), 7); g.fillStyle = '#fff'; F(g, h * .056); g.fillText(t, w * (x0 + x1) / 2, Y(v) + h * (lo ? .066 : -.024)); } for (const [x, p, q, c, t, left] of o.arr || []) { const X = w * x, y0 = Y(p), y1 = Y(q), d = Math.sign(y1 - y0) || 1; if (Math.abs(y1 - y0) < 6) continue; g.strokeStyle = g.fillStyle = c; g.lineWidth = 7; g.beginPath(); g.moveTo(X, y0); g.lineTo(X, y1 - d * 14); g.stroke(); g.beginPath(); g.moveTo(X, y1); g.lineTo(X - 12, y1 - d * 20); g.lineTo(X + 12, y1 - d * 20); g.fill(); if (t) { g.textAlign = left ? 'right' : 'left'; F(g, h * .056); g.fillText(t, X + w * (left ? -.018 : .018), (y0 + y1) / 2 + h * .02); g.textAlign = 'center'; } } });
})();

/* ===== organic molecules from a short text (Chapters 8 and 9): C C=C C#C c1ccccc1 CC(C)O [C+] ===== */
(function () {
  const VAL = { C: 4, N: 3, O: 2, S: 2, F: 1, Cl: 1, Br: 1, I: 1, H: 1, Mg: 2, Na: 1, P: 3, R: 1 }, LEN = { CC1: 1.54, CC2: 1.34, CC3: 1.2, 'CC1.5': 1.4, CH1: 1.09, CO1: 1.43, CO2: 1.22, HO1: .96, CN1: 1.47, CN2: 1.28, CN3: 1.16, HN1: 1.01, CF1: 1.35, CCl1: 1.77, BrC1: 1.94, CI1: 2.14, CS1: 1.82, HS1: 1.34, NO1: 1.36, NO2: 1.22, OS2: 1.45, OS1: 1.58, CR1: 1.7, 'CN1.5': 1.34, 'CO1.5': 1.36, 'CS1.5': 1.71 };
  const len = (a, b, o) => LEN[[a, b].sort().join('') + o] || (o === 2 ? 1.3 : 1.5);
  /* parse: atoms {e, q (charge), r (radical), ar, n: [[j, order]]}; hydrogens are added at the end */
  const cache = {};
  const parse = LAB.parse = s => {
    if (cache[s]) return cache[s]; const A = [], st = [], ring = {}; let last = -1, ord = 0; const link = (i, j, o) => { o = o || (A[i].ar && A[j].ar ? 1.5 : 1); A[i].n.push([j, o]); A[j].n.push([i, o]); };
    for (let i = 0; i < s.length;) { const c = s[i]; if (c === '(') { st.push(last); i++; } else if (c === ')') { last = st.pop(); i++; } else if (c === '=') { ord = 2; i++; } else if (c === '#') { ord = 3; i++; } else if (c === '-') { ord = 1; i++; } else if (/\d/.test(c)) { if (ring[c] !== undefined) { link(ring[c], last, ord); delete ring[c]; } else ring[c] = last; ord = 0; i++; } else { let m, a = { q: 0, r: 0, n: [] }; if (c === '[') { m = s.slice(i).match(/^\[([A-Z][a-z]?)([+\-.]?)\]/); a.e = m[1]; a.q = m[2] === '+' ? 1 : m[2] === '-' ? -1 : 0; a.r = m[2] === '.' ? 1 : 0; } else { m = s.slice(i).match(/^(Cl|Br|Mg|Na|[A-Zcnos])/); a.e = m[1].length === 1 ? m[1].toUpperCase() : m[1]; a.ar = /^[cnos]$/.test(m[1]); } A.push(a); const k = A.length - 1; if (last >= 0) link(last, k, ord); ord = 0; last = k; i += m[0].length; } }
    const heavy = A.length; A.forEach((a, i) => { if (i >= heavy || a.e === 'H') return; let v = VAL[a.e] + (a.e === 'C' ? -Math.abs(a.q) : a.q) - a.r; if (a.e === 'S' && a.n.length > 2) v = 6; const sum = a.ar && a.e !== 'C' ? VAL[a.e] : a.n.reduce((t, x) => t + x[1], 0); a.h = Math.max(0, Math.round(v - sum - .01)); });
    for (let i = 0; i < heavy; i++) for (let k = 0; k < (A[i].h || 0); k++) { A.push({ e: 'H', q: 0, r: 0, n: [[i, 1]], h: 0 }); A[i].n.push([A.length - 1, 1]); }
    A.forEach(a => { const d = a.n.filter(x => x[1] === 2).length, t = a.n.some(x => x[1] === 3); a.hy = t || d > 1 && a.e === 'C' ? 1 : d || a.ar || a.e === 'C' && a.q > 0 || a.r ? 2 : 3; });
    /* smallest ring through every ring bond */
    const R = [], seen = {}; for (let i = 0; i < heavy; i++) for (const [j] of A[i].n) if (j > i && j < heavy) { const pr = { [i]: -1 }, Q = [i]; let ok = 0; while (Q.length && !ok) { const u = Q.shift(); for (const [v] of A[u].n) { if (v >= heavy || pr[v] !== undefined || u === i && v === j) continue; pr[v] = u; if (v === j) { ok = 1; break; } Q.push(v); } } if (ok) { const r = []; for (let v = j; v !== -1; v = pr[v]) r.push(v); const key = [...r].sort((a, b) => a - b).join(); if (!seen[key] && r.length < 9) { seen[key] = 1; R.push(r); } } }
    A.forEach((a, i) => { if (a.e === 'C' && a.q < 0 && R.some(r => r.includes(i)) && a.n.some(([j]) => A[j].hy === 2)) a.hy = 2; }); // a minus beside double bonds in a ring is flat
    const cnt = {}; A.forEach(a => { cnt[a.e] = (cnt[a.e] || 0) + 1; }); return cache[s] = { A, heavy, R, cnt };
  };
  LAB.formula = s => { const { cnt } = parse(s), q = parse(s).A.reduce((t, a) => t + a.q, 0), k = Object.keys(cnt).sort((a, b) => (a === 'C' ? -2 : a === 'H' ? -1 : 0) - (b === 'C' ? -2 : b === 'H' ? -1 : 0) || a.localeCompare(b)); return k.map(e => e + LAB.subs(cnt[e])).join('') + (q > 0 ? '⁺' : q < 0 ? '⁻' : ''); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  /* size of the branch behind bond i → j */
  const size = (A, i, j) => { const seen = { [i]: 1, [j]: 1 }, Q = [j]; let n = 0; while (Q.length) { const u = Q.shift(); if (A[u].e !== 'H') n++; for (const [v] of A[u].n) if (!seen[v]) { seen[v] = 1; Q.push(v); } } return n; };
  /* 3D places in angstrom. o.cis: double bonds cis; o.turn: { atom: angle } turns the groups behind that atom */
  LAB.org = (s, o = {}) => {
    const { A, heavy, R } = parse(s), P = Array(A.length), up = V(0, 0, 1), ringOf = i => R.filter(r => r.includes(i)), nor = {};
    const putRing = (r, i, dir, n) => { /* ring r with atom i at P[i]; dir points from i to the centre */ const N = r.length, k = r.indexOf(i), L = len(A[r[0]].e, A[r[1]].e, A[r[0]].n.find(x => x[0] === r[1])[1]), chair = N === 6 && r.every(q => A[q].hy === 3), rad = chair ? 1.4566 : L / 2 / Math.sin(Math.PI / N), c = P[i].clone().addScaledVector(dir, rad), a = dir.clone().negate(), b = n.clone().cross(a).normalize(), ch = chair ? .25 : 0; for (let q = 0; q < N; q++) { const t = (q * 2 * Math.PI) / N, id = r[(k + q) % N]; nor[id] = [n.clone(), c, chair ? (q % 2 ? 1 : -1) : 0]; if (!P[id]) P[id] = c.clone().addScaledVector(a, rad * Math.cos(t)).addScaledVector(b, rad * Math.sin(t)).addScaledVector(n, ch * (q % 2 ? 1 : -1) + ch); } };
    const grow = (i, par) => {
      for (const r of ringOf(i)) if (r.some(q => !P[q])) { const done = r.filter(q => P[q]); if (done.length > 1) { const e = done.slice(0, 2), m = P[e[0]].clone().add(P[e[1]]).multiplyScalar(.5), d = m.clone().sub(nor[e[0]][1]).normalize(), N = r.length, L = P[e[0]].distanceTo(P[e[1]]), rad = L / 2 / Math.sin(Math.PI / N), c = m.clone().addScaledVector(d, rad * Math.cos(Math.PI / N)), n = nor[e[0]][0].clone(), k = r.indexOf(i), nx = r[(k + 1) % N], a = P[i].clone().sub(c).normalize(), b = n.clone().cross(a).normalize(), sg = P[nx] ? Math.sign(P[nx].clone().sub(c).dot(b)) || 1 : -Math.sign((P[r[(k + N - 1) % N]] || P[i]).clone().sub(c).dot(b)) || 1; for (let q = 0; q < N; q++) { const id = r[(k + q) % N], t = sg * q * 2 * Math.PI / N; if (!P[id]) P[id] = c.clone().addScaledVector(a, rad * Math.cos(t)).addScaledVector(b, rad * Math.sin(t)); if (!nor[id]) nor[id] = [n, c]; } } else { const dir = par >= 0 ? P[i].clone().sub(P[par]).normalize() : V(1, 0, 0), n = par >= 0 && nor[par] ? nor[par][0] : up.clone(); if (Math.abs(n.dot(dir)) > .7) n.set(0, 1, 0); n.addScaledVector(dir, -n.dot(dir)).normalize(); putRing(r, i, dir, n); } r.filter(q => q !== i).forEach(q => grow(q, r.find(x => x !== q && A[q].n.some(y => y[0] === x)))); }
      const kids = A[i].n.filter(x => !P[x[0]]).sort((a, b) => (A[b[0]].e !== 'H') - (A[a[0]].e !== 'H') || size(A, i, b[0]) - size(A, i, a[0])); if (!kids.length) return; const D = [];
      if (nor[i]) { const [n, c, cs] = nor[i], r = P[i].clone().sub(c); r.addScaledVector(n, -r.dot(n)).normalize(); if (cs) D.push(r.clone().multiplyScalar(.943).addScaledVector(n, -cs * .333), n.clone().multiplyScalar(cs)); else if (kids.length === 1 && A[i].hy !== 3) D.push(r); else { const al = kids.length === 1 ? 1 : 0; [1, -1].forEach(q => D.push(r.clone().multiplyScalar(al ? .82 : .58).addScaledVector(n, q * (al ? .57 : .815)).normalize())); } }
      else { let e, a, p = par; if (p < 0) { p = kids[0][0]; const d = V(1, 0, 0); P[p] = P[i].clone().addScaledVector(d, len(A[i].e, A[p].e, kids[0][1])); e = d.clone().negate(); a = V(0, 1, 0); kids.shift(); } else { e = P[i].clone().sub(P[p]).normalize(); const g = A[p].n.map(x => x[0]).find(x => x !== i && P[x]); a = g !== undefined ? P[g].clone().sub(P[p]) : V(0, 1, 0); a.addScaledVector(e, -a.dot(e)); if (a.length() < .1) { a = V(0, 1, 0); a.addScaledVector(e, -a.dot(e)); } a.normalize(); const b = A[i].n.find(x => x[0] === p)[1]; if (!(o.cis && b === 2)) a.negate(); if (o.turn && o.turn[i]) a.applyAxisAngle(e, o.turn[i]); } const h = A[i].hy; if (h === 1) D.push(e.clone()); else if (h === 2) D.push(e.clone().multiplyScalar(.5).addScaledVector(a, .866), e.clone().multiplyScalar(.5).addScaledVector(a, -.866)); else [0, 2.0944, -2.0944].forEach(t => D.push(e.clone().multiplyScalar(1 / 3).addScaledVector(a.clone().applyAxisAngle(e, t), .9428))); if (par < 0) { nor0 = 1; } const all = kids.slice(); all.forEach((k, q) => { if (!P[k[0]]) P[k[0]] = P[i].clone().addScaledVector(D[q % D.length], len(A[i].e, A[k[0]].e, k[1])); }); [...(par < 0 ? [[p]] : []), ...all].forEach(k => grow(k[0], i)); return; }
      kids.forEach((k, q) => { P[k[0]] = P[i].clone().addScaledVector(D[q % D.length], len(A[i].e, A[k[0]].e, k[1])); }); kids.forEach(k => grow(k[0], i));
    }; let nor0 = 0;
    P[0] = V(0, 0, 0); grow(0, -1); const c = V(0, 0, 0); P.forEach(p => c.add(p)); c.multiplyScalar(1 / P.length); P.forEach(p => p.sub(c));
    /* longest direction along x, then flat side to the front */
    if (!o.raw) { let d = V(1, 0, 0), m = 0; for (let i = 0; i < heavy; i++) for (let j = i + 1; j < heavy; j++) { const l = P[i].distanceTo(P[j]); if (l > m) { m = l; d = P[j].clone().sub(P[i]).normalize(); } } if (d.x < 0) d.negate(); const q = new THREE.Quaternion().setFromUnitVectors(d, V(1, 0, 0)); P.forEach(p => p.applyQuaternion(q)); let sy = 0, sz = 0, yz = 0; P.slice(0, heavy > 2 ? heavy : P.length).forEach(p => { sy += p.y * p.y; sz += p.z * p.z; yz += p.y * p.z; }); const t = .5 * Math.atan2(2 * yz, sy - sz), qx = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -t); P.forEach(p => p.applyQuaternion(qx)); }
    const B = []; A.forEach((a, i) => a.n.forEach(([j, k]) => { if (j > i) B.push([i, j, k]); })); return { atoms: A.map((a, i) => [a.e, P[i].toArray()]), bonds: B, heavy, A };
  };
  /* Model that always fits into w x h. show(text, options), glow(list of atoms) marks atoms */
  LAB.mol = (root, pos, o = {}) => {
    const m = LAB.model(root, pos, { k: .11, r: .052 }), W = o.w || .7, H = o.h || .6, ring = Array.from({ length: 12 }, () => { const r = new THREE.Mesh(new THREE.SphereGeometry(.075, 26, 18), new THREE.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: .34, depthWrite: false })); r.visible = false; m.G.add(r); return r; }); let key = null, S = null, fit = 1;
    return { m, G: m.G, get fit() { return fit; }, get spec() { return S; }, show(s, q = {}) { const k = s + JSON.stringify(q) + (q.tint || ''); if (k !== key) { key = k; S = LAB.org(s, q); const b = q.bonds ? S.bonds.map((x, i) => q.bonds(x, i, S) || x) : S.bonds; m.show(k, S.atoms, b, q.lone || []); ring.forEach(r => m.G.add(r)); let mx = 0, my = 0; S.atoms.forEach(([, p]) => { mx = Math.max(mx, Math.hypot(p[0], p[2])); my = Math.max(my, Math.abs(p[1])); }); fit = Math.min(1.35, W / 2 / (mx * .11 + .05), H / 2 / (my * .11 + .05)); m.G.scale.setScalar(fit); } return S; }, glow(L, c = 0xffd34a) { ring.forEach((r, i) => { r.visible = L[i] !== undefined; if (r.visible) { r.position.copy(m.atoms[L[i]]); r.material.color.setHex(c); } }); }, at: (i, v) => m.at(i, v) };
  };
  /* Flat drawing on a monitor canvas. mode 'line' (bond-line), 'group' (CH₃, CH₂ ...), 'full' (all atoms) */
  LAB.flat = s => {
    const { A, heavy, R } = parse(s), P = Array(heavy), C = {}, rad = d => d * Math.PI / 180, put = (i, j, a) => { P[j] = [P[i][0] + Math.cos(a), P[i][1] + Math.sin(a)]; };
    const go = (i, par, sg) => {
      for (const r of R.filter(x => x.includes(i) && x.some(q => !P[q]))) { const N = r.length, R0 = .5 / Math.sin(Math.PI / N), k = r.indexOf(i), dn = r.filter(q => P[q]); let c, a0, s1 = 1; if (dn.length > 1) { const e = dn, m = [(P[e[0]][0] + P[e[1]][0]) / 2, (P[e[0]][1] + P[e[1]][1]) / 2], o = C[e[0]], d = Math.hypot(m[0] - o[0], m[1] - o[1]); c = [m[0] + (m[0] - o[0]) / d * R0 * Math.cos(Math.PI / N), m[1] + (m[1] - o[1]) / d * R0 * Math.cos(Math.PI / N)]; a0 = Math.atan2(P[i][1] - c[1], P[i][0] - c[0]); const nx = r[(k + 1) % N], t = P[nx] ? P[nx] : null, ref = t || P[r[(k + N - 1) % N]]; let da = Math.atan2(ref[1] - c[1], ref[0] - c[0]) - a0; da = Math.atan2(Math.sin(da), Math.cos(da)); s1 = (t ? 1 : -1) * Math.sign(da); } else { const a = par >= 0 ? Math.atan2(P[i][1] - P[par][1], P[i][0] - P[par][0]) : N === 6 ? -Math.PI / 6 : 0; c = [P[i][0] + R0 * Math.cos(a), P[i][1] + R0 * Math.sin(a)]; a0 = a + Math.PI; } for (let q = 0; q < N; q++) { const id = r[(k + q) % N]; if (!P[id]) P[id] = [c[0] + R0 * Math.cos(a0 + s1 * q * 2 * Math.PI / N), c[1] + R0 * Math.sin(a0 + s1 * q * 2 * Math.PI / N)]; C[id] = C[id] || c; } r.filter(q => q !== i).forEach(q => go(q, r.find(x => x !== q), 1)); }
      const kids = A[i].n.filter(x => x[0] < heavy && !P[x[0]]).map(x => x[0]).sort((a, b) => size(A, i, b) - size(A, i, a)); if (!kids.length) return; if (C[i]) { const a = Math.atan2(P[i][1] - C[i][1], P[i][0] - C[i][0]); kids.forEach((k, q) => put(i, k, a + (kids.length > 1 ? (q ? -1 : 1) * rad(35) : 0))); kids.forEach(k => go(k, i, 1)); return; }
      if (par < 0) { const n = kids.length, L = A[i].hy === 1 ? [0, 180] : n === 1 ? [A[kids[0]].hy === 1 ? 0 : 30] : n === 2 ? [30, 150] : n === 3 ? [30, 150, 270] : [20, 160, 250, 290]; kids.forEach((k, q) => put(i, k, rad(L[q]))); kids.forEach((k, q) => go(k, i, q % 2 ? 1 : -1)); return; }
      const t = Math.atan2(P[par][1] - P[i][1], P[par][0] - P[i][0]), n = kids.length, L = A[i].hy === 1 ? [180] : n === 1 ? [120 * -sg] : n === 2 ? [120 * -sg, 120 * sg] : [120 * -sg, 200 * -sg, 280 * -sg]; kids.forEach((k, q) => put(i, k, t + rad(L[q]))); kids.forEach((k, q) => go(k, i, A[i].hy === 1 ? sg : q ? sg : -sg));
    };
    P[0] = [0, 0]; go(0, -1, 1); return { A, heavy, R, P, C };
  };
  LAB.draw = (g, box, s, mode = 'line', o = {}) => {
    const { A, heavy, P, C, R } = LAB.flat(s), [X, Y, W, H] = box, col = { O: '#ff7a6a', N: '#7fa8ff', S: '#ffe06a', Cl: '#6ee07a', Br: '#ff9a5a', F: '#9af0a8', I: '#c79aff' }, Q = P.map(p => [...p]), L = [];
    A.slice(0, heavy).forEach((a, i) => { const all = mode === 'full'; if (!all || !a.h) return; const used = a.n.filter(x => x[0] < heavy).map(x => Math.atan2(P[x[0]][1] - P[i][1], P[x[0]][0] - P[i][0])).sort((x, y) => x - y); for (let k = 0; k < a.h; k++) { let best = 0, at = 0; if (!used.length) at = 0; else { used.sort((x, y) => x - y); used.forEach((u, q) => { const v = q + 1 < used.length ? used[q + 1] : used[0] + 2 * Math.PI, left = a.h - k, d = v - u; if (d > best + 1e-6) { best = d; at = u + d / (used.length === 1 ? left + 1 : 1 + Math.min(left, d > 3.2 ? left : 1)); } }); } used.push(Math.atan2(Math.sin(at), Math.cos(at))); L.push([i, [P[i][0] + .82 * Math.cos(at), P[i][1] + .82 * Math.sin(at)]]); } });
    const xs = [...Q, ...L.map(l => l[1])].map(p => p[0]), ys = [...Q, ...L.map(l => l[1])].map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), pad = mode === 'line' ? .9 : 1.1, px = o.tight ? mode === 'line' ? .55 : 1 : pad, py = o.tight ? .34 : pad, k = Math.min(W / (x1 - x0 + 2 * px), H / (y1 - y0 + 2 * py), o.tight ? g.canvas.height * .2 : H * (o.max || .3)), T = p => [X + W / 2 + (p[0] - (x0 + x1) / 2) * k, Y + H / 2 - (p[1] - (y0 + y1) / 2) * k], lw = Math.max(3, k * .055);
    g.lineCap = 'round'; const line = (a, b, c) => { g.strokeStyle = c || '#dfeefa'; g.lineWidth = lw; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); }, name = i => { const a = A[i], h = a.h; if (mode === 'full') return a.e; if (mode === 'line' && a.e === 'C' && !a.q && !a.r && heavy > 1 && !(o.show || []).includes(i)) return ''; return a.e + (h ? 'H' + LAB.subs(h) : ''); }, cut = (i, v) => name(i) ? Math.min(.36, .2 + .05 * name(i).length) * k * (v ? 1 : 1) : 0;
    A.slice(0, heavy).forEach((a, i) => a.n.forEach(([j, n]) => { if (j <= i || j >= heavy) return; const p = T(P[i]), q = T(P[j]), d = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d], w = [-u[1], u[0]], A1 = [p[0] + u[0] * cut(i), p[1] + u[1] * cut(i)], B1 = [q[0] - u[0] * cut(j), q[1] - u[1] * cut(j)], hi = o.hot && o.hot.some(h => h[0] === i && h[1] === j || h[1] === i && h[0] === j) ? o.hotc || '#ffd35a' : null; const ar = n === 1.5, f = k * .11; if (n === 1 || ar || n === 3) line(A1, B1, hi); if (n === 3) [-1, 1].forEach(z => line([A1[0] + w[0] * f * z, A1[1] + w[1] * f * z], [B1[0] + w[0] * f * z, B1[1] + w[1] * f * z], hi)); if (n === 2) { const c = C[i] && C[i] === C[j] ? T(C[i]) : null; if (c) { const z = Math.sign((c[0] - p[0]) * w[0] + (c[1] - p[1]) * w[1]); line(A1, B1, hi); line([A1[0] + w[0] * 1.4 * f * z + u[0] * f, A1[1] + w[1] * 1.4 * f * z + u[1] * f], [B1[0] + w[0] * 1.4 * f * z - u[0] * f, B1[1] + w[1] * 1.4 * f * z - u[1] * f], hi); } else [-.6, .6].forEach(z => line([A1[0] + w[0] * f * z, A1[1] + w[1] * f * z], [B1[0] + w[0] * f * z, B1[1] + w[1] * f * z], hi)); } }));
    R.filter(r => r.every(i => A[i].ar)).forEach(r => { const c = T([r.reduce((t, i) => t + P[i][0], 0) / r.length, r.reduce((t, i) => t + P[i][1], 0) / r.length]); g.strokeStyle = '#dfeefa'; g.lineWidth = lw; g.beginPath(); g.arc(c[0], c[1], k * (r.length === 5 ? .45 : .56), 0, 7); g.stroke(); });
    L.forEach(([i, p]) => { const a = T(P[i]), b = T(p), d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; line([a[0] + u[0] * k * .24, a[1] + u[1] * k * .24], [b[0] - u[0] * k * .2, b[1] - u[1] * k * .2], '#8fa9c0'); });
    g.textAlign = 'center'; const tx = (t, p, c, z) => { g.font = `800 ${k * z}px system-ui,sans-serif`; g.fillStyle = c; g.fillText(t, p[0], p[1] + k * z * .36); }; L.forEach(([, p]) => tx('H', T(p), '#cfe0ee', .32)); A.slice(0, heavy).forEach((a, i) => { const t = name(i); if (!t) return; const p = T(P[i]), left = t.length > 1 && heavy > 1 && a.n.filter(x => x[0] < heavy).every(x => P[x[0]][0] > P[i][0] + .2), z = mode === 'group' ? .33 : .4, h = a.h && mode !== 'full' ? 'H' + LAB.subs(a.h) : '', full = left && h ? h + a.e : t; g.font = `800 ${k * z}px system-ui,sans-serif`; const we = g.measureText(a.e).width, wf = g.measureText(full).width; tx(full, [p[0] + (h ? (left ? -1 : 1) * (wf - we) / 2 : 0), p[1]], col[a.e] || '#fff', z); if (a.q || a.r) { g.font = `800 ${k * .32}px system-ui,sans-serif`; g.fillStyle = a.q > 0 ? '#ff9a8a' : a.q < 0 ? '#8fc8ff' : '#ffd35a'; g.fillText(a.q > 0 ? '+' : a.q < 0 ? '−' : '•', p[0] + (left ? we : wf - we / 2) + k * .1 - (left ? we / 2 - k * .02 : 0), p[1] - k * .16); } });
    if (o.num) Object.entries(o.num).forEach(([i, t]) => { const p = P[i], ns = A[i].n.filter(x => x[0] < heavy).map(x => P[x[0]]); let u = [0, 0]; ns.forEach(q => { u[0] -= q[0] - p[0]; u[1] -= q[1] - p[1]; }); const d = Math.hypot(...u); u = d < .1 ? [0, -1] : [u[0] / d, u[1] / d]; tx(String(t), T([p[0] + .42 * u[0], p[1] + .42 * u[1]]), o.numc || '#ffd35a', .36); }); return { T: i => T(P[i]), k };
  };
  /* Molecule on the left in front of a dark disc, monitor on the right */
  LAB.two = (root, b, o = {}) => { const x = o.x === undefined ? -.42 : o.x, y = o.y || .56, r = o.r || .36; LAB.backdrop(root, b, x, y, r, 0, -.3); b.add(K().cyl(.012, .012, y - r, 16), K().mat.steel(), [x, (y - r) / 2, -.3]).add(K().cyl(.1, .11, .02, 44), K().mat.black(), [x, .01, -.3]); const mol = LAB.mol(root, [x, y, 0], { w: o.w || 2 * r * .92, h: o.h || 2 * r * .86 }), mon = LAB.monitor(root, b, o.mw || .84, o.mh || .68, o.mx === undefined ? .42 : o.mx, o.my || .57, -.12, 1250); return { mol, mon, x, y }; };
  const K = () => LAB.kit;
  /* Text board. fn(t, g, w, h) with t(text, x, y, size, colour, align, weight), all in parts of the height or width */
  LAB.board = (mon, key, title, fn) => mon.set(key, (g, w, h) => { g.fillStyle = '#071526'; g.fillRect(0, 0, w, h); const t = (s, x, y, z = .07, c = '#fff', a = 'center', wt = 700) => { g.font = `${wt} ${h * z}px system-ui,sans-serif`; const m = g.measureText(String(s)).width, mx = w * (a === 'center' ? .96 : a === 'left' ? .97 - x : x - .03); if (m > mx) g.font = `${wt} ${h * z * mx / m}px system-ui,sans-serif`; g.fillStyle = c; g.textAlign = a; g.fillText(String(s), w * x, h * y); }; if (title) t(title, .5, .105, .072, '#dff3ff'); fn(t, g, w, h); });
  LAB.box = (g, w, h, x, y, W, H, c, line) => { g.fillStyle = c; g.fillRect(w * x, h * y, w * W, h * H); if (line) { g.strokeStyle = line; g.lineWidth = 6; g.strokeRect(w * x, h * y, w * W, h * H); } };
  LAB.TWO = { target: [.02, .52, 0], w: 1.72, wNarrow: 1.84, h: 1.02 };
})();

/* ===== models/class 10 ===== */
/* Optical bench, mirrors, lenses, candle and rays for Class 10 */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE;
  /* Height of the optical axis. One centimetre of the real bench is .01 here. */
  LAB.AX = .3;
  /* Black board behind the bench, so that rays are easy to see */
  LAB.black = (root, b, x = 0, w = 1.3, h = .62, z = -.24) => LAB.backdrop(root, b, x, h / 2 + .015, w, h, z);
  /* Rail with a centimetre scale. zero = place of the mark 0; the numbers grow away from it on both sides */
  LAB.rail = (root, b, x0, x1, zero, step = 10) => { const L = x1 - x0, c = (x0 + x1) / 2; b.add(K.rbox(L, .03, .075, .006), M.metal(0x8f9aa6, .34), [c, .04, 0]); for (const x of [x0 + .05, x1 - .05]) b.add(K.rbox(.06, .026, .16, .008), M.black(), [x, .013, 0]);
    const w = Math.round(L * 1400), m = new T.Mesh(new T.PlaneGeometry(L - .01, .026), new T.MeshBasicMaterial({ map: K.canvasTex(w, Math.round(w * .026 / (L - .01)), (g, W, H) => { g.fillStyle = '#f4ead0'; g.fillRect(0, 0, W, H); g.fillStyle = '#1a2530'; g.textAlign = 'center'; g.font = `700 ${H * .56}px system-ui,sans-serif`; for (let k = -40; k <= 40; k++) { const X = (zero + k * step / 200 - x0) / L * W; if (X < 8 || X > W - 8) continue; g.fillRect(X - 1, 0, 2, k % 2 ? H * .22 : H * .36); if (k % 2 === 0) g.fillText(String(Math.abs(k * step / 2)), X, H * .92); } }) })); m.position.set(c, .04, .0385); root.add(m); };
  /* Rider on the rail with a post up to height h. mv(x) */
  LAB.rider = (root, h = LAB.AX, c = 0x1f3d5c) => { const g = new T.Group(); g.add(K.mesh(K.rbox(.05, .036, .095, .008), M.paint(c), [0, .058, 0]), K.mesh(K.cyl(.0065, .0065, h - .07, 16), M.steel(), [0, .07 + (h - .07) / 2, 0])); root.add(g); g.mv = x => { g.position.x = x; g.visible = true; }; return g; };
  /* Candle that stands on the axis. put(x, m, solid): m = magnification, negative is upside down. solid false = a picture made of light */
  LAB.candle = (root, h = .07, y = LAB.AX) => { const g = new T.Group(), wax = new T.MeshPhysicalMaterial({ color: 0xd8475a, roughness: .5, emissive: 0x701020, emissiveIntensity: .35, transparent: true }), f1 = new T.MeshBasicMaterial({ color: new T.Color(0xffb030).multiplyScalar(1.7), transparent: true }), f2 = new T.MeshBasicMaterial({ color: new T.Color(0xfff2b0).multiplyScalar(1.6), transparent: true }), k = h / .07; g.add(K.mesh(K.cyl(.011 * k, .012 * k, .042 * k, 28), wax, [0, .021 * k, 0]), K.mesh(K.cyl(.0012 * k, .0012 * k, .008 * k, 8), M.black(), [0, .045 * k, 0]), new T.Mesh(K.lathe([[0, .046 * k], [.0068 * k, .053 * k], [.0052 * k, .06 * k], [0, .07 * k]], 24), f1), new T.Mesh(K.lathe([[0, .048 * k], [.003 * k, .053 * k], [0, .061 * k]], 18), f2)); root.add(g);
    g.put = (x, m = 1, solid = true) => { const a = Math.abs(m); g.visible = a > .01; g.position.set(x, y, 0); g.scale.set(Math.max(.12, a), m || .01, Math.max(.12, a)); wax.opacity = solid ? 1 : .5; f1.opacity = f2.opacity = solid ? 1 : .6; }; return g; };
  /* White screen across the rail. put(x, size) */
  LAB.paper = (root, h = .34, c = 0xf4f8fb) => { const g = LAB.rider(root, LAB.AX - h / 2, 0x5b6b7c), m = K.mesh(K.rbox(.006, h, h * .8, .002), new T.MeshStandardMaterial({ color: c, roughness: .9, transparent: true, opacity: .62, emissive: 0xffffff, emissiveIntensity: .12 }), [0, LAB.AX, 0]); g.add(m); g.sheet = m; return g; };
  /* Curved mirror with its middle (the pole) at x. kind 'concave' or 'convex', seen from the left. f in metres of the scene */
  LAB.curved = (root, b, x, kind, f = .2, r = .17, y = LAB.AX) => { const g = new T.Group(), R = 2 * f, s = kind === 'convex' ? 1 : -1, P = [], N = 26; for (let i = 0; i <= N; i++) { const q = r * i / N; P.push([q, s * (R - Math.sqrt(R * R - q * q))]); } const back = P.map(p => [p[0], p[1] + .007]).reverse(); g.add(K.mesh(K.xlathe(P, 64), new T.MeshStandardMaterial({ color: 0xe8f2fa, metalness: 1, roughness: .06, side: T.DoubleSide, emissive: 0x9fc4dc, emissiveIntensity: .16 })), K.mesh(K.xlathe(back, 64), new T.MeshStandardMaterial({ color: 0x4a2f24, roughness: .7, side: T.DoubleSide })), K.mesh(new T.TorusGeometry(r, .006, 12, 80), M.brass(), [P[N][1] + .003, 0, 0], [0, Math.PI / 2, 0])); g.position.set(x, y, 0); root.add(g); g.sag = P[N][1]; g.post = K.mesh(K.cyl(.008, .008, y - r - .05, 16), M.steel(), [x + P[N][1], .05 + (y - r - .05) / 2, 0]); root.add(g.post); return g; };
  /* Glass lens with its middle at x. bend > 0 convex, < 0 concave; the number is the bulge in metres */
  LAB.lens = (root, x, bend = .022, r = .15, y = LAB.AX, z = 0) => { const g = new T.Group(), rim = new T.Group(), m = new T.MeshPhysicalMaterial({ color: 0xaad8f0, transparent: true, opacity: .42, roughness: .03, clearcoat: 1, envMapIntensity: 1.5, side: T.DoubleSide, depthWrite: false }), gl = K.mesh(new T.BufferGeometry(), m, null, null, false); gl.renderOrder = 5; g.add(gl, rim); rim.add(K.mesh(new T.TorusGeometry(r + .003, .005, 12, 80), M.brass(), null, [0, Math.PI / 2, 0])); g.position.set(x, y, z); root.add(g); let key = null;
    g.bend = v => { if (v === key) return; key = v; const N = 22, e = v > 0 ? .004 : .004 - v, F = i => e + v * (1 - (i / N) ** 2), P = []; for (let i = 0; i <= N; i++) P.push([r * i / N, -F(i)]); for (let i = N; i >= 0; i--) P.push([r * i / N, F(i)]); gl.geometry.dispose(); gl.geometry = K.xlathe(P, 60); }; g.bend(bend); g.glass = m; return g; };
  /* Broken line of light through given points. put(points, end 0..1) */
  LAB.beam = (root, color, r = .0036, halo = 3) => { const ray = LAB.ray(root, color, r, halo, .2); ray.path = (P, end = 1) => { const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], (P[i][2] || 0) - (P[i - 1][2] || 0))); const L = D[D.length - 1] || 1, n = 72, kn = D.map((d, i) => i === 0 ? 0 : i === P.length - 1 ? 1 : Math.min(1 - (P.length - 1 - i) / n, Math.max(i / n, Math.round(d / L * n) / n))); ray.put(u => { let i = 1; while (i < P.length - 1 && u > kn[i] + 1e-9) i++; const w = (u - kn[i - 1]) / Math.max(1e-9, kn[i] - kn[i - 1]), a = P[i - 1], c = P[i]; return [a[0] + (c[0] - a[0]) * w, a[1] + (c[1] - a[1]) * w, (a[2] || 0) + ((c[2] || 0) - (a[2] || 0)) * w]; }, end); }; return ray; };
  /* Row of dots for lines that are only thought. put([[p, q], ...]) */
  LAB.dashed = (root, color = 0xffd35a, n = 160, r = .0032, gap = .02) => { const m = LAB.swarm(root, n, r, color, 1); m.lines = L => { const O = []; for (const [p, q] of L) { const d = Math.hypot(q[0] - p[0], q[1] - p[1], (q[2] || 0) - (p[2] || 0)), k = Math.floor(d / gap); for (let i = 0; i <= k; i++) { const u = i * gap / (d || 1); O.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, (p[2] || 0) + ((q[2] || 0) - (p[2] || 0)) * u]); } } m.put(O); }; return m; };
  /* Thin optics. A ray meets the mirror or lens at height y with slope a (rise per length, on its way); it leaves with slope a − y / f */
  LAB.bendRay = (a, y, f) => a - y / f;
  /* Image: v is measured on the side where real images lie. m < 0 is upside down. */
  LAB.image = (u, f) => { const v = Math.abs(u - f) < 1e-9 ? Infinity : u * f / (u - f); return { v, m: -v / u, real: v > 0 }; };
  /* Small mark on the axis: a pin with a ball */
  LAB.pin = (root, c = 0xffc53a, y = LAB.AX) => { const g = new T.Group(); g.add(K.mesh(new T.SphereGeometry(.0085, 20, 14), new T.MeshBasicMaterial({ color: c })), K.mesh(K.cyl(.0014, .0014, .05, 8), new T.MeshBasicMaterial({ color: c }))); g.position.y = y; root.add(g); return g; };
  /* The axis itself */
  LAB.axis = (root, x0, x1, y = LAB.AX, z = 0) => root.add(K.mesh(K.cyl(.0012, .0012, x1 - x0, 8).rotateZ(Math.PI / 2), new T.MeshBasicMaterial({ color: 0x6d8798 }), [(x0 + x1) / 2, y, z], null, false));
  /* Small laser. put(x, y, angle): the light leaves at (x, y) */
  LAB.laser = (root, c = 0x23303e) => { const g = new T.Group(); g.add(K.mesh(K.cyl(.014, .014, .1, 28).rotateZ(Math.PI / 2), M.paint(c), [-.055, 0, 0]), K.mesh(K.cyl(.009, .012, .012, 24).rotateZ(-Math.PI / 2), M.brass(), [-.002, 0, 0]), K.mesh(K.cyl(.0145, .0145, .012, 28).rotateZ(Math.PI / 2), M.paint(0xdc143c), [-.09, 0, 0])); root.add(g); g.put = (x, y, a = 0, z = 0) => { g.position.set(x, y, z); g.rotation.z = a; }; return g; };
  /* Results table with an empty first line */
  LAB.rec = (s, head, first = 'Record one') => ({ head, rows: s.rows.length ? s.rows : [[first, ...head.slice(1).map(() => '–')]] });
  /* Round angle scale, 0° on the upright normal. */
  LAB.prot = (root, x, y, R, z = -.02, turn = 0) => { const m = new T.Mesh(new T.PlaneGeometry(2 * R, 2 * R), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: K.canvasTex(1024, 1024, (g, W) => { g.translate(W / 2, W / 2); g.strokeStyle = g.fillStyle = '#9fc6da'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 34px system-ui,sans-serif'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, W * .485, 0, 7); g.stroke(); for (let a = 0; a < 360; a += 5) { const c = Math.cos(a * Math.PI / 180), q = Math.sin(a * Math.PI / 180), l = a % 10 ? .465 : .45; g.beginPath(); g.moveTo(c * W * .485, q * W * .485); g.lineTo(c * W * l, q * W * l); g.stroke(); if (a % 30 === 0) { const v = Math.abs(((a + 90 + 360) % 180)), t = v > 90 ? 180 - v : v; g.fillText(t + '°', c * W * .41, q * W * .41); } } }) })); m.position.set(x, y, z); m.rotation.z = turn; m.renderOrder = 3; root.add(m); return m; };
  /* Clear block */
  LAB.block = (root, w, h, d, pos, c = 0x9ed4f0, op = .34) => { const m = K.mesh(K.rbox(w, h, d, .004), new T.MeshPhysicalMaterial({ color: c, transparent: true, opacity: op, roughness: .04, clearcoat: 1, envMapIntensity: 1.2, depthWrite: false, emissive: c, emissiveIntensity: .12 }), pos, null, false); m.renderOrder = 4; root.add(m); return m; };
  /* Refraction: angle in degrees going from index a to index b; NaN if no light passes */
  LAB.snell = (i, a, b) => Math.asin(a * Math.sin(i * Math.PI / 180) / b) * 180 / Math.PI;
  /* Follow a value smoothly */
  LAB.glide = (o, k, v, e = .002) => { const c = o[k]; o[k] = c === undefined || c === null ? v : Math.abs(v - c) < e ? v : c + (v - c) * .2; if (Math.abs(v - o[k]) > 0) LAB.moving = true; return o[k]; };
  /* A paused lab keeps drawing until every gliding part has reached its value */
  const act = LAB.act; LAB.act = (cfg, ...at) => act(Object.assign({}, cfg, { make(s, B) { const m = cfg.make(s, B); if (!m.ease) m.ease = () => { const on = LAB.moving; LAB.moving = false; return on && (!LAB.app.playing || !!s.done); }; return m; } }), ...at);
  LAB.deg = v => LAB.num(v, 1) + '°';
})();

/* ===== models/everyday things and their materials ===== */
/* LAB.stuff(root, name, [x, y, z], size, [rx, ry, rz]) → group. Every thing stands on y = 0; its longest side is about 1 at size 1. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, O3 = [0, 0, 0], two = { side: T.DoubleSide }, std = (n, o) => K.once('stuff' + n, () => new T.MeshStandardMaterial(o)), phy = (n, o) => K.once('stuff' + n, () => new T.MeshPhysicalMaterial(o));
  /* Materials with one look in all labs */
  const Q = LAB.STUFF = {
    steel: () => std('steel', { color: 0xdfe6ec, metalness: .5, roughness: .28, ...two }), iron: () => std('iron', { color: 0x8f9aa5, metalness: .5, roughness: .35, ...two }), wood: () => std('wood', { color: 0xb87a3e, roughness: .7, ...two }), pale: () => std('pale', { color: 0xe2b87c, roughness: .75, ...two }), clay: () => std('clay', { color: 0xb5623a, roughness: .92, ...two }), mud: () => std('mud', { color: 0x8a5f44, roughness: .85, ...two }), paper: () => std('paper', { color: 0xf6f2e6, roughness: .9, ...two }), rubber: () => std('rubber', { color: 0x22252a, roughness: .85, ...two }), red: () => std('red', { color: 0xd8342e, roughness: .6, ...two }),
    glass: () => phy('glass', { color: 0xc4ecf2, transparent: true, opacity: .36, roughness: .04, clearcoat: 1, envMapIntensity: 1.7, depthWrite: false, ...two }), clear: () => phy('clear', { color: 0x9fd4f6, transparent: true, opacity: .44, roughness: .18, clearcoat: .8, depthWrite: false, ...two }), rim: () => phy('rim', { color: 0xe6fbff, transparent: true, opacity: .75, roughness: .05, clearcoat: 1 })
  };
  const ball = new T.SphereGeometry(1, 36, 24), B = (b, m, p, r, rot = O3, g = ball) => b.add(g, m, p, rot, typeof r === 'number' ? [r, r, r] : r), ring = (b, m, y, r, t) => b.add(new T.TorusGeometry(r, t, 10, 44).rotateX(HP), m, [0, y, 0]);
  const cup = [[0, .02], [.2, .02], [.2, 0], [.215, 0], [.29, .9], [.3, .93], [.28, .93], [.2, .05], [0, .05]], text = (w, h, draw, px = 512) => new T.MeshStandardMaterial({ map: K.canvasTex(px, Math.round(px * h / w), draw), roughness: .7 });
  const spoon = (b, m) => { b.add(K.rbox(.66, .026, .06, .013), m, [-.17, .06, 0], [0, 0, .05]).add(K.rbox(.1, .03, .085, .015), m, [-.46, .045, 0], [0, 0, .05]).add(new T.SphereGeometry(1, 34, 14, 0, Math.PI * 2, HP, HP), m, [.32, .1, 0], O3, [.18, .085, .125]); b.add(new T.TorusGeometry(1, .06, 8, 44).rotateX(HP), m, [.32, .1, 0], O3, [.178, .12, .123]); };
  const ruler = (b, body, ink) => { b.add(K.rbox(1, .02, .17, .006), body, [0, .02, 0]); for (let i = 0; i <= 30; i++) { const h = i % 5 ? .035 : .065; b.add(K.box(.006, .003, h), ink, [-.46 + i * .92 / 30, .0315, -.08 + h / 2]); } };
  const X = {
    spoon(b) { spoon(b, Q.steel()); }, woodspoon(b) { spoon(b, Q.wood()); },
    ruler(b) { ruler(b, std('dull', { color: 0x97a5b2, metalness: .35, roughness: .55 }), M.matte(0x1c242c)); }, clearruler(b) { ruler(b, Q.clear(), M.matte(0x14406a)); },
    cup(b) { b.add(K.lathe(cup, 44), Q.steel(), O3); ring(b, Q.steel(), .3, .238, .008); ring(b, Q.steel(), .93, .29, .012); },
    glass(b) { b.add(K.lathe([[0, .1], [.17, .1], [.2, .06], [.28, .92], [.3, .93], [.3, .91], [.215, 0], [0, 0]], 44), Q.glass(), O3); ring(b, Q.rim(), .925, .29, .011); ring(b, Q.rim(), .02, .2, .014); b.add(K.cyl(.19, .19, .05, 40), Q.rim(), [0, .045, 0]); },
    kulhad(b) { b.add(K.lathe([[0, 0], [.2, 0], [.215, .04], [.26, .5], [.3, .84], [.33, .9], [.31, .93], [.275, .86], [.19, .07], [0, .07]], 44), Q.clay(), O3); for (const y of [.3, .5]) ring(b, Q.clay(), y, .235 + (y - .3) * .13, .013); },
    papercup(b) { b.add(K.lathe(cup, 40), Q.paper(), O3).add(new T.CylinderGeometry(.272, .237, .36, 40, 1, true), M.matte(0x2f86c8), [0, .47, 0]); ring(b, Q.paper(), .92, .29, .014); },
    top(b) { b.add(K.lathe([[0, 0], [.02, .02], [.05, .16], [.3, .42], [.36, .56], [.3, .68], [.12, .74], [.07, .78], [.07, .95], [0, .97]], 40), Q.wood(), O3); for (const [y, r, c] of [[.45, .325, 0xd8342e], [.54, .36, 0xf0b428], [.62, .345, 0x2f8a4a]]) ring(b, M.satin(c), y, r - .008, .016); B(b, M.steel(), [0, .02, 0], .026); },
    pencil(b) { b.add(new T.CylinderGeometry(.045, .045, .7, 6), Q.pale(), [-.02, .045, 0], [0, 0, HP]).add(new T.CylinderGeometry(.047, .047, .5, 6), M.satin(0xf0a820), [-.02, .047, 0], [0, 0, HP]).add(new T.ConeGeometry(.044, .13, 18), Q.pale(), [.39, .045, 0], [0, 0, -HP]).add(new T.ConeGeometry(.016, .045, 12), M.matte(0x2a2c30), [.444, .045, 0], [0, 0, -HP]); },
    marble(b) { B(b, Q.glass(), [0, .5, 0], .5); B(b, Q.rim(), [0, .5, 0], [.12, .34, .2], [.4, .3, .5]); B(b, M.satin(0x2f7fd8), [0, .5, 0], [.05, .38, .22], [.5, .8, .4]); B(b, M.satin(0xf0a028), [0, .5, 0], [.22, .38, .05], [.2, .5, -.4]); },
    bottle(b) { b.add(K.lathe([[0, 0], [.13, 0], [.155, .03], [.155, .2], [.143, .24], [.155, .28], [.155, .46], [.143, .5], [.155, .54], [.14, .66], [.06, .8], [.055, .88], [.05, .88], [0, .88]], 40), Q.clear(), O3).add(K.cyl(.068, .068, .1, 28), M.satin(0x2f6fd0), [0, .92, 0]).add(new T.CylinderGeometry(.158, .158, .15, 40, 1, true), M.satin(0xe8f4fc), [0, .37, 0]); },
    glassbottle(b) { b.add(K.lathe([[0, .04], [.12, .04], [.15, 0], [.165, .04], [.165, .5], [.15, .6], [.065, .74], [.06, .86], [0, .86]], 44), Q.glass(), O3).add(K.cyl(.16, .16, .03, 40), Q.rim(), [0, .02, 0]); ring(b, Q.rim(), .85, .066, .012); ring(b, Q.rim(), .52, .163, .006); b.add(K.cyl(.062, .062, .09, 28), M.satin(0xe8e4d8), [0, .9, 0]); b.add(K.cyl(.012, .012, .52, 8), M.shell(0xffffff), [-.11, .3, .11]); },
    steelbottle(b) { b.add(K.lathe([[0, 0], [.14, 0], [.16, .02], [.16, .56], [.14, .66], [.08, .74], [.08, .8], [0, .8]], 44), Q.steel(), O3).add(K.cyl(.095, .1, .14, 32), M.satin(0x23303c), [0, .85, 0]).add(new T.TorusGeometry(.05, .014, 10, 30), M.satin(0x23303c), [0, .94, 0]); ring(b, M.satin(0x2f8a4a), .5, .158, .012); ring(b, M.satin(0x2f8a4a), .12, .158, .012); },
    ball(b) { B(b, Q.red(), [0, .5, 0], .5); for (const r of [0, 1.05, 2.1]) b.add(new T.TorusGeometry(.496, .012, 8, 60), M.satin(0xf4d23c), [0, .5, 0], [0, r, 0]); },
    steelball(b) { B(b, Q.steel(), [0, .5, 0], .5); },
    eraser(b) { b.add(K.rbox(.56, .24, .34, .05), M.satin(0xf4f0ea), [.2, .12, 0]).add(K.rbox(.5, .25, .35, .03), M.satin(0x2f7fd0), [-.2, .125, 0]); },
    rubberball(b) { B(b, Q.red(), [0, 0, 0], .5); b.add(new T.TorusGeometry(.5, .03, 8, 60), M.satin(0xf4d23c), O3, [HP, .3, 0]); },
    cricketball(b) { B(b, M.paint(0x9a1a20), [0, 0, 0], .5); for (const x of [-.045, 0, .045]) b.add(new T.TorusGeometry(Math.sqrt(.253 - x * x), .011, 6, 70), M.matte(0xf4ead4), [0, 0, 0].map((v, i) => i === 2 ? x : v), O3); },
    clothball(b) { B(b, M.cloth(0x3f7fc0), [0, 0, 0], .5); [[0, 0], [1.1, .4], [2, 1], [.6, 2]].forEach(([x, y], i) => b.add(new T.TorusGeometry(.488, .05, 8, 50), M.cloth([0xe8c040, 0xd85a7a, 0x5fae5a, 0xe8c040][i]), O3, [x, y, 0])); },
    woodball(b) { B(b, Q.wood(), [0, 0, 0], .5); for (const [y, r] of [[-.3, .4], [-.12, .485], [.08, .492], [.27, .42]]) b.add(new T.TorusGeometry(r, .006, 6, 50).rotateX(HP), M.matte(0x7a4a20), [0, y, 0]); },
    diya(b) { b.add(K.lathe([[0, 0], [.2, 0], [.3, .06], [.42, .22], [.44, .26], [.4, .26], [.28, .12], [0, .09]], 40), Q.mud(), O3, O3, [1, 1.1, 1]).add(new T.ConeGeometry(.1, .2, 16), Q.mud(), [.44, .2, 0], [0, 0, -1.1]); },
    mudcup(b) { b.add(K.lathe([[0, 0], [.2, 0], [.215, .04], [.26, .5], [.3, .84], [.33, .9], [.31, .93], [.275, .86], [.19, .07], [0, .07]], 40), Q.mud(), O3); for (const y of [.3, .5]) ring(b, Q.mud(), y, .235 + (y - .3) * .13, .013); },
    mudpot(b) { b.add(K.lathe([[0, 0], [.2, 0], [.36, .12], [.47, .34], [.46, .52], [.34, .7], [.2, .77], [.19, .84], [.27, .92], [.25, .94], [.15, .86], [.15, .8], [0, .8]], 48), Q.mud(), O3); for (const y of [.34, .4]) ring(b, Q.mud(), y, .47, .012); }
  };
  const C = {};
  LAB.stuff = (root, name, pos = O3, size = 1, rot = O3) => { if (!C[name]) { const b = new K.Batch(), g = new T.Group(); X[name](b); b.build(g); C[name] = g; } const g = C[name].clone(); g.position.set(...pos); g.scale.setScalar(size); g.rotation.set(...rot); if (root) root.add(g); return g; };
  /* Small plate with one line of text. put(text, background, text colour) */
  LAB.label3 = (root, pos, w = .2, h = .05, rx = 0, px = 420) => { const s = K.screen(w, h, px); s.position.set(...pos); s.rotation.x = rx; root.add(s); s.put = (t, bg = '#0d2b45', fg = '#ffffff') => { s.visible = !!t; if (t) s.set([t, bg, fg].join(), (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textAlign = 'center'; g.font = `800 ${Math.min(H * .72, W * 1.6 / Math.max(3, String(t).length))}px system-ui,sans-serif`; g.textBaseline = 'middle'; g.fillText(t, W / 2, H * .54); }); }; return s; };
  /* Board with rows [name, value, colour] */
  LAB.rows3 = (m, key, title, rows) => m.set(key, (g, W, H) => { g.fillStyle = '#06131f'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = `800 ${H * .1}px system-ui,sans-serif`; g.fillText(title, W / 2, H * .14); const n = rows.length, h = .78 / n; rows.forEach(([a, v, c], i) => { const y = H * (.2 + i * h); g.fillStyle = '#10293e'; g.fillRect(W * .04, y, W * .92, H * h * .88); const f = Math.min(H * h * .34, W * .075); g.textAlign = 'left'; g.fillStyle = '#bcd3e4'; g.font = `600 ${Math.min(f, W * 1.62 / a.length)}px system-ui,sans-serif`; g.fillText(a, W * .08, y + H * h * .36); g.fillStyle = c || '#ffffff'; g.font = `800 ${f * 1.15}px system-ui,sans-serif`; g.fillText(v, W * .08, y + H * h * .76); }); });
  /* The same board with name and value on one line */
  LAB.line3 = (m, key, title, rows) => m.set(key, (g, W, H) => { g.fillStyle = '#06131f'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = `800 ${H * .115}px system-ui,sans-serif`; g.fillText(title, W / 2, H * .15); const n = rows.length, h = .78 / n; rows.forEach(([a, v, c], i) => { const y = H * (.2 + i * h), f = Math.min(H * h * .56, W * .078); g.fillStyle = '#12304a'; g.fillRect(W * .03, y, W * .94, H * h * .88); g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.font = `700 ${f}px system-ui,sans-serif`; g.fillText(a, W * .06, y + H * h * .62); g.textAlign = 'right'; g.fillStyle = c || '#ffd35a'; g.font = `800 ${f}px system-ui,sans-serif`; g.fillText(v, W * .94, y + H * h * .62); }); });
  /* Bars with large text: [name, value or 0, colour] */
  LAB.bars3 = (m, key, title, max, L) => m.set(key, (g, W, H) => { g.fillStyle = '#06131f'; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.font = `800 ${Math.min(H * .115, W * 1.75 / title.length)}px system-ui,sans-serif`; g.fillText(title, W / 2, H * .15); const n = L.length, w = W * .94 / n, f = Math.min(H * .12, w * .34); L.forEach(([a, v, c], i) => { const x = W * .03 + (i + .5) * w, h = H * .52 * Math.min(1, v / max); if (v) { g.fillStyle = c; g.fillRect(x - w * .3, H * .85 - h, w * .6, h); } g.fillStyle = v ? '#ffffff' : '#7f9bb0'; g.font = `800 ${f}px system-ui,sans-serif`; g.fillText(v ? String(v) : '?', x, H * .83 - h); g.fillStyle = '#bcd3e4'; g.font = `700 ${f}px system-ui,sans-serif`; g.fillText(a, x, H * .96); }); g.fillStyle = '#5b7690'; g.fillRect(W * .03, H * .85, W * .94, 3); });
  /* Child, 1 high, looks to the viewer. o = { shirt, legs, skin, skirt, long }. The arms hang at the shoulders: g.arm[0] is on the left side of the picture; rotation.z lifts them */
  LAB.child3 = (root, pos, size = .5, o = {}) => {
    const g = new T.Group(), b = new K.Batch(), sk = M.skin(o.skin || 0xb07448), sh = new T.MeshStandardMaterial({ color: o.shirt || 0xf0b428, roughness: .9 }), lg = M.cloth(o.legs || 0x2f4a7a), hr = M.satin(0x18100c), wh = M.satin(0xf8f8f4), bk = M.satin(0x120c0a);
    for (const x of [-.055, .055]) b.add(K.cyl(.036, .03, .36, 18), o.skirt ? sk : lg, [x, .2, 0]).add(K.rbox(.075, .05, .13, .024), M.satin(0x3a2a22), [x, .026, .02]);
    if (o.skirt) b.add(K.lathe([[0, .3], [.16, .28], [.165, .29], [.1, .5], [0, .5]], 32), lg, O3, O3, [1, 1, .75]); else b.add(K.rbox(.2, .12, .13, .05), lg, [0, .4, 0]);
    b.add(K.cyl(.034, .038, .07, 18), sk, [0, .715, 0]); B(b, sk, [0, .835, 0], [.105, .12, .105]); b.add(new T.SphereGeometry(.114, 34, 18, 0, 7, 0, 1.45), hr, [0, .845, -.008], [-.42, 0, 0], [1, 1.08, 1.02]); for (const x of [-.106, .106]) B(b, sk, [x, .83, 0], [.018, .03, .02]);
    for (const x of [-.04, .04]) { B(b, wh, [x, .845, .093], [.02, .016, .012]); B(b, bk, [x, .844, .103], .009); b.add(K.box(.034, .005, .004), hr, [x, .874, .1]); } B(b, sk, [0, .82, .106], [.012, .016, .014]); b.add(new T.TorusGeometry(.03, .005, 8, 20, Math.PI), M.satin(0x8a2a2a), [0, .795, .094], [-.15, 0, Math.PI]);
    if (o.long) for (const x of [-.1, .1]) b.add(K.tube([[x, .87, -.04], [x * 1.35, .76, -.02], [x * 1.25, .62, .02]], .026, 20, 10), hr).add(new T.TorusGeometry(.026, .01, 8, 18).rotateX(HP), M.satin(0xd83a4a), [x * 1.32, .7, 0]);
    b.build(g); g.add(K.mesh(K.lathe([[0, .38], [.1, .38], [.112, .42], [.118, .58], [.1, .66], [.045, .7], [0, .7]], 34).scale(1, 1, .72), sh)); g.shirt = sh;
    g.arm = [-1, 1].map(k => { const a = new T.Group(); a.add(K.mesh(K.cyl(.034, .03, .13, 16), sh, [0, -.05, 0]), K.mesh(K.cyl(.025, .021, .17, 16), sk, [0, -.185, 0]), K.mesh(ball, sk, [0, -.285, 0])); a.children[2].scale.setScalar(.03); a.position.set(k * .118, .64, 0); a.rotation.z = k * .16; g.add(a); return a; });
    g.position.set(...pos); g.scale.setScalar(size); root.add(g); return g;
  };
})();

/* ===== hands-on: point at things in the sky, in space or on upright boards ===== */
/* Shared by the labs of chapter 12 (31201 to 31206). Load it with uses: [..., 'point', 'touch'].
   c10_touch.js meets the finger with a level plane at touch.y; a finger above the horizon never meets it. So write in the sim:
     touch: { get y() { return LAB.pt.y; }, grab(p, test) {...}, move(p) {...}, up(moved) {...}, tap(p) {...} }
   and inside grab / move / tap do not use p, but
     LAB.pt.onZ(z)            finger on the upright plane at depth z → Vector3 or null
     LAB.pt.onY(y)            finger on the level plane at height y → Vector3 or null (null above the horizon)
     LAB.pt.onBall(c, r)      finger on a ball with centre c and radius r → Vector3 or null (a globe, a Moon)
     LAB.pt.px(v)             distance on the screen in pixels between the finger and the scene point v ([x, y, z] or Vector3): the best test for small stars and planets
     LAB.pt.nearest(list, max = 34)   index of the point in the list nearest to the finger, or -1 if none is within max pixels */
(function () {
  const T = THREE, ray = new T.Raycaster(), at = new T.Vector2(), P = LAB.pt = { y: 0, x: 0, sy: 0 }, V = v => Array.isArray(v) ? new T.Vector3(...v) : v.clone(), box = () => document.getElementById('gl').getBoundingClientRect(), cam = () => LAB.engine.controls.object;
  const aim = () => { const r = box(); at.set((P.x - r.left) / r.width * 2 - 1, 1 - (P.sy - r.top) / r.height * 2); cam().updateMatrixWorld(); ray.setFromCamera(at, cam()); return ray.ray; };
  const hit = o => { const r = aim(), p = new T.Vector3(); return (o.isPlane ? r.intersectPlane(o, p) : r.intersectSphere(o, p)) ? p : null; };
  for (const k of ['pointerdown', 'pointermove', 'pointerup']) window.addEventListener(k, e => { P.x = e.clientX; P.sy = e.clientY; if (!document.getElementById('gl') || !LAB.engine || !LAB.engine.controls) return; const c = cam().position.y, d = aim().direction.y; P.y = d > 0 ? c + 40 : c - 40; }, true);
  P.onZ = z => hit(new T.Plane(new T.Vector3(0, 0, 1), -z)); P.onY = y => hit(new T.Plane(new T.Vector3(0, 1, 0), -y)); P.onBall = (c, r) => hit(new T.Sphere(V(c), r));
  P.px = v => { const r = box(), q = V(v).project(cam()); return q.z > 1 ? 1e9 : Math.hypot(r.left + (q.x + 1) / 2 * r.width - P.x, r.top + (1 - q.y) / 2 * r.height - P.sy); };
  P.nearest = (L, max = 34) => { let b = -1, m = max; L.forEach((v, i) => { const d = v ? P.px(v) : 1e9; if (d < m) { m = d; b = i; } }); return b; };
})();

/* ===== models/plants of India and the places where they grow ===== */
/* Lab 30201. Load after 'stuff' and 'point', before 'touch'.
   LAB.fl.geo(name) one coloured geometry, about 1 high, stands on y = 0 (lotus and water lily: water level y = 0). Names: deodar pine rhododendron khejri cactus ker jackfruit banana pepper bamboo fern grass coconut mangrove creeper lotus lily bush tree giant
   LAB.fl.plant(root, name, size) → mesh with wilt(0..1, 'dry' | 'cold' | 'wet') · LAB.fl.many(root, name, n) → put([[x, y, z, size, turn]]) · LAB.fl.sky(kind) dome · places 'floraland' (six regions in one model), 'floraplain', 'florawalk' */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, F = LAB.fl = {}, V = (x, y, z) => new T.Vector3(x, y, z), UP = V(0, 1, 0), mix = LAB.mix;
  const std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .9, metalness: 0, envMapIntensity: .3 }, o));
  F.mat = () => K.once('floraMat', () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0, envMapIntensity: .35, side: T.DoubleSide }));
  /* Collects coloured parts into one geometry */
  class Pen {
    constructor() { this.p = []; this.n = []; this.c = []; }
    add(g, col, pos = [0, 0, 0], rot = [0, 0, 0], sc = 1, flat = false) {
      const q = g.index ? g.toNonIndexed() : g.clone(), s = typeof sc === 'number' ? [sc, sc, sc] : sc, C = new T.Color(); q.applyMatrix4(new T.Matrix4().compose(V(...pos), new T.Quaternion().setFromEuler(new T.Euler(...rot)), V(...s))); if (flat) q.computeVertexNormals();
      const a = q.attributes.position.array, b = q.attributes.normal.array; for (let i = 0; i < a.length; i += 3) { this.p.push(a[i], a[i + 1], a[i + 2]); this.n.push(b[i], b[i + 1], b[i + 2]); if (typeof col === 'number') { if (!i) C.setHex(col); } else C.setHex(col(a[i], a[i + 1], a[i + 2])); this.c.push(C.r, C.g, C.b); } return this;
    }
    /* col2 = colour of the corner c. Corner order and normal always agree, or the light comes from the wrong side */
    tri(a, b, c, col, col2 = col) { const n = V().crossVectors(V().subVectors(b, a), V().subVectors(c, a)).normalize(), L = [[a, col], [b, col], [c, col2]]; if (n.y < 0) { n.negate(); L.reverse(); } for (const [v, h] of L) { const C = new T.Color(); C.setHex(h); this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.c.push(C.r, C.g, C.b); } return this; }
    limb(p, q, r1, r2, col, s = 7) { const d = V(q[0] - p[0], q[1] - p[1], q[2] - p[2]), l = d.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(UP, d.normalize())); return this.add(new T.CylinderGeometry(r2, r1, l, s, 1), col, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [e.x, e.y, e.z]); }
    tube(P, r, col, n = 10, s = 6) { return this.add(K.tube(P, r, n, s), col); }
    ball(p, r, col, d = 1, flat = true, rot) { return this.add(new T.IcosahedronGeometry(1, d), col, p, rot || [p[0] * 9, p[1] * 7, p[2] * 8], r, flat); }
    /* Whole leaf along the points P; width(u); fold > 0 lets both halves hang down */
    leaf(P, width, col, rib = col, fold = .35) { const n = P.length - 1, L = [], R = [], Q = P.map(p => V(...p)); for (let i = 0; i <= n; i++) { const t = V().subVectors(Q[Math.min(n, i + 1)], Q[Math.max(0, i - 1)]).normalize(), s = V().crossVectors(t, UP); if (s.lengthSq() < 1e-6) s.set(1, 0, 0); s.normalize(); const w = width(i / n), dn = V().crossVectors(s, t).multiplyScalar(-w * fold); L.push(Q[i].clone().addScaledVector(s, -w).add(dn)); R.push(Q[i].clone().addScaledVector(s, w).add(dn)); } for (let i = 0; i < n; i++) { this.tri(L[i], Q[i], Q[i + 1], col, rib).tri(L[i], Q[i + 1], L[i + 1], col).tri(R[i], Q[i], Q[i + 1], col, rib).tri(R[i], Q[i + 1], R[i + 1], col); } return this; }
    /* Feather leaf: many narrow leaflets on both sides of a rib */
    feather(P, n, len, wide, col, rib, droop = .35) { const cv = new T.CatmullRomCurve3(P.map(p => V(...p)), false, 'catmullrom', .5); this.add(new T.TubeGeometry(cv, 8, wide * .32, 4), rib); for (let i = 1; i <= n; i++) { const u = i / (n + .4), a = cv.getPoint(u), t = cv.getTangent(u), s = V().crossVectors(t, UP).normalize(), l = len(u); for (const k of [-1, 1]) { const tip = a.clone().addScaledVector(s, k * l * .86).addScaledVector(t, l * .5); tip.y -= l * droop; this.tri(a.clone().addScaledVector(t, -wide), a.clone().addScaledVector(t, wide), tip, i % 2 ? col : mix(col, 0x1c4a1c, .22)); } } return this; }
    done() { const g = new T.BufferGeometry(); for (const [k, a] of [['position', this.p], ['normal', this.n], ['color', this.c]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(a), 3)); return g; }
  }
  const arc = (a, r, h0, h1, dn, n = 5) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [r * u * Math.cos(a), h0 + h1 * Math.sin(Math.PI * Math.min(1, u * 1.15) * .75) - dn * u * u, r * u * Math.sin(a)]; });
  const star = (r, h, n, inner = .68) => { const p = []; for (let i = 0; i < 2 * n; i++) { const f = j => { const a = j * Math.PI / n, q = j % 2 ? r * inner : r; return [q * Math.cos(a), j % 2 ? h * .12 : -h * .16, q * Math.sin(a)]; }; p.push(0, h, 0, ...f(i + 1), ...f(i)); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.computeVertexNormals(); return g; };
  const crown = (b, L, c, c2) => L.forEach((q, i) => b.ball(q.slice(0, 3), q[4] ? [q[3], q[4], q[3]] : q[3], mix(c, i % 2 ? c2 : 0x16401c, i % 2 ? .4 : .22)));
  const heart = (b, p, a, s, col) => { const c = Math.cos(a), q = Math.sin(a); b.leaf([[p[0], p[1], p[2]], [p[0] + c * s * .3, p[1] + s * .1, p[2] + q * s * .3], [p[0] + c * s * .65, p[1] - s * .3, p[2] + q * s * .65], [p[0] + c * s * .8, p[1] - s * .95, p[2] + q * s * .8]], u => s * [.2, .52, .42, .01][Math.round(u * 3)], col, 0x9ad06a, .1); };
  const X = {
    deodar(b) { b.limb([0, 0, 0], [0, .96, 0], .034, .006, 0x5e4632); for (let i = 0; i < 9; i++) { const u = i / 8; b.add(star(.33 * Math.pow(1 - u, .85) + .035, .17 - .04 * u, 11), (x, y, z) => mix(i % 2 ? 0x2c6650 : 0x3a7a60, 0x8fc0a0, Math.max(0, Math.hypot(x, z) / .36 - .35) * .55), [0, .15 + .72 * Math.pow(u, .95), 0], [0, i * .41, 0]); } },
    pine(b) { b.limb([0, 0, 0], [.02, .5, 0], .036, .028, 0x9a5c38).limb([.02, .5, 0], [0, .93, 0], .028, .01, 0xa8663e); const N = 15; for (let i = 0; i < N; i++) { const u = i / (N - 1), a = i * 2.4, r = .27 * (1 - .72 * u) * (i % 3 ? 1 : .6), y = .5 + .45 * u, p = [r * Math.cos(a), y, r * Math.sin(a)]; if (i < N - 2) b.limb([.01, y - .05, 0], p, .011, .006, 0x8a5232, 5); b.ball([p[0], p[1] + .012, p[2]], [.034, .024, .034], 0x4a8a34, 0); for (let k = 0; k < 24; k++) { const w = k * 2.4, e = -.25 + 1.35 * rnd(k, i + 2), d = V(Math.cos(w) * Math.cos(e), Math.sin(e), Math.sin(w) * Math.cos(e)), s = V(-Math.sin(w), 0, Math.cos(w)).multiplyScalar(.0115), o = V(...p), t = o.clone().addScaledVector(d, .12); b.tri(o.clone().sub(s), o.clone().add(s), t, 0x4f8c30, 0x98c858); } if (i % 5 === 1) b.ball([p[0], p[1] - .035, p[2]], [.022, .032, .022], 0x7a4626, 0); } },
    rhododendron(b) { b.limb([0, 0, 0], [.03, .3, 0], .04, .032, 0x6a4c3a).limb([.03, .28, 0], [.2, .55, .05], .026, .014, 0x6a4c3a).limb([.03, .28, 0], [-.18, .58, -.04], .026, .014, 0x6a4c3a); const L = [[0, .76, 0, .23], [.23, .62, .05, .19], [-.23, .64, -.03, .19], [.03, .6, .2, .18], [0, .62, -.2, .18], [.12, .82, .08, .16], [-.13, .84, .02, .16]]; crown(b, L, 0x2f6a34, 0x5a9a44); for (let i = 0; i < 22; i++) { const y = 1 - 1.15 * (i + .5) / 22, a = i * 2.4, r = Math.sqrt(Math.max(0, 1 - y * y)), p = [.4 * r * Math.cos(a), .7 + .3 * y, .38 * r * Math.sin(a)]; b.ball(p, .052, i % 3 ? 0xd81c3c : 0xf0486a, 0); for (let k = 0; k < 3; k++) b.ball([p[0] + .036 * Math.cos(k * 2.1 + i), p[1] + .02, p[2] + .036 * Math.sin(k * 2.1 + i)], .03, 0xf0405c, 0); } },
    khejri(b) { const t = 0x5e4c3c; b.limb([0, 0, 0], [.05, .28, .01], .048, .036, t).limb([.05, .26, .01], [-.03, .5, 0], .036, .026, t).limb([.04, .3, 0], [.27, .66, .06], .026, .012, t).limb([-.03, .48, 0], [-.27, .7, -.04], .022, .011, t).limb([-.03, .48, 0], [.03, .78, -.05], .022, .01, t).limb([.03, .45, 0], [.1, .7, .2], .018, .009, t); crown(b, [[0, .86, 0, .24, .1], [.27, .76, .06, .21, .085], [-.28, .78, -.04, .21, .085], [.07, .76, .24, .2, .08], [-.05, .77, -.25, .2, .08], [.2, .87, -.12, .17, .075], [-.18, .88, .13, .17, .075]], 0x7f9c4c, 0xb4c878); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .14 + .2 * rnd(i, 3), x = r * Math.cos(a), z = r * Math.sin(a); b.tube([[x, .7, z], [x + .012, .64, z], [x, .56, z + .01]], .0065, 0xd8b858, 4, 4); } },
    cactus(b) { const pad = (x, y, z, w, h, r, c, turn = 0) => { b.add(new T.SphereGeometry(1, 16, 12), (X, Y) => mix(c, 0x9ccc6a, .5 * Math.max(0, Y - y + .1)), [x, y, z], [0, turn, r], [w, h, .055]); const c1 = Math.cos(r), s1 = Math.sin(r); for (let i = 0; i < 9; i++) { const u = [-.5, 0, .5][i % 3] * w * 1.1, v = [-.5, 0, .5][Math.floor(i / 3)] * h * 1.1, zz = .055 * Math.sqrt(Math.max(.05, 1 - (u / w) ** 2 - (v / h) ** 2)), px = u * c1 - v * s1, py = u * s1 + v * c1; for (const k of [-1, 1]) { const q = V(px * Math.cos(turn) + k * zz * Math.sin(turn), py, -px * Math.sin(turn) + k * zz * Math.cos(turn)).add(V(x, y, z)), n = V(k * Math.sin(turn), .25, k * Math.cos(turn)); b.add(new T.ConeGeometry(.009, .055, 4), 0xfaf4dc, [q.x + n.x * .02, q.y + .008, q.z + n.z * .02], [k * 1.2, turn, 0]); } } }; pad(0, .25, 0, .17, .26, .04, 0x4c9446); pad(-.2, .56, .01, .13, .19, .5, 0x58a24c, .3); pad(.2, .55, -.02, .135, .2, -.5, 0x54a04a, -.3); pad(.02, .64, .02, .13, .19, -.05, 0x5aa850); pad(-.31, .82, .03, .1, .14, .35, 0x68b45a, .4); pad(.32, .82, -.02, .1, .14, -.35, 0x68b45a, -.4); for (const [x, y, z] of [[.02, .84, .02], [.09, .81, .02], [-.05, .82, .02], [-.35, .97, .03], [.36, .97, -.02], [.27, .74, -.02]]) { b.ball([x, y, z], [.026, .036, .026], 0xc83a5c, 1, false); b.add(new T.ConeGeometry(.042, .04, 7).rotateX(Math.PI), 0xffd23a, [x, y + .045, z]); } },
    ker(b) { for (let i = 0; i < 30; i++) { const a = i * 2.4, r = .25 + .4 * rnd(i, 2), h = .45 + .5 * rnd(i, 3), c = Math.cos(a), s = Math.sin(a); b.tube([[.04 * c, 0, .04 * s], [r * .5 * c + .05 * s, h * .6, r * .5 * s], [r * c, h, r * s + .06 * c]], .0135, i % 2 ? 0x6f9a48 : 0x8ab45c, 5, 4); if (i % 2) b.tube([[r * .5 * c, h * .58, r * .5 * s], [r * .7 * c - .1 * s, h * .85, r * .7 * s + .1 * c]], .009, 0x7faa50, 3, 4); if (i % 2 === 0) b.ball([r * c, h, r * s + .06 * c], .035, 0xe8502e, 0); } },
    jackfruit(b) { const t = 0x6e523c; b.limb([0, 0, 0], [0, .52, 0], .068, .05, t, 9).limb([0, .42, 0], [.2, .66, .04], .034, .02, t).limb([0, .45, 0], [-.2, .68, -.03], .034, .02, t); crown(b, [[0, .84, 0, .25], [.24, .72, .04, .21], [-.24, .73, -.02, .21], [.02, .7, .22, .19], [0, .7, -.22, .2], [.13, .9, .1, .17], [-.14, .92, .04, .17]], 0x2a7430, 0x5aa040); for (const [x, y, z, s] of [[.085, .36, .05, 1], [-.09, .27, .05, .95], [.02, .16, .09, .8], [.17, .52, .1, .75], [-.17, .53, .09, .7]]) { b.add(new T.IcosahedronGeometry(1, 1), 0xb8bc34, [x, y, z], [x * 9, 0, 0], [.066 * s, .1 * s, .066 * s], true); b.limb([x * .5, y + .13 * s, z * .4], [x, y + .09 * s, z], .008, .008, 0x5a6a2a, 5); } },
    banana(b) { b.limb([0, 0, 0], [0, .46, 0], .07, .045, 0xa9b75c, 9); for (const r of [.4, 2.4, 4.6]) b.limb([.05 * Math.cos(r), 0, .05 * Math.sin(r)], [.02 * Math.cos(r), .4, .02 * Math.sin(r)], .03, .02, 0xc0b870, 5); for (let i = 0; i < 8; i++) { const a = i * 2.4 + .3, u = i / 7, r = .46 - .22 * u; b.leaf(arc(a, r, .44, .36 + .22 * u, .3 - .16 * u, 9), q => .008 + .066 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, .04 + q * .955))), .55), i % 2 ? 0x55b03a : 0x6cc048, 0xd0e48a, .3); } b.tube([[.03, .5, .03], [.12, .55, .12], [.16, .42, .16], [.16, .26, .16]], .012, 0x8aa040, 8, 5); for (let k = 0; k < 3; k++) for (let i = 0; i < 6; i++) { const a = i * 1.05, y = .43 - k * .055; b.tube([[.16 + .016 * Math.cos(a), y, .16 + .016 * Math.sin(a)], [.16 + .05 * Math.cos(a), y + .005, .16 + .05 * Math.sin(a)], [.16 + .055 * Math.cos(a), y + .045, .16 + .055 * Math.sin(a)]], .0125, 0xf0d030, 3, 5); } b.ball([.16, .23, .16], [.03, .055, .03], 0x8a2a58, 1, false); },
    pepper(b) { b.limb([0, 0, 0], [0, 1.02, 0], .062, .05, 0x7a5c44, 9); crown(b, [[0, 1.02, 0, .2], [.18, .95, .04, .15], [-.18, .96, 0, .15]], 0x3a7a34, 0x7ab04a); b.tube(Array.from({ length: 13 }, (_, i) => [.068 * Math.cos(i * .9), i * .072, .068 * Math.sin(i * .9)]), .011, 0x8a9a4a, 40, 5); for (let i = 0; i < 40; i++) { const a = i * 2.4, y = .06 + .82 * i / 40; heart(b, [.07 * Math.cos(a), y, .07 * Math.sin(a)], a, .105 + .02 * rnd(i, 1), i % 2 ? 0x2f8c3c : 0x44a44a); } for (let i = 0; i < 9; i++) { const a = i * 2.4 + 1, y = .2 + .6 * i / 9, x = .13 * Math.cos(a), z = .13 * Math.sin(a); for (let k = 0; k < 6; k++) b.ball([x, y - k * .02, z], .0135, k % 3 === 1 ? 0xd83020 : 0x7ab040, 0); } },
    bamboo(b) { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .12 * Math.sqrt(i / 9), h = .78 + .25 * rnd(i, 3), x = r * Math.cos(a), z = r * Math.sin(a), lean = .16 + .1 * rnd(i, 5), at = u => [x + lean * u * u * Math.cos(a), h * u, z + lean * u * u * Math.sin(a)]; for (let k = 0; k < 8; k++) { b.limb(at(k / 8), at((k + 1) / 8), .0165 - .001 * k, .0155 - .001 * k, i % 2 ? 0xa2bc42 : 0x86ac3a, 6); const q = at((k + 1) / 8); b.add(new T.CylinderGeometry(.02 - .001 * k, .02 - .001 * k, .01, 6), 0xe0dca0, q); if (k > 2) for (let j = 0; j < 4; j++) { const w = a + j * 1.7 + k, p = V(...q), t = V(q[0] + .13 * Math.cos(w), q[1] - .05 + .05 * (j % 2), q[2] + .13 * Math.sin(w)), s = V(-Math.sin(w), .3, Math.cos(w)).multiplyScalar(.014), m = p.clone().lerp(t, .4); b.tri(m.clone().add(s), m.clone().sub(s), t, 0x5aa03a, 0x7cc050).tri(m.clone().add(s), m.clone().sub(s), p, 0x4a9034); } } } },
    fern(b) { for (let i = 0; i < 11; i++) { const a = i * 2.4, u = i / 11, r = .62 - .28 * u; b.feather(arc(a, r, 0, .62 + .3 * u, .42 - .2 * u, 5), 13, q => .19 * Math.pow(1 - q, .7) * (q < .15 ? .6 : 1) + .012, .021, i % 2 ? 0x4fae3a : 0x68c048, 0x6a8a3a, .1); } },
    grass(b) { for (let i = 0; i < 34; i++) { const a = i * 2.4, r = .2 * Math.sqrt(i / 34), h = .55 + .45 * rnd(i, 2), t = .16 + .3 * rnd(i, 4), x = r * Math.cos(a), z = r * Math.sin(a), at = u => [x + t * u * u * Math.cos(a), h * (u - .12 * u * u), z + t * u * u * Math.sin(a)]; b.leaf([0, .4, .75, 1].map(at), u => .02 * (1 - u) + .002, i % 3 ? 0x7cbc46 : 0x5a9c38, 0x9cd060, .2); if (i % 7 === 0) { const p = at(1); b.limb(p, [p[0], p[1] + .14, p[2]], .016, .006, 0xd8c080, 5); } } },
    coconut(b) { const at = u => [.2 * u * u, .82 * u, 0]; for (let k = 0; k < 11; k++) b.limb(at(k / 11), at((k + 1) / 11), .036 - .0013 * k, .031 - .0013 * k, k % 2 ? 0xa48e74 : 0x86705a, 8); const [x, y] = at(1); for (let i = 0; i < 13; i++) { const a = i * 2.4, u = (i % 5) / 4, P = arc(a, .4 - .05 * u, 0, .1 + .2 * u, .28 - .22 * u, 6).map(p => [p[0] + x, p[1] + y, p[2]]); b.feather(P, 15, q => .135 * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + q * .8)), .7), .023, i % 2 ? 0x3c9430 : 0x54a838, 0x9aa848, .5); } for (let i = 0; i < 6; i++) b.ball([x + .055 * Math.cos(i * 1.05), y - .035 - .02 * (i % 2), .055 * Math.sin(i * 1.05)], [.034, .04, .034], i % 2 ? 0xd88a2c : 0x6aa83a, 1, false); },
    mangrove(b) { const t = 0x7c5c48; b.limb([0, .36, 0], [.02, .66, 0], .042, .03, t); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .2 + .2 * rnd(i, 3), h = .32 + .16 * rnd(i, 4), c = Math.cos(a), s = Math.sin(a); b.tube([[.02 * c, h, .02 * s], [r * .55 * c, h * .85, r * .55 * s], [r * .92 * c, h * .4, r * .92 * s], [r * c, -.02, r * s]], .0155, i % 2 ? t : 0x94705a, 8, 5); } for (let i = 0; i < 26; i++) { const a = i * 2.4 + .5, r = .3 + .24 * Math.sqrt(rnd(i, 6)), h = .1 + .07 * rnd(i, 7); b.add(new T.ConeGeometry(.0135, h, 5), 0xa88a70, [r * Math.cos(a), h / 2 - .005, r * Math.sin(a)]); } b.limb([.02, .6, 0], [.22, .74, .03], .02, .012, t).limb([.02, .6, 0], [-.22, .74, -.02], .02, .012, t); crown(b, [[0, .88, 0, .22, .15], [.24, .8, .05, .2, .13], [-.25, .81, -.03, .2, .13], [.03, .78, .23, .19, .12], [0, .79, -.23, .19, .12], [.14, .92, -.09, .15, .1], [-.14, .93, .1, .15, .1]], 0x3f963e, 0x86c050); },
    creeper(b) { for (let i = 0; i < 6; i++) { const a = i * 1.05 + .2, L = .5 + .16 * rnd(i, 2), P = Array.from({ length: 6 }, (_, k) => { const u = k / 5; return [L * u * Math.cos(a) + .07 * Math.sin(k * 1.7) * Math.sin(a), .02, L * u * Math.sin(a) - .07 * Math.sin(k * 1.7) * Math.cos(a)]; }); b.tube(P, .0125, 0x9a6a4a, 12, 5); for (let k = 1; k < 6; k++) for (const s of [-1, 1]) { const w = a + s * 1.2, p = P[k]; for (const e of [-.42, .42]) b.leaf([[p[0], .03, p[2]], [p[0] + .07 * Math.cos(w + e), .1, p[2] + .07 * Math.sin(w + e)], [p[0] + .13 * Math.cos(w + e * .8), .08, p[2] + .13 * Math.sin(w + e * .8)]], u => .045 * Math.sin(Math.PI * Math.min(1, .25 + u * .7)), k % 2 ? 0x4fae44 : 0x6cc052, 0xb0dc80, .2); } const q = P[2 + i % 3], y = .19; b.limb([q[0], .02, q[2]], [q[0], y - .06, q[2]], .008, .008, 0x7a9a4a, 5); b.add(new T.ConeGeometry(.085, .1, 10, 1, true).rotateX(Math.PI), 0xc84ab8, [q[0], y, q[2]], [.35, 0, .2]); b.ball([q[0], y + .005, q[2]], .024, 0x8a2080, 0); } },
    lotus(b) { const pad = (x, z, r, y, a) => { b.add(K.lathe([[0, 0], [r * .5, r * .05], [r * .85, r * .13], [r, r * .28]], 20), (X, Y, Z) => { const w = Math.atan2(Z - z, X - x) * 11; return Math.cos(w) > .86 ? 0x9ad890 : Math.hypot(X - x, Z - z) > r * .86 ? 0x66b868 : 0x3c9a58; }, [x, y, z], [0, a, 0]); b.limb([x, -.03, z], [x, y, z], .014, .012, 0x6a9a4a, 5); }; pad(-.3, .1, .21, .015, 0); pad(.3, .16, .22, .02, 1); pad(.1, -.28, .22, .1, 2); pad(-.24, -.26, .17, .16, 3); pad(.36, -.16, .15, .012, 4);
      const bloom = (x, y, z, s) => { b.limb([x * .7, -.03, z * .7], [x, y, z], .013, .011, 0x6a9a4a, 5); for (let k = 0; k < 3; k++) for (let i = 0; i < 8; i++) { const a = i * .785 + k * .4, o = [1.2, .8, .42][k], P = [0, .35, .7, 1].map(u => [x + s * .2 * Math.sin(u * o) * 1.15 * Math.cos(a), y + s * .22 * u * Math.cos(o * .62) * (1 - .1 * u), z + s * .2 * Math.sin(u * o) * 1.15 * Math.sin(a)]); b.leaf(P, u => s * .056 * Math.sin(Math.PI * Math.min(1, .18 + u * .8)), [0xf078a8, 0xf890b8, 0xfcb0cc][k], 0xffdcea, -.35); } b.add(new T.CylinderGeometry(.04 * s, .022 * s, .05 * s, 10), 0xf0d040, [x, y + .055 * s, z]); }; bloom(.03, .34, .06, 1.35); b.limb([-.1, -.03, .2], [-.13, .24, .22], .011, .01, 0x6a9a4a, 5); b.ball([-.13, .28, .22], [.035, .065, .035], 0xf080ac, 1, false); },
    lily(b) { const pad = (x, z, r, a) => { b.add(new T.CylinderGeometry(r, r * .96, .014, 22, 1, false, .22, 5.84), (X, Y, Z) => Math.hypot(X - x, Z - z) > r * .93 ? 0xa85a4a : 0x4aa04c, [x, .008, z], [0, a, 0]); }; pad(-.28, .12, .2, 0); pad(.28, .2, .19, 1.4); pad(.06, -.26, .21, 3); pad(-.3, -.25, .14, 4); pad(.4, -.14, .15, 5); for (const [x, z, s] of [[.02, .06, 1.25], [-.08, .34, .8]]) { for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) { const a = i * .7 + k * .35, l = s * (k ? .13 : .19); b.leaf([[x, .03, z], [x + l * .55 * Math.cos(a), .045 + .05 * k + .02, z + l * .55 * Math.sin(a)], [x + l * Math.cos(a), .06 + .1 * k + .03, z + l * Math.sin(a)]], u => s * .034 * Math.sin(Math.PI * Math.min(1, .2 + .78 * u)), k ? 0xffffff : 0xe8dcff, 0xffffff, -.2); } b.ball([x, .09, z], [.036 * s, .045 * s, .036 * s], 0xffc828, 1, false); } },
    bush(b) { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .34 * Math.sqrt(i / 9), y = .42 + .3 * rnd(i, 2) - r * .4; b.limb([0, 0, 0], [r * Math.cos(a), y, r * Math.sin(a)], .016, .01, 0x6a5444, 4); b.ball([r * Math.cos(a), y, r * Math.sin(a)], [.19, .16, .19], i % 2 ? 0x8ea884 : 0x748f6a); } for (let i = 0; i < 30; i++) { const a = i * 2.4, y = 1 - 1.1 * (i + .5) / 30, r = Math.sqrt(Math.max(0, 1 - y * y)); b.ball([.45 * r * Math.cos(a), .46 + .34 * y, .45 * r * Math.sin(a)], .031, 0xf08a1c, 0); } },
    tree(b) { const t = 0x7a6250; b.limb([0, 0, 0], [0, .55, 0], .05, .034, t).limb([0, .42, 0], [.18, .66, .03], .024, .014, t).limb([0, .45, 0], [-.18, .68, -.03], .024, .014, t); crown(b, [[0, .84, 0, .23], [.21, .73, .04, .19], [-.21, .74, -.02, .19], [.02, .7, .2, .17], [0, .72, -.2, .18]], 0x5a9c38, 0xa8cc50); },
    giant(b) { const t = 0x86705c; b.limb([0, .1, 0], [0, .78, 0], .038, .026, t, 8); for (let i = 0; i < 5; i++) { const a = i * 1.257; b.tri(V(0, .26, 0), V(.12 * Math.cos(a), 0, .12 * Math.sin(a)), V(0, 0, 0), t); } crown(b, [[0, .92, 0, .21, .12], [.2, .82, .03, .18, .11], [-.2, .84, -.03, .18, .11], [.02, .8, .2, .16, .1], [0, .82, -.2, .17, .1]], 0x2f7a32, 0x68a83c); for (const [a, h] of [[.5, .72], [2.6, .66], [4.6, .74]]) { b.tube([[.045 * Math.cos(a), 0, .045 * Math.sin(a)], [.05 * Math.cos(a + .8), h * .5, .05 * Math.sin(a + .8)], [.1 * Math.cos(a + 1), h, .1 * Math.sin(a + 1)]], .008, 0x4a7a30, 8, 4); for (let k = 1; k < 7; k++) b.ball([.055 * Math.cos(a + k * .14), h * k / 7, .055 * Math.sin(a + k * .14)], .03, 0x58a83c, 0); } }
  };
  F.names = Object.keys(X); F.geo = n => K.once('flora' + n, () => { const b = new Pen(); X[n](b); return b.done(); });
  /* One plant that can wilt. how: dry = brown and thin, cold = pale with snow on it, wet = dark yellow and bent */
  const HOW = { dry: [0xb08648, .3, .5], cold: [0x8d8478, .34, .4], wet: [0x7c6a30, .42, .8] };
  F.plant = (root, name, size = .25) => {
    const src = F.geo(name), g = src.clone(), m = K.mesh(g, F.mat()), P = src.attributes.position.array, N = src.attributes.normal.array, C = src.attributes.color.array, p = g.attributes.position, c = g.attributes.color; let key = '0'; m.scale.setScalar(size); m.frustumCulled = false; root.add(m); m.kind = name;
    m.wilt = (w, how = 'dry') => { w = Math.round(w * 40) / 40; const k = w ? w + how : '0'; if (k === key) return; key = k; const [hex, sink, lean] = HOW[how], t = new T.Color(); t.setHex(hex); for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], lum = .55 + 1.4 * (C[i] + C[i + 1] + C[i + 2]) / 3, r = Math.hypot(x, z), u = Math.max(0, y); p.array[i] = x * (1 - .15 * w) + .42 * lean * w * u * u; p.array[i + 1] = y - w * (sink * u + .25 * r * Math.min(1, u * 3)); p.array[i + 2] = z * (1 - .15 * w); const s = how === 'cold' && N[i + 1] > .3 ? w * .95 : 0; [t.r, t.g, t.b].forEach((v, j) => { const q = C[i + j] + (v * lum - C[i + j]) * w * .92; c.array[i + j] = q + ((.86 + .05 * j) - q) * s; }); } p.needsUpdate = c.needsUpdate = true; }; return m;
  };
  F.many = (root, name, n) => { const I = new T.InstancedMesh(F.geo(name), F.mat(), n), o = new T.Object3D(); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; I.count = 0; root.add(I); let key = ''; I.put = L => { const k = L.map(q => q.map(v => +v.toFixed(3)).join()).join(';'); if (k === key) return; key = k; I.count = Math.min(n, L.length); I.visible = I.count > 0; for (let i = 0; i < I.count; i++) { const [x, y, z, s, a = 0] = L[i]; o.position.set(x, y, z); o.scale.setScalar(Math.max(.0001, s)); o.rotation.y = a; o.updateMatrix(); I.setMatrixAt(i, o.matrix); } I.instanceMatrix.needsUpdate = true; }; return I; };
  /* Points in one draw call: rain, snow */
  F.dots = (root, geo, mat, n) => { const I = new T.InstancedMesh(geo, mat, n), o = new T.Object3D(); I.frustumCulled = false; I.count = 0; root.add(I); I.put = L => { I.count = Math.min(n, L.length); I.visible = I.count > 0; for (let i = 0; i < I.count; i++) { o.position.set(L[i][0], L[i][1], L[i][2]); o.scale.setScalar(L[i][3] === undefined ? 1 : L[i][3]); o.updateMatrix(); I.setMatrixAt(i, o.matrix); } I.instanceMatrix.needsUpdate = true; }; return I; };
  F.rain = (root, n = 120) => F.dots(root, new T.BoxGeometry(.003, .036, .003), new T.MeshBasicMaterial({ color: 0x4a9ae0, transparent: true, opacity: .85 }), n);
  F.snow = (root, n = 70) => F.dots(root, new T.IcosahedronGeometry(.0065, 0), new T.MeshBasicMaterial({ color: 0xffffff }), n);

  /* ---------- sky and light ---------- */
  const SKY = { mild: ['#3a8edc', '#d2e8f4', .8], cold: ['#2a74c8', '#c4dcf0', .7], hot: ['#4a98dc', '#f2e4c4', .15], wet: ['#6f9cb4', '#dce8e6', 1.3], sea: ['#2f8ee0', '#cdeaf4', .7] };
  F.sky = kind => K.once('floraSky' + kind, () => { const [a, c, n] = SKY[kind]; return K.canvasTex(1024, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, a); q.addColorStop(.5, c); q.addColorStop(1, c); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) { const x = rnd(i, 1) * w, y = h * (.3 + .15 * rnd(i, 2)), s = 14 + 26 * rnd(i, 3); for (let k = 0; k < 12; k++) { const px = x + (rnd(i * 31 + k, 4) - .5) * s * 5, py = y + (rnd(i * 31 + k, 5) - .5) * s * .7, r = s * (.35 + .6 * rnd(i * 31 + k, 6)), t = g.createRadialGradient(px, py, 0, px, py, r); t.addColorStop(0, `rgba(255,255,255,${.2 * n})`); t.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = t; g.fillRect(px - r, py - r, 2 * r, 2 * r); } } }); });
  const FOG = { mild: 0xc4def0, cold: 0xb8d4ec, hot: 0xecdcb8, wet: 0xc8dcd8, sea: 0xc0e2f0 };
  const open = (span, kind) => { const S = LAB.engine.stage(span), root = S.root, g = new T.Group(); root.add(g); const d = new T.Mesh(new T.SphereGeometry(60, 32, 20), new T.MeshBasicMaterial({ map: F.sky(kind), side: T.BackSide, fog: false, depthWrite: false })); d.renderOrder = -10; root.add(d); const B = { scene: S.scene, root, s0: { root }, g, b: new K.Batch(), S }; S.scene.fog = new T.Fog(FOG[kind], 9, 50); S.scene.background = new T.Color(); S.scene.traverse(e => { if (e.isHemisphereLight) { e.color.setHex(0xd6eaff); e.groundColor.setHex(0x7a7a58); e.intensity = .62; } if (e.isDirectionalLight) { if (e.castShadow) { e.color.setHex(0xfff0d4); e.intensity = 1.35; } else e.intensity = .18; } }); B.air = k => { d.material.map = F.sky(k); S.scene.fog.color.setHex(FOG[k]); S.scene.background.setHex(FOG[k]); }; B.air(kind); return B; };
  const { fbm, ridge } = LAB.noise, st = (x, a, b) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, near = (x, z, q, r) => 1 - st(Math.hypot(x - q[0], z - q[1]), r * .55, r);
  const water = (w, d, c = 0x2f8ab8, op = .84) => new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-HP), new T.MeshPhysicalMaterial({ color: c, roughness: .14, metalness: .1, transparent: true, opacity: op, envMapIntensity: 1.1 }));
  F.water = water;
  /* Far trees without shadows */
  F.wood = (root, kind, L) => { LAB.wood(root, kind, L); root.children.slice(-2).forEach(e => { e.castShadow = false; }); };

  /* ---------- six regions in one model of a country ---------- */
  /* key, name, [x, z] of the planting place */
  F.SITE = { M: ['mountain', [-.5, -.36]], D: ['desert', [0, -.36]], R: ['rainforest', [.5, -.36]], P: ['pond', [-.5, .06]], S: ['muddy shore', [0, .06]], B: ['sandy beach', [.5, .06]] };
  F.high = (x, z) => {
    const s = F.SITE, m = st(-x, .2, .34) * st(-z, .2, .75), PK = Math.max(...[[-.8, -.74, .34], [-.5, -.72, .4], [-.27, -.8, .27], [-1.12, -.8, .33], [-1.45, -.76, .27]].map(([a, c, t]) => t - Math.hypot(x - a, (z - c) * .95) * (.95 + .75 * ridge(x * 5 + 3, z * 5 + 1)))), pk = Math.max(0, PK) + st(-x, .2, .36) * st(-z, .16, .36) * .05, du = (1 - st(Math.abs(x), .18, .3)) * st(-z, .1, .3) * (.03 + .022 * Math.sin(x * 9 + z * 22 + 2 * Math.sin(x * 5))), fo = st(x, .2, .34) * st(-z, .14, .8) * .16;
    let y = .006 + pk + du + fo + .012 * (fbm(x * 6, z * 6) - .5); y += (.1 - y) * near(x, z, s.M[1], .16); y += (.03 - y) * near(x, z, s.D[1], .13); y += (.05 - y) * near(x, z, s.R[1], .13);
    const land = -x > .24 ? 1 : 1 - st(z, .1 + .02 * Math.sin(x * 11), .22), pond = near(x, z, s.P[1], .2); y = y * land - .07 * (1 - land); y += (-.05 - y) * pond; if (z > .02 && land > .5) y *= .5; return y + (.004 - y) * near(x, z, s.S[1], .14) * .8 + (.01 - y) * near(x, z, s.B[1], .13) * .5;
  };
  const country = span => {
    const B = open(span, 'mild'), { root } = B; B.cam = { dir: [0, .72, 1] };
    const tint = (x, z, y, s) => { const n = fbm(x * 7, z * 7), m = st(-x, .18, .3) * st(-z, .16, .28), d = (1 - st(Math.abs(x + .02 * n), .2, .27)) * st(-z, .12, .2), r = st(x, .2, .28) * st(-z, .1, .2); if (y > .15 + .07 * n && x < -.1 && z < -.4) return 0xd6dee8; if (m > .5) return y > .105 || s > .9 ? n > .5 ? 0x7c8288 : 0x8c8f8c : n > .5 ? 0x6a9a50 : 0x7a9a5c; if (d > .5) return n > .5 ? 0xe8bc68 : 0xdcae58; if (r > .5) return n > .5 ? 0x2f7a30 : 0x3f8a38; if (Math.hypot(x - F.SITE.S[1][0], z - F.SITE.S[1][1]) < .2 + .04 * n && z > -.14) return n > .5 ? 0x7a5a42 : 0x6a4c38; if (x > .2 && z > -.1 - .03 * n) return n > .5 ? 0xf2d9a0 : 0xe8cc90; if (y < -.012) return x < -.24 ? 0x6a5a3c : 0xc8ac78; return n > .5 ? 0x7cb84a : 0x68a63e; };
    root.add(LAB.land(-1.7, 1.7, -1.6, 1.25, 130, 108, F.high, tint)); root.add(LAB.land(-14, 14, -16, -1.55, 60, 30, (x, z) => x < -.2 ? 1.4 * st(-x, .2, 1.6) * st(-z, 1.5, 3) * ridge(x * .5, z * .5) : .1 * st(x, .2, 2) * fbm(x, z), (x, z, y) => x < -.2 ? y > .5 ? 0xd2dae4 : 0x7f8a78 : x < .3 ? 0xe0b260 : 0x2f7a30));
    B.sea = water(3.4, 1.9, 0x2a8cc0, .82); B.sea.position.set(1.46, -.012, 1.05); root.add(B.sea); const p = water(.36, .36, 0x3a94b4, .8); p.geometry.dispose(); p.geometry = new T.CircleGeometry(.158, 40).rotateX(-HP); p.position.set(F.SITE.P[1][0], -.006, F.SITE.P[1][1]); root.add(p);
    /* small plants of the regions far behind, so that each place looks like itself */
    const L = [], C = [], N = [], H = F.high; for (let i = 0; i < 92; i++) { const x = .27 + 1.35 * rnd(i, 1), z = -.56 - .8 * rnd(i, 2); L.push([x, H(x, z) - .01, z, .13 + .08 * rnd(i, 3), i]); } for (let i = 0; i < 34; i++) { const x = .72 + .85 * rnd(i, 8), z = -.1 - .4 * rnd(i, 9); L.push([x, H(x, z) - .01, z, .12 + .06 * rnd(i, 3), i]); } F.wood(root, 'leaf', L); for (let i = 0; i < 90; i++) { const x = -.3 - 1.25 * rnd(i, 4), z = -.24 - .55 * rnd(i, 5), y = H(x, z); if (y > .13 || Math.hypot(x + .5, z + .36) < .17 || z > -.3 && Math.abs(x + .5) < .16) continue; N.push([x, y - .008, z, .07 + .05 * rnd(i, 6), i]); } F.wood(root, 'pine', N);
    const gr = F.many(root, 'grass', 26); gr.castShadow = false; for (let i = 0; i < 26; i++) { const x = -1.3 + 1.05 * rnd(i, 7), z = -.12 + .75 * rnd(i, 8); if (Math.hypot(x + .5, z - .06) < .19 || H(x, z) < 0) continue; C.push([x, H(x, z) - .004, z, .035 + .02 * rnd(i, 9), i]); } gr.put(C); return B;
  };
  /* ---------- open plain with far hills ---------- */
  const plain = span => { const B = open(span, 'mild'), { root } = B; root.add(LAB.land(-22, 22, -30, 4, 110, 80, (x, z) => (z < -5 ? (-z - 5) * .13 * fbm(x * .14, z * .14) * 2 : 0) + .03 * (fbm(x * 1.2, z * 1.2) - .5) - .012, (x, z) => { const n = fbm(x * 1.6, z * 1.6); return z < -9 ? n > .5 ? 0x7fa468 : 0x6c965c : n > .52 ? 0xb8b468 : n > .42 ? 0xa4ac5c : 0x92a252; })); const W = []; for (let i = 0; i < 44; i++) { const x = (rnd(i, 1) - .5) * 26, z = -7 - 7 * rnd(i, 2); W.push([x, (z < -5 ? (-z - 5) * .13 * fbm(x * .14, z * .14) * 2 : 0) - .05, z, .5 + .4 * rnd(i, 3), i]); } F.wood(root, 'leaf', W); return B; };
  /* ---------- a path through four regions: B.go(kind) shows one, B.shift(x) moves it past the viewer ---------- */
  F.AIR = { M: 'cold', D: 'hot', R: 'wet', B: 'sea' };
  F.pathZ = x => .12 + .035 * Math.sin(x * 2.2);
  const GROUND = { M: [0x6f9a4c, 0x5a8640, 0x8f8a7c], D: [0xe6ba68, 0xd8aa56, 0xf0d090], R: [0x4a7a34, 0x3a6a2c, 0x8a5e3c], B: [0xe8d09a, 0xdcc288, 0xf6e6bc] };
  const walk = span => {
    const B = open(span, 'cold'), { root } = B, G = {}; B.W = {};
    for (const k of ['M', 'D', 'R', 'B']) { const g = G[k] = new T.Group(), far = new T.Group(), C = GROUND[k], h = (x, z) => (z < -.95 ? { M: .22, D: .1, R: .1, B: -.09 }[k] * st(-z, .95, 3) * (.5 + fbm(x * .7, z * .7)) : 0) + (z < -.25 && k !== 'B' ? .05 * (fbm(x * 1.8, z * 1.8) - .4) * st(-z, .25, .6) : 0) + (k === 'D' && z < -.9 ? .12 * Math.sin(x * 1.3 + z * 2) * st(-z, .9, 2) : 0) - .002;
      B.W[k] = { g, h }; g.add(LAB.land(-4, 7, -7, 1.6, 126, 74, h, (x, z) => { const n = fbm(x * 3, z * 3), e = Math.abs(z - F.pathZ(x)); return e < .1 + .02 * n ? C[2] : k === 'B' && z < -.58 - .06 * n ? 0x8a6c50 : n > .5 ? C[0] : C[1]; })); g.add(far); root.add(g); B.W[k].far = far;
      const T1 = []; if (k === 'M') { far.add(LAB.land(-16, 22, -20, -6, 90, 30, (x, z) => 3 * st(-z, 6, 11) * (1 - .8 * st(-z, 15, 20)) * Math.pow(ridge(x * .16 + 2, z * .16), 1.2) - .2, (x, z, y, s) => y > .75 + .4 * fbm(x, z) ? 0xe2e8f0 : y > .45 ? 0x6c7684 : 0x4a7a50, { flatShading: true })); for (let i = 0; i < 80; i++) T1.push([-3.6 + 10 * rnd(i, 1), 0, -1.7 - 3.6 * rnd(i, 2), .32 + .3 * rnd(i, 3), i]); T1.forEach(q => { q[1] = h(q[0], q[2]) - .03; }); F.wood(g, 'pine', T1); }
      if (k === 'R') { for (let i = 0; i < 104; i++) { const x = -3.8 + 10.6 * ((i * .618) % 1), z = -1.35 - 2.4 * rnd(i, 2); T1.push([x, h(x, z) - .04, z, .55 + .3 * -z * rnd(i, 3), i]); } F.wood(g, 'leaf', T1); }
      if (k === 'B') { const w = water(60, 24, 0x1f90c4, .9); w.position.set(1, -.03, -13.1); g.add(w); for (let i = 0; i < 3; i++) { const f = new T.Mesh(new T.PlaneGeometry(12, .035).rotateX(-HP), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75 })); f.position.set(1, -.024, -1.32 - i * .22 - .1 * i * i); g.add(f); } const b = new K.Batch(); b.add(K.extrude([[-.5, .16], [-.36, 0], [.36, 0], [.55, .2], [.3, .1], [-.3, .09]], .16, .01), M.satin(0xb0452a), [.9, -.04, -4]).add(K.cyl(.01, .012, .7, 8), M.satin(0x6a4a30), [.9, .36, -4]).add(K.extrude([[0, 0], [.4, .05], [0, .55]], .01, .002), M.satin(0xf8f0dc), [.92, .1, -4]); b.build(g); }
      if (k === 'D') { const d = LAB.land(-14, 20, -18, -6.5, 80, 24, (x, z) => 1.3 * st(-z, 6.5, 10) * fbm(x * .35, z * .3) - .1, (x, z) => fbm(x, z) > .5 ? 0xe8bc70 : 0xdcae60); far.add(d); }
      const st1 = [], c = { M: 0x9a9c9c, D: 0xc89a68, R: 0x6c7468, B: 0xb8a890 }[k]; for (let i = 0; i < 26; i++) { const x = -1.8 + 6 * rnd(i, 11), s = i % 2 ? 1 : -1, z = F.pathZ(x) + s * (.13 + .05 * rnd(i, 12)); st1.push([x, h(x, z), z, .5 + rnd(i, 13), i]); } const I = new T.InstancedMesh(new T.DodecahedronGeometry(.022, 0), std(c, { flatShading: true }), st1.length), o = new T.Object3D(); st1.forEach(([x, y, z, s, a], i) => { o.position.set(x, y, z); o.scale.set(s, s * .7, s); o.rotation.y = a; o.updateMatrix(); I.setMatrixAt(i, o.matrix); }); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; g.add(I); }
    let now = ''; B.go = k => { if (k === now) return; now = k; for (const j in G) G[j].visible = j === k; B.air(F.AIR[k]); }; B.shift = x => { for (const j in G) { G[j].position.x = -x; B.W[j].far.position.x = x * .82; } }; B.go('M'); return B;
  };
  const PL = { floraland: country, floraplain: plain, florawalk: walk }, old = LAB.where; LAB.where = (name, span, ...a) => PL[name] ? (LAB.bright = true, PL[name](span)) : old(name, span, ...a);
})();

/* ===== models/animals, their needs and three places with water ===== */
/* Lab 30206. Load after 'stuff', 'point', 'flora', before 'touch'. Labs 30207 and 30208 may reuse it (only additions, please).
   LAB.fn.animal(root, name, size) → group. All animals look to +x, are about 1 long and stand on y = 0 (fish and dolphin: middle of the body y = 0). One draw call for each part, 2000 to 6000 triangles.
     names: duck (g.legs, g.wing[2]) · turtle (g.leg[4], g.head) · peacock (g.train, g.fan) · squirrel (Indian palm squirrel, g.tail) · sparrow (g.wing[2]) · dolphin (Ganga river dolphin, g.tail) · rohu (fish, g.tail) · frog (g.leg[2]) · deer (chital, g.head, bend it with g.head.rotation.z)
     duck and sparrow: g.fly(0..1, t) spreads and beats the wings · peacock: g.open(0..1) opens the fan
   LAB.fn.thing(root, name, size) → still thing on y = 0. names: can (watering can, spout to −x) pot (clay pot on its side, opening to +z) nestbox (on a post) seeds (dish of grain) stone weed (water plant) tuft (grass) bucket log reed shoal (small fishes round the origin)
   LAB.fn.bugs(root, n).put([[x, y, z, size]], t) small flying insects · LAB.fn.icon(c, name, x, y, r, colour) draws food | water | air | shelter on a canvas
   LAB.fn.needs(root, [x, y, z], w) board with the four needs: put([food, water, air, shelter], air bar 0..1 or null); each value '?' (not known), 0..1 (part of the way), 'ok' or 'no'
   LAB.fn.front(h, x0, x1, z, bottom) cut face of the ground · LAB.fn.pane(h, level, x0, x1, z, material) upright sheet of water between ground and level
   Places: 'faunagarden' (garden with a hollow cut open in front: B.G), 'faunapond' (pond with banks: B.D), 'faunariver' (river and bank cut open like an aquarium: B.V). The heads of the three functions tell what B holds. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, F = LAB.fl, N = LAB.fn = {}, V = (x, y, z) => new T.Vector3(x, y, z), UP = V(0, 1, 0), mix = LAB.mix, O3 = [0, 0, 0];
  const st = N.st = (x, a, b) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, { fbm } = LAB.noise, two = f => { f(1); f(-1); };
  const skin = N.skin = () => K.once('faunaMat', () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .62, metalness: 0, envMapIntensity: .45, side: T.DoubleSide }));
  /* Collects coloured parts into one geometry. col = colour or f(x, y, z) → colour, asked at the place in the model */
  class Pen {
    constructor() { this.p = []; this.n = []; this.c = []; }
    add(g, col, pos = O3, rot = O3, sc = 1) {
      const q = g.index ? g.toNonIndexed() : g.clone(), s = typeof sc === 'number' ? [sc, sc, sc] : sc, C = new T.Color(); q.applyMatrix4(new T.Matrix4().compose(V(...pos), new T.Quaternion().setFromEuler(new T.Euler(...rot)), V(...s)));
      const a = q.attributes.position.array, b = q.attributes.normal.array; for (let i = 0; i < a.length; i += 3) { this.p.push(a[i], a[i + 1], a[i + 2]); this.n.push(b[i], b[i + 1], b[i + 2]); if (typeof col === 'number') { if (!i) C.setHex(col); } else C.setHex(col(a[i], a[i + 1], a[i + 2])); this.c.push(C.r, C.g, C.b); } return this;
    }
    ball(p, r, col, rot = O3, a = 14, b = 10) { return this.add(new T.SphereGeometry(1, a, b), col, p, rot, r); }
    dot(p, r, col) { return this.ball(p, r, col, O3, 8, 6); }
    limb(p, q, r1, r2, col, s = 8) { const d = V(q[0] - p[0], q[1] - p[1], q[2] - p[2]), l = d.length(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(UP, d.normalize())); this.add(new T.CylinderGeometry(r2, r1, l, s, 1, true), col, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [e.x, e.y, e.z]); return this.ball(p, r1, col, O3, s, 5).ball(q, r2, col, O3, s, 5); }
    cone(p, d, r, h, col, s = 9) { const u = V(...d).normalize(), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(UP, u)); return this.add(new T.ConeGeometry(r, h, s), col, [p[0] + u.x * h / 2, p[1] + u.y * h / 2, p[2] + u.z * h / 2], [e.x, e.y, e.z]); }
    tube(P, r, col, n = 14, s = 8) { return this.add(K.tube(P, r, n, s, false, .5), col); }
    /* Body along a line of rings [x, y, half height, half width] */
    hull(R, col, s = 14) { const p = [], P = (i, j) => { const [x, y, a, b] = R[i], w = j / s * 2 * Math.PI; return [x, y + a * Math.cos(w), b * Math.sin(w)]; }; for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < s; j++) { const a = P(i, j), b = P(i, j + 1), c = P(i + 1, j), d = P(i + 1, j + 1); p.push(a, c, b, b, c, d); } const g = new T.BufferGeometry(), ix = {}, v = [], I = []; for (const q of p) { const k = q.map(e => e.toFixed(4)).join(); if (ix[k] === undefined) { ix[k] = v.length / 3; v.push(...q); } I.push(ix[k]); } g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(I); g.computeVertexNormals(); return this.add(g, col); }
    flat(P, d, col, pos = O3, rot = O3, sc = 1) { return this.add(new T.ExtrudeGeometry(new T.Shape(P.map(q => new T.Vector2(...q))), { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), col, pos, rot, sc); }
    eye(x, y, z, r, c = 0xf8f4e8) { two(k => { this.dot([x, y, k * z], r, c); this.dot([x + r * .4, y + r * .1, k * (z + r * .5)], r * .68, 0x14100e); this.dot([x + r * .75, y + r * .45, k * (z + r * .95)], r * .2, 0xffffff); }); return this; }
    done() { const g = new T.BufferGeometry(); for (const [k, a] of [['position', this.p], ['normal', this.n], ['color', this.c]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(a), 3)); return g; }
  }
  N.Pen = Pen;
  const geo = (k, f) => K.once('fauna' + k, () => { const b = new Pen(); f(b); return b.done(); }), part = (g, k, f, pos = O3) => { const m = K.mesh(geo(k, f), skin(), pos); m.frustumCulled = false; g.add(m); return m; };
  /* ---------- animals ---------- */
  const wingPart = (g, k, f, pos) => [1, -1].map(s => { const h = new T.Group(); h.position.set(pos[0], pos[1], s * pos[2]); h.scale.z = s; part(h, k, f); g.add(h); return h; });
  const A = {
    duck(g) {
      const Y = 0xf2a81e, GR = 0x1f7a4a; part(g, 'duck', b => {
        b.hull([[-.5, .4, .004, .004], [-.42, .37, .05, .07], [-.28, .3, .13, .16], [-.05, .27, .18, .21], [.16, .28, .18, .19], [.3, .32, .13, .13], [.38, .37, .05, .05], [.4, .38, .004, .004]], (x, y) => x > .1 ? 0x7c4426 : x < -.33 ? 0x26241f : y < .2 ? 0xe8e4d8 : 0xc4beb0, 18);
        b.limb([.25, .36, 0], [.31, .56, 0], .085, .068, GR).ball([.35, .63, 0], [.115, .1, .09], GR); b.add(new T.TorusGeometry(.082, .016, 6, 18).rotateX(HP), 0xffffff, [.275, .43, 0], [0, 0, -.3]);
        b.ball([.5, .605, 0], [.095, .026, .05], Y).ball([.5, .585, 0], [.075, .016, .042], 0xd88a14); b.eye(.4, .665, .066, .02); b.cone([-.43, .4, 0], [-.35, 1, 0], .03, .12, 0x26241f, 7);
      });
      g.legs = part(g, 'duckleg', b => two(k => { b.limb([.02, .16, k * .08], [.03, .03, k * .08], .02, .016, Y, 6); b.flat([[-.03, 0], [.13, -.07], [.15, 0], [.13, .07]], .016, Y, [.03, .014, k * .08], [HP, 0, 0]); }));
      g.wing = wingPart(g, 'duckwing', b => { b.ball([-.13, 0, .012], [.27, .12, .035], (x, y) => x < -.18 ? 0x5c564c : x < -.02 && y < -.02 ? 0x2f5fc0 : 0xa49c8c, [0, 0, -.1]); b.cone([-.3, .02, .012], [-1, .15, 0], .06, .16, 0x5c564c, 7); }, [.1, .33, .185]);
      g.fly = (u, t) => g.wing.forEach((w, i) => { const s = i ? -1 : 1; w.rotation.x = s * u * (-1.35 + .75 * Math.sin(t * 26)); w.scale.set(1 + .25 * u, 1 + 1.2 * u, s); });
    },
    sparrow(g) {
      const br = 0x9a5a2c, dk = 0x4a2c18; part(g, 'sparrow', b => {
        b.hull([[-.34, .36, .004, .004], [-.28, .36, .05, .055], [-.12, .32, .15, .15], [.08, .33, .2, .19], [.24, .39, .17, .16], [.33, .45, .09, .09], [.35, .46, .004, .004]], (x, y) => y < .3 || x > .18 && y < .4 ? 0xe4dcc8 : br, 16);
        b.ball([.24, .57, 0], [.165, .15, .15], (x, y, z) => y > .63 ? 0x8a8c90 : Math.abs(z) > .1 && x > .2 && y < .6 ? 0xf4f0e6 : x > .33 && y < .56 ? 0x1c1614 : y > .56 ? 0x8a4420 : 0xe4dcc8, O3, 20, 16); b.ball([.31, .47, 0], [.07, .09, .075], 0x1c1614);
        b.cone([.38, .57, 0], [1, -.12, 0], .05, .12, 0x3a3634, 8); b.eye(.32, .605, .112, .026, 0x3a2a20);
        b.flat([[0, -.04], [-.3, -.075], [-.31, 0], [-.3, .075], [0, .04]], .03, dk, [-.26, .36, 0], [HP, 0, 0]); two(k => { b.limb([.05, .18, k * .06], [.07, .02, k * .07], .014, .011, 0xc08a70, 5); for (const a of [-.5, 0, .5]) b.limb([.07, .014, k * .07], [.07 + .09 * Math.cos(a), .01, k * .07 + .08 * Math.sin(a)], .01, .006, 0xc08a70, 4); });
      });
      g.wing = wingPart(g, 'sparrowwing', b => { b.ball([-.12, 0, .01], [.24, .1, .04], (x, y) => y > .03 ? br : (Math.floor((x + 1) * 26) % 2 ? dk : 0xb87a44), [0, 0, .12], 22, 10); b.ball([-.02, -.01, .03], [.05, .075, .022], 0xf2ece0, [0, 0, .5]); }, [.1, .36, .165]);
      g.fly = (u, t) => g.wing.forEach((w, i) => { const s = i ? -1 : 1; w.rotation.x = s * u * (-1.35 + .8 * Math.sin(t * 38)); w.scale.set(1 + .2 * u, 1 + 1.3 * u, s); });
    },
    turtle(g) {
      const sk = 0x8a9a4c; part(g, 'turtle', b => {
        const s = new T.SphereGeometry(1, 26, 10, 0, 6.2832, 0, HP); b.add(s, (x, y, z) => { const a = Math.atan2(z, x), r = Math.hypot(x / .4, z / .32), ring = r < .42 ? 0 : 1, q = Math.abs(((a / 6.2832 * (ring ? 9 : 5) + 1) % 1) - .5); return y < .13 ? 0xb08a40 : Math.abs(r - .44) < .05 || q > .44 ? 0x3f3a1c : ring ? 0x6f7a2e : 0x86923a; }, [0, .1, 0], O3, [.4, .26, .32]);
        b.add(new T.CylinderGeometry(1, .93, .06, 26), 0xb8963e, [0, .1, 0], O3, [.42, 1, .34]).add(new T.CylinderGeometry(1, .9, .04, 22), 0xe0cc84, [0, .06, 0], O3, [.37, 1, .29]); b.cone([-.37, .09, 0], [-1, -.1, 0], .04, .14, sk, 7);
      });
      g.head = part(g, 'turtlehead', b => { b.limb([-.08, -.04, 0], [.1, .05, 0], .06, .055, sk).ball([.16, .07, 0], [.1, .075, .075], sk); two(k => b.limb([.08, .075, k * .066], [.0, .02, k * .06], .012, .012, 0xe0c840, 5)); b.eye(.2, .1, .056, .019, 0xf0d860); b.limb([.245, .05, .03], [.245, .05, -.03], .006, .006, 0x4a4a20, 5); }, [.38, .13, 0]);
      g.leg = [[.26, 1], [.26, -1], [-.24, 1], [-.24, -1]].map(([x, k]) => { const m = part(g, 'turtleleg', b => { b.ball([.02, -.03, .06], [.075, .05, .1], sk).ball([.04, -.065, .13], [.085, .025, .05], 0x74843c); }, [x, .09, k * .2]); m.scale.z = k; return m; });
    },
    peacock(g) {
      const bl = 0x1c50c0, gr = 0x1f8a5a; const eyeF = (b, x, y, z, s, rot) => { b.add(new T.CircleGeometry(1, 14), 0x2f9a50, [x, y, z], rot, [s, s * 1.25, 1]); const o = (k, c, e) => two(q => b.add(new T.CircleGeometry(1, 12), c, [x, y, z + q * .004 * e], rot, [s * k, s * k * 1.15, 1])); o(.72, 0xd8a838, 1); o(.52, 0x28b0c0, 2); o(.3, 0x14246a, 3); };
      part(g, 'peacock', b => {
        b.hull([[-.22, .47, .004, .004], [-.16, .46, .08, .08], [0, .44, .14, .125], [.14, .47, .13, .115], [.23, .54, .07, .07], [.26, .56, .004, .004]], (x) => x > .02 ? bl : gr, 16); b.tube([[.17, .48, 0], [.25, .62, 0], [.24, .78, 0], [.26, .9, 0]], .05, bl, 14, 10).ball([.28, .94, 0], [.075, .062, .056], bl);
        two(k => { b.ball([.3, .945, k * .042], [.04, .018, .02], 0xf6f6f0); b.ball([-.03, .47, k * .115], [.16, .09, .028], (x) => Math.floor((x + 1) * 34) % 2 ? 0xe8dcc0 : 0x7a5a3c, [0, 0, -.15], 24, 8); b.ball([-.17, .42, k * .1], [.1, .045, .022], 0xb86a2c, [0, 0, .2]); b.limb([.01, .34, k * .06], [-.02, .19, k * .06], .034, .018, 0x9a8a72, 6).limb([-.02, .19, k * .06], [.02, .015, k * .065], .014, .012, 0x8a8078, 6); for (const a of [-.5, 0, .5]) b.limb([.02, .012, k * .065], [.02 + .09 * Math.cos(a), .008, k * .065 + .07 * Math.sin(a)], .01, .006, 0x8a8078, 4); });
        b.cone([.34, .935, 0], [1, -.2, 0], .022, .08, 0xd8d0bc, 7); b.eye(.31, .95, .046, .012, 0x14100e); for (let i = 0; i < 6; i++) { const a = 1.0 + i * .24, q = [.26 + .13 * Math.cos(a), .99 + .13 * Math.sin(a), (i % 2 ? .012 : -.012)]; b.limb([.265, .985, 0], q, .004, .004, 0x1c3a8a, 4).dot(q, .016, 0x2468d8); }
      });
      g.train = part(g, 'peacocktrain', b => { b.hull([[-.12, .47, .07, .08], [-.4, .36, .06, .13], [-.8, .2, .045, .17], [-1.1, .09, .03, .16], [-1.24, .05, .004, .02]], 0x2a8a4c, 12); for (let i = 0; i < 22; i++) { const u = (i + 1) / 23, x = -.3 - .86 * u, z = (.1 + .07 * u) * Math.sin(i * 2.4), y = .36 + (x + .4) * .4 + .055 + .02 * (1 - u); eyeF(b, x, Math.max(.07, y), z, .036, [-HP + .1, 0, HP]); } });
      g.fan = part(g, 'peacockfan', b => { for (let i = 0; i <= 24; i++) { const a = -.12 + (Math.PI + .24) * i / 24, c = Math.cos(a), s = Math.sin(a), R = .86; b.flat([[-.012, 0], [.012, 0], [.052, R * .86], [0, R], [-.052, R * .86]], .003, i % 2 ? 0x2a8a4c : 0x3a9e58, [0, .0, 0], [0, 0, a - HP]); } for (let r = 0; r < 4; r++) { const n = [9, 13, 17, 23][r], R = [.36, .53, .69, .85][r]; for (let i = 0; i <= n; i++) { const a = -.1 + (Math.PI + .2) * i / n; eyeF(b, R * Math.cos(a), R * Math.sin(a), 0, .034 + .006 * r, [0, 0, a - HP]); } } }, [-.14, .42, 0]); g.fan.rotation.y = HP; g.fan.visible = false;
      g.open = u => { g.fan.visible = u > .03; g.train.visible = u < .5; g.fan.scale.set(Math.max(.05, u), Math.max(.2, u), 1); };
    },
    squirrel(g) {
      const c = 0x9a8468; part(g, 'squirrel', b => {
        b.hull([[-.36, .16, .004, .004], [-.32, .17, .08, .07], [-.18, .2, .15, .13], [.02, .2, .125, .105], [.16, .23, .1, .085], [.24, .27, .06, .06], [.26, .28, .004, .004]], (x, y, z) => { if (y < .13) return 0xf0e8d8; const a = Math.atan2(z, y - .19); return Math.abs(a) < .14 || Math.abs(Math.abs(a) - .62) < .13 ? 0xf6efdc : Math.abs(a) < .95 ? 0x5a4632 : c; }, 40);
        b.ball([.3, .33, 0], [.115, .085, .08], c).ball([.39, .305, 0], [.055, .042, .045], 0xd8c8ac).dot([.44, .315, 0], .014, 0x3a2420); b.eye(.34, .36, .062, .02, 0x14100e); two(k => { b.ball([.25, .41, k * .05], [.022, .036, .024], c); b.ball([-.22, .1, k * .1], [.11, .09, .045], c, [0, 0, .3]); b.ball([-.12, .02, k * .11], [.085, .02, .028], 0xd8c8ac); b.limb([.12, .16, k * .06], [.18, .02, k * .065], .034, .02, c, 7); b.ball([.2, .016, k * .065], [.04, .015, .02], 0xd8c8ac); });
      });
      g.tail = part(g, 'squirreltail', b => { const P = [[0, 0], [-.12, .05], [-.25, .13], [-.37, .24], [-.45, .36], [-.47, .48]]; P.forEach(([x, y], i) => { const r = [.035, .06, .078, .085, .08, .05][i]; b.ball([x, y, 0], [r * 1.25, r, r], i % 2 ? 0xa8947a : 0xc8b89c, [0, 0, -.6 - i * .15], 10, 7); }); for (let i = 0; i < 40; i++) { const u = .1 + .88 * i / 40, j = Math.min(4, Math.floor(u * 5)), f = u * 5 - j, x = P[j][0] + (P[j + 1][0] - P[j][0]) * f, y = P[j][1] + (P[j + 1][1] - P[j][1]) * f, a = i * 2.4; b.cone([x, y, 0], [-.7 + .5 * Math.cos(a), .5 + .6 * Math.cos(a), Math.sin(a)], .02, .13, i % 3 ? 0xb8a688 : 0xe8dcc4, 4); } }, [-.33, .17, 0]);
    },
    dolphin(g) {
      const c = 0x78848e; part(g, 'dolphin', b => {
        b.hull([[-.4, 0, .035, .03], [-.3, 0, .06, .05], [-.12, 0, .11, .095], [.05, 0, .125, .11], [.17, .005, .11, .1], [.25, .02, .085, .08], [.285, .02, .05, .05], [.3, .015, .004, .004]], (x, y) => y < -.045 ? 0xc4ccd0 : c, 18); b.ball([.24, .035, 0], [.075, .07, .068], c);
        b.limb([.27, -.012, 0], [.52, -.012, 0], .026, .015, 0x8a969e, 8).limb([.27, -.036, 0], [.51, -.032, 0], .022, .012, 0xb8c2c8, 8); for (let i = 0; i < 7; i++) two(k => b.cone([.36 + i * .022, -.018, k * .014], [0, -1, 0], .004, .014, 0xffffff, 4)); two(k => { b.limb([.3, -.02, k * .034], [.22, .0, k * .072], .005, .005, 0x3a444c, 5); b.dot([.245, .022, k * .074], .0085, 0x14100e); b.flat([[.03, 0], [-.05, 0], [-.13, .1], [-.09, .16], [-.02, .15]], .016, 0x66727c, [.13, -.075, k * .07], [k * (HP - .55), 0, 0], [1, k, 1]); });
        b.flat([[.08, 0], [-.1, 0], [-.09, .035], [-.04, .05]], .018, 0x66727c, [-.06, .105, 0]); b.ball([.2, .1, 0], [.012, .005, .006], 0x2a343c);
      });
      g.tail = part(g, 'dolphintail', b => { b.hull([[.02, 0, .035, .03], [-.08, 0, .024, .018], [-.14, 0, .012, .02]], c, 10); b.flat([[.02, 0], [-.1, .16], [-.13, .15], [-.075, 0], [-.13, -.15], [-.1, -.16]], .016, 0x66727c, [-.1, 0, 0], [HP, 0, 0]); }, [-.39, 0, 0]);
      g.swim = t => { g.tail.rotation.z = .4 * Math.sin(t); };
    },
    rohu(g) {
      part(g, 'rohu', b => {
        b.hull([[-.36, 0, .035, .02], [-.26, .005, .07, .035], [-.08, .01, .135, .07], [.1, .01, .14, .08], [.26, 0, .1, .065], [.36, -.015, .055, .042], [.4, -.02, .004, .004]], (x, y) => y < -.05 ? 0xf4ecd8 : x > .22 ? 0xb8a878 : (Math.floor((x + 2) * 22) + Math.floor((y + 1) * 26)) % 2 ? 0xd8c48c : 0xb8a068, 30);
        const f = 0xd8503a; b.flat([[.12, 0], [.08, .13], [-.04, .1], [-.14, .02], [-.14, -.02]], .012, 0xb86a4a, [0, .13, 0]); b.flat([[.04, 0], [-.05, -.1], [-.1, -.03], [-.06, 0]], .012, f, [-.02, -.115, 0]).flat([[.03, 0], [-.05, -.09], [-.08, -.01]], .012, f, [-.2, -.075, 0]); two(k => b.flat([[0, .02], [-.13, .0], [-.12, -.07], [-.02, -.03]], .01, f, [.2, -.045, k * .075], [0, -k * .45, 0])); b.eye(.3, .025, .05, .026); two(k => b.limb([.24, .07, k * .058], [.235, -.06, k * .05], .006, .006, 0x7a6a44, 5));
      });
      g.tail = part(g, 'rohutail', b => b.hull([[.02, 0, .035, .02], [-.05, 0, .03, .012], [-.06, 0, .004, .004]], 0xb8a068, 8).flat([[.0, .025], [-.17, .16], [-.12, 0], [-.17, -.16], [0, -.025]], .014, 0xd8503a, [-.03, 0, 0]), [-.36, 0, 0]);
      g.swim = t => { g.tail.rotation.y = .5 * Math.sin(t); };
    },
    frog(g) {
      const c = 0x5a9e34, d = 0x35661f, p = 0xeae6b8; part(g, 'frog', b => {
        b.ball([-.04, .24, 0], [.35, .19, .24], (x, y) => y < .17 ? p : c, [0, 0, .34], 20, 14).ball([.24, .35, 0], [.2, .125, .2], (x, y) => y < .315 ? p : c, [0, 0, .1], 18, 14); b.eye(.28, .47, .12, .068, 0xf0c040); for (const [x, y, z] of [[-.1, .425, .06], [-.22, .325, -.07], [0, .435, -.08], [-.3, .24, .06], [-.12, .36, -.15], [-.14, .35, .16]]) b.ball([x, y, z], [.045, .022, .036], d, [0, 0, .5], 8, 6); two(k => { b.limb([.2, .24, k * .19], [.3, .11, k * .27], .045, .034, c).limb([.3, .11, k * .27], [.29, .03, k * .24], .03, .022, d); for (const a of [-.4, 0, .4]) b.limb([.29, .02, k * .24], [.29 + .09 * Math.cos(a), .012, k * .24 + .09 * Math.sin(a)], .012, .009, d, 5); b.limb([.42, .3, k * .05], [.34, .305, k * .15], .007, .007, d, 5); });
      });
      g.leg = [1, -1].map(k => { const m = part(g, 'frogleg', b => { b.ball([0, -.02, .1], [.23, .11, .09], c, [0, .3, .35]).limb([.16, .04, .17], [-.14, -.11, .18], .05, .035, c).limb([-.14, -.13, .18], [.22, -.15, .25], .034, .02, d); for (const a of [-.35, 0, .35]) b.limb([.22, -.155, .25], [.22 + .15 * Math.cos(a), -.168, .25 + .15 * Math.sin(a)], .014, .01, d, 5); }, [-.16, .18, k * .15]); m.scale.z = k; return m; });
      /* u = 1: legs stretched out behind, as in a jump or while swimming */
      g.stretch = u => g.leg.forEach(m => { m.rotation.z = -u * .9; m.scale.x = 1 + .0 * u; m.position.x = -.16 - .16 * u; });
    },
    deer(g) {
      const c = 0xc07a3e, w = 0xf6f0e2, d = 0x4a2e1a; part(g, 'deer', b => {
        b.hull([[-.4, .64, .004, .004], [-.37, .63, .1, .09], [-.22, .62, .165, .14], [0, .6, .15, .135], [.18, .62, .17, .13], [.29, .66, .12, .09], [.34, .68, .004, .004]], (x, y) => y < .49 ? w : c, 20); for (let i = 0; i < 12; i++) two(k => { const u = -.3 + .5 * (i % 6) / 5, a = .4 + .45 * (i > 5) + .12 * rnd(i, 3), r = Math.sqrt(1 - (u / .42) ** 2); b.ball([u, .61 + .162 * r * Math.cos(a), k * .142 * r * Math.sin(a) * 1.02], .017, w, O3, 7, 5); });
        two(k => { for (const [x, q] of [[.21, .02], [-.26, -.03]]) { b.limb([x, .56, k * .08], [x + q, .3, k * .085], .06, .03, c).limb([x + q, .3, k * .085], [x + q * .4, .05, k * .085], .026, .019, c).ball([x + q * .4 + .01, .027, k * .085], [.032, .027, .024], d, O3, 8, 6); } }); b.ball([-.39, .62, 0], [.035, .09, .035], w, [0, 0, -.3]);
      });
      g.head = part(g, 'deerhead', b => { b.limb([-.04, -.03, 0], [.13, .25, 0], .1, .062, c).ball([.19, .29, 0], [.12, .07, .065], c, [0, 0, -.35]).ball([.28, .245, 0], [.05, .04, .045], w, [0, 0, -.35]).dot([.325, .238, 0], .019, 0x14100e); b.eye(.2, .315, .052, .017, 0x14100e); two(k => { b.ball([.1, .35, k * .1], [.032, .036, .078], c, [k * -.4, 0, 0], 10, 7); b.tube([[.12, .35, k * .03], [.04, .52, k * .12], [.08, .7, k * .16], [.15, .82, k * .12]], .014, 0xd8c096, 14, 6).limb([.06, .46, k * .08], [.18, .52, k * .1], .012, .006, 0xd8c096, 5).limb([.08, .68, k * .16], [.02, .8, k * .2], .012, .006, 0xd8c096, 5); }); }, [.29, .68, 0]);
    }
  };
  N.names = Object.keys(A);
  N.animal = (root, name, size = .2) => { const g = new T.Group(); A[name](g); g.scale.setScalar(size); g.kind = name; root.add(g); return g; };
  /* ---------- things ---------- */
  const X = {
    can(b) { const c = 0x2f7fd8, d = 0x2460aa; b.add(K.lathe([[0, .02], [.24, .02], [.25, .06], [.25, .46], [.22, .5], [.2, .5], [.2, .4], [0, .4]], 24), (x, y) => y < .39 || Math.hypot(x, 0) > .3 ? c : 0x7ac0ea); b.limb([-.2, .16, 0], [-.56, .5, 0], .05, .032, d).add(new T.CylinderGeometry(.1, .035, .1, 14), d, [-.6, .54, 0], [0, 0, .8]); b.add(K.tube([[-.18, .48, 0], [-.1, .72, 0], [.12, .72, 0], [.2, .48, 0]], .026, 16, 8), d).add(K.tube([[.24, .42, 0], [.42, .38, 0], [.4, .16, 0], [.24, .12, 0]], .026, 16, 8), d); },
    pot(b) { const g = K.lathe([[0, 0], [.13, 0], [.26, .12], [.3, .28], [.24, .44], [.17, .5], [.2, .57], [.17, .575], [.145, .5], [.21, .42], [.26, .28], [.22, .14], [0, .04]], 26); b.add(g, (x, y, z) => z > .1 && Math.hypot(x, y - .28) < .15 ? 0x4a2212 : 0xc0663a, [0, .28, -.24], [HP, 0, 0]); b.add(new T.CircleGeometry(.145, 20), 0x2a140c, [0, .28, .2]); for (const z of [.02, .1]) b.add(new T.TorusGeometry(.292 - z * .5, .012, 6, 26), 0xe8a878, [0, .28, z]); },
    nestbox(b) { const w = 0xc89058, d = 0x8a5a30; b.limb([0, 0, -.06], [0, .62, -.06], .035, .035, 0x6a4a2c, 8); b.add(K.rbox(.36, .4, .28, .012, 1), w, [0, .78, 0]); b.add(new T.CylinderGeometry(.075, .075, .012, 20).rotateX(HP), 0x24140a, [0, .83, .142]).add(new T.TorusGeometry(.078, .012, 6, 20), d, [0, .83, .144]); b.limb([0, .72, .14], [0, .72, .24], .014, .014, d, 6); two(k => b.add(K.rbox(.29, .03, .4, .008, 1), 0xb5432e, [k * .118, 1.035, .02], [0, 0, -k * .55])); b.add(new T.CylinderGeometry(.0, .18, .1, 4, 1).rotateY(Math.PI / 4), w, [0, 1.0, 0], O3, [1, 1, .9]); },
    seeds(b) { b.add(K.lathe([[0, 0], [.3, 0], [.42, .1], [.44, .13], [.4, .13], [.3, .06], [0, .06]], 26), 0xb5623a).ball([0, .06, 0], [.33, .1, .33], 0xe0b048, O3, 16, 8); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = .3 * Math.sqrt(i / 46); b.ball([r * Math.cos(a), .065 + .1 * Math.sqrt(Math.max(0, 1 - (r / .33) ** 2)), r * Math.sin(a)], [.036, .018, .02], i % 3 ? 0xf2d070 : 0xc88a30, [0, i, 0], 6, 4); } },
    stone(b) { const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), k = 1 + .22 * (LAB.noise.noise(v.x * 1.7 + 5, v.y * 1.7 + v.z * 1.3) - .5); p.setXYZ(i, v.x * k, Math.min(.8, v.y * k), v.z * k); } g.computeVertexNormals(); b.add(g, (x, y, z) => mix(0x8f9498, y > .5 ? 0xb4b8b4 : 0x6a7074, .55 * fbm(x * 7 + 3, z * 7 + y * 5)), [0, .34, 0], O3, [.36, .36, .3]); },
    log(b) { b.add(new T.CylinderGeometry(.14, .16, 1, 14).rotateZ(HP), (x, y) => y > .2 ? 0x8a6a48 : 0x6a4c32, [0, .14, 0]); two(k => b.add(new T.CylinderGeometry(.13, .13, .01, 14).rotateZ(HP), 0xd0a870, [k * .503, .14, 0])); b.limb([.2, .24, 0], [.3, .42, .05], .04, .025, 0x6a4c32, 6); },
    weed(b) { for (let i = 0; i < 7; i++) { const a = i * 2.4, r = .1 * Math.sqrt(i), h = .65 + .35 * rnd(i, 4), at = u => [r * Math.cos(a) + .07 * Math.sin(u * 5 + i), h * u, r * Math.sin(a) * .7 + .05 * Math.cos(u * 4 + i)]; b.tube([0, .25, .5, .75, 1].map(at), .013, 0x2f7a3a, 10, 5); for (let k = 1; k < 10; k++) for (let n = 0; n < 3; n++) { const w = n * 2.1 + k, q = at(k / 10); b.cone(q, [Math.cos(w), .55, Math.sin(w)], .022, .13, n % 2 ? 0x58b048 : 0x3f9a4a, 4); } } },
    tuft(b) { for (let i = 0; i < 40; i++) { const a = i * 2.4, r = .3 * Math.sqrt(i / 40), h = .5 + .5 * rnd(i, 2), t = .14 + .22 * rnd(i, 4), c = Math.cos(a), s = Math.sin(a), at = u => V(r * c + t * u * u * c, h * (u - .12 * u * u), r * s + t * u * u * s), sd = V(-s, 0, c), p = [], w = [.026, .024, .015, .001]; for (let k = 0; k < 3; k++) { const q = at(k / 3), e = at((k + 1) / 3), q1 = q.clone().addScaledVector(sd, w[k]), q2 = q.clone().addScaledVector(sd, -w[k]), e1 = e.clone().addScaledVector(sd, w[k + 1]), e2 = e.clone().addScaledVector(sd, -w[k + 1]); for (const v of [q1, q2, e1, e1, q2, e2]) p.push(v.x, v.y, v.z); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, j) => [c * .3, .9, s * .3][j % 3]), 3)); b.add(g, i % 3 ? 0x6cb43c : 0x4a9030); if (i % 9 === 4) { const q = at(1); b.dot([q.x, q.y, q.z], .05, i % 2 ? 0xf2d040 : 0xf6f2f0); } } },
    reed(b) { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .16 * Math.sqrt(i / 9), h = .7 + .3 * rnd(i, 2), x = r * Math.cos(a), z = r * Math.sin(a), e = [x * 1.8, h, z * 1.8]; b.limb([x, 0, z], e, .012, .009, 0x5a9a3a, 5); if (i % 2) b.limb([e[0], h - .02, e[2]], [e[0], h + .13, e[2]], .028, .026, 0x7a4a24, 7); b.cone([x, .02, z], [Math.cos(a + 1) * .35, 1, Math.sin(a + 1) * .35], .022, h * .85, 0x6cb04a, 4); } },
    bucket(b) { b.add(K.lathe([[0, .02], [.24, .02], [.33, .5], [.35, .52], [.32, .52], [.3, .44], [0, .44]], 26), (x, y) => y > .425 && y < .455 && Math.abs(x) < .29 ? 0x6ec0e8 : 0xd8453a); b.add(K.tube([[-.34, .5, 0], [-.3, .72, .05], [0, .8, .08], [.3, .72, .05], [.34, .5, 0]], .014, 20, 6), 0x9aa4ac); },
    shoal(b) { for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .42 * Math.sqrt((i + .5) / 11), x = r * Math.cos(a) * 1.2, y = r * Math.sin(a) * .7, z = .12 * (rnd(i, 3) - .5); b.ball([x, y, z], [.09, .034, .02], (X, Y) => Y > y + .008 ? 0x4a86b8 : 0xeef4f8, O3, 10, 7); b.flat([[0, 0], [-.055, .036], [-.055, -.036]], .006, 0x7ab0d0, [x - .08, y, z]); b.dot([x + .058, y + .008, z + .015], .009, 0x14100e); } }
  };
  N.things = Object.keys(X); N.thingGeo = k => geo('T' + k, X[k]);
  N.thing = (root, name, size = .2, pos = O3, turn = 0) => { const m = K.mesh(N.thingGeo(name), skin(), pos); m.scale.setScalar(size); m.rotation.y = turn; m.frustumCulled = false; root.add(m); return m; };
  N.bugs = (root, n = 8) => { const g = new Pen().ball([0, 0, 0], [.5, .22, .22], 0x2a2a30, O3, 7, 5).done(), w = new T.CircleGeometry(.62, 8).scale(.6, 1, 1).rotateX(-HP).translate(0, 0, .62), q = new T.MeshStandardMaterial({ color: 0xffffff, emissive: 0x665544, side: T.DoubleSide, roughness: .6 }), B = new T.InstancedMesh(g, skin(), n), W = [1, -1].map(() => new T.InstancedMesh(w, q, n)), o = new T.Object3D(); for (const m of [B, ...W]) { m.frustumCulled = false; m.count = 0; root.add(m); } return { put(L, t = 0) { const c = Math.min(n, L.length); for (let i = 0; i < c; i++) { const [x, y, z, s = .012] = L[i], f = .5 + .7 * Math.sin(t * 22 + i * 2); o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.set(0, i * 1.9 + t * .6, 0); o.updateMatrix(); B.setMatrixAt(i, o.matrix); W.forEach((m, k) => { o.scale.set(s, s, k ? -s : s); o.rotation.x = (k ? 1 : -1) * f; o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); } for (const m of [B, ...W]) { m.count = c; m.instanceMatrix.needsUpdate = true; } } }; };
  /* ---------- the four needs ---------- */
  N.NEED = ['food', 'water', 'air', 'shelter'];
  N.icon = (c, k, x, y, r, col = '#fff') => { c.save(); c.translate(x, y); c.scale(r, r); c.fillStyle = c.strokeStyle = col; c.lineWidth = .16; c.lineCap = c.lineJoin = 'round'; c.beginPath(); if (k === 'food') { c.moveTo(0, -.3); c.bezierCurveTo(-.3, -.62, -.85, -.4, -.75, .1); c.bezierCurveTo(-.68, .6, -.35, .85, 0, .68); c.bezierCurveTo(.35, .85, .68, .6, .75, .1); c.bezierCurveTo(.85, -.4, .3, -.62, 0, -.3); c.fill(); c.beginPath(); c.moveTo(0, -.32); c.quadraticCurveTo(.02, -.7, .22, -.88); c.stroke(); } else if (k === 'water') { c.moveTo(0, -.88); c.bezierCurveTo(.2, -.4, .62, -.05, .62, .28); c.arc(0, .28, .62, 0, Math.PI); c.bezierCurveTo(-.62, -.05, -.2, -.4, 0, -.88); c.fill(); } else if (k === 'air') { [[-.4, .35], [0, .62], [.4, .2]].forEach(([v, e]) => { c.beginPath(); c.moveTo(-.8, v); c.bezierCurveTo(-.3, v - .28, .05, v + .28, e, v); c.arc(e, v - .17, .17, HP, -HP * .9, true); c.stroke(); }); } else { c.moveTo(-.85, .02); c.lineTo(0, -.78); c.lineTo(.85, .02); c.lineTo(.58, .02); c.lineTo(.58, .75); c.lineTo(.2, .75); c.lineTo(.2, .28); c.lineTo(-.2, .28); c.lineTo(-.2, .75); c.lineTo(-.58, .75); c.lineTo(-.58, .02); c.closePath(); c.fill(); } c.restore(); };
  const COL = { food: '#e8622a', water: '#2f8ee0', air: '#48b8c8', shelter: '#9a6ad0' };
  N.needs = (root, pos, w = .5) => { const h = w * .38, s = K.screen(w, h, 900), g = new T.Group(); g.add(s, K.mesh(K.rbox(w + .024, h + .024, .016, .008), M.satin(0x7a4a28), [0, 0, -.0095])); g.position.set(...pos); root.add(g); g.put = (L, bar = null) => s.set(L.map(v => typeof v === 'number' ? Math.round(v * 24) : v).join() + (bar === null ? '' : 'b' + Math.round(bar * 40)), (c, W, H) => { const f = 'system-ui,sans-serif', hh = bar === null ? H : H * .8; c.fillStyle = '#0d2b45'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; N.NEED.forEach((k, i) => { const v = L[i], x = W * (i + .5) / 4, y = hh * .41, r = Math.min(W * .098, hh * .3); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = v === 'ok' ? '#1f9a48' : v === 'no' ? '#c8321e' : '#23465f'; c.fill(); if (typeof v === 'number' && v > 0) { c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, -HP, -HP + 6.2832 * Math.min(1, v)); c.closePath(); c.fillStyle = COL[k]; c.fill(); } c.lineWidth = 6; c.strokeStyle = v === 'ok' ? '#8df0a8' : v === 'no' ? '#ffb0a0' : '#7fa8c0'; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); N.icon(c, k, x, y, r * .62); if (v === 'ok' || v === 'no') { const X0 = x + r * .72, Y0 = y - r * .72, q = r * .36; c.beginPath(); c.arc(X0, Y0, q, 0, 7); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = v === 'ok' ? '#1f9a48' : '#c8321e'; c.lineWidth = 9; c.beginPath(); if (v === 'ok') { c.moveTo(X0 - q * .5, Y0); c.lineTo(X0 - q * .1, Y0 + q * .42); c.lineTo(X0 + q * .55, Y0 - q * .42); } else { c.moveTo(X0 - q * .4, Y0 - q * .4); c.lineTo(X0 + q * .4, Y0 + q * .4); c.moveTo(X0 + q * .4, Y0 - q * .4); c.lineTo(X0 - q * .4, Y0 + q * .4); } c.stroke(); } c.fillStyle = '#fff'; c.font = `800 ${hh * .2}px ${f}`; c.fillText(k, x, hh * .93, W * .24); }); if (bar !== null) { c.fillStyle = '#061826'; c.fillRect(0, hh * 1.0, W, H - hh); c.fillStyle = '#bfe4f0'; c.font = `800 ${H * .13}px ${f}`; c.textAlign = 'left'; c.fillText('air left', W * .03, H * .955); const x0 = W * .27, l = W * .69; c.fillStyle = '#23465f'; c.fillRect(x0, H * .855, l, H * .1); c.fillStyle = bar < .3 ? '#ff5a3a' : '#5ad8ee'; c.fillRect(x0, H * .855, l * Math.max(0, bar), H * .1); } }); return g; };
  /* ---------- cut ground and water ---------- */
  N.front = (h, x0, x1, z, bottom, n = 170, soil = [0x5a3a22, 0x7a5232, 0x946a42, 0x8a6a4c]) => { const p = [], c = [], I = [], m = 12, C = new T.Color(); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y1 = h(x, z); for (let j = 0; j <= m; j++) { const u = Math.pow(j / m, 1.4), y = y1 + (bottom - y1) * u, d = y1 - y, k = Math.min(2.99, d / .11 + .5 * fbm(x * 5, y * 5)), a = Math.floor(k); C.setHex(mix(mix(soil[a], soil[a + 1], k - a), 0x3a2616, .35 * fbm(x * 17, y * 21))); p.push(x, y, z); c.push(C.r, C.g, C.b); if (i < n && j < m) { const q = i * (m + 1) + j, r = q + m + 1; I.push(q, q + 1, r, r, q + 1, r + 1); } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(I); g.computeVertexNormals(); const q = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .97, envMapIntensity: .25, side: T.DoubleSide })); q.receiveShadow = true; return q; };
  N.pane = (h, level, x0, x1, z, mat, n = 90) => { const g = new T.BufferGeometry(), p = new Float32Array((n + 1) * 6), I = []; for (let i = 0; i < n; i++) I.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array((n + 1) * 4), 2)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array((n + 1) * 6).map((_, i) => i % 3 === 2 ? 1 : 0), 3)); g.setIndex(I); const m = new T.Mesh(g, mat), H = Array.from({ length: n + 1 }, (_, i) => h(x0 + (x1 - x0) * i / n, z)); m.frustumCulled = false; m.level = v => { for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = Math.min(H[i], v); p.set([x, y, z, x, Math.max(y, v), z], i * 6); g.attributes.uv.setXY(2 * i, 0, Math.max(0, 1 - (v - y) / .5)); g.attributes.uv.setXY(2 * i + 1, 0, 1); } g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = true; }; m.level(level); return m; };
  const open = (span, kind, near = 9, far = 50) => { const S = LAB.engine.stage(span), root = S.root, g = new T.Group(), c = { mild: 0xc4def0, wet: 0xc8dcd8, sea: 0xc0e2f0 }[kind]; root.add(g); const d = new T.Mesh(new T.SphereGeometry(60, 32, 20), new T.MeshBasicMaterial({ map: F.sky(kind), side: T.BackSide, fog: false, depthWrite: false })); d.renderOrder = -10; root.add(d); S.scene.fog = new T.Fog(c, near, far); S.scene.background = new T.Color(c); S.scene.traverse(e => { if (e.isHemisphereLight) { e.color.setHex(0xd6eaff); e.groundColor.setHex(0x7a7a58); e.intensity = .66; } if (e.isDirectionalLight) { if (e.castShadow) { e.color.setHex(0xfff0d4); e.intensity = 1.3; } else e.intensity = .18; } }); return { scene: S.scene, root, s0: { root }, g, b: new K.Batch(), S }; };
  const clearWater = (c, o, dbl) => new T.MeshPhysicalMaterial({ color: c, roughness: .1, metalness: .05, transparent: true, opacity: o, envMapIntensity: .9, depthWrite: false, side: dbl ? T.DoubleSide : T.FrontSide });
  /* green edge along the top of a cut face */
  const turf = (h, x0, x1, z, skip, c = 0x5a9a34, n = 150) => { const p = [], I = []; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = h(x, z), d = skip(x, y) ? 0 : .016 + .014 * fbm(x * 30, 2); p.push(x, y + .002, z + .003, x, y - d, z + .003); if (i < n) I.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); return new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: .95, side: T.DoubleSide, envMapIntensity: .3 })); };
  const pebbles = (root, L) => { const I = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), new T.MeshStandardMaterial({ roughness: .9, flatShading: true, envMapIntensity: .3 }), L.length), o = new T.Object3D(), c = new T.Color(); L.forEach(([x, y, z, s, k], i) => { o.position.set(x, y, z); o.scale.set(s, s * .75, s * .8); o.rotation.set(i, i * 2, 0); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.setHex([0xa8a296, 0xc4b494, 0x8a8e90, 0xb49a7a][(k === undefined ? i : k) % 4])); }); I.receiveShadow = true; I.frustumCulled = false; root.add(I); return I; };
  N.pebbles = pebbles;

  /* ---------- garden with a hollow: B.G = { h(x, z), Z (cut), D (depth), R (half width), Y0 (lawn in front), water(level 0..1), y(level) } ---------- */
  const garden = span => {
    const B = open(span, 'mild'), { root, b } = B, Z = .2, D = .2, R = .43, Y0 = -.23, h = (x, z) => { const q = Math.hypot(x / R, (z - Z) / .4); return -D * (1 - st(q, .3, 1)) + (q > 1 ? .012 * (fbm(x * 4, z * 4) - .5) * Math.min(1, (q - 1) * 4) : 0); };
    const col = (x, z, y) => { const n = fbm(x * 6, z * 6); return y < -.03 ? n > .5 ? 0xb08a5c : 0xa07a50 : n > .52 ? 0x74b444 : n > .42 ? 0x66a63c : 0x5a9834; };
    root.add(LAB.land(-1.7, 1.7, -1.2, Z, 124, 50, h, col), LAB.land(-13, 13, -22, -1.2, 70, 40, (x, z) => (z < -5 ? (-z - 5) * .1 * fbm(x * .16, z * .16) : 0) - .004, col), LAB.land(-5, 5, Z, 3, 40, 14, () => Y0, (x, z) => fbm(x * 5, z * 5) > .5 ? 0x6aaa3e : 0x5c9c36), N.front(h, -1.7, 1.7, Z, Y0), turf(h, -1.7, 1.7, Z, (x, y) => y < -.03));
    pebbles(root, Array.from({ length: 40 }, (_, i) => { const x = -1.5 + 3 * rnd(i, 1), y = h(x, Z) - .04 - (h(x, Z) - Y0 - .06) * rnd(i, 2); return [x, y, Z, .008 + .014 * rnd(i, 3), i]; }));
    /* fence, trees and bushes */
    for (let i = 0; i < 27; i++) { const x = -1.95 + i * .15; b.add(K.rbox(.075, .3, .016, .006, 1), M.matte(0xf2ead8), [x, .15, -.72]).add(new T.ConeGeometry(.053, .05, 4).rotateY(Math.PI / 4), M.matte(0xf2ead8), [x, .325, -.72], O3, [1, 1, .22]); } for (const y of [.1, .22]) b.add(K.box(4, .03, .014), M.matte(0xd8ccb0), [0, y, -.733]);
    const W = []; for (let i = 0; i < 26; i++) W.push([(rnd(i, 1) - .5) * 14, -.05, -3 - 6 * rnd(i, 2), .9 + .7 * rnd(i, 3), i]); W.push([-1.25, 0, -1.25, .78, 3], [1.3, 0, -1.35, .85, 5]); F.wood(root, 'leaf', W);
    const wt = clearWater(0x3496d0, .72), wp = new T.MeshBasicMaterial({ color: 0x1f7fc4, transparent: true, opacity: .56, depthWrite: false, side: T.DoubleSide }), top = new T.Mesh(new T.PlaneGeometry(2 * R, .42).rotateX(-HP), wt), pane = N.pane(h, -.5, -R, R, Z + .001, wp); top.renderOrder = 4; pane.renderOrder = 6; root.add(top, pane); let was = null;
    const y = L => -D + .19 * L; B.G = { h, Z, D, R, Y0, y, water(L) { L = Math.round(L * 400) / 400; if (L === was) return; was = L; top.visible = pane.visible = L > .02; top.position.set(0, y(L), Z - .21); pane.level(y(L)); } }; B.G.water(0); return B;
  };
  /* ---------- pond seen from the bank: B.D = { h(x, z), rx, rz, edge(x, z) → below 1 inside the pond }, water level y = 0 ---------- */
  const pond = span => {
    const B = open(span, 'mild'), { root } = B, rx = .5, rz = .33, edge = (x, z) => Math.hypot(x / rx, z / rz) + .1 * (fbm(x * 4 + 3, z * 4) - .5), h = (x, z) => { const q = edge(x, z); return q < 1 ? -.13 * (1 - st(q, .35, 1)) - .004 : .045 * st(q, 1, 1.35) + .02 * (fbm(x * 3, z * 3) - .4) * st(q, 1.2, 2) + (z < -4 ? (-z - 4) * .1 * fbm(x * .2, z * .2) : 0); };
    const col = (x, z, y) => { const n = fbm(x * 6, z * 6), q = edge(x, z); return q < .98 ? n > .5 ? 0x9a8458 : 0x867248 : q < 1.12 + .08 * n ? 0xa88a5c : n > .54 ? 0x7cb84a : n > .44 ? 0x6cab40 : 0x5e9c38; };
    root.add(LAB.land(-1.6, 1.6, -1.2, 1.2, 100, 76, h, col), LAB.land(-13, 13, -22, -1.2, 50, 28, (x, z) => h(x, z) - .012, col));
    const w = new T.Mesh(new T.CircleGeometry(1, 60).rotateX(-HP).scale(rx * 1.12, 1, rz * 1.12), clearWater(0x3a9cc4, .5)); w.renderOrder = 3; root.add(w);
    const W = []; for (let i = 0; i < 26; i++) W.push([(rnd(i, 1) - .5) * 15, -.05, -2.6 - 6 * rnd(i, 2), .8 + .7 * rnd(i, 3), i]); W.push([-1.15, .02, -.95, .62, 2], [-.42, .02, -1.5, .7, 9], [1.35, .02, -1.2, .75, 5]); F.wood(root, 'leaf', W);
    const re = F.dots ? new T.InstancedMesh(N.thingGeo('reed'), skin(), 5) : null, o = new T.Object3D(); [[-.36, -.27, .3], [-.27, -.32, .34], [.18, -.34, .3], [.3, -.29, .32], [.03, -.35, .25]].forEach(([x, z, s], i) => { o.position.set(x, h(x, z) - .01, z); o.scale.setScalar(s); o.rotation.y = i; o.updateMatrix(); re.setMatrixAt(i, o.matrix); }); re.castShadow = true; re.frustumCulled = false; root.add(re);
    for (const [x, z, s, a] of [[.2, .17, .2, 1], [-.24, .02, .17, 3]]) { const m = K.mesh(F.geo('lotus'), F.mat(), [x, .001, z], [0, a, 0]); m.scale.setScalar(s); root.add(m); }
    const gr = new T.InstancedMesh(N.thingGeo('tuft'), skin(), 20); let k = 0; for (let i = 0; i < 60 && k < 20; i++) { const x = -1.4 + 2.8 * rnd(i, 7), z = -1 + 1.9 * rnd(i, 8); if (edge(x, z) < 1.3 || z > -.1 && z < .5 && Math.abs(x) < .82) continue; o.position.set(x, h(x, z) - .004, z); o.scale.setScalar(.05 + .05 * rnd(i, 9)); o.rotation.y = i; o.updateMatrix(); gr.setMatrixAt(k++, o.matrix); } gr.count = k; gr.frustumCulled = false; gr.receiveShadow = true; root.add(gr);
    pebbles(root, Array.from({ length: 44 }, (_, i) => { const a = i * 2.4, q = 1.06 + .12 * rnd(i, 1), x = rx * q * Math.cos(a), z = rz * q * Math.sin(a); return [x, h(x, z) + .004, z, .008 + .014 * rnd(i, 2), i]; }));
    B.D = { h, rx, rz, edge }; return B;
  };
  /* ---------- river cut open: B.V = { h(x, z), S (water level), Z (cut), wave(t) } ---------- */
  const river = span => {
    const B = open(span, 'sea', 12, 60), { root } = B, S = .3, Z = .13, bank = z => z > -.6 ? 0 : -.22 * (-z - .6) * (1 - .5 * st(-z, 3, 14)), h = (X, z) => { const x = X - bank(z); return .365 - .195 * st(x, -.24, -.02) - .25 * st(x, -.02, .22) - .09 * st(x, .42, .58) + (x < -.24 ? .016 * (fbm(X * 4, z * 4) - .4) : 0) + (z < -9 ? st(-z, 9, 18) * (.6 + 1.6 * fbm(X * .14 + 3, z * .1)) : 0); };
    const col = (x, z, y) => { const n = fbm(x * 5, z * 5); return y < S - .01 ? n > .5 ? 0xb49a68 : 0xa08858 : y < S + .035 ? 0xd2b880 : z < -12 ? 0x6a9478 : n > .52 ? 0x72b244 : n > .42 ? 0x64a43a : 0x589632; };
    root.add(LAB.land(-1.9, 1.9, -1.2, Z, 150, 40, h, col), LAB.land(-16, 16, -24, -1.2, 90, 50, (x, z) => h(x, z) - .004, col), N.front(h, -1.9, 1.9, Z, -1.3), turf(h, -1.9, 1.9, Z, (x, y) => y < S + .03));
    pebbles(root, [...Array.from({ length: 46 }, (_, i) => { const x = -1.6 + 3.2 * rnd(i, 1), y = h(x, Z) - .04 - .5 * rnd(i, 2); return [x, y, Z, .01 + .016 * rnd(i, 3), i]; }), ...Array.from({ length: 40 }, (_, i) => { const x = .05 + 1.7 * rnd(i, 4), z = -.4 + .5 * rnd(i, 5); return [x, h(x, z), z, .01 + .022 * rnd(i, 6), i]; })]);
    const deep = new T.Mesh(new T.BufferGeometry(), null), bm = new T.MeshBasicMaterial({ map: K.canvasTex(8, 256, (c, w, H) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6cc4d8'); g.addColorStop(.35, '#3f9cba'); g.addColorStop(1, '#1c5a7c'); c.fillStyle = g; c.fillRect(0, 0, w, H); }), side: T.DoubleSide }), back = N.pane(h, S - .004, -.17, 1.9, -.46, bm, 120); root.add(back);
    const top = new T.Mesh(new T.PlaneGeometry(34, 24).rotateX(-HP), clearWater(0x3f9cc8, .86)); top.material.envMapIntensity = .3; top.material.roughness = .3; top.position.set(4, S, Z - 12); top.renderOrder = 4; root.add(top); const pane = N.pane(h, S, -.17, 1.9, Z + .001, clearWater(0x4ab0d8, .2, true), 120); pane.renderOrder = 6; root.add(pane); const line = new T.Mesh(new T.PlaneGeometry(2.06, .006), new T.MeshBasicMaterial({ color: 0xe8fafF, transparent: true, opacity: .8 })); line.position.set(.88, S, Z + .003); line.renderOrder = 7; root.add(line);
    const W = []; for (let i = 0; i < 40; i++) { const z = -2.2 - 7 * rnd(i, 2), x = bank(z) - .7 - 7 * rnd(i, 1); W.push([x, h(x, z) - .04, z, .7 + .6 * rnd(i, 3), i]); } W.push([-.98, .35, -.55, .5, 1], [-.72, .35, -.75, .44, 4], [-1.3, .34, -.9, .6, 7], [-.5, .35, -1.5, .5, 8]); F.wood(root, 'leaf', W);
    B.V = { h, S, Z }; return B;
  };
  const PL = { faunagarden: garden, faunapond: pond, faunariver: river }, old = LAB.where; LAB.where = (name, span, ...a) => PL[name] ? (LAB.bright = true, PL[name](span)) : old(name, span, ...a);
})();

/* ===== models/living and non-living things ===== */
/* Lab 31001. Load after 'stuff', 'point', 'flora' and 'fauna', before 'touch'. The other labs of chapter 10 may reuse it (only additions, please).
   LAB.lv.make(root, name, size) → group. Everything looks to +x, is about 1 long or high and stands on y = 0. Two to ten draw calls, 500 to 5000 triangles.
     animals: catsleep (curled up; g.body breathes with g.breathe(0..1), g.ear[2], g.head) · catsit (g.head, g.tail) · puppy (g.leg[4], g.tail) · snail (g.horns(0..1) pulls in the feelers, g.shell) · sheep (g.head)
     things that seem alive: robot (robot dog; g.leg[4], g.head, g.eyes(colour), g.tail) · car (g.wheel[2], g.roll(distance)) · cloud · lamp (lantern; g.fire(height, lean))
     plants: seedpot (pot with a large bean seed; g.grow(0..1) sprouts, g.pods(0..1) old plant with pods) · bean (young plant; children[0] is the pole, g.plant, g.leaf) · pumpkin · vine (creeper lying on the ground, goes with the pumpkin) · cotton (bush with bolls) · sapling
     still things: sand, papers (pile, g.count(n)), bricks (wall, g.rows(n)), stone, lota, chair, book, shirt, cap, planks, log, pulp, chips, thread, bolls, yarn, fleece, bar, hot, ore, blob, rock, bell, oilcan, battery, bowl, paste (bowl of blue colour), brush, eggs
   LAB.lv.plate(root, [x, y, z], w, h, px) → put(text, background, colour): one line that always fits · LAB.lv.coin(root, sign, r, colour) round sign with the picture of a sign of life (LAB.lv.SIGN) · LAB.lv.icon(c, sign, x, y, r, colour) the same picture on a canvas
   LAB.lv.board(root, [x, y, z], w) record of one thing: put({ name, marks: ['' | 'y' | 'n' | 'l'], on: index or -1, when: text, tag: '' | 'l' | 'n', ok: '' | 'yes' | 'no' }), at(0 | 1) = middle of its two buttons
   LAB.lv.wheel(root, [x, y, z], r) cart wheel with a handle, turn by g.rotor.rotation.z
   Places (ground y = 0, a step in front at z = B.Y.Z down to B.Y.Y0): 'lvdusk' village yard in the evening, 'lvday' the same yard by day, 'lvporch' veranda with a long table, table top y = 0 */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, N = LAB.fn, O3 = [0, 0, 0], mix = LAB.mix, { fbm } = LAB.noise, L = LAB.lv = {}, two = f => { f(1); f(-1); }, FT = 'system-ui,sans-serif';
  const geo = (k, f) => K.once('alive' + k, () => { const b = new N.Pen(); f(b); return b.done(); }), part = (g, k, f, pos = O3) => { const m = K.mesh(geo(k, f), N.skin(), pos); m.frustumCulled = false; g.add(m); return m; }, grp = (g, pos) => { const q = new T.Group(); q.position.set(...pos); g.add(q); return q; };
  const std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .85, envMapIntensity: .35 }, o));
  const tabby = (x, y, z) => Math.sin(x * 30 + 2.2 * Math.sin(z * 9)) > .5 ? 0xb8641c : 0xe69a3c, W = 0xf8f2e6, BK = 0x17120e;
  const catHead = (b, open) => { b.ball([0, 0, 0], [.125, .118, .135], (x, y, z) => y > .03 && Math.sin(z * 60) > .45 ? 0xb8641c : 0xe69a3c, O3, 16, 12).ball([.095, -.035, 0], [.055, .045, .065], W, O3, 10, 8).dot([.147, -.014, 0], .015, 0xd86a70); two(k => { if (open) { b.dot([.1, .03, k * .055], .027, 0xa8c83a).dot([.121, .031, k * .058], .015, BK); } else b.add(new T.TorusGeometry(.026, .0062, 5, 9, Math.PI).rotateY(HP), BK, [.118, .03, k * .054], [Math.PI, 0, 0]); for (const a of [-.2, .05, .3]) b.limb([.12, -.035, k * .04], [.1, -.035 + a * .1, k * .17], .0026, .0014, 0xfffaf0, 4); }); };
  const catEar = b => b.add(new T.ConeGeometry(.055, .11, 4).scale(.5, 1, 1), 0xd8842c, [0, .045, 0]).add(new T.ConeGeometry(.034, .075, 4).scale(.5, 1, 1), 0xf0b0a0, [.014, .038, 0]);
  const leafP = [[0, 0], [.16, .2], [.26, .46], [.2, .74], [0, 1], [-.2, .74], [-.26, .46], [-.16, .2]], leaf = (b, p, s, rot, c = 0x58a838) => { b.flat(leafP, .012, c, p, rot, s); return b; };
  const fluff = (b, n, r, col, y = .2, sz = .1, flat = .7) => { for (let i = 0; i < n; i++) { const a = i * 2.4, q = Math.sqrt((i + .5) / n), h = Math.sqrt(Math.max(0, 1 - q * q * .9)); b.ball([r * q * Math.cos(a), y * h + sz * .4, r * q * Math.sin(a) * flat], sz * (.85 + .3 * rnd(i, 3)), typeof col === 'function' ? col(i) : col, O3, 8, 6); } return b; };
  const heap = (b, c, d, h = .5) => { const g = new T.ConeGeometry(.5, h, 26, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) / h + .5, z = p.getZ(i), r = Math.hypot(x, z); if (y > .02 && y < .98) { const k = 1 + .18 * (fbm(x * 9 + 3, z * 9) - .45) + .16 * Math.sin(Math.PI * y); p.setX(i, x * k); p.setZ(i, z * k); } p.setY(i, (y > .98 ? .93 : y) * h * (r < .02 ? .96 : 1)); } g.computeVertexNormals(); b.add(g, (x, y, z) => fbm(x * 22, z * 22 + y * 9) > .5 ? c : d); return b; };
  const X = L.X = {
    catsleep(g) {
      g.body = part(g, 'catbody', b => { b.ball([0, .16, 0], [.36, .165, .25], tabby, [0, .1, 0], 22, 14).ball([-.2, .15, .09], [.17, .145, .15], tabby, O3, 14, 10); });
      part(g, 'catlow', b => { b.tube([[-.33, .1, 0], [-.36, .06, .16], [-.2, .05, .29], [.02, .05, .33], [.16, .05, .31]], .042, tabby, 20, 8).ball([.17, .05, .31], [.05, .043, .043], W, O3, 9, 7); b.ball([.3, .04, .17], [.08, .04, .045], W, O3, 9, 7).ball([.24, .04, .23], [.08, .04, .045], W, O3, 9, 7); });
      g.head = grp(g, [.22, .15, .14]); g.head.rotation.set(0, -.95, -.1); part(g.head, 'catheadz', b => catHead(b, false)); g.ear = [1, -1].map(k => { const e = part(g.head, 'catear', catEar, [-.01, .085, k * .075]); e.rotation.set(k * .35, 0, .1); return e; });
      g.breathe = u => { g.body.scale.set(1 + .015 * u, 1 + .13 * u, 1 + .05 * u); };
    },
    catsit(g) {
      part(g, 'catsit', b => { b.ball([-.05, .27, 0], [.17, .27, .155], tabby, [0, 0, -.2], 18, 14).ball([.06, .32, 0], [.095, .2, .1], W, [0, 0, -.1], 12, 10); two(k => { b.ball([-.1, .12, k * .11], [.15, .12, .075], tabby, O3, 12, 9).limb([.08, .3, k * .065], [.12, .05, k * .065], .045, .034, 0xe69a3c, 8).ball([.145, .03, k * .065], [.055, .032, .036], W, O3, 9, 6).ball([.02, .03, k * .14], [.075, .032, .036], W, O3, 9, 6); }); });
      g.head = grp(g, [.07, .6, 0]); part(g.head, 'catheado', b => catHead(b, true)); g.ear = [1, -1].map(k => { const e = part(g.head, 'catear', catEar, [-.01, .085, k * .075]); e.rotation.set(k * .35, 0, .1); return e; });
      g.tail = grp(g, [-.2, .07, 0]); part(g.tail, 'cattail', b => b.tube([[0, 0, 0], [-.16, .02, .03], [-.27, .12, .05], [-.25, .27, .05], [-.31, .37, .04]], .036, tabby, 18, 8).ball([-.31, .375, .04], [.036, .045, .036], W, O3, 8, 6));
    },
    puppy(g) {
      const c = 0xd6a460, d = 0x8a5628; part(g, 'puppy', b => {
        b.ball([-.02, .36, 0], [.27, .15, .145], c, O3, 16, 12).ball([.16, .38, 0], [.14, .15, .135], c, O3, 14, 10).ball([-.05, .29, 0], [.2, .08, .1], W, O3, 12, 8).limb([.2, .42, 0], [.28, .55, 0], .095, .09, c, 10);
        b.ball([.33, .63, 0], [.15, .14, .14], c, O3, 16, 12).ball([.455, .58, 0], [.085, .06, .07], W, O3, 12, 9).dot([.53, .6, 0], .026, BK).ball([.46, .535, 0], [.04, .012, .026], 0xd8606a, O3, 7, 5); two(k => { b.ball([.28, .62, k * .135], [.055, .105, .03], d, [k * .2, 0, .15], 10, 8).dot([.43, .665, k * .064], .025, BK).dot([.449, .674, k * .068], .008, 0xffffff); }); b.add(new T.TorusGeometry(.097, .016, 6, 18).rotateX(HP), 0xd8342e, [.235, .475, 0], [0, 0, -.55]); });
      g.leg = [[.17, 1], [.17, -1], [-.2, 1], [-.2, -1]].map(([x, k]) => part(g, 'pupleg', b => b.limb([0, 0, 0], [.01, -.25, 0], .05, .036, c, 8).ball([.025, -.285, 0], [.055, .034, .042], W, O3, 9, 6), [x, .32, k * .085]));
      g.tail = part(g, 'puptail', b => b.tube([[0, 0, 0], [-.08, .07, 0], [-.1, .17, 0], [-.05, .23, 0]], .027, c, 10, 7).dot([-.05, .235, 0], .029, W), [-.27, .42, 0]);
    },
    sheep(g) {
      part(g, 'sheep', b => { b.ball([-.05, .47, 0], [.3, .19, .18], 0xf2ead8, O3, 14, 10); for (let i = 0; i < 40; i++) { const y = 1 - 2 * (i + .5) / 40, r = Math.sqrt(1 - y * y), a = i * 2.4; b.ball([-.05 + .31 * r * Math.cos(a), .47 + .19 * y, .18 * r * Math.sin(a)], .068, i % 3 ? 0xf8f2e4 : 0xe6dcc6, O3, 7, 5); } two(k => { for (const x of [.14, -.24]) b.limb([x, .34, k * .09], [x, .03, k * .09], .035, .026, 0x4a3a30, 7); }); });
      g.head = part(g, 'sheephead', b => { b.ball([.06, 0, 0], [.13, .085, .075], 0x4a3a30, [0, 0, -.35], 12, 9).ball([-.03, .07, 0], [.08, .055, .075], 0xf8f2e4, O3, 9, 7); b.eye(.07, .04, .066, .016); two(k => b.ball([-.02, .03, k * .11], [.03, .022, .055], 0x4a3a30, [k * .3, 0, 0], 8, 6)); }, [.3, .62, 0]);
    },
    snail(g) {
      const c = 0xc8a06a; part(g, 'snailfoot', b => b.hull([[-.5, .02, .012, .03], [-.38, .035, .035, .08], [-.1, .06, .06, .11], [.15, .07, .07, .11], [.3, .1, .085, .09], [.4, .15, .08, .075], [.46, .18, .05, .05], [.48, .185, .004, .004]], (x, y) => y < .03 ? 0xe2c898 : c, 14));
      g.shell = grp(g, [-.06, .1, 0]); part(g.shell, 'snailshell', b => { for (let i = 0; i < 30; i++) { const u = i / 29, a = -1.1 + u * 11.5, r = .205 * (1 - .92 * u), q = .13 * (1 - .62 * u); b.ball([r * Math.cos(a), .2 + r * Math.sin(a), 0], [q, q, .135 * (1 - .28 * u) + .035 * u], i % 3 === 1 ? 0x7a3f1c : i % 3 ? 0xb9713a : 0xd89a58, [0, 0, a], 10, 8); } });
      const h = grp(g, [.42, .2, 0]); part(h, 'snailhorn', b => two(k => { b.limb([0, 0, k * .03], [.1, .17, k * .075], .013, .01, c, 6).dot([.1, .175, k * .075], .02, 0x2a1c14).limb([.03, -.03, k * .025], [.11, -.01, k * .05], .01, .008, c, 5); })); g.horns = u => { const v = 1 - .84 * u; h.scale.set(v, v, 1); };
    },
    robot(g) {
      const c = 0xd8dee6, d = 0x3a4656, o = 0xf07a28; part(g, 'robot', b => { b.add(K.rbox(.52, .22, .26, .05, 2), c, [0, .4, 0]).add(K.rbox(.3, .05, .2, .02, 1), o, [-.02, .52, 0]).add(K.rbox(.06, .15, .28, .02, 1), d, [.1, .4, 0]); b.limb([.24, .45, 0], [.32, .56, 0], .045, .045, d, 8); for (const x of [-.2, -.12]) b.add(K.cyl(.02, .02, .27, 10).rotateX(HP), d, [x, .42, 0]); });
      g.head = grp(g, [.34, .6, 0]); part(g.head, 'robothead', b => { b.add(K.rbox(.26, .22, .24, .045, 2), c, [.03, .03, 0]).add(K.rbox(.03, .13, .2, .012, 1), 0x0e1a26, [.16, .05, 0]).add(K.rbox(.1, .07, .13, .02, 1), d, [.18, -.06, 0]); two(k => b.add(K.rbox(.07, .14, .03, .012, 1), o, [-.02, .12, k * .135], [k * -.25, 0, 0])); b.limb([0, .14, 0], [0, .24, 0], .008, .008, d, 5).dot([0, .25, 0], .024, 0xe0302a); });
      const em = new T.MeshBasicMaterial({ color: 0x46d8ff }); two(k => { const e = K.mesh(new T.SphereGeometry(.027, 10, 8), em, [.172, .055, k * .052], null, false); g.head.add(e); }); g.eyes = h => em.color.setHex(h);
      g.leg = [[.2, 1], [.2, -1], [-.2, 1], [-.2, -1]].map(([x, k]) => part(g, 'robotleg', b => b.add(K.cyl(.045, .045, .05, 12).rotateX(HP), o).add(K.rbox(.07, .26, .055, .02, 1), c, [0, -.13, 0]).add(K.rbox(.12, .05, .08, .02, 1), d, [.02, -.275, 0]), [x, .3, k * .15])); g.tail = part(g, 'robottail', b => b.limb([0, 0, 0], [-.14, .15, 0], .014, .012, d, 6).dot([-.14, .155, 0], .026, o), [-.26, .48, 0]);
    },
    car(g) {
      const c = 0xd8322c, gl = 0x9cc8de; part(g, 'car', b => { b.add(K.rbox(1, .2, .46, .07, 2), c, [0, .2, 0]).add(K.rbox(.56, .2, .41, .075, 2), gl, [-.05, .36, 0]).add(K.rbox(.48, .03, .38, .014, 1), c, [-.05, .455, 0]); for (const x of [-.3, -.05, .2]) b.add(K.box(.03, .17, .415), c, [x, .36, 0], [0, 0, x > .1 ? .35 : x < -.2 ? -.25 : 0]); two(k => { b.ball([.48, .22, k * .16], [.03, .04, .05], 0xfff6d0, O3, 9, 7).ball([-.485, .22, k * .17], [.025, .035, .04], 0x8a1410, O3, 8, 6).add(K.rbox(.09, .016, .012, .005, 1), 0xf4f4f0, [.0, .25, k * .232]); }); b.add(K.rbox(.05, .05, .44, .015, 1), 0x30363c, [.48, .12, 0]).add(K.rbox(.05, .05, .44, .015, 1), 0x30363c, [-.48, .12, 0]); });
      g.wheel = [.3, -.3].map(x => part(g, 'carwheel', b => b.add(K.cyl(.1, .1, .47, 18).rotateX(HP), 0x1c2026).add(K.cyl(.055, .055, .48, 6).rotateX(HP), 0xd0d6dc), [x, .1, 0])); g.roll = s => g.wheel.forEach(w => { w.rotation.z = -s / .1; });
    },
    cloud(g) { const m = K.once('aliveCloudM', () => std(0xffffff, { roughness: 1, emissive: 0xffe6da, emissiveIntensity: .38 })); g.add(K.mesh(K.once('aliveCloud', () => { const b = new N.Pen(); for (const [x, y, z, r] of [[0, .22, 0, .2], [.2, .18, .03, .16], [-.21, .17, .02, .165], [.36, .12, 0, .11], [-.37, .11, 0, .115], [.09, .33, -.02, .14], [-.1, .32, .02, .13], [0, .12, .08, .15], [.2, .1, .06, .12], [-.2, .1, .06, .12]]) b.ball([x, y, z], [r, r * .92, r * .8], 0xffffff, O3, 14, 10); return b.done(); }), m, null, null, false)); },
    lamp(g) {
      part(g, 'lamp', b => { const c = 0xb8862e, d = 0x6a4a1a; b.add(K.lathe([[0, 0], [.2, 0], [.22, .03], [.22, .15], [.17, .2], [.1, .23], [0, .23]], 22), c).add(K.cyl(.12, .14, .03, 18), d, [0, .24, 0]).add(K.lathe([[0, .9], [.05, .9], [.07, .8], [.15, .74], [.14, .71], [0, .71]], 20), c).add(K.cyl(.02, .02, .09, 8).rotateZ(HP), d, [.15, .22, 0]).add(K.cyl(.03, .03, .012, 10).rotateZ(HP), d, [.2, .22, 0]); two(k => b.tube([[k * .2, .1, 0], [k * .25, .3, 0], [k * .25, .6, 0], [k * .13, .76, 0]], .014, d, 12, 6)); b.tube([[-.1, .86, 0], [-.13, 1.02, 0], [0, 1.09, 0], [.13, 1.02, 0], [.1, .86, 0]], .012, d, 14, 6).add(K.cyl(.02, .02, .05, 8), 0xe8e0d0, [0, .27, 0]); });
      const f = grp(g, [0, .29, 0]), A = K.once('aliveFlameA', () => new T.MeshBasicMaterial({ color: new T.Color(0xff9a20).multiplyScalar(1.5) })), B = K.once('aliveFlameB', () => new T.MeshBasicMaterial({ color: new T.Color(0xfff0a0).multiplyScalar(1.5) })); f.add(new T.Mesh(K.once('aliveFl1', () => K.lathe([[0, 0], [.05, .05], [.058, .1], [.03, .2], [0, .28]], 14)), A), new T.Mesh(K.once('aliveFl2', () => K.lathe([[0, .02], [.03, .055], [.034, .09], [.015, .14], [0, .18]], 12).translate(0, 0, .03)), B));
      const gm = K.mesh(K.once('aliveChim', () => K.lathe([[.11, .25], [.16, .36], [.165, .5], [.13, .68], [.11, .72]], 22)), M.glass(0xe8f6ff, .2), null, null, false); gm.renderOrder = 6; g.add(gm); g.fire = (h = 1, lean = 0) => { f.visible = h > .02; f.scale.set(.75 + .25 * h, h, .75 + .25 * h); f.rotation.z = lean; };
    },
    seedpot(g) {
      part(g, 'seedpot', b => { b.add(K.lathe([[0, 0], [.27, 0], [.36, .4], [.4, .4], [.4, .5], [.34, .5], [.33, .43], [0, .43]], 26), (x, y) => y > .425 && Math.hypot(x, 0) < .335 && y < .435 ? 0x3a2416 : 0xc8693a).add(new T.CircleGeometry(.335, 26).rotateX(-HP), 0x3a2416, [0, .437, 0]); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = .31 * Math.sqrt(i / 26); b.ball([r * Math.cos(a), .437, r * Math.sin(a)], [.035, .016, .03], i % 2 ? 0x4c3220 : 0x2c1a10, O3, 6, 4); } });
      g.seed = part(g, 'seedbean', b => b.ball([0, 0, 0], [.15, .085, .1], 0xf4e6c4, O3, 16, 12).ball([.03, 0, .04], [.1, .07, .085], 0xf4e6c4, O3, 12, 9).ball([0, .008, .122], [.03, .018, .01], 0x6a3a20, O3, 8, 6), [0, .5, .05]);
      g.sprout = grp(g, [0, .47, 0]); part(g.sprout, 'beansprout', b => { b.tube([[0, 0, 0], [.02, .2, 0], [-.01, .42, 0]], .022, 0x8cc456, 10, 7); leaf(b, [0, .42, 0], .34, [.3, 0, -1.0], 0x58a838); leaf(b, [0, .42, 0], .34, [.3, 0, 1.0], 0x66b844); leaf(b, [0, .42, .01], .2, [.5, 0, .1], 0x86cc5a); }); g.root = part(g, 'beanroot', b => b.tube([[0, .02, 0], [.05, -.02, .05], [.1, -.05, .1]], .018, 0xf6eed8, 8, 6), [.06, .47, .1]);
      g.old = grp(g, [0, .43, 0]); part(g.old, 'beanpods', b => beanPlant(b, true)); g.old.visible = false;
      g.grow = u => { const v = Math.max(0, (u - .25) / .75); g.sprout.visible = v > .01 && !g.old.visible; g.sprout.scale.setScalar(Math.max(.01, v)); g.root.visible = u > .02 && !g.old.visible; g.root.scale.setScalar(Math.min(1, u * 3) || .01); g.seed.visible = !g.old.visible && u < .97; g.seed.scale.setScalar(1 - .35 * v); g.seed.position.y = .5 - .02 * v; };
      g.pods = u => { g.old.visible = u > .05; g.old.scale.setScalar(Math.max(.01, u)); if (g.old.visible) { g.sprout.visible = g.root.visible = g.seed.visible = false; } }; g.grow(0);
    },
    bean(g) { part(g, 'beanpole', b => b.limb([0, 0, -.03], [0, 1.1, -.03], .016, .013, 0xb88a50, 6)); g.plant = grp(g, O3); part(g.plant, 'beanyoung', b => beanPlant(b, false)); g.leaf = part(g, 'beanleaf', b => { leaf(b, O3, 1, O3, 0x62b43e); b.limb([0, .02, .008], [0, .95, .008], .012, .005, 0xa8d878, 5); for (const y of [.25, .45, .65]) two(k => b.limb([0, y, .008], [k * .17, y + .12, .008], .007, .003, 0xa8d878, 4)); }); },
    pumpkin(g) { part(g, 'pumpkin', b => { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; b.ball([.22 * Math.cos(a), .34, .22 * Math.sin(a)], [.28, .33, .17], i % 2 ? 0xf08a24 : 0xe67a1a, [0, -a, 0], 12, 10); } b.limb([0, .62, 0], [.05, .78, 0], .05, .035, 0x6a8a34, 7); }); },
    vine(g) { part(g, 'vine', b => { b.tube([[-.9, .03, -.2], [-.5, .06, -.35], [0, .04, -.28], [.5, .06, -.35], [.85, .03, -.15]], .022, 0x5a8a30, 22, 6); for (const [x, z, s, r] of [[-.75, -.22, .36, .4], [-.45, -.4, .42, -.3], [.1, -.42, .4, .2], [.5, -.4, .44, -.2], [.8, -.16, .34, .5]]) { b.limb([x, .04, z], [x, .22, z], .016, .014, 0x6a9a3a, 5); leaf(b, [x, .2, z], s, [-.75, r, 0], 0x4f9a34); leaf(b, [x, .2, z], s * .8, [-.95, r + .9, 0], 0x5aa83c); leaf(b, [x, .2, z], s * .8, [-.95, r - .9, 0], 0x489030); } b.cone([-.2, .1, -.3], [0, 1, .5], .09, .12, 0xf6c020, 8); }); },
    cotton(g) { part(g, 'cotton', b => { b.limb([0, 0, 0], [0, .78, 0], .026, .014, 0x7a5a34, 7); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = .2 + .065 * i, r = .3 - .018 * i, e = [r * Math.cos(a), y + .13, r * Math.sin(a) * .8]; b.limb([0, y, 0], e, .012, .008, 0x7a5a34, 5); for (let k = 0; k < 4; k++) { const q = k * HP + .5; b.ball([e[0] + .036 * Math.cos(q), e[1] + .03, e[2] + .036 * Math.sin(q)], .05, k % 2 ? 0xffffff : 0xf0ece2, O3, 7, 5); } leaf(b, [e[0] * .6, y + .05, e[2] * .6], .22, [-.5, a, .4 * (i % 2 ? 1 : -1)], i % 2 ? 0x4a9038 : 0x5aa444); } }); },
    sapling(g) { part(g, 'sapling', b => { b.limb([0, 0, 0], [.02, .6, 0], .02, .012, 0x7a5a34, 6); for (let i = 0; i < 7; i++) { const a = i * 2.4; leaf(b, [.01, .3 + .05 * i, 0], .3, [.3 * Math.sin(a), a, 1.1 - .1 * i], i % 2 ? 0x58a838 : 0x6cbc48); } }); },
    sand(g) { part(g, 'sand', b => heap(b, 0xf0cc8a, 0xdcb06a)); },
    papers(g) { const n = 32, m = new T.InstancedMesh(K.once('alivePaper', () => K.rbox(1, .034, .7, .008, 1)), std(0xffffff, { roughness: .95 }), n), o = new T.Object3D(), c = new T.Color(); for (let i = 0; i < n; i++) { o.position.set(.03 * (rnd(i, 1) - .5), .018 + i * .0362, .03 * (rnd(i, 2) - .5)); o.rotation.y = .12 * (rnd(i, 3) - .5); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHex([0xf4f0e4, 0xd6d2c6, 0xe8dcc0][i % 3])); } m.castShadow = true; m.frustumCulled = false; g.add(m); const top = K.mesh(new T.PlaneGeometry(.96, .66).rotateX(-HP), std(0xffffff, { map: K.canvasTex(256, 176, (q, w, h) => { q.fillStyle = '#f4f0e4'; q.fillRect(0, 0, w, h); q.fillStyle = '#26221e'; q.font = `800 30px ${FT}`; q.fillText('NEWS', 12, 34); for (let i = 0; i < 10; i++) { q.fillRect(12, 48 + i * 12, 100, 4); if (i > 4) q.fillRect(130, 48 + i * 12, 110, 4); } q.fillStyle = '#8a9aa8'; q.fillRect(130, 20, 110, 76); }) }), null, null, false); g.add(top); g.count = k => { m.count = k; top.position.y = k * .0362 + .001; }; g.count(4); },
    bricks(g) { const R = 7, P = []; for (let r = 0; r < R; r++) for (let i = 0; i < 4; i++) P.push([-.375 + i * .25 + (r % 2 ? .0 : 0), .07 + r * .14, r]); const m = new T.InstancedMesh(K.once('aliveBrick', () => K.rbox(.236, .125, .24, .012, 1)), std(0xffffff, { roughness: .95 }), P.length), o = new T.Object3D(), c = new T.Color(); P.forEach(([x, y, r], i) => { o.position.set(x + (r % 2 ? .06 : -.06), y, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHex([0xb8482c, 0xa83e26, 0xc65634][(i * 7) % 3])); }); m.castShadow = true; m.frustumCulled = false; g.add(m); g.rows = k => { m.count = 4 * k; }; g.rows(2); },
    stone(g) { part(g, 'stone', b => b.add(N.thingGeo('stone'), 0x9aa0a4, [0, -.05, 0], O3, 1.25)); },
    lota(g) { part(g, 'lota', b => b.add(K.lathe([[0, 0], [.16, 0], [.17, .04], [.3, .16], [.36, .34], [.3, .52], [.19, .6], [.18, .68], [.27, .76], [.25, .78], [.15, .7], [0, .66]], 30), (x, y) => y > .3 && y < .34 ? 0x9a6a1c : 0xd8a838)); },
    chair(g) { const c = 0xb87838, d = 0x95602a; part(g, 'chair', b => { b.add(K.rbox(.5, .05, .46, .012, 1), c, [0, .45, 0]); two(k => { b.add(K.rbox(.05, 1, .05, .01, 1), d, [-.22, .5, k * .2]).add(K.rbox(.05, .44, .05, .01, 1), d, [.22, .22, k * .2]).add(K.rbox(.42, .03, .03, .006, 1), c, [0, .2, k * .2]); }); for (const y of [.66, .8, .94]) b.add(K.rbox(.03, .075, .4, .008, 1), c, [-.22, y, 0]); }); },
    book(g) { part(g, 'book', b => { b.add(K.rbox(.72, .016, .94, .006, 1), 0x2468b8, [0, .01, 0]).add(K.rbox(.69, .09, .9, .006, 1), 0xf8f4e6, [.005, .06, 0]).add(K.rbox(.72, .016, .94, .006, 1), 0x2468b8, [0, .112, 0]).add(K.rbox(.03, .11, .94, .008, 1), 0xd8a020, [-.36, .06, 0]).add(K.box(.42, .003, .24), 0xffffff, [.02, .122, -.1]); for (const z of [-.16, -.1, -.04]) b.add(K.box(.32, .002, .016), 0x3a4a5a, [.02, .1245, z]); }); },
    shirt(g) { part(g, 'shirt', b => { const P = [[-.3, 0], [.3, 0], [.29, .62], [.48, .46], [.6, .62], [.34, .94], [.14, 1], [0, .9], [-.14, 1], [-.34, .94], [-.6, .62], [-.48, .46], [-.29, .62]]; b.flat(P, .09, (x, y) => Math.abs(x) < .012 ? 0xe8eef4 : 0x48a0d8, [0, 0, 0]); for (const y of [.15, .33, .51, .69]) b.dot([0, y, .05], .018, 0xffffff); b.flat([[-.16, .97], [0, .8], [.16, .97], [.1, 1.02], [0, .92], [-.1, 1.02]], .11, 0xf0f6fa); }); },
    cap(g) { part(g, 'cap', b => { b.add(K.lathe([[.4, 0], [.42, .16], [.41, .2]], 26), 0xf4ead4).add(K.lathe([[.4, .18], [.38, .4], [.26, .58], [0, .66]], 26), (x, y) => y > .32 && y < .42 ? 0xf4ead4 : 0xc8384a); fluff(b, 12, .1, 0xf4ead4, .1, .05); for (let i = 0; i < 12; i++) b.dot([.085 * Math.cos(i * 2.4) * (i % 3), .7 + .03 * (i % 4), .085 * Math.sin(i * 2.4) * (i % 3)], .05, 0xfaf4e4); }); },
    planks(g) { part(g, 'planks', b => { for (const [x, y, z, a] of [[0, .04, .12, 0], [0, .04, -.12, 0], [0, .11, 0, .12], [.02, .18, .05, -.1]]) b.add(K.rbox(1, .06, .22, .008, 1), (u, v, w) => Math.sin(w * 90 + u * 3) > .5 ? 0xc08a4c : 0xd8a868, [x, y, z], [0, a, 0]); }); },
    log(g) { part(g, 'log', b => { for (const [z, y] of [[-.15, .14], [.15, .14], [0, .38]]) { b.add(new T.CylinderGeometry(.14, .145, .96, 14).rotateZ(HP), (x, v) => Math.sin(x * 40 + v * 30) > .3 ? 0x5e4028 : 0x74502f, [0, y, z]); two(k => { b.add(new T.CylinderGeometry(.13, .13, .01, 14).rotateZ(HP), 0xdcb078, [k * .482, y, z]).add(new T.CylinderGeometry(.075, .075, .012, 12).rotateZ(HP), 0xb98848, [k * .483, y, z]).add(new T.CylinderGeometry(.06, .06, .014, 12).rotateZ(HP), 0xdcb078, [k * .484, y, z]); }); } }); },
    pulp(g) { part(g, 'pulp', b => { b.add(K.lathe([[0, 0], [.34, 0], [.46, .26], [.49, .28], [.45, .29], [.42, .22], [0, .22]], 26), 0x3f7f9a); fluff(b, 26, .36, i => i % 3 ? 0xeee6d2 : 0xdcd2ba, .04, .09, 1); for (let i = 0; i < 12; i++) b.ball([.3 * Math.cos(i * 2.4) * Math.sqrt(i / 12), .25, .3 * Math.sin(i * 2.4) * Math.sqrt(i / 12)], [.1, .05, .08], 0xf2ead8, O3, 8, 6); }); },
    chips(g) { part(g, 'chips', b => { heap(b, 0xd8a868, 0xb8844a, .4); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = .46 * Math.sqrt((i + .5) / 46); b.add(K.box(.12, .018, .06), i % 3 ? 0xe2b87a : 0xc08a4c, [r * Math.cos(a), .4 * (1 - r * 1.75) + .03, r * Math.sin(a)], [rnd(i, 1) * 2 - 1, i, rnd(i, 2) * 2 - 1]); } }); },
    thread(g) { part(g, 'thread', b => { for (const [x, z, c] of [[-.22, .06, 0xf8f4ea], [.22, .06, 0x48a0d8], [0, -.16, 0xf8f4ea]]) { b.add(K.cyl(.13, .13, .04, 16), 0xb88a50, [x, .02, z]).add(K.cyl(.08, .08, .5, 14), c, [x, .28, z]).add(K.cyl(.12, .12, .04, 16), 0xb88a50, [x, .55, z]); for (let i = 0; i < 9; i++) b.add(new T.TorusGeometry(.09, .024, 5, 16).rotateX(HP), i % 2 ? c : mix(c, 0x8090a0, .18), [x, .08 + i * .053, z]); } }); },
    bolls(g) { part(g, 'bolls', b => { b.add(K.lathe([[0, 0], [.34, 0], [.44, .22], [.46, .24], [.42, .24], [0, .14]], 22), (x, y, z) => Math.sin(Math.atan2(z, x) * 24) * Math.sin(y * 70) > 0 ? 0xb98848 : 0x95682f); fluff(b, 30, .36, i => i % 4 ? 0xffffff : 0xefeae0, .22, .11, 1); }); },
    yarn(g) { part(g, 'yarn', b => { for (const [x, y, z, r, c] of [[-.2, .25, 0, .25, 0xc8384a], [.28, .2, .06, .2, 0xf4ead4]]) { b.ball([x, y, z], r * .95, c, O3, 14, 10); for (let i = 0; i < 9; i++) b.add(new T.TorusGeometry(r * .955, .016, 5, 24), i % 2 ? mix(c, 0x401018, .25) : mix(c, 0xffffff, .2), [x, y, z], [i * .7, i * 1.1, 0]); } b.tube([[-.1, .03, .2], [.05, .015, .3], [.2, .015, .26], [.4, .015, .32]], .014, 0xc8384a, 14, 5); }); },
    fleece(g) { part(g, 'fleece', b => fluff(b, 44, .42, i => i % 3 ? 0xf8f2e4 : 0xe2d6bc, .24, .1, .8)); },
    bar(g) { part(g, 'bar', b => { for (const [x, y, z] of [[0, .06, -.14], [0, .06, .14], [0, .18, 0]]) b.add(K.rbox(.96, .1, .2, .014, 1), (u, v) => v > y + .03 ? 0xdce4ea : 0x9aa6b0, [x, y, z]); }); },
    hot(g) { part(g, 'hotpot', b => b.add(K.lathe([[0, 0], [.26, 0], [.36, .4], [.4, .46], [.33, .46], [.3, .38], [0, .36]], 24), 0x4a4642)); g.add(K.mesh(new T.CircleGeometry(.325, 24).rotateX(-HP), M.glow(0xff7a18, 1.5), [0, .415, 0], null, false)); },
    ore(g) { part(g, 'ore', b => { for (const [x, z, s, y] of [[-.2, .05, .34, 0], [.2, .08, .3, 0], [.02, -.14, .36, .04], [0, .06, .26, .2]]) b.add(N.thingGeo('stone'), (u, v, w) => fbm(u * 9 + 2, w * 9 + v * 7) > .5 ? 0x9a4a30 : 0x6a3026, [x, y, z], [0, x * 9, 0], s * 2); }); },
    blob(g) { g.add(K.mesh(K.once('aliveBlob', () => new T.SphereGeometry(.2, 18, 14).scale(1, 1.2, 1)), M.glow(0xff8a28, 1.3), [0, .36, 0], [0, 0, .3], false)); part(g, 'blobpipe', b => b.limb([-.05, .56, 0], [-.42, .98, 0], .026, .026, 0x6a7680, 8).add(K.rbox(.7, .06, .4, .012, 1), 0x5a4a40, [.05, .03, 0]).add(K.cyl(.1, .14, .1, 14), 0x8a7a70, [0, .1, 0])); },
    rock(g) { part(g, 'rock', b => b.add(N.thingGeo('stone'), (x, y, z) => Math.sin(y * 34 + 2 * fbm(x * 4, z * 4)) > .1 ? 0xd8b078 : 0xc09058, [0, -.06, 0], O3, [1.35, 1.35, 1.35])); },
    bell(g) { part(g, 'bell', b => b.add(K.lathe([[0, .46], [.08, .45], [.14, .36], [.17, .16], [.26, .04], [.25, .02], [.15, .12], [0, .4]], 22), 0xe0aa30).dot([0, .05, 0], .05, 0x8a6418).limb([0, .46, 0], [0, .86, 0], .05, .038, 0x7a3a20, 8)); },
    oilcan(g) { part(g, 'oilcan', b => b.add(K.rbox(.46, .62, .3, .05, 1), 0xd03a2a, [0, .33, 0]).add(K.rbox(.3, .06, .1, .02, 1), 0xa82a1c, [-.03, .74, 0]).add(K.rbox(.05, .12, .1, .015, 1), 0xa82a1c, [-.16, .69, 0]).add(K.rbox(.05, .12, .1, .015, 1), 0xa82a1c, [.1, .69, 0]).limb([.16, .64, 0], [.34, .86, 0], .04, .032, 0x2a2a2e, 8).add(K.rbox(.3, .2, .01, .004, 1), 0xf8e8c0, [0, .34, .152])); },
    battery(g) { part(g, 'battery', b => b.add(K.cyl(.2, .2, .66, 20), (x, y) => y > .5 ? 0xe89a20 : 0x26303a, [0, .33, 0]).add(K.cyl(.07, .07, .07, 12), 0xd0d6dc, [0, .69, 0]).add(K.box(.18, .04, .01), 0xffffff, [0, .58, .2]).add(K.box(.04, .18, .01), 0xffffff, [0, .58, .2])); },
    bowl(g) { part(g, 'bowl', b => b.add(K.lathe([[0, 0], [.3, 0], [.46, .22], [.48, .24], [.44, .24], [.3, .1], [0, .1]], 24), 0x3f8ac8).ball([0, .12, 0], [.37, .09, .37], 0xa86a34, O3, 14, 8)); },
    paste(g) { part(g, 'paste', b => b.add(K.lathe([[0, 0], [.3, 0], [.46, .26], [.48, .28], [.43, .28], [.34, .16], [0, .16]], 24), 0xc8693a).ball([0, .17, 0], [.39, .05, .39], 0x2a6ae0, O3, 16, 8)); },
    brush(g) { part(g, 'brush', b => b.limb([0, .2, 0], [.1, 1, 0], .035, .05, 0xd8a050, 8).limb([0, .12, 0], [0, .24, 0], .062, .05, 0xb8bec6, 10).cone([0, .16, 0], [0, -1, 0], .07, .16, 0x2a6ae0, 10)); },
    eggs(g) { part(g, 'eggs', b => { for (let i = 0; i < 17; i++) { const a = i * 2.4, r = .3 * Math.sqrt(i / 17); b.ball([r * Math.cos(a), .08 + .1 * (1 - r * 2.4), r * Math.sin(a)], .1, i % 2 ? 0xfffdf4 : 0xf0ece0, O3, 9, 7); } }); }
  };
  function beanPlant(b, pods) { const at = u => [.09 * Math.sin(u * 7), u, .05 * Math.cos(u * 7)]; b.tube([0, .15, .3, .45, .6, .75, .9, 1].map(at), .017, 0x6aa83c, 30, 6); for (let i = 0; i < 9; i++) { const u = .16 + i * .1, p = at(u), k = i % 2 ? 1 : -1, q = [p[0] + k * .13, p[1] + .04, p[2] + .03]; b.limb(p, q, .009, .007, 0x7ab84a, 5); const s = .24 - .008 * i; for (const a of [-.95, 0, .95]) leaf(b, q, s * (a ? .85 : 1), [-.25, k * .25, -k * 1.25 + a], [0x4f9a34, 0x5cac3c, 0x479030][i % 3]); if (pods && i % 2 === 0) for (const e of [0, 1]) b.tube([[p[0] + e * .05, p[1], .07], [p[0] + e * .07 - .02, p[1] - .1, .12], [p[0] + e * .05 + .02, p[1] - .2, .1]], .021, e ? 0xe0c470 : 0xc8d870, 8, 6); } }
  L.make = (root, name, size = .2, pos = O3, turn = 0) => { const g = new T.Group(); X[name](g); g.scale.setScalar(size); g.position.set(...pos); g.rotation.y = turn; g.kind = name; root.add(g); return g; };
  /* ---------- signs, plates and boards ---------- */
  L.SIGN = ['moves', 'food', 'grows', 'air', 'reacts', 'young']; L.COL = { moves: '#2f7fd8', food: '#e0662a', grows: '#2f9a48', air: '#2a9db4', reacts: '#a8457e', young: '#8a5ac8' };
  L.icon = (c, k, x, y, r, col = '#fff') => {
    if (k === 'food' || k === 'air') return N.icon(c, k, x, y, r, col); c.save(); c.translate(x, y); c.scale(r, r); c.fillStyle = c.strokeStyle = col; c.lineWidth = .17; c.lineCap = c.lineJoin = 'round'; const ln = (...p) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.stroke(); };
    if (k === 'moves') { ln([-.75, 0], [.7, 0]); ln([.3, -.42], [.75, 0], [.3, .42]); ln([-.8, -.45], [-.25, -.45]); ln([-.8, .45], [-.25, .45]); }
    else if (k === 'grows') { const lf = (X, Y, s) => { ln([X, Y], [X, Y - s]); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(X, Y - s); c.quadraticCurveTo(X + d * s * .15, Y - s * 1.6, X + d * s * .75, Y - s * 1.45); c.quadraticCurveTo(X + d * s * .65, Y - s * .9, X, Y - s); c.fill(); } }; lf(-.5, .72, .4); lf(.3, .72, .85); }
    else if (k === 'reacts') { c.beginPath(); c.moveTo(-.62, .42); c.quadraticCurveTo(-.42, .2, -.42, -.15); c.quadraticCurveTo(-.4, -.68, 0, -.7); c.quadraticCurveTo(.4, -.68, .42, -.15); c.quadraticCurveTo(.42, .2, .62, .42); c.closePath(); c.fill(); c.beginPath(); c.arc(0, .6, .16, 0, 7); c.fill(); ln([-.9, -.35], [-.72, -.72]); ln([.9, -.35], [.72, -.72]); }
    else if (k === 'young') { c.beginPath(); c.ellipse(-.28, .05, .42, .58, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(.52, .36, .22, .3, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(.62, -.3, .17, .23, 0, 0, 7); c.fill(); }
    else if (k === 'l') { c.beginPath(); c.moveTo(-.65, .65); c.bezierCurveTo(-.85, -.3, -.1, -.85, .8, -.75); c.bezierCurveTo(.85, .2, .3, .85, -.5, .5); c.closePath(); c.fill(); } else if (k === 'n') { c.beginPath(); c.moveTo(-.8, .5); c.lineTo(-.55, -.25); c.lineTo(-.05, -.6); c.lineTo(.5, -.35); c.lineTo(.82, .5); c.closePath(); c.fill(); } c.restore();
  };
  const fitText = (c, t, x, y, w, h, wt = 800) => { let f = h; c.font = `${wt} ${f}px ${FT}`; const m = c.measureText(t).width; if (m > w) { f *= w / m; c.font = `${wt} ${f}px ${FT}`; } c.fillText(t, x, y); };
  L.plate = (root, pos, w = .2, h = .05, px = 360) => { const s = K.screen(w, h, px); s.position.set(...pos); s.userData.board = undefined; root.add(s); s.put = (t, bg = '#0d2b45', fg = '#ffffff') => { s.visible = !!t; if (t) s.set([t, bg, fg].join(), (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; fitText(c, t, W / 2, H * .54, W * .94, H * .84); }); }; return s; };
  L.coin = (root, k, r = .055, col = L.COL[k] || (k === 'l' ? '#1f8a48' : '#5a6672')) => { const g = new T.Group(), f = new T.Mesh(new T.CircleGeometry(r * .93, 36), new T.MeshBasicMaterial({ toneMapped: false, map: K.canvasTex(192, 192, (c, w) => { c.fillStyle = col; c.fillRect(0, 0, w, w); c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.arc(w / 2, w / 2, w * .455, 0, 7); c.stroke(); L.icon(c, k, w / 2, w / 2, w * .29); }) })); f.position.z = .0095; g.add(K.mesh(K.cyl(r, r, .016, 36).rotateX(HP), M.satin(0xf0e4c8)), f); root.add(g); return g; };
  L.board = (root, pos, w = .62) => {
    const h = w * .52, s = K.screen(w, h, 1000), g = new T.Group(), SH = { y: '#1f9a48', n: '#c8402c', l: '#c8901c' }; s.userData.board = undefined; g.add(s, K.mesh(K.rbox(w + .03, h + .03, .018, .009), M.satin(0x7a4a28), [0, 0, -.0105])); g.position.set(...pos); root.add(g);
    g.at = i => [pos[0] + (i ? .245 : -.245) * w, pos[1] - h * .365, pos[2] + .004];
    g.put = o => s.set(JSON.stringify(o), (c, W, H) => {
      c.fillStyle = '#0d2b45'; c.fillRect(0, 0, W, H); c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.textAlign = 'right'; fitText(c, o.name, W * .965, H * .13, W * .5, H * .17); c.textAlign = 'left'; c.fillStyle = '#ffd98a'; if (o.when) fitText(c, o.when, W * .035, H * .13, W * .42, H * .13, 700); c.textAlign = 'center';
      L.SIGN.forEach((k, i) => { const x = W * (.095 + i * .162), y = H * .46, r = W * .066, v = o.marks[i], on = o.on === i; c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = v ? SH[v] : on ? '#3a6a8c' : '#23465f'; c.fill(); c.lineWidth = on ? 9 : 5; c.strokeStyle = on ? '#ffe27a' : v ? '#ffffff' : '#7fa8c0'; c.stroke(); L.icon(c, k, x, y, r * .6, v || on ? '#fff' : '#9fc0d4'); if (v) { const X0 = x + r * .74, Y0 = y - r * .78, q = r * .44; c.beginPath(); c.arc(X0, Y0, q, 0, 7); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = c.fillStyle = SH[v]; c.lineWidth = 9; c.beginPath(); if (v === 'y') { c.moveTo(X0 - q * .5, Y0); c.lineTo(X0 - q * .1, Y0 + q * .42); c.lineTo(X0 + q * .55, Y0 - q * .42); c.stroke(); } else if (v === 'n') { c.moveTo(X0 - q * .42, Y0 - q * .42); c.lineTo(X0 + q * .42, Y0 + q * .42); c.moveTo(X0 + q * .42, Y0 - q * .42); c.lineTo(X0 - q * .42, Y0 + q * .42); c.stroke(); } else for (const d of [-.5, 0, .5]) { c.beginPath(); c.arc(X0 + d * q, Y0, q * .16, 0, 7); c.fill(); } } });
      [['l', 'living', '#1f8a48'], ['n', 'not living', '#5a6a78']].forEach(([k, t, col], i) => { const x = W * (i ? .745 : .255), y = H * .865, bw = W * .44, bh = H * .2, on = o.tag === k; c.fillStyle = on ? col : '#1a3c56'; c.fillRect(x - bw / 2, y - bh / 2, bw, bh); c.lineWidth = on ? 8 : 4; c.strokeStyle = on ? o.ok === 'no' ? '#ff6a50' : '#ffe27a' : '#8fb4c8'; c.strokeRect(x - bw / 2, y - bh / 2, bw, bh); c.fillStyle = on ? '#fff' : '#d4e4ee'; fitText(c, t, x, y + 2, bw * .9, bh * .72); });
    });
    return g;
  };
  L.wheel = (root, pos, r = .17) => {
    const g = new T.Group(), q = g.rotor = new T.Group(), b = new K.Batch(), w = M.satin(0x9a5c28), d = M.satin(0x6a3a18), m = M.satin(0x3a4046); b.add(new T.TorusGeometry(r, r * .1, 10, 44), w).add(new T.TorusGeometry(r * 1.07, r * .045, 8, 44), m).add(K.cyl(r * .2, r * .2, r * .3, 18).rotateX(HP), d).add(K.cyl(r * .09, r * .09, r * .36, 12).rotateX(HP), m); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; b.add(K.rbox(r * .09, r * .8, r * .1, .003, 1), w, [-Math.sin(a) * r * .56, Math.cos(a) * r * .56, 0], [0, 0, a]); } b.build(q);
    const k = new T.Group(); k.add(K.mesh(K.cyl(r * .1, r * .1, r * .5, 14).rotateX(HP), M.satin(0xd8342e), [0, 0, r * .28]), K.mesh(new T.SphereGeometry(r * .15, 14, 10), M.satin(0xf0b428), [0, 0, r * .55])); k.position.set(0, r, 0); q.add(k); g.add(q); for (const x of [-1, 1]) g.add(K.mesh(K.rbox(r * .16, pos[1] * 1.04, r * .16, .004, 1), d, [x * r * .34, -pos[1] * .5, -r * .36], [0, 0, x * .24])); g.position.set(...pos); root.add(g); g.r = r; return g;
  };
  /* ---------- places ---------- */
  const open = (span, o) => {
    const S = LAB.engine.stage(span), root = S.root, g = new T.Group(); root.add(g); const tex = K.canvasTex(1024, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h * .52); o.sky.forEach(([u, v]) => q.addColorStop(u, v)); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < 22; i++) { const x = rnd(i, 1) * w, y = h * (.33 + .14 * rnd(i, 2)), s = 10 + 16 * rnd(i, 3); for (let k = 0; k < 9; k++) { const X0 = x + (rnd(i * 31 + k, 4) - .5) * s * 6, Y = y + (rnd(i * 31 + k, 5) - .5) * s * .5, r = s * (.4 + .6 * rnd(i * 31 + k, 6)), p = c.createRadialGradient(X0, Y, 0, X0, Y, r); p.addColorStop(0, o.cloud); p.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = p; c.fillRect(X0 - r, Y - r, 2 * r, 2 * r); } } });
    const d = new T.Mesh(new T.SphereGeometry(60, 32, 20), new T.MeshBasicMaterial({ map: tex, side: T.BackSide, fog: false, depthWrite: false })); d.renderOrder = -10; root.add(d); S.scene.fog = new T.Fog(o.fog, 7, 46); S.scene.background = new T.Color(o.fog); S.scene.traverse(e => { if (e.isHemisphereLight) { e.color.setHex(o.up); e.groundColor.setHex(o.down); e.intensity = o.hemi; } if (e.isDirectionalLight) { if (e.castShadow) { e.color.setHex(o.sun); e.intensity = o.key; } else e.intensity = .2; } });
    return { scene: S.scene, root, s0: { root }, g, b: new K.Batch(), S };
  };
  const DUSK = { sky: [[0, '#3c5c9c'], [.55, '#a888a8'], [.82, '#f2b078'], [1, '#ffd49a']], cloud: 'rgba(255,214,190,.16)', fog: 0xe8b890, up: 0xe8dcf4, down: 0x8a7058, hemi: .68, sun: 0xffd0a0, key: 1.15 }, DAY = { sky: [[0, '#3a8edc'], [.6, '#a4d2f0'], [1, '#d8ecf6']], cloud: 'rgba(255,255,255,.3)', fog: 0xc4def0, up: 0xd6eaff, down: 0x8a7a58, hemi: .66, sun: 0xfff0d4, key: 1.3 };
  const hut = (b, x, z, s, wall, roof) => { b.add(K.box(1.5 * s, .7 * s, 1 * s), M.matte(wall), [x, .35 * s, z]).add(new T.CylinderGeometry(.18 * s, 1.24 * s, .55 * s, 4).rotateY(Math.PI / 4), M.matte(roof), [x, .95 * s, z], O3, [1, 1, .8]).add(K.box(.3 * s, .48 * s, .02), M.matte(0x5a3a24), [x + .25 * s, .24 * s, z + .5 * s]).add(K.box(.26 * s, .22 * s, .02), M.matte(0x3a4a5a), [x - .36 * s, .4 * s, z + .5 * s]).add(K.box(1.5 * s, .08 * s, .01), M.matte(0xa84a30), [x, .05 * s, z + .505 * s]); };
  const yard = (span, o) => {
    const B = open(span, o), { root, b } = B, Z = .27, Y0 = -.2, lane = z => z < -.48 && z > -1.05, h = (x, z) => z < -5 ? (-z - 5) * .08 * fbm(x * .16, z * .16) : z < -1.2 ? .02 * (fbm(x * 2, z * 2) - .4) : 0; B.cam = { dir: [0, .13, 1] };
    const col = (x, z) => { const n = fbm(x * 7, z * 7); return z < -1.1 ? n > .5 ? 0x7ab044 : 0x689c3a : lane(z + .03 * n) ? n > .5 ? 0xb89468 : 0xaa8658 : n > .5 ? 0xd2a878 : 0xc69a68; };
    root.add(LAB.land(-2, 2, -1.3, Z, 100, 46, h, col), LAB.land(-14, 14, -24, -1.3, 60, 40, (x, z) => h(x, z) - .003, col), LAB.land(-4, 4, Z, 2.4, 30, 14, () => Y0, (x, z) => fbm(x * 7, z * 7) > .5 ? 0xb08a5c : 0xa27c50));
    /* step in front with a white pattern on red earth colour */
    const t = K.canvasTex(2048, 128, (c, w, H) => { c.fillStyle = '#8c5a44'; c.fillRect(0, 0, w, H); c.fillStyle = '#e8dcc4'; c.fillRect(0, 0, w, 9); c.strokeStyle = '#e8dcc4'; c.lineWidth = 4; for (let i = 0; i < 46; i++) { const x = (i + .5) * w / 46; c.beginPath(); c.arc(x, 9, 15, 0, Math.PI); c.stroke(); c.beginPath(); c.arc(x, 33, 3.4, 0, 7); c.fill(); } }), f = new T.Mesh(new T.PlaneGeometry(4, -Y0), std(0xffffff, { map: t, roughness: .95 })); f.position.set(0, Y0 / 2, Z + .001); f.receiveShadow = true; root.add(f);
    hut(b, -2.7, -5, 1.25, 0xe8d4ac, 0xa87a44); hut(b, 1.35, -5.6, 1.3, 0xe2c49a, 0x9a6c3a); const W = []; for (let i = 0; i < 24; i++) W.push([(rnd(i, 1) - .5) * 17, -.05, -6.6 - 5 * rnd(i, 2), .9 + .7 * rnd(i, 3), i]); W.push([-1.5, 0, -2.6, .8, 3], [1.9, 0, -2.8, .85, 5]); LAB.wood(root, 'leaf', W);
    B.Y = { Z, Y0, h }; return B;
  };
  const F0 = (name, P) => { const m = new T.InstancedMesh(LAB.fl.geo(name), LAB.fl.mat(), P.length), o = new T.Object3D(); P.forEach(([x, y, z, q, a], i) => { o.position.set(x, y, z); o.scale.setScalar(q); o.rotation.y = a; o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; };
  const porch = span => {
    const B = open(span, Object.assign({}, DAY, { key: .95, hemi: .6 })), { root, b } = B, G = -.62; B.cam = { dir: [0, .42, 1] };
    for (let i = 0; i < 6; i++) b.add(K.rbox(2.6, .04, .153, .006, 1), M.satin(i % 2 ? 0x9a6434 : 0x8c5a2e), [0, -.021, -.43 + i * .16]); for (const x of [-1.1, 1.1]) for (const z of [-.4, .36]) b.add(K.rbox(.07, .56, .07, .008, 1), M.satin(0x6e4422), [x, -.32, z]);
    const tl = K.canvasTex(512, 512, (c, w) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = Math.round(14 * rnd(i * 13 + j, 4)); c.fillStyle = `rgb(${176 + v},${96 + v},${66 + v})`; c.fillRect(i * w / 8 + 1, j * w / 8 + 1, w / 8 - 2, w / 8 - 2); } }), fl = new T.Mesh(new T.PlaneGeometry(5, 2.2).rotateX(-HP), std(0xffffff, { map: tl, roughness: .8 })); fl.position.set(0, G, .05); fl.receiveShadow = true; root.add(fl);
    root.add(LAB.land(-12, 12, -16, -1.05, 60, 44, () => G - .12, (x, z) => { const n = fbm(x * 4, z * 4); return z > -2.1 ? n > .5 ? 0xd2a878 : 0xc69a68 : n > .5 ? 0x7ab044 : 0x689c3a; })); b.add(K.box(5, .12, .03), M.matte(0xa8502f), [0, G - .06, -1.05]); for (const x of [-1.32, 1.32]) b.add(K.cyl(.06, .065, 2.6, 18), M.satin(0xe8d8b8), [x, G + 1.3, -.92]).add(K.rbox(.2, .1, .2, .01, 1), M.satin(0xb5623a), [x, G + .05, -.92]);
    b.add(K.rbox(7, .42, .12, .03, 1), M.matte(0xdcc090), [0, G + .09, -2.15]).add(K.box(7, .09, .125), M.matte(0x9a5038), [0, G - .07, -2.15]).add(K.rbox(7.1, .035, .17, .012, 1), M.matte(0x9a5038), [0, G + .31, -2.15]); const bu = F0('bush', [[-1.05, -1.75, .42], [-.35, -1.85, .36], [.5, -1.8, .4], [1.2, -1.8, .46]].map(([x, z, q], i) => [x, G - .12, z, q, i * 2])); root.add(bu); for (const [x, z] of [[.1, -1.5], [-.7, -1.45]]) b.add(K.lathe([[0, 0], [.07, 0], [.1, .13], [.11, .13], [.11, .16], [.09, .16], [0, .13]], 20), M.matte(0xb5623a), [x, G - .12, z]); root.add(F0('fern', [[.1, G + .02, -1.5, .26, 0], [-.7, G + .02, -1.45, .24, 1]]));
    const W = []; for (let i = 0; i < 14; i++) W.push([(rnd(i, 1) - .5) * 9, G - .14, -3.4 - 4 * rnd(i, 2), .8 + .5 * rnd(i, 3), i]); LAB.wood(root, 'leaf', W); return B;
  };
  const PL = { lvdusk: s => yard(s, DUSK), lvday: s => yard(s, DAY), lvporch: porch }, old = LAB.where; LAB.where = (name, span, ...a) => PL[name] ? (LAB.bright = true, PL[name](span)) : old(name, span, ...a);
})();

/* ===== models/leaves with their real veins ===== */
/* Made for lab 30203 and written so that 30204 (roots) and 30205 (seeds) can use it too. Needs only c10.js. Load it with uses: [..., 'vein'].
   LEAF UNITS: every leaf is 1 long. x runs from the base (0) to the tip (1), y goes across (0 = middle vein). A stalk lies at x < 0. Multiply by the size you want.
   Kinds, net (reticulate): hib hibiscus, pee peepal, man mango, tul tulsi. Side by side (parallel): gra grass, whe wheat, mai maize, bam bamboo.
   LAB.vein.D[kind]  = { n: name, t: 'net' | 'par', w: widest place, feat: one sentence about its veins }
   LAB.vein.get(kind) → { out: closed outline [[x, y] ...], up: upper edge from base to tip, veins: [{ o: 1 middle vein, 2 side veins, 3 small veins, w: width, k: side 1 | -1 | 0, p: [[x, y] ...] }], box: [x0, x1, y0, y1], stalk: length }
   LAB.vein.inside(kind, x, y) → true or false
   LAB.vein.paint(g, kind, { x, y, s, sy, turn, fill, line, edge, plain, wide, side, only }) draws the leaf on a canvas: base at pixel (x, y), s pixels long, turned by `turn` (0 = tip to the right, y upwards), sy = stretched across (only without turn).
       fill, line, edge = colours (leave out = not drawn) · plain: only the middle vein · wide: factor for the thickness of the veins · side: only the veins of this side · only: highest order that is drawn
   LAB.vein.sheet(kind, px, o) → { c: canvas, X(x), Y(y): pixel of a leaf point, s } the painted leaf as a picture, remembered for each kind and look
   LAB.vein.leaf(root, kind, size, o) → group: a thin curved 3D leaf with its veins, base at the origin, tip towards +x, upper side +y. o = { plain, arch: how much it hangs, fold: V shape, wave: how wavy a maize leaf is, colour, seg }
   LAB.vein.plant(root, kind, [x, y, z], height, { leaves }) → a whole plant that shows how the leaves sit; stem or tuft starts at y = 0, so roots can be added below it
   LAB.vein.flow(kind, lines) → where water gets to when the lower half (y < 0) of the leaf has only these veins; see there */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, V = LAB.vein = {}, memo = {}, mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  /* e: upper edge from base to tip · s: side veins [start on the middle vein, end on the edge (share of its length)] · tooth: [number, size] · loop: side veins join near the edge · par: parallel veins on each side */
  const D = V.D = {
    hib: { n: 'hibiscus', t: 'net', w: .68, col: 0x3f8f36, stalk: .16, feat: 'Several thick veins start at one point. The edge has teeth.', e: [[0, 0], [.012, .13], [.09, .27], [.22, .338], [.37, .33], [.53, .268], [.7, .18], [.86, .085], [1, 0]], s: [[0, .2], [.004, .385], [.17, .545], [.32, .665], [.47, .775], [.62, .87], [.76, .945]], tooth: [10, .02] },
    pee: { n: 'peepal', t: 'net', w: .74, col: 0x4c9a3c, stalk: .22, feat: 'Side veins join near the smooth edge. The tip is long and thin.', e: [[0, 0], [-.045, .1], [-.03, .22], [.06, .33], [.2, .37], [.34, .335], [.48, .235], [.6, .13], [.7, .062], [.82, .026], [1, 0]], s: [[0, .17], [.02, .32], [.12, .43], [.22, .52], [.32, .6], [.42, .67], [.52, .74], [.61, .8]], loop: 1 },
    man: { n: 'mango', t: 'net', w: .26, col: 0x2f7a34, stalk: .09, feat: 'One thick middle vein with many side veins.', e: [[0, 0], [.06, .036], [.2, .095], [.38, .128], [.55, .13], [.72, .104], [.86, .058], [.95, .022], [1, 0]], s: Array.from({ length: 12 }, (_, i) => [.045 + i * .073, .135 + i * .07]), loop: 1 },
    tul: { n: 'tulsi', t: 'net', w: .45, col: 0x5a9a4a, stalk: .14, feat: 'A small leaf with a net and small teeth.', e: [[0, 0], [.03, .075], [.15, .175], [.34, .225], [.54, .2], [.74, .13], [.9, .055], [1, 0]], s: [[.03, .3], [.15, .46], [.29, .6], [.44, .73], [.6, .85], [.75, .93]], tooth: [9, .012] },
    gra: { n: 'grass', t: 'par', w: .13, col: 0x6aac3a, stalk: 0, feat: 'Narrow, with thin veins side by side.', e: [[0, 0], [.003, .026], [.1, .046], [.35, .062], [.65, .054], [.86, .03], [1, 0]], par: 3, mid: .008 },
    whe: { n: 'wheat', t: 'par', w: .17, col: 0x7ab04a, stalk: 0, feat: 'Long, with many thin veins side by side.', e: [[0, 0], [.003, .04], [.12, .068], [.4, .085], [.66, .074], [.86, .042], [1, 0]], par: 4, mid: .008 },
    mai: { n: 'maize', t: 'par', w: .28, col: 0x4f9a34, stalk: 0, feat: 'One thick pale middle vein, all other veins run beside it.', e: [[0, 0], [.004, .062], [.1, .1], [.26, .135], [.45, .142], [.64, .124], [.8, .085], [.92, .04], [1, 0]], par: 6, mid: .024, wave: .007 },
    bam: { n: 'bamboo', t: 'par', w: .25, col: 0x3f8a3a, stalk: .05, feat: 'Shaped like a mango leaf, but the veins run side by side.', e: [[0, 0], [.03, .046], [.11, .092], [.25, .122], [.44, .126], [.63, .104], [.8, .064], [.93, .022], [1, 0]], par: 5, mid: .011 }
  };
  V.NET = ['hib', 'pee', 'man', 'tul']; V.PAR = ['gra', 'whe', 'mai', 'bam'];
  /* Smooth curve through points (Catmull-Rom), n steps between two of them */
  const curve = V.curve = (P, n = 8) => { const R = [], at = i => P[Math.max(0, Math.min(P.length - 1, i))]; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < n; k++) { const u = k / n, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); R.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u))); } R.push(P[P.length - 1].slice()); return R; };
  /* Point at share q of the length of a line */
  const along = V.along = (P, q) => { let L = 0; for (let i = 1; i < P.length; i++) L += dist(P[i], P[i - 1]); let r = Math.max(0, Math.min(1, q)) * L; for (let i = 1; i < P.length; i++) { const d = dist(P[i], P[i - 1]); if (r <= d) return mix(P[i - 1], P[i], d ? r / d : 0); r -= d; } return P[P.length - 1].slice(); };
  const part = (P, a, b, n = 10) => Array.from({ length: n + 1 }, (_, i) => along(P, a + (b - a) * i / n)), long = P => P.reduce((s, p, i) => i ? s + dist(p, P[i - 1]) : 0, 0), flip = P => P.map(([x, y]) => [x, -y]);
  const bez = (a, c, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return mix(mix(a, c, u), mix(c, b, u), u); });
  V.get = kind => memo[kind] || (memo[kind] = (() => {
    const q = D[kind], up0 = curve(q.e, 10), veins = []; let up = up0;
    if (q.tooth) { const N = 260, R = part(up0, 0, 1, N); up = R.map((p, i) => { const u = i / N, a = R[Math.max(0, i - 1)], b = R[Math.min(N, i + 1)], l = dist(a, b) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, f = Math.max(0, (u - .2) / .8) * q.tooth[0], h = u < .2 || u > .985 ? 0 : q.tooth[1] * ((f % 1) - .35) * Math.min(1, (u - .2) * 9, (1 - u) * 6); return [p[0] + nx * h, p[1] + ny * h]; }); }
    if (q.wave) up = part(up0, 0, 1, 120).map(([x, y], i) => [x, y + q.wave * Math.sin(x * 34) * Math.min(1, x * 6, (1 - x) * 5)]);
    const inn = up0.map(([x, y]) => [x + (.4 - x) * .035, y * (q.tooth ? .955 : .93)]);
    if (q.t === 'par') {
      veins.push({ o: 1, w: q.mid, k: 0, p: [[0, 0], [.25, 0], [.5, 0], [.75, 0], [.985, 0]] }); const h = x => { let i = 1; while (i < up0.length - 1 && up0[i][0] < x) i++; const a = up0[i - 1], b = up0[i]; return a[1] + (b[1] - a[1]) * (b[0] > a[0] ? Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))) : 1); };
      for (const k of [1, -1]) for (let j = 1; j <= q.par; j++) { const c = (j - .1) / (q.par + .55), m = q.mid / 2 * (1 - c), x1 = .985 - .1 * c * c; veins.push({ o: 2, w: j % 2 ? .0062 : .0048, k, p: Array.from({ length: 41 }, (_, i) => { const x = .004 + (x1 - .004) * i / 40; return [x, k * (c * h(x) + m * Math.min(1, h(x) * 12))]; }) }); }
    } else {
      veins.push({ o: 1, w: kind === 'man' ? .017 : .015, k: 0, p: [[0, 0], [.25, 0], [.5, 0], [.75, 0], [.985, 0]] }); let seed = 1;
      for (const k of [1, -1]) {
        const S = q.s.map(([s, e], i) => { const d = k < 0 && s > .03 ? .016 : 0, a = [s + d, 0], b = along(inn, Math.min(.985, e + d)); return bez(a, [a[0] + (b[0] - a[0]) * (s < .01 ? .4 : .34), b[1] * (s < .01 ? .56 : .62)], b); }), add = (p, o, w) => veins.push({ o, w, k, p: k > 0 ? p : flip(p) });
        S.forEach((p, i) => { add(p, 2, q.s[i][0] < .01 ? .0092 : .0072); if (q.loop && S[i + 1]) { const E = p[p.length - 1], F = along(S[i + 1], .8), qE = Math.min(.985, q.s[i][1]), qF = Math.min(.985, q.s[i + 1][1]); add(bez(E, along(inn, qE + (qF - qE) * .55), F, 8), 2, .0066); } });
        /* Small veins: between two side veins a zigzag line runs outwards, and short links join it to both of them. So closed fields come out: a net. */
        const cell = kind === 'man' ? .034 : .05, G = [part(inn, .02, q.s[0][1] * .97, 12), ...S, part(inn, q.s[q.s.length - 1][1], .99, 8)];
        for (let i = 0; i < G.length - 1; i++) { const A = G[i], B = G[i + 1], n = Math.max(2, Math.round((long(A) + long(B)) / 2 / cell)), last = i === G.length - 2, C = []; if (last || kind === 'man' && i === 0) continue; if (!i) add(A, 3, .0038);
          const wide = dist(along(A, .6), along(B, .6)); for (let j = 0; j < n; j++) { const u = (j + .62) / (n + .35), a = along(A, u), b = along(B, u), d = dist(a, b); seed++; if (d < .02) continue; if (wide < .052) { if (j) add([a, mix(a, b, .5).map((v, z) => v + (rnd(seed, 3 + z) - .5) * .008), along(B, Math.min(1, u + .05))], 3, .0036); } else { const c = mix(a, b, (j % 2 ? .64 : .36) + .1 * (rnd(seed, 1) - .5)); C.push(c); add([c, along(j % 2 ? B : A, Math.min(1, u + .03 * (rnd(seed, 2) - .3)))], 3, .0038); } }
          if (C.length > 1) add([j0(C, A, B), ...C], 3, .0042); if (C.length && i && !q.loop) { const e = C[C.length - 1], f = mix(along(A, .97), along(B, .97), .5), m = [f[0], f[1] * .97]; add([along(A, .95), mix(m, e, .15), along(B, .95)], 3, .0036); add([e, mix(m, e, .15)], 3, .0036); } }
      }
    }
    const out = [...up, ...flip(up).reverse().slice(1, -1)], xs = out.map(p => p[0]), ys = out.map(p => p[1]); return { out, up, veins, stalk: q.stalk, box: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] };
  })());
  /* the zigzag line begins at the side vein that is nearer to its first corner */
  const j0 = (C, A, B) => { const a = along(A, .04), b = along(B, .04); return dist(a, C[0]) < dist(b, C[0]) ? a : b; };
  V.inside = (kind, x, y) => { const P = V.get(kind).out; let s = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) s = !s; return s; };

  /* ---------- painting ---------- */
  V.paint = (g, kind, o) => {
    const q = V.get(kind), c = Math.cos(o.turn || 0), n = Math.sin(o.turn || 0), X = p => o.x + (p[0] * c - p[1] * n) * o.s, Y = p => o.y - (p[0] * n + p[1] * c) * o.s * (o.sy || 1), wide = o.wide || 1; g.lineCap = g.lineJoin = 'round';
    const path = P => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(p), Y(p)) : g.moveTo(X(p), Y(p))); };
    if (o.stalk !== false && q.stalk && (o.fill || o.line)) { g.strokeStyle = o.stem || o.line || o.fill; g.lineWidth = .02 * o.s; path([[-q.stalk, 0], [.02, 0]]); g.stroke(); }
    if (o.fill || o.edge) { path(q.out); g.closePath(); if (o.fill) { g.fillStyle = o.fill; g.fill(); } if (o.edge) { g.strokeStyle = o.edge; g.lineWidth = (o.edgeW || .005) * o.s; g.stroke(); } }
    if (!o.line) return; g.strokeStyle = o.line;
    for (const v of [...q.veins].reverse()) { if (o.plain && v.o > 1 || o.only && v.o > o.only || o.side && v.k && v.k !== o.side) continue; const w = v.w * o.s * wide; if (v.o === 3 || D[kind].t === 'par' && v.o > 1) { g.lineWidth = w; path(v.p); g.stroke(); continue; } const N = 14; for (let i = 0; i < N; i++) { g.lineWidth = w * (1 - .62 * i / N); path([along(v.p, i / N), along(v.p, (i + .5) / N), along(v.p, (i + 1) / N)]); g.stroke(); } } // thick at the start, thin at the end
  };
  const css = c => '#' + ('00000' + c.toString(16)).slice(-6), sheets = {};
  V.sheet = (kind, px = 1024, o = {}) => { const key = [kind, px, JSON.stringify(o)].join(); if (sheets[key]) return sheets[key]; const q = V.get(kind), [x0, x1, y0, y1] = q.box, m = .03, w = x1 - x0 + 2 * m, h = y1 - y0 + 2 * m, s = px / w, c = document.createElement('canvas'); c.width = px; c.height = Math.ceil(h * s); const X = x => (x - x0 + m) * s, Y = y => (y1 + m - y) * s, g = c.getContext('2d'); if (o.back) { g.fillStyle = o.back; g.fillRect(0, 0, c.width, c.height); } V.paint(g, kind, Object.assign({ x: X(0), y: Y(0), s, stalk: false, fill: css(D[kind].col), line: css(LAB.mix(D[kind].col, 0xe8f4b0, .62)) }, o)); return sheets[key] = { c, X, Y, s, w, h, x0: x0 - m, y1: y1 + m }; };

  /* ---------- 3D leaves ---------- */
  /* Strips from the middle vein to the edge. Every point keeps its leaf coordinates for the picture. */
  const blade = (kind, size, o) => {
    const q = V.get(kind), N = o.seg || 44, W = 5, sh = o.sheet, arch = o.arch === undefined ? .12 : o.arch, fold = o.fold === undefined ? .16 : o.fold, P = [], U = [], I = [];
    for (const k of [1, -1]) for (let i = 0; i <= N; i++) { const e = along(q.up, i / N), a = [K.clamp(e[0] > 0 ? e[0] : 0, 0, 1) * .75 + .25 * i / N, 0]; for (let j = 0; j <= W; j++) { const u = j / W, x = a[0] + (e[0] - a[0]) * u, y = k * e[1] * u, z = fold * Math.abs(y) - arch * x * x + (D[kind].wave ? .02 * (o.wave === undefined ? 1 : o.wave) * u * Math.sin(x * 34 + k) : 0); P.push(x * size, z * size, -y * size); if (sh) U.push((x - sh.x0) / sh.w, 1 - (sh.y1 - y) / sh.h); else U.push(x, y); if (i && j) { const n = W + 1, b = (k < 0 ? (N + 1) * n : 0) + i * n + j, L = [b - n - 1, b - 1, b, b - n - 1, b, b - n]; I.push(...(k > 0 ? L : [L[0], L[2], L[1], L[3], L[5], L[4]])); } } }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); return G;
  };
  V.blade = blade;
  V.leaf = (root, kind, size, o = {}) => {
    const g = new T.Group(), q = V.get(kind), look = o.plain ? { plain: true } : {}, px = o.px || 1024; if (o.colour) look.fill = css(o.colour); const sh = V.sheet(kind, px, look), t = new T.CanvasTexture(sh.c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    const m = K.mesh(blade(kind, size, Object.assign({ sheet: sh }, o)), new T.MeshStandardMaterial({ map: t, roughness: .62, envMapIntensity: .5, side: T.DoubleSide })); g.add(m); g.blade = m; if (q.stalk && o.stalk !== 0) g.add(K.mesh(K.tube([[.015 * size, .002, 0], [-q.stalk * .5 * size, .004 * size, 0], [-q.stalk * size, .02 * size, 0]], .0085 * size, 12, 8), M.satin(LAB.mix(D[kind].col, 0xd8e08a, .45)))); root.add(g); return g;
  };
  /* Plants: net kinds have a stem with leaves on both sides, the others a tuft or a stalk with long leaves. Flat green leaves, one colour: cheap. */
  V.plant = (root, kind, pos, h, o = {}) => {
    const g = new T.Group(), b = new K.Batch(), d = D[kind], net = d.t === 'net', green = K.once('veinleaf' + kind, () => new T.MeshStandardMaterial({ color: d.col, roughness: .7, envMapIntensity: .4, side: T.DoubleSide })), stem = M.satin(kind === 'man' || kind === 'pee' ? 0x7a5a3a : kind === 'hib' ? 0x7a6a3c : LAB.mix(d.col, 0xd8d890, .3)), one = (s, arch) => blade(kind, s, { seg: 14, arch, fold: .2, wave: 0 });
    if (net) { b.add(K.cyl(.008 * h + .003, .016 * h + .004, h * .96, 12), stem, [0, h * .48, 0]); const n = o.leaves || 11, L = one(h * (kind === 'man' ? .5 : .36), .35); for (let i = 0; i < n; i++) { const a = i * 2.4 + .5, y = h * (.34 + .62 * i / n), r = .07 * h; b.add(K.cyl(.0035 * h + .0015, .006 * h + .0015, r * 1.5, 6), stem, [r * .6 * Math.cos(a), y, -r * .6 * Math.sin(a)], [0, a, -.9]); b.add(L, green, [r * 1.1 * Math.cos(a), y + r * .45, -r * 1.1 * Math.sin(a)], [0, a, .25 + .5 * i / n]); } }
    else { const tall = kind === 'mai' || kind === 'bam', n = o.leaves || (tall ? 9 : 13); if (tall) { b.add(K.cyl(.012 * h, .02 * h, h * .92, 14), stem, [0, h * .46, 0]); for (let i = 1; i < 6; i++) b.add(new T.TorusGeometry(.019 * h, .004 * h, 6, 16).rotateX(HP), stem, [0, h * .15 * i, 0]); } const L = one(h * (kind === 'mai' ? .62 : kind === 'bam' ? .4 : .85), tall ? .75 : .4); for (let i = 0; i < n; i++) { const a = i * (tall ? Math.PI : 2.4) + .5 * rnd(i, 3) - .25, y = tall ? h * (.2 + .7 * i / n) : 0; b.add(L, green, [tall ? 0 : .03 * h * Math.cos(a), y, tall ? 0 : -.03 * h * Math.sin(a)], [0, a, tall ? .9 : 1.05 + .3 * rnd(i, 5)], [1, 1, 1].map((v, j) => v * (.75 + .3 * rnd(i, 6)))); } }
    b.build(g); g.position.set(...pos); root.add(g); return g;
  };

  /* ---------- water in the veins ---------- */
  /* The upper half (y > 0) of the leaf is complete. The lower half has only the middle vein and the lines [[x, y] ...] that somebody drew there. Water enters at the base and runs along every vein that touches a vein with water. A field of the leaf gets water when a wet vein is near.
     → { cells: [[x, y, time or -1]], lines: [{ ok: gets water, t: [time at each point] }], dry: number of dry patches, spots: [[x, y] middle of each patch], loops: closed fields made by the lines, meet: places where the lines of a parallel leaf touch, tmax } */
  V.STEP = .02; V.TOUCH = .024; V.REACH = { net: .052, par: .027 };
  const grid = {}, cells = kind => grid[kind] || (grid[kind] = (() => { const L = [], [x0, x1, y0] = V.get(kind).box; for (let y = -V.STEP / 2; y > y0; y -= V.STEP) for (let x = x0 + V.STEP / 2; x < x1; x += V.STEP) if (V.inside(kind, x, y)) L.push([+x.toFixed(4), +y.toFixed(4)]); return L; })());
  V.dense = P => { const L = [P[0]]; for (let i = 1; i < P.length; i++) { const n = Math.max(1, Math.ceil(dist(P[i], P[i - 1]) / .012)); for (let k = 1; k <= n; k++) L.push(mix(P[i - 1], P[i], k / n)); } return L; };
  V.flow = (kind, lines) => {
    const par = D[kind].t === 'par', R = V.REACH[D[kind].t], N = [], mid = V.dense([[0, 0], [.985, 0]]), S = [mid, ...lines.map(V.dense)], at = []; S.forEach((P, k) => { at.push(N.length); P.forEach((p, i) => N.push({ p, k, i, d: 1e9, e: [] })); for (let i = 1; i < P.length; i++) { const a = at[k] + i, l = dist(P[i], P[i - 1]); N[a].e.push([a - 1, l]); N[a - 1].e.push([a, l]); } });
    /* touching lines */
    let meet = 0, links = 0; const root = S.map((_, i) => i), find = i => root[i] === i ? i : (root[i] = find(root[i])); let groups = S.length;
    for (let a = 0; a < S.length; a++) for (let b = a + 1; b < S.length; b++) { let run = 0, hit = 0; const tol = par ? .0125 : V.TOUCH; S[b].forEach((p, j) => { let m = -1, md = tol; S[a].forEach((q, i) => { const d = dist(p, q); if (d < md) { md = d; m = i; } }); if (m >= 0) { N[at[a] + m].e.push([at[b] + j, md]); N[at[b] + j].e.push([at[a] + m, md]); if (!run) { hit++; if (par && p[0] > .11 && p[0] < .8) meet++; } else if (par && run === 1 && p[0] > .11 && p[0] < .8 && S[b][j - 1][0] <= .11) meet++; run = 1; } else run = 0; }); if (hit) { links += hit; const x = find(a), y = find(b); if (x !== y) { root[x] = y; groups--; } } }
    /* shortest way of the water */
    const Q = []; N.forEach((n, i) => { if (n.k === 0 && n.i === 0 || par && n.p[0] < .07) { n.d = Math.max(0, n.p[0]); Q.push(i); } }); while (Q.length) { let b = 0; for (let i = 1; i < Q.length; i++) if (N[Q[i]].d < N[Q[b]].d) b = i; const a = N[Q.splice(b, 1)[0]]; for (const [j, l] of a.e) if (a.d + l < N[j].d - 1e-9) { if (N[j].d > 1e8 || !Q.includes(j)) Q.push(j); N[j].d = a.d + l; } }
    const wet = N.filter(n => n.d < 1e8), C = cells(kind).map(([x, y]) => { let t = 1e9; for (const n of wet) { const d = Math.hypot(n.p[0] - x, n.p[1] - y); if (d < R && n.d + 2 * d < t) t = n.d + 2 * d; } return [x, y, t < 1e8 ? t : -1]; });
    /* dry patches: neighbours without water. Tiny ones do not count and get water. */
    const id = new Map(C.map((c, i) => [Math.round(c[0] / V.STEP * 2) + ',' + Math.round(c[1] / V.STEP * 2), i])), seen = new Set(), spots = [], small = par ? 6 : 9; C.forEach((c, i) => { if (c[2] >= 0 || seen.has(i)) return; const L = [i]; seen.add(i); for (let k = 0; k < L.length; k++) { const X = Math.round(C[L[k]][0] / V.STEP * 2), Y = Math.round(C[L[k]][1] / V.STEP * 2); for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) { const j = id.get((X + a) + ',' + (Y + b)); if (j !== undefined && C[j][2] < 0 && !seen.has(j)) { seen.add(j); L.push(j); } } } if (L.length < small) L.forEach(j => { C[j][2] = 1; }); else { const m = L.reduce((s, j) => [s[0] + C[j][0] / L.length, s[1] + C[j][1] / L.length], [0, 0]), q = L.reduce((b, j) => dist(C[j], m) < dist(C[b], m) ? j : b, L[0]); spots.push([C[q][0], C[q][1], L.length]); } });
    const out = lines.map((_, k) => { const t = S[k + 1].map((_, i) => N[at[k + 1] + i].d); return { p: S[k + 1], t, ok: t.some(v => v < 1e8) }; }); return { cells: C, lines: out, dry: spots.length, spots, loops: links - S.length + groups, meet, tmax: Math.max(1, ...C.map(c => c[2]), ...out.flatMap(l => l.t.filter(v => v < 1e8))) };
  };
  /* What this drawing is worth: 'float' a line without water · 'meet' lines of a parallel leaf touch · 'dry' dry patches · 'noloop' water everywhere, but no net · 'ok' */
  V.judge = (kind, f) => f.lines.some(l => !l.ok) ? 'float' : f.meet ? 'meet' : f.dry ? 'dry' : D[kind].t === 'net' && f.loops < 3 ? 'noloop' : 'ok';
  /* The line of V.hints that helps most now, or null */
  V.help = (kind, lines) => { let b = null, v = -1; const n0 = V.flow(kind, lines), w = f => f.cells.filter(c => c[2] >= 0).length, w0 = w(n0); if (V.judge(kind, n0) === 'ok') return null; for (const h of V.hints(kind)) { if (lines.some(l => dist(l[0], h[0]) < 1e-6 && l.length === h.length)) continue; const f = V.flow(kind, [...lines, h]); if (f.meet > n0.meet || !f.lines[lines.length].ok) continue; const g = w(f) - w0 + (f.loops > n0.loops ? .5 + (w0 / f.cells.length > .97 ? 9 : 0) : 0); if (g > v) { v = g; b = h; } } return v > 0 ? b : null; };
  /* Good lines for the lower half, in the order in which one would draw them */
  V.hints = kind => { const q = D[kind], v = V.get(kind).veins; if (q.t === 'par') { const L = v.filter(e => e.o === 2 && e.k < 0), n = L.length; return (n > 5 ? [1, 3, 5] : n > 4 ? [1, 3] : n > 3 ? [1, 3] : [1]).map(i => L[i].p.filter((_, j) => j % 4 === 0)); } const S = v.filter(e => e.o === 2 && e.k < 0 && Math.abs(e.p[0][1]) < 1e-9).map(e => e.p), L = S.map(p => p.filter((_, i) => i % 3 === 0)); for (let i = 0; i < S.length - 1; i++) for (const u of dist(along(S[i], .7), along(S[i + 1], .7)) > .1 ? [.45, .85] : [.7]) L.push([along(S[i], u), mix(along(S[i], u), along(S[i + 1], u), .5), along(S[i + 1], u)]); return L; };
})();

/* ===== models/seeds that open, and seeds that sprout ===== */
/* Made for lab 30205. Load it with uses: [..., 'vein', 'seeds'].
   SEED UNITS: the seed lies on its flat side, half its length is about 1, x to the right, z to the viewer, y = 0 is the plane between the two halves. Multiply by the size you want.
   LAB.sd.D[kind] = { n: name, t: 'di' (two seed leaves) | 'mo' (one), coat, inn: colours ... }: cha chana, raj rajma, pea, mus mustard | mai maize, whe wheat, ric rice
   LAB.sd.hgt(kind, x, z) → height of the seed above the plane y = 0
   LAB.sd.dome(kind, k, grow) → curved half, k = 1 upper, -1 lower · LAB.sd.face(kind) → flat inner side · LAB.sd.body(root, kind, size) → whole closed seed with its coat
   LAB.sd.open(root, kind) → seed that can be used: put({ peel: 0..1, fold: 0..1, dry: 0..1, away: 0..1 })
   LAB.sd.pair(root, kind, size) → both halves side by side, as they lie after opening
   LAB.sd.cut(root, kind, size) → a grain that is cut lengthwise: food store, one thin seed leaf, baby plant. .at.store / .leaf / .baby = points in seed units
   LAB.sd.rope(root, material, n, s) → bending tube, put(points, u => radius)
   LAB.sd.sprout(root, kind) → young plant from the seed, soil surface at y = 0, put(day 0..10); parts() = [{ k: 'seed' | 'low' | 'top', ok: true for the seed leaves, p: [x, y, z], r: size }], cutaway(on) opens the grain */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, V = LAB.vein, S = LAB.sd = {}, C = {}, once = (k, f) => C[k] || (C[k] = f());
  const D = S.D = {
    cha: { n: 'chana', t: 'di', coat: 0x9a5a2c, dry: 0x7a4220, inn: 0xf2cf72, H: .8, out: a => { const r = .92 + .3 * Math.exp(-((a / .3) ** 2)) - .03 * Math.cos(2 * a); return [r * Math.cos(a), r * Math.sin(a) * .95]; }, baby: [.93, .5], turn: 0 },
    raj: { n: 'rajma', t: 'di', coat: 0x8a2024, dry: 0x6a1418, inn: 0xe8cc92, H: .44, out: a => [.55 * Math.cos(a) + .4 * Math.sin(a) ** 2 - .18, 1.06 * Math.sin(a)], baby: [.3, .3], c: -.12 },
    pea: { n: 'pea', t: 'di', coat: 0x9cc454, dry: 0x86a04a, inn: 0xc4dc74, H: .86, out: a => [.9 * Math.cos(a), .9 * Math.sin(a)], baby: [.8, .42] },
    mus: { n: 'mustard', t: 'di', coat: 0x4a2a14, dry: 0x3a2010, inn: 0xe8d060, H: .86, out: a => [.9 * Math.cos(a), .9 * Math.sin(a)], baby: [.8, .42] },
    mai: { n: 'maize', t: 'mo', coat: 0xf0b428, dry: 0xd89a20, inn: 0xf8d878, H: .36, pts: [[-1, 0], [-.97, .16], [-.8, .27], [-.45, .43], [0, .6], [.36, .66], [.62, .67], [.8, .54], [.88, .3], [.87, 0]] },
    whe: { n: 'wheat', t: 'mo', coat: 0xc88a40, dry: 0xb47830, inn: 0xecd8ae, H: .43, pts: [[-1, 0], [-.94, .16], [-.72, .34], [-.3, .47], [.15, .47], [.6, .36], [.88, .19], [.98, 0]], groove: 1 },
    ric: { n: 'rice', t: 'mo', coat: 0xd0a868, dry: 0xc09a58, inn: 0xeee2c4, H: .3, pts: [[-1, 0], [-.92, .13], [-.66, .27], [-.2, .35], [.25, .34], [.68, .25], [.92, .12], [1, 0]] }
  };
  S.DI = ['cha', 'raj', 'pea', 'mus']; S.MO = ['mai', 'whe', 'ric'];
  /* outline: list of points around the seed; far(k, angle) = distance of the edge from the middle */
  const N = 56, ring = S.ring = k => once('ring' + k, () => { const q = D[k]; if (q.out) return Array.from({ length: N }, (_, i) => q.out((i / N * 2 - 1) * Math.PI)); const up = V.curve(q.pts, 6), all = [...up, ...up.slice(1, -1).reverse().map(p => [p[0], -p[1]])]; return Array.from({ length: N }, (_, i) => { let l = i / N * all.length; const a = all[Math.floor(l)], b = all[(Math.floor(l) + 1) % all.length], f = l % 1; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }); });
  const mid = k => D[k].c || 0, far = (k, a) => { const T0 = once('far' + k, () => { const R = ring(k), c = mid(k), L = new Float32Array(181); for (let i = 0; i <= 180; i++) { const w = (i / 90 - 1) * Math.PI, dx = Math.cos(w), dz = Math.sin(w); let m = .01; for (let j = 0; j < N; j++) { const p = R[j], q = R[(j + 1) % N], ex = q[0] - p[0], ez = q[1] - p[1], dt = dx * ez - dz * ex; if (Math.abs(dt) < 1e-9) continue; const px = p[0] - c, pz = p[1], t = (px * ez - pz * ex) / dt, u = (px * dz - pz * dx) / dt; if (t > 0 && u >= -.001 && u <= 1.001) m = Math.max(m, t); } L[i] = m; } return L; }), x = (a / Math.PI + 1) * 90, i = Math.max(0, Math.min(179, Math.floor(x))); return T0[i] + (T0[i + 1] - T0[i]) * (x - i); };
  const rise = (k, u, z = 1) => u >= 1 ? 0 : D[k].H * Math.sqrt(1 - Math.pow(u, 2.3)) * (D[k].groove ? 1 - .5 * Math.exp(-((z / .055) ** 2)) : 1);
  S.hgt = (k, x, z) => { const dx = x - mid(k), u = Math.hypot(dx, z) / far(k, Math.atan2(z, dx)); return rise(k, u, z); };
  const grid = (k, sg, grow, NR = 14) => { const R = ring(k), c = mid(k), P = [], I = []; for (let j = 0; j <= NR; j++) { const u = Math.sin(j / NR * HP); for (let i = 0; i <= N; i++) { const p = R[i % N], z = p[1] * u; P.push((c + (p[0] - c) * u) * grow, sg * rise(k, u, z) * grow, z * grow); if (i && j) { const b = j * (N + 1) + i, a = b - N - 1; if (sg > 0) I.push(a - 1, a, b - 1, a, b, b - 1); else I.push(a - 1, b - 1, a, a, b - 1, b); } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; };
  /* one normal for the first and the last column, so that no seam is seen */
  const smooth = g => { g.computeVertexNormals(); const n = g.attributes.normal; for (let j = 0; j < n.count; j += N + 1) { const v = [0, 1, 2].map(q => n.array[j * 3 + q] + n.array[(j + N) * 3 + q]), l = Math.hypot(...v) || 1; n.setXYZ(j, v[0] / l, v[1] / l, v[2] / l); n.setXYZ(j + N, v[0] / l, v[1] / l, v[2] / l); } return g; };
  S.dome = (k, sg = 1, grow = 1) => once(['dome', k, sg, grow].join(), () => smooth(grid(k, sg, grow)));
  S.face = k => once('face' + k, () => { const R = ring(k), c = mid(k), P = [c, 0, 0], Q = [0, 1, 0], I = []; for (let i = 0; i <= N; i++) { P.push(...[R[i % N][0], 0, R[i % N][1]]); Q.push(0, 1, 0); if (i) I.push(0, i + 1, i); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); g.setIndex(I); return g; });
  const two = c => once('two' + c, () => new T.MeshStandardMaterial({ color: c, roughness: .62, envMapIntensity: .4, side: T.DoubleSide }));
  /* marks on the outside: the pale spot of rajma, the pale patch and tip of maize */
  const marks = (g, k) => { const m = (geo, c, p, r, s) => { const q = K.mesh(geo, two(c), p, r, false); if (s) q.scale.set(...s); g.add(q); }, b = once('ball', () => new T.SphereGeometry(1, 20, 12)); if (k === 'raj') m(b, 0xf6ecd8, [.36, 0, 0], [0, 0, 0], [.035, .09, .17]); if (k === 'mai') { m(b, 0xf8ecc0, [-.4, .27, 0], [0, 0, .12], [.44, .085, .2]); m(b, 0xe0c890, [-.97, 0, 0], [0, 0, 0], [.09, .13, .15]); } if (k === 'whe') { m(b, 0xe2b878, [-.76, .2, 0], [0, 0, .5], [.17, .06, .17]); for (let i = 0; i < 9; i++) m(once('hair', () => new T.CylinderGeometry(.004, .008, .16, 4).rotateZ(-HP)), 0xe8d0a0, [1.02, .02 * (i % 3 - 1), (i - 4) * .025], [0, -(i - 4) * .1, .15 * (i % 3 - 1)]); } if (k === 'ric') m(b, 0xf2e2b8, [-.8, .06, .12], [0, .3, .3], [.13, .07, .09]); };
  S.body = (root, k, size = 1, dry) => { const g = new T.Group(), m = two(dry ? D[k].dry : D[k].coat); g.add(K.mesh(S.dome(k, 1), m), K.mesh(S.dome(k, -1), m)); marks(g, k); g.scale.setScalar(size); if (root) root.add(g); return g; };
  /* the baby plant between the two halves: a small root and two tiny leaves */
  const baby = (root, k) => { const [x, l] = D[k].baby, g = new T.Group(), m = two(0x8cb83c), b = once('ball', () => new T.SphereGeometry(1, 20, 12)), add = (p, r, s, c) => { const q = K.mesh(b, c || m, p, r); q.scale.set(...s); g.add(q); }; add([x - l * .28, .03, l * .1], [0, .35, 0], [l * .42, .055, .07], two(0xf0f0c0)); add([x - l * .78, .035, l * .34], [0, .9, 0], [l * .28, .04, .065]); add([x - l * .86, .035, l * .06], [0, -.1, 0], [l * .28, .04, .065]); root.add(g); return g; };
  const half = (root, k, sg) => { const g = new T.Group(), m = two(LAB.mix(D[k].inn, 0xc89838, .16)); g.add(K.mesh(S.dome(k, sg, .97), m), K.mesh(S.face(k), two(D[k].inn), [0, 0, 0], sg > 0 ? [Math.PI, 0, 0] : [0, 0, 0])); g.children[1].scale.setScalar(.97); if (sg > 0) g.children[1].scale.z = .97; const e = K.mesh(once('edge' + k, () => { const c = new T.CatmullRomCurve3(ring(k).filter((_, i) => i % 2 === 0).map(p => new T.Vector3(p[0] * .8 + mid(k) * .2, 0, p[1] * .8)), true); return new T.TubeGeometry(c, 60, .009, 5, true); }), two(LAB.mix(D[k].inn, 0x9a7020, .4)), [0, 0, 0], null, false); g.add(e); if (sg < 0) g.add(K.mesh(once('seam' + k, () => new T.TubeGeometry(new T.CatmullRomCurve3(ring(k).filter((_, i) => i % 2 === 0).map(p => new T.Vector3((p[0] - mid(k)) * .972 + mid(k), 0, p[1] * .972)), true), 70, .013, 5, true)), two(LAB.mix(D[k].inn, 0x6a4a10, .62)), null, null, false)); root.add(g); return g; };
  /* where the upper half turns over: the right edge at z = 0 */
  S.edge = k => mid(k) + far(k, 0);
  S.open = (root, k) => {
    const g = new T.Group(), q = D[k], di = q.t === 'di', xh = S.edge(k) + .03, low = new T.Group(), hinge = new T.Group(), skin = new T.Group(); root.add(g); g.add(low, hinge, skin); hinge.position.x = xh; let cm = null, geo = null, base = null, was = '';
    if (di) {
      half(low, k, -1); baby(low, k); const up = half(hinge, k, 1); up.position.x = -xh;
      cm = new T.MeshStandardMaterial({ color: q.coat, roughness: .55, envMapIntensity: .5, side: T.DoubleSide }); geo = grid(k, 1, 1.03, 20); base = geo.attributes.position.array.slice(); smooth(geo); const top = K.mesh(geo, cm); top.frustumCulled = false; skin.add(top); g.shell = K.mesh(S.dome(k, -1, 1.03), cm); skin.add(g.shell); marks(skin, k); g.marks = skin.children.slice(2);
    } else { const b = S.body(low, k); cm = new T.MeshStandardMaterial({ color: q.coat, roughness: .5, envMapIntensity: .5, side: T.DoubleSide }); b.children[0].material = b.children[1].material = cm; }
    const c1 = new T.Color(q.coat), c0 = new T.Color(q.dry);
    /* The front runs from left to right. The skin behind it rolls up like a carpet. */
    const curl = u => { const P = geo.attributes.position, x0 = mid(k) - far(k, Math.PI) * 1.05, x1 = S.edge(k) * 1.0 + .1, xf = x0 + (x1 - x0) * u, r0 = .17; for (let i = 0; i < P.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2], d = xf - x; if (u <= 0 || d <= 0) { P.setXYZ(i, x, y, z); continue; } const lay = .0035, a = (r0 - Math.sqrt(Math.max(1e-4, r0 * r0 - 2 * lay * d))) / lay, rr = r0 - lay * a, yb = S.hgt(k, Math.min(xf, x1 - .1), z) * 1.03; P.setXYZ(i, xf - rr * Math.sin(a), yb + r0 - rr * Math.cos(a), z * (1 - .12 * u)); } P.needsUpdate = true; smooth(geo); };
    g.put = o => {
      const key = [o.peel || 0, o.fold || 0, o.dry || 0, o.away || 0, o.tilt || 0].map(v => v.toFixed(3)).join(); if (key === was) return; was = key; cm.color.copy(c1).lerp(c0, o.dry || 0);
      if (di) { curl(o.peel || 0); const w = o.away || 0; skin.position.set(-.8 * w, -(q.H - .12) * w * (w > .99 ? 1 : w), 1.4 * w); skin.scale.setScalar(1 - .25 * w); skin.rotation.y = -.5 * w; g.shell.visible = (o.peel || 0) < .97; g.marks.forEach(m => { m.visible = (o.peel || 0) < .9; }); hinge.rotation.z = -Math.PI * (o.fold || 0); hinge.visible = low.visible = true; }
      g.tilt = o.tilt || 0; low.rotation.z = -g.tilt; low.position.set(di ? 0 : (1 - Math.cos(g.tilt)) * xh, di ? 0 : Math.sin(g.tilt) * xh, 0);
    };
    g.put({}); return g;
  };
  S.pair = (root, k, size = 1) => { const g = new T.Group(), xh = S.edge(k) + .03, a = new T.Group(), b = new T.Group(); half(a, k, -1); baby(a, k); const u = half(b, k, 1); u.rotation.z = -Math.PI; a.position.x = -xh; b.position.x = xh; g.add(a, b); g.scale.setScalar(size); if (root) root.add(g); return g; };

  /* ---------- a grain, cut lengthwise ---------- */
  const PXC = 512, U = 2.3, X = x => (x / U + .5) * PXC, CUT = { mai: { l: [[-.93, .1], [-.7, .27], [-.3, .3], [.12, .2], [.24, .02], [.02, -.1], [-.4, -.12], [-.8, -.12]], b: [[-.62, .06], [-.3, .09], [-.05, .05]] }, whe: { l: [[-.96, .02], [-.86, .16], [-.66, .24], [-.5, .16], [-.46, -.02], [-.56, -.2], [-.74, -.2], [-.9, -.12]], b: [[-.85, -.02], [-.72, .02], [-.6, .03]] }, ric: { l: [[-.96, .02], [-.88, .1], [-.7, .18], [-.54, .13], [-.5, 0], [-.6, -.14], [-.76, -.14], [-.9, -.09]], b: [[-.86, 0], [-.74, .02], [-.63, .02]] } };
  const css = c => '#' + ('00000' + c.toString(16)).slice(-6);
  S.cutMap = k => once('cut' + k, () => K.canvasTex(PXC, PXC, (c, w, h) => { const line = (L, close) => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(X(p[0]), X(p[1])) : c.moveTo(X(p[0]), X(p[1]))); if (close) c.closePath(); }, q = CUT[k], soft = L => V.curve([...L, L[0]], 8); c.clearRect(0, 0, w, h); c.lineJoin = c.lineCap = 'round'; line(ring(k), 1); c.fillStyle = css(D[k].inn); c.fill(); c.save(); c.clip(); for (let i = 0; i < 260; i++) { c.fillStyle = 'rgba(200,140,40,.16)'; c.beginPath(); c.arc(w * rnd(i, 1), h * rnd(i, 2), 3 + 5 * rnd(i, 3), 0, 7); c.fill(); } line(soft(q.l), 1); c.fillStyle = '#e0408c'; c.fill(); c.strokeStyle = '#8a1450'; c.lineWidth = 4; c.stroke(); line(soft(q.l.map(p => { const m = q.b[1]; return [m[0] + (p[0] - m[0]) * .66, m[1] + (p[1] - m[1]) * .62]; })), 1); c.fillStyle = '#fbf4d8'; c.fill(); c.restore(); c.strokeStyle = css(LAB.mix(D[k].coat, 0x5a3008, .35)); c.lineWidth = 11; line(ring(k), 1); c.stroke(); line(V.curve(q.b, 8)); c.strokeStyle = '#3f8a28'; c.lineWidth = k === 'mai' ? 26 : 17; c.stroke(); }));
  S.cut = (root, k, size = 1) => { const g = new T.Group(), m = K.once('sdcut' + k, () => new T.MeshStandardMaterial({ map: S.cutMap(k), color: 0xe0e0e0, transparent: true, alphaTest: .5, roughness: .8, envMapIntensity: .25 })); g.add(K.mesh(S.dome(k, -1), two(D[k].coat)), K.mesh(new T.PlaneGeometry(U, U).rotateX(-HP), m, [0, .012, 0], null, false)); const q = CUT[k], a = q.l[Math.min(4, q.l.length - 1)]; g.at = { store: [k === 'mai' ? .66 : .5, .02, k === 'mai' ? -.2 : -.08], leaf: k === 'mai' ? [-.42, .02, -.12] : [-.72, .02, -.17], baby: [q.b[1][0], .02, q.b[1][1]] }; g.scale.setScalar(size); if (root) root.add(g); return g; };

  /* ---------- a tube that bends without new geometry (points mostly in the plane of the picture) ---------- */
  S.rope = (root, mat, n = 16, s = 7) => {
    const g = new T.BufferGeometry(), P = new Float32Array((n + 1) * (s + 1) * 3), Q = new Float32Array(P.length), I = []; for (let i = 1; i <= n; i++) for (let j = 1; j <= s; j++) { const b = i * (s + 1) + j, a = b - s - 1; I.push(a - 1, a, b - 1, a, b, b - 1); } g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3)); g.setIndex(I); const m = K.mesh(g, mat); m.frustumCulled = false; root.add(m);
    m.put = (L, rad) => { const cv = new T.CatmullRomCurve3(L.map(p => new T.Vector3(p[0], p[1], p[2] || 0)), false, 'catmullrom', .5), c = new T.Vector3(), t = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), z = new T.Vector3(0, 0, 1); for (let i = 0; i <= n; i++) { const u = i / n, r = rad(u); cv.getPoint(u, c); cv.getTangent(u, t); a.crossVectors(t, z).normalize(); b.crossVectors(t, a).normalize(); for (let j = 0; j <= s; j++) { const w = j / s * 6.2832, x = Math.cos(w), y = Math.sin(w), k = (i * (s + 1) + j) * 3; for (const [e, f] of [[0, 'x'], [1, 'y'], [2, 'z']]) { const d = a[f] * x + b[f] * y; Q[k + e] = d; P[k + e] = c[f] + d * r; } } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; return cv; };
    return m;
  };

  /* ---------- young plants, day 0 to 10 ---------- */
  const E = LAB.ease, heart = () => once('heart', () => { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.12, .12, .55, .3, .52, .72); s.bezierCurveTo(.5, 1.02, .16, 1.06, 0, .8); s.bezierCurveTo(-.16, 1.06, -.5, 1.02, -.52, .72); s.bezierCurveTo(-.55, .3, -.12, .12, 0, 0); return new T.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 14 }).translate(0, 0, -.035); });
  const UP = { raj: { late: 0, H: .13, d: .075, sz: .05, stem: 0xc4d890, leaf: 'pee', L: .12, tilt: .35 }, mus: { late: -.8, H: .13, d: .05, sz: .062, stem: 0xc8dc94, leaf: 'mus', L: .1, tilt: .6 } };
  S.sprout = (root, k) => {
    const g = new T.Group(), rootM = M.satin(0xf6ecd0), RP = []; root.add(g); const rope = (m, n, s) => S.rope(g, m, n, s), q = D[k], d = k === 'mai' ? .085 : k === 'pea' ? .085 : UP[k].d;
    /* roots: one main root with side roots, or a bunch */
    const bunch = q.t === 'mo'; RP.push(rope(rootM, 18, 7)); for (let i = 0; i < (bunch ? 5 : 8); i++) RP.push(rope(rootM, 9, 5));
    const roots = (e, x0, y0) => { const L = .148 * E(e, 0, 6), len = Math.max(.004, L); RP[0].visible = L > .004; RP[0].put([[x0, y0], [x0 + .006, y0 - len * .35], [x0 - .005, y0 - len * .7], [x0 + .004, y0 - len]], u => (bunch ? .0055 : .0085 * (1 - .6 * u)) * Math.min(1, .3 + (1 - u) * 6)); for (let i = 1; i < RP.length; i++) { const s = i % 2 ? 1 : -1; let a, b, c, G; if (bunch) { G = E(e, 2.6 + i * .5, 8 + i * .35); const w = .04 + .024 * i, h = .14 - .012 * i; a = [x0 + s * .006, y0 + .012]; b = [x0 + s * w * .7 * G, y0 - h * .4 * G]; c = [x0 + s * w * G, y0 - h * G]; } else { const f = .12 + .085 * i; G = E(e, 2.5 + f * 4, 6.5 + f * 4) * (L > len * .5 ? 1 : 0); const w = (.075 - .05 * f) * G; a = [x0, y0 - len * f]; b = [x0 + s * w * .6, a[1] - w * .28]; c = [x0 + s * w, a[1] - w * .7]; } RP[i].visible = G > .03; if (RP[i].visible) RP[i].put([a, b, c], u => (bunch ? .0052 : .0036) * Math.min(1, .3 + (1 - u) * 4)); } };
    const leaf = (kind, size, o) => { const a = new T.Group(), b = new T.Group(), l = V.leaf(b, kind, size, Object.assign({ px: 512, seg: 18 }, o)); a.add(b); g.add(a); a.b = b; a.l = l; return a; }, aim = (a, side, tilt, roll, sc, p) => { a.visible = sc > .03; a.position.set(...p); a.rotation.y = side < 0 ? Math.PI : 0; a.b.rotation.z = tilt; a.l.rotation.x = side * roll; a.scale.setScalar(Math.max(.01, sc)); }; let was = '', P = [];
    if (UP[k]) {
      const o = UP[k], stem = rope(M.satin(o.stem), 26, 9), epi = rope(M.satin(LAB.mix(o.stem, 0x7ab04a, .5)), 10, 7), pale = new T.Color(q.inn), green = new T.Color(k === 'raj' ? 0xa2c654 : 0x5cb23a), cm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .6, envMapIntensity: .4, side: T.DoubleSide }), cot = [-1, 1].map(s => { const a = new T.Group(), b = new T.Group(); let m; if (k === 'raj') { m = K.mesh(once('ball', () => new T.SphereGeometry(1, 20, 12)), cm, [0, o.sz * .98, 0]); m.scale.set(o.sz * .3, o.sz, o.sz * .6); } else { m = K.mesh(heart(), cm); m.scale.setScalar(o.sz); } b.add(m); a.add(b); a.b = b; a.s = s; g.add(a); return a; }), coat = K.mesh(k === 'raj' ? S.dome('raj', 1) : S.dome('mus', 1), two(q.coat)), coat2 = K.mesh(k === 'raj' ? S.dome('raj', -1) : S.dome('mus', -1), two(q.coat)), shell = new T.Group(); shell.add(coat, coat2); const sh = k === 'raj' ? .052 : .024; shell.scale.setScalar(sh); g.add(shell); const L = [-1, 1].map(() => leaf(o.leaf, o.L, { arch: .25 }));
      g.put = e0 => { const e = K.clamp(e0 - o.late * Math.min(1, e0 / 2), 0, 10.8), key = e.toFixed(2); if (key === was) return; was = key; roots(e, 0, -d); const up = E(e, 3, 6.6), k0 = 1 - E(e, 5.3, 6.9), k1 = E(e, .4, 1.9) * k0, yA = -d + (o.H + d) * up, c = [k1 * .042, yA - k1 * .03], open = E(e, 6.2, 7.8); stem.visible = up > .02 || k1 > .3; stem.put([[0, -d - .002], [0, -d + (yA + d) * .5], [k1 * .002, yA - k1 * .004 + .002], [k1 * .022, yA + k1 * .012 + .003], [c[0], c[1] + .004]], u => .0088 - .0016 * u);
        const small = k === 'mus' ? .34 + .66 * E(e, 4.5, 8.6) : 1; cot.forEach(a => { a.visible = e > 5.05; a.position.set(c[0], c[1], 0); a.rotation.z = -Math.PI * k0 - a.s * (k === 'raj' ? 1.0 : 1.05) * open - a.s * .06; a.b.rotation.y = a.s * (k === 'raj' ? .75 : 0); a.b.rotation.x = k === 'mus' ? .3 * open : 0; a.scale.setScalar(small); a.b.position.x = 0; }); cm.color.copy(pale).lerp(green, E(e, 5.5, 8.5));
        const f = E(e, 5, 6), dir = -Math.PI * k0, m = sh * (k === 'raj' ? 1 : .8); shell.position.set(c[0] + Math.sin(-dir) * m * (1 - f) + .085 * f, (c[1] + Math.cos(dir) * m) * (1 - f) + .008 * f, .012 * f); shell.rotation.set(k === 'raj' ? HP * (1 - f) : 0, 0, k === 'raj' ? 0 : 0); coat2.visible = f < .5; shell.scale.set(sh, sh * (1 - .4 * f), sh); shell.visible = true;
        const h = .1 * E(e, 7.2, 10), top = [c[0], c[1] + h]; epi.visible = h > .004; if (epi.visible) epi.put([[c[0], c[1]], [c[0] + .003, c[1] + h * .5], top], () => .0052); L.forEach((a, i) => aim(a, i ? 1 : -1, o.tilt + .5 * (1 - E(e, 8, 10)), 1.22, E(e, 7.4, 10), [top[0], top[1] - .003, .004])); P = [{ k: 'low', ok: true, p: [c[0], c[1] + (k0 > .5 ? -.04 : .035), .03], r: .088 }, { k: 'top', ok: false, p: [top[0], top[1] + .045, .05], r: .1, off: e < 8 }]; };
    } else if (k === 'pea') {
      const st = rope(M.satin(0x9ac464), 22, 8), halves = [-1, 1].map(s => { const a = new T.Group(), h = new T.Group(); half(h, 'pea', -1); h.scale.setScalar(.044); h.rotation.z = -s * HP; a.add(h); a.s = s; g.add(a); return a; }), coat = K.mesh(S.dome('pea', 1), two(0xb4c078)), coat2 = K.mesh(S.dome('pea', -1), two(0xb4c078)), sh = new T.Group(); sh.add(coat, coat2); g.add(sh); const L = [0, 1, 2].flatMap(i => [-1, 1].map(s => Object.assign(leaf('tul', .085 - .008 * i, { arch: .2 }), { i, s }))), ten = rope(M.satin(0x8ab854), 16, 5);
      g.put = e => { e = K.clamp(e, 0, 10); const key = e.toFixed(2); if (key === was) return; was = key; roots(e, 0, -d - .036); const o = E(e, 2, 4.5); halves.forEach(a => { a.position.set(a.s * .016 * o, -d + .0, 0); a.rotation.z = -a.s * .38 * o; a.rotation.y = -a.s * .5 * o; }); const c = E(e, 1.8, 3); sh.position.set(0, -d - .012 * c, -.012 * c); sh.scale.set(.046, .046 * (1 - .15 * c), .046); sh.rotation.x = .9 * c; coat.visible = c < .3; const H = .25 * E(e, 2.8, 10) + .0, y0 = -d + .01, yA = y0 + (H + d - .01) * E(e, 2.4, 6.2), h = E(e, 2.2, 3.4) * (1 - E(e, 5.4, 7)); st.visible = e > 2.4; st.put([[0, y0], [0, y0 + (yA - y0) * .5 + .001], [0, yA + .002], [h * .014, yA + h * .012 + .004], [h * .026, yA - h * .012 + .006]], u => .0062 - .002 * u); L.forEach(a => { const f = .4 + .28 * a.i, G = E(e, 5.6 + a.i, 8 + a.i); aim(a, a.s, .32, .95, G, [0, Math.max(.01, yA * f), .004 + .002 * a.i]); }); const t = E(e, 8.5, 10); ten.visible = t > .05; if (ten.visible) ten.put([[0, yA], [.012 * t, yA + .03 * t], [.036 * t, yA + .036 * t], [.034 * t, yA + .014 * t], [.02 * t, yA + .02 * t]], u => .0025); P = [{ k: 'seed', ok: true, p: [0, -d, .05], r: .066 }, { k: 'top', ok: false, p: [0, Math.max(.05, yA * .68), .05], r: .1, off: e < 7 }]; };
    } else {
      const holder = new T.Group(), body = S.body(holder, k), cut = S.cut(holder, k), sh = rope(M.satin(0xb8d878), 16, 8), L = [0, 1, 2].map(i => leaf('mai', [.2, .25, .2][i], { arch: .55, fold: .3, wave: .4 })); holder.scale.setScalar(.055); holder.rotation.set(HP, 0, 0); const spin = new T.Group(); spin.add(holder); spin.rotation.z = HP; g.add(spin); cut.visible = false; const x0 = 0; g.cutaway = on => { cut.visible = on; body.visible = !on; };
      g.put = e => { e = K.clamp(e, 0, 10); const key = e.toFixed(2); if (key === was) return; was = key; roots(e, x0, -d - .05); spin.position.set(0, -d, 0); const H = .1 * E(e, 2.2, 6.4) + .055 * E(e, 6, 10), y0 = -d - .008, yA = y0 + (H - y0) * E(e, 2, 6); sh.visible = e > 2.1; sh.put([[0, y0, .022], [.004, y0 + (yA - y0) * .3 + .001, .024], [.002, y0 + (yA - y0) * .7 + .002, .012], [0, yA + .004, .008]], u => (.0085 - .002 * u) * Math.min(1, .08 + (1 - u) * 5)); L.forEach((a, i) => { const G = E(e, 5.2 + i * 1.1, 8 + i); aim(a, i % 2 ? -1 : 1, 1.32 - .42 * G + .12 * (i === 2 ? 1 : 0), .7, G, [0, Math.max(.0, yA * [.62, .8, .95][i]), .01]); a.l.scale.z = .35 + .65 * G; }); P = [{ k: 'seed', ok: true, p: [0, -d, .05], r: .07 }, { k: 'top', ok: false, p: [0, yA + .075, .05], r: .105, off: e < 6.4 }]; };
    }
    g.parts = () => P.filter(p => !p.off); g.kind = k; if (!g.cutaway) g.cutaway = () => {}; g.put(0); return g;
  };
})();

/* ===== models/seeds that sprout under conditions ===== */
/* Lab 31004. Load after 'stuff', 'point', 'flora', 'fauna', 'alive', 'vein' and 'seeds', before 'touch'.
   LAB.sp.bean(root, size) → rajma seed and young plant, soil surface at y = 0, seed about .085 deep: put({ e: growth 0..10, dark: 0..1 long, thin and pale, swell: 0..1, rot: 0..1 })
   LAB.sp.pot(root, [x, y, z]) → clay pot, cut open in front (cut face at z = 0 of the group). H = height of the soil. soil(0 dry | 1 damp | 2 flooded), bubbles(0..1)
   LAB.sp.box(root, [x, y, z], w, h, d) → dark cardboard box with a black curtain in front: curtain(0 open .. 1 closed)
   LAB.sp.ice(root, [x, y, z], r) → low tub with ice, open to the front · LAB.sp.tool(root, 'can' | 'boxy' | 'icy' | 'dry', size)
   LAB.sp.leafGeo() bean leaf, 1 long, base at the origin, tip to +y, upper side to +z
   LAB.sp.path(points) → { L: length, at(s): [x, y, angle] , cut(s, n): n points of the first part }
   Place 'spsill': inside a room in front of a window, the wooden sill is y = 0 */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, S = LAB.sp = {}, E = LAB.ease, mix = LAB.mix, O3 = [0, 0, 0], once = (k, f) => K.once('sprout' + k, f);
  const own = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .65, envMapIntensity: .4, side: T.DoubleSide }, o));
  S.leafGeo = () => once('leaf', () => { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.16, -.1, .5, .02, .46, .36); s.bezierCurveTo(.42, .66, .14, .82, 0, 1); s.bezierCurveTo(-.14, .82, -.42, .66, -.46, .36); s.bezierCurveTo(-.5, .02, -.16, -.1, 0, 0); const g = new T.ShapeGeometry(s, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, .22 * Math.abs(x) - .16 * y * y); } g.computeVertexNormals(); return g; });
  /* ---------- bean ---------- */
  S.bean = (root, size = 1) => {
    const g = new T.Group(), R = LAB.sd.rope, D = LAB.sd.D.raj, d = .085, sh = .052, rootM = own(0xf6ecd0), stemM = own(0xb4d078), leafM = own(0x58a83a), veinM = own(0xa8d878), cotM = own(0xe8cc92), coatM = own(D.coat, { roughness: .5 }); g.scale.setScalar(size); root.add(g);
    const RP = [R(g, rootM, 18, 7), ...Array.from({ length: 6 }, () => R(g, rootM, 8, 5))], stem = R(g, stemM, 30, 8), epi = R(g, stemM, 10, 7), ball = once('ball', () => new T.SphereGeometry(1, 16, 11));
    const shell = new T.Group(), up = K.mesh(LAB.sd.dome('raj', 1), coatM), lo = K.mesh(LAB.sd.dome('raj', -1), coatM), eye = K.mesh(ball, own(0xf6ecd8), [.36, 0, 0], O3, false); eye.scale.set(.035, .09, .17); shell.add(up, lo, eye); g.add(shell);
    const cot = [-1, 1].map(s => { const a = new T.Group(), b = new T.Group(), m = K.mesh(ball, cotM, [0, .049, 0]); m.scale.set(.015, .05, .03); b.add(m); a.add(b); a.b = b; a.s = s; g.add(a); return a; }), L = [-1, 1].map(s => { const a = new T.Group(), b = new T.Group(); b.add(K.mesh(S.leafGeo(), leafM), K.mesh(once('rib', () => new T.CylinderGeometry(.006, .014, .9, 5).translate(0, .45, -.03).rotateX(-.16)), veinM, [0, 0, .035], null, false)); a.add(b); a.b = b; a.s = s; g.add(a); return a; });
    const C = (a, b, u) => new T.Color(a).lerp(new T.Color(b), u); let was = '';
    g.put = o => {
      const e = K.clamp(o.e || 0, 0, 10), k = o.dark || 0, w = o.swell || 0, rot = o.rot || 0, key = [e, k, w, rot].map(v => v.toFixed(3)).join(); if (key === was) return; was = key;
      const H = .11 * (1 + .77 * k), ep = .062 * (1 + 1.29 * k), th = 1 - .32 * k, lean = .035 * k;
      coatM.color.copy(C(D.coat, 0x4a4438, rot)); stemM.color.copy(C(0xa4cc60, 0xf0e8b8, k)); leafM.color.copy(C(0x4fa034, 0xe4d868, k)); veinM.color.copy(C(0xa8d878, 0xf4eca0, k));
      /* root with side roots */
      const len = Math.max(.004, .135 * E(e, 0, 6)); RP[0].visible = e > .15; RP[0].put([[.012, -d - .012], [.02, -d - .012 - len * .3], [.006, -d - len * .7], [.01, -d - len]], u => .0085 * (1 - .6 * u) * Math.min(1, .3 + (1 - u) * 6)); for (let i = 1; i < RP.length; i++) { const s = i % 2 ? 1 : -1, f = .16 + .1 * i, G = E(e, 3 + f * 4, 7 + f * 3), q = (.085 - .05 * f) * G, y = -d - .01 - len * f; RP[i].visible = G > .05; if (RP[i].visible) RP[i].put([[.012, y], [.012 + s * q * .6, y - q * .28], [.012 + s * q, y - q * .7]], u => .0036 * Math.min(1, .3 + (1 - u) * 4)); }
      /* stem: first a hook, then it stands up */
      const rise = E(e, 2.8, 6.6), k0 = 1 - E(e, 5.3, 7.1) * (1 - .3 * k), k1 = E(e, .9, 2.2) * k0, yA = -d + (H + d) * rise, X = lean * rise, c = [X + k1 * .042, yA - k1 * .03], open = E(e, 6.2, 8) * (1 - .45 * k); stem.visible = rise > .02 || k1 > .3; stem.put([[0, -d - .002], [X * .3, -d + (yA + d) * .5], [X + k1 * .002, yA - k1 * .004 + .002], [X + k1 * .022, yA + k1 * .012 + .003], [c[0], c[1] + .004]], u => (.0092 - .0016 * u) * th);
      cotM.color.copy(C(C(D.inn, 0xa2c654, E(e, 5.5, 8.5) * (1 - k)), 0x6a6050, rot)); cot.forEach(a => { a.visible = e > 5.05; a.position.set(c[0], c[1], 0); a.rotation.z = -Math.PI * k0 - a.s * 1.0 * open - a.s * .06; a.b.rotation.y = a.s * .75; a.scale.setScalar(1 - .35 * E(e, 7.5, 10)); });
      const f = E(e, 5, 6), dir = -Math.PI * k0, big = 1 + .22 * Math.max(w, Math.min(1, e)); shell.position.set((c[0] + Math.sin(-dir) * sh * (1 - f)) * (1 - f) + .09 * f, (e < .9 ? -d - .052 : (c[1] + Math.cos(dir) * sh)) * (1 - f) + .008 * f, .012 * f); shell.rotation.set(HP * (1 - f), 0, 0); lo.visible = eye.visible = f < .5; shell.scale.set(sh * big, sh * big * (1 - .4 * f) * (1 - .35 * rot), sh * big); shell.visible = true;
      const h = ep * E(e, 7.1, 10), top = [c[0] + lean * .5 * E(e, 7.1, 10), c[1] + h]; epi.visible = h > .004; if (epi.visible) epi.put([[c[0], c[1]], [c[0] + .003, c[1] + h * .5], top], () => .0056 * th);
      const G = E(e, 7.3, 10) * (1 - .62 * k); L.forEach(a => { a.visible = G > .03; a.position.set(top[0], top[1] - .003, .004); a.rotation.z = -a.s * (1.05 - .35 * (1 - E(e, 8, 10)) + .35 * k); a.b.rotation.x = -.35; a.scale.setScalar(Math.max(.01, .155 * G)); }); g.top = top[1];
    };
    g.put({}); return g;
  };
  /* ---------- pot, cut open ---------- */
  const soilMap = w => once('soil' + w, () => K.canvasTex(1024, 768, (c, W, H) => {
    const base = ['#b8905c', '#5c3a22', '#33261e'][w], gap = ['#f4e6c8', '#eef4f2', '#3f7fae'][w], A = [['#caa26c', '#a67e4c', '#94703f'], ['#6e4628', '#7a5030', '#4c2e1a'], ['#3e2c20', '#4a3626', '#2c2018']][w]; c.fillStyle = base; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 620; i++) { const x = W * rnd(i, 1), y = H * rnd(i, 2), r = 11 + 22 * rnd(i, 3); c.fillStyle = A[i % 3]; c.beginPath(); c.ellipse(x, y, r, r * (.65 + .3 * rnd(i, 4)), rnd(i, 5) * 3, 0, 7); c.fill(); }
    /* gaps between the crumbs: air in dry and damp soil, water in flooded soil */
    for (let i = 0; i < [230, 150, 170][w]; i++) { const x = W * rnd(i, 11), y = H * rnd(i, 12), r = 4 + 9 * rnd(i, 13); c.fillStyle = gap; c.beginPath(); c.ellipse(x, y, r * 1.35, r * .8, rnd(i, 14) * 3, 0, 7); c.fill(); if (w === 1) { c.strokeStyle = '#6fb4dc'; c.lineWidth = 4; c.stroke(); } }
    for (let i = 0; i < 9; i++) { c.fillStyle = ['#d8c4a0', '#a89a88', '#6a7076'][w]; c.beginPath(); c.ellipse(W * rnd(i, 21), H * (.15 + .8 * rnd(i, 22)), 17, 12, i, 0, 7); c.fill(); }
  }));
  S.pot = (root, pos) => {
    const g = new T.Group(), H = g.H = .215, rT = .2, rB = .135, t = .014, clay = M.matte(0xc06a3c), dk = M.matte(0x9a4c28), at = y => rB + (rT - rB) * y / .25, back = (P, m, sh = true) => { const q = K.mesh(new T.LatheGeometry(P.map(p => new T.Vector2(...p)), 30, HP, Math.PI), m, null, null, sh); g.add(q); return q; }; const two = own(0xc06a3c, { roughness: .92 }); g.position.set(...pos); root.add(g);
    back([[0, .002], [rB, .002], [rT, .25], [rT + .016, .25], [rT + .016, .285], [rT - .004, .285], [rT - .012, .25], [rB - .004, .016], [0, .016]], two);
    const wall = new T.Shape([[-rT - .016, .285], [-rT - .016, .25], [-rT, .25], [-rB, 0], [rB, 0], [rT, .25], [rT + .016, .25], [rT + .016, .285], [rT - .004, .285], [rT - .012, .25], [rB - .006, .016], [-rB + .006, .016], [-rT + .012, .25], [-rT + .004, .285]].map(p => new T.Vector2(...p))); g.add(K.mesh(new T.ShapeGeometry(wall), dk, [0, 0, .002]));
    const a = at(.016) - t * .5, b = at(H) - t * .6, fg = new T.ShapeGeometry(new T.Shape([[-a, .016], [a, .016], [b, H], [-b, H]].map(p => new T.Vector2(...p)))), uv = fg.attributes.uv, fp = fg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, fp.getX(i) / (2 * b) + .5, fp.getY(i) / H); const fm = new T.MeshStandardMaterial({ map: soilMap(0), roughness: .95, envMapIntensity: .2 }), face = new T.Mesh(fg, fm); face.receiveShadow = true; g.add(face); const tm = own(0xb8905c, { roughness: .97 }), top = new T.Mesh(new T.CircleGeometry(b, 30, 0, Math.PI).rotateX(-HP), tm); top.position.y = H; top.receiveShadow = true; g.add(top);
    const wm = new T.MeshPhysicalMaterial({ color: 0x3f9ad8, transparent: true, opacity: .55, roughness: .08, envMapIntensity: 1, depthWrite: false, side: T.DoubleSide }), wt = .052, wa = new T.Group(); wa.add(K.mesh(new T.CircleGeometry(at(.262) - .006, 30, 0, Math.PI).rotateX(-HP), wm, [0, H + wt, 0], null, false), K.mesh(new T.PlaneGeometry(2 * b, wt), wm, [0, H + wt / 2, .001], null, false)); wa.renderOrder = 5; wa.children.forEach(m => { m.renderOrder = 5; }); g.add(wa);
    const bub = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), 22), o = new T.Object3D(); bub.frustumCulled = false; g.add(bub);
    g.soil = w => { if (g.w === w) return; g.w = w; fm.map = soilMap(w); tm.color.setHex([0xb8905c, 0x5c3a22, 0x3a2c22][w]); wa.visible = w === 2; }; g.bubbles = u => { bub.visible = u > 0 && u < 1; if (!bub.visible) return; for (let i = 0; i < 22; i++) { const q = K.clamp(u * 1.9 - rnd(i, 1) * .9, 0, 1), x = (rnd(i, 2) - .5) * .28; o.position.set(x + .006 * Math.sin(q * 20 + i), .04 + .1 * rnd(i, 3) + (H + wt - .04 - .1 * rnd(i, 3)) * q, .012); o.scale.setScalar(q > 0 && q < 1 ? .006 + .005 * rnd(i, 4) : .00001); o.updateMatrix(); bub.setMatrixAt(i, o.matrix); } bub.instanceMatrix.needsUpdate = true; }; g.soil(0); g.bubbles(0); return g;
  };
  S.box = (root, pos, w = .5, h = .72, d = .4) => {
    const g = new T.Group(), b = new K.Batch(), c = M.matte(0xb58a58), i = M.matte(0x1c1a20), t = .012; for (const x of [-1, 1]) b.add(K.box(t, h, d), c, [x * (w / 2 - t / 2), h / 2, 0]).add(K.box(.002, h - t, d - .004), i, [x * (w / 2 - t - .001), h / 2, .001]); b.add(K.box(w, h, t), c, [0, h / 2, -d / 2]).add(K.box(w - 2 * t, h - t, .002), i, [0, h / 2, -d / 2 + t / 2 + .002]).add(K.box(w, t, d), c, [0, h - t / 2, 0]).add(K.box(w - 2 * t, .002, d - .01), i, [0, h - t - .002, 0]).add(K.box(.05, .002, d + .002), M.matte(0xd8c09a), [0, h + .001, 0]); b.build(g);
    const cur = K.mesh(new T.PlaneGeometry(w - .002, 1).translate(0, -.5, 0), own(0x26242c, { roughness: .95 }), [0, h - .002, d / 2 + .001], null, false), rod = K.mesh(K.cyl(.011, .011, w + .03, 10).rotateZ(HP), M.matte(0x3a3640), [0, h - .008, d / 2 + .006]); g.add(cur, rod); g.curtain = u => { cur.visible = u > .01; cur.scale.y = Math.max(.01, u * (h - .004)); }; g.curtain(0); g.position.set(...pos); root.add(g); return g;
  };
  const cubes = (b, P, s) => P.forEach(([x, y, z], i) => b.add(K.rbox(s, s * .8, s, s * .2, 1), i % 3 ? M.satin(0xd4ecf8) : M.satin(0xf4fbff), [x, y, z], [rnd(i, 1), rnd(i, 2) * 3, rnd(i, 3)]));
  S.ice = (root, pos, r = .25) => { const g = new T.Group(), b = new K.Batch(), P = []; b.add(new T.LatheGeometry([[r - .03, .004], [r, .05], [r + .01, .05], [r - .018, 0]].map(p => new T.Vector2(...p)), 40), once('tub', () => own(0x2f78b8)), O3); b.add(K.cyl(r - .03, r - .03, .006, 40), M.satin(0x2f78b8), [0, .004, 0]); for (let i = 0; i < 30; i++) { const a = -.55 + 4.25 * i / 29, q = r - .035 - .012 * (i % 3); P.push([Math.cos(a) * q, .04 + .026 * (i % 2), -Math.sin(a) * q]); } for (let i = 0; i < 7; i++) P.push([(i - 3) * .052, .018, .17 - .012 * Math.abs(i - 3)]); cubes(b, P, .042); b.build(g); g.position.set(...pos); root.add(g); return g; };
  const TOOL = {
    can(b) { const c = M.satin(0x2f8fd0), d = M.satin(0x1c5f94); b.add(K.lathe([[0, 0], [.3, 0], [.32, .04], [.28, .5], [.24, .52], [.24, .46], [0, .46]], 26), c).add(new T.CircleGeometry(.24, 24).rotateX(-HP), M.satin(0x9ad8f4), [0, .47, 0]).add(K.tube([[-.27, .12, 0], [-.45, .24, 0], [-.6, .5, 0]], .035, 14, 8), c).add(K.cyl(.085, .04, .09, 16), d, [-.63, .55, 0], [0, 0, .5]).add(K.tube([[.26, .1, 0], [.48, .18, 0], [.46, .46, 0], [.24, .47, 0]], .028, 16, 8), d).add(K.cyl(.302, .318, .05, 26), d, [0, .05, 0]); },
    boxy(b) { const c = M.matte(0xb58a58); b.add(K.box(.62, .74, .5), c, [0, .37, 0]).add(K.box(.08, .745, .505), M.matte(0xd8c09a), [0, .37, 0]).add(K.box(.44, .5, .01), M.matte(0x26242c), [0, .33, .252]); },
    icy(b) { b.add(K.lathe([[0, 0], [.26, 0], [.42, .28], [.45, .3], [.4, .3], [.3, .1], [0, .1]], 26), M.satin(0x2f78b8)); const P = []; for (let i = 0; i < 17; i++) { const r = .3 * Math.sqrt(i / 17); P.push([r * Math.cos(i * 2.4), .3 + .16 * (1 - r * 3), r * Math.sin(i * 2.4)]); } cubes(b, P, .17); },
    dry(b) { b.add(K.lathe([[0, 0], [.26, 0], [.42, .26], [.45, .28], [.4, .28], [.3, .1], [0, .1]], 26), M.matte(0xc06a3c)).add(new T.SphereGeometry(.4, 20, 8, 0, 6.3, 0, HP), M.matte(0xc8a06c), [0, .24, 0], O3, [1, .6, 1]); for (let i = 0; i < 16; i++) { const r = .33 * Math.sqrt(i / 16); b.add(new T.IcosahedronGeometry(.045, 0), M.matte(i % 2 ? 0xa67e4c : 0xdab888), [r * Math.cos(i * 2.4), .25 + .23 * Math.sqrt(1 - (r / .42) ** 2), r * Math.sin(i * 2.4)]); } }
  };
  S.tool = (root, k, size = .2) => { const g = new T.Group(), b = new K.Batch(); TOOL[k](b); b.build(g); g.scale.setScalar(size); root.add(g); return g; };
  /* ---------- a way made of points ---------- */
  S.path = P => { const D = [0]; for (let i = 1; i < P.length; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const L = D[D.length - 1], at = s => { s = Math.max(0, Math.min(L, s)); let a = 1, b = P.length - 1; while (a < b) { const m = (a + b) >> 1; if (D[m] < s) a = m + 1; else b = m; } const u = (s - D[a - 1]) / Math.max(1e-9, D[a] - D[a - 1]), p = P[a - 1], q = P[a]; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, Math.atan2(q[1] - p[1], q[0] - p[0])]; }; return { L, at, cut: (s, n) => Array.from({ length: n + 1 }, (_, i) => at(s * i / n)) }; };
  /* ---------- window sill ---------- */
  const sill = span => {
    const Q = LAB.engine.stage(span), root = Q.root, g = new T.Group(), b = new K.Batch(); root.add(g); const B = { scene: Q.scene, root, s0: { root }, g, b, S: Q, cam: { dir: [0, .12, 1] } }; Q.scene.fog = null; Q.scene.background = new T.Color(0xcfe6f4); Q.scene.traverse(e => { if (e.isHemisphereLight) { e.color.setHex(0xe8f0fa); e.groundColor.setHex(0x9a8468); e.intensity = .75; } if (e.isDirectionalLight) { if (e.castShadow) { e.color.setHex(0xfff0d8); e.intensity = .95; } else e.intensity = .25; } });
    /* garden behind the glass: one painted picture */
    const pic = K.canvasTex(1024, 640, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h * .7); q.addColorStop(0, '#7cbcec'); q.addColorStop(1, '#dff0f8'); c.fillStyle = q; c.fillRect(0, 0, w, h); const hill = (y, a, col, k) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, y + a * Math.sin(x * .006 + k) + a * .5 * Math.sin(x * .015 + 2 * k)); c.lineTo(w, h); c.fill(); }; hill(h * .55, 26, '#a8cca0', 1); hill(h * .64, 18, '#86b86c', 4); hill(h * .8, 8, '#c8a878', 2); for (let i = 0; i < 26; i++) { const x = w * (i + .5 * rnd(i, 1)) / 26, y = h * (.6 + .1 * rnd(i, 2)), r = 26 + 34 * rnd(i, 3); c.fillStyle = '#7a5a3c'; c.fillRect(x - 4, y, 8, r * 1.5); for (let j = 0; j < 8; j++) { c.fillStyle = ['#5f9a4a', '#6fae54', '#548c42'][j % 3]; c.beginPath(); c.arc(x + r * .6 * Math.cos(j * 2.4), y + r * .45 * Math.sin(j * 2.4), r * .55, 0, 7); c.fill(); } } });
    const view = new T.Mesh(new T.PlaneGeometry(3.4, 2.1), new T.MeshBasicMaterial({ map: pic })); view.position.set(0, .55, -1.3); root.add(view);
    const wall = M.matte(0xe8d4b0), wood = M.satin(0x7a4a26), top = M.satin(0x9a6434); for (const x of [-1, 1]) b.add(K.box(1.6, 2.6, .1), wall, [x * 1.66, .4, -.42]); b.add(K.box(5, .9, .1), wall, [0, -.47, -.42]).add(K.box(5, .8, .1), wall, [0, 1.5, -.42]); for (const x of [-.84, .84]) b.add(K.rbox(.05, 1.14, .06, .008, 1), wood, [x, .54, -.4]); for (const y of [.005, 1.1]) b.add(K.rbox(1.74, .05, .06, .008, 1), wood, [0, y, -.4]); b.add(K.rbox(2.5, .05, .62, .012, 1), top, [0, -.026, -.08]).add(K.rbox(2.4, .07, .05, .01, 1), wood, [0, -.085, .2]);
    for (const k of [-1, 1]) for (let i = 0; i < 5; i++) b.add(K.cyl(.035, .042, 1.3, 10), M.cloth(i % 2 ? 0xe08a3c : 0xf0a050), [k * (.93 + .06 * i), .5, -.33 - .012 * (i % 2)]); return B;
  };
  const old = LAB.where; LAB.where = (name, span, ...a) => name === 'spsill' ? (LAB.bright = true, sill(span)) : old(name, span, ...a);
})();

/* ===== hands-on: touch the 3D scene ===== */
/* A sim with a `touch` object can be used with finger or mouse on the picture:
   touch = { y: height of the plane, grab(p) → true to take hold (the camera then stays still), move(p), up(moved), tap(p) = short press beside the object }. p = point in the scene. */
(function () {
  const T = THREE, ray = new T.Raycaster(), v = new T.Vector2(), pl = new T.Plane(), app = () => LAB.app, sim = () => app() && app().sim;
  let held = null, press = null;
  const at = e => { const s = sim(), r = document.getElementById('gl').getBoundingClientRect(), p = new T.Vector3(); v.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(v, LAB.engine.controls.object); pl.set(new T.Vector3(0, 1, 0), -(s.touch.y || 0)); return ray.ray.intersectPlane(pl, p) ? p : null; };
  const show = () => { sim().sync(); LAB.engine.dirty = true; app().syncUI(); }, manual = () => { if (app().mode === 'auto') document.getElementById('mManual').click(); };
  const on = e => e.target && e.target.id === 'gl' && sim() && sim().touch;
  document.addEventListener('pointerdown', e => {
    if (!on(e) || e.button) return; if (press || held) { press = null; return; } const s = sim(), p = at(e); if (!p) return;
    if (s.touch.grab && s.touch.grab(p, true)) { manual(); s.touch.grab(p); held = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false }; e.stopPropagation(); e.preventDefault(); show(); } else press = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp };
  }, true);
  document.addEventListener('touchstart', e => { if (held && on(e)) { e.stopPropagation(); e.preventDefault(); } }, { capture: true, passive: false });
  document.addEventListener('pointermove', e => {
    if (held && e.pointerId === held.id) { if (Math.hypot(e.clientX - held.x, e.clientY - held.y) > 4) held.moved = true; const p = held.moved && at(e); if (p) { sim().touch.move(p); show(); } return; }
    if (e.pointerType === 'mouse' && !e.buttons && on(e)) { const p = at(e), s = sim(); e.target.style.cursor = p && s.touch.grab && s.touch.grab(p, true) ? 'grab' : s.touch.tap ? 'pointer' : ''; } else if (e.target && e.target.id === 'gl' && !on(e)) e.target.style.cursor = '';
  }, true);
  document.addEventListener('pointerup', e => {
    if (held && e.pointerId === held.id) { const m = held.moved; held = null; sim().touch.up(m); show(); return; }
    if (press && e.pointerId === press.id) { const q = press; press = null; if (Math.hypot(e.clientX - q.x, e.clientY - q.y) < 8 && e.timeStamp - q.t < 600 && on(e) && sim().touch.tap) { const p = at(e); if (p) { manual(); sim().touch.tap(p); show(); } } }
  }, true);
  document.addEventListener('pointercancel', () => { if (held) { held = null; sim().touch.up(false); show(); } press = null; }, true);
})();

/* ===== tabs/1-a-fair-test ===== */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, T = THREE, S = LAB.sp, V = LAB.lv, rnd = LAB.rnd, PX = [-.4, .4], PZ = -.16, PS = 1.22, TZ = .29, TX = i => -.54 + .36 * i, SIZE = .84, cap = t => t[0].toUpperCase() + t.slice(1);
  const TOOLS = ['can', 'boxy', 'icy', 'dry'], TN = { can: 'water', boxy: 'dark box', icy: 'ice', dry: 'dry soil' }, TS = { can: .17, boxy: .17, icy: .2, dry: .2 };
  const Q = { w: 'water', a: 'air', c: 'warmth', l: 'light' }, SOIL = ['dry', 'damp', 'flooded'], say = p => `${SOIL[p.w]}, ${p.c ? 'cold' : 'warm'}, ${p.d ? 'dark' : 'light'}`;
  /* One pot: w 0 dry, 1 damp, 2 flooded · d dark · c cold. What is missing for the seed? Light is never missing. */
  const lacks = p => [p.w === 0 ? 'water' : '', p.w === 2 ? 'air' : '', p.c ? 'warmth' : ''].filter(x => x), sprouts = p => !lacks(p).length, END = p => sprouts(p) ? 'sprouted' : p.w === 2 ? 'rotted' : p.w === 0 ? 'still a dry seed' : 'hardly changed';
  const differ = (a, b) => [a.w !== b.w ? 'water' : '', a.c !== b.c ? 'warmth' : '', a.d !== b.d ? 'light' : ''].filter(x => x);
  /* Which question do these two pots answer? '' = none */
  const kind = (a, b) => { const d = differ(a, b); if (d.length !== 1) return ''; return d[0] === 'light' ? 'l' : d[0] === 'warmth' ? 'c' : a.w && b.w ? 'a' : a.w === 1 || b.w === 1 ? 'w' : 'x'; };
  const list = L => L.length < 2 ? L[0] : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
  const judge = (q, a, b, g) => {
    const d = differ(a, b), k = kind(a, b), no = (h, t) => ({ ok: false, v: ['equation', h, t] });
    if (!d.length) return no('Both pots are the same', 'There is nothing to compare. Change one thing in one pot.');
    if (d.length > 1) return no('This test is not fair', `${cap(list(d))} are different in the two pots. So you cannot tell which one matters. Change only one thing.`);
    if (k === 'x') return no('No seed sprouted', 'One pot has no water, the other one has no air. Water the dry pot once.' + (a.c ? ' Take the ice away, too.' : ''));
    const c = [k !== 'w' && k !== 'a' && a.w === 0 ? 'dry' : '', k !== 'w' && k !== 'a' && a.w === 2 ? 'flooded' : '', k !== 'c' && a.c ? 'cold' : ''].filter(x => x);
    if (c.length) return no('No seed sprouted', `Both pots are ${list(c)}, so you learn nothing about ${Q[k]}. ${c[0] === 'dry' ? 'Water both pots once.' : c[0] === 'flooded' ? 'Give both dry soil. Then water them once.' : 'Use the ice again on both pots to take it away.'}${c.length > 1 ? ' Take the ice away, too.' : ''}`);
    if (k !== q) return no(`A fair test, but about ${Q[k]}`, k === 'a' ? `Flooded soil has no air. Press “Air” as your question, or test ${Q[q]}.` : k === 'w' && q === 'a' ? 'There is air in dry and in damp soil. Water the dry pot twice: then it is flooded.' : `Only the ${Q[k]} is different. Press “${cap(Q[k])}” as your question, or test ${Q[q]}.`);
    const t = { w: ['Yes: a bean seed needs water', 'Only the seed in damp soil sprouted. The dry seed still rests.'], a: ['Yes: a bean seed needs air', 'Too much water drove the air out of the soil, and the seed rotted.'], c: ['Yes: a bean seed needs warmth', 'In the cold almost nothing happened, even with water and air.'], l: ['No: a bean seed needs no light', 'Both sprouted! But in the dark the plant is long, thin and pale. Now it needs light.'] }[q];
    return { ok: true, v: ['equation rest', t[0], t[1] + (g ? (g === 'y') === (q !== 'l') ? ' Your guess was right!' : ' Did you expect that?' : '')] };
  };
  const use = (p, k) => k === 'can' ? { ...p, w: Math.min(2, p.w + 1) } : k === 'dry' ? { ...p, w: 0 } : k === 'boxy' ? { ...p, d: p.d ? 0 : 1 } : { ...p, c: p.c ? 0 : 1 };
  const told = (k, i, a, b) => k === 'can' ? a.w === 0 ? [`Pot ${i + 1}: the soil is damp`, 'There is water now, and air between the crumbs of soil.'] : a.w === 1 ? [`Pot ${i + 1}: the soil is flooded`, 'Bubbles! The water drives the air out of the soil.'] : [`Pot ${i + 1} is full of water`, 'To start again, use the dry soil on this pot.'] : k === 'dry' ? a.w ? [`Pot ${i + 1}: fresh, dry soil`, 'Water it once and it is damp.'] : [`Pot ${i + 1} is dry already`, 'Use the water to make it damp.'] : k === 'boxy' ? b.d ? [`Pot ${i + 1} is in the dark`, 'Use the box again on this pot to take it off.'] : [`Pot ${i + 1} is in the light again`, 'The box is off.'] : b.c ? [`Pot ${i + 1} is cold: about 5 °C`, 'Use the ice again on this pot to take it away.'] : [`Pot ${i + 1} is warm again`, 'The ice is gone.'];
  const DRY = () => [{ w: 0, d: 0, c: 0 }, { w: 0, d: 0, c: 0 }], DEMO = { 1: { q: 'l', T: [[.5, 'can', 0], [2, 'boxy', 1]], go: 3.8 }, 2: { q: 'l', T: [[.5, 'can', 0], [1.9, 'can', 1], [3.3, 'boxy', 1]], go: 5 } }, RUN = 5.6, FX = 1.25;
  LAB.act({
    nav: 'A fair test', title: 'What wakes up a seed?', startLabel: 'Check', hold: 3.6, keep: 6, cam: { target: [0, .245, 0], dir: [0, .32, 1], w: 1.56, wNarrow: 1.43, h: .99 },
    explain: 'A seed starts to grow: it sprouts, or germinates. What does a bean seed need for that? Set up two pots. In a fair test only ONE thing is different.',
    params: [{ key: 'q', type: 'choice', label: 'Does a bean seed need ...?', def: 'w', options: P(['w', 'Water'], ['a', 'Air'], ['c', 'Warmth'], ['l', 'Light']) }, { key: 'g', type: 'choice', label: 'My guess', def: '', options: P(['y', 'Needs it'], ['n', 'Does not']) }, { key: 'i', type: 'choice', label: 'Work on', def: 1, options: P([1, 'Pot 1'], [2, 'Pot 2']) }, { key: 'k', type: 'pad', label: 'Drag things onto a pot, or press', options: P(['can', 'Water it'], ['boxy', 'Dark box'], ['icy', 'Ice'], ['dry', 'Dry soil']) }],
    reads: [{ k: 'a', label: 'Pot 1', c: 'amber' }, { k: 'b', label: 'Pot 2', c: 'cyan' }, { k: 'd', label: 'Different', c: 'net' }, { k: 'n', label: 'Questions answered' }], table: true,
    steps: ['Choose a question and guess.', 'Drag water, box, ice or dry soil onto the pots.', 'Change only one thing. To take the air away, water a pot twice.', 'Press Check: ten days go by. Answer all four questions!'],
    remember: ['To sprout, a seed needs water, air and warmth.', 'Most seeds need no light to sprout.', 'The young plant needs light to make its food.', 'Fair test: change only one thing.'],
    auto: [{ set: { d: 1, q: 'l' }, say: 'Two things are different. Is this fair?' }, { set: { d: 2, q: 'l' }, say: 'Only the light is different: a fair test.' }],
    note: 'Pots are cut open. Seeds are drawn larger. Warm: about 25 °C.', start: { d: '', q: 'w', g: '', i: 1 },
    make(s, { root, b, Y }) {
      const pot = PX.map(x => { const g = S.pot(root, [x, .004, PZ]); g.scale.setScalar(PS); return g; }), bean = pot.map(p => { const g = S.bean(p, SIZE); g.position.set(0, p.H, .008); return g; }), box = PX.map(x => S.box(root, [x, .002, PZ - .02], .57, .74, .52)), ice = PX.map(x => S.ice(root, [x, .0, PZ], .3)), tool = {}; for (const k of TOOLS) tool[k] = S.tool(root, k, TS[k]);
      b.add(K.rbox(1.5, .006, .24, .003, 1), M.cloth(0x3a6f8c), [0, .002, TZ + .02]); const tn = TOOLS.map((k, i) => { const p = V.plate(root, [TX(i), .026, TZ + .155], .31, .068, 400); p.rotation.x = -.35; p.put(TN[k], '#fff6e4', '#26303a'); return p; }), st = PX.map(x => { const p = V.plate(root, [x > 0 ? .36 : -.36, .062, TZ + .03], .17, .062, 260); p.rotation.x = -.35; return p; }), cal = V.plate(root, [0, .5, PZ - .05], .2, .085, 300);
      b.add(K.cyl(.008, .008, .47, 10), M.satin(0x6a4428), [0, .235, PZ - .06]).add(K.cyl(.05, .055, .012, 24), M.satin(0x6a4428), [0, .006, PZ - .06]);
      const dm = [0x6fc4f4, 0xcaa26c].map(c => new T.MeshBasicMaterial({ color: c, toneMapped: false })), drop = new T.InstancedMesh(new T.SphereGeometry(1, 7, 5), dm[0], 26), o3 = new T.Object3D(); drop.frustumCulled = false; root.add(drop);
      let pt = DRY(), msg = null, held = '', hp = [0, 0], fx = null, was, first = true, got = new Set(), ui = 0; const o = {};
      const auto = () => !!(s.P && s.P.d), dm0 = () => DEMO[s.P.d], change = () => { LAB.app.playing = false; msg = null; s.nudge = false; if (s.t || s.done) s.reset(); };
      const state = () => { if (!auto()) return { pt, fx, day: s.done ? 99 : s.t }; const t = s.done ? 99 : s.t, D = dm0(); let p = DRY(), f = null; for (const [a, k, i] of D.T) if (t >= a) { f = t < a + FX ? { k, i, u: (t - a) / FX, a: p[i] } : null; if (t >= a + FX * .4) { p = p.slice(); p[i] = use(p[i], k); } } return { pt: p, fx: f, day: t < D.go ? 0 : t - D.go }; };
      const apply = (k, i) => { change(); first = false; const a = pt[i], n = use(a, k); pt = pt.map((p, j) => j === i ? n : p); s.P.i = i + 1; msg = told(k, i, a, n); fx = { k, i, u: 0, a }; };
      const day = t => 10 * LAB.ease(t, .7, 4.5), close = t => t <= 0 ? 0 : LAB.ease(t, 0, .6) * (1 - LAB.ease(t, 4.7, 5.5)), home = k => [TX(TOOLS.indexOf(k)), .006, TZ];
      const pm = i => [[PX[i], .14, PZ], [PX[i], .34, PZ], [PX[i], .03, PZ + .27]];
      return {
        tmax: RUN, clock: () => { const d = Math.round(day(state().day)); return s.done ? 'day 10' : s.t && d ? `day ${d}` : auto() ? 'ready' : s.t ? 'day 0' : 'your turn'; },
        fresh() { s.seen = 0; s.nudge = false; msg = null; s.tmax = auto() ? dm0().go + RUN : RUN; if (was !== s.P.d) { was = s.P.d; pt = DRY(); fx = null; } }, clear() { pt = DRY(); fx = null; msg = null; got = new Set(); s.P.g = ''; s.rows.length = 0; }, ready: () => { msg = null; fx = null; return auto() || pt.some(p => p.w || p.d || p.c); },
        after() { if (!auto() && s.done) { const j = judge(s.P.q, ...pt, ''); if (j.ok) { got.add(s.P.q); const q = s.P.q; LAB.once(s, () => [Q[q], q === 'l' ? 'both' : sprouts(pt[0]) ? 'pot 1' : 'pot 2', q === 'l' ? 'not needed' : 'needed']); } } },
        onParam(k) { if (k === 'g') { s.nudge = false; if (s.done) change(); return; } change(); if (k === 'q') s.P.g = ''; }, action(k, v) { apply(v, s.P.i - 1); return 'stop'; },
        ease(dt) { const mv = LAB.moving; LAB.moving = false; if (fx && !auto()) { fx.u += Math.min(.1, dt) / FX; if (fx.u >= 1) fx = null; return true; } return held || mv && (!LAB.app.playing || !!s.done); },
        at: { tool: k => [TX(TOOLS.indexOf(k)), .05, TZ], pot: i => pm(i)[1], judge, sprouts, kind, use, END, pt: () => pt, set: p => { change(); pt = p; }, got: () => got },
        touch: {
          get y() { return LAB.pt.y; },
          grab(p, test) { const i = LAB.pt.nearest(TOOLS.map((k, i) => [TX(i), .055, TZ]).concat(TOOLS.map((k, i) => [TX(i), .026, TZ + .15])), 46); if (i < 0) return false; if (!test && !auto()) { change(); fx = null; held = TOOLS[i % 4]; hp = [TX(i % 4), .01]; } return true; },
          move() { const v = held && LAB.pt.onZ(.14); if (v) hp = [Math.max(-.85, Math.min(.85, v.x)), Math.max(-.06, Math.min(.68, v.y - .05))]; },
          up(moved) { const k = held; held = ''; if (!k) return; if (!moved) { msg = [`Here is the ${TN[k]}`, 'Drag it onto a pot.']; return; } const i = LAB.pt.nearest([...pm(0), ...pm(1)], 92); if (i < 0) { msg = ['Let go on a pot', `Drag the ${TN[k]} onto pot 1 or pot 2.`]; return; } apply(k, i < 3 ? 0 : 1); },
          tap() { const i = LAB.pt.nearest([...pm(0), ...pm(1)], 70); change(); if (i >= 0) { const j = i < 3 ? 0 : 1; s.P.i = j + 1; msg = [`Pot ${j + 1}: ${say(pt[j])}`, 'Drag water, box, ice or dry soil onto it.']; } }
        },
        sync() {
          const q = state(), t = q.day, d = day(t), A = auto(), f = q.fx, J = s.done && !A ? 1 : 0;
          q.pt.forEach((p, i) => {
            const ok = sprouts(p); pot[i].soil(p.w); bean[i].put(ok ? { e: d, dark: p.d ? LAB.ease(d, 3, 7) : 0 } : p.w === 2 ? { e: 0, swell: LAB.ease(d, 0, 3), rot: LAB.ease(d, 2, 9) } : p.w ? { e: 0, swell: LAB.ease(d, 0, 6) * .7 } : { e: 0 });
            const by = LAB.glide(o, 'b' + i, p.d ? 0 : .5, .004); box[i].visible = by < .42; box[i].position.y = .002 + by * .8; box[i].curtain(close(t)); ice[i].visible = !!p.c; st[i].put(`Pot ${i + 1}`, t > 4.6 ? ok ? '#1f8a48' : '#b04a30' : s.P.i === i + 1 && !A ? '#0d2b45' : '#4a5a68', '#ffffff');
            pot[i].bubbles(f && f.k === 'can' && f.i === i && f.a.w === 1 ? (f.u - .3) / .7 : 0);
          });
          cal.put('day ' + Math.round(d), '#fff6e4', '#a02418'); drop.visible = false;
          for (const k of TOOLS) { const m = tool[k], h = home(k); let x = h[0], y = h[1], z = h[2], r = 0; if (held === k) { x = hp[0]; y = hp[1]; z = .2; } else if (f && f.k === k) { const u = f.u, a = A ? LAB.ease(u, 0, .28) * (1 - LAB.ease(u, .78, 1)) : 1 - LAB.ease(u, .74, 1), pour = k === 'can' || k === 'dry', X = PX[f.i] + (pour ? .17 : 0), Y0 = pour ? .41 : .36; x = h[0] + (X - h[0]) * a; y = h[1] + (Y0 - h[1]) * a + .1 * Math.sin(Math.PI * a) * (a < 1 ? 1 : 0); z = h[2] + (.06 - h[2]) * a; const w = LAB.ease(u, .24, .36) * (1 - LAB.ease(u, .66, .78)); if (pour) { r = .62 * w; if (w > .5) { drop.visible = true; drop.material = dm[k === 'can' ? 0 : 1]; for (let i = 0; i < 26; i++) { const v = (u * 5 + rnd(i, 1)) % 1, sx = k === 'can' ? -.135 : -.09; o3.position.set(x + sx - .02 * v + .012 * (rnd(i, 2) - .5), y + .0 + (.27 - y) * v * v, z - .05 + .02 * (rnd(i, 3) - .5)); o3.scale.setScalar(.0075); o3.updateMatrix(); drop.setMatrixAt(i, o3.matrix); } drop.instanceMatrix.needsUpdate = true; } } } m.position.set(x, y, z); m.rotation.z = r; m.rotation.y = k === 'can' ? 0 : 0; }
        },
        read() {
          const q = state(), [a, c] = q.pt, d = differ(a, c), D = s.done, A = auto(), n = got.size; let v;
          if (msg && !s.t) v = ['equation', ...msg]; else if (s.nudge) v = ['equation', 'Set up the pots first', 'Drag the blue can onto a pot. Both seeds are dry now.'];
          else if (D) { const j = judge(s.P.q, a, c, A ? '' : s.P.g); v = j.v; if (j.ok && !A && n === 4) v = ['equation rest', 'All four questions answered!', 'Water, air and warmth wake up a bean seed. It sprouts without light. After that the young plant needs light.']; }
          else if (q.day > 0) v = ['equation', 'Ten days go by ...', 'The soil stays as you made it. Look at the seeds in the cut pots.'];
          else if (A) v = ['equation', 'Does a bean seed need light?', 'Set up the two pots.'];
          else v = ['equation', `Does a bean seed need ${Q[s.P.q]}?`, pt.some(p => p.w || p.d || p.c) ? d.length === 1 ? 'One thing is different. Press Check.' : d.length ? `${d.length} things are different. Is this a fair test?` : 'Both pots are the same. What must be different?' : 'Guess. Then drag things from the front row onto the pots.'];
          return { r: { a: say(a), b: say(c), d: d.length === 0 ? 'nothing' : d.length === 1 ? `only the ${d[0]}` : `${d.length} things`, n: A ? '–' : `${n} of 4` }, verdict: v, table: LAB.rec(s, ['Question', 'Sprouted', 'For sprouting'], 'Answer one') };
        },
        labels: [{ cls: 'amber', text: () => !auto() && first && !held ? 'drag me' : '', at: v => v.set(TX(0), .13, TZ), pr: 5, lift: 2 }, ...[0, 1].map(i => ({ cls: i ? 'cyan' : 'amber', text: () => { const q = state(); return q.day > 5.3 ? END(q.pt[i]) : ''; }, at: v => v.set(PX[i] + (i ? .25 : -.25), .33, PZ + .12), pr: 6, lift: 4 }))]
      };
    }
  });
})();

/* ===== tabs/2-which-way-is-down ===== */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, T = THREE, S = LAB.sp, V = LAB.lv, rnd = LAB.rnd, PI = Math.PI, C = [0, .345, 0], R = .315, MAX = 5, RL = [.034, .052], SL = .046, DS = .002, days = n => n + (n === 1 ? ' day' : ' days'), BX = [.56, .115, .02];
  const norm = a => { a = ((a % 360) + 360) % 360; return a > 180 ? a - 360 : a; }, clock = a => { const h = Math.round((((a % 360) + 360) % 360) / 30) % 12; return h === 0 ? 12 : h; };
  /* The seed lies in a round glass. turn = degrees the glass is turned clockwise. In the glass, "down" then points to −90° + turn.
     Only the tip of root and shoot bends, within about one centimetre. What has grown stays as it is. */
  const grow = (beak, L) => {
    const a0 = beak * PI / 180, st = (x, y, h) => ({ P: [[x, y]], h, m: [0] }), r = st(.042 * Math.cos(a0), .042 * Math.sin(a0), a0), q = st(.034 * Math.cos(a0 + .5), .034 * Math.sin(a0 + .5), a0 + .5);
    const go = (o, goal, len) => { let [x, y] = o.P[o.P.length - 1]; for (let i = 0; i < Math.round(len / DS); i++) { let e = goal - o.h; while (e > PI + 1e-6) e -= 2 * PI; while (e < -PI - 1e-6) e += 2 * PI; o.h += K.clamp(e, -.24, .24); x += DS * Math.cos(o.h); y += DS * Math.sin(o.h); o.P.push([x, y]); } };
    L.forEach((t, i) => { const g = (-90 + t) * PI / 180; go(r, g, RL[i ? 1 : 0]); r.m.push(r.P.length - 1); if (i >= 2) go(q, g + PI, SL); q.m.push(q.P.length - 1); }); return { r, q };
  };
  const SHAPE = { find: 'Turn and watch', corner: 'a corner', hook: 'a hook', step: 'a step' }, TASK = ['find', 'corner', 'hook', 'step'], task = n => n < 4 ? TASK[n] : TASK[1 + Math.floor(rnd(n, 3) * 3)];
  /* Places where the root had to bend because the glass was turned. A turn after day 1 counts too: the short root already bends. */
  const bends = L => { const o = []; for (let i = 1; i < L.length; i++) { const t = norm(L[i] - L[i - 1]); if (Math.abs(t) > 1) o.push(t); } return o; };
  const judge = (k, L, g) => {
    const n = L.length, B = bends(L), full = n >= MAX, sum = Math.abs(B.reduce((a, t) => a + t, 0)), one = B.every(t => t > 0) || B.every(t => t < 0), no = (h, t) => ({ ok: false, v: ['equation', h, t] }), yes = (h, t) => ({ ok: true, v: ['equation rest', h, t] }), again = ' Press New seed and try again.', more = t => full ? again : ' ' + t, q = a => Math.abs(a) >= 60 && Math.abs(a) <= 120, big = B.filter(t => Math.abs(t) >= 60);
    if (k === 'find') return n < 2 ? no('Only the first day', 'The root is just coming out. Wait one more day.') : !B.length ? no('It grew straight down', 'And if you turn the glass?' + more('After the turn, wait a day.')) : !big.length ? no('You turned it only a little', 'Turn the glass by a quarter or more.' + more('Then wait a day.')) : yes('The root turned down again', 'Only its tip bends. Root down, shoot up, however you turn the seed.' + (g ? g === 'd' ? ' Your guess was right!' : ' Did you expect that?' : ''));
    if (n < 3) return no('The root is still too short', `For ${SHAPE[k]} it needs 3 days or more. Wait a day.`);
    if (!B.length) return no('The root is straight', k === 'hook' ? 'For a hook turn the glass upside down.' + more('Then wait a day.') : 'First turn the glass by a quarter.' + more('Then wait a day.'));
    if (k === 'corner') return B.length > 1 ? no('The root has more than one bend', 'A corner has only one bend: turn the glass only once.' + again) : q(B[0]) ? yes('A corner!', 'You turned the glass by about a quarter, and the tip turned down again.') : sum < 60 ? no('This bend is too small', 'Turn the glass by a quarter: the red mark moves on by 3 hours.' + again) : no('This is a hook, not a corner', 'You turned the glass too far. A quarter is enough.' + again);
    if (k === 'hook') return one && sum >= 150 && sum <= 210 ? yes('A hook!', 'Upside down, and the tip still found the way down. The old part stayed as it was.') : one && sum < 150 ? no('This is not yet a hook', full ? 'Turn the glass further next time, upside down.' + again : 'Turn it further the same way, until it is upside down. Then wait a day.') : no('This is not a hook', 'Turn the glass only by half a turn, in one direction.' + again);
    return B.length === 1 ? q(B[0]) ? no('One corner is there', (full ? 'Next time turn the glass back a day earlier.' : 'Now turn the glass back again.') + more('Then wait a day.')) : no(sum < 60 ? 'This bend is too small' : 'This bend is too big', 'For a step turn the glass by a quarter, and then back.' + again) : B.length === 2 && q(B[0]) && q(B[1]) && B[0] * B[1] < 0 ? yes('A step!', 'Down, to the side, and down again. You drew it with a root!') : no('This is not a step', 'A step has two corners: a quarter turn, and then a quarter back.' + again);
  };
  const DEMO = { 1: { b: 0, L: [0, 0, 90, 90], k: 'find' }, 2: { b: 90, L: [0, 0, 180, 180], k: 'hook' } }, DT = 1.5;
  LAB.act({
    nav: 'Which way is down?', title: 'Draw with a root', startLabel: 'Check', hold: 3.4, keep: 6, cam: { target: [.0, .335, 0], dir: [0, .1, 1], w: 1.5, wNarrow: 1.42, h: .86 },
    explain: 'A chana seed, soaked overnight, sits between damp cloth and glass. First the root comes out at its pointed end, later the shoot. You turn the glass while they grow. Where do they go?',
    params: [{ key: 'g', type: 'choice', label: 'I turn the glass. The root then grows ...', def: '', options: P(['s', 'Straight on'], ['d', 'Down again']), show: s => s.now() === 'find' }, { key: 'a', type: 'range', label: 'Turn: red mark at', min: 0, max: 330, step: 30, dec: 0, unit: '', def: 0, fmt: v => clock(v) + ' o’clock' }, { key: 'k', type: 'pad', label: 'Turn the glass, then wait', options: P(['day', 'Wait a day'], ['seed', 'New seed'], ['next', 'Next task']) }],
    reads: [{ k: 'd', label: 'Day', c: 'amber' }, { k: 'r', label: 'The root tip grows', c: 'cyan' }, { k: 's', label: 'The shoot tip grows', c: 'net' }, { k: 't', label: 'Your task' }], table: true,
    steps: ['Press Wait a day two times.', 'Turn the glass by its rim. Wait another day.', 'Press Check. Then press Next task.', 'Draw a corner, a hook and a step with the root!'],
    remember: ['The root comes first.', 'The root grows down, the shoot grows up.', 'It does not matter how the seed lies.', 'Only the young tip bends. Old parts stay as they are.'],
    auto: [{ set: { d: 1 }, say: 'After day 2 the glass is turned by a quarter.' }, { set: { d: 2 }, say: 'And now upside down!' }],
    note: 'A chana seed, drawn much larger. Your drawing turns with the glass.', start: { d: '', g: '', a: 0 },
    make(s, { root, b }) {
      const dish = new T.Group(); dish.position.set(...C); root.add(dish); const q = new K.Batch(), cm = M.cloth(0x12323c); q.add(K.zcyl(R - .006, R - .006, .012, 64), cm, [0, 0, -.022]).add(new T.TorusGeometry(R, .014, 12, 90), M.satin(0xd8a23c), O()).add(new T.TorusGeometry(R, .012, 10, 90), M.satin(0xb8842c), [0, 0, -.022]); for (let i = 1; i < 12; i++) q.add(K.rbox(.01, .03, .012, .003, 1), M.satin(0xfff0d0), [R * Math.sin(i * PI / 6), R * Math.cos(i * PI / 6), .01], [0, 0, -i * PI / 6]); q.build(dish); function O() { return [0, 0, 0]; }
      const mark = K.mesh(K.extrude([[-.034, .05], [0, -.01], [.034, .05]], .02, .003), M.satin(0xd8342e), [0, R + .004, .004]), knob = K.mesh(new T.SphereGeometry(.026, 18, 12), M.satin(0xd8342e), [0, R, .016]); dish.add(mark, knob);
      for (const k of [-1, 1]) b.add(K.rbox(.05, .17, .1, .01, 1), M.satin(0x7a4a26), [k * .2, .07, -.01], [0, 0, k * .3]); b.add(K.rbox(.52, .03, .15, .01, 1), M.satin(0x8c5a2e), [0, .012, -.01]);
      const seed = new T.Group(), body = LAB.sd.body(seed, 'cha', .052); body.rotation.x = PI / 2; dish.add(seed); const gl = K.mesh(new T.CircleGeometry(R - .01, 60), M.glass(0xe8f8ff, .04), [0, 0, .085], null, false); gl.renderOrder = 6; dish.add(gl);
      const rm = new T.MeshStandardMaterial({ color: 0xfaf0d8, roughness: .6, envMapIntensity: .4 }), sm = new T.MeshStandardMaterial({ color: 0x9ccc4c, roughness: .6, envMapIntensity: .4 }), rope = [LAB.sd.rope(dish, rm, 110, 8), LAB.sd.rope(dish, sm, 90, 8)], cap0 = K.mesh(new T.SphereGeometry(.0122, 12, 9), new T.MeshStandardMaterial({ color: 0xe8b850, roughness: .6 }), null, null, false); dish.add(cap0);
      const bud = new T.Group(), lm = new T.MeshStandardMaterial({ color: 0x5cae3a, roughness: .7, side: T.DoubleSide, envMapIntensity: .4 }); for (const [x, y, r, z] of [[0, 0, 0, .045], [.006, -.004, -.75, .036], [-.006, -.004, .75, .036], [.004, -.016, -1.3, .026], [-.004, -.016, 1.3, .026]]) { const m = K.mesh(S.leafGeo(), lm, [x, y, .006], [0, 0, r], false); m.scale.setScalar(z); bud.add(m); } dish.add(bud);
      const card = K.screen(.34, .36, 420); card.position.set(-.57, .2, .0); root.add(card); b.add(K.rbox(.37, .39, .018, .008, 1), M.satin(0x7a4a28), [-.57, .2, -.0115]);
      const cal = K.screen(.24, .2, 360); cal.position.set(BX[0], BX[1] + .02, BX[2] + .051); root.add(cal); b.add(K.rbox(.26, .25, .1, .012, 1), M.satin(0xc8402c), [BX[0], .127, BX[2]]); for (const x of [-.06, .06]) b.add(new T.TorusGeometry(.018, .005, 8, 20), M.steel(), [BX[0] + x, .255, BX[2] + .03], [0, PI / 2, 0]);
      let r = 0, sd = 0, L = [], run = 0, ang = 0, hold = false, a0 = 0, acc = 0, msg = null, was, gd = null, used = { t: false, d: false }, G = null, key = ''; const o = {};
      const auto = () => !!(s.P && s.P.d), me = () => auto() ? DEMO[s.P.d].k : task(r), beak = () => auto() ? DEMO[s.P.d].b : r === 0 && sd === 0 ? 0 : [90, -90, 180, 0][Math.floor(rnd(r * 9 + sd, 5) * 4)], change = () => { LAB.app.playing = false; msg = null; s.nudge = false; if (s.t || s.done) s.reset(); };
      const finish = () => { if (run) run = 0; }, setA = (v, keep) => { ang = v; if (!keep) s.P.a = ((Math.round(v / 30) * 30 % 360) + 360) % 360; }, fresh0 = () => { gd = null; L = []; run = 0; G = null; key = ''; msg = null; };
      const wait = () => { change(); finish(); if (L.length >= MAX) { msg = ['The glass is full', 'Press Check, or take a new seed.']; return; } ang = Math.round(ang / 30) * 30; setA(ang); L = [...L, ang]; if (gd === null && bends(L).length) gd = s.P.g; G = null; run = 1e-6; used.d = true; };
      const st = () => { if (!auto()) return { L, n: L.length, u: run ? run : 1, ang }; const D = DEMO[s.P.d], t = s.done ? 99 : Math.max(0, s.t - .6), i = Math.min(D.L.length, Math.floor(t / DT) + 1), v = t / DT - (i - 1), cur = t / DT >= D.L.length ? { n: D.L.length, u: 1 } : { n: i, u: LAB.ease(v, .45, 1) }; const p = D.L[Math.max(0, i - 2)], c = D.L[i - 1]; return { L: D.L, n: cur.n, u: cur.u, ang: t / DT >= D.L.length ? D.L[D.L.length - 1] : p + (c - p) * LAB.ease(v, 0, .4) }; };
      const model = () => { const q = st(), k = [beak(), q.L.join()].join('|'); if (!G || key !== k) { key = k; G = grow(beak(), q.L); } return G; };
      const zz = i => .012 + .036 * Math.min(1, i * DS / .02);
      const upto = (w, n, u) => { const a = w.m[Math.max(0, n - 1)], e = w.m[n] || 0; return Math.round(a + (e - a) * u); }, thin = (Q, e, k) => { const A = []; for (let i = 0; i < e; i += k) A.push([Q[i][0], Q[i][1], zz(i)]); A.push([Q[e][0], Q[e][1], zz(e)]); return A; };
      return {
        now: me, tmax: 1.4, clock: () => auto() ? days(Math.max(0, st().n - (st().u < .5 ? 1 : 0))) : s.done ? 'checked' : s.t ? 'checking' : `day ${L.length}`,
        fresh() { s.seen = 0; s.nudge = false; msg = null; s.tmax = auto() ? .6 + DT * DEMO[s.P.d].L.length + .5 : 1.4; if (was !== s.P.d) { was = s.P.d; fresh0(); o.a = undefined; if (!was) { ang = 0; } } }, clear() { r = 0; sd = 0; fresh0(); setA(0); s.P.g = ''; s.rows.length = 0; }, ready: () => { finish(); msg = null; return auto() || L.length > 0; },
        after() { if (!auto() && s.done && judge(me(), L, '').ok) { const k = me(); LAB.once(s, () => [k === 'find' ? 'turn and watch' : SHAPE[k], days(L.length), bends(L).length + (bends(L).length === 1 ? ' turn' : ' turns')]); } },
        onParam(k) { if (k === 'g') { s.nudge = false; if (s.done) change(); return; } finish(); change(); if (k === 'a') { ang += norm(s.P.a - ang); used.t = true; } },
        action(k, v) { if (v === 'day') wait(); else { change(); if (v === 'next') { r++; sd = 0; s.P.g = ''; } else sd++; fresh0(); if (v === 'seed') msg = ['A new seed', 'Look where its pointed end is. Turn the glass if you like, then wait a day.']; } return 'stop'; },
        ease(dt) { const mv = LAB.moving; LAB.moving = false; if (run && !auto()) { run = Math.min(1, run + Math.min(.1, dt) / 1.1); if (run >= 1) { run = 0; LAB.app.syncUI(); } return true; } return hold || mv && (!LAB.app.playing || !!s.done); },
        at: { rim: a => [C[0] + R * Math.sin(a * PI / 180), C[1] + R * Math.cos(a * PI / 180), .01], cal: [BX[0], BX[1] + .02, BX[2] + .05], judge, grow, bends, task, L: () => L, ang: () => ang, R, MAX },
        touch: {
          get y() { return LAB.pt.y; },
          grab(p, test) { const v = LAB.pt.onZ(.01), d = v ? Math.hypot(v.x - C[0], v.y - C[1]) : 9; if (d > R + .07) return false; if (!test && !auto()) { finish(); change(); hold = true; a0 = Math.atan2(v.x - C[0], v.y - C[1]); acc = ang; } return true; },
          move() { const v = hold && LAB.pt.onZ(.01); if (!v || Math.hypot(v.x - C[0], v.y - C[1]) < .03) return; const a = Math.atan2(v.x - C[0], v.y - C[1]); let e = a - a0; while (e > PI) e -= 2 * PI; while (e < -PI) e += 2 * PI; a0 = a; acc += e * 180 / PI; ang = acc; s.P.a = ((Math.round(ang / 30) * 30 % 360) + 360) % 360; },
          up(moved) { if (!hold) return; hold = false; if (!moved) { msg = ['The round glass', 'Hold its rim and turn it like a wheel.']; return; } used.t = true; setA(Math.round(acc / 30) * 30); },
          tap() { if (LAB.pt.nearest([[BX[0], BX[1] + .02, BX[2] + .05]], 62) === 0) wait(); else change(); }
        },
        sync() {
          const q = st(), g = model(), a = auto() || hold ? (o.a = q.ang) : LAB.glide(o, 'a', q.ang, .2); dish.rotation.z = -a * PI / 180; const bk = beak() * PI / 180; seed.rotation.z = bk; const sw = q.n ? 1.14 : 1; body.scale.setScalar(.052 * (q.n === 1 ? 1 + .14 * q.u : sw));
          const n = q.n, er = n ? upto(g.r, n, q.u) : 0, es = n ? upto(g.q, n, q.u) : 0; rope[0].visible = cap0.visible = er > 1; if (er > 1) { rope[0].put(thin(g.r.P, er, 3), u => .0145 * (1 - .25 * u)); const e = g.r.P[er]; cap0.position.set(e[0], e[1], zz(er)); }
          rope[1].visible = bud.visible = es > 1; if (es > 1) { rope[1].put(thin(g.q.P, es, 3), () => .012); const e = g.q.P[es], f = g.q.P[es - 1]; bud.position.set(e[0], e[1], zz(es) + .006); bud.rotation.z = Math.atan2(e[1] - f[1], e[0] - f[0]) - PI / 2; bud.scale.setScalar(Math.min(1.5, .6 + es * .014)); }
          const full = !auto() && L.length >= MAX; cal.set([n, full, auto()].join(), (c, W, H) => { c.fillStyle = '#fff8ea'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.fillStyle = '#a02418'; c.font = `800 ${H * .44}px system-ui,sans-serif`; c.fillText('day ' + n, W / 2, H * .46); c.fillStyle = full ? '#8a8a8a' : '#26303a'; c.font = `700 ${H * .22}px system-ui,sans-serif`; c.fillText(full ? 'full' : 'wait a day', W / 2, H * .83); });
          const k = me(); card.set(k, (c, W, H) => { c.fillStyle = '#fff8ea'; c.fillRect(0, 0, W, H); c.textAlign = 'center'; c.fillStyle = '#26303a'; c.font = `800 ${H * .125}px system-ui,sans-serif`; c.fillText(k === 'find' ? 'Turn the glass!' : 'Draw ' + SHAPE[k], W / 2, H * .16); c.lineCap = c.lineJoin = 'round'; c.lineWidth = W * .05; const X = x => W * x, Y = y => H * y; if (k === 'find') { c.strokeStyle = '#c89030'; c.beginPath(); c.arc(X(.5), Y(.6), W * .26, -2.6, 1.2); c.stroke(); c.fillStyle = '#c89030'; c.save(); c.translate(X(.5) + W * .26 * Math.cos(1.25), Y(.6) + W * .26 * Math.sin(1.25)); c.rotate(1.25 + PI / 2); c.beginPath(); c.moveTo(W * .1, 0); c.lineTo(-W * .03, -W * .085); c.lineTo(-W * .03, W * .085); c.fill(); c.restore(); c.font = `800 ${H * .22}px system-ui,sans-serif`; c.fillStyle = '#26303a'; c.fillText('?', X(.5), Y(.68)); return; } const F = { corner: [[.34, .32], [.34, .74], [.74, .74]], hook: [[.36, .36], [.36, .66], [.5, .82], [.64, .66], [.64, .4]], step: [[.28, .3], [.28, .58], [.68, .58], [.68, .86]] }[k]; c.strokeStyle = '#c8a860'; c.beginPath(); if (k === 'hook') { c.moveTo(X(.36), Y(.34)); c.lineTo(X(.36), Y(.66)); c.bezierCurveTo(X(.36), Y(.88), X(.64), Y(.88), X(.64), Y(.66)); c.lineTo(X(.64), Y(.44)); } else F.forEach((p, i) => i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1]))); c.stroke(); c.fillStyle = '#8a4a22'; c.beginPath(); c.arc(X(F[0][0]), Y(F[0][1]), W * .055, 0, 7); c.fill(); });
        },
        read() {
          const q = st(), n = auto() ? q.n - (q.u < .5 ? 1 : 0) : L.length, k = me(), D = s.done, A = auto(), W = L.length ? norm(ang - L[L.length - 1]) : 0; let v;
          if (msg && !s.t) v = ['equation', ...msg]; else if (s.nudge) v = ['equation', 'Nothing has grown yet', 'Tap the calendar or press Wait a day.'];
          else if (A) v = D ? judge(k, DEMO[s.P.d].L, '').v : n > 2 ? ['equation', 'The tip turns down again', 'The old part of the root stays as it was.'] : n > 1 ? ['equation', 'Now the glass is turned', 'Where will the tip of the root go?'] : ['equation', 'First comes the root', 'It comes out at the pointed end and grows down.'];
          else if (D) v = judge(k, L, gd || '').v; else if (s.t) v = ['equation', 'Looking at the root ...', 'How many bends does it have?'];
          else if (!n) v = k === 'find' ? ['equation', 'Which way will the root grow?', 'Guess. Then press Wait a day or tap the calendar.'] : ['equation', `Draw ${SHAPE[k]} with the root`, 'Look at the card on the left. When must you turn the glass, and how far?'];
          else if (W && n < MAX) v = ['equation', Math.abs(W) === 180 ? 'You turned it upside down' : 'You turned the glass', 'Where will the tips grow now? Wait a day.'];
          else v = n === 1 ? ['equation', 'First comes the root', 'It comes out at the pointed end and grows down.'] : n === 3 ? ['equation', 'Now the shoot comes out', 'The root grows down, the shoot grows up.'] : n >= MAX ? ['equation', 'The glass is full', 'Press Check, or take a new seed.'] : bends(L).length && norm(L[n - 1] - L[n - 2]) ? ['equation', 'The tip bends down again', 'The old part of the root stays as it was.'] : ['equation', `Day ${n}: down it goes`, k === 'find' && !bends(L).length ? 'Now turn the glass by its rim and wait a day.' : k === 'find' ? 'Go on turning, or press Check.' : 'Go on. Press Check when your drawing is ready.'];
          return { r: { d: 'day ' + n, r: n && !W ? 'down' : '?', s: n > 2 ? W ? '?' : 'up' : n ? 'not out yet' : '?', t: SHAPE[k].toLowerCase() }, verdict: v, table: LAB.rec(s, ['Task', 'Time', 'Glass turned'], 'Draw one') };
        },
        labels: [{ cls: 'amber', text: () => !auto() && !used.d && !hold ? 'tap me' : '', at: v => v.set(BX[0], .27, BX[2] + .05), pr: 6, lift: 4 }, { cls: 'amber', text: () => !auto() && used.d && !used.t && !hold && L.length > 1 ? 'turn me' : '', at: v => v.set(.25, C[1] + .24, .02), pr: 6, lift: 4 },
          { cls: 'cyan', text: () => st().n && !s.done && !hold ? 'root' : '', at: v => tip(v, 0), pr: 4, lift: 0 }, { cls: 'net', text: () => st().n > 2 && !s.done && !hold ? 'shoot' : '', at: v => tip(v, 1), pr: 4, lift: 4 }]
      };
      function tip(v, i) { const q = st(), g = model(), w = i ? g.q : g.r; if (!q.n) return v.set(0, 0, 0); const e = w.P[upto(w, q.n, q.u)], a = dish.rotation.z, x = e[0] * Math.cos(a) - e[1] * Math.sin(a), y = e[0] * Math.sin(a) + e[1] * Math.cos(a); return v.set(C[0] + x + (i ? 0 : 0), C[1] + y + (i ? .05 : -.1), .03); }
    }
  });
})();

/* ===== tabs/3-out-of-the-dark ===== */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, T = THREE, S = LAB.sp, V = LAB.lv, rnd = LAB.rnd, PI = Math.PI, HP = PI / 2;
  /* The box in centimetres: 24 wide, 27 high, two shelves at 9 and 18. A shelf is 17 long and leaves a gap of 7 on one side. */
  const U = .0245, BY = .03, W2 = 12, GAP = 8.5, FOOD = 44, RATE = 4, X = x => x * U, Yy = y => BY + y * U, days = n => n + (n === 1 ? ' day' : ' days'), cm = v => Math.round(v) + ' cm';
  const HOLE = [['no hole', 0, 0], ['left, low', -1, 0], ['left, middle', -1, 1], ['left, top', -1, 2], ['top, left', 0, -8], ['top, middle', 0, 0], ['top, right', 0, 8], ['right, top', 1, 2], ['right, middle', 1, 1], ['right, low', 1, 0]], side = h => h && HOLE[h][1] !== 0, lev = h => !h ? -1 : side(h) ? HOLE[h][2] : 2, at = h => side(h) ? [HOLE[h][1] * W2, HOLE[h][2] * 9 + 4.5] : [HOLE[h][2], 27];
  const curve = P0 => LAB.vein.curve(P0, 8);
  /* The way of the shoot: through the gaps to the hole. In the dark it grows up, meets the shelf and finds no way. */
  const way = (h, a, b) => {
    if (!h) { const c = -a; return { p: S.path(curve([[0, 4], [0, 6.2], [c * 1.5, 8], [c * 8, 8.2], [c * 10.8, 7.6], [c * 10.6, 6.4], [c * 5, 6.9], [c * 2.6, 6.2], [c * 3.4, 5.2], [c * 8, 5.5], [c * 10.4, 4.6], [c * 9.6, 3.2], [c * 5, 4.1], [c * 3.6, 5], [c * 4.4, 2.6], [c * 8, 2]])), L: Infinity }; }
    const k = lev(h), Q = [[0, 4], [0, 5.2]], g = [a * GAP, b * GAP]; for (let i = 0; i < k; i++) Q.push([g[i] - Math.sign(g[i] - Q[Q.length - 1][0]) * 2.4, 9 * i + 7.3], [g[i], 9 * i + 9.5]);
    const [x, y] = at(h), e = side(h) ? HOLE[h][1] : 0, f = Q[Q.length - 1]; if (e) { if (Math.abs(x - f[0]) > 6) Q.push([x - e * 3, y - .5]); Q.push([x, y]); } else { if (Math.abs(x - f[0]) > 3) Q.push([x - Math.sign(x - f[0]) * .8, 25.6]); Q.push([x, y]); }
    const inn = S.path(curve(Q)), out = e ? [[x + e * 1.6, y + .3], [x + e * 3.6, y + 1.9], [x + e * 4.4, y + 4.4]] : [[x, y + 1.6], [x + .3, y + 3], [x, y + 4.6]], all = S.path([...curve(Q), ...curve([[x, y], ...out]).slice(1)]); return { p: all, L: inn.L };
  };
  const DARK = Math.min(FOOD, way(0, 1, 1).p.L), res = (h, a, b) => { const w = way(h, a, b), ok = w.L <= FOOD, len = ok ? w.L : h ? FOOD : DARK; return { ok, len, L: w.L, p: w.p, day: 3 + Math.ceil(len / RATE) }; };
  const BEST = (() => { let m = 0; for (let h = 1; h < 10; h++) for (const a of [-1, 1]) for (const b of [-1, 1]) { const q = res(h, a, b); if (q.ok) m = Math.max(m, Math.round(q.L)); } return m; })();
  const judge = (h, a, b, g) => { const q = res(h, a, b), gs = g ? (g === 'out') === q.ok ? ' Your guess was right!' : ' Did you expect that?' : ''; return q.ok ? ['equation rest', Math.round(q.L) === BEST ? 'Out of the longest maze!' : `Out after ${days(q.day)}!`, `It followed the light for ${cm(q.L)}. Outside it gets green leaves and makes its own food.${gs}`] : h ? ['equation', 'The stored food is used up', `The way to the light is ${cm(q.L)} long, but the food lasts only for ${FOOD} cm. Make the way shorter.${gs}`] : ['equation', 'Stuck in the dark', `No light shows it the way. The shoot is thin and pale, and its stored food is used up. Cut a hole.${gs}`]; };
  const DEMO = { 1: [6, -1, 1], 2: [0, 1, -1] }, RUN = 7;
  LAB.act({
    nav: 'Out of the dark', title: 'A maze for a shoot', startLabel: 'Check', hold: 3.6, keep: 6, cam: { target: [0, .395, 0], dir: [0, .09, 1], w: 1.4, wNarrow: 1.3, h: .9 },
    explain: 'A bean sprouts in a dark box. First it lives on the food stored in its seed. Then it needs light. Build a maze: cut ONE hole and push the two shelves. Does the shoot find the way out?',
    params: [{ key: 'g', type: 'choice', label: 'My guess: the shoot', def: '', options: P(['out', 'Gets out'], ['stuck', 'Gets stuck']) }, { key: 'h', type: 'range', label: 'Hole', min: 0, max: 9, step: 1, dec: 0, unit: '', def: 0, fmt: v => HOLE[v][0] }, { key: 'k', type: 'pad', label: 'Drag the parts, or press', options: P(['a', 'Push low shelf'], ['b', 'Push top shelf']) }],
    reads: [{ k: 'd', label: 'Day', c: 'amber' }, { k: 'l', label: 'Shoot', c: 'net' }, { k: 'f', label: 'Stored food lasts for' }, { k: 'w', label: 'Way to the light', c: 'cyan' }], table: true,
    steps: ['Drag the sun disc to a wall: there is the hole.', 'Drag the shelves to the left or right.', 'Guess and press Check. The days go by.', 'What is the longest maze that the shoot can solve?'],
    remember: ['A seed has stored food for the start.', 'In the dark the shoot gets long, thin and pale.', 'The shoot grows towards the light.', 'In the light it gets green and makes its own food.'],
    auto: [{ set: { d: 1 }, say: 'Light comes through one hole. Who finds it?' }, { set: { d: 2 }, say: 'And without a hole?' }],
    note: `Simplified: the food lasts for ${FOOD} cm. A grown-up cuts the hole.`, start: { d: '', h: 0, g: '' },
    make(s, { root, b }) {
      const card = M.matte(0xb98c58), edge = M.matte(0xd8b480), inner = M.matte(0x3a2a1e), t = .4, D = .2, Z = -D / 2 - .02, hz = 4.2, q = new K.Batch(), plug = [];
      const seg = (x0, y0, x1, y1, keep) => { const w = Math.abs(x1 - x0) * U, h = Math.abs(y1 - y0) * U, p = [X((x0 + x1) / 2), Yy((y0 + y1) / 2), Z]; if (keep) { const g = new T.Group(); g.add(K.mesh(K.box(w, h, D), card, p), K.mesh(K.box(w, h, .002), edge, [p[0], p[1], Z + D / 2 + .001], null, false)); root.add(g); return g; } q.add(K.box(w, h, D), card, p).add(K.box(w, h, .002), edge, [p[0], p[1], Z + D / 2 + .001]); return null; };
      const T1 = .8; for (const e of [-1, 1]) { let y = -T1; for (let k = 0; k < 3; k++) { const c = 9 * k + 4.5; seg(e * W2, y, e * (W2 + T1), c - hz / 2); plug[e < 0 ? 1 + k : 9 - k] = seg(e * W2, c - hz / 2, e * (W2 + T1), c + hz / 2, 1); y = c + hz / 2; } seg(e * W2, y, e * (W2 + T1), 27 + T1); } { let x = -W2; [-8, 0, 8].forEach((c, i) => { seg(x, 27, c - hz / 2, 27 + T1); plug[4 + i] = seg(c - hz / 2, 27, c + hz / 2, 27 + T1, 1); x = c + hz / 2; }); seg(x, 27, W2, 27 + T1); } seg(-W2, -T1, W2, 0); q.add(K.box(X(25.6), X(28.6), .008), card, [0, Yy(13.5), Z - D / 2]); q.build(root); void t; void inner;
      const bm = [0, 1, 2].map(() => new T.MeshBasicMaterial({ color: 0x2a2018, toneMapped: false })), DK = new T.Color(0x241b16), LT = new T.Color(0xd8a860); bm.forEach((m, i) => { const p = new T.Mesh(new T.PlaneGeometry(X(24), X(9)), m); p.position.set(0, Yy(9 * i + 4.5), Z - D / 2 + .006); root.add(p); });
      const glowT = K.canvasTex(128, 128, (c, w) => { const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,236,160,.95)'); g.addColorStop(.5, 'rgba(255,220,120,.4)'); g.addColorStop(1, 'rgba(255,210,100,0)'); c.fillStyle = g; c.fillRect(0, 0, w, w); }), glow = [0, 1, 2].map(() => { const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: glowT, transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending })); m.renderOrder = 2; root.add(m); return m; });
      const ray = K.canvasTex(256, 128, (c, w, h) => { for (let i = 0; i < w; i++) { const u = i / w, y = h * (.3 - .28 * u); c.fillStyle = `rgba(255,232,150,${.75 * (1 - u) ** 1.2})`; c.fillRect(i, y, 1, h - 2 * y); } }), beam = new T.Mesh(new T.PlaneGeometry(1, 1).translate(.5, 0, 0), new T.MeshBasicMaterial({ map: ray, transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide })); beam.renderOrder = 2; root.add(beam);
      const shelf = [0, 1].map(i => { const g = new T.Group(); g.add(K.mesh(K.box(X(17), X(.8), D - .01), card), K.mesh(K.box(X(17), X(.8), .002), edge, [0, 0, D / 2 - .003], null, false), K.mesh(K.rbox(.1, .036, .03, .012, 2), M.satin(0xd8342e), [0, 0, D / 2 + .012])); for (const k of [-1, 1]) { const a = new T.Mesh(new T.ShapeGeometry(new T.Shape([[.018, .01], [.036, 0], [.018, -.01]].map(p => new T.Vector2(p[0] * k, p[1])))), new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, toneMapped: false })); a.position.z = D / 2 + .0285; g.add(a); } g.position.set(0, Yy(9 * i + 9), Z); root.add(g); return g; });
      const disc = new T.Group(); disc.add(K.mesh(K.cyl(.042, .042, .014, 32).rotateX(HP), M.satin(0xf0b428)), new T.Mesh(new T.CircleGeometry(.039, 32).translate(0, 0, .0078), new T.MeshBasicMaterial({ toneMapped: false, map: K.canvasTex(160, 160, (c, w) => { c.fillStyle = '#ffd23c'; c.fillRect(0, 0, w, w); c.strokeStyle = '#a85a10'; c.fillStyle = '#fff6c8'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(w / 2, w / 2, 27, 0, 7); c.fill(); c.stroke(); for (let i = 0; i < 8; i++) { const a = i * PI / 4; c.beginPath(); c.moveTo(w / 2 + 43 * Math.cos(a), w / 2 + 43 * Math.sin(a)); c.lineTo(w / 2 + 60 * Math.cos(a), w / 2 + 60 * Math.sin(a)); c.stroke(); } }) }))); root.add(disc);
      const REST = [.5, .235, .06]; b.add(K.cyl(.085, .085, .022, 28), M.satin(0x9a6434), [REST[0], .178, REST[2] - .02]); for (const k of [0, 1, 2]) b.add(K.cyl(.011, .014, .18, 10), M.satin(0x7a4a26), [REST[0] + .058 * Math.sin(k * 2.1), .086, REST[2] - .02 + .058 * Math.cos(k * 2.1)], [-.14 * Math.cos(k * 2.1), 0, .14 * Math.sin(k * 2.1)]);
      b.add(K.lathe([[0, 0], [X(2.1), 0], [X(2.7), X(3.2)], [X(3), X(3.2)], [X(3), X(4)], [X(2.6), X(4)], [X(2.5), X(3.5)], [0, X(3.5)]], 26), M.matte(0xc06a3c), [0, BY, Z + .03]).add(new T.CircleGeometry(X(2.55), 24).rotateX(-HP), M.matte(0x4a2e1c), [0, BY + X(3.6), Z + .03]);
      const SZ = Z + .05, pm = new T.MeshStandardMaterial({ color: 0xf2eabc, roughness: .6, envMapIntensity: .4, emissive: 0x6a6438, emissiveIntensity: .5 }), gm = new T.MeshStandardMaterial({ color: 0x9ac850, roughness: .6, envMapIntensity: .4 }), stem = LAB.sd.rope(root, pm, 110, 8), tipR = LAB.sd.rope(root, gm, 18, 8), hook = K.mesh(new T.SphereGeometry(X(.42), 12, 9), pm); root.add(hook);
      const cotM = new T.MeshStandardMaterial({ color: 0xe8cc92, roughness: .65, envMapIntensity: .4 }), cot = [-1, 1].map(k => { const m = K.mesh(new T.SphereGeometry(1, 16, 11), cotM); m.k = k; root.add(m); return m; }), yl = new T.MeshStandardMaterial({ color: 0xe8dc78, roughness: .7, side: T.DoubleSide, emissive: 0x6a6020, emissiveIntensity: .4 }), gl = new T.MeshStandardMaterial({ color: 0x4fa838, roughness: .7, side: T.DoubleSide, envMapIntensity: .4 }), small = Array.from({ length: 14 }, (_, i) => { const m = K.mesh(S.leafGeo(), yl, null, null, false); root.add(m); m.i = i; return m; }), big = [[0, .1], [-1.05, .085], [1.05, .085], [-1.9, .06], [1.9, .06]].map(([a, z]) => { const m = K.mesh(S.leafGeo(), gl); m.a = a; m.z = z; root.add(m); return m; });
      let g = [1, 1], held = '', hp = [0, 0], msg = null, was, first = true, seenS = false, key = '', R0 = null; const o = {};
      const auto = () => !!(s.P && s.P.d), cfg = () => auto() ? DEMO[s.P.d] : [s.P ? s.P.h : 0, g[0], g[1]], change = () => { LAB.app.playing = false; msg = null; s.nudge = false; if (s.t || s.done) s.reset(); }, R = () => { const c = cfg(), k = c.join(); if (k !== key) { key = k; R0 = res(...c); } return R0; };
      const push = (i, v) => { change(); first = false; seenS = true; g = g.map((x, j) => j === i ? v || -x : x); msg = [i ? 'The top shelf' : 'The low shelf', `Its gap is on the ${g[i] < 0 ? 'left' : 'right'} now.`]; }, cut = h => { change(); first = false; s.P.h = h; msg = h ? ['A hole: ' + HOLE[h][0], 'Light comes in. Push the shelves, or press Check.'] : ['No hole', 'The box is dark inside.']; };
      const home = h => { if (!h) return REST; const [x, y] = at(h), e = side(h) ? HOLE[h][1] : 0; return [X(x + (e ? e * 3.2 : x > 0 ? 3.6 : -3.6)), Yy(y + (e ? -2.6 : 2.4)), .0]; }, sx = i => -cfg()[1 + i] * X(3.5);
      const grown = () => { const t = s.done ? 99 : s.t, q = R(); return { t, len: q.len * K.clamp((t - .5) / 4.9, 0, 1), out: q.ok ? LAB.ease(t, 5.4, 6.6) : 0 }; };
      return {
        tmax: RUN, clock: () => { const q = grown(); return s.t || s.done ? `day ${dayOf(q)}` : auto() ? 'ready' : 'your turn'; },
        fresh() { s.seen = 0; s.nudge = false; msg = null; if (was !== s.P.d) { was = s.P.d; if (!was) g = [1, 1]; } }, clear() { g = [1, 1]; s.P.h = 0; s.P.g = ''; first = true; seenS = false; msg = null; s.rows.length = 0; }, ready: () => { msg = null; return auto() || !first; },
        after() { if (!auto() && s.done) { const q = R(), h = s.P.h; LAB.once(s, () => [HOLE[h][0], h ? cm(q.L) : 'no way', q.ok ? `out, day ${q.day}` : 'stuck']); } },
        onParam(k) { if (k === 'g') { s.nudge = false; if (s.done) change(); return; } cut(s.P.h); }, action(k, v) { push(v === 'a' ? 0 : 1); return 'stop'; },
        at: { disc: () => home(cfg()[0]), slot: h => home(h), shelf: i => [sx(i), Yy(9 * i + 9), 0], res, judge, way, HOLE, FOOD, BEST, g: () => g, DARK },
        touch: {
          get y() { return LAB.pt.y; },
          grab(p, test) { const L = [home(cfg()[0]), ...[0, 1].map(i => [sx(i), Yy(9 * i + 9), 0])], i = LAB.pt.nearest(L, 46); if (i < 0) return false; if (!test && !auto()) { const H = L[i]; change(); held = ['disc', 'a', 'b'][i]; hp = [H[0], H[1]]; } return true; },
          move() { const v = held && LAB.pt.onZ(.0); if (v) hp = held === 'disc' ? [Math.max(-.68, Math.min(.68, v.x)), Math.max(.02, Math.min(.8, v.y))] : [Math.max(-X(3.5), Math.min(X(3.5), v.x)), 0]; },
          up(moved) { const k = held; held = ''; if (!k) return; if (k !== 'disc') { const i = k === 'a' ? 0 : 1; o['s' + i] = hp[0]; if (!moved) push(i); else push(i, hp[0] > 0 ? -1 : 1); return; } if (!moved) { msg = ['The sun disc', 'Drag it to a wall of the box. There you get a hole.']; return; } o.x = hp[0]; o.y = hp[1]; let h = -1, m = .2; HOLE.forEach((_, i) => { const A = home(i), Q = i ? [X(at(i)[0]), Yy(at(i)[1])] : A, d = Math.min(Math.hypot(hp[0] - A[0], hp[1] - A[1]), Math.hypot(hp[0] - Q[0], hp[1] - Q[1])); if (d < m) { m = d; h = i; } }); if (h < 0) { msg = ['Let go at a wall', 'Left, right or top: there the disc makes a hole.']; return; } cut(h); },
          tap() { change(); }
        },
        sync() {
          const [h] = cfg(), q = R(), w = grown(), k0 = lev(h);
          for (let i = 1; i < 10; i++) plug[i].visible = i !== h;
          bm.forEach((m, i) => { const d = Math.abs(i - k0), v = !h ? .04 : [1, .46, .2][d]; m.color.copy(DK).lerp(LT, v); });
          shelf.forEach((m, i) => { m.position.x = held === (i ? 'b' : 'a') ? hp[0] : LAB.glide(o, 's' + i, sx(i), .002); });
          const H = home(h); disc.position.set(held === 'disc' ? hp[0] : LAB.glide(o, 'x', H[0], .002), held === 'disc' ? hp[1] : LAB.glide(o, 'y', H[1], .002), held === 'disc' ? .06 : .03); disc.scale.setScalar(held === 'disc' ? 1.15 : 1);
          beam.visible = h > 0; if (h) { const [x, y] = at(h), e = side(h); beam.position.set(X(x), Yy(y), Z - D / 2 + .02); beam.rotation.z = e ? (HOLE[h][1] < 0 ? 0 : PI) : -HP; beam.scale.set(X(e ? 15 : 8), X(8), 1); }
          glow.forEach((m, i) => { const on = h > 0 && (i === 2 || i < k0 || side(h) && i >= k0 && false); m.visible = on; if (!on) return; if (i === 2) { const [x, y] = at(h); m.position.set(X(x), Yy(y), Z + D / 2 + .004); m.scale.setScalar(X(7)); } else { m.position.set(cfg()[1 + i] * X(GAP), Yy(9 * i + 8.6), Z - D / 2 + .024); m.scale.set(X(9), X(7), 1); m.material.opacity = k0 - i > 1 ? .45 : .85; } });
          /* plant */
          const len = w.len, pale = len > .5, A = q.p.cut(Math.max(.5, len), 64).map(p => [X(p[0]), Yy(p[1]), SZ]); stem.visible = hook.visible = pale; if (pale) { stem.put(A, u => X(.34) * (1 - .25 * u)); const e = A[A.length - 1]; hook.position.set(...e); hook.visible = w.out < .2; }
          cot.forEach(m => { m.visible = pale; const c = q.p.at(Math.min(len, 2.2)), z = X(1.15) * (1 - .62 * len / FOOD); m.scale.set(z * .5, z, z * .6); m.position.set(X(c[0]) + m.k * z * .8, Yy(c[1]) + z * .3, SZ + .012); m.rotation.z = -m.k * .7; }); cotM.color.setHex(0xe8cc92).lerp(C7, .55 * len / FOOD);
          small.forEach(m => { const sp = 4.6 + Math.floor(m.i / 2) * 5.4; m.visible = len > sp + .6 && sp < q.len - 1.5; if (!m.visible) return; const c = q.p.at(sp), k = m.i % 2 ? 1 : -1; m.position.set(X(c[0]), Yy(c[1]), SZ + .008); m.rotation.z = c[2] - HP + k * 1.1; m.scale.setScalar(X(1.5) * Math.min(1, (len - sp) / 3)); });
          const on = w.out > .02; tipR.visible = on; if (on) { const a = [], L0 = q.L, L1 = L0 + (q.p.L - L0) * w.out; for (let i = 0; i <= 10; i++) { const p = q.p.at(L0 - .3 + (L1 - L0 + .3) * i / 10); a.push([X(p[0]), Yy(p[1]), SZ]); } tipR.put(a, () => X(.36)); const e = q.p.at(L1); big.forEach(m => { m.position.set(X(e[0]), Yy(e[1]), SZ + .02); m.rotation.set(-.3, 0, m.a + .25 * (e[2] - HP)); m.scale.setScalar(Math.max(.001, m.z * LAB.ease(w.out, .25, 1))); }); } big.forEach(m => { m.visible = on; });
        },
        read() {
          const h = cfg()[0], q = R(), w = grown(), D = s.done, A = auto(), run = s.t > 0 || D; let v;
          if (msg && !s.t) v = ['equation', ...msg]; else if (s.nudge) v = ['equation', 'Build the maze first', 'Drag the sun disc to a wall: there is the hole. Then push the shelves.'];
          else if (D) v = judge(...cfg(), A ? '' : s.P.g); else if (run) v = ['equation', h ? 'The shoot looks for the light ...' : 'It grows in the dark ...', 'Look at the two thick seed leaves. They shrink: the stored food goes into the shoot.'];
          else v = ['equation', A ? 'Will the shoot find the way?' : first ? 'Build a maze for a shoot' : h ? 'Will the shoot get out?' : 'The box has no hole yet', A ? 'The bean has stored food, but it is dark in the box.' : first ? 'Drag the sun disc to a wall of the box.' : h ? 'Guess, then press Check.' : 'Drag the sun disc to a wall. Or press Check and see what happens in the dark.'];
          const left = Math.max(0, h ? FOOD - w.len : FOOD * (1 - w.len / q.len)); return { r: { d: run ? 'day ' + dayOf(w) : 'day 0', l: run && w.len >= .5 ? cm(w.len) : 'not out yet', f: left < .5 ? 'used up' : `${cm(left)}${run ? ' more' : ''}`, w: !D ? '?' : h ? cm(q.L) : 'none' }, verdict: v, table: LAB.rec(s, ['Hole', 'Way', 'Result'], 'Build one') };
        },
        labels: [{ cls: 'amber', text: () => !auto() && first && !held ? 'drag me' : '', at: v => v.set(REST[0], REST[1] + .05, REST[2]), pr: 6, lift: 4 }, { cls: 'amber', text: () => !auto() && !first && !seenS && !held && !s.t && !s.done ? 'push me' : '', at: v => v.set(sx(0), Yy(9) + .02, .0), pr: 6, lift: 4 }]
      };
      function dayOf(w) { return w.len < .5 ? Math.min(3, Math.floor(w.t * 6)) : s.done ? R().day : Math.min(R().day, 3 + Math.ceil(w.len / RATE)); }
    }
  });
  const C7 = new T.Color(0x8a7a50);
})();

/* ===== tabs/4-challenge ===== */
LAB.quiz({
  title: 'Seed detective', explain: 'Five short problems about sprouting seeds.', note: 'Healthy seeds, everyday cases.',
  params: [{ key: 'a', type: 'choice', label: 'The moong seeds', options: LAB.pick('need light first', 'need soil first', 'will sprout') }, { key: 'b', type: 'choice', label: 'Pot 2 is', options: LAB.pick('damp, light, cold', 'dry, light, cold', 'damp, dark, cold') }, { key: 'c', type: 'choice', label: 'The seeds had no', options: LAB.pick('light', 'air', 'water') }, { key: 'n', type: 'range', label: 'Roots that grow down', min: 0, max: 12, step: 1, dec: 0, unit: 'roots', def: 0, fmt: v => v + (v === 1 ? ' root' : ' roots') }, { key: 'd', type: 'choice', label: 'They need', options: LAB.pick('much more water', 'a sunny place', 'a warmer cupboard') }],
  missions: {
    1: { n: 'Moong in the cupboard', q: 'Asha puts soaked moong in a damp cloth and keeps it in a warm, dark cupboard. What happens in two days?', use: ['a'], check: P => P.a === 'will sprout' || (P.a === 'need light first' ? 'Think of the bean in the dark box. Did it sprout?' : 'The food for the start is in the seed. What else does it need, and does the damp cloth give it?'), eff: 'Water, air and warmth are there. Moong needs no light and no soil to sprout.' },
    2: { n: 'A fair test', q: 'Kabir asks: “Do seeds need warmth?” Pot 1 is damp, light and warm. Which pot 2 makes the test fair?', use: ['b'], check: P => P.b === 'damp, light, cold' || (P.b === 'dry, light, cold' ? 'Now two things are different: the water and the warmth.' : 'Now two things are different: the light and the warmth.'), eff: 'Only the warmth is different. So only the warmth can make the difference.' },
    3: { n: 'After the heavy rain', q: 'Ravi sowed beans. Then the field stood under water for a week, and the seeds rotted. What was missing for them?', use: ['c'], check: P => P.c === 'air' || (P.c === 'light' ? 'Under the soil it is always dark. Seeds sprout there all the same.' : 'There was too much of it! What did the water push out of the soil?'), eff: 'Water filled all the gaps in the soil and drove the air out.' },
    4: { n: 'Twelve seeds', q: 'Meera sows 12 chana seeds: 5 with the pointed end up, 4 with it down, 3 on their sides. All sprout. How many roots grow down?', use: ['n'], check: P => P.n === 12 || (P.n === 4 ? 'These 4 start downwards. And what does a root do that starts upwards?' : P.n === 7 ? 'You left out the 5 seeds with the pointed end up. Do their roots stay up?' : 'Think of the round glass. Where did the root go each time?'), eff: 'All 12. Whichever way a seed lies, its root turns down and its shoot turns up.' },
    5: { n: 'Long and pale', q: 'Some bean plants sprouted in a dark cupboard. They have damp soil, but they are long, thin and pale. What do they need now?', use: ['d'], check: P => P.d === 'a sunny place' || (P.d === 'much more water' ? 'The soil is damp. Too much water would drive out the air.' : 'It was warm enough to sprout. What was missing in the cupboard?'), eff: 'The stored food is soon used up. In the light the leaves turn green and make food.' }
  },
  steps: ['Read the problem.', 'Ask: water, air, warmth, light?', 'Choose an answer.', 'Press Check.'], remember: ['To sprout: water, air and warmth.', 'After sprouting: light, too.', 'Root down, shoot up.', 'Fair test: change only one thing.'],
  auto: [{ set: { m: 3, c: 'light' }, say: 'Not yet: it is always dark under the soil.' }, { set: { m: 3, c: 'air' }, say: 'The water drove the air out.' }, { set: { m: 2, b: 'damp, light, cold' }, say: 'Only the warmth is different.' }]
}, { 1: [['cloth', 'damp', 'and warm'], ['cupboard', 'dark', ''], ['moong', 'sprouts', 'in the dark']], 2: [['pot 1', 'warm', 'damp, light'], ['question', 'warmth?', ''], ['pot 2', 'cold', 'damp, light']], 3: [['field', 'flooded', 'for a week'], ['seeds', 'rotted', ''], ['no', 'air', 'in the soil']], 4: [['seeds', '12', 'chana'], ['they lie', '3 ways', 'up, down, side'], ['down', '12', 'roots']], 5: [['plants', 'pale', 'long and thin'], ['soil', 'damp', 'cupboard: dark'], ['now', 'light', 'a sunny place']] }, { n: ' roots' });

/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width:820px),(max-height:519px),(max-width:1099px) and (max-height:599px)'); // small screens show the main result on the 3D view
  const PAGES = ['pots','turn','maze','challenge'];
  const A = LAB.app = { i: -1, tab: null, sim: null, mode: 'auto', playing: false, sc: 0, hold: 0, busy: false, cache: [] };
  let ui = {}, lastUi = 0, visible = true;

  /* ---------- panel ---------- */
  const CLS = { amber: 'ground', cyan: 'moving', net: 'netf' };
  function card(p, title, cls) { const s = el('section', 'card' + (cls ? ' ' + cls : '')); s.append(el('h2', '', title)); p.append(s); return s; }
  function buildPanel() {
    const t = A.tab, sec = $(PAGES[A.i]), p = sec.querySelector('.panel');
    document.querySelectorAll('.lab').forEach(s => { s.hidden = s !== sec; }); let lf = sec.querySelector('.left'); if (!lf) { lf = el('div', 'left'); sec.prepend(lf); } document.querySelectorAll('.left > .card').forEach(x => x.remove()); lf.prepend($('stage')); // the one 3D view moves to the open page
    document.querySelectorAll('.panel').forEach(x => { x.textContent = ''; x.removeAttribute('id'); }); p.id = 'panel'; ui = { p: {}, v: {}, row: {} };
    const btn = (id, label, cls, fn) => { const b = el('button', 'btn' + (cls ? ' ' + cls : ''), label); b.type = 'button'; if (id) b.id = id; b.addEventListener('click', fn); return b; };
    const c = card(p, t.title, 'ctl');
    const ac = el('div', 'action'); ac.append(btn('play', 'Start', 'primary', A.play), btn('reset', 'Reset', '', A.reset), btn('mAuto', 'Auto', '', () => setMode('auto')), btn('mManual', 'Manual', '', () => setMode('manual'))); c.append(ac);
    for (const q of t.params) {
      const r = el('div', 'control row'), id = 'p-' + q.key; ui.row[q.key] = r;
      if (q.type === 'range' || q.type === 'time') {
        const h = el('div', 'control-head'), l = el('label', '', q.label), o = el('output'), n = el('input'); l.htmlFor = id; o.htmlFor = id; h.append(l, o);
        Object.assign(n, { type: 'range', id, min: q.min, max: q.max, step: q.step }); n.addEventListener('input', () => user(q, +n.value)); r.append(h, n); ui.p[q.key] = { n, o };
      } else if (q.type === 'choice' || q.type === 'pad') {
        const one = q.type === 'pad' && q.options.length === 1, h = el('div', one ? 'sr' : 'control-head'), l = el('span', '', q.label), s = el('div', 'seg'); l.id = id; h.append(l); s.setAttribute('role', 'group'); s.setAttribute('aria-labelledby', id);
        const bs = q.options.map(o => { const b = btn('', o.label, '', () => user(q, o.v)); b._v = o.v; s.append(b); return b; }); r.append(h, s); ui.p[q.key] = q.type === 'pad' ? {} : { bs };
      } else { const b = btn('', q.label, 'act', () => user(q)); r.append(b); ui.p[q.key] = { b }; }
      c.append(r);
    }
    const m = card(lf, 'Live readings', 'live'); ui.vs = el('div', 'equation'); ui.vt = el('p', 'verdict-text'); m.append(ui.vs, ui.vt);
    if (t.pips) { ui.pips = el('div', 'pips'); ui.pips.setAttribute('role', 'img'); for (let i = 0; i < t.pips; i++) ui.pips.append(el('span')); m.append(ui.pips); }
    const d = el('div', 'readings'); for (const q of t.reads) { const x = el('div', 'reading'), b = el('b', CLS[q.c] || ''); x.append(el('span', '', q.label), b); d.append(x); ui.v[q.k] = b; } m.append(d);
    const inf = el('section', 'card info'), tl = el('div', 'itabs'), pane = {}, tabB = {}; tl.setAttribute('role', 'tablist'); tl.setAttribute('aria-label', 'Help and results'); p.append(inf); inf.append(tl); ui.tabB = tabB; ui.tn = 0;
    ui.show = k => { for (const j in pane) { pane[j].hidden = j !== k; tabB[j].setAttribute('aria-selected', j === k); } };
    for (const [k, n] of [['steps', 'What to do'], ...(t.table ? [['table', 'My results']] : []), ['facts', 'Remember']]) { const b = tabB[k] = el('button', '', n), d = pane[k] = el('div', 'ipane'); b.type = 'button'; b.id = 'i-' + k; d.id = 'pane-' + k; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', d.id); d.setAttribute('role', 'tabpanel'); d.setAttribute('aria-labelledby', b.id); b.addEventListener('click', () => ui.show(k)); tl.append(b); inf.append(d); }
    if (t.table) { ui.tw = el('div', 'table-wrap'); pane.table.append(ui.tw); }
    const ol = el('ol'); t.steps.forEach(x => ol.append(el('li', '', x))); pane.steps.append(el('p', '', t.explain), ol);
    const ul = el('ul'); t.remember.forEach(x => ul.append(el('li', '', x))); pane.facts.append(ul, el('p', 'simple', t.note || '')); ui.show('steps');
  }
  const set = (e, s) => { if (e._s !== s) { e.textContent = s; e._s = s; if (e.parentNode && e.parentNode.className === 'reading' && (e.style.fontSize || String(s).length > 14)) { e.style.fontSize = ''; const w = e.scrollWidth, c = e.clientWidth; if (c && w > c) e.style.fontSize = Math.max(10.5, parseFloat(getComputedStyle(e).fontSize) * c / w * .98).toFixed(1) + 'px'; } } };
  function syncUI() {
    const s = A.sim, t = A.tab; if (!s) return;
    for (const q of t.params) {
      if (q.show) { const h = !q.show(s); if (ui.row[q.key].hidden !== h) ui.row[q.key].hidden = h; } // controls that this mission does not use
      const u = ui.p[q.key], v = q.type === 'time' ? s.t : s.P[q.key];
      if (u.n) { if (q.type === 'time' && s.tmax && +u.n.max !== s.tmax) u.n.max = s.tmax; if (document.activeElement !== u.n || +u.n.value !== v) u.n.value = v; const w = u.n.value + '|' + v; if (u._w !== w) { u._w = w; u.n.style.setProperty('--f', (v - q.min) / (u.n.max - q.min) * 100 + '%'); const x = q.fmt ? q.fmt(v) : LAB.fmt(v, q.dec === undefined ? 1 : q.dec) + ' ' + q.unit; set(u.o, x); u.n.setAttribute('aria-valuetext', x); } }
      if (u.bs) u.bs.forEach(b => { const p = String(b._v === v); if (b.getAttribute('aria-pressed') !== p) b.setAttribute('aria-pressed', p); });
    }
    const r = s.read(); for (const k in r.r) set(ui.v[k], r.r[k]);
    const c = r.verdict[0].startsWith('equation') ? r.verdict[0] : 'equation ' + r.verdict[0]; if (ui.vs.className !== c) ui.vs.className = c; set(ui.vs, r.verdict[1]); set(ui.vt, r.verdict[2]);
    if (r.table) { const key = JSON.stringify(r.table); if (ui.tk !== key) { ui.tk = key; const tb = el('table'), h = el('thead'), hr = el('tr'); r.table.head.forEach(x => { const e = el('th', CLS[x.c] || '', x.t === undefined ? x : x.t); e.scope = 'col'; hr.append(e); }); h.append(hr); const b = el('tbody'); r.table.rows.forEach(w => { const tr = el('tr'); w.forEach((x, i) => { const e = el(i ? 'td' : 'th', '', x); if (!i) e.scope = 'row'; tr.append(e); }); b.append(tr); }); tb.append(h, b); ui.tw.replaceChildren(tb); const real = r.table.rows[0][1] === '–' ? 0 : r.table.rows.length; set(ui.tabB.table, real ? `My results (${real})` : 'My results'); if (real && A.mode === 'manual' && ui.tk0 !== undefined) ui.show('table'); ui.tk0 = 1; } }
    if (ui.pips) { const g = s.passed(); [...ui.pips.children].forEach((e, i) => { e.className = g.has(i + 1) ? 'ok' : ''; }); ui.pips.setAttribute('aria-label', g.size + ' of ' + t.pips + ' missions completed'); }
    set($('stateText'), (A.mode === 'auto' ? 'Auto' : 'Manual') + ', ' + (A.playing && !(s.live && s.done) ? 'running' : s.live && (s.done || A.mode === 'manual') ? 'live' : s.done ? 'finished' : s.t > 0 ? 'paused' : 'ready') + (s.clock() === 'ready' ? '' : ' · ' + s.clock()));
    set($('play'), A.playing ? 'Pause' : s.done && A.mode === 'manual' ? 'Run again' : s.t > 0 ? 'Resume' : A.mode === 'manual' && t.startLabel || 'Start');
    $('mAuto').setAttribute('aria-pressed', A.mode === 'auto'); $('mManual').setAttribute('aria-pressed', A.mode === 'manual');
    set($('caption'), A.mode === 'auto' ? t.auto[A.sc].say : small.matches ? r.verdict[1] : '');
  }
  const refresh = () => { A.sim.sync(); E.dirty = true; syncUI(); };

  /* ---------- modes ---------- */
  /* Cross-fade between demos: a picture of the last frame fades out over the new one, so the view never goes dark. */
  const veilOff = () => { const v = $('veil'); v.style.transition = 'none'; v.style.opacity = 0; };
  function veil(fn) {
    if (reduced.matches) { fn(); return; } const v = $('veil'), g = $('gl'); let c = v.firstChild; if (!c) { c = el('canvas'); v.append(c); }
    E.render(); c.width = g.width; c.height = g.height; c.getContext('2d').drawImage(g, 0, 0); v.style.transition = 'none'; v.style.opacity = 1; void v.offsetWidth; fn(); E.render(); v.style.transition = ''; v.style.opacity = 0;
  }
  function scenario(i) { const s = A.sim; A.sc = i % A.tab.auto.length; A.hold = 0; Object.assign(s.P, A.tab.auto[A.sc].set); s.reset(); s.snap && s.snap(); refresh(); }
  function setMode(m) { if (A.mode === m) return; A.mode = m; A.hold = 0; if (m === 'auto') { A.playing = true; scenario(0); } else { A.playing = false; A.sim.manual && A.sim.manual(); } refresh(); }
  function user(q, v) { // any use of a control hands over to Manual mode
    const s = A.sim; if (A.mode === 'auto') { A.mode = 'manual'; A.playing = false; s.manual && s.manual(); }
    if (q.type === 'time') { A.playing = false; s.seek(v); } else if (q.type === 'action' || q.type === 'pad') { const r = s.action(q.key, v); if (r === 'play') A.playing = true; if (r === 'stop') A.playing = false; } else { s.P[q.key] = v; if (q.physical) { if (s.done) A.playing = false; s.reset(); } s.onParam && s.onParam(q.key); }
    refresh();
  }
  A.play = () => { const s = A.sim; if (!A.playing && A.mode === 'manual' && s.ready && !s.ready()) { s.nudge = true; refresh(); return; } if (A.playing) A.playing = false; else { if (s.done) { if (A.mode === 'auto') scenario(A.sc + 1); else s.reset(); } A.playing = true; } refresh(); };
  A.reset = () => { A.hold = 0; A.playing = false; if (A.mode === 'auto') scenario(0); else { A.sim.reset(); A.sim.clear && A.sim.clear(); } refresh(); };

  /* ---------- tabs ---------- */
  A.select = i => {
    if (i === A.i) return; A.i = i; A.tab = LAB.tabs[i];
    [...$('tabs').children].forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
    let c = A.cache.find(x => x.i === i);
    if (!c) { const P = {}; A.tab.params.forEach(q => { if (q.def !== undefined) P[q.key] = q.def; }); const sim = A.tab.build(P); sim.P = P; c = { i, sim }; }
    A.cache = A.cache.filter(x => x.i !== i); A.cache.push(c); while (A.cache.length > 3) E.disposeSim(A.cache.shift().sim); // keep at most three scenes in memory
    A.sim = c.sim; A.mode = 'auto'; A.playing = !reduced.matches; buildPanel();
    const n = !!A.sim.views; $('stage').classList.toggle('split', n); $('views').textContent = ''; if (n) A.sim.views.forEach((v, k) => { const d = el('div', v.c); d.append(el('b', CLS[v.c], v.t)); d.style.top = k * 50 + '%'; d.style.height = '50%'; $('views').append(d); });
    set($('note'), A.tab.note || ''); veilOff(); E.setSim(A.sim); scenario(0); E.render(); $('live').textContent = A.tab.title; const tb = $('tab-' + i), nv = $('tabs'); nv.scrollLeft = tb.offsetLeft - (nv.clientWidth - tb.offsetWidth) / 2;
  };

  /* ---------- loop ---------- */
  A.tick = dt => {
    const s = A.sim; if (!s) return;
    if (A.playing && !A.busy) {
      if (!s.done) { s.step(dt * (s.rate ? s.rate() : 1)); s.sync(); E.dirty = true; }
      if (s.done) { if (A.mode === 'manual') { A.playing = false; syncUI(); } else { A.hold += dt; if (A.hold > (A.tab.hold || 2.4)) (A.tab.noVeil ? f => f() : veil)(() => { if (A.mode === 'auto' && A.playing) scenario(A.sc + 1); }); } }
    }
    if (s.ease && s.ease(reduced.matches ? 9 : dt)) { s.sync(); E.dirty = true; }
    E.cameraTick(dt);
  };
  let last = 0;
  function frame(ts) {
    requestAnimationFrame(frame); const ms = ts - last; last = ts; if (A.hands) return; // hands: automated tests drive the clock
    if (document.hidden || !visible || !A.sim) return;
    A.tick(Math.min(.08, ms / 1000));
    if (E.dirty) { E.render(); if (ms < 400) E.tune(ms); }
    if (ts - lastUi > 100 && A.playing) { lastUi = ts; syncUI(); }
  }
  A.syncUI = syncUI;

  /* ---------- start ---------- */
  function start() {
    [...$('tabs').children].forEach((b, i) => b.addEventListener('click', () => A.select(i)));
    $('tabs').addEventListener('keydown', e => { const n = LAB.tabs.length, d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; let i = d ? (A.i + d + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1; if (i < 0) return; e.preventDefault(); A.select(i); $('tabs').children[i].focus(); });
    try { E.init($('gl'), $('stage'), $('labels')); } catch (err) { console.warn(err); const m = $('msg'); m.hidden = false; m.textContent = 'This lab needs WebGL to draw in 3D. Turn on hardware acceleration in your browser settings, or open the lab in a recent version of Chrome, Edge, Firefox or Safari.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); requestAnimationFrame(frame);
  }
  start();
})();

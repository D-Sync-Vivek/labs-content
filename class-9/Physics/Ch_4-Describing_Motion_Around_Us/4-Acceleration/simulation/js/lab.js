/* Acceleration lab. Needs three.js r128 (three.min.js). Includes three.js r128 example add-ons (MIT). */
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
  let barH = 0, lvl = 0, R, cam, ctl, rt, bloom, quad, canvas, box, overlay, sim = null, W = 1, H = 1, pr = 1, bloomOn = true, envRT, zoomTo = null, flying = null, moved = false;
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const v = new T.Vector3();

  function envScene() { // studio softboxes, used only for reflections
    const s = new T.Scene(), add = (c, i, w, h, p) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){gl_FragColor=vec4(mix(vec3(.05,.055,.055),vec3(.26,.31,.34),smoothstep(-.3,1.,p.y)),1.);\n#include <encodings_fragment>\n}' })));
    add(0xfff1dc, 7, 9, 5, [6, 10, 7]); add(0xd6ecff, 4, 3, 10, [-12, 5, 4]); add(0xffffff, 3, 14, 2, [0, 9, -11]); add(0xffe2bd, 2, 2, 7, [13, 3, -3]);
    return s;
  }
  E.init = (cv, stage, ov) => {
    canvas = cv; box = stage; overlay = ov;
    R = E.renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    R.setClearColor(0, 0); R.toneMapping = T.NoToneMapping; R.outputEncoding = T.LinearEncoding;
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.info.autoReset = false;
    pr = Math.min(devicePixelRatio || 1, 1.5);
    const pm = new T.PMREMGenerator(R), es = envScene(); envRT = pm.fromScene(es, .03); pm.dispose(); es.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    cam = E.camera = new T.PerspectiveCamera(28, 1, .1, 400);
    ctl = E.controls = new T.OrbitControls(cam, canvas);
    ctl.enableDamping = true; ctl.dampingFactor = .09; ctl.rotateSpeed = .6; ctl.panSpeed = .7; ctl.zoomSpeed = .7;
    ctl.addEventListener('start', () => { moved = true; zoomTo = null; flying = null; });
    ctl.addEventListener('change', () => { E.dirty = true; });
    const two = R.capabilities.isWebGL2;
    rt = new (two ? T.WebGLMultisampleRenderTarget : T.WebGLRenderTarget)(4, 4, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat });
    bloom = new T.UnrealBloomPass(new T.Vector2(64, 64), .16, .45, 1.7);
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
    new ResizeObserver(() => E.resize()).observe(box);
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); E.lost = true; document.body.classList.add('gl-lost'); });
    canvas.addEventListener('webglcontextrestored', () => { E.lost = false; document.body.classList.remove('gl-lost'); E.dirty = true; });
    E.resize();
  };
  /* A scene with the shared studio light rig. span = width in metres that shadows must cover. */
  E.stage = (span, o = {}) => {
    const s = new T.Scene(); s.environment = envRT.texture; s.background = o.space ? new T.Color(0x01040c) : null; // otherwise the page's light backdrop shows
    if (!o.space) {
      s.add(new T.HemisphereLight(0xbfd6e2, 0x2a2620, .28));
      const k = new T.DirectionalLight(0xffe7c8, 1.75), L = span; k.position.set(-L * .35, L * .8, L * .45); k.castShadow = true;
      k.shadow.mapSize.set(2048, 2048); const c = k.shadow.camera; c.left = -L * .62; c.right = L * .62; c.top = L * .4; c.bottom = -L * .4; c.near = L * .1; c.far = L * 2; k.shadow.bias = -.0004; k.shadow.normalBias = L * .0012; k.shadow.radius = 3;
      const r = new T.DirectionalLight(0x9fd4f0, .7); r.position.set(L * .5, L * .4, -L * .7); s.add(k, r);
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
    const t = new T.Vector3(...c.target); return { t, p: new T.Vector3(...c.dir).normalize().multiplyScalar(d).add(t), d };
  }
  E.home = now => {
    if (!sim) return; const q = homePose(); moved = false; zoomTo = null;
    ctl.minDistance = q.d * (sim.cam.min || .3); ctl.maxDistance = q.d * (sim.cam.max || 1.6); ctl.maxPolarAngle = sim.cam.maxPolar || 1.48; ctl.minPolarAngle = .12;
    cam.near = q.d * .02; cam.far = q.d * 12; cam.updateProjectionMatrix();
    if (now || reduced()) { ctl.target.copy(q.t); cam.position.copy(q.p); ctl.update(); flying = null; } else flying = { u: 0, p0: cam.position.clone(), t0: ctl.target.clone(), ...q };
    E.dirty = true;
  };
  E.zoom = k => { moved = true; flying = null; const d = cam.position.distanceTo(ctl.target); zoomTo = K.clamp((zoomTo || d) * k, ctl.minDistance, ctl.maxDistance); E.dirty = true; };
  E.orbit = (da, dp) => { moved = true; flying = null; const o = cam.position.clone().sub(ctl.target), s = new T.Spherical().setFromVector3(o); s.theta += da; s.phi = K.clamp(s.phi + dp, ctl.minPolarAngle, ctl.maxPolarAngle); cam.position.copy(ctl.target).add(o.setFromSpherical(s)); E.dirty = true; };
  E.resize = () => {
    if (!R) return; const r = box.getBoundingClientRect(); W = Math.max(2, Math.round(r.width)); H = Math.max(2, Math.round(r.height)); 
    R.setPixelRatio(pr); R.setSize(W, H, false); const w = Math.round(W * pr), h = Math.round(H * pr); rt.setSize(w, h); bloom.setSize(w >> 1, h >> 1);
    if (sim && !moved) E.home(true); E.dirty = true;
  };
  E.cameraTick = dt => {
    if (flying) { flying.u = Math.min(1, flying.u + dt / .6); const k = K.smooth(flying.u); cam.position.lerpVectors(flying.p0, flying.p, k); ctl.target.lerpVectors(flying.t0, flying.t, k); if (flying.u >= 1) flying = null; E.dirty = true; }
    if (zoomTo) { const o = cam.position.clone().sub(ctl.target), d = o.length(), n = reduced() ? zoomTo : d + (zoomTo - d) * Math.min(1, dt * 9); cam.position.copy(ctl.target).add(o.setLength(n)); if (Math.abs(n - zoomTo) < zoomTo * .002) zoomTo = null; E.dirty = true; }
    if (sim) { const p = sim.cam.pan || sim.cam.w * .3, c = sim.cam.target, t = ctl.target, ox = t.x, oy = t.y, oz = t.z; t.set(K.clamp(ox, c[0] - p, c[0] + p), K.clamp(oy, Math.max(c[1] - p * .3, sim.cam.floor || -9), c[1] + p * .5), K.clamp(oz, c[2] - p * .5, c[2] + p * .5)); cam.position.x += t.x - ox; cam.position.y += t.y - oy; cam.position.z += t.z - oz; }
    ctl.update();
  };
  E.render = () => {
    if (!sim || E.lost) return; const n = sim.views ? sim.views.length : 1, w = rt.width, h = rt.height; R.info.reset();
    const Hs = n > 1 ? H - barH : H; // split views stop above the control bar
    cam.aspect = W / (Hs / n);
    if (n === 1) { const [a, b] = insets(); cam.setViewOffset(W, H, 0, (b - a) / 2, W, H); } else cam.clearViewOffset();
    cam.updateProjectionMatrix(); R.setRenderTarget(rt); rt.scissorTest = false; R.clear();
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
    R.setRenderTarget(null); quad.render(R);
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
    act.sort((a, b) => b.pr - a.pr || b.y - a.y); const put = [];
    for (const a of act) {
      const cx = K.clamp(a.x, a.w / 2 + 6, W - a.w / 2 - 6); let ty = a.y - a.lift - a.h, tries = 0, hit;
      const min = n > 1 ? (h < 150 ? 4 : 30) : 44;
      do { hit = put.find(p => Math.abs(p.cx - cx) < (p.w + a.w) / 2 + 4 && ty < p.ty + p.h + 3 && ty + a.h + 3 > p.ty); if (hit) ty = hit.ty - a.h - 4; } while (hit && ++tries < 12);
      if (ty < min) { ty = min; if (put.some(p => Math.abs(p.cx - cx) < (p.w + a.w) / 2 + 4 && ty < p.ty + p.h + 3 && ty + a.h + 3 > p.ty)) { a.e.style.display = 'none'; a.e._s = false; continue; } } // no room: the more important label stays
      put.push({ cx, w: a.w, h: a.h, ty });
      a.e.style.transform = `translate(${(cx - a.w / 2).toFixed(1)}px,${(y0 + ty).toFixed(1)}px)`;
      const L = a.y - ty - a.h, i = a.e.lastChild; i.style.height = Math.max(0, L).toFixed(0) + 'px'; i.style.left = K.clamp(a.x - cx + a.w / 2, 4, a.w - 4).toFixed(0) + 'px';
    }
  }
  /* Step quality down on slow devices instead of dropping frames. */
  let acc = 0, cnt = 0;
  E.tune = ms => { if (!E.adaptive) return; acc += ms; if (++cnt < 45) return; const a = acc / cnt; acc = cnt = 0; if (a > 34 && lvl < 3) { lvl++; if (lvl === 1) { pr = Math.min(pr, 1); E.resize(); } if (lvl === 2) bloomOn = false; if (lvl === 3) { pr = .75; plain(sim); E.resize(); } } E.stats.level = lvl; };
  E.disposeSim = s => { s.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); for (const m of [].concat(o.material || [])) { for (const k in m) if (m[k] && m[k].isTexture && k !== 'envMap') m[k].dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); if (o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } }); };
})();

/* ===== models/people ===== */
/* Articulated people, 1.7 m tall, facing +x. Feet are placed by inverse kinematics so they do not slide. */
(function () {
  const K = LAB.kit, S = LAB.sdf, M = K.mat, T = THREE;
  const TH = .425, SH = .415, AN = .085, HIP = .9;
  const G = {
    head: () => K.once('g-head', () => S.mesh((x, y, z) => {
      let d = S.ell(x, y, z, -.008, .125, 0, .094, .105, .076);
      d = S.smin(d, S.ell(x, y, z, .022, .062, 0, .062, .062, .054), .05);
      d = S.smin(d, S.cap(x, y, z, [.086, .118, 0], [.106, .092, 0], .007, .013), .022);
      d = S.smin(d, S.ell(x, y, z, .083, .055, 0, .010, .008, .022), .014);
      const az = Math.abs(z); d = S.smax(d, -S.ell(x, y, az, .098, .124, .033, .018, .013, .02), .016);
      d = S.smin(d, S.ell(x, y, az, -.012, .108, .078, .017, .029, .009), .008);
      return S.smin(d, S.cap(x, y, z, [-.022, -.1, 0], [-.012, .05, 0], .05, .046), .03);
    }, [-.13, -.13, -.11], [.14, .25, .11], .0085)),
    short: () => K.once('g-short', () => S.mesh((x, y, z) => S.smax(S.ell(x, y, z, -.016, .137, 0, .104, .112, .086), .07 + x * .95 - (y - .125) * .95 + Math.max(0, .06 - y) * 1.5 - .055, .018), [-.14, 0, -.11], [.13, .28, .11], .0085)),
    long: () => K.once('g-long', () => S.mesh((x, y, z) => {
      let d = S.smax(S.ell(x, y, z, -.016, .135, 0, .107, .116, .092), .05 + x * 1.0 - (y - .125) * .8 - .05, .02);
      return S.smin(d, S.box(x, y, z, -.07, .02, 0, .04, .12, .08, .038), .05);
    }, [-.15, -.14, -.12], [.13, .28, .12], .0095)),
    torso: () => K.once('g-torso', () => S.mesh((x, y, z) => {
      let d = S.ell(x, y, z, 0, .36, 0, .118, .2, .172);
      d = S.smin(d, S.ell(x, y, z, .004, .11, 0, .108, .19, .148), .09);
      d = S.smin(d, S.cap(x, y, Math.abs(z), [-.01, .475, .05], [-.01, .462, .155], .062, .06), .07);
      d = S.smin(d, S.cap(x, y, z, [-.012, .5, 0], [-.012, .555, 0], .066, .058), .03);
      return S.smax(d, -y - .035, .02);
    }, [-.17, -.06, -.26], [.17, .64, .26], .0165)),
    pelvis: () => K.once('g-pelvis', () => S.mesh((x, y, z) => S.smin(S.ell(x, y, z, 0, .02, 0, .112, .1, .15), S.cap(x, y, Math.abs(z), [0, 0, .08], [0, -.09, .085], .088, .08), .05), [-.16, -.2, -.2], [.16, .16, .2], .0165)),
    thigh: () => K.once('g-thigh', () => S.mesh((x, y, z) => S.smin(S.cap(x, y, z, [0, 0, 0], [0, -TH, 0], .083, .058), S.ell(x, y, z, .012, -.16, 0, .076, .17, .074), .04), [-.12, -.52, -.12], [.12, .11, .12], .015)),
    shin: () => K.once('g-shin', () => S.mesh((x, y, z) => S.smax(S.smin(S.cap(x, y, z, [0, 0, 0], [0, -SH + .01, 0], .059, .05), S.ell(x, y, z, -.02, -.12, 0, .056, .13, .053), .04), -(y + SH - .012), .01), [-.1, -.47, -.09], [.1, .08, .09], .014)),
    shoe: () => K.once('g-shoe', () => S.mesh((x, y, z) => S.smax(S.smin(S.cap(x, y, z, [-.035, -.045, 0], [.125, -.056, .004], .046, .036), S.cap(x, y, z, [-.022, -.03, 0], [-.012, .02, 0], .043, .044), .05), -(y + .07), .008), [-.1, -.1, -.07], [.19, .08, .07], .0105)),
    sole: () => K.once('g-sole', () => S.mesh((x, y, z) => S.smax(S.cap(x, 0, z, [-.035, 0, 0], [.128, 0, .004], .052, .043), Math.abs(y + .074) - .011, .008), [-.11, -.1, -.08], [.2, -.05, .08], .0095)),
    upper: () => K.once('g-upper', () => S.mesh((x, y, z) => S.cap(x, y, z, [0, 0, 0], [0, -.275, 0], .058, .043), [-.09, -.35, -.09], [.09, .09, .09], .013)),
    fore: () => K.once('g-fore', () => S.mesh((x, y, z) => S.cap(x, y, z, [0, 0, 0], [0, -.225, 0], .044, .034), [-.07, -.29, -.07], [.07, .07, .07], .012)),
    hand: () => K.once('g-hand', () => S.mesh((x, y, z) => {
      let d = S.box(x, y, z, 0, -.045, 0, .031, .044, .013, .012);
      for (let i = 0; i < 4; i++) d = S.smin(d, S.cap(x, y, z, [-.022 + i * .0148, -.08, 0], [-.018 + i * .0125, -.142 + Math.abs(i - 1.6) * .007, -.004], .0078, .0066), .006);
      d = S.smin(d, S.cap(x, y, z, [.026, -.03, 0], [.048, -.083, -.006], .011, .008), .014);
      return S.smin(d, S.cap(x, y, z, [0, .03, 0], [0, -.01, 0], .026, .025), .02);
    }, [-.055, -.17, -.05], [.07, .07, .05], .0055)),
    pack: () => K.once('g-pack', () => S.mesh((x, y, z) => S.smin(S.box(x, y, z, -.175, .29, 0, .075, .2, .135, .055), S.box(x, y, z, -.245, .2, 0, .035, .09, .1, .03), .03), [-.32, .04, -.18], [-.06, .53, .18], .014))
  };
  LAB.person = o => {
    const g = new T.Group(), body = new T.Group(); g.add(body); body.position.y = HIP;
    const add = (p, geo, mat, pos, rot) => { const m = K.mesh(geo, mat, pos, rot); p.add(m); return m; };
    const top = M.cloth(o.top), bot = M.cloth(o.bottom), skin = M.skin(o.skin), shoe = M.satin(o.shoes || 0xe8e6e0);
    add(body, G.pelvis(), bot);
    const chest = new T.Group(); body.add(chest); chest.position.y = .06; add(chest, G.torso(), top);
    const head = new T.Group(); chest.add(head); head.position.set(-.004, .585, 0); add(head, G.head(), skin); add(head, o.long ? G.long() : G.short(), M.satin(o.hair));
    const eye = K.once('g-eye', () => new T.SphereGeometry(.0105, 16, 12)), iris = K.once('g-iris', () => new T.SphereGeometry(.0088, 12, 10));
    for (const s of [-1, 1]) {
      add(head, eye, M.satin(0xf4f2ee), [.0745, .123, s * .032]); add(head, iris, M.metal(0x1c1512, .2), [.0785, .1235, s * .032]);
      add(head, K.once('g-brow', () => K.tube([[.09, .143, .018], [.0915, .149, .034], [.081, .145, .05]], .0038, 10, 6)), M.satin(o.hair), null, null).scale.z = s;
    }
    if (o.pack) { add(chest, G.pack(), M.cloth(o.pack)); for (const s of [-1, 1]) add(chest, K.once('g-strap', () => K.tube([[-.11, .5, .1], [0, .535, .105], [.112, .42, .11], [.1, .24, .13], [-.08, .14, .13]], .013, 40, 8, false, .55)), M.cloth(o.pack)).scale.z = s; }
    const legs = [], arms = [];
    for (const s of [1, -1]) {
      const th = new T.Group(), sh = new T.Group(), ft = new T.Group(); th.position.set(0, 0, s * .085); sh.position.y = -TH; ft.position.y = -SH; th.add(sh); sh.add(ft); body.add(th);
      add(th, G.thigh(), bot); add(sh, G.shin(), bot); add(ft, G.shoe(), shoe); add(ft, G.sole(), M.satin(0xf2f0ea)); legs.push({ th, sh, ft });
      const up = new T.Group(), fo = new T.Group(), ha = new T.Group(); up.position.set(-.008, .462, s * .2); fo.position.y = -.275; ha.position.y = -.235; up.add(fo); fo.add(ha); chest.add(up);
      add(up, G.upper(), top); add(fo, G.fore(), o.sleeve === false ? skin : top); add(ha, G.hand(), skin, null, [0, Math.PI / 2 * 0, 0]); arms.push({ up, fo, ha, s });
    }
    const leg = (L, dx, dy, pitch) => { // ankle target relative to the hip
      const d = Math.min(Math.hypot(dx, dy), TH + SH - .002), base = Math.atan2(dx, -dy);
      const a = Math.acos(K.clamp((TH * TH + d * d - SH * SH) / (2 * TH * d), -1, 1)), k = Math.acos(K.clamp((TH * TH + SH * SH - d * d) / (2 * TH * SH), -1, 1));
      L.th.rotation.z = base + a; L.sh.rotation.z = -(Math.PI - k); L.ft.rotation.z = -(base + a) + (Math.PI - k) + pitch;
    };
    const P = { g, head, chest, arms, phase: 0, seated: false };
    /* dist: distance walked over the supporting surface since the last call; speed sets the stride. */
    P.walk = (dist, speed) => {
      const sp = Math.abs(speed), amp = K.smooth(sp / .35), S0 = K.clamp(.78 + .28 * sp, .78, 1.16);
      P.phase = (P.phase + Math.abs(dist) / S0) % 1; const ST = .56, half = S0 * ST / 2, feet = [];
      for (let i = 0; i < 2; i++) {
        const p = (P.phase + i * .5) % 1; let x, y = AN, pit = 0, st = p < ST;
        if (st) { const u = p / ST; x = half * (1 - 2 * u); const off = K.clamp((u - .62) / .38, 0, 1); y += off * off * .055; pit = -off * off * .5 + K.clamp(1 - u / .16, 0, 1) * .2; } else { const u = (p - ST) / (1 - ST); x = -half * Math.cos(Math.PI * u); y += .055 * (1 - u) * (1 - u) + Math.sin(Math.PI * u) * .075; pit = -.5 * (1 - u) * (1 - u) + .2 * u; }
        feet.push({ x: x * amp, y: AN + (y - AN) * amp, pit: pit * amp, st });
      }
      let h = HIP; for (const f of feet) if (f.st) h = Math.min(h, f.y + Math.sqrt(Math.max(.1, (TH + SH - .004) ** 2 - f.x * f.x)));
      body.position.y = h; feet.forEach((f, i) => leg(legs[i], f.x, f.y - h, f.pit));
      const sw = Math.cos(P.phase * Math.PI * 2) * amp;
      arms.forEach((a, i) => { const q = (i ? 1 : -1) * sw; a.up.rotation.set(a.s * -.07, 0, q * .42 * Math.min(1, sp)); a.fo.rotation.z = .16 + amp * .22 + Math.max(0, q) * .25; });
      chest.rotation.y = sw * .07; chest.rotation.z = -.03 * amp;
    };
    P.sit = seatY => { body.position.y = seatY + .1; legs.forEach((L, i) => leg(L, .43 + i * .03, AN - seatY - .1, 0)); arms.forEach(a => { a.up.rotation.set(a.s * -.05, a.s * -.1, .5); a.fo.rotation.set(0, 0, .95); a.ha.rotation.set(0, 0, .1); }); chest.rotation.z = .04; };
    P.point = () => { arms[1].up.rotation.set(.1, 0, 1.45); arms[1].fo.rotation.z = .1; };
    P.wave = t => { arms[0].up.rotation.set(-.3, 0, 2.6); arms[0].fo.rotation.set(Math.sin(t * 5) * .3, 0, .4); };
    P.walk(0, 0); g.scale.setScalar(o.scale || 1); return P;
  };
  LAB.cast = {
    student: () => LAB.person({ skin: 0x8d5a3b, hair: 0x17110e, top: 0xd9483b, bottom: 0x2b3a55, shoes: 0xf1efe9, pack: 0xe0a92e }),
    observer: () => LAB.person({ skin: 0xe0ac86, hair: 0x4a2c1a, top: 0xd99a2b, bottom: 0x39424a, shoes: 0x5a3a26, long: true }),
    passenger: () => LAB.person({ skin: 0x6b4229, hair: 0x0f0c0a, top: 0x2f9db5, bottom: 0x4a4238, shoes: 0xdedbd2 }),
    walker: () => LAB.person({ skin: 0xc98f66, hair: 0x2a1a12, top: 0x7a4fa3, bottom: 0x24303c, shoes: 0xf1efe9, long: true }),
    friend: () => LAB.person({ skin: 0xf0c4a2, hair: 0x7b4a22, top: 0x4b8f5b, bottom: 0x3a3f4c, shoes: 0x2b2f36 })
  };
})();

/* ===== models/vehicles ===== */
/* Car and train coach, built to real proportions (metres). Vehicles face +x. */
(function () {
  const K = LAB.kit, S = LAB.sdf, M = K.mat, T = THREE;
  const lowP = S.poly([[-2.06, .3], [-2.1, .55], [-2.05, .88], [-1.75, .97], [.95, .95], [1.62, .83], [1.98, .68], [2.08, .46], [2.02, .24], [-2.0, .24]]);
  const topP = S.poly([[-1.98, .9], [-1.62, 1.33], [-1.15, 1.44], [-.1, 1.46], [.3, 1.41], [1.1, .9]]);
  const w1 = S.poly([[.9, 1.0], [.26, 1.355], [-.17, 1.38], [-.17, 1.0]]), w2 = S.poly([[-.25, 1.0], [-.25, 1.38], [-1.02, 1.36], [-1.36, 1.2], [-1.48, 1.0]]);
  const fr = S.poly([[-.66, 1.0], [-.5, 1.37], [.5, 1.37], [.66, 1.0]]);
  const halfW = (x, y) => .885 - .13 * Math.pow(Math.abs(x) / 2.1, 5) - .1 * Math.pow((y - .6) / .42, 2) * .55;
  const cabin = (x, y, z, inset) => S.smax(topP(x, y) + inset, (Math.abs(z) - (.79 - (y - .92) * .44) + inset) * .92, .1);
  const WB = 1.29, WR = .325;
  const shell = (x, y, z) => {
    const az = Math.abs(z); let d = S.smax(lowP(x, y) - .03, az - halfW(x, y), .11);
    d = S.smin(d, cabin(x, y, z, 0), .035);
    for (const wx of [-WB, WB]) { const r = Math.hypot(x - wx, y - WR); d = S.smin(d, S.smax(S.smax(r - .435, Math.abs(az - .8) - .085, .05), .27 - y, .03), .05); d = S.smax(d, -Math.max(r - .375, .56 - az), .02); }
    return d;
  };
  const car = (x, y, z) => {
    let d = shell(x, y, z); if (y < .5) return d;
    const az = Math.abs(z);
    d = Math.max(d, -Math.max(cabin(x, y, z, .05), .86 - y));
    d = Math.max(d, -S.box(x, y, z, -.28, .8, 0, 1.12, .3, .68, .05));
    d = S.smax(d, -Math.max(Math.min(w1(x, y), w2(x, y)), .5 - az), .02);
    return S.smax(d, -Math.max(fr(z, y), .3 - Math.abs(x + .35)), .02);
  };
  const decal = (lo, hi, reg, out = .007, h = .016) => S.mesh((x, y, z) => S.smax(shell(x, y, z) - out, reg(x, y, z), .012), lo, hi, h);
  const carGeo = () => K.once('car', () => ({
    body: S.mesh(car, [-2.2, .12, -1.0], [2.2, 1.56, 1.0], .03),
    glass: S.mesh((x, y, z) => S.smax(cabin(x, y, z, .018), .95 - y, .01), [-2.05, .85, -.85], [1.2, 1.52, .85], .04),
    head: decal([1.3, .5, -.95], [2.15, .85, .95], (x, y, z) => S.box(x, y, Math.abs(z), 1.86, .655, .66, .32, .045, .15, .03)),
    tail: decal([-2.2, .6, -.95], [-1.6, .98, .95], (x, y, z) => S.box(x, y, Math.abs(z), -2.0, .8, .68, .3, .05, .17, .03)),
    grille: decal([1.6, .25, -.75], [2.2, .62, .75], (x, y, z) => S.box(x, y, z, 2.0, .42, 0, .3, .085, .56, .05)),
    skirt: decal([-1.0, .1, -.95], [1.0, .4, .95], (x, y, z) => S.box(x, y, z, 0, .25, 0, .88, .06, 1, .02), .006, .025),
    seam: (() => { const zAt = (x, y) => { let z = .95; for (let i = 0; i < 30; i++) z -= shell(x, y, z) * .8; return z + .001; }, ln = p => { const q = []; for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < 6; k++) { const x = K.lerp(p[i][0], p[i + 1][0], k / 6), y = K.lerp(p[i][1], p[i + 1][1], k / 6); q.push([x, y, zAt(x, y)]); } return K.tube(q, .0045, 60, 5); };
      const rim = (v, at) => { const q = []; v.forEach((p, i) => { const n = v[(i + 1) % v.length], c = Math.max(2, Math.round(Math.hypot(n[0] - p[0], n[1] - p[1]) / .06)); for (let k = 0; k < c; k++) q.push(at(K.lerp(p[0], n[0], k / c), K.lerp(p[1], n[1], k / c))); }); return K.tube(q, .013, 150, 6, true); };
      const xAt = (z, y) => { let x = 1.4; for (let i = 0; i < 40; i++) x -= cabin(x, y, z, 0) * .7; return x; };
      return [rim([[.9, 1.0], [.26, 1.355], [-.17, 1.38], [-.17, 1.0]], (x, y) => [x, y, zAt(x, y) - .006]), rim([[-.25, 1.0], [-.25, 1.38], [-1.02, 1.36], [-1.36, 1.2], [-1.48, 1.0]], (x, y) => [x, y, zAt(x, y) - .006]), rim([[-.66, 1.0], [-.5, 1.37], [.5, 1.37], [.66, 1.0]], (z, y) => [xAt(z, y) - .004, y, z]), ln([[.86, .93], [.82, .5], [.76, .34], [-.2, .34], [-.21, .6], [-.21, .93]]), ln([[-.24, .34], [-.8, .34], [-.98, .6], [-1.2, .75], [-1.32, .93]])]; })()
  }));
  function wheelGeo() {
    return K.once('wheel', () => {
      const tire = K.lathe([[.2, -.09], [.235, -.105], [.29, -.105], [.315, -.092], [.325, -.06], [.325, .06], [.315, .092], [.29, .105], [.235, .105], [.2, .09]], 48); tire.rotateX(Math.PI / 2);
      const rim = K.lathe([[.19, -.085], [.222, -.1], [.218, -.07], [.195, -.03], [.195, .07], [.222, .1], [.19, .085]], 48); rim.rotateX(Math.PI / 2);
      const b = new K.Batch(), sp = K.extrude([[-.028, .03], [.028, .03], [.017, .2], [-.017, .2]], .03, .006);
      for (let i = 0; i < 10; i++) b.add(sp, M.metal(0xc9ced2, .25), [0, 0, .07], [0, 0, i * Math.PI / 5 + (i % 2 ? -.1 : .1)]);
      b.add(rim, M.metal(0xc9ced2, .25)); b.add(tire, M.rubber()); const hub = K.cyl(.05, .055, .05, 24); hub.rotateX(Math.PI / 2); b.add(hub, M.metal(0xc9ced2, .25), [0, 0, .07]);
      const disc = K.cyl(.145, .145, .012, 32); disc.rotateX(Math.PI / 2); b.add(disc, M.metal(0x7d8489, .4), [0, 0, 0]);
      const bk = K.cyl(.19, .19, .02, 32); bk.rotateX(Math.PI / 2); b.add(bk, M.dark(), [0, 0, -.05]);
      return b;
    });
  }
  LAB.car = (color, driver) => {
    const g = new T.Group(), geo = carGeo(), wheels = [], b = new K.Batch();
    g.add(K.mesh(geo.body, M.paint(color)));
    b.add(geo.head, M.glow(0xfff0d0, 1.5)).add(geo.tail, M.glow(0xd01812, .9)).add(geo.grille, M.dark()).add(geo.skirt, M.dark());
    for (const s of [1, -1]) {
      for (const q of geo.seam) b.add(q, M.dark(), [0, 0, 0], s < 0 ? [0, 0, 0] : [0, 0, 0], [1, 1, s]);
      b.add(K.rbox(.15, .11, .17, .04, 3), M.paint(color), [.72, 1.03, s * .93]).add(K.rbox(.05, .03, .14, .01), M.dark(), [.74, .99, s * .84]);
      for (const x of [-.12, -1.08]) b.add(K.rbox(.17, .024, .02, .009), M.metal(0xc9ced2, .25), [x, .8, s * .875]);
      for (const x of [.15, -.85]) { b.add(K.rbox(.46, .14, .46, .05), M.satin(0x2a2e33), [x, .62, s * .34]).add(K.rbox(.13, .56, .44, .05), M.satin(0x2a2e33), [x - .24, .88, s * .34], [0, 0, .16]).add(K.rbox(.08, .15, .24, .035), M.satin(0x2a2e33), [x - .3, 1.24, s * .34]); }
    }
    b.add(K.box(2.3, .05, 1.36), M.dark(), [-.25, .52, 0]).add(K.rbox(.3, .2, 1.34, .06), M.dark(), [.76, .9, 0]);
    b.add(K.box(3.4, .12, 1.1), M.dark(), [0, .24, 0]);
    const st = new T.TorusGeometry(.17, .014, 10, 32); b.add(st, M.dark(), [.5, .97, -.34], [0, Math.PI / 2, 0]);
    b.build(g); g.add(K.mesh(geo.glass, M.glass(0x5d7078, .34), null, null, false));
    if (driver) { const p = driver(); p.sit(.42); p.g.position.set(.1, .15, -.34); p.g.scale.setScalar(.85); p.arms.forEach(a => { a.up.rotation.z = .75; a.fo.rotation.z = .65; }); p.g.traverse(o => { o.castShadow = false; }); g.add(p.g); }
    for (const x of [-WB, WB]) for (const s of [1, -1]) { const w = new T.Group(), i = wheelGeo().build(new T.Group()); if (s < 0) i.rotation.y = Math.PI; w.add(i); w.position.set(x, WR, s * .775); g.add(w); wheels.push(w); }
    return { g, roll: x => wheels.forEach(w => { w.rotation.z = -x / WR; }) };
  };
})();

/* ===== models/scenery ===== */
/* Trees, street furniture, buildings and roads. */
(function () {
  const K = LAB.kit, S = LAB.sdf, M = K.mat, T = THREE;
  const treeGeo = (seed, n) => K.once('tree' + seed + '/' + n, () => {
    const r = K.rng(seed), blobs = [], P = [], N = [], C = [], tr = new K.Batch();
    tr.add(K.tube([[0, -.05, 0], [.02, .7, .01], [-.03, 1.5, .02], [.04, 2.3, 0]], .1, 24, 10), M.bark()).add(K.cyl(.1, .2, .3, 14), M.bark(), [0, .1, 0]);
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + r(), R = .35 + r() * .55, y = 2.1 + r() * 1.35; blobs.push([Math.cos(a) * R, y, Math.sin(a) * R, .5 + r() * .28]); tr.add(K.tube([[0, 1.4 + r() * .5, 0], [Math.cos(a) * R * .5, y - .35, Math.sin(a) * R * .5], [Math.cos(a) * R, y, Math.sin(a) * R]], .032, 8, 6), M.bark()); }
    blobs.push([0, 3.35, 0, .62]);
    const v = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), col = new T.Color();
    for (const B of blobs) for (let i = 0; i < n; i++) {
      v.set(r() - .5, r() - .5, r() - .5).normalize(); const R = B[3] * (.62 + .42 * Math.sqrt(r())), p = [B[0] + v.x * R, B[1] + v.y * R * .85, B[2] + v.z * R];
      a.set(r() - .5, r() - .5, r() - .5).normalize(); b.crossVectors(a, v).normalize(); const s = (.055 + r() * .05) * Math.sqrt(330 / n); a.multiplyScalar(s * 1.5); b.multiplyScalar(s * .75);
      const q = [[-a.x, -a.y, -a.z], [b.x, b.y, b.z], [a.x, a.y, a.z], [-b.x, -b.y, -b.z]]; col.setHSL(.25 + r() * .06, .42 + r() * .15, .17 + r() * .13 + Math.max(0, v.y) * .05).convertSRGBToLinear();
      for (const k of [0, 1, 2, 0, 2, 3]) { P.push(p[0] + q[k][0], p[1] + q[k][1], p[2] + q[k][2]); N.push(v.x, v.y * .8 + .25, v.z); C.push(col.r, col.g, col.b); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); K.metricUV(g);
    const tg = tr.build(new T.Group()).children[0].geometry; return { leaf: g, trunk: tg };
  });
  /* list: [x, y, z, scale] – one instanced draw per part */
  LAB.trees = (list, seed = 3, leaves = 260) => {
    const g = new T.Group(), t = treeGeo(seed, leaves), m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
    for (const [geo, mat] of [[t.trunk, M.bark()], [t.leaf, M.leaf()]]) { const I = new T.InstancedMesh(geo, mat, list.length); list.forEach((p, i) => I.setMatrixAt(i, m.compose(new T.Vector3(p[0], p[1], p[2]), q.setFromAxisAngle(up, i * 1.9), new T.Vector3(p[3], p[3], p[3])))); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; g.add(I); }
    return g;
  };
  LAB.lamp = (b, x, y, z, dir = 1, h = 3.7) => {
    const m = M.satin(0x20282b); b.add(K.lathe([[0, 0], [.17, 0], [.17, .05], [.12, .1], [.1, .34], [.075, .4], [.055, .6], [.04, h - .4], [.036, h - .1]], 24), m, [x, y, z]);
    b.add(K.tube([[0, h - .15, 0], [0, h + .08, dir * .08], [0, h + .2, dir * .35], [0, h + .17, dir * .72]], .03, 24, 10), m, [x, y, z]).add(K.rbox(.2, .07, .46, .03), m, [x, y + h + .16, z + dir * .85]).add(K.rbox(.15, .02, .38, .008), M.glow(0xffe2ae, 2.2), [x, y + h + .12, z + dir * .85]);
  };
  LAB.bench = (b, x, y, z, ry = 0) => {
    const c = Math.cos(ry), s = Math.sin(ry), at = (px, py, pz) => [x + px * c + pz * s, y + py, z - px * s + pz * c];
    for (let i = 0; i < 4; i++) b.add(K.rbox(1.6, .035, .095, .012), M.wood(), at(0, .45, -.16 + i * .11), [0, ry, 0]);
    for (let i = 0; i < 3; i++) b.add(K.rbox(1.6, .09, .03, .012), M.wood(), at(0, .6 + i * .12, -.24 - i * .03), [0, ry, 0]);
    for (const q of [-.62, .62]) b.add(K.rbox(.05, .44, .05, .012), M.satin(0x20282b), at(q, .22, .14), [0, ry, 0]).add(K.rbox(.05, .9, .05, .012), M.satin(0x20282b), at(q, .45, -.26), [0, ry, 0]).add(K.rbox(.05, .05, .46, .012), M.satin(0x20282b), at(q, .42, -.05), [0, ry, 0]);
  };
  LAB.house = (b, x, y, z) => {
    const wall = M.concrete(0xb9a58a), tr = M.satin(0xe9e4d8), w = 4.4, d = 2.6, h = 2.5;
    b.add(K.rbox(w, h, d, .03), wall, [x, y + h / 2, z]).add(K.rbox(w + .12, .22, d + .12, .03), M.concrete(0x6c6a66), [x, y + .11, z]);
    b.add(K.extrude([[-d / 2, 0], [d / 2, 0], [0, 1.15]], w - .02, .005), wall, [x, y + h, z], [0, Math.PI / 2, 0]);
    const sl = Math.hypot(d / 2 + .25, 1.35), an = Math.atan2(1.15, d / 2);
    for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const u = (i + .5) / 9 * sl - .12; b.add(K.rbox(w + .5, .05, sl / 9 + .06, .015), M.satin(i % 2 ? 0x7d3f2f : 0x74392b), [x, y + h + 1.2 - Math.sin(an) * u, z + s * Math.cos(an) * u], [s * (an - .07), 0, 0]); }
    b.add(K.rbox(.4, .9, .4, .02), M.concrete(0x8a5a48), [x - 1.3, y + h + 1.05, z - .4]);
    const f = z + d / 2;
    b.add(K.rbox(.86, 1.95, .08, .02), tr, [x, y + 1.0, f]).add(K.rbox(.72, 1.84, .1, .02), M.paint(0x1f5a63), [x, y + .97, f + .01]).add(K.cyl(.022, .022, .1, 12), M.metal(0xd4b04a, .2), [x + .27, y + .95, f + .08], [Math.PI / 2, 0, 0]).add(K.rbox(1.2, .14, .5, .03), M.concrete(0x6c6a66), [x, y + .07, f + .25]);
    for (const q of [-1.4, 1.4]) { b.add(K.rbox(1.0, 1.1, .07, .02), tr, [x + q, y + 1.4, f]).add(K.box(.86, .96, .02), M.glow(0xffc873, .85), [x + q, y + 1.4, f + .032]).add(K.rbox(.04, .96, .04, .008), tr, [x + q, y + 1.4, f + .05]).add(K.rbox(.86, .04, .04, .008), tr, [x + q, y + 1.4, f + .05]).add(K.rbox(1.14, .07, .2, .02), tr, [x + q, y + .84, f + .06]); }
  };
  /* Display plinth with a softly lit edge, as in a museum case. */
  LAB.plinth = (b, L, D, y, z = 0, th = .5) => {
    b.add(K.rbox(L, th, D, .06), M.satin(0x0a3058), [0, y - th / 2, z]);
    b.add(K.box(L - .16, .025, .02), M.glow(0xffc20e, .8), [0, y - th * .62, z + D / 2 + .004], [0, 0, 0], [1, 1, 1], true);
  };
})();

/* ===== models/path-tools ===== */
/* Paths, path ribbons, the displacement arrow, and the park and bench props used in this lab. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE;
  K.PATH = 0xdc143c; K.DISP = 0x0b4fb3;
  /* A path on the ground, resampled at equal steps of arc length. pts: [x, z]. */
  K.path = (pts, step = .05) => {
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = cum[cum.length - 1], raw = d => { let a = 0, b = cum.length - 1; d = K.clamp(d, 0, L); while (b - a > 1) { const m = a + b >> 1; if (cum[m] <= d) a = m; else b = m; } const u = (d - cum[a]) / (cum[b] - cum[a] || 1); return [K.lerp(pts[a][0], pts[b][0], u), K.lerp(pts[a][1], pts[b][1], u)]; };
    const n = Math.max(2, Math.ceil(L / step)), q = []; for (let i = 0; i <= n; i++) q.push(raw(L * i / n));
    return { L, n, pts: q, at: raw, heading: (d, e = .25) => { const a = raw(d - e), b = raw(d + e); return Math.atan2(a[1] - b[1], b[0] - a[0]); } };
  };
  K.spline = (pts, n = 600) => { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(p[0], 0, p[1])), false, 'centripetal'); return c.getPoints(n).map(p => [p.x, p.z]); };
  /* Flexible strip or cord with an oval section, for path ribbons and the measuring thread. */
  K.cord = (N, hw, hh, mat) => {
    const S = 8, g = new T.BufferGeometry(), P = new Float32Array((N + 1) * S * 3), Q = new Float32Array(P.length), ix = [];
    for (let i = 0; i < N; i++) for (let k = 0; k < S; k++) { const a = i * S + k, b = i * S + (k + 1) % S; ix.push(a, a + S, b, b, a + S, b + S); }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3)); g.setIndex(ix);
    const m = K.mesh(g, mat, null, null, false); m.frustumCulled = false;
    m.set = (pt, n) => {
      for (let i = 0; i <= n; i++) {
        const a = pt(Math.max(0, i - 1)), b = pt(Math.min(n, i + 1)), c = pt(i), l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, sx = -(b[2] - a[2]) / l, sz = (b[0] - a[0]) / l;
        for (let k = 0; k < S; k++) { const w = k / S * Math.PI * 2, u = Math.cos(w), v = Math.sin(w), o = (i * S + k) * 3; P[o] = c[0] + sx * u * hw; P[o + 1] = c[1] + v * hh; P[o + 2] = c[2] + sz * u * hw; const nl = Math.hypot(u / hw, v / hh); Q[o] = sx * u / hw / nl; Q[o + 1] = v / hh / nl; Q[o + 2] = sz * u / hw / nl; }
      }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; m.n = n; m.part(1);
    };
    m.part = f => { const c = Math.round(K.clamp(f, 0, 1) * (m.n || 0)); g.setDrawRange(0, c * S * 6); m.visible = c > 0; };
    return m;
  };
  K.ribbon = (color, path, y, hw = .09, max) => { const r = K.cord(max || path.n, hw, .022, M.glow(color, .75)); r.lay = p => r.set(i => [p.pts[i][0], y, p.pts[i][1]], p.n); r.lay(path); return r; };
  /* Straight arrow from the start point to the present position. */
  K.dispArrow = (y, r = .055) => {
    const g = new T.Group(), a = K.arrow(K.DISP, r); g.add(a);
    g.set = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0); g.position.set(x0, y, z0); g.rotation.y = L > 1e-6 ? Math.atan2(z0 - z1, x1 - x0) : 0; a.setLen(L); };
    return g;
  };
  K.spot = (color, r = .3) => K.mesh(K.lathe([[r, 0], [r * .96, r * .06], [r * .74, r * .06], [r * .72, 0]], 48), M.glow(color, .8), null, null, false);
  K.compass = (r = .75) => K.mesh(new T.CircleGeometry(r, 48).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: 0x9a9a9a, roughness: .8, map: K.canvasTex(256, 256, (g, w) => {
    g.fillStyle = '#f4f6f9'; g.fillRect(0, 0, w, w); g.translate(128, 128); g.strokeStyle = '#002147'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 120, 0, 7); g.stroke();
    for (let i = 0; i < 4; i++) { g.fillStyle = i ? '#002147' : '#dc143c'; g.beginPath(); g.moveTo(0, -62); g.lineTo(15, 0); g.lineTo(-15, 0); g.fill(); g.rotate(Math.PI / 2); }
    g.font = '700 50px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [['N', 0, -88], ['E', 90, 2], ['S', 0, 91], ['W', -88, 2]].forEach(([t, x, y], i) => { g.fillStyle = i ? '#002147' : '#dc143c'; g.fillText(t, x, y); });
  }) }), null, null, false);
  /* Compass direction in words. e = metres east, n = metres north. */
  LAB.bearing = (e, n) => { if (Math.hypot(e, n) < .005) return 'none (zero)'; const a = Math.round(Math.atan2(Math.abs(n), Math.abs(e)) * 180 / Math.PI), ns = n > 0 ? 'north' : 'south', ew = e > 0 ? 'east' : 'west'; return a === 0 ? ew : a === 90 ? ns : `${a}° ${ns} of ${ew}`; };
  LAB.busStop = (b, x, y, z) => {
    const m = M.satin(0x20344c), f = M.metal(0xb4bbc0, .3);
    for (const s of [-1.1, 1.1]) for (const d of [-.45, .45]) b.add(K.rbox(.07, 2.3, .07, .02), m, [x + s, y + 1.15, z + d]);
    b.add(K.rbox(2.6, .09, 1.3, .035), m, [x, y + 2.34, z]).add(K.rbox(2.62, .03, 1.32, .01), M.satin(0xffc20e), [x, y + 2.28, z]);
    b.add(K.box(2.1, 1.7, .015), M.glass(0xbfe0ea, .2), [x, y + 1.25, z - .45]).add(K.box(.015, 1.7, .82), M.glass(0xbfe0ea, .2), [x + 1.1, y + 1.25, z]);
    b.add(K.rbox(1.6, .06, .34, .02), M.wood(), [x, y + .46, z - .22]); for (const s of [-.6, .6]) b.add(K.rbox(.05, .44, .28, .015), f, [x + s, y + .22, z - .22]);
    b.add(K.cyl(.03, .03, 2.5, 16), f, [x - 1.55, y + 1.25, z + .4]).add(K.rbox(.05, .5, .5, .02), M.satin(0x1f74d6), [x - 1.55, y + 2.45, z + .4], [0, Math.PI / 2, 0]).add(K.rbox(.3, .2, .02, .008), M.satin(0xffffff), [x - 1.55, y + 2.47, z + .43]);
  };
  /* Six-wheeled teaching rover, 0.7 m long, facing +x. */
  LAB.rover = () => {
    const g = new T.Group(), b = new K.Batch(), wh = [], al = M.metal(0xc3c9cd, .28), dk = M.dark();
    b.add(K.rbox(.56, .13, .34, .035, 3), M.paint(0xe8e4da), [0, .235, 0]).add(K.rbox(.5, .05, .3, .015), dk, [0, .165, 0]).add(K.rbox(.12, .09, .28, .025, 3), M.paint(0xd9601f), [.27, .22, 0]);
    b.add(K.rbox(.36, .014, .4, .005), dk, [-.09, .32, 0]); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) b.add(K.rbox(.078, .006, .088, .002), K.once('cell', () => new T.MeshPhysicalMaterial({ color: 0x15356b, roughness: .18, metalness: .5, clearcoat: 1 })), [-.216 + i * .084, .33, -.144 + j * .096]);
    b.add(K.cyl(.016, .02, .3, 20), al, [.17, .44, 0]).add(K.rbox(.085, .085, .19, .022, 3), M.paint(0xe8e4da), [.18, .62, 0]);
    for (const s of [-.05, .05]) { const c = K.cyl(.026, .03, .035, 24); c.rotateZ(Math.PI / 2); b.add(c, dk, [.232, .625, s]).add(new T.SphereGeometry(.019, 16, 12), M.glass(0x6fb7ff, .8), [.244, .625, s]); }
    b.add(K.cyl(.005, .005, .3, 10), al, [-.24, .47, .12]).add(new T.SphereGeometry(.013, 14, 10), M.glow(0xdc143c, 1.2), [-.24, .625, .12]);
    for (const s of [-1, 1]) { b.add(K.tube([[.25, .1, s * .2], [.12, .2, s * .2], [-.02, .19, s * .2], [-.12, .1, s * .2]], .014, 30, 10), al).add(K.tube([[-.02, .19, s * .2], [-.16, .18, s * .2], [-.26, .1, s * .2]], .014, 20, 10), al); b.add(K.rbox(.02, .04, .06, .008), M.glow(0xfff0d0, 1.4), [.327, .235, s * .09]); }
    b.build(g);
    const w = K.once('rwheel', () => { const q = new K.Batch(), t = K.lathe([[.045, -.035], [.085, -.045], [.095, -.03], [.095, .03], [.085, .045], [.045, .035]], 32); t.rotateX(Math.PI / 2); q.add(t, M.rubber()); const h = K.cyl(.055, .055, .06, 24); h.rotateX(Math.PI / 2); q.add(h, al); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; q.add(K.rbox(.014, .012, .084, .003), M.rubber(), [Math.cos(a) * .096, Math.sin(a) * .096, 0], [0, 0, a + Math.PI / 2]); } for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4; q.add(K.cyl(.009, .009, .066, 10).rotateX(Math.PI / 2), dk, [Math.cos(a) * .032, Math.sin(a) * .032, 0]); } return q; });
    for (const x of [-.25, 0, .25]) for (const s of [-1, 1]) { const o = w.build(new T.Group()); o.position.set(x, .1, s * .235); g.add(o); wh.push(o); }
    return { g, roll: d => wh.forEach(o => { o.rotation.z = -d / .1; }) };
  };
})();

/* ===== models/speed-tools ===== */
/* Shared timing helper, speedometer, traffic light and air-track apparatus. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE;
  /* Gives a scene a clock that runs from 0 to s.tmax seconds. */
  LAB.timed = (s, after) => {
    const end = () => { s.done = s.t >= s.tmax - 1e-6; if (after) after(); };
    s.t = 0; s.done = false; s.restart = () => { s.t = 0; s.done = false; };
    s.seek = t => { s.t = t > s.tmax - .05 ? s.tmax : t; end(); }; // the last slider step always reaches the end
    s.step = dt => { s.t = Math.min(s.tmax, s.t + dt); end(); };
    return s;
  };
  /* Speed that changes in straight-line steps. knots: [time, speed]. Distance is the exact area under each step. */
  K.profile = knots => {
    const cum = [0]; for (let i = 1; i < knots.length; i++) cum.push(cum[i - 1] + (knots[i][1] + knots[i - 1][1]) / 2 * (knots[i][0] - knots[i - 1][0]));
    const at = t => { let i = 1; while (i < knots.length - 1 && t > knots[i][0]) i++; const [t0, v0] = knots[i - 1], [t1, v1] = knots[i], h = t1 - t0, u = K.clamp(t - t0, 0, h), a = h ? (v1 - v0) / h : 0; return { v: v0 + a * u, s: cum[i - 1] + v0 * u + a * u * u / 2, trend: Math.sign(a) }; };
    return { at, T: knots[knots.length - 1][0], S: cum[cum.length - 1] };
  };
  /* Free-standing speedometer, 0 to 60 km/h. */
  LAB.speedometer = () => {
    const g = new T.Group(), b = new K.Batch(), R = 1.25, A0 = Math.PI * 7 / 6, SW = Math.PI * 4 / 3, up = 1.95;
    const face = K.canvasTex(512, 512, (c, w) => {
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.fillStyle = c.strokeStyle = '#002147'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 46px system-ui,sans-serif';
      for (let i = 0; i <= 60; i += 2) { const a = A0 - SW * i / 60, x = Math.cos(a), y = -Math.sin(a), big = i % 10 === 0; c.lineWidth = big ? 8 : 3; c.beginPath(); c.moveTo(x * 232, y * 232); c.lineTo(x * (big ? 198 : 214), y * (big ? 198 : 214)); c.stroke(); if (big) c.fillText(i, x * 160, y * 160); }
      c.fillStyle = '#63758b'; c.font = '600 40px system-ui,sans-serif'; c.fillText('km/h', 0, 110);
    });
    const ring = K.lathe([[R - .06, 0], [R + .08, 0], [R + .1, .08], [R + .06, .2], [R - .02, .2], [R - .06, .1]], 72); ring.rotateX(Math.PI / 2);
    const back = K.cyl(R, R, .08, 64); back.rotateX(Math.PI / 2);
    b.add(ring, M.metal(0xb9c0c6, .25), [0, up, 0]).add(back, M.satin(0x0a3058), [0, up, .02]).add(K.rbox(.16, .9, .12, .03), M.satin(0x20344c), [0, .42, -.03]).add(K.rbox(1.1, .1, .6, .04), M.satin(0x20344c), [0, .05, 0]); b.build(g);
    g.add(K.mesh(new T.CircleGeometry(R - .03, 64), new T.MeshStandardMaterial({ map: face, color: 0xb0b0b0, roughness: .6 }), [0, up, .075], null, false));
    const nd = new T.Group(), red = M.glow(0xdc143c, .8); nd.add(K.mesh(K.extrude([[-.2, -.05], [.95, -.014], [.95, .014], [-.2, .05]], .03, .004), red, null, null, false)); const cap = K.cyl(.11, .11, .07, 32); cap.rotateX(Math.PI / 2); nd.add(K.mesh(cap, M.dark(), null, null, false)); nd.position.set(0, up, .13); g.add(nd);
    return { g, set: ms => { nd.rotation.z = A0 - SW * K.clamp(ms * 3.6 / 60, 0, 1); } };
  };
  LAB.signal = () => {
    const g = new T.Group(), b = new K.Batch(), m = M.satin(0x20282b); b.add(K.lathe([[0, 0], [.17, 0], [.17, .06], [.06, .12], [.05, 1.9], [0, 1.9]], 24), m).add(K.rbox(.42, 1.12, .3, .06), M.satin(0x15191c), [0, 2.4, 0]);
    const lit = [0xff2a22, 0xffb020, 0x1fd46a].map((c, i) => { const y = 2.75 - i * .35, h = new T.CylinderGeometry(.15, .15, .16, 24, 1, true, Math.PI / 2, Math.PI); h.rotateX(Math.PI / 2); b.add(h, M.dark(), [0, y, .2]); const o = new T.MeshStandardMaterial({ color: new T.Color(c).multiplyScalar(.035), emissive: c, emissiveIntensity: 0, roughness: .35 }); g.add(K.mesh(new T.SphereGeometry(.125, 24, 14), o, [0, y, .13], null, false)); return o; });
    b.build(g); return { g, set: k => lit.forEach((o, i) => { o.emissiveIntensity = i === k ? 2.6 : 0; }) };
  };
  /* Air track with a glider. The track's base is y = 0 and its axis is x. */
  LAB.airTrack = (b, L, y) => {
    const al = M.metal(0x8f999f, .42), beam = K.extrude([[-.045, 0], [.045, 0], [0, .06]], L, .001); beam.rotateY(Math.PI / 2); b.add(beam, al, [0, y, 0]).add(K.rbox(L, .022, .1, .004), M.satin(0x2f4761), [0, y - .01, 0]);
    for (const x of [-L / 2 + .12, 0, L / 2 - .12]) b.add(K.rbox(.05, y - .02, .13, .008), M.satin(0x20344c), [x, (y - .02) / 2, 0]).add(K.rbox(.07, .012, .18, .005), M.dark(), [x, .006, 0]);
    const n = Math.floor(L / .03) - 2, h = new T.InstancedMesh(new T.CylinderGeometry(.0016, .0016, .0012, 8), M.dark(), n * 2), mx = new T.Matrix4(), q = new T.Quaternion(), one = new T.Vector3(1, 1, 1);
    for (let i = 0; i < n * 2; i++) { const s = i % 2 ? 1 : -1; h.setMatrixAt(i, mx.compose(new T.Vector3(-L / 2 + .045 + (i >> 1) * .03, y + .03, s * .0231), q.setFromEuler(new T.Euler(s * .927, 0, 0)), one)); } h.frustumCulled = false; return h;
  };
  LAB.glider = () => {
    const g = new T.Group(), b = new K.Batch(), v = K.extrude([[-.0465, .012], [0, .0745], [.0465, .012], [.0405, .009], [0, .063], [-.0405, .009]], .13, .001); v.rotateY(Math.PI / 2);
    b.add(v, M.satin(0x7d0a1c)).add(K.rbox(.03, .012, .03, .003), M.dark(), [0, .078, 0]).add(K.box(.02, .056, .0016), M.matte(0x182c46), [0, .11, 0]); return b.build(g);
  };
  /* Light gate: an arch over the track. The beam crosses the track along z. */
  LAB.gate = (color, y) => {
    const g = new T.Group(), b = new K.Batch(), m = M.satin(0x20344c), h = y + .2; for (const s of [-1, 1]) b.add(K.rbox(.022, h, .016, .004), m, [0, h / 2, s * .098]).add(K.rbox(.034, .034, .022, .006), M.dark(), [0, y + .115, s * .087]).add(K.rbox(.08, .012, .05, .004), m, [0, .006, s * .098]);
    b.add(K.rbox(.03, .022, .212, .006), M.paint(color), [0, h, 0]).add(K.box(.0015, .003, .2), M.glow(color, .8), [0, .003, .2]); b.build(g);
    const r = K.cyl(.0018, .0018, 1, 8); r.rotateX(Math.PI / 2); const bm = K.mesh(r, M.glow(0xff2430, 2), [0, y + .115, 0], null, false); g.add(bm);
    return { g, block: on => { bm.scale.z = on ? .077 : .154; bm.position.z = on ? .0385 : 0; } };
  };
  LAB.timerBox = () => {
    const g = new T.Group(), b = new K.Batch(), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 192; const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding;
    b.add(K.rbox(.4, .19, .13, .012), M.satin(0xe9edf2), [0, .1, 0]).add(K.rbox(.37, .15, .01, .004), M.dark(), [0, .103, .063]); for (const s of [-.14, .14]) b.add(K.cyl(.014, .016, .012, 16), M.dark(), [s, .004, .03]); b.build(g);
    g.add(K.mesh(new T.PlaneGeometry(.35, .131), new T.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveMap: tx, roughness: .5 }), [0, .103, .0688], null, false)); let last = '';
    return { g, set: s => { if (s === last) return; last = s; x.fillStyle = '#06131f'; x.fillRect(0, 0, 512, 192); x.fillStyle = '#ffc20e'; x.font = '700 128px ui-monospace,Menlo,Consolas,monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 256, 102); tx.needsUpdate = true; } };
  };
})();

/* ===== acceleration lab: shared set and helpers ===== */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt;
  const flat = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: 1 }, o));
  /* 360-degree desert proving ground at dusk: sky dome, sand, flat-topped hills all round. */
  function world(root) {
    const sky = K.canvasTex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); [[0, '#0b1d45'], [.3, '#28508c'], [.44, '#c9788a'], [.5, '#ffb866'], [.56, '#6b4a3a'], [1, '#4a3428']].forEach(s => gr.addColorStop(s[0], s[1])); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    root.add(K.mesh(new T.SphereGeometry(95, 32, 24), new T.MeshBasicMaterial({ map: sky, side: T.BackSide, depthWrite: false }), null, null, false));
    root.add(K.mesh(new T.CircleGeometry(94, 64).rotateX(-Math.PI / 2), flat(0x74523a), [0, -.78, 0], null, false));
    const r = K.rng(11), near = flat(0x6e4634), far = flat(0x835a55), b = new K.Batch();
    for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2 + r() * .1, d = 50 + r() * 28, h = 2 + r() * 6, w = 2.5 + r() * 5; b.add(K.cyl(w * .6, w, h, 7), d > 64 ? far : near, [Math.cos(a) * d, h / 2 - .8, Math.sin(a) * d], [0, r() * 3, 0], [1, 1, 1], true); }
    for (let i = 0; i < 70; i++) { const a = r() * Math.PI * 2, d = 15 + r() * 30, s = .15 + r() * .6; b.add(new T.DodecahedronGeometry(s, 0), near, [Math.cos(a) * d, -.78 + s * .4, Math.sin(a) * d], [r(), r(), r()], [1, 1, 1], true); }
    b.build(root);
  }
  /* Test track: plinth, asphalt, lane marks and a yellow start line. lanes = z positions. */
  function track(span, lanes, x0) {
    const st = LAB.engine.stage(21), b = new K.Batch(); world(st.root);
    LAB.plinth(b, 19, 8, -.16, 0, .6); b.add(K.rbox(18.8, .12, 7.8, .02), M.asphalt(), [0, -.1, 0]);
    for (const z of lanes) for (const s of [-.8, .8]) b.add(K.box(18.4, .006, .05), M.satin(0xdfe3e6), [0, -.035, z + s]);
    for (const z of lanes) b.add(K.box(.12, .008, 1.6), M.glow(0xffc20e, .8), [x0, -.032, z]);
    b.build(st.root); return st;
  }
  const car = (root, color, z) => { const c = LAB.car(color); c.g.scale.setScalar(.55); c.g.position.set(0, -.04, z); root.add(c.g); return c; };
  /* Velocity columns: one per second, height proportional to speed. */
  function columns(root, n, x, dx, z, color) {
    const m = M.glow(color, .55), list = [];
    for (let k = 0; k <= n; k++) { const o = K.mesh(K.box(.34, 1, .34), m, [x + k * dx, 0, z]); root.add(o); list.push(o); }
    return { list, x: k => x + k * dx, set(vals, t) { list.forEach((o, k) => { const v = vals[k]; o.visible = v !== undefined && t >= k - 1e-6; if (o.visible) { const h = Math.max(.02, v * .16); o.scale.y = h; o.position.y = h / 2 - .03; } }); } };
  }
  const colLabels = (s, col, z, vals, pre) => col.list.map((o, k) => ({ cls: 'cyan', text: () => (k === 0 ? pre : '') + F(vals()[k] || 0) + ' m/s at ' + k + ' s', show: () => o.visible && (k % 2 === 0 || k === vals().length - 1), at: v => v.set(col.x(k), o.scale.y, z), lift: 4, pr: 1 }));
  const dots = (root, n, z) => { const l = []; for (let k = 0; k < n; k++) { const d = K.spot(0xffffff, .14); d.position.z = z; root.add(d); l.push(d); } return l; };
  const flag = (root, z) => { const g = new T.Group(), b = new K.Batch(); b.add(K.cyl(.025, .03, 1.3, 12), M.metal(), [0, .65, 0]).add(K.extrude([[0, 1.3], [.55, 1.12], [0, .94]], .02, .003), M.satin(0x2e9e5b)); b.build(g); g.position.z = z; root.add(g); return g; };
  const CAM = { target: [0, 1.25, -.3], dir: [0, .27, 1], w: 20, h: 8.4, min: .3, max: 1.35, floor: 0, wNarrow: 17.5 };
  const sign = v => (v > 1e-9 ? '+' : '') + F(v);

  /* ----- 1: speeding up ----- */
  (function () {
    const X0 = -7.2, SC = .28, N = 5, Z = 1.2;
    LAB.tabs.push({
      title: 'Speeding up', table: true, tableTitle: 'Velocity every second', hold: 3,
      explain: 'Acceleration tells how much the velocity changes in each second. The car moves east and speeds up at a steady rate. Change its starting velocity and its acceleration.',
      params: [
        { key: 'u', type: 'range', label: 'Initial velocity, u', min: 0, max: 5, step: 1, dec: 0, unit: 'm/s', def: 0, physical: true },
        { key: 'a', type: 'range', label: 'Acceleration, a', min: .5, max: 2, step: .5, unit: 'm/s²', def: 2, physical: true },
        { key: 'time', type: 'time', label: 'Time (drag to scrub)', min: 0, max: N, step: .05, dec: 2, unit: 's' }
      ],
      reads: [{ k: 'u', label: 'Initial velocity, u', c: 'cyan' }, { k: 'v', label: 'Velocity now, v', c: 'cyan' }, { k: 'a', label: 'Acceleration, a', c: 'amber' }, { k: 's', label: 'Distance covered' }],
      steps: ['Press Play or Step. Watch the blue columns grow.', 'How much taller is each column than the one before?', 'White dots mark the car every second. Why do the gaps grow?', 'Double the acceleration. What happens to the steps between columns?'],
      remember: ['Acceleration = change in velocity ÷ time taken.', 'a = (v − u) ÷ t, so v = u + at.', 'The SI unit is metre per second squared (m/s²).'],
      auto: [{ set: { u: 0, a: 2 }, say: 'From rest at 2 m/s²: the velocity rises by 2 m/s every second.' }, { set: { u: 4, a: 1 }, say: 'Starting at 4 m/s: the velocity rises by 1 m/s every second.' }],
      note: 'Not to scale: the car is drawn larger than the road.',
      build() {
        const { scene, root } = track(21, [Z], X0), c = car(root, 0xd9601f, Z), col = columns(root, N, -5, 2, -1.9, K.DISP), dt = dots(root, N, Z + 1.05), fl = flag(root, Z - 1.1), vel = K.dispArrow(1.25, .05), acc = K.arrow(K.AMBER, .05);
        root.add(vel, acc); let vals = [];
        const s = LAB.timed({
          scene, root, tmax: N, cam: CAM,
          v: (t = s.t) => s.P.u + s.P.a * t, d: (t = s.t) => s.P.u * t + s.P.a * t * t / 2,
          reset() { s.restart(); vals = []; for (let k = 0; k <= N; k++) vals.push(s.v(k)); dt.forEach((o, i) => { o.position.x = X0 + s.d(i + 1) * SC; }); fl.position.x = X0 + s.d(N) * SC; },
          sync() { const x = X0 + s.d() * SC, v = s.v(); c.g.position.x = x; c.roll(s.d() * SC / .55); vel.set(x, Z, x + v * .2, Z); acc.position.set(x, 1.75, Z); acc.setLen(s.P.a * .8); col.set(vals, s.t); dt.forEach((o, i) => { o.visible = s.t >= i + 1 - 1e-6; }); },
          clock: () => 't = ' + F(s.t) + ' s',
          read() {
            const { u, a } = s.P, v = s.v(), rows = vals.map((w, k) => s.t >= k - 1e-6 ? [k + ' s', F(w) + ' m/s', k ? '+' + F(a) + ' m/s' : 'start', F(s.d(k)) + ' m'] : [k + ' s', '…', '…', '…']);
            const vd = s.t < .02 ? ['info', 'Ready', `The car starts at 0 m with a velocity of ${F(u)} m/s east.`] : s.done ? ['rest', `(${F(v)} − ${F(u)}) ÷ ${N} = ${F(a)} m/s²`, 'The velocity changed by the same amount each second: uniform acceleration.'] : ['info', `v = ${F(u)} + ${F(a)} × ${F(s.t)} = ${F(v)} m/s`, `Each second adds ${F(a)} m/s to the velocity.`];
            return { r: { u: F(u) + ' m/s', v: F(v) + ' m/s', a: F(a) + ' m/s² east', s: F(s.d()) + ' m' }, verdict: vd, table: { head: ['Time', { t: 'Velocity', c: 'cyan' }, 'Change in 1 s', 'Distance'], rows } };
          }
        });
        s.labels = [{ cls: 'cyan', text: () => 'v = ' + F(s.v()) + ' m/s →', at: v => v.set(c.g.position.x, 1.25, Z), lift: 2, pr: 4 }, { cls: 'amber', text: () => 'a = ' + F(s.P.a) + ' m/s² →', at: v => v.set(c.g.position.x, 1.8, Z), lift: 6, pr: 3 }, { text: 'Start', at: v => v.set(X0, 0, Z + 1.1), lift: -26, pr: 2 }, { text: 'Position at 5 s', at: v => v.set(fl.position.x, 1.35, Z - 1.1), pr: 2, show: () => !s.done }, ...colLabels(s, col, -1.9, () => vals, '')];
        return s;
      }
    });
  })();

  /* ----- 2: slowing down ----- */
  (function () {
    const SC = .35, Z = .8;
    LAB.tabs.push({
      title: 'Slowing down', table: true, tableTitle: 'Braking record', hold: 3,
      explain: 'A moving car brakes until it stops. Its velocity changes, so it is accelerating. Here the acceleration points opposite to the motion. East is positive (+) and west is negative (−).',
      params: [
        { key: 'u', type: 'range', label: 'Speed before braking', min: 4, max: 12, step: 2, dec: 0, unit: 'm/s', def: 10, physical: true },
        { key: 'b', type: 'range', label: 'Braking: velocity lost each second', min: 2, max: 5, step: 1, dec: 0, unit: 'm/s', def: 2, physical: true },
        { key: 'dir', type: 'choice', label: 'Car is moving', def: 1, physical: true, options: [{ v: 1, label: 'East →' }, { v: -1, label: '← West' }] },
        { key: 'time', type: 'time', label: 'Time (drag to scrub)', min: 0, max: 6, step: .05, dec: 2, unit: 's' }
      ],
      reads: [{ k: 'v', label: 'Velocity now', c: 'cyan' }, { k: 'a', label: 'Acceleration', c: 'amber' }, { k: 's', label: 'Braking distance so far' }, { k: 'm', label: 'Motion' }],
      steps: ['Press Play. Compare the directions of the two arrows.', 'Press Step to see the velocity after each second.', 'Brake harder. What happens to the stopping distance?', 'Drive west. What is the sign of the acceleration now?'],
      remember: ['Slowing down means the acceleration is opposite to the velocity.', 'Slowing down is often called retardation or deceleration.', 'A negative acceleration does not always mean slowing down. The sign shows direction.'],
      auto: [{ set: { u: 10, b: 2, dir: 1 }, say: 'Moving east and braking: the acceleration points west.' }, { set: { u: 10, b: 5, dir: 1 }, say: 'Harder braking: the car stops sooner and in a shorter distance.' }, { set: { u: 10, b: 2, dir: -1 }, say: 'Moving west and braking: the acceleration is positive.' }],
      note: 'Braking is taken as steady. The driver\'s reaction time is not included.',
      build() {
        const st = LAB.engine.stage(21), b = new K.Batch(); world(st.root);
        LAB.plinth(b, 19, 8, -.16, 0, .6); b.add(K.rbox(18.8, .12, 7.8, .02), M.asphalt(), [0, -.1, 0]); for (const z of [0, 1.6]) b.add(K.box(18.4, .006, .05), M.satin(0xdfe3e6), [0, -.035, z]); b.build(st.root);
        const { scene, root } = st, c = car(root, 0x1f74d6, Z), col = columns(root, 6, -6, 2, -1.9, K.DISP), line = K.mesh(K.box(.12, .008, 1.6), M.glow(0xffc20e, .8), [0, -.032, Z], null, false), fl = flag(root, Z - 1.1), vel = K.dispArrow(1.25, .05), acc = K.arrow(K.AMBER, .06);
        root.add(line, vel, acc); let vals = [], x0 = 0;
        const s = LAB.timed({
          scene, root, tmax: 5, cam: CAM,
          v: (t = s.t) => Math.max(0, s.P.u - s.P.b * t), d: (t = s.t) => { const q = Math.min(t, s.P.u / s.P.b); return s.P.u * q - s.P.b * q * q / 2; },
          reset() { s.tmax = s.P.u / s.P.b; s.restart(); x0 = -6.3 * s.P.dir; line.position.x = x0; fl.position.x = x0 + s.P.dir * s.d(s.tmax) * SC; vals = []; for (let k = 0; k <= Math.floor(s.tmax + 1e-6); k++) vals.push(s.v(k)); },
          sync() { const D = s.P.dir, x = x0 + D * s.d() * SC, v = s.v(); c.g.position.x = x; c.g.rotation.y = D > 0 ? 0 : Math.PI; c.roll(s.d() * SC / .55); vel.set(x, Z, x + D * v * .24, Z); acc.position.set(x, 1.8, Z); acc.setLen(s.done ? 0 : -D * s.P.b * .5); col.set(vals, s.t); },
          clock: () => 't = ' + F(s.t) + ' s',
          read() {
            const { u, b: br, dir: D } = s.P, v = s.v(), a = -D * br, way = D > 0 ? 'east' : 'west';
            const vd = s.t < .02 ? ['info', 'Ready', `The car is moving ${way} at ${F(u)} m/s. The brakes go on at the yellow line.`] : s.done ? ['rest', `a = (0 − (${sign(D * u)})) ÷ ${F(s.tmax)} = ${sign(a)} m/s²`, `The car stopped after ${F(s.tmax)} s, ${F(s.d())} m from the yellow line. A stopped car has zero velocity.`] : ['info', `a = ${sign(a)} m/s²`, `The car moves ${way}, but its acceleration points ${D > 0 ? 'west' : 'east'}, so it slows down.`];
            return { r: { v: sign(D * v) + ' m/s', a: s.done ? '0.0 m/s² (stopped)' : sign(a) + ' m/s²', s: F(s.d()) + ' m', m: s.done ? 'stopped' : s.t > 0 ? 'slowing down' : 'ready' }, verdict: vd,
              table: { head: ['Time', { t: 'Velocity', c: 'cyan' }, 'Distance'], rows: vals.map((w, k) => s.t >= k - 1e-6 ? [k + ' s', sign(D * w) + ' m/s', F(s.d(k)) + ' m'] : [k + ' s', '…', '…']) } };
          }
        });
        s.labels = [{ cls: 'cyan', text: () => { const v = s.v(); return v > .01 ? 'velocity ' + F(v) + ' m/s ' + (s.P.dir > 0 ? '→' : '←') : 'Stopped'; }, at: v => v.set(c.g.position.x, 1.25, Z), lift: 2, pr: 4 }, { cls: 'amber', text: () => 'a ' + (s.P.dir > 0 ? '← ' : '→ ') + F(s.P.b) + ' m/s²', show: () => !s.done, at: v => v.set(c.g.position.x, 1.85, Z), lift: 6, pr: 3 }, { text: 'Brakes on', at: v => v.set(x0, 0, Z + .9), lift: -26, pr: 2 }, { text: 'Stopping point', at: v => v.set(fl.position.x, 1.35, Z - 1.1), pr: 2 }, ...colLabels(s, col, -1.9, () => vals, '')];
        return s;
      }
    });
  })();

  /* ----- 3: uniform and non-uniform ----- */
  (function () {
    const X0 = -7.2, SC = .3, N = 6, ZA = .5, ZB = 2.4;
    const A = K.profile([[0, 0], [6, 12]]), B = { uneven: K.profile([[0, 0], [1, 5], [3, 7], [4, 7], [6, 12]]), same: A, steady: K.profile([[0, 6], [6, 6]]) };
    LAB.tabs.push({
      title: 'Uniform or not?', table: true, tableTitle: 'Change in velocity', hold: 3.5,
      explain: 'In uniform acceleration the velocity changes by equal amounts in equal times. Car A is always uniform. Choose how car B moves and compare their velocity columns.',
      params: [
        { key: 'k', type: 'choice', label: 'Motion of car B', def: 'uneven', physical: true, options: [{ v: 'uneven', label: 'Uneven' }, { v: 'same', label: 'Same as A' }, { v: 'steady', label: 'Steady velocity' }] },
        { key: 'time', type: 'time', label: 'Time (drag to scrub)', min: 0, max: N, step: .05, dec: 2, unit: 's' }
      ],
      reads: [{ k: 'va', label: 'Velocity of A', c: 'cyan' }, { k: 'aa', label: 'Acceleration of A', c: 'amber' }, { k: 'vb', label: 'Velocity of B', c: 'cyan' }, { k: 'ab', label: 'Acceleration of B', c: 'amber' }],
      steps: ['Press Step six times. Read the change in each second.', 'Compare the column heights of A (back row) and B (middle row).', 'Do A and B reach the same final velocity? Did they get there the same way?', 'Choose Steady velocity. What is its acceleration?'],
      remember: ['Uniform: equal changes of velocity in equal times.', 'Non-uniform: unequal changes of velocity in equal times.', 'Constant velocity means zero acceleration.', 'Average acceleration = total change in velocity ÷ total time.'],
      auto: [{ set: { k: 'uneven' }, say: 'A and B both reach 12 m/s in 6 s, but B gets there unevenly.' }, { set: { k: 'same' }, say: 'Both uniform: the columns rise in equal steps.' }, { set: { k: 'steady' }, say: 'B keeps the same velocity, so its acceleration is zero.' }],
      note: 'Changes in B\'s acceleration are treated as instant. Cars are not to scale.',
      build() {
        const { scene, root } = track(21, [ZA, ZB], X0), ca = car(root, 0xd9601f, ZA), cb = car(root, 0x2e9e5b, ZB), colA = columns(root, N, -6, 2, -2.9, K.PATH), colB = columns(root, N, -6, 2, -1.3, 0x2e9e5b);
        let va = [], vb = [];
        const s = LAB.timed({
          scene, root, tmax: N, cam: Object.assign({}, CAM, { dir: [0, .42, 1], h: 9 }), B: () => B[s.P.k],
          reset() { s.restart(); va = []; vb = []; for (let k = 0; k <= N; k++) { va.push(A.at(k).v); vb.push(s.B().at(k).v); } },
          sync() { [[ca, A], [cb, s.B()]].forEach(([c, p]) => { const q = p.at(s.t); c.g.position.x = X0 + q.s * SC; c.roll(q.s * SC / .55); }); colA.set(va, s.t); colB.set(vb, s.t); },
          clock: () => 't = ' + F(s.t) + ' s',
          read() {
            const p = s.B(), t = s.t, q = p.at(t), k = Math.min(N - 1, Math.floor(t + 1e-6)), ab = s.done ? p.at(N).v - p.at(N - 1).v : p.at(k + 1).v - p.at(k).v;
            const rows = []; for (let i = 1; i <= N; i++) rows.push(t >= i - 1e-6 ? [`${i - 1} to ${i} s`, '+' + F(va[i] - va[i - 1]) + ' m/s', sign(vb[i] - vb[i - 1]) + ' m/s'] : [`${i - 1} to ${i} s`, '…', '…']);
            const end = { uneven: ['Same average, different motion', 'Both changed by 12 m/s in 6 s, so each average acceleration is 2.0 m/s². Only A is uniform.'], same: ['Both are uniform', 'Each car gained 2.0 m/s in every second.'], steady: ['B has zero acceleration', 'B kept moving at 6.0 m/s. Moving fast or slow is not the same as accelerating.'] }[s.P.k];
            return { r: { va: F(A.at(t).v) + ' m/s', aa: '2.0 m/s²', vb: F(q.v) + ' m/s', ab: F(ab) + ' m/s²' }, verdict: t < .02 ? ['info', 'Ready', 'Both cars start at the yellow line.'] : s.done ? ['rest', ...end] : ['info', `Second number ${k + 1}`, `In this second A gains 2.0 m/s and B gains ${F(ab)} m/s.`],
              table: { head: ['Time', 'Car A', 'Car B'], rows } };
          }
        });
        s.labels = [{ cls: 'amber', text: () => 'A: ' + F(A.at(s.t).v) + ' m/s', at: v => v.set(ca.g.position.x, 1, ZA), pr: 5 }, { text: () => 'B: ' + F(s.B().at(s.t).v) + ' m/s', at: v => v.set(cb.g.position.x, 1, ZB), pr: 4 }, { cls: 'amber', text: 'A columns', at: v => v.set(-7, .1, -2.9), pr: 3 }, { text: 'B columns', at: v => v.set(-7, .1, -1.3), pr: 3 }, { text: 'Start', at: v => v.set(X0, 0, ZB + .9), lift: -26, pr: 2 }];
        return s;
      }
    });
  })();

  /* ----- 4: missions ----- */
  (function () {
    const X0 = -7.2, SC = .14, Z = .8;
    const MIS = { 1: [0, 10, 5], 2: [3, 12, 6], 3: [12, 0, 4], 4: [10, 4, 3], 5: [8, 8, 5] }, got = new Set(); // [u, target v, time]
    LAB.tabs.push({
      title: 'Acceleration missions', pips: 5, startLabel: 'Drive', hold: 3,
      explain: 'Choose the acceleration that gives the car the target velocity exactly on time. The car moves east. Choose a negative value to push the acceleration west.',
      params: [
        { key: 'm', type: 'choice', label: 'Mission', def: 1, physical: true, options: [1, 2, 3, 4, 5].map(v => ({ v, label: String(v) })) },
        { key: 'a', type: 'range', label: 'Your acceleration', min: -4, max: 4, step: .5, unit: 'm/s²', def: .5, physical: true },
        { key: 'time', type: 'time', label: 'Time (drag to scrub)', min: 0, max: 6, step: .05, dec: 2, unit: 's' }
      ],
      reads: [{ k: 'u', label: 'Initial velocity, u', c: 'cyan' }, { k: 'g', label: 'Target velocity', c: 'cyan' }, { k: 'T', label: 'Time allowed' }, { k: 'v', label: 'Velocity now', c: 'cyan' }],
      steps: ['Read u, the target velocity and the time.', 'Work out a = (target − u) ÷ time.', 'Set your acceleration and press Drive.', 'If you miss, use the final velocity to correct your value.'],
      remember: ['a = (v − u) ÷ t.', 'A negative answer means the acceleration is opposite to the positive direction.', 'If velocity does not change, a = 0.'],
      auto: [{ set: { m: 1, a: 2 }, say: '(10 − 0) ÷ 5 = 2 m/s².' }, { set: { m: 3, a: -3 }, say: '(0 − 12) ÷ 4 = −3 m/s².' }, { set: { m: 5, a: 0 }, say: '(8 − 8) ÷ 5 = 0 m/s².' }],
      note: 'The car cannot reverse here: the run ends if it stops early.',
      build() {
        const { scene, root } = track(21, [Z], X0), c = car(root, 0x7a4fa3, Z), dial = LAB.speedometer(), acc = K.arrow(K.AMBER, .06), fl = flag(root, Z - 1.1);
        dial.g.scale.setScalar(.95); dial.g.position.set(0, -.04, -2.4); root.add(dial.g, acc);
        const s = LAB.timed({
          scene, root, tmax: 5, cam: CAM, res: null, passed: () => got,
          m: () => MIS[s.P.m], v: (t = s.t) => Math.max(0, s.m()[0] + s.P.a * t), d: (t = s.t) => s.m()[0] * t + s.P.a * t * t / 2,
          reset() { const [u, , T0] = s.m(); s.tmax = s.P.a < 0 ? Math.min(T0, u / -s.P.a) : T0; s.res = null; s.restart(); fl.position.x = X0 + s.d(s.tmax) * SC; fl.visible = false; },
          manual() { s.P.a = s.m()[1] === s.m()[0] ? 1 : 0; s.reset(); },
          sync() { const x = X0 + s.d() * SC; c.g.position.x = x; c.roll(s.d() * SC / .55); dial.set(s.v()); acc.position.set(x, 1.55, Z); acc.setLen(s.P.a * .4); fl.visible = s.done; },
          clock: () => 't = ' + F(s.t) + ' s',
          read() {
            const [u, g, T0] = s.m(), v = s.v();
            const vd = s.res === null ? ['info', 'Mission ' + s.P.m, `Change the velocity from ${u} m/s to ${g} m/s in ${T0} s.`] : s.res ? ['rest', `Mission ${s.P.m} complete`, `a = (${g} − ${u}) ÷ ${T0} = ${F((g - u) / T0)} m/s².`] : ['info', 'Not yet', s.tmax < T0 - 1e-6 ? `The car stopped at ${F(s.tmax)} s, before the ${T0} s were over. Try a smaller braking value.` : `At ${T0} s the velocity is ${F(v)} m/s. The target is ${g} m/s.`];
            return { r: { u: u + ' m/s', g: g + ' m/s', T: T0 + ' s', v: F(v) + ' m/s' }, verdict: vd };
          }
        }, () => { s.res = null; if (s.done) { const [, g, T0] = s.m(); s.res = s.tmax >= T0 - 1e-6 && Math.abs(s.v() - g) < .01; if (s.res && LAB.app.mode === 'manual') got.add(s.P.m); } });
        s.labels = [{ cls: 'cyan', text: () => F(s.v()) + ' m/s', at: v => v.set(c.g.position.x, 1, Z), pr: 4 }, { cls: 'amber', text: () => 'a = ' + F(s.P.a) + ' m/s²', at: v => v.set(c.g.position.x, 1.6, Z), lift: 8, pr: 3 }, { text: 'Speedometer (km/h)', at: v => v.set(0, 3.1, -2.4), lift: 4, pr: 1 }, { text: 'Start', at: v => v.set(X0, 0, Z + .9), lift: -26, pr: 2 }, { text: 'End of run', show: () => s.done, at: v => v.set(fl.position.x, 1.35, Z - 1.1), pr: 2 }];
        return s;
      }
    });
  })();
})();

/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const PAGES = ['speedup', 'braking', 'uniform', 'missions'];
  const A = LAB.app = { i: -1, tab: null, sim: null, mode: 'auto', playing: false, sc: 0, hold: 0, busy: false, cache: [] };
  let ui = {}, lastUi = 0, visible = true;

  /* ---------- panel ---------- */
  const CLS = { amber: 'ground', cyan: 'moving' };
  function card(p, title, cls) { const s = el('section', 'card' + (cls ? ' ' + cls : '')); s.append(el('h2', '', title)); p.append(s); return s; }
  function buildPanel() {
    const t = A.tab, sec = $(PAGES[A.i]), p = sec.querySelector('.panel');
    document.querySelectorAll('.lab').forEach(s => { s.hidden = s !== sec; }); sec.prepend($('stage')); // the one 3D view moves to the open page
    document.querySelectorAll('.panel').forEach(x => { x.textContent = ''; x.removeAttribute('id'); }); p.id = 'panel'; ui = { p: {}, v: {} };
    const btn = (id, label, cls, fn) => { const b = el('button', 'btn' + (cls ? ' ' + cls : ''), label); b.type = 'button'; if (id) b.id = id; b.addEventListener('click', fn); return b; };
    const c = card(p, t.title, 'ctl'); c.append(el('p', '', t.explain));
    const ac = el('div', 'action'); ac.append(btn('play', 'Start', 'primary', A.play), btn('step', 'Step 1 s', '', A.stepOne), btn('reset', 'Reset', '', A.reset), btn('rate', 'Playback ' + A.rate + '×', '', A.cycleRate), btn('mAuto', 'Auto', '', () => setMode('auto')), btn('mManual', 'Manual', '', () => setMode('manual'))); c.append(ac);
    for (const q of t.params) {
      const r = el('div', 'control row'), id = 'p-' + q.key;
      if (q.type === 'range' || q.type === 'time') {
        const h = el('div', 'control-head'), l = el('label', '', q.label), o = el('output'), n = el('input'); l.htmlFor = id; o.htmlFor = id; h.append(l, o);
        Object.assign(n, { type: 'range', id, min: q.min, max: q.max, step: q.step }); n.addEventListener('input', () => user(q, +n.value)); r.append(h, n); ui.p[q.key] = { n, o };
      } else if (q.type === 'choice' || q.type === 'pad') {
        const h = el('div', 'control-head'), l = el('span', '', q.label), s = el('div', 'seg'); l.id = id; h.append(l); s.setAttribute('role', 'group'); s.setAttribute('aria-labelledby', id);
        const bs = q.options.map(o => { const b = btn('', o.label, '', () => user(q, o.v)); b._v = o.v; s.append(b); return b; }); r.append(h, s); ui.p[q.key] = q.type === 'pad' ? {} : { bs };
      } else { const b = btn('', q.label, 'act', () => user(q)); r.append(b); ui.p[q.key] = { b }; }
      c.append(r);
    }
    const m = card(p, 'Live readings'); ui.vs = el('div', 'equation'); ui.vt = el('p', 'verdict-text'); m.append(ui.vs, ui.vt);
    if (t.pips) { ui.pips = el('div', 'pips'); ui.pips.setAttribute('role', 'img'); for (let i = 0; i < t.pips; i++) ui.pips.append(el('span')); m.append(ui.pips); }
    const d = el('div', 'readings'); for (const q of t.reads) { const x = el('div', 'reading'), b = el('b', CLS[q.c] || ''); x.append(el('span', '', q.label), b); d.append(x); ui.v[q.k] = b; } m.append(d);
    if (t.table) { ui.tw = el('div', 'table-wrap'); card(p, t.tableTitle || 'Record').append(ui.tw); }
    const ol = el('ol'); t.steps.forEach(x => ol.append(el('li', '', x))); card(p, 'What to do').append(ol);
    const ul = el('ul'); t.remember.forEach(x => ul.append(el('li', '', x))); card(p, 'Remember', 'insight wide').append(ul);
  }
  const set = (e, s) => { if (e._s !== s) { e.textContent = s; e._s = s; } };
  function syncUI() {
    const s = A.sim, t = A.tab; if (!s) return;
    for (const q of t.params) {
      const u = ui.p[q.key], v = q.type === 'time' ? s.t : s.P[q.key];
      if (u.n) { if (q.type === 'time' && s.tmax && +u.n.max !== s.tmax) u.n.max = s.tmax; if (document.activeElement !== u.n || +u.n.value !== v) u.n.value = v; const w = u.n.value + '|' + v; if (u._w !== w) { u._w = w; u.n.style.setProperty('--f', (v - q.min) / (u.n.max - q.min) * 100 + '%'); const x = q.fmt ? q.fmt(v) : LAB.fmt(v, q.dec === undefined ? 1 : q.dec) + ' ' + q.unit; set(u.o, x); u.n.setAttribute('aria-valuetext', x); } }
      if (u.bs) u.bs.forEach(b => { const p = String(b._v === v); if (b.getAttribute('aria-pressed') !== p) b.setAttribute('aria-pressed', p); });
    }
    const r = s.read(); for (const k in r.r) set(ui.v[k], r.r[k]);
    const c = 'equation ' + r.verdict[0]; if (ui.vs.className !== c) ui.vs.className = c; set(ui.vs, r.verdict[1]); set(ui.vt, r.verdict[2]);
    if (r.table) { const key = JSON.stringify(r.table); if (ui.tk !== key) { ui.tk = key; const tb = el('table'), h = el('thead'), hr = el('tr'); r.table.head.forEach(x => { const e = el('th', CLS[x.c] || '', x.t === undefined ? x : x.t); e.scope = 'col'; hr.append(e); }); h.append(hr); const b = el('tbody'); r.table.rows.forEach(w => { const tr = el('tr'); w.forEach((x, i) => { const e = el(i ? 'td' : 'th', '', x); if (!i) e.scope = 'row'; tr.append(e); }); b.append(tr); }); tb.append(h, b); ui.tw.replaceChildren(tb); } }
    if (ui.pips) { const g = s.passed(); [...ui.pips.children].forEach((e, i) => { e.className = g.has(i + 1) ? 'ok' : ''; }); ui.pips.setAttribute('aria-label', g.size + ' of ' + t.pips + ' missions completed'); }
    set($('stateText'), (A.mode === 'auto' ? 'Auto' : 'Manual') + ', ' + (A.playing ? 'running' : s.done ? 'finished' : s.t > 0 ? 'paused' : 'ready') + ' · ' + s.clock());
    set($('play'), A.playing ? 'Pause' : s.done && A.mode === 'manual' ? 'Play again' : s.t > 0 ? 'Resume' : A.mode === 'manual' && t.startLabel || 'Play'); $('step').disabled = s.done;
    $('mAuto').setAttribute('aria-pressed', A.mode === 'auto'); $('mManual').setAttribute('aria-pressed', A.mode === 'manual');
    set($('caption'), A.mode === 'auto' ? t.auto[A.sc].say : '');
  }
  const refresh = () => { A.sim.sync(); E.dirty = true; syncUI(); };

  /* ---------- modes ---------- */
  function veil(fn) { if (reduced.matches || A.busy) { fn(); return; } const s = A.sim; A.busy = true; $('veil').classList.add('on'); setTimeout(() => { A.busy = false; $('veil').classList.remove('on'); if (A.sim === s) fn(); }, 260); }
  function scenario(i) { const s = A.sim; A.sc = i % A.tab.auto.length; A.hold = 0; Object.assign(s.P, A.tab.auto[A.sc].set); s.reset(); s.snap && s.snap(); refresh(); }
  function setMode(m) { if (A.mode === m) return; A.mode = m; A.hold = 0; if (m === 'auto') { A.playing = true; scenario(0); } else { A.playing = false; A.sim.manual && A.sim.manual(); } refresh(); }
  function user(q, v) { // any use of a control hands over to Manual mode
    const s = A.sim; if (A.mode === 'auto') { A.mode = 'manual'; A.playing = false; s.manual && s.manual(); }
    if (q.type === 'time') { A.playing = false; s.seek(v); } else if (q.type === 'action' || q.type === 'pad') { const r = s.action(q.key, v); if (r === 'play') A.playing = true; if (r === 'stop') A.playing = false; } else { s.P[q.key] = v; if (q.physical) { if (s.done) A.playing = false; s.reset(); } s.onParam && s.onParam(q.key); }
    refresh();
  }
  A.play = () => { const s = A.sim; if (A.playing) A.playing = false; else { if (s.done) { if (A.mode === 'auto') scenario(A.sc + 1); else s.reset(); } A.playing = true; } refresh(); };
  A.stepOne = () => { const s = A.sim; A.playing = false; A.hold = 0; if (!s.done) s.seek(Math.min(s.tmax, Math.floor(s.t + 1e-6) + 1)); refresh(); };
  A.rate = 1; // playback only: the physics and the readings are unchanged
  A.cycleRate = () => { A.rate = A.rate === 1 ? .5 : A.rate === .5 ? .25 : A.rate === .25 ? 2 : 1; $('rate').textContent = 'Playback ' + A.rate + '×'; };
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
    set($('note'), A.tab.note || ''); E.setSim(A.sim); scenario(0); $('live').textContent = A.tab.title; const tb = $('tab-' + i), nv = $('tabs'); nv.scrollLeft = tb.offsetLeft - (nv.clientWidth - tb.offsetWidth) / 2;
  };

  /* ---------- loop ---------- */
  A.tick = dt => {
    const s = A.sim; if (!s) return;
    if (A.playing && !A.busy) {
      if (!s.done) { s.step(dt * A.rate * (s.rate ? s.rate() : 1)); s.sync(); E.dirty = true; }
      if (s.done) { if (A.mode === 'manual') { A.playing = false; syncUI(); } else { A.hold += dt; if (A.hold > (A.tab.hold || 2.4)) veil(() => { if (A.mode === 'auto' && A.playing) scenario(A.sc + 1); }); } }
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
    const press = (b, on) => b.setAttribute('aria-pressed', String(on));
    $('lbt').onclick = e => { const on = $('labels').style.visibility === 'hidden'; $('labels').style.visibility = on ? '' : 'hidden'; press(e.currentTarget, on); };
    const full = $('full'); if (!document.fullscreenEnabled) full.hidden = true;
    full.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else $('stage').requestFullscreen(); };
    document.addEventListener('fullscreenchange', () => { full.textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; E.dirty = true; });
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); requestAnimationFrame(frame);
  }
  start();
})();

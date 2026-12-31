/* Evaporation lab. Needs three.js r128 (three.min.js). Includes three.js r128 example add-ons (MIT). */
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
LAB.PLACE = ['saltpan','lab','evroof','stage'];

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

/* ===== models/drying and cooling ===== */
/* Things for labs about drying, cooling and pouring: shirt, pots, fan, room, wind and rising water */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, D = LAB.dry = {}, two = { side: T.DoubleSide };
  /* Even run of the clock: 0 to 1 while t goes from .2 to b */
  LAB.K1 = (t, b) => K.clamp((t - .2) / (b - .2), 0, 1);
  /* Many equal small marks. put([[x, y, z, scale, turn]]) */
  const many = (root, geo, mat, n) => { const m = new T.InstancedMesh(geo, mat, n), o = new T.Object3D(); m.frustumCulled = false; m.count = 0; m.renderOrder = 9; root.add(m); m.put = L => { const k = Math.min(n, L.length); for (let i = 0; i < k; i++) { o.position.set(L[i][0], L[i][1], L[i][2]); o.scale.setScalar(L[i][3] === undefined ? 1 : Math.max(.001, L[i][3])); o.rotation.set(0, 0, L[i][4] || 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; }; return m; };
  /* Small wavy lines: water that goes into the air. They are only a sign; real water in the air cannot be seen */
  D.rise = (root, n = 40, c = LAB.bright ? 0x1f86e0 : 0x8fdcff, k = 1) => many(root, K.tube([[0, 0, 0], [.009 * k, .016 * k, 0], [-.007 * k, .036 * k, 0], [.004 * k, .056 * k, 0]], .0022 * k, 14, 6), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .8, depthWrite: false }), n);
  /* List for D.rise: n lines leave the box [x0, x1, y0, z0, z1] and climb by h. t = running clock */
  D.climb = (n, t, [x0, x1, y0, z0, z1], h = .2, seed = 1, drift = 0) => Array.from({ length: Math.round(n) }, (_, i) => { const u = (t * (.32 + .12 * LAB.rnd(i, seed + 3)) + LAB.rnd(i, seed)) % 1; return [x0 + (x1 - x0) * LAB.rnd(i, seed + 1) + drift * u, y0 + h * u, z0 + (z1 - z0) * LAB.rnd(i, seed + 2), Math.min(1, u * 5, (1 - u) * 3)]; });
  /* Lines of wind. blow(strength 0..1, clock, [x0, x1, y0, y1, z0, z1]) */
  D.wind = (root, n = 18, c = 0xffffff) => { const m = many(root, new T.SphereGeometry(1, 10, 6).scale(.055, .0022, .0022), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .75, depthWrite: false }), n); m.blow = (k, t, [x0, x1, y0, y1, z0, z1]) => m.put(k <= 0 ? [] : Array.from({ length: Math.round(n * (.4 + .6 * k)) }, (_, i) => { const u = (t * (.35 + .5 * k) * (.8 + .4 * LAB.rnd(i, 5)) + LAB.rnd(i, 6)) % 1; return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * LAB.rnd(i, 7) + .012 * Math.sin(u * 9 + i), z0 + (z1 - z0) * LAB.rnd(i, 8), Math.min(1, u * 6, (1 - u) * 6)]; })); return m; };
  /* Sun with soft rays */
  D.sun = (root, pos, r = .07) => { const g = new T.Group(), halo = new T.Mesh(new T.PlaneGeometry(r * 6, r * 6), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: K.canvasTex(256, 256, (q, W) => { q.translate(W / 2, W / 2); const f = q.createRadialGradient(0, 0, W * .1, 0, 0, W / 2); f.addColorStop(0, 'rgba(255,226,120,.95)'); f.addColorStop(.35, 'rgba(255,214,90,.4)'); f.addColorStop(1, 'rgba(255,214,90,0)'); q.fillStyle = f; q.fillRect(-W / 2, -W / 2, W, W); q.fillStyle = 'rgba(255,214,70,.75)'; for (let i = 0; i < 12; i++) { q.rotate(Math.PI / 6); q.beginPath(); q.moveTo(W * .2, -7); q.lineTo(W * .38, 0); q.lineTo(W * .2, 7); q.fill(); } }) })); g.add(halo, new T.Mesh(new T.CircleGeometry(r, 48), new T.MeshBasicMaterial({ color: 0xffd62e }))); g.children[1].position.z = .002; g.position.set(...pos); root.add(g); g.halo = halo; return g; };
  /* Table or floor fan, blows to +x. spin(angle) */
  D.fan = (root, pos, h = .4, c = 0x2f7fd0) => { const g = new T.Group(), b = new K.Batch(), r = h * .3, y = h - r, w = M.satin(0xf2f5f7); b.add(K.cyl(r * .75, r * .85, .02, 44), M.satin(c), [-.03, .01, 0]).add(K.cyl(.009, .011, y - .02, 18), w, [-.03, y / 2, 0]).add(K.cyl(r * .26, r * .3, .06, 28).rotateZ(HP), M.satin(c), [-.045, y, 0]); for (const [q, x] of [[r, 0], [r, .035], [r * .68, .044], [r * .36, .048]]) b.add(new T.TorusGeometry(q, .0032, 8, 60).rotateY(HP), w, [x, y, 0]); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; b.add(K.box(.0024, r, .0024), w, [.042, y + r / 2 * Math.cos(a), r / 2 * Math.sin(a)], [a, 0, 0]); } b.build(g);
    const bl = new T.Group(); for (let i = 0; i < 3; i++) { const m = K.mesh(new T.SphereGeometry(1, 20, 12), M.satin(0x9fd0f0), [0, .52 * r * Math.cos(i * 2.094), .52 * r * Math.sin(i * 2.094)], [i * 2.094, .35, 0]); m.scale.set(.005, r * .42, r * .24); bl.add(m); } bl.add(K.mesh(K.cyl(r * .16, r * .16, .03, 24).rotateZ(HP), M.satin(c), [.008, 0, 0])); bl.position.set(.014, y, 0); g.add(bl); g.position.set(...pos); root.add(g); g.spin = a => { bl.rotation.x = a; }; g.top = y; return g; };
  /* School shirt that hangs from y = 0 downwards (spread, folded) or lies in a heap. mode(name), wet(0..1), swing(angle) */
  D.shirt = (root, pos, size = .4, c = 0x3f8fe0, dark = 0x1d4a80) => {
    const g = new T.Group(), dry = new T.Color(c), low = new T.Color(dark), m = new T.MeshStandardMaterial({ color: c, roughness: .92, ...two }), wh = M.satin(0xffffff), F = {}, col = new T.MeshStandardMaterial({ color: c, roughness: .92, ...two }), z = .03;
    F.spread = new T.Group(); F.spread.add(K.mesh(K.extrude([[-.13, 0], [-.5, -.17], [-.43, -.4], [-.29, -.32], [-.3, -.98], [.3, -.98], [.29, -.32], [.43, -.4], [.5, -.17], [.13, 0], [.06, -.06], [-.06, -.06]], .03, .008), m)); for (const s of [-1, 1]) { F.spread.add(K.mesh(K.extrude([[s * .01, -.1], [s * .15, -.02], [s * .13, .015], [s * .05, -.03]].slice()[s > 0 ? 'slice' : 'reverse'](), .012, .004), col, [0, 0, z])); F.spread.add(K.mesh(K.rbox(.022, .085, .03, .006), M.satin(0xf0a020), [s * .2, -.015, .012])); } F.spread.add(K.mesh(K.box(.05, .84, .004), col, [0, -.53, z])); for (let i = 0; i < 5; i++) F.spread.add(K.mesh(new T.SphereGeometry(.013, 14, 10), wh, [0, -.16 - i * .165, z + .004])); F.spread.add(K.mesh(K.rbox(.13, .14, .008, .004), col, [.15, -.4, z]));
    F.folded = new T.Group(); F.folded.add(K.mesh(K.rbox(.36, .52, .1, .035), m, [0, -.24, 0])); for (const x of [-.022, .022]) F.folded.add(K.mesh(K.rbox(.35, .5, .012, .005), col, [0, -.245, x * 1.6 + .012])); F.folded.add(K.mesh(K.rbox(.33, .016, .106, .007), col, [0, -.36, 0]), K.mesh(K.box(.05, .5, .004), col, [0, -.24, .053])); for (let i = 0; i < 3; i++) F.folded.add(K.mesh(new T.SphereGeometry(.013, 14, 10), wh, [0, -.1 - i * .15, .057])); for (const s of [-1, 1]) F.folded.add(K.mesh(K.rbox(.022, .085, .12, .006), M.satin(0xf0a020), [s * .12, .0, 0]));
    F.heap = new T.Group(); { const q = new T.SphereGeometry(1, 60, 36), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), w = p.getZ(i), k = 1 + .1 * Math.sin(x * 7 + 1) * Math.cos(w * 6) + .07 * Math.sin(w * 11 + x * 5) + .05 * Math.sin(y * 13 + x * 9); p.setXYZ(i, x * k * .3, Math.max(0, y * k) * .22, w * k * .24); } q.computeVertexNormals(); F.heap.add(K.mesh(q, m)); F.heap.add(K.mesh(K.rbox(.15, .02, .08, .008), col, [.1, .19, .1], [.75, .3, -.35])); for (const [x, y, w] of [[-.08, .18, .13], [-.02, .15, .175]]) F.heap.add(K.mesh(new T.SphereGeometry(.012, 14, 10), wh, [x, y, w])); }
    for (const k in F) g.add(F[k]); g.position.set(...pos); g.scale.setScalar(size); root.add(g); g.F = F; g.mode = k => { for (const j in F) F[j].visible = j === k; }; g.wet = u => { m.color.copy(dry).lerp(low, u); col.color.copy(m.color).offsetHSL(0, 0, .035); m.roughness = .92 - .4 * u; }; g.swing = a => { F.spread.rotation.x = a; F.folded.rotation.x = a * .4; }; g.wet(1); g.mode('spread'); return g; };
  /* Water pot (matka), 1 high at size 1, stands on y = 0. kind clay, paint or steel. wet(0..1) only for clay */
  D.matka = (root, pos, size = .4, kind = 'clay') => {
    const g = new T.Group(), body = [[0, 0], [.17, 0], [.3, .07], [.4, .2], [.44, .36], [.41, .52], [.31, .65], [.19, .72], [.17, .77], [.24, .84], [.225, .86], [.15, .79], [.14, .74], [0, .74]], dry = new T.Color(0xcf7a48), low = new T.Color(0x8f4524), m = kind === 'steel' ? new T.MeshStandardMaterial({ color: 0xe6ecf1, metalness: .55, roughness: .24, ...two }) : kind === 'paint' ? new T.MeshPhysicalMaterial({ color: 0x1f63c4, roughness: .25, clearcoat: 1, ...two }) : new T.MeshStandardMaterial({ color: 0xcf7a48, roughness: .92, ...two });
    g.add(K.mesh(K.lathe(body, 64), m)); const ring = (y, r, t, c) => g.add(K.mesh(new T.TorusGeometry(r, t, 10, 70).rotateX(HP), c, [0, y, 0])); if (kind === 'clay') { const w = M.matte(0xf6e6cc); ring(.5, .417, .008, w); ring(.55, .39, .008, w); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; g.add(K.mesh(new T.SphereGeometry(.018, 12, 8), w, [.436 * Math.sin(a), .43, .436 * Math.cos(a)])); } } else if (kind === 'paint') { const w = M.satin(0xffd23a); ring(.52, .408, .01, w); ring(.22, .407, .01, w); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; for (let j = 0; j < 5; j++) { const q = j * 1.257; g.add(K.mesh(new T.SphereGeometry(.022, 10, 8), M.satin(0xffffff), [.437 * Math.sin(a + .06 * Math.cos(q)), .37 + .034 * Math.sin(q), .437 * Math.cos(a + .06 * Math.cos(q))])); } g.add(K.mesh(new T.SphereGeometry(.02, 10, 8), w, [.45 * Math.sin(a), .37, .45 * Math.cos(a)])); } } else { ring(.52, .41, .006, M.steel()); ring(.2, .4, .006, M.steel()); }
    const lid = kind === 'steel' ? m : kind === 'paint' ? M.satin(0xffd23a) : m; g.add(K.mesh(K.lathe([[0, .92], [.03, .92], [.035, .89], [.12, .88], [.235, .85], [.235, .838], [0, .838]], 48), lid)); g.add(K.mesh(new T.SphereGeometry(.035, 20, 14), lid, [0, .935, 0])); const st = M.matte(0x3a4650); g.add(K.mesh(new T.TorusGeometry(.2, .03, 12, 50).rotateX(HP), st, [0, .02, 0])); g.position.set(...pos); g.scale.setScalar(size); root.add(g); g.wet = u => { if (kind === 'clay') { m.color.copy(dry).lerp(low, u); m.roughness = .92 - .35 * u; } }; return g; };
  /* Room with a window: back wall at z, floor, window [x, y, w, h] with a view. open(0..1), view(key, draw) */
  D.room = (root, b, o) => { const { x0, x1, h, z } = o, [wx, wy, ww, wh] = o.win, g = new T.Group(), q = new K.Batch(), wall = new T.MeshStandardMaterial({ color: o.c || 0xf0dcb4, roughness: .95 }), box = (a, c, d, e) => q.add(K.box(c - a, e - d, .03), wall, [(a + c) / 2, (d + e) / 2, z]), L = wx - ww / 2, R = wx + ww / 2, B = wy - wh / 2, U = wy + wh / 2, fr = M.satin(0xffffff), wd = M.satin(0x8a5a30); box(x0, L, -.02, h); box(R, x1, -.02, h); box(L, R, -.02, B); box(L, R, U, h); const depth = o.d || 1.6;
    q.add(new T.PlaneGeometry(x1 - x0, depth).rotateX(-HP), new T.MeshStandardMaterial({ roughness: .6, map: K.canvasTex(1024, 512, (c, W, H) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#b8683e' : '#c67a4c'; c.fillRect(i * W / 16, j * H / 8, W / 16, H / 8); c.strokeStyle = '#8f4c2a'; c.lineWidth = 3; c.strokeRect(i * W / 16, j * H / 8, W / 16, H / 8); } }) }), [(x0 + x1) / 2, .001, z + depth / 2]).add(K.box(x1 - x0, .04, .012), wd, [(x0 + x1) / 2, .02, z + .02]); for (const [w, t, x, y] of [[ww + .05, .025, wx, B], [ww + .05, .025, wx, U], [.025, wh, L, wy], [.025, wh, R, wy]]) q.add(K.rbox(w, t, .05, .006), fr, [x, y, z + .01]); q.add(K.rbox(ww + .09, .016, .09, .005), wd, [wx, B - .016, z + .04]); q.build(g); root.add(g);
    const vw = K.screen(ww, wh, 600); vw.position.set(wx, wy, z - .06); g.add(vw); const pane = new T.MeshStandardMaterial({ color: 0xdff2fb, transparent: true, opacity: .25, roughness: .1, depthWrite: false }), sh = [-1, 1].map(s => { const p = new T.Group(), w = ww / 2 - .008; p.add(K.mesh(K.box(w, wh - .02, .004), pane, [-s * w / 2, 0, 0], null, false)); for (const [a, c, x, y] of [[w, .014, -s * w / 2, wh / 2 - .012], [w, .014, -s * w / 2, -wh / 2 + .012], [w, .01, -s * w / 2, 0], [.014, wh - .01, -s * .007, 0], [.014, wh - .01, -s * (w - .007), 0]]) p.add(K.mesh(K.box(a, c, .012), wd, [x, y, 0])); p.position.set(wx + s * (ww / 2 - .004), wy, z + .022); g.add(p); return p; });
    g.open = u => { sh[0].rotation.y = -2.1 * u; sh[1].rotation.y = 2.1 * u; }; g.fog = u => { pane.opacity = .16 + .62 * u; }; g.view = (k, f) => vw.set(k, f); return g; };
  /* Pictures for the view: sky with trees; rain 0..1 */
  D.sky = (rain = 0, night = 0) => (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, rain > .5 ? '#6d7f8d' : '#4a9fe6'); g.addColorStop(.75, rain > .5 ? '#b4c0c8' : '#dcf0fa'); c.fillStyle = g; c.fillRect(0, 0, w, h); if (rain <= .5) { c.fillStyle = '#ffd62e'; c.beginPath(); c.arc(w * .78, h * .2, h * .09, 0, 7); c.fill(); } for (let i = 0; i < 46; i++) { c.fillStyle = (rain > .5 ? ['#37613a', '#446f42', '#527d4c'] : ['#3f8a36', '#53a042', '#74b850'])[i % 3]; c.beginPath(); c.arc(LAB.rnd(i, 1) * w, h * (.84 + .2 * LAB.rnd(i, 2)), 20 + 40 * LAB.rnd(i, 3), 0, 7); c.fill(); } if (rain > .5) { c.strokeStyle = 'rgba(235,245,255,.75)'; c.lineWidth = 3; for (let i = 0; i < 70; i++) { const x = LAB.rnd(i, 4) * w, y = LAB.rnd(i, 5) * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 24); c.stroke(); } } };
  /* Board with a round clock (part 0..1 of it is used) and upright bars. bars: [name, value text, share 0..1, colour, mark share] */
  D.board = (mon, key, title, bars, clock) => mon.set(key, (g, W, H) => { const F = (t, x, y, s, c, k = 800, al = 'center') => { g.fillStyle = c; g.textAlign = al; g.font = `${k} ${s}px system-ui,sans-serif`; g.fillText(t, x, y); }; g.fillStyle = '#06131f'; g.fillRect(0, 0, W, H); F(title, W / 2, H * .115, Math.min(H * .085, W * 1.7 / title.length), '#ffffff'); let x0 = W * .04, w = W * .92; if (clock) { const r = Math.min(W * .19, H * .24), cx = W * .25, cy = H * .5; g.fillStyle = '#f4f8fb'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.fillStyle = '#f0a030'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r * .9, -HP, -HP + 2 * Math.PI * Math.min(.9999, clock[0])); g.fill(); g.strokeStyle = '#7f97a8'; g.lineWidth = r * .1; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); F(clock[1], cx, cy + r + H * .14, H * .1, '#ffd35a'); x0 = W * .48; w = W * .48; }
    const n = bars.length, q = w / n, B = H * .82, U = H * .26; bars.forEach(([a, v, s, c, m], i) => { const x = x0 + (i + .5) * q, bw = Math.min(q * .62, W * .2); g.fillStyle = '#17324a'; g.fillRect(x - bw / 2, U, bw, B - U); const e = Math.max(0, Math.min(1, s)) * (B - U); g.fillStyle = c; g.fillRect(x - bw / 2, B - e, bw, e); if (m !== undefined) { g.fillStyle = '#ffffff'; g.fillRect(x - bw * .6, B - m * (B - U) - 2, bw * 1.2, 4); } F(v, x, U - H * .025, Math.min(H * .078, q * 1.55 / Math.max(4, String(v).length)), '#ffffff'); F(a, x, H * .93, Math.min(H * .07, q * 1.75 / Math.max(5, a.length)), '#bcd3e4', 700); }); });
})();

/* ===== models/hands, forearms, fingers and feet as units ===== */
/* LAB.hand(root, kind, { skin, sleeve, print }) → group. Every kind is exactly 1 long along x, from −.5 to .5, and lies on y = 0:
   span = tip of the thumb to tip of the little finger, cubit = elbow to tip of the middle finger, angul = width of one finger (finger points away), foot = heel to toe.
   print: colour of a flat mark instead of a real hand. LAB.elder(root, pos, size, o) = grown-up with white hair. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2;
  /* Smooth body from round rods [x1, y1, z1, r1, x2, y2, z2, r2]; f makes it flatter, k is the softness of the joints */
  const blob = LAB.blob = (rods, step, k = .04, f = 1) => {
    const lo = [9, 9, 9], hi = [-9, -9, -9]; rods.forEach(q => [0, 4].forEach(o => { for (let i = 0; i < 3; i++) { const r = q[o + 3] / (i === 1 ? f : 1); lo[i] = Math.min(lo[i], q[o + i] - r); hi[i] = Math.max(hi[i], q[o + i] + r); } }));
    const n = lo.map((v, i) => Math.ceil((hi[i] - v) / step) + 5), o = lo.map(v => v - 2 * step), D = new Float32Array(n[0] * n[1] * n[2]), at = (x, y, z) => x + n[0] * (y + n[1] * z);
    const d = (x, y, z) => { let s = 0; for (const [a, b, c, r, e, g, h, q] of rods) { const ux = e - a, uy = (g - b) * f, uz = h - c, px = x - a, py = (y - b) * f, pz = z - c, t = Math.max(0, Math.min(1, (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz || 1))); s += Math.exp(-(Math.hypot(px - ux * t, py - uy * t, pz - uz * t) - r - (q - r) * t) / k * 4); } return -Math.log(Math.max(s, 1e-30)) * k / 4; };
    for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++) D[at(x, y, z)] = d(o[0] + x * step, o[1] + y * step, o[2] + z * step);
    const id = new Int32Array(D.length).fill(-1), P = [], N = [], I = [], e = step * .5;
    for (let z = 0; z < n[2] - 1; z++) for (let y = 0; y < n[1] - 1; y++) for (let x = 0; x < n[0] - 1; x++) { let c = 0, sx = 0, sy = 0, sz = 0; const v = q => D[at(x + (q & 1), y + (q >> 1 & 1), z + (q >> 2))]; for (let a = 0; a < 8; a++) for (const w of [1, 2, 4]) { if (a & w) continue; const p = v(a), q = v(a | w); if ((p < 0) === (q < 0)) continue; const t = p / (p - q); sx += (a & 1) + (w === 1 ? t : 0); sy += (a >> 1 & 1) + (w === 2 ? t : 0); sz += (a >> 2) + (w === 4 ? t : 0); c++; } if (!c) continue; id[at(x, y, z)] = P.length / 3; const X = o[0] + (x + sx / c) * step, Y = o[1] + (y + sy / c) * step, Z = o[2] + (z + sz / c) * step; P.push(X, Y, Z); const g = [d(X + e, Y, Z) - d(X - e, Y, Z), d(X, Y + e, Z) - d(X, Y - e, Z), d(X, Y, Z + e) - d(X, Y, Z - e)], l = Math.hypot(...g) || 1; N.push(g[0] / l, g[1] / l, g[2] / l); }
    const quad = (a, b, c, q, s) => { if (s) I.push(a, b, c, a, c, q); else I.push(a, c, b, a, q, c); };
    for (let z = 1; z < n[2] - 1; z++) for (let y = 1; y < n[1] - 1; y++) for (let x = 1; x < n[0] - 1; x++) { const a = D[at(x, y, z)] < 0; if (a !== D[at(x + 1, y, z)] < 0) quad(id[at(x, y - 1, z - 1)], id[at(x, y, z - 1)], id[at(x, y, z)], id[at(x, y - 1, z)], a); if (a !== D[at(x, y + 1, z)] < 0) quad(id[at(x - 1, y, z - 1)], id[at(x - 1, y, z)], id[at(x, y, z)], id[at(x, y, z - 1)], a); if (a !== D[at(x, y, z + 1)] < 0) quad(id[at(x - 1, y - 1, z)], id[at(x, y - 1, z)], id[at(x, y, z)], id[at(x - 1, y, z)], a); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); G.setIndex(I); return G;
  };
  /* Rods in the plane: [x, away, r, x, away, r]. All of them rest on y = 0 */
  const R = (L, f) => L.map(([a, b, r, c, d, q]) => [a, r / f, -b, r, c, q / f, -d, q]);
  /* f flatness, k softness, st step, L rods, nail [x, away, turn, size], sl sleeve [from, to, r] */
  const KIND = {
    span: { f: 1.15, k: .035, st: .0165, L: [[0, -.62, .085, 0, -.36, .088], [-.02, -.36, .085, -.13, .06, .062], [0, -.36, .085, -.04, .09, .062], [.02, -.36, .085, .06, .07, .06], [.04, -.36, .08, .14, .02, .056], [-.05, -.34, .07, -.2, -.17, .066], [-.2, -.17, .062, -.35, -.02, .052], [-.35, -.02, .05, -.455, .09, .043], [.14, .02, .05, .32, .075, .043], [.32, .075, .042, .462, .115, .036], [-.13, .06, .056, -.21, .3, .046], [-.21, .3, .045, -.25, .46, .039], [-.04, .09, .056, -.05, .36, .047], [-.05, .36, .046, -.055, .55, .039], [.06, .07, .055, .13, .32, .046], [.13, .32, .045, .17, .48, .038]], nail: [[-.468, .105, .76, .03], [.474, .118, -1.3, .024], [-.257, .477, .24, .027], [-.055, .567, 0, .028], [.175, .495, -.24, .026]], sl: [[0, 0, .92], [0, 0, .56], .125] },
    cubit: { f: 1.12, k: .03, st: .013, L: [[-.425, 0, .075, -.05, 0, .068], [-.05, 0, .06, .085, 0, .052], [.085, .012, .05, .27, .055, .034], [.085, .004, .05, .28, .02, .034], [.085, -.004, .05, .275, -.017, .033], [.085, -.012, .046, .26, -.052, .031], [.27, .055, .025, .435, .06, .019], [.28, .02, .025, .48, .02, .02], [.275, -.017, .025, .445, -.02, .019], [.26, -.052, .023, .385, -.058, .017], [.1, .02, .038, .19, .095, .028], [.19, .095, .027, .28, .125, .02]], nail: [[.441, .061, -HP, .013], [.486, .02, -HP, .0135], [.451, -.02, -HP, .013], [.39, -.058, -HP, .0115], [.285, .127, -1.3, .015]] },
    angul: { f: 1.02, k: .2, st: .15, L: [[0, 1.6, .5, 0, -.6, .52], [0, -.6, .52, 0, -2.4, .58], [0, -2.4, .75, .3, -4.6, 1.0], [1.05, -2.4, .62, 1, -4.6, .9], [2.05, -2.6, .6, 1.8, -4.6, .85], [2.9, -2.9, .54, 2.4, -4.6, .8], [1.05, -2.1, .55, 1.05, -2.9, .6], [2.05, -2.3, .53, 2.05, -3, .58], [2.9, -2.6, .47, 2.85, -3.2, .5], [-.2, -4.6, .75, -.75, -3.4, .55], [-.75, -3.4, .52, -.3, -2.5, .45], [1.1, -4.6, 1.1, 1.1, -7, 1]], nail: [[0, 1.72, 0, .36]], sl: [[1.1, 0, 9.4], [1.1, 0, 6.2], 1.45] }
  };
  const skinMat = {}, C = {}, geo = (kind, fine) => C[kind + fine] || (C[kind + fine] = blob(R(KIND[kind].L, KIND[kind].f), KIND[kind].st * (fine ? 1 : 1.5), KIND[kind].k, KIND[kind].f));
  const shoe = () => C.foot || (C.foot = K.once('footsole', () => { const s = new T.Shape(), p = [[-.5, 0], [-.47, .11], [-.36, .15], [-.1, .115], [.1, .15], [.3, .19], [.44, .16], [.5, .05], [.49, -.06], [.4, -.15], [.25, -.17], [0, -.12], [-.25, -.135], [-.4, -.14], [-.48, -.09]]; s.setFromPoints(new T.CatmullRomCurve3(p.map(q => new T.Vector3(q[0], q[1], 0)), true).getPoints(70).map(q => new T.Vector2(Math.max(-.5, Math.min(.5, q.x)), q.y))); return new T.ExtrudeGeometry(s, { depth: .06, bevelEnabled: false, curveSegments: 40 }).rotateX(-HP); }));
  LAB.hand = (root, kind, o = {}) => {
    const g = new T.Group(), flat = o.print !== undefined;
    if (kind === 'foot') { g.add(K.mesh(shoe(), flat ? new T.MeshStandardMaterial({ color: o.print, roughness: .9 }) : M.satin(o.sleeve || 0x8a4a22))); if (flat) g.children[0].scale.y = .1; else for (const u of [-1, 1]) g.add(K.mesh(K.tube([[.32, .06, 0], [.2, .15, .06 * u], [.02, .1, .13 * u], [0, .05, .14 * u]], .022, 24, 10), M.satin(0x2a2018))); if (root) root.add(g); return g; }
    const q = KIND[kind], m = K.mesh(geo(kind, !flat), flat ? new T.MeshStandardMaterial({ color: o.print, roughness: .9 }) : skinMat[o.skin] || (skinMat[o.skin] = new T.MeshStandardMaterial({ color: o.skin || 0x9c6038, roughness: .7 }))); g.add(m);
    if (flat) { m.scale.y = .06; m.castShadow = false; }
    else {
      const nm = K.once('nail', () => new T.MeshStandardMaterial({ color: 0xd09a80, roughness: .45 })); for (const [x, a, r, s] of q.nail) { const n = K.mesh(new T.SphereGeometry(1, 18, 10), nm, [x, 0, -a], [0, r, 0]); const e = q.L.reduce((v, w) => { const d = Math.hypot(w[3] - x, w[4] - a), d2 = Math.hypot(w[0] - x, w[1] - a); return d < v[0] ? [d, w[5]] : d2 < v[0] ? [d2, w[2]] : v; }, [9, 0]); n.position.y = 1.86 * e[1] / q.f; n.scale.set(s * .85, s * .28, s * 1.15); g.add(n); }
      const cl = new T.MeshStandardMaterial({ color: o.sleeve || 0xd08a18, roughness: .9 });
      if (q.sl) { const [a, c, r] = q.sl, L = a[2] - c[2]; g.add(K.mesh(K.zcyl ? new T.CylinderGeometry(r * 1.12, r, L, 30).rotateX(HP) : new T.CylinderGeometry(r, r, L, 30), cl, [a[0], r, (a[2] + c[2]) / 2])); }
      else { const e = new T.Group(); e.add(K.mesh(K.lathe([[0, 0], [.088, 0], [.1, .012], [.118, .2], [.115, .25], [.09, .3], [.05, .325], [0, .33]], 34), cl), K.mesh(K.cyl(.072, .074, .1, 24), m.material, [0, -.02, 0])); e.position.set(-.415, .1, .03); e.rotation.set(1.05, 0, .1); g.add(e); }
    }
    if (root) root.add(g); return g;
  };
  /* Grown-up with white hair and a moustache; same parts as LAB.child3 */
  LAB.elder = (root, pos, size = .6, o = {}) => { const g = LAB.child3(root, pos, size, Object.assign({ shirt: 0x3f8fd8, legs: 0xf2ecdc }, o)), w = M.cloth(0xf0eeea); g.add(K.mesh(new T.SphereGeometry(.118, 34, 18, 0, 7, 0, 1.42), w, [0, .845, -.009], [-.46, 0, 0])); g.children[g.children.length - 1].scale.set(1, 1.08, 1.02); for (const u of [-1, 1]) { const m = K.mesh(new T.SphereGeometry(1, 14, 10), w, [u * .022, .806, .1], [0, 0, u * -.25]); m.scale.set(.026, .008, .01); g.add(m); } return g; };
})();

/* ===== models/handpicking, threshing and winnowing ===== */
/* Lab 30902. Load after 'stuff', 'dry' and 'hand', before 'touch'.
   LAB.wn.fly(i, husk, h, w, seed) → { x, t, p } = flight of one grain (husk 0) or husk (husk 1) that falls from h metres in a wind of w metres per second, with air drag: x = landing place in metres down the wind, t = seconds, p = [x, y, x, y ...] every LAB.wn.DT seconds
   LAB.wn.pool(root, geometry, material, n).put([[x, y, z, size, rx, ry, rz]]) · geometries LAB.wn.grain(), flake(), pebble()
   LAB.wn.adult(root, pos, size, { shirt, legs, turban | sari }) = LAB.child3 as a grown-up · LAB.wn.sheaf(root) · LAB.wn.soop(root) · LAB.wn.ribbon(root, pos) · LAB.wn.grandpa(root, pos, size) sits on the floor
   Places (ground y = 0): 'wnfloor' = village threshing floor beside a ripe wheat field, 'wnveranda' = veranda of a village house */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, W = LAB.wn = { DT: .02 }, two = { side: T.DoubleSide };
  const std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .9, metalness: 0, envMapIntensity: .3 }, o)), keep = (c, o) => K.once('wn' + c, () => std(c, o));

  /* ---------- flight ---------- */
  /* A thing that sinks steadily at speed vt in still air feels the drag g·(speed through the air / vt)². Wheat grain: about 7 to 9 m/s, husk: about 1 to 2 m/s. */
  W.fly = (i, husk, h, w, seed = 9) => { const vt = husk ? 1.1 + .9 * rnd(i, seed + 1) : 7.2 + 1.6 * rnd(i, seed + 2), g = 9.81, A = w * (1 + .14 * (rnd(i, seed + 3) * 2 - 1)), d = .005, p = []; let x = (rnd(i, seed + 4) - .5) * .16, y = h, u = .15, v = 0, n = 0; while (y > 0 && n < 1600) { if (n % 4 === 0) p.push(x, y); const e = A - u, k = g * Math.hypot(e, v) / (vt * vt); u += k * e * d; v += (-g - k * v) * d; x += u * d; y += v * d; n++; } p.push(x, 0); return { x, t: n * d, p }; };

  /* ---------- small things ---------- */
  W.pool = (root, geo, mat, n, shadow = true) => { const m = new T.InstancedMesh(geo, mat, n), o = new T.Object3D(); m.frustumCulled = false; m.count = 0; m.castShadow = shadow; m.receiveShadow = true; root.add(m); m.put = L => { const c = Math.min(n, L.length); for (let i = 0; i < c; i++) { const q = L[i]; o.position.set(q[0], q[1], q[2]); o.scale.setScalar(Math.max(.0001, q[3])); o.rotation.set(q[4] || 0, q[5] || 0, q[6] || 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.count = c; m.instanceMatrix.needsUpdate = true; }; return m; };
  W.grain = () => K.once('wngrain', () => new T.SphereGeometry(1, 8, 6).rotateZ(HP).scale(.5, .19, .21)); W.flake = () => K.once('wnflake', () => new T.SphereGeometry(1, 7, 4).rotateZ(HP).scale(.5, .06, .24)); W.pebble = () => K.once('wnpebble', () => new T.IcosahedronGeometry(.5, 0).scale(1, .74, .86));

  /* ---------- people ---------- */
  W.adult = (root, pos, size, o = {}) => {
    const g = LAB.child3(root, pos, size, o.sari ? { shirt: o.shirt, legs: o.legs, skirt: 1, skin: o.skin } : { shirt: o.shirt, legs: o.legs, skin: o.skin }), B = new T.SphereGeometry(1, 20, 14), add = (q, m, p, r, k) => { const e = K.mesh(q, m, p, r); if (k) e.scale.set(...k); g.add(e); return e; }, hair = M.satin(0x18100c);
    if (o.sari) { const s = M.cloth(o.legs), t = M.cloth(o.edge || 0xf0b428); add(K.lathe([[0, .03], [.13, .03], [.14, .05], [.135, .2], [.12, .36], [.1, .44], [0, .44]], 34), s, null, null, [1, 1, .8]); add(new T.TorusGeometry(.137, .009, 8, 40).rotateX(HP), t, [0, .06, 0], null, [1, 1, .8]); add(K.tube([[-.105, .4, .03], [-.03, .52, .095], [.06, .64, .075], [.075, .69, -.01], [.05, .56, -.1], [.02, .38, -.11]], .026, 30, 10), s, null, null, [1, 1, 1]); add(B, hair, [0, .84, -.125], null, [.05, .05, .045]); add(B, M.satin(0xc01a2a), [0, .888, .103], null, [.008, .008, .005]); }
    else { const t = M.cloth(o.turban || 0xd8342e); for (const [y, r, a] of [[.9, .1, .1], [.925, .088, -.18], [.948, .066, .15]]) add(new T.TorusGeometry(r, .03, 10, 34).rotateX(HP), t, [0, y, -.006], [a * .6, 0, a]); add(B, t, [0, .94, -.006], null, [.075, .04, .075]); for (const u of [-1, 1]) add(B, hair, [u * .022, .806, .1], [0, 0, u * -.25], [.026, .008, .01]); }
    g.arm.forEach(a => { a.rotation.z = 0; }); g.reach = up => g.arm.forEach(a => { a.rotation.x = -HP - up; }); return g;
  };

  /* Sits with crossed legs: the standing figure is sunk into the floor and gets new legs */
  W.grandpa = (root, [x, y, z], size) => { const g = new T.Group(), w = M.cloth(0xf2ecdc), sk = M.skin(0xa86a42); LAB.elder(g, [0, -.36, 0], 1, { shirt: 0x3f8fd8, legs: 0xf2ecdc }); for (const u of [-1, 1]) { g.add(K.mesh(K.tube([[u * .06, .06, .02], [u * .2, .06, .1], [u * .17, .05, .19], [u * -.04, .045, .2]], .05, 24, 12), w)); const f = K.mesh(new T.SphereGeometry(1, 16, 10), sk, [u * -.09, .04, .2]); f.scale.set(.06, .032, .04); g.add(f); } g.position.set(x, y, z); g.scale.setScalar(size); root.add(g); return g; };

  /* ---------- bundle of wheat ---------- */
  /* The hands hold it at the origin, the ears are at +x (.24 to .36). cast(kind): d = dry, w = wet, g = green. spots = 120 places of grains, ten on each of 12 ears: [x, y, z, 1, 0, turn, lift] */
  W.sheaf = root => {
    const g = new T.Group(), b = new K.Batch(), st = std(0xe0a83a), ea = std(0xb8862c), C = { d: [0xe2ae42, 0xc8922c], w: [0x7a5a2c, 0x5f4520], g: [0x7fae3c, 0x5f9430] }; g.spots = [];
    for (let i = 0; i < 46; i++) { const a = i * 2.4, r = .021 * Math.sqrt((i + .5) / 46), f = 1.7 + .5 * rnd(i, 2); b.add(K.tube([[-.075 - .02 * rnd(i, 1), r * Math.cos(a) * 1.4, r * Math.sin(a) * 1.4], [0, r * Math.cos(a) * .8, r * Math.sin(a) * .8], [.13, r * Math.cos(a) * 1.3, r * Math.sin(a) * 1.3], [.25 + .02 * rnd(i, 3), r * f * Math.cos(a), r * f * Math.sin(a)]], .0021, 7, 5), st); }
    for (let i = 0; i < 12; i++) { const a = i * 2.4, r = Math.sqrt((i + .4) / 12), y = .062 * r * Math.cos(a), z = .085 * r * Math.sin(a), x0 = .225 + .022 * rnd(i, 5), tilt = y * 2.4, yaw = -z * 2.4, e = new T.Euler(0, yaw, tilt, 'YZX'), at = (u, v, q) => { const p = new T.Vector3(u, v, q).applyEuler(e); return [x0 + p.x, y + p.y, z + p.z]; }; b.add(K.tube([[.16, y * .3, z * .3], at(0, 0, 0), at(.1, 0, 0)], .0026, 8, 5), ea); for (let k = 0; k < 10; k++) { const s = k % 2 ? 1 : -1, u = .012 + k * .0092; g.spots.push([...at(u, s * .0062, 0), 1, 0, yaw, tilt + s * .42]); b.add(K.cyl(.0004, .0008, .05, 4).rotateZ(-HP).translate(.025, 0, 0), ea, at(u, s * .006, 0), [0, yaw, tilt + s * .3]); } }
    b.add(new T.TorusGeometry(.024, .005, 8, 26).rotateY(HP), M.cloth(0xb03020), [.055, 0, 0]); b.build(g); const drops = W.pool(g, new T.SphereGeometry(1, 10, 8), new T.MeshStandardMaterial({ color: 0x4aa8f0, roughness: .1, envMapIntensity: 1.4 }), 26, false); root.add(g);
    g.cast = k => { if (g.kind === k) return; g.kind = k; st.color.setHex(C[k][0]); ea.color.setHex(C[k][1]); st.roughness = ea.roughness = k === 'w' ? .4 : .9; drops.put(k === 'w' ? Array.from({ length: 26 }, (_, i) => { const a = i * 1.9, x = .03 + .25 * rnd(i, 8), r = .024 + .05 * Math.max(0, x - .12) / .15; return [x, r * Math.cos(a), r * Math.sin(a), .0055]; }) : []); }; g.cast('d'); return g;
  };

  /* ---------- winnowing tray (soop) ---------- */
  /* Open edge at x = 0, the back with the hands at x = -.17 */
  W.soop = root => {
    const g = new T.Group(), b = new K.Batch(), rim = M.satin(0x8a4f1c), t = K.once('wnweave', () => K.canvasTex(256, 256, (c, w) => { c.fillStyle = '#b87a34'; c.fillRect(0, 0, w, w); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { c.fillStyle = (i + j) % 2 ? '#d29a4e' : '#a86a2a'; c.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); } })), m = new T.MeshStandardMaterial({ map: t, roughness: .85, ...two }), P = [[0, .1], [-.09, .09], [-.15, .068], [-.17, .04]], pos = [], uv = [], ix = [];
    P.forEach(([x, z], i) => { const h = .04 * Math.pow(-x / .17, 1.6), H = .012 + .034 * -x / .17; [[-z, h + H], [-z * .9, h], [z * .9, h], [z, h + H]].forEach(([q, y]) => { pos.push(x, y, q); uv.push(x * 8, q * 8 + (y - h) * 6); }); if (i) for (let k = 0; k < 3; k++) { const a = (i - 1) * 4 + k; ix.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); } }); pos.push(-.18, .088, -.034, -.18, .088, .034); uv.push(-1.5, -.3, -1.5, .3); const e = (P.length - 1) * 4; ix.push(e + 1, e + 2, e + 4, e + 2, e + 5, e + 4, e, e + 1, e + 4, e + 2, e + 3, e + 5);
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals(); g.add(K.mesh(q, m)); const s = P.map(([x, z]) => [x, .04 * Math.pow(-x / .17, 1.6) + .012 + .034 * -x / .17, z]); b.add(K.tube([...s.map(v => [v[0], v[1], -v[2]]), [-.18, .088, -.034], [-.18, .088, .034], ...s.slice().reverse()], .0048, 60, 8), rim); b.build(g); root.add(g); return g;
  };

  /* Cloth ribbon on a bamboo pole. blow(strength 0..1, side 1 = to the right, clock) */
  W.ribbon = (root, [x, y, z], L = .24) => {
    const N = 14, geo = new T.PlaneGeometry(1, .034, N, 1), p = geo.attributes.position, m = K.mesh(geo, std(0xe0202e, two), [x, y, z]); root.add(m, K.mesh(K.cyl(.006, .008, y + .03, 12), M.satin(0xc8a040), [x, (y + .03) / 2, z])); let key = '';
    m.blow = (k, side, t) => { const q = [k, side, k ? t.toFixed(3) : 0].join(); if (q === key) return; key = q; const a = -HP * Math.pow(1 - Math.min(1, k), 1.6); let X = 0, Y = 0; for (let i = 0; i <= N; i++) { const f = a + (k ? (.12 + .3 * k) * Math.sin(i * .75 - t * (5 + 9 * k)) * i / N : 0); if (i) { X += Math.cos(f) * L / N; Y += Math.sin(f) * L / N; } for (const r of [0, 1]) { const v = r * (N + 1) + i, h = (r ? -1 : 1) * .017; p.setXYZ(v, side * (X - Math.sin(f) * h), Y + Math.cos(f) * h, .012 * Math.sin(i * .9 - t * 6) * (k ? 1 : .3) * i / N); } } p.needsUpdate = true; geo.computeVertexNormals(); }; m.blow(0, 1, 0); return m;
  };

  /* ---------- village threshing floor ---------- */
  const floor = span => {
    const S = LAB.engine.stage(span), root = S.root, g = new T.Group(), b = new K.Batch(); root.add(g); S.scene.fog = new T.Fog(0xcfe4ee, 9, 46); S.scene.background = new T.Color(0xcfe4ee); S.scene.traverse(e => { if (e.isHemisphereLight) { e.color.setHex(0xcfe8ff); e.groundColor.setHex(0x8a7048); e.intensity = .58; } if (e.isDirectionalLight) { if (e.castShadow) { e.color.setHex(0xfff0d2); e.intensity = 1.35; } else e.intensity = .16; } });
    const t = K.canvasTex(512, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#2f86dc'); q.addColorStop(.5, '#cfe8f4'); q.addColorStop(1, '#cfe8f4'); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < 80; i++) { const x = rnd(i, 1) * w, y = h * (.3 + .13 * rnd(i, 2)), r = 6 + 13 * rnd(i, 3), p = c.createRadialGradient(x, y, 0, x, y, r); p.addColorStop(0, 'rgba(255,255,255,.42)'); p.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = p; c.fillRect(x - r, y - r, 2 * r, 2 * r); } }), d = new T.Mesh(new T.SphereGeometry(60, 32, 20), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false })); d.renderOrder = -10; root.add(d);
    root.add(LAB.land(-16, 16, -20, 4, 80, 50, () => -.004, (x, z) => { const n = LAB.noise.fbm(x * 1.7, z * 1.7); return z < -1.7 ? n > .48 ? 0xb8903c : 0xa67e32 : n > .5 ? 0xa06c42 : n > .42 ? 0x98643c : 0x8e5c36; }));
    /* ripe wheat */
    const L = [], o = new T.Object3D(), blade = new T.ConeGeometry(.035, .5, 4).translate(0, .25, 0); for (let r = 0; r < 13; r++) for (let i = 0; i < 74; i++) L.push([(i - 37) * .17 * (1 + r * .055) + .1 * rnd(i + r * 80, 1), -1.95 - r * .3 - .12 * rnd(i, r + 2), .75 + .35 * rnd(i + r * 80, 3), rnd(i + r * 80, 4)]); const I = new T.InstancedMesh(blade, std(0xffffff, { flatShading: true }), L.length), c = new T.Color(); L.forEach(([x, z, s, a], i) => { o.position.set(x, -.01, z); o.scale.set(1, s, 1); o.rotation.set(.12 * (a - .5), a * 6, .22 * (rnd(i, 7) - .5)); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.setHex([0xe0b04a, 0xd2a03c, 0xe8bc5c, 0xc8942f][i % 4])); }); I.frustumCulled = false; I.receiveShadow = false; root.add(I);
    /* stacks of straw, hut, trees, a threshing machine far away */
    const straw = keep(0xd9a844, { flatShading: true }), dk = keep(0xb8862c), mud = keep(0xc88a58), thatch = keep(0x9a7434, { flatShading: true }), red = keep(0xc8322a), ty = keep(0x22262a), pale = keep(0xe8e4d8); for (const [x, z, r] of [[-1.28, -1.25, .3], [1.5, -1.45, .36]]) b.add(new T.CylinderGeometry(r * .92, r, r * .9, 18), straw, [x, r * .45, z]).add(new T.ConeGeometry(r * 1.06, r * .85, 18), straw, [x, r * 1.3, z]).add(new T.TorusGeometry(r * .98, .012, 6, 30).rotateX(HP), dk, [x, r * .62, z]);
    const q = new K.Batch(), fg = new T.Group(); q.add(K.box(1.5, .8, 1), mud, [-3.7, .4, -6.6]).add(new T.ConeGeometry(1.32, .75, 4).rotateY(Math.PI / 4), thatch, [-3.7, 1.15, -6.6]).add(K.box(.3, .55, .03), keep(0x5a3a24), [-3.6, .28, -6.08]); q.add(K.rbox(1.1, .55, .5, .05), red, [2.7, .62, -6.6]).add(K.box(.5, .3, .42), pale, [2.6, 1.02, -6.6]).add(K.cyl(.09, .11, .7, 14), pale, [3.3, .95, -6.6], [0, 0, -.8]).add(new T.ConeGeometry(.42, .5, 16), straw, [3.95, .25, -6.5]); for (const x of [2.35, 3.05]) q.add(new T.CylinderGeometry(.24, .24, .62, 20).rotateX(HP), ty, [x, .24, -6.6]); q.build(fg); fg.scale.setScalar(.55); fg.position.set(0, 0, -2.6); root.add(fg);
    const F = []; for (let i = 0; i < 60; i++) F.push([(i - 30) * .36 + .3 * rnd(i, 4), -.18, -8 - 3 * rnd(i, 5), .5 + .4 * rnd(i, 6), i]); LAB.wood(root, 'leaf', F); root.children.slice(-2).forEach(e => { e.castShadow = false; });
    return { scene: S.scene, root, s0: { root }, g, b, S };
  };
  /* ---------- veranda ---------- */
  const veranda = span => {
    const S = LAB.engine.stage(span), root = S.root, g = new T.Group(), b = new K.Batch(); root.add(g); S.scene.background = new T.Color(0xcfe4ee); S.scene.traverse(e => { if (e.isHemisphereLight) { e.color.setHex(0xfff4e2); e.groundColor.setHex(0x8a6a50); e.intensity = .56; } if (e.isDirectionalLight) { if (e.castShadow) { e.color.setHex(0xfff0d2); e.intensity = 1.1; } else e.intensity = .16; } });
    const tile = K.canvasTex(1024, 512, (c, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { const v = Math.round(12 * rnd(i * 9 + j, 3)); c.fillStyle = `rgb(${158 + v},${84 + v},${58 + v})`; c.fillRect(i * w / 16, j * h / 8, w / 16, h / 8); c.strokeStyle = '#7c4028'; c.lineWidth = 4; c.strokeRect(i * w / 16, j * h / 8, w / 16, h / 8); } }), fl = K.mesh(new T.PlaneGeometry(5, 2.5).rotateX(-HP), std(0xffffff, { map: tile, roughness: .8 }), [0, -.002, .3], null, false); fl.receiveShadow = true; root.add(fl);
    const wall = std(0xf2dca8), blue = std(0x2f7a8c), dk = std(0x5a3a24), wh = std(0xf6f1e4), pot = std(0xb5623a), leaf = std(0x3f8a34, { flatShading: true }); b.add(K.box(5, 1.8, .05), wall, [0, .9, -.95]).add(K.box(5, .16, .06), std(0xb4532e), [0, .08, -.945]); b.add(K.box(.5, 1.1, .03), blue, [-.95, .55, -.92]).add(K.box(.012, 1.06, .036), dk, [-.95, .55, -.918]).add(K.box(.56, .05, .05), dk, [-.95, 1.12, -.92]); b.add(K.box(.5, .42, .03), dk, [.2, .74, -.93]); for (let i = 0; i < 5; i++) b.add(K.box(.014, .42, .04), wh, [-.0 + i * .1, .74, -.92]); b.add(K.box(.58, .04, .07), wh, [.2, .52, -.91]);
    b.add(K.lathe([[0, 0], [.07, 0], [.1, .14], [.11, .15], [.09, .15], [0, .13]], 30), pot, [.92, 0, -.72]); for (let i = 0; i < 7; i++) b.add(new T.IcosahedronGeometry(.075, 1), leaf, [.92 + .07 * Math.cos(i * 2.4), .22 + .035 * i, -.72 + .06 * Math.sin(i * 2.4)]); b.build(root); return { scene: S.scene, root, s0: { root }, g, b: new K.Batch(), S };
  };
  const PL = { wnfloor: floor, wnveranda: veranda }, old = LAB.where; LAB.where = (name, span, ...a) => PL[name] ? (LAB.bright = true, PL[name](span)) : old(name, span, ...a);
})();

/* ===== models/evaporation: one model for all activities, cloth that folds, windmill, umbrella and three places ===== */
/* Lab 30804, load after 'stuff' and 'dry', before 'touch'.
   LAB.ev.rate({ T, damp, sun, wind }) grams of water that leave 1 m² of wet surface in 1 hour. T = air in °C, damp 0..1, sun 0 or 1, wind 0..1
   LAB.ev.full(T) grams of water that 1 m³ of air can hold · LAB.ev.cloth(root, kind, size, dry colour, wet colour).put({ open, wet, wind, t }) hangs from y = 0
   LAB.ev.firki(root, pos, size).spin(angle) · LAB.ev.umbrella(root, colour).put(open 0..1) · places 'evyard', 'evroof', 'evroom' (ground y = 0) */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, E = LAB.ev = {}, O3 = [0, 0, 0];
  const std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .9, metalness: 0, envMapIntensity: .3 }, o));
  /* Air can hold more water when it is warm. Sunshine warms the wet surface by 12 degrees in still air, less in wind. Wind carries the damp air away. */
  E.full = t => 216.7 * 6.112 * Math.exp(17.62 * t / (243.12 + t)) / (273.15 + t);
  E.rate = ({ T: t = 25, damp = .5, sun = 0, wind = 0 }) => { const w = 1 + 2.2 * wind; return 15 * w * Math.max(0, E.full(t + 12 * sun / w) - damp * E.full(t)); };

  /* ---------- cloth: the same cloth in deep folds or pulled open ---------- */
  const ROW = { shirt: [[0, .12], [-.03, .2], [-.17, .5], [-.36, .45], [-.361, .3], [-.98, .3]], kurta: [[0, .12], [-.03, .2], [-.17, .5], [-.4, .47], [-.401, .31], [-.8, .34], [-1.35, .4]], towel: [[0, .5], [-1.4, .5]] };
  const paint = kind => K.once('evcloth' + kind, () => K.canvasTex(512, 720, (g, w, h) => {
    const L = -ROW[kind][ROW[kind].length - 1][0], X = x => (x + .5) * w, Y = y => y / L * h; g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    if (kind === 'towel') { for (const y of [.12, .2, .28, L - .28, L - .2, L - .12]) { g.fillStyle = '#7a4a2a'; g.fillRect(0, Y(y), w, 13); } return; }
    g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(X(-.028), Y(.05), w * .056, h); g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(X(0), 0, w * .085, Y(.065), 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X(s * .085), 0); g.lineTo(X(s * .09), Y(.09)); g.lineTo(X(0), Y(.075)); g.stroke(); g.beginPath(); g.moveTo(X(s * .29), Y(.08)); g.lineTo(X(s * .29), Y(.36)); g.stroke(); }
    const n = kind === 'kurta' ? 3 : 5; for (let i = 0; i < n; i++) { g.fillStyle = kind === 'kurta' ? '#ffe08a' : '#ffffff'; g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(X(0), Y(.15 + i * .16), 9, 0, 7); g.fill(); g.stroke(); } if (kind === 'shirt') { g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 6; g.strokeRect(X(.09), Y(.3), w * .13, Y(.14)); } else { g.fillStyle = 'rgba(255,225,130,.95)'; g.fillRect(0, Y(L - .1), w, Y(.05)); }
  }));
  E.cloth = (root, kind, size, c, low) => {
    const R = ROW[kind], NX = 72, FN = 7, ys = [], g = new T.Group(); for (let i = 0; i + 1 < R.length; i++) { const [a, p] = R[i], [d, q] = R[i + 1], n = Math.max(1, Math.round((a - d) / .055)); for (let k = i ? 1 : 0; k <= n; k++) ys.push([a + (d - a) * k / n, p + (q - p) * k / n]); }
    const N = (NX + 1) * ys.length, P = new Float32Array(N * 3), C = new Float32Array(N * 3), U = new Float32Array(N * 2), I = [], L = -R[R.length - 1][0]; ys.forEach(([y, h], j) => { for (let i = 0; i <= NX; i++) { const k = j * (NX + 1) + i; U[2 * k] = (i / NX * 2 - 1) * h + .5; U[2 * k + 1] = 1 + y / L; if (i < NX && j + 1 < ys.length) I.push(k, k + NX + 1, k + 1, k + 1, k + NX + 1, k + NX + 2); } });
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(P, 3)); geo.setAttribute('color', new T.BufferAttribute(C, 3)); geo.setAttribute('uv', new T.BufferAttribute(U, 2)); geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(N * 3), 3)); geo.setIndex(I);
    const m = K.mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, map: paint(kind), roughness: .85, side: T.DoubleSide, envMapIntensity: .4 })); m.frustumCulled = false; m.receiveShadow = false; g.add(m); const pegs = [-1, 1].map(s => { const p = K.mesh(K.rbox(.028, .1, .045, .007), M.satin(0xf0a020)); g.add(p); p.s = s; return p; }); g.scale.setScalar(size); root.add(g);
    const A = new T.Color(c), B = new T.Color(low), q = new T.Color(); let k1 = '', k2 = '';
    g.put = ({ open = 1, wet = 1, wind = 0, t = 0 }) => {
      const a = [open.toFixed(3), wind, wind ? t.toFixed(3) : 0].join(), e = [open.toFixed(3), Math.round(wet * 100)].join();
      if (a !== k1) { k1 = a; const amp = .5 / (2 * FN) * Math.sqrt(Math.max(0, 1 - open * open)) + .006; ys.forEach(([y, h], j) => { for (let i = 0; i <= NX; i++) { const k = 3 * (j * (NX + 1) + i), x = (i / NX * 2 - 1) * h; P[k] = x * open; P[k + 1] = y; P[k + 2] = amp * Math.sin(x * FN * 6.283) + wind * Math.pow(-y, 1.4) * (.1 + .07 * Math.sin(t * 5 + x * open * 5 + y * 3)); } }); geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); const w = R[1][1] * .8 * (kind === 'towel' ? 1 : .9); pegs.forEach(p => p.position.set(p.s * w * open, -.012, 0)); }
      if (e !== k2) { k2 = e; ys.forEach(([y, h], j) => { for (let i = 0; i <= NX; i++) { const k = 3 * (j * (NX + 1) + i), x = (i / NX * 2 - 1) * h, r = .5 + .5 * Math.sin(x * FN * 6.283), u = K.clamp(wet * (1 + (1 - open) * (.5 - r) * 1.7 + .12 * -y / L * (1 - wet)), 0, 1); q.copy(A).lerp(B, u); C[k] = q.r; C[k + 1] = q.g; C[k + 2] = q.b; } }); geo.attributes.color.needsUpdate = true; m.material.roughness = .92 - .35 * wet; }
    }; g.shade = v => m.material.color.setScalar(v); g.put({}); return g;
  };
  /* Paper windmill on a stick: it turns where wind blows */
  E.firki = (root, pos, r = .065) => { const g = new T.Group(), w = new T.Group(), b = new K.Batch(); b.add(K.cyl(.0045, .0045, pos[1], 8), M.satin(0x9a6a34), [0, -pos[1] / 2, -.012]); b.build(g); [0xe0392e, 0xf2b51d, 0x2f9a5a, 0x7a48c8].forEach((c, i) => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(r, 0); s.lineTo(r * .62, r * .62); s.lineTo(0, 0); const f = K.mesh(new T.ShapeGeometry(s), new T.MeshStandardMaterial({ color: c, roughness: .8, side: T.DoubleSide }), [0, 0, .002 * i], [0, 0, i * HP]); w.add(f); }); w.add(K.mesh(new T.SphereGeometry(r * .13, 14, 10), M.satin(0xffffff), [0, 0, .01])); g.add(w); g.position.set(...pos); root.add(g); g.spin = a => { w.rotation.z = -a; }; return g; };
  /* Garden umbrella, .5 high. put(1) open, put(0) closed */
  E.umbrella = (root, c) => { const g = new T.Group(), top = new T.Group(), b = new K.Batch(), q = new K.Batch(); b.add(K.cyl(.006, .006, .5, 14), M.steel(), [0, .25, 0]).add(K.cyl(.04, .05, .016, 30), M.satin(0x3a4650), [0, .008, 0]); b.build(g); for (let i = 0; i < 8; i++) q.add(new T.ConeGeometry(.215, .085, 4, 1, true, i * Math.PI / 4, Math.PI / 4), new T.MeshStandardMaterial({ color: i % 2 ? 0xe6dfcc : c, roughness: .95, envMapIntensity: .2, side: T.DoubleSide }), [0, 0, 0]); q.add(new T.SphereGeometry(.009, 12, 8), M.satin(c), [0, .046, 0]); q.build(top); top.position.set(0, .48, .1); g.add(top); const arm = K.mesh(K.cyl(.0045, .0045, .1, 10).rotateX(HP), M.steel(), [0, .495, .05]); g.add(arm); root.add(g); g.put = u => { top.scale.set(.2 + .8 * u, 1 + 2 * (1 - u), .2 + .8 * u); top.position.set(0, .48 - .06 * (1 - u), .1 * u); arm.visible = u > .5; }; g.put(1); return g; };

  /* ---------- places ---------- */
  const open = span => { const S = LAB.engine.stage(span), g = new T.Group(); S.root.add(g); return { scene: S.scene, root: S.root, s0: { root: S.root }, g, b: new K.Batch(), S }; };
  const light = (S, o) => { const q = {}; S.scene.traverse(e => { if (e.isHemisphereLight) { q.hemi = e; e.color.setHex(o.up); e.groundColor.setHex(o.down); e.intensity = o.h; } if (e.isDirectionalLight) { if (e.castShadow) { q.key = e; e.color.setHex(o.sun || 0xfff0d2); e.intensity = o.k; } else e.intensity = .16; } }); return q; };
  const dome = root => { const t = K.canvasTex(512, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#2f86dc'); q.addColorStop(.5, '#bfe2f6'); q.addColorStop(1, '#bfe2f6'); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = rnd(i, 1) * w, y = h * (.3 + .13 * rnd(i, 2)), r = 6 + 13 * rnd(i, 3), p = c.createRadialGradient(x, y, 0, x, y, r); p.addColorStop(0, 'rgba(255,255,255,.42)'); p.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = p; c.fillRect(x - r, y - r, 2 * r, 2 * r); } }), m = new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false }), d = new T.Mesh(new T.SphereGeometry(60, 32, 20), m); d.renderOrder = -10; root.add(d); return m; };
  const flat = (root, w, d, c, op, p) => { const m = K.mesh(new T.PlaneGeometry(w, d).rotateX(-HP), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false }), p, null, false); m.receiveShadow = false; root.add(m); return m; };
  const leafs = (b, x, y, z, r, seed) => { const C = [0x3f8432, 0x4c963a, 0x357329].map(c => K.once('evleaf' + c, () => std(c, { flatShading: true }))); for (let i = 0; i < 11; i++) { const a = i * 2.4 + seed, q = i ? r * .75 : 0; b.add(new T.IcosahedronGeometry(r * (i ? .5 : .7), 1), C[i % 3], [x + q * Math.cos(a) * 1.25, y + r * .5 * (rnd(i, seed) - .35), z + q * Math.sin(a) * .7]); } };
  const PL = {
    /* School yard: neem tree on the left, open yard in the middle, veranda of the school on the right. B.sunny(0..1) */
    evyard(span) {
      const B = open(span), { root, S, b } = B, fog = new T.Fog(0xbfe0f2, 8, 46); S.scene.fog = fog; S.scene.background = new T.Color(0xbfe0f2); const q = light(S, { up: 0xcfe8ff, down: 0x8a7650, h: .6, k: 1.35 }), sk = dome(root);
      root.add(LAB.land(-16, 16, -20, 4, 80, 50, () => -.004, (x, z) => { const n = LAB.noise.fbm(x * 1.7, z * 1.7); return z < -3.4 ? n > .48 ? 0x5f9c3c : 0x528c34 : n > .5 ? 0xd2a874 : n > .42 ? 0xc99e69 : 0xbf945f; }));
      const wall = std(0xf4dca6), red = std(0xb4532e), pil = std(0xf6f1e4), win = std(0x3f6f8c, { roughness: .4 }), wd = std(0x7a4a28), bark = std(0x6a4a30);
      /* long wall of the school far behind, gate wall */
      b.add(K.box(6.4, 1.1, .8), wall, [2.1, .5, -7]).add(K.box(6.6, .12, 1.1), red, [2.1, 1.08, -6.9]); for (let i = 0; i < 7; i++) b.add(K.box(.36, .46, .03), win, [-.6 + i * .84, .58, -6.59]).add(K.box(.42, .05, .06), pil, [-.6 + i * .84, .32, -6.57]);
      /* veranda */
      b.add(K.box(.56, .74, .03), wall, [.49, .35, -.34]).add(K.box(.03, .74, .5), wall, [.775, .35, -.1]).add(K.box(.66, .035, .62), red, [.49, .7, -.08], [.07, 0, 0]).add(K.box(.6, .014, .56), pil, [.49, .004, -.09]); for (const x of [.262, .775]) b.add(K.box(.034, .69, .034), pil, [x, .345, .19]).add(K.box(.05, .03, .05), red, [x, .015, .19]); b.add(K.box(.2, .5, .012), wd, [.36, .27, -.32]).add(K.box(.18, .2, .012), win, [.63, .4, -.32]);
      /* tree, posts and line */
      b.add(K.cyl(.045, .07, .8, 14), bark, [-.62, .4, -.3]).add(K.cyl(.02, .03, .36, 10), bark, [-.5, .74, -.27], [0, 0, -.8]); leafs(b, -.52, .87, -.2, .3, 1); for (const x of [-.74, -.235]) b.add(K.cyl(.01, .012, .6, 14), wd, [x, .3, 0]).add(K.cyl(.035, .045, .014, 24), wd, [x, .006, 0]); b.add(K.cyl(.0032, .0032, .99, 8).rotateZ(HP), M.shell(0xffffff), [-.245, .578, 0]).add(K.cyl(.0032, .0032, .52, 8).rotateZ(HP), M.shell(0xffffff), [.5, .578, 0]).add(K.cyl(.01, .012, .6, 14), wd, [.245, .3, 0]).add(K.cyl(.0032, .0032, .02, 8), M.shell(0xffffff), [.755, .578, 0]);
      flat(root, .56, .8, 0x2a2413, .5, [-.5, .003, 0]); flat(root, .54, .5, 0x2a2413, .42, [.5, .013, -.09]); const patch = flat(root, .46, .8, 0xffe88a, .62, [.01, .003, 0]);
      const L = []; for (let i = 0; i < 34; i++) { const x = (rnd(i, 4) - .5) * 22; L.push([x, -.02, -8.6 - 5 * rnd(i, 5), 1 + .9 * rnd(i, 6), i]); } LAB.wood(root, 'leaf', L); root.children.slice(-2).forEach(e => { e.castShadow = false; });
      const C1 = new T.Color(0xffffff), C0 = new T.Color(0x8d99a3), F1 = new T.Color(0xbfe0f2); B.sunny = u => { sk.color.copy(C0).lerp(C1, u); fog.color.copy(F1).multiply(sk.color); q.key.intensity = .35 + u; q.hemi.intensity = .72 - .12 * u; patch.material.opacity = .62 * u; patch.visible = u > .02; }; B.sunny(1); return B;
    },
    /* Roof terrace in the sun */
    evroof(span) {
      const B = open(span), { root, S, b } = B; S.scene.fog = new T.Fog(0xbfe0f2, 9, 50); S.scene.background = new T.Color(0xbfe0f2); light(S, { up: 0xcfe8ff, down: 0x8a6a54, h: .46, k: 1.02 }); dome(root);
      const tile = K.canvasTex(1024, 512, (c, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { const v = Math.round(14 * rnd(i * 9 + j, 3)); c.fillStyle = `rgb(${176 + v},${104 + v},${74 + v})`; c.fillRect(i * w / 16, j * h / 8, w / 16, h / 8); c.strokeStyle = '#8f5238'; c.lineWidth = 4; c.strokeRect(i * w / 16, j * h / 8, w / 16, h / 8); } }), fl = K.mesh(new T.PlaneGeometry(4.4, 2.2).rotateX(-HP), std(0xffffff, { map: tile, roughness: .8 }), [0, -.002, .2], null, false); fl.receiveShadow = true; root.add(fl);
      const w = std(0xf0e2c0), cap = std(0xc8643c); b.add(K.box(4.4, .24, .07), w, [0, .12, -.72]).add(K.box(4.44, .03, .11), cap, [0, .255, -.72]); for (let i = -8; i <= 8; i++) b.add(K.box(.09, .1, .075), std2(0xd8c08e), [i * .24, .13, -.72]);
      [[-3.2, 0xe8d8b8, 1.2], [-1.5, 0xd8e2e6, .8], [.5, 0xe6c0a0, 1], [2.4, 0xdce4d0, 1.35], [4.1, 0xe8dcc4, .9]].forEach(([x, c, h], i) => { const z = -6 - .5 * (i % 2); b.add(K.box(1.3, 3, 1.2), std(c), [x, h - 1.9, z]).add(K.box(1.4, .07, 1.3), std2(0xb8a488), [x, h - .4, z]); for (const u of [-.35, .35]) b.add(K.box(.26, .3, .03), std2(0x5f8ca8), [x + u, h - .75, z + .61]); if (i % 2) b.add(K.cyl(.2, .2, .34, 20), std2(0x2a2e34), [x + .3, h - .2, z]); });
      const L = []; for (let i = 0; i < 40; i++) L.push([(rnd(i, 1) - .5) * 26, -2.75, -7.8 - 5 * rnd(i, 2), 1.4 + .9 * rnd(i, 3), i]); LAB.wood(root, 'leaf', L); root.children.slice(-2).forEach(e => { e.castShadow = false; }); return B;
    },
    /* Room with two windows on a rainy day. B.win[0..1]: open(u), fog(u); B.view(key, draw) */
    evroom(span) {
      const B = open(span), { root, S, b } = B, Z = -.36, W = .28, H = .34, Y = .47, X = [-.585, .585], wall = std(0xf2e0b4), wd = std(0x8a5a30), fr = M.satin(0xffffff); S.scene.background = new T.Color(0xd8c89c); light(S, { up: 0xfff6e4, down: 0x8a7050, h: .6, k: 1.05 });
      const box = (x0, x1, y0, y1) => b.add(K.box(x1 - x0, y1 - y0, .03), wall, [(x0 + x1) / 2, (y0 + y1) / 2, Z]), lo = Y - H / 2, hi = Y + H / 2; box(-2.2, 2.2, -.02, lo); box(-2.2, 2.2, hi, 1.8); box(-2.2, X[0] - W / 2, lo, hi); box(X[0] + W / 2, X[1] - W / 2, lo, hi); box(X[1] + W / 2, 2.2, lo, hi); b.add(K.box(4.4, .05, .012), wd, [0, .025, Z + .02]);
      const tile = K.canvasTex(1024, 512, (c, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#b8683e' : '#c67a4c'; c.fillRect(i * w / 16, j * h / 8, w / 16, h / 8); c.strokeStyle = '#8f4c2a'; c.lineWidth = 3; c.strokeRect(i * w / 16, j * h / 8, w / 16, h / 8); } }), fl = K.mesh(new T.PlaneGeometry(4.4, 2.2).rotateX(-HP), std(0xffffff, { map: tile, roughness: .6 }), [0, 0, Z + 1.1], null, false); fl.receiveShadow = true; root.add(fl);
      const vw = X.map(x => { const v = K.screen(W, H, 420); v.position.set(x, Y, Z - .05); root.add(v); return v; }); B.view = (k, f) => vw.forEach(v => v.set(k, f));
      B.win = X.map((x, i) => { const s = i ? 1 : -1, g = new T.Group(), pane = new T.MeshStandardMaterial({ color: 0xe6f3f8, transparent: true, opacity: .25, roughness: .1, depthWrite: false }), w = W - .02; for (const [a, c, u, y] of [[W + .04, .022, x, lo], [W + .04, .022, x, hi], [.022, H, x - W / 2, Y], [.022, H, x + W / 2, Y]]) b.add(K.rbox(a, c, .05, .005), fr, [u, y, Z + .008]); b.add(K.rbox(W + .08, .016, .09, .005), wd, [x, lo - .016, Z + .04]);
        g.add(K.mesh(K.box(w, H - .02, .004), pane, [-s * w / 2, 0, 0], null, false)); for (const [a, c, u, y] of [[w, .018, -s * w / 2, H / 2 - .016], [w, .018, -s * w / 2, -H / 2 + .016], [w, .012, -s * w / 2, 0], [.018, H - .01, -s * .009, 0], [.018, H - .01, -s * (w - .009), 0]]) g.add(K.mesh(K.box(a, c, .014), wd, [u, y, 0])); const knob = K.mesh(new T.SphereGeometry(.014, 16, 12), M.brass(), [-s * (w - .012), 0, .016]); g.add(knob); g.position.set(x + s * (W / 2 - .01), Y, Z + .028); root.add(g); return { x, y: Y, z: Z, w: W, s, open: u => { g.rotation.y = s * 1.75 * u; }, fog: u => { pane.opacity = .2 + .6 * u; } }; }); return B;
    }
  };
  function std2(c) { return K.once('evstd' + c, () => std(c)); }
  const old = LAB.where; LAB.where = (name, span, ...a) => PL[name] ? (LAB.bright = true, PL[name](span)) : old(name, span, ...a);
})();

/* ===== models/water in tilted vessels ===== */
/* Real volumes of round vessels and the water in them while they are tipped. Everything is in centimetres.
   A vessel is its inner outline [[radius, height], ...] from the floor (height 0) to the rim.
   LAB.tilt.vol(P, h) volume up to height h · level(P, V) height of V millilitres in the upright vessel
   LAB.tilt.holds(P, a) millilitres that stay in when it is tipped by the angle a (radians): the water then reaches exactly the lowest point of the rim
   LAB.tilt.water(root, P, colour, light) → put(V, a): water with a level surface; the vessel tips towards its own +x (turn the group by rotation.z = −a) */
(function () {
  const K = LAB.kit, T = THREE, W = LAB.tilt = {}, PI = Math.PI;
  const rad = W.rad = (P, y) => { if (y <= P[0][1]) return P[0][0]; for (let i = 1; i < P.length; i++) if (y <= P[i][1]) { const a = P[i - 1], b = P[i], u = (y - a[1]) / Math.max(1e-9, b[1] - a[1]); return a[0] + (b[0] - a[0]) * u; } return P[P.length - 1][0]; }, rim = P => P[P.length - 1];
  /* Sum of slices of a cone */
  W.vol = (P, h) => { let v = 0; for (let i = 1; i < P.length && P[i - 1][1] < h; i++) { const [r, y] = P[i - 1], y1 = Math.min(h, P[i][1]), q = rad(P, y1); v += PI * (y1 - y) / 3 * (r * r + r * q + q * q); } return v; };
  const solve = (f, v, lo, hi) => { for (let i = 0; i < 44; i++) { const m = (lo + hi) / 2; if (f(m) < v) lo = m; else hi = m; } return (lo + hi) / 2; };
  W.level = (P, V) => V <= 0 ? 0 : solve(h => W.vol(P, h), V, 0, rim(P)[1]);
  /* A point (x, y) of the tipped vessel has the height y cos a − x sin a. Under water is what lies lower than c: in the slice y everything with x > cut */
  const cut = (y, a, c) => (y * Math.cos(a) - c) / Math.sin(a), N = 90;
  const seg = (r, x) => x >= r ? 0 : x <= -r ? PI * r * r : r * r * Math.acos(x / r) - x * Math.sqrt(r * r - x * x);
  const under = (P, a, c) => { const H = rim(P)[1]; if (a < .02) return W.vol(P, Math.max(0, Math.min(H, c))); let v = 0; for (let i = 0; i < N; i++) { const y = (i + .5) * H / N; v += seg(rad(P, y), cut(y, a, c)); } return v * H / N; };
  W.holds = (P, a) => { const [R, H] = rim(P); return under(P, a, H * Math.cos(a) - R * Math.sin(a)); };
  const plane = (P, a, V) => { const H = rim(P)[1], m = Math.max(...P.map(q => q[0])); return a < .02 ? W.level(P, V) : solve(c => under(P, a, c), V, -m - H, H + m); };
  W.water = (root, P, colour = 0x0a4cb0, light = 0x2f8ce0) => {
    const J = 34, A = 28, B = 5, g = new T.Group(), H = rim(P)[1], mat = (c, o) => new T.MeshLambertMaterial({ color: c, emissive: new T.Color(c).multiplyScalar(.16), transparent: true, opacity: o, side: T.DoubleSide, depthWrite: false });
    const grid = (n, mt, order) => { const G = new T.BufferGeometry(), I = []; G.setAttribute('position', new T.BufferAttribute(new Float32Array((J + 1) * n * 3), 3)); G.setAttribute('normal', new T.BufferAttribute(new Float32Array((J + 1) * n * 3), 3)); for (let j = 0; j < J; j++) for (let i = 0; i < n - 1; i++) { const p = j * n + i; I.push(p, p + 1, p + n, p + 1, p + n + 1, p + n); } G.setIndex(I); const m = new T.Mesh(G, mt); m.frustumCulled = false; m.renderOrder = order; g.add(m); return m; };
    const wall = grid(A, mat(colour, .9), 3), flat = grid(B, mat(light, .95), 4), top = new T.Mesh(new T.CircleGeometry(1, 48).rotateX(-PI / 2), flat.material); top.renderOrder = 4; g.add(top); root.add(g); let key = '';
    g.put = (V, a = 0) => {
      const k = V.toFixed(1) + '|' + a.toFixed(3); if (k === key) return; key = k; g.visible = V > .3; if (!g.visible) return;
      const up = a < .02, c = plane(P, a, V), full = y => up || cut(y, a, c) <= -rad(P, y), wet = y => up ? y <= c : cut(y, a, c) < rad(P, y), Y = []; let lo = 0, hi = H;
      if (up) hi = c; else { let i0 = -1, i1 = -1; for (let i = 0; i <= 120; i++) if (wet(i * H / 120)) { if (i0 < 0) i0 = i; i1 = i; } if (i0 < 0) { g.visible = false; key = ''; return; } const edge = (p, q) => { for (let i = 0; i < 22; i++) { const m = (p + q) / 2; if (wet(m)) p = m; else q = m; } return p; }; lo = i0 ? edge(i0 * H / 120, (i0 - 1) * H / 120) : 0; hi = i1 < 120 ? edge(i1 * H / 120, (i1 + 1) * H / 120) : H; }
      let mid = lo; if (!up && a < 1.45 && full(lo)) { let p = lo, q = hi; for (let i = 0; i < 24; i++) { const m = (p + q) / 2; if (full(m)) p = m; else q = m; } mid = p; } const n1 = mid > lo + 1e-3 ? up ? J : 12 : 0;
      for (let j = 0; j <= J; j++) Y.push(j <= n1 && n1 ? lo + (mid - lo) * j / n1 : mid + (hi - mid) * (j - n1) / Math.max(1, J - n1)); if (up) for (let j = 0; j <= J; j++) Y[j] = hi * j / J;
      const w = wall.geometry.attributes.position, f = flat.geometry.attributes.position;
      Y.forEach((y, j) => { const r = Math.max(.02, rad(P, y) - .04), x = up ? -r : Math.max(-r, Math.min(r, cut(y, a, c))), t = Math.acos(x / r), z = r * Math.sin(t); for (let i = 0; i < A; i++) { const q = -t + 2 * t * i / (A - 1); w.setXYZ(j * A + i, r * Math.cos(q), y + .03, r * Math.sin(q)); } for (let i = 0; i < B; i++) f.setXYZ(j * B + i, x, y + .03, z * (1 - 2 * i / (B - 1))); });
      flat.visible = !up; top.visible = up; if (up) { const r = rad(P, c) - .04; top.position.y = c + .03; top.scale.set(r, 1, r); } for (const m of [wall, flat]) { m.geometry.attributes.position.needsUpdate = true; m.geometry.computeVertexNormals(); }
    };
    return g;
  };
  /* Clear vessel around the outline, wall t thick */
  W.vessel = (root, P, t = .16, o = {}) => {
    const g = new T.Group(), R = P.map(([r, y]) => [r, y]), out = P.map(([r, y]) => [r + t, y]), F = P[0][0], pts = [[0, -.35], [F + t - .15, -.35], [F + t, -.2], ...out, ...R.slice().reverse(), [0, 0]];
    const day = LAB.bright, m = new T.MeshPhysicalMaterial({ color: o.c || (day ? 0x9fc4d6 : 0xbfe0ee), transparent: true, opacity: o.op || .09, roughness: .12, clearcoat: .15, envMapIntensity: .3, side: T.DoubleSide, depthWrite: false }); // darker edges in daylight, light edges in the lab room
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', 'float eg=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.);' + (day ? 'gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.12,.26,.36),eg*.75);' : '') + 'gl_FragColor.a=clamp(gl_FragColor.a+eg*.5,0.,1.);\n#include <dithering_fragment>'); };
    const gl = K.mesh(K.lathe(pts, 56), m, null, null, false); gl.renderOrder = 6; g.add(gl); const [r, h] = rim(P), rm = K.mesh(new T.TorusGeometry(r + t / 2, o.rim || .16, 10, 56).rotateX(PI / 2), K.once('tiltRim', () => new T.MeshPhysicalMaterial({ color: 0xe4f6fc, transparent: true, opacity: .85, roughness: .08, clearcoat: 1 })), [0, h, 0], null, false); rm.renderOrder = 7; g.add(rm); root.add(g); return g;
  };
})();

/* ===== models/salt from salt water: salt pan by the sea, evaporating dish, sand and salt ===== */
/* Lab 30906. Load after 'stuff', 'dry', 'hand', 'winnow' and 'tilt', before 'touch'.
   Numbers (no picture needed):
   LAB.salt.SEA = 35 g of salt in 1 kg of sea water · SAT = 360 g of salt that 1 kg of water can hold
   LAB.salt.pan()  salt pan of 1 square metre → { W: kg of water, S: g of salt in it (dissolved and solid), H: g on the heap, sea: kg let in, lost, c: solid salt in NX × NZ cells, load, letIn(kg), day(kind, part of a day), solid(), rake(x0, x1, z, half), put(), drop() }
   LAB.salt.dish(S, W) dish over a small flame → { W, S: g, lost, step(seconds, flame) }
   LAB.salt.mix(sand, salt) → glass g, funnel f, dish d and what the student can do with them
   Pictures: place 'saltpan' (B.sunny(0..1)) · LAB.salt.pool, bowl, gate, rake, spoon, stand */
(function () {
  const S = LAB.salt = {}; S.SEA = 35; S.SAT = 360; S.BRIM = 40;
  /* A sunny day with light wind takes about 6 kg of water from 1 square metre (LAB.ev.rate gives about 700 g in an hour of strong sunshine), a cloudy day about half. A day of rain brings 8 kg of fresh water. */
  S.DAY = { s: [6, 0], c: [3, 0], r: [0, 8] };
  S.NX = 16; S.NZ = 9;
  S.pan = () => {
    const n = S.NX * S.NZ, p = { W: 0, S: 0, H: 0, sea: 0, lost: 0, c: new Float64Array(n), load: 0 }, sum = () => p.c.reduce((a, v) => a + v, 0) + p.load; p.solid = sum;
    /* What the water cannot hold lies on the ground as crystals; more water dissolves them again */
    const settle = () => { const a = sum(), b = Math.max(0, p.S - S.SAT * p.W); if (b > a) for (let i = 0; i < n; i++) p.c[i] += (b - a) / n; else if (a > 0) { const f = b / a; for (let i = 0; i < n; i++) p.c[i] *= f; p.load *= f; } };
    p.letIn = q => { q = Math.max(0, Math.min(q, S.BRIM - p.W - p.S / 1000)); p.W += q * (1 - S.SEA / 1000); p.S += q * S.SEA; p.sea += q; settle(); return q; };
    p.day = (kind, part) => { const [e, r] = S.DAY[kind]; p.W = Math.max(0, p.W - e * part) + r * part; const over = p.W + p.S / 1000 - S.BRIM; if (over > 0) { const f = over / (p.W + p.S / 1000), d = (p.S - sum()) * f; p.W -= p.W * f; p.S -= d; p.lost += d; } settle(); };
    /* The rake moves to the right from u0 to u1 (0 = left edge, 1 = right edge) in the lane v ± half and takes the crystals along */
    p.rake = (u0, u1, v, half) => { let k = 0; for (let j = 0; j < S.NZ; j++) if (Math.abs((j + .5) / S.NZ - v) <= half) for (let i = 0; i < S.NX; i++) { const u = (i + .5) / S.NX; if (u >= u0 && u <= u1) { k += p.c[j * S.NX + i]; p.c[j * S.NX + i] = 0; } } p.load += k; return k; };
    p.put = () => { const k = p.load; p.load = 0; p.S -= k; p.H += k; return k; };
    p.drop = (u, v, half) => { const i = Math.max(0, Math.min(S.NX - 1, Math.floor(u * S.NX))), L = []; for (let j = 0; j < S.NZ; j++) if (Math.abs((j + .5) / S.NZ - v) <= half) L.push(j * S.NX + i); L.forEach(k => { p.c[k] += p.load / L.length; }); if (L.length) p.load = 0; };
    return p;
  };
  /* Dish: the grown-up makes the flame smaller when crystals appear. Below LOW grams of water the salt starts to jump. The hot dish still dries the last REST grams without a flame. */
  S.LOW = 3; S.REST = 12;
  S.dish = (salt, water) => { const d = { S: salt, W: water, lost: 0, dry: 0 }; d.solid = () => Math.max(0, d.S - d.lost - .36 * d.W); d.step = (dt, flame) => { if (flame) { const r = d.W > Math.max(25, salt / .36) ? 16 : d.W > 20 ? 8 : 3.5; d.W = Math.max(0, d.W - r * dt); if (d.W < S.LOW) d.lost = Math.min(salt * .4, d.lost + salt * .12 * dt); if (!d.W) d.dry += dt; } else if (d.W <= S.REST) d.W = Math.max(0, d.W - 8 * dt); }; return d; };
  /* Sand and salt. Grams. Wet sand keeps KEEP grams of salt water. Without stirring only 3 of 10 parts of the salt dissolve. */
  S.KEEP = 10; S.POUR = 100; S.RINSE = 20;
  S.mix = (sand, salt) => {
    const m = { sand, salt, g: { sand, salt, dis: 0, water: 0 }, f: { sand: 0, salt: 0, dis: 0, water: 0 }, d: { sand: 0, salt: 0, dis: 0, water: 0 } };
    m.water = () => { m.g.water += S.POUR; m.stir(0); };
    m.stir = u => { if (!m.g.water) return; const t = m.salt * (.3 + .7 * Math.min(1, u)), all = m.g.salt + m.g.dis; m.g.dis = Math.min(all, Math.max(m.g.dis, t)); m.g.salt = all - m.g.dis; };
    const run = q => { const f = m.f, V = f.water + q; let D = f.dis; const more = Math.min(f.salt, Math.max(0, S.SAT / 1000 * V - D)); if (q === S.RINSE) { D += more; f.salt -= more; } const p = Math.max(0, V - S.KEEP) / V; m.d.water += V * p; m.d.dis += D * p; f.dis = D * (1 - p); f.water = V * (1 - p); };
    m.filter = () => { const g = m.g, f = m.f; f.sand += g.sand; f.salt += g.salt; f.dis += g.dis; const q = g.water; m.g = { sand: 0, salt: 0, dis: 0, water: 0 }; run(q); };
    m.rinse = () => run(S.RINSE);
    m.straight = () => { const g = m.g, d = m.d; d.sand += g.sand; d.dis += g.dis; d.salt += g.salt; d.water += g.water; m.g = { sand: 0, salt: 0, dis: 0, water: 0 }; };
    m.back = () => m.d.dis + m.d.salt; m.left = () => m.f.dis + m.f.salt + m.g.dis + m.g.salt; return m;
  };
})();
/* ---------- pictures ---------- */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, S = LAB.salt, std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .9, metalness: 0, envMapIntensity: .3 }, o)), one = c => K.once('salt' + c, () => std(c));
  /* Many equal pieces in one draw call: put([[x, y, z, size, turn]]) */
  S.many = (root, geo, mat, n, shadow = false) => { const m = new T.InstancedMesh(geo, mat, n), o = new T.Object3D(); m.frustumCulled = false; m.castShadow = shadow; m.count = 0; root.add(m); m.put = L => { let k = 0; for (const q of L) { if (k >= n || !(q[3] > 1e-5)) continue; o.position.set(q[0], q[1], q[2]); o.scale.setScalar(q[3]); const a = q[4] || 0; o.rotation.set(a * 1.3, a * 2.1, a * .7); o.updateMatrix(); m.setMatrixAt(k++, o.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; }; return m; };
  S.crystal = () => new T.BoxGeometry(1, .8, 1); S.white = () => K.once('saltWhite', () => std(0xffffff, { roughness: .55, emissive: 0xffffff, emissiveIntensity: .16 })); S.sandMat = () => one(0xb06a24);
  /* Rounded heap, 1 wide at the radius, 1 high */
  S.heap = (root, c = 0xf4f8fa) => { const g = new T.SphereGeometry(1, 40, 20, 0, 7, 0, HP), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), k = 1 + .05 * Math.sin(x * 9 + z * 5) + .04 * Math.cos(z * 13 - x * 4); p.setXYZ(i, x * k, Math.pow(1 - Math.min(1, r), 1.15) * (1 + .04 * Math.sin(x * 17 + z * 11)), z * k); } g.computeVertexNormals(); const m = K.mesh(g, c === 0xf4f8fa ? S.white() : std(c)); root.add(m); m.put = (r, h) => { m.visible = r > .004; if (m.visible) m.scale.set(r, h, r); }; m.put(0, 0); return m; };
  /* Evaporating dish, dark blue inside so that salt stands out; middle of the foot at the origin. put(water 0..1, colour) · at(i, n) = place of a crystal */
  S.bowl = (root, R = .115) => {
    const g = new T.Group(), H = R * .42, P = [[0, .004], [.45 * R, .004], [.75 * R, .02], [.95 * R, H - .004], [R, H], [R * 1.03, H], [R * .82, .012], [R * .5, -.001], [0, -.001]], m = K.mesh(K.lathe(P, 60), new T.MeshPhysicalMaterial({ color: 0x1f4f8c, roughness: .3, clearcoat: .6, envMapIntensity: .5, side: T.DoubleSide })), rim = K.mesh(new T.TorusGeometry(R * 1.015, .0035, 10, 64).rotateX(HP), M.shell(0xffffff), [0, H, 0]), w = K.mesh(new T.CircleGeometry(1, 48).rotateX(-HP), new T.MeshLambertMaterial({ color: 0x4fb0ea, emissive: 0x0f4a78, transparent: true, opacity: .8, depthWrite: false }), null, null, false); w.renderOrder = 4; g.add(m, rim, w); root.add(g);
    const wide = y => y < .02 ? .45 * R + .3 * R * (y - .004) / .016 : .75 * R + .2 * R * (y - .02) / Math.max(.001, H - .024); g.H = H; g.R = R; g.put = u => { w.visible = u > .004; const y = .0055 + (H - .012) * Math.min(1, u); w.position.y = y; const r = wide(y) * .985; w.scale.set(r, 1, r); }; g.put(0);
    g.at = (i, n, seed = 1) => { const u = Math.sqrt((i + .5) / n) * .8 * R, a = i * 2.39996 + seed; return [u * Math.cos(a), u < .45 * R ? .006 : u < .75 * R ? .006 + .016 * (u / R - .45) / .3 : .022, u * Math.sin(a)]; }; return g;
  };
  /* Tips a vessel with the outline P (cm, size U) so that its lip is at (x, y); a = angle */
  S.tip = (g, P, U, x, y, a) => { const [R, H] = P[P.length - 1], c = Math.cos(a), s = Math.sin(a); return [x - U * (R * c + H * s), y - U * (H * c - R * s)]; };
  /* Spoon, tip of the bowl to the left, middle of the bowl at the origin. load(0..1) */
  S.spoon = root => { const g = new T.Group(), b = new K.Batch(), st = M.steel(); b.add(new T.SphereGeometry(1, 24, 10, 0, 7, HP, HP).scale(.036, .015, .025), new T.MeshStandardMaterial({ color: 0xcfd8de, metalness: .7, roughness: .3, side: T.DoubleSide }), [0, .004, 0]).add(K.tube([[.034, .003, 0], [.07, .018, 0], [.16, .05, 0], [.19, .054, 0]], .0055, 20, 10), st); b.build(g); const h = S.heap(g); h.position.y = .002; g.load = u => { h.visible = u > .02; h.scale.set(.032 * u, .022 * u, .022 * u); }; root.add(g); return g; };
  /* Wooden rake for salt: the board stands across, the handle points to the right */
  S.rake = root => { const g = new T.Group(), b = new K.Batch(), w = M.satin(0xb5651d), d = M.satin(0xd8342e); b.add(K.rbox(.014, .034, .142, .004), w, [0, .017, 0]).add(K.tube([[.004, .026, 0], [.15, .085, .006], [.29, .138, .012]], .0062, 16, 10), w).add(K.cyl(.0085, .0085, .07, 14), d, [.262, .1275, .011], [0, 0, -1.202]); for (let i = 0; i < 2; i++) b.add(K.cyl(.0036, .0036, .062, 8), w, [.03, .037, (i ? 1 : -1) * .024], [(i ? -1 : 1) * .85, 0, -1.15]); b.build(g); root.add(g); return g; };
  /* Gate in the bank, faces the viewer. lift(0..1) */
  S.gate = (root, b, x, y, z) => { const g = new T.Group(), wd = M.satin(0x7a4a28), r = M.satin(0xd8342e); for (const s of [-1, 1]) b.add(K.rbox(.022, .25, .03, .004), wd, [x + s * .083, y + .105, z]); b.add(K.rbox(.19, .02, .034, .004), wd, [x, y + .222, z]); g.add(K.mesh(K.rbox(.142, .075, .014, .003), M.satin(0xc98a3e), [0, .034, .002])); for (const s of [-1, 1]) g.add(K.mesh(K.box(.142, .004, .016), wd, [0, .034 + s * .018, .002])); g.add(K.mesh(K.cyl(.0055, .0055, .1, 10), M.steel(), [0, .115, .002]), K.mesh(K.cyl(.011, .011, .09, 16).rotateZ(HP), r, [0, .165, .012])); root.add(g); g.lift = u => { g.position.set(x, y + .085 * u, z); }; g.lift(0); return g; };
  /* Rain. fall(strength 0..1, clock) */
  S.rain = root => { const m = S.many(root, new T.BoxGeometry(.0022, .034, .0022), new T.MeshBasicMaterial({ color: 0xe8f6ff, transparent: true, opacity: .8 }), 170); m.fall = (u, t) => m.put(u <= .02 ? [] : Array.from({ length: Math.round(170 * u) }, (_, i) => { const v = (rnd(i, 3) + t * (1.1 + .4 * rnd(i, 4))) % 1; return [-.72 + 1.44 * rnd(i, 1), .72 - .7 * v, -.4 + .75 * rnd(i, 2), 1, 0]; })); return m; };
  /* Round stop sign on a foot */
  S.stop = (root, b, x, z, h = .15) => { b.add(K.cyl(.035, .042, .014, 32), M.black(), [x, .007, z]).add(K.cyl(.006, .006, h, 12), M.steel(), [x, h / 2, z]); const g = new T.Group(), m = new T.Mesh(new T.CircleGeometry(.06, 8, HP / 4), new T.MeshBasicMaterial({ map: K.canvasTex(256, 256, (c, w) => { c.fillStyle = '#d0201c'; c.fillRect(0, 0, w, w); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = `900 ${w * .33}px system-ui,sans-serif`; c.fillText('STOP', w / 2, w * .62); }) })), r = K.mesh(new T.CylinderGeometry(.067, .067, .01, 8).rotateY(HP / 4).rotateX(HP), M.shell(0xffffff), [0, 0, -.006]); g.add(r, m); g.position.set(x, h + .04, z); root.add(g); return g; };
  /* Stand with a glass funnel, tip of the paper cone at (x, y); size 1 cm = U. sand(grams), water(grams), flow(0..1, lower end) */
  S.stand = (root, b, x, y, U) => {
    const t = Math.tan(Math.PI / 6), g = new T.Group(), steel = M.steel(), clear = o => new T.MeshPhysicalMaterial({ color: 0x9fd0e8, transparent: true, opacity: o, roughness: .1, clearcoat: .6, envMapIntensity: .6, side: T.DoubleSide, depthWrite: false }); g.position.set(x, y, 0); g.scale.setScalar(U); root.add(g);
    b.add(K.rbox(.2, .016, .2, .006), M.satin(0x3a4650), [x, .008, -.07]).add(K.cyl(.007, .007, y + 5 * U, 14), steel, [x, (y + 5 * U) / 2, -.145]).add(K.rbox(.022, .024, .03, .004), M.satin(0xd8342e), [x, y + 2.2 * U, -.145]).add(new T.TorusGeometry(2.55 * t * U + .008, .0045, 10, 40).rotateX(HP), steel, [x, y + 2.2 * U, 0]).add(K.cyl(.0045, .0045, .145 - 2.6 * t * U, 10).rotateX(HP), steel, [x, y + 2.2 * U, -(.145 + 2.4 * t * U) / 2]);
    const fun = K.mesh(K.lathe([[.35, -3.4], [.35, .4], [7.2 * t + .1, 7.2], [7.2 * t + .28, 7.3], [.55, .35], [.52, -3.4]], 52), clear(.16), null, null, false), pap = K.mesh(K.lathe([[0, .15], [6.6 * t, 6.75]], 52), std(0xffffff, { side: T.DoubleSide, transparent: true, opacity: .3, depthWrite: false }), null, null, false); fun.renderOrder = 7; pap.renderOrder = 5; g.add(fun, pap, K.mesh(new T.TorusGeometry(7.2 * t + .18, .12, 10, 56).rotateX(HP), clear(.9), [0, 7.25, 0], null, false));
    const cone = c => { const m = K.mesh(K.lathe([[0, 0], [t * .93, 1], [0, 1.0]], 40), new T.MeshLambertMaterial({ color: c, transparent: true, side: T.DoubleSide }), [0, .2, 0], null, false); g.add(m); return m; }, wat = cone(0x4fb0ea), sd = cone(0x9a5f22); sd.material.transparent = false; sd.material.emissive.setHex(0x4a2a0c); wat.material.opacity = .5; wat.material.emissive.setHex(0x0f3f68); wat.renderOrder = 4; sd.renderOrder = 3; const h = v => Math.cbrt(Math.max(0, v) * 9 / Math.PI), strip = K.mesh(K.cyl(1, 1, 1, 10), new T.MeshBasicMaterial({ color: 0x6fc0f0, transparent: true, opacity: .85 }), null, null, false); root.add(strip);
    const dots = S.many(g, S.crystal(), S.white(), 60), o = { g, t, lip: [x - 7.2 * t * U * .55, y + 7.6 * U] }; o.put = (sand, water, salt) => { const a = h(sand / 1.6), w = h(sand / 1.6 + Math.max(0, water - S.KEEP)); sd.visible = a > .1; sd.scale.setScalar(Math.max(.01, a)); wat.visible = water > S.KEEP + 1; wat.scale.setScalar(Math.max(.01, w)); const n = Math.round(Math.min(60, salt * 2.4)); dots.put(sand > 1 ? Array.from({ length: n }, (_, i) => { const u = Math.sqrt((i + .5) / 60) * .86, q = i * 2.4; return [a * t * u * Math.cos(q), .24 + a, a * t * u * Math.sin(q), .2, i]; }) : []); };
    o.flow = (u, y1) => { strip.visible = u > .02; if (strip.visible) { const y0 = y - 3.4 * U; strip.scale.set(.0045 * u, Math.max(.004, y0 - y1), .0045 * u); strip.position.set(x, (y0 + y1) / 2, 0); } }; o.put(0, 0, 0); o.flow(0); return o;
  };
  /* Dry grains or a layer in a round glass of radius r: put(sand g, salt g), returns the height in cm. Lengths in cm */
  S.layer = (g, r) => { const m = K.mesh(K.cyl(1, 1, 1, 44), S.sandMat(), null, null, false), d = S.many(g, S.crystal(), S.white(), 210); g.add(m); let key = ''; return { put(sand, salt) { const v = (sand / 1.6 + salt / 1.3) / (Math.PI * r * r), k = [sand.toFixed(1), salt.toFixed(1)].join(); if (k === key) return v; key = k; m.visible = v > .02; m.scale.set(r - .08, Math.max(.01, v), r - .08); m.position.y = v / 2 + .04; const n = Math.round(Math.min(210, salt * 7)); d.put(v > .02 ? Array.from({ length: n }, (_, i) => { if (i % 3) { const a = rnd(i, 1) * 6.283; return [(r - .1) * Math.cos(a), .1 + (v - .12) * rnd(i, 2), (r - .1) * Math.sin(a), .24, i]; } const u = Math.sqrt(rnd(i, 3)) * (r - .2), a = i * 2.4; return [u * Math.cos(a), v + .06, u * Math.sin(a), .24, i]; }) : []); return v; } }; };

  /* ---------- place 'saltpan': salt pans behind a sea wall, open sea on the left. Ground y = 0 ---------- */
  S.X0 = -.36; S.X1 = .3; S.Z0 = -.2; S.Z1 = .22; S.GX = -.2; S.SEAY = .046;
  const old = LAB.where; LAB.where = (name, span, ...a) => name === 'saltpan' ? (LAB.bright = true, coast(span)) : old(name, span, ...a);
  function coast(span) {
    const Q = LAB.engine.stage(span), root = Q.root, g = new T.Group(), b = new K.Batch(), sky0 = 0xbfe0f2, { X0, X1, Z0, Z1, GX, SEAY } = S; let hemi, key; root.add(g); Q.scene.fog = new T.Fog(sky0, 9, 52); Q.scene.background = new T.Color(sky0);
    Q.scene.traverse(e => { if (e.isHemisphereLight) { hemi = e; e.color.setHex(0xd6ecff); e.groundColor.setHex(0x8a7658); } if (e.isDirectionalLight) { if (e.castShadow) { key = e; e.color.setHex(0xfff0d2); } else e.intensity = .16; } });
    const dt = K.canvasTex(512, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#2f86dc'); q.addColorStop(.5, '#c4e4f6'); q.addColorStop(1, '#c4e4f6'); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = rnd(i, 1) * w, y = h * (.3 + .13 * rnd(i, 2)), r = 6 + 13 * rnd(i, 3), p = c.createRadialGradient(x, y, 0, x, y, r); p.addColorStop(0, 'rgba(255,255,255,.4)'); p.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = p; c.fillRect(x - r, y - r, 2 * r, 2 * r); } }), dm = new T.MeshBasicMaterial({ map: dt, side: T.BackSide, fog: false, depthWrite: false }), dome = new T.Mesh(new T.SphereGeometry(60, 32, 20), dm); dome.renderOrder = -10; root.add(dome);
    root.add(LAB.land(-14, 16, -22, 4, 90, 70, () => -.003, (x, z) => { const n = LAB.noise.fbm(x * 2.1, z * 2.1); return n > .52 ? 0x9a7f5e : n > .42 ? 0x8f7454 : 0x84694a; }));
    /* sea with small waves, left of the long bank */
    const waves = K.canvasTex(512, 512, (c, w) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { const x = rnd(i, 1) * w, y = rnd(i, 2) * w, l = 20 + 50 * rnd(i, 3); c.strokeStyle = i % 3 ? 'rgba(10,60,110,.22)' : 'rgba(255,255,255,.8)'; c.lineWidth = 2 + 2 * rnd(i, 4); for (const d of [-w, 0]) { c.beginPath(); c.moveTo(x + d, y); c.quadraticCurveTo(x + d + l / 2, y - 6, x + d + l, y); c.stroke(); } } }, { repeat: [60, 60] }); waves.wrapS = waves.wrapT = T.RepeatWrapping; waves.repeat.set(44, 44);
    const sm = new T.MeshStandardMaterial({ color: 0x2f8fc4, map: waves, roughness: .35, envMapIntensity: .5 }), sea = K.mesh(new T.PlaneGeometry(36, 36).rotateX(-HP), sm, [-18 + X1 + .06, SEAY, -18 + Z0 - .05], null, false); sea.receiveShadow = false; root.add(sea);
    /* banks of dry mud: long sea wall with a gap for the gate, then the edges of the pan */
    const mud = std(0xa88862), low = std(0xb8986e), w = (x0, x1, z0, z1, h) => b.add(K.rbox(x1 - x0, h + .03, z1 - z0, .014), mud, [(x0 + x1) / 2, h / 2 - .015, (z0 + z1) / 2]); w(-9, GX - .075, Z0 - .075, Z0, .062); w(GX + .075, X1 + .06, Z0 - .075, Z0, .062); w(X1 + .02, X1 + .09, -20, Z0 - .02, .062); w(X0 - .06, X0, Z0 - .02, Z1 + .05, .05); w(X0 - .06, X1 + .05, Z1, Z1 + .05, .046); b.add(K.rbox(.05, .05, Z1 - Z0 + .06, .012), low, [X1 + .025, .005, (Z0 + Z1) / 2]); b.add(K.box(.15, .02, .09), low, [GX, -.004, Z0 - .035]);
    b.add(K.box(X1 - X0, .004, Z1 - Z0), std(0x5c4534), [(X0 + X1) / 2, 0, (Z0 + Z1) / 2]);
    /* neighbours: more pans and white heaps, far away on the right and beside us */
    const C = [0x9fc8d6, 0xd9b0a4, 0xe6edf0, 0x8fbccc, 0xcfdde2]; let k = 0; for (let i = 0; i < 7; i++) for (let j = 0; j < 11; j++) { const x = X1 + .52 + i * .86, z = -.78 - j * .78; b.add(K.box(.74, .006, .64), one(C[(i * 3 + j * 2) % 5]), [x, .002, z]); if ((i + 2 * j) % 3 === 0) { const q = .07 + .05 * rnd(k++, 5); b.add(new T.ConeGeometry(q * 1.25, q, 18), S.white(), [x + .2, q / 2, z + .2]); } } for (let j = 0; j < 3; j++) b.add(K.box(.8, .006, .5), one(C[j % 2 ? 4 : 0]), [X0 - .56, .002, -.0 + j * .58]);
    const c1 = new T.Color(0xffffff), c0 = new T.Color(0x8d99a3), f1 = new T.Color(sky0), s1 = new T.Color(0x3a9ad0), s0 = new T.Color(0x6a8a98); const B = { scene: Q.scene, root, s0: { root }, g, b, S: Q }; let was = -1; B.sunny = u => { if (Math.abs(u - was) < .004) return; was = u; dm.color.copy(c0).lerp(c1, u); Q.scene.fog.color.copy(f1).multiply(dm.color); Q.scene.background.copy(Q.scene.fog.color); key.intensity = .3 + .95 * u; hemi.intensity = .66 - .1 * u; sm.color.copy(s0).lerp(s1, u); }; B.sunny(1); return B;
  }
  S.x = u => S.X0 + (S.X1 - S.X0) * u; S.z = v => S.Z0 + (S.Z1 - S.Z0) * v;
  /* Crystals on the ground of the pan. put(cells) */
  S.crust = root => { const n = S.NX * S.NZ, m = S.many(root, S.crystal(), S.white(), n * 4), dx = (S.X1 - S.X0) / S.NX, dz = (S.Z1 - S.Z0) / S.NZ, tile = S.many(root, new T.BoxGeometry(dx * 1.02, .003, dz * 1.02), std(0xe4eaec), n); m.cells = c => { const L = []; tile.put(Array.from(c, (v, e) => [S.x((e % S.NX + .5) / S.NX), .0032, S.z((Math.floor(e / S.NX) + .5) / S.NZ), v > .4 ? 1 : 0, 0])); for (let j = 0; j < S.NZ; j++) for (let i = 0; i < S.NX; i++) { const v = c[j * S.NX + i]; if (v < .05) continue; const s = .0085 * Math.min(1.7, Math.cbrt(v / 5)); for (let k = 0; k < 4; k++) { const e = (j * S.NX + i) * 4 + k; L.push([S.x((i + .5) / S.NX) + dx * ((k % 2 ? .25 : -.25) + .3 * (rnd(e, 1) - .5)), .003 + s * .4, S.z((j + .5) / S.NZ) + dz * ((k > 1 ? .25 : -.25) + .3 * (rnd(e, 2) - .5)), s * (.7 + .6 * rnd(e, 3)), .6 * rnd(e, 4)]); } } m.put(L); }; return m; };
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

/* ===== tabs/1-salt-pan ===== */
(function () {
  const K = LAB.kit, P = LAB.pick, T = THREE, S = LAB.salt, D = LAB.dry, DAY = 2.4, FLOW = 11, REST = [-.075, .8], HALF = 1 / 6, LANE = [1 / 6, .5, 5 / 6];
  /* Weather of eight days: s = sunny, c = cloudy, r = rain. Second number: goal in grams, about three quarters of the best result */
  const SEASON = [['ssscsrss', 800], ['sscsssss', 1200], ['ssssrrss', 700], ['srscssss', 800], ['sssssccr', 1000], ['cssrscss', 800]];
  const DEMO = { 1: ['sssssrss', 18, 1, 8], 2: ['ssscsrss', 40, 0, 9.9], 3: ['ssssrrss', 18, 0, 7.4] }, DA = 1.02, FILL = 1.2, WORD = { s: 'sunny', c: 'cloudy', r: 'rain' }, r5 = v => Math.round(v / 5) * 5, kg = v => v < .005 ? 'dry' : v < .5 ? 'under 1 kg' : LAB.num(v, 0) + ' kg';
  LAB.act({
    nav: 'Salt pan', title: 'Harvest salt from the sea', startLabel: 'Start', hold: 3.2, keep: 8, cam: { target: [-.02, .13, -.03], dir: [0, .62, 1], w: 1.32, wNarrow: 1.28, h: .66 },
    explain: 'A salt pan is a flat field by the sea. 1 kg of sea water holds 35 g of dissolved salt. You have 8 days. How much sea water do you let in?',
    params: [{ key: 'k', type: 'pad', label: 'Drag gate and rake, or press', options: P(['in', '+5 kg water'], ['rake', 'Rake']) }, { key: 'n', type: 'pad', label: 'Weather', options: P(['new', 'New weather']) }],
    reads: [{ k: 'w', label: 'Water in the pan', c: 'cyan' }, { k: 'd', label: 'Dissolved salt' }, { k: 'c', label: 'Dry salt in the pan', c: 'net' }, { k: 'h', label: 'Your heap', c: 'amber' }], table: true,
    steps: ['Read the weather and the goal on the board.', 'Hold the red handle and pull the gate up.', 'Press Start. The Sun takes the water. Pause when you like.', 'Dry? Drag the rake from left to right.'],
    remember: ['The water goes into the air. The salt stays.', 'More water means more salt, but it needs more days.', 'Salt shows only when little water is left.', 'Rain dissolves dry salt again.'],
    auto: [{ set: { d: 1 }, say: 'The water goes, the salt stays.' }, { set: { d: 2 }, say: 'Too full: not dry in 8 days.' }, { set: { d: 3 }, say: 'Rain before raking: salt dissolves.' }],
    note: 'Fast time. A pan of 1 square metre. Crystals drawn larger.', start: { d: '' },
    make(s, B) {
      const { root, b } = B, gate = S.gate(root, b, S.GX, 0, S.Z0 - .01), rake = S.rake(root), crust = S.crust(root), heap = S.heap(root), cover = S.heap(root, 0x2f6fd0), rain = S.rain(root), ridge = S.many(root, S.crystal(), S.white(), 46), rise = D.rise(root, 34), o = {};
      const wm = new T.MeshStandardMaterial({ color: 0x3f9ccc, roughness: .16, envMapIntensity: .7, transparent: true, opacity: .62, depthWrite: false }), wat = K.mesh(new T.PlaneGeometry(S.X1 - S.X0, S.Z1 - S.Z0).rotateX(-Math.PI / 2), wm, [(S.X0 + S.X1) / 2, 0, (S.Z0 + S.Z1) / 2], null, false); wat.renderOrder = 4; root.add(wat);
      const jet = K.mesh(new T.PlaneGeometry(.136, .12), new T.MeshStandardMaterial({ color: 0x8fd4f4, roughness: .2, transparent: true, opacity: .9, side: T.DoubleSide }), [S.GX, .024, S.Z0 + .035], [-1.18, 0, 0], false); root.add(jet);
      b.add(K.rbox(.2, .012, .3, .004), K.mat.satin(0x8a5a30), [.475, .002, .05]); const worker = LAB.wn.adult(root, [-.54, 0, -.12], .5, { sari: 1, shirt: 0xf0a030, legs: 0x1f7a6a, edge: 0xf4d03a, skin: 0x9a5c38 }); worker.rotation.y = .55;
      const bd = K.screen(.66, .235, 990); bd.position.set(.29, .325, -.33); root.add(bd); b.add(K.rbox(.684, .259, .014, .006), K.mat.satin(0x7a4a28), [.29, .325, -.341]); for (const x of [.02, .56]) b.add(K.rbox(.02, .24, .02, .004), K.mat.satin(0x7a4a28), [x, .11, -.345]);
      let p = S.pan(), i0 = 0, at = 0, day = 0, held = '', hv = 0, y0 = 0, th = 0, fillTo = 0, haul = -1, rk = REST.slice(), from = [0, 0], msg = null, was, used = {}, wet = 0, kb = 9, k0 = 0, done = null;
      const A = () => !!s.P.d, dm = () => DEMO[s.P.d], sky = () => A() ? dm()[0] : SEASON[i0 % SEASON.length][0], goal = () => A() ? 0 : SEASON[i0 % SEASON.length][1], today = () => sky()[Math.min(7, Math.floor(day + 1e-6))], over = () => !A() && s.done;
      const clean = () => { p = S.pan(); at = day = 0; fillTo = 0; haul = -1; held = ''; hv = 0; rk = REST.slice(); msg = null; done = null; wet = 0; o.w = 0; o.h = 0; };
      const sweep = (u0, u1, v) => { if (u1 > u0) p.rake(u0, u1, v, HALF + .005); if (u1 >= 1 && p.load) return p.put(); return 0; };
      /* One pull through each lane, about .8 s each */
      const pull = h => { const a = haul; haul += h; const T1 = .8, n = Math.floor(a / T1 + 1e-9); if (n > 2) { haul = -1; rk = REST.slice(); return; } const f = t => -.07 + 1.2 * Math.min(1, Math.max(0, (t - n * T1) / .62)), u0 = f(a), u1 = f(haul); rk = [u1, LANE[n]]; sweep(u0, u1, LANE[n]); };
      const live = h => { const e = h / DAY; let q = e; while (q > 1e-9 && day < 8) { const c = Math.min(q, Math.floor(day + 1e-6) + 1 - day, .02), d = today(); if (d !== 'r') wet = 0; else wet = Math.max(wet, p.solid()); p.day(d, c); day += c; q -= c; if (wet > 60 && p.solid() < 1) { wet = 0; msg = ['Oh no: the rain was faster', 'The dry salt has dissolved again. Now wait for the Sun.', day]; } } };
      const auto = h => { const [, q, k] = dm(); if (at <= FILL) { p.letIn(Math.min(q * h / (FILL - .2), q - p.sea)); hv = Math.min(1, at * 6, (FILL - at) * 6); } else { hv = 0; if (haul >= 0) pull(h); else if (k && p.W <= 0 && p.S > 1) { haul = 0; } else if (!(k && p.H > 0)) { p.day(today(), Math.min(h / DA, 8 - day)); day = Math.min(8, day + h / DA); } } };
      const run = () => { if (A()) { if (s.t < at - 1e-6) clean(); while (at < s.t - 1e-6) { const h = Math.min(.05, s.t - at); at += h; auto(h); } } else { if (s.t < at) at = s.t; const h = s.t - at; at = s.t; if (h > 0) live(h); } };
      const flow = h => { if (held === 'g') { th += h; if (hv > .15) { const v = p.letIn(FLOW * hv * h); if (v <= 0 && p.sea) msg = ['The pan is full', '40 kg is the most that it can hold.', day]; fillTo = 0; } } else if (fillTo > p.sea + 1e-6) { hv = 1; const v = p.letIn(Math.min(FLOW * h, fillTo - p.sea)); if (v <= 1e-9) { fillTo = 0; if (p.sea) msg = ['The pan is full', '40 kg is the most that it can hold.', day]; } } else { fillTo = 0; hv = 0; } };
      const again = () => { if (over()) { s.reset(); LAB.app.playing = false; } }, less = () => { s.nudge = false; msg = null; kb = 0; };
      const look = got => { if (got > .5) msg = null; else if (got < 0) msg = ['The rake starts on the left', 'Drag it through the pan to the right.', day]; else msg = p.S < 1 ? ['Nothing to rake', 'The pan is empty. Let in sea water.', day] : p.solid() < 1 ? ['The rake only makes waves', 'The salt is still dissolved. Wait until the water is gone.', day] : ['No salt in this part', 'Pull the rake through another part of the pan.', day]; };
      const g0 = () => [S.GX, .165 + .085 * (o.g || 0), S.Z0], rpos = () => [S.x(rk[0]), .02, S.z(rk[1])], plane = () => LAB.pt.onY(.03);
      return {
        mirror: null, tmax: DAY * 8 + .1, clock: () => over() ? 'after 8 days' : 'day ' + Math.min(8, Math.floor(day + 1e-6) + 1) + ' of 8: ' + WORD[today()], ready: () => A() || p.sea > .5,
        fresh() { s.seen = 0; s.nudge = false; clean(); was = s.P.d; }, clear() { clean(); s.rows.length = 0; used = {}; },
        after() { if (A() || !s.done || s.seen) return; done = 1; s.seen = 1; day = 8; haul = -1; held = ''; if (p.sea > .5) s.note([String(i0 % SEASON.length + 1), LAB.num(p.sea, 0) + ' kg', r5(p.H) + ' g', p.H >= goal() - .5 ? 'yes' : 'no']); },
        action(k, v) { if (over() && v === 'rake') return 'stop'; again(); less(); if (v === 'new') { i0++; s.reset(); return 'stop'; } if (v === 'in') { used.g = 1; fillTo = Math.min(p.sea + (fillTo > p.sea ? fillTo - p.sea : 0) + 5, p.sea + 45); } else { used.r = 1; if (p.solid() > .5) { if (haul < 0) { if (p.load) p.drop(Math.min(.99, rk[0]), rk[1], HALF); haul = 0; } } else look(0); } },
        ease(dt) { const g = LAB.moving; LAB.moving = false; const h = Math.min(.08, dt); let on = false; if (!A()) { if (held === 'g' || fillTo > 0) { flow(h); on = true; } if (haul >= 0) { pull(h); on = true; } if (!on && kb < 1.2) { kb += dt > 1 ? 9 : dt; if (!LAB.app.playing) on = true; } } return on || g && (!LAB.app.playing || !!s.done); },
        touch: {
          get y() { return LAB.pt.y; },
          grab(q, test) {
            const a = g0(); let h = LAB.pt.px(a) < 40 || LAB.pt.px([a[0], a[1] - .1, a[2]]) < 34 ? 'g' : ''; if (!h) { const r = rpos(); if (LAB.pt.px(r) < 40 || LAB.pt.px([r[0], .02, r[2] + .05]) < 32 || LAB.pt.px([r[0] + .12, .08, r[2]]) < 30) h = 'r'; } if (test || !h) return !!h;
            if (A() || over() && h === 'r') return true; again(); less(); held = h; if (h === 'g') { y0 = LAB.pt.onZ(S.Z0).y; th = 0; hv = 0; fillTo = 0; } else { haul = -1; const c = plane(); from = [c.x - S.x(rk[0]), c.z - S.z(rk[1])]; k0 = 0; } return true;
          },
          move() {
            if (held === 'g') { hv = K.clamp((LAB.pt.onZ(S.Z0).y - y0) / .085, 0, 1); used.g = 1; return; } if (held !== 'r') return; const c = plane(); if (!c) return; used.r = 1;
            const u = K.clamp((c.x - from[0] - S.X0) / (S.X1 - S.X0), -.08, 1.12), v = K.clamp((c.z - from[1] - S.Z0) / (S.Z1 - S.Z0), .16, .84), u0 = rk[0]; if (u > u0) { const n = Math.max(1, Math.ceil((u - u0) / .06)); for (let i = 0; i < n; i++) k0 += sweep(u0 + (u - u0) * i / n, u0 + (u - u0) * (i + 1) / n, rk[1] + (v - rk[1]) * (i + .5) / n); } else if (u < u0 - .03 && p.load) p.drop(Math.min(.99, u0), rk[1], HALF); rk = [u, v];
          },
          up(moved) { const h = held; held = ''; if (h === 'g') { hv = 0; fillTo = !moved || th < .3 ? Math.round(p.sea) + 5 : Math.ceil(p.sea - .02); used.g = 1; } else if (h === 'r') { const far = rk[0] > .2; if (rk[0] > .9 && p.load) k0 += p.put(); if (p.load) { p.drop(Math.min(.99, rk[0]), rk[1], HALF); msg = ['The salt lies in the pan again', 'Pull the rake on to the heap on the right.', day]; } else look(!moved || !far ? -1 : k0); rk = REST.slice(); } }
        },
        sync() {
          s.tmax = A() ? dm()[3] : DAY * 8 + .1; if (!A() && LAB.app.playing && !s.t && !s.done && p.sea < .5) { LAB.app.playing = false; s.nudge = true; } run();
          const d = today(), t = s.k + kb, F = d === 'r' && (s.t > 0) && !s.done, au = A(); LAB.glide(o, 'l', d === 's' || !s.t ? 1 : d === 'c' ? .45 : .1, .01); B.sunny(o.l); LAB.glide(o, 'r', F ? 1 : 0, .02); rain.fall(o.r, t);
          LAB.glide(o, 'g', hv, .01); gate.lift(o.g); jet.visible = o.g > .06 && p.sea < 1e3 && (held === 'g' ? hv > .15 : hv > 0 || fillTo > 0 || au && at < FILL) && p.W + p.S / 1000 < S.BRIM - .01; jet.scale.set(1, 1, 1 + .1 * Math.sin(t * 20));
          LAB.glide(o, 'w', p.W, .02); wat.visible = o.w > .02; wat.position.y = .0035 + .00092 * o.w; wm.opacity = .34 + .4 * Math.min(1, o.w / 14); crust.cells(p.c); LAB.glide(o, 'h', p.H, 2); const k = Math.cbrt(o.h / 1000); heap.position.set(.475, .008, .05); heap.put(.105 * k, .13 * k); cover.position.copy(heap.position); cover.put(F && k > .1 ? .105 * k + .014 : 0, .13 * k + .012);
          const R = [S.x(rk[0]), S.z(rk[1])], up = haul >= 0 ? rk[0] > 1 ? .012 : 0 : held === 'r' ? rk[0] < 0 || rk[0] > 1 ? .035 : 0 : .05; if (held === 'r' || haul >= 0 || au) { o.x = R[0]; o.z = R[1]; } else { LAB.glide(o, 'x', R[0], .001); LAB.glide(o, 'z', R[1], .001); } LAB.glide(o, 'y', up, .001); rake.position.set(o.x, .004 + o.y, o.z);
          const n = Math.min(46, Math.ceil(p.load / 5)); ridge.put(Array.from({ length: n }, (_, i) => [R[0] + .014 + .02 * LAB.rnd(i, 1), .008 + .016 * LAB.rnd(i, 2), R[1] + .14 * (LAB.rnd(i, 3) - .5), .013 + .006 * LAB.rnd(i, 4), i]));
          rise.put(s.t && !s.done && p.W > .05 && d !== 'r' && !(au && at < FILL) ? D.climb(d === 's' ? 30 : 13, t, [S.X0 + .04, S.X1 - .04, .02 + .0009 * p.W, S.Z0 + .04, S.Z1 - .04], .2, 3) : []);
          const di = s.done && !au ? 8 : Math.floor(day + 1e-6), W0 = sky(), G = goal(); bd.set([W0, G, s.t || s.done ? di : -1].join(), (g, X, Y) => { const F = 'system-ui,sans-serif', q = X / 8; g.fillStyle = '#0b2233'; g.fillRect(0, 0, X, Y); g.textAlign = 'left'; g.font = `800 ${Y * .25}px ${F}`; g.fillStyle = '#ffffff'; g.fillText(au ? 'The next 8 days' : '8 days', X * .03, Y * .26); if (G) { g.textAlign = 'right'; g.fillStyle = '#ffd35a'; g.fillText('goal: ' + G + ' g', X * .97, Y * .26); }
            [...W0].forEach((c, i) => { const x = q * (i + .5), y = Y * .66, r = Y * .13, now = i === di && s.t > 0; g.fillStyle = now ? '#ffd35a' : i < di ? '#24384a' : '#1c5072'; g.fillRect(q * i + 5, Y * .36, q - 10, Y * .59); const cloud = (cy, col) => { g.fillStyle = col; for (const [a, e, f] of [[-.9, .15, .75], [0, -.25, 1], [.95, .15, .7]]) { g.beginPath(); g.arc(x + a * r, cy + e * r, f * r, 0, 7); g.fill(); } g.fillRect(x - r * .9, cy, r * 1.8, r * .85); }; g.globalAlpha = i < di ? .45 : 1;
              if (c === 's') { g.fillStyle = g.strokeStyle = now ? '#e07a00' : '#ffc928'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = Y * .03; for (let j = 0; j < 8; j++) { const a = j * Math.PI / 4; g.beginPath(); g.moveTo(x + 1.3 * r * Math.cos(a), y + 1.3 * r * Math.sin(a)); g.lineTo(x + 1.75 * r * Math.cos(a), y + 1.75 * r * Math.sin(a)); g.stroke(); } } else if (c === 'c') cloud(y, now ? '#4a5a66' : '#e4ecf2'); else { cloud(y - r * .6, now ? '#33444f' : '#a9bac6'); g.strokeStyle = now ? '#0a5fae' : '#6fd0ff'; g.lineWidth = Y * .035; for (const a of [-.8, 0, .8]) { g.beginPath(); g.moveTo(x + a * r + 4, y + r * .7); g.lineTo(x + a * r - 5, y + r * 1.75); g.stroke(); } } g.globalAlpha = 1; }); });
        },
        read() {
          const au = A(), tot = r5(p.sea * S.SEA), heapG = r5(p.H), so = Math.min(tot - heapG, r5(p.solid())), lost = r5(p.lost), dis = Math.max(0, tot - heapG - so - lost), G = goal(), d = today(), nx = sky()[Math.floor(day + 1e-6) + 1], sea = LAB.num(p.sea, 0), W = kg(p.W), g = v => v + ' g'; let v;
          if (au) { const k = s.P.d; v = at <= FILL + .1 ? ['equation', 'Sea water flows in', `${sea} kg of sea water brings ${g(tot)} of dissolved salt.`] : k === 1 ? p.H > 1 && p.S > 1 ? ['equation', 'The rake pulls the salt out', 'One lane after the other, to the heap.'] : p.H > 1 ? ['equation rest', `${g(heapG)} of salt from ${sea} kg`, 'All the salt is back. Press Manual and run the pan yourself.'] : p.W > 0 ? ['equation', 'The water gets less ...', `... but there is still ${g(so ? tot : dis)} of salt in the pan.`] : ['equation', 'Dry! Only salt is left', 'Now the rake brings it out.'] : k === 2 ? s.done ? ['equation', '8 days, and no salt', `${W} of water is left. It still holds all ${g(tot)} of salt.`] : ['equation', '40 kg: a very full pan', 'Can the Sun take all this water in 8 days?'] : d === 'r' && day > 4 ? ['equation', 'Rain dissolves the salt', 'Nobody raked in time. Now the pan is full of salt water again.'] : p.W > 0 ? ['equation', 'The water gets less ...', 'Rain will come on day 5.'] : ['equation', 'Dry salt, and rain is coming', 'Quick, somebody must rake!']; }
          else if (over()) v = p.H >= G - .5 ? ['equation rest', `${g(heapG)}: goal reached!`, `Your ${sea} kg of sea water held ${g(tot)} of salt. ${heapG === tot ? 'You got all of it.' : lost > 0 ? 'Some ran over the edge with the rain.' : `${g(tot - heapG)} is still in the pan.`}`] : lost > 20 && dis > heapG ? ['equation', 'The pan ran over', `Rain fell into a full pan. ${g(lost)} of salt ran away. Take less sea water.`] : dis > so ? ['equation', 'Not dry in time', `${W} of water is left. ${g(dis)} of salt is dissolved in it. Rake dry salt before the rain, or take less sea water.`] : so > 60 ? ['equation', 'Salt is left in the pan', `${g(so)} lies there. Next time rake it before day 8 ends.`] : ['equation', `Only ${g(heapG)} of salt`, so > .5 ? `${g(so)} is still in the pan. Rake every part of it.` : `You let in ${sea} kg of sea water. It held no more salt. Try more, or fill the pan twice.`];
          else if (s.nudge) v = ['equation', 'The pan is empty', 'First pull the red handle up and let in sea water.'];
          else if (held === 'g' || fillTo > p.sea) v = p.W + p.S / 1000 > S.BRIM - .05 ? ['equation', 'The pan is full', '40 kg is the most that it can hold.'] : ['equation', `Sea water: ${sea} kg`, `It holds ${g(tot)} of dissolved salt. Let go to shut the gate.`];
          else if (held === 'r') v = p.load > 1 ? ['equation', 'The rake pulls salt', 'On to the right, to the heap!'] : ['equation', 'Rake to the right', p.solid() > 1 ? 'The heap is on the right side.' : 'There is no dry salt yet.'];
          else if (haul >= 0) v = ['equation', 'Raking ...', 'Three pulls, one after the other.'];
          else if (msg && day - msg[2] < .7) v = [ 'equation', msg[0], msg[1]];
          else if (p.sea < .5) v = ['equation', `Goal: ${g(G)} of salt`, `10 kg of sea water holds 350 g of salt. Look at the weather, then pull the gate up.`];
          else if (!s.t) v = ['equation', `${sea} kg of sea water is in`, `It holds ${g(tot)} of salt. More water, or press Start?`];
          else if (d === 'r') v = ['equation', 'It rains', dis > 20 ? 'Fresh water falls into the pan. The salt stays in it, dissolved.' : 'The heap is safe under a blue cover. Rain water holds no salt.'];
          else if (so > 20 && nx === 'r') v = ['equation', 'Tomorrow it rains!', p.W > 0 ? 'The salt is nearly dry. Rake it out before the rain.' : 'Rake the dry salt out now.'];
          else if (p.W <= 0) v = so > 20 ? ['equation', 'Dry! White salt is left', 'Drag the rake from left to right.'] : heapG >= G ? ['equation', 'The goal is reached', 'More? Let in new sea water, if there are enough days.'] : ['equation', 'The pan is empty', 'The Sun shines on dry ground. Let in more sea water.'];
          else if (so > 20) v = ['equation', 'White crystals appear', 'So little water cannot hold all the salt any more.'];
          else if (dis > 20) v = ['equation', 'The Sun takes the water', `Look: less and less water, but still ${g(dis)} of salt.`]; else v = ['equation', 'Rain water in the pan', 'It holds hardly any salt.'];
          return { r: { w: W, d: g(dis), c: g(so), h: au || !G ? g(heapG) : `${heapG} of ${G} g` }, verdict: v, table: LAB.rec(s, ['Weather', 'Sea water', 'Heap', 'Goal?'], 'Run one') };
        },
        labels: [{ cls: 'amber', text: () => !A() && !used.g && !held && !s.t ? 'pull up' : '', at: v => v.set(S.GX, .225, S.Z0), pr: 4, lift: 6 }, { cls: 'amber', text: () => !A() && !held && haul < 0 && p.solid() > 20 && p.W < 1 && !used.r ? 'drag me' : '', at: v => v.set((o.x || 0) + .1, .13, o.z || 0), pr: 4, lift: 4 }, { cls: 'net', text: () => o.h > 1 ? r5(p.H) + ' g' : '', at: v => v.set(.475, .02 + .13 * Math.cbrt(o.h / 1000), .05), pr: 3, lift: 4 }],
        at: { p: () => p, day: () => day, gate: g0, rake: rpos }
      };
    }
  });
})();

/* ===== tabs/2-salt-comes-back ===== */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, T = THREE, S = LAB.salt, D = LAB.dry, W = LAB.tilt, U = .018, GP = [[2.6, 0], [2.6, 9.5]], TY = .285, JX = -.53, GX = -.27, SX = .5, SP = 5, MAX = 4, PLATE = 80;
  /* Auto: [spoons, water in g, the flame goes away when this much water is left, −1 = never] */
  const DEMO = { 1: [4, 60, 8], 2: [4, 60, -1], 3: [4, 60, 38] }, spoons = n => n + (n === 1 ? ' spoon' : ' spoons'), g = v => v + ' g', TM = 24;
  LAB.act({
    nav: 'Salt comes back', title: 'Where is the salt?', startLabel: 'Heat', hold: 3.4, keep: 8, cam: { target: [.0, .25, 0], dir: [.02, .3, 1], w: 1.38, wNarrow: 1.34, h: .68 },
    explain: 'Salt dissolves in water. You cannot see it any more. Can you get it back? How much? A grown-up works at the flame. You say stop!',
    params: [{ key: 'w', type: 'choice', label: 'Water in the glass', def: 60, options: P([60, '60 g'], [120, '120 g']) }, { key: 'q', type: 'range', label: 'My guess: salt that comes back', min: 0, max: 30, step: 1, dec: 0, unit: 'g', def: 0 }, { key: 'k', type: 'pad', label: 'Drag the things, or press', options: P(['salt', 'Salt'], ['pour', 'Pour'], ['stop', 'Stop!'], ['weigh', 'Weigh']) }],
    reads: [{ k: 'a', label: 'Salt you put in' }, { k: 'w', label: 'Water in the dish', c: 'cyan' }, { k: 'q', label: 'My guess', c: 'net' }, { k: 'b', label: 'Salt that came back', c: 'amber' }], table: true,
    steps: ['Drag the spoon with salt into the glass, 1 to 4 times.', 'Drag the glass to the dish. Set your guess. Press Heat.', 'Only a little water left? Tap the STOP sign, before the salt jumps!', 'Drag the cool dish to the scales.'],
    remember: ['Dissolved salt is not gone. It is still in the water.', 'The water goes into the air, the salt stays.', 'As much salt comes back as you put in.', 'Hot dish and flame: only for grown-ups. Never taste.'],
    auto: [{ set: { d: 1, w: 60, q: 20 }, say: 'Stop just before it is dry.' }, { set: { d: 2, w: 60, q: 20 }, say: 'Too late: salt jumps out.' }, { set: { d: 3, w: 60, q: 20 }, say: 'Too early: still salt water.' }],
    note: 'Fast time. Never do this alone.', start: { d: '', w: 60, q: 0 },
    make(s, { root, b }) {
      const o = {}, glass = new T.Group(), gw = W.water(glass, GP, 0x2f8fd0, 0x7cc6f0); W.vessel(glass, GP, .14, { op: .16 }); glass.scale.setScalar(U); root.add(glass); const grains = S.many(glass, S.crystal(), S.white(), 60);
      const spoon = S.spoon(root), bowl = S.bowl(root), salt = S.many(bowl, S.crystal(), S.white(), 260), jump = S.many(root, S.crystal(), S.white(), 60), steam = D.rise(root, 26, 0x9fe0ff, 1.15), sc = LAB.scales(root, b, SX, -.05, .3), stop = S.stop(root, b, .285, .2);
      /* jar with salt */
      b.add(K.lathe([[0, .004], [.06, .004], [.064, .012], [.064, .085], [.061, .085], [.06, .012], [0, .01]], 44), M.glass(0xcfeaf6, .3), [JX, 0, 0]).add(K.cyl(.058, .058, .056, 40), S.white(), [JX, .039, 0]).add(new T.TorusGeometry(.063, .003, 8, 44).rotateX(Math.PI / 2), M.shell(0xffffff), [JX, .086, 0]); const tag = (x, z, w, t, bg) => LAB.label3(root, [x, .03, z], w, w > .2 ? .072 : .06, -.6, 420).put(t, bg); tag(JX, .13, .14, 'salt', '#1f5fae'); tag(-.03, .2, .36, 'dish alone: 80 g', '#0d2b45');
      /* tripod, tray, flame that the grown-up can move */
      b.add(K.rbox(.46, .008, .34, .004), M.satin(0x22394a), [0, .004, 0]).add(new T.TorusGeometry(.085, .005, 10, 48).rotateX(Math.PI / 2), M.black(), [0, TY - .005, 0]).add(K.cyl(.083, .083, .003, 40), M.metal(0x9aa4ac, .6), [0, TY - .002, 0]); for (const a of [.45, 2.7, 4.71]) b.add(K.tube([[.085 * Math.cos(a), TY - .005, -.085 * Math.sin(a)], [.1 * Math.cos(a), TY / 2, -.1 * Math.sin(a)], [.118 * Math.cos(a), .008, -.118 * Math.sin(a)]], .005, 8, 8), M.black());
      const bg = new T.Group(), bb = new K.Batch(), fire = LAB.burner(bg, bb, 0); bb.build(bg); bg.scale.setScalar(.84); root.add(bg);
      const lady = LAB.wn.adult(root, [.24, -.36, -.3], .98, { sari: 1, shirt: 0xb83260, legs: 0x2a62a8, edge: 0xf0c040, skin: 0xa86a42 }); { const gl = new T.MeshStandardMaterial({ color: 0x9fe6ff, transparent: true, opacity: .55, roughness: .1 }), k = M.satin(0x18303f); for (const u of [-1, 1]) lady.add(K.mesh(K.rbox(.036, .028, .012, .006), gl, [u * .023, .84, .106], null, false), K.mesh(new T.TorusGeometry(.017, .0025, 8, 24), k, [u * .023, .84, .112], null, false)); lady.add(K.mesh(K.box(.012, .003, .004), k, [0, .842, .114], null, false)); }
      lady.children.forEach(c => { if (!c.geometry) return; c.geometry.computeBoundingBox(); c.updateMatrix(); if (c.geometry.boundingBox.clone().applyMatrix4(c.matrix).max.y < .42) c.visible = false; }); // hidden behind the bench
      let n = 0, poured = false, d = null, at = 0, flame = false, early = false, late = false, weighed = false, an = null, held = '', pos = [0, 0], msg = null, was, used = {}, kb = 9, fall = [], stopAt = 0;
      const A = () => !!s.P.d, dm = () => DEMO[s.P.d], water = () => A() ? dm()[1] : s.P.w, sIn = () => (A() ? dm()[0] : n) * SP, dry = () => !!d && d.W <= 0 && !flame, lost = () => d ? Math.min(sIn(), Math.max(d.lost > .05 ? 1 : 0, Math.round(d.lost))) : 0, back = () => sIn() - lost(), jumps = () => !!d && flame && d.W < S.LOW, heating = () => !!d && s.t > 0 && !s.done && !dry();
      const clean = () => { n = 0; poured = false; d = null; at = 0; flame = early = late = weighed = false; an = null; held = ''; msg = null; stopAt = 0; if (A()) { n = dm()[0]; poured = true; d = S.dish(sIn(), water()); } };
      const halt = () => { LAB.app.playing = false; if (s.t || s.done) s.reset(); };
      const addSalt = () => { if (poured && weighed) halt(); if (poured) { msg = ['The glass is empty', dry() ? 'Drag the dish to the scales first.' : 'All the salt water is in the dish now.']; return; } if (n >= MAX) { msg = ['That is enough salt', 'Now pour the salt water into the dish.']; return; } if (an) return; msg = null; an = { k: 'salt', t: 0 }; used.s = 1; };
      const pour = () => { if (poured) { msg = ['The glass is empty', 'All the salt water is in the dish now.']; return; } if (!n) { msg = ['Only water in the glass', 'First put salt into it.']; return; } if (an) return; msg = null; an = { k: 'pour', t: 0 }; used.p = 1; };
      const doStop = () => { used.x = 1; if (!heating() || !flame) { msg = d ? dry() ? ['The flame is away already', 'Drag the dish to the scales.'] : ['There is no flame yet', 'Press Heat. The grown-up lights the flame.'] : ['Nothing to stop yet', 'First the salt, then the water into the dish.']; return; } flame = false; stopAt = d.W; if (d.W > S.REST) { early = true; LAB.app.playing = false; } };
      const weigh = () => { if (!s.done || !dry()) { msg = heating() ? ['Do not touch the hot dish!', 'Wait until it is dry and cool.', at] : ['Nothing to weigh yet', 'First get the water out of the dish.']; return; } msg = null; used.w = 1; if (weighed) return; weighed = true; s.note([`${sIn()} g in ${water()} g`, g(s.P.q), g(back())]); };
      const step = h => { if (!d) return; const l0 = d.lost; d.step(h, flame); if (d.lost > l0) { const c = Math.floor(d.lost * 6); while (fall.length < Math.min(56, c)) fall.push(at + LAB.rnd(fall.length, 9) * .1); } if (flame && d.dry > 2) { flame = false; late = true; } };
      const run = () => { if (A()) { if (s.t < at - 1e-6) { clean(); fall = []; flame = false; } while (at < s.t - 1e-6) { const h = Math.min(.05, s.t - at); at += h; const e = dm()[2]; if (!stopAt && at > .3) flame = true; if (flame && e >= 0 && d.W <= e) { flame = false; stopAt = d.W; } if (late) stopAt = 1; step(h); if (dry() && at > s.tmax - 1.9) weighed = true; } }
        else { if (s.t < at) at = s.t; let h = s.t - at; if (h > 0) { if (at === 0) msg = null; if (msg && at - (msg[2] || 0) > 1.6) msg = null; if (!stopAt && !late || early) { flame = true; early = false; stopAt = 0; } while (h > 1e-9) { const q = Math.min(.05, h); at += q; h -= q; if (d.W > 0 || flame) step(q); } if (late) stopAt = 1; } } };
      const tick = h => { if (!an) return; const a = an.t; an.t += h; if (an.k === 'salt') { if (a < .55 && an.t >= .55) { n++; o.f = 1; } if (an.t > .95) an = null; } else if (an.t > 1.9) { an = null; poured = true; d = S.dish(sIn(), water()); } };
      const homeS = [JX + .02, .098], homeD = () => weighed ? [SX, .079, -.05] : [0, TY, 0], bp = () => bowl.position, near = (x, y, w, h) => { const c = LAB.pt.onZ(0); return c && Math.abs(c.x - x) < w && c.y > y - .03 && c.y < y + h; };
      return {
        mirror: null, tmax: TM, clock: () => !d ? 'your turn' : dry() ? 'dry' : flame ? 'heating' : s.t ? 'flame away' : 'ready', ready: () => A() || weighed || !!d && !dry(),
        fresh() { s.seen = 0; s.nudge = false; was = s.P.d; fall = []; clean(); }, clear() { clean(); s.rows.length = 0; used = {}; }, after() { if (s.done) s.seen = 1; },
        onParam(k) { s.nudge = false; msg = null; if (k === 'w') { halt(); clean(); } else if (weighed) { halt(); } }, action(k, v) { s.nudge = false; msg = null; kb = 0; if (v === 'salt') { if (heating()) return; addSalt(); } else if (v === 'pour') { if (heating()) return; pour(); } else if (v === 'stop') doStop(); else weigh(); },
        ease(dt) { const m = LAB.moving; LAB.moving = false; const h = Math.min(.08, dt); let on = false; if (!A()) { if (an) { tick(h); on = true; } if (o.f > 0) { o.f = Math.max(0, o.f - h * .9); on = true; } if (kb < 1) { kb += dt > 1 ? 9 : dt; if (!LAB.app.playing) on = true; } } return on || m && (!LAB.app.playing || !!s.done); },
        touch: {
          get y() { return LAB.pt.y; },
          grab(q, test) {
            const px = LAB.pt.px, sp = spoon.position; let h = px([stop.position.x, stop.position.y, .2]) < 38 ? 'x' : ''; if (!h && !an) { if ((!poured || weighed) && (px([sp.x, sp.y, 0]) < 34 || px([sp.x + .09, sp.y + .02, 0]) < 30 || px([JX, .05, 0]) < 34)) h = 's'; else if (!poured && near(GX, 0, .075, .2)) h = 'p'; else if (d && near(bp().x, bp().y, .14, .1)) h = 'd'; } if (test || !h) return !!h; if (A()) return true; s.nudge = false; msg = null; kb = 0;
            if (h === 'x') { doStop(); held = '-'; return true; } if (h === 'd' && (!s.done || !dry())) { msg = heating() ? ['Do not touch the hot dish!', flame ? 'Say stop with the STOP sign.' : 'Wait until it is dry and cool.', at] : ['The dish stands well here', 'Press Heat. Then watch the water.']; held = '-'; return true; }
            held = h; const c = LAB.pt.onZ(0), p0 = h === 's' ? [sp.x, sp.y] : h === 'p' ? [GX, 0] : [bp().x, bp().y]; o.ox = c.x - p0[0]; o.oy = c.y - p0[1]; pos = p0; return true;
          },
          move() { if (!held || held === '-') return; const c = LAB.pt.onZ(0); if (c) pos = [K.clamp(c.x - o.ox, -.62, .62), K.clamp(c.y - o.oy, held === 's' ? .03 : 0, .5)]; },
          up(moved) { const h = held; held = ''; if (h === '-' || !h) return; if (h === 's') { if (!moved) { msg = ['A spoon holds 5 g of salt', 'Drag it to the glass and let go.']; return; } if (Math.abs(pos[0] - GX) < .12) { o.sx = pos[0]; o.sy = pos[1]; addSalt(); } else msg = ['The salt fell back into the jar', 'Drag the spoon to the glass.']; } else if (h === 'p') { if (!moved) { msg = ['Drag the glass to the dish', n ? 'Let go above the dish.' : 'But first put salt into the water.']; return; } if (Math.abs(pos[0]) < .24) pour(); else msg = ['Not over the dish', 'Drag the glass to the dish in the middle.']; } else if (h === 'd') { if (moved && Math.abs(pos[0] - SX) < .24) weigh(); else if (!weighed) msg = ['Drag the dish to the scales', 'They stand on the right side.']; } }
        },
        sync() {
          s.tmax = A() ? [0, 13.5, 14.6, 5][s.P.d] : TM; if (!A() && LAB.app.playing && !s.t && !d) { LAB.app.playing = false; s.nudge = true; } run(); if (!A()) { if (s.t > 0 && dry()) { o.cool = o.cool || s.t + 1.6; s.tmax = Math.min(TM, o.cool); } else o.cool = 0; }
          const t = s.k + kb, k = an && an.k, tt = an ? an.t : 0;
          /* spoon */
          const over = k === 'salt', f = held === 's', to = f ? pos : over ? [GX + .004, .225] : homeS; ['sx', 'sy'].forEach((c, i) => { if (f) o[c] = to[i]; else LAB.glide(o, c, to[i], .001); }); LAB.glide(o, 'sa', over && tt > .4 && tt < .85 ? .9 : 0, .01); spoon.position.set(o.sx, o.sy, 0); spoon.rotation.set(0, 0, .35 + o.sa); spoon.load(poured && !weighed ? 0 : over && tt > .5 ? Math.max(0, 1 - (tt - .5) * 5) : 1);
          /* glass, its water and the dissolving grains */
          const V = poured ? 0 : water(), tilt = k === 'pour' ? 1.72 * LAB.ease(tt, .45, 1.6) : 0, in0 = k === 'pour' ? Math.min(V, W.holds(GP, tilt)) : V, lip = S.tip(glass, GP, U, -.05, TY + .13, tilt), gt = held === 'p' ? pos : k === 'pour' && tt < 1.75 ? lip : [GX, 0]; if (held === 'p') { o.gx = pos[0]; o.gy = pos[1]; } else if (k === 'pour' && tt > .45 && tt < 1.75) { o.gx = gt[0]; o.gy = gt[1]; } else { LAB.glide(o, 'gx', gt[0], .001); LAB.glide(o, 'gy', gt[1], .001); } glass.position.set(o.gx, o.gy, 0); glass.rotation.z = -tilt; gw.put(in0, tilt); const top = W.level(GP, V); grains.put(o.f > 0 ? Array.from({ length: 60 }, (_, i) => { const u = 1 - o.f, y = Math.max(.15, top + 3 - (u * 26 - 3 * LAB.rnd(i, 4))); return [2.1 * (LAB.rnd(i, 1) * 2 - 1) * (y > top ? .35 : .9), y, 1.8 * LAB.rnd(i, 2), .3 * Math.min(1, o.f * 2.2), i]; }) : []);
          /* dish: water, crystals, grains that jump */
          const Wd = d ? d.W : k === 'pour' ? V - in0 : 0, dv = homeD(); if (held === 'd') { o.bx = pos[0]; o.by = pos[1]; o.bz = .03; } else { const far = Math.abs(dv[0] - (o.bx === undefined ? dv[0] : o.bx)) > .06; LAB.glide(o, 'bx', dv[0], .001); LAB.glide(o, 'by', dv[1] + (far ? .12 : 0), .001); LAB.glide(o, 'bz', dv[2], .001); } bowl.position.set(o.bx, o.by, o.bz);
          bowl.put(Wd > .2 ? .12 + .8 * Wd / 125 : 0); const so = d ? d.solid() : 0, c = Math.round(Math.min(260, so * 13)); salt.put(Array.from({ length: c }, (_, i) => { const [x, y, z] = bowl.at(i, 260); return [x, y + .003 * (1 + so / 20 * LAB.rnd(i, 6) * 1.6), z, .0075 + .0045 * LAB.rnd(i, 5), i]; }));
          jump.put(fall.map((t0, i) => { const u = Math.max(0, at - t0), a = LAB.rnd(i, 1) * 6.283, r = .05 + .4 * Math.min(.5, u) * (.5 + .5 * LAB.rnd(i, 2)), y = TY + .05 + 1.1 * u - 4.4 * u * u; return [r * 1.15 * Math.cos(a), Math.max(.013, y), .75 * r * Math.sin(a), u > 0 ? .009 : 0, i]; }));
          LAB.glide(o, 'b', flame ? 0 : .17, .001); LAB.glide(o, 'bk', flame ? 0 : -.1, .001); bg.position.set(o.b, 0, o.bk); const small = d && d.W <= Math.max(25, sIn() / .36); fire.fire(flame ? small ? .62 : .95 : heating() && o.b < .15 ? .25 : 0, t); const hold = LAB.glide(o, 'hd', flame || heating() ? 1 : 0, .01); lady.arm.forEach((q, i) => { q.rotation.x = -.15 - (i ? .25 : 1.0 * hold); q.rotation.z = 0; });
          steam.put(flame && Wd > .5 || d && !flame && Wd > 0 && s.t > 0 && Wd <= S.REST ? D.climb(small ? 10 : 24, t, [-.07, .07, TY + .05, -.05, .05], .2, 3) : []);
          sc.show(weighed && !held ? g(PLATE + back()) : '0 g'); LAB.glide(stop.scale, 'x', flame && d.W < 14 ? 1.16 : 1, .01); stop.scale.y = stop.scale.x;
        },
        read() {
          const a = sIn(), au = A(), Wn = d ? d.W : poured ? water() : 0, w = d ? Wn <= 0 ? 'dry' : Wn < 1 ? 'under 1 g' : g(Math.round(Wn)) : 'empty', q = s.P.q, L = lost(), B = back(); let v;
          if (au) v = weighed ? L ? ['equation', `${g(B)} back, ${g(L)} on the tray`, `${PLATE + B} g − ${PLATE} g = ${B} g. The rest jumped out of the dish.`] : ['equation rest', `All ${g(B)} of salt is back`, `${PLATE + B} g − ${PLATE} g = ${B} g. Press Manual and try it yourself.`] : jumps() ? ['equation', 'The salt jumps!', 'It is nearly dry, and the flame is still on.'] : !flame && s.P.d === 3 && s.t > 1 ? ['equation', `Stopped at ${g(Math.round(Wn))} of water`, 'The dish is still full of salt water.'] : dry() ? ['equation', 'Dry: white salt', 'When it is cool, the scales tell how much.'] : !flame && s.t > 1 ? ['equation', 'The flame is away', 'The hot dish dries the last drops.'] : d.solid() > .5 ? ['equation', 'White crystals appear', 'So little water cannot hold all the salt.'] : ['equation', 'The water goes into the air', `There is ${g(a)} of salt in this water. You cannot see it.`];
          else if (s.nudge) v = !n && !d ? ['equation', 'First take some salt', 'Drag the spoon to the glass.'] : !d ? ['equation', 'The dish is still empty', 'Drag the glass to the dish.'] : ['equation', 'It is dry already', 'Drag the dish to the scales.'];
          else if (weighed) v = L ? ['equation', `${g(B)} back, ${g(L)} missing`, `${PLATE + B} − ${PLATE} = ${B}. ${L} g jumped onto the tray. Say stop a little earlier.`] : ['equation rest', `All ${g(B)} of salt is back!`, `${PLATE + B} g − ${PLATE} g = ${B} g. ${q === B ? 'Your guess was right!' : `Your guess was ${g(q)}.`} All the water is in the air.`];
          else if (msg) v = ['equation', msg[0], msg[1]];
          else if (jumps()) v = ['equation', 'The salt jumps! Stop!', 'Tap the STOP sign.'];
          else if (d && dry()) v = !s.done ? ['equation', 'Dry! Let it cool', 'Never touch a hot dish.'] : ['equation', late ? 'Too late: salt jumped out' : L ? 'A little salt jumped out' : 'Dry and cool', 'How much salt is in the dish? Drag it to the scales.'];
          else if (early) v = ['equation', 'You stopped too early', `${g(Math.round(Wn))} of water is left, and the salt is in it. Press Resume to go on.`];
          else if (heating()) v = !flame ? ['equation', 'The flame is away', 'The hot dish dries the last drops.'] : Wn <= 12 ? ['equation', 'White mush, very little water', 'Is this the moment to say stop?'] : d.solid() > .5 ? ['equation', 'White crystals appear', 'So little water cannot hold all the salt. The flame is small now.'] : ['equation', 'The water goes into the air', 'Where is the salt? Keep a finger near the STOP sign.'];
          else if (d) v = ['equation', q ? `Your guess: ${g(q)}` : 'How much salt comes back?', q ? 'Press Heat. The grown-up lights the flame.' : 'Set your guess. Then press Heat.'];
          else if (an) v = an.k === 'salt' ? ['equation', 'Salt falls into the water', 'Watch the grains.'] : ['equation', 'Pouring ...', 'The salt goes with the water.'];
          else v = n ? ['equation', `${g(a)} of salt: do you see it?`, n < MAX ? 'It has dissolved. More salt? Or drag the glass to the dish.' : 'It has dissolved. Now drag the glass to the dish.'] : ['equation', 'Can salt hide in water?', 'Drag a spoon of salt to the glass.'];
          return { r: { a: n || au ? g(a) : 'nothing', w, q: au ? '–' : g(q), b: weighed ? g(B) : '?' }, verdict: v, table: LAB.rec(s, ['Salt in water', 'Guess', 'Back'], 'Weigh one') };
        },
        labels: [{ cls: 'amber', text: () => !A() && !held && !an && !poured && !used.s ? 'drag me' : '', at: v => v.set(JX + .06, .2, 0), pr: 4, lift: 4 }, { cls: 'amber', text: () => !A() && !held && !an && !poured && n > 0 && !used.p ? 'drag me' : '', at: v => v.set(GX, .19, 0), pr: 4, lift: 4 }, { cls: 'amber', text: () => !A() && !held && d && s.done && dry() && !weighed ? 'drag me' : '', at: v => v.set(0, TY + .07, 0), pr: 4, lift: 4 }, { cls: 'net', text: () => weighed && !held ? g(PLATE + back()) : '', at: v => v.set(SX, .16, 0), pr: 3, lift: 8 }],
        at: { spoon: () => [spoon.position.x, spoon.position.y, 0], glass: () => [GX, .08, 0], stop: () => [stop.position.x, stop.position.y, .2], dish: () => [bp().x, bp().y + .03, 0], d: () => d }
      };
    }
  });
})();

/* ===== tabs/3-sand-and-salt ===== */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, T = THREE, S = LAB.salt, D = LAB.dry, W = LAB.tilt, U = .021, GP = [[2.7, 0], [2.7, 9.6]], JP = [[3.4, 0], [3.7, 8.6]], JX = -.585, GX = -.34, FX = -.02, FY = .172, SX = .42, STONE = .022, DY = .004, SUN = 3.2;
  /* Beach mixtures: grams of sand, grams of salt */
  const MIX = [[40, 30], [50, 20], [60, 10], [45, 25], [30, 30], [55, 15]], g = v => v + ' g', R = v => Math.round(v);
  /* Auto: what happens when. dry = the Sun dries the dish */
  const DEMO = { 1: [['jug', .3], ['stir', 1.9], ['pour', 3.5], ['jug', 5.3], ['jug', 6.9], ['dish', 8.5], ['dry', 9.4]], 2: [['jug', .3], ['pour', 1.9], ['dish', 3.7], ['dry', 4.6]], 3: [['jug', .3], ['stir', 1.9], ['dish', 3.4], ['pour', 4.3], ['dry', 6.1]] }, LEN = { jug: 1.5, stir: 1.4, pour: 1.7, dish: .8 };
  LAB.act({
    nav: 'Sand and salt', title: 'Take sand and salt apart', startLabel: 'Sunshine', hold: 3.6, keep: 8, cam: { target: [-.03, .225, 0], dir: [0, .3, 1], w: 1.4, wNarrow: 1.36, h: .67 },
    explain: 'Salt fell into the sand at the beach. Fingers cannot pick it out, and a sieve cannot help. But salt dissolves, and sand does not. Get back all the salt!',
    params: [{ key: 'k', type: 'pad', label: 'Drag the things, or press', options: P(['pour', 'Pour glass'], ['dish', 'Move dish'], ['stir', 'Stir'], ['jug', 'Water']) }, { key: 'n', type: 'pad', label: 'Mixture', options: P(['new', 'New mixture']) }],
    reads: [{ k: 'g', label: 'In the glass' }, { k: 'f', label: 'In the filter paper' }, { k: 'd', label: 'In the dish', c: 'cyan' }, { k: 's', label: 'Salt in the dish', c: 'amber' }], table: true,
    steps: ['You have a jug, a stick, a funnel with filter paper, a dish and the Sun. What comes first?', 'Drag things to each other in your own order.', 'Put the dish on the sunny stone. Press Sunshine.', 'Is salt missing? Where can it be?'],
    remember: ['Water dissolves the salt, not the sand.', 'Filter paper holds back the sand. Dissolved salt goes through.', 'The Sun takes the water. The salt stays.', 'Wet sand still holds salt water. Rinse it.'],
    auto: [{ set: { d: 1 }, say: 'Water, stir, filter, rinse, Sun.' }, { set: { d: 2 }, say: 'Not stirred: most salt stays behind.' }, { set: { d: 3 }, say: 'Not filtered: sand and salt again.' }],
    note: 'Fast time. Grains drawn larger. Never taste lab things.', start: { d: '' },
    make(s, { root, b }) {
      const o = {}, glass = new T.Group(), gw = W.water(glass, GP, 0x3f9fdc, 0x8fd0f6), lay = S.layer(glass, GP[0][0]); W.vessel(glass, GP, .15, { op: .14 }); gw.children[0].material.opacity = .42; gw.children.slice(1).forEach(c => { c.material.opacity = .6; }); glass.scale.setScalar(U); root.add(glass);
      const jug = new T.Group(), jw = W.water(jug, JP, 0x3f9fdc, 0x8fd0f6); W.vessel(jug, JP, .15, { op: .14 }); jug.add(K.mesh(new T.TorusGeometry(2.3, .32, 12, 36, Math.PI).rotateZ(Math.PI / 2), M.satin(0x2a62c0), [-3.5, 4.6, 0])); jug.scale.setScalar(U); root.add(jug);
      const rod = new T.Group(); rod.add(K.mesh(K.cyl(.0052, .0052, .24, 14), M.satin(0xd8342e), [0, .12, 0]), K.mesh(new T.SphereGeometry(.009, 16, 12), M.satin(0xd8342e), [0, .243, 0])); root.add(rod);
      const st = S.stand(root, b, FX, FY, U), bowl = S.bowl(root, .125), white = S.many(bowl, S.crystal(), S.white(), 260), brown = S.many(bowl, new T.IcosahedronGeometry(.6, 0), S.sandMat(), 260), rise = D.rise(root, 26), whirl = S.many(root, S.crystal(), S.sandMat(), 40), stream = K.mesh(K.cyl(1, 1, 1, 10), new T.MeshBasicMaterial({ color: 0x6fc0f0, transparent: true, opacity: .85 }), null, null, false); root.add(stream);
      /* sunny stone, tray, board */
      b.add(K.rbox(.36, STONE, .32, .008), M.satin(0x3a3f45), [SX, STONE / 2, .02]); const tag = LAB.label3(root, [SX, .05, .205], .27, .066, -.6, 420); tag.put('sunny stone', '#8a5200'); const bd = K.screen(.52, .33, 820); bd.position.set(.385, .43, -.3); root.add(bd); b.add(K.rbox(.544, .354, .014, .006), M.satin(0x7a4a28), [.385, .43, -.311]); for (const x of [.2, .57]) b.add(K.rbox(.018, .36, .018, .004), M.satin(0x7a4a28), [x, .17, -.316]);
      let i0 = 0, m, an = null, queue = 0, at = 0, sun = null, there = false, held = '', pos = [0, 0], msg = null, was, used = {}, kb = 9, mixU = 0, lastX = 0, stir = 0, res = null, poured = '', rinsed = 0;
      const A = () => !!(s.P && s.P.d), dm = () => DEMO[s.P.d], mx = () => MIX[A() ? 0 : i0 % MIX.length], clean = () => { m = S.mix(...mx()); an = null; queue = 0; at = 0; sun = null; there = false; held = ''; msg = null; mixU = 0; res = null; poured = ''; rinsed = 0; o.gs = null; };
      const gFull = () => m.g.sand > 0, wetD = () => m.d.water > .5, dx = () => there ? SX : FX, drying = () => s.t > 0 && !s.done && !A();
      const open = () => { LAB.app.playing = false; if (s.t || s.done) { s.reset(); sun = null; } res = null; msg = null; s.nudge = false; kb = 0; };
      /* What can be done now; a string pair explains why not */
      const can = k => k === 'jug' ? gFull() ? m.g.water > 1 ? ['There is enough water', 'Is all the salt dissolved?'] : null : poured === 'f' ? there ? ['No dish under the funnel', 'Drag the dish back under the funnel first.'] : m.d.water > 150 ? ['The dish is full', 'Put it on the sunny stone.'] : null : ['The glass is empty', 'Press New mixture to start again.']
        : k === 'stir' ? !gFull() ? ['The glass is empty', 'There is nothing to stir.'] : m.g.water < 1 ? ['Dry grains only turn around', 'What can the salt do, but not the sand? You need the jug.'] : null
        : k === 'pour' ? !gFull() ? ['The glass is empty', poured === 'f' ? 'Rinse the sand with the jug, or dry the dish.' : 'Press New mixture to start again.'] : m.g.water < 1 ? ['Dry sand and dry salt?', 'Both would stay in the paper. First use what only salt can do.'] : null : null;
      const act = k => { const no = can(k); if (no) { msg = no; return false; } an = { k, t: 0, f: 0, to: k === 'jug' ? gFull() ? 'g' : 'f' : k === 'pour' ? there ? 'd' : 'f' : '' }; return true; };
      const effect = () => { const { k, to } = an; if (k === 'jug') { if (to === 'g') m.water(); else { m.rinse(); rinsed++; } } else if (k === 'stir') { mixU = 1; m.stir(1); } else if (k === 'pour') { if (to === 'f') { m.filter(); poured = 'f'; } else { m.straight(); poured = 'd'; } } };
      const tick = h => { if (!an) return; an.t += h; const L = LEN[an.k]; if (!an.f && an.t > L * .55) { an.f = 1; effect(); } if (an.k === 'dish' && an.t > .05 && !an.g) { an.g = 1; there = !there; } if (an.t >= L) an = null; };
      const dryBy = u => { if (!sun) sun = { w: m.d.water }; m.d.water = u >= 1 ? 0 : sun.w * (1 - u); };
      const hours = () => sun ? sun.w / 40 : 0, S0 = () => m.salt, dish = () => R(m.d.dis + m.d.salt), rest = () => S0() - dish();
      const run = () => { if (A()) { if (s.t < at - 1e-6) clean(); const L = dm(); while (at < s.t - 1e-6) { const h = Math.min(.05, s.t - at); at += h; if (queue < L.length && at >= L[queue][1] && !an) { const k = L[queue][0]; queue++; if (k !== 'dry') act(k); } tick(h); const e = L[L.length - 1][1]; if (at > e) dryBy(LAB.K1(at - e, SUN)); } } else if (s.t > 0) dryBy(s.done ? 1 : LAB.K1(s.t, SUN)); };
      const pt = LAB.pt, on = (x, y, w, h) => { const c = pt.onZ(0); return c && Math.abs(c.x - x) < w && c.y > y - .03 && c.y < y + h; }, rx = () => o.rx || GX, content = q => { const x = [q.sand > .5 ? 'sand' : '', q.salt + q.dis > .4 ? q.water > .5 && q.salt < .4 ? '' : 'salt' : ''].filter(Boolean); const w = q.water > .5 ? q.dis > .4 && q.salt < .4 ? 'salt water' : 'water' : ''; return [...x, w].filter(Boolean).join(' + ') || 'empty'; };
      clean();
      return {
        mirror: null, tmax: SUN + .2, clock: () => (A() ? sun : s.t) ? s.done ? 'dry' : 'the Sun shines' : A() ? 'watch' : 'your turn', ready: () => A() || !an && there && wetD(),
        fresh() { s.seen = 0; s.nudge = false; if (A() || was !== s.P.d) { was = s.P.d; clean(); } }, clear() { clean(); s.rows.length = 0; used = {}; },
        after() { if (A() || !s.done || s.seen || !sun) return; s.seen = 1; m.d.water = 0; const q = m.d.sand > 1; res = { sand: q, n: dish() }; s.note([`${i0 % MIX.length + 1}: ${g(m.sand)} + ${g(m.salt)}`, q ? 'mixed with sand' : g(dish()), q ? 'all of it' : g(rest())]); },
        action(k, v) { if (drying() || an) return; open(); if (v === 'new') { i0++; clean(); used = {}; } else if (act(v)) used[v] = 1; return 'stop'; },
        ease(dt) { const q = LAB.moving; LAB.moving = false; const h = Math.min(.08, dt); let go = false; if (!A()) { if (an) { tick(h); go = true; } if (stir > 0) { stir = Math.max(0, stir - h); go = true; } if (kb < 1) { kb += dt > 1 ? 9 : dt; if (!LAB.app.playing) go = true; } } return go || q && (!LAB.app.playing || !!s.done); },
        touch: {
          get y() { return pt.y; },
          grab(q, test) {
            if (an || drying()) return false; const r = rod.position; let h = ''; if (pt.px([r.x, r.y + .24, 0]) < 28 || pt.px([r.x, r.y + .2, 0]) < 24) h = 'r'; else if (on(JX, 0, .1, .2)) h = 'j'; else if (gFull() && on(GX, 0, .075, .2)) h = 'g'; else { const c = pt.onZ(.06); if (c && Math.abs(c.x - dx()) < .14 && c.y > -.03 && c.y < (there ? .11 : .07)) h = 'd'; } if (test || !h) return !!h;
            if (A()) return true; open(); held = h; const c = pt.onZ(0), p0 = h === 'r' ? [r.x, r.y] : h === 'j' ? [JX, 0] : h === 'g' ? [GX, 0] : [dx(), there ? STONE : DY]; o.ox = c.x - p0[0]; o.oy = c.y - p0[1]; pos = p0; lastX = c.x; o.st = 0; return true;
          },
          move() { const c = pt.onZ(0); if (!held || !c) return; pos = [K.clamp(c.x - o.ox, -.66, .6), K.clamp(c.y - o.oy, 0, .46)]; if (held === 'r') { const v = Math.abs(c.x - lastX); lastX = c.x; o.st += v; if (gFull() && m.g.water > 1) { mixU = Math.min(1, mixU + v / .55); m.stir(mixU); stir = .5; used.stir = 1; } } },
          up(moved) {
            const h = held; held = ''; if (!h) return; const X = pos[0];
            if (h === 'r') { const no = can('stir'); if (no) msg = no; else if (!moved || o.st < .04) msg = ['Stir with the stick', 'Hold it and move it left and right, left and right.']; else msg = mixU < 1 ? ['Some white grains are left', 'Stir a little longer.'] : ['All the salt has dissolved', 'You see only sand and water. Where is the salt?']; }
            else if (h === 'j') { if (moved && (Math.abs(X - GX) < .13 && gFull() || Math.abs(X - FX) < .15 || Math.abs(X - GX) < .1)) { if (Math.abs(X - FX) < .15 && gFull()) msg = ['The filter paper is empty', 'The mixture is still in the glass.']; else if (Math.abs(X - GX) < .1 && !gFull()) msg = ['The glass is empty', 'Pour the water over the sand in the funnel.']; else if (act('jug')) used.jug = 1; } else if (moved && Math.abs(X - SX) < .18 && there) msg = ['Water in the dish does not help', 'The Sun must take it away again.']; else msg = ['The jug is full of water', 'Drag it to the glass or to the funnel.']; }
            else if (h === 'g') { if (moved && Math.abs(X - FX) < .15) { if (there) msg = ['No dish under the funnel', 'Drag the dish back under the funnel first.']; else if (act('pour')) used.pour = 1; } else if (moved && Math.abs(X - SX) < .2 && there) { if (act('pour')) used.pour = 1; } else if (moved && Math.abs(X - SX) < .2) msg = ['Only the stone is here', 'The dish stands under the funnel.']; else msg = ['The glass holds the mixture', 'Drag it to the jug, the funnel or the dish.'].map((x, i) => i ? 'Drag it to the funnel when you are ready.' : x); }
            else if (h === 'd') { if (moved && (there ? X < .24 : X > .2)) { there = !there; used.dish = 1; o.bx = X; } else if (!moved) msg = there ? ['The dish is in the Sun', wetD() ? 'Press Sunshine.' : 'It is dry.'] : ['Where should the dish stand?', 'Under the funnel, or on the sunny stone?']; }
          }
        },
        sync() {
          s.tmax = A() ? DEMO[s.P.d][DEMO[s.P.d].length - 1][1] + SUN + 1 : SUN + .2; run(); const t = s.k + kb, k = an && an.k, tt = an ? an.t : 0, to = an && an.to, au = A();
          /* jug */
          const jt = k === 'jug' ? 1.35 * (LAB.ease(tt, .45, .75) - LAB.ease(tt, 1.05, 1.35)) : 0, jv = 250, jl = to === 'g' ? [GX - .012, .235] : [FX - .02, .355], jp = S.tip(jug, JP, U, jl[0], jl[1], jt); if (held === 'j') { o.jx = pos[0]; o.jy = pos[1]; } else if (k === 'jug' && tt > .42 && tt < 1.34) { o.jx = jp[0]; o.jy = jp[1]; } else { const q = k === 'jug' && tt < .5 ? jp : [JX, 0]; LAB.glide(o, 'jx', q[0], .001); LAB.glide(o, 'jy', q[1], .001); } jug.position.set(o.jx, o.jy, held === 'j' || k === 'jug' ? .03 : 0); jug.rotation.z = -jt; jw.put(Math.min(jv, W.holds(JP, jt)), jt);
          /* glass with layer and water */
          const pour = k === 'pour', ga = pour ? 1.9 * (LAB.ease(tt, .5, 1.1) - LAB.ease(tt, 1.35, 1.65)) : 0, gl = to === 'd' ? [SX - .03, .16] : [FX - .03, .355], gp = S.tip(glass, GP, U, gl[0], gl[1], ga); if (held === 'g') { o.gx = pos[0]; o.gy = pos[1]; } else if (pour && tt > .48 && tt < 1.6) { o.gx = gp[0]; o.gy = gp[1]; } else { const q = pour && tt < .5 ? gp : [GX, 0]; LAB.glide(o, 'gx', q[0], .001); LAB.glide(o, 'gy', q[1], .001); } const G = m.g, h0 = lay.put(G.sand, G.salt); glass.position.set(o.gx, o.gy, 0); glass.rotation.z = -ga; const solid = (G.sand / 1.6 + G.salt / 1.3); LAB.glide(o, 'gw', G.water, .5); if (!G.sand) o.gw = 0; gw.put(o.gw > 1 ? Math.min(o.gw + solid, W.holds(GP, ga)) : 0, ga);
          /* stick */
          const sw = k === 'stir' ? .03 * Math.sin(tt * 15) : 0, rt = gFull() && !pour && held !== 'g' ? [GX + .012 + sw, .012 + U * h0] : [-.44, .004]; if (held === 'r') { const inn = Math.abs(pos[0] - GX) < .14; o.rx = inn ? K.clamp(pos[0], GX - .036, GX + .036) : pos[0]; o.ry = inn ? Math.min(pos[1], .05) + U * h0 : pos[1]; } else if (k === 'stir') { o.rx = rt[0]; o.ry = rt[1]; } else { LAB.glide(o, 'rx', rt[0], .001); LAB.glide(o, 'ry', rt[1], .001); } rod.position.set(o.rx, o.ry, .0); const inG = Math.abs(o.rx - GX) < .05; rod.rotation.z = inG ? -(o.rx - GX) * 5 - .08 : -.1;
          const w = k === 'stir' ? 1 : stir * 2; whirl.put(w > .02 && gFull() ? Array.from({ length: 40 }, (_, i) => { const a = i * 2.4 + t * 7, r = U * 2.3 * Math.sqrt(LAB.rnd(i, 1)); return [GX + r * Math.cos(a), U * (h0 + .2 + 3.6 * LAB.rnd(i, 2) * Math.min(1, w)), r * Math.sin(a), .0055 * Math.min(1, w * 2), i]; }) : []);
          /* funnel: water runs through while something is poured */
          const F = m.f, L = an ? LEN[k] : 1, flow = to === 'f' && tt > L * .5 ? Math.min(1, (L - tt) * 5) : 0; LAB.glide(o, 'fw', to === 'f' && an.f ? 55 * flow : F.water, 1); st.put(F.sand, o.fw, F.salt); const ytop = (there ? STONE : DY) + .012; st.flow(flow, ytop + .012);
          const pr = (pour && tt > .62 && tt < 1.35 || k === 'jug' && tt > .55 && tt < 1.2) ? 1 : 0, src = pour ? gl : jl, y1 = to === 'g' ? .03 + U * (h0 + 1) : to === 'd' ? STONE + .02 : FY + .06; stream.visible = !!pr; if (pr) { stream.material.color.setHex(pour ? 0xc9a36a : 0x6fc0f0); stream.scale.set(.0055, src[1] - y1, .0055); stream.position.set(src[0] + .008, (src[1] + y1) / 2, 0); }
          /* dish */
          if (held === 'd') { o.bx = pos[0]; o.by = Math.max(DY, pos[1]); o.bz = .05; } else { LAB.glide(o, 'bx', dx(), .001); const mid = o.bx > FX + .12 && o.bx < SX - .02; LAB.glide(o, 'by', (there ? STONE : DY) + (mid ? .05 : 0), .001); LAB.glide(o, 'bz', there ? .02 : 0, .001); } bowl.position.set(o.bx, o.by, o.bz);
          const Q = m.d; LAB.glide(o, 'dw', Q.water, .4); if (sun && Q.water < o.dw) o.dw = Q.water; bowl.put(o.dw > .3 ? .16 + .8 * o.dw / 190 : 0); const all = Q.dis + Q.salt, so = Math.max(Q.salt, all - .36 * Q.water), c = Math.round(Math.min(260, Math.max(0, so) * 8)), nb = Math.round(Math.min(250, Q.sand * 5)); const put = (n, sd, z0, up) => Array.from({ length: n }, (_, i) => { const [x, y, z] = bowl.at(i, 260, sd); return [x, y + .002 + up * LAB.rnd(i, 6), z, z0 * (.7 + .5 * LAB.rnd(i, 5)), i]; }); white.put(put(c, 1, .0095, nb ? .016 : .006)); brown.put(put(nb, 2.2, .0105, .012));
          const dr = sun && Q.water > .5 && (au || s.t > 0 && !s.done); rise.put(dr ? D.climb(22, t, [SX - .1, SX + .1, STONE + .06, -.05, .09], .22, 3) : []);
          const end = au ? sun && Q.water < .5 : s.done && res, sand = Q.sand > 1; bd.set([m.sand, m.salt, end ? dish() : '', sand].join(), (c, X, Y) => { const row = (i, a, v, col) => { const y = Y * (.29 + i * .235); c.font = `800 ${Y * .15}px system-ui,sans-serif`; c.textAlign = 'left'; c.fillStyle = '#dbe9f2'; c.fillText(a, X * .05, y); c.textAlign = 'right'; c.fillStyle = col; c.fillText(v, X * .95, y); }; c.fillStyle = '#0b2233'; c.fillRect(0, 0, X, Y); row(-.42, 'mix: sand', g(m.sand), '#f0c080'); row(.62, 'mix: salt', g(m.salt), '#ffffff'); c.fillStyle = '#3f6078'; c.fillRect(X * .04, Y * .5, X * .92, 3); row(1.62, 'dish: salt', !end ? '?' : sand ? 'mixed!' : g(dish()), '#ffd35a'); row(2.68, 'missing', !end ? '?' : sand ? '?' : g(rest()), '#ff9a7a'); });
        },
        read() {
          const au = A(), Q = m.d, sand = Q.sand > 1, end = au ? sun && Q.water < .5 && !an : s.done && res, n = dish(), miss = rest(), k = an && an.k; let v;
          if (end && !s.nudge) v = sand ? ['equation', 'Sand and salt again!', au ? 'The water is gone, and both are still together. The sand must stay in filter paper.' : 'Only the water is gone. What can hold back the sand? Press New mixture.'] : miss <= 0 ? ['equation rest', `All ${g(m.salt)} of salt is back!`, au ? 'Press Manual and do it with your own hands.' : 'You dissolved, filtered, rinsed and dried. Great work!'] : miss > m.salt * .25 ? ['equation', `Only ${g(n)} of ${g(m.salt)} of salt`, `${g(miss)} stayed with the sand. ${mixU < 1 ? 'Did you stir until all salt was dissolved?' : ''} ${au ? '' : 'You can still rinse the sand.'}`.replace(/ +/g, ' ').trim()] : ['equation', `${g(n)} of ${g(m.salt)}: where is the rest?`, 'The wet sand still holds salt water. Dish back under the funnel, and pour water over the sand!'];
          else if (sun && (au || s.t > 0)) v = ['equation', 'The Sun takes the water', `About ${LAB.half(Math.max(.5, Math.round(hours() * 2) / 2))} ${Math.round(hours() * 2) <= 2 ? 'hour goes' : 'hours go'} by. What will be left?`];
          else if (s.nudge) v = !wetD() ? ['equation', there && Q.dis + Q.salt > .5 ? 'The dish is dry already' : 'Nothing to dry yet', s.done ? 'Rinse the sand, or press New mixture.' : gFull() ? 'The salt is still in the glass.' : 'Pour some water through the sand first.'] : ['equation', 'The dish is in the shade', 'It stands under the funnel. Drag it to the sunny stone.'];
          else if (msg) v = ['equation', ...msg];
          else if (k) v = k === 'jug' ? ['equation', an.to === 'g' ? 'Water runs into the glass' : 'You rinse the sand', an.to === 'g' ? 'What happens to the sand? And to the salt?' : 'Fresh water takes the salt along.'] : k === 'stir' ? ['equation', 'Round and round ...', 'Look for white grains.'] : k === 'pour' ? ['equation', an.to === 'f' ? 'The paper holds the sand' : 'Everything runs into the dish', an.to === 'f' ? 'And the salt? You cannot see it.' : 'The sand, too!'] : ['equation', 'The dish moves', there ? 'Now it stands on the sunny stone.' : 'Now it stands under the funnel.'];
          else if (held) v = held === 'j' ? ['equation', 'A jug of water', gFull() ? 'Water for the glass?' : 'Let go above the funnel to rinse the sand.'] : held === 'g' ? ['equation', 'Where do you pour it?', there ? 'The dish stands on the stone.' : 'The dish stands under the funnel.'] : held === 'r' ? m.g.water > 1 ? mixU < 1 ? ['equation', 'Stir, stir ...', 'White grains are still there.'] : ['equation', 'All the salt has dissolved', 'You see only sand and water.'] : ['equation', 'Dry grains', 'They only turn around.'] : ['equation', 'Where should the dish stand?', 'Under the funnel, or on the sunny stone?'];
          else if (gFull()) v = m.g.water < 1 ? ['equation', 'How do you start?', `${g(m.sand)} of sand and ${g(m.salt)} of salt are mixed. What can salt do, but not sand?`] : mixU < 1 ? ['equation', 'White grains lie in the sand', 'So not all the salt has dissolved yet.'] : ['equation', 'The salt has dissolved', 'Only the sand can be seen. How do you hold it back?'];
          else if (poured === 'd') v = ['equation', 'Sand and salt water in one dish', wetD() ? 'What will the Sun leave behind? Press Sunshine.' : 'Press New mixture to try again.'];
          else if (wetD()) v = there ? ['equation', 'Salt water on the sunny stone', 'Press Sunshine. Some hours go by.'] : ['equation', rinsed ? 'Rinsed: more salt went through' : 'Clear water is in the dish', rinsed ? 'Now put the dish on the sunny stone. Or rinse once more.' : 'Is there salt in it? How can you find out without tasting?'];
          else v = ['equation', there ? 'Dish back under the funnel?' : 'The dish is ready', there ? 'Then you can rinse the sand.' : 'Pour water over the sand to rinse it.'];
          return { r: { g: content(m.g), f: m.f.sand ? 'wet sand' : 'empty', d: content(Q), s: end ? sand ? 'mixed with sand' : `${n} of ${m.salt} g` : '?' }, verdict: v, table: LAB.rec(s, ['Sand + salt', 'In the dish', 'Missing'], 'Dry one') };
        },
        labels: [{ cls: 'amber', text: () => !A() && !held && !an && !used.jug && gFull() ? 'drag me' : '', at: v => v.set(JX, .18, 0), pr: 4, lift: 4 }, { cls: 'amber', text: () => !A() && !held && !an && !used.stir && gFull() && m.g.water > 1 ? 'move me' : '', at: v => v.set(rx(), .27, 0), pr: 4, lift: 4 }, { cls: 'amber', text: () => !A() && !held && !an && !used.dish && !gFull() && wetD() && !there ? 'drag me' : '', at: v => v.set(FX + .1, .05, .1), pr: 4, lift: 4 }, { cls: 'net', text: () => !held && (A() ? sun && m.d.water < .5 : s.done && res) ? m.d.sand > 1 ? 'sand and salt' : 'salt: ' + g(dish()) : '', at: v => v.set(SX, .12, 0), pr: 3, lift: 4 }],
        at: { m: () => m, jug: () => [JX, .08, 0], glass: () => [GX, .09, 0], rod: () => [rod.position.x, rod.position.y + .22, 0], dish: () => [dx(), (there ? STONE : DY) + .02, .06], funnel: () => [FX, .3, 0], stone: () => [SX, .1, 0], there: () => there }
      };
    }
  });
})();

/* ===== tabs/4-challenge ===== */
LAB.quiz({
  title: 'Bring the solid back', explain: 'Five short puzzles about evaporation.', note: 'Rounded values.',
  params: [{ key: 's', type: 'range', label: 'Salt from the pan', min: 0, max: 500, step: 50, dec: 0, unit: 'g', def: 0 }, { key: 'h', type: 'range', label: 'Salt still in the glass', min: 0, max: 20, step: 5, dec: 0, unit: 'g', def: 0 }, { key: 'o', type: 'choice', label: 'Order', options: LAB.pick(['fws', 'filter, water, Sun'], ['wsf', 'water, Sun, filter'], ['wfs', 'water, filter, Sun']) }, { key: 't', type: 'choice', label: 'Flame away', options: LAB.pick(['boil', 'when it starts to boil'], ['near', 'just before it is dry'], ['late', 'ten minutes after it is dry']) }, { key: 'x', type: 'choice', label: 'It needs evaporation', options: LAB.pick(['sugar', 'sugar in water'], ['chalk', 'chalk powder in water'], ['rice', 'rice with stones']) }],
  missions: {
    1: { n: 'The salt farmer', q: '1 kg of sea water holds 35 g of salt. A salt farmer lets 10 kg of sea water dry. How many grams of salt are left?', use: ['s'], check: P => P.s === 350 || (P.s < 350 ? 'More! Every kilogram brings 35 g. There are 10 of them.' : 'Too much. Count 35 g ten times.'), eff: '10 × 35 g = 350 g. All the rest was water.' },
    2: { n: 'Half the water', q: 'A glass holds 100 g of water with 10 g of salt dissolved in it. After some days half the water has gone into the air. How much salt is still in the glass?', use: ['h'], check: P => P.h === 10 || (P.h < 10 ? 'Does salt go into the air with the water?' : 'No new salt came in.'), eff: 'Only water goes into the air. All 10 g of salt stays in the glass.' },
    3: { n: 'Sand and salt', q: 'Tara wants salt from a dry mixture of sand and salt. She stirs it into water. Which order is right?', use: ['o'], check: P => P.o === 'wfs' || (P.o === 'fws' ? 'Dry sand and dry salt would both stay in the filter paper.' : 'After the Sun both are dry again, and still mixed.'), eff: 'Water dissolves the salt, the paper holds the sand, the Sun takes the water.' },
    4: { n: 'Say stop', q: 'A grown-up heats salt water in a dish. When should the flame go away?', use: ['t'], check: P => P.t === 'near' || (P.t === 'boil' ? 'Then nearly all the water is still in the dish.' : 'Hot dry salt jumps out of the dish.'), eff: 'The hot dish dries the last drops without a flame, and no salt jumps out.' },
    5: { n: 'Which mixture?', q: 'For which mixture do you need evaporation to get the solid back?', use: ['x'], check: P => P.x === 'sugar' || (P.x === 'chalk' ? 'Chalk does not dissolve. Filter paper can hold it back.' : 'You can pick the stones out by hand.'), eff: 'Sugar dissolves and goes through every filter. The water must go into the air.' }
  },
  steps: ['Read the puzzle.', 'Ask: what goes into the air, and what stays?', 'Choose an answer.', 'Press Check.'], remember: ['Water goes, the dissolved solid stays.', 'No salt gets lost on the way.', 'First filter, then dry.', 'Flame and hot dish: only for grown-ups.'],
  auto: [{ set: { m: 1, s: 50 }, say: 'Too little: that is not even 2 kg.' }, { set: { m: 1, s: 350 }, say: '10 × 35 g = 350 g.' }, { set: { m: 3, o: 'wfs' }, say: 'Dissolve, filter, dry.' }]
}, { 1: [['1 kg of sea water', '35 g', 'of salt'], ['the pan', '10 kg', 'of sea water'], ['salt left', '350 g', '']], 2: [['at first', '10 g salt', 'in 100 g water'], ['later', '50 g', 'of water'], ['salt left', '10 g', 'all of it']], 3: [['she has', 'sand + salt', 'dry'], ['she wants', 'salt', 'without sand'], ['right order', 'filter', 'before the Sun']], 4: [['in the dish', 'salt water', 'hot'], ['hot dry salt', 'jumps', 'out of the dish'], ['flame away', 'just before', 'it is dry']], 5: [['some solids', 'dissolve', 'in water'], ['filter paper', 'holds back', 'what is not dissolved'], ['needed for', 'sugar', 'in water']] }, { s: ' g', h: ' g' });

/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width:820px),(max-height:519px),(max-width:1099px) and (max-height:599px)'); // small screens show the main result on the 3D view
  const PAGES = ['pan','back','mix','challenge'];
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

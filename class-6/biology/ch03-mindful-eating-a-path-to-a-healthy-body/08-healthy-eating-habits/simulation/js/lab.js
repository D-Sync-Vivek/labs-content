/* Healthy eating habits lab. Needs three.js r128 (three.min.js). Includes three.js r128 example add-ons (MIT). */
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
LAB.PLACE = ['kitchen','care','bazaar','stage'];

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

/* ===== models/living things and waste ===== */
/* Simple models for ecology: plants, animals, plankton, waste, bins, people. Everything looks to +x and stands on y = 0 (fish and plankton are centred).
   LAB.eco(root, name, [x, y, z], size, turn, ...options) → group. A model is built once and then copied. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, S = new T.SphereGeometry(1, 20, 14), LO = new T.SphereGeometry(1, 12, 8), TI = new T.SphereGeometry(1, 8, 6), Y = new T.Vector3(0, 1, 0), O3 = [0, 0, 0];
  const E = (b, m, p, r, rot = O3, g = S) => b.add(g, m, p, rot, typeof r === 'number' ? [r, r, r] : r);
  const turnTo = d => { const e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(Y, new T.Vector3(...d).normalize())); return [e.x, e.y, e.z]; };
  /* Tapered limb with round ends from p to q */
  const L = (b, m, p, q, r1, r2 = r1, s = 10) => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(...d); b.add(new T.CylinderGeometry(r2, r1, l, s), m, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], turnTo(d)); E(b, m, q, r2, O3, LO); E(b, m, p, r1, O3, LO); };
  const N = (b, m, p, d, r, h, s = 12) => { const l = Math.hypot(...d), u = d.map(v => v / l); b.add(new T.ConeGeometry(r, h, s), m, p.map((v, i) => v + u[i] * h / 2), turnTo(d)); };
  const two = f => { f(1); f(-1); }, flat = c => K.once('flat' + c, () => new T.MeshStandardMaterial({ color: c, roughness: .85, flatShading: true })), mt = c => M.matte(c), st = c => M.satin(c), BK = 0x14100e, WH = 0xf6f3ea;
  const eye = (b, x, y, z, r, c = 0xf0c040) => two(k => { E(b, st(c), [x, y, k * z], r, O3, LO); E(b, st(BK), [x + r * .35, y + r * .1, k * (z + r * .45)], r * .66, O3, LO); });
  const X = {
    grass(b, c = 0x5fa83a) { for (let i = 0; i < 30; i++) { const a = i * 2.4, r = .3 * Math.sqrt(rnd(i, 1)), h = .55 + .45 * rnd(i, 2), t = .1 + .5 * r; b.add(new T.ConeGeometry(.026, h, 5), flat(i % 3 ? c : LAB.mix(c, 0x1c4a1c, .4)), [r * Math.cos(a) + h / 2 * Math.sin(t) * Math.cos(a), h / 2 * Math.cos(t), r * Math.sin(a) + h / 2 * Math.sin(t) * Math.sin(a)], turnTo([Math.sin(t) * Math.cos(a), Math.cos(t), Math.sin(t) * Math.sin(a)])); } },
    crop(b, c = 0xd9b04a) { for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .2 * Math.sqrt((i + .5) / 16), h = .62 + .2 * rnd(i, 2), p = [r * Math.cos(a), 0, r * Math.sin(a)], q = [p[0] * 1.7, h, p[2] * 1.7]; b.add(new T.CylinderGeometry(.007, .009, h, 5, 1, true), mt(0x7da03c), [(p[0] + q[0]) / 2, h / 2, (p[2] + q[2]) / 2], turnTo([q[0] - p[0], h, q[2] - p[2]])); E(b, mt(c), [q[0] * 1.06, h + .1, q[2] * 1.06], [.03, .12, .03], O3, TI); if (i % 2) N(b, flat(0x6b9a38), [p[0], .2, p[2]], [Math.cos(a), .9, Math.sin(a)], .02, .4, 4); } },
    tree(b, c = 0x3f8a34) { L(b, mt(0x6a4a30), [0, 0, 0], [.02, .62, 0], .075, .045); L(b, mt(0x6a4a30), [.01, .42, 0], [.2, .66, .05], .035, .02); L(b, mt(0x6a4a30), [.01, .46, 0], [-.18, .7, -.04], .035, .02); [[0, .98, 0, .27], [.24, .78, .06, .21], [-.24, .8, -.05, .22], [.05, .76, .22, .2], [-.06, .76, -.2, .2], [.12, 1.02, -.08, .2], [-.14, 1.02, .08, .19]].forEach((q, i) => b.add(new T.IcosahedronGeometry(q[3], 1), flat(LAB.mix(c, i % 2 ? 0x8fc04a : 0x1c5a28, .25)), q.slice(0, 3), [i, i * 2, 0])); },
    weed(b, c = 0x3f9a4a) { for (let i = 0; i < 5; i++) { const a = i * 1.26, r = .1, h = .7 + .3 * rnd(i, 4), P = []; for (let k = 0; k <= 5; k++) P.push([r * Math.cos(a) + .05 * Math.sin(k * 1.3 + i), h * k / 5, r * Math.sin(a) + .05 * Math.cos(k * 1.1 + i)]); b.add(K.tube(P, .011, 18, 6), mt(0x2f7a3a), O3); for (let k = 1; k < 11; k++) { const u = k / 10 * 5, j = Math.min(4, Math.floor(u)), f = u - j, q = [0, 1, 2].map(n => P[j][n] + (P[j + 1][n] - P[j][n]) * f); for (let n = 0; n < 4; n++) { const w = n * HP + k; N(b, flat(n % 2 ? c : 0x6abf56), q, [Math.cos(w), .5, Math.sin(w)], .018, .1, 4); } } } },
    leaf(b, c = 0x8a5a2a) { const P = []; for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([u - .5, .2 * Math.sin(Math.PI * u) * (1.1 - .4 * u)]); } for (let i = 11; i > 0; i--) { const u = i / 12; P.push([u - .5, -.2 * Math.sin(Math.PI * u) * (1.1 - .4 * u)]); } b.add(K.extrude(P, .02, .005), mt(c), [0, .02, 0], [-HP, 0, 0]); L(b, mt(0x5a3a1c), [-.62, .03, 0], [.46, .035, 0], .012, .006, 6); },
    hopper(b) { const g = st(0x6fae2e), d = st(0x4a8424), l = st(0x9acb4a); E(b, g, [0, .3, 0], [.42, .1, .1], [0, 0, .08]); E(b, l, [.02, .25, 0], [.36, .07, .085], [0, 0, .08]); E(b, g, [.4, .37, 0], [.11, .13, .1]); E(b, d, [.24, .36, 0], [.13, .11, .11]); two(k => { E(b, d, [-.14, .37, k * .05], [.4, .075, .04], [0, 0, .06]); E(b, st(BK), [.45, .43, k * .075], .042, O3, LO); L(b, d, [.47, .47, k * .03], [.72, .72, k * .12], .009, .005, 6); L(b, g, [-.02, .32, k * .1], [-.32, .66, k * .17], .058, .026); L(b, l, [-.32, .66, k * .17], [-.46, .03, k * .22], .02, .014, 7); L(b, l, [-.46, .02, k * .22], [-.32, .015, k * .24], .014, .01, 6); for (const [x0, x1] of [[.14, .1], [.28, .4]]) { L(b, d, [x0, .27, k * .08], [x1, .3, k * .2], .018, .014, 7); L(b, d, [x1, .3, k * .2], [x1 + .05, .01, k * .24], .013, .009, 6); } }); },
    worm(b) { for (let i = 0; i < 9; i++) { const u = i / 8, y = .12 + .16 * Math.sin(Math.PI * u) ** 2; E(b, st(i % 2 ? 0x8cc63a : 0xb6dc52), [-.42 + .84 * u, y, 0], [.075, .1, .1]); E(b, st(0xe07a2a), [-.42 + .84 * u, y + .1, 0], .018, O3, LO); if (i < 2 || i > 5) two(k => E(b, st(0x3a5a1c), [-.42 + .84 * u, y - .1, k * .05], .022, O3, LO)); } E(b, st(0x8a4a22), [.5, .13, 0], .1); eye(b, .56, .16, .05, .02, WH); },
    frog(b, c = 0x5a9a34) { const g = st(c), d = st(LAB.mix(c, 0x16300e, .45)), p = st(0xe6e2b0); E(b, g, [-.04, .24, 0], [.36, .19, .25], [0, 0, .34]); E(b, p, [.06, .19, 0], [.3, .15, .21], [0, 0, .3]); E(b, g, [.25, .36, 0], [.2, .12, .2], [0, 0, .1]); E(b, p, [.27, .305, 0], [.175, .07, .175], [0, 0, .1]); eye(b, .28, .47, .12, .068); two(k => { E(b, g, [-.16, .16, k * .25], [.23, .11, .09], [0, k * .3, .35]); L(b, g, [.0, .22, k * .32], [-.3, .07, k * .33], .05, .035); L(b, d, [-.3, .05, k * .33], [.06, .03, k * .4], .034, .02); for (const a of [-.35, 0, .35]) L(b, d, [.06, .025, k * .4], [.06 + .15 * Math.cos(a), .012, k * .4 + .15 * Math.sin(a)], .014, .01, 5); L(b, g, [.2, .24, k * .19], [.3, .11, k * .27], .045, .034); L(b, d, [.3, .11, k * .27], [.29, .03, k * .24], .03, .022); for (const a of [-.4, 0, .4]) L(b, d, [.29, .02, k * .24], [.29 + .09 * Math.cos(a), .012, k * .24 + .09 * Math.sin(a)], .012, .009, 5); }); for (const [x, y, z] of [[-.1, .43, .06], [-.22, .33, -.07], [0, .44, -.08], [-.3, .24, .06]]) E(b, d, [x, y, z], [.045, .02, .035], [0, 0, .5], LO); },
    snake(b, c = 0x9a7a3a) { const m = st(c), d = st(0x4a3416), P = [[-.86, .035, .02], [-.7, .05, .16], [-.46, .055, -.14], [-.2, .06, .15], [.02, .065, -.05], [.15, .18, 0], [.19, .4, 0], [.27, .6, 0]], cv = new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p)), false, 'catmullrom', .5); b.add(new T.TubeGeometry(cv, 90, .056, 12), m, O3); N(b, m, P[0], [-1, -.05, -.5], .055, .3); for (let i = 2; i < 24; i++) { const u = i / 26, p = cv.getPoint(u), t = cv.getTangent(u); b.add(new T.CylinderGeometry(.0585, .0585, .022, 14), d, [p.x, p.y, p.z], turnTo([t.x, t.y, t.z])); } E(b, m, [.215, .45, 0], [.045, .15, .125], [0, 0, -.15]); E(b, st(0xe2cf96), [.24, .44, 0], [.035, .13, .1], [0, 0, -.15]); E(b, m, [.35, .63, 0], [.12, .055, .075], [0, 0, -.12]); eye(b, .4, .655, .05, .017); two(k => L(b, st(0xc02a2a), [.46, .61, 0], [.58, .6, k * .025], .005, .004, 5)); },
    eagle(b, c = 0x7a4c28, h = 0xe8d6b0) { const m = st(c), d = st(LAB.mix(c, 0x1a0e06, .5)), y = st(0xf0b020); E(b, m, [0, .5, 0], [.19, .32, .19], [0, 0, -.3]); E(b, st(LAB.mix(c, h, .45)), [.07, .5, 0], [.15, .26, .15], [0, 0, -.3]); E(b, st(h), [.13, .85, 0], [.13, .125, .12]); L(b, st(h), [.07, .7, 0], [.12, .82, 0], .13, .11); N(b, y, [.23, .85, 0], [1, -.25, 0], .05, .13); N(b, y, [.325, .835, 0], [.2, -1, 0], .024, .07); eye(b, .2, .89, .085, .025); two(k => { E(b, d, [-.07, .47, k * .18], [.13, .36, .05], [k * .08, 0, -.38]); for (let i = 0; i < 4; i++) E(b, i % 2 ? d : m, [-.16 - .03 * i, .25 - .03 * i, k * (.17 - .02 * i)], [.04, .2, .02], [0, 0, -.42]); L(b, m, [.03, .28, k * .08], [.04, .13, k * .08], .07, .04); L(b, y, [.04, .13, k * .08], [.05, .03, k * .08], .022, .02); for (const a of [-.5, 0, .5]) L(b, y, [.05, .02, k * .08], [.05 + .1 * Math.cos(a), .012, k * .08 + .1 * Math.sin(a)], .016, .01, 6); }); b.add(K.rbox(.1, .36, .2, .03), d, [-.26, .14, 0], [0, 0, -.6]); },
    bird(b, c = 0x5a3a26) { const m = st(c), y = st(0xf0b020); E(b, m, [0, .36, 0], [.27, .17, .16], [0, 0, .25]); E(b, st(0xc89a6a), [.04, .3, 0], [.2, .12, .13], [0, 0, .25]); E(b, st(0x1e1a1c), [.24, .52, 0], .12); N(b, y, [.34, .52, 0], [1, -.1, 0], .035, .13); eye(b, .29, .55, .085, .024, 0xf0c030); two(k => { E(b, st(0x3a2418), [-.07, .37, k * .14], [.25, .11, .035], [0, 0, .28]); L(b, y, [.02, .22, k * .06], [.03, .02, k * .07], .014, .012, 6); for (const a of [-.5, 0, .5]) L(b, y, [.03, .014, k * .07], [.03 + .08 * Math.cos(a), .01, k * .07 + .08 * Math.sin(a)], .01, .007, 5); }); b.add(K.rbox(.3, .025, .1, .01), st(0x3a2418), [-.36, .27, 0], [0, 0, .3]); },
    heron(b) { const w = st(0xeef2f4), g = st(0x9fb2c0), k0 = st(0x26303a), o = st(0xf09a28); E(b, w, [-.06, .56, 0], [.25, .13, .12], [0, 0, .32]); two(k => { E(b, g, [-.1, .58, k * .095], [.25, .1, .035], [0, 0, .36]); L(b, st(0x6a5a3a), [-.02, .46, k * .05], [-.04 + k * .05, .24, k * .05], .017, .013, 7); L(b, st(0x6a5a3a), [-.04 + k * .05, .24, k * .05], [.0 + k * .05, .01, k * .05], .013, .011, 7); for (const a of [-.4, 0, .4]) L(b, st(0x6a5a3a), [k * .05, .012, k * .05], [k * .05 + .1 * Math.cos(a), .008, k * .05 + .08 * Math.sin(a)], .008, .006, 5); }); b.add(K.tube([[.1, .62, 0], [.22, .7, 0], [.22, .82, 0], [.13, .92, 0], [.17, 1.03, 0], [.26, 1.06, 0]], .042, 40, 10, false, .5), w, O3); E(b, w, [.27, 1.065, 0], [.09, .05, .048]); E(b, k0, [.22, 1.1, 0], [.09, .018, .035], [0, 0, .1]); L(b, k0, [.18, 1.1, 0], [.02, 1.04, 0], .01, .004, 5); N(b, o, [.33, 1.06, 0], [1, -.14, 0], .026, .3); eye(b, .3, 1.078, .034, .014); N(b, g, [-.26, .48, 0], [-1, -.5, 0], .08, .2); },
    deer(b, stag = 1) { const m = st(0xb8743a), w = st(WH), d = st(0x5a3418); E(b, m, [0, .6, 0], [.35, .155, .14]); E(b, m, [.2, .62, 0], [.17, .17, .135]); E(b, m, [-.22, .62, 0], [.16, .165, .14]); E(b, w, [0, .52, 0], [.28, .1, .11]); L(b, m, [.27, .66, 0], [.44, .93, 0], .1, .062); E(b, m, [.5, .97, 0], [.11, .07, .065], [0, 0, -.35]); E(b, w, [.58, .93, 0], [.05, .04, .045], [0, 0, -.35]); E(b, st(BK), [.625, .92, 0], .018, O3, LO); two(k => { E(b, m, [.42, 1.03, k * .1], [.03, .035, .075], [k * -.4, 0, 0]); E(b, st(BK), [.52, 1, k * .055], .017, O3, LO); if (stag) { b.add(K.tube([[.44, 1.03, k * .03], [.36, 1.2, k * .12], [.4, 1.38, k * .16], [.47, 1.5, k * .12]], .014, 24, 7, false, .5), st(0xd8c096), O3); L(b, st(0xd8c096), [.38, 1.14, k * .08], [.5, 1.2, k * .1], .012, .006, 6); L(b, st(0xd8c096), [.4, 1.36, k * .16], [.34, 1.48, k * .2], .012, .006, 6); } for (const [x, q] of [[.22, .02], [-.26, -.03]]) { L(b, m, [x, .56, k * .08], [x + q, .3, k * .085], .058, .03); L(b, m, [x + q, .3, k * .085], [x + q * .4, .04, k * .085], .026, .019); E(b, d, [x + q * .4 + .01, .025, k * .085], [.03, .025, .022], O3, LO); } for (let i = 0; i < 12; i++) { const u = -.3 + .52 * (i % 6) / 5, a = .35 + .42 * (i > 5) + .12 * rnd(i, 3), r = Math.sqrt(1 - (u / .37) ** 2); E(b, w, [u, .605 + .158 * r * Math.cos(a), k * .144 * r * Math.sin(a) * 1.02], .0155, O3, LO); } }); E(b, w, [-.37, .62, 0], [.04, .08, .035], [0, 0, -.3]); },
    tiger(b) { const o = st(0xe58a2a), w = st(WH), k0 = st(0x1a120c); E(b, o, [0, .42, 0], [.42, .155, .145]); E(b, o, [.25, .44, 0], [.18, .18, .155]); E(b, o, [-.27, .43, 0], [.17, .17, .15]); E(b, w, [.02, .33, 0], [.34, .085, .11]); L(b, o, [.32, .47, 0], [.46, .57, 0], .13, .115); E(b, o, [.51, .59, 0], [.135, .13, .13]); E(b, w, [.6, .54, 0], [.075, .055, .08]); E(b, st(0xd0706a), [.672, .57, 0], [.018, .015, .022], O3, LO); two(k => { E(b, w, [.53, .53, k * .1], [.07, .07, .045]); E(b, o, [.44, .71, k * .09], [.025, .048, .045]); E(b, w, [.462, .705, k * .09], [.015, .03, .028], O3, LO); E(b, st(0xf0d040), [.612, .625, k * .055], .021, O3, LO); E(b, k0, [.625, .626, k * .058], .012, O3, LO); for (const [x, q] of [[.27, .03], [-.29, -.04]]) { L(b, o, [x, .38, k * .09], [x + q, .2, k * .095], .078, .05); L(b, o, [x + q, .2, k * .095], [x + q * .3, .04, k * .095], .046, .04); E(b, w, [x + q * .3 + .025, .03, k * .095], [.06, .03, .044], O3, LO); for (const y of [.14, .22]) b.add(new T.TorusGeometry(.049, .008, 6, 18).rotateX(HP), k0, [x + q * (y - .04) * 5, y, k * .095]); } for (const y of [.66, .62, .57]) L(b, k0, [.5, y + .02, k * .125], [.44, y, k * .124], .009, .005, 5); }); for (let i = 0; i < 11; i++) { const x = -.36 + i * .062, r = .165 * Math.sqrt(1 - (x / .5) ** 2) + (Math.abs(x) > .18 ? .012 : -.004), g = new T.TorusGeometry(r, .0095, 6, 26, 1.5 + .5 * (i % 2)); g.rotateZ(HP - (1.5 + .5 * (i % 2)) / 2).rotateY(HP); b.add(g, k0, [x, .43, 0], O3, [1, 1.02, .93]); } for (const [x, y] of [[.5, .715], [.545, .7]]) b.add(K.rbox(.018, .012, .1, .005, 1), k0, [x, y, 0], [0, 0, -.5]); const P = [[-.42, .46, 0], [-.56, .4, .02], [-.66, .28, .04], [-.76, .3, .06], [-.82, .42, .06]], cv = new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p))); b.add(new T.TubeGeometry(cv, 40, .026, 8), o, O3); for (let i = 1; i < 7; i++) { const p = cv.getPoint(i / 6.5), t = cv.getTangent(i / 6.5); b.add(new T.CylinderGeometry(.028, .028, .024, 10), k0, [p.x, p.y, p.z], turnTo([t.x, t.y, t.z])); } E(b, k0, [-.82, .43, .06], .029, O3, LO); },
    rabbit(b, c = 0xb09a80) { const m = st(c), w = st(WH); E(b, m, [-.06, .27, 0], [.29, .22, .19], [0, 0, .15]); E(b, m, [.24, .46, 0], [.15, .125, .115]); E(b, w, [.33, .43, 0], [.07, .06, .07]); E(b, st(0xd88a86), [.392, .45, 0], .017, O3, LO); two(k => { E(b, m, [.14, .76, k * .06], [.042, .2, .05], [k * .12, 0, .25]); E(b, st(0xe0b0a4), [.165, .76, k * .062], [.026, .155, .03], [k * .12, 0, .25]); E(b, st(BK), [.3, .51, k * .092], .023, O3, LO); E(b, m, [-.14, .18, k * .15], [.17, .15, .07]); E(b, w, [.0, .035, k * .15], [.15, .035, .045]); L(b, m, [.15, .24, k * .08], [.2, .03, k * .08], .05, .035); }); E(b, w, [-.35, .28, 0], .085); },
    rat(b, c = 0x6e645c) { const m = st(c), p = st(0xe0a8a0); E(b, m, [-.04, .17, 0], [.3, .15, .14]); E(b, m, [.26, .18, 0], [.16, .1, .09], [0, 0, -.1]); E(b, p, [.42, .165, 0], .022, O3, LO); two(k => { E(b, p, [.2, .3, k * .08], [.025, .065, .06]); E(b, st(BK), [.32, .22, k * .062], .018, O3, LO); for (const x of [.14, -.2]) E(b, p, [x + .03, .02, k * .1], [.055, .02, .025], O3, LO); }); b.add(K.tube([[-.3, .14, 0], [-.46, .06, .06], [-.64, .04, -.04], [-.82, .06, .04]], .016, 30, 7, false, .5), p, O3); },
    goat(b, c = 0xe8dcc6) { const m = st(c), d = st(0x5a4030), h = st(0x8a7a66); E(b, m, [0, .5, 0], [.33, .165, .15]); E(b, st(0x9a6236), [-.12, .53, 0], [.18, .15, .154]); L(b, m, [.26, .56, 0], [.4, .76, 0], .1, .075); E(b, m, [.48, .8, 0], [.13, .075, .07], [0, 0, -.5]); N(b, m, [.5, .73, 0], [.1, -1, 0], .028, .13, 8); two(k => { b.add(K.tube([[.42, .86, k * .04], [.36, .96, k * .06], [.27, .99, k * .09]], .02, 16, 8, false, .5), h, O3); E(b, st(0x9a6236), [.4, .78, k * .11], [.035, .035, .09], [k * .5, 0, 0]); E(b, st(BK), [.5, .84, k * .06], .016, O3, LO); for (const x of [.21, -.23]) { L(b, m, [x, .44, k * .08], [x, .06, k * .085], .05, .025); E(b, d, [x + .008, .03, k * .085], [.034, .03, .027], O3, LO); } }); N(b, m, [-.31, .57, 0], [-.6, .8, 0], .035, .14, 8); },
    fish(b, c = 0x5a94c8, f = 0x3a6a98, bars = 0) { const m = st(c), d = st(f); E(b, m, [0, 0, 0], [.4, .165, .085]); E(b, st(LAB.mix(c, 0xffffff, .65)), [.02, -.05, 0], [.34, .105, .08]); const F = (P, p, r = O3) => b.add(K.extrude(P, .02, .006), d, p, r); F([[0, 0], [-.22, .19], [-.17, 0], [-.22, -.19]], [-.34, 0, 0]); F([[.16, 0], [.02, .12], [-.2, .06], [-.2, 0]], [0, .135, 0]); F([[.04, 0], [-.08, -.09], [-.13, 0]], [-.06, -.13, 0]); two(k => { F([[0, 0], [-.15, .03], [-.13, -.07]], [.12, -.03, k * .088], [0, k * .5, 0]); E(b, st(WH), [.27, .035, k * .06], .034, O3, LO); E(b, st(BK), [.278, .036, k * .078], .021, O3, LO); }); L(b, st(0x7a3a34), [.385, -.03, .02], [.385, -.03, -.02], .012, .012, 6); for (let i = 0; i < bars; i++) { const x = .13 - i * .15, q = Math.sqrt(1 - (x / .4) ** 2); b.add(new T.CylinderGeometry(1, 1, .035, 24).rotateZ(HP), st(WH), [x, 0, 0], O3, [1, .167 * q, .087 * q]); } },
    snail(b) { E(b, st(0xd8b088), [.05, .07, 0], [.34, .07, .1]); L(b, st(0xd8b088), [.26, .1, 0], [.36, .24, 0], .065, .05); two(k => { L(b, st(0xd8b088), [.38, .27, k * .03], [.46, .4, k * .06], .014, .01, 6); E(b, st(BK), [.46, .41, k * .06], .018, O3, LO); }); for (let i = 0; i < 22; i++) { const a = i * .5, r = .2 * (1 - i / 26); E(b, st(i % 2 ? 0x9a5a2a : 0xb87438), [-.04 + r * .62 * Math.cos(a), .27 + r * .62 * Math.sin(a), .012 * i * .3], [.13 * (1 - i / 30), .13 * (1 - i / 30), .1], O3, LO); } },
    phyto(b) { for (let i = 0; i < 16; i++) { const a = i * 2.4, y = .8 * (rnd(i, 1) - .5), r = .45 * Math.sqrt(rnd(i, 2)), p = [r * Math.cos(a), y, r * Math.sin(a)], g = st([0x5fc04a, 0x3f9a5a, 0xa4cf3a][i % 3]); if (i % 4 === 0) { E(b, g, p, .075); for (let k = 0; k < 6; k++) { const w = k * 1.05; N(b, g, p, [Math.cos(w), Math.sin(w), .3 * (k % 2)], .014, .15, 5); } } else if (i % 4 === 1) b.add(new T.CylinderGeometry(.07, .07, .03, 18), g, p, [i, i * 2, 0]); else if (i % 4 === 2) E(b, g, p, [.13, .03, .03], [0, i, i * .7]); else for (let k = 0; k < 4; k++) E(b, g, [p[0] + k * .055, p[1] + .02 * Math.sin(k * 2), p[2]], .034, O3, LO); } },
    zoo(b) { for (const [x, y, z, s, a] of [[-.22, .16, 0, 1, .3], [.24, .02, .1, .85, -.4], [-.05, -.27, .05, .75, 1]]) { const R = (u, v) => [x + s * (u * Math.cos(a) - v * Math.sin(a)), y + s * (u * Math.sin(a) + v * Math.cos(a)), z]; E(b, st(0xf0a868), R(0, 0), [.13 * s, .17 * s, .08 * s], [0, 0, a]); E(b, st(0xd0683a), R(-.02, -.02), [.05 * s, .1 * s, .083 * s], [0, 0, a]); E(b, st(BK), [R(.07, .12)[0], R(.07, .12)[1], z + .05 * s], .03 * s, O3, LO); N(b, st(0xf0a868), R(-.03, -.15), [Math.sin(a) - .2, -Math.cos(a), 0], .025 * s, .15 * s, 6); two(k => { const q = R(.05, .1), e = R(.2, .22 + .05 * k); L(b, st(0xf8d0a0), [q[0], q[1], z + .04 * k], [e[0], e[1], z + .09 * k], .012 * s, .006 * s, 5); }); } },
    mushroom(b, c = 0xc8643a) { for (const [x, z, s] of [[0, 0, 1], [.24, .1, .62], [-.2, .13, .5]]) { b.add(K.lathe([[0, 0], [.07, 0], [.055, .2], [.05, .42], [0, .42]].map(p => [p[0] * s, p[1] * s]), 18), st(0xf0e6d0), [x, 0, z]).add(K.lathe([[0, .37], [.2, .36], [.225, .4], [.17, .5], [.08, .56], [0, .575]].map(p => [p[0] * s, p[1] * s]), 26), st(c), [x, 0, z]); for (let i = 0; i < 6; i++) { const a = i * 1.05 + x * 9; E(b, st(0xf8f0e0), [x + .14 * s * Math.cos(a), .507 * s, z + .14 * s * Math.sin(a)], [.024 * s, .012 * s, .024 * s], O3, LO); } } },
    germs(b, n = 16) { for (let i = 0; i < n; i++) { const a = i * 2.4, r = .42 * Math.sqrt((i + .5) / n), t = i * 1.7, p = [r * Math.cos(a), .08 + .12 * (i % 3), r * Math.sin(a)], m = st([0xb878d8, 0xe08ab0, 0x7a9ae0][i % 3]); if (i % 3 === 2) E(b, m, p, .055, O3, LO); else L(b, m, [p[0] - .06 * Math.cos(t), p[1], p[2] - .06 * Math.sin(t)], [p[0] + .06 * Math.cos(t), p[1] + .02, p[2] + .06 * Math.sin(t)], .036); } },
    stone(b, c = 0x8d9296) { b.add(new T.DodecahedronGeometry(.3, 1), flat(c), [0, .2, 0], [.3, .5, .2], [1.2, .7, .9]).add(new T.DodecahedronGeometry(.13, 1), flat(LAB.mix(c, 0x3a3e44, .3)), [.36, .09, .12], [1, .5, .2], [1.2, .7, 1]); },
    /* waste */
    peel(b, c = 0xf0c830) { for (let i = 0; i < 4; i++) { const a = i * HP + .4, C = Math.cos(a), Q = Math.sin(a), P = [[0, .4, 0], [.13 * C, .34, .13 * Q], [.27 * C, .14, .27 * Q], [.42 * C, .03, .42 * Q], [.52 * C, .05, .52 * Q]]; b.add(K.tube(P, .05, 24, 8, false, .5), st(c), O3, O3); b.add(K.tube(P.map(p => [p[0] * .96, p[1] - .035, p[2] * .96]), .04, 20, 8, false, .5), st(0xf6eccc), O3); E(b, st(0x5a4418), P[4], .042, O3, LO); } L(b, st(0x8a7a2a), [0, .4, 0], [.03, .54, 0], .05, .04); },
    paper(b, c = 0xe9e6da) { const P = []; for (let i = 0; i <= 8; i++) P.push([-.4 + i * .1, .05 + .06 * Math.sin(i * .9)]); for (let i = 8; i >= 0; i--) P.push([-.4 + i * .1, .03 + .06 * Math.sin(i * .9)]); b.add(K.extrude(P, .62, .002), mt(c), O3); for (let i = 0; i < 6; i++) b.add(K.box(.018, .004, .5), mt(0x60656a), [-.33 + i * .13, .056 + .06 * Math.sin((.7 + i * 1.3) * .9), 0], [0, 0, .06 * Math.cos((.7 + i * 1.3) * .9) * 9 * .1]); },
    cloth(b, c = 0x4a86c0) { for (let i = 0; i < 3; i++) b.add(K.rbox(.74 - i * .05, .075, .54 - i * .04, .035), M.cloth(i % 2 ? LAB.mix(c, 0xffffff, .25) : c), [0, .045 + i * .07, 0], [0, .08 * i, 0]); for (const z of [-.12, .12]) b.add(K.rbox(.66, .004, .03, .002, 1), mt(WH), [0, .226, z], [0, .16, 0]); },
    bag(b, c = 0xbfe0f2) { const m = K.once('bagmat' + c, () => new T.MeshPhysicalMaterial({ color: c, roughness: .3, clearcoat: 1, side: T.DoubleSide })), h = new T.Shape(); h.moveTo(-.2, .02); h.quadraticCurveTo(0, -.02, .2, .02); h.lineTo(.23, .34); h.quadraticCurveTo(.21, .44, .19, .58); h.lineTo(.11, .58); h.quadraticCurveTo(.1, .4, 0, .39); h.quadraticCurveTo(-.1, .4, -.11, .58); h.lineTo(-.19, .58); h.quadraticCurveTo(-.21, .44, -.23, .34); h.closePath(); b.add(new T.ExtrudeGeometry(h, { depth: .1, bevelEnabled: true, bevelSize: .025, bevelThickness: .05, bevelSegments: 5, curveSegments: 10 }), m, [0, .03, -.05]); for (const y of [.15, .27]) b.add(new T.BoxGeometry(.34, .035, .008), st(0xd83a3a), [0, y, .1]); },
    can(b, c = 0xd03a34) { b.add(K.cyl(.19, .19, .5, 36), M.metal(c, .3), [0, .29, 0]).add(K.lathe([[0, 0], [.13, 0], [.17, .02], [.19, .05], [.19, .055]], 36), M.steel(), O3).add(K.lathe([[.19, .53], [.19, .54], [.155, .585], [.15, .57], [0, .57]], 36), M.steel(), O3).add(K.rbox(.1, .008, .05, .004), M.steel(), [.03, .578, 0]).add(K.cyl(.1915, .1915, .12, 36), st(WH), [0, .3, 0]); },
    bottle(b, c = 0x9ad4ee) { b.add(K.lathe([[0, 0], [.14, 0], [.17, .03], [.16, .16], [.17, .3], [.16, .44], [.1, .58], [.055, .64], [.055, .7], [0, .7]], 30), M.shell(c), O3).add(K.cyl(.168, .168, .15, 30), st(0x2a6ab0), [0, .33, 0]).add(K.cyl(.066, .066, .08, 24), st(0x2f6fd0), [0, .72, 0]); },
    battery(b) { for (const [z, a] of [[-.13, 0], [.15, .5]]) { const u = [Math.cos(a), 0, -Math.sin(a)]; b.add(K.cyl(.11, .11, .44, 26), st(0x1e2226), [0, .11, z], [0, a, HP]).add(K.cyl(.112, .112, .14, 26), M.metal(0xd08a2a, .3), [u[0] * -.16, .11, z + u[2] * -.16], [0, a, HP]).add(K.cyl(.04, .04, .05, 16), M.steel(), [u[0] * -.24, .11, z + u[2] * -.24], [0, a, HP]); } },
    bulb(b) { b.add(K.lathe([[0, 0], [.07, 0], [.085, .03], [.085, .16], [.12, .2], [.12, .27], [0, .27]], 28), st(0xe8e8e4), O3); for (const x of [-.07, 0, .07]) b.add(K.tube([[x, .26, .04], [x, .56, .04], [x, .6, 0], [x, .56, -.04], [x, .26, -.04]], .024, 30, 8, false, .5), st(0xfbfbf6), O3); b.add(K.cyl(.06, .06, .08, 20), M.brass(), [0, -.0, 0]); },
    medicine(b) { b.add(K.rbox(.62, .03, .34, .012), M.metal(0xc6d0d8, .35), [0, .03, 0]); for (let i = 0; i < 8; i++) E(b, st(i % 3 === 1 ? 0x9aa6ae : 0xe2506a), [-.22 + .147 * (i % 4), .05, i < 4 ? -.075 : .075], [.05, .03, .05]); },
    veg(b) { b.add(K.lathe([[0, 0], [.035, .06], [.09, .3], [.1, .4], [.06, .44], [0, .44]], 22), st(0xf07a24), [-.22, .1, .12], [0, .5, -HP]).add(new T.IcosahedronGeometry(.17, 1), flat(0x7ab84a), [.12, .15, -.12]); for (let i = 0; i < 4; i++) N(b, flat(0x3f8a34), [-.2, .1, .13], [-1, .3 + .3 * i, .4 - .3 * i], .025, .2, 5); E(b, st(0xd83a2e), [.3, .11, .14], [.12, .1, .12]); },
    glassjar(b) { b.add(K.lathe([[0, 0], [.18, 0], [.2, .03], [.2, .36], [.15, .42], [.15, .48], [0, .48]], 30), M.shell(0x8fd0b0), O3).add(K.cyl(.165, .165, .07, 30), M.brass(), [0, .5, 0]); },
    paint(b) { b.add(K.cyl(.22, .22, .38, 32), M.metal(0xb8c0c6, .35), [0, .19, 0]).add(K.cyl(.223, .223, .22, 32), st(0x3a6ab8), [0, .19, 0]).add(K.cyl(.2, .2, .02, 32), st(0xd83a3a), [0, .385, 0]).add(new T.TorusGeometry(.22, .012, 8, 36).rotateX(HP), M.steel(), [0, .385, 0]).add(new T.TorusGeometry(.22, .008, 8, 30, Math.PI), M.steel(), [0, .36, 0]); },
    box(b) { b.add(K.rbox(.6, .34, .42, .01), mt(0xb98a55), [0, .17, 0]).add(K.box(.602, .012, .06), st(0xd8b878), [0, .338, 0]).add(K.box(.3, .008, .2), mt(0xa87a48), [-.3, .39, 0], [0, 0, .7]).add(K.box(.3, .008, .2), mt(0xa87a48), [.3, .39, 0], [0, 0, -.7]); },
    /* cups */
    kulhad(b) { b.add(K.lathe([[0, 0], [.2, 0], [.23, .05], [.3, .42], [.33, .5], [.31, .52], [.28, .48], [.2, .06], [0, .06]], 34), mt(0xc06a3c), O3); for (const y of [.18, .32]) b.add(new T.TorusGeometry(.22 + y * .19, .008, 6, 34).rotateX(HP), mt(0x9a4e28), [0, y, 0]); },
    papercup(b) { b.add(K.lathe([[0, .02], [.2, .02], [.2, 0], [.21, 0], [.3, .56], [.32, .57], [.3, .59], [.28, .56], [.2, .05], [0, .05]], 34), mt(0xf2efe6), O3).add(new T.CylinderGeometry(.285, .245, .2, 34, 1, true), mt(0x3a7ab0), [0, .3, 0]); },
    plasticcup(b) { b.add(K.lathe([[0, 0], [.19, 0], [.29, .52], [.315, .53], [.29, .54], [.27, .52], [.18, .02], [0, .02]], 34), M.shell(0xf0f4f8), O3); for (let i = 1; i < 5; i++) b.add(new T.TorusGeometry(.19 + i * .1 * .19, .007, 6, 34).rotateX(HP), M.shell(0xd4dde6), [0, i * .1, 0]); },
    steelcup(b) { b.add(K.lathe([[0, 0], [.2, 0], [.22, .03], [.26, .52], [.285, .55], [.27, .56], [.24, .52], [.2, .05], [0, .05]], 36), M.steel(), O3); },
    sack(b, c = 0xc8a870) { E(b, M.cloth(c), [0, .3, 0], [.24, .32, .17]); b.add(K.rbox(.4, .46, .28, .09, 3), M.cloth(c), [0, .24, 0]); N(b, M.cloth(c), [0, .52, 0], [0, 1, 0], .12, .14); b.add(new T.TorusGeometry(.06, .014, 8, 20).rotateX(HP), mt(0x7a5a30), [0, .58, 0]); }
  };
  const C = {};
  LAB.eco = (root, name, pos = O3, size = 1, turn = 0, ...o) => { const k = [name, ...o].join(); if (!C[k]) { const b = new K.Batch(), g = new T.Group(); X[name](b, ...o); b.build(g); C[k] = g; } const g = C[k].clone(); g.position.set(...pos); g.scale.setScalar(size); g.rotation.y = turn; root.add(g); return g; };
  /* The same model many times in one place: put([[x, y, z, size, turn]]) */
  LAB.herd = (root, name, n, ...o) => { const src = LAB.eco(new T.Group(), name, O3, 1, 0, ...o), I = src.children.map(m => { const q = new T.InstancedMesh(m.geometry, m.material, n); q.castShadow = true; q.receiveShadow = true; q.frustumCulled = false; q.count = 0; root.add(q); return q; }), d = new T.Object3D(); return { put(P) { const c = Math.min(n, P.length); for (let i = 0; i < c; i++) { const p = P[i]; d.position.set(p[0], p[1], p[2]); d.scale.setScalar(p[3] === undefined ? 1 : p[3]); d.rotation.set(p[5] || 0, p[4] || 0, p[6] || 0); d.updateMatrix(); I.forEach(q => q.setMatrixAt(i, d.matrix)); } I.forEach(q => { q.count = c; q.instanceMatrix.needsUpdate = true; }); } }; };
  /* Round piece of ground for the dark stage */
  LAB.turf = (b, x, z, r, h = .03, c = 0x5c9a3c, y = 0) => b.add(K.cyl(r, r * .97, h, 48), M.matte(0x6a4a30), [x, y + h / 2, z]).add(K.cyl(r * 1.005, r * 1.005, .012, 48), M.matte(c), [x, y + h + .002, z]);
  /* Name plate that faces the viewer */
  LAB.plate = (root, text, pos, w = .16, c = '#0d2b45', h = w * .27) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: K.canvasTex(512, Math.round(512 * h / w), (g, W, H) => { g.fillStyle = c; g.fillRect(0, 0, W, H); g.strokeStyle = '#8fc7e8'; g.lineWidth = 5; g.strokeRect(3, 3, W - 6, H - 6); g.fillStyle = '#fff'; g.textAlign = 'center'; let s = H * .62; g.font = `700 ${s}px system-ui,sans-serif`; const q = g.measureText(text).width; if (q > W * .9) { s *= W * .9 / q; g.font = `700 ${s}px system-ui,sans-serif`; } g.fillText(text, W / 2, H / 2 + s * .35); }) })); m.position.set(...pos); root.add(m); return m; };
  /* Arrow with a dark outline, easy to see in daylight and in the dark: put(from, to) */
  LAB.arrow = (root, L, r = .008, c = 0xffd21e, edge = 0x3a1c04) => { const g = new T.Group(), hd = r * 5, e = r * .55, m = new T.MeshBasicMaterial({ color: c }), o = new T.MeshBasicMaterial({ color: edge, side: T.BackSide }), A = (geo, mat, y) => { const q = K.mesh(geo, mat, [0, y, 0], null, false); q.receiveShadow = false; g.add(q); }; A(K.cyl(r, r, L - hd, 14), m, (L - hd) / 2); A(K.cyl(r + e, r + e, L - hd + 2 * e, 14), o, (L - hd) / 2); A(new T.ConeGeometry(r * 2.5, hd, 20), m, L - hd / 2); A(new T.ConeGeometry(r * 2.5 + 2.2 * e, hd + 4 * e, 20), o, L - hd / 2 + e * .7); root.add(g); const d = new T.Vector3(); g.put = (p, q) => { g.position.set(...p); g.quaternion.setFromUnitVectors(Y, d.set(q[0] - p[0], q[1] - p[1], q[2] - p[2]).normalize()); }; return g; };
  /* Glass tank with an open top. The inside is w × h × d, the bottom stands on y */
  LAB.tank = (root, b, w, h, d, x = 0, y = 0, z = 0) => { const gm = new T.MeshPhysicalMaterial({ color: 0xcfeaf6, transparent: true, opacity: .05, roughness: .04, clearcoat: .4, envMapIntensity: .5, depthWrite: false, side: T.DoubleSide }), fr = M.shell(0x3a4a58), A = (W, H, D, p) => { const m = K.mesh(K.box(W, H, D), gm, p, null, false); m.renderOrder = 7; root.add(m); }; A(w, h, .006, [x, y + h / 2, z + d / 2]); A(w, h, .006, [x, y + h / 2, z - d / 2]); A(.006, h, d, [x - w / 2, y + h / 2, z]); A(.006, h, d, [x + w / 2, y + h / 2, z]); for (const Y0 of [y + .006, y + h]) { two(k => b.add(K.rbox(w + .02, .014, .014, .004), fr, [x, Y0, z + k * d / 2]).add(K.rbox(.014, .014, d + .02, .004), fr, [x + k * w / 2, Y0, z])); } two(k => two(j => b.add(K.rbox(.01, h, .01, .003), fr, [x + k * w / 2, y + h / 2, z + j * d / 2]))); const wm = new T.MeshPhysicalMaterial({ color: 0x4aa8d8, transparent: true, opacity: .2, roughness: .05, depthWrite: false }), wa = K.mesh(K.box(w - .01, 1, d - .01), wm, [x, y, z], null, false); wa.renderOrder = 5; root.add(wa); return { water: wm, level(v) { const q = Math.max(.001, v * h); wa.visible = v > .005; wa.scale.y = q; wa.position.y = y + .008 + q / 2; } }; };
  /* Waste bin with a swinging lid: open(0..1) */
  LAB.bin = (root, b, x, z, c, text, w = .26, h = .34) => { b.add(K.loft ? K.rbox(w, h, w * .86, .025) : K.rbox(w, h, w * .86, .025), M.satin(c), [x, h / 2 + .012, z]).add(K.rbox(w + .024, .03, w * .86 + .024, .012), M.satin(LAB.mix(c, 0x000000, .35)), [x, h + .006, z]); two(k => b.add(K.cyl(.024, .024, .03, 20).rotateZ(HP), M.rubber(), [x + k * w * .36, .024, z - w * .36])); LAB.plate(root, text, [x, h * .56, z + w * .43 + .003], w * .82, LAB.css(LAB.mix(c, 0x000000, .55)), w * .34); const p = new T.Group(); p.add(K.mesh(K.rbox(w + .03, .026, w * .86 + .03, .012), M.satin(LAB.mix(c, 0xffffff, .12)), [0, .013, (w * .86 + .03) / 2]), K.mesh(K.rbox(.08, .018, .02, .006), M.satin(0x20262c), [0, .034, w * .8])); p.position.set(x, h + .02, z - (w * .86 + .03) / 2); root.add(p); return { open: u => { p.rotation.x = -1.7 * u; }, top: h + .02 }; };
  /* Group of people, simple figures in clothes of many colours: put([[x, y, z, size, turn]]) */
  LAB.people = (root, n) => { const mk = (g, m) => { const q = new T.InstancedMesh(g, m, n); q.castShadow = true; q.receiveShadow = true; q.frustumCulled = false; root.add(q); return q; }, std = c => new T.MeshStandardMaterial({ color: c, roughness: .75 }), body = mk(K.lathe([[0, 0], [.17, 0], [.16, .1], [.12, .42], [.17, .66], [.16, .76], [.06, .82], [0, .82]], 18), std(0xffffff)), head = mk(new T.SphereGeometry(.115, 16, 12).scale(.95, 1.1, 1).translate(0, .95, 0), std(0xffffff)), hair = mk(new T.SphereGeometry(.124, 16, 10, 0, 6.3, 0, 1.45).scale(1, 1.08, 1.04).translate(-.018, .965, 0), std(0x1c1210)), CC = [0xd8483a, 0x2f7ac0, 0xe8a828, 0x3f9a5a, 0xf0e8d8, 0x8a4ab0, 0xe07aa0, 0x2a9a9a], SK = [0x8a5a3a, 0xa8714a, 0xc08a5e], c = new T.Color(); for (let i = 0; i < n; i++) { body.setColorAt(i, c.setHex(CC[(i * 5 + (i >> 3)) % 8])); head.setColorAt(i, c.setHex(SK[(i * 7) % 3])); } body.count = head.count = hair.count = 0; const d = new T.Object3D(); return { put(P) { const k = Math.min(n, P.length); for (let i = 0; i < k; i++) { d.position.set(P[i][0], P[i][1], P[i][2]); d.scale.setScalar(P[i][3] || 1); d.rotation.y = P[i][4] === undefined ? -HP : P[i][4]; d.updateMatrix(); for (const q of [body, head, hair]) q.setMatrixAt(i, d.matrix); } for (const q of [body, head, hair]) { q.count = k; q.instanceMatrix.needsUpdate = true; } } }; };
  /* Solve a small model step by step. f(state, day) → rates. Returns states at every step */
  LAB.solve = (x0, f, days, dt = .05) => { const R = [x0.slice()]; let x = x0.slice(); for (let i = 1; i * dt <= days + 1e-9; i++) { const a = f(x, i * dt), y = x.map((v, k) => Math.max(0, v + a[k] * dt / 2)), c = f(y, i * dt + dt / 2); x = x.map((v, k) => Math.max(0, v + c[k] * dt)); R.push(x); } return { at: d => R[Math.max(0, Math.min(R.length - 1, Math.round(d / dt)))], line: (k, to, n = 60) => { const O = []; for (let i = 0; i <= n; i++) { const d = to * i / n; O.push([d, R[Math.min(R.length - 1, Math.round(d / dt))][k]]); } return O; } }; };
  LAB.eco.names = Object.keys(X);
})();

/* ===== models/thermometers and the health room ===== */
/* Chapter 7 (30701-30706), load with uses: ['therm'].
   LAB.th.glass(root, o)   liquid thermometer, upright, origin = lower end of the bulb, scale faces the viewer (+z).
                           o = { lo, hi: numbers at the ends, h: height in m, w: width of the plate, step: small mark, mid: middle mark, num: a number every ..., c0: height where the marks start (part of h), unit, kink: true (clinical), plate: false (bare tube with marks) }
                           → { g, put(T) liquid at T (stays inside the tube), T, y(T) height of a mark above the origin, at(y) temperature of a height }
   LAB.th.zoom(screen, key, o)  close-up of the scale on a K.screen: o = { T, lo, hi, step, mid, num, span: degrees in the picture, title, eye: shift of the reading by a wrong eye, ask: text instead of the scale }. Never writes the reading itself.
   LAB.th.stick(root, size)     digital clinical thermometer lying along x, tip at the origin, body to the right → { g, put(text, on, colour) }
   LAB.th.gun(root, size)       infrared thermometer, front end at the origin, looks to -x, display on its back towards the viewer → { g, put(text, on), beam(length | 0) }
   LAB.th.C(v, d = 0) = '37.0 °C' · LAB.onZ(p, z0) finger on the upright plane z = z0 · place 'care' = health room of a school, table top y = 0 */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, F = 'system-ui,sans-serif', H = LAB.th = {};
  const near = (v, s) => Math.abs(v / s - Math.round(v / s)) < 1e-4, basic = o => new T.MeshBasicMaterial(Object.assign({ toneMapped: false }, o));
  H.C = (v, d = 0) => LAB.num(v, d) + ' °C';
  LAB.onZ = LAB.onZ || ((p, z0) => { const c = LAB.engine.controls.object.position, u = (z0 - c.z) / ((p.z - c.z) || 1e-6); return { x: c.x + (p.x - c.x) * u, y: c.y + (p.y - c.y) * u, z: z0 }; });
  const RED = () => K.once('thRed', () => basic({ color: 0xe01830 })), GLASS = () => K.once('thGlass', () => new T.MeshPhysicalMaterial({ color: 0xeaf6ff, transparent: true, opacity: .16, roughness: .08, depthWrite: false }));
  H.glass = (root, o) => {
    const g = new T.Group(), h = o.h || .5, w = o.w || h * .2, r = h * (o.kink ? .017 : .015), c0 = (o.c0 || .17) * h, c1 = .95 * h, lo = o.lo, hi = o.hi, y = t => c0 + (t - lo) / (hi - lo) * (c1 - c0), bare = o.plate === false;
    /* Marks run to the right of the tube, numbers stand beside them */
    const W = bare ? r * 9 : w, px = 1500 / h, face = K.mesh(new T.PlaneGeometry(W, h * .98), basic({ transparent: true, map: K.canvasTex(Math.round(W * px), Math.round(h * .98 * px), (c, CW, CH) => {
      const Y = t => CH - (y(t) - h * .01) * px, X = CW / 2 + r * 1.15 * px, n = Math.round((hi - lo) / o.step), gap = (Y(lo) - Y(hi)) / n, ns = (o.num || o.mid) / o.step * gap, L = CW - X; c.clearRect(0, 0, CW, CH);
      if (!bare) { c.fillStyle = '#fdfdf8'; c.beginPath(); const q = CW * .16; c.moveTo(q, 0); c.arcTo(CW, 0, CW, CH, q); c.arcTo(CW, CH, 0, CH, q); c.arcTo(0, CH, 0, 0, q); c.arcTo(0, 0, CW, 0, q); c.fill(); }
      c.fillStyle = '#10202e'; for (let i = 0; i <= n; i++) { const t = lo + i * o.step, big = near(t, o.num || o.mid), m = near(t, o.mid), th = Math.min(gap * .42, h * px * .006); c.fillRect(X, Y(t) - th / 2 * (big ? 1.5 : 1), L * (big ? .42 : m ? .32 : .2), th * (big ? 1.5 : 1)); if (big) { const s = String(Math.round(t * 10) / 10).replace('-', '−'), fs = Math.min(ns * .8, L * .52 / Math.max(1.35, s.length * .6), h * px * .06); c.font = `800 ${fs}px ${F}`; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(s, CW - L * .03, Y(t)); } }
      c.font = `800 ${Math.min(CW * .2, h * px * .05)}px ${F}`; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(o.unit || '°C', CW * .06, Y(hi) + h * px * .012); }) }), [0, h * .5, bare ? r * .2 : -r * .7], null, false);
    if (!bare) g.add(K.mesh(K.rbox(w * 1.04, h, h * .012, h * .005), M.satin(o.col || 0x2468b8), [0, h * .5, -r * .7 - h * .0075]));
    const bulb = K.mesh(new T.SphereGeometry(r * 1.35, 24, 16), RED(), [0, r * 1.35, r * .3]), col = K.mesh(new T.CylinderGeometry(r * .52, r * .52, 1, 16), RED(), [0, 0, r * .3]), tube = K.mesh(new T.CylinderGeometry(r, r, h - r * 2.4, 24), GLASS(), [0, h / 2 + r * 1.2, r * .3]), top = K.mesh(new T.SphereGeometry(r, 20, 12), GLASS(), [0, h, r * .3]); col.castShadow = tube.castShadow = top.castShadow = false; if (o.kink) { bulb.scale.set(.75, 1.7, .75); bulb.position.y = r * 2; g.add(K.mesh(new T.TorusGeometry(r * .7, r * .25, 10, 20), M.steel(), [0, c0 - r * 1.6, r * .3], null, null)); g.children[g.children.length - 1].rotation.x = HP; } g.add(face, bulb, col, tube, top); root.add(g);
    const y0 = r * 1.3, me = { g, y, T: lo, at: v => lo + (v - c0) / (c1 - c0) * (hi - lo), put(t) { me.T = t; const L = Math.max(r, Math.min(h * .985, y(t)) - y0); col.scale.y = L; col.position.y = y0 + L / 2; } }; me.put(lo); return me;
  };
  H.zoom = (mon, key, o) => mon.set(key, (g, W, HH) => {
    const ty = o.title ? HH * .15 : 0, B = HH - ty, my = ty + B / 2, s = o.span || 10, Y = t => my - (t - o.T) / s * B, tx = W * .3, tw = W * .13, X = tx + tw / 2; g.fillStyle = '#fdfdf8'; g.fillRect(0, 0, W, HH);
    if (o.ask) { g.fillStyle = '#0d2b45'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${Math.min(HH * .13, W * 1.6 / o.ask.length)}px ${F}`; g.fillText(o.ask, W / 2, my); }
    else { g.fillStyle = '#d5e4ee'; g.fillRect(tx - tw / 2, 0, tw, HH); g.fillStyle = '#e01830'; const top = Y(o.T + (o.eye || 0)); g.fillRect(tx - tw * .3, top, tw * .6, HH); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(tx - tw * .2, top, tw * .1, HH);
      const gap = o.step / s * B; g.textAlign = 'left'; g.textBaseline = 'middle'; for (let i = Math.floor((o.T - s) / o.step); i <= (o.T + s) / o.step; i++) { const t = i * o.step; if (t < o.lo - 1e-6 || t > o.hi + 1e-6) continue; const big = near(t, o.num || o.mid), m = near(t, o.mid), th = Math.max(2, Math.min(gap * .22, HH * .014)) * (big ? 1.5 : 1); g.fillStyle = '#10202e'; g.fillRect(X, Y(t) - th / 2, W * (big ? .26 : m ? .2 : .12), th); if (big) { const q = String(Math.round(t * 10) / 10).replace('-', '−'); g.font = `800 ${Math.min(HH * .15, W * .27 / Math.max(1.4, q.length * .58))}px ${F}`; g.fillText(q, X + W * .29, Y(t)); } } }
    if (ty) { g.fillStyle = '#0d2b45'; g.fillRect(0, 0, W, ty); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${Math.min(ty * .68, W * 1.7 / o.title.length)}px ${F}`; g.fillText(o.title, W / 2, ty * .54); }
  });
  const lcd = (s, t, on, col) => s.set([t, on, col].join(), (g, W, h) => { g.fillStyle = on ? col || '#cfe3c0' : '#8d9a88'; g.fillRect(0, 0, W, h); if (!on) return; g.fillStyle = '#10180c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${Math.min(h * .84, W / Math.max(2.4, String(t).length * .6))}px ui-monospace,monospace`; g.fillText(t, W / 2, h * .55); });
  H.stick = (root, L = .3) => {
    const g = new T.Group(), r = L * .022, w = M.satin(0xf4f7fa), b = M.satin(0x2f7fd8), z = new T.Group(); root.add(g); g.add(z);
    z.add(K.mesh(new T.CylinderGeometry(r * .8, r * .8, L * .07, 20).rotateZ(HP), M.steel(), [L * .035, 0, 0]), K.mesh(new T.SphereGeometry(r * .8, 18, 12), M.steel(), [0, 0, 0]), K.mesh(new T.CylinderGeometry(r * 2.1, r, L * .34, 24).rotateZ(HP), w, [L * .23, 0, 0]), K.mesh(K.rbox(L * .56, L * .15, L * .075, L * .03), w, [L * .68, 0, 0]), K.mesh(K.rbox(L * .05, L * .152, L * .077, L * .02), b, [L * .935, 0, 0]), K.mesh(new T.CylinderGeometry(L * .033, L * .033, L * .02, 24).rotateX(HP), b, [L * .855, 0, L * .04]));
    const s = K.screen(L * .32, L * .098, 420); s.position.set(L * .635, 0, L * .0385); z.add(s); lcd(s, '', false); return { g, screen: s, put: (t, on = true, c) => lcd(s, t, on, c) };
  };
  H.gun = (root, L = .22) => {
    const g = new T.Group(), w = M.satin(0xf4f7fa), b = M.satin(0x2f7fd8), d = M.black(); root.add(g);
    g.add(K.mesh(new T.CylinderGeometry(L * .13, L * .15, L * .12, 28).rotateZ(HP), d, [L * .06, 0, 0]), K.mesh(K.rbox(L * .78, L * .34, L * .26, L * .08), w, [L * .5, 0, 0]), K.mesh(K.rbox(L * .26, L * .72, L * .2, L * .07), b, [L * .66, -L * .42, 0], [0, 0, .16]), K.mesh(K.rbox(L * .06, L * .15, L * .1, L * .02), d, [L * .47, -L * .26, 0], [0, 0, .16]));
    const s = K.screen(L * .5, L * .2, 420), beam = K.mesh(new T.CylinderGeometry(1, .6, 1, 24, 1, true).rotateZ(HP), basic({ color: 0xff5a4a, transparent: true, opacity: .32, side: T.DoubleSide, depthWrite: false }), null, null, false); s.position.set(L * .54, L * .02, L * .1315); g.add(s, beam); beam.visible = false; lcd(s, '', false);
    return { g, screen: s, put: (t, on = true, c) => lcd(s, t, on, c), beam(l) { beam.visible = l > 0; if (l > 0) { beam.scale.set(l, L * .1 + l * .06, L * .1 + l * .06); beam.position.x = -l / 2; } } };
  };
  /* ---------- health room of a school ---------- */
  const old = LAB.where; LAB.where = (name, span, ...a) => name === 'care' ? (LAB.bright = true, care(span)) : old(name, span, ...a);
  const std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .85, metalness: 0, envMapIntensity: .3 }, o));
  function care(span) {
    const S = LAB.engine.stage(span), g = new T.Group(), b = new K.Batch(), root = S.root; root.add(g); S.scene.background = new T.Color(0xcfe3e6);
    S.scene.traverse(q => { if (q.isHemisphereLight) { q.color.setHex(0xf4fbff); q.groundColor.setHex(0x8a8272); q.intensity = .55; } if (q.isDirectionalLight) { if (q.castShadow) { q.color.setHex(0xfff3dc); q.intensity = 1.25; } else q.intensity = .22; } });
    /* Table in front, floor, wall in two colours */
    const wood = K.canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#b98a5a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { c.fillStyle = ['#b98a5a', '#b28252', '#c09262', '#b48656', '#bc8e5e'][i]; c.fillRect(0, i * h / 5, w, h / 5); c.fillStyle = 'rgba(80,50,20,.45)'; c.fillRect(0, i * h / 5, w, 2.5); } for (let i = 0; i < 160; i++) { c.fillStyle = `rgba(90,55,25,${.05 + .08 * LAB.rnd(i, 3)})`; c.fillRect(LAB.rnd(i, 1) * w, LAB.rnd(i, 2) * h, 60 + 200 * LAB.rnd(i, 4), 1.5); } });
    const top = K.mesh(K.rbox(2.5, .05, 1.15, .012), std(0xffffff, { map: wood, roughness: .6 }), [0, -.026, .06]); top.receiveShadow = true; root.add(top); const wall = K.mesh(new T.PlaneGeometry(9, 3.4), std(0xe9f1ee), [0, 1, -1.75], null, false), low = K.mesh(new T.PlaneGeometry(9, 1.15), std(0x8fc3bd), [0, -.32, -1.745], null, false), floor = K.mesh(new T.PlaneGeometry(9, 5).rotateX(-HP), std(0xb9b2a2), [0, -.88, .2], null, false); wall.receiveShadow = floor.receiveShadow = true; root.add(wall, low, floor); b.add(K.box(9, .035, .02), std(0x4f8f88), [0, .27, -1.735]);
    /* Window with a garden, notice board, bed with a green cover, cupboard with a red cross-free first-aid sign */
    const view = K.canvasTex(512, 400, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#7fc0ee'); q.addColorStop(1, '#e2f3fa'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = '#7fb45a'; c.fillRect(0, h * .72, w, h); for (let i = 0; i < 26; i++) { c.fillStyle = ['#4f8a38', '#5f9c44', '#3f7a30'][i % 3]; c.beginPath(); c.arc(LAB.rnd(i, 1) * w, h * (.5 + .2 * LAB.rnd(i, 2)), 22 + 26 * LAB.rnd(i, 3), 0, 7); c.fill(); } }); root.add(K.mesh(new T.PlaneGeometry(.86, .66), basic({ map: view }), [-1.15, .78, -1.735], null, false)); const fr = std(0xffffff); for (const x of [-1.59, -1.15, -.71]) b.add(K.box(.03, .72, .03), fr, [x, .78, -1.72]); for (const y of [.44, 1.12]) b.add(K.box(.91, .03, .03), fr, [-1.15, y, -1.72]);
    const post = K.canvasTex(600, 460, (c, w, h) => { c.fillStyle = '#fffdf2'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f8a6a'; c.fillRect(0, 0, w, 86); c.fillStyle = '#fff'; c.font = `800 50px ${F}`; c.textAlign = 'center'; c.fillText('Health room', w / 2, 60); ['#e8a020', '#2f7fd8', '#d8342e'].forEach((q, i) => { c.fillStyle = q; c.beginPath(); c.arc(110, 160 + i * 105, 34, 0, 7); c.fill(); c.fillStyle = '#c8d2d0'; c.fillRect(180, 142 + i * 105, 330 - i * 40, 14); c.fillRect(180, 168 + i * 105, 250 - i * 20, 14); }); }); root.add(K.mesh(new T.PlaneGeometry(.62, .475), basic({ map: post }), [1.15, .86, -1.735], null, false)); b.add(K.box(.66, .515, .012), std(0x7a5a38), [1.15, .86, -1.743]);
    b.add(K.rbox(1.5, .16, .62, .04), std(0xf4f6f6), [.15, -.24, -1.38]).add(K.rbox(.98, .06, .64, .03), std(0x4fa88a), [.42, -.145, -1.38]).add(K.rbox(.32, .09, .44, .04), std(0xffffff), [-.42, -.13, -1.38]); for (const x of [-.6, .9]) b.add(K.box(.04, .66, .6), std(0x9fb0b8), [x, -.5, -1.38]);
    return { scene: S.scene, root, s0: { root }, g, b, S };
  }
})();

/* ===== models/healthy bodies: classroom, garden with a day, dog and hen ===== */
/* Lab 30706, load after 'stuff', 'eco' and 'therm'. Places 'school' (classroom, floor y = 0) and 'yard' (garden, ground y = 0; B.day(hour) sets sky and light).
   LAB.nb.flat(root, groups, material => material) joins many still models into few draw calls · LAB.nb.child(root, pos, size, o) = LAB.child3 for phones · LAB.nb.pet(root, 'dog' | 'hen' | 'goat') → group, looks to +x, about 1 long, stands on y = 0 */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, F = 'system-ui,sans-serif', O3 = [0, 0, 0], N = LAB.nb = {};
  const std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .9, metalness: 0, envMapIntensity: .3 }, o)), basic = o => new T.MeshBasicMaterial(Object.assign({ toneMapped: false }, o));
  N.flat = (root, list, swap = m => m) => { const b = new K.Batch(), g = new T.Group(); for (const q of list) { q.updateMatrixWorld(true); q.traverse(e => { if (e.isMesh) b.add(e.geometry.clone().applyMatrix4(e.matrixWorld), swap(e.material, q), O3, O3, [1, 1, 1], !e.castShadow); }); } b.build(g); root.add(g); return g; };
  /* The child of LAB.child3 with about a tenth of the triangles: same size, same options, same arms */
  const ball = (a, z) => K.once('nbBall' + a, () => new T.SphereGeometry(1, a, z)), sun = K.once('nbSun', () => new T.SphereGeometry(1, 7, 5));
  N.child = (root, pos, size = .5, o = {}) => {
    const g = new T.Group(), b = new K.Batch(), sk = M.skin(o.skin || 0xb07448), sh = new T.MeshStandardMaterial({ color: o.shirt || 0xf0b428, roughness: .9 }), lg = M.cloth(o.legs || 0x2f4a7a), hr = M.satin(0x18100c), wh = M.satin(0xf8f8f4), bk = M.satin(0x120c0a), one = [1, 1, 1], put = (geo, m, p, r, rot = O3, no = false) => b.add(geo, m, p, rot, r, no);
    for (const x of [-.055, .055]) { b.add(K.cyl(.036, .03, .36, 9), o.skirt ? sk : lg, [x, .2, 0]); b.add(K.rbox(.075, .05, .13, .024, 1), M.satin(0x3a2a22), [x, .026, .02]); }
    if (o.skirt) b.add(K.lathe([[0, .3], [.16, .28], [.165, .29], [.1, .5], [0, .5]], 18), lg, O3, O3, [1, 1, .75]); else b.add(K.rbox(.2, .12, .13, .05, 1), lg, [0, .4, 0]);
    b.add(new T.CylinderGeometry(.034, .038, .07, 10, 1, true), sk, [0, .715, 0]); put(ball(20, 14), sk, [0, .835, 0], [.105, .12, .105]); b.add(new T.SphereGeometry(.114, 20, 9, 0, Math.PI * 2, 0, 1.45), hr, [0, .845, -.008], [-.42, 0, 0], [1, 1.08, 1.02]); for (const x of [-.106, .106]) put(sun, sk, [x, .83, 0], [.018, .03, .02]);
    for (const x of [-.04, .04]) { put(ball(10, 7), wh, [x, .845, .093], [.02, .016, .012], O3, true); put(sun, bk, [x, .844, .103], [.009, .009, .009], O3, true); b.add(K.box(.034, .005, .004), hr, [x, .874, .1]); } put(sun, sk, [0, .82, .106], [.012, .016, .014]); b.add(new T.TorusGeometry(.03, .005, 4, 8, Math.PI), M.satin(0x8a2a2a), [0, .795, .094], [-.15, 0, Math.PI], one, true);
    if (o.long) for (const x of [-.1, .1]) b.add(K.tube([[x, .87, -.04], [x * 1.35, .76, -.02], [x * 1.25, .62, .02]], .026, 7, 7), hr).add(new T.TorusGeometry(.026, .01, 5, 9).rotateX(HP), M.satin(0xd83a4a), [x * 1.32, .7, 0], O3, one, true);
    b.build(g); g.add(K.mesh(K.lathe([[0, .38], [.1, .38], [.112, .42], [.118, .58], [.1, .66], [.045, .7], [0, .7]], 18).scale(1, 1, .72), sh)); g.shirt = sh;
    g.arm = [-1, 1].map(k => { const a = new T.Group(); a.add(K.mesh(K.cyl(.034, .03, .13, 9), sh, [0, -.05, 0]), K.mesh(K.cyl(.025, .021, .17, 9), sk, [0, -.185, 0]), K.mesh(ball(10, 7), sk, [0, -.285, 0])); a.children[2].scale.setScalar(.03); a.position.set(k * .118, .64, 0); a.rotation.z = k * .16; g.add(a); return a; });
    g.position.set(...pos); g.scale.setScalar(size); root.add(g); return g;
  };
  /* Height for touch.y when the picture shows sky: a finger above the horizon never meets the ground, so a plane high above is used there. LAB.onZ works with both. */
  const ray = new T.Raycaster(), at = new T.Vector2(); let px = 0, py = 0; for (const k of ['pointerdown', 'pointermove', 'pointerup']) window.addEventListener(k, e => { px = e.clientX; py = e.clientY; }, true);
  N.skyY = () => { const r = document.getElementById('gl').getBoundingClientRect(); at.set((px - r.left) / r.width * 2 - 1, 1 - (py - r.top) / r.height * 2); ray.setFromCamera(at, LAB.engine.controls.object); return ray.ray.direction.y > -.002 ? 40 : 0; };
  const old = LAB.where; LAB.where = (name, span, ...a) => name === 'school' ? (LAB.bright = true, school(span)) : name === 'yard' ? (LAB.bright = true, yard(span)) : old(name, span, ...a);
  const open = span => { const S = LAB.engine.stage(span), g = new T.Group(); S.root.add(g); return { scene: S.scene, root: S.root, s0: { root: S.root }, g, b: new K.Batch(), S }; };

  /* ---------- classroom ---------- */
  function school(span) {
    const B = open(span), { root, S, b } = B, Z = -1.05; S.scene.background = new T.Color(0xe6dcc4);
    S.scene.traverse(q => { if (q.isHemisphereLight) { q.color.setHex(0xfffaf0); q.groundColor.setHex(0x8a7a60); q.intensity = .55; } if (q.isDirectionalLight) { if (q.castShadow) { q.color.setHex(0xfff0d8); q.intensity = 1.2; } else q.intensity = .2; } });
    const floor = K.canvasTex(1024, 1024, (c, w, h) => { for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const v = Math.round(12 * rnd(i * 13 + j, 4)); c.fillStyle = (i + j) % 2 ? `rgb(${176 + v},${150 + v},${118 + v})` : `rgb(${192 + v},${168 + v},${136 + v})`; c.fillRect(i * w / 12, j * h / 12, w / 12 + 1, h / 12 + 1); } });
    const fl = K.mesh(new T.PlaneGeometry(5, 5).rotateX(-HP), std(0xffffff, { map: floor, roughness: .7 }), [0, -.002, .6], null, false); fl.receiveShadow = true; root.add(fl);
    const wall = K.mesh(new T.PlaneGeometry(9, 3), std(0xf0e6cc), [0, 1.5, Z], null, false), low = K.mesh(new T.PlaneGeometry(9, .42), std(0x4f8fae), [0, .21, Z + .003], null, false); wall.receiveShadow = low.receiveShadow = true; root.add(wall, low); b.add(K.box(9, .022, .02), std(0x2f6484), [0, .43, Z + .01]);
    const chalk = K.canvasTex(1100, 460, (c, w, h) => { c.fillStyle = '#1f4a38'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${.012 + .02 * rnd(i, 3)})`; c.fillRect(rnd(i, 1) * w, rnd(i, 2) * h, 200, 26); } c.fillStyle = '#f4f8ee'; c.textAlign = 'center'; c.font = `700 92px ${F}`; c.fillText('Class 6', w / 2, 120); c.font = `600 62px ${F}`; c.fillText('10 healthy children', w / 2, 230); c.fillStyle = '#ffe27a'; c.fillText('measured at 10 in the morning', w / 2, 330); });
    root.add(K.mesh(new T.PlaneGeometry(1.32, .55), std(0xffffff, { map: chalk, roughness: .95 }), [0, .84, Z + .014], null, false)); b.add(K.box(1.39, .62, .012), std(0x8a5a30), [0, .84, Z + .005]).add(K.box(1.39, .02, .05), std(0x8a5a30), [0, .53, Z + .03]);
    const view = K.canvasTex(400, 460, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#7fc0ee'); q.addColorStop(1, '#e4f3fa'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = '#7fb45a'; c.fillRect(0, h * .75, w, h); for (let i = 0; i < 20; i++) { c.fillStyle = ['#4f8a38', '#5f9c44', '#3f7a30'][i % 3]; c.beginPath(); c.arc(rnd(i, 1) * w, h * (.52 + .2 * rnd(i, 2)), 24 + 26 * rnd(i, 3), 0, 7); c.fill(); } }), wh = std(0xffffff);
    for (const x of [-1.25, 1.25]) { root.add(K.mesh(new T.PlaneGeometry(.6, .7), basic({ map: view }), [x, .88, Z + .008], null, false)); for (const u of [-.3, 0, .3]) b.add(K.box(.024, .74, .03), wh, [x + u, .88, Z + .02]); for (const y of [.52, .88, 1.24]) b.add(K.box(.64, .024, .03), wh, [x, y, Z + .02]); }
    return B;
  }

  /* ---------- garden with a whole day ---------- */
  function yard(span) {
    const B = open(span), { root, S, b } = B, fog = new T.Fog(0xb6d8ee, 8, 46); S.scene.fog = fog; S.scene.background = new T.Color(0xb6d8ee); let hemi, sun, back;
    S.scene.traverse(q => { if (q.isHemisphereLight) { hemi = q; q.color.setHex(0xcfe6ff); q.groundColor.setHex(0x6a6a48); } if (q.isDirectionalLight) { if (q.castShadow) sun = q; else back = q; } }); back.intensity = .16;
    const sky = K.canvasTex(512, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#2f86dc'); q.addColorStop(.5, '#b4dcf6'); q.addColorStop(1, '#b4dcf6'); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < 80; i++) { const x = rnd(i, 1) * w, y = h * (.33 + .1 * rnd(i, 2)), r = 6 + 12 * rnd(i, 3), p = c.createRadialGradient(x, y, 0, x, y, r); p.addColorStop(0, 'rgba(255,255,255,.4)'); p.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = p; c.fillRect(x - r, y - r, 2 * r, 2 * r); } });
    const dm = new T.MeshBasicMaterial({ map: sky, side: T.BackSide, fog: false, depthWrite: false }), dome = new T.Mesh(new T.SphereGeometry(60, 32, 20), dm); dome.renderOrder = -10; root.add(dome);
    root.add(LAB.land(-18, 18, -22, 5, 84, 60, () => -.01, (x, z) => { const n = LAB.noise.fbm(x * 1.6, z * 1.6); return n > .5 ? 0x5f9c3c : n > .42 ? 0x528c34 : 0x467e2e; }));
    const wd = std(0x8a6238); for (let i = -9; i <= 9; i++) b.add(K.rbox(.07, .26, .016, .006), wd, [i * .16, .13, -1.3]).add(new T.ConeGeometry(.042, .05, 4).rotateY(HP / 2), wd, [i * .16, .28, -1.3], O3, [1, 1, .3]); b.add(K.box(3.1, .022, .012), wd, [0, .09, -1.31]).add(K.box(3.1, .022, .012), wd, [0, .2, -1.31]);
    [[-3.4, 0xe8d8b8, 0x9a4a30], [3.6, 0xdce4d0, 0x5a6066]].forEach(([x, c, r]) => b.add(K.box(1.5, .8, 1), std(c), [x, .4, -7.4]).add(new T.CylinderGeometry(.001, 1.2, .55, 4).rotateY(Math.PI / 4), std(r), [x, 1.06, -7.4]).add(K.box(.28, .5, .02), std(0x5a3a24), [x + .3, .25, -6.89]).add(K.box(.3, .26, .02), std(0x9cc4dc), [x - .35, .42, -6.89]));
    const C = [0xe0392e, 0xf2b51d, 0xe86aa0, 0xf6efe0]; for (let i = 0; i < 26; i++) { const x = (rnd(i, 8) - .5) * 2.8, z = -1.12 - .1 * rnd(i, 9); b.add(K.cyl(.004, .005, .07, 6), std2(0x3f7a30), [x, .03, z]).add(new T.SphereGeometry(.02, 10, 8), std2(C[i % 4]), [x, .075, z]); }
    const L = []; for (let i = 0; i < 80; i++) { const x = (rnd(i, 4) - .5) * 30, z = -7 - 8 * rnd(i, 5); if (z > -8.6 && [-3.4, 3.6].some(q => Math.abs(x - q) < 1.4)) continue; L.push([x, -.02, z, .55 + .5 * rnd(i, 6), i]); } LAB.wood(root, 'leaf', L); root.children.slice(-2).forEach(q => { q.castShadow = false; }); // far away: their shadow is never seen
    const cl = (a, z, u) => new T.Color(a).lerp(new T.Color(z), K.clamp(u, 0, 1)), Q = { day: 0xffffff, low: 0xffc8b0, night: 0x24365e };
    /* hour 5 to 21; the Sun is up from 6 to 18.5 */
    B.day = h => { const e = Math.sin(Math.PI * (h - 6) / 12.5), up = h > 6 && h < 18.5 ? e : -Math.min(1, Math.min(Math.abs(h - 6), Math.abs(h - 18.5)) / 1.2), c = up > 0 ? cl(Q.low, Q.day, up / .2) : cl(Q.low, Q.night, -up * 1.1); dm.color.copy(c); fog.color.setHex(0xb6d8ee).multiply(c); S.scene.background.copy(fog.color); hemi.intensity = up > 0 ? .5 + .14 * up : .5 + .16 * up; sun.intensity = up > 0 ? .55 + .9 * Math.min(1, up * 1.6) : .55 + .28 * up; sun.color.copy(up > 0 ? cl(0xffc890, 0xfff0d6, up / .5) : cl(0xffc890, 0x9fb8ff, -up)); }; B.day(12); return B;
  }
  function std2(c) { return K.once('yard' + c, () => std(c)); }

  /* ---------- pets ---------- */
  const S1 = new T.SphereGeometry(1, 24, 16), LO = new T.SphereGeometry(1, 12, 8), Y = new T.Vector3(0, 1, 0), E = (b, m, p, r, rot = O3, g = S1) => b.add(g, m, p, rot, typeof r === 'number' ? [r, r, r] : r), dir = d => { const e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(Y, new T.Vector3(...d).normalize())); return [e.x, e.y, e.z]; };
  const L = (b, m, p, q, r1, r2 = r1) => { const d = q.map((v, i) => v - p[i]); b.add(new T.CylinderGeometry(r2, r1, Math.hypot(...d), 14), m, p.map((v, i) => (v + q[i]) / 2), dir(d)); E(b, m, q, r2, O3, LO); E(b, m, p, r1, O3, LO); }, two = f => { f(1); f(-1); }, st = c => M.satin(c);
  const X = {
    dog(b) {
      const m = st(0xc8883e), w = st(0xf4e8d2), d = st(0x7a4a20), k0 = st(0x15100c); E(b, m, [0, .44, 0], [.3, .135, .125], [0, 0, .05]); E(b, m, [.2, .46, 0], [.15, .16, .135]); E(b, w, [.22, .39, 0], [.13, .12, .11]); E(b, m, [-.22, .44, 0], [.13, .13, .12]);
      L(b, m, [.26, .52, 0], [.38, .68, 0], .1, .085); E(b, m, [.43, .73, 0], [.125, .115, .11]); E(b, w, [.55, .685, 0], [.095, .055, .06], [0, 0, -.12]); E(b, k0, [.64, .7, 0], [.024, .02, .028], O3, LO); E(b, st(0xd8606a), [.56, .632, 0], [.05, .012, .03], [0, 0, -.2], LO);
      two(k => { E(b, d, [.38, .75, k * .115], [.05, .1, .026], [k * .22, 0, .2]); E(b, k0, [.525, .765, k * .058], .019, O3, LO); E(b, st(0xffffff), [.538, .772, k * .062], .006, O3, LO); for (const [x, q] of [[.22, .02], [-.24, -.05]]) { L(b, m, [x, .4, k * .075], [x + q, .2, k * .08], .055, .036); L(b, m, [x + q, .2, k * .08], [x + .01, .04, k * .08], .035, .03); E(b, w, [x + .035, .028, k * .08], [.05, .028, .036], O3, LO); } });
      b.add(K.tube([[-.32, .5, 0], [-.44, .6, 0], [-.45, .74, .01], [-.36, .8, .02]], .032, 24, 10, false, .5), m, O3); E(b, w, [-.355, .803, .02], .034, O3, LO); b.add(new T.TorusGeometry(.098, .018, 10, 30), st(0xd8342e), [.325, .605, 0], [HP, .64, 0]);
    },
    hen(b) {
      const m = st(0xb8581e), d = st(0x6a2c10), l = st(0xd88a3a), r = st(0xd8201c), y = st(0xf0b020), k0 = st(0x15100c); E(b, m, [0, .42, 0], [.27, .2, .185], [0, 0, .18]); E(b, m, [.13, .46, 0], [.17, .2, .16]); E(b, l, [.2, .42, 0], [.12, .15, .12]);
      L(b, m, [.18, .56, 0], [.26, .74, 0], .12, .075); L(b, l, [.2, .54, 0], [.262, .7, 0], .115, .08); E(b, m, [.28, .79, 0], [.085, .08, .075]); b.add(new T.ConeGeometry(.034, .1, 12), y, [.4, .78, 0], [0, 0, -HP - .15]); [[.24, .88, .036], [.285, .892, .042], [.33, .872, .034]].forEach(q => E(b, r, [q[0], q[1], 0], [q[2] * .8, q[2] * 1.2, .016], O3, LO)); two(k => { E(b, r, [.345, .715, k * .02], [.018, .038, .014], O3, LO); E(b, k0, [.325, .805, k * .062], .0145, O3, LO);
        E(b, d, [-.05, .44, k * .165], [.19, .12, .045], [0, k * .1, .28]); E(b, m, [-.02, .47, k * .185], [.13, .07, .03], [0, k * .1, .28]); L(b, y, [.02, .27, k * .075], [.03, .03, k * .08], .021, .017); for (const a of [-.5, 0, .5]) L(b, y, [.03, .018, k * .08], [.03 + .1 * Math.cos(a), .012, k * .08 + .1 * Math.sin(a)], .015, .008); L(b, y, [.03, .018, k * .08], [-.03, .012, k * .08], .013, .008); });
      for (let i = -2; i <= 2; i++) E(b, i % 2 ? d : m, [-.32 - .02 * (2 - Math.abs(i)), .58 + .02 * (2 - Math.abs(i)), i * .035], [.05, .17, .022], [i * .12, 0, .55]);
    }
  }, C = {};
  N.pet = (root, name) => { if (name === 'goat') return LAB.eco(root, 'goat', [0, 0, 0], 1, 0); if (!C[name]) { const b = new K.Batch(); X[name](b); C[name] = b.build(new T.Group()); } const g = C[name].clone(); root.add(g); return g; };
})();

/* ===== models/components of food: foods, numbers for 100 g, children at work ===== */
/* Lab 30302. Load after 'stuff'.
   LAB.nu.D[food] = { n: name, e: energy in kcal, c, p, f: grams of carbohydrates, proteins, fats, j: jobs ('e' energy, 'b' building, 'v' protection) } for 100 g, rounded Indian food tables; .4 stands for "less than 1 g"
   LAB.nu.food(root, name, [x, y, z], size) → group on y = 0, about 1 wide at size 1
   LAB.nu.kid(root, pos, size, { shirt, legs, skin, long }) = child 1 high with arms g.arm and legs g.leg that turn; g.plaster on the knee
   LAB.nu.germ(root) funny germ · LAB.nu.plate(b, x, y, z, r, colour) · LAB.nu.stool(b, x, z, r, h, colour) */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, TP = Math.PI * 2, O3 = [0, 0, 0], rnd = LAB.rnd, N = LAB.nu = {};
  const std = (c, r = .7, o) => K.once('nu' + c + r + (o ? 'd' : ''), () => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: 0, envMapIntensity: .35 }, o)));
  N.D = {
    rice: { n: 'rice', e: 350, c: 78, p: 7, f: .4, j: 'e' }, roti: { n: 'roti', j: 'e' }, potato: { n: 'potato', e: 90, c: 20, p: 2, f: .4, j: 'e' }, banana: { n: 'banana', e: 100, c: 25, p: 1, f: .4, j: 'e' }, ghee: { n: 'ghee', e: 900, c: 0, p: 0, f: 100, j: 'e' },
    dal: { n: 'dal', e: 330, c: 60, p: 23, f: 1, j: 'b' }, paneer: { n: 'paneer', e: 260, c: 2, p: 18, f: 20, j: 'b' }, egg: { n: 'egg', e: 150, c: 1, p: 13, f: 11, j: 'b' }, fish: { n: 'fish', c: 0, p: 18, f: 2, j: 'b' }, soya: { n: 'soya bean', e: 400, c: 20, p: 38, f: 20, j: 'b' }, milk: { n: 'milk', e: 70, c: 5, p: 3, f: 4, j: 'bv' },
    nut: { n: 'groundnut', e: 550, c: 25, p: 25, f: 40, j: 'eb' }, amla: { n: 'amla', c: 14, p: 1, f: .4, j: 'v' }, guava: { n: 'guava', j: 'v' }, orange: { n: 'orange', j: 'v' }, carrot: { n: 'carrot', j: 'v' }, palak: { n: 'palak', j: 'v' }, papaya: { n: 'papaya', j: 'v' }, apple: { n: 'apple', e: 55, j: 'v' }, lemon: { n: 'lemon', j: 'v' }
  };
  const ball = (a = 22, c = 14) => K.once('nuB' + a, () => new T.SphereGeometry(1, a, c)), grainG = K.once('nuG', () => new T.SphereGeometry(1, 6, 4)), B = (b, m, p, r, rot = O3, g = ball()) => b.add(g, m, p, rot, typeof r === 'number' ? [r, r, r] : r);
  /* Round body along a line with its own thickness at every place */
  const sweep = (P, r, n = 26, k = 12) => { const c = new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p))), g = new T.TubeGeometry(c, n, 1, k), a = g.attributes.position, v = new T.Vector3(); for (let i = 0; i <= n; i++) { const q = c.getPointAt(i / n), z = r(i / n); for (let j = 0; j <= k; j++) { const id = i * (k + 1) + j; v.fromBufferAttribute(a, id).sub(q).multiplyScalar(z).add(q); a.setXYZ(id, v.x, v.y, v.z); } } g.computeVertexNormals(); return g; };
  const bowl = (b, c, k = 1) => b.add(K.lathe([[0, 0], [.22, 0], [.24, .03], [.41, .18], [.48, .33], [.5, .36], [.47, .36], [.4, .22], [.2, .06], [0, .06]], 30), std(c, .45), O3, O3, [k, k, k]);
  const dome = (b, m, y = .32, h = .12, r = .455) => b.add(new T.SphereGeometry(1, 26, 7, 0, TP, 0, HP), m, [0, y, 0], O3, [r, h, r]);
  const grains = (b, m, n, z, y = .33, h = .13, r = .42) => { for (let i = 0; i < n; i++) { const a = i * 2.39996, q = r * Math.sqrt((i + .5) / n); b.add(grainG, m, [q * Math.cos(a), y + h * (1 - (q / r) ** 2) * .95, q * Math.sin(a)], [rnd(i, 1) * 2 - 1, rnd(i, 2) * 6, rnd(i, 3) * 2 - 1], z, true); } };
  const leafS = (w, h) => { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(w, h * .1, w * .8, h * .75, 0, h); s.bezierCurveTo(-w * .8, h * .75, -w, h * .1, 0, 0); return new T.ShapeGeometry(s, 8); };
  const G2 = { side: T.DoubleSide };
  const X = {
    rice(b) { bowl(b, 0x1f7a8a); dome(b, std(0xf4f0e2, .85), .32, .17); grains(b, std(0xfffdf4, .7), 80, [.022, .02, .052], .34, .165); },
    roti(b) { const m = std(0xe0b878, .9), d = std(0x9a5f2c, .95); for (let i = 0; i < 3; i++) b.add(K.cyl(.46, .47, .035, 34), m, [.02 * (i - 1), .03 + i * .042, .015 * i], [.02 * i, i, 0]); for (let i = 0; i < 15; i++) { const a = i * 2.4, q = .4 * Math.sqrt((i + .4) / 15), z = .025 + .03 * rnd(i, 5); b.add(K.cyl(1, 1, .006, 12), d, [q * Math.cos(a) + .02, .134, q * Math.sin(a) + .03], O3, [z, 1, z * .75], true); } },
    potato(b) { const m = std(0xb98a4e, .9), e = std(0x7a5528, .95); B(b, m, [0, .3, 0], [.45, .3, .33], [.1, .3, .08]); B(b, m, [.16, .32, .02], [.29, .25, .29]); for (const [x, y, z] of [[-.2, .42, .24], [.1, .5, .22], [.3, .3, .25], [-.05, .27, .325], [-.34, .3, .17]]) B(b, e, [x, y, z], [.03, .016, .02], O3, grainG); },
    banana(b) { const y = std(0xf4cc2a, .55), d = std(0x5a4020, .9), r = u => u < .1 ? .035 + .6 * u : u > .9 ? .035 + .75 * (1 - u) : .1 + .035 * Math.sin(Math.PI * (u - .1) / .8); for (const k of [0, 1]) { const z = k ? -.13 : .1, h = k ? .05 : 0, P = [[-.5, .36 + h, z * .5], [-.36, .2 + h, z], [-.1, .11 + h, z * 1.3], [.18, .13 + h, z * 1.3], [.4, .28 + h, z * 1.1], [.5, .42 + h, z]]; b.add(sweep(P, r, 24, 8), y, O3); B(b, d, P[5], .04, O3, grainG); } B(b, d, [-.5, .39, 0], [.045, .05, .07], O3, grainG); },
    ghee(b) { bowl(b, 0xb8742c); b.add(K.cyl(.455, .45, .02, 30), std(0xf6c02e, .18), [0, .31, 0]); B(b, std(0xfadb78, .4), [.08, .32, .06], [.2, .06, .16]); B(b, std(0xfadb78, .4), [-.18, .32, -.1], [.13, .04, .11]); },
    dal(b) { bowl(b, 0x2f5fa8); dome(b, std(0xd89018, .85), .31, .14); grains(b, std(0xf4b42e, .6), 80, [.036, .02, .036], .33, .14); },
    soya(b) { bowl(b, 0x7a3a86); dome(b, std(0xc0a068, .85), .31, .13); grains(b, std(0xecd49a, .5), 56, [.05, .044, .044], .335, .13); },
    nut(b) { bowl(b, 0x2f7a4a); dome(b, std(0x8a4a2a, .85), .31, .13); grains(b, std(0xc8764a, .6), 50, [.056, .038, .038], .335, .13); const s = std(0xdcb478, .9); for (const [x, z, a] of [[.05, .1, .5], [-.16, -.1, 2.2]]) { B(b, s, [x - .06 * Math.cos(a), .48, z + .06 * Math.sin(a)], [.085, .06, .065], [0, a, 0], ball(12, 8)); B(b, s, [x + .06 * Math.cos(a), .48, z - .06 * Math.sin(a)], [.085, .065, .07], [0, a, 0], ball(12, 8)); } },
    paneer(b) { const m = std(0xfdf8ea, .75); b.add(K.rbox(.62, .3, .46, .04), m, [-.1, .15, 0]).add(K.rbox(.13, .29, .46, .035), m, [.37, .15, .03], [0, 0, -.34]); },
    egg(b) { const w = std(0xecc398, .6); B(b, w, [-.2, .24, 0], [.21, .24, .21], [0, 0, .3], ball(20, 14)); B(b, w, [.22, .2, .06], [.27, .2, .2], [0, .5, 0], ball(20, 14)); },
    fish(b) { const m = std(0xd88a3a, .5), d = std(0x8a4a1c, .7), r = u => .02 + .17 * Math.sin(Math.PI * Math.pow(u, .72)); b.add(sweep([[-.48, .12, 0], [-.2, .13, .01], [.1, .12, 0], [.32, .11, 0]], r, 24, 14), m, O3, O3, [1, .75, 1.15]); const t = new T.Shape([[0, -.03], [.18, -.17], [.13, 0], [.18, .17], [0, .03]].map(p => new T.Vector2(...p))); b.add(new T.ExtrudeGeometry(t, { depth: .025, bevelEnabled: false }).rotateX(-HP), d, [.3, .075, 0]); for (const x of [-.18, -.04, .1]) b.add(K.box(.018, .012, .2), d, [x, .235 - (x > 0 ? .035 : 0), 0], [0, .35, 0], [1, 1, 1], true); B(b, std(0x1a1410, .3), [-.38, .165, .09], .02, O3, grainG); B(b, std(0xf4d63a, .5), [.05, .1, .3], [.1, .07, .06]); },
    milk(b) { b.add(K.cyl(.25, .19, .6, 26), std(0xffffff, .35), [0, .33, 0]).add(K.lathe([[0, 0], [.2, 0], [.29, .78], [.275, .78], [.2, .03], [0, .03]], 26), LAB.STUFF.glass(), O3); },
    amla(b) { const m = std(0xb8cc4a, .4), l = std(0x8aa02c, .5), d = std(0x6a5a2a, .9); for (const [x, y, z, r] of [[-.22, .21, .1, .22], [.23, .2, .12, .21], [.02, .2, -.24, .21]]) { B(b, m, [x, y, z], [r, r * .94, r]); for (let i = 0; i < 3; i++) b.add(new T.TorusGeometry(r * .985, r * .03, 4, 26), l, [x, y, z], [0, i * TP / 6, 0], [1, .95, 1], true); B(b, d, [x, y + r * .93, z], [.03, .02, .03], O3, grainG); } },
    guava(b) { const m = std(0xa8c850, .6), d = std(0x5a6a2a, .9); b.add(K.lathe([[0, 0], [.12, .01], [.32, .14], [.38, .34], [.32, .55], [.18, .7], [.07, .75], [0, .745]], 30), m, O3); b.add(K.cyl(.05, .035, .05, 8), d, [0, .765, 0]); b.add(leafS(.12, .34), std(0x3f8a34, .7, G2), [.02, .77, 0], [-1, .4, -.9]); },
    orange(b) { B(b, std(0xf4861c, .6), [0, .37, 0], [.4, .37, .4], O3, ball(28, 18)); B(b, std(0x4a7a2a, .8), [0, .735, 0], [.05, .02, .05], O3, grainG); b.add(leafS(.12, .34), std(0x2f7a34, .6, G2), [.02, .74, 0], [-1.1, .5, -.9]); },
    apple(b) { b.add(K.lathe([[0, .05], [.1, 0], [.24, .06], [.38, .28], [.4, .45], [.31, .64], [.14, .7], [.03, .63], [0, .62]], 30), std(0xc8242c, .35), O3); b.add(K.tube([[0, .62, 0], [.03, .74, 0], [.08, .82, 0]], .018, 6, 6), std(0x5a3a1c, .9), O3); b.add(leafS(.1, .28), std(0x3f8a34, .6, G2), [.03, .74, 0], [-1, .6, -1]); },
    lemon(b) { const m = std(0xf4e03a, .5); for (const [x, z, a] of [[-.2, .06, .5], [.22, -.05, -.6]]) { B(b, m, [x, .2, z], [.25, .2, .2], [0, a, 0]); for (const k of [-1, 1]) B(b, m, [x + k * .24 * Math.cos(a), .2, z - k * .24 * Math.sin(a)], .055, O3, ball(10, 6)); } },
    carrot(b) { const m = std(0xee6a1c, .6), g = std(0x3f9a3a, .8); for (const [z, h, q] of [[.13, .1, 0], [-.12, .1, .06], [.0, .24, -.05]]) { b.add(sweep([[-.5 + q, h - .02, z], [-.1 + q, h, z], [.28 + q, h, z]], u => .018 + .085 * Math.pow(u, .6) * (u > .95 ? .7 : 1), 16, 12), m, O3); for (let i = 0; i < 3; i++) b.add(K.tube([[.28 + q, h, z], [.4 + q, h + .06 + .03 * i, z + .05 * (i - 1)], [.52 + q, h + .04 + .08 * i, z + .1 * (i - 1)]], .016, 5, 5), g, O3); } },
    palak(b) { const m = std(0x2f8a34, .7, G2), l = std(0x3f9e3e, .7, G2), s = std(0x9ac46a, .7); for (let i = 0; i < 9; i++) { const a = (i - 4) * .17, y = .05 + .035 * (i % 3), q = i % 2 ? .52 : .62; b.add(leafS(.17, .48), i % 2 ? m : l, [.0 + .1 * Math.sin(a) - .05, y + .05, .05 + .3 * Math.sin(a) * .5], [-HP + .28, 0, 0].map((v, k) => k === 0 ? v : k === 2 ? -HP - a * .9 + .1 : 0), [1, q / .5, 1]); b.add(K.tube([[-.46, .06 + .02 * (i % 3), .03 * (i - 4) * .5], [-.05, y + .045, .02 * (i - 4)]], .014, 3, 5), s, O3); } b.add(new T.TorusGeometry(.085, .02, 6, 18).rotateY(HP), std(0xd8342e, .6), [-.28, .09, 0]); },
    papaya(b) { const e = [.5, .32, .3]; b.add(new T.SphereGeometry(1, 26, 14, 0, TP, HP, HP), std(0xe0a02a, .6), [0, .32, 0], [.35, 0, 0], e); b.add(new T.CircleGeometry(1, 34).rotateX(-HP), std(0xf4742c, .55), [0, .321, 0], [.35, 0, 0], e); b.add(new T.CircleGeometry(1, 26).rotateX(-HP), std(0xd85418, .7), [0, .327, .002], [.35, 0, 0], [.3, 1, .13], true); for (let i = 0; i < 26; i++) { const a = i * 2.4, q = Math.sqrt((i + .4) / 26); const x = .25 * q * Math.cos(a), z = .095 * q * Math.sin(a); B(b, std(0x2a2420, .35), [x, .338 - z * .36, z], .026, O3, grainG); } }
  };
  const C = {}, build = k => { if (!C[k]) { const b = new K.Batch(), g = new T.Group(); X[k](b); b.build(g); C[k] = g; } return C[k]; };
  N.food = (root, name, pos = O3, size = .15) => { const g = build(name).clone(); g.position.set(...pos); g.scale.setScalar(size); if (root) root.add(g); return g; };
  N.plate = (b, x, y, z, r, c = 0xf4f1e8) => b.add(K.lathe([[0, .006], [r * .62, .006], [r * .7, .01], [r, .022], [r, .017], [r * .7, 0], [0, 0]], 40), std(c, .4), [x, y, z]);
  N.stool = (b, x, z, r, h, c) => { b.add(K.cyl(r, r * .97, .016, 36), std(c, .7), [x, h - .008, z]); for (let i = 0; i < 4; i++) { const a = i * HP + .78; b.add(K.cyl(.011, .008, h - .014, 8), std(0x7a4a24, .8), [x + r * .7 * Math.cos(a), (h - .014) / 2, z + r * .7 * Math.sin(a)]); } };

  /* Child of the garden lab (LAB.nb.child), with legs that can run */
  N.kid = (root, pos, size = .45, o = {}) => {
    const g = new T.Group(), b = new K.Batch(), sk = std(o.skin || 0xa86c42, .8), sh = std(o.shirt || 0xf0b428, .9), lg = std(o.legs || 0x2f4a7a, .9), hr = std(0x18100c, .6), wh = std(0xf8f8f4, .5), bk = std(0x120c0a, .5), one = [1, 1, 1];
    if (o.skirt) b.add(K.lathe([[0, .3], [.15, .27], [.155, .28], [.1, .46], [0, .46]], 20), lg, O3, O3, [1, 1, .78]); else b.add(K.rbox(.2, .12, .13, .05, 1), lg, [0, .4, 0]);
    b.add(new T.CylinderGeometry(.034, .038, .07, 10, 1, true), sk, [0, .715, 0]); B(b, sk, [0, .835, 0], [.105, .12, .105], O3, ball(20, 14)); b.add(new T.SphereGeometry(.114, 20, 9, 0, TP, 0, 1.45), hr, [0, .845, -.008], [-.42, 0, 0], [1, 1.08, 1.02]); for (const x of [-.106, .106]) B(b, sk, [x, .83, 0], [.018, .03, .02], O3, grainG);
    for (const x of [-.04, .04]) { b.add(ball(10, 7), wh, [x, .845, .093], O3, [.02, .016, .012], true).add(ball(10, 7), bk, [x, .844, .103], O3, [.009, .009, .009], true); b.add(K.box(.034, .005, .004), hr, [x, .874, .1]); } B(b, sk, [0, .82, .106], [.012, .016, .014], O3, grainG); b.add(new T.TorusGeometry(.03, .005, 4, 8, Math.PI), std(0x8a2a2a, .6), [0, .795, .094], [-.15, 0, Math.PI], one, true);
    if (o.long) for (const x of [-.1, .1]) b.add(K.tube([[x, .87, -.04], [x * 1.35, .76, -.02], [x * 1.25, .62, .02]], .026, 7, 7), hr).add(new T.TorusGeometry(.026, .01, 5, 9).rotateX(HP), std(0xd83a4a, .6), [x * 1.32, .7, 0], O3, one, true);
    b.add(K.lathe([[0, .38], [.1, .38], [.112, .42], [.118, .58], [.1, .66], [.045, .7], [0, .7]], 18).scale(1, 1, .72), sh); b.build(g);
    const limb = (p, L) => { const a = new T.Group(), q = new K.Batch(); L(q); q.build(a); a.position.set(...p); g.add(a); return a; };
    g.arm = [-1, 1].map(k => { const a = limb([k * .118, .64, 0], q => { q.add(K.cyl(.034, .03, .13, 9), sh, [0, -.05, 0]).add(K.cyl(.025, .021, .17, 9), sk, [0, -.185, 0]).add(ball(10, 7), sk, [0, -.285, 0], O3, [.03, .03, .03]); }); a.rotation.z = k * .16; return a; });
    g.leg = [-1, 1].map(k => limb([k * .055, .38, 0], q => { q.add(K.cyl(.032, .028, .34, 9), sk, [0, -.19, 0]).add(K.rbox(.075, .05, .13, .024, 1), std(0x3a2a22, .5), [0, -.354, .02]); if (!o.skirt) q.add(K.cyl(.05, .046, .15, 10), lg, [0, -.06, 0]); }));
    g.plaster = K.mesh(K.rbox(.052, .03, .008, .003, 1), std(0xffe2c4, .8), [0, -.2, .032]); g.plaster.add(K.mesh(K.box(.018, .018, .002), std(0xd8343a, .8), [0, 0, .005])); g.plaster.visible = false; g.leg[1].add(g.plaster);
    g.pose = (a0, a1, l0 = 0, l1 = 0, lift = .16) => { g.arm[0].rotation.set(a0, 0, -lift); g.arm[1].rotation.set(a1, 0, lift); g.leg[0].rotation.x = l0; g.leg[1].rotation.x = l1; };
    g.position.set(...pos); g.scale.setScalar(size); root.add(g); return g;
  };
  let germ; N.germ = root => { if (!germ) { germ = new T.Group(); const b = new K.Batch(), m = std(0x8a3ac0, .5), d = std(0x5a1a90, .6); B(b, m, O3, .7, O3, ball(16, 12)); for (let i = 0; i < 14; i++) { const y = 1 - 2 * (i + .5) / 14, r = Math.sqrt(1 - y * y), a = i * 2.4, v = new T.Vector3(r * Math.cos(a), y, r * Math.sin(a)); if (v.z > .75) continue; const e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v)); b.add(new T.ConeGeometry(.13, .4, 6), d, v.multiplyScalar(.82).toArray(), [e.x, e.y, e.z]); } for (const x of [-.24, .24]) { B(b, std(0xffffff, .4), [x, .14, .62], [.17, .19, .12], O3, ball(10, 7)); B(b, std(0x120c0a, .5), [x * .85, .12, .73], .07, O3, grainG); } b.add(K.box(.36, .06, .05), std(0x2a0a48, .7), [0, -.24, .66]); b.build(germ); } const g = germ.clone(); root.add(g); return g; };
})();

/* ===== models/Indian food, harvest and crops ===== */
/* Made for lab 30301 and written so that 30302 to 30308 can use it too. Load it before 'touch'. It needs no other helper.
   LAB.food.make(root, name, size, [x, y, z]) → group, stands on y = 0, about `size` wide (glasses, bottles and cobs: about `size` high or long). 200 to 1900 triangles, 1 to 3 draw calls. Models are built once and shared: never change their materials.
   LAB.food.D[name] = { n: name to show, from: [crops or sources], d: one plain sentence }
     plates    thali katori plate leaf
     breads    roti phulka makki bajraroti bhatura appam dosa litti slice
     meals     idli mudde rice blackkheer dal sambhar saag chhole eromba hawaijar chutney curd aloo fish dhokla chikki salad sprouts
     drinks    milk chhachh water juice fizzy (glasses)
     more      paneer egg boiledegg meat ghee butter oil sugar salt chips candy nuts
     fruit     banana apple mango orange lemon guava papaya amla pomegranate
     vegetable carrot tomato potato onion spinach chilli coconut cob beetroot radish pea
   LAB.food.basket(root, crop, size, [x, y, z]) → basket with the harvest of a crop · LAB.food.crop(root, crop, size, [x, y, z]) → the plant, about `size` high
     crops: maize wheat mustard chickpea rice blackrice ragi urad coconut bamboo soya bajra groundnut potato pond · LAB.food.C[crop] = { n: name, h: what we harvest }
   LAB.food.plate(root, [x, y, z], w, h, tilt) → name plate, put([one or two lines], background, frame colour) · LAB.food.board(root, w, d, [x, y, z]) wooden board · LAB.food.list() all names · new models: LAB.food.X.name = p => { p.add(geometry, colour or (x, y, z) => colour, pos, rot, scale, kind) } kind: '' dull, 'g' shiny, 's' steel, 'c' clear */
(function () {
  const K = LAB.kit, T = THREE, HP = Math.PI / 2, PI2 = Math.PI * 2, F = LAB.food = {}, O3 = [0, 0, 0], sin = Math.sin, cos = Math.cos, mix = (a, b, u) => LAB.mix(a, b, Math.max(0, Math.min(1, u)));
  const rnd = (i, k = 0) => { const v = sin(i * 127.1 + k * 311.7 + 3.3) * 43758.5453; return v - Math.floor(v); };
  /* smooth noise between about -1 and 1 */
  const wob = (x, y, z, s = 0) => .5 * sin(x * 7.1 + s) * cos(z * 6.3 + s * 1.7) + .3 * sin(z * 13.7 + y * 5 + s * 2.1) + .2 * cos(x * 17.3 - z * 11.1 + s);
  const MAT = {
    '': () => K.once('foodM', () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .78, metalness: 0, envMapIntensity: .35, side: T.DoubleSide })),
    g: () => K.once('foodG', () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: 0, envMapIntensity: .8, side: T.DoubleSide })),
    s: () => K.once('foodS', () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .55, envMapIntensity: 1, side: T.DoubleSide })),
    c: () => K.once('foodC', () => new T.MeshPhysicalMaterial({ color: 0xbfe0ea, transparent: true, opacity: .13, roughness: .08, clearcoat: .6, envMapIntensity: .5, depthWrite: false }))
  };
  class Pen {
    constructor() { this.k = {}; }
    add(g, col, pos = O3, rot = O3, sc = 1, kind = '') {
      const q = g.index ? g.toNonIndexed() : g.clone(), s = typeof sc === 'number' ? [sc, sc, sc] : sc, C = new T.Color(), o = this.k[kind] || (this.k[kind] = { p: [], n: [], c: [] });
      q.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...pos), new T.Quaternion().setFromEuler(new T.Euler(...rot)), new T.Vector3(...s))); const a = q.attributes.position.array, b = q.attributes.normal.array;
      for (let i = 0; i < a.length; i += 3) { o.p.push(a[i], a[i + 1], a[i + 2]); o.n.push(b[i], b[i + 1], b[i + 2]); C.setHex(typeof col === 'function' ? col(a[i], a[i + 1], a[i + 2]) : col).convertSRGBToLinear(); o.c.push(C.r, C.g, C.b); } return this;
    }
    build() { const g = new T.Group(); for (const k in this.k) { const o = this.k[k], q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(o.p, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(o.n, 3)); q.setAttribute('color', new T.Float32BufferAttribute(o.c, 3)); const m = K.mesh(q, MAT[k](), null, null, k !== 'c'); if (k === 'c') m.renderOrder = 3; g.add(m); } return g; }
  }
  F.Pen = Pen;
  /* ---------- shapes ---------- */
  const sph = (a = 10, b = 7) => new T.SphereGeometry(1, a, b), lat = (P, n = 26) => new T.LatheGeometry(P.map(q => new T.Vector2(q[0], q[1])), n), cyl = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n), box = (w, h, d) => new T.BoxGeometry(w, h, d), tube = (P, r, n = 10, s = 6) => new T.TubeGeometry(new T.CatmullRomCurve3(P.map(q => new T.Vector3(...q))), n, r, s);
  /* moves every point: f(x, y, z) → [x, y, z]. Corners at the same place stay together */
  const bend = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f(p.getX(i), p.getY(i), p.getZ(i))); g.computeVertexNormals(); return g; };
  const lump = (a = 10, b = 7, k = .12, s = 0) => bend(sph(a, b), (x, y, z) => { const q = 1 + k * (Math.abs(y) > .999 ? 0 : wob(x * .5, y * .5, z * .5, s)); return [x * q, y * q, z * q]; });
  /* round sheet: radius r(angle), height y(u, x, z), u = 0 in the middle, 1 at the edge; closed below when t > 0 */
  const sheet = (r, y, n = 28, m = 7, t = 0) => { const P = [], I = [], R = typeof r === 'function' ? r : () => r, put = (u, a, low) => { const q = R(a) * u, x = q * cos(a), z = q * sin(a); P.push(x, low ? low - 1 : y(u, x, z), z); }; for (const low of t ? [0, 1] : [0]) { const k0 = P.length / 3; for (let i = 0; i <= m; i++) for (let j = 0; j < n; j++) put(i / m, j / n * PI2, low); for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = k0 + i * n + j, b = k0 + i * n + (j + 1) % n, c = a + n, d = b + n; if (low) { if (i === 0) I.push(k0 + m * n + j, k0, k0 + m * n + (j + 1) % n); } else { if (i) I.push(a, b, c); I.push(b, d, c); } } if (low) for (let j = 0; j < n; j++) { const a = m * n + j, b = m * n + (j + 1) % n; I.push(a, b, k0 + a, b, k0 + b, k0 + a); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  /* flat bread with brown spots */
  const bread = (p, o) => { const e = o.e || 0, R = a => .49 * (1 + e * (.5 * sin(a * 3 + 1) + .3 * sin(a * 7 + 2) + (o.crack ? .5 * Math.max(0, sin(a * 11)) ** 8 * -1 : 0))), t = o.t, H = (u, x, z) => t * Math.sqrt(Math.max(0, 1 - u ** 8)) * .5 + t * .5 + (o.puff || 0) * Math.sqrt(Math.max(0, 1 - u * u)) + o.bump * wob(x, 0, z, 3) * (1 - u * u); p.add(sheet(R, H, 36, 10, 1), (x, y, z) => { const d = Math.max(0, wob(x * 1.7, 0, z * 1.7, o.s || 1) - .22) * 2.6, q = Math.hypot(x, z) / .49; return mix(mix(o.c, o.c2, .5 + .5 * wob(x * 3, 0, z * 3, 7)), o.spot, Math.min(.9, d * (o.k || 1)) * (1.1 - .5 * q)); }); return R; };
  const ST = 0xdfe5ea, plate = (p, r = .5, y = 0) => p.add(lat([[0, .012], [r * .8, .012], [r * .88, .03], [r * .985, .062], [r, .064], [r, .058], [r * .9, .02], [r * .8, 0], [0, 0]], 40), ST, [0, y, 0], O3, 1, 's');
  /* steel bowl with a filling: col colour, o.y height of the middle, o.rough lumps, o.kind */
  const katori = (p, x = 0, z = 0, k = 1, y = 0) => p.add(lat([[0, 0], [.3, 0], [.4, .06], [.47, .2], [.495, .36], [.5, .37], [.485, .37], [.455, .2], [.385, .075], [.28, .03], [0, .03]], 32), ST, [x, y, z], O3, k, 's');
  const fill = (p, col, o = {}) => { const Y = .3; katori(p); p.add(sheet(.475, (u, X, Z) => Y + (o.y || .015) * (1 - u * u) + (o.rough || .012) * wob(X * 2, 0, Z * 2, o.s || 2) * (1 - u ** 4), 26, 8), (X, h, Z) => typeof col === 'function' ? col(X, h, Z) : mix(col, o.c2 || col, .5 + .8 * wob(X * 2.3, 0, Z * 2.3, 5)), O3, O3, 1, o.kind === undefined ? 'g' : o.kind); return (i, n, f = .36) => { const u = Math.sqrt((i + .5) / n) * f, a = i * 2.39996 + (o.s || 0); return [u * cos(a), Y + (o.y || .015) * (1 - u * u * 4), u * sin(a)]; }; };
  const green = (p, at, n, c = 0x3f8a2c, s = .034) => { for (let i = 0; i < n; i++) { const [x, y, z] = at(i, n); p.add(sheet(a => .7 + .3 * cos(a * 3), (u) => .15 * u, 9, 1), i % 3 ? c : mix(c, 0xa8d060, .4), [x, y + .022, z], [.3 * (rnd(i, 1) - .5), i * 1.9, .3 * (rnd(i, 2) - .5)], s); } };
  const seeds = (p, at, n, c, s, y = .01) => { for (let i = 0; i < n; i++) { const q = at(i, n); p.add(sph(6, 4), c, [q[0], q[1] + y, q[2]], O3, s, 'g'); } };
  /* glass with a drink; h = height of the drink */
  const glass = (p, col, h = .76, c2 = col) => { const r = y => .2 + .09 * y; p.add(lat([[0, .05], [r(0) - .015, .05], [r(h) - .014, h], [0, h]], 28), (x, y) => y > h - .01 ? c2 : col, O3, O3, 1, 'g'); p.add(lat([[0, 0], [r(0), 0], [r(1), 1], [r(1) - .012, 1], [r(0) - .012, .045], [0, .045]], 28), 0xffffff, O3, O3, 1, 'c'); };
  const leafy = (l, w, arch = .3, fold = .25, n = 5) => { const P = [], I = []; for (let i = 0; i <= n; i++) { const u = i / n, h = w * Math.pow(sin(Math.PI * Math.min(.985, .06 + u * .94)), .8); for (const j of [-1, 0, 1]) P.push(l * u, fold * h * Math.abs(j) - arch * l * u * u, j * h); if (i) for (const j of [0, 1]) { const b = i * 3 + j; I.push(b - 3, b - 2, b, b - 2, b + 1, b); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  const blade = (p, l, w, pos, a, tilt, arch, col, n = 5) => p.add(leafy(l, w, arch, .3, n), col, pos, [0, a, tilt], 1);
  /* fruit from a profile with a stalk pit */
  const fruit = (p, c, c2, o = {}) => { const { x = 0, z = 0, r = .5, sy = 1, k = .02, pit = .12, y = 0, rot = O3, a = 18, b = 12 } = o; p.add(bend(sph(a, b), (X, Y, Z) => { const d = Math.hypot(X, Z), q = 1 + k * wob(X * .5, Y * .5, Z * .5, 1); return [X * q, (Y - pit * Math.exp(-d * d * 14) * Math.sign(Y)) * sy, Z * q]; }), (X, Y, Z) => mix(c, c2, .5 + .6 * wob(X * 1.4, Y, Z * 1.4, 4) + (o.up || 0) * (Y - y - r * sy)), [x, y + r * sy, z], rot, r, o.kind === undefined ? 'g' : o.kind); };
  const stem = (p, h, y, c = 0x6a4a24, r = .02) => p.add(cyl(r * .8, r, h, 6), c, [0, y, 0], [0, 0, .15]);

  /* ---------- names ---------- */
  const D = F.D = {
    thali: ['thali'], katori: ['katori'], plate: ['plate'], leaf: ['banana leaf'],
    roti: ['roti', ['wheat'], 'Flat bread from wheat flour.'], phulka: ['phulka', ['wheat'], 'A roti that has puffed up.'], makki: ['makki di roti', ['maize'], 'Thick yellow bread from maize flour.'], bajraroti: ['bajra roti', ['bajra'], 'Grey-brown bread from bajra flour.'], bhatura: ['bhatura', ['wheat'], 'Large puffed bread from wheat flour.'], appam: ['appam', ['rice', 'coconut'], 'Soft rice pancake with coconut milk.'], dosa: ['dosa', ['rice', 'urad'], 'Thin crisp pancake from rice and urad.'], litti: ['litti', ['wheat', 'chickpea'], 'Baked wheat balls with sattu inside.'], slice: ['white bread', ['wheat'], 'Bread from white flour.'],
    idli: ['idli', ['rice', 'urad'], 'Soft steamed cakes from rice and urad.'], mudde: ['ragi mudde', ['ragi'], 'Soft balls from ragi flour.'], rice: ['rice', ['rice'], 'Boiled rice grains.'], blackkheer: ['black rice kheer', ['blackrice'], 'Sweet black rice, cooked in milk.'], dal: ['dal', ['pulses'], 'Cooked pulses.'], sambhar: ['sambhar', ['pulses', 'vegetables'], 'Dal with vegetables and tamarind.'], saag: ['sarson da saag', ['mustard'], 'Cooked leaves of the mustard plant.'], chhole: ['chhole bhature', ['chickpea', 'wheat'], 'Chickpeas with puffed wheat bread.'], eromba: ['eromba', ['bamboo'], 'Mashed vegetables with bamboo shoots.'], hawaijar: ['hawaijar', ['soya'], 'Cooked soya beans, kept warm for some days.'], chutney: ['coconut chutney', ['coconut'], 'Ground coconut with mustard seeds.'], curd: ['curd', ['milk'], 'Curd from milk.'], aloo: ['aloo dum', ['potato'], 'Small potatoes in a thick gravy.'], fish: ['fish curry', ['pond', 'mustard'], 'Fish in a mustard gravy.'], dhokla: ['dhokla', ['chickpea'], 'Soft steamed cakes from chickpea flour.'], chikki: ['chikki', ['groundnut'], 'Groundnuts in hard jaggery.'], salad: ['salad', ['vegetables'], 'Raw vegetables in slices.'], sprouts: ['sprouts', ['pulses'], 'Pulses that have begun to grow.'],
    milk: ['milk', ['milk']], chhachh: ['chhachh', ['milk'], 'Buttermilk.'], water: ['water', []], juice: ['orange juice', ['orange']], fizzy: ['fizzy drink', ['sugar']],
    paneer: ['paneer', ['milk'], 'Fresh cheese from milk.'], egg: ['egg', ['hen']], boiledegg: ['boiled egg', ['hen']], meat: ['chicken', ['hen']], ghee: ['ghee', ['milk']], butter: ['butter', ['milk']], oil: ['oil', ['oil seeds']], sugar: ['sugar', ['sugar cane']], salt: ['salt', ['sea']], chips: ['chips', ['potato']], candy: ['candy', ['sugar']], nuts: ['groundnuts', ['groundnut']],
    banana: ['banana'], apple: ['apple'], mango: ['mango'], orange: ['orange'], lemon: ['lemon'], guava: ['guava'], papaya: ['papaya'], amla: ['amla'], pomegranate: ['pomegranate'], carrot: ['carrot'], tomato: ['tomato'], potato: ['potato'], onion: ['onion'], spinach: ['spinach'], chilli: ['green chilli'], coconut: ['coconut'], cob: ['maize cob'], beetroot: ['beetroot'], radish: ['radish'], pea: ['peas']
  };
  for (const k in D) D[k] = { n: D[k][0], from: D[k][1] || [k], d: D[k][2] || '' };
  const chana = (p, q, s, i) => p.add(lump(7, 5, .16, i), i % 3 ? 0xdca45a : 0xc88a3e, q, [i, i * 2, 0], s, 'g');

  const X = F.X = {
    thali(p) { p.add(lat([[0, .012], [.45, .012], [.475, .05], [.494, .056], [.5, .054], [.5, .048], [.482, .042], [.462, 0], [0, 0]], 56), ST, O3, O3, 1, 's'); p.add(new T.TorusGeometry(.42, .003, 4, 56).rotateX(HP), 0xb8c2ca, [0, .013, 0], O3, 1, 's'); },
    katori(p) { katori(p); }, plate(p) { plate(p); },
    leaf(p) { p.add(bend(new T.PlaneGeometry(1, .56, 16, 6).rotateX(-HP), (x, y, z) => { const e = Math.pow(1 - Math.pow(Math.abs(x) * 2, 4), .4); return [x, .012 + .02 * Math.abs(z) + .006 * sin(x * 26), z * (.2 + .8 * e)]; }), (x, y, z) => Math.abs(z) < .02 ? 0xb8d878 : mix(0x3f9a3a, 0x5cb04a, .5 + .5 * sin(x * 60)), O3, O3, 1, 'g'); },
    roti(p) { bread(p, { c: 0xe8c890, c2: 0xddb878, spot: 0x8a5424, t: .035, bump: .014, e: .02, k: 1.1 }); },
    phulka(p) { bread(p, { c: 0xe8c890, c2: 0xddb878, spot: 0x8a5424, t: .035, puff: .26, bump: .012, e: .02, k: 1 }); },
    makki(p) { bread(p, { c: 0xf0b830, c2: 0xe2a01e, spot: 0x9a5a14, t: .07, bump: .02, e: .09, crack: 1, s: 4, k: 1 }); p.add(K.rbox(.2, .07, .16, .03), 0xfff0a8, [.04, .11, .02], [.05, .5, .08], 1, 'g'); p.add(sheet(a => .17 + .03 * sin(a * 3), () => .004, 16, 1), 0xfbd45a, [.05, .082, .03], O3, 1, 'g'); },
    bajraroti(p) { bread(p, { c: 0xc4b08c, c2: 0xaa9670, spot: 0x6a4c2c, t: .055, bump: .018, e: .06, crack: 1, s: 6, k: .9 }); },
    bhatura(p) { bread(p, { c: 0xf0c060, c2: 0xe0a440, spot: 0xb06a20, t: .04, puff: .3, bump: .022, e: .04, s: 8, k: .7 }); },
    appam(p) { p.add(sheet(a => .49 * (1 + .02 * sin(a * 9)), (u, x, z) => .03 + .1 * Math.pow(u, 5) + .05 * (1 - u * u) ** 2 + .004 * wob(x * 4, 0, z * 4), 34, 12, 0), (x, y, z) => { const u = Math.hypot(x, z) / .49; return mix(0xfdf8ea, 0xc88a3c, (u - .72) * 3.2); }); },
    dosa(p) { X.leaf(p); p.add(bend(new T.PlaneGeometry(1, 1, 10, 24), (x, y) => { const a = (y + .5) * PI2 * 1.5, r = (.1 + .03 * a / PI2 * .7) * (1 + .12 * x); return [x * .92, .165 + r * sin(a + 1.2), r * cos(a + 1.2) * 1.15]; }), (x, y, z) => mix(0xf0bc58, 0xc07c2a, .3 + .8 * wob(x * 2.2, y * 3, z * 2.2, 2)), O3, [0, .16, 0]); },
    litti(p) { plate(p); [[-.17, -.1], [.18, -.12], [0, .17]].forEach(([x, z], i) => p.add(lump(16, 11, .05, i), (a, b, c) => mix(0xd8a868, 0x6a3e1c, .3 + wob(a * 2.4, b * 2, c * 2.4, i)), [x, .16, z], O3, [.17, .145, .17])); },
    slice(p) { p.add(bend(new T.SphereGeometry(1, 24, 8), (x, y, z) => [.42 * Math.sign(x) * Math.pow(Math.abs(x), .35), .07 * Math.sign(y) * Math.pow(Math.abs(y), .3) + .07, .42 * Math.sign(z) * Math.pow(Math.abs(z), .35)]), (x, y, z) => Math.max(Math.abs(x), Math.abs(z)) > .37 ? 0xc88a44 : 0xfaf0dc); },
    idli(p) { plate(p); [[-.2, -.1, 0], [.2, -.12, 1], [0, .17, 2]].forEach(([x, z, s]) => p.add(bend(sph(18, 10), (a, y, c) => [a * .205, Math.sign(y) * Math.pow(Math.abs(y), .8) * .085, c * .205]), (a, y, c) => mix(0xf6f0e2, 0xe4dcc8, .4 + .5 * wob(a * 5, y, c * 5, s)), [x, .095, z])); },
    mudde(p) { plate(p); [[-.17, .02], [.19, -.03]].forEach(([x, z], i) => p.add(lump(20, 14, .035, i), (a, y, c) => mix(0xc08c74, 0x9c6a54, .4 + .6 * wob(a * 3, y * 2, c * 3, i)), [x, .185, z], O3, [.185, .17, .185])); },
    rice(p) { katori(p); const Y = u => .3 + .2 * Math.pow(1 - u * u, .7), grain = new T.OctahedronGeometry(1, 0); p.add(sheet(.465, u => Y(u) - .012, 22, 7), 0xf0eadc); for (let i = 0; i < 170; i++) { const u = Math.sqrt((i + .5) / 170), a = i * 2.39996, r = .455 * u; p.add(grain, i % 4 ? 0xfffdf4 : 0xf0e8d4, [r * cos(a), Y(u) + .004, r * sin(a)], [.6 * (rnd(i, 1) - .5), i * 1.7, .6 * (rnd(i, 2) - .5)], [.042, .015, .015]); } },
    blackkheer(p) { const at = fill(p, 0x5a2a4c, { c2: 0x7a4468, s: 3 }); for (let i = 0; i < 46; i++) { const q = at(i, 46, .43); p.add(new T.OctahedronGeometry(1, 0), i % 3 ? 0x2a1026 : 0x4a1c3e, q, [.3, i * 1.7, .2], [.042, .018, .018], 'g'); } for (let i = 0; i < 6; i++) { const q = at(i * 2 + 1, 13, .34); p.add(new T.TorusGeometry(.045, .02, 6, 9, 3.6), 0xf6dfae, [q[0], q[1] + .02, q[2]], [HP, 0, i * 1.3]); } },
    dal(p) { const at = fill(p, 0xf0b020, { c2: 0xe09410, s: 1 }); seeds(p, i => at(i, 14, .4), 14, 0x5a3010, .011); green(p, (i) => at(i + 1, 11, .36), 9); p.add(tube([[-.16, .335, .1], [-.06, .345, .13], [.06, .335, .08]], .018, 6, 6), 0xb02818, O3, O3, 1, 'g'); },
    sambhar(p) { const at = fill(p, 0xc8621c, { c2: 0xa84a12, s: 2 }); [[0xf08020, 5], [0x5a9a3a, 4], [0xe8b060, 3]].forEach(([c, n], k) => { for (let i = 0; i < n; i++) { const q = at(i * 3 + k, 14, .37); p.add(k === 1 ? cyl(.03, .03, .13, 8) : box(.075, .05, .06), c, [q[0], q[1] + .012, q[2]], [k === 1 ? HP : .2, 0, i * 1.4 + k], 1, 'g'); } }); green(p, i => at(i * 2 + 1, 15, .4), 6); },
    saag(p) { const at = fill(p, 0x3c6e22, { c2: 0x24500f, y: .05, rough: .05, s: 4, kind: '' }); for (let i = 0; i < 16; i++) { const q = at(i, 16, .4); p.add(lump(6, 4, .3, i), i % 2 ? 0x2f5f18 : 0x4c8430, q, [0, i, 0], [.055, .02, .04]); } p.add(sheet(a => .15 + .03 * sin(a * 3 + 1), u => .004 * (1 - u), 16, 2), 0xf4d048, [.02, .366, .02], O3, 1, 'g'); p.add(K.rbox(.17, .075, .14, .03), 0xfff6c4, [.02, .395, .02], [.06, .5, .05], 1, 'g'); },
    chhole(p) { plate(p); const g = new Pen(); fill(g, 0xa8541c, { c2: 0x7a3410, s: 5 }); const q = []; for (let i = 0; i < 20; i++) { const u = Math.sqrt((i + .5) / 20) * .37, a = i * 2.39996; q.push([u * cos(a), .325 + .05 * (1 - u * 2), u * sin(a)]); } q.forEach((v, i) => chana(g, v, .068, i)); green(g, i => [q[i * 3 + 1][0], .4, q[i * 3 + 1][2]], 5, 0x3f8a2c, .045); const put = (o, k, x, y, z) => { for (const c in o.k) { const s = o.k[c], t = p.k[c] || (p.k[c] = { p: [], n: [], c: [] }); for (let i = 0; i < s.p.length; i += 3) t.p.push(s.p[i] * k + x, s.p[i + 1] * k + y, s.p[i + 2] * k + z); t.n.push(...s.n); t.c.push(...s.c); } }; put(g, .5, -.21, .012, .02); const b = new Pen(); X.bhatura(b); put(b, .52, .2, .02, -.02); },
    eromba(p) { const at = fill(p, 0xb89a50, { c2: 0x8a8a3a, y: .05, rough: .05, s: 6, kind: '' }); for (let i = 0; i < 13; i++) { const q = at(i, 13, .37); p.add(box(.15, .018, .045), i % 2 ? 0xf6ecc0 : 0xe8d89a, [q[0], q[1] + .012, q[2]], [.2 * rnd(i, 1), i * 1.3, .2 * (rnd(i, 2) - .5)]); } p.add(tube([[-.1, .39, -.1], [.02, .41, -.05], [.14, .385, -.1]], .022, 7, 6), 0xd02818, O3, O3, 1, 'g'); green(p, i => at(i * 2, 15, .38), 7); },
    hawaijar(p) { X.leaf(p); for (let i = 0; i < 44; i++) { const k = i < 26 ? 0 : i < 39 ? 1 : 2, n = [26, 13, 5][k], j = i - [0, 26, 39][k], r = [.23, .16, .08][k] * Math.sqrt((j + .6) / n), a = j * 2.39996 + k; p.add(sph(7, 5), i % 3 ? 0xb87838 : 0x965824, [r * cos(a) * 1.25, .05 + .055 * k, r * sin(a)], [0, i, .3], [.05, .038, .04], 'g'); } },
    chutney(p) { const at = fill(p, 0xf6f4e4, { c2: 0xe4ead0, y: .03, rough: .035, s: 7, kind: '' }); seeds(p, i => at(i * 1.7, 24, .3), 13, 0x2a1a10, .015, .014); [[-.06, .05, .4], [.1, -.04, 2.2], [.02, -.13, 3.6]].forEach(([x, z, a]) => p.add(leafy(.15, .035, .2, .3, 4), 0x2f6a24, [x, .345, z], [0, a, .15])); p.add(tube([[-.16, .345, -.06], [-.1, .36, -.1], [-.02, .35, -.09]], .017, 6, 6), 0xb82418, O3, O3, 1, 'g'); },
    curd(p) { fill(p, 0xfffdf6, { c2: 0xf2efe2, y: .02, rough: .02, s: 2 }); },
    aloo(p) { const at = fill(p, 0xc04a18, { c2: 0x962e0c, s: 8 }); for (let i = 0; i < 8; i++) { const q = at(i, 8, .33); p.add(lump(11, 8, .07, i), (x, y, z) => mix(0xf2c860, 0xd88a28, .3 + wob(x * 5, y * 5, z * 5, i)), [q[0], q[1] + .03, q[2]], [0, i, .2], [.105, .08, .085], 'g'); } green(p, i => { const q = at(i, 8, .33); return [q[0], q[1] + .095, q[2]]; }, 6); },
    fish(p) { const at = fill(p, 0xe0a41c, { c2: 0xc47c10, s: 9 }); p.add(bend(sph(16, 10), (x, y, z) => [x * .29, y * .06, z * .13 * (1 - .35 * x)]), (x, y, z) => mix(0xb87430, 0x7a4418, .4 + 1.2 * Math.max(0, sin(x * 46)) * (z > 0 ? 1 : .6)), [-.03, .36, .0], [0, .25, 0], 1, 'g'); p.add(new T.ConeGeometry(.1, .15, 5).rotateZ(HP).scale(1, .25, 1.25), 0x9a5a22, [.285, .36, -.08], [0, .25, 0], 1, 'g'); p.add(sph(6, 5), 0xffffff, [-.235, .4, .09], O3, .022, 'g'); p.add(sph(5, 4), 0x201008, [-.24, .415, .1], O3, .012, 'g'); green(p, i => at(i * 2 + 3, 19, .43), 7); p.add(tube([[-.2, .335, .24], [-.05, .35, .3], [.1, .335, .27]], .024, 7, 6), 0x4c9a30, O3, O3, 1, 'g'); },
    dhokla(p) { plate(p); [[-.2, -.13], [.04, -.16], [.27, -.06], [-.16, .13], [.1, .11]].forEach(([x, z], i) => { p.add(K.rbox(.21, .13, .19, .025), (a, y, c) => mix(0xf8d238, 0xe4b41e, .4 + wob(a * 6, y * 6, c * 6, i)), [x, .078, z], [0, .12 * (i - 2), 0]); for (let j = 0; j < 4; j++) p.add(sph(5, 4), 0x2c1a10, [x + .13 * (rnd(i * 4 + j, 1) - .5), .147, z + .11 * (rnd(i * 4 + j, 2) - .5)], O3, .012); }); green(p, i => [[-.2, -.13], [.04, -.16], [.27, -.06], [-.16, .13], [.1, .11]][i].flatMap((v, j) => j ? [.125, v] : [v]), 5, 0x3f8a2c, .045); },
    chikki(p) { plate(p); [[-.17, -.08, .1], [.17, -.1, -.1], [0, .15, .05]].forEach(([x, z, a], i) => { p.add(K.rbox(.29, .055, .22, .012), 0xa85a18, [x, .045, z], [0, a, 0], 1, 'g'); for (let j = 0; j < 12; j++) p.add(sph(6, 4), j % 3 ? 0xf0c884 : 0xd89a50, [x + (j % 4 - 1.5) * .066, .072, z + (Math.floor(j / 4) - 1) * .066], [0, j, 0], [.036, .02, .024], 'g'); }); },
    salad(p) { plate(p); for (let i = 0; i < 12; i++) { const a = i / 12 * PI2, c = i % 3, x = .3 * cos(a), z = .3 * sin(a); p.add(cyl(.1, .1, .025, 16), (q, y, w) => { const d = Math.hypot(q - x, w - z); return c === 0 ? d > .075 ? 0x3f8a34 : 0xd8eeb0 : c === 1 ? d > .08 ? 0xd8301e : 0xf06a4a : 0xf08a24; }, [x, .035 + .012 * (i % 2), z], [.12 * sin(a), 0, -.12 * cos(a)], 1, 'g'); } for (let i = 0; i < 4; i++) p.add(new T.TorusGeometry(.1 - .02 * i, .011, 5, 20).rotateX(HP), 0xe6a8c4, [.03 * (i % 2), .04 + .012 * i, .02 * i], O3, 1, 'g'); },
    sprouts(p) { const at = fill(p, 0x9aa850, { c2: 0x7a8a3a, y: .06, kind: '' }); for (let i = 0; i < 26; i++) { const q = at(i, 26, .39), a = i * 1.9; p.add(sph(7, 5), i % 2 ? 0x7f9a3a : 0x96a84a, [q[0], q[1] + .02, q[2]], [0, a, 0], [.045, .032, .032], 'g'); p.add(tube([[q[0], q[1] + .03, q[2]], [q[0] + .05 * cos(a), q[1] + .065, q[2] + .05 * sin(a)], [q[0] + .1 * cos(a + .5), q[1] + .04, q[2] + .1 * sin(a + .5)]], .01, 4, 4), 0xfbf8ea); } },
    milk(p) { glass(p, 0xfdfcf6); }, chhachh(p) { glass(p, 0xf2f2e2); for (let i = 0; i < 5; i++) p.add(sheet(1, u => .1 * u, 7, 1), 0x4c9a34, [.14 * cos(i * 2.4) * (i / 5), .768, .14 * sin(i * 2.4) * (i / 5)], [0, i, 0], .03); }, juice(p) { glass(p, 0xf8981c); },
    water(p) { p.add(lat([[0, .05], [.188, .05], [.254, .76], [0, .76]], 28), 0xffffff, O3, O3, 1, 'c'); glass(p, 0x9fd4ee, .06); },
    fizzy(p) { glass(p, 0x3a1608, .8, 0x6a3418); for (let i = 0; i < 16; i++) p.add(sph(5, 4), 0xe8c8a0, [.2 * Math.sqrt(rnd(i, 1)) * cos(i * 2.4), .805, .2 * Math.sqrt(rnd(i, 1)) * sin(i * 2.4)], O3, .02, 'g'); p.add(cyl(.018, .018, 1.1, 8), 0xe83a4a, [.06, .62, 0], [0, 0, -.16]); },
    paneer(p) { plate(p); [[-.17, -.12, 0], [.07, -.15, 0], [.24, .06, 0], [-.05, .1, 0], [-.23, .13, 0], [.0, -.03, 1]].forEach(([x, z, k], i) => p.add(K.rbox(.17, .13, .16, .02), (a, y, c) => mix(0xfffaec, 0xf0e4c8, .3 + wob(a * 8, y * 8, c * 8, i)), [x, .078 + .13 * k, z], [0, .5 * (rnd(i, 1) - .5), 0])); },
    egg(p) { p.add(bend(sph(20, 14), (x, y, z) => { const q = 1 - .13 * y; return [x * q, y * 1.28, z * q]; }), (x, y, z) => mix(0xf6e2c8, 0xeacba4, .5 + .5 * wob(x * 4, y * 4, z * 4)), [0, .36, 0], [0, 0, 1.35], .37); },
    boiledegg(p) { [[-.21, .02, 0], [.21, -.04, 1]].forEach(([x, z, s]) => { p.add(bend(new T.SphereGeometry(1, 20, 7, 0, PI2, HP, HP), (a, y, c) => [a * .2, y * .13, c * .26]), 0xfffdf6, [x, .135, z], [.06, s * .5, 0], 1, 'g'); p.add(sheet(1, () => 0, 22, 2), 0xfffdf6, [x, .1355, z], [.06, s * .5, 0], [.2, 1, .26], 'g'); p.add(sheet(.115, u => .022 * Math.sqrt(1 - u * u), 18, 4), 0xf09a00, [x, .137, z + .01], [.06, 0, 0]); }); },
    meat(p) { plate(p); p.add(bend(sph(18, 12), (x, y, z) => [x * .27, y * .13, z * .19 * (1 + .25 * x)]), (x, y, z) => mix(0xc87a30, 0x8a4418, .4 + wob(x * 3, y * 3, z * 3)), [.08, .14, 0], [0, .3, 0], 1, 'g'); p.add(cyl(.03, .036, .26, 8), 0xf6ecd8, [-.28, .12, .11], [0, .3, HP]); for (const z of [-.028, .028]) p.add(sph(7, 5), 0xf6ecd8, [-.4, .12, .147 + z], O3, .042); green(p, i => [.28 - .1 * i, .04, .28], 4, 0x3f8a2c, .06); },
    ghee(p) { p.add(lat([[0, .03], [.27, .03], [.3, .1], [.3, .5], [0, .5]], 26), (x, y) => y > .49 ? 0xffe680 : 0xf6c22c, O3, O3, 1, 'g'); p.add(lat([[0, 0], [.29, 0], [.32, .06], [.32, .6], [.28, .68], [.28, .76], [.265, .76], [.265, .68], [.305, .6], [.305, .08], [0, .025]], 28), 0xffffff, O3, O3, 1, 'c'); p.add(cyl(.3, .3, .1, 26), 0xc83a2a, [0, .8, 0], O3, 1, 'g'); },
    butter(p) { p.add(K.rbox(.84, .05, .5, .02), 0xf4f6f8, [0, .025, 0], O3, 1, 'g'); p.add(K.rbox(.52, .2, .28, .02), 0xffe06a, [-.06, .15, 0], O3, 1, 'g'); p.add(K.rbox(.035, .19, .27, .012), 0xffe88a, [.25, .13, 0], [0, 0, -.5], 1, 'g'); },
    oil(p) { p.add(lat([[0, .02], [.17, .02], [.185, .06], [.185, .52], [.13, .64], [0, .64]], 24), 0xf4bc1c, O3, O3, 1, 'g'); p.add(lat([[0, 0], [.18, 0], [.2, .04], [.2, .54], [.07, .74], [.07, .88], [.055, .88], [.055, .75], [.185, .54], [.185, .05], [0, .02]], 26), 0xffffff, O3, O3, 1, 'c'); p.add(cyl(.08, .08, .1, 16), 0xd8342e, [0, .92, 0], O3, 1, 'g'); },
    sugar(p) { fill(p, 0xfcfcfc, { c2: 0xe8ecf2, y: .16, rough: .02, kind: '' }); for (let i = 0; i < 5; i++) p.add(box(.09, .09, .09), 0xffffff, [.12 * cos(i * 2.4), .46 - .015 * i, .12 * sin(i * 2.4)], [i, i * 2, 0]); }, salt(p) { fill(p, 0xfafcfe, { c2: 0xdfe6ec, y: .14, rough: .015, kind: '' }); },
    chips(p) { fill(p, 0xe0a030, { y: .05, kind: '' }); for (let i = 0; i < 20; i++) { const u = Math.sqrt((i + .5) / 20) * .38, a = i * 2.4; p.add(bend(sheet(.13, () => 0, 12, 2), (x, y, z) => [x, 3.2 * x * x - 1.6 * z * z, z]), i % 3 ? 0xf6c84a : 0xe8a830, [u * cos(a), .36 + .13 * (1 - u * 2.4) + .05 * rnd(i, 3), u * sin(a)], [rnd(i, 1) * 1.4 - .7, a, rnd(i, 2) * 1.4 - .7]); } },
    candy(p) { [[-.24, .05, 0xe8304a, .3], [.2, -.12, 0x38a0e0, -.5], [.08, .2, 0x4cb84a, .9]].forEach(([x, z, c, a]) => { p.add(sph(14, 9), (X, Y, Z) => sin((X + Y) * 40) > 0 ? c : 0xffffff, [x, .11, z], [0, a, 0], [.14, .11, .11], 'g'); for (const s of [-1, 1]) p.add(new T.ConeGeometry(.1, .13, 7).rotateZ(s * HP), c, [x + s * .19 * cos(a), .11, z - s * .19 * sin(a)], [0, a, 0], [1, 1, .6], 'g'); }); },
    nuts(p) { for (let i = 0; i < 9; i++) { const u = Math.sqrt((i + .4) / 9) * .36, a = i * 2.4; nut(p, [u * cos(a), .07 + (i < 2 ? .1 : 0), u * sin(a)], a * 1.7, .17); } },
    banana(p) { for (let i = 0; i < 3; i++) { const a = (i - 1) * .38, P = [], n = 9; const g = tube([[-.42, .3, 0], [-.3, .13, 0], [-.05, .05, 0], [.22, .1, 0], [.44, .28, 0]], .085, 14, 7), c = new T.CatmullRomCurve3([[-.42, .3, 0], [-.3, .13, 0], [-.05, .05, 0], [.22, .1, 0], [.44, .28, 0]].map(q => new T.Vector3(...q))), v = g.attributes.position; for (let j = 0; j < v.count; j++) { const u = Math.floor(j / 8) / 14, q = c.getPointAt(u), k = Math.min(1, .3 + 5 * u, .22 + 5 * (1 - u)); v.setXYZ(j, q.x + (v.getX(j) - q.x) * k, q.y + (v.getY(j) - q.y) * k, q.z + (v.getZ(j) - q.z) * k); } g.computeVertexNormals(); p.add(g, (x, y, z) => { const e = Math.hypot(x, z); return x < -.38 * cos(a) ? 0x6a7a2a : e > .42 ? 0x4a3414 : mix(0xffd83a, 0xf0be20, .5 + wob(x * 2, y, z * 2, i)); }, [0, .06, .04 * Math.abs(i - 1)], [-.1 * i, a, 0], 1, 'g'); } },
    apple(p) { fruit(p, 0xd82a2a, 0xf0a040, { r: .46, sy: .9, pit: .22 }); stem(p, .2, .84); p.add(leafy(.24, .06, .2), 0x4c9a34, [.02, .84, 0], [0, .4, .4]); },
    mango(p) { p.add(bend(sph(20, 13), (x, y, z) => [x * .5 + .05 * y * y, y * .33 * (1 + .12 * x), z * .3]), (x, y, z) => mix(0xffb81e, 0xe8602a, .15 + 1.2 * (x + .1) + .3 * wob(x * 2, y * 2, z * 2)), [0, .33, 0], O3, 1, 'g'); p.add(cyl(.015, .02, .09, 6), 0x5a4020, [.5, .42, 0], [0, 0, -1]); },
    orange(p) { fruit(p, 0xf88a14, 0xf0760a, { r: .47, sy: .94, pit: .06, k: .012 }); p.add(sph(6, 4), 0x4a7a2a, [0, .86, 0], O3, [.04, .02, .04]); p.add(leafy(.26, .07, .2), 0x3f8a34, [.02, .86, 0], [0, .5, .25]); },
    lemon(p) { p.add(bend(sph(18, 12), (x, y, z) => { const e = Math.abs(x) > .86 ? 1.22 : 1; return [x * .46 * e, y * .32, z * .32]; }), (x, y, z) => mix(0xffe22e, 0xf0c818, .5 + wob(x * 2, y * 2, z * 2)), [0, .32, 0], [0, .3, 0], 1, 'g'); },
    guava(p) { fruit(p, 0xb4d24a, 0xd8e070, { r: .34, sy: 1.02, x: -.17, pit: .06 }); p.add(new T.SphereGeometry(1, 18, 7, 0, PI2, HP, HP), 0xa8c840, [.27, .28, .1], [.35, 0, -.25], .27, 'g'); p.add(sheet(.27, () => 0, 20, 5), (x, y, z) => Math.hypot(x - .27, z - .1) > .22 ? 0xeef0c0 : 0xf28a90, [.27, .281, .1], [.35, 0, -.25], 1, 'g'); for (let i = 0; i < 12; i++) { const r = .05 + .06 * (i % 2), a = i * .524; p.add(sph(5, 4), 0xf8e8c0, [.27 + r * cos(a), .29 + r * cos(a) * -.25 - r * sin(a) * .35, .1 + r * sin(a)], O3, .016); } },
    papaya(p) { p.add(bend(new T.SphereGeometry(1, 22, 9, 0, PI2, HP, HP), (x, y, z) => [x * .5 * (1 - .12 * z * z), y * .25, z * .27 * (1 + .25 * x)]), (x, y, z) => mix(0xe8a020, 0x6a9a34, .4 + x), [0, .25, 0], [.25, 0, 0], 1, 'g'); p.add(sheet(1, u => u < .5 ? -.12 * (1 - u * u * 4) : 0, 26, 8), (x, y, z) => y < .23 ? 0xf08a30 : 0xf86a1c, [0, .252, 0], [.25, 0, 0], [.49, 1, .265], 'g'); for (let i = 0; i < 22; i++) { const u = Math.sqrt((i + .5) / 22) * .4, a = i * 2.4; p.add(sph(5, 4), 0x18120e, [u * cos(a) * .5, .19 - u * sin(a) * .06, u * sin(a) * .27], O3, .024, 'g'); } },
    amla(p) { [[-.24, .02], [.2, -.14], [.08, .24]].forEach(([x, z], i) => p.add(bend(sph(24, 10), (a, y, c) => { const t = Math.atan2(c, a), q = 1 - .05 * Math.pow(Math.abs(cos(t * 3)), 12); return [a * q, y * .92, c * q]; }), (a, y, c) => mix(0xc8dc5a, 0xa8c43c, .5 + .5 * y), [x, .21, z], [.1, i, .1], .225, 'g')); },
    pomegranate(p) { fruit(p, 0xc02a34, 0xe05a3a, { r: .36, sy: .96, x: -.14, z: -.08, pit: 0 }); p.add(new T.CylinderGeometry(.09, .05, .12, 7, 1, true), 0xb8342a, [-.14, .73, -.08]); p.add(new T.SphereGeometry(1, 18, 7, 0, PI2, HP, HP), 0xc83a34, [.24, .24, .18], [.5, 0, -.2], .25, 'g'); p.add(sheet(.25, () => 0, 20, 3), 0xfaf0d0, [.24, .241, .18], [.5, 0, -.2]); for (let i = 0; i < 26; i++) { const u = .2 * Math.sqrt((i + .5) / 26), a = i * 2.4, x = u * cos(a), z = u * sin(a); p.add(sph(6, 4), 0xd01238, [.24 + x, .255 + x * .16 - z * .5, .18 + z], O3, .034, 'g'); } },
    carrot(p) { p.add(bend(lat([[0, 0], [.02, .02], [.07, .3], [.105, .62], [.115, .72], [.07, .78], [0, .78]], 16), (x, y, z) => { const q = 1 + .03 * sin(y * 46); return [x * q, y, z * q]; }), (x, y) => mix(0xf88a1c, 0xd86a0c, .4 + .6 * sin(y * 46)), [.38, .11, 0], [0, 0, HP], 1); for (let i = 0; i < 7; i++) blade(p, .28 + .08 * rnd(i, 1), .03, [-.38, .11, 0], Math.PI + (i - 3) * .22, .15 + .2 * rnd(i, 2), .3, i % 2 ? 0x3f8a2c : 0x5aa83c); },
    tomato(p) { fruit(p, 0xe02a1a, 0xf04a24, { r: .48, sy: .8, pit: .16 }); for (let i = 0; i < 5; i++) p.add(leafy(.2, .035, .25), 0x3f8a2c, [0, .7, 0], [0, i * 1.257, .1]); stem(p, .12, .74, 0x4c7a2a, .025); },
    potato(p) { p.add(lump(20, 14, .07, 3), (x, y, z) => mix(0xe0ba7c, 0xc4965a, .4 + .7 * wob(x * 3, y * 3, z * 3, 2)), [-.06, .3, 0], [0, .3, 0], [.42, .3, .32]); [[.02, .5, .2], [-.24, .46, .18], [.2, .36, .2]].forEach(q => p.add(sph(6, 4), 0x9a7040, q, O3, [.03, .018, .02])); },
    onion(p) { p.add(lat([[0, 0], [.12, .01], [.36, .16], [.44, .36], [.34, .56], [.12, .7], [.05, .84], [.02, .94]], 26), (x, y, z) => mix(0xb0386a, 0xe08aa8, .4 + .5 * sin(Math.atan2(z, x) * 13)), O3, O3, 1, 'g'); for (let i = 0; i < 6; i++) p.add(tube([[0, .01, 0], [.05 * cos(i), -.0, .05 * sin(i)], [.12 * cos(i), .01, .12 * sin(i)]], .008, 3, 4), 0xe8dcc0); },
    spinach(p) { for (let i = 0; i < 11; i++) { const a = (i - 5) * .23, l = .34 + .1 * rnd(i, 2), h = .05 + .02 * i; p.add(tube([[-.42, .06, 0], [-.2, .06 + h * .5, -.1 * sin(a)], [-.42 + .42 * cos(a), .04 + h, -.42 * sin(a)]], .014, 5, 5), 0xa8c868); p.add(leafy(l, .12, .25, .3, 6), i % 2 ? 0x2f7a28 : 0x46953a, [-.42 + .42 * cos(a), .04 + h, -.42 * sin(a)], [.2 * (rnd(i, 1) - .5), a, .15]); } p.add(new T.TorusGeometry(.055, .014, 6, 14).rotateY(HP), 0xd8b048, [-.33, .07, 0]); },
    chilli(p) { for (let i = 0; i < 3; i++) { const a = i * .5 - .4, z = (i - 1) * .17; p.add(tube([[-.4, .06, z], [-.1, .07, z + .02], [.2, .07, z], [.42, .12, z - .06]], .05 - .006 * i, 10, 8), (x) => mix(0x4aa82c, 0x2f8420, .5 + x), O3, [0, a * .3, 0], 1, 'g'); p.add(sph(7, 5), 0x3a7a24, [-.41, .06, z + .4 * sin(a * .3)], O3, [.05, .052, .052]); p.add(tube([[-.43, .06, z + .12 * a], [-.5, .09, z + .12 * a]], .014, 3, 5), 0x4c7a2a); } },
    coconut(p) { p.add(lump(18, 12, .05, 2), (x, y, z) => mix(0x7a4c26, 0x4a2a12, .5 + .5 * sin(Math.atan2(z, y) * 24)), [-.2, .29, -.08], O3, .3); p.add(new T.SphereGeometry(1, 22, 8, 0, PI2, HP, HP), 0x6a3e1c, [.22, .27, .12], [.62, 0, -.12], .28); p.add(sheet(.28, u => u > .86 ? 0 : -.17 * Math.sqrt(1 - (u / .86) ** 2), 26, 9), (x, y, z) => { const r = Math.hypot(x - .22, (z - .12) / .82); return r > .262 ? 0x5a3214 : 0xf0eee6; }, [.22, .272, .12], [.62, 0, -.12], 1, 'g'); },
    cob(p, k = 1) { p.add(lat([[0, 0], [.09, .02], [.115, .15], [.11, .5], [.07, .76], [0, .84]], 12), 0xf0b81e, [.42, .12, 0], [0, 0, HP], k); const g = new T.OctahedronGeometry(1.25, 0); for (let i = 0; i < 15; i++) for (let j = 0; j < 12; j++) { const y = .05 + i * .05, r = y < .5 ? .112 : .112 - .15 * (y - .5) ** 1.1, a = (j + (i % 2) * .5) / 12 * PI2; if (sin(a) < -.75) continue; p.add(g, (i + j * 3) % 7 ? 0xffcc28 : 0xf4b414, [.42 - y, .12 + r * sin(a), r * cos(a)], O3, [.028, .024, .026], 'g'); } for (let i = 0; i < 5; i++) p.add(leafy(.55, .1, .1, .5, 5), i % 2 ? 0x9ac45a : 0x7fae42, [.44, .1, (i - 2) * .03], [(i - 2) * .5, Math.PI + (i - 2) * .55, .12 + .1 * Math.abs(i - 2)]); },
    beetroot(p) { fruit(p, 0x8a1a44, 0x6a1034, { r: .32, sy: .95, pit: 0 }); p.add(new T.ConeGeometry(.05, .2, 8), 0x6a1034, [.27, .1, .0], [0, 0, 1.9]); for (let i = 0; i < 6; i++) { const a = i * 1.05; p.add(tube([[0, .58, 0], [.06 * cos(a), .7, .06 * sin(a)], [.12 * cos(a), .8, .12 * sin(a)]], .016, 4, 5), 0xc03060); p.add(leafy(.3, .08, .3), i % 2 ? 0x3f8a34 : 0x56a044, [.12 * cos(a), .8, .12 * sin(a)], [0, -a, .8]); } },
    radish(p) { p.add(lat([[0, 0], [.02, .05], [.08, .35], [.1, .62], [.07, .74], [0, .76]], 16), (x, y) => y > 0 ? 0xfcfaf2 : 0xfcfaf2, [.42, .11, 0], [0, 0, HP], 1, 'g'); for (let i = 0; i < 6; i++) blade(p, .34, .055, [-.33, .11, 0], Math.PI + (i - 2.5) * .24, .25 * rnd(i, 1) + .1, .3, i % 2 ? 0x3f8a2c : 0x5aa83c); },
    pea(p) { for (let k = 0; k < 3; k++) { const z = (k - 1) * .27, c = 0x6ab03a; p.add(bend(new T.SphereGeometry(1, 16, 6, 0, PI2, HP, HP), (x, y, w) => [x * .44, y * .1 + .06 * x * x, w * .1]), c, [0, .13, z], [0, k * .2 - .2, 0], 1, 'g'); for (let i = 0; i < 6; i++) p.add(sph(8, 6), 0x8acc48, [(i - 2.5) * .125 * cos(k * .2 - .2), .125, z - (i - 2.5) * .125 * sin(k * .2 - .2)], O3, .06, 'g'); } }
  };
  function nut(p, q, a, s) { p.add(bend(sph(9, 7), (x, y, z) => { const w = 1 - .3 * Math.exp(-x * x * 9); return [x * .55, y * .24 * w, z * .24 * w]; }), (x, y, z) => mix(0xd8a860, 0xb8844a, .5 + .6 * wob(x * 9, y * 9, z * 9)), q, [0, a, .1], s); }

  /* ---------- harvest in a basket ---------- */
  const C = F.C = { maize: ['maize', 'cobs'], wheat: ['wheat', 'grain'], mustard: ['mustard', 'leaves and seeds'], chickpea: ['chickpea', 'seeds'], rice: ['rice', 'grain'], blackrice: ['black rice', 'grain'], ragi: ['ragi', 'grain'], urad: ['urad', 'seeds'], coconut: ['coconut', 'nuts'], bamboo: ['bamboo', 'young shoots'], soya: ['soya bean', 'seeds'], bajra: ['bajra', 'grain'], groundnut: ['groundnut', 'nuts'], potato: ['potato', 'tubers'], pond: ['fish pond', 'fish'] };
  for (const k in C) C[k] = { n: C[k][0], h: C[k][1] };
  /* grain: [colour, second colour, length, width] */
  const GR = { wheat: [0xd09a4a, 0xb87a30, .05, .024], rice: [0xfbf6e6, 0xeadfc4, .05, .017], blackrice: [0x2c1428, 0x4a2440, .05, .017], ragi: [0xa04428, 0x7a2c1a, .02, .02], urad: [0x2a2a2e, 0x46464c, .034, .026], chickpea: [0xe0b070, 0xc88e48, .045, .04], soya: [0xf0dca0, 0xdcc07a, .042, .037], bajra: [0xa8a488, 0x86866a, .026, .022] };
  const pileY = u => .2 + .17 * (1 - u * u);
  const B = {
    maize(p) { for (let i = 0; i < 6; i++) { const a = -.5 + (i % 3) * .5, y = i < 3 ? .3 : .42, z = i < 3 ? (i - 1) * .2 : (i - 4) * .16; p.add(lat(Array.from({ length: 15 }, (_, j) => [j === 14 ? 0 : (.1 - .045 * Math.max(0, j / 14 - .5) * 2) * (j ? 1 : .5) * (j % 2 ? 1 : .86), -.33 + .66 * j / 14]), 12), (x, Y, Z) => sin(x * 133) > -.4 ? 0xffd030 : 0xe8a414, [0, y, z], [0, a, HP], 1, 'g'); p.add(leafy(.3, .07, -.2, .4), 0x8aba4a, [-.24 * cos(a), y, z + .24 * sin(a)], [0, Math.PI + a, .3]); } },
    mustard(p) { for (let i = 0; i < 16; i++) { const a = i * 2.4; p.add(leafy(.42, .1, .3, .3, 5), [0x3f8a2c, 0x5aa83c, 0x2f7424][i % 3], [.12 * cos(a), .24 + .008 * i, .12 * sin(a)], [0, -a, .5 + .35 * rnd(i, 1)]); } for (let i = 0; i < 14; i++) p.add(sph(5, 4), 0xffd820, [.17 * cos(i * 2.4) * Math.sqrt(i / 14), .5 + .06 * rnd(i, 3), .17 * sin(i * 2.4) * Math.sqrt(i / 14)], O3, .034); },
    coconut(p) { [[-.18, .3, -.1], [.18, .3, -.12], [0, .3, .16], [0, .5, -.02]].forEach((q, i) => { if (i === 2) { p.add(new T.SphereGeometry(1, 16, 6, 0, PI2, HP, HP), 0x6a3e1c, q, [.7, 0, 0], .2); p.add(sheet(.2, u => u > .84 ? 0 : -.1 * Math.sqrt(1 - (u / .84) ** 2), 18, 6), (x, y, z) => Math.hypot(x, (z - .16) / .77) > .18 ? 0x5a3214 : 0xf0eee6, q, [.7, 0, 0], 1, 'g'); } else p.add(lump(13, 9, .06, i), (x, y, z) => mix(0x7a4c26, 0x4a2a12, .5 + .5 * sin(Math.atan2(z - q[2], y - q[1]) * 18)), q, O3, .19); }); },
    bamboo(p) { [[-.24, .1, .5], [0, -.06, .06], [.22, .06, -.45], [.05, .2, -.15]].forEach(([x, z, a], i) => { p.add(lat([[.1, 0], [.11, .08], [.075, .34], [.02, .54], [0, .58]], 12), (X, y) => mix(0xe8d8a0, 0x8a6a34, (y - .2) * 1.7 + .3 * sin(y * 40)), [x, .2, z], [0, 0, a]); for (let j = 0; j < 4; j++) { const s = Math.sin(a), c = Math.cos(a), h = .06 + .11 * j; p.add(leafy(.2, .06, -.3, .5, 3), j % 2 ? 0x9a7a3c : 0x6f8a3a, [x - s * h + .07 * cos(j * 2.4), .2 + c * h, z + .07 * sin(j * 2.4)], [0, -j * 2.4, 1.15 + a * cos(j * 2.4)]); } }); },
    groundnut(p) { for (let i = 0; i < 22; i++) { const u = Math.sqrt((i + .5) / 22), a = i * 2.4; nut(p, [.38 * u * cos(a), pileY(u) + .03, .38 * u * sin(a)], a * 1.7, .16); } p.add(sheet(.44, u => pileY(u) - .03, 16, 4), 0xa87840); },
    potato(p) { for (let i = 0; i < 13; i++) { const u = Math.sqrt((i + .3) / 13), a = i * 2.4; p.add(lump(9, 7, .12, i), (x, y, z) => mix(0xd0a062, 0x9a6c36, .4 + wob(x * 4, y * 4, z * 4, i)), [.34 * u * cos(a), pileY(u) + .04, .34 * u * sin(a)], [0, a, .2], [.14, .1, .11]); } },
    pond(p) { [[-.05, .3, -.13, .15], [.06, .33, .08, -.2], [-.02, .42, -.02, .02]].forEach(([x, y, z, a], i) => { p.add(bend(sph(14, 9), (q, h, w) => [q * .3, h * .1 * (1 - .3 * q), w * .06]), (q, h, w) => h > y + .03 ? 0x4a6a7a : mix(0xc8d6dc, 0x9ab0ba, .5 + .5 * sin(q * 60) * sin(h * 70)), [x, y, z], [-.5, a, 0], 1, 's'); p.add(new T.ConeGeometry(.1, .16, 4).rotateZ(HP).scale(1, 1.2, .2), 0x6a8a98, [x + .33 * cos(a), y, z - .33 * sin(a)], [-.5, a, 0], 1, 's'); p.add(sph(6, 4), 0x101418, [x - .22 * cos(a), y + .03, z + .22 * sin(a) + .055], O3, .018, 'g'); }); }
  };
  const weave = (x, y, z) => { const a = Math.atan2(z, x); return sin(a * 22 + Math.floor(y * 26) * Math.PI) > 0 ? 0xd8a050 : 0xb07a34; };
  const drawBasket = k => p => { p.add(lat([[0, .01], [.34, .01], [.34, 0], [.42, .1], [.485, .24], [.47, .25], [.4, .11], [.32, .03], [0, .03]], 44), weave); p.add(new T.TorusGeometry(.48, .022, 6, 36).rotateX(HP), 0x9a6428, [0, .245, 0]); if (B[k]) return B[k](p); const [c, c2, l, w] = GR[k], n = l > .035 ? 130 : 200, g = l > .035 ? sph(5, 4) : new T.OctahedronGeometry(1, 0), big = 1.35; p.add(sheet(.455, u => pileY(u) - .012, 24, 7), (x, y, z) => mix(c, c2, .6 + .5 * wob(x * 9, 0, z * 9))); for (let i = 0; i < n; i++) { const u = Math.sqrt((i + .5) / n), a = i * 2.39996; p.add(g, i % 3 ? c : c2, [.44 * u * cos(a), pileY(u), .44 * u * sin(a)], [.5 * (rnd(i, 1) - .5), i * 1.7, .5 * (rnd(i, 2) - .5)], [l * big * .75, w * big, w * big]); } };

  /* ---------- plants, 1 high ---------- */
  const GR1 = 0x5a9a34, GR2 = 0x7ab848, up = (p, x, z, h, r, c) => p.add(cyl(r * .7, r, h, 6), c, [x, h / 2, z]);
  const clump = (p, n, l, w, c, c2, y = 0, t0 = 1, spread = .03) => { for (let i = 0; i < n; i++) { const a = i * 2.4; blade(p, l * (.8 + .4 * rnd(i, 1)), w, [spread * cos(a), y * rnd(i, 4), -spread * sin(a)], a, t0 + .35 * rnd(i, 2), .5, i % 2 ? c : c2, 4); } };
  /* three leaves on a stalk, as pulses have them */
  const bush = (p, o) => { for (let i = 0; i < o.n; i++) { const a = i * 2.4, h = o.h * (.35 + .65 * i / o.n), r = o.r * (1.05 - .45 * i / o.n), e = [r * cos(a), h, -r * sin(a)]; p.add(tube([[0, h * .35, 0], [e[0] * .5, h * .8, e[2] * .5], e], .009, 4, 4), 0x8aaa50); for (const k of [-1, 0, 1]) p.add(leafy(o.l, o.w, .35, .2, 3), (i + k) % 2 ? o.c : o.c2, e, [0, a + k * 1.25, .25]); if (o.pod && i % 2) for (let j = 0; j < 2; j++) p.add(sph(6, 4), o.pod, [r * .55 * cos(a + .5 + j), h * .72, -r * .55 * sin(a + .5 + j)], [.2, a, 1.2], o.ps); } p.add(cyl(.012, .02, o.h * .9, 6), 0x7a9a48, [0, o.h * .45, 0]); };
  const PL = {
    maize(p) { up(p, 0, 0, .92, .028, 0x8ab04a); for (let i = 0; i < 9; i++) blade(p, .46 - .02 * Math.abs(i - 4), .045, [0, .12 + .085 * i, 0], i * Math.PI + .6 * (rnd(i, 1) - .5) + .3, .85, .95, i % 2 ? GR1 : GR2, 6); [[.055, .44, -.4], [-.05, .58, .4]].forEach(([x, y, a]) => { p.add(sph(9, 7), 0x9ac45a, [x, y - .03, .03], [0, 0, a], [.045, .1, .045]); p.add(sph(9, 7), (X, Y, Z) => sin(Y * 160) * sin(X * 150) > -.2 ? 0xffc824 : 0xe09a10, [x * 1.25, y + .03, .045], [0, 0, a], [.038, .1, .038], 'g'); p.add(sph(6, 4), 0xa85a2a, [x * 1.9, y + .13, .045], O3, [.02, .035, .02]); }); for (let i = 0; i < 6; i++) p.add(tube([[0, .88, 0], [.05 * cos(i), .95, .05 * sin(i)], [.1 * cos(i), 1, .1 * sin(i)]], .009, 3, 4), 0xe0c060); },
    wheat(p) { clump(p, 12, .5, .018, 0xc8b048, 0xa8b04a); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .03 + .12 * Math.sqrt(i / 9), x = r * cos(a), z = r * sin(a), h = .74 + .1 * rnd(i, 1); p.add(tube([[x * .4, 0, z * .4], [x * .8, h * .6, z * .8], [x * 1.3, h, z * 1.3]], .008, 4, 4), 0xc8a840); for (let j = 0; j < 7; j++) p.add(sph(5, 4), j % 2 ? 0xe8b848 : 0xd09a30, [x * (1.3 + .05 * j) + .012 * (j % 2 ? 1 : -1), h + .024 * j, z * (1.3 + .05 * j)], [0, 0, j % 2 ? -.4 : .4], [.016, .026, .016]); for (let j = 0; j < 4; j++) p.add(cyl(.001, .003, .13, 3), 0xe8c868, [x * 1.65 + .02 * (j - 1.5), h + .22, z * 1.65], [0, 0, -.2 * (j - 1.5)]); } },
    rice(p) { ricey(p, 0xf0cc58, 0xd8ac38); }, blackrice(p) { ricey(p, 0x4a2440, 0x2c1428); },
    ragi(p) { clump(p, 13, .55, .022, GR1, GR2); for (let i = 0; i < 6; i++) { const a = i * 2.4, r = .05 + .1 * (i % 3) / 2, x = r * cos(a), z = r * sin(a), h = .68 + .12 * rnd(i, 1); p.add(tube([[x * .3, 0, z * .3], [x, h, z]], .01, 3, 5), 0x9ab05a); for (let j = 0; j < 5; j++) { const b = j * 1.257; p.add(tube([[x, h, z], [x + .055 * cos(b), h + .07, z + .055 * sin(b)], [x + .06 * cos(b), h + .14, z + .06 * sin(b)], [x + .02 * cos(b), h + .175, z + .02 * sin(b)]], .02, 6, 6), (X, Y) => sin(Y * 190) > 0 ? 0xa04a28 : 0x7a3018); } } },
    bajra(p) { for (let i = 0; i < 4; i++) { const a = i * 1.7, x = .1 * cos(a) * (i ? 1 : 0), z = .1 * sin(a) * (i ? 1 : 0), h = .72 - .06 * i; up(p, x, z, h, .016, 0x9ab05a); for (let j = 0; j < 5; j++) blade(p, .36, .026, [x, .1 + .12 * j, z], j * Math.PI + a, .9, .8, j % 2 ? GR1 : GR2, 4); p.add(lat([[0, 0], [.03, .01], [.036, .1], [.03, .22], [0, .27]], 9), (X, Y, Z) => sin(Y * 150) * sin(Math.atan2(Z - z, X - x) * 7) > 0 ? 0xb0a878 : 0x86805a, [x, h - .02, z]); } },
    mustard(p) { for (let k = 0; k < 3; k++) { const X0 = .16 * cos(k * 2.1), Z0 = .16 * sin(k * 2.1), h = .82 + .06 * k; up(p, X0, Z0, h, .014, 0x8ab050); for (let i = 0; i < 6; i++) blade(p, .32 - .03 * i, .075 - .008 * i, [X0, .06 + .09 * i, Z0], i * 2.4 + k, .55, .6, i % 2 ? 0x4c9432 : 0x67ac42, 4); for (let j = 0; j < 4; j++) { const e = [X0 + (j ? .1 * cos(j * 2.1 + k) : 0), h + (j ? -.06 : .1), Z0 + (j ? .1 * sin(j * 2.1 + k) : 0)]; p.add(tube([[X0, h - .16, Z0], e], .007, 2, 4), 0x9ac05a); for (let i = 0; i < 8; i++) { const w = i * 2.4, r = .045 * Math.sqrt(i / 7); p.add(sph(5, 3), i % 3 ? 0xffd81c : 0xf4c008, [e[0] + r * cos(w), e[1] + .03 - r * .6, e[2] + r * sin(w)], O3, [.021, .014, .021]); } } } },
    chickpea(p) { bush(p, { n: 20, h: .82, r: .34, l: .11, w: .035, c: 0x5a9a44, c2: 0x7ab45a, pod: 0xb0c860, ps: [.045, .032, .032] }); },
    urad(p) { bush(p, { n: 13, h: .8, r: .36, l: .2, w: .07, c: 0x3f8a34, c2: 0x56a044, pod: 0x4a3a24, ps: [.1, .017, .017] }); },
    soya(p) { bush(p, { n: 13, h: .9, r: .32, l: .19, w: .075, c: 0x4a8a3a, c2: 0x68a850, pod: 0xb8b060, ps: [.085, .027, .025] }); },
    groundnut(p) { bush(p, { n: 16, h: .55, r: .36, l: .13, w: .05, c: 0x4c9a34, c2: 0x68b04a }); for (let i = 0; i < 9; i++) { const a = i * .7, r = .2 + .16 * rnd(i, 1); nut(p, [r * cos(a), .03, r * sin(a)], a * 2, .13); p.add(tube([[r * .5 * cos(a), .16, r * .5 * sin(a)], [r * cos(a), .04, r * sin(a)]], .005, 2, 3), 0xb89a5a); } },
    potato(p) { bush(p, { n: 14, h: .62, r: .34, l: .19, w: .075, c: 0x3f8034, c2: 0x5a9a48 }); for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) p.add(sph(5, 3), 0xf6f0fa, [.16 * cos(i * 2.1) + .03 * cos(j * 1.26), .68, .16 * sin(i * 2.1) + .03 * sin(j * 1.26)], O3, [.024, .01, .024]); for (let i = 0; i < 5; i++) p.add(lump(8, 6, .12, i), 0xc89a5a, [.3 * cos(i * 1.3 + .5), .04, .3 * sin(i * 1.3 + .5)], [0, i, 0], [.08, .055, .06]); },
    coconut(p) { p.add(tube([[0, 0, 0], [.02, .3, 0], [.05, .6, 0], [.04, .8, 0]], .035, 10, 8), (x, y) => sin(y * 90) > .5 ? 0x7a5a3a : 0xa8845a); for (let i = 0; i < 11; i++) { const a = i * 2.4, t = .75 - .09 * (i % 5); p.add(bend(leafy(.46, .09, 1.1, -.5, 7), (x, y, z) => [x, y, z * (.75 + .35 * Math.sign(sin(x * 60)))]), i % 2 ? 0x3f8a34 : 0x5aa442, [.04, .81, 0], [0, a, t]); } for (let i = 0; i < 6; i++) p.add(sph(8, 6), i % 2 ? 0x7a9a3a : 0x9a7a34, [.04 + .065 * cos(i * 1.05), .755, .065 * sin(i * 1.05)], O3, [.043, .05, .043], 'g'); },
    bamboo(p) { for (let k = 0; k < 6; k++) { const x = .16 * cos(k * 2.4) * Math.sqrt(k / 6), z = .16 * sin(k * 2.4) * Math.sqrt(k / 6), h = .98 - .07 * k, l = .14 * (k % 2 ? 1 : -1); for (let j = 0; j < 6; j++) { const u = j / 6, q = l * u * u; p.add(cyl(.019 - .001 * j, .02 - .001 * j, h / 6 - .008, 7), j % 2 ? 0x8aba44 : 0x7aac38, [x + q, h * (u + 1 / 12), z], [0, 0, -l * u]); p.add(cyl(.023 - .001 * j, .023 - .001 * j, .01, 7), 0xd8d890, [x + q, h * u + .004, z]); if (j > 2) for (let m = 0; m < 3; m++) blade(p, .17, .017, [x + q, h * (u + .06), z], m * 2.1 + j + k, .3, .5, m % 2 ? 0x4c9434 : 0x68ac44, 3); } } p.add(lat([[.05, 0], [.055, .04], [.03, .17], [0, .27]], 9), (x, y) => mix(0xb08a48, 0x6a8a3a, y * 4), [.25, 0, .16]); p.add(lat([[.04, 0], [.045, .03], [.02, .12], [0, .19]], 9), (x, y) => mix(0xb08a48, 0x6a8a3a, y * 5), [-.22, 0, .2]); },
    pond(p) { p.add(sheet(a => .47 * (1 + .05 * sin(a * 3)), () => .02, 28, 3), (x, y, z) => mix(0x3f9ac8, 0x7ac4e0, .5 + .7 * wob(x * 2, 0, z * 2)), O3, O3, [1, 1, .8], 'g'); for (let i = 0; i < 22; i++) { const a = i / 22 * PI2; p.add(lump(6, 4, .2, i), i % 2 ? 0x9a8a72 : 0x7a6c58, [.5 * cos(a), .02, .4 * sin(a)], [0, a, 0], [.06, .035, .045]); } [[-.12, .06, .3], [.16, -.08, -.4]].forEach(([x, z, a], i) => { p.add(bend(sph(10, 7), (q, h, w) => [q * .15, h * .055, w * .045 * (1 - .3 * q)]), (q, h) => h > .06 ? 0x4a6a7a : 0xc8d8de, [x, .05, z], [0, a, .15], 1, 'g'); p.add(new T.ConeGeometry(.055, .09, 4).rotateZ(HP).scale(1, 1.1, .25), 0x5a7a8a, [x + .17 * cos(a), .075, z - .17 * sin(a)], [0, a, .15], 1, 'g'); }); for (let i = 0; i < 10; i++) blade(p, .28 + .14 * rnd(i, 1), .012, [-.42 + .03 * (i % 4), .01, -.2 - .02 * i], i * 2.4, 1.35, .12, i % 2 ? GR1 : GR2, 3); }
  };
  function ricey(p, c, c2) { clump(p, 18, .62, .017, 0x8abc40, 0x6fa838, 0, 1.1, .05); for (let i = 0; i < 8; i++) { const a = i * 2.4, cv = new T.CatmullRomCurve3([[.03 * cos(a), 0, .03 * sin(a)], [.06 * cos(a), .55, .06 * sin(a)], [.15 * cos(a), .84, .15 * sin(a)], [.28 * cos(a), .8, .28 * sin(a)], [.36 * cos(a), .6, .36 * sin(a)]].map(q => new T.Vector3(...q))); p.add(new T.TubeGeometry(cv, 9, .007, 4), 0xa8bc50); for (let j = 0; j < 12; j++) { const q = cv.getPoint(.68 + .028 * j), w = j * 2.4; p.add(sph(5, 3), j % 2 ? c : c2, [q.x + .018 * cos(w), q.y - .01, q.z + .018 * sin(w)], [0, 0, .2], [.014, .024, .014]); } } }

  /* ---------- use ---------- */
  const got = {}, model = (key, draw) => { if (!got[key]) { const p = new Pen(); draw(p); got[key] = p.build(); } return got[key].clone(); }, put = (g, root, size, at) => { g.scale.setScalar(size); if (at) g.position.set(...at); if (root) root.add(g); return g; };
  F.make = (root, name, size = 1, at) => put(model(name, X[name]), root, size, at);
  F.basket = (root, k, size = 1, at) => put(model('basket ' + k, drawBasket(k)), root, size, at);
  F.crop = (root, k, size = 1, at) => put(model('crop ' + k, PL[k]), root, size, at);
  /* name plate with one or two short lines: put(lines, background, colour of the frame) */
  F.plate = (root, pos, w, h, rx = -.35, px = 420) => { const q = K.screen(w, h, px); q.position.set(...pos); q.rotation.x = rx; root.add(q); q.put = (L, bg = '#0d2b45', edge = '') => q.set([L.join('|'), bg, edge].join('#'), (g, W, Y) => { g.fillStyle = bg; g.fillRect(0, 0, W, Y); if (edge) { g.strokeStyle = edge; g.lineWidth = Y * .09; g.strokeRect(Y * .045, Y * .045, W - Y * .09, Y - Y * .09); } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; const n = L.length, big = n === 1 ? .7 : .45; L.forEach((t, i) => { let z = Y * big; g.font = `800 ${z}px system-ui,sans-serif`; const m = g.measureText(t).width; if (m > W * .93) { z *= W * .93 / m; g.font = `800 ${z}px system-ui,sans-serif`; } g.fillText(t, W / 2, Y * (n === 1 ? .54 : .29 + .45 * i)); }); }); return q; };
  F.list = () => Object.keys(X);
  F.tris = g => { let n = 0; g.traverse(e => { if (e.isMesh) n += e.geometry.attributes.position.count / 3; }); return n; };
  F.board = (root, w, d, at = O3) => { const q = K.mesh(K.rbox(w, .03, d, .008), K.mat.satin(0x8a5a30), at); root.add(q); return q; };
})();

/* ===== models/balanced diet: a day of meals, needs of different people, tiffin swap ===== */
/* Lab 30305. Load after 'stuff', 'eco', 'therm', 'normal', 'nutri' and 'food', before 'point' and 'touch'.
   LAB.bd.F[food] = { n: name, e kcal, p g of protein, v portions of protective food, r g of roughage, w glasses of water, j: jobs e b v s ('s' = for sometimes), say } for ONE portion of a child (rounded)
   LAB.bd.food(root, name, pos, size) the models of LAB.food.make, and laddoo · LAB.bd.person(root, pos, size, o) light grown-up 1 high with g.arm, g.leg, g.pose(a0, a1, l0, l1, lift)
   LAB.bd.many(root, geometry, material, n).put([[x, y, z, size]]) · LAB.bd.box(root, colour) open tiffin with four places · place 'bdbreak' = school canteen, floor y = 0 */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, TP = Math.PI * 2, O3 = [0, 0, 0], rnd = LAB.rnd, N = LAB.bd = {};
  /*model*/
  N.F = {
    roti: { n: 'roti', e: 340, p: 11, v: .25, r: 10, w: 0, j: 'e', say: 'Rich in carbohydrates. Whole wheat also has a lot of roughage.' }, rice: { n: 'rice', e: 320, p: 6, v: 0, r: 2, w: 0, j: 'e', say: 'Rich in carbohydrates: a lot of energy.' }, idli: { n: 'idli', e: 280, p: 9, v: .25, r: 3, w: 0, j: 'e', say: 'Made from rice and urad dal: energy and some protein.' },
    banana: { n: 'banana', e: 100, p: 1, v: 1, r: 3, w: 0, j: 'ev', say: 'A fruit with vitamins, and with more energy than most fruits.' }, dal: { n: 'dal', e: 200, p: 10, v: .25, r: 5, w: .5, j: 'b', say: 'Rich in proteins. It also has energy and roughage.' }, paneer: { n: 'paneer', e: 200, p: 11, v: .5, r: 0, w: 0, j: 'b', say: 'Rich in proteins and calcium. It has no roughage.' },
    egg: { n: 'eggs', e: 170, p: 13, v: .5, r: 0, w: 0, j: 'b', say: 'Rich in proteins. Eggs have no roughage.' }, fish: { n: 'fish', e: 170, p: 16, v: .5, r: 0, w: 0, j: 'b', say: 'Rich in proteins. Fish has no roughage.' }, milk: { n: 'milk', e: 140, p: 6, v: .5, r: 0, w: 1, j: 'b', say: 'Protein, calcium and a lot of water. It has no roughage.' },
    curd: { n: 'curd', e: 110, p: 5, v: .5, r: 0, w: .5, j: 'b', say: 'Protein, calcium and water. It has no roughage.' }, nut: { n: 'groundnut', e: 170, p: 8, v: .25, r: 3, w: 0, j: 'eb', say: 'Rich in fats and proteins. Nuts have roughage, too.' }, palak: { n: 'palak', e: 100, p: 4, v: 1, r: 4, w: 0, j: 'v', say: 'Green leaves: vitamins, iron and roughage.' },
    carrot: { n: 'carrot', e: 60, p: 1, v: 1, r: 4, w: 0, j: 'v', say: 'Rich in vitamin A. It has roughage, too.' }, papaya: { n: 'papaya', e: 60, p: 1, v: 1, r: 3, w: .5, j: 'v', say: 'Rich in vitamins A and C. It is juicy and has roughage.' }, orange: { n: 'orange', e: 60, p: 1, v: 1, r: 3, w: .5, j: 'v', say: 'Rich in vitamin C. It is juicy and has roughage.' },
    chips: { n: 'chips', e: 270, p: 3, v: 0, r: 2, w: 0, j: 's', say: 'A lot of energy, but not much else. Only sometimes.' }, laddoo: { n: 'laddoo', e: 300, p: 4, v: 0, r: 2, w: 0, j: 's', say: 'Tasty! A lot of energy from sugar and ghee. Only sometimes.' }, fizzy: { n: 'fizzy drink', e: 130, p: 0, v: 0, r: 0, w: 0, j: 's', say: 'A lot of sugar. It does not replace a glass of water. Only sometimes.' }
  };
  N.BAR = ['energy', 'building', 'protection', 'roughage', 'water']; N.KEY = ['e', 'p', 'v', 'r', 'w'];
  /* "Enough" for a child of about 11 in one day (rounded; a snack between the meals comes on top) */
  N.NEED = [1600, 45, 4, 22, 6]; N.MAX = 3;
  /* day = three lists of three food names or null, wat = 1 if the two glasses of this meal are full → share of each bar */
  N.share = (day, wat) => { const s = [0, 0, 0, 0, 0]; day.forEach((m, i) => { m.forEach(f => { if (f) N.KEY.forEach((k, j) => { s[j] += N.F[f][k]; }); }); if (wat[i]) s[4] += 2; }); return s.map((v, j) => v / N.NEED[j]); };
  N.lack = s => s.reduce((a, v) => a + Math.max(0, 1 - v), 0); N.full = s => s.filter(v => v >= 1 - 1e-9).length;
  /* Foods that are typical for a bar */
  N.FITS = [f => N.F[f].j[0] === 'e', f => N.F[f].j.includes('b'), f => N.F[f].v >= 1, f => N.F[f].r >= 3, f => N.F[f].w > 0];
  /* The one step that helps most from this state: { bar, w: meal to fill glasses } | { bar, add } | { bar, add, out } */
  N.help = (day, wat) => {
    const s0 = N.share(day, wat), L0 = N.lack(s0); let best = null; const cnt = f => day.flat().filter(x => x === f).length, free = day.flat().includes(null);
    const go = (d, w, o) => { const s = N.share(d, w), D = N.lack(s); if (D > L0 - 1e-9) return; let bar = 0, g = -1; s.forEach((v, j) => { const u = Math.min(1, v) - Math.min(1, s0[j]); if (u > g) { g = u; bar = j; } }); const fit = !o.add || N.FITS[bar](o.add), L = D + (o.out ? .02 : 0) + (fit ? 0 : .5); if (!best || L < best.L - 1e-9) best = Object.assign({ L, bar, fit }, o); };
    wat.forEach((v, i) => { if (!v) go(day, wat.map((x, j) => j === i ? 1 : x), { w: i }); });
    for (const f in N.F) { if (N.F[f].j === 's' || cnt(f) >= N.MAX) continue; if (free) { const d = day.map(m => m.slice()), i = d.findIndex(m => m.includes(null)); d[i][d[i].indexOf(null)] = f; go(d, wat, { add: f }); } else day.forEach((m, i) => m.forEach((x, k) => { if (x === f) return; const d = day.map(q => q.slice()); d[i][k] = f; go(d, wat, { add: f, out: x }); })); }
    return best;
  };
  /* ---- one meal for three people. A person needs a third of the energy of the day in this meal. One scoop of rice or one bowl of dal: about 100 kcal, one spoon of vegetables: about 50 kcal */
  N.DO = {
    K: [{ t: 'plays a match', e: 2400, w: 3 }, { t: 'reads a book', e: 1900, w: 2 }], D: [{ t: 'waters plants', e: 1500, w: 2 }, { t: 'works in the field', e: 2100, w: 3 }], R: [{ t: 'carries bags', e: 3400, w: 4 }, { t: 'has a day off', e: 2100, w: 2 }]
  };
  N.TOP = { r: 8, d: 4, v: 4, w: 6 }; N.TOL = 150;
  N.meal = (o, q) => { const have = q.r * 100 + q.d * 100 + q.v * 50, need = o.e / 3, x = have - need; return { x, hungry: x < -N.TOL, over: x > N.TOL, dal: q.d < 2, veg: q.v < 2, thirst: q.w < o.w, ok: Math.abs(x) <= N.TOL && q.d >= 2 && q.v >= 2 && q.w >= o.w }; };
  N.days = i => i < 4 ? [[0, 0, 0], [1, 1, 1], [0, 1, 0], [1, 0, 0]][i] : [0, 1, 2].map(k => rnd(i, 20 + k) < .5 ? 0 : 1);
  /* ---- tiffin swap. Kabir's family eats no eggs, Meera is allergic to groundnuts */
  N.G = { e: ['roti', 'idli', 'rice'], b: ['paneer', 'egg', 'curd', 'dal', 'nut'], v: ['orange', 'carrot', 'papaya', 'palak', 'guava', 'apple'], s: ['chips', 'laddoo'] }; N.NO = ['egg', 'nut'];
  N.job = f => f === 'nut' ? 'b' : Object.keys(N.G).find(k => N.G[k].includes(f));
  N.tiffin = (L, who) => { const h = j => L.some(f => N.job(f) === j), s = L.filter(f => N.job(f) === 's').length, no = L.includes(N.NO[who]); return { no, nut: no && who === 1, e: h('e'), b: h('b'), v: h('v'), s, ok: !no && h('e') && h('b') && h('v') && s < 2 }; };
  N.swaps = (A, B) => { const R = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const a = A.slice(), b = B.slice(); [a[i], b[j]] = [B[j], A[i]]; if (N.tiffin(a, 0).ok && N.tiffin(b, 1).ok) R.push([i, j]); } return R; };
  N.round = i => {
    if (!i) return [['roti', 'chips', 'idli', 'paneer'], ['orange', 'curd', 'carrot', 'papaya']];
    for (let t = 0; t < 400; t++) {
      let c = 0; const z = () => rnd(i * 31 + t, 5 + c++), used = new Set(), take = (g, who) => { const L = N.G[g].filter(f => !used.has(f) && f !== N.NO[who]), f = L[Math.floor(z() * L.length)]; used.add(f); return f; }, mix = L => { for (let j = 3; j > 0; j--) { const m = Math.floor(z() * (j + 1)); [L[j], L[m]] = [L[m], L[j]]; } return L; };
      let A, B; if (i % 3 === 2) { const w = z() < .5, m = 'ebv'[Math.floor(z() * 3)], o = 'ebv'.replace(m, ''); const X = ['s', 's', o[0], o[1]], Y = [m, m, o[0], o[1]]; A = mix((w ? X : Y).map(g => take(g, 0))); B = mix((w ? Y : X).map(g => take(g, 1))); }
      else { const a = 'ebv'[Math.floor(z() * 3)], b = 'ebv'.replace(a, '')[Math.floor(z() * 2)], k = 'ebv'.replace(a, '').replace(b, ''), ex = z(); A = mix([b, b, k, ex < .5 ? 's' : k].map(g => take(g, 0))); B = mix([a, a, k, ex < .5 ? k : 's'].map(g => take(g, 1))); }
      const trap = A.includes('nut') || B.includes('egg'); if (A.concat(B).some(f => !f) || i % 3 === 1 && !trap) continue; const n = N.swaps(A, B).length; if (n > 0 && n < 6 && !(N.tiffin(A, 0).ok && N.tiffin(B, 1).ok)) return [A, B];
    }
    return N.round(0);
  };
  /*end*/
  const std = (c, r = .7, o) => K.once('bd' + c + r + (o ? JSON.stringify(o) : ''), () => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: 0, envMapIntensity: .35 }, o)));
  const ball = (a = 20, c = 12) => K.once('bdB' + a, () => new T.SphereGeometry(1, a, c)), sm = ball(8, 6), B = (b, m, p, r, rot = O3, g = ball()) => b.add(g, m, p, rot, typeof r === 'number' ? [r, r, r] : r);

  /* ---------- foods that LAB.nu does not have, about 1 wide ---------- */
  const X = {
    laddoo(b) { b.add(K.lathe([[0, .02], [.34, .02], [.48, .07], [.46, .08], [.33, .045], [0, .045]], 30), std(0x2f7a8a, .5), O3); const m = std(0xf09a1c, .85), d = std(0xffc04a, .8); for (const [x, y, z, s] of [[-.21, .23, .08, 0], [.21, .23, .08, 3], [0, .23, -.22, 6], [0, .5, 0, 9]]) { B(b, m, [x, y, z], .2, O3, ball(16, 12)); for (let i = 0; i < 16; i++) { const v = 1 - 1.2 * (i + .5) / 16, r = Math.sqrt(1 - v * v), a = i * 2.4 + s; B(b, d, [x + .19 * r * Math.cos(a), y + .19 * v, z + .19 * r * Math.sin(a)], .032, O3, K.once('bdT', () => new T.SphereGeometry(1, 5, 4))); } } }
  };
  const C = {}; N.food = (root, name, pos = O3, size = .15) => { if (name === 'orange' || name === 'nut') return LAB.nu.food(root, name, pos, size); if (!X[name]) return LAB.food.make(root, { palak: 'spinach', egg: 'boiledegg' }[name] || name, size, pos); if (!C[name]) { const b = new K.Batch(); X[name](b); C[name] = new T.Group(); b.build(C[name]); } const g = C[name].clone(); g.position.set(...pos); g.scale.setScalar(size); if (root) root.add(g); return g; };
  /* Name plate without glare: put(text, background, colour) */
  N.plate = (root, p, w, h, rx = -.5, px = 420) => { const m = LAB.label3(root, p, w, h, rx, px); m.material = new T.MeshBasicMaterial({ map: m.material.emissiveMap, color: 0xf2f2f2 }); return m; };
  N.thali = (b, x, y, z, r) => b.add(K.lathe([[0, .004], [r * .9, .004], [r * .97, .02], [r, .022], [r * .985, .014], [r * .92, 0], [0, 0]], 44), std(0xd4dce4, .32, { metalness: .45 }), [x, y, z]);
  N.many = (root, geo, mat, n, shadow = true) => { const m = new T.InstancedMesh(geo, mat, n), q = new T.Object3D(); m.frustumCulled = false; m.count = 0; m.castShadow = shadow; m.receiveShadow = true; root.add(m); m.put = L => { L.forEach((e, i) => { q.position.set(e[0], e[1], e[2]); q.scale.setScalar(e[3]); q.updateMatrix(); m.setMatrixAt(i, q.matrix); }); m.count = L.length; m.instanceMatrix.needsUpdate = true; }; return m; };
  /* Things that are counted: rice scoop, bowl of dal, spoon of vegetables, glass; all about 1 wide on y = 0 */
  N.pieces = () => { const v = (g, f) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, c = [], q = new T.Color(), m3 = (k, i) => (p[k](i) + p[k](i + 1) + p[k](i + 2)) / 3; for (let i = 0; i < p.count; i += 3) { q.setHex(f(m3('getX', i), m3('getY', i), m3('getZ', i), i)).convertSRGBToLinear(); for (let k = 0; k < 3; k++) c.push(q.r, q.g, q.b); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g; }, m = o => new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: .75, envMapIntensity: .35 }, o));
    const lump = (r, s) => { const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + s * Math.sin(x * 9 + 1) * Math.cos(z * 8 + y * 5); p.setXYZ(i, x * q * .5, Math.max(0, y * q * r + r * .55), z * q * .5); } g.computeVertexNormals(); return g; };
    return { r: [v(lump(.42, .07), (x, y, z, i) => i % 2 ? 0xfffdf2 : 0xe9e4d2), m({ flatShading: true })], d: [v(K.lathe([[0, 0], [.26, 0], [.44, .18], [.5, .4], [.46, .4], [.42, .33], [0, .36]], 20), (x, y, z) => Math.hypot(x, z) < .43 && y > .32 && y < .4 ? 0xf2ac20 : 0x2f5fa8), m({ roughness: .45 })], v: [v(lump(.4, .16), (x, y, z, i) => [0x3f9a34, 0x2f7f2c, 0x5bb445, 0xf07a24][Math.floor(rnd(i, 3) * 3.35)]), m({ flatShading: true })], w: [v(K.lathe([[0, 0], [.27, 0], [.38, 1.1], [.35, 1.1], [.33, .86], [0, .86]], 18), (x, y) => y > .9 ? 0xe4f6ff : 0x4fb4ee), m({ roughness: .15, transparent: true, opacity: .86 })] }; };

  /* ---------- light grown-up, 1 high: { shirt, legs, skin, sari, border, hair, moustache, glasses, turban, badge } ---------- */
  N.person = (root, pos, size, o = {}) => {
    const g = new T.Group(), b = new K.Batch(), sk = std(o.skin || 0xa86c42, .8), sh = std(o.shirt || 0xc8281e, .9), lg = std(o.legs || 0xe8e0cc, .9), hr = std(o.hair || 0x18100c, .7), wh = std(0xf8f8f4, .5), bk = std(0x120c0a, .5), one = [1, 1, 1];
    b.add(new T.CylinderGeometry(.03, .034, .07, 10, 1, true), sk, [0, .795, 0]); B(b, sk, [0, .895, 0], [.078, .095, .08], O3, ball(20, 14)); b.add(new T.SphereGeometry(.086, 20, 9, 0, TP, 0, 1.45), hr, [0, .905, -.008], [-.45, 0, 0], [1, 1.06, 1.02]);
    for (const x of [-.078, .078]) B(b, sk, [x, .89, 0], [.014, .024, .016], O3, sm); for (const x of [-.03, .03]) { b.add(ball(10, 7), wh, [x, .902, .071], O3, [.015, .012, .01], true).add(sm, bk, [x, .901, .079], O3, [.007, .007, .007], true); b.add(K.box(.028, .005, .004), hr, [x, .926, .076]); } B(b, sk, [0, .88, .081], [.01, .015, .012], O3, sm);
    b.add(new T.TorusGeometry(.024, .0042, 4, 8, Math.PI), std(0x8a2a2a, .6), [0, .86, .071], [-.15, 0, Math.PI], one, true);
    if (o.moustache) for (const x of [-.013, .013]) B(b, hr, [x, .866, .08], [.018, .007, .007], [0, 0, x * -14], sm); if (o.glasses) { for (const x of [-.031, .031]) b.add(new T.TorusGeometry(.022, .003, 5, 16), bk, [x, .9, .086], O3, one, true); b.add(K.box(.018, .003, .003), bk, [0, .902, .088]); }
    if (o.bun) { B(b, hr, [0, .91, -.095], .042, O3, ball(12, 8)); B(b, std(0xd8203a, .6), [0, .936, .078], [.007, .007, .004], O3, sm); }
    if (o.turban) { const m = std(o.turban, .9); for (let i = 0; i < 3; i++) b.add(new T.TorusGeometry(.068 - i * .012, .025, 7, 20).rotateX(HP), m, [0, .948 + i * .02, -.006], [.12, 0, .08 * (i - 1)]); B(b, m, [0, .975, -.006], [.05, .025, .05], O3, sm); }
    b.add(K.lathe([[0, .42], [.105, .42], [.108, .5], [.122, .66], [.108, .74], [.04, .785], [0, .785]], 18).scale(1, 1, .68), sh);
    if (o.sari) { const m = std(o.sari, .9), q = std(o.border || 0xf0b830, .8); b.add(K.lathe([[0, .03], [.15, .03], [.148, .06], [.118, .44], [.112, .52], [0, .52]], 22).scale(1, 1, .8), m).add(K.lathe([[.152, .03], [.151, .065], [.146, .066], [.146, .03]], 22).scale(1, 1, .81), q); b.add(K.tube([[.1, .47, .085], [.02, .6, .1], [-.075, .745, .055], [-.09, .75, -.05], [-.06, .56, -.1]], .034, 12, 7), m).add(K.tube([[.118, .5, .085], [.045, .625, .112], [-.05, .752, .07]], .01, 8, 5), q); for (const x of [-.05, .05]) B(b, std(0x5a3420, .8), [x, .015, .06], [.035, .018, .06], O3, sm); }
    if (o.badge) b.add(K.cyl(.016, .016, .006, 14).rotateX(HP), M.brass(), [.055, .66, .083]);
    b.build(g); const limb = (p, L) => { const a = new T.Group(), q = new K.Batch(); L(q); q.build(a); a.position.set(...p); g.add(a); return a; };
    g.arm = [-1, 1].map(k => limb([k * .122, .725, 0], q => { B(q, sh, O3, .034, O3, sm); q.add(K.cyl(.034, .03, .16, 9), sh, [0, -.075, 0]).add(K.cyl(.023, .019, .18, 9), sk, [0, -.24, 0]).add(sm, sk, [0, -.34, 0], O3, [.026, .03, .026]); })); g.leg = o.sari ? [] : [-1, 1].map(k => limb([k * .052, .45, 0], q => { q.add(K.cyl(.05, .034, .4, 10), lg, [0, -.2, 0]).add(K.rbox(.06, .04, .13, .018, 1), std(0x4a2f1e, .7), [0, -.43, .022]); }));
    g.pose = (a0, a1, l0 = 0, l1 = 0, lift = .12) => { g.arm[0].rotation.set(a0, 0, -lift); g.arm[1].rotation.set(a1, 0, lift); if (g.leg.length) { g.leg[0].rotation.x = l0; g.leg[1].rotation.x = l1; } }; g.pose(0, 0); g.position.set(...pos); g.scale.setScalar(size); root.add(g); return g;
  };
  /* Suitcase of a porter, origin in the middle of its lower side */
  N.bag = (root, s) => { const g = new T.Group(), b = new K.Batch(), m = std(0x2458a0, .6), d = std(0x14305c, .7); b.add(K.rbox(.34, .15, .2, .022), m, [0, .075, 0]); for (const x of [-.1, .1]) b.add(K.box(.022, .154, .204), d, [x, .075, 0]); b.add(new T.TorusGeometry(.035, .008, 6, 14, Math.PI), d, [0, .085, .1], [HP, 0, 0]).add(K.rbox(.26, .1, .16, .02), std(0xd89a2c, .7), [0, .2, 0]).add(K.box(.265, .014, .165), std(0x8a5210, .8), [0, .2, 0]); b.build(g); g.scale.setScalar(s); root.add(g); return g; };
  N.can = (root, s) => { const g = new T.Group(), b = new K.Batch(), m = std(0x2f9a8a, .5); b.add(K.cyl(.09, .1, .15, 18), m, [0, .075, 0]).add(K.cyl(.012, .02, .2, 8), m, [.15, .11, 0], [0, 0, -.95]).add(K.cyl(.035, .014, .03, 12), m, [.235, .175, 0], [0, 0, -.95]).add(new T.TorusGeometry(.07, .011, 6, 16, Math.PI), m, [0, .15, 0]); b.build(g); g.scale.setScalar(s); root.add(g); return g; };
  N.pot = (root, s) => { const g = new T.Group(), b = new K.Batch(), l = std(0x3f9a3a, .8, { side: 2 }); b.add(K.lathe([[0, 0], [.08, 0], [.12, .15], [.13, .15], [.13, .18], [.11, .18], [.1, .14], [0, .14]], 20), std(0xb5623a, .9), O3); for (let i = 0; i < 9; i++) { const a = i * 2.4, h = .12 + .1 * rnd(i, 2); b.add(K.cyl(.006, .008, h, 5), std(0x3f7a30, .8), [.04 * Math.cos(a), .14 + h / 2, .04 * Math.sin(a)], [.3 * Math.sin(a), 0, -.3 * Math.cos(a)]); B(b, l, [.085 * Math.cos(a), .15 + h, .085 * Math.sin(a)], [.05, .02, .035], [0, -a, .3], sm); if (i % 2) B(b, std(0xf04a6a, .7), [.07 * Math.cos(a), .19 + h, .07 * Math.sin(a)], .026, O3, sm); } b.build(g); g.scale.setScalar(s); root.add(g); return g; };
  N.crop = (root, s) => { const g = new T.Group(), b = new K.Batch(); b.add(K.rbox(.5, .03, .2, .012), std(0x7a5230, .95), [0, .01, 0]); for (let i = 0; i < 6; i++) { const x = -.2 + i * .08; for (let k = 0; k < 5; k++) { const a = k * 1.257 + i; B(b, std(k % 2 ? 0x3f9a3a : 0x58b04a, .8), [x + .028 * Math.cos(a), .075, .03 * Math.sin(a)], [.034, .05, .014], [.5 * Math.sin(a), -a, -.5 * Math.cos(a)], sm); } } b.build(g); g.scale.setScalar(s); root.add(g); return g; };
  N.ball = (root, r) => { const g = new T.Group(), b = new K.Batch(), k = std(0x14181c, .6); B(b, std(0xffffff, .5), O3, 1, O3, ball(20, 14)); new T.IcosahedronGeometry(1, 0).attributes.position.array.reduce((L, v, i, A) => { if (i % 3 === 0) { const p = [A[i], A[i + 1], A[i + 2]], id = p.map(x => x.toFixed(2)).join(); if (!L.includes(id)) { L.push(id); B(b, k, p.map(x => x * .8), .28, O3, sm); } } return L; }, []); b.build(g); g.scale.setScalar(r); root.add(g); return g; };
  N.book = (root, s) => { const g = new T.Group(), b = new K.Batch(); for (const k of [-1, 1]) b.add(K.box(.13, .008, .17), std(0xd8342e, .7), [k * .063, 0, 0], [0, 0, k * .25]).add(K.box(.12, .012, .16), std(0xfdfaf0, .9), [k * .061, .009, 0], [0, 0, k * .25]); b.build(g); g.scale.setScalar(s); root.add(g); return g; };
  /* Open tiffin: W .54, D .36, four places */
  N.SPOT = [[-.128, -.082], [.128, -.082], [-.128, .082], [.128, .082]];
  N.box = (root, c) => { const g = new T.Group(), b = new K.Batch(), m = std(c, .45), i = std(0xb9c4c8, .5), W = .54, D = .36; b.add(K.rbox(W, .014, D, .006), i, [0, .007, 0]); for (const [x, z, w, d] of [[0, -D / 2, W + .02, .016], [0, D / 2, W + .02, .016], [-W / 2, 0, .016, D], [W / 2, 0, .016, D]]) b.add(K.rbox(w, .05, d, .007), m, [x, .025, z]); b.add(K.box(.008, .036, D - .02), i, [0, .022, 0]).add(K.box(W - .02, .036, .008), i, [0, .022, 0]); b.build(g); root.add(g); return g; };

  /* ---------- school canteen: tiles, half painted wall, windows, notice board ---------- */
  const F0 = 'system-ui,sans-serif', open = span => { const S = LAB.engine.stage(span), g = new T.Group(); S.root.add(g); return { scene: S.scene, root: S.root, s0: { root: S.root }, g, b: new K.Batch(), S }; };
  const canteen = span => {
    const Q = open(span), { root, S, b } = Q, Z = -.86; S.scene.background = new T.Color(0xf0e4c8); S.scene.traverse(q => { if (q.isHemisphereLight) { q.color.setHex(0xfffaf0); q.groundColor.setHex(0x8a7a60); q.intensity = .44; } if (q.isDirectionalLight) { if (q.castShadow) { q.color.setHex(0xfff0d8); q.intensity = .95; } else q.intensity = .2; } });
    const tile = K.canvasTex(1024, 1024, (c, w, h) => { for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) { const v = Math.round(10 * rnd(i * 13 + j, 4)); c.fillStyle = (i + j) % 2 ? `rgb(${92 + v},${134 + v},${132 + v})` : `rgb(${150 + v},${176 + v},${164 + v})`; c.fillRect(i * w / 12, j * h / 12, w / 12 + 1, h / 12 + 1); } }), fl = K.mesh(new T.PlaneGeometry(5, 5).rotateX(-HP), std(0xffffff, .6, { map: tile }), [0, -.002, .6], null, false); fl.receiveShadow = true; root.add(fl);
    const wall = K.mesh(new T.PlaneGeometry(9, 3), std(0xf6ecd2, .95), [0, 1.5, Z], null, false), low = K.mesh(new T.PlaneGeometry(9, .34), std(0xe0904a, .9), [0, .17, Z + .003], null, false); wall.receiveShadow = low.receiveShadow = true; root.add(wall, low); b.add(K.box(9, .02, .02), std(0xb4602a, .8), [0, .35, Z + .01]);
    const view = K.canvasTex(400, 300, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#7fc0ee'); q.addColorStop(1, '#e4f3fa'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = '#7fb45a'; c.fillRect(0, h * .8, w, h); for (let i = 0; i < 18; i++) { c.fillStyle = ['#4f8a38', '#5f9c44', '#3f7a30'][i % 3]; c.beginPath(); c.arc(rnd(i, 1) * w, h * (.6 + .2 * rnd(i, 2)), 20 + 24 * rnd(i, 3), 0, 7); c.fill(); } }), wh = std(0xffffff, .6);
    for (const x of [-.95, .95]) { root.add(K.mesh(new T.PlaneGeometry(.62, .5), new T.MeshBasicMaterial({ map: view, toneMapped: false }), [x, .78, Z + .008], null, false)); for (const u of [-.31, 0, .31]) b.add(K.box(.022, .54, .03), wh, [x + u, .78, Z + .02]); for (const y of [.52, 1.04]) b.add(K.box(.66, .022, .03), wh, [x, y, Z + .02]); }
    const menu = K.canvasTex(520, 330, (c, w, h) => { c.fillStyle = '#1f4a38'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.fillStyle = '#ffe27a'; c.font = `800 62px ${F0}`; c.fillText('Tiffin break', w / 2, 90); c.fillStyle = '#f4f8ee'; c.font = `600 44px ${F0}`; c.fillText('Wash your hands', w / 2, 180); c.fillText('before you eat!', w / 2, 245); }); root.add(K.mesh(new T.PlaneGeometry(.62, .39), std(0xffffff, .9, { map: menu }), [0, .76, Z + .014], null, false)); b.add(K.box(.67, .44, .012), std(0x8a5a30, .8), [0, .76, Z + .005]);
    [[-.05, 0xd8342e, .2], [.16, 0x2f6fd0, -.15], [.66, 0x2f9a5a, .1], [.86, 0xe0902a, -.2], [-.8, 0x8a4ab0, .1]].forEach(([x, c, a]) => { const m = std(c, .8), d = std(0x2a2e38, .8); b.add(K.rbox(.17, .2, .09, .035), m, [x, .1, Z + .12], [-.12, a, 0]).add(K.rbox(.13, .09, .04, .016), m, [x + .05 * Math.sin(a), .07, Z + .175], [-.12, a, 0]).add(K.box(.1, .008, .006), d, [x + .07 * Math.sin(a), .1, Z + .197], [-.12, a, 0]).add(new T.TorusGeometry(.022, .006, 5, 12, Math.PI), d, [x, .195, Z + .11]); });
    return Q;
  };
  const old = LAB.where; LAB.where = (name, span, ...a) => name === 'bdbreak' ? (LAB.bright = true, canteen(span)) : old(name, span, ...a);
})();

/* ===== models/sieves, grains, a grain market and a building site ===== */
/* Lab 30903, load after 'stuff' and before 'touch'. Places: 'bazaar' = counter in a grain market, 'site' = building site. Ground or counter y = 0.
   LAB.sv.many(root, geometry, colour, n)  equal pieces in one draw call: put([[x, y, z, sx, sy, sz, rx, ry, rz]])
   LAB.sv.net(hole, wire, nx, nz)          square net of wires, middle at (0, 0, 0), top at y = 0
   LAB.sv.frame(mm, u, W, D, colour)       wooden frame with a net; u = size of 1 mm in the scene. Very fine nets are drawn as a texture
   LAB.sv.fits(width, hole)                a piece falls through only if it is narrower than the hole */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, V = LAB.sv = {}, std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .9, metalness: 0, envMapIntensity: .3 }, o));
  V.fits = (w, h) => w < h;
  V.many = (root, geo, c, n, o = {}) => {
    const m = new T.InstancedMesh(geo, std(c, o), n), q = new T.Object3D(); m.frustumCulled = false; m.count = 0; m.castShadow = n < 60; m.receiveShadow = true; root.add(m);
    m.put = L => { const k = Math.min(n, L.length); for (let i = 0; i < k; i++) { const e = L[i], s = e[3]; q.position.set(e[0], e[1], e[2]); q.scale.set(s, e[4] === undefined ? s : e[4], e[5] === undefined ? s : e[5]); q.rotation.set(e[6] || 0, e[7] || 0, e[8] || 0); q.updateMatrix(); m.setMatrixAt(i, q.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; }; return m;
  };
  V.net = (h, w, nx, nz, mat = M.steel()) => { const b = new K.Batch(), g = new T.Group(), p = h + w, X = nx * p + w, Z = nz * p + w; for (let i = 0; i <= nx; i++) b.add(K.box(w, w, Z), mat, [-X / 2 + w / 2 + i * p, -w / 2, 0]); for (let j = 0; j <= nz; j++) b.add(K.box(X, w * .8, w), mat, [0, -w / 2, -Z / 2 + w / 2 + j * p]); b.build(g); g.X = X; g.Z = Z; g.p = p; return g; };
  const weave = (n, line) => K.once('svweave' + n + line, () => K.canvasTex(512, 512, (c, w) => { c.clearRect(0, 0, w, w); c.strokeStyle = '#e4ecf2'; c.lineWidth = line; for (let i = 0; i <= n; i++) { const x = i * w / n; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, w); c.moveTo(0, x); c.lineTo(w, x); c.stroke(); } }));
  V.weave = weave;
  V.frame = (mm, u, W, D, c = 0xc07a30) => {
    const g = new T.Group(), b = new K.Batch(), w = M.satin(c), t = .016; for (const s of [-1, 1]) { b.add(K.rbox(t, .036, D, .004), w, [s * (W - t) / 2, .008, 0]); } b.add(K.rbox(W, .036, t, .004), w, [0, .008, -(D - t) / 2]).add(K.rbox(W, .016, t, .004), w, [0, -.002, (D - t) / 2]); b.build(g);
    const X = W - 2 * t, Z = D - 2 * t; if (mm < 3) { const m = K.mesh(new T.PlaneGeometry(X, Z).rotateX(-HP), new T.MeshBasicMaterial({ map: weave(mm < 1 ? 64 : 40, mm < 1 ? 4.6 : 3.4), transparent: true, side: T.DoubleSide, depthWrite: false }), null, null, false); g.add(m); if (mm < 1) g.add(K.mesh(new T.PlaneGeometry(X, Z).rotateX(-HP), new T.MeshBasicMaterial({ color: 0xaab8c2, transparent: true, opacity: .55, side: T.DoubleSide, depthWrite: false }), [0, -.001, 0], null, false)); }
    else { const h = mm * u, wr = Math.max(.0022, Math.min(.0055, h * .16)), nx = Math.max(1, Math.round((X - wr) / (h + wr))), nz = Math.max(1, Math.round((Z - wr) / (h + wr))), q = new K.Batch(), st = M.metal(0xd6dfe6, .35), px = (X - wr) / nx, pz = (Z - wr) / nz; for (let i = 0; i <= nx; i++) q.add(K.box(wr, wr, Z), st, [-X / 2 + wr / 2 + i * px, -wr / 2, 0]); for (let j = 0; j <= nz; j++) q.add(K.box(X, wr * .8, wr), st, [0, -wr / 2, -Z / 2 + wr / 2 + j * pz]); q.build(g); }
    return g;
  };

  /* ---------- places ---------- */
  const old = LAB.where; LAB.where = (name, span, ...a) => name === 'bazaar' ? (LAB.bright = true, bazaar(span)) : name === 'site' ? (LAB.bright = true, site(span)) : old(name, span, ...a);
  const open = (span, o) => { const S = LAB.engine.stage(span), g = new T.Group(); S.root.add(g); S.scene.background = new T.Color(o.back); S.scene.traverse(q => { if (q.isHemisphereLight) { q.color.setHex(o.up); q.groundColor.setHex(o.down); q.intensity = o.hemi; } if (q.isDirectionalLight) { if (q.castShadow) { q.color.setHex(0xfff0d2); q.intensity = o.key; } else q.intensity = .2; } }); return { scene: S.scene, root: S.root, s0: { root: S.root }, g, b: new K.Batch(), S }; };
  const sky = () => { const m = new T.Mesh(new T.SphereGeometry(40, 32, 18), new T.MeshBasicMaterial({ side: T.BackSide, depthWrite: false, map: K.canvasTex(64, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3f90da'); g.addColorStop(.46, '#b8def2'); g.addColorStop(.52, '#e6f2f6'); g.addColorStop(1, '#e6f2f6'); c.fillStyle = g; c.fillRect(0, 0, w, h); }) })); m.renderOrder = -10; return m; };
  function bazaar(span) {
    const B = open(span, { back: 0xe8d6b4, up: 0xfff4e2, down: 0x9a7a58, hemi: .6, key: 1.25 }), { root, b } = B, Z = -1.0;
    const wood = K.canvasTex(1024, 512, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = ['#7a4a26', '#83522c', '#744521'][i % 3]; c.fillRect(0, i * h / 8, w, h / 8 - 3); c.fillStyle = '#4a2a14'; c.fillRect(0, (i + 1) * h / 8 - 3, w, 3); } for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? 'rgba(40,20,6,.12)' : 'rgba(230,170,110,.10)'; c.fillRect(LAB.rnd(i, 1) * w, LAB.rnd(i, 2) * h, 60 + 200 * LAB.rnd(i, 3), 2); } });
    const top = K.mesh(new T.PlaneGeometry(3.4, 1.15).rotateX(-HP), std(0xffffff, { map: wood, roughness: .75 }), [0, 0, .1]); top.receiveShadow = true; root.add(top); b.add(K.box(3.4, .5, .03), std(0x5e3618), [0, -.25, .69]);
    /* back wall with shelves and jars, sacks full of grain, striped awning */
    b.add(K.box(5, 2.6, .04), std(0x2f7f7a), [0, .7, Z - .25]); const jar = [0xd8a23a, 0xc85a34, 0x7a9a3a, 0xf0e2b8, 0x8a4a2a, 0xe0c050, 0x4a3428, 0xd07a50]; for (const y of [.44, .78]) { b.add(K.box(4.4, .03, .2), std(0x9a6232), [0, y, Z - .12]); for (let i = 0; i < 17; i++) { const x = -1.6 + i * .2, c = jar[(i * 3 + (y > .5 ? 2 : 0)) % 8]; b.add(K.cyl(.062, .062, .15, 20), std(c), [x, y + .095, Z - .11]).add(K.cyl(.056, .056, .03, 20), std(0xb8322a, { roughness: .5 }), [x, y + .185, Z - .11]); } }
    const sack = [0xe8b83a, 0xf4ecd8, 0x5f8f3a, 0x9a4a2c, 0xe0a860, 0x3f3a38]; sack.forEach((c, i) => { const x = -1.15 + i * .46; b.add(K.lathe([[0, -.02], [.17, -.02], [.2, .05], [.2, .17], [.175, .23], [.195, .25], [.185, .262], [.16, .24], [0, .24]], 26), std(0xb8955e), [x, 0, -.68]).add(new T.SphereGeometry(.165, 24, 10, 0, 6.3, 0, HP), std(c), [x, .235, -.68], [0, 0, 0], [1, .42, 1]); });
    b.build(root); B.b = new K.Batch(); return B;
  }
  function site(span) {
    const B = open(span, { back: 0xbfe0f2, up: 0xe6f0fa, down: 0xa88a60, hemi: .58, key: 1.35 }), { root, b } = B; root.add(sky());
    const ear = K.canvasTex(1024, 1024, (c, w, h) => { c.fillStyle = '#9c7650'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1100; i++) { c.fillStyle = i % 2 ? 'rgba(98,62,34,.16)' : 'rgba(236,204,160,.15)'; c.beginPath(); c.ellipse(LAB.rnd(i, 1) * w, LAB.rnd(i, 2) * h, 4 + 22 * LAB.rnd(i, 3), 2 + 8 * LAB.rnd(i, 4), 3 * LAB.rnd(i, 5), 0, 7); c.fill(); } }), fl = K.mesh(new T.PlaneGeometry(14, 8).rotateX(-HP), std(0xffffff, { map: ear }), [0, 0, -1.2]); fl.receiveShadow = true; root.add(fl);
    /* wall of bricks that is still growing: the picture is cut in steps on the right */
    const br = K.canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#cdbfa8'; c.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = -1; i < 16; i++) { const v = LAB.rnd(i * 17 + j, 3); c.fillStyle = `rgb(${Math.round(158 + 34 * v)},${Math.round(72 + 22 * v)},${Math.round(44 + 16 * v)})`; c.fillRect((i + (j % 2) / 2) * w / 16 + 3, j * h / 16 + 3, w / 16 - 6, h / 16 - 6); } }, { repeat: [1, 1] }), wm = std(0xffffff, { map: br }), wall = (x, w, h) => { const g = new T.PlaneGeometry(w, h), u = g.attributes.uv; for (let i = 0; i < 4; i++) { u.setX(i, u.getX(i) * w / 1.6 + x); u.setY(i, u.getY(i) * h / .8); } const m = K.mesh(g, wm, [x, h / 2, -1.45], null, false); m.receiveShadow = true; root.add(m); b.add(K.box(w, .02, .18), std(0xb8603c), [x, h, -1.54]); }; br.wrapS = br.wrapT = T.RepeatWrapping; wall(-1.35, 1.7, 1.3); wall(-.1, .8, 1.0); wall(.6, .6, .7); wall(1.2, .6, .4);
    for (const x of [-1.9, -.95, 0]) b.add(K.cyl(.022, .024, 2, 10), std(0xc8a050), [x, 1, -1.25]); for (const y of [.62, 1.22]) b.add(K.cyl(.02, .02, 2.5, 10).rotateZ(HP), std(0xb89040), [-.95, y, -1.22]); b.add(K.box(2.2, .025, .2), std(0x9a6a3a), [-.95, .66, -1.3]);
    b.add(new T.ConeGeometry(.62, .5, 40), std(0xd8b070), [1.5, .24, -1.05]).add(new T.ConeGeometry(.42, .3, 40), std(0xc89c5c), [1.0, .14, -.98]); for (let i = 0; i < 3; i++) for (let k = 0; k < 3 - i; k++) b.add(K.rbox(.3, .085, .17, .03, 1), std([0xb8bcb8, 0xa8aeac][k % 2]), [-1.25 + k * .31 + i * .15, .045 + i * .085, -.95]);
    b.build(root); LAB.wood(root, 'leaf', Array.from({ length: 24 }, (_, i) => [(LAB.rnd(i, 1) - .5) * 20, 0, -6 - 4 * LAB.rnd(i, 2), 1.2 + .8 * LAB.rnd(i, 3), i])); B.b = new K.Batch(); return B;
  }
})();

/* ===== models/healthy eating habits: washing and cutting, chewing, packets in a shop ===== */
/* Lab 30308. Load after 'stuff', 'eco', 'therm', 'normal', 'nutri', 'food', 'diet' and 'sieve', before 'point' and 'touch'.
   LAB.gh.WASH[food], left(path, small) vitamins left of 10 · LAB.gh.BITE[food], size(food, chews) mm, soft(mm) 0..1, need(food) chews · LAB.gh.PACK, round(i) → { p: packet, day, mon, old }
   LAB.gh.slices(root, food, n) → put([[x, y, z, size, turn]]) · LAB.gh.jaw(root, upper) half a model of back teeth · LAB.gh.packet(root, key) → group, front to +z, label on its back, label(lines) · LAB.gh.phone(root) */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, TP = Math.PI * 2, O3 = [0, 0, 0], rnd = LAB.rnd, N = LAB.gh = {};
  /*model*/
  /* ---- wash and cut. 10 dots = the vitamins that water can carry away. A cut food loses some while it is washed; path = how far it was rubbed in the water, 1 = enough to be clean */
  N.WASH = {
    beetroot: { n: 'beetroot', p: 'beetroot', small: 0, tint: 0xd02868, k: .8 }, spinach: { n: 'palak', p: 'palak', small: 1, tint: 0x8fc850, k: .35 }, tomato: { n: 'tomato', p: 'tomato', small: 0, tint: 0xf08868, k: .4 }, radish: { n: 'radish', p: 'radish', small: 1, tint: 0xf0f0e0, k: .5 }, potato: { n: 'potato', p: 'potato', small: 0, tint: 0xf6ecd0, k: .6 }
  }; N.ORDER = ['beetroot', 'spinach', 'tomato', 'radish', 'potato']; N.SPOTS = 8;
  N.left = (path, small) => 10 - (small ? 7 : 5) * (1 - Math.exp(-1.6 * Math.max(0, path))); N.spots = d => Math.ceil(N.SPOTS * d - 1e-6);
  /* ---- chewing. A bite is 24 mm wide. h = how tough; the juice of the stomach model gets 2 mm deep from every side */
  N.BITE = { roti: { n: 'roti', h: 6.8, c: 0xe0b878, a: [1.15, .6, 1.15] }, banana: { n: 'banana', h: 1.3, c: 0xfff0b8, a: [1, .9, 1] }, carrot: { n: 'carrot', h: 11.3, c: 0xf08020, a: [1, .8, 1] }, paneer: { n: 'paneer', h: 3.6, c: 0xfffaec, a: [1, .9, 1] }, apple: { n: 'apple', h: 7.2, c: 0xf4e2a0, a: [1.1, .8, 1] } };
  N.BORDER = ['roti', 'banana', 'carrot', 'paneer', 'apple']; N.JUICE = 2; N.size = (f, c) => Math.max(6, 24 / (1 + c / N.BITE[f].h)); N.soft = d => d <= 2 * N.JUICE ? 1 : 1 - (1 - 2 * N.JUICE / d) ** 3; N.parts = d => Math.max(1, Math.min(64, Math.round((24 / d) ** 3))); N.tenths = d => Math.round(10 * N.soft(d)); N.need = f => { let c = 0; while (N.tenths(N.size(f, c)) < 9) c++; return c; };
  /* ---- packets. g = grams of added sugar in the whole packet, one spoon = 5 g. Examples with rounded numbers */
  N.SPOON = 5; N.MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']; N.TODAY = [10, 6];
  N.PACK = {
    fizzy: { n: 'fizzy drink', t: ['FIZZY', 'FUN'], q: '250 ml', g: 25, c: '#8a1f1a', s: 'bottle', claim: 'So fresh!', tip: 'Have fizzy drinks only sometimes. For thirst, water is best.' },
    mango: { n: 'mango drink', t: ['MANGO', 'DRINK'], q: '200 ml', g: 25, c: '#d87a08', s: 'box', claim: 'Real mango!', tip: 'The mango on the front says nothing about sugar. A whole mango needs no sugar.' },
    bisc: { n: 'cream biscuits', t: ['CREAM', 'BISCUITS'], q: '100 g', g: 35, c: '#5a2f8a', s: 'box', claim: 'Yummy!', tip: 'That is a lot of sugar. Have biscuits sometimes, and share them.' },
    chana: { n: 'roasted chana', t: ['ROASTED', 'CHANA'], q: '100 g', g: 0, c: '#2f7a3a', s: 'pouch', claim: 'Crunchy!', tip: 'No added sugar, but protein and fibre. A good snack for any day.' },
    ketchup: { n: 'ketchup', t: ['TOMATO', 'KETCHUP'], q: '200 g', g: 50, c: '#c8281e', s: 'bottle', claim: 'Red tomatoes!', tip: 'Surprise! It is made from tomatoes, but it is sweet, too. A little is enough.' },
    lassi: { n: 'sweet lassi', t: ['SWEET', 'LASSI'], q: '200 ml', g: 20, c: '#2f6fb8', s: 'box', claim: 'Cool!', tip: 'Lassi at home can be made with less sugar, or with salt and jeera.' },
    chips: { n: 'chips', t: ['POTATO', 'CHIPS'], q: '50 g', g: 0, c: '#c07808', s: 'pouch', claim: 'Crispy!', tip: 'No added sugar, but a lot of salt and oil. Have chips only sometimes.' },
    flakes: { n: 'choco flakes', t: ['CHOCO', 'FLAKES'], q: '100 g', g: 30, c: '#7a4420', s: 'box', claim: 'Good morning!', tip: 'So much sugar in a breakfast box! Poha or idli are good morning food, too.' }
  }; N.PORDER = ['fizzy', 'mango', 'bisc', 'chana', 'ketchup', 'lassi', 'chips', 'flakes'];
  const D0 = [[30, 8], [5, 9], [25, 5], [1, 12], [20, 6], [8, 6], [15, 7], [2, 3]], dim = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  N.late = (d, m) => m < N.TODAY[1] || m === N.TODAY[1] && d < N.TODAY[0];
  N.round = i => { const p = N.PORDER[i % 8]; let d, m; if (i < 8) [d, m] = D0[i]; else { m = 3 + Math.floor(rnd(i, 41) * 7); d = 1 + Math.floor(rnd(i, 42) * dim[m - 1]); if (m === N.TODAY[1] && d === N.TODAY[0]) d++; } return { p, day: d, mon: N.MON[m - 1], old: N.late(d, m) }; }; N.spoons = p => N.PACK[p].g / N.SPOON;
  /*end*/
  const std = (c, r = .7, o) => K.once('gh' + c + r + (o ? JSON.stringify(o) : ''), () => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: r, metalness: 0, envMapIntensity: .35 }, o))), FT = 'system-ui,sans-serif';

  /* ---------- cut food: round slices or strips, in one draw call ---------- */
  const ring = (R, h) => new T.LatheGeometry([[0, -h], [R * .9, -h], [R, -h * .5], [R, h * .5], [R * .93, h], [R * .8, h], [R * .62, h], [R * .4, h], [R * .15, h], [0, h]].map(q => new T.Vector2(...q)), 18);
  const S = {
    beetroot: p => p.add(ring(.5, .09), (x, y, z) => { const r = Math.hypot(x, z); return r > .47 ? 0x5a0c2c : Math.sin(r * 34) > .2 ? 0xa01850 : 0x7a0f3c; }), potato: p => p.add(ring(.5, .09), (x, y, z) => Math.hypot(x, z) > .47 ? 0xb88a50 : 0xf8ecb8), radish: p => p.add(ring(.5, .1), (x, y, z) => { const r = Math.hypot(x, z); return r > .44 ? 0xd4d8c4 : r > .34 ? 0xbcc4a8 : 0xdde0cc; }),
    tomato: p => { p.add(ring(.5, .09), (x, y, z) => { const r = Math.hypot(x, z); return r > .42 ? 0xd8281a : r > .25 ? 0xf06a48 : 0xf49a78; }); for (let i = 0; i < 9; i++) { const a = i * TP / 9; p.add(new T.SphereGeometry(1, 5, 4), 0xf8dc90, [.3 * Math.cos(a), .09, .3 * Math.sin(a)], O3, [.045, .02, .03]); } },
    spinach: p => { const g = new T.PlaneGeometry(1.25, .5, 5, 2).rotateX(-HP), q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, .05 + .07 * Math.sin(q.getX(i) * 6) + .12 * Math.abs(q.getZ(i))); g.computeVertexNormals(); p.add(g, (x, y, z) => Math.abs(z) < .05 ? 0xa8d070 : x > 0 ? 0x2f7a28 : 0x46953a); }
  };
  N.slices = (root, f, n) => { const p = new LAB.food.Pen(); S[f](p); const e = p.build().children[0], m = new T.InstancedMesh(e.geometry, e.material, n), q = new T.Object3D(); m.frustumCulled = false; m.count = 0; m.castShadow = m.receiveShadow = true; root.add(m); m.put = L => { L.forEach((v, i) => { q.position.set(v[0], v[1], v[2]); q.rotation.set(v[5] || 0, v[4] || 0, 0); q.scale.setScalar(v[3]); q.updateMatrix(); m.setMatrixAt(i, q.matrix); }); m.count = L.length; m.instanceMatrix.needsUpdate = true; }; return m; };

  /* ---------- model of back teeth: four molars in a gum, .46 long; the chewing side is at y = 0 ---------- */
  N.jaw = (root, up) => { const g = new T.Group(), b = new K.Batch(), k = up ? 1 : -1, iv = std(0xfbf3dc, .3), gum = std(0xe8808a, .5), B = new T.SphereGeometry(1, 12, 8);
    for (let i = 0; i < 4; i++) { const x = -.165 + i * .11; b.add(K.rbox(.102, .1, .12, .026, 2), iv, [x, k * .062, 0]); for (const [u, w] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.add(B, iv, [x + u * .026, k * .017, w * .03], O3, [.024, .017, .027]); }
    b.add(K.rbox(.5, .085, .17, .036, 2), gum, [0, k * .135, 0]); for (let i = 0; i < 4; i++) b.add(B, gum, [-.165 + i * .11, k * .1, .062], O3, [.05, .024, .028]); b.add(K.rbox(.52, .03, .19, .01), std(0xf4f6f8, .5), [0, k * .185, 0]); b.build(g); root.add(g); return g; };
  /* Phone on a small stand with a jumping cat: draw(t, on) */
  N.phone = root => { const g = new T.Group(), b = new K.Batch(); b.add(K.rbox(.2, .34, .018, .012), std(0x1a2028, .4), [0, .19, 0], [-.16, 0, 0]).add(K.rbox(.22, .016, .12, .005), std(0x8a5a30), [0, .01, 0]).add(K.rbox(.2, .03, .014, .004), std(0x8a5a30), [0, .025, .042]); b.build(g); const s = K.screen(.178, .31, 300); s.material = new T.MeshBasicMaterial({ map: s.material.emissiveMap }); s.position.set(0, .1915, .0105); s.rotation.x = -.16; g.add(s); root.add(g);
    g.draw = (t, on) => { const f = on ? Math.floor(t * 8) % 16 : -1; s.set('ph' + f, (c, W, H) => { if (f < 0) { c.fillStyle = '#10161e'; c.fillRect(0, 0, W, H); c.fillStyle = '#5a6a78'; c.textAlign = 'center'; c.font = `700 ${W * .17}px ${FT}`; c.fillText('off', W / 2, H * .53); return; } const a = f / 16 * TP, x = W * (.5 + .2 * Math.cos(a)), y = H * .62 - Math.abs(Math.sin(a * 2)) * H * .22; c.fillStyle = '#58c0f0'; c.fillRect(0, 0, W, H); c.fillStyle = '#6ac04a'; c.fillRect(0, H * .76, W, H * .24); c.fillStyle = '#ffe14a'; c.beginPath(); c.arc(W * .8, H * .12, W * .12, 0, 7); c.fill(); c.fillStyle = '#f08a2a'; c.beginPath(); c.ellipse(x, y + H * .09, W * .15, H * .085, 0, 0, 7); c.fill(); c.beginPath(); c.arc(x, y, W * .16, 0, 7); c.fill(); for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * W * .15, y - W * .04); c.lineTo(x + k * W * .13, y - W * .25); c.lineTo(x + k * W * .03, y - W * .14); c.fill(); } c.fillStyle = '#ffffff'; for (const k of [-1, 1]) { c.beginPath(); c.arc(x + k * W * .06, y - W * .03, W * .045, 0, 7); c.fill(); } c.fillStyle = '#1a1410'; for (const k of [-1, 1]) { c.beginPath(); c.arc(x + k * W * .06, y - W * .03, W * .022, 0, 7); c.fill(); } c.strokeStyle = '#1a1410'; c.lineWidth = W * .015; c.beginPath(); c.arc(x, y + W * .03, W * .05, .2, 2.9); c.stroke(); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.font = `800 ${W * .14}px ${FT}`; c.fillText('Cartoon', W / 2, H * .93); }); }; return g; };

  /* ---------- packets ---------- */
  const ART = {
    fizzy(c, W, H) { for (let i = 0; i < 26; i++) { c.fillStyle = i % 3 ? 'rgba(255,255,255,.75)' : '#ffd24a'; c.beginPath(); c.arc(W * (.15 + .7 * rnd(i, 1)), H * (.55 + .3 * rnd(i, 2)), W * (.012 + .03 * rnd(i, 3)), 0, 7); c.fill(); } },
    mango(c, W, H) { c.fillStyle = '#ffc62a'; c.beginPath(); c.ellipse(W * .5, H * .68, W * .26, H * .13, -.3, 0, 7); c.fill(); c.fillStyle = '#e8602a'; c.beginPath(); c.ellipse(W * .62, H * .64, W * .1, H * .06, -.3, 0, 7); c.fill(); c.fillStyle = '#3f9a34'; c.beginPath(); c.ellipse(W * .74, H * .55, W * .1, H * .025, .5, 0, 7); c.fill(); },
    bisc(c, W, H) { for (const [x, y] of [[.34, .66], [.66, .7]]) { c.fillStyle = '#f6e6c0'; c.beginPath(); c.arc(W * x, H * y + 8, W * .18, 0, 7); c.fill(); c.fillStyle = '#b06a2c'; c.beginPath(); c.arc(W * x, H * y, W * .18, 0, 7); c.fill(); c.fillStyle = '#6a3a14'; for (let i = 0; i < 7; i++) { const a = i * .9; c.beginPath(); c.arc(W * x + W * .1 * Math.cos(a), H * y + W * .1 * Math.sin(a), W * .014, 0, 7); c.fill(); } } },
    chana(c, W, H) { for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? '#e0aa58' : '#c8883a'; c.beginPath(); c.arc(W * (.2 + .6 * rnd(i, 1)), H * (.58 + .22 * rnd(i, 2)), W * .05, 0, 7); c.fill(); } },
    ketchup(c, W, H) { c.fillStyle = '#ff5a3c'; c.beginPath(); c.arc(W * .5, H * .7, W * .17, 0, 7); c.fill(); c.fillStyle = '#4caa34'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(W * .5 + W * .06 * Math.cos(i * 1.26), H * .7 - W * .15 + W * .03 * Math.sin(i * 1.26), W * .06, W * .02, i * 1.26, 0, 7); c.fill(); } },
    lassi(c, W, H) { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(W * .34, H * .54); c.lineTo(W * .66, H * .54); c.lineTo(W * .6, H * .84); c.lineTo(W * .4, H * .84); c.fill(); c.fillStyle = '#ffe9a8'; c.beginPath(); c.ellipse(W * .5, H * .54, W * .16, H * .025, 0, 0, 7); c.fill(); },
    chips(c, W, H) { for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#ffe27a' : '#f6c23a'; c.strokeStyle = '#b8801a'; c.lineWidth = 3; c.beginPath(); c.ellipse(W * (.25 + .5 * rnd(i, 1)), H * (.6 + .18 * rnd(i, 2)), W * .11, W * .07, rnd(i, 3) * 3, 0, 7); c.fill(); c.stroke(); } },
    flakes(c, W, H) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(W * .5, H * .64, W * .28, 0, Math.PI); c.fill(); for (let i = 0; i < 15; i++) { c.fillStyle = i % 2 ? '#8a4a1c' : '#b06a2c'; c.beginPath(); c.ellipse(W * (.28 + .44 * rnd(i, 1)), H * (.6 + .035 * rnd(i, 2)), W * .05, W * .035, i, 0, 7); c.fill(); } }
  };
  const fit0 = (c, t, x, y, z, w) => { c.font = `800 ${z}px ${FT}`; const m = c.measureText(t).width; if (m > w) c.font = `800 ${z * w / m}px ${FT}`; c.fillText(t, x, y); };
  const front = (c, W, H, k) => { const p = N.PACK[k], f = p.s === 'bottle' ? .8 : 1, fit = (c, t, x, y, z, w) => fit0(c, t, x, y, z, w * f); c.textAlign = 'center'; c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.arc(W * .5, H * .66, W * .42, 0, 7); c.fill(); ART[k](c, W, H); c.fillStyle = '#ffffff'; fit(c, p.t[0], W / 2, H * .17, H * .15, W * .86); fit(c, p.t[1], W / 2, H * .32, H * .15, W * .86); c.fillStyle = '#ffffff'; c.fillRect(W * .5 - W * .4 * f, H * .365, W * .8 * f, H * .115); c.fillStyle = p.c; fit(c, p.claim, W / 2, H * .452, H * .095, W * .74); c.fillStyle = '#ffffff'; fit(c, p.q, W / 2, H * .95, H * .075, W * .5); };
  const back = (c, W, H, k, date) => { const p = N.PACK[k], f = p.s === 'bottle' ? .76 : 1, fit = (c, t, x, y, z, w) => fit0(c, t, x, y, z * (f + 1) / 2, w * f); c.fillStyle = '#fffdf4'; c.fillRect(W * .05, H * .05, W * .9, H * .9); c.fillStyle = '#14202a'; c.textAlign = 'center'; fit(c, 'Whole packet:', W / 2, H * .17, H * .085, W * .8); fit(c, 'Added sugar', W / 2, H * .31, H * .12, W * .84); c.fillStyle = '#b0201a'; fit(c, p.g + ' g', W / 2, H * .5, H * .19, W * .8); c.fillStyle = '#14202a'; c.fillRect(W * .12, H * .565, W * .76, 4); fit(c, 'Best before', W / 2, H * .69, H * .11, W * .84); c.fillStyle = '#1a4a9a'; fit(c, date, W / 2, H * .85, H * .135, W * .84); };
  N.packet = (root, k, date) => {
    const p = N.PACK[k], g = new T.Group(), b = new K.Batch(), col = parseInt(p.c.slice(1), 16), m = std(col, .55), W = .31, H = .36, tex = f => K.canvasTex(512, 592, (c, w, h) => { c.fillStyle = p.c; c.fillRect(0, 0, w, h); f(c, w, h, k, date); }), mat = t => new T.MeshStandardMaterial({ map: t, roughness: .7, envMapIntensity: .2, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .12 });
    if (p.s === 'bottle') {
      const R = .135, y0 = .035, h = .29, tx = K.canvasTex(1536, 540, (c, w, hh) => { c.fillStyle = p.c; c.fillRect(0, 0, w, hh); const q = w * .34; for (const x of [0, w]) { c.save(); c.translate(x - q / 2, 0); front(c, q, hh, k); c.restore(); } c.save(); c.translate(w / 2 - q / 2, 0); back(c, q, hh, k, date); c.restore(); });
      b.add(K.lathe([[0, 0], [R * .9, 0], [R, .02], [R, .34], [R * .72, .41], [.045, .45], [.045, .485], [0, .485]], 36), std(k === 'ketchup' ? 0xb01c12 : 0x3a1410, .25), O3).add(K.cyl(.053, .053, .045, 24), std(k === 'ketchup' ? 0xffffff : 0xe8b820, .5), [0, .5, 0]); g.add(K.mesh(new T.CylinderGeometry(R + .002, R + .002, h, 48, 1, true), mat(tx), [0, y0 + h / 2, 0]));
    } else if (p.s === 'box') {
      const D = .13; b.add(K.rbox(W, H, D, .008), m, [0, H / 2, 0]); if (k === 'mango' || k === 'lassi') b.add(K.cyl(.009, .009, .13, 10), std(0xffffff), [.09, H + .05, 0], [0, 0, -.2]); for (const s of [1, -1]) g.add(K.mesh(new T.PlaneGeometry(W * .97, H * .97), mat(tex(s > 0 ? front : back)), [0, H / 2, s * (D / 2 + .0015)], [0, s > 0 ? 0 : Math.PI, 0], false));
    } else {
      for (const s of [1, -1]) { const q = new T.PlaneGeometry(W * 1.04, H, 14, 14), a = q.attributes.position; for (let i = 0; i < a.count; i++) { const u = a.getX(i) / (W * .52), v = a.getY(i) / (H / 2); a.setZ(i, .07 * Math.sqrt(Math.max(0, (1 - u ** 4) * (1 - v ** 6)))); } q.computeVertexNormals(); g.add(K.mesh(q, mat(tex(s > 0 ? front : back)), [0, H / 2 + .005, 0], [0, s > 0 ? 0 : Math.PI, 0])); } for (const y of [.008, H]) b.add(K.box(W * 1.05, .018, .012), std(0xe8eaec, .35), [0, y, 0]);
    }
    b.build(g); root.add(g); return g;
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

/* ===== tabs/1-wash-or-cut-first ===== */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, T = THREE, HP = Math.PI / 2, H = LAB.gh, B = LAB.bd, rnd = LAB.rnd, cap = t => t[0].toUpperCase() + t.slice(1);
  const TX = -.5, WX = -.03, CX = .47, Z = .09, TOP = .118, WY = .078, RB = .2, HOME = { tray: [TX, .016, Z], bowl: [WX, .03, Z], board: [CX, TOP, Z] }, SIZE = { beetroot: .25, spinach: .25, tomato: .18, radish: .25, potato: .2 }, GOOD = '#1c8446', BAD = '#c4540c', DARK = '#0d2b45', FULL = 1.2;
  /* mud spots on the whole food, in units of the model */
  const SP = { beetroot: i => ball([0, .31, 0], [.33, .31, .33], i), tomato: i => ball([0, .39, 0], [.48, .38, .48], i), potato: i => ball([-.06, .31, 0], [.42, .3, .33], i), radish: i => [-.24 + .078 * i, .2 - .04 * (i % 2), .05 + .04 * (i % 2)], spinach: i => [-.1 + .46 * rnd(i, 3), .24 + .12 * rnd(i, 5), -.26 + .075 * i] };
  const ball = (c, r, i) => { const v = .78 - .15 * i, q = Math.sqrt(1 - v * v), a = .25 + (i * 1.15) % 2.7; return [c[0] + r[0] * q * Math.cos(a), c[1] + r[1] * v, c[2] + r[2] * q * Math.sin(a)]; };
  LAB.act({
    nav: 'Wash or cut first?', title: 'Wash first, or cut first?', startLabel: 'Check', hold: 3.6, keep: 8, cam: { target: [0, .165, .0], dir: [0, .62, 1], w: 1.45, wNarrow: 1.42, h: .8 },
    explain: 'The vegetables come from the field with mud on them. You wash, Amma cuts. Does the order matter? Some vitamins can go into the water. All of them together are 10 orange dots.',
    params: [{ key: 'g', type: 'choice', label: 'My guess: what keeps more vitamins?', def: 'same', options: P(['wash', 'Wash first'], ['cut', 'Cut first'], ['same', 'No difference']) }, { key: 'k', type: 'pad', label: 'Drag the food, or press', options: P(['bowl', 'To the water'], ['rub', 'Rub'], ['board', 'To Amma']) }, { key: 'z', type: 'pad', label: 'Change', options: P(['again', 'Start again'], ['next', 'Next food']) }],
    reads: [{ k: 'o', label: 'What we did', c: 'amber' }, { k: 'm', label: 'Mud spots' }, { k: 'f', label: 'Vitamins in the food', c: 'net' }, { k: 'w', label: 'In the water', c: 'cyan' }], table: true,
    steps: ['Guess: which order is better?', 'Drag the food to the water and rub it to and fro.', 'Drag it to Amma. She cuts it.', 'Press Check. Then try the other order.'],
    remember: ['Wash first, then peel and cut.', 'Cut pieces lose vitamins in the water.', 'Small pieces lose more than large ones.', 'Knives are for grown-ups.'],
    auto: [{ set: { d: 1 }, say: 'First cut, then wash. Look at the water!' }, { set: { d: 2 }, say: 'First wash, then cut.' }, { set: { d: 3 }, say: 'Small pieces, washed after cutting.' }],
    note: 'A simple model. 10 dots = the vitamins that water can take away.', start: { d: '', g: 'same' },
    make(s, { root, b }) {
      const plate = (p, w, h, rx = -.6, px = 420) => B.plate(root, p, w, h, rx, px), std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .8, envMapIntensity: .35 }, o));
      b.add(K.rbox(1.42, .008, .5, .003), M.cloth(0x1f6a70), [-.01, .001, .11]);
      /* tray, bowl, small table with a board, Amma */
      b.add(K.lathe([[0, .004], [.15, .004], [.165, .03], [.172, .03], [.16, 0], [0, 0]], 40), std(0xe0b060, { side: 2 }), [TX, .008, Z]);
      b.add(K.lathe([[0, .012], [.12, .012], [.17, .05], [RB, .108], [RB + .008, .11], [RB + .008, .104], [.178, .045], [.125, .004], [0, .004]], 48), std(0xf4f8fa, { roughness: .3, side: 2 }), [WX, .004, Z]).add(new T.TorusGeometry(RB + .004, .006, 8, 48).rotateX(HP), std(0x2f6fd0, { roughness: .4 }), [WX, .113, Z]);
      const wd = std(0xa8703a), leg = std(0x7a4a24); b.add(K.rbox(.37, .018, .28, .006), wd, [CX, .092, Z]); for (const x of [-.16, .16]) for (const z of [-.11, .11]) b.add(K.box(.022, .084, .022), leg, [CX + x, .046, Z + z]); b.add(K.rbox(.3, .014, .23, .006), std(0xe8cf9c), [CX, .108, Z]);
      const am = B.person(root, [CX, .004, -.125], .5, { shirt: 0xc8281e, sari: 0xd8a018, border: 0x9a1f3a, skin: 0xa86c42, bun: 1 }), kn = new K.Batch(); kn.add(K.rbox(.028, .1, .034, .008), std(0x3a2418), [0, -.37, .0]).add(K.rbox(.009, .2, .062, .004), LAB.STUFF.steel(), [0, -.51, .012]); kn.build(am.arm[1]);
      const wm = new T.MeshPhysicalMaterial({ color: 0x8fd0ee, transparent: true, opacity: .74, roughness: .08, clearcoat: .8, envMapIntensity: .5 }), water = K.mesh(new T.CircleGeometry(.183, 44).rotateX(-HP), wm, [WX, WY, Z], null, false); water.renderOrder = 2; root.add(water); const CW = new T.Color(0x8fd0ee), CM = new T.Color(0x9a7448), CT = new T.Color();
      const mudG = new T.SphereGeometry(1, 8, 6), mudM = std(0x5e3a1c, { roughness: 1 }), vitM = std(0xff9a10, { emissive: 0xff7a00, emissiveIntensity: .75, roughness: .4 }), mud = LAB.sv.many(root, mudG, 0x5e3a1c, 8), silt = B.many(root, mudG, mudM, 30, false), vit = B.many(root, new T.SphereGeometry(1, 14, 10), vitM, 10);
      const whole = {}, cutG = {}, getW = f => whole[f] || (whole[f] = LAB.food.make(root, f, SIZE[f])), NP = f => H.WASH[f].small ? 20 : 9, getC = f => cutG[f] || (cutG[f] = H.slices(root, f, NP(f)));
      const lab = [plate([TX, .03, Z + .2], .3, .066), plate([WX, .03, Z + .235], .3, .066), plate([CX, .03, Z + .2], .34, .066)];
      let fi = 0, pl = 'tray', pos = { x: TX, y: .016, z: Z }, cut = 0, u = 0, p2 = 0, u0 = 0, job = null, held = null, last = null, wait = 0, dir = null, from = 'tray', msg = null, used = {}, was, tried = new Set(), swing = 0; const o = {};
      const auto = () => !!(s.P && s.P.d), food = () => auto() ? (s.P.d === 3 ? 'spinach' : 'beetroot') : H.ORDER[fi % 5], D = () => H.WASH[food()], it = () => D().n, small = () => D().small;
      const clean = () => { pl = 'tray'; [pos.x, pos.y, pos.z] = HOME.tray; cut = u = p2 = u0 = 0; job = held = msg = null; used = {}; }, change = () => { LAB.app.playing = false; msg = null; s.nudge = false; if (s.t || s.done) s.reset(); };
      const spots = () => H.spots(Math.max(0, 1 - u)), left = () => Math.round(H.left(p2, small()));
      const rub = d => { if (d <= 0) return; u += d; if (cut) p2 += d; used.r = 1; }, startCut = () => { pl = 'board'; if (!cut && !(job && job.k === 'cut')) { job = { k: 'cut', t: 0 }; u0 = Math.min(1, u); } used.p = 1; }, goTo = k => { pl = k; used.p = 1; };
      const inBowl = q => Math.hypot(q[0] - WX, q[2] - Z) < .175, pieces = (n, f) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996 + 1, r = (H.WASH[f].small ? .112 : .098) * Math.sqrt((i + .35) / n); return [r * Math.cos(a), .012 + .0035 * (n - i) / n * 9 * (H.WASH[f].small ? .5 : .9), r * Math.sin(a), a]; });
      const LAY = {}; H.ORDER.forEach(f => { LAY[f] = pieces(NP(f), f); });
      /* the Auto scenes as a time table */
      const demo = t => {
        const E = LAB.ease, go = (a, z, v) => a.map((q, i) => q + (z[i] - q) * v + (i === 1 ? .1 * Math.sin(Math.PI * v) : 0)), S = s.P.d !== 2, R = (t0, t1) => Math.max(0, Math.min(1, (t - t0) / (t1 - t0))); let p, c, w, k, w2;
        if (S) { c = t > 1.5; k = R(.9, 2); p = t < 2.1 ? go(HOME.tray, HOME.board, E(t, .2, .8)) : t < 4.6 ? go(HOME.board, HOME.bowl, E(t, 2.1, 2.7)) : go(HOME.bowl, HOME.board, E(t, 4.6, 5.2)); w = R(2.8, 4.5); w2 = w; } else { w = R(1, 2.7); w2 = 0; c = t > 4; k = R(3.4, 4.5); p = t < 2.8 ? go(HOME.tray, HOME.bowl, E(t, .2, .8)) : go(HOME.bowl, HOME.board, E(t, 2.8, 3.4)); }
        if (w > 0 && w < 1) { p[0] += .06 * Math.sin(w * 26); p[2] += .02 * Math.cos(w * 26); } return { p, cut: c, u: w, p2: w2, k: k > 0 && k < 1 ? k : 0, dots: E(t, 5.3, 6.6) };
      };
      const sum = () => !cut ? (u >= 1 ? 'washed' : u > 0 ? 'washed a little' : 'nothing yet') : u0 >= 1 ? (p2 > .05 ? 'wash, cut, wash' : 'wash, cut') : p2 > 0 ? 'cut, wash' : u0 > 0 ? 'half clean, cut' : 'only cut';
      return {
        tmax: 2.6, clock: () => auto() ? 'watch' : s.done ? 'checked' : s.t ? 'looking for the dots' : 'food ' + (fi + 1), fresh() { s.seen = 0; s.nudge = false; msg = null; if (was !== s.P.d) { was = s.P.d; clean(); } }, clear() { clean(); fi = 0; tried.clear(); s.rows.length = 0; }, ready: () => { msg = null; return auto() || !!cut; },
        after() { if (!auto() && s.done) { if (!spots() && !(u0 >= 1 && p2 > .05)) tried.add(p2 > .05 ? 'c' : 'w'); LAB.once(s, () => [it(), sum(), spots() + ' spots', left() + ' of 10']); } }, onParam() { change(); },
        action(k, v) {
          change(); used.k = 1; if (v === 'again') clean(); else if (v === 'next') { fi++; clean(); msg = [`Now: ${it()}`, small() ? 'Today Amma cuts small pieces.' : 'Today Amma cuts large pieces.']; }
          else if (job) return 'stop'; else if (v === 'bowl') goTo('bowl'); else if (v === 'board') startCut(); else if (pl !== 'bowl') msg = ['First put it into the water', 'Press To the water. Then rub.']; else job = { k: 'rub', t: 0 }; return 'stop';
        },
        ease(dt) { const g = LAB.moving; LAB.moving = false; const e = dt > 1 ? 9 : dt; let q = g && (!LAB.app.playing || !!s.done); if (job) { q = true; const t0 = job.t; job.t = Math.min(1, job.t + e / (job.k === 'cut' ? 1.3 : .8)); if (job.k === 'rub') rub((job.t - t0) * .34); else if (job.t > .5) cut = 1; if (job.t >= 1) job = null; LAB.app.syncUI(); } return q; },
        at: { food: () => [pos.x, pos.y + .05, pos.z], HOME, st: () => ({ pl, cut, u, p2, u0, spots: spots(), left: left(), food: food(), job: !!job }) },
        touch: {
          get y() { return LAB.pt.y; },
          grab(p, test) { const q = auto() ? [[TX, .06, Z]] : [[pos.x, pos.y + .03, pos.z], [pos.x - .06, pos.y + .04, pos.z], [pos.x + .06, pos.y + .04, pos.z]]; if (LAB.pt.nearest(q, 40) < 0) return false; if (test) return true; change(); if (auto() || job) return true; const v = LAB.pt.onY(.1); held = v ? [v.x, v.z] : [pos.x, pos.z]; last = null; wait = 0; dir = null; from = pl; return true; },
          move() { const v = held && LAB.pt.onY(.1); if (!v) return; held = [Math.max(-.68, Math.min(.68, v.x)), Math.max(-.3, Math.min(.36, v.z))]; if (inBowl([held[0], 0, held[1]])) { if (last) { const e = [held[0] - last[0], held[1] - last[1]], l = Math.hypot(...e); if (l > .003) { if (dir && e[0] * dir[0] + e[1] * dir[1] < 0) { rub(wait); wait = -1; } dir = e; if (wait < 0) rub(l / FULL); else wait += l / FULL; last = held.slice(); } } else last = held.slice(); pl = 'bowl'; } else { last = dir = null; wait = 0; pl = 'air'; } },
          up(moved) { if (!held) return; const h = held; held = last = null; if (!moved) { pl = from; msg = [cap(it()) + (cut ? ' in pieces' : ''), cut ? spots() ? 'Drag the pieces to the water, or press Check.' : 'They are clean. Press Check.' : 'Drag it to the water, or to Amma.']; return; } pos.x = h[0]; pos.z = h[1]; if (inBowl([h[0], 0, h[1]])) { if (wait > 0) rub(wait); wait = 0; goTo('bowl'); } else if (LAB.pt.nearest([HOME.board, [CX, TOP, -.05], [CX - .12, TOP, Z], [CX + .12, TOP, Z], [CX, .3, -.1]], 75) >= 0) startCut(); else if (h[0] < -.3) pl = 'tray'; else pl = from, msg = ['Let go over the bowl or the board', 'Water washes it. Amma cuts it.']; },
          tap() { if (job) return; const i = LAB.pt.nearest([HOME.bowl, [WX, .11, Z - .15], [WX - .15, .1, Z], [WX + .15, .1, Z], HOME.board, [CX, .3, -.1]], 60); if (i < 0) return; change(); if (i < 4) goTo('bowl'); else startCut(); }
        },
        sync() {
          const A = auto(), t = s.done ? 99 : s.t, f = food(), d = D(), q = A ? demo(t) : null; s.tmax = A ? 7.2 : 2.6; const go = !A && (s.t > 0 || s.done), c = A ? q.cut : !!cut, uu = A ? q.u : u, pp = A ? q.p2 : p2, kt = A ? q.k : job && job.k === 'cut' ? job.t : 0; let p;
          if (A) p = q.p; else if (held) { const wet = inBowl([held[0], 0, held[1]]); pos.x = held[0]; pos.z = held[1]; pos.y = wet ? .035 : .1; p = [pos.x, pos.y, pos.z]; if (wet) p = [WX + Math.max(-.075, Math.min(.075, pos.x - WX)), pos.y, Z + Math.max(-.07, Math.min(.07, pos.z - Z))]; }
          else { const h = HOME[go ? 'board' : pl], r = job && job.k === 'rub' ? job.t * 13 : 0; p = [LAB.glide(pos, 'x', h[0], .001) + (r ? .065 * Math.sin(r) : 0), LAB.glide(pos, 'y', h[1], .001), LAB.glide(pos, 'z', h[2], .001)]; }
          for (const k in whole) whole[k].visible = false; for (const k in cutG) cutG[k].visible = false; const Lc = LAY[f], n = H.spots(Math.max(0, 1 - uu)), sz = d.small ? .062 : .09, wob = held || job && job.k === 'rub' || A && q.u > 0 && q.u < 1;
          if (!c) { const g = getW(f); g.visible = true; g.position.set(...p); g.rotation.y = wob && p[1] < .06 ? .25 * Math.sin(p[0] * 30) : 0; mud.put(Array.from({ length: n }, (_, i) => { const v = SP[f](i), k = SIZE[f]; return [p[0] + v[0] * k, p[1] + v[1] * k, p[2] + v[2] * k, .017, .011, .015]; })); }
          else { const g = getC(f); g.visible = true; const sw = p[1] > .025 && Math.hypot(p[0] - WX, p[2] - Z) < .1 && p[1] < .09 ? 1.15 : 1, low = sw > 1 ? WY - .016 - p[1] : 0; g.put(Lc.map(v => [p[0] + v[0] * sw, p[1] + v[1] + low, p[2] + v[2] * sw, sz, v[3]])); mud.put(Array.from({ length: n }, (_, i) => { const v = Lc[(i * (d.small ? 2 : 1)) % Lc.length]; return [p[0] + v[0] * sw + .012 * Math.cos(i * 2), p[1] + v[1] + low + .01, p[2] + v[2] * sw + .012 * Math.sin(i * 2), .014, .007, .012]; })); }
          const w = Math.min(1, uu), L = Math.round(H.left(pp, d.small)); CT.setHex(d.tint); wm.opacity = .74 + .2 * Math.min(1, (10 - H.left(pp, d.small)) / 4); wm.color.copy(CW).lerp(CM, .38 * w).lerp(CT, Math.min(.9, 1.25 * (10 - H.left(pp, d.small)) / 5 * d.k)); silt.put(Array.from({ length: Math.round(28 * w) }, (_, i) => { const a = i * 2.4 + 1, r = .17 * Math.sqrt(rnd(i, 6)); return [WX + r * Math.cos(a), WY + .001, Z + r * Math.sin(a), .0035 + .002 * rnd(i, 7)]; }));
          const k1 = A ? q.dots : s.done ? 1 : s.t ? LAB.ease(s.t, .7, 2.2) : 0, V = []; if (k1 > 0) for (let i = 0; i < 10; i++) { const v = LAB.ease(k1, i * .07, i * .07 + .3); if (v <= 0) continue; if (i < L) { const a = i * 2.39996 + 1, r = .1 * Math.sqrt((i + .4) / L); V.push([p[0] + r * Math.cos(a), p[1] + .062 + .06 * (1 - v), p[2] + r * Math.sin(a), .0155 * v]); } else { const j = i - L, a = j * 2.39996 + .4, r = .14 * Math.sqrt((j + .5) / (10 - L)); V.push([WX + r * Math.cos(a), WY + .014 + .06 * (1 - v), Z + r * Math.sin(a), .0155 * v]); } } vit.put(V);
          /* Amma lifts and lowers the knife only while she cuts */
          const a = kt ? -.95 + .28 * Math.cos(kt * 8 * Math.PI) : -.35; am.pose(kt ? -.5 : -.15, A || kt ? a : LAB.glide(o, 'a', a, .004), 0, 0, .1); if (kt) o.a = a;
          const end = A ? k1 >= 1 : s.done; lab[0].put(A || c || pl !== 'tray' ? d.small ? 'small pieces' : 'large pieces' : d.p, '#5a3a10'); lab[1].put(end ? 'water: ' + (10 - L) : 'water', end ? L < 10 ? BAD : GOOD : DARK); lab[2].put(end ? 'food: ' + L : 'Amma cuts', end ? L < 10 ? BAD : GOOD : '#5a3a10');
        },
        read() {
          const A = auto(), q = A ? demo(s.done ? 99 : s.t) : null, end = A ? q.dots >= 1 : s.done, n = A ? H.spots(Math.max(0, 1 - q.u)) : spots(), L = A ? Math.round(H.left(q.p2, small())) : left(), f = it(), lost = 10 - L; let v; const sp = n + (n === 1 ? ' mud spot' : ' mud spots');
          const both = tried.has('w') && tried.has('c') ? (s.P.g === 'wash' ? ' Your guess was right: wash first!' : ' Now you have tried both: washing first is better.') : '';
          if (end && A) v = s.P.d === 2 ? ['equation rest', 'Clean, and 10 of 10 stay', 'The skin is still closed while we wash. So the vitamins stay inside.'] : ['equation', `Clean, but ${lost} of 10 are lost`, s.P.d === 1 ? 'The red colour shows it: juice runs out of the cut sides into the water.' : 'Small pieces have many cut sides. Even more goes into the water.'];
          else if (end) v = n === 8 ? ['equation', 'Nobody wants to eat mud!', (lost ? 'Most' : 'All') + ' vitamins are still there, but so is the mud. Wash the pieces now and check again.'] : n ? ['equation', `Still ${sp}`, 'Rub the pieces in the water again until they are clean. Then press Check.'] : lost < 1 ? ['equation rest', p2 > .05 ? 'Clean, and hardly anything is lost' : 'Clean, and 10 of 10 stay!', p2 > .05 ? 'It was clean before the cut, so a second wash is not needed.' : 'Nothing was cut while you washed.' + (both || ' Now press Start again and cut first. What changes?')] : ['equation', `Clean, but ${lost} of 10 ${lost === 1 ? 'is' : 'are'} lost`, (u0 >= 1 ? 'It was clean before the cut. The second wash took vitamins away. One wash is enough.' : (small() ? 'Small pieces have many cut sides.' : 'The water got in at the cut sides.') + (both || ' Press Start again and wash first.'))];
          else if (A) v = s.t ? ['equation', { 1: 'First cut, then wash', 2: 'First wash, then cut', 3: 'Small pieces of palak' }[s.P.d], 'Where are the vitamins at the end?'] : ['equation', 'Which order is better?', 'Watch the food and the water.'];
          else if (s.t) v = ['equation', 'The orange dots light up ...', 'Count them in the food and in the water.'];
          else if (msg) v = ['equation', ...msg];
          else if (job && job.k === 'cut') v = ['equation', 'Amma cuts', 'Knives are for grown-ups.'];
          else if (s.nudge) v = ['equation', 'Amma has not cut it yet', pl === 'tray' ? `Drag the ${f} to the water or to Amma.` : n ? 'Rub it clean. Then drag it to Amma.' : 'It is clean. Drag it to Amma.'];
          else if (held && pl !== 'bowl') v = ['equation', cut ? 'The cut pieces: where to?' : `${cap(f)}: where to?`, 'The water washes it. Amma cuts it.'];
          else if (pl === 'bowl') v = n ? ['equation', `Still ${sp}`, 'Hold it and rub to and fro in the water.'] : cut ? ['equation', 'The pieces are clean', 'Look at the colour of the water. Then press Check.'] : ['equation', 'It is clean', 'Now drag it to Amma.'];
          else if (cut) v = n ? ['equation', 'Cut, but with mud on it', 'Drag the pieces to the water and rub them, or press Check.'] : ['equation', 'Clean and cut', 'How many dots are still in the food? Press Check.'];
          else v = n < 8 ? ['equation', n ? `Still ${sp}` : 'It is clean', n ? 'Put it into the water again and rub on.' : 'Now drag it to Amma.'] : ['equation', `Mud on the ${f}!`, 'Wash it first, or cut it first? Drag it to the water or to Amma.'];
          return { r: { o: A ? (s.P.d === 2 ? 'wash, cut' : 'cut, wash') : sum(), m: n ? sp : 'none', f: end ? L + ' of 10' : '?', w: end ? lost + ' of 10' : '?' }, verdict: v, table: LAB.rec(s, ['Food', 'We did', 'Mud', 'Vitamins'], 'Test one') };
        },
        labels: [{ cls: 'amber', text: () => auto() || held || job || s.t || s.done || used.p || used.r ? '' : 'drag me', at: v => v.set(TX, .27, Z), pr: 4, lift: 4 }, { cls: 'cyan', text: () => auto() || held || job || s.t || s.done || pl !== 'bowl' || used.r ? '' : 'rub me to and fro', at: v => v.set(WX, .24, Z), pr: 4, lift: 4 }]
      };
    }
  });
})();

/* ===== tabs/2-chew-it-well ===== */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, T = THREE, HP = Math.PI / 2, H = LAB.gh, B = LAB.bd, rnd = LAB.rnd, cap = t => t[0].toUpperCase() + t.slice(1);
  const X = -.1, Z = .02, YU = .37, LO = .215, HI = .352, GX = .44, GZ = .08, U = .1 / 24, GOOD = '#1c8446', BAD = '#c4540c', KN = Z + .125, many = n => n + (n === 1 ? ' chew' : ' chews');
  const DEMO = { 1: { f: 'roti', n: 3 }, 2: { f: 'roti', n: 14 }, 3: { f: 'carrot', n: 5, ph: 1 } }, T1 = 3.6;
  LAB.act({
    nav: 'Chew it well', title: 'How many times must you chew?', startLabel: 'Check', hold: 3.6, keep: 8, cam: { target: [0, .275, .02], dir: [0, .3, 1], w: 1.34, wNarrow: 1.32, h: .8 },
    explain: 'Your teeth make small pieces out of a bite. Later the juice in your stomach makes them soft. It gets in from the outside. Here you move the lower back teeth of a large model.',
    params: [{ key: 'g', type: 'range', label: 'My guess', min: 1, max: 40, step: 1, dec: 0, unit: 'chews', def: 5, fmt: many }, { key: 'ph', type: 'choice', label: 'Phone', def: 0, options: P([0, 'Away'], [1, 'With cartoon']) }, { key: 'k', type: 'pad', label: 'Move the yellow knob, or press', options: P(['one', 'Chew once'], ['five', '5 chews']) }, { key: 'z', type: 'pad', label: 'Change', options: P(['again', 'Start again'], ['next', 'New bite']) }],
    reads: [{ k: 'f', label: 'Bite', c: 'amber' }, { k: 'n', label: 'You chewed', c: 'cyan' }, { k: 'd', label: 'Largest pieces' }, { k: 's', label: 'Soft after the test', c: 'net' }], table: true,
    steps: ['Guess how many chews this bite needs.', 'Push the yellow knob up and down, again and again.', 'Press Check. The pieces fall into the juice.', 'Still hard inside? Chew on and check again.'],
    remember: ['Chew until the bite is soft in your mouth.', 'Juice gets into small pieces faster.', 'Hard food needs more chews than soft food.', 'Without a screen you notice what you eat.'],
    auto: [{ set: { d: 1 }, say: 'Only 3 chews: big pieces.' }, { set: { d: 2 }, say: '14 chews: small pieces.' }, { set: { d: 3 }, say: 'Eating with a cartoon.' }],
    note: 'Model, much larger than real teeth. People and bites differ.', start: { d: '', g: 5, ph: 0 },
    make(s, { root, b }) {
      const plate = (p, w, h, rx = -.45, px = 420) => B.plate(root, p, w, h, rx, px), std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .8, envMapIntensity: .35 }, o)), st = std(0xaab6c0, { roughness: .35, metalness: .35 });
      /* stand with the upper jaw, lower jaw on two rails, yellow knob */
      b.add(K.rbox(.72, .02, .34, .008), std(0x2f6f8a), [X, .01, Z]); for (const x of [-.3, .3]) b.add(K.cyl(.011, .011, .56, 14), st, [X + x, .3, Z - .03]).add(K.cyl(.02, .02, .03, 14), st, [X + x, .035, Z - .03]); b.add(K.rbox(.66, .026, .06, .008), st, [X, YU + .205, Z - .03]);
      b.add(K.rbox(.57, .53, .012, .006), std(0x1d4a68), [X, .3, Z - .125]).add(K.rbox(.27, .25, .012, .006), std(0x1d4a68), [GX, .155, -.085]); H.jaw(root, true).position.set(X, YU, Z); const low = H.jaw(root, false); { const q = new K.Batch(), y = std(0xffc61a, { roughness: .4 }); q.add(K.rbox(.64, .022, .05, .007), st, [0, -.197, -.03]).add(K.cyl(.012, .012, .06, 12).rotateX(HP), st, [0, -.135, .1]).add(new T.SphereGeometry(.036, 24, 16), y, [0, -.135, KN - Z]); q.build(low); }
      /* glass with juice, board that shows one piece cut open */
      b.add(K.lathe([[0, 0], [.1, 0], [.112, .25], [.106, .25], [.095, .008], [0, .008]], 40), LAB.STUFF.glass(), [GX, .004, GZ]); const jm = std(0xe8c030, { transparent: true, opacity: .36, roughness: .15, depthWrite: false }), juice = K.mesh(K.cyl(.101, .093, .15, 36), jm, [GX, .088, GZ], null, false); juice.renderOrder = 2; root.add(juice);
      const bw = .37, bh = .29, sc = K.screen(bw, bh, 620); sc.material = new T.MeshBasicMaterial({ map: sc.material.emissiveMap }); sc.position.set(GX, .46, -.1); sc.rotation.x = -.1; root.add(sc); b.add(K.rbox(bw + .024, bh + .024, .014, .007), std(0x8a5a30), [GX, .459, -.11], [-.1, 0, 0]); for (const x of [-.14, .14]) b.add(K.box(.016, .33, .014), std(0x8a5a30), [GX + x, .165, -.1]);
      const ph = H.phone(root); ph.position.set(-.55, .004, -.1); ph.rotation.y = .3; b.add(K.lathe([[0, .006], [.07, .006], [.1, .02], [.1, .015], [.07, 0], [0, 0]], 36), std(0xf4f1e8, { roughness: .4 }), [-.52, .002, .2]); const shown = {}, tag = plate([-.52, .03, .325], .2, .056);
      const pm = std(0xffffff), pc = LAB.sv.many(root, K.rbox(1, 1, 1, .22, 2), 0xffffff, 64); pc.castShadow = true;
      let fi = 0, n = 0, y = LO, down = true, held = false, off = 0, job = null, msg = null, used = {}, was, w = 0, live = 0; const o = { y: LO };
      const auto = () => !!(s.P && s.P.d), dm = () => DEMO[s.P.d], food = () => auto() ? dm().f : fi < 5 ? H.BORDER[fi] : H.BORDER[(Math.floor(rnd(fi, 17) * 4) + 1 + H.BORDER.indexOf(last(fi))) % 5], last = i => i <= 5 ? H.BORDER[(i - 1) % 5] : H.BORDER[(Math.floor(rnd(i - 1, 17) * 4) + 1 + H.BORDER.indexOf(last(i - 1))) % 5], it = () => H.BITE[food()], phone = () => auto() ? dm().ph : s.P.ph, nA = () => Math.min(dm().n, Math.floor(s.done ? 99 : s.t / T1 * dm().n + .5 * (s.t > 0 ? 1 : 0))), N = () => auto() ? nA() : n;
      const size = () => H.size(food(), N()), clean = () => { n = 0; y = LO; down = true; held = false; job = null; msg = null; }, change = () => { LAB.app.playing = false; msg = null; s.nudge = false; if (s.t || s.done) s.reset(); }, mm = d => 'about ' + Math.round(d) + ' mm';
      const jawTo = v => { y = Math.max(LO, Math.min(HI, v)); if (down && y > HI - .02) { down = false; n = Math.min(99, n + 1); used.c = 1; } else if (y < LO + .04) down = true; };
      const spot = (i, k, e) => { const m = k < 7 ? 1 : k < 24 ? 2 : 3, per = Math.ceil(k / m), l = Math.floor(i / per), j = i % per, a = j * 2.39996 + l, r = k === 1 ? 0 : Math.sqrt((j + .5) / per) * Math.min(1, .45 + k / 60); return [.175 * r * Math.cos(a), e * (.5 + l * .95), .052 * r * Math.sin(a), m * e]; };
      const inGlass = (i, k, e) => { const per = Math.max(1, Math.ceil(k / 4)), l = Math.floor(i / per), j = i % per, a = j * 2.39996 + l * 1.3, r = k === 1 ? 0 : .068 * Math.sqrt((j + .5) / per); return [GX + r * Math.cos(a), .016 + Math.min(e * .5, .05) + l * Math.max(e * .8, .026), GZ + r * Math.sin(a)]; };
      const T0 = () => auto() ? T1 + .5 : 0, R = (a, z) => s.done ? 1 : s.t || auto() ? Math.max(0, Math.min(1, (s.t - T0() - a) / (z - a))) : 0;
      return {
        tmax: 3, clock: () => auto() ? 'watch' : s.done ? 'checked' : s.t ? 'in the juice' : 'bite ' + (fi + 1), fresh() { s.seen = 0; s.nudge = false; msg = null; if (was !== s.P.d) { was = s.P.d; clean(); } }, clear() { clean(); fi = 0; used = {}; s.rows.length = 0; }, ready: () => { msg = null; return auto() || n > 0; },
        after() { if (!auto() && s.done) LAB.once(s, () => [it().n, many(s.P.g), many(n), H.tenths(size()) + ' of 10']); }, onParam() { change(); live = 2; },
        action(k, v) { change(); if (v === 'again') clean(); else if (v === 'next') { fi++; clean(); msg = [`A bite of ${it().n}`, 'Is it harder or softer than the last one? Guess again.']; } else if (!job && !held) { y = LO; down = true; job = { t: 0, c: 0, n: v === 'five' ? 5 : 1 }; } return 'stop'; },
        ease(dt) { const g = LAB.moving; LAB.moving = false; const e = dt > 1 ? 9 : dt; let q = g && (!LAB.app.playing || !!s.done); if (held || job || s.t && !s.done) live = 2; if (live > 0) { live -= e; if (phone()) { w += Math.min(.1, e); q = true; } } if (job) { q = true; job.t += Math.min(e, .08) / .42; const f = job.t % 1, c = Math.min(job.n, Math.floor(job.t + .5)); y = LO + (HI - LO) * Math.sin(Math.PI * f) ** .6; if (c > job.c) { n = Math.min(99, n + c - job.c); job.c = c; used.c = 1; } if (job.t >= job.n) { y = LO; down = true; job = null; } LAB.app.syncUI(); } return q; },
        at: { knob: () => [X, y - .135, KN], LO, HI, st: () => ({ n, y, food: food(), size: size(), soft: H.tenths(size()), need: H.need(food()), job: !!job }) },
        touch: {
          get y() { return LAB.pt.y; },
          grab(p, test) { const q = auto() ? LO : y; if (LAB.pt.nearest([[X, q - .135, KN], [X - .1, q - .12, Z + .1], [X + .1, q - .12, Z + .1]], 44) < 0) return false; if (test) return true; change(); if (auto()) return true; job = null; held = true; const v = LAB.pt.onZ(KN); off = v ? y - v.y : 0; return true; },
          move() { const v = held && LAB.pt.onZ(KN); if (v) jawTo(v.y + off); },
          up(moved) { if (!held) return; held = false; if (!moved) msg = ['This knob moves the lower teeth', 'Hold it. Push it up until the teeth meet, then pull it down.']; }
        },
        sync() {
          const A = auto(), t = s.done ? 99 : s.t; s.tmax = A ? T1 + 3.6 : 3; if (A) { const q = t / T1 * dm().n; y = t > 0 && q < dm().n ? LO + (HI - LO) * Math.sin(Math.PI * (q % 1)) ** 2 : LO; } else if (!held && !job && y !== LO) { y = LAB.glide(o, 'y', LO, .001); down = true; } o.y = y; low.position.set(X, y, Z);
          const f = food(), B0 = it(), d = size(), k = H.parts(d), e = d * U, gap = YU - y, go = R(0, .9), soft = R(1, 2.5), L = []; if (pm.now !== f) { pm.now = f; pc.material.color.setHex(B0.c); for (const q in shown) shown[q].visible = q === f; if (!shown[f]) { shown[f] = LAB.food.make(root, f, f === 'carrot' ? .19 : .16, [-.52, .012, .2]); } }
          for (let i = 0; i < k; i++) { const q = spot(i, k, e), sq = Math.min(1, Math.max(.3, (gap - .004) / q[3])), a = [X + q[0], y + q[1] * sq, Z + q[2]], v = 1 + .24 * (rnd(i, 4) - .5) * (k > 1 ? 1 : 0), u = LAB.ease(go, .3 * i / k, .3 * i / k + .7), g = inGlass(i, k, e), sh = soft > 0 && soft < 1 ? .008 * Math.sin(soft * 40 + i) : 0, p = a.map((c, j) => c + (g[j] - c) * u + (j === 1 ? .2 * Math.sin(Math.PI * u) : 0)); p[0] += sh; L.push([p[0], p[1], p[2], e * B0.a[0] * v, e * B0.a[1] * v * (sq + (1 - sq) * u), e * B0.a[2] * v, .5 * rnd(i, 7) * (k > 1 ? 1 : 0), k > 1 ? i * 1.7 : .2, 0]); } pc.put(L);
          ph.draw(w, !!phone()); tag.put(B0.n, '#5a3a10');
          const st0 = Math.round(soft * 12) / 12, end = soft >= 1, ten = H.tenths(d); sc.set(['c', f, Math.round(d * 10), go > 0 ? st0 : 'q', ten].join(), (c, W, Y) => {
            c.fillStyle = '#fbf7ea'; c.fillRect(0, 0, W, Y); c.textAlign = 'center'; c.fillStyle = '#14202a'; c.font = `800 ${Y * .15}px system-ui,sans-serif`; c.fillText('Inside a piece', W / 2, Y * .155); const cy = Y * .51, S = d / 24 * Y * .58, rr = (x, yy, a, r) => { c.beginPath(); c.moveTo(x + r, yy); c.arcTo(x + a, yy, x + a, yy + a, r); c.arcTo(x + a, yy + a, x, yy + a, r); c.arcTo(x, yy + a, x, yy, r); c.arcTo(x, yy, x + a, yy, r); c.fill(); };
            c.fillStyle = go > 0 ? '#8ad08a' : '#' + B0.c.toString(16).padStart(6, '0'); rr(W / 2 - S / 2, cy - S / 2, S, S * .12); if (go <= 0) { c.strokeStyle = '#8a7a5a'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#14202a'; if (S > Y * .3) { c.font = `800 ${Y * .2}px system-ui,sans-serif`; c.fillText('?', W / 2, cy + Y * .07); } } const C = Math.max(0, d - 2 * H.JUICE * st0) / 24 * Y * .58; if (go > 0 && C > 0 && !(end && ten > 9)) { c.fillStyle = '#b8402a'; rr(W / 2 - C / 2, cy - C / 2, C, C * .12); if (C > Y * .24) { c.fillStyle = '#ffffff'; c.font = `800 ${Math.min(Y * .1, C * .34)}px system-ui,sans-serif`; c.fillText('hard', W / 2, cy + Y * .035); } }
            c.font = `800 ${Y * .155}px system-ui,sans-serif`; c.fillStyle = !end ? '#14202a' : ten > 8 ? GOOD : BAD; c.fillText(end ? `soft: ${ten} of 10` : go > 0 ? 'juice gets in ...' : 'soft: ?', W / 2, Y * .945);
          });
        },
        read() {
          const A = auto(), f = it().n, c = N(), d = size(), ten = H.tenths(d), end = A ? R(1, 2.5) >= 1 : s.done, lost = !!phone() && !end, need = H.need(food()); let v;
          if (end && A) v = s.P.d === 2 ? ['equation rest', 'Small pieces: almost all soft', 'The juice gets in from every side. In small pieces it has only a short way to the middle.'] : s.P.d === 1 ? ['equation', `Only ${ten} of 10 parts are soft`, 'The pieces are too big. The juice has not reached the middle.'] : ['equation', 'Nobody noticed the big pieces', 'Eyes on the cartoon, only 5 chews. Eat without a screen and you taste more.'];
          else if (end && ten > 8) v = ['equation rest', `${many(n)}: soft enough!`, (s.P.g === need ? 'Your guess was exactly right. ' : Math.abs(s.P.g - need) < 4 ? `Your guess was close: this bite needs about ${need}. ` : `You guessed ${s.P.g}. This bite needs about ${need}. `) + (phone() ? 'Now try it without the cartoon. What do you notice?' : 'No need to count at home: chew until it is soft.')];
          else if (end) v = phone() ? ['equation', `It was only ${many(n)}!`, `${ten} of 10 parts are soft. Put the phone away, chew on and check again.`] : ['equation', `Only ${ten} of 10 parts are soft`, 'The juice has not reached the middle. Chew on with the knob and check again.'];
          else if (A) v = s.t ? ['equation', s.t < T1 ? 'The teeth make small pieces' : 'Into the juice ...', s.P.d === 3 ? 'The cartoon is funny. Who looks at the food?' : 'Look at the size of the pieces.'] : ['equation', 'A bite between back teeth', 'How small must the pieces be?'];
          else if (s.t) v = ['equation', 'The juice gets in ...', 'Green is soft, red is still hard.'];
          else if (msg) v = ['equation', ...msg];
          else if (s.nudge) v = ['equation', 'Chew first', 'Push the yellow knob up and down, or press Chew once.'];
          else if (!n) v = ['equation', `How many chews for a bite of ${f}?`, 'Set your guess. Then push the yellow knob up and down.'];
          else if (lost) v = ['equation', 'How many chews was that?', 'With the cartoon on you lose count. Chew on, or press Check.'];
          else v = ['equation', `${many(n)} so far`, d <= 6 ? 'The pieces are very small now. Press Check.' : `The largest pieces are ${mm(d)} wide. Chew on, or press Check.`];
          return { r: { f, n: lost ? '? (cartoon)' : many(c), d: lost && c ? '?' : mm(d), s: end ? ten + ' of 10' : '?' }, verdict: v, table: LAB.rec(s, ['Bite', 'My guess', 'Chewed', 'Soft'], 'Test one') };
        },
        labels: [{ cls: 'amber', text: () => auto() || held || job || s.t || s.done || used.c ? '' : 'push me up and down', at: v => v.set(X, y - .245, KN), pr: 4, lift: -4 }, { cls: 'cyan', text: () => s.t || s.done || held || job ? '' : 'stomach juice', at: v => v.set(GX, .2, GZ + .1), pr: 2, lift: 0 }]
      };
    }
  });
})();

/* ===== tabs/3-read-the-packet ===== */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, T = THREE, HP = Math.PI / 2, PI = Math.PI, H = LAB.gh, B = LAB.bd;
  const PX = -.34, PZ = .03, TX = .18, TZ = .15, SX = .5, SZ = -.03, GOOD = '#1c8446', BAD = '#c4540c', sp = n => n + (n === 1 ? ' spoon' : ' spoons'), HX = i => [TX - .172 + .086 * (i % 5), .018, TZ - .046 + .09 * Math.floor(i / 5)], DEMO = { 1: 0, 2: 4, 3: 5 };
  LAB.act({
    nav: 'Read the packet', title: 'How much sugar is inside?', startLabel: 'Check', hold: 3.6, keep: 8, cam: { target: [.02, .2, .06], dir: [0, .46, 1], w: 1.26, wNarrow: 1.24, h: .74 },
    explain: 'The front of a packet wants to please you. The back tells you more: how much sugar was added, and until when the food is good. Here one spoon holds 5 g of sugar.',
    params: [{ key: 'q', type: 'choice', label: 'The date: this packet is', def: 'none', options: P(['none', '?'], ['ok', 'Still good'], ['old', 'Too old']) }, { key: 'k', type: 'pad', label: 'Use your hand, or press', options: P(['turn', 'Turn packet'], ['add', 'Add a spoon'], ['sub', 'Take one']) }, { key: 'z', type: 'pad', label: 'Change', options: P(['again', 'Start again'], ['next', 'Next packet']) }],
    reads: [{ k: 'p', label: 'Packet', c: 'amber' }, { k: 'n', label: 'You laid out', c: 'cyan' }, { k: 'g', label: 'Label: added sugar', c: 'net' }, { k: 'd', label: 'Best before' }], table: true,
    steps: ['Guess first: drag spoons of sugar to the blue tray.', 'Turn the packet with your finger and read the back.', 'Make the sugar right: one spoon is 5 g.', 'Is the date still good? Choose, then press Check.'],
    remember: ['Read the back, not only the front.', 'Drinks and sauces can have a lot of sugar, too.', 'Look at the date before you buy.', 'Sweets and chips: sometimes, not every day.'],
    auto: [{ set: { d: 1 }, say: 'Turn it, read it, lay out the sugar.' }, { set: { d: 2 }, say: 'Ketchup is not sweet. Or is it?' }, { set: { d: 3 }, say: 'Look at the date, too.' }],
    note: 'Example packets, rounded numbers. The year is left out.', start: { d: '', q: 'none' },
    make(s, { root, b }) {
      const plate = (p, w, h, rx = -.5, px = 460) => B.plate(root, p, w, h, rx, px), std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .8, envMapIntensity: .35 }, o));
      b.add(K.cyl(.215, .222, .014, 48), std(0x3a6a8a, { roughness: .4 }), [PX, .007, PZ]).add(new T.TorusGeometry(.212, .005, 6, 48).rotateX(HP), std(0xf0c048), [PX, .015, PZ]);
      b.add(K.rbox(.48, .014, .23, .007), std(0x174a8a, { roughness: .5 }), [TX, .007, TZ]); for (let i = 0; i < 10; i++) { const q = HX(i); b.add(K.cyl(.034, .034, .002, 24), std(0x2a66b0), [q[0], .0152, q[2]]); }
      LAB.food.make(root, 'sugar', .21, [SX, .002, SZ]); plate([SX, .04, SZ + .15], .17, .056).put('sugar', '#5a3a10');
      /* calendar */
      const cal = K.screen(.3, .2, 480); cal.material = new T.MeshBasicMaterial({ map: cal.material.emissiveMap }); cal.position.set(.14, .285, -.2); cal.rotation.x = -.12; root.add(cal); cal.set('cal', (c, W, Y) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, Y); c.fillStyle = '#c8281e'; c.fillRect(0, 0, W, Y * .36); c.textAlign = 'center'; c.fillStyle = '#ffffff'; c.font = `800 ${Y * .25}px system-ui,sans-serif`; c.fillText('Today', W / 2, Y * .27); c.fillStyle = '#14202a'; c.font = `800 ${Y * .36}px system-ui,sans-serif`; c.fillText(H.TODAY[0] + ' ' + H.MON[H.TODAY[1] - 1], W / 2, Y * .8); }); b.add(K.rbox(.326, .226, .014, .007), std(0x7a4a24), [.14, .284, -.21], [-.12, 0, 0]); for (const x of [-.1, .1]) b.add(K.box(.016, .19, .014), std(0x7a4a24), [.14 + x, .09, -.212]);
      const count = plate([TX, .035, TZ + .155], .42, .066), dome = new T.SphereGeometry(1, 18, 8, 0, 7, 0, HP), heaps = B.many(root, dome, std(0xffffff, { roughness: .95, emissive: 0xffffff, emissiveIntensity: .12 }), 11), spoon = LAB.stuff(root, 'spoon', [0, 0, 0], .2), turnG = K.mesh(new T.TorusGeometry(.245, .008, 6, 30, 1.5).rotateX(HP), std(0xffc61a, { emissive: 0xffa000, emissiveIntensity: .4 }), [PX, .012, PZ], [0, -.82, 0], false); root.add(turnG);
      for (const k of [-1, 1]) { const a = HP + k * .75, q = K.mesh(new T.ConeGeometry(.022, .05, 12), turnG.material, [.245 * Math.cos(a), 0, .245 * Math.sin(a)], null, false); q.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(-k * Math.sin(a), 0, k * Math.cos(a)).normalize()); const g = new T.Group(); g.position.set(PX, .012, PZ); g.add(q); root.add(g); turnG['c' + k] = g; }
      const packs = {}; let ri = 0, yaw = 0, goal = 0, n = 0, seen = false, held = null, hp = [0, 0], x0 = 0, y0 = 0, msg = null, used = {}, was; const o = { yaw: 0 };
      const auto = () => !!(s.P && s.P.d), R = () => H.round(auto() ? DEMO[s.P.d] : ri), D = () => H.PACK[R().p], date = r => r.day + ' ' + r.mon, need = () => H.spoons(R().p), wrap = a => Math.cos(a), atBack = () => wrap(yaw) < -.8;
      const clean = () => { yaw = goal = o.yaw = 0; n = 0; seen = false; held = msg = null; }, change = () => { LAB.app.playing = false; msg = null; s.nudge = false; if (s.t || s.done) s.reset(); }, add = d => { if (d > 0 && n >= 10) { msg = ['The tray is full', 'There is room for 10 spoons. Turn the packet and read.']; return; } if (d < 0 && !n) { msg = ['The tray is empty', 'There is no spoon to take away.']; return; } n += d; used.s = 1; };
      const dN = t => Math.max(0, Math.min(need(), Math.floor((t - 2.4) / .3) + 1)), over = () => Math.abs(hp[0] - TX) < .27 && Math.abs(hp[1] - TZ) < .17, back = () => PI * (2 * Math.round((yaw / PI - 1) / 2) + 1);
      return {
        tmax: 2.2, clock: () => auto() ? 'watch' : s.done ? 'checked' : s.t ? 'checking' : 'packet ' + (ri + 1), fresh() { s.seen = 0; s.nudge = false; msg = null; if (was !== s.P.d) { was = s.P.d; clean(); } }, clear() { clean(); ri = 0; used = {}; s.P.q = 'none'; s.rows.length = 0; }, ready: () => { msg = null; return auto() || n > 0 || seen || s.P.q !== 'none'; },
        after() { if (!auto() && s.done) { seen = true; LAB.once(s, () => [D().n, n * 5 + ' g', D().g + ' g', R().old ? 'too old' : 'still good']); } }, onParam() { change(); },
        action(k, v) { change(); if (v === 'again') { clean(); s.P.q = 'none'; } else if (v === 'next') { ri++; clean(); s.P.q = 'none'; msg = [`Next packet: ${D().n}`, 'Guess first: how much sugar was added?']; } else if (v === 'turn') { goal = PI * (Math.round(goal / PI) + 1); used.t = 1; } else add(v === 'add' ? 1 : -1); return 'stop'; },
        at: { pack: [PX, .2, PZ + .1], sugar: [SX, .09, SZ], tray: [TX, .02, TZ], heap: HX, st: () => ({ n, seen, yaw, need: need(), old: R().old, p: R().p, ri }) },
        touch: {
          get y() { return LAB.pt.y; },
          grab(p, test) {
            const A = auto(), L = [...[.06, .14, .22, .3].flatMap(y => [-.09, 0, .09].map(x => [PX + x, y, PZ + .09])), [PX, .01, PZ + .245], [SX, .09, SZ], [SX, .04, SZ + .06], [SX, .04, SZ + .15], ...Array.from({ length: A ? 0 : n }, (_, i) => HX(i))], i = LAB.pt.nearest(L, 36); if (i < 0) return false; if (test) return true; change(); if (A) return true;
            if (i < 13) { held = 'turn'; x0 = LAB.pt.x; y0 = yaw; return true; } if (i < 16) { if (n >= 10) { add(1); return true; } held = 'spoon'; } else { held = 'heap'; n--; } const v = LAB.pt.onY(.06); hp = v ? [v.x, v.z] : [SX, SZ]; return true;
          },
          move() { if (held === 'turn') { yaw = y0 + (LAB.pt.x - x0) / (document.getElementById('gl').clientWidth * .3) * PI; used.t = 1; return; } const v = held && LAB.pt.onY(.06); if (v) hp = [Math.max(-.6, Math.min(.64, v.x)), Math.max(-.3, Math.min(.4, v.z))]; },
          up(moved) { const h = held; held = null; if (!h) return; if (h === 'turn') { const k = Math.round(yaw / PI); goal = Math.abs(yaw - k * PI) < .75 ? k * PI : yaw; if (!moved) msg = wrap(yaw) < 0 ? ['The back of the packet', 'Read how much sugar was added, and the date.'] : ['The front of the packet', 'Hold it and drag to the side: it turns round.']; return; } if (h === 'spoon') { if (!moved || over()) add(1); else msg = ['Let go over the blue tray', 'Each spoon holds 5 g of sugar.']; } else if (!moved || over()) n++; else msg = ['One spoon less', `${sp(n)} ${n === 1 ? 'is' : 'are'} on the tray now.`]; },
          tap() { const i = LAB.pt.nearest([[TX, .02, TZ], [TX - .15, .02, TZ], [TX + .15, .02, TZ]], 50); if (i >= 0) { change(); add(1); } }
        },
        sync() {
          const A = auto(), t = s.done ? 99 : s.t, r = R(), key = r.p + date(r); s.tmax = A ? 3 + .3 * need() + 1.2 : 2.2; for (const k in packs) packs[k].visible = k === key; if (!packs[key]) { const ks = Object.keys(packs); if (ks.length > 5) { root.remove(packs[ks[0]]); packs[ks[0]].traverse(q => { if (q.isMesh && q.material.map) { q.material.map.dispose(); q.material.dispose(); } }); delete packs[ks[0]]; } packs[key] = H.packet(root, r.p, date(r)); packs[key].position.set(PX, .016, PZ); }
          if (A) yaw = PI * LAB.ease(t, .7, 1.9); else if (held !== 'turn') { if (s.t || s.done) goal = back(); o.yaw = yaw; yaw = LAB.glide(o, 'yaw', goal, .004); } packs[key].rotation.y = yaw + .17; if (!A && atBack()) seen = true;
          const m = A ? dN(t) : n, L = Array.from({ length: m }, (_, i) => { const q = HX(i); return [q[0], q[1] - .002, q[2], .03]; }), h = held === 'spoon' || held === 'heap'; spoon.visible = !A && h || !held && !s.t && !s.done; if (h) { spoon.position.set(hp[0] - .064, .05, hp[1]); spoon.rotation.set(0, 0, 0); L.push([hp[0], .066, hp[1], .027]); } else { spoon.position.set(SX + .1, .012, SZ + .085); spoon.rotation.set(0, 2.2, 0); } heaps.put(L);
          turnG.visible = turnG['c-1'].visible = turnG.c1.visible = !A && !used.t && !s.t; const end = A ? t > 3 + .3 * need() : s.done, ok = m === need(); count.put(end ? `${sp(m)} = ${m * 5} g` : sp(m), end ? ok ? GOOD : BAD : '#0d2b45');
        },
        read() {
          const A = auto(), t = s.done ? 99 : s.t, r = R(), d = D(), k = need(), end = A ? t > 3 + .3 * k : s.done, m = A ? dN(t) : n, sn = A ? t > 1.8 : seen || s.done, q = s.P.q, dOk = (q === 'old') === r.old; let v;
          if (end && A) v = s.P.d === 3 ? ['equation', 'Too old: give it back', `Best before ${date(r)}, and today is ${H.TODAY[0]} ${H.MON[H.TODAY[1] - 1]}. Tell the shopkeeper.`] : ['equation rest', `${d.g} g is ${sp(k)} of sugar`, d.tip];
          else if (end) v = m !== k ? ['equation', m > k ? 'You laid out too much' : 'There is more sugar in it', `The label says ${d.g} g. One spoon is 5 g. You laid out ${sp(m)}, that is ${m * 5} g.`] : q === 'none' ? ['equation', 'The sugar is right. And the date?', 'Look at the back and at the calendar. Choose Still good or Too old.'] : !dOk ? ['equation', 'Look at the date again', `Best before ${date(r)}. Today is ${H.TODAY[0]} ${H.MON[H.TODAY[1] - 1]}. Which one comes first?`] : r.old ? ['equation rest', 'Well read: this one is too old', `${k ? sp(k) + ' of sugar, and the' : 'No added sugar, but the'} date has passed. Give it back to the shopkeeper.`] : ['equation rest', k ? `Well read: ${sp(k)} of sugar` : 'Well read: no added sugar', d.tip];
          else if (A) v = !s.t ? ['equation', `A packet: ${d.n}`, 'How much sugar was added?'] : t < 1.9 ? ['equation', 'Turn it round', 'The sugar and the date are on the back.'] : ['equation', `The label says ${d.g} g`, 'One spoon holds 5 g of sugar.'];
          else if (s.t) v = ['equation', 'Let us look at the label ...', 'Compare it with the sugar on the tray.'];
          else if (msg) v = ['equation', ...msg];
          else if (s.nudge) v = ['equation', 'Nothing to check yet', 'Lay out some sugar, or turn the packet and read.'];
          else if (held === 'spoon' || held === 'heap') v = ['equation', 'A spoon of sugar: 5 g', 'Let go over the blue tray.'];
          else if (seen) v = ['equation', `The label says ${d.g} g`, m === k ? q === 'none' ? `${sp(m)} of sugar on the tray. Now compare the date with the calendar.` : 'Ready? Press Check.' : `One spoon holds 5 g. ${m ? sp(m) + (m === 1 ? ' is' : ' are') + ' on the tray now.' : 'Lay out the sugar.'}`];
          else v = m ? ['equation', `Your guess: ${sp(m)} of sugar`, 'Now turn the packet: drag it to the side. Read the back.'] : ['equation', `How much sugar is in the ${d.n}?`, 'Guess first: drag spoons of sugar to the blue tray.'];
          return { r: { p: d.n, n: sp(m), g: sn ? d.g + ' g' : '?', d: sn ? date(r) : '?' }, verdict: v, table: LAB.rec(s, ['Packet', 'I laid out', 'Label', 'Date'], 'Test one') };
        },
        labels: [{ cls: 'amber', text: () => auto() || held || s.t || s.done || used.t || !used.s ? '' : 'turn me', at: v => v.set(PX, .45, PZ), pr: 4, lift: 4 }, { cls: 'cyan', text: () => auto() || held || s.t || s.done || used.s ? '' : 'drag sugar', at: v => v.set(SX, .15, SZ), pr: 4, lift: 4 }]
      };
    }
  });
})();

/* ===== tabs/4-challenge ===== */
LAB.quiz({
  title: 'Good habits', explain: 'Five short problems about healthy eating habits.', note: 'Numbers are examples.',
  params: [{ key: 'a', type: 'choice', label: 'First he', options: LAB.pick(['cuts the guava', 'cuts the guava'], ['peels the guava', 'peels the guava'], ['washes hands and guava', 'washes hands and guava']) }, { key: 'g', type: 'range', label: 'Sugar', min: 0, max: 60, step: 2, dec: 0, unit: 'g', def: 0, fmt: v => v + ' g' }, { key: 'h', type: 'choice', label: 'She should', options: LAB.pick(['eat faster', 'eat faster'], ['put the phone away', 'put the phone away'], ['get a bigger screen', 'get a bigger screen']) }, { key: 'n', type: 'range', label: 'Full thalis', min: 0, max: 20, step: 1, dec: 0, unit: 'thalis', def: 0, fmt: v => v + (v === 1 ? ' thali' : ' thalis') }, { key: 'k', type: 'range', label: 'Food miles', min: 0, max: 100, step: 5, dec: 0, unit: 'km', def: 0, fmt: v => v + ' km' }],
  missions: {
    1: { n: 'A guava from the tree', q: 'Kabir has played outside. He picks a guava and wants to eat it with its peel. What does he do first?', use: ['a'], check: P => P.a === 'washes hands and guava' || (P.a === 'cuts the guava' ? 'Then dirt gets onto the cut sides. What must be clean first?' : 'The peel has a lot of fibre, and his hands are still dirty. What must be clean first?'), eff: 'Clean hands, clean fruit. And he keeps the peel with its fibre.' },
    2: { n: 'A large bottle', q: 'A label says: 100 ml of this drink has 12 g of added sugar. The bottle holds 300 ml. How much added sugar is in the whole bottle?', use: ['g'], check: P => P.g === 36 || (P.g === 12 ? 'This is the sugar in 100 ml. The bottle holds 300 ml.' : P.g === 24 ? 'This is right for 200 ml. The bottle holds 300 ml.' : 'How many times does 100 ml fit into 300 ml?'), eff: '3 × 12 = 36 g. That is more than 7 spoons of 5 g.' },
    3: { n: 'Lunch with a cartoon', q: 'Meera watches a cartoon while she eats. She swallows large pieces, and later she cannot say how the food tasted. What helps her most?', use: ['h'], check: P => P.h === 'put the phone away' || (P.h === 'eat faster' ? 'Then the pieces get even larger. What helps the teeth to do their work?' : 'Then she looks at the food even less. What takes her eyes off it?'), eff: 'Without a screen she chews well, tastes the food and feels when she is full.' },
    4: { n: 'The leftover bucket', q: '40 children each leave 50 g of food on the thali. One full thali needs 500 g of food. How many full thalis does this make?', use: ['n'], check: P => P.n === 4 || (P.n < 4 ? 'It is more. How much do 10 children leave together?' : 'It is less. How much do 10 children leave together?'), eff: '10 children leave 500 g: one thali. 40 children leave 4 thalis. Take a little first, then take more.' },
    5: { n: 'The way of a tomato', q: 'A tomato travels 35 km from the farm to the market, then 12 km to the shop, and 3 km to your home. What are its food miles in km?', use: ['k'], check: P => P.k === 50 || (P.k === 35 ? 'This is only the way to the market. Add the other two parts.' : P.k < 50 ? 'Food miles are the whole distance. Add all three parts.' : 'That is too far. Add 35, 12 and 3.'), eff: '35 + 12 + 3 = 50 km. A short way saves fuel and keeps food fresh.' }
  },
  steps: ['Read the task slowly.', 'What is a good habit here?', 'Choose your answer.', 'Press Check.'], remember: ['Wash hands and food first', 'Read the back of the packet', 'Chew well, without a screen', 'Take a little first, waste nothing'],
  auto: [{ set: { m: 1, a: 'cuts the guava' }, say: 'Not yet: dirt gets onto the cut sides.' }, { set: { m: 1, a: 'washes hands and guava' }, say: 'Clean hands, clean fruit.' }, { set: { m: 4, n: 4 }, say: 'A little from each child is a lot.' }]
}, { 1: [['Kabir', 'dirty hands', 'after playing'], ['guava', 'with dust', 'and peel'], ['first he', 'washes', 'hands, guava']], 2: [['100 ml', '12 g', 'added sugar'], ['bottle', '300 ml', ''], ['in it', '36 g', 'of sugar']], 3: [['eyes', 'on the phone', ''], ['bites', 'too large', ''], ['better', 'no screen', 'chew well']], 4: [['each child', '50 g', 'left over'], ['children', '40', ''], ['this makes', '4', 'full thalis']], 5: [['to market', '35 km', ''], ['shop, home', '12 + 3', 'km'], ['whole way', '50 km', 'food miles']] }, { g: ' g', n: ' thalis', k: ' km' });

/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width:820px),(max-height:519px),(max-width:1099px) and (max-height:599px)'); // small screens show the main result on the 3D view
  const PAGES = ['wash','chew','label','challenge'];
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

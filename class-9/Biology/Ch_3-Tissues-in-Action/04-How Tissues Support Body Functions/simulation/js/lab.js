/* How Tissues Support Body Functions. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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

/* ===== core/kit ===== */
/* Numbers, screens, materials and the reader for the modelled parts in /assets. */
(function () {
  const LAB = window.LAB = window.LAB || {}, T = THREE, K = LAB.kit = {}, AS = window.LAB_ASSETS, { PI } = Math;
  LAB.tabs = [];
  const rawHex = T.Color.prototype.setHex; T.Color.prototype.setHex = function (h) { return rawHex.call(this, h).convertSRGBToLinear(); }; // colours are given in sRGB, light is computed in linear
  const clamp = K.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  K.lerp = (a, b, t) => a + (b - a) * t; K.smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  K.rng = (a = 7) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const memo = {}; K.once = (key, make) => memo[key] || (memo[key] = make());
  LAB.fmt = (v, d = 1) => { const s = v.toFixed(d); return (+s === 0 ? s.replace('-', '') : s).replace('-', '−'); };
  K.mesh = (g, m, pos, shadow = true) => { const o = new T.Mesh(g, m); if (pos) o.position.set(...pos); o.castShadow = shadow; o.receiveShadow = true; return o; };

  /* ---------- modelled parts ---------- */
  const bytes = s => { const b = atob(s), n = b.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = b.charCodeAt(i); return a.buffer; };
  const geoOf = d => {
    if (d._g) return d._g; const p = new Uint16Array(bytes(d.p)), n = p.length / 3, P = new Float32Array(n * 3), nr = new Int8Array(bytes(d.n)), N = new Int8Array(n * 4), ao = new Uint8Array(bytes(d.a)), O = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { P[3 * i + k] = d.lo[k] + p[3 * i + k] / 65535 * d.sp[k]; N[4 * i + k] = nr[3 * i + k]; } O[4 * i] = ao[i]; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(N, 4), 3, 0, true)); g.setAttribute('ao', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(O, 4), 1, 0, true));
    g.setIndex(new T.BufferAttribute(d.b ? new Uint32Array(bytes(d.i)) : new Uint16Array(bytes(d.i)), 1)); g.computeBoundingSphere(); g.userData.shared = true; d.p = d.n = d.a = d.i = null; return d._g = g;
  };

  /* ---------- materials ----------
     patch(material, id, {u: uniforms, vh/v: vertex code, fh/f: colour code, end: final code}) can be used several times on one material. */
  const patch = K.patch = (m, id, o) => {
    const L = m.userData.px = (m.userData.px || []).concat([[id, o]]);
    m.onBeforeCompile = sh => { for (const [, q] of L) { Object.assign(sh.uniforms, q.u || {}); const V = (a, b) => { sh.vertexShader = sh.vertexShader.replace(a, b); }, F = (a, b) => { sh.fragmentShader = sh.fragmentShader.replace(a, b); };
      if (q.vh) V('#include <common>', '#include <common>\n' + q.vh); if (q.vn) V('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + q.vn); if (q.v) V('#include <begin_vertex>', '#include <begin_vertex>\n' + q.v); if (q.fh) F('#include <common>', '#include <common>\n' + q.fh); if (q.f) F('#include <color_fragment>', '#include <color_fragment>\n' + q.f); if (q.r) F('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + q.r); if (q.pre) F('#include <tonemapping_fragment>', q.pre + '\n#include <tonemapping_fragment>'); if (q.end) F('#include <dithering_fragment>', '#include <dithering_fragment>\n' + q.end); } };
    m.customProgramCacheKey = () => L.map(q => q[0]).join('|'); return m;
  };
  /* soft shading that was calculated in Blender for each corner of the model */
  const shade = m => patch(m, 'ao', { vh: 'attribute float ao;varying float vAo;', v: 'vAo=ao;', fh: 'varying float vAo;', pre: 'gl_FragColor.rgb*=mix(vec3(.10,.115,.14),vec3(1.),pow(vAo,.85));' });
  /* wood: growth rings and fibres drawn from the position inside the block, so the pattern fits on all sides */
  const NOISE = 'float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}';
  const wood = (m, a, b, ring, amt, streak) => { const A = new T.Color(a), B = new T.Color(b), v = c => `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; return patch(m, 'wood' + a + ring, { vh: 'varying vec3 vPw;', v: 'vPw=position;', fh: 'varying vec3 vPw;' + NOISE, f: `{vec3 q=vPw*vec3(1.3,1.,1.);float w=n3(q*vec3(1.6,5.,5.))*${streak.toFixed(2)};float x=(q.y+q.z*.35)*${ring.toFixed(1)}+w*6.;float k=.5+.5*sin(x*6.2832);float fw=fwidth(x);k=mix(k,.5,smoothstep(.35,.9,fw));float fi=n3(vPw*vec3(9.,240.,240.));fi=mix(fi,.5,smoothstep(.3,1.,fwidth(vPw.y*240.)+fwidth(vPw.z*240.)));float s=n3(q*vec3(1.1,16.,16.)+7.);diffuseColor.rgb=mix(${v(A)},${v(B)},clamp(pow(k,2.)*${amt.toFixed(2)}+(fi-.5)*.35+(s-.4)*.55,0.,1.));}` }); };
  /* grain and colour changes calculated from the position on the model */
  const tex = (m, id, f) => patch(m, id, { vh: 'varying vec3 vPw;', v: 'vPw=position;', fh: 'varying vec3 vPw;' + NOISE, f });
  /* clear glass on white: nearly invisible face-on, darker towards its edges, bright where it reflects a lamp */
  const glass = K.glass = (m, base, edge, pw = 2.2) => patch(m, 'glass' + base + edge + pw, { pre: `{float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),${pw.toFixed(2)});float sp=dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.333));vec3 tint=mix(diffuse,diffuse*.30,fr);float a=mix(${base.toFixed(3)},${edge.toFixed(3)},fr);float w=clamp(sp*.42,0.,.75);gl_FragColor=vec4(mix(tint,vec3(1.25),w/(w+a+1e-4)),clamp(a+w*(1.-a),0.,1.));}` });
  const P = o => new T.MeshPhysicalMaterial(o), S = o => new T.MeshStandardMaterial(o), D2 = T.DoubleSide;
  const MAT = {
    satin: () => S({ color: 0xf4f6f8, roughness: .34 }), white: () => P({ color: 0xeef1f3, roughness: .33, clearcoat: .6, clearcoatRoughness: .10 }), dark: () => S({ color: 0x20262d, roughness: .42, metalness: .35 }), black: () => S({ color: 0x121417, roughness: .62 }),
    steel: () => S({ color: 0xb9c1c8, roughness: .24, metalness: 1 }), chrome: () => S({ color: 0xdfe4e8, roughness: .075, metalness: 1 }), brass: () => S({ color: 0xd9ae55, roughness: .22, metalness: 1 }), 
    glow: () => new T.MeshBasicMaterial({ color: 0x12b5d6, toneMapped: false }),
    leather: () => tex(P({ color: 0x6b231a, roughness: .46, clearcoat: .35, clearcoatRoughness: .3 }), 'lea', 'diffuseColor.rgb*=.62+.55*n3(vPw*vec3(150.,150.,150.))*n3(vPw*60.)+.18*n3(vPw*20.);'),
    gold: () => S({ color: 0xd9ae55, roughness: .22, metalness: 1 }), walnut: () => wood(P({ roughness: .42, clearcoat: .35, clearcoatRoughness: .2 }), 0x8a5a36, 0x54321d, 52, .55, .5), paperc: () => S({ color: 0xf1e9d8, roughness: .8 }),
    corkm: () => tex(S({ color: 0xc99a63, roughness: .88 }), 'corkm', '{float a=n3(vPw*70.),b=n3(vPw*vec3(38.,150.,38.));diffuseColor.rgb*=.74+.40*a;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.075,.03),smoothstep(.70,.86,b)*.85);}'),
    /* parts of the cell */
    memb: () => tex(P({ color: 0xe59a4e, roughness: .42, clearcoat: .5, clearcoatRoughness: .3 }), 'mb', 'diffuseColor.rgb*=.80+.34*n3(vPw*34.);'), cytos: () => tex(P({ color: 0xa9dbe0, roughness: .22, clearcoat: .8, clearcoatRoughness: .12 }), 'cs', 'diffuseColor.rgb*=.86+.16*n3(vPw*14.)+.08*n3(vPw*60.);'),
    envel: () => tex(P({ color: 0x8660cf, roughness: .36, clearcoat: .6, clearcoatRoughness: .2 }), 'ev', 'diffuseColor.rgb*=.80+.32*n3(vPw*40.);'), envin: () => P({ color: 0x5b3da6, roughness: .4, clearcoat: .4 }), pore: () => P({ color: 0xd9c3f4, roughness: .35, clearcoat: .5 }), porein: () => S({ color: 0x24123f, roughness: .9 }), nucleolus: () => tex(P({ color: 0x47206f, roughness: .45, clearcoat: .5 }), 'no', 'diffuseColor.rgb*=.7+.6*n3(vPw*70.);'), chroma: () => P({ color: 0xe0488f, roughness: .4, clearcoat: .5 }), chromb: () => P({ color: 0xf0a3c4, roughness: .4, clearcoat: .5 }),
    rer: () => tex(P({ color: 0x3f74cf, roughness: .38, clearcoat: .5, clearcoatRoughness: .25 }), 'rr', 'diffuseColor.rgb*=.82+.28*n3(vPw*50.);'), ser: () => P({ color: 0x2fa79c, roughness: .36, clearcoat: .6 }), golgi: () => tex(P({ color: 0xe5792c, roughness: .36, clearcoat: .6, clearcoatRoughness: .2 }), 'go', 'diffuseColor.rgb*=.84+.26*n3(vPw*46.);'), vesic: () => P({ color: 0xf0a64c, roughness: .34, clearcoat: .7 }), mouter: () => tex(P({ color: 0xc83a30, roughness: .38, clearcoat: .6, clearcoatRoughness: .2 }), 'mo', 'diffuseColor.rgb*=.80+.34*n3(vPw*60.);'), minner: () => P({ color: 0xee9a3a, roughness: .36, clearcoat: .6 }), matrix: () => tex(P({ color: 0xf3cf96, roughness: .3, clearcoat: .7 }), 'mx', 'diffuseColor.rgb*=.84+.24*n3(vPw*90.);'), lyso: () => tex(P({ color: 0x76a82c, roughness: .34, clearcoat: .7 }), 'ly', 'diffuseColor.rgb*=.72+.46*n3(vPw*70.);'), centri: () => P({ color: 0xeac52a, roughness: .4, clearcoat: .4 }), ribo: () => S({ color: 0x2b2f6b, roughness: .5 }),
    lhead: () => P({ color: 0xe79a32, roughness: .32, clearcoat: .7 }), ltail: () => P({ color: 0xf0d9a2, roughness: .5, clearcoat: .2 }), chan: () => tex(P({ color: 0x2f7fd0, roughness: .36, clearcoat: .6 }), 'cn', 'diffuseColor.rgb*=.80+.32*n3(vPw*30.);'), prot: () => tex(P({ color: 0x9a55c2, roughness: .38, clearcoat: .5 }), 'pr', 'diffuseColor.rgb*=.80+.32*n3(vPw*30.);'), sugar: () => P({ color: 0x4fb163, roughness: .4, clearcoat: .5 }),
    oxy: () => P({ color: 0xd8262c, roughness: .28, clearcoat: .8 }), carb: () => P({ color: 0x3b424b, roughness: .32, clearcoat: .7 }), glucose: () => P({ color: 0xf5b312, roughness: .3, clearcoat: .8 }), starch: () => P({ color: 0xc9a878, roughness: .4, clearcoat: .5 }),
    chlout: () => P({ color: 0x4f9f3a, roughness: .36, clearcoat: .6 }), chlin: () => P({ color: 0x79bd4e, roughness: .4, clearcoat: .4 }), stroma: () => tex(P({ color: 0xc3e48c, roughness: .3, clearcoat: .6 }), 'st', 'diffuseColor.rgb*=.86+.2*n3(vPw*80.);'), grana: () => P({ color: 0x1c7a28, roughness: .38, clearcoat: .5 }), lamel: () => P({ color: 0x3d9a3c, roughness: .4 }), starchg: () => P({ color: 0xf6f3ea, roughness: .4, clearcoat: .5 }), ebead: () => P({ color: 0x4d8f1e, roughness: .4, clearcoat: .5 }),
    sol: () => glass(S({ color: 0x86c8ea, roughness: .04, transparent: true, depthWrite: false }), .16, .50, 1.6), acell: () => glass(S({ color: 0xee8a78, roughness: .10, transparent: true, depthWrite: false }), .30, .90, 1.4), wallg: () => glass(S({ color: 0xb5cf8a, roughness: .12, transparent: true, depthWrite: false }), .06, .62, 1.8), pcellg: () => glass(S({ color: 0x86c440, roughness: .10, transparent: true, depthWrite: false }), .40, .96, 1.2), lysog: () => glass(S({ color: 0x9cc850, roughness: .08, transparent: true, depthWrite: false }), .18, .88, 1.5),
    /* microscope and slide kit */
    cred: () => P({ color: 0xe2262a, roughness: .35, clearcoat: .6 }), cyel: () => P({ color: 0xf2c200, roughness: .35, clearcoat: .6 }), cblu: () => P({ color: 0x1f6fe0, roughness: .35, clearcoat: .6 }), rubber: () => P({ color: 0xb03a30, roughness: .55, clearcoat: .15 }), frost: () => S({ color: 0xf2f5f7, roughness: .9 }),
    oskin: () => tex(P({ color: 0xa8481c, roughness: .34, clearcoat: .6, clearcoatRoughness: .25 }), 'os', 'diffuseColor.rgb*=.62+.62*n3(vPw*vec3(9.,90.,90.));'), oflesh: () => tex(P({ color: 0xf4f1dc, roughness: .30, clearcoat: .8, clearcoatRoughness: .15 }), 'of', 'diffuseColor.rgb*=.90+.16*n3(vPw*vec3(14.,60.,120.));'), oline: () => P({ color: 0x86a552, roughness: .4, clearcoat: .4 }),
    lampg: () => new T.MeshBasicMaterial({ color: 0xfff2c0, toneMapped: false }), glowg: () => new T.MeshBasicMaterial({ color: 0x47e08a, toneMapped: false }), sclera: () => tex(P({ color: 0xf7f3ee, roughness: .22, clearcoat: 1, clearcoatRoughness: .05 }), 'sl', 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.45,.40),.35*smoothstep(.62,.80,n3(vPw*vec3(40.,40.,14.)))*smoothstep(.12,-.10,vPw.z));'),
    iris: () => tex(P({ color: 0x3f7fae, roughness: .4, clearcoat: .6 }), 'ir', '{float a=atan(vPw.y,vPw.x),r=length(vPw.xy);diffuseColor.rgb*=.45+1.1*n3(vec3(cos(a)*17.,sin(a)*17.,r*22.));diffuseColor.rgb*=1.-.75*smoothstep(.092,.106,r);diffuseColor.rgb=mix(vec3(.45,.26,.08),diffuseColor.rgb,smoothstep(.040,.062,r));}'),
    cornea: () => glass(S({ color: 0xbfe0f2, roughness: .02, transparent: true, depthWrite: false }), .03, .40, 1.6), liqw: () => glass(S({ color: 0x74c4e8, roughness: .04, transparent: true, depthWrite: false }), .30, .75, 1.6), liqi: () => glass(S({ color: 0x8a3c08, roughness: .04, transparent: true, depthWrite: false }), .72, .92, 1.5),
    /* open plant cell, press, plant pot */
    pwallo: () => tex(P({ color: 0x62a52e, roughness: .55, clearcoat: .25 }), 'pw', '{float f=n3(vPw*vec3(7.,46.,7.));float q=n3(vPw*vec3(46.,8.,46.));diffuseColor.rgb*=.70+.30*f+.26*q;}'), tonom: () => P({ color: 0x2f6fc0, roughness: .3, clearcoat: .8 }), sap: () => tex(P({ color: 0x2f8fdc, roughness: .34, clearcoat: .35, clearcoatRoughness: .12 }), 'sa', 'diffuseColor.rgb*=.90+.16*n3(vPw*9.);'),
    terra: () => tex(S({ color: 0xc4683c, roughness: .78 }), 'te', 'diffuseColor.rgb*=.82+.28*n3(vPw*vec3(12.,60.,12.));'), soil: () => tex(S({ color: 0x4a3222, roughness: .95 }), 'so', 'diffuseColor.rgb*=.45+1.0*n3(vPw*90.);'), canm: () => P({ color: 0x1f8fb8, roughness: .32, clearcoat: .7, side: D2 }),
    /* cells with special shapes */
    nerve: () => tex(P({ color: 0xe0a13c, roughness: .36, clearcoat: .6, clearcoatRoughness: .2 }), 'nv', 'diffuseColor.rgb*=.82+.28*n3(vPw*42.);'), myelin: () => P({ color: 0xbfd3ee, roughness: .28, clearcoat: .9, clearcoatRoughness: .1 }), glia: () => P({ color: 0x6f8fd6, roughness: .35, clearcoat: .6 }),
    mfib: () => tex(P({ color: 0x9a2622, roughness: .38, clearcoat: .6, clearcoatRoughness: .2 }), 'mf', '{float x=vPw.x*34.;float k=smoothstep(.30,.70,.5+.5*sin(x*6.2832));k=mix(k,.5,smoothstep(.3,.9,fwidth(x)));diffuseColor.rgb*=mix(.55,1.15,k)*(.86+.22*n3(vPw*vec3(6.,80.,80.)));}'), mthread: () => tex(P({ color: 0xc9503f, roughness: .38, clearcoat: .5 }), 'mt', '{float x=vPw.x*34.;float k=smoothstep(.30,.70,.5+.5*sin(x*6.2832));k=mix(k,.5,smoothstep(.3,.9,fwidth(x)));diffuseColor.rgb*=mix(.55,1.12,k);}'),
    lskin: () => tex(P({ color: 0x7fb84e, roughness: .34, clearcoat: .8, clearcoatRoughness: .15 }), 'ls', 'diffuseColor.rgb*=.86+.20*n3(vPw*26.);'), lin: () => S({ color: 0x1d3a16, roughness: .9 }), guard: () => tex(P({ color: 0x3f8f2c, roughness: .32, clearcoat: .8, clearcoatRoughness: .15 }), 'gd', 'diffuseColor.rgb*=.84+.22*n3(vPw*30.);'),
    cilc: () => tex(P({ color: 0xe79a8c, roughness: .4, clearcoat: .5, clearcoatRoughness: .25, transparent: true, opacity: .62, depthWrite: false }), 'ci', 'diffuseColor.rgb*=.84+.24*n3(vPw*24.);'), ciliumb: () => P({ color: 0xf6d9b8, roughness: .4, clearcoat: .4 }), dust: () => tex(S({ color: 0x5b5148, roughness: .95 }), 'du', 'diffuseColor.rgb*=.6+.7*n3(vPw*60.);'),
    stone0: () => tex(S({ color: 0x9a7a54, roughness: .85 }), 's0', 'diffuseColor.rgb*=.62+.65*n3(vPw*48.);'), stone1: () => tex(S({ color: 0x6b4e36, roughness: .9 }), 's1', 'diffuseColor.rgb*=.62+.65*n3(vPw*48.);'), rbcm: () => tex(P({ color: 0xffffff, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), 'rm', 'diffuseColor.rgb*=.90+.14*n3(vPw*12.);'),
    /* tissues */
    ocyto: () => tex(P({ color: 0xcfdf78, roughness: .26, clearcoat: .8, clearcoatRoughness: .12 }), 'oc', 'diffuseColor.rgb*=.90+.14*n3(vPw*40.);'), scytop: () => tex(P({ color: 0xe4836c, roughness: .42, clearcoat: .5 }), 'sp', 'diffuseColor.rgb*=.86+.20*n3(vPw*60.);'),
    xyl: () => tex(P({ color: 0xc98f4e, roughness: .5, clearcoat: .3 }), 'xy', '{float a=atan(vPw.z,vPw.x)*2.5465;vec2 q=fract(vec2(a+step(.5,fract(vPw.y*19.23))*.5,vPw.y*38.46))-.5;float d=smoothstep(.30,.20,length(q*vec2(1.,1.3)));diffuseColor.rgb*=mix(1.,.45,d)*(.84+.26*n3(vPw*vec3(60.,8.,60.)));}'), phlo: () => P({ color: 0xe3b23c, roughness: .4, clearcoat: .5 }),
    wbcg: () => glass(S({ color: 0xb9a9e0, roughness: .10, transparent: true, depthWrite: false }), .34, .92, 1.4), platem: () => P({ color: 0xf0c95a, roughness: .4, clearcoat: .5 }), waxy: () => glass(S({ color: 0xb8d79a, roughness: .05, transparent: true, depthWrite: false }), .25, .8, 1.6), palig: () => tex(P({ color: 0x5fae35, roughness: .36, clearcoat: .6, clearcoatRoughness: .2 }), 'pg', 'diffuseColor.rgb*=.80+.28*n3(vPw*40.);'), spong: () => tex(P({ color: 0x9ccc5c, roughness: .36, clearcoat: .6, clearcoatRoughness: .2 }), 'sg', 'diffuseColor.rgb*=.82+.26*n3(vPw*34.);'), spong2: () => P({ color: 0x9dc258, roughness: .4, clearcoat: .5 }),
    hmus: () => tex(P({ color: 0xa82a24, roughness: .36, clearcoat: .7, clearcoatRoughness: .2 }), 'hm', '{float x=vPw.x*52.;float k=smoothstep(.30,.70,.5+.5*sin(x*6.2832));k=mix(k,.5,smoothstep(.3,.9,fwidth(x)));diffuseColor.rgb*=mix(.62,1.12,k)*(.88+.2*n3(vPw*vec3(8.,70.,70.)));}'), tendon: () => tex(P({ color: 0xf1e9da, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), 'td', 'diffuseColor.rgb*=.80+.28*n3(vPw*vec3(90.,5.,90.));'),
    strand: () => tex(P({ color: 0x94201d, roughness: .38, clearcoat: .6, clearcoatRoughness: .2 }), 'sd', 'diffuseColor.rgb*=.82+.3*n3(vPw*vec3(70.,9.,70.));'),
    ricem: () => P({ color: 0xf7f2e2, roughness: .4, clearcoat: .4 }), grapem: () => tex(P({ color: 0x7a2a63, roughness: .3, clearcoat: .7, clearcoatRoughness: .25 }), 'gr', 'diffuseColor.rgb*=.75+.5*n3(vPw*30.);'), applem: () => tex(P({ color: 0xc8201c, roughness: .28, clearcoat: .9, clearcoatRoughness: .1 }), 'ap', '{float a=atan(vPw.z,vPw.x);float s=n3(vec3(cos(a)*14.,sin(a)*14.,vPw.y*7.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.55,.10),smoothstep(.55,.85,s)*.6+smoothstep(.135,.160,vPw.y)*smoothstep(.06,.02,length(vPw.xz))*.7);}'),
    gelm: () => P({ color: 0xf2c3c0, roughness: .25, clearcoat: .8 }), germm: () => tex(P({ color: 0x57a81f, roughness: .34, clearcoat: .7 }), 'ge', 'diffuseColor.rgb*=.75+.45*n3(vPw*90.);'), germh: () => S({ color: 0x2f6e10, roughness: .6 }), bulbm: () => P({ color: 0xcfd8df, roughness: .2, clearcoat: 1 }), jointm: () => S({ color: 0xf0a400, roughness: .3, metalness: .2, emissive: 0x7a4a00, emissiveIntensity: .35 }),
    /* plant tissues, coloured like a stained slice */
    wepi: () => tex(P({ color: 0x7fae3c, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: .25 }), 'wepi', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), fepi: () => tex(P({ color: 0xc9e08c, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: .25 }), 'fepi', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), wcol: () => tex(P({ color: 0x1f7a34, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: .25 }), 'wcol', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), fcol: () => tex(P({ color: 0x86c873, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: .25 }), 'fcol', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), wpar: () => tex(P({ color: 0x8fbb58, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: .25 }), 'wpar', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), fpar: () => tex(P({ color: 0xd5e6a2, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: .25 }), 'fpar', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), wscl: () => tex(P({ color: 0x9c6236, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: .25 }), 'wscl', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), fscl: () => tex(P({ color: 0x2a140a, roughness: 0.9, clearcoat: 0, clearcoatRoughness: .25 }), 'fscl', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), wphl: () => tex(P({ color: 0xc4820c, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: .25 }), 'wphl', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), fphl: () => tex(P({ color: 0xf0c040, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: .25 }), 'fphl', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), wcam: () => tex(P({ color: 0xb8326e, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: .25 }), 'wcam', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), fcam: () => tex(P({ color: 0xee86ac, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: .25 }), 'fcam', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), wxyl: () => tex(P({ color: 0xa32a24, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: .25 }), 'wxyl', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), fxyl: () => tex(P({ color: 0x360b0a, roughness: 0.9, clearcoat: 0, clearcoatRoughness: .25 }), 'fxyl', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), oskin2: () => tex(P({ color: 0x96305c, roughness: .34, clearcoat: .6, clearcoatRoughness: .25 }), 'o2', '{float a=atan(vPw.z,vPw.x);float s=n3(vec3(cos(a)*22.,vPw.y*3.,sin(a)*22.));diffuseColor.rgb*=.60+.70*s;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.42,.24),smoothstep(.24,.33,vPw.y)*.8);}'),
    barkm: () => tex(S({ color: 0x6e543f, roughness: .92 }), 'bk', '{float a=atan(vPw.z,vPw.x);float s=n3(vec3(cos(a)*16.,vPw.y*5.,sin(a)*16.));float r=length(vPw.xz);diffuseColor.rgb*=.42+.95*s;diffuseColor.rgb*=mix(1.25,1.,smoothstep(.96,1.,r));}'),
    grassm: () => { const m = tex(P({ color: 0x3f9a24, roughness: .45, clearcoat: .3 }), 'gs', 'diffuseColor.rgb*=.70+.45*vPw.y;'); m.side = D2; return m; }, twig: () => tex(S({ color: 0x73573f, roughness: .85 }), 'tw', 'diffuseColor.rgb*=.55+.8*n3(vPw*vec3(60.,14.,60.));'), rootm: () => tex(S({ color: 0xc7a06c, roughness: .8 }), 'rt', 'diffuseColor.rgb*=.65+.6*n3(vPw*50.);'),
    rootw: () => P({ color: 0xd9cba4, roughness: .4, clearcoat: .4 }), gtip: () => P({ color: 0xc81f66, roughness: .5, clearcoat: .6, emissive: 0x7a0a3a, emissiveIntensity: .35 }), ink: () => S({ color: 0x15171c, roughness: .6 }), pick: () => S({ color: 0xd9b27a, roughness: .7 }), bamb: () => tex(P({ color: 0x86a63a, roughness: .36, clearcoat: .6 }), 'bb', 'diffuseColor.rgb*=.78+.35*n3(vPw*vec3(40.,3.,40.));'), bambin: () => S({ color: 0xe6d8a4, roughness: .7 }),
    phm: () => tex(P({ color: 0xe0a21c, roughness: .4, clearcoat: .5 }), 'ph', 'diffuseColor.rgb*=.72+.5*n3(vPw*vec3(120.,9.,120.));'), woodv: () => tex(P({ color: 0xd8ac74, roughness: .5, clearcoat: .3 }), 'wv', 'diffuseColor.rgb*=.62+.62*n3(vPw*vec3(150.,7.,150.));'), brk: () => tex(S({ color: 0x5c4634, roughness: .92 }), 'b2', '{float s=n3(vPw*vec3(60.,14.,60.));diffuseColor.rgb*=.45+.95*s;}'),
    dye: () => glass(S({ color: 0x1f5fe0, roughness: .03, transparent: true, depthWrite: false }), .50, .80, 1.6), soilg: () => glass(S({ color: 0x6b4426, roughness: .3, transparent: true, depthWrite: false }), .22, .46, 1.4), stemg: () => glass(S({ color: 0x86c440, roughness: .10, transparent: true, depthWrite: false }), .26, .90, 1.3),
    /* animal tissues */
    skinm: () => tex(P({ color: 0xa8674c, roughness: 0.52, clearcoat: 0.2, clearcoatRoughness: .22 }), 'skinm', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*70.);'),
    fatk: () => tex(P({ color: 0xd49a1c, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: .22 }), 'fatk', 'diffuseColor.rgb*=0.74+0.42*n3(vPw*60.);'),
    boneo: () => tex(P({ color: 0xcbb684, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: .22 }), 'boneo', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*60.);'),
    cartk: () => tex(P({ color: 0x4f92bd, roughness: 0.2, clearcoat: 0.9, clearcoatRoughness: .22 }), 'cartk', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*30.);'),
    amus: () => tex(P({ color: 0x8a1713, roughness: 0.36, clearcoat: .6, clearcoatRoughness: .2 }), 'amus', 'diffuseColor.rgb*=.66+.55*n3(vPw*vec3(60.,9.,60.));'),
    tendk: () => tex(P({ color: 0xcfc3a4, roughness: 0.36, clearcoat: .6, clearcoatRoughness: .2 }), 'tendk', 'diffuseColor.rgb*=.66+.55*n3(vPw*vec3(90.,12.,90.));'),
    nervk: () => tex(P({ color: 0xf0c21e, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: .22 }), 'nervk', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    artk: () => tex(P({ color: 0xb80f18, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: .22 }), 'artk', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*30.);'),
    epa: () => tex(P({ color: 0xf2a78e, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: .22 }), 'epa', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    epb: () => tex(P({ color: 0xea8f7c, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: .22 }), 'epb', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    epc: () => tex(P({ color: 0xe88572, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: .22 }), 'epc', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    epd: () => tex(P({ color: 0xd8705f, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: .22 }), 'epd', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    epe: () => tex(P({ color: 0xe6917a, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: .22 }), 'epe', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    epf: () => tex(P({ color: 0xe8bf9c, roughness: 0.5, clearcoat: 0.2, clearcoatRoughness: .22 }), 'epf', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    epg: () => tex(P({ color: 0xc08a68, roughness: 0.55, clearcoat: 0.1, clearcoatRoughness: .22 }), 'epg', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    slimek: () => tex(P({ color: 0x9fcf6a, roughness: 0.2, clearcoat: 0.9, clearcoatRoughness: .22 }), 'slimek', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    chon: () => tex(P({ color: 0xd9706a, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: .22 }), 'chon', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    colm: () => tex(P({ color: 0xdccfae, roughness: 0.36, clearcoat: .6, clearcoatRoughness: .2 }), 'colm', 'diffuseColor.rgb*=.66+.55*n3(vPw*vec3(7.,90.,90.));'),
    fibc: () => tex(P({ color: 0xe08a9c, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: .22 }), 'fibc', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    fatw: () => tex(P({ color: 0xd9982c, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: .22 }), 'fatw', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    fatm: () => tex(P({ color: 0xf0bc2c, roughness: 0.22, clearcoat: 0.9, clearcoatRoughness: .22 }), 'fatm', 'diffuseColor.rgb*=0.88+0.2*n3(vPw*14.);'),
    osteo: () => tex(P({ color: 0x4a2a18, roughness: 0.7, clearcoat: 0.1, clearcoatRoughness: .22 }), 'osteo', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    nailm: () => tex(P({ color: 0xe8a890, roughness: 0.2, clearcoat: 0.9, clearcoatRoughness: .22 }), 'nailm', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    whitem: () => tex(P({ color: 0xd9cbb0, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: .22 }), 'whitem', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    greym: () => tex(P({ color: 0x9a5f6a, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: .22 }), 'greym', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    brainm: () => tex(P({ color: 0xc87c74, roughness: 0.36, clearcoat: 0.65, clearcoatRoughness: .22 }), 'brainm', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*26.);'),
    cereb: () => tex(P({ color: 0xc98078, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: .22 }), 'cereb', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    bonec: () => tex(P({ color: 0xe4d3aa, roughness: 0.6, clearcoat: 0.2, clearcoatRoughness: .22 }), 'bonec', 'diffuseColor.rgb*=0.72+0.42*n3(vPw*80.);'),
    skm: () => tex(P({ color: 0xb23a34, roughness: .36, clearcoat: .6, clearcoatRoughness: .2 }), 'skm', '{float x=vPw.x*46.;float k=smoothstep(.30,.70,.5+.5*sin(x*6.2832));k=mix(k,.5,smoothstep(.3,.9,fwidth(x)));diffuseColor.rgb*=mix(.58,1.12,k)*(.86+.24*n3(vPw*vec3(7.,80.,80.)));}'), smm: () => tex(P({ color: 0xd2705a, roughness: .36, clearcoat: .6, clearcoatRoughness: .2 }), 'smm', 'diffuseColor.rgb*=.78+.36*n3(vPw*vec3(9.,70.,70.));'),
    bonem: () => tex(P({ color: 0xcdb27c, roughness: .55, clearcoat: .2 }), 'bnm', '{float d=9.;vec2 p=vPw.xy;float e=length(p);d=e;for(int i=0;i<6;i++){float a=float(i)*1.04720+.3;d=min(d,length(p-.30*vec2(cos(a),sin(a))));}float k=.5+.5*cos((d-.041)/.028*6.2832);k=mix(k,.5,smoothstep(.4,1.,fwidth(d)/.028));float edge=smoothstep(.140,.152,d);diffuseColor.rgb*=mix(1.06-.62*pow(k,4.),.62+.2*n3(vPw*40.),edge)*(.90+.16*n3(vPw*60.));}'),
    hotm: () => new T.MeshBasicMaterial({ color: 0xff5a12, toneMapped: false }), hotc: () => S({ color: 0x3a3f45, roughness: .5 }), cartg: () => glass(S({ color: 0x5fa3cc, roughness: .08, transparent: true, depthWrite: false }), .34, .86, 1.5), slime: () => glass(S({ color: 0xa8cf5a, roughness: .04, transparent: true, depthWrite: false }), .30, .70, 1.5),
    /* tissues at work */
    skmr: () => tex(P({ color: 0xb4483c, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: .22 }), 'skmr', 'diffuseColor.rgb*=.72+.45*n3(vPw*vec3(70.,9.,9.));'),
    lymph: () => tex(P({ color: 0x5f9e6a, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: .22 }), 'lymph', 'diffuseColor.rgb*=.8+.32*n3(vPw*40.);'),
    veink: () => tex(P({ color: 0x2f4f9e, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: .22 }), 'veink', 'diffuseColor.rgb*=.8+.32*n3(vPw*30.);'),
    capk: () => tex(P({ color: 0xc4252a, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: .22 }), 'capk', 'diffuseColor.rgb*=.84+.26*n3(vPw*40.);'),
    artw: () => tex(P({ color: 0xc9665a, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: .22 }), 'artw', 'diffuseColor.rgb*=.74+.45*n3(vPw*vec3(12.,60.,60.));'),
    dermm: () => tex(P({ color: 0xd98e82, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: .22 }), 'dermm', 'diffuseColor.rgb*=.74+.45*n3(vPw*vec3(26.,60.,26.));'),
    hairm: () => tex(P({ color: 0x2a1a12, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: .22 }), 'hairm', 'diffuseColor.rgb*=.8+.3*n3(vPw*90.);'),
    sweatk: () => tex(P({ color: 0x2f9fc4, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: .22 }), 'sweatk', 'diffuseColor.rgb*=.84+.26*n3(vPw*60.);'),
    clotm: () => tex(P({ color: 0x7d0f14, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: .22 }), 'clotm', 'diffuseColor.rgb*=.6+.7*n3(vPw*46.);'),
    granm: () => tex(P({ color: 0xcf5f5c, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: .22 }), 'granm', 'diffuseColor.rgb*=.7+.5*n3(vPw*40.);'),
    scabm: () => tex(P({ color: 0x3f1410, roughness: 0.6, clearcoat: 0.25, clearcoatRoughness: .22 }), 'scabm', 'diffuseColor.rgb*=.55+.8*n3(vPw*50.);'),
    fibr: () => tex(P({ color: 0xe8d2a0, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: .22 }), 'fibr', 'diffuseColor.rgb*=.85+.2*n3(vPw*50.);'),
    drop: () => glass(S({ color: 0x5fb6e6, roughness: .03, transparent: true, depthWrite: false }), .30, .85, 1.4),
    /* cells seen through a lens */
    cwall: () => tex(S({ color: 0xc48b52, roughness: .7 }), 'cw', 'diffuseColor.rgb*=.82+.34*n3(vPw*60.);'), cfloor: () => tex(S({ color: 0x86552c, roughness: .85 }), 'cf', 'diffuseColor.rgb*=.70+.55*n3(vPw*40.);'),
    pwall: () => P({ color: 0x5c9a1e, roughness: .4, clearcoat: .4 }), cyto: () => tex(P({ color: 0xa3cf4a, roughness: .3, clearcoat: .6 }), 'cy', 'diffuseColor.rgb*=.90+.14*n3(vPw*45.);'), smem: () => P({ color: 0xc65a48, roughness: .4, clearcoat: .5 }), scyto: () => tex(P({ color: 0xefa08c, roughness: .4, clearcoat: .5 }), 'sc', 'diffuseColor.rgb*=.86+.20*n3(vPw*60.);'),
    nucleus: () => tex(P({ color: 0x7347b8, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), 'nu', 'diffuseColor.rgb*=.72+.50*n3(vPw*52.);'), food: () => tex(P({ color: 0xc08a35, roughness: .5, clearcoat: .4 }), 'fo', 'diffuseColor.rgb*=.6+.7*n3(vPw*70.);'), gullet: () => P({ color: 0xd9925a, roughness: .4, clearcoat: .5 }), eyespot: () => P({ color: 0xe33a14, roughness: .3, clearcoat: .8 }),
    chloro: () => tex(P({ color: 0x1f7f2a, roughness: .4, clearcoat: .5, clearcoatRoughness: .25 }), 'ch', 'diffuseColor.rgb*=.70+.55*n3(vPw*46.);'), coli: () => tex(P({ color: 0x3f9c90, roughness: .42, clearcoat: .5 }), 'co', 'diffuseColor.rgb*=.80+.34*n3(vPw*26.);'), cilium: () => P({ color: 0x93b5ad, roughness: .4, clearcoat: .3 }), rbc: () => P({ color: 0xa80d1c, roughness: .36, clearcoat: .6, clearcoatRoughness: .25 }),
    cheek: () => tex(P({ color: 0xeda698, roughness: .42, clearcoat: .5, clearcoatRoughness: .3 }), 'ck', 'diffuseColor.rgb*=.84+.26*n3(vPw*28.);'), hairk: () => tex(P({ color: 0x6e4a30, roughness: .45, clearcoat: .4 }), 'hk', 'diffuseColor.rgb*=.8+.35*n3(vPw*vec3(14.,3.,14.));'), ooplasm: () => tex(P({ color: 0xf0bf7c, roughness: .45, clearcoat: .4 }), 'oo', 'diffuseColor.rgb*=.78+.36*n3(vPw*42.);'),
    leaf: () => { const m = tex(P({ color: 0x2d7d22, roughness: .42, clearcoat: .45, clearcoatRoughness: .35 }), 'lf', 'diffuseColor.rgb*=.80+.24*n3(vPw*22.)+.12*n3(vPw*130.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.62,.20),smoothstep(.016,.004,abs(vPw.z))*.7);'); m.side = D2; return m; }, stem: () => P({ color: 0x79ad48, roughness: .5, clearcoat: .3 }), root: () => S({ color: 0xe4cfa6, roughness: .75 }), petal: () => { const m = P({ color: 0xf5a000, roughness: .6, clearcoat: .1 }); m.side = D2; return m; }, disc: () => S({ color: 0x6a3b17, roughness: .7 }),
    heart: () => tex(P({ color: 0x9c1d1e, roughness: .34, clearcoat: .8, clearcoatRoughness: .2 }), 'hr', '{float f=n3(vPw*vec3(16.,7.,16.));diffuseColor.rgb*=.78+.34*n3(vPw*24.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.52,.22),smoothstep(.62,.80,f)*smoothstep(.30,.56,vPw.y)*.75);}'), artery: () => P({ color: 0xb8101c, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), vein: () => P({ color: 0x1c479f, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }),
    muscle: () => tex(P({ color: 0xb8403c, roughness: .38, clearcoat: .6, clearcoatRoughness: .25 }), 'mu', '{float x=vPw.x*30.;float k=smoothstep(.25,.75,.5+.5*sin(x*6.2832));k=mix(k,.5,smoothstep(.3,.9,fwidth(x)));diffuseColor.rgb*=mix(.62,1.12,k)*(.88+.2*n3(vPw*vec3(8.,70.,70.)));}'), band: () => P({ color: 0x7d2430, roughness: .5, clearcoat: .3 }),
    amem: () => glass(S({ color: 0x86b4c4, roughness: .10, transparent: true, depthWrite: false }), .26, .88, 1.5), pmem: () => glass(S({ color: 0xd8b48c, roughness: .12, transparent: true, depthWrite: false }), .22, .85, 1.6), chmem: () => glass(S({ color: 0x9fd6a4, roughness: .08, transparent: true, depthWrite: false }), .12, .80, 1.8), zona: () => glass(S({ color: 0xb4cde6, roughness: .08, transparent: true, depthWrite: false }), .10, .80, 1.7), cwallg: () => glass(S({ color: 0xb5cf8a, roughness: .12, transparent: true, depthWrite: false }), .07, .80, 1.8), bodyg: () => glass(S({ color: 0x7fa8cc, roughness: .22, transparent: true, depthWrite: false }), .30, .92, 1.3), vac: () => glass(S({ color: 0x74c0f0, roughness: .05, transparent: true, depthWrite: false }), .30, .85, 1.5),
    broth: () => glass(S({ color: 0xe59412, roughness: .04, transparent: true, depthWrite: false }), .60, .85, 1.5),
    glass: () => glass(S({ color: 0xa9cdd3, roughness: .03, transparent: true, depthWrite: false, side: D2 }), .035, .62), clear: () => glass(S({ color: 0x8fb9d6, roughness: .06, transparent: true, depthWrite: false }), .07, .72, 1.7), water: () => glass(S({ color: 0x58b4dc, roughness: .03, transparent: true, depthWrite: false }), .34, .72, 1.6)
  }, CLEAR = ['drop', 'hotm', 'cartg', 'slime', 'dye', 'soilg', 'stemg', 'wbcg', 'waxy', 'lampg', 'glowg', 'cornea', 'liqw', 'liqi', 'sol', 'wallg', 'acell', 'pcellg', 'lysog', 'glass', 'clear', 'glow', 'water', 'amem', 'pmem', 'chmem', 'zona', 'cwallg', 'bodyg', 'vac', 'broth'], SHADED = n => !CLEAR.includes(n), MC = {};
  K.material = n => MC[n] || (MC[n] = (() => { const m = MAT[n](); m.name = n; return SHADED(n) ? shade(m) : m; })());
  K.fresh = n => { const m = MAT[n](); return SHADED(n) ? shade(m) : m; }; // own copy, for parts that bend
  K.shade = shade;
  /* One movable part as a group of meshes, one per material. swap = { material name: replacement } */
  K.part = (set, part, swap = {}) => { const g = new T.Group(); for (const [n, d] of Object.entries(AS[set].geo[part])) { const m = swap[n] || K.material(n), x = K.mesh(geoOf(d), m, null, !m.transparent && n !== 'glow'); x.name = n; if (n === 'screen' && !x.geometry.attributes.uv) { const p = x.geometry.attributes.position, B = LAB_ASSETS[set].geo[part][n], q = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { q[2 * i] = (p.getX(i) - B.lo[0]) / B.sp[0]; q[2 * i + 1] = (p.getY(i) - B.lo[1]) / B.sp[1]; } x.geometry.setAttribute('uv', new T.BufferAttribute(q, 2)); } if (m.transparent) { x.renderOrder = 4; x.receiveShadow = false; if (m.side === T.DoubleSide && !swap[n]) { /* far side first, near side after it */ x.material = K.once('b' + n, () => { const q = MAT[n](); q.side = T.BackSide; return q; }); const y = x.clone(); y.material = K.once('f' + n, () => { const q = MAT[n](); q.side = T.FrontSide; return q; }); x.renderOrder = 2; y.renderOrder = 6; g.add(y); } } g.add(x); } return g; };
  /* Soft contact shadow, calculated in Blender */
  K.contact = set => K.once('ct' + set, () => { const c = AS[set].ct, d = new Uint8Array(bytes(c.d)), n = c.n, t = new T.DataTexture(d, n, n, T.LuminanceFormat); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; const [a, b, e, f] = c.r, m = new T.Mesh(new T.PlaneGeometry(b - a, f - e).rotateX(-PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { t: { value: t } }, vertexShader: 'varying vec2 u;void main(){u=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform sampler2D t;void main(){vec2 e=smoothstep(vec2(0.),vec2(.22),u)*smoothstep(vec2(0.),vec2(.22),1.-u);gl_FragColor=vec4(.05,.08,.12,(1.-texture2D(t,u).r)*e.x*e.y*.8);}' })); m.position.set((a + b) / 2, .0008, (e + f) / 2); m.renderOrder = 1; return m; }).clone();

  /* ---------- screens ---------- */
  const txt = LAB.txt = (g, s, x, y, px, c = '#e6f1f6', wt = 600, al = 'center') => { g.font = `${wt} ${px}px system-ui,"Segoe UI",sans-serif`; g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
  K.screen = (px, py) => { const c = document.createElement('canvas'); c.width = px; c.height = py; const g = c.getContext('2d'), t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; const m = new T.MeshBasicMaterial({ map: t, toneMapped: false }); let key = null; m.set = (k, draw) => { if (k === key) return; key = k; g.fillStyle = '#071521'; g.fillRect(0, 0, px, py); draw(g, px, py); t.needsUpdate = true; }; return m; };
  LAB.C = { K: '#5aa9ff', P: '#5fe3cb', H: '#ff6a76', E: '#ffc24a', T: '#e6f1f6', M: '#93adba' };
})();
/* ===== core/engine ===== */
/* One renderer for all tabs: plain white space, studio lighting, soft shadows, a faint reflection in the plinth, full 360 degree orbit. */
(function () {
  const T = THREE, K = LAB.kit, E = LAB.engine = { dirty: true, adaptive: true, stats: {} };
  let R, cam, ctl, canvas, box, overlay, sim = null, W = 1, H = 1, pr = 1, lvl = 0, zoomTo = null, flying = null, moved = false, env, mirCam, mirRT;
  const v = new T.Vector3(), reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches; E.mirror = { tex: { value: null }, mat: { value: new T.Matrix4() }, on: { value: 0 } };
  /* Photo studio: bright walls with large lamps, and dark panels that give metal and glass their contrast. */
  function studio() {
    const s = new T.Scene(), b = (c, i, w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide, toneMapped: false })); m.position.set(x, y, z); s.add(m); };
    b(0xe9eef4, .62, 20, 12, 20, 0, 4, 0); b(0xf2f4f6, .80, 19.8, .1, 19.8, 0, -1.9, 0); b(0xffffff, 7, 6, .1, 5, -1, 9.6, 2); b(0xfff4e6, 8, .1, 5, 3.2, -9.6, 4.5, 3); b(0xeaf4ff, 5, .1, 6, 2.2, 9.6, 4, -2); b(0xffffff, 5, 3.4, 5, .1, 3.5, 4.5, 9.6); b(0xffffff, 4, 3, 5, .1, -4, 4, -9.6);
    for (const [x, z, w, d] of [[-9.4, -2.6, .1, 3.4], [9.4, 3.4, .1, 3.6], [-3.4, 9.4, 3.6, .1], [2.4, -9.4, 4.2, .1]]) b(0x1b2530, .8, w, 9, d, x, 3, z);
    const pm = new T.PMREMGenerator(R), t = pm.fromScene(s, .012).texture; pm.dispose(); s.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); return t;
  }
  E.init = (cv, stage, ov) => {
    canvas = cv; box = stage; overlay = ov; R = E.renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }); R.setClearColor(0xffffff, 1); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.info.autoReset = false;
    pr = Math.min(1.5, Math.max(1, window.devicePixelRatio || 1)); if (pr < 1.5) pr = 1.5; /* also on ordinary screens, so that thin edges stay smooth; E.tune lowers it on slow devices */
    cam = E.camera = new T.PerspectiveCamera(28, 1, .1, 100); ctl = E.controls = new T.OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.dampingFactor = .09; ctl.rotateSpeed = .6; ctl.panSpeed = .7; ctl.zoomSpeed = .8; ctl.addEventListener('start', () => { moved = true; zoomTo = null; flying = null; }); ctl.addEventListener('change', () => { E.dirty = true; });
    mirCam = new T.PerspectiveCamera(); mirRT = new T.WebGLRenderTarget(4, 4, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat }); mirRT.texture.encoding = T.sRGBEncoding; E.mirror.tex.value = mirRT.texture; env = studio();
    new ResizeObserver(() => E.resize()).observe(box); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); E.lost = true; }); canvas.addEventListener('webglcontextrestored', () => { E.lost = false; env = studio(); E.scenes.forEach(s => { s.environment = env; }); E.dirty = true; });
    let dn = null; canvas.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; }); window.addEventListener('pointerup', e => { if (!dn) return; const q = dn; dn = null; if (Math.hypot(e.clientX - q[0], e.clientY - q[1]) < 6 && performance.now() - q[2] < 500 && e.target === canvas) tap(e); }); E.resize();
  };
  /* A tap on a model: the open tab decides what happens. */
  const ray = new T.Raycaster(); ray.params.Line.threshold = .02;
  function tap(e) { if (!sim || !sim.tap) return; const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; cam.updateMatrixWorld(); ray.setFromCamera({ x: x / r.width * 2 - 1, y: 1 - y / r.height * 2 }, cam); const L = sim.targets ? sim.targets() : [], hit = L.length && ray.intersectObjects(L, true).find(h => { for (let o = h.object; o; o = o.parent) if (!o.visible) return false; return true; }); sim.tap(!!hit, p => { v.set(...p).project(cam); return Math.hypot((v.x * .5 + .5) * W - x, (-v.y * .5 + .5) * H - y); }); }
  E.scenes = new Set();
  E.stage = () => {
    const s = new T.Scene(), root = new T.Group(); s.environment = env; E.scenes.add(s); s.add(root); const k = new T.DirectionalLight(0xfff6ea, 1.9); k.position.set(-1.7, 4.4, 2.6); k.target.position.set(0, .4, 0); s.add(k.target, k); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); const c = k.shadow.camera; c.left = -2.1; c.right = 2.1; c.top = 2.0; c.bottom = -2.0; c.near = 1.5; c.far = 9; k.shadow.bias = -.0005; k.shadow.normalBias = .006; k.shadow.radius = 4;
    const f = new T.DirectionalLight(0xe6f0ff, .5); f.position.set(3, 2.2, -3.2); s.add(f);
    /* floor: the page white, darker only where the plinth keeps light away */
    const fl = new T.Mesh(new T.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 p;void main(){vec2 q=p-vec2(.10,-.12);float d=length(q)-1.72;float a=.30*exp(-max(d,0.)*14.)+.055*exp(-max(d,0.)*3.2);a*=smoothstep(4.4,3.,length(p));gl_FragColor=vec4(.16,.22,.30,a);}' })); fl.position.y = -.1; fl.renderOrder = -2; s.add(fl);
    return { scene: s, root };
  };
  /* The polished plinth shows a faint, soft reflection of what stands on it. */
  E.polish = m => K.patch(m, 'mir', { u: { mTex: E.mirror.tex, mMat: E.mirror.mat, mOn: E.mirror.on }, vh: 'uniform mat4 mMat;varying vec4 vMir;varying vec3 vWp;', v: 'vWp=(modelMatrix*vec4(position,1.)).xyz;vMir=mMat*vec4(vWp,1.);', fh: 'uniform sampler2D mTex;uniform float mOn;varying vec4 vMir;varying vec3 vWp;', end: 'if(mOn>.5&&vWp.y>-.0025){vec2 q=vMir.xy/vMir.w;vec4 r=vec4(0.);float w=0.;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){float g=exp(-float(i*i+j*j)*.3);r+=texture2D(mTex,q+vec2(float(i),float(j)*1.4)*.0016)*g;w+=g;}r/=w;float f=1.-abs(normalize(vViewPosition).y);gl_FragColor.rgb=mix(gl_FragColor.rgb,r.rgb/max(r.a,.001),r.a*.17);}' });
  function drawMirror() {
    const t = ctl.target, c = cam.position; mirCam.fov = cam.fov * 1.1; mirCam.aspect = cam.aspect; mirCam.near = cam.near; mirCam.far = cam.far; mirCam.updateProjectionMatrix(); mirCam.position.set(c.x, -c.y, c.z); mirCam.up.set(0, 1, 0).applyQuaternion(cam.quaternion); mirCam.up.y *= -1; mirCam.lookAt(t.x, -t.y, t.z); mirCam.updateMatrixWorld();
    E.mirror.mat.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mirCam.projectionMatrix).multiply(mirCam.matrixWorldInverse); const h = sim.hide.filter(o => o.visible); h.forEach(o => { o.visible = false; }); const fl = sim.scene.children.filter(o => o.renderOrder === -2); fl.forEach(o => { o.visible = false; }); R.setClearColor(0xffffff, 0); R.setRenderTarget(mirRT); R.clear(); R.render(sim.scene, mirCam); R.setRenderTarget(null); R.setClearColor(0xffffff, 1); h.concat(fl).forEach(o => { o.visible = true; });
  }
  E.setSim = s => { sim = s; overlay.textContent = ''; moved = false; if (s) { s.labels.forEach(l => { l.el = null; }); E.home(true); } E.dirty = true; };
  const insets = () => H < 420 ? [42, 44] : [40, 48];
  function homePose() { const c = sim.cam, [a, b] = insets(), asp = W / H, n = K.clamp((1.25 - asp) / .6, 0, 1); cam.fov = K.lerp(28, 40, n); const tv = Math.tan(cam.fov * Math.PI / 360), w = K.lerp(c.w, c.wNarrow || c.w, n), d = Math.max(w / 2 / (tv * asp), c.h / 2 / (tv * (H - a - b) / H)), t = new T.Vector3(...c.target); if (n > .5 && c.tNarrow) t.set(...c.tNarrow); return { t, p: new T.Vector3(...c.dir).normalize().multiplyScalar(d).add(t), d }; }
  E.home = now => { if (!sim) return; const q = homePose(); moved = false; zoomTo = null; ctl.minDistance = q.d * .22; ctl.maxDistance = q.d * 1.9; ctl.minPolarAngle = .03; ctl.maxPolarAngle = 1.55; if (now || reduced()) { ctl.target.copy(q.t); cam.position.copy(q.p); ctl.update(); flying = null; } else flying = { u: 0, p0: cam.position.clone(), t0: ctl.target.clone(), ...q }; E.dirty = true; };
  E.zoom = k => { moved = true; flying = null; const d = cam.position.distanceTo(ctl.target); zoomTo = K.clamp((zoomTo || d) * k, ctl.minDistance, ctl.maxDistance); E.dirty = true; };
  E.orbit = (da, dp) => { moved = true; flying = null; const o = cam.position.clone().sub(ctl.target), s = new T.Spherical().setFromVector3(o); s.theta += da; s.phi = K.clamp(s.phi + dp, ctl.minPolarAngle, ctl.maxPolarAngle); cam.position.copy(ctl.target).add(o.setFromSpherical(s)); E.dirty = true; };
  E.resize = () => { if (!R) return; const r = box.getBoundingClientRect(); W = Math.max(2, Math.round(r.width)); H = Math.max(2, Math.round(r.height)); R.setPixelRatio(pr); R.setSize(W, H, false); mirRT.setSize(Math.round(W * pr) >> 1, Math.round(H * pr) >> 1); if (sim && !moved) E.home(true); E.dirty = true; if (sim) E.render(); };
  E.cameraTick = dt => {
    if (flying) { flying.u = Math.min(1, flying.u + dt / .6); const k = K.smooth(flying.u); /* swing round the model instead of flying through it */ const a = new T.Spherical().setFromVector3(flying.p0.clone().sub(flying.t0)), b = new T.Spherical().setFromVector3(flying.p.clone().sub(flying.t)); let d = b.theta - a.theta; d -= Math.round(d / 6.28318531) * 6.28318531; ctl.target.lerpVectors(flying.t0, flying.t, k); cam.position.setFromSpherical(new T.Spherical(K.lerp(a.radius, b.radius, k), K.lerp(a.phi, b.phi, k), a.theta + d * k)).add(ctl.target); if (flying.u >= 1) flying = null; E.dirty = true; }
    if (zoomTo) { const o = cam.position.clone().sub(ctl.target), d = o.length(), n = reduced() ? zoomTo : d + (zoomTo - d) * Math.min(1, dt * 9); cam.position.copy(ctl.target).add(o.setLength(n)); if (Math.abs(n - zoomTo) < zoomTo * .002) zoomTo = null; E.dirty = true; }
    if (sim) { const p = .9, c = sim.cam.target, t = ctl.target, ox = t.x, oy = t.y, oz = t.z; t.set(K.clamp(ox, c[0] - p, c[0] + p), K.clamp(oy, .1, 1.5), K.clamp(oz, c[2] - p, c[2] + p)); cam.position.x += t.x - ox; cam.position.y += t.y - oy; cam.position.z += t.z - oz; }
    ctl.enableDamping = !flying; ctl.update(); if (cam.position.y < .03) { cam.position.y = .03; cam.lookAt(ctl.target); }
  };
  E.render = () => {
    if (!sim || E.lost) return; R.info.reset(); cam.aspect = W / H; const [a, b] = insets(), d = cam.position.distanceTo(ctl.target); cam.setViewOffset(W, H, 0, (b - a) / 2, W, H); cam.near = Math.max(.03, d * .06); cam.far = d + 9; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); const mir = lvl < 1; E.mirror.on.value = mir ? 1 : 0; R.shadowMap.autoUpdate = true; if (mir) { drawMirror(); R.shadowMap.autoUpdate = false; }
    R.render(sim.scene, cam); layoutLabels(); E.stats.calls = R.info.render.calls; E.stats.tris = R.info.render.triangles; E.dirty = false;
  };
  /* Labels are page text so they stay sharp; they are pushed apart when they would overlap. */
  function layoutLabels() {
    const act = [];
    for (const l of sim.labels) {
      let e = l.el; if (!e) { e = l.el = document.createElement('div'); e.className = 'lb ' + (l.cls || ''); e.innerHTML = '<b></b><i></i>'; overlay.appendChild(e); e._t = null; }
      const s = typeof l.text === 'function' ? l.text() : l.text; let show = !!s; if (show) { v.set(0, 0, 0); l.at(v); v.project(cam); show = v.z < 1 && Math.abs(v.x) < 1.02 && Math.abs(v.y) < 1; } if (e._s !== show) { e.style.display = show ? '' : 'none'; e._s = show; } if (!show) continue;
      if (e._t !== s) { e.firstChild.textContent = s; e._t = s; e._w = e.offsetWidth; e._h = e.firstChild.offsetHeight; } act.push({ e, x: (v.x * .5 + .5) * W, y: (-v.y * .5 + .5) * H, w: e._w, h: e._h, pr: l.pr || 0, lift: l.lift === undefined ? 12 : l.lift });
    }
    act.sort((a, b) => b.pr - a.pr || b.y - a.y); const put = [], cap = document.querySelector('.caption'), min = Math.max(44, cap ? cap.offsetTop + cap.offsetHeight + 4 : 0), max = H - 56;
    for (const a of act) {
      const cx = K.clamp(a.x, a.w / 2 + 6, W - a.w / 2 - 6), clash = ty => put.find(p => Math.abs(p.cx - cx) < (p.w + a.w) / 2 + 4 && ty < p.ty + p.h + 3 && ty + a.h + 3 > p.ty); let ty = Math.min(a.y - a.lift - a.h, max - a.h), n = 0, hit;
      do { hit = clash(ty); if (hit) ty = a.lift < 0 ? hit.ty + hit.h + 4 : hit.ty - a.h - 4; } while (hit && ++n < 12);
      if (ty < min || ty > max - a.h) { ty = K.clamp(ty, min, max - a.h); if (clash(ty)) { a.e.style.display = 'none'; a.e._s = false; continue; } }
      put.push({ cx, w: a.w, h: a.h, ty }); a.e.style.transform = `translate(${(cx - a.w / 2).toFixed(1)}px,${ty.toFixed(1)}px)`; const L = a.y - ty - a.h, i = a.e.lastChild; i.style.height = Math.max(0, L).toFixed(0) + 'px'; i.style.left = K.clamp(a.x - cx + a.w / 2, 4, a.w - 4).toFixed(0) + 'px';
    }
  }
  let acc = 0, cnt = 0; // step quality down on slow devices instead of dropping frames
  E.tune = ms => { if (!E.adaptive) return; acc += ms; if (++cnt < 45) return; const a = acc / cnt; acc = cnt = 0; if (a > 34 && lvl < 3) { lvl++; if (lvl === 2) { pr = 1; E.resize(); } if (lvl === 3) { pr = .75; E.scenes.forEach(s => s.traverse(o => { if (o.isDirectionalLight) o.castShadow = false; })); E.resize(); } E.dirty = true; } E.stats.level = lvl; };
  E.disposeSim = s => { E.scenes.delete(s.scene); s.scene.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } }); (s.own || []).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); };
})();
/* ===== models/shared ===== */
/* Stage, display, round lens picture and the clock that all tabs share. Scene lengths are free units; the plinth top is y = 0.
   Every rig has start(P) back to the beginning, draw(t) pose at time t, end() end of the run, at{} places of the labels. */
(function () {
  const LAB = window.LAB, K = LAB.kit, E = LAB.engine, T = THREE, F = LAB.fmt, { PI, round } = Math, clamp = K.clamp;
  LAB.T0 = .4; const T0 = LAB.T0; LAB.rigs = {};
  LAB.stage = () => {
    const { scene, root } = E.stage(), s = { scene, root, hide: [], labels: [], own: [], t: 0, done: false }, d = K.part('dais', 'dais', { satin: K.once('top', () => E.polish(K.fresh('satin'))) }); d.children.forEach(m => { m.castShadow = false; }); scene.add(d); s.hide.push(d);
    s.contact = (set, x, z, ry = 0, par = root, k = 1) => { const g = new T.Group(); g.add(K.contact(set)); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(k); par.add(g); s.hide.push(g); return g; };
    s.display = (x, z, ry) => { const m = K.screen(944, 556), g = new T.Group(); s.own.push(m); g.add(K.part('kit', 'display'), K.part('kit', 'screen', { screen: m })); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g); s.contact('kit', x, z, ry); return m; };
    return s;
  };
  const base = r => Object.assign(r, { start(P) { r.P = P; if (r.init) r.init(P); }, targets: () => [r.g] }, r.own || {});
  const group = (s, x, z = 0) => { const g = new T.Group(); g.position.set(x, 0, z); s.root.add(g); return g; };
  const post = (g, x, y, z = 0, k = 1) => { const p = K.part('tools', 'post'), f = K.part('tools', 'foot'); p.scale.set(k, y, k); p.position.set(x, 0, z); f.position.set(x, 0, z); g.add(p, f); return [p, f]; };
  /* small lights that run along a line; put(i, place 0..1, size) */
  const sparks = (s, par, n, path, r = .008, hex = 0xffb400) => { const c = new T.CatmullRomCurve3(path.map(p => new T.Vector3(...p))), m = new T.MeshBasicMaterial({ color: hex, toneMapped: false }), o = new T.InstancedMesh(new T.SphereGeometry(r, 14, 10), m, n), M = new T.Matrix4(), v = new T.Vector3(); s.own.push(m); o.frustumCulled = false; par.add(o); return { o, put(i, u, k = 1) { const on = u > 0 && u < 1 ? k : 0; c.getPoint(clamp(u, 0, 1), v); M.makeScale(on, on, on); M.setPosition(v); o.setMatrixAt(i, M); o.instanceMatrix.needsUpdate = true; } }; };
  /* many equal small bodies; put(i, position, scale) or set(i, matrix) */
  const many = (s, par, geo, m, n, shadow = false) => { const o = new T.InstancedMesh(geo, m, n), M = new T.Matrix4(), Z = new T.Matrix4().makeScale(0, 0, 0); o.frustumCulled = false; o.castShadow = shadow; par.add(o); for (let i = 0; i < n; i++) o.setMatrixAt(i, Z); return { o, set(i, q) { o.setMatrixAt(i, q || Z); }, put(i, x, y, z, k = 1) { M.makeScale(k, k, k); M.setPosition(x, y, z); o.setMatrixAt(i, M); }, done() { o.instanceMatrix.needsUpdate = true; } }; };

  /* a simple shape made here, with the shading value that the materials expect */
  const lit = g => { g.setAttribute('ao', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1)); return g; };
  /* many copies of one modelled part; set(i, matrix) */
  const copies = (s, par, set, part, n, swap = {}) => { const L = K.part(set, part, swap).children.map(c => many(s, par, c.geometry, c.material, n)); return { L, set(i, M) { L.forEach(q => q.set(i, M)); }, done() { L.forEach(q => q.done()); } }; };
  LAB.tool = { base, group, post, sparks, many, lit, copies };

  LAB.board = (mon, key, o) => mon.set(key, (g, W) => { const C = LAB.C, n = o.rows.length, st = n > 4 ? 72 : 92; LAB.txt(g, o.title, 56, 52, 36, C.T, 720, 'left'); o.rows.forEach(([a, b, c, on], i) => { const y = (n > 4 ? 122 : 142) + i * st; g.fillStyle = on ? '#16405c' : '#0d2434'; g.fillRect(48, y - st * .41, W - 96, st * .82); LAB.txt(g, a, 72, y, n > 4 ? 30 : 32, on ? C.T : C.M, 650, 'left'); LAB.txt(g, b, W - 72, y, o.big || (n > 4 ? 34 : 44), c, 800, 'right'); }); LAB.txt(g, o.foot, W / 2, 142 + n * st + (n > 4 ? 6 : (4 - n) * 40), o.px || 42, C.E, 800); });

  /* curves on the display */
  LAB.curves = (mon, key, o) => mon.set(key, (g, W, H) => { const C = LAB.C, x = 110, y = 92, w = W - 170, h = 310; LAB.txt(g, o.title, 56, 46, 36, C.T, 720, 'left'); g.fillStyle = '#0d2434'; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(147,173,186,.22)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { const q = y + h * i / 4; g.beginPath(); g.moveTo(x, q); g.lineTo(x + w, q); g.stroke(); LAB.txt(g, String(Math.round(o.max * (1 - i / 4))), x - 14, q, 26, C.M, 650, 'right'); } LAB.txt(g, 'time', x + w, y + h + 24, 26, C.M, 650, 'right'); o.lines.forEach(([L, c, n], k) => { g.strokeStyle = c; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); L.forEach((v, i) => { const X = x + w * i / o.n, Y = y + h * (1 - v / o.max); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); LAB.txt(g, n + ': ' + (L.length ? L[L.length - 1] : 0), x + 10 + k * 340, y + h + 66, 38, c, 780, 'left'); }); LAB.txt(g, o.foot, W / 2, H - 26, 34, C.E, 780); });

  /* The clock of a tab */
  LAB.source = (s, get) => {
    s.reset = () => { s.t = 0; s.done = false; get().start(s.P); }; s.restart = s.reset;
    s.step = dt => { s.t += dt; if (s.t >= get().end()) { s.t = get().end(); s.done = true; if (s.after) s.after(); } };
    s.clock = () => s.done ? 'finished' : s.t <= T0 ? 'ready' : 't = ' + F(s.t - T0) + ' s'; return s;
  };
})();
/* ===== models/rigs ===== */
/* The exhibits. Random places use fixed starting numbers, so every run can be repeated. */
(function () {
  const LAB = window.LAB, K = LAB.kit, T = THREE, { base, group, post, many, lit, copies } = LAB.tool, T0 = LAB.T0, R = LAB.rigs, { sin, cos, abs, PI, min, max, floor, round, sqrt, hypot, pow, exp, asin } = Math, TAU = 2 * PI, { clamp, smooth, lerp } = K, no = [0, -9, 0];
  const M = new T.Matrix4(), Q = new T.Quaternion(), Eu = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3(), UP = new T.Vector3(0, 1, 0), mat = (x, y, z, a = 0, b = 0, c = 0, k = 1, ky = k, kz = k) => { Eu.set(a, b, c); Q.setFromEuler(Eu); V1.set(x, y, z); V2.set(k, ky, kz); return M.compose(V1, Q, V2); };
  const own = (s, n) => { const m = K.fresh(n); s.own.push(m); return m; }, sph = (r, a = 14, b = 10) => lit(new T.SphereGeometry(r, a, b)), cyl = (r, h, n = 24, r2 = r) => lit(new T.CylinderGeometry(r2, r, h, n)), block = (w, h, d, m) => K.mesh(lit(new T.BoxGeometry(w, h, d)), m), lamp = (s, hex, o = 1) => { const m = new T.MeshBasicMaterial({ color: hex, toneMapped: false, transparent: o < 1, opacity: o, depthWrite: o === 1 }); s.own.push(m); return m; };
  /* a modelled part whose materials are bent by the same vertex code */
  const bent = (s, set, part, id, u, v, vn, names) => { const sw = {}; names.forEach(n => { sw[n] = K.patch(own(s, n), id, { u, vh: Object.keys(u).map(k => `uniform ${u[k].t || 'float'} ${k};`).join(''), v, vn }); }); const o = K.part(set, part, sw); o.children.forEach(c => { c.frustumCulled = false; }); return o; };
  /* force arrow: length shows the size of the force */
  const arrow = (s, g, hex) => { const m = lamp(s, hex), a = K.mesh(cyl(.0095, 1, 16).translate(0, .5, 0), m, null, false), b = K.mesh(lit(new T.ConeGeometry(.026, .062, 24).translate(0, .031, 0)), m, null, false), o = new T.Group(); o.add(a, b); g.add(o); return { o, set(x, y, z, dx, dy, L) { o.visible = L > .012; const h = min(1, L / .10); a.scale.set(1, max(.001, L - .055 * h), 1); b.position.y = L - .062 * h; b.scale.setScalar(h); o.position.set(x, y, z); o.quaternion.setFromUnitVectors(UP, V1.set(dx, dy, 0).normalize()); } }; };

  /* ---------- 1 leg, foot and the lever ---------- */
  /* Balance of the raised foot: pull of the tendon x 5 cm = force on the ball of the foot x 12 cm; the ankle carries the sum. */
  LAB.lever = P => { const W = P.m * 9.81 / P.n, can = P.w === 'all' || P.w === 'cart', F = can ? W * 12 / 5 : 0; return { W, F, J: can ? W + F : W, can }; };
  const HEX = { F: 0x0f9d6a, W: 0x1f6fe0, J: 0xd42a4a };
  R.stand = (s, X) => {
    const g = group(s, X), H = new T.Group(), k0 = .92; H.position.set(-.66, .065, .02); H.scale.setScalar(k0); g.add(H); const pl = block(.92, .065, .46, K.material('white')); pl.position.set(-.55, .0325, 0); g.add(pl); const pad = block(.78, .006, .36, K.material('rubber')); pad.material = K.material('dark'); pad.position.set(-.55, .064, 0); g.add(pad);
    const U = { uT: { value: 0 }, uP: { value: 0 }, uA: { value: new T.Vector2(), t: 'vec2' } }, B = [.281, .035], A = [0, .165];
    const code = '{float wt=smoothstep(.250,.315,position.x)*(1.-smoothstep(.10,.16,position.y)),wl=smoothstep(.115,.255,position.y-.12*position.x);vec2 b=vec2(.281,.035),q=position.xy-b;float c=cos(uT),n=sin(uT);vec2 f=b+vec2(q.x*c+q.y*n,-q.x*n+q.y*c);q=position.xy-vec2(0.,.165);c=cos(uP);n=sin(uP);vec2 l=uA+vec2(q.x*c-q.y*n,q.x*n+q.y*c);transformed.xy=mix(mix(f,l,wl),position.xy,wt);}', nor = '{float wt=smoothstep(.250,.315,position.x)*(1.-smoothstep(.10,.16,position.y)),wl=smoothstep(.115,.255,position.y-.12*position.x);float a=mix(mix(-uT,uP,wl),0.,wt);float c=cos(a),n=sin(a);objectNormal.xy=vec2(objectNormal.x*c-objectNormal.y*n,objectNormal.x*n+objectNormal.y*c);}', bend = (p, n) => { const o = bent(s, 'leg', p, 'leg', U, code, nor, n); H.add(o); return o; };
    bend('skin', ['skinm', 'nailm']); bend('fat', ['fatk']); const ner = bend('nerve', ['nervk']), nm = ner.children[0].material, nc = nm.color.clone(); bend('art', ['artk']); const shank = new T.Group(), foot = new T.Group(); H.add(shank, foot, K.part('leg', 'toe')); const I = (g1, n, x, y) => { const p = K.part('leg', n); p.position.set(-x, -y, 0); g1.add(p); return p; }; I(shank, 'shin', ...A); I(foot, 'foot', ...B); const c1 = I(shank, 'cartS', ...A), c2 = I(foot, 'cartT', ...B);
    const mm = own(s, 'amus'), mc = mm.color.clone(), mu = K.part('leg', 'mus', { amus: mm }); shank.add(mu); mu.position.set(0, 1.02 - A[1], 0); const td = [0, 1].map(() => { const p = K.part('leg', 'ten'); H.add(p); return p; });
    const load = new T.Group(); H.add(load); load.add(K.mesh(cyl(.17, .028, 64), K.material('white'), [0, .014, 0])); const disc = Array.from({ length: 10 }, (_, i) => { const d = K.mesh(cyl(.150, .021, 64), K.material(i % 2 ? 'steel' : 'dark'), [0, .040 + i * .0225, 0]); load.add(d); return d; }), knob = K.mesh(cyl(.013, .10, 24), K.material('chrome')); load.add(knob); for (const z of [-.20]) for (const x of [-.235, .235]) { g.add(K.mesh(cyl(.0095, 1.42, 20), K.material('chrome'), [-.66 + x, .77, z])); const c = K.mesh(cyl(.022, .05, 28), K.material('dark'), [x / k0, .014, z / k0]); load.add(c); const b = block(.02, .016, .16, K.material('white')); b.position.set(x / k0 * .80, .014, z / k0 * .55); b.rotation.y = -Math.atan2(x, -z) * -1; load.add(b); }
    const spark = K.mesh(sph(.020, 20, 14), lamp(s, 0xffd21a), null, false), halo = K.mesh(sph(.040, 20, 14), lamp(s, 0xffb400, .35), null, false); H.add(spark, halo); const rub = K.mesh(sph(.075, 24, 16), lamp(s, 0xff3a1a, .4), null, false); rub.renderOrder = 8; H.add(rub); const AR = { F: arrow(s, g, HEX.F), W: arrow(s, g, HEX.W), J: arrow(s, g, HEX.J) };
    /* the same foot as a plain lever: 1 cm = .04 */
    const L = new T.Group(), px = .40, py = .60; L.position.set(px, py, .05); g.add(L); L.add(block(.74, .026, .07, K.material('white'))); for (let i = -6; i <= 13; i++) { const q = block(.0028, .003, i % 5 ? .034 : .070, K.material('dark')); q.position.set(i * .04 - .13, .0145, 0); L.add(q); } const ax = K.mesh(cyl(.026, .11, 36).rotateX(PI / 2), K.material('brass')); g.add(ax); const fork = block(.10, .02, .10, K.material('dark')); g.add(fork); post(g, px - .13, .52, -.09, .9); const arm = block(.03, .03, .13, K.material('dark')); arm.position.set(px - .13, .53, -.03); g.add(arm); fork.visible = false; const LR = { F: arrow(s, g, HEX.F), W: arrow(s, g, HEX.W), J: arrow(s, g, HEX.J) };
    const r = base({ g, at: { mus: no, ten: no, ank: no, ball: no, load: no, nerve: no, lF: no, lW: no, lJ: no }, own: { init() { }, end: () => T0 + 6, draw(t) {
      const P = r.P, q = LAB.lever(P), u = max(0, t - T0), sig = clamp(u / .8, 0, 1), f = P.w === 'nerve' || P.w === 'ten' ? 0 : smooth((u - .8) / .9), tn = P.w === 'ten' ? smooth((u - .8) / .5) : 0, up = q.can ? smooth((u - 1.6) / 1.3) * (1 - .06 * (1 + sin((u - 2.9) * 2.2)) * (u > 2.9 ? smooth((u - 2.9) / 1) : 0)) : 0, th = .50 * up; r.f = f; r.up = up; r.sig = P.w !== 'nerve' && u > 0; r.lift = up * .5 * 12 / .28 * .23;
      const cT = cos(th), sT = sin(th), rot = (x, y) => [B[0] + (x - B[0]) * cT + (y - B[1]) * sT, B[1] - (x - B[0]) * sT + (y - B[1]) * cT], a1 = rot(...A), ph = asin(clamp(a1[0] / .925, -.5, .5)); U.uT.value = th; U.uP.value = ph; U.uA.value.set(a1[0], a1[1]); foot.position.set(B[0], B[1], 0); foot.rotation.z = -th; shank.position.set(a1[0], a1[1], 0); shank.rotation.z = ph; const top = a1[1] + .925 * cos(ph); load.position.set(0, top, 0); const nd = round(P.m / 10); disc.forEach((d, i) => { d.visible = i < nd; }); knob.position.y = .06 + nd * .0225;
      const sh = (x, y) => { const a = x - A[0], b = y - A[1]; return [a1[0] + a * cos(ph) - b * sin(ph), a1[1] + a * sin(ph) + b * cos(ph)]; }, heel = rot(-.120, .078), hx = heel[0] - a1[0], hy = heel[1] - a1[1], hs = [hx * cos(ph) + hy * sin(ph) + A[0], -hx * sin(ph) + hy * cos(ph) + A[1]], Lt = .4752, dx = -.066 - hs[0]; let sy = (1.02 - (hs[1] + sqrt(max(.01, Lt * Lt - dx * dx)))) / .47; if (tn) sy = lerp(sy, .80, tn); const w = 1 / sqrt(clamp(sy, .6, 1.2)); mu.scale.set(w, sy, w); mm.color.copy(mc).multiplyScalar(1 + .55 * max(f, tn * .6)); const mb = sh(-.066 * w, 1.02 - .47 * sy), put = (p, x0, y0, x1, y1, z0) => { const l = hypot(x1 - x0, y1 - y0); p.position.set(x0, y0, z0); p.scale.set(1, l, 1); p.rotation.z = Math.atan2(-(x1 - x0), y1 - y0); };
      if (P.w === 'ten') { const m1 = lerp(.5, .72, tn), m2 = .5 - .16 * tn; put(td[0], heel[0], heel[1], lerp(heel[0], mb[0], m2), lerp(heel[1], mb[1], m2), .004); put(td[1], lerp(heel[0], mb[0], m1), lerp(heel[1], mb[1], m1), mb[0], mb[1], .004); td[1].visible = true; } else { put(td[0], heel[0], heel[1], mb[0], mb[1], .004); td[1].visible = false; }
      nm.color.copy(nc); if (P.w === 'nerve') nm.color.lerp(new T.Color(0x8c8f94), .85); const on = u > 0 && sig < 1 && P.w !== 'nerve'; spark.visible = halo.visible = on; if (on) { const y = lerp(1.08, .80, sig), p = sh(lerp(-.018, -.07, smooth((sig - .55) / .45)), y); spark.position.set(p[0], p[1], .085); halo.position.copy(spark.position); } c1.visible = c2.visible = P.w !== 'cart'; rub.visible = P.w === 'cart' && up > .02; rub.position.set(a1[0], a1[1] + .03, .03); rub.scale.setScalar(1 + .12 * sin(t * 9));
      const wx = (x, y) => [-.66 + x * k0, .065 + y * k0], sc = .30 / 2000, hp = wx(...heel), bp = wx(B[0], .02), ap = wx(...a1), Fz = .15; r.F = q.F * f; r.J = q.can ? q.W + q.F * f : q.W; AR.F.set(hp[0] - .035, hp[1], Fz, mb[0] - heel[0], mb[1] - heel[1], r.F * sc); AR.W.set(bp[0] + .0, bp[1] - .02, .19, 0, 1, u > 0 ? q.W * sc * max(up > 0 ? 1 : .5, f) : 0); const jl = u > 0 ? r.J * sc : 0; AR.J.set(ap[0] + .0, ap[1] + .035 + jl, .16, 0, -1, jl);
      L.rotation.z = -th * .5; const lx = px - .13, ang = -th * .5, lp = d => [lx + (d * .04) * cos(ang), py + d * .04 * sin(ang)]; L.position.set(lx + .13 * cos(ang), py + .13 * sin(ang), .05); ax.position.set(lx, py, .05); const e1 = lp(-5), e2 = lp(12); LR.F.set(e1[0], e1[1] + .014, .06, 0, 1, r.F * sc * .8); LR.W.set(e2[0], e2[1] - .014 - q.W * sc * .8 * (u > 0 ? max(f, .5) : 0), .06, 0, 1, u > 0 ? q.W * sc * .8 * max(f, .5) : 0); LR.J.set(lx, py + .02 + jl * .8, .125, 0, -1, jl * .8);
      const m1 = wx(...sh(-.09, .80)), n1 = wx(...sh(-.01, 1.0)); r.at.mus = [X + m1[0] - .13, m1[1], .08]; const tm = wx((heel[0] + mb[0]) / 2, (heel[1] + mb[1]) / 2); r.at.ten = [X + tm[0], tm[1], .05]; r.at.ank = [X + ap[0] + .14, ap[1] + .04, .08]; r.at.ball = [X + bp[0] + .02, bp[1] - .02, .19]; r.at.load = [X - .66, .065 + (top + .10 + nd * .0225) * k0, 0]; r.at.nerve = [X + n1[0], n1[1], .07]; r.at.lF = [X + e1[0], e1[1] + .02 + r.F * sc * .8, .06]; r.at.lW = [X + e2[0], e2[1] - .04 - q.W * sc * .8, .06]; r.at.lJ = [X + lx, py + .03 + jl * .8, .12]; } } }); return r;
  };

  /* ---------- 2 gut and villus ---------- */
  /* Uptake: share taken in = 1 - exp(-k t); k = 1 per hour for the healthy gut. */
  LAB.uptake = P => { const k = { all: 1, flat: 1 / 6.5, rest: .2, still: .05 }[P.w]; return { k, x: 1 - exp(-k * P.h) }; };
  R.gutwork = (s, X) => {
    const g = group(s, X), H = new T.Group(), Y = .74; H.position.set(-.60, Y, 0); g.add(H); const ro = new T.Group(); ro.rotation.x = -1.83; H.add(ro); const U = { uX: { value: 0 }, uK: { value: 0 } }, WL = .56, sq = (x, xw, k) => { let d = (x - xw) / WL; d -= round(d); d *= WL; return 1 - k * exp(-(d * d) / .0072); };
    const code = 'transformed.yz*=1.-uK*gw(position.x);', vh = 'float gw(float x){float d=(x-uX)/.56;d-=floor(d+.5);d*=.56;return exp(-d*d/.0072);}'; const W = [['long', ['smm']], ['ring', ['skmr']], ['sub', ['tendk']], ['muc', ['epb']]].map(([p, n]) => { const sw = {}; n.forEach(q => { sw[q] = K.patch(own(s, q), 'gut', { u: U, vh: 'uniform float uX;uniform float uK;' + vh, v: code }); }); const o = K.part('gut', p, sw); o.children.forEach(c => { c.frustumCulled = false; }); ro.add(o); return o; }); for (const x of [-.95, -.25]) post(g, x, .40, 0, 1);
    const rnd = K.rng(3), VL = []; for (let i = 0; i < 21; i++) for (let j = 0; j < 26; j++) VL.push([-.485 + i * .0485, (75 + (j + (i % 2 ? .5 : 0)) * 9.1) * PI / 180, .85 + .4 * rnd(), rnd() * .3 - .15, rnd() * TAU]); const vi = copies(s, ro, 'gut', 'villus', VL.length); vi.L.forEach(q => { q.o.receiveShadow = true; });
    const NF = 200, fm = K.material('food'), nut = many(s, H, sph(.0095, 10, 8), own(s, 'glucose'), NF), F = Array.from({ length: NF }, () => { const a = rnd() * TAU, q = sqrt(rnd()); return { x: (rnd() + rnd() + rnd() - 1.5) * .25, y: q * cos(a), z: q * sin(a), k: rnd(), a: rnd() * TAU, b: rnd() < .5 ? 0 : 1 }; }).sort((a, b) => a.k - b.k); F.forEach((q, i) => { q.k = (i + .5) / NF; }); const chy = many(s, H, lit(new T.IcosahedronGeometry(.030, 2)), fm, 44, true), CY = Array.from({ length: 44 }, (_, i) => { const a = rnd() * TAU, q = sqrt(rnd()); return { x: (rnd() + rnd() - 1) * .20, y: q * cos(a), z: q * sin(a), b: i % 2, a: rnd() * 6, s: .7 + rnd() * .7 }; });
    const sx = .40, sy = .52, k1 = .98, S = new T.Group(); S.position.set(sx, sy, .04); S.scale.setScalar(k1); g.add(S); const vm = K.part('gut', 'vcell'), vc = K.part('gut', 'vcore'), fc = K.part('gut', 'fcell'), fo = K.part('gut', 'fcore'); S.add(vm, vc, fc, fo); post(g, sx - .24, .37, .04, .9); post(g, sx + .24, .37, .04, .9); const ro2 = K.mesh(cyl(.0035, 1, 8), K.material('dark'), null, false); g.add(ro2);
    const NP = 60, dots = many(s, S, sph(.0105, 14, 10), own(s, 'glucose'), NP), CV = rows => new T.CatmullRomCurve3(rows.map(p => new T.Vector3(...p))), rn = K.rng(8), DV = Array.from({ length: NP }, (_, i) => { const m = i % 2 ? 1 : -1, y = .12 + rn() * .32, z = .092, o = rn(), f = rn(); return { v: CV([[m * (.27 + .08 * o), y + .10 * f + .05, z], [m * .19, y + .02, z], [m * .10, y, z], [m * .050, y - .01, .078], [m * .050, y * .5, .076], [m * .046, .03, .076], [m * .10, -.055, .076], [.18 + .05 * m, -.072, .078], [.37, -.072, .078]]), f: CV([[(o - .5) * .6, .30 + .15 * f, z], [(o - .5) * .6, .15, z], [(o - .5) * .6, .05, z], [(o - .5) * .6, -.02, .076], [(o - .5) * .5 + .06, -.055, .076], [lerp((o - .5) * .5, .36, .6), -.072, .078], [.37, -.072, .078]]), p: i / NP, k: rn() }; }), rb = copies(s, S, 'blood', 'rbc', 16);
    const r = base({ g, at: { mus: no, lin: no, food: no, vil: no, cap: no, dot: no }, own: { init() { }, end: () => T0 + 7, draw(t) { const P = r.P, q = LAB.uptake(P), u = clamp((t - T0) / 6.4, 0, 1), h = u * P.h; r.h = h; r.x = 1 - exp(-q.k * h); const flat = P.w === 'flat', mv = P.w !== 'rest', xw = mv ? max(0, t - T0) * .13 : 0; U.uX.value = xw; U.uK.value = mv ? .42 : 0; vi.L.forEach(c => { c.o.visible = !flat; }); if (!flat && r.vx !== xw + '|' + mv + floor(t * 20)) { r.vx = xw + '|' + mv + floor(t * 20); VL.forEach((v, i) => { const e = sq(v[0], xw, U.uK.value), a = v[1], y = -cos(a), z = sin(a), tilt = v[3] + .12 * sin(t * 1.7 + v[4]), rr = .272 * e; V1.set(tilt, -y, -z).normalize(); Q.setFromUnitVectors(UP, V1); V2.set(1, v[2], 1); vi.set(i, M.compose(V1.set(v[0], y * rr, z * rr), Q, V2)); }); vi.done(); }
      const cen = b => { let c = xw + (b + .5) * WL; c = ((c + .56) % 1.12 + 1.12) % 1.12 - .56; return c; }, lum = x => (.272 - (flat ? .02 : .095)) * sq(x, xw, U.uK.value), left = 1 - r.x; F.forEach((p, i) => { const x = cen(p.b) + p.x, d = lum(x) + (flat ? 0 : .02), on = p.k < left && abs(x) < .49; nut.put(i, x, p.y * d + (mv ? .012 * sin(t * 3 + p.a) : 0), p.z * d, on ? 1 : 0); }); nut.done(); CY.forEach((p, i) => { const x = cen(p.b) + p.x, d = lum(x) * .82, w = clamp((.49 - abs(x)) * 12, 0, 1); chy.set(i, mat(x, p.y * d, p.z * d, p.a + (mv ? t * .7 : 0), p.a * 2, 0, p.s * w * (.55 + .45 * left))); }); chy.done();
      vm.visible = vc.visible = !flat; fc.visible = fo.visible = flat; const stop = P.w === 'still', nd = flat ? 10 : P.w === 'rest' ? 12 : NP; DV.forEach((d, i) => { if (t <= T0 || i >= nd) { dots.put(i, 0, 0, 0, 0); return; } const ph = max(0, t - T0) * .20 + (i / nd); let w = ph % 1; const act = floor(ph) - 0; if (act < 1 && w > ph) { } const c = flat ? d.f : d.v; if (stop) w = min(.46 + .14 * d.k, (max(0, t - T0) * .20 + .3 * d.p)); c.getPoint(clamp(w, 0, 1), V1); const e = smooth(w * 12) * smooth((1 - w) * 14) * (stop ? 1 : max(.0, min(1, left * 3 + .3))); dots.put(i, V1.x, V1.y, V1.z, e); }); dots.done();
      for (let i = 0; i < 16; i++) { const w = ((stop ? 0 : max(0, t - T0) * .16) + i / 16) % 1; rb.set(i, mat(-.37 + .74 * w, -.072 + .003 * sin(i * 3), .092, .5 + i, i * 2, 0, .021)); } rb.done();
      const A = V1.set(-.60 + .30, Y - .20, .16).clone(), B = V2.set(sx - .37 * k1, sy - .06, .06).clone(), dd = B.clone().sub(A); ro2.position.copy(A).addScaledVector(dd, .5); ro2.scale.y = dd.length(); ro2.quaternion.setFromUnitVectors(UP, dd.normalize()); r.at.mus = [X - .60 + (((xw % WL) + WL / 2) % WL - WL / 2), Y + .22, -.20]; r.at.lin = [X - .92, Y - .17, .20]; const cf = [cen(0), cen(1)].sort((a, b) => abs(a) - abs(b))[0]; r.at.food = left > .04 ? [X - .60 + cf, Y + .03, .1] : no; r.at.vil = [X + sx, sy + (flat ? .10 : .62) * k1, .1]; r.at.cap = [X + sx + (flat ? .2 : .05) * k1, sy - .10 * k1, .14]; } } }); return r;
  };

  /* ---------- 3 branching vessel ---------- */
  /* With the same blood pressure the flow through a narrow vessel grows with the fourth power of its width. */
  LAB.flow = P => { const m = 1.2 * pow(P.a / 100, 4), g = 1.4 * pow(P.b / 100, 4); return { m, g, sum: m + g }; }; LAB.NEED = { rest: [1.2, 1.4], run: [4.5, .4], meal: [1.0, 2.5] };
  R.steer = (s, X) => {
    const g = group(s, X), H = new T.Group(), Y = .72; H.position.set(-.44, Y, .02); g.add(H); const U = { uM: { value: 1 }, uG: { value: 1 } }, code = '{float yb=position.y>0.?.25:-.25;float f=position.y>0.?uM:uG;float w=smoothstep(-.10,.06,position.x)*(1.-smoothstep(.45,.545,position.x));float e=mix(1.,f,w);transformed.y=yb+(position.y-yb)*e;transformed.z*=e;}'; H.add(bent(s, 'ves', 'wall', 'ves', U, code, null, ['artw']), bent(s, 'ves', 'lin', 'ves', U, code, null, ['epa'])); post(g, -.98, Y - .13, 0, 1); post(g, .10, Y - .36, 0, 1);
    const NR = 17, ho = copies(s, H, 'ves', 'hoop', NR * 2); ho.L.forEach(q => { q.o.castShadow = q.o.receiveShadow = true; }); const lp = K.part('mus', 'sk'); lp.scale.set(.36, .46, .46); lp.position.set(.76, .25, 0); H.add(lp); const gp = new T.Group(); ['long', 'ring', 'sub', 'muc'].forEach(n => gp.add(K.part('gut', n))); gp.scale.setScalar(.36); gp.rotation.x = -1.83; gp.position.set(.76, -.25, 0); H.add(gp); post(g, .32, Y + .25 - .07, -.03, .9); post(g, .40, Y - .36, 0, .9);
    /* capillaries around the organs */ const rn = K.rng(5), cm = K.material('capk'); for (const [y, rr] of [[.25, .074], [-.25, .134]]) for (let i = 0; i < 6; i++) { const a = -1.2 + i * .45, p = []; for (let j = 0; j <= 7; j++) { const x = .555 + j * .055, e = min(1, j / 1.6) * (j > 6 ? .75 : 1), b = a + .12 * sin(j * 1.7 + i * 2); p.push(new T.Vector3(x, y + (rr + .008) * e * sin(b) * (j ? 1 : .2), (rr + .008) * e * cos(b) * (j ? 1 : .2))); } H.add(K.mesh(lit(new T.TubeGeometry(new T.CatmullRomCurve3(p), 40, .0042, 7)), cm)); }
    /* blood cells follow the middle lines; their speed is flow / cross section */
    const line = sgn => new T.CatmullRomCurve3([[-.62, 0], [-.50, 0], [-.40, 0], [-.31, .015], [-.22, .065], [-.13, .165], [-.04, .235], [.06, .25], [.20, .25], [.36, .25], [.56, .25]].map(p => new T.Vector3(p[0], p[1] * sgn, 0))), CV = [line(1), line(-1)], NB = 150, rb = copies(s, H, 'blood', 'rbc', NB), rnd = K.rng(21), BL = Array.from({ length: NB }, () => { const a = rnd() * TAU, q = sqrt(rnd()); return { q, a, c: rnd(), r: rnd() * TAU, w: rnd() }; }), wt = x => smooth((x + .10) / .16) * (1 - smooth((x - .45) / .095));
    const table = (c, f, Qi, Qs) => { const n = 80, L = c.getLength(), S = [], T1 = [0]; let tt = 0; for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), main = p.x < -.30, e = lerp(1, f, wt(p.x)), rad = main ? .115 : lerp(.092, .075, smooth((p.x + .3) / .3)) * e; S.push([p.x, p.y, rad, e]); if (i) { const A = rad * rad, v = (main ? Qs : Qi) / A; tt += L / n / v; T1.push(tt); } } return { S, T1, tt, n }; };
    const r = base({ g, at: { main: no, mus: no, gut: no, ring: no, wall: no }, own: { init() { }, end: () => T0 + 7, draw(t) { const P = r.P, key = P.a + '|' + P.b, u = max(0, t - T0), e = smooth(u / 1.2); if (r.k !== key) { r.k = key; const z = LAB.flow(P); r.tb = [table(CV[0], P.a / 100, z.m, z.sum), table(CV[1], P.b / 100, z.g, z.sum)]; const w0 = z.m * r.tb[0].tt, w1 = z.g * r.tb[1].tt; r.n0 = round(NB * w0 / (w0 + w1)); } const fa = lerp(1, P.a / 100, e), fb = lerp(1, P.b / 100, e); U.uM.value = fa; U.uG.value = fb;
      for (let k = 0; k < 2; k++) for (let i = 0; i < NR; i++) { const x = -.045 + i * .033, f = k ? fb : fa, w = lerp(1, f, wt(x)), thick = lerp(1, clamp(1.35 / f - .35, .7, 1.7), wt(x)); ho.set(k * NR + i, mat(x, k ? -.25 : .25, 0, 0, 0, 0, thick, w, w)); } ho.done();
      BL.forEach((b, i) => { const k = i < r.n0 ? 0 : 1, B = r.tb[k], tt = (b.w * B.tt + u * .0042) % B.tt; let lo = 0, hi = B.n; while (hi - lo > 1) { const m = (lo + hi) >> 1; B.T1[m] > tt ? hi = m : lo = m; } const v = (tt - B.T1[lo]) / (B.T1[hi] - B.T1[lo] || 1), a = B.S[lo], c = B.S[hi], x = lerp(a[0], c[0], v), y = lerp(a[1], c[1], v), rad = lerp(a[2], c[2], v) - .027, e0 = lerp(a[3], c[3], v), real = rad * (e0 ? lerp(1, e0, e) / e0 : 1); const side = lerp(k ? -abs(cos(b.a)) : abs(cos(b.a)), cos(b.a), smooth((x + .30) / .3)); rb.set(i, mat(x, y + max(0, real) * b.q * (x < -.30 ? side : cos(b.a)), max(0, real) * b.q * sin(b.a) * .8 - .005, b.r + u * (.6 + b.c), b.r * 2 + u * .7, 0, .050)); }); rb.done();
      const o = -.44; r.at.main = [X + o - .52, Y + .11, .05]; r.at.mus = [X + o + .78, Y + .34, .05]; r.at.gut = [X + o + .80, Y - .40, .05]; r.at.ring = [X + o + .10, Y + .25 + .105 * fa, 0]; r.at.lin = [X + o + .24, Y - .25 - .10 * fb, 0]; } } }); return r;
  };

  /* ---------- 4 skin and body heat ---------- */
  /* 1.8 m2 of skin without clothes: heat passes fat and skin (0.19 and 0.45 W/mK) next to the blood, then the air layer (7.9 W/m2K). The resting body makes 100 W. */
  LAB.heat = P => { const Ut = 1 / (P.d / 1000 / .19 + .002 / .45) + (P.v === 'wide' ? 60 : 5), U = 1 / (1 / Ut + 1 / 7.9), sw = ({ off: 0, little: .1, on: .3 })[P.w] * 2.43e6 / 3600, C = 70 * 3470; let T1 = 37; const L = [T1]; for (let i = 0; i < 60; i++) { T1 += (100 - 1.8 * U * (T1 - P.t) - sw) * 60 / C; L.push(T1); } const dry = 1.8 * U * (37 - P.t); return { dry, sw, loss: dry + sw, L, end: T1, U }; };
  R.warm = (s, X) => {
    const g = group(s, X), H = new T.Group(), mb = .30; H.position.set(-.52, 0, 0); g.add(H); const mu = K.part('skin', 'musc'); mu.position.y = mb + .018; H.add(mu); const fa = K.part('skin', 'fat'); H.add(fa); const top = new T.Group(); H.add(top); for (const n of ['epi', 'derm', 'hair', 'gland']) top.add(K.part('skin', n)); for (const x of [-.34, .34]) for (const z of [-.13, .13]) post(H, x, mb - .08, z, .9); const U = { uW: { value: 0 } }; top.add(bent(s, 'skin', 'vessel', 'inf', U, 'transformed+=normal*uW;', null, ['artk', 'veink']));
    const TH = [.22, .56].map((x, i) => { const q = new T.Group(); q.position.set(x, 0, .02); g.add(q); const c = K.part('skin', 'tcol'); q.add(K.part('skin', 'thermo'), K.part('skin', 'tbulb'), c, K.part('skin', 'tglass')); c.position.y = .19; return c; });
    const rnd = K.rng(6), NH = 70, hm = lamp(s, 0xff6a1a, .85), hd = many(s, H, sph(.0105, 10, 8), hm, NH), HP = Array.from({ length: NH }, () => ({ x: (rnd() - .5) * .88, z: (rnd() - .5) * .42, w: rnd(), a: rnd() * TAU })), ND = 90, dg = new T.SphereGeometry(1, 16, 8, 0, TAU, 0, PI / 2); dg.scale(1, .55, 1); const dr = many(s, top, lit(dg), K.material('drop'), ND), DP = Array.from({ length: ND }, () => [(rnd() - .5) * .88, (rnd() - .5) * .40, .008 + .010 * rnd(), rnd()]); dr.o.renderOrder = 7; const NV = 40, vp = many(s, H, sph(.0065, 8, 6), lamp(s, 0x3aa0e0, .55), NV), RB = 46, rb = copies(s, top, 'blood', 'rbc', RB);
    const r = base({ g, at: { air: no, body: no, fat: no, ves: no, gl: no, heat: no, sweat: no, mus: no }, own: { init() { }, end: () => T0 + 6.5, draw(t) { const P = r.P, q = LAB.heat(P), u = clamp((t - T0) / 6, 0, 1), i = u * 60, i0 = min(59, floor(i)); r.T = lerp(q.L[i0], q.L[i0 + 1], i - i0); r.min = u * 60; const h = lerp(.055, .30, (P.d - 2) / 28), on = smooth((t - T0) / .8); r.q = q; fa.position.y = mb; fa.scale.y = h / .30; const Yt = mb + h + .36; top.position.y = Yt; U.uW.value = lerp(.0008, P.v === 'wide' ? .0062 : -.0028, on); TH[0].scale.y = .03 + P.t * .012; TH[1].scale.y = clamp(.03 + (r.T - 32) * .06, .01, .66);
      const n = clamp(round(abs(q.dry) / 7), 0, NH), gain = q.dry < 0; HP.forEach((p, j) => { if (j >= n || t <= T0) { hd.set(j); return; } let w = (p.w + (t - T0) * .32) % 1; if (w > (t - T0) * .32 + .02 && t - T0 < 3) { hd.set(j); return; } if (gain) w = 1 - w; const y = Yt - .30 + w * .66; hd.put(j, p.x + .015 * sin(t * 2 + p.a) + .03 * sin(w * 5 + p.a), y, w < .46 ? .236 : lerp(.236, p.z, smooth((w - .46) / .2)), smooth(w * 8) * smooth((1 - w) * 5)); }); hd.done(); const sw = P.w !== 'off', am = P.w === 'on' ? 1 : .6; dr.o.visible = sw; DP.forEach((d, j) => { const c = (d[3] + t * .16) % 1, k = sw && (am === 1 || j % 2) ? am * d[2] * smooth(c * 3) * (1 - smooth((c - .75) * 4)) * on : 0; dr.set(j, mat(d[0], .002, d[1], 0, 0, 0, max(1e-4, k))); }); dr.done(); for (let j = 0; j < NV; j++) { const d = DP[j], w = (d[3] + t * .45) % 1; vp.put(j, d[0] + .03 * sin(w * 6 + j), Yt + .02 + w * .30, d[1], sw && (am === 1 || j % 3 === 0) && t > T0 ? (1 - w) * smooth(w * 9) * on : 0); } vp.done();
      const sp = P.v === 'wide' ? .34 : .06; for (let j = 0; j < RB; j++) { const w = (j / RB + max(0, t - T0) * sp * .35) % 1, k = P.v === 'wide' ? 1 : .55; rb.set(j, mat(-.46 + .92 * w, -.335 + .003 * sin(j * 3), .251, j, j * 2, 0, .015 * k)); } rb.done(); rb.L.forEach(c => { c.o.visible = false; });
      const o = X - .52; r.at.air = [X + .22, .90, .02]; r.at.body = [X + .56, .90, .02]; r.at.fat = [o - .40, mb + h * .5, .24]; r.at.ves = [o - .28, Yt - .20, .25]; r.at.gl = [o + .17, Yt - .235, .26]; r.at.heat = t > T0 + .5 && n > 3 ? [o + .10, Yt + .22, .05] : no; r.at.sweat = sw ? [o + .36, Yt + .01, .20] : no; r.at.mus = [o + .40, mb - .03, .24]; } } }); return r;
  };

  /* ---------- 5 healing ---------- */
  LAB.healing = P => { const close = P.mm / 2 / .3, S = [[0, 0], [7, 3], [14, 10], [21, 20], [90, 80]], st = d => { if (P.w === 'plate') return 0; if (P.w === 'fibre') d = min(d, 5); for (let i = 1; i < S.length; i++) if (d <= S[i][0]) return lerp(S[i - 1][1], S[i][1], (d - S[i - 1][0]) / (S[i][0] - S[i - 1][0])); return 80; }; return { close, st }; };
  R.heal = (s, X) => {
    const g = group(s, X), H = new T.Group(), Y = .96; H.position.set(-.36, Y, 0); g.add(H); const L = K.part('cut', 'L'), Rr = K.part('cut', 'R'); H.add(L, Rr); for (const x of [-.42, .42]) for (const z of [-.13, .13]) post(g, -.36 + x, Y - .54, z, .9); const base0 = block(1.40, .012, .47, K.material('white')); base0.position.set(-.36, Y - .546, 0); g.add(base0); const pv = (n, y, m) => { const q = new T.Group(), p = K.part('cut', n, m); p.position.y = -y; q.position.y = y; q.add(p); H.add(q); return q; }; const cm = own(s, 'clotm'), c0 = cm.color.clone(), liq = new T.Color(0xb80f18), clot = pv('clot', -.52, { clotm: cm }), gran = pv('gran', -.52), scab = pv('scab', -.03), net = pv('net', -.52);
    const NX = 9, NZ = 9, NL = 3, nc = copies(s, H, 'cut', 'ncell', NX * NZ * NL * 2); nc.L.forEach(q => { q.o.castShadow = q.o.receiveShadow = true; }); const fb = copies(s, H, 'cut', 'fib', 12), pt = copies(s, H, 'blood', 'plate', 26), rb = copies(s, H, 'blood', 'rbc', 40), wb = copies(s, H, 'blood', 'wbc', 3), wn = copies(s, H, 'blood', 'wnuc', 3), NG = 12, ge = many(s, H, lit(new T.SphereGeometry(.011, 14, 10).scale(1.6, 1, 1)), K.material('germm'), NG, true), rnd = K.rng(14), J = Array.from({ length: 60 }, () => [rnd() - .5, rnd(), rnd() - .5, rnd() * TAU]); const puddle = many(s, H, sph(.016, 12, 9), K.material('artk'), 14);
    const r = base({ g, at: { new: no, clot: no, scab: no, fib: no, germ: no, wbc: no, gap: no, gran: no }, own: { init() { }, end: () => T0 + (r.P.w === 'plate' ? 4 : 9), draw(t) { const P = r.P, z = LAB.healing(P), u = max(0, t - T0), A = 2.2, noP = P.w === 'plate', mins = min(10, u / A * 10), d = noP ? 0 : u > A ? min(21, (u - A) / 6.6 * 21) : 0; r.mins = mins; r.d = d; r.early = noP || u <= A; const G = .045 * P.mm + .018, fr = .245; L.position.x = -G / 2; Rr.position.x = G / 2; r.st = z.st(d); const fill = smooth(min(1, u / 1.5)), hard = noP ? 0 : smooth((u - .9) / 1.2), fibre = P.w !== 'fibre', gr = fibre ? smooth((d - 1.5) / 10) : .30 * smooth((d - 1.5) / 6), diss = smooth((d - 2.5) / 10), sag = fibre ? 0 : .17 * smooth((d - 4) / 8); r.gr = gr;
      cm.color.copy(liq).lerp(c0, hard); clot.visible = fill > .01 && !(gr > .985); const ch = noP ? fill * (.94 + .06 * sin(u * 5)) : fill * (1 - .05 * diss - sag * 1.6); clot.scale.set(G + .012, max(.01, ch), .995); gran.visible = gr > .01; gran.scale.set(G + .014, max(.01, gr), 1); net.visible = hard > .05 && gr < .97; net.scale.set(G, max(.01, ch * .97), hard); const closed = P.w !== 'skin' && d >= z.close, e = P.w === 'skin' ? 0 : min(G / 2, G / 2 * d / z.close); r.closed = closed; const sc = smooth((d - .3) / 1.2) * (noP ? 0 : 1), off = closed ? smooth((d - z.close - 1) / 2) : 0; scab.visible = sc > .01 && off < .99; scab.position.set(off * .10, -.03 + .012 + off * .22 - sag * .8 * (1 - off), .0); scab.rotation.z = -off * .5; scab.scale.set((G + .03) * (1 - .2 * off), sc, 1 - off * .5);
      let k = 0; for (const m of [-1, 1]) for (let l = 0; l < NL; l++) for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++, k++) { const w = .040, x0 = G / 2 - (i + .5 + (l % 2) * .4) * w * .8, f = clamp((e - (G / 2 - x0) + .02) / .02, 0, 1); if (x0 < -.002 || f <= 0 || d <= 0) { nc.set(k); continue; } const dip = sag * (1 - pow(2 * x0 / G, 2)); nc.set(k, mat(m * x0, -.018 - l * .026 - dip, -.206 + j * .0515 + (i % 2) * .008, 0, 0, 0, w * f, .044 * f, .060 * f)); } nc.done();
      const bleed = noP ? 1 : 1 - hard; for (let i = 0; i < 40; i++) { const q = J[i], w = (q[1] + u * .5) % 1, m = i % 2 ? 1 : -1, on = u > 0 && bleed > .15 && fill > .2; rb.set(i, on ? mat(m * lerp(G / 2 + .10 * (1 - w), q[0] * G * .8, smooth(w * 2.2)), lerp(-.30, -.50 + .46 * ch * q[1] + .02, smooth((w - .2) * 1.3)), fr + .006, q[3] + u * 2, q[3], 0, .030) : null); } rb.done(); for (let i = 0; i < 26; i++) { const q = J[i + 20], f = noP ? 0 : smooth((u - .5 - q[1] * .7) / .3) * (1 - smooth((d - 2) / 3)); pt.set(i, f > .01 ? mat(q[0] * G * .9, -.48 + .45 * J[i][1], fr + .008, q[3], q[3], 0, .024 * f) : null); } pt.done();
      for (let i = 0; i < 14; i++) { const w = (i / 14 + u * .4) % 1; if (!noP || u < .9) { puddle.set(i); continue; } const x = (i % 2 ? 1 : -1) * (G / 2 + .02 + .05 * J[i][1]), y = w < .12 ? 0 : -(w - .12) * .62; puddle.set(i, mat(lerp(0, x, min(1, w / .1)), .012 + y, w < .06 ? .20 : .247, 0, 0, 0, 1, w > .12 ? 1.5 : .8, .8)); } puddle.done();
      const eat = i => noP ? 1e9 : .7 + i * .28; let gl = 0; const W = [0, 1, 2].map(i => { const f = smooth((d - .15 - i * .15) / .5) * (1 - smooth((d - 6) / 2)); let tx = J[i][0] * G * .5, ty = -.10 - .10 * i; for (let j = i; j < NG; j += 3) if (d < eat(j)) { tx = J[j + 5][0] * G * .7; ty = -.05 - .22 * J[j + 5][1]; const pv0 = j >= 3 ? [J[j + 2][0] * G * .7, -.05 - .22 * J[j + 2][1]] : [G / 2, -.30], v = smooth(1 - (eat(j) - d) / (j >= 3 ? .84 : .7)); tx = lerp(pv0[0], tx, v); ty = lerp(pv0[1], ty, v); break; } if (f > .01) { const m = mat(tx, ty, fr + .022, u, u * .4, 0, .062 * f); wb.set(i, m); wn.set(i, m); } else { wb.set(i); wn.set(i); } return [tx, ty, f]; }); wb.done(); wn.done(); r.germs = 0; for (let j = 0; j < NG; j++) { const q = J[j + 5], f = smooth((u - .25 - .05 * j) / .4) * (d < eat(j) ? 1 : 0); if (f > .01) { gl = j; r.germs++; } ge.set(j, f > .01 ? mat(q[0] * G * .7, lerp(.25, -.05 - .22 * q[1], f), fr + .014, 0, 0, q[3] + .5 * sin(u * 3 + j), 1) : null); } ge.done();
      for (let i = 0; i < 12; i++) { const q = J[i + 30], f = fibre ? smooth((d - 1.6 - i * .35) / .8) : 0, m = i % 2 ? 1 : -1; fb.set(i, f > .01 ? mat(lerp(m * (G / 2 + .10), q[0] * G * .75, f), -.47 + .36 * (i + .5) / 12, fr + .003, 0, 0, .3 * sin(q[3] + d * .4), .085 * f) : null); } fb.done();
      const o = X - .36; r.at.gap = [o, Y + .02, .1]; r.at.new = e > .03 ? [o - G / 2 + e * .5, Y - .03, .24] : no; r.at.clot = hard > .5 && gr < .5 ? [o + G * .2, Y - .42, .25] : no; r.at.scab = scab.visible && off < .1 && sc > .6 ? [o + G * .2, Y + .02, .12] : no; r.at.gran = gr > .5 ? [o + G * .1, Y - .36, .25] : no; r.at.wbc = W[0][2] > .5 ? [o + W[0][0], Y + W[0][1], .30] : no; r.at.germ = r.germs && u > .6 && W[0][2] < .5 ? [o + J[5][0] * G * .7, Y - .05 - .22 * J[5][1], .26] : no; r.at.ves = [o - G / 2 - .30, Y - .30, .25]; } } }); return r;
  };
})();
/* ===== tabs ===== */
(function () {
  const LAB = window.LAB, F = LAB.fmt, vec = f => v => v.set(...f()), T0 = LAB.T0, C = LAB.C, { min, max, round, floor } = Math, OK = '#7fe0a0', D = [1.24, -.98, -.36], no = [0, -9, 0];
  const manual = () => LAB.app.mode === 'manual', opt = (v, label) => ({ v, label }), wipe = o => { for (const k in o) delete o[k]; }, last = (got, n, none) => { const q = Object.values(got).slice(-n); return q.length ? q : [none]; }, eq = s => s.done ? 'equation rest' : 'equation', cap = q => q[0].toUpperCase() + q.slice(1);

  /* ---------- 1 ---------- */
  const LW = { all: 'All work', nerve: 'No nerve signal', ten: 'Torn tendon', cart: 'Worn cartilage' }, N0 = v => { const q = String(round(v / 10) * 10); return (q.length > 3 ? q.slice(0, -3) + ' ' + q.slice(-3) : q) + ' N'; };
  LAB.tabs.push({
    nav: 'Moving', title: 'Which tissues lift your heel?', startLabel: 'Lift the heel', again: 'Lift it again', hold: 1.4, table: true, tableTitle: 'Your measurements',
    explain: 'This leg stands on the ball of its foot. Choose the body mass, then switch off one tissue and see what the team can still do.',
    params: [{ key: 'w', type: 'choice', label: 'The team', def: 'all', options: Object.keys(LW).map(k => opt(k, LW[k])) }, { key: 'm', type: 'range', label: 'Mass of the body', min: 40, max: 100, step: 10, def: 60, unit: 'kg', dec: 0 }, { key: 'n', type: 'choice', label: 'Stand on', def: 1, options: [opt(1, 'One foot'), opt(2, 'Both feet')] }],
    reads: [{ k: 'f', label: 'Pull of the calf muscle', c: 'teal' }, { k: 'w', label: 'Force under the foot', c: 'cyan' }, { k: 'j', label: 'Force in the ankle', c: 'amber' }, { k: 'h', label: 'Heel', c: 'net' }],
    steps: ['Lift the heel with 60 kg on one foot. Read the three forces.', 'How many times bigger is the pull of the muscle than the force under the foot?', 'Use both feet. What happens to the forces?', 'Switch off the nerve, then the tendon. Why does the heel stay down in both cases?', 'Take away the cartilage. The heel still rises. What is wrong now?'],
    remember: ['A movement needs a team: nerve, muscle, tendon, bone and cartilage.', 'The nerve gives the order, the muscle pulls, the tendon passes the pull on to the bone.', 'The foot is a lever. The muscle pulls close to the ankle, so it must pull harder than the weight.'],
    auto: [{ set: { w: 'all', m: 60, n: 1 }, say: 'Nerve, muscle, tendon and bone lift the heel.' }, { set: { w: 'nerve', m: 60, n: 1 }, say: 'Without a signal the muscle does nothing.' }, { set: { w: 'ten', m: 60, n: 1 }, say: 'The muscle pulls, but the rope is torn.' }, { set: { w: 'cart', m: 60, n: 1 }, say: 'Without cartilage bone rubs on bone.' }],
    note: 'Calculated for a foot with 5 cm from ankle to tendon and 12 cm from ankle to ball. The weight of the foot and other muscles are left out. The plates stand for the body, the rods keep them upright. Skin and fat are open at the front.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.stand(s, 0), mon = s.display(...D), got = {}, q = () => LAB.lever(s.P), run = () => s.t > T0 + 1.7;
      Object.assign(s, { cam: { target: [.08, .78, 0], dir: [.02, .15, 1], w: 3.0, h: 1.86, wNarrow: 1.95, tNarrow: [-.22, .80, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) { const k = s.P.w + s.P.m + s.P.n; delete got[k]; got[k] = [LW[s.P.w], s.P.m + ' kg, ' + (s.P.n === 1 ? '1 foot' : '2 feet'), N0(q().F), q().can ? 'up' : 'down']; } },
        sync() { r.draw(s.t); const z = q(); LAB.board(mon, [s.P.w, s.P.m, s.P.n, round(r.F / 20), run()].join('|'), { title: 'The foot as a lever', rows: [['Muscle, 5 cm from ankle', N0(r.F), C.P], ['Ground, 12 cm from ankle', N0(z.W), C.K], ['Ankle carries', N0(r.J), C.H]], foot: !run() ? 'getting ready' : z.can ? s.P.w === 'cart' ? 'UP, BUT BONES RUB' : 'HEEL UP' : 'HEEL STAYS DOWN', px: 40, big: 40 }); },
        read() { const z = q(); return { r: { f: N0(r.F || 0), w: N0(z.W), j: N0(r.J || 0), h: r.up > .05 ? 'lifted' : 'on the ground' }, table: { head: ['Team', 'Load', { t: 'Muscle', c: 'teal' }, { t: 'Heel', c: 'net' }], rows: last(got, 6, ['–', '–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'Ready', 'Five tissues work here: nerve, muscle, tendon, bone and cartilage.'] : !run() ? ['equation', s.P.w === 'nerve' ? 'No signal comes' : 'The signal runs to the muscle', 'Watch the yellow nerve.'] : { all: [eq(s), 'The heel goes up', 'The muscle pulls 2.4 times as hard as the ground pushes, because it pulls 5 cm from the ankle and the ground pushes at 12 cm.'], nerve: ['equation', 'The heel stays down', 'The muscle is healthy, but nobody tells it to pull. Nervous tissue and muscular tissue need each other.'], ten: ['equation', 'The heel stays down', 'The muscle shortens and pulls only itself up. Without the tendon its pull does not reach the heel bone.'], cart: ['equation', 'Up, but it hurts', 'The smooth cushion in the ankle is gone. ' + N0(z.J) + ' press bone on bone.'] }[s.P.w] }; },
        labels: [{ cls: 'amber', pr: 9, text: () => s.P.w === 'nerve' ? 'Muscle, no order' : 'Calf muscle', at: vec(() => r.at.mus), lift: 26 }, { cls: 'gold', pr: 6, text: () => s.P.w === 'ten' ? 'Torn tendon' : 'Tendon', at: vec(() => r.at.ten), lift: 14 }, { cls: 'cyan', pr: 7, text: () => s.P.w === 'cart' ? 'No cartilage' : 'Cartilage', at: vec(() => r.at.ank), lift: 4 }, { cls: 'net', pr: 5, text: () => s.P.m + ' kg on ' + (s.P.n === 1 ? 'one foot' : 'two feet'), at: vec(() => r.at.load), lift: 8 }, { cls: 'gold', pr: 6, text: 'Nerve', at: vec(() => r.at.nerve), lift: 20 }, { cls: 'teal', pr: 8, text: () => r.F > 20 ? 'Muscle ' + N0(r.F) : '', at: vec(() => r.at.lF), lift: 6 }, { cls: 'cyan', pr: 8, text: () => s.t > T0 ? 'Ground ' + N0(q().W) : '', at: vec(() => r.at.lW), lift: -20 }, { cls: 'amber', pr: 8, text: () => s.t > T0 ? 'Ankle ' + N0(r.J) : '', at: vec(() => r.at.lJ), lift: 6 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 2 ---------- */
  const GW = { all: 'All work', flat: 'Flat lining', rest: 'Muscle rests', still: 'Blood stands still' }, pc = v => round(v * 100) + ' %';
  LAB.tabs.push({
    nav: 'Taking in food', title: 'How does food get into your blood?', startLabel: 'Send food through', again: 'Send food again', hold: 1.4, table: true, tableTitle: 'Your measurements',
    explain: 'On the left is an open piece of the small intestine, on the right a view of its lining, much enlarged. Three tissues take in the food together.',
    params: [{ key: 'w', type: 'choice', label: 'The team', def: 'all', options: Object.keys(GW).map(k => opt(k, GW[k])) }, { key: 'h', type: 'range', label: 'Time in the gut', min: 1, max: 6, step: 1, def: 3, unit: 'h', dec: 0 }],
    reads: [{ k: 'x', label: 'Food in the blood', c: 'teal' }, { k: 't', label: 'Time', c: 'net' }, { k: 'a', label: 'Surface compared with a flat lining', c: 'cyan' }, { k: 'm', label: 'Food moves', c: 'amber' }],
    steps: ['Send food through a healthy gut. How much reaches the blood in 3 hours?', 'Use a flat lining. The cells are the same, so what is different?', 'Let the muscle rest, then stop the blood. Name the job of each tissue.', 'How many hours would a flat lining need to take in half of the food? Try it.', 'Follow one yellow dot on the right. Which tissues does it pass?'],
    remember: ['Epithelial tissue takes the food in. Its villi give it a large surface.', 'Smooth muscle mixes the food and pushes it on. You cannot control it by will.', 'Blood, a connective tissue, carries the food away to all parts of the body.'],
    auto: [{ set: { w: 'all', h: 3 }, say: 'Villi, muscle and blood work together.' }, { set: { w: 'flat', h: 3 }, say: 'A flat lining has far less surface.' }, { set: { w: 'rest', h: 3 }, say: 'Without muscle the food is not mixed or moved.' }, { set: { w: 'still', h: 3 }, say: 'If blood does not flow, the food is not carried away.' }],
    note: 'A simple model: the healthy gut takes in 63 % of the remaining food each hour. Villi make the surface about 6.5 times larger. The values for resting muscle (20 %) and standing blood (5 %) are assumptions. The yellow dots stand for tiny food particles such as sugar. Real villi are only about 1 mm high.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.gutwork(s, 0), mon = s.display(...D), got = {}, q = () => LAB.uptake(s.P), mv = () => s.P.w !== 'rest';
      Object.assign(s, { cam: { target: [.08, .72, 0], dir: [.02, .20, 1], w: 3.0, h: 1.72, wNarrow: 2.0, tNarrow: [-.10, .74, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) { const k = s.P.w + s.P.h; delete got[k]; got[k] = [GW[s.P.w], s.P.h + ' h', pc(q().x)]; } },
        sync() { r.draw(s.t); LAB.board(mon, [s.P.w, s.P.h, round(r.x * 100), round(r.h * 10)].join('|'), { title: 'Food taken in', rows: [['Time', F(r.h, 1) + ' h', C.K], ['Still in the gut', pc(1 - r.x), C.E], ['In the blood', pc(r.x), C.P]], foot: { all: 'large surface, good mixing', flat: 'small surface', rest: 'no mixing', still: 'nothing is carried away' }[s.P.w], px: 38 }); },
        read: () => ({ r: { x: pc(r.x || 0), t: F(r.h || 0, 1) + ' h', a: s.P.w === 'flat' ? '1 times' : '6.5 times', m: mv() ? 'yes, in waves' : 'no' }, table: { head: ['Team', 'Time', { t: 'In the blood', c: 'teal' }], rows: last(got, 7, ['–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'What do you expect?', 'Three tissues work here: lining, muscle and blood.'] : { all: [eq(s), pc(r.x) + ' of the food is in the blood', 'Rings of muscle squeeze the tube and push the food on. The villi touch it on all sides.'], flat: [eq(s), 'Only ' + pc(r.x) + ' in the blood', 'The same cells, but far fewer of them touch the food. The villi make the surface 6.5 times larger.'], rest: [eq(s), 'Only ' + pc(r.x) + ' in the blood', 'The food lies still. Only the part next to the wall can be taken in.'], still: [eq(s), 'Only ' + pc(r.x) + ' in the blood', 'The particles collect behind the lining. Soon there are as many inside as outside, and hardly any more can enter.'] }[s.P.w] }),
        labels: [{ cls: 'amber', pr: 8, text: () => mv() ? 'Muscle squeezes' : 'Muscle rests', at: vec(() => r.at.mus), lift: 30 }, { cls: 'gold', pr: 6, text: 'Food', at: vec(() => r.at.food), lift: 18 }, { cls: 'teal', pr: 6, text: () => s.P.w === 'flat' ? 'Lining without villi' : 'Lining with villi', at: vec(() => r.at.lin), lift: -56 }, { cls: 'cyan', pr: 9, text: () => s.P.w === 'flat' ? 'Flat lining' : 'One villus', at: vec(() => r.at.vil), lift: 14 }, { cls: 'amber', pr: 7, text: 'Blood vessel', at: vec(() => r.at.cap), lift: () => 0 }] }); s.labels[4].lift = -44;
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  const ND = { rest: 'Resting', run: 'Running', meal: 'After a meal' }, L1 = v => F(v, 1) + ' L/min';
  LAB.tabs.push({
    nav: 'Steering blood', title: 'Who gets more blood?', startLabel: 'Let the blood flow', again: 'Let it flow again', hold: 1.2, table: true, tableTitle: 'Your measurements',
    explain: 'One blood vessel divides: up to the leg muscles, down to the gut. Smooth muscle around each branch makes it wide or narrow. Send enough blood to the organ that needs it.',
    params: [{ key: 'j', type: 'choice', label: 'What is the body doing?', def: 'rest', options: Object.keys(ND).map(k => opt(k, ND[k])) }, { key: 'a', type: 'range', label: 'Width of the branch to the leg muscles', min: 60, max: 150, step: 10, def: 100, unit: '%', dec: 0 }, { key: 'b', type: 'range', label: 'Width of the branch to the gut', min: 60, max: 150, step: 10, def: 100, unit: '%', dec: 0 }],
    reads: [{ k: 'm', label: 'Flow to the leg muscles', c: 'amber' }, { k: 'g', label: 'Flow to the gut', c: 'net' }, { k: 'nm', label: 'Leg muscles need', c: 'cyan' }, { k: 'ng', label: 'Gut needs', c: 'cyan' }],
    steps: ['Start at rest with both branches at 100 %. Read the flow.', 'Choose Running. Make the branch to the leg muscles wider until they get enough.', 'How much more blood flows when the branch is 140 % wide? Is it 1.4 times?', 'Make the branch to the gut narrower while running. Why does this help the heart?', 'Choose After a meal and steer the blood to the gut.'],
    remember: ['Smooth muscle in the wall makes a blood vessel wide or narrow.', 'A small change of width changes the flow a lot: twice as wide means 16 times the flow.', 'Nerves and substances in the blood tell the smooth muscle what to do. You do not notice it.'],
    auto: [{ set: { j: 'rest', a: 100, b: 100 }, say: 'At rest both organs get enough blood.' }, { set: { j: 'run', a: 140, b: 80 }, say: 'Running: the way to the leg muscles is wide.' }, { set: { j: 'meal', a: 100, b: 120 }, say: 'After a meal the gut gets more.' }, { set: { j: 'run', a: 60, b: 100 }, say: 'Too narrow: the leg muscles do not get enough.' }],
    note: 'Calculated for equal blood pressure: the flow grows with the fourth power of the width. Start values: 1.2 litres a minute for the muscles, 1.4 for the digestive organs. The needs are typical values. Really many small arteries do this job, not one. Blood cells are drawn too large, and the film is slowed down.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.steer(s, 0), mon = s.display(...D), got = {}, q = () => LAB.flow(s.P), need = () => LAB.NEED[s.P.j], okm = () => q().m >= need()[0] * .95, okg = () => q().g >= need()[1] * .95, lots = () => q().sum > need()[0] + need()[1] + 1.6, wd = v => v > 100 ? 'wide' : v < 100 ? 'narrow' : 'normal';
      Object.assign(s, { cam: { target: [.08, .72, 0], dir: [.02, .15, 1], w: 3.0, h: 1.72, wNarrow: 2.0, tNarrow: [-.24, .74, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) { const k = s.P.j + s.P.a + s.P.b; delete got[k]; got[k] = [ND[s.P.j], s.P.a + ' / ' + s.P.b + ' %', F(q().m, 1) + ' / ' + F(q().g, 1), okm() && okg() ? 'yes' : 'no']; } },
        sync() { r.draw(s.t); const z = q(); LAB.board(mon, [s.P.j, s.P.a, s.P.b].join('|'), { title: ND[s.P.j] + ': flow and need', rows: [['Leg muscles', F(z.m, 1) + ' of ' + L1(need()[0]), okm() ? C.P : C.H], ['Gut', F(z.g, 1) + ' of ' + L1(need()[1]), okg() ? C.P : C.H], ['Both together', L1(z.sum), C.E]], foot: okm() && okg() ? lots() ? 'MORE THAN NEEDED' : 'BOTH GET ENOUGH' : 'NOT ENOUGH', px: 40, big: 38 }); },
        read() { const z = q(); return { r: { m: L1(z.m), g: L1(z.g), nm: L1(need()[0]), ng: L1(need()[1]) }, table: { head: ['Body', 'Widths', { t: 'Flow L/min', c: 'amber' }, { t: 'Enough?', c: 'teal' }], rows: last(got, 6, ['–', '–', '–', '–']) }, verdict: !okm() ? ['equation', 'The leg muscles need more', 'Let the smooth muscle around the upper branch relax, so that the branch becomes wider.'] : !okg() ? ['equation', 'The gut needs more', 'Make the lower branch wider.'] : lots() ? ['equation', 'Enough, but it costs too much', 'The heart must pump ' + L1(z.sum) + ' through these two branches. Make a branch narrower where less is needed.'] : [eq(s), 'Both get enough', s.P.j === 'run' ? 'The blood goes where the work is done. The gut can wait.' : s.P.j === 'meal' ? 'Now the gut can send the food into the blood quickly.' : 'At rest the two organs need about the same amount.'] }; },
        labels: [{ cls: 'amber', pr: 6, text: 'Blood from the heart', at: vec(() => r.at.main), lift: 26 }, { cls: 'cyan', pr: 8, text: () => 'Smooth muscle, ' + wd(s.P.a), at: vec(() => r.at.ring), lift: 24 }, { cls: 'cyan', pr: 5, text: () => 'Smooth muscle, ' + wd(s.P.b), at: vec(() => r.at.lin), lift: -40 }, { cls: 'gold', pr: 7, text: 'Leg muscle', at: vec(() => r.at.mus), lift: 18 }, { cls: 'gold', pr: 7, text: 'Gut', at: vec(() => r.at.gut), lift: -30 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 4 ---------- */
  const wt = v => (v < 0 ? '−' : '') + F(Math.abs(v), 0) + ' W';
  LAB.tabs.push({
    nav: 'Keeping warm', title: 'How do you stay at 37 °C?', startLabel: 'Start one hour', again: 'One hour again', hold: 1.4, table: true, tableTitle: 'Your measurements',
    explain: 'A resting body makes about 100 W of heat. It must lose just as much, not more and not less. Change the skin and keep the body at 37 °C.',
    params: [{ key: 't', type: 'range', label: 'Air temperature', min: 0, max: 45, step: 1, def: 28, unit: '°C', dec: 0 }, { key: 'd', type: 'range', label: 'Thickness of the fat', min: 2, max: 30, step: 2, def: 10, unit: 'mm', dec: 0 }, { key: 'v', type: 'choice', label: 'Blood vessels in the skin', def: 'narrow', options: [opt('narrow', 'Narrow'), opt('wide', 'Wide')] }, { key: 'w', type: 'choice', label: 'Sweat', def: 'off', options: [opt('off', 'No sweat'), opt('little', 'A little'), opt('on', 'A lot')] }],
    reads: [{ k: 'b', label: 'Body after this time', c: 'amber' }, { k: 'l', label: 'Heat lost', c: 'cyan' }, { k: 'p', label: 'Heat made by the body', c: 'net' }, { k: 's', label: 'Part taken by sweat', c: 'teal' }],
    steps: ['Start with 28 °C air. Is the heat lost about the same as the heat made?', 'Set the air to 10 °C. Which vessels are better, narrow or wide?', 'Make the fat thicker at 10 °C. How many watts does it save?', 'Set the air to 40 °C. Now heat flows into the body. What is the only thing that helps?', 'Find settings for 34 °C air that keep the body close to 37 °C.'],
    remember: ['Epithelial tissue covers the body and makes the sweat. Sweat takes heat away when it dries.', 'Fat, a connective tissue, keeps heat in.', 'Smooth muscle in the vessels steers warm blood to the skin or keeps it away. Nerves control all this.'],
    auto: [{ set: { t: 28, d: 10, v: 'narrow', w: 'off' }, say: 'At 28 °C heat made and heat lost are almost equal.' }, { set: { t: 10, d: 4, v: 'wide', w: 'off' }, say: 'Cold air, thin fat, wide vessels: the body cools.' }, { set: { t: 10, d: 30, v: 'narrow', w: 'off' }, say: 'Fat and narrow vessels save heat.' }, { set: { t: 40, d: 10, v: 'wide', w: 'off' }, say: 'Hot air: the body gets warmer.' }, { set: { t: 40, d: 10, v: 'wide', w: 'on' }, say: 'Sweat dries and takes heat away.' }],
    note: 'Calculated for 70 kg and 1.8 m² of skin at rest, without clothes, in still, dry air. Sweat: 0.1 or 0.3 litres an hour, all of it dries. The real body also shivers and sweats just as much as needed. The values for blood in the skin are estimates. The layers are not drawn to scale.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.warm(s, 0), mon = s.display(...D), got = {}, q = () => LAB.heat(s.P), far = () => q().end - 37;
      Object.assign(s, { cam: { target: [.08, .70, 0], dir: [.02, .24, 1], w: 3.0, h: 1.72, wNarrow: 1.95, tNarrow: [-.16, .74, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) { const k = JSON.stringify(s.P); delete got[k]; got[k] = [s.P.t + ' °C', s.P.d + ' mm', s.P.v + (s.P.w === 'off' ? '' : s.P.w === 'on' ? ', much sweat' : ', sweat'), F(q().end, 1) + ' °C']; } },
        sync() { r.draw(s.t); const z = q(); LAB.board(mon, [JSON.stringify(s.P), round(r.T * 20), round(r.min)].join('|'), { title: 'Heat balance after ' + round(r.min) + ' min', rows: [['Made by the body', '100 W', C.E], ['Lost to the air', wt(z.dry), C.K], ['Taken by sweat', wt(z.sw), C.P]], foot: 'body ' + F(r.T, 1) + ' °C', px: 46, big: 44 }); },
        read() { const z = q(), e = far(), txt = Math.abs(e) <= .3 ? [eq(s), 'Close to 37 °C', 'Heat made and heat lost are almost equal.'] : e < 0 ? ['equation', s.done ? 'Too cold: ' + F(z.end, 1) + ' °C' : 'The body cools down', s.P.w !== 'off' ? 'Sweat takes too much heat now. Use less of it.' : s.P.v === 'wide' ? 'Warm blood flows just under the skin and loses its heat to the air. Make the vessels narrow.' : 'The body loses more than it makes. More fat or clothes would help. A real body would start to shiver, so that its muscles make more heat.'] : ['equation', s.done ? 'Too hot: ' + F(z.end, 1) + ' °C' : 'The body gets warmer', z.dry < 0 ? 'The air is hotter than the body, so heat flows in.' + (s.P.w !== 'off' ? ' This amount of sweat is not enough.' : ' Only sweat can take heat away now.') : s.P.v === 'narrow' ? 'The heat cannot get out. Send more warm blood to the skin or let it sweat.' : 'The heat does not get out fast enough. Let the skin sweat more.']; return { r: { b: F(r.T || 37, 1) + ' °C', l: wt(z.loss), p: '100 W', s: wt(z.sw) }, table: { head: ['Air', { t: 'Fat', c: 'net' }, 'Vessels', { t: 'Body', c: 'amber' }], rows: last(got, 6, ['–', '–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'Ready', 'Will the body lose more or less than 100 W?'] : txt }; },
        labels: [{ cls: 'cyan', pr: 7, text: () => 'Air ' + s.P.t + ' °C', at: vec(() => r.at.air), lift: 8 }, { cls: 'amber', pr: 8, text: () => 'Body ' + F(r.T || 37, 1) + ' °C', at: vec(() => r.at.body), lift: 8 }, { cls: 'gold', pr: 6, text: 'Fat', at: vec(() => r.at.fat), lift: 0 }, { cls: 'amber', pr: 7, text: 'Blood vessels', at: vec(() => r.at.ves), lift: 60 }, { cls: 'cyan', pr: 5, text: 'Sweat gland', at: vec(() => r.at.gl), lift: 0 }, { cls: 'gold', pr: 8, text: () => q().dry < 0 ? 'Heat comes in' : 'Heat goes out', at: vec(() => r.at.heat), lift: 18 }, { cls: 'teal', pr: 7, text: 'Sweat dries', at: vec(() => r.at.sweat), lift: 34 }, { cls: 'net', pr: 4, text: 'Muscle, 37 °C', at: vec(() => r.at.mus), lift: -26 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  const HW = { none: 'Nothing', plate: 'Blood platelets', skin: 'New skin cells', fibre: 'Fibre-making cells' }, dy = v => F(v, 0) + (round(v) === 1 ? ' day' : ' days');
  LAB.tabs.push({
    nav: 'Healing a cut', title: 'How does your skin repair itself?', startLabel: 'Watch it heal', again: 'Watch again', hold: 1.6, table: true, tableTitle: 'Your measurements',
    explain: 'A cut goes through the skin into the fat. Watch the first 10 minutes and then three weeks in fast motion. Then take away one helper.',
    params: [{ key: 'w', type: 'choice', label: 'What is missing?', def: 'none', options: Object.keys(HW).map(k => opt(k, HW[k])) }, { key: 'mm', type: 'range', label: 'Width of the cut', min: 1, max: 6, step: 1, def: 3, unit: 'mm', dec: 0 }],
    reads: [{ k: 't', label: 'Time after the cut', c: 'net' }, { k: 'c', label: 'Skin closed after', c: 'cyan' }, { k: 'b', label: 'Bleeding', c: 'amber' }, { k: 's', label: 'Strength compared with healthy skin', c: 'teal' }],
    steps: ['Watch a 3 mm cut heal. Say what happens first, second and third.', 'Compare a cut of 1 mm with one of 6 mm. When is the skin closed?', 'Take away the platelets. What happens in the first 10 minutes?', 'Take away the new skin cells, then the fibre-making cells. What is missing each time?', 'After three weeks the scar is still weak. What would you tell a player who wants to start again?'],
    remember: ['Blood closes the cut with a clot. White blood cells eat the germs.', 'Epithelial tissue makes new skin cells, which move in from the edges.', 'Connective tissue fills the gap with new fibres. The scar becomes stronger over months.'],
    auto: [{ set: { w: 'none', mm: 3 }, say: 'Blood, epithelial and connective tissue heal the cut.' }, { set: { w: 'plate', mm: 3 }, say: 'Without platelets the bleeding does not stop.' }, { set: { w: 'skin', mm: 3 }, say: 'Without new skin cells the wound stays open.' }, { set: { w: 'fibre', mm: 3 }, say: 'Without new fibres the scar stays weak.' }],
    note: 'Simplified: the new skin grows 0.3 mm a day from each edge, a rough value that differs a lot between people and wounds. The strength of the scar (about 3 % after one week, 20 % after three) is a typical value. Cells are drawn much too large. A wide or deep cut needs a doctor.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.heal(s, 0), mon = s.display(...D), got = {}, z = () => LAB.healing(s.P), when = () => r.early ? F(r.mins || 0, 0) + ' min' : dy(r.d), shut = () => s.P.w === 'plate' || s.P.w === 'skin' ? 'not closed' : 'about ' + dy(Math.max(1, round(z().close))), bl = () => s.P.w === 'plate' ? 'does not stop' : r.early ? s.t <= T0 ? 'not yet' : r.mins < 8 ? 'yes' : 'stops' : 'stopped';
      Object.assign(s, { cam: { target: [.08, .72, 0], dir: [.02, .22, 1], w: 3.0, h: 1.72, wNarrow: 1.85, tNarrow: [-.34, .78, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) { const k = s.P.w + s.P.mm; delete got[k]; got[k] = [HW[s.P.w], s.P.mm + ' mm', shut(), F(z().st(21), 0) + ' %']; } },
        sync() { r.draw(s.t); LAB.board(mon, [s.P.w, s.P.mm, when(), r.closed, round(r.st), bl()].join('|'), { title: 'Time: ' + when(), rows: [['Bleeding', bl(), C.H], ['Skin', r.closed ? 'closed' : 'open', C.K], ['Strength', F(r.st, 0) + ' %', C.P]], foot: s.P.w === 'plate' ? 'still bleeding' : r.early ? 'blood makes a clot' : r.d < 3 ? 'germs are eaten' : s.P.w === 'skin' ? 'the wound stays open' : s.P.w === 'fibre' ? 'the scar stays weak' : r.d < 12 ? 'the gap is filled' : 'the scar gets stronger', px: 40 }); },
        read: () => ({ r: { t: when(), c: shut(), b: bl(), s: F(r.st || 0, 0) + ' %' }, table: { head: ['Missing', { t: 'Cut', c: 'net' }, { t: 'Closed', c: 'cyan' }, { t: 'Strength, day 21', c: 'teal' }], rows: last(got, 6, ['–', '–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'A fresh cut', 'Which tissue must act first?'] : s.P.w === 'plate' ? ['equation', 'The bleeding does not stop', 'Platelets stick together and start the clot. Without them blood keeps flowing and germs can enter. This needs help at once.'] : r.early ? ['equation', 'First: blood closes the gap', 'Platelets stick together. Thin threads catch blood cells and make a clot.'] : r.d < 2.5 ? ['equation', 'Second: cleaning', 'White blood cells come out of the vessels and eat germs.'] : s.P.w === 'skin' ? [eq(s), 'The wound stays open', 'Below, new fibres fill the gap. But the cover is missing, so germs can still get in under the scab.'] : s.P.w === 'fibre' ? [eq(s), r.closed ? 'Closed, but weak' : 'The gap is not filled', 'New skin cells cover the wound, but no strong fibres lie below them. The place sinks in and tears easily.'] : r.closed ? [eq(s), 'The skin is closed', 'The new fibres are still thin and not well ordered. The scar needs months to become strong.'] : ['equation', 'Third: new tissue grows', 'Skin cells move in from both edges. Below them, fibre-making cells fill the gap.'] }),
        labels: [{ cls: 'amber', pr: 6, text: 'Fresh cut', at: vec(() => s.t <= T0 + .3 ? r.at.gap : no), lift: 26 }, { cls: 'teal', pr: 8, text: 'New skin cells', at: vec(() => r.at.new), lift: 46 }, { cls: 'amber', pr: 7, text: () => 'Clot', at: vec(() => r.at.clot), lift: -40 }, { cls: 'net', pr: 6, text: 'Scab', at: vec(() => r.at.scab), lift: 20 }, { cls: 'gold', pr: 7, text: 'New fibres', at: vec(() => r.at.gran), lift: -52 }, { cls: 'cyan', pr: 9, text: 'White blood cell', at: vec(() => r.at.wbc), lift: -30 }, { cls: 'teal', pr: 8, text: 'Germs', at: vec(() => r.at.germ), lift: 60 }, { cls: 'amber', pr: 5, text: 'Blood vessel', at: vec(() => r.at.ves), lift: -40 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 ---------- */
  const won = new Set(), KEYS = [1, 2, 3, 4, 5], ABC = ['A', 'B', 'C'], MIS = {
    1: { n: 'Heel down', g: 'stand', P: { w: 'ten', m: 60, n: 1 }, q: 'The nerve works and the muscle shortens, but the heel stays down. What is broken?', o: ['The tendon', 'The cartilage', 'The skin'], ok: 0, why: 'The tendon passes the pull on to the heel bone. Torn, it moves nothing.', no: 'Follow the pull from the muscle down to the heel bone. Where does it end?' },
    2: { n: 'Hungry body', g: 'gutwork', P: { w: 'flat', h: 3 }, q: 'This gut takes in far too little food. What is missing?', o: ['Fat', 'Bone', 'Villi'], ok: 2, why: 'Villi make the surface of the lining about 6.5 times larger.', no: 'Look at the inside of the tube. How is it different from the first gut in tab 2?' },
    3: { n: 'Tired runner', g: 'steer', P: { j: 'run', a: 60, b: 100 }, q: 'The leg muscles get too little blood. What must the smooth muscle around the upper branch do?', o: ['Pull harder', 'Relax', 'Send a signal'], ok: 1, why: 'Relaxed smooth muscle lets the branch become wide. A little more width gives a lot more flow.', no: 'What happens to the branch when a ring of muscle pulls?' },
    4: { n: 'Hot day', g: 'warm', P: { t: 40, d: 10, v: 'wide', w: 'off' }, q: 'The air has 40 °C and the body gets warmer. Which tissue can help now?', o: ['Fat that keeps heat in', 'Cartilage in the joints', 'Epithelial tissue that makes sweat'], ok: 2, why: 'When the air is hotter than the body, only drying sweat still takes heat away.', no: 'Heat flows in from the air. What can still carry heat out?' },
    5: { n: 'Weak scar', g: 'heal', P: { w: 'fibre', mm: 3 }, q: 'This wound closes, but it sinks in and stays weak. Which tissue did not do its job?', o: ['Nervous tissue', 'Connective tissue', 'Epithelial tissue'], ok: 1, why: 'Connective tissue should fill the gap with strong fibres. The cover alone is not enough.', no: 'The cover is there. What should lie below it?' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'Which tissue is missing in the team?', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems about tissues at work. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['No tissue works alone. Every job of the body needs several tissues.', 'If one tissue fails, the whole team fails, even if the others are healthy.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'Why does the heel stay down?', 'What is missing in this gut?', 'How can the leg muscles get more blood?', 'What helps on a hot day?', 'Why is this scar weak?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5.',
    build() {
      const s = LAB.stage(), mon = s.display(...D), m = () => MIS[s.P.k], good = () => s.P.ans === m().ok, rig = {}, make = k => { const n = MIS[k].g; let r = rig[n]; if (!r) { r = rig[n] = LAB.rigs[n](s, 0); const st = r.start; r.start = () => st(Object.assign({}, MIS[s.P ? s.P.k : k].P)); r.start(); r.draw(0); } return r; }, cur = () => make(s.P ? s.P.k : 1), show = () => { const c = cur(); for (const k in rig) rig[k].g.visible = rig[k] === c; };
      const L = { 1: () => ['Calf muscle', 'mus', good() ? 'Torn tendon' : 'What is wrong?', 'ank'], 2: () => [good() ? 'No villi' : 'Lining', 'lin', 'Food', 'food'], 3: () => ['Upper branch', 'ring', 'Leg muscle', 'mus'], 4: () => ['Air 40 °C', 'air', 'Body ' + F(cur().T || 37, 1) + ' °C', 'body'], 5: () => ['New skin cells', 'new', cur().early ? 'Clot' : '', 'clot'] }, lab = i => ({ text: () => L[s.P.k]()[i], at: vec(() => cur().at[L[s.P.k]()[i + 1]] || no) });
      Object.assign(s, { cam: { target: [.08, .76, .02], dir: [.02, .19, 1], w: 3.0, h: 1.84, wNarrow: 2.05, tNarrow: [-.15, .74, .02] }, passed: () => won, manual() { s.P.ans = -1; s.reset(); }, targets: () => [cur().g],
        onParam(k) { if (k === 'k') { s.P.ans = -1; s.reset(); return ''; } if (good()) won.add(s.P.k); return 'play'; }, action(k, a) { if (a === 'next') { s.P.k = s.P.k % 5 + 1; s.P.ans = -1; s.reset(); return 'stop'; } },
        sync() { const q = m(), g = good(); show(); cur().draw(s.t); LAB.board(mon, s.P.k + '|' + s.P.ans, { title: `Problem ${s.P.k}: ${q.n}`, rows: q.o.map((o, i) => [ABC[i], o, s.P.ans === i ? g ? OK : C.H : C.T]), foot: s.P.ans < 0 ? 'A, B or C?' : g ? 'CORRECT' : 'NOT YET', big: 34 }); },
        read() { const q = m(); return { r: { a: q.o[0], b: q.o[1], c: q.o[2], y: s.P.ans < 0 ? 'Not yet' : ABC[s.P.ans] }, verdict: s.P.ans < 0 ? ['equation', `Problem ${s.P.k}: ${q.n}`, q.q] : good() ? ['equation rest', 'Correct', q.why] : ['equation', 'Not yet', q.no] }; },
        labels: [{ cls: 'gold', pr: 8, lift: 24, ...lab(0) }, { cls: 'teal', pr: 7, lift: 10, ...lab(2) }] });
      return LAB.source(s, cur);
    }
  });
})();
/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const PAGES = ['stand', 'gutwork', 'steer', 'warm', 'heal', 'challenge'];
  const A = LAB.app = { i: -1, tab: null, sim: null, mode: 'auto', playing: false, sc: 0, hold: 0, cache: [] };
  let ui = {}, lastUi = 0, visible = true;

  /* ---------- panel ---------- */
  const CLS = { amber: 'ground', cyan: 'moving', net: 'netf', teal: 'pote' };
  function card(p, title, cls) { const s = el('section', 'card' + (cls ? ' ' + cls : '')); s.append(el('h2', '', title)); p.append(s); return s; }
  function buildPanel() {
    const t = A.tab, sec = $(PAGES[A.i]), p = sec.querySelector('.panel');
    document.querySelectorAll('.lab').forEach(s => { s.hidden = s !== sec; }); sec.prepend($('stage')); // the one 3D view moves to the open page
    document.querySelectorAll('.panel').forEach(x => { x.textContent = ''; x.removeAttribute('id'); }); p.id = 'panel'; ui = { p: {}, v: {}, row: {} };
    const btn = (id, label, cls, fn) => { const b = el('button', 'btn' + (cls ? ' ' + cls : ''), label); b.type = 'button'; if (id) b.id = id; b.addEventListener('click', fn); return b; };
    const c = card(p, t.title, 'ctl'); c.append(el('p', '', t.explain));
    const ac = el('div', 'action'); ac.append(btn('play', 'Start', 'primary', A.play), btn('reset', 'Reset', '', A.reset), btn('mAuto', 'Auto', '', () => setMode('auto')), btn('mManual', 'Manual', '', () => setMode('manual'))); c.append(ac);
    for (const q of t.params) {
      const r = el('div', 'control row'), id = 'p-' + q.key; ui.row[q.key] = r;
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
      if (q.show) { const h = !q.show(s); if (ui.row[q.key].hidden !== h) ui.row[q.key].hidden = h; } // controls that this mission does not use
      const u = ui.p[q.key], v = q.type === 'time' ? s.t : s.P[q.key];
      if (u.n) { if (q.type === 'time' && s.tmax && +u.n.max !== s.tmax) u.n.max = s.tmax; if (document.activeElement !== u.n || +u.n.value !== v) u.n.value = v; const w = u.n.value + '|' + v; if (u._w !== w) { u._w = w; u.n.style.setProperty('--f', (v - q.min) / (u.n.max - q.min) * 100 + '%'); const x = q.fmt ? q.fmt(v) : LAB.fmt(v, q.dec === undefined ? 1 : q.dec) + ' ' + q.unit; set(u.o, x); u.n.setAttribute('aria-valuetext', x); } }
      if (u.bs) u.bs.forEach(b => { const p = String(b._v === v); if (b.getAttribute('aria-pressed') !== p) b.setAttribute('aria-pressed', p); });
    }
    const r = s.read(); for (const k in r.r) set(ui.v[k], r.r[k]);
    const c = r.verdict[0].startsWith('equation') ? r.verdict[0] : 'equation ' + r.verdict[0]; if (ui.vs.className !== c) ui.vs.className = c; set(ui.vs, r.verdict[1]); set(ui.vt, r.verdict[2]);
    if (r.table) { const key = JSON.stringify(r.table); if (ui.tk !== key) { ui.tk = key; const tb = el('table'), h = el('thead'), hr = el('tr'); r.table.head.forEach(x => { const e = el('th', CLS[x.c] || '', x.t === undefined ? x : x.t); e.scope = 'col'; hr.append(e); }); h.append(hr); const b = el('tbody'); r.table.rows.forEach(w => { const tr = el('tr'); w.forEach((x, i) => { const e = el(i ? 'td' : 'th', '', x); if (!i) e.scope = 'row'; tr.append(e); }); b.append(tr); }); tb.append(h, b); ui.tw.replaceChildren(tb); } }
    if (ui.pips) { const g = s.passed(); [...ui.pips.children].forEach((e, i) => { e.className = g.has(i + 1) ? 'ok' : ''; }); ui.pips.setAttribute('aria-label', g.size + ' of ' + t.pips + ' missions completed'); }
    set($('stateText'), (A.mode === 'auto' ? 'Auto' : 'Manual') + ', ' + (A.playing && !(s.live && s.done) ? 'running' : s.live && (s.done || A.mode === 'manual') ? 'live' : s.done ? 'finished' : s.t > 0 ? 'paused' : 'ready') + (['ready', 'finished'].includes(s.clock()) ? '' : ' · ' + s.clock()));
    set($('play'), A.playing ? 'Pause' : s.done && A.mode === 'manual' ? t.again : s.t > 0 ? 'Resume' : A.mode === 'manual' && lbl(t.startLabel) || 'Start');
    $('mAuto').setAttribute('aria-pressed', A.mode === 'auto'); $('mManual').setAttribute('aria-pressed', A.mode === 'manual');
    set($('caption'), A.mode === 'auto' ? t.auto[A.sc].say : '');
  }
  const lbl = q => typeof q === 'function' ? q(A.sim) : q;
  const refresh = () => { A.sim.sync(); E.dirty = true; syncUI(); };

  /* ---------- modes ---------- */
  /* Cross-fade between demos: a picture of the last frame fades out over the new one, so the view never goes dark. */
  const veilOff = () => { const v = $('veil'); v.style.transition = 'none'; v.style.opacity = 0; };
  function veil(fn) {
    if (reduced.matches) { fn(); return; } const v = $('veil'), g = $('gl'); let c = v.firstChild; if (!c) { c = el('canvas'); v.append(c); }
    E.render(); c.width = g.width; c.height = g.height; c.getContext('2d').drawImage(g, 0, 0); v.style.transition = 'none'; v.style.opacity = 1; void v.offsetWidth; fn(); E.render(); v.style.transition = ''; v.style.opacity = 0;
  }
  function scenario(i) { const s = A.sim; A.sc = i % A.tab.auto.length; A.hold = 0; s.auto = A.tab.auto[A.sc]; Object.assign(s.P, s.auto.set); s.reset(); s.snap && s.snap(); refresh(); }
  function setMode(m) { if (A.mode === m) return; A.mode = m; A.hold = 0; if (m === 'auto') { A.playing = true; scenario(0); } else { A.playing = false; A.sim.auto = null; A.sim.manual && A.sim.manual(); } refresh(); }
  const take = () => { const s = A.sim; if (A.mode === 'auto') { A.mode = 'manual'; A.playing = false; s.auto = null; s.manual && s.manual(); } };
  function user(q, v) { // any use of a control hands over to Manual mode
    const s = A.sim; 
    if (q.key === 'v' && A.mode === 'auto') { A.mode = 'manual'; s.auto = null; } else take();
    if (q.type === 'pad') { const w = s.action(q.key, v); if (w === 'stop') A.playing = false; if (w === 'play') A.playing = true; } else { s.P[q.key] = v; if (q.physical) { A.playing = false; s.reset(); } if (s.onParam && s.onParam(q.key) === 'play') { s.reset(); A.playing = true; } }
    refresh();
  }
  A.answer = (k, v) => user(A.tab.params.find(q => q.key === k), v);
  A.play = () => { const s = A.sim; if (A.playing) A.playing = false; else { if (s.done) { if (A.mode === 'auto') scenario(A.sc + 1); else s.reset(); } A.playing = true; } refresh(); };
  /* A click on the model starts it from the beginning. */
  A.strike = () => { const s = A.sim; take(); s.reset(); s.t = .2; A.playing = true; refresh(); };
  A.reset = () => { A.hold = 0; A.playing = false; if (A.mode === 'auto') scenario(0); else { A.sim.reset(); A.sim.clear && A.sim.clear(); } refresh(); };

  /* ---------- tabs ---------- */
  A.select = i => {
    if (i === A.i) return;
    $('msg').hidden = true; A.i = i; A.tab = LAB.tabs[i];
    [...$('tabs').children].forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
    let c = A.cache.find(x => x.i === i);
    if (!c) { const P = {}; A.tab.params.forEach(q => { if (q.def !== undefined) P[q.key] = q.def; }); const sim = A.tab.build(P), tp = sim.tap; sim.P = P; sim.tap = (hit, dist) => { if (tp && tp(hit, dist)) return; if (hit) A.strike(); }; c = { i, sim }; }
    A.cache = A.cache.filter(x => x.i !== i); A.cache.push(c); while (A.cache.length > 3) E.disposeSim(A.cache.shift().sim); // keep at most three scenes in memory
    A.sim = c.sim; A.mode = 'auto'; A.playing = !reduced.matches; buildPanel();
    set($('note'), A.tab.note || ''); veilOff(); E.setSim(A.sim); scenario(0); E.render(); $('live').textContent = A.tab.title; const tb = $('tab-' + i), nv = $('tabs'); nv.scrollLeft = tb.offsetLeft - (nv.clientWidth - tb.offsetWidth) / 2;
  };

  /* ---------- loop ---------- */
  A.tick = dt => {
    const s = A.sim; if (!s) return;
    if (A.playing) {
      if (!s.done) { s.step(dt * (s.rate ? s.rate() : 1)); s.sync(); E.dirty = true; }
      if (s.done) { if (A.mode === 'manual') { A.playing = false; syncUI(); } else { A.hold += dt; if (A.hold > (A.tab.hold || 2.4)) (A.tab.noVeil ? f => f() : veil)(() => { if (A.mode === 'auto' && A.playing) scenario(A.sc + 1); }); } }
    }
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
  async function start() {
    [...$('tabs').children].forEach((b, i) => b.addEventListener('click', () => A.select(i)));
    $('tabs').addEventListener('keydown', e => { const n = LAB.tabs.length, d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; let i = d ? (A.i + d + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1; if (i < 0) return; e.preventDefault(); A.select(i); $('tabs').children[i].focus(); });
    try { E.init($('gl'), $('stage'), $('labels')); } catch (err) { console.warn(err); const m = $('msg'); m.hidden = false; m.textContent = 'This lab needs WebGL to draw in 3D. Turn on hardware acceleration in your browser settings, or open the lab in a recent version of Chrome, Edge, Firefox or Safari.'; return; }
    if (!['dais', 'kit', 'tools', 'leg', 'gut', 'ves', 'skin', 'cut', 'mus', 'blood'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

/* Observing Structural Traits. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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
    if (d.c) g.setAttribute('col', new T.BufferAttribute(new Uint8Array(bytes(d.c)), 3, true)); g.setIndex(new T.BufferAttribute(d.b ? new Uint32Array(bytes(d.i)) : new Uint16Array(bytes(d.i)), 1)); g.computeBoundingSphere(); g.userData.shared = true; d.p = d.n = d.a = d.i = d.c = null; return d._g = g;
  };

  /* ---------- materials ----------
     patch(material, id, {u: uniforms, vh/v: vertex code, fh/f: colour code, end: final code}) can be used several times on one material. */
  const patch = K.patch = (m, id, o) => {
    const L = m.userData.px = (m.userData.px || []).concat([[id, o]]);
    m.onBeforeCompile = sh => { for (const [, q] of L) { Object.assign(sh.uniforms, q.u || {}); const V = (a, b) => { sh.vertexShader = sh.vertexShader.replace(a, b); }, F = (a, b) => { sh.fragmentShader = sh.fragmentShader.replace(a, b); };
      if (q.vh) V('#include <common>', '#include <common>\n' + q.vh); if (q.vn) V('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + q.vn); if (q.v) V('#include <begin_vertex>', '#include <begin_vertex>\n' + q.v); if (q.fh) F('#include <common>', '#include <common>\n' + q.fh); if (q.f) F('#include <color_fragment>', '#include <color_fragment>\n' + q.f); if (q.nm) F('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + q.nm); if (q.r) F('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + q.r); if (q.pre) F('#include <tonemapping_fragment>', q.pre + '\n#include <tonemapping_fragment>'); if (q.end) F('#include <dithering_fragment>', '#include <dithering_fragment>\n' + q.end); } };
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
  /* colours painted on the corners of the model, fine grain and small bumps calculated from the position */
  const BUMP = 'varying vec3 vPw;' + NOISE + 'vec3 bumpN(vec3 n,float h){vec3 p=-vViewPosition,sx=dFdx(p),sy=dFdy(p),r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1)*(float(gl_FrontFacing)*2.-1.);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-g);}';
  const vc = (m, id, grain = '', bump = '') => patch(m, 'vc' + id, { vh: 'attribute vec3 col;varying vec3 vCol;varying vec3 vPw;', v: 'vCol=col;vPw=position;', fh: 'varying vec3 vCol;' + BUMP, f: 'diffuseColor.rgb=pow(vCol,vec3(2.2));' + grain, nm: bump && `{float h=0.;float px=length(fwidth(vPw));${bump}normal=bumpN(normal,h);}` });
  K.vc = vc; const two = m => { m.side = T.DoubleSide; return m; };
  const MAT = {
    vmat: () => vc(S({ roughness: .86 }), 'mat', 'diffuseColor.rgb*=.86+.26*n3(vPw*120.);'), vsat: () => vc(P({ roughness: .46, clearcoat: .25, clearcoatRoughness: .3 }), 'sat', 'diffuseColor.rgb*=.92+.15*n3(vPw*90.);'), vwet: () => vc(P({ roughness: .26, clearcoat: .8, clearcoatRoughness: .12 }), 'wet', 'diffuseColor.rgb*=.93+.13*n3(vPw*70.);'),
    vleaf: () => two(vc(P({ roughness: .52, clearcoat: .16, clearcoatRoughness: .4 }), 'leaf', 'diffuseColor.rgb*=.88+.22*n3(vPw*110.);if(!gl_FrontFacing)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.62,.36),.16);')), vtwo: () => two(vc(S({ roughness: .72 }), 'two', 'diffuseColor.rgb*=.90+.18*n3(vPw*90.);')), wingm: () => two(vc(S({ roughness: .62 }), 'wing', 'diffuseColor.rgb*=.84+.30*n3(vPw*vec3(420.,420.,420.));')), finm: () => two(vc(P({ roughness: .34, clearcoat: .5, transparent: true, opacity: .93 }), 'fin')), feath: () => two(vc(P({ roughness: .55, clearcoat: .12, clearcoatRoughness: .4 }), 'feath', 'diffuseColor.rgb*=.90+.18*n3(vPw*260.);')),
    feath2: () => vc(P({ roughness: .50, clearcoat: .2, clearcoatRoughness: .4 }), 'feath2', 'diffuseColor.rgb*=.86+.28*n3(vPw*vec3(200.,70.,200.));', 'h=.0022*n3(vPw*vec3(170.,60.,170.))*smoothstep(.012,.003,px);'),
    fishm: () => vc(P({ roughness: .30, metalness: .25, clearcoat: .8, clearcoatRoughness: .12 }), 'fish', '{float on=smoothstep(.27,.24,vPw.x)*smoothstep(-.33,-.29,vPw.x);vec2 q=vec2(vPw.x*46.,vPw.y*46.+vPw.x*3.);float r=floor(q.y);q.x+=mod(r,2.)*.5;vec2 c=fract(q)-vec2(.62,.5);float d=length(c*vec2(1.,.95));float e=smoothstep(.42,.62,d);diffuseColor.rgb*=mix(1.,mix(1.10,.62,e),on);}', '{float on=smoothstep(.27,.24,vPw.x)*smoothstep(-.33,-.29,vPw.x);vec2 q=vec2(vPw.x*46.,vPw.y*46.+vPw.x*3.);float r=floor(q.y);q.x+=mod(r,2.)*.5;vec2 c=fract(q)-vec2(.62,.5);h=on*.0024*(1.-smoothstep(.1,.62,length(c)))*smoothstep(.02,.006,px);}'),
    frogm: () => vc(P({ roughness: .32, clearcoat: .75, clearcoatRoughness: .18 }), 'frog', 'diffuseColor.rgb*=.86+.26*n3(vPw*60.);', 'h=.010*n3(vPw*42.)*smoothstep(.03,.008,px)+.004*n3(vPw*110.)*smoothstep(.012,.004,px);'),
    elem: () => vc(S({ roughness: .84 }), 'ele', '{float w=n3(vPw*vec3(16.,64.,16.));float f=n3(vPw*90.);diffuseColor.rgb*=.74+.34*w*f+.22*n3(vPw*7.);}', '{float k=smoothstep(.02,.004,px);h=k*(.0065*abs(n3(vPw*vec3(11.,40.,11.))-.5)+.0035*abs(n3(vPw*vec3(60.,38.,60.)+4.)-.5)+.0014*n3(vPw*120.));}'),
    wormm: () => vc(P({ roughness: .28, clearcoat: .9, clearcoatRoughness: .15 }), 'worm', 'diffuseColor.rgb*=.90+.18*n3(vPw*200.);'), whalem: () => vc(P({ roughness: .36, clearcoat: .5, clearcoatRoughness: .2 }), 'whale', 'diffuseColor.rgb*=.80+.42*n3(vPw*vec3(38.,55.,55.))*n3(vPw*14.)+.12*n3(vPw*120.);'),
    yeag: () => glass(S({ color: 0xe3b36a, roughness: .06, transparent: true, depthWrite: false }), .08, .72, 1.7), blug: () => glass(S({ color: 0x3fae9a, roughness: .06, transparent: true, depthWrite: false }), .08, .72, 1.7), bluh: () => glass(S({ color: 0xd8d890, roughness: .06, transparent: true, depthWrite: false }), .08, .72, 1.7),
    bonem: () => tex(P({ color: 0xf1e7cf, roughness: .46, clearcoat: .35, clearcoatRoughness: .3 }), 'bon', 'diffuseColor.rgb*=.84+.24*n3(vPw*vec3(60.,24.,60.))+.06*n3(vPw*160.);'), hoofm: () => tex(P({ color: 0x4a4038, roughness: .5, clearcoat: .3 }), 'hoo', 'diffuseColor.rgb*=.8+.35*n3(vPw*vec3(20.,160.,20.));'), fleshg: () => glass(S({ color: 0xe0a58c, roughness: .16, transparent: true, depthWrite: false }), .14, .62, 1.5), memg: () => { const m = vc(S({ roughness: .6, transparent: true, opacity: .42, depthWrite: false }), 'memb2'); m.side = T.DoubleSide; return m; }, feag: () => { const m = vc(S({ roughness: .6, transparent: true, opacity: .62, depthWrite: false }), 'feag2'); m.side = T.DoubleSide; return m; },
    dyem: () => vc(P({ roughness: .46, clearcoat: .25, clearcoatRoughness: .3 }), 'dye'), watb: () => glass(S({ color: 0x2f9ae0, roughness: .05, transparent: true, depthWrite: false }), .22, .72, 1.5),
    scalem: () => vc(P({ roughness: .50, clearcoat: .3, clearcoatRoughness: .35 }), 'scale', '{vec2 q=vec2(vPw.x*92.,(vPw.y+abs(vPw.z))*80.);q.x+=mod(floor(q.y),2.)*.5;vec2 c=fract(q)-.5;float e=smoothstep(.28,.55,length(c))*smoothstep(.5,.2,fwidth(q.x));diffuseColor.rgb*=1.08-.42*e;}diffuseColor.rgb*=.90+.18*n3(vPw*60.);'),
    fram: () => S({ color: 0xe9eef2, roughness: .28, metalness: .55 }),
    sandm: () => vc(S({ roughness: .95 }), 'sand', 'diffuseColor.rgb*=.90+.20*n3(vPw*330.);'), snowm: () => vc(P({ roughness: .55, clearcoat: .3, clearcoatRoughness: .4 }), 'snow', 'diffuseColor.rgb*=.96+.07*n3(vPw*200.);'),
    cilm: () => S({ color: 0x9cc3d2, roughness: .5 }), flgm: () => S({ color: 0x7cba84, roughness: .5 }), bactg: () => glass(S({ color: 0x5fb59c, roughness: .10, transparent: true, depthWrite: false }), .10, .78, 1.5), parag: () => glass(S({ color: 0x86b9c8, roughness: .10, transparent: true, depthWrite: false }), .16, .85, 1.5), algag: () => glass(S({ color: 0x9ccf8a, roughness: .06, transparent: true, depthWrite: false }), .08, .72, 1.7), jelg: () => glass(S({ color: 0x8fb0e6, roughness: .08, transparent: true, depthWrite: false }), .14, .66, 1.5), wat: () => glass(S({ color: 0x3f9cc8, roughness: .04, transparent: true, depthWrite: false }), .20, .52, 1.6), iceg: () => glass(S({ color: 0x9fd2ea, roughness: .10, transparent: true, depthWrite: false }), .30, .80, 1.5), caps: () => glass(S({ color: 0x7fc4e8, roughness: .03, transparent: true, depthWrite: false }), .05, .60, 2.0),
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
    /* organs */
    stom: () => tex(P({ color: 0xc9705c, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: .2 }), 'stom', 'diffuseColor.rgb*=.76+.40*n3(vPw*vec3(16.,46.,30.));'),
    rugm: () => tex(P({ color: 0xd98478, roughness: 0.26, clearcoat: 0.9, clearcoatRoughness: .2 }), 'rugm', 'diffuseColor.rgb*=.76+.40*n3(vPw*34.);'),
    pitm: () => tex(P({ color: 0xc0604e, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: .2 }), 'pitm', 'diffuseColor.rgb*=.85+.25*n3(vPw*60.);'),
    heartm: () => tex(P({ color: 0x9c2a24, roughness: 0.32, clearcoat: 0.75, clearcoatRoughness: .2 }), 'heartm', 'diffuseColor.rgb*=.66+.55*n3(vPw*vec3(34.,12.,30.));'),
    atrm: () => tex(P({ color: 0x8a3a3c, roughness: 0.36, clearcoat: 0.7, clearcoatRoughness: .2 }), 'atrm', 'diffuseColor.rgb*=.7+.5*n3(vPw*30.);'),
    gulm: () => tex(P({ color: 0xc98a72, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: .2 }), 'gulm', 'diffuseColor.rgb*=.8+.3*n3(vPw*vec3(300.,60.,300.));'),
    livm: () => tex(P({ color: 0x7a2a1e, roughness: 0.28, clearcoat: 0.85, clearcoatRoughness: .2 }), 'livm', 'diffuseColor.rgb*=.78+.36*n3(vPw*120.);'),
    gallm: () => tex(P({ color: 0x4f8a2c, roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: .2 }), 'gallm', 'diffuseColor.rgb*=.8+.3*n3(vPw*200.);'),
    colm2: () => tex(P({ color: 0xb9705c, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: .2 }), 'colm2', 'diffuseColor.rgb*=.78+.36*n3(vPw*200.);'),
    sintm: () => tex(P({ color: 0xd9907c, roughness: 0.32, clearcoat: 0.75, clearcoatRoughness: .2 }), 'sintm', 'diffuseColor.rgb*=.8+.32*n3(vPw*220.);'),
    pancm: () => tex(P({ color: 0xd9b06a, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: .2 }), 'pancm', 'diffuseColor.rgb*=.7+.5*n3(vPw*400.);'),
    kidm: () => tex(P({ color: 0x8c2f28, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: .2 }), 'kidm', 'diffuseColor.rgb*=.8+.32*n3(vPw*200.);'),
    uretm: () => tex(P({ color: 0xe0c050, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: .2 }), 'uretm', 'diffuseColor.rgb*=.85+.25*n3(vPw*200.);'),
    bladm: () => tex(P({ color: 0xe2b04a, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: .2 }), 'bladm', 'diffuseColor.rgb*=.82+.3*n3(vPw*150.);'),
    trach: () => tex(P({ color: 0x9fc3d6, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: .2 }), 'trach', 'diffuseColor.rgb*=.84+.26*n3(vPw*250.);'),
    pitd: () => S({ color: 0x3a1210, roughness: .9 }), lungg: () => glass(S({ color: 0xe88a94, roughness: .10, transparent: true, depthWrite: false }), .30, .85, 1.3),
    /* cells seen through a lens */
    cwall: () => tex(S({ color: 0xc48b52, roughness: .7 }), 'cw', 'diffuseColor.rgb*=.82+.34*n3(vPw*60.);'), cfloor: () => tex(S({ color: 0x86552c, roughness: .85 }), 'cf', 'diffuseColor.rgb*=.70+.55*n3(vPw*40.);'),
    pwall: () => P({ color: 0x5c9a1e, roughness: .4, clearcoat: .4 }), cyto: () => tex(P({ color: 0xa3cf4a, roughness: .3, clearcoat: .6 }), 'cy', 'diffuseColor.rgb*=.90+.14*n3(vPw*45.);'), smem: () => P({ color: 0xc65a48, roughness: .4, clearcoat: .5 }), scyto: () => tex(P({ color: 0xefa08c, roughness: .4, clearcoat: .5 }), 'sc', 'diffuseColor.rgb*=.86+.20*n3(vPw*60.);'),
    nucleus: () => tex(P({ color: 0x7347b8, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), 'nu', 'diffuseColor.rgb*=.72+.50*n3(vPw*52.);'), food: () => tex(P({ color: 0xc08a35, roughness: .5, clearcoat: .4 }), 'fo', 'diffuseColor.rgb*=.6+.7*n3(vPw*70.);'), gullet: () => P({ color: 0xd9925a, roughness: .4, clearcoat: .5 }), eyespot: () => P({ color: 0xe33a14, roughness: .3, clearcoat: .8 }),
    chloro: () => tex(P({ color: 0x1f7f2a, roughness: .4, clearcoat: .5, clearcoatRoughness: .25 }), 'ch', 'diffuseColor.rgb*=.70+.55*n3(vPw*46.);'), coli: () => tex(P({ color: 0x3f9c90, roughness: .42, clearcoat: .5 }), 'co', 'diffuseColor.rgb*=.80+.34*n3(vPw*26.);'), cilium: () => P({ color: 0x93b5ad, roughness: .4, clearcoat: .3 }), rbc: () => P({ color: 0xa80d1c, roughness: .36, clearcoat: .6, clearcoatRoughness: .25 }),
    cheek: () => tex(P({ color: 0xeda698, roughness: .42, clearcoat: .5, clearcoatRoughness: .3 }), 'ck', 'diffuseColor.rgb*=.84+.26*n3(vPw*28.);'), hairk: () => tex(P({ color: 0x6e4a30, roughness: .45, clearcoat: .4 }), 'hk', 'diffuseColor.rgb*=.8+.35*n3(vPw*vec3(14.,3.,14.));'), ooplasm: () => tex(P({ color: 0xf0bf7c, roughness: .45, clearcoat: .4 }), 'oo', 'diffuseColor.rgb*=.78+.36*n3(vPw*42.);'),
    leaf: () => { const m = tex(P({ color: 0x2d7d22, roughness: .42, clearcoat: .45, clearcoatRoughness: .35 }), 'lf', 'diffuseColor.rgb*=.80+.24*n3(vPw*22.)+.12*n3(vPw*130.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.62,.20),smoothstep(.016,.004,abs(vPw.z))*.7);'); m.side = D2; return m; }, stem: () => P({ color: 0x79ad48, roughness: .5, clearcoat: .3 }), root: () => S({ color: 0xe4cfa6, roughness: .75 }), petal: () => { const m = P({ color: 0xf5a000, roughness: .6, clearcoat: .1 }); m.side = D2; return m; }, disc: () => S({ color: 0x6a3b17, roughness: .7 }),
    heart: () => tex(P({ color: 0x9c1d1e, roughness: .34, clearcoat: .8, clearcoatRoughness: .2 }), 'hr', '{float f=n3(vPw*vec3(16.,7.,16.));diffuseColor.rgb*=.78+.34*n3(vPw*24.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.52,.22),smoothstep(.62,.80,f)*smoothstep(.30,.56,vPw.y)*.75);}'), artery: () => P({ color: 0xb8101c, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), vein: () => P({ color: 0x1c479f, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }),
    muscle: () => tex(P({ color: 0xb8403c, roughness: .38, clearcoat: .6, clearcoatRoughness: .25 }), 'mu', '{float x=vPw.x*30.;float k=smoothstep(.25,.75,.5+.5*sin(x*6.2832));k=mix(k,.5,smoothstep(.3,.9,fwidth(x)));diffuseColor.rgb*=mix(.62,1.12,k)*(.88+.2*n3(vPw*vec3(8.,70.,70.)));}'), band: () => P({ color: 0x7d2430, roughness: .5, clearcoat: .3 }),
    amem: () => glass(S({ color: 0x86b4c4, roughness: .10, transparent: true, depthWrite: false }), .26, .88, 1.5), pmem: () => glass(S({ color: 0xd8b48c, roughness: .12, transparent: true, depthWrite: false }), .22, .85, 1.6), chmem: () => glass(S({ color: 0x9fd6a4, roughness: .08, transparent: true, depthWrite: false }), .12, .80, 1.8), zona: () => glass(S({ color: 0xb4cde6, roughness: .08, transparent: true, depthWrite: false }), .10, .80, 1.7), cwallg: () => glass(S({ color: 0xb5cf8a, roughness: .12, transparent: true, depthWrite: false }), .07, .80, 1.8), bodyg: () => glass(S({ color: 0x6fa6d0, roughness: .16, transparent: true, depthWrite: false }), .10, .62, 1.7), vac: () => glass(S({ color: 0x74c0f0, roughness: .05, transparent: true, depthWrite: false }), .30, .85, 1.5),
    broth: () => glass(S({ color: 0xe59412, roughness: .04, transparent: true, depthWrite: false }), .60, .85, 1.5),
    glass: () => glass(S({ color: 0xa9cdd3, roughness: .03, transparent: true, depthWrite: false, side: D2 }), .035, .62), clear: () => glass(S({ color: 0x8fb9d6, roughness: .06, transparent: true, depthWrite: false }), .07, .72, 1.7), water: () => glass(S({ color: 0x58b4dc, roughness: .03, transparent: true, depthWrite: false }), .34, .72, 1.6)
  }, CLEAR = ['cilm', 'flgm', 'bactg', 'parag', 'algag', 'jelg', 'wat', 'iceg', 'caps', 'lungg', 'drop', 'hotm', 'cartg', 'slime', 'dye', 'soilg', 'stemg', 'wbcg', 'waxy', 'lampg', 'glowg', 'cornea', 'liqw', 'liqi', 'sol', 'wallg', 'acell', 'pcellg', 'lysog', 'glass', 'clear', 'glow', 'water', 'amem', 'pmem', 'chmem', 'zona', 'cwallg', 'bodyg', 'vac', 'broth'], SHADED = n => !CLEAR.includes(n), MC = {};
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
      const cx = K.clamp(a.x, a.w / 2 + 6, W - a.w / 2 - 6), clash = ty => put.find(p => Math.abs(p.cx - cx) < (p.w + a.w) / 2 + 4 && ty < p.ty + p.h + 1 && ty + a.h + 1 > p.ty); let ty = Math.min(a.y - a.lift - a.h, max - a.h), n = 0, hit;
      do { hit = clash(ty); if (hit) ty = a.lift < 0 ? hit.ty + hit.h + 4 : hit.ty - a.h - 4; } while (hit && ++n < 12);
      if (ty < min || ty > max - a.h) { ty = K.clamp(ty, min, max - a.h); if (clash(ty)) { a.e.style.display = 'none'; a.e._s = false; continue; } }
      put.push({ cx, w: a.w, h: a.h, ty }); a.e.style.transform = `translate(${(cx - a.w / 2).toFixed(1)}px,${ty.toFixed(1)}px)`; const L = a.y - ty - a.h, i = a.e.lastChild, below = Math.max(0, ty - a.y); /* the line runs down to the point, or up when the label stands below it */ i.style.top = below ? -below.toFixed(0) + 'px' : ''; i.style.height = Math.max(below, L, 0).toFixed(0) + 'px'; i.style.left = K.clamp(a.x - cx + a.w / 2, 4, a.w - 4).toFixed(0) + 'px';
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
    s.display = (x, z, ry, k = 1) => { const m = K.screen(944, 556), g = new T.Group(); s.own.push(m); g.add(K.part('kit', 'display'), K.part('kit', 'screen', { screen: m })); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(k); root.add(g); s.contact('kit', x, z, ry, root, k); return m; };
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
/* The living things and the exhibits. Random places use fixed starting numbers, so every run can be repeated. */
(function () {
  const LAB = window.LAB, K = LAB.kit, T = THREE, { base, group, post, many, lit, copies } = LAB.tool, T0 = LAB.T0, R = LAB.rigs, { sin, cos, abs, PI, min, max, floor, round, sqrt, hypot, pow, exp, log10 } = Math, TAU = 2 * PI, { clamp, smooth, lerp } = K, no = [0, -9, 0];
  const M = new T.Matrix4(), Q = new T.Quaternion(), Eu = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3(), UP = new T.Vector3(0, 1, 0), mat = (x, y, z, a = 0, b = 0, c = 0, k = 1) => { Eu.set(a, b, c); Q.setFromEuler(Eu); V1.set(x, y, z); V2.set(k, k, k); return M.compose(V1, Q, V2); };
  const own = (s, n) => { const m = K.fresh(n); s.own.push(m); return m; }, sph = (r, a = 24, b = 16) => lit(new T.SphereGeometry(r, a, b)), cyl = (r, h, n = 48, r2 = r) => lit(new T.CylinderGeometry(r2, r, h, n)), block = (w, h, d, m) => K.mesh(lit(new T.BoxGeometry(w, h, d)), m), torus = (r, q) => lit(new T.TorusGeometry(r, q, 12, 96).rotateX(PI / 2)), lamp = (s, hex, o = 1) => { const m = new T.MeshBasicMaterial({ color: hex, toneMapped: false, transparent: o < 1, opacity: o, depthWrite: o === 1 }); s.own.push(m); return m; };
  const at = (g, x, y, z) => { g.updateWorldMatrix(true, false); V3.set(x, y, z).applyMatrix4(g.matrixWorld); return [V3.x, V3.y, V3.z]; };
  /* a modelled part whose materials are bent by one piece of vertex code; opt.dis: can dissolve */
  const HASH = 'uniform float uDis;', DIS = 'if(uDis>.001&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)<uDis)discard;';
  const cutm = (m, u) => K.patch(m, 'cut', { u: { uCut: u }, vh: 'varying vec3 vCw;', v: 'vCw=(modelMatrix*vec4(transformed,1.)).xyz;', fh: 'uniform vec4 uCut;varying vec3 vCw;', f: 'if(dot(vCw,uCut.xyz)>uCut.w)discard;' });
  const bent = (s, set, part, id, u, v, vn, dis, cut) => { const sw = {}; for (const n in window.LAB_ASSETS[set].geo[part]) { let m = own(s, n); if (cut) { cutm(m, cut); m.side = T.DoubleSide; } if (v || vn) K.patch(m, id, { u, vh: (n === 'cilm' || n === 'flgm' ? 'attribute float ao;' : '') + Object.keys(u).map(k => `uniform float ${k};`).join(''), v, vn }); if (dis) K.patch(m, 'dis', { u: { uDis: dis }, fh: HASH, f: DIS }); sw[n] = m; } const o = K.part(set, part, sw); o.children.forEach(c => { c.frustumCulled = false; }); return o; };

  /* ---------- the living things: being(s, name) gives a group in the units of the model and draw(t) ----------
     real: metres for one model unit; box: [x0, x1, y0, y1] */
  const B = LAB.beings = {
    bacterium: { real: 2e-6, box: [-1.68, .5, -.22, .22], make(s, g, P) { const f = P('flag'); g.add(P('pili'), P('in'), P('mem'), P('cell'), f); return t => { f.rotation.x = -t * 9; g.userData.roll = t * 1.2; }; } },
    alga: { real: 2.2e-5, box: [-.45, .7, -.68, .68], make(s, g, P) { const u = { uT: { value: 0 } }; g.add(P('in'), P('cell'), P('flag', 'alg', u, '{float k=ao;float e=sin(uT-k*1.4);transformed.x-=k*k*.30*(1.+e);transformed.y+=sign(position.y)*k*.10*e;}')); return t => { u.uT.value = t * 5; }; } },
    paramecium: { real: 2.5e-4, box: [-.55, .55, -.2, .2], make(s, g, P) { const u = { uT: { value: 0 } }; const v = P('vacs'), st = P('star'); g.add(P('in'), P('gul'), v, st, P('cil', 'cil', u, '{float w=uT*1.0+position.x*46.+atan(position.z,position.y)*2.;transformed.x+=ao*ao*(.020*sin(w)-.004);transformed.y+=ao*.006*cos(w);}'), P('cell')); return t => { u.uT.value = -t * 11; v.scale.setScalar(1); const e = (t * .22) % 1; v.children.forEach(c => { c.visible = e < .86; }); }; } },
    mushroom: { real: .15, box: [-.72, .72, 0, 1], make(s, g, P) { g.add(P('all')); return () => { }; } },
    fern: { real: .9, box: [-.95, .95, 0, .85], make(s, g, P) { const u = { uT: { value: 0 } }; g.add(P('all', 'sway', u, 'transformed.x+=.018*position.y*position.y*sin(uT+position.x*3.);transformed.z+=.014*position.y*position.y*sin(uT*.8+position.z*3.);')); return t => { u.uT.value = t * 1.1; }; } },
    sunflower: { real: 2, box: [-.3, .3, 0, 1.1], make(s, g, P) { const u = { uB: { value: 0 } }, h = P('head'); g.add(P('plant', 'grow', u, '{float y=max(0.,position.y-.12);transformed.x+=uB*y*y*1.15;transformed.y-=uB*uB*y*y*y*.75;}'), h); g.userData.bend = b => { u.uB.value = b; const y = .845; h.position.set(b * y * y * 1.15, .965 - b * b * y * y * y * .75, .03); h.rotation.set(-.12, b * 1.9, -b * .5); }; g.userData.bend(0); return t => { if (!g.userData.still) g.userData.bend(.03 * sin(t * .9)); }; } },
    jelly: { real: .30, box: [-.5, .5, -.63, .3], make(s, g, P) { const u = { uT: { value: 0 } }, C = '{float r=length(position.xz);float e=.5+.5*sin(uT);float k=smoothstep(.12,.5,r)*.22*e*smoothstep(-.7,-.0,position.y+.0);transformed.xz*=1.-k;transformed.y+=.045*e*(1.-smoothstep(.1,.5,r))*step(-.02,position.y);float d=max(0.,-position.y);transformed.x+=d*.09*sin(uT*.5-d*7.);transformed.z+=d*.07*cos(uT*.5-d*6.);}'; g.add(P('in', 'jel', u, C), P('arms', 'jel', u, C), P('tent', 'jel', u, C), P('bell', 'jel', u, C)); return t => { u.uT.value = t * 2.6; }; } },
    worm: { real: .15, box: [-.5, .5, 0, .05], make(s, g, P) { const u = { uT: { value: 0 }, uA: { value: .12 }, uP: { value: 1 } }; g.add(P('all', 'worm', u, '{float w=sin(position.x*15.+uT);float r=1.+uP*.22*w;transformed.y=.0215+(position.y-.0215)*r;transformed.z*=r;transformed.x-=uP*.012*cos(position.x*15.+uT);float a=uA*sin(position.x*8.);float b=atan(uA*8.*cos(position.x*8.));transformed.x-=transformed.z*sin(b);transformed.z=transformed.z*cos(b)+a;transformed.x*=1.-uA*uA*5.;}')); g.userData.u = u; return t => { u.uT.value = t * 2.2; }; } },
    butterfly: { real: .08, box: [-.25, .24, -.08, .3], show: [-.5, .5, -.25, .26], make(s, g, P) { const a = P('wr'), b = P('wl'); g.add(P('body'), a, b); g.userData.rate = 3.2; return t => { const p = t * g.userData.rate, e = .32 + .78 * sin(p); a.rotation.x = -e; b.rotation.x = e; a.rotation.y = -.10 * cos(p); b.rotation.y = .10 * cos(p); g.userData.lift = -.05 * sin(p); }; } },
    fish: { real: .45, box: [-.5, .5, -.18, .27], make(s, g, P) { const u = { uT: { value: 0 }, uS: { value: 1 } }; g.add(P('body', 'swim', u, '{float q=.32-position.x;float A=uS*(.010+.085*q*q*step(0.,q)+.012*max(0.,-q));float w=q*7.6-uT;float z=A*sin(w);float dz=A*7.6*cos(w)+uS*.17*max(0.,q)*sin(w);transformed.x+=transformed.z*dz*.8;transformed.z+=z;}')); g.userData.u = u; return t => { u.uT.value = t * 5.2; }; } },
    frog: { real: .05, box: [-.55, .55, 0, .62], make: frogRig },
    parakeet: { real: .42, box: [-.45, .5, -.66, .5], make(s, g, P) { g.add(P('all')); return () => { }; } },
    penguin: { real: 1.15, box: [-.23, .23, 0, 1], make(s, g, P) { g.add(P('all')); return t => { g.rotation.z = .02 * sin(t * 1.4); }; } },
    elephant: { real: 2.7, box: [-.77, 1.05, 0, 1.08], make(s, g, P) { const u = { uW: { value: 0 }, uG: { value: 0 }, uT: { value: 0 } }, C = '{float s=step(0.,position.z);float f=step(0.,position.x);float ph=fract(uG+(f>.5?(s>.5?.25:.75):(s>.5?0.:.5)));float st=ph<.75?1.-ph/.75*2.:-1.+2.*smoothstep(0.,1.,(ph-.75)/.25);float hh=.62;float lg=smoothstep(hh,.04,position.y)*(1.-step(.52,position.x))*step(.045,abs(position.z));float kx=clamp((hh-position.y)/hh,0.,1.)*lg*step(-.62,position.x);transformed.x+=uW*.29*st*kx;float up=ph<.75?0.:sin((ph-.75)/.25*3.14159);transformed.y+=uW*up*(.10*lg*(1.-smoothstep(.1,.5,position.y)));transformed.x-=uW*up*.07*lg*(1.-smoothstep(.0,.35,position.y));float tr=smoothstep(.62,.0,position.y)*step(.70,position.x)*smoothstep(.70,.80,position.x);transformed.z+=tr*.13*sin(uT)*(1.-uW*.4);transformed.x+=tr*.04*sin(uT*.7);float ta=smoothstep(.68,.2,position.y)*step(position.x,-.665);transformed.z+=ta*.10*sin(uT*1.3);}'; g.add(P('body', 'ele', u, C)); const E2 = [-1, 1].map(z => { const h = new T.Group(), e = P('ear'); h.position.set(.555, .845, z * .165); if (z < 0) { e.scale.z = -1; e.traverse(o => { if (o.isMesh) o.material.side = T.DoubleSide; }); } e.scale.multiplyScalar(1.12); h.add(e); g.add(h); return [h, z]; }); g.userData.u = u; return t => { u.uT.value = t * 1.1; E2.forEach(([h, z]) => { h.rotation.y = z * (.34 + .24 * pow(.5 + .5 * sin(t * 1.5), 2)); }); }; } },
    amoeba: { real: 4e-4, box: [-.60, .74, -.26, .32], make(s, g, P) { const u = { uT: { value: 0 } }, C = 'transformed*=1.+.10*sin(uT+atan(position.z,position.x)*3.)*smoothstep(.2,.6,length(position));', st = P('star'); g.add(P('in', 'amo', u, C), P('nuc'), P('food'), st, P('cell', 'amo', u, C)); return t => { u.uT.value = t * 1.1; }; } },
    yeast: { real: 1e-5, box: [-.50, .34, -.34, .29], make(s, g, P) { g.add(P('in'), P('ring'), P('cell')); return () => { }; } },
    blue: { real: 6e-5, box: [-.59, .59, -.38, .38], make(s, g, P) { g.add(P('in'), P('cell')); return () => { }; } },
    moss: { real: .06, box: [-.42, .42, 0, .46], make(s, g, P) { g.add(P('all')); return () => { }; } },
    snail: { real: .06, box: [-.52, .58, 0, .70], make(s, g, P) { const u = { uT: { value: 0 } }; g.add(P('all', 'sna', u, 'transformed.x+=.012*sin(uT-position.x*9.)*(1.-smoothstep(.05,.12,position.y));transformed.z+=.03*sin(uT*.6)*smoothstep(.42,.55,position.x)*smoothstep(.18,.38,position.y);')); return t => { u.uT.value = t * 2; }; } },
    spider: { real: .03, box: [-.58, .72, 0, .47], make(s, g, P) { g.add(P('all')); return t => { g.position.y = (g.userData.y0 || 0) + .006 * sin(t * 1.6); }; } },
    lizard: { real: .35, box: [-1.05, .46, 0, .29], make(s, g, P) { const u = { uT: { value: 0 } }; g.add(P('all', 'liz', u, '{float q=max(0.,-.28-position.x);transformed.z+=.16*q*sin(uT-q*5.);}')); return t => { u.uT.value = t * 1.6; }; } },
    bat: { real: .9, box: [-.68, .68, -.12, .12], make(s, g, P) { const u = { uE: { value: 0 } }, C = d => `{float z=abs(position.z)-.055;float a=uE*smoothstep(0.,.5,z)*.9;transformed.y+=z*sin(a);transformed.z-=${d}*z*(1.-cos(a));}`; g.add(P('body'), P('wr', 'bw', u, C('1.')), P('wl', 'bw2', u, C('-1.'))); return t => { u.uE.value = .15 + .75 * sin(t * 3.4); g.userData.lift = -.05 * sin(t * 3.4); }; } },
    human: { real: 1.7, box: [-.2, .2, 0, 1], make(s, g, P, cut) { const m = own(s, 'satin'); if (cut) { cutm(m, cut); m.side = T.DoubleSide; } m.color.setHex(0xc99a7c); m.roughness = .55; g.add(K.part('human', 'full', { bodyg: m })); return () => { }; } },
    starfish: { real: .2, box: [-.48, .48, -.41, .5], make(s, g, P) { g.add(P('all')); return () => { }; } }, sponge: { real: .3, box: [-.38, .56, 0, 1.0], make(s, g, P) { g.add(P('all')); return () => { }; } }, ladybird: { real: .007, box: [-.52, .73, 0, .5], make(s, g, P) { g.add(P('all')); return () => { }; } },
    whale: { real: 27, box: [-.49, .5, -.08, .06], make(s, g, P) { const u = { uT: { value: 0 } }; g.add(P('all', 'wha', u, '{float q=max(0.,.15-position.x);transformed.y+=.13*q*q*sin(uT-q*3.);}')); return t => { u.uT.value = t * 1.3; }; } }
  };
  LAB.being = (s, n, dis, cut) => { const g = new T.Group(); if (dis) g.userData.dis = dis; const P = (p, id, u, v, vn) => id || dis || cut ? bent(s, n, p, id || 'x', u || {}, v, vn, dis, cut) : K.part(n, p), draw = B[n].make(s, g, P, cut); return { g, draw, d: B[n], n }; };

  /* frog: a body and jointed legs. pose 0: sitting, 1: stretched in the leap; pitch: angle of the body in the air */
  function frogRig(s, g, P) {
    const body = new T.Group(); body.add(P('body')); g.add(body); const dir = (h, d) => { V1.copy(d).normalize(); V2.set(0, 1, 0); V3.crossVectors(V1, V2).normalize(); V2.crossVectors(V3, V1); M.makeBasis(V1, V2, V3); h.quaternion.setFromRotationMatrix(M); };
    const L = [-1, 1].map(z => { const p = {}; for (const n of ['thigh', 'shank', 'tarsus', 'foot', 'arm', 'fore', 'hand']) { p[n] = P(n); g.add(p[n]); } return { z, p }; });
    const LEG = [['thigh', .45, [.74, .16, .66], [-.80, -.16, .46]], ['shank', .46, [-.93, -.13, .20], [-.98, -.10, -.06]], ['tarsus', .22, [.80, -.42, .34], [-1, -.10, -.04]], ['foot', 0, [.90, -.02, .42], [-1, -.16, .12]]], ARM = [['arm', .17, [-.30, -.78, .50], [-.86, -.36, .36]], ['fore', .20, [.40, -.80, .02], [-.95, -.20, -.05]], ['hand', 0, [.92, 0, -.30], [-1, -.1, .1]]];
    const pose = g.userData.pose = (e, pitch) => {
      const a = lerp(.42, pitch, e), y0 = lerp(.262, .20, e), rx = (x, y) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a) + y0]; body.rotation.z = a; body.position.y = y0;
      for (const { z, p } of L) for (const [C, j] of [[LEG, [-.33, .0, .095]], [ARM, [.17, -.015, .165]]]) { const q = rx(j[0], j[1]); let x = q[0], y = q[1], w = j[2] * z; for (const [n, l, d0, d1] of C) { const c = d1[0] * cos(pitch) - d1[1] * sin(pitch), d = d1[0] * sin(pitch) + d1[1] * cos(pitch), D = new T.Vector3(lerp(d0[0], c, e), lerp(d0[1], d, e), lerp(d0[2], d1[2], e) * z).normalize(); if (e > .02 && e < .98) D.y -= .001; p[n].position.set(x, max(y, n === 'foot' || n === 'hand' ? .02 : .03), w); dir(p[n], D); x += D.x * l; y += D.y * l; w += D.z * l; } }
    }; pose(0, 0); return t => { if (!g.userData.auto) { body.scale.y = 1 + .012 * sin(t * 5); } };
  }

  /* pedestal with a light ring */
  const pedestal = (s, g, x, r = .40, z = .02) => { const p = K.mesh(cyl(r, .030, 96), K.material('white'), [x, .015, z]), m = lamp(s, 0x12b5d6), q = K.mesh(torus(r - .015, .0055), m, [x, .031, z], false); g.add(p, q); return { m, q }; };

  /* ---------- one living being on its own carrier: a small disc that floats on a magnetic field ---------- */
  /* r: turn, tilt, hov: floats free above the disc, f: size factor */
  const IT = LAB.IT = {
    bacterium: { n: 'Bacterium', hov: 1, r: .3, dx: .28 }, blue: { n: 'Blue-green bacterium', hov: 1, r: .2 }, paramecium: { n: 'Paramecium', hov: 1, r: -.3 }, amoeba: { n: 'Amoeba', hov: 1, r: .3, tilt: .5 }, alga: { n: 'Green alga', hov: 1, r: 0 }, yeast: { n: 'Yeast', hov: 1, r: .2 }, mushroom: { n: 'Mushroom', r: 0 }, moss: { n: 'Moss', r: 0 }, fern: { n: 'Fern', r: .3 }, sunflower: { n: 'Sunflower', r: 0, f: 1.12 },
    jelly: { n: 'Jellyfish', hov: 1, r: 0 }, worm: { n: 'Earthworm', r: -.5, f: 1.1 }, snail: { n: 'Snail', r: -.35 }, butterfly: { n: 'Butterfly', hov: 1, r: .6, tilt: .7, f: .62 }, spider: { n: 'Spider', r: -.6 }, fish: { n: 'Rohu fish', hov: 1, r: -.3 }, frog: { n: 'Frog', r: -.5 }, lizard: { n: 'Lizard', r: -.4, f: 1.25 }, penguin: { n: 'Penguin', r: -.75, f: 1.1 }, parakeet: { n: 'Parakeet', hov: .3, r: -.4, f: 1.1 }, bat: { n: 'Bat', hov: 1, r: -.75, tilt: 0, pitch: .45, f: 1.15 }, elephant: { n: 'Elephant', r: -.45, f: 1.1 }, human: { n: 'Human', r: 0, f: 1.25 }, whale: { n: 'Whale', hov: 1, r: -.35, f: 1.2 }
  };
  const GEO = { disc: null };
  const item = LAB.item = (s, par, n, size) => { const q = IT[n], b = LAB.being(s, n), bx = b.d.box, k = size * (q.f || 1) / max(bx[1] - bx[0], (bx[3] - bx[2]) * 1.0), w = new T.Group(), h = new T.Group(), rr = size * .46, dm = lamp(s, 0x12b5d6); b.g.scale.setScalar(k); b.g.position.x = (q.dx || 0) * k - (bx[0] + bx[1]) / 2 * k * (n === 'bat' ? 0 : 1); if (n === 'spider') b.g.userData.y0 = 0; h.add(b.g); w.add(h);
    const disc = K.mesh(cyl(rr, .016, 56, rr * .93), K.material('dark')), ring = K.mesh(torus(rr * .95, .0045), dm, null, false); disc.position.y = .012; ring.position.y = .020; w.add(disc, ring); par.add(w); const base0 = .020 + (q.hov ? size * .16 * q.hov : 0) - (n === 'bat' ? -.32 * size : bx[2] * k); h.position.y = base0;
    return { n, w, h, b, q, k, size, dm, rr, top: base0 + bx[3] * k, draw(t, ph = 0) { b.draw(t + ph); h.rotation.y = q.r; b.g.rotation.x = q.tilt || 0; if (q.pitch) b.g.rotation.z = q.pitch; h.position.y = base0 + (q.hov ? .010 * sin(t * 1.5 + ph) + (b.g.userData.lift || 0) * k * .4 : 0); if (n === 'frog') { b.g.userData.auto = false; } if (n === 'bacterium') b.g.rotation.x = (b.g.userData.roll || 0) * .5; } }; };
  /* places inside a round group for n carriers, first one in the middle */
  const seats = (n, gap) => Array.from({ length: n }, (_, i) => { if (n === 1) return [0, 0]; if (n <= 4) { const a = i * TAU / n + (n === 2 ? 0 : -PI / 2), r = gap * (n === 2 ? .5 : n === 3 ? .58 : .71); return [cos(a) * r, sin(a) * r]; } const r = gap * .58 * sqrt(i + .35), a = i * 2.39996; return [cos(a) * r, sin(a) * r]; });

  /* ---------- 1 the mirror test: half of the body is cut away and replaced by the mirror picture of the other half ---------- */
  const SY = LAB.SY = { butterfly: { n: 'Butterfly', k: 1.06, rot: [PI / 2, PI / 2, 0], t: 1.6 }, human: { n: 'Human', k: 1.02, c: [0, .5, 0] }, starfish: { n: 'Starfish', k: 1.02 }, jelly: { n: 'Jellyfish', k: .98, rot: [PI / 2, 0, 0], c: [0, -.1, 0] }, sponge: { n: 'Sponge', k: .94, c: [.09, .5, 0] }, amoeba: { n: 'Amoeba', k: .84, rot: [0, 0, .35], c: [.07, .03, 0] } };
  const OFF = () => ({ value: new T.Vector4(0, 0, 0, 1) }), posed = (s, n, cut) => { const q = SY[n], b = LAB.being(s, n, null, cut), p = new T.Group(), w = new T.Group(), c = q.c || [0, 0, 0]; b.g.position.set(-c[0], -c[1], -c[2]); p.add(b.g); p.rotation.set(...(q.rot || [0, 0, 0])); p.scale.setScalar(q.k); b.draw(q.t || 0); if (n === 'butterfly') b.g.children.slice(-2).forEach((o, i) => { o.rotation.set(i ? .06 : -.06, 0, 0); }); w.add(p); return w; };
  /* how well both halves fit: points on the real model are mirrored and looked for on the other side */
  LAB.sym = n => K.once('sym' + n, () => {
    const s = { own: [] }, w = posed(s, n); w.updateWorldMatrix(true, true); const tri = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(); let A = 0;
    w.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position, I = o.geometry.index, m = I ? I.count : p.count; for (let i = 0; i < m; i += 3) { const v = [a, b, c].map((q, j) => q.fromBufferAttribute(p, I ? I.getX(i + j) : i + j).applyMatrix4(o.matrixWorld).clone()), ar = v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).length(); A += ar; tri.push([A, v]); } });
    const rn = K.rng(7), N = 7000, P = []; let j = 0; for (let i = 0; i < N; i++) { const q = (i + rn()) / N * A; while (tri[j][0] < q && j < tri.length - 1) j++; let u = rn(), v = rn(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const [x, y, z] = tri[j][1]; P.push([x.x + (y.x - x.x) * u + (z.x - x.x) * v, x.y + (y.y - x.y) * u + (z.y - x.y) * v, x.z + (y.z - x.z) * u + (z.z - x.z) * v]); }
    const h = .040, key = (x, y, z) => (x + 60) * 14641 + (y + 60) * 121 + z + 60, G = new Map(); P.forEach(p => { const k = key(floor(p[0] / h), floor(p[1] / h), floor(p[2] / h)); if (!G.has(k)) G.set(k, []); G.get(k).push(p); });
    const near = (x, y, z) => { const X = floor(x / h), Y = floor(y / h), Z = floor(z / h); for (let i = -1; i < 2; i++) for (let j2 = -1; j2 < 2; j2++) for (let k = -1; k < 2; k++) { const L = G.get(key(X + i, Y + j2, Z + k)); if (L) for (const p of L) if ((p[0] - x) ** 2 + (p[1] - y) ** 2 + (p[2] - z) ** 2 < h * h) return true; } return false; };
    const S = []; for (let d = 0; d < 180; d += 3) { const nx = cos(d * PI / 180), ny = sin(d * PI / 180); let ok = 0; for (let i = 0; i < N; i += 3) { const p = P[i], e = 2 * (p[0] * nx + p[1] * ny); if (near(p[0] - e * nx, p[1] - e * ny, p[2])) ok++; } S.push(ok / ceil(N / 3)); } s.own.forEach(m => m.dispose()); return S;
  }); const ceil = Math.ceil, FIT = LAB.FIT = .93;
  LAB.fit = (n, d) => { const S = LAB.sym(n), q = ((d % 180) + 180) % 180 / 3, i = floor(q) % 60; return lerp(S[i], S[(i + 1) % 60], q - floor(q)); };
  LAB.lines = n => { const S = LAB.sym(n); if (S.every(v => v > FIT)) return [Infinity, []]; const L = []; for (let i = 0; i < 60; i++) { const v = S[i], a = S[(i + 59) % 60], b = S[(i + 1) % 60]; if (v > FIT && v >= a && v > b) L.push(i * 3); } return [L.length, L]; };
  R.mirror = (s, X) => {
    const g = group(s, X), cx = -.22, y0 = .70, S = {}, cA = OFF(), cB = OFF(), get = n => { if (S[n]) return S[n]; const a = posed(s, n, cA), b = posed(s, n, cB), m = new T.Group(); m.add(b); m.matrixAutoUpdate = false; a.position.set(cx, y0, 0); b.position.set(0, 0, 0); g.add(a, m); return S[n] = { a, m }; };
    post(g, cx, .10, 0, 1); const fr = K.mesh(lit(new T.TorusGeometry(.60, .014, 16, 128)), K.material('steel'), [cx, y0, 0]); g.add(fr); const lm = lamp(s, 0x12b5d6); for (let i = 0; i < 24; i++) { const a = i * PI / 12, o = block(.004, i % 6 ? .022 : .040, .006, lm); o.position.set(cx + cos(a) * .60, y0 + sin(a) * .60, .015); o.rotation.z = a + PI / 2; o.castShadow = false; g.add(o); }
    const pl = new T.Group(), gm = lamp(s, 0x35c3e8, .22), gl = K.mesh(lit(new T.BoxGeometry(.006, 1.16, .56)), gm, null, false); gm.side = T.DoubleSide; pl.position.set(cx, y0, 0); pl.add(gl); for (const [w, h, x, y, z] of [[.010, 1.17, 0, 0, .28], [.010, 1.17, 0, 0, -.28]]) pl.add(K.mesh(lit(new T.BoxGeometry(w, h, .010)), lm, [x, y, z], false)); for (const q of [-1, 1]) { pl.add(K.mesh(lit(new T.BoxGeometry(.010, .010, .56)), lm, [0, q * .585, 0], false), K.mesh(sph(.026), K.material('dark'), [0, q * .60, 0])); } g.add(pl); const Z = new T.Matrix4();
    const r = base({ g, at: { a: no, m: no }, own: { init() { }, end: () => r.P.m === 'hand' ? T0 + .4 : T0 + 8.4, draw(t) {
      const P = r.P, n = P.k, o = get(n), u = max(0, t - T0), run = P.m !== 'hand', [cnt, L] = LAB.lines(n), sw = 180 * smooth(clamp(u / 6.4, 0, 1)), best = cnt === Infinity ? 180 : L.length ? (L[0] || 180) : 180; let ang = run ? u < 6.6 ? sw : lerp(180, best, smooth((u - 6.6) / 1.4)) : P.a; if (run && best === 180) ang = min(ang, 180); r.ang = ang; r.sw = run ? sw : 180; r.fit = LAB.fit(n, ang); r.end1 = !run || u > 6.6;
      for (const k in S) { S[k].a.visible = S[k] === o; S[k].m.visible = S[k] === o && P.v === 'mirror'; } const a = ang * PI / 180, nx = cos(a), ny = sin(a), w = nx * (X + cx) + ny * y0; pl.rotation.z = a; gm.opacity = .20; const e = P.v === 'mirror'; if (e) { cA.value.set(nx, ny, 0, w); cB.value.set(-nx, -ny, 0, -w); } else cA.value.set(0, 0, 0, 1);
      Z.set(1 - 2 * nx * nx, -2 * nx * ny, 0, 0, -2 * nx * ny, 1 - 2 * ny * ny, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); o.m.matrix.makeTranslation(cx, y0, 0).multiply(Z); o.m.matrixWorldNeedsUpdate = true; lm.color.setHex(r.fit > FIT ? 0x1fae5f : 0x12b5d6); r.at.a = [X + cx, y0 + .66, 0]; r.at.m = [X + cx - ny * .60, y0 + nx * .60, .28]; if (abs(ny) < .35 && nx > 0) r.at.m = [X + cx - ny * .60, y0 - nx * .56, .28]; } } }); return r;
  };

  /* ---------- 2 two plant plans, part by part ---------- */
  const PP = LAB.PP = { leaf: { n: 'Leaf', s: ['mleaf', 'dleaf'], k: .86, y: .20, dy: [1, .30, .16], d: [[.05, .55], [.16, .55]], t: 1.0 }, root: { n: 'Root', s: ['mroot', 'droot'], k: .78, y: .10, dy: [1, 0, 0], d: [[.18, .45], [.10, .50]], t: 1.22 }, stem: { n: 'Cut stem', s: ['mstem', 'dstem'], k: 1.0, y: .62, dy: [0, 0, 1], d: [[-.10, .16], [-.10, .27]], t: .48 }, flower: { n: 'Flower', s: ['mflower', 'dflower'], k: 1.0, y: .64, d: [[.30, .16], [.28, .10]], t: .5 }, seed: { n: 'Opened seed', s: ['mseed', 'dseed'], k: .95, y: .62, d: [[.10, -.18], [.12, .10]], t: .5 } };
  R.plants = (s, X) => {
    const g = group(s, X), xs = [-.86, .28], S = {}, U = { value: -1 }, A2 = { value: new T.Vector3(1, 0, 0) }, dye = m => K.patch(m, 'dye2', { u: { uD: U, uA: A2 }, fh: 'uniform float uD;uniform vec3 uA;', pre: '{float q=smoothstep(uD,uD-.05,vPw.y*uA.x+abs(vPw.x)*uA.y+uA.z);gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*vec3(.95,.03,.12),q);}' });
    const get = p => { if (S[p]) return S[p]; const q = PP[p], w = new T.Group(), L = q.s.map((n, i) => { const o = new T.Group(), h = new T.Group(); for (const c in window.LAB_ASSETS[n].geo) { const sw = {}; if (window.LAB_ASSETS[n].geo[c].dyem) sw.dyem = dye(own(s, 'dyem')); o.add(K.part(n, c, sw)); } o.scale.setScalar(q.k); h.add(o); h.position.set(xs[i], q.y, 0); w.add(h); return h; }); g.add(w); return S[p] = { w, L }; };
    const lm = [0x12b5d6, 0xf08a1a].map(c => lamp(s, c)); xs.forEach((x, i) => g.add(K.mesh(cyl(.30, .030, 96), K.material('dark'), [x, .015, 0]), K.mesh(torus(.285, .0055), lm[i], [x, .031, 0], false))); const jars = xs.map(x => { const j = new T.Group(), wm = own(s, 'wat'); wm.color.setHex(0xd01838); j.add(K.mesh(lit(new T.CylinderGeometry(.10, .10, .13, 48)), wm, [0, .10, 0], false), K.mesh(lit(new T.CylinderGeometry(.106, .106, .20, 48, 1, true)), K.material('glass'), [0, .13, 0], false)); j.position.set(x, 0, 0); g.add(j); return j; });
    const tank = xs.map(x => { const j = new T.Group(), wm = own(s, 'wat'); wm.color.setHex(0xd01838); j.add(K.mesh(lit(new T.CylinderGeometry(.285, .285, 1, 64)), wm, [0, .5, 0], false)); j.position.set(x, .032, 0); g.add(j); return j; });
    const r = base({ g, at: { a: no, b: no, da: no, db: no }, own: { init() { }, end: () => T0 + 5, draw(t) {
      const P = r.P, p = P.p, q = PP[p], o = get(p), u = max(0, t - T0), d = P.d === 'yes' && p !== 'flower' && p !== 'seed'; for (const k in S) S[k].w.visible = S[k] === o; const e = smooth((u - .4) / 4); r.e = d ? e : 1; if (q.dy) A2.value.set(...(p === 'leaf' ? [1, .30, .16] : p === 'root' ? [1, 0, 0] : [0, 0, 0])); U.value = d ? p === 'leaf' ? 1.30 * e : p === 'root' ? 1.05 * e + (e > 0 ? .02 : 0) : e > .4 ? .5 : -.5 : -5; if (d && e === 0) U.value = -5; if (d && p === 'stem') U.value = -.05 + .05 * 2 * e;
      o.L.forEach((h, i) => { h.rotation.y = (p === 'root' ? u * .35 : .28 * sin(u * .7) + (i ? -.12 : .12)); h.rotation.x = p === 'seed' || p === 'stem' || p === 'flower' ? -.10 : 0; h.scale.setScalar(.92 + .08 * smooth(u / .5)); h.position.y = q.y + (p === 'leaf' || p === 'root' ? 0 : .008 * sin(t * 1.5 + i * 2)); const pt = at(h, q.d[i][0] * q.k, q.d[i][1] * q.k, .03); r.at[i ? 'db' : 'da'] = pt; r.at[i ? 'b' : 'a'] = [X + xs[i], q.y + q.t * q.k + .03, 0]; }); jars.forEach(j => { j.visible = p === 'leaf'; j.children[0].visible = d; }); tank.forEach(j => { j.visible = p === 'root' && d; j.scale.y = .26; }); } } }); return r;
  };

  /* ---------- 3 what holds a body up: a scanner ring makes the outside clear ---------- */
  const SU = LAB.SU = { fish: { n: 'Rohu fish', k: 1.45, c: [0, .04], ax: 0, r: [-.52, .52], R: .36, in: ['fishbone', ['b']], tag: [-.12, .02], gh: 0x7fb4d8 }, human: { n: 'Human', k: 1.10, c: [0, .5], ax: 1, r: [-.52, .52], R: .33, in: ['humanbone', ['b']], tag: [0, .575], gh: 0xd8a890 }, ladybird: { n: 'Ladybird', k: 1.05, c: [.10, .24], ax: 0, r: [-.66, .66], R: .62, in: ['ladyin', ['soft']], tag: [.1, .5], gh: 0x1c84c8 }, worm: { n: 'Earthworm', k: 1.30, c: [0, 0], ax: 0, r: [-.52, .52], R: .33, in: ['wormpiece', ['soft', 'fluid']], tag: [.05, .12], gh: 0xd89a88 } };
  R.support = (s, X) => {
    const g = group(s, X), cx = -.24, y0 = .66, cA = OFF(), cB = OFF(), S = {}, lm = lamp(s, 0x12b5d6), ghost = q => { const m = K.glass(new T.MeshStandardMaterial({ color: q.gh, roughness: .12, transparent: true, depthWrite: false }), .05, q.gh === 0x1c84c8 ? .85 : .42, 1.7); return m; };
    const get = n => { if (S[n]) return S[n]; const q = SU[n], w = new T.Group(), i = new T.Group(), mk = (set, parts, cut, gm) => parts.forEach(p => { const sw = {}; for (const m in window.LAB_ASSETS[set].geo[p]) { let x; if (gm) { x = new T.MeshStandardMaterial({ color: q.gh, roughness: .12, transparent: true, depthWrite: false }); cutm(x, cut); K.glass(x, .05, n === 'ladybird' ? .85 : .42, 1.7); x.side = n === 'human' ? T.FrontSide : T.FrontSide; x.color.convertSRGBToLinear(); s.own.push(x); } else { x = own(s, m === 'bodyg' ? 'satin' : m); if (m === 'bodyg') { x.color.setHex(0xc99a7c); x.roughness = .55; } cutm(x, cut); x.side = T.DoubleSide; } sw[m] = x; } const o = K.part(set, p, sw); if (gm) o.children.forEach(c => { c.castShadow = false; }); i.add(o); }); const sk = { fish: ['fish', ['body']], human: ['human', ['full']], ladybird: ['ladybird', ['all']], worm: ['wormpiece', ['skin']] }[n]; mk(sk[0], sk[1], cA); mk(q.in[0], q.in[1], cB); mk(sk[0], sk[1], cB, true); i.position.set(-q.c[0], -q.c[1], 0); w.add(i); w.scale.setScalar(q.k); w.position.set(cx, y0, 0); if (n === 'fish' || n === 'worm') w.rotation.y = 0; g.add(w); return S[n] = { w, i, q }; };
    const gate = new T.Group(), rg = K.mesh(lit(new T.TorusGeometry(1, .035, 20, 128).rotateY(PI / 2)), K.material('white')), rl = K.mesh(lit(new T.TorusGeometry(.965, .010, 12, 128).rotateY(PI / 2)), lm, null, false), sm = lamp(s, 0x12b5d6, .10), sh = K.mesh(lit(new T.CylinderGeometry(.96, .96, .004, 96).rotateZ(PI / 2)), sm, null, false); gate.add(rg, rl, sh); g.add(gate); const rail = [-1, 1].map(z => { const o = K.mesh(cyl(.016, 1.75, 24).rotateZ(PI / 2), K.material('steel'), [cx, .018, z * .22]); g.add(o); return o; }), leg = K.mesh(lit(new T.BoxGeometry(.05, .16, .30)), K.material('dark'), [cx, .10, 0]), tow = [-1, 1].map(x => { const o = K.mesh(cyl(.016, 1.30, 24), K.material('steel'), [cx + x * .52, .65, 0]); g.add(o); return o; }), stand = K.mesh(cyl(.30, .030, 64), K.material('dark'), [cx, .015, 0]); g.add(leg, stand);
    const r = base({ g, at: { a: no, h: no }, own: { init() { }, end: () => r.P.m === 'hand' ? T0 + .4 : T0 + 9, draw(t) {
      const P = r.P, n = P.k, o = get(n), q = o.q, u = max(0, t - T0), y = q.ax === 1, hand = P.m === 'hand'; for (const k in S) S[k].w.visible = S[k] === o; const e = hand ? P.x / 100 : smooth((u - .3) / 4); r.e = e; const lo = q.r[0] * q.k, hi = q.r[1] * q.k, p = lerp(hi, lo, e);
      const L = n === 'worm' && !hand && u > 5 ? 1 + .22 * sin((u - 5) * PI / 2) ** 1 * 1 : 1; r.L = n === 'worm' ? n === 'worm' && hand ? 1 : L : 1; o.w.scale.set(q.k * r.L, q.k / sqrt(r.L), q.k / sqrt(r.L)); const W = y ? y0 + p : X + cx + p; if (y) { cA.value.set(0, 1, 0, W); cB.value.set(0, -1, 0, -W); } else { cA.value.set(1, 0, 0, W); cB.value.set(-1, 0, 0, -W); } if (e >= .999) { cB.value.set(0, 0, 0, 1); cA.value.set(0, 0, 0, -1); }
      const out = e > .999 ? 1 : 0, gp = lerp(hi, lo, e) - (out ? .04 : 0); gate.scale.setScalar(q.R * (y ? 1 : 1)); gate.scale.x = .8; gate.rotation.z = y ? PI / 2 : 0; gate.position.set(y ? cx : cx + gp, y ? y0 + gp : y0, 0); const gr = q.R; rail.forEach(m => { m.visible = !y; }); leg.visible = !y; leg.position.x = cx + gp; leg.scale.y = (y0 - gr) / .16 * 1; leg.position.y = (y0 - gr) / 2; tow.forEach((m, i) => { m.visible = y; m.position.x = cx + (i ? 1 : -1) * gr; }); stand.visible = y; sm.opacity = .08 + .04 * sin(t * 6); r.at.a = [X + cx + (y ? 0 : 0), y0 + (y ? .60 : .02 + ({ fish: .36, ladybird: .63, worm: .34 })[n]), 0]; const tx = (q.tag[0] - q.c[0]) * q.k, ty = (q.tag[1] - q.c[1]) * q.k; r.at.h = (y ? ty > p : tx > p) || out ? [X + cx + tx * r.L, y0 + ty, .10] : no; } } }); return r;
  };

  /* ---------- 4 a drop on four surfaces, and the surface under the lens ---------- */
  const DR = LAB.DR = { lotus: { n: 'Lotus leaf', th: 160, roll: 4, set: 'cl_lotus', t: 'Tiny wax bumps' }, wing: { n: 'Butterfly wing', th: 150, roll: 10, set: 'cl_wing', t: 'Overlapping scales' }, feather: { n: 'Duck feather', th: 135, roll: 18, set: 'cl_feather', t: 'Barbs with small hooks' }, skin: { n: 'Human skin', th: 90, roll: 99, set: 'cl_skin', t: 'Flat cells, furrows and hairs' } };
  /* shape of a small drop: part of a ball with the given edge angle; the volume is the same for all */
  LAB.cap = th => { const a = th * PI / 180, c = cos(a), R = Math.cbrt(3 * 1 / (PI * (2 + c) * (1 - c) ** 2)); return { R, h: R * (1 - c), foot: R * sin(a), cy: -R * c }; };
  R.drop = (s, X) => {
    const g = group(s, X), px = -.84, py = .52, lx = .30, Rp = .40, V = .050, tb = new T.Group(), S = {}, D = {}; tb.position.set(px, py, 0); g.add(tb); tb.add(K.mesh(cyl(Rp + .04, .030, 96), K.material('dark'), [0, -.030, 0]), K.mesh(torus(Rp + .030, .006), lamp(s, 0x12b5d6), [0, -.012, 0], false)); post(g, px, py - .06, 0, 1); g.add(K.mesh(sph(.040), K.material('steel'), [px, py - .06, 0])); for (const n in DR) { const o = K.part('samples', n); o.scale.setScalar(Rp * 2); tb.add(o); S[n] = o; }
    const wm = own(s, 'satin'); wm.color.setHex(0x2f9ae0).convertSRGBToLinear(); wm.roughness = .04; wm.transparent = true; wm.opacity = .80; for (const n in DR) { const c = LAB.cap(DR[n].th), pr = [], a1 = DR[n].th * PI / 180, k = 30; for (let i = 0; i <= k; i++) { const a = a1 * (1 - i / k); pr.push(new T.Vector2(max(1e-4, c.R * sin(a)), c.cy + c.R * cos(a))); } const o = K.mesh(lit(new T.LatheGeometry(pr, 48)), wm, null, false); o.scale.setScalar(V * 1.6); tb.add(o); D[n] = o; } const fall = K.mesh(sph(Math.cbrt(3 / (4 * PI)) * V * 1.6, 32, 20), wm, null, false); g.add(fall);
    const pip = new T.Group(); pip.add(K.mesh(lit(new T.CylinderGeometry(.020, .006, .16, 24)), K.material('glass'), [0, .08, 0], false), K.mesh(cyl(.026, .10, 24), K.material('dark'), [0, .20, 0])); g.add(pip); const bowl = K.mesh(lit(new T.LatheGeometry([[.001, .010], [.10, .012], [.16, .05], [.17, .09], [.16, .09], [.15, .055], [.10, .03], [.001, .028]].map(q => new T.Vector2(...q)), 64)), K.material('white'), [px + .60, 0, 0]); g.add(bowl);
    const NG = 70, gm = own(s, 'black'), gr = many(s, tb, sph(.0056, 8, 6), gm, NG), rn = K.rng(5), GP = Array.from({ length: NG }, () => { const a = rn() * TAU, q = sqrt(rn()) * .36; return [cos(a) * q, sin(a) * q]; });
    const lens = new T.Group(), LS = {}; lens.position.set(lx, .66, 0); lens.rotation.x = .80; g.add(lens); post(g, lx, .34, -.05, 1); const lr = lamp(s, 0x12b5d6); lens.add(K.mesh(torus(.455, .020), K.material('steel'), [0, .02, 0]), K.mesh(torus(.432, .006), lr, [0, .035, 0], false)); for (const n in DR) { const o = K.part(DR[n].set, 'all'); o.scale.setScalar(.84); lens.add(o); LS[n] = o; }
    const cm = lamp(s, 0x12b5d6, .10), cn = K.mesh(lit(new T.CylinderGeometry(1, 1, 1, 48, 1, true)), cm, null, false); cm.side = T.DoubleSide; cn.frustumCulled = false; g.add(cn); { const p = cn.geometry.attributes.position; lens.updateWorldMatrix(true, false); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, q = V1.set(cos(a) * .43, .02, sin(a) * .43).applyMatrix4(lens.matrix); p.setXYZ(i, q.x, q.y, q.z); p.setXYZ(i + 49, px + .16 + cos(a) * .012, py + .010, .10 + sin(a) * .012); } p.needsUpdate = true; }
    /* times of the motion: start of rolling, way to the edge, free fall into the bowl */
    const G0 = 9.81 * .10, X0 = -.20, plan = (q, a) => { const al = a * PI / 180, acc = G0 * max(.05, sin(al) - sin(q.roll * PI / 180) * .8), te = sqrt(2 * (Rp - X0) / acc), ve = acc * te, yE = py - Rp * sin(al) + .03, vy = ve * sin(al), hF = max(.01, yE - .055), tb = (-vy + sqrt(vy * vy + 2 * G0 * hF)) / G0; return { acc, te, ve, tb, tr: sqrt(2 * .40 / G0) + 1.1 + .6 * q.roll / max(a, .01), xL: px + Rp * cos(al) + .03 * sin(al) + ve * cos(al) * tb }; };
    const r = base({ g, at: { a: no, b: no, d: no, l: no }, own: { init() { }, end: () => { const q = DR[r.P.k]; if (r.P.a < q.roll) return T0 + 3.8; const m = plan(q, r.P.a); return T0 + .4 + m.tr + m.te + m.tb + .9; }, draw(t) {
      const P = r.P, n = P.k, q = DR[n], u = max(0, t - T0), c = LAB.cap(q.th), v = V * 1.6; for (const k in DR) { S[k].visible = D[k].visible = LS[k].visible = k === n; } const y1 = .42, x0 = -.20, g0 = 9.81 * .10, tf = sqrt(2 * (y1 - .02) / g0), w = u - .4, land = w > tf, tl = clamp((w - tf - .5) / 1.2, 0, 1), al = P.a * smooth(tl) * PI / 180; tb.rotation.z = -al; r.al = al * 180 / PI; r.land = land; r.rolls = P.a >= q.roll; const d = D[n];
      d.visible = land; fall.visible = !land; fall.scale.setScalar(1); fall.position.set(px + x0, py + .01 + c.h * v * .5 + max(0, w > 0 ? y1 - .5 * g0 * w * w : y1), 0); pip.position.set(px + x0, py + y1 + .07, 0); pip.visible = tl < .5 || true; pip.position.y += .25 * smooth(tl);
      const ar = q.roll * PI / 180, aM = P.a * PI / 180; let x = x0; r.go = false; if (r.rolls) { const f = q.roll / max(P.a, .01), tr = plan(q, P.a).tr, k = u - .4 - tr; if (k > 0) { r.go = true; const acc = plan(q, P.a).acc; x = x0 + .5 * acc * k * k; r.ac = 9.81 * max(0, sin(aM) - sin(ar)); } } r.x = x; const sq = land ? 1 - .22 * exp(-(w - tf) * 6) * cos((w - tf) * 28) : 1; d.scale.set(v / sqrt(sq), v * sq, v / sqrt(sq)); d.position.set(min(x, 9), .004, 0);
      const lean = land && !r.rolls ? al * .25 : 0; d.rotation.z = -lean * 0; r.off = false; if (x > Rp) { /* free fall from the edge */ const { te, ve, tr, tb: tB } = plan(q, P.a), k = min(u - .4 - tr - te, tB); d.visible = false; r.off = true; const e = at(tb, Rp, .03, 0), fx = e[0] - X + ve * cos(al) * k, fy = e[1] - ve * sin(al) * k - .5 * g0 * k * k; fall.visible = true; fall.scale.set(k >= tB ? 1.35 : 1, k >= tB ? .55 : 1, k >= tB ? 1.35 : 1); fall.position.set(fx, fy, 0); }
      const rr = c.R * v; GP.forEach(([a, b], i) => { const gone = r.go && abs(b) < rr && a > x0 - rr && a < x; gr.put(i, a, .006, b, gone ? 0 : 1); }); gr.done(); r.clean = r.off;
      bowl.position.x = r.rolls ? plan(q, P.a).xL : px + Rp + .16; r.at.a = [X + px, py + .02, Rp + .05]; const dp = land && !r.off ? at(tb, x, c.h * v + .02, 0) : [fall.position.x + X, fall.position.y + .05, 0]; r.at.d = fall.visible || d.visible ? dp : no; r.at.b = [X + lx, .66 + .36, -.25]; r.at.l = [X + lx, .66 - .33, .30]; } } }); return r;
  };

  /* ---------- 5 beaks as levers ---------- */
  const BK = LAB.BK = { b1: { n: 'Small ground finch', set: 'finch1', F: 4.7, L: .30, h: .80, w: 'short and small' }, b2: { n: 'Cactus finch', set: 'finch2', F: 7.2, L: .47, h: .92, w: 'long and thin' }, b3: { n: 'Medium ground finch', set: 'finch3', F: 26.6, L: .40, h: 1, w: 'deep and strong' } }, SE = LAB.SE = { soft: { n: 'Soft seed', F: 5, r: .034, c: 0xc9b070 }, mid: { n: 'Medium seed', F: 20, r: .044, c: 0xa8763a }, hard: { n: 'Hard seed', F: 45, r: .054, c: 0x6a4424 } };
  LAB.bite = (k, x) => BK[k].F * 100 / x;
  R.beak = (s, X) => {
    const g = group(s, X), B0 = -1.06, k0 = 1.10, H = {}; g.add(K.mesh(cyl(.40, .07, 96, .38), K.material('dark'), [B0, .035, 0]), K.mesh(torus(.375, .006), lamp(s, 0x12b5d6), [B0, .072, 0], false)); const get = n => { if (H[n]) return H[n]; const w = new T.Group(), q = BK[n], lo = K.part(q.set, 'low'); w.add(K.part(q.set, 'head'), K.part(q.set, 'up'), lo); w.scale.setScalar(k0); w.position.set(B0 + .44 * q.h, .07 + .74 * q.h, 0); g.add(w); return H[n] = { w, lo }; };
    const sm = own(s, 'black'); sm.roughness = .55; const km = own(s, 'satin'); km.color.setHex(0xf6ecc8); const half = [0, 1].map(i => { const o = new T.Group(), a = K.mesh(lit(new T.SphereGeometry(1, 40, 20, 0, TAU, 0, PI / 2)), sm), b = K.mesh(lit(new T.CircleGeometry(.96, 40).rotateX(PI / 2)), km); a.scale.set(1.25, 1, .95); b.scale.set(1.25, 1, .95); b.material.side = T.DoubleSide; o.add(a, b); if (i) o.scale.y = -1; const w = new T.Group(); w.add(o); g.add(w); return w; });
    const am = lamp(s, 0xe0304e), ar = [0, 1].map(i => { const o = new T.Group(); o.add(K.mesh(cyl(.0085, 1, 16).translate(0, .5, 0), am, null, false), K.mesh(lit(new T.ConeGeometry(.024, .050, 24)), am, null, false)); g.add(o); return o; }), hg = K.mesh(torus(.030, .006).rotateX(PI / 2), lamp(s, 0x12b5d6), [0, 0, .30], false); g.add(hg); const pan = K.mesh(cyl(.26, .020, 64), K.material('white'), [-.20, .010, .05]); g.add(pan);
    const r = base({ g, at: { a: no, s: no, h: no, f: no }, own: { init() { }, end: () => T0 + 6, draw(t) {
      const P = r.P, q = BK[P.k], bx = B0 + .44 * q.h, by = .07 + .74 * q.h, o = get(P.k), e = SE[P.f], u = max(0, t - T0); for (const k in H) H[k].w.visible = H[k] === o; const F = LAB.bite(P.k, P.x), x = q.L * P.x / 100, sag = -.030 * q.L * (P.x / 100) ** 2, rs = e.r, ok = F >= e.F, inn = smooth((u - .3) / 1), pr = clamp((u - 1.9) / 1.8, 0, 1), f = min(F, ok ? e.F : F) * smooth(pr), hit = ok && pr >= 1, w = u - 3.7; r.F = F; r.f = hit ? 0 : f; r.ok = ok; r.hit = hit; r.pr = pr;
      const phi = 2 * atan(rs / x) + .02, open = lerp(phi + .16, phi, smooth((u - 1.3) / .5)); o.lo.rotation.z = -(u < .02 ? .0 : hit ? phi * max(0, 1 - w / .10) : open * smooth(u / .3)); if (u <= .02) o.lo.rotation.z = 0; sm.color.setHex(e.c).convertSRGBToLinear(); const sx = bx + x * k0 + (1 - inn) * .55, sy = by + (sag - rs) * k0 - (1 - inn) * .05, R0 = rs * k0; const shake = !ok && pr >= 1 ? .0015 * sin(t * 70) : 0;
      half.forEach((h, i) => { h.scale.setScalar(R0); if (!hit) { h.position.set(sx, sy + shake, 0); h.rotation.set(0, 0, 0); } else { const z = i ? 1 : -1, y = sy + z * -.0 + (i ? -.05 : .10) * w - .5 * 2.2 * w * w, tl = .045 + R0 * .5, fy = max(tl - .025, y); h.position.set(sx + (i ? .10 : .22) * min(w, .75), fy, z * .16 * min(w, .75) + .02); const ro = min(w, .75) * 4; h.rotation.set(z * ro * (i ? .8 : 1.1), 0, ro * .5); } h.visible = u > .02; });
      const len = clamp(.05 + r.f * .0062, 0, .36); ar.forEach((h, i) => { const z = i ? -1 : 1; h.visible = r.f > .3; h.position.set(sx, sy + z * (R0 + .02 + len) * 1, .15); h.scale.set(1, 1, 1); h.children[0].scale.y = len; h.children[0].rotation.z = i ? 0 : PI; h.children[1].position.y = -z * len; h.children[1].rotation.z = i ? 0 : PI; }); hg.position.set(bx, by, .30 * (P.k === 'b1' ? .72 : P.k === 'b2' ? .80 : .9));
      r.at.a = [X + bx - .14, by + .50 * q.h, 0]; r.at.h = [X + bx, by - .0, .30]; r.at.s = hit ? [X + half[0].position.x, half[0].position.y + R0 + .01, half[0].position.z] : u > .02 ? [X + sx, sy - R0, .02] : no; r.at.f = r.f > .3 ? [X + sx, sy + R0 + len + .03, .22] : no; } } }); return r;
  }; const atan = Math.atan;
})();
/* ===== tabs ===== */
(function () {
  const LAB = window.LAB, F = LAB.fmt, vec = f => v => v.set(...f()), C = LAB.C, { min, max, round, floor, PI, sqrt } = Math, OK = '#7fe0a0', D = [1.18, -.98, -.36, .80];
  const manual = () => LAB.app.mode === 'manual', opt = (v, label) => ({ v, label }), wipe = o => { for (const k in o) delete o[k]; }, last = (got, n, none) => { const q = Object.values(got).slice(-n); return q.length ? q : [none]; }, eq = s => s.done ? 'equation rest' : 'equation', low = q => q[0].toLowerCase() + q.slice(1);
  const std = (s, got) => ({ clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, onParam: () => 'play' });
  const BYHAND = (key, a, b) => ({ key, type: 'choice', label: a, def: 'auto', options: [opt('auto', 'By itself'), opt('hand', b || 'I move it')] });

  /* ---------- 1 ---------- */
  const SY = LAB.SY, SK = Object.keys(SY), pct = v => round(v * 100) + ' %', NL = k => { const [n] = LAB.lines(k); return n === Infinity ? 'every direction' : n === 0 ? 'none' : n === 1 ? 'one' : { 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six' }[n] || String(n); }, KIND = k => { const [n] = LAB.lines(k); return n === 0 ? 'no symmetry' : n === 1 ? 'bilateral' : 'radial'; };
  LAB.KIND = KIND; LAB.NL = NL;
  LAB.tabs.push({
    nav: 'Mirror test', title: 'Where does the mirror fit?', startLabel: 'Turn the mirror', again: 'Turn it again', hold: 1.6, table: true, tableTitle: 'Your mirror tests',
    explain: 'A glass mirror turns around the middle of the body. The computer mirrors thousands of points of the real model and checks how many find a partner on the other side.',
    params: [{ key: 'k', type: 'choice', label: 'Life form', def: 'butterfly', options: SK.map(k => opt(k, SY[k].n)) }, { key: 'v', type: 'choice', label: 'Picture', def: 'whole', options: [opt('whole', 'Whole body'), opt('mirror', 'Half and its mirror image')] }, BYHAND('m', 'Mirror moves', 'I turn it'), { key: 'a', type: 'range', label: 'Direction of the mirror', min: 0, max: 180, step: 3, def: 45, unit: '°', dec: 0 }],
    reads: [{ k: 'f', label: 'Fit of both halves', c: 'teal' }, { k: 'a', label: 'Direction', c: 'cyan' }, { k: 'n', label: 'Mirror lines found', c: 'amber' }, { k: 's', label: 'Symmetry', c: 'net' }],
    steps: ['Test the butterfly. In how many directions does the mirror fit?', 'Choose "Half and its mirror image" and turn the mirror by hand. What strange animals appear?', 'Find all five mirror lines of the starfish.', 'Which two life forms have no mirror line?', 'Fold a leaf along its middle. Do both halves fit?'],
    remember: ['Bilateral symmetry: one mirror line, a left and a right side. Most of these animals move with the head first.', 'Radial symmetry: several mirror lines through the centre, like a wheel.', 'Some bodies, such as many sponges, have no symmetry.'],
    auto: [['butterfly', 'whole'], ['human', 'mirror'], ['starfish', 'mirror'], ['jelly', 'whole'], ['sponge', 'mirror'], ['amoeba', 'mirror']].map(([k, v]) => ({ set: { k, v, m: 'auto' }, get say() { return `${SY[k].n}: mirror lines, ${NL(k)}. ${KIND(k) === 'no symmetry' ? 'No symmetry.' : (KIND(k) === 'radial' ? 'Radial' : 'Bilateral') + ' symmetry.'}`; } })),
    note: 'Not to scale. A mirror line counts if at least 93 % of the points find a partner nearby. The models are more regular than real bodies.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.mirror(s, 0), mon = s.display(...D), got = {}, k = () => s.P.k, all = () => r.end1 && s.P.m !== 'hand' || s.P.m === 'hand';
      Object.assign(s, std(s, got), { cam: { target: [.05, .66, .02], dir: [.16, .13, 1], w: 3.0, h: 1.62, wNarrow: 2.1, tNarrow: [-.20, .68, .02] }, targets: () => [r.g], onParam: q => { if (q === 'a') { if (s.P.m !== 'hand') { s.P.m = 'hand'; return 'play'; } return ''; } return q === 'v' ? '' : 'play'; }, after() { if (manual()) { const q = s.P.m === 'hand' ? k() + s.P.a : k(); delete got[q]; got[q] = s.P.m === 'hand' ? [SY[k()].n, s.P.a + '°', pct(LAB.fit(k(), s.P.a))] : [SY[k()].n, 'all', 'lines: ' + NL(k())]; } },
        sync() { r.draw(s.t); const S = LAB.sym(k()), n = floor((s.P.m === 'hand' ? 180 : r.sw) / 3); mon.set([k(), n, round(r.ang), s.done].join('|'), (g, W, H) => { const x = 110, y = 96, w = W - 170, h = 320, Y = v => y + h * (1 - (v - .2) / .8); LAB.txt(g, 'Fit of both halves in %', 56, 46, 36, C.T, 720, 'left'); g.fillStyle = '#0d2434'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(127,224,160,.16)'; g.fillRect(x, Y(1), w, Y(LAB.FIT) - Y(1)); for (const v of [.2, .4, .6, .8, 1]) { g.strokeStyle = 'rgba(147,173,186,.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, Y(v)); g.lineTo(x + w, Y(v)); g.stroke(); LAB.txt(g, String(round(v * 100)), x - 14, Y(v), 26, C.M, 650, 'right'); } for (const v of [0, 45, 90, 135, 180]) LAB.txt(g, v + '°', x + w * v / 180, y + h + 24, 26, C.M, 650); g.strokeStyle = C.K; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= n; i++) { const X = x + w * i / 60, v = Y(max(.2, S[i % 60])); i ? g.lineTo(X, v) : g.moveTo(X, v); } g.stroke(); const X = x + w * r.ang / 180; g.strokeStyle = C.E; g.lineWidth = 3; g.beginPath(); g.moveTo(X, y); g.lineTo(X, y + h); g.stroke(); g.fillStyle = C.E; g.beginPath(); g.arc(X, Y(max(.2, r.fit)), 12, 0, 7); g.fill(); LAB.txt(g, r.fit > LAB.FIT ? 'the mirror fits: ' + pct(r.fit) : pct(r.fit) + ' fit', W / 2, H - 42, 38, r.fit > LAB.FIT ? OK : C.E, 800); }); },
        read() { const e = r.end1 && s.P.m !== 'hand'; return { r: { f: pct(r.fit), a: round(r.ang) % 180 + '°', n: e ? NL(k()) : s.P.m === 'hand' ? 'you search' : '...', s: e ? KIND(k()) : '...' }, table: { head: ['Life form', 'Direction', { t: 'Result', c: 'teal' }], rows: last(got, 10, ['–', '–', '–']) }, verdict: !e ? ['equation', r.fit > LAB.FIT ? 'Here the mirror fits' : 'Here the mirror does not fit', r.fit > LAB.FIT ? 'Both halves look alike: ' + pct(r.fit) + ' of the points find a partner.' : 'Only ' + pct(r.fit) + ' of the points find a partner.'] : [eq(s), SY[k()].n + ': ' + KIND(k()) + (KIND(k()) === 'no symmetry' ? '' : ' symmetry'), { 'no symmetry': 'No direction gives two equal halves.', bilateral: 'Only one direction fits: the body has a left and a right side.', radial: k() === 'jelly' ? 'The round bell fits in every direction we tested.' : 'Five directions fit, one through each arm.' }[KIND(k())]] }; },
        labels: [{ cls: 'gold', pr: 20, text: () => SY[k()].n, at: vec(() => r.at.a), lift: 6 }, { cls: 'cyan', pr: 12, text: () => 'Mirror ' + round(r.ang) % 180 + '°', at: vec(() => r.at.m), lift: 10 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 2 ---------- */
  const PP = LAB.PP, PK = Object.keys(PP), TX = { leaf: ['side by side', 'form a net', 'Veins', 'Coloured water rises in the veins. On the left it runs in side-by-side lines, on the right through a net.'], root: ['a bundle of thin roots', 'one main root', 'Roots', 'Fibrous roots hold the upper soil. A tap root goes deep and has side roots.'], stem: ['scattered', 'in a ring', 'Bundles', 'The bundles are cut tubes for water and food. Only the water tubes turn red.'], flower: ['parts in threes', 'parts in fives', 'Petals', 'Count the petals: 6 is two times 3, and 5 is one time 5. Other flowers of the right group have 4.'], seed: ['one', 'two', 'Seed leaves', 'Mono means one, di means two. The groups are named after the seed leaves, called cotyledons.'] }, LB = { leaf: ['Parallel veins', 'Net of veins'], root: ['Fibrous roots', 'Tap root'], stem: ['Scattered bundles', 'Ring of bundles'], flower: ['2 × 3 petals', '5 petals'], seed: ['One seed leaf', 'Two seed leaves'] }, WHO = { leaf: ['Grass type', 'Bean type'], root: ['Maize type', 'Mustard type'], stem: ['Maize type', 'Sunflower type'], flower: ['Lily', 'Wild rose'], seed: ['Maize', 'Bean'] };
  LAB.tabs.push({
    nav: 'Two plant plans', title: 'Can one leaf tell you the root?', startLabel: 'Observe', again: 'Observe again', hold: 1.6, table: true, tableTitle: 'Your plant table',
    explain: 'Flowering plants follow two main plans. Compare the same part of both. Coloured water shows the path of the water.',
    params: [{ key: 'p', type: 'choice', label: 'Plant part', def: 'leaf', options: PK.map(k => opt(k, PP[k].n)) }, { key: 'd', type: 'choice', label: 'Coloured water', def: 'yes', options: [opt('yes', 'Add'), opt('no', 'Leave out')] }],
    reads: [{ k: 'p', label: 'We look at', c: 'net' }, { k: 'a', label: 'Monocot (blue ring)', c: 'cyan' }, { k: 'b', label: 'Dicot (orange ring)', c: 'amber' }, { k: 'w', label: 'Water path', c: 'teal' }],
    steps: ['Observe all five parts. Fill in the table.', 'Zoom in on the leaf. How do the thin veins run?', 'Look at the cut stems. How are the bundles placed?', 'You find a leaf with parallel veins. Which root do you expect?', 'Test it outside: compare grass and a bean or mustard plant.'],
    remember: ['Monocots: one seed leaf, parallel veins, fibrous roots, flower parts in threes.', 'Dicots: two seed leaves, net veins, a tap root, flower parts in fours or fives.', 'Traits often go together. So one trait lets you predict others, but there are exceptions.'],
    auto: PK.map(k => ({ set: { p: k, d: 'yes' }, say: `${PP[k].n}: ${low(LB[k][0])} on the left, ${low(LB[k][1])} on the right.` })),
    note: 'Not to scale. The parts come from typical plants of each group, not from one single plant. The way of the water is speeded up. There are exceptions to these rules.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.plants(s, 0), mon = s.display(1.42, -1.0, -.36, .80), got = {}, p = () => s.P.p, wet = () => s.P.d === 'yes' && ['leaf', 'root', 'stem'].includes(p());
      Object.assign(s, std(s, got), { cam: { target: [.12, .58, .02], dir: [.02, .15, 1], w: 3.3, h: 1.55, wNarrow: 2.1, tNarrow: [-.29, .56, .02] }, targets: () => [r.g], after() { if (manual()) { delete got[p()]; got[p()] = [TX[p()][2], TX[p()][0], TX[p()][1]]; } },
        sync() { r.draw(s.t); const seen = manual() ? got : {}; LAB.board(mon, [p(), Object.keys(seen).length, s.done].join('|'), { title: 'Part by part', rows: PK.map(k => { const on = k === p(), v = on || seen[k]; return [TX[k][2], v ? { leaf: 'parallel / net', root: 'many thin / one main', stem: 'scattered / ring', flower: 'threes / fives', seed: 'one / two' }[k] : '...', on ? C.E : C.P, on]; }), foot: '', px: 34, big: 32 }); },
        read() { const q = TX[p()]; return { r: { p: PP[p()].n.toLowerCase(), a: q[0], b: q[1], w: wet() ? s.done ? 'coloured' : 'water rises ...' : 'not shown' }, table: { head: ['Trait', { t: 'Monocot', c: 'cyan' }, { t: 'Dicot', c: 'amber' }], rows: last(got, 5, ['–', '–', '–']) }, verdict: [eq(s), LB[p()][0] + ' or ' + low(LB[p()][1]), !wet() && p() === 'leaf' ? 'Look along the thin veins. Add coloured water to see the path.' : !wet() && p() === 'stem' ? 'Each small group of dots is one bundle of tubes.' : q[3]] }; },
        labels: [{ cls: 'cyan', pr: 20, text: () => 'Monocot: ' + low(WHO[p()][0]), at: vec(() => r.at.a), lift: 8 }, { cls: 'amber', pr: 19, text: () => 'Dicot: ' + low(WHO[p()][1]), at: vec(() => r.at.b), lift: 8 }, { cls: 'nm', pr: 10, text: () => LB[p()][0], at: vec(() => r.at.da), lift: -34 }, { cls: 'nm', pr: 9, text: () => LB[p()][1], at: vec(() => r.at.db), lift: -34 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  const SU = LAB.SU, UK = Object.keys(SU), ST = { fish: ['bones', 'inside', 'grows with the body', 'The backbone runs from the head to the tail. The muscles pull on it from both sides.', 'Backbone'], human: ['bones', 'inside', 'grows with the body', 'Bones carry the weight and work as levers. The skull and ribs protect soft organs.', 'Backbone'], ladybird: ['a hard shell', 'outside', 'must be shed to grow', 'No bones inside! The shell of chitin is the skeleton, and the muscles are fixed to it from inside.', 'Hard shell'], worm: ['water under pressure', 'inside, in small rooms', 'grows with the body', 'No hard parts at all. Muscles squeeze the water in each ring: the piece gets long and thin, then short and thick.', 'Room filled with water'] };
  LAB.tabs.push({
    nav: 'What holds a body up', title: 'Bones, shell or water?', startLabel: 'Scan the body', again: 'Scan again', hold: 1.6, table: true, tableTitle: 'Your scans',
    explain: 'The ring makes the outside clear and shows what holds the body up. Move it yourself and stop where you want to look.',
    params: [{ key: 'k', type: 'choice', label: 'Animal', def: 'fish', options: UK.map(k => opt(k, SU[k].n)) }, BYHAND('m', 'Ring moves', 'I move it'), { key: 'x', type: 'range', label: 'Place of the ring', min: 0, max: 100, step: 2, def: 50, unit: '%', dec: 0 }],
    reads: [{ k: 'b', label: 'Support', c: 'amber' }, { k: 'w', label: 'Where?', c: 'cyan' }, { k: 'g', label: 'When it grows', c: 'net' }, { k: 'v', label: 'Backbone', c: 'teal' }],
    steps: ['Scan all four animals. Who has a backbone?', 'Stop the ring in the middle of the ladybird. What is missing inside?', 'Watch the earthworm after the scan. What happens to its thickness when it gets longer?', 'Which animal must shed its support to grow?', 'Press a closed bag full of water. Why does it become stiff?'],
    remember: ['Vertebrates have an inner skeleton with a backbone.', 'Insects, spiders and crabs carry their skeleton outside.', 'An earthworm keeps its shape with water under pressure, held by muscles.'],
    auto: UK.map(k => ({ set: { k, m: 'auto' }, say: `${SU[k].n}: held up by ${ST[k][0]}.` })),
    note: 'Not to scale. Many small bones and most organs are left out. The earthworm is a short piece of ten rings, and its water space is drawn blue. Its volume stays the same when it stretches.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.support(s, 0), mon = s.display(1.10, -.98, -.36, .80), got = {}, k = () => s.P.k, back = () => k() === 'fish' || k() === 'human' ? 'yes' : 'no';
      Object.assign(s, std(s, got), { cam: { target: [.05, .62, .02], dir: [.22, .16, 1], w: 3.15, h: 1.66, wNarrow: 2.15, tNarrow: [-.24, .66, .02] }, targets: () => [r.g], onParam: q => { if (q === 'x') { if (s.P.m !== 'hand') { s.P.m = 'hand'; return 'play'; } return ''; } return 'play'; }, after() { if (manual()) { delete got[k()]; got[k()] = [SU[k()].n, ST[k()][0], ST[k()][1].split(',')[0]]; } },
        sync() { r.draw(s.t); const w = k() === 'worm', d = 1 / sqrt(r.L); LAB.board(mon, [k(), round(r.e * 100), round(r.L * 100)].join('|'), { title: 'Scan: ' + SU[k()].n.toLowerCase(), rows: r.e < .5 && s.P.m !== 'hand' ? [['Scanned', round(r.e * 100) + ' %', C.K]] : w ? [['Length', round(r.L * 100) + ' %', C.K], ['Thickness', round(d * 100) + ' %', C.H], ['Water inside', '100 %', OK]] : [['Support', ST[k()][0].replace('a ', ''), C.E], ['Place', ST[k()][1], C.K], ['Backbone', back(), back() === 'yes' ? OK : C.H]], foot: w ? 'the volume stays the same' : 'scanned ' + round(r.e * 100) + ' %', px: 38, big: 38 }); },
        read() { const q = ST[k()], on = r.e > .45 || s.P.m === 'hand'; return { r: { b: on ? q[0] : '...', w: on ? q[1] : '...', g: on ? q[2] : '...', v: on ? back() : '...' }, table: { head: ['Animal', { t: 'Support', c: 'amber' }, { t: 'Place', c: 'cyan' }], rows: last(got, 4, ['–', '–', '–']) }, verdict: on ? [eq(s), SU[k()].n + ': ' + q[0], q[3]] : ['equation', 'The ring scans the ' + low(SU[k()].n), 'What do you expect inside?'] }; },
        labels: [{ cls: 'gold', pr: 20, text: () => SU[k()].n + (k() === 'worm' ? ', a piece' : ''), at: vec(() => r.at.a), lift: 8 }, { cls: 'amber', pr: 15, text: () => k() === 'human' ? '' : ST[k()][4], at: vec(() => r.at.h), lift: 44 }, { cls: 'amber', pr: 15, text: () => k() === 'human' ? 'Backbone' : '', at: vec(() => r.at.h), lift: 6 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 4 ---------- */
  const DR = LAB.DR, RK = Object.keys(DR), WHY = { lotus: 'The drop rests on the tips of the bumps, with air below. It rolls and takes the dirt along.', wing: 'The scales lie like roof tiles, with fine ridges and air between them.', feather: 'The hooks join the barbs to one closed sheet. Air stays between them.', skin: 'The surface is nearly closed, so the water touches it everywhere and sticks.' }, contact = th => (1 + Math.cos(th * PI / 180)) / (1 + Math.cos(105 * PI / 180));
  LAB.tabs.push({
    nav: 'Skin under the lens', title: 'Why does water roll off?', startLabel: 'Let a drop fall', again: 'Another drop', hold: 1.6, table: true, tableTitle: 'Your drops',
    explain: 'The lens shows the fine structure of a surface. A drop falls on it, then the plate tilts. The structure decides if the drop rolls off.',
    params: [{ key: 'k', type: 'choice', label: 'Surface', def: 'lotus', options: RK.map(k => opt(k, DR[k].n)) }, { key: 'a', type: 'range', label: 'Tilt of the plate', min: 0, max: 40, step: 1, def: 15, unit: '°', dec: 0 }],
    reads: [{ k: 't', label: 'Edge angle of the drop', c: 'cyan' }, { k: 'r', label: 'Rolls from a tilt of', c: 'amber' }, { k: 'a', label: 'Tilt now', c: 'net' }, { k: 'o', label: 'Result', c: 'teal' }],
    steps: ['Let a drop fall on each surface at 15°. Which drops roll off?', 'Find the smallest tilt at which the duck feather lets the drop roll.', 'Look at the black dust on the lotus leaf. What does the drop do to it?', 'Compare the shape of the drop on the leaf and on the skin.', 'Put a drop on a cabbage leaf and on your hand. What do you see?'],
    remember: ['Traits that the eye cannot see can be very important. A lens helps.', 'Fine bumps, scales or hooks hold air. So water touches only a small part of the surface.', 'Structure fits the work: dry feathers, clean leaves, light wings.'],
    auto: [['lotus', 12], ['wing', 20], ['feather', 12], ['feather', 26], ['skin', 40]].map(([k, a]) => ({ set: { k, a }, say: `${DR[k].n}, ${a}°: the drop ${a >= DR[k].roll ? 'rolls off' : 'stays'}.` })),
    note: 'The edge angles and tilt angles are rounded example values; real ones depend on the drop and the kind. The drop is drawn too large, its fall is slowed down, and the lens views have different scales.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.drop(s, 0), mon = s.display(1.44, -.98, -.36, .80), got = {}, q = () => DR[s.P.k], res = () => !r.land ? '...' : r.off ? 'rolled off' : r.go ? 'rolls' : s.done ? 'stays' : 'lies on it';
      Object.assign(s, std(s, got), { cam: { target: [.12, .58, .02], dir: [.02, .30, 1], w: 3.35, h: 1.6, wNarrow: 2.2, tNarrow: [-.28, .60, .02] }, targets: () => [r.g], after() { if (manual()) { const k = s.P.k + s.P.a; delete got[k]; got[k] = [q().n, s.P.a + '°', r.off ? 'rolled off' : r.go ? 'rolls' : 'stays']; } },
        sync() { r.draw(s.t); LAB.board(mon, [s.P.k, s.P.a, round(r.al), r.land, r.go, r.off, s.done].join('|'), { title: q().n, rows: [['Edge angle', q().th + '°', C.K], ['Tilt now', round(r.al) + '°', C.E], ['Rolls from', q().roll > 40 ? 'more than 40°' : q().roll + '°', C.P], ['The drop', res(), r.go ? OK : C.H]], foot: '', big: 38 }); },
        read() { return { r: { t: q().th + '°' + (q().th > 149 ? ', like a ball' : q().th > 120 ? ', high' : ', like half a ball'), r: q().roll > 40 ? 'more than 40°' : q().roll + '°', a: round(r.al) + '°', o: res() }, table: { head: ['Surface', { t: 'Tilt', c: 'net' }, { t: 'Drop', c: 'teal' }], rows: last(got, 10, ['–', '–', '–']) }, verdict: !r.land ? ['equation', 'The drop falls', 'Will it stay or roll off?'] : [eq(s), q().t, WHY[s.P.k]] }; },
        labels: [{ cls: 'gold', pr: 20, text: () => q().n, at: vec(() => r.at.a), lift: -46 }, { cls: 'teal', pr: 19, text: () => 'Lens: ' + low(q().t), at: vec(() => r.at.b), lift: 10 }, { cls: 'cyan', pr: 15, text: () => r.off ? '' : 'Water drop', at: vec(() => r.at.d), lift: 12 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  const BK = LAB.BK, SE = LAB.SE, KK = Object.keys(BK), EK = Object.keys(SE), nw = v => F(v, v < 10 ? 1 : 0) + ' N';
  LAB.tabs.push({
    nav: 'Beaks as tools', title: 'Which beak cracks which seed?', startLabel: 'Bite', again: 'Bite again', hold: 1.4, table: true, tableTitle: 'Your bites',
    explain: 'A beak is a lever with its hinge near the eye. The closer the seed lies to the hinge, the stronger the bite. Beak shape and food fit together.',
    params: [{ key: 'k', type: 'choice', label: 'Bird', def: 'b3', options: KK.map(k => opt(k, BK[k].n)) }, { key: 'f', type: 'choice', label: 'Food', def: 'mid', options: EK.map(k => opt(k, SE[k].n)) }, { key: 'x', type: 'range', label: 'Place of the seed, from hinge to tip', min: 40, max: 100, step: 5, def: 85, unit: '%', dec: 0 }],
    reads: [{ k: 'b', label: 'Beak', c: 'net' }, { k: 'g', label: 'Largest bite here', c: 'amber' }, { k: 'h', label: 'The seed cracks at', c: 'cyan' }, { k: 'o', label: 'Result', c: 'teal' }],
    steps: ['Let all three birds bite the medium seed. Who can crack it?', 'Give the hard seed to the medium ground finch. Move it until it cracks.', 'How does the bite change when the seed is at half the distance?', 'What could the cactus finch do well with its long, thin beak?', 'Crack a nut with a nutcracker. Where do you place the nut?'],
    remember: ['The build of a body part fits its work.', 'Lever rule: force × distance from the hinge stays the same. Half the distance gives twice the force.', 'A strong, deep beak suits hard seeds. A long, thin beak reaches into flowers and fruits.'],
    auto: [['b1', 'soft', 85], ['b1', 'mid', 60], ['b2', 'soft', 80], ['b3', 'mid', 85], ['b3', 'hard', 90], ['b3', 'hard', 50]].map(([k, f, x]) => ({ set: { k, f, x }, say: `${BK[k].n}, ${low(SE[f].n)} at ${x} %: ${nw(LAB.bite(k, x))} ${LAB.bite(k, x) >= SE[f].F ? 'are enough' : 'are not enough'}.` })),
    note: 'Measured bite forces of wild Galápagos finches: 4.7 N, 7.2 N and 26.6 N on average. The lab places these at the tip of the beak. The seed forces of 5, 20 and 45 N are example values. Feather colours and beaks are simplified.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.beak(s, 0), mon = s.display(...D), got = {}, q = () => BK[s.P.k], e = () => SE[s.P.f], Fm = () => LAB.bite(s.P.k, s.P.x), res = () => r.hit ? 'cracked' : r.pr >= 1 ? 'too weak' : r.pr > 0 ? 'pressing ...' : '...';
      Object.assign(s, std(s, got), { cam: { target: [.02, .68, .02], dir: [.16, .13, 1], w: 3.1, h: 1.66, wNarrow: 2.1, tNarrow: [-.52, .68, .02] }, targets: () => [r.g], after() { if (manual()) { const k = s.P.k + s.P.f + s.P.x; delete got[k]; got[k] = [q().n.replace(' ground', ''), e().n.split(' ')[0].toLowerCase() + ', ' + s.P.x + ' %', nw(Fm()) + (r.ok ? ', cracked' : ', no')]; } },
        sync() { r.draw(s.t); mon.set([s.P.k, s.P.f, s.P.x, round(r.f * 2), r.hit, r.pr >= 1].join('|'), (g, W, H) => { const x = 110, y = 96, w = W - 170, h = 316, M = 80, X = v => x + w * (v - 40) / 60, Y = v => y + h * (1 - min(v, M) / M); LAB.txt(g, 'Largest bite in N', 56, 46, 36, C.T, 720, 'left'); g.fillStyle = '#0d2434'; g.fillRect(x, y, w, h); for (let v = 0; v <= M; v += 20) { g.strokeStyle = 'rgba(147,173,186,.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, Y(v)); g.lineTo(x + w, Y(v)); g.stroke(); LAB.txt(g, String(v), x - 14, Y(v), 26, C.M, 650, 'right'); } g.setLineDash([16, 12]); g.strokeStyle = C.H; g.lineWidth = 4; g.beginPath(); g.moveTo(x, Y(e().F)); g.lineTo(x + w, Y(e().F)); g.stroke(); g.setLineDash([]); LAB.txt(g, 'seed cracks', x + w - 10, Y(e().F) - 20, 26, C.H, 720, 'right'); g.strokeStyle = C.K; g.lineWidth = 6; g.beginPath(); for (let v = 40; v <= 100; v += 2) { const a = X(v), b = Y(LAB.bite(s.P.k, v)); v > 40 ? g.lineTo(a, b) : g.moveTo(a, b); } g.stroke(); g.fillStyle = C.E; g.beginPath(); g.arc(X(s.P.x), Y(Fm()), 13, 0, 7); g.fill(); LAB.txt(g, 'near the hinge', x, y + h + 26, 26, C.M, 650, 'left'); LAB.txt(g, 'tip', x + w, y + h + 26, 26, C.M, 650, 'right'); LAB.txt(g, r.hit ? 'cracked at ' + nw(e().F) : 'bite now: ' + nw(r.f), W / 2, H - 42, 38, r.hit ? OK : C.E, 800); }); },
        read() { return { r: { b: q().w, g: nw(Fm()), h: nw(e().F), o: res() }, table: { head: ['Bird', 'Seed, place', { t: 'Bite', c: 'amber' }], rows: last(got, 10, ['–', '–', '–']) }, verdict: r.hit ? [eq(s), 'Cracked: ' + nw(Fm()) + ' are enough', `The seed needs ${nw(e().F)}. At the tip this bird reaches ${nw(q().F)}.`] : r.pr >= 1 ? [eq(s), 'Not cracked: ' + nw(Fm()) + ' are too weak', `The seed needs ${nw(e().F)}. ` + (s.P.x > 40 && LAB.bite(s.P.k, 40) >= e().F ? 'Move it closer to the hinge.' : 'This beak cannot crack it at any place here.')] : ['equation', q().F + ' N × 100 : ' + s.P.x + ' = ' + nw(Fm()), 'Lever rule: closer to the hinge means more force.'] }; },
        labels: [{ cls: 'gold', pr: 20, text: () => q().n, at: vec(() => r.at.a), lift: 8 }, { cls: 'cyan', pr: 15, text: 'Hinge', at: vec(() => r.at.h), lift: -40 }, { cls: 'amber', pr: 18, text: () => r.f > .3 ? nw(r.f) : '', at: vec(() => r.at.f), lift: 6 }, { cls: 'teal', pr: 12, text: () => r.hit ? 'Open seed' : '', at: vec(() => r.at.s), lift: 14 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 ---------- */
  const won = new Set(), KEYS = [1, 2, 3, 4, 5], ABC = ['A', 'B', 'C'], MIS = {
    1: { n: 'Mirror line', g: 'mirror', P: { k: 'starfish', v: 'mirror', m: 'auto', a: 0 }, q: 'The mirror fits this body in five directions. What is this symmetry called?', o: ['Bilateral', 'Radial', 'No symmetry'], ok: 1, why: 'Several mirror lines meet in the centre, like the spokes of a wheel.', no: 'Bilateral means one single line, with a left and a right side.' },
    2: { n: 'Found leaf', g: 'plants', P: { p: 'leaf', d: 'yes' }, q: 'You find a leaf with a net of veins, like the right one. Which root do you expect?', o: ['Fibrous roots', 'No roots', 'A tap root'], ok: 2, why: 'Net veins, a tap root and two seed leaves usually go together: a dicot.', no: 'Think of the bean and mustard type in tab 2.' },
    3: { n: 'Outside skeleton', g: 'support', P: { k: 'ladybird', m: 'auto', x: 50 }, q: 'What must this animal do to grow?', o: ['Shed its hard shell', 'Make its bones longer', 'Drink more water'], ok: 0, why: 'A hard outer shell does not stretch. Young insects shed it and make a larger one.', no: 'Look inside. Can you see any bone?' },
    4: { n: 'Rolling drop', g: 'drop', P: { k: 'lotus', a: 14 }, q: 'Why does the drop roll off the lotus leaf?', o: ['The leaf is very flat', 'It rests on fine bumps with air between', 'The leaf drinks the water'], ok: 1, why: 'The drop touches only the tips of the bumps, so it hardly sticks.', no: 'Look at the round picture under the lens.' },
    5: { n: 'Hard seed', g: 'beak', P: { k: 'b3', f: 'hard', x: 90 }, q: 'This finch cannot crack the seed at the tip. What should it do?', o: ['Hold the seed closer to the hinge', 'Hold it at the very tip', 'Open the beak wider'], ok: 0, why: 'At half the distance from the hinge the bite is twice as strong.', no: 'Think of a nutcracker. Where do you put the nut?' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'What does the structure tell you?', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems about symmetry, plants, support, surfaces and beaks. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['Observe the structure first, then ask what it does.', 'Traits that go together help to place a life form in a group.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'Which symmetry is this?', 'Which root fits this leaf?', 'How does this animal grow?', 'Why does the drop roll?', 'How can the finch crack it?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5.',
    build() {
      const s = LAB.stage(), mon = s.display(1.30, -.98, -.36, .80), m = () => MIS[s.P.k], good = () => !!s.P && s.P.ans === m().ok, rig = {}, make = k => { const n = MIS[k].g; let r = rig[n]; if (!r) { r = rig[n] = LAB.rigs[n](s, 0); const st = r.start; r.start = () => st(Object.assign({}, good() && MIS[k].W || MIS[k].P)); r.start(); r.draw(0); } return r; }, cur = () => make(s.P ? s.P.k : 1), show = () => { const c = cur(); for (const k in rig) rig[k].g.visible = rig[k] === c; };
      const row = (cls, text, at, lift, pr) => ({ cls, lift, pr, text, at: vec(at) }), is = n => m().g === n, A = k => cur().at[k] || no;
      const labs = [row('gold', () => is('mirror') ? 'Starfish' : '', () => A('a'), 6, 20), row('cyan', () => is('plants') ? 'Leaf A' : '', () => A('a'), 8, 20), row('amber', () => is('plants') ? 'Your leaf' : '', () => A('b'), 8, 20), row('gold', () => is('support') ? 'Ladybird' : '', () => A('a'), 8, 20), row('gold', () => is('drop') ? 'Lotus leaf' : '', () => A('a'), -46, 20), row('teal', () => is('drop') ? 'Under the lens' : '', () => A('b'), 10, 19), row('gold', () => is('beak') ? 'Medium ground finch' : '', () => A('a'), 8, 20), row('cyan', () => is('beak') ? 'Hinge' : '', () => A('h'), -40, 15)];
      Object.assign(s, { cam: { target: [.04, .62, .02], dir: [.10, .20, 1], w: 3.25, h: 1.70, wNarrow: 2.2, tNarrow: [-.28, .64, .02] }, passed: () => won, manual() { s.P.ans = -1; s.reset(); }, targets: () => [cur().g],
        onParam(k) { if (k === 'k') { s.P.ans = -1; s.reset(); return ''; } if (good()) won.add(s.P.k); return 'play'; }, action(k, a) { if (a === 'next') { s.P.k = s.P.k % 5 + 1; s.P.ans = -1; s.reset(); return 'stop'; } },
        sync() { const q = m(), g = good(); show(); cur().draw(s.t); LAB.board(mon, s.P.k + '|' + s.P.ans, { title: `Problem ${s.P.k}: ${q.n}`, rows: q.o.map((o, i) => [ABC[i], o, s.P.ans === i ? g ? OK : C.H : C.T]), foot: s.P.ans < 0 ? 'A, B or C?' : g ? 'CORRECT' : 'NOT YET', big: 32 }); },
        read() { const q = m(); return { r: { a: q.o[0], b: q.o[1], c: q.o[2], y: s.P.ans < 0 ? 'Not yet' : ABC[s.P.ans] }, verdict: s.P.ans < 0 ? ['equation', `Problem ${s.P.k}: ${q.n}`, q.q] : good() ? ['equation rest', 'Correct', q.why] : ['equation', 'Not yet', q.no] }; },
        labels: labs });
      return LAB.source(s, cur);
    }
  });
})();
/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const PAGES = ['mirror', 'plants', 'support', 'surface', 'beaks', 'challenge'];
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
    if (!['dais', 'kit', 'tools', 'human', 'butterfly', 'jelly', 'amoeba', 'fish', 'ladybird', 'starfish', 'sponge', 'mleaf', 'dleaf', 'mroot', 'droot', 'mstem', 'dstem', 'mflower', 'dflower', 'mseed', 'dseed', 'fishbone', 'humanbone', 'ladyin', 'wormpiece', 'finch1', 'finch2', 'finch3', 'cl_lotus', 'cl_wing', 'cl_feather', 'cl_skin', 'samples'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

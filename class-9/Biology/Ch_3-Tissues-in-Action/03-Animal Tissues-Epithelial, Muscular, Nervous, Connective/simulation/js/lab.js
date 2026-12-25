/* Animal Tissues. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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
  }, CLEAR = ['hotm', 'cartg', 'slime', 'dye', 'soilg', 'stemg', 'wbcg', 'waxy', 'lampg', 'glowg', 'cornea', 'liqw', 'liqi', 'sol', 'wallg', 'acell', 'pcellg', 'lysog', 'glass', 'clear', 'glow', 'water', 'amem', 'pmem', 'chmem', 'zona', 'cwallg', 'bodyg', 'vac', 'broth'], SHADED = n => !CLEAR.includes(n), MC = {};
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
  const LAB = window.LAB, K = LAB.kit, T = THREE, { base, group, post, many, lit, copies } = LAB.tool, T0 = LAB.T0, R = LAB.rigs, { sin, cos, abs, PI, min, max, floor, round, sqrt, hypot, pow, exp } = Math, TAU = 2 * PI, { clamp, smooth, lerp } = K, no = [0, -9, 0];
  const M = new T.Matrix4(), Q = new T.Quaternion(), Eu = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3(), mat = (x, y, z, a = 0, b = 0, c = 0, k = 1, ky = k, kz = k) => { Eu.set(a, b, c); Q.setFromEuler(Eu); V1.set(x, y, z); V2.set(k, ky, kz); return M.compose(V1, Q, V2); };
  const own = (s, n) => { const m = K.fresh(n); s.own.push(m); return m; }, sph = (r, a = 14, b = 10) => lit(new T.SphereGeometry(r, a, b)), world = (g, x, y, z) => { g.updateWorldMatrix(true, false); V1.set(x, y, z).applyMatrix4(g.matrixWorld); return [V1.x, V1.y, V1.z]; }, V = p => new T.Vector3(...p);
  const cyl = (r, h, n = 24, r2 = r) => lit(new T.CylinderGeometry(r2, r, h, n)), block = (w, h, d, m) => K.mesh(lit(new T.BoxGeometry(w, h, d)), m), lamp = (s, hex, o = 1) => { const m = new T.MeshBasicMaterial({ color: hex, toneMapped: false, transparent: o < 1, opacity: o, depthWrite: o === 1 }); s.own.push(m); return m; };
  const GREY = new T.Color(0xa9aeb2);

  /* ---------- sheets of lining cells: list of [part, x, y, z, layer] ---------- */
  const LIN = { flat: { h: .030, n: 1 }, cube: { h: .150, n: 1 }, cili: { h: .330, n: 1 }, skin: { h: .565, n: 9 } };
  const places = (kind, W, nz) => { const L = [], row = (part, w, y, layer, off = 0) => { const n = floor(W / w + .01); for (let z = 0; z < nz; z++) for (let i = 0; i < n + (off ? -1 : 0); i++) L.push([typeof part === 'function' ? part(i, z) : part, (i - (n - 1) / 2) * w + off * w, y, (z - (nz - 1) / 2) * .152, layer]); }; if (kind === 'flat') row('flat', .30, 0, 0); else if (kind === 'cube') row('cube', .15, 0, 0); else if (kind === 'cili') row((i, z) => (i + z * 2) % 5 === 2 ? 'gob' : 'col', .11, 0, 0); else { row('low', .14, 0, 0); for (let k = 0; k < 3; k++) row('mid', .14, .170 + k * .090, k + 1, k % 2 ? 0 : .5); for (let k = 0; k < 5; k++) row('top', .20, .396 + k * .0335, k + 4, k % 2 ? .5 : 0); } return L; };
  const sheet = (s, par, kind, W = 1.22, nz = 3) => {
    const g = new T.Group(); par.add(g); const L = places(kind, W, nz), by = {}; L.forEach((c, i) => { (by[c[0]] = by[c[0]] || []).push(i); }); const C = {}; for (const p in by) { C[p] = copies(s, g, 'epi', p, by[p].length); C[p].L.forEach(q => { q.o.castShadow = q.o.receiveShadow = true; }); }
    const NH = 12, hs = kind === 'cili' ? L.filter(c => c[0] === 'col') : [], H = hs.length && many(s, g, cyl(.0042, .075, 7, .0022).translate(0, .0375, 0), K.material('cilium'), hs.length * NH); if (H) H.o.castShadow = false;
    return { g, L, h: LIN[kind].h, beat(t) { if (!H) return; hs.forEach((c, i) => { for (let j = 0; j < NH; j++) { const x = c[1] - .042 + (j % 6) * .0168, z = c[3] - .035 + floor(j / 6) * .07, p = t * 9 - x * 16, a = .62 * sin(p + .5 * sin(p)); H.set(i * NH + j, mat(x, .326, z, 0, 0, -a)); } }); H.done(); }, put(f) { for (const p in by) { by[p].forEach((i, k) => { const c = L[i]; C[p].set(k, f ? f(c, i) : mat(c[1], c[2], c[3])); }); C[p].done(); } } };
  };
  const bedOf = (s, g, W, D, y) => { const b = block(W, .13, D, K.material('gelm')); b.position.set(0, y - .078, 0); g.add(b); const m = block(W, .012, D, K.material('slimek')); m.position.set(0, y - .007, 0); m.material = own(s, 'tendk'); g.add(m); };

  /* ---------- enlarged samples ---------- */
  const heartNet = (s, par, nx, ny, nz, k) => { const N = nx * ny * nz, c = copies(s, par, 'heartc', 'cell', N), n = copies(s, par, 'heartc', 'nuc', N); c.L.forEach(q => { q.o.castShadow = q.o.receiveShadow = true; }); const J = many(s, par, cyl(.037 * k, .010, 20).rotateZ(PI / 2), K.material('artk'), N); let i = 0; for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++, i++) { const X = (x - (nx - 1) / 2 + ((y + z) % 2 ? .25 : -.25)) * .335 * k, Y = (y - (ny - 1) / 2) * .098 * k, Z = (z - (nz - 1) / 2) * .092 * k; c.set(i, mat(X, Y, Z, 0, 0, 0, k)); n.set(i, mat(X, Y, Z, 0, 0, 0, k)); J.set(i, mat(X + .170 * k, Y + .008 * k, Z)); } c.done(); n.done(); J.done(); };
  const bloodIn = (s, par, k = 1) => { const rnd = K.rng(4), rb = copies(s, par, 'blood', 'rbc', 26), wb = copies(s, par, 'blood', 'wbc', 2), wn = copies(s, par, 'blood', 'wnuc', 2), pt = copies(s, par, 'blood', 'plate', 7), P = []; while (P.length < 35) { let b = null, bd = -9; for (let j = 0; j < 40; j++) { const p = [(rnd() - .5) * .80, (rnd() - .5) * .58, (rnd() - .5) * .22]; const d = P.reduce((a, q) => min(a, hypot(p[0] - q[0], p[1] - q[1], (p[2] - q[2]) * 1.2)), 9); if (d > bd) { bd = d; b = p; } } b.push(rnd() * 6); P.push(b); } return t => { P.forEach((p, i) => { const y = p[1] + .012 * sin(t * .8 + i), a = p[3]; if (i < 2) { const m = mat(p[0], y, p[2], a, a + t * .1, 0, .19); wb.set(i, m); wn.set(i, m); } else if (i < 28) rb.set(i - 2, mat(p[0], y, p[2], 1 + a * .3 + .2 * sin(t * .5 + i), a, .3 * sin(a), .135)); else pt.set(i - 28, mat(p[0], y, p[2], a, a, 0, .05)); }); [rb, wb, wn, pt].forEach(q => q.done()); }; };
  const nerveS = (s, par) => { const G = new T.Group(); G.position.x = -.26; G.scale.setScalar(.45); par.add(G); ['soma', 'axon', 'ends', 'snuc'].forEach(n => G.add(K.part('nerve', n))); for (let i = 0; i < 5; i++) { const q = K.part('nerve', 'sheath'); q.position.x = .305 + .235 * i; G.add(q); } const b = K.mesh(sph(.05, 20, 14), lamp(s, 0xffd21a, .9), null, false); G.add(b); return t => { const u = (t * .55) % 1.4; b.visible = u < 1; b.position.set(lerp(.15, 1.45, u), .0, .02); }; };
  const SAMPLE = { epi: (s, q) => { const h = sheet(s, q, 'skin', .84, 1); h.g.position.y = -.30; h.put(); }, mus: (s, q) => { const p = K.part('mus', 'sk'); p.scale.setScalar(.92); p.rotation.z = .12; q.add(p); }, nerve: nerveS, bone: (s, q) => { q.add(K.part('con', 'bone')); }, cart: (s, q) => { q.add(K.part('con', 'cart')); }, ten: (s, q) => { q.add(K.part('con', 'ten')); }, fat: (s, q) => { q.add(K.part('con', 'fat')); }, blood: bloodIn };

  /* ---------- the open arm ---------- */
  const AP = { skin: 'skinm', fat: 'fatk', bone: 'boneo', cart: 'cartk', mus: 'amus', ten: 'tendk', nerve: 'nervk', art: 'artk' }, OF = { epi: 'skin', blood: 'art' }, SPOT = { epi: [.28, .13, -.02], mus: [.13, .40, .09], nerve: [.20, .025, .10], bone: [.014, .13, .02], cart: [.03, .055, .06], ten: [.073, .10, .05], fat: [-.118, .30, .0], blood: [-.012, .50, .09] };
  R.arm = (s, X) => {
    const g = group(s, X), H = new T.Group(); H.position.set(-1.04, .47, .02); H.scale.setScalar(1.2); H.rotation.y = .10; g.add(H); const S = {}; for (const p in AP) { const m = own(s, AP[p]), o = K.part('arm', p, { [AP[p]]: m }); H.add(o); S[p] = { o, m, c: m.color.clone() }; } post(g, -1.03, .37, .0, 1.1); post(g, -.50, .43, .0, 1);
    const C = {}, D = {}, cx = .37, cy = .80, rod = K.mesh(cyl(.0035, 1, 8), K.material('dark'), null, false), dot = K.mesh(sph(.012), K.material('dark'), null, false); g.add(rod, dot); post(g, cx - .22, .40, -.08, .9); post(g, cx + .22, .40, -.08, .9);
    const r = base({ g, at: { t: no, c: no }, own: { init() { }, end: () => T0 + 6, draw(t) { const k = r.P.k, a = OF[k] || k, u = max(0, t - T0), e = smooth(u / .8); for (const p in S) { const q = S[p], on = p === a; q.m.color.copy(q.c).lerp(GREY, on ? 0 : .72 * e); if (q.m.emissive) q.m.emissive.copy(q.c).multiplyScalar(on ? .16 * e * (1 + .5 * sin(t * 4)) : 0); } if (!C[k]) { const q = new T.Group(); q.position.set(cx, cy, .05); g.add(q); D[k] = SAMPLE[k](s, q); C[k] = q; } for (const p in C) C[p].visible = p === k; const f = smooth((u - .25) / .8), c = C[k]; c.scale.setScalar(max(.02, f * .84)); c.rotation.set(.05, -.18 + .22 * sin(u * .55), 0); if (D[k]) D[k](t); const A = V(world(H, ...SPOT[k])), B = V([cx - (k === 'epi' ? .37 : k === 'bone' ? .34 : k === 'nerve' ? .39 : .38) * f, cy, .10]), d = B.clone().sub(A); dot.position.copy(A); rod.position.copy(A).addScaledVector(d, .5); rod.scale.y = d.length(); rod.quaternion.setFromUnitVectors(V1.set(0, 1, 0), d.normalize()); r.at.t = [A.x, A.y, A.z]; r.at.c = [X + cx, cy + (k === 'nerve' ? .24 : k === 'mus' ? .22 : .38), .08]; } } }); return r;
  };

  /* ---------- linings: oxygen, rubbing, dust ---------- */
  const DIF = 2e-9, UM = { flat: .5, cube: 10, cili: 50, skin: 100 }; LAB.cross = k => pow(UM[k] * 1e-6, 2) / 2 / DIF * 1000; LAB.UM = UM; const TA = { flat: .9, cube: 2.0, cili: 3.6, skin: 6.0 };
  R.lining = (s, X) => {
    const g = group(s, X), H = new T.Group(), Y = .58, W = 1.26; H.position.set(-.22, 0, .04); g.add(H); const bed = new T.Group(); bed.position.y = Y; H.add(bed); bedOf(s, bed, W, .47, 0); const ves = K.mesh(lit(new T.CylinderGeometry(.034, .034, W + .004, 28).rotateZ(PI / 2)), K.material('artk'), [0, Y - .080, .222]); H.add(ves); for (const x of [-.42, .42]) for (const z of [-.14, .14]) post(H, x, Y - .143, z, .9); const S = {};
    const NO = 90, om = own(s, 'cblu'), ox = many(s, H, sph(.0105, 12, 9), om, NO), ND = 30, du = many(s, H, lit(new T.IcosahedronGeometry(.017, 1)), K.material('dust'), ND), sl = new T.Mesh(lit(new T.BoxGeometry(1.20, .034, .455)), K.material('slime')); sl.renderOrder = 6; H.add(sl); const pad = new T.Group(); pad.add(K.mesh(lit(new T.BoxGeometry(.30, .055, .46)), K.material('rubber'), [0, .0275, 0]), K.mesh(lit(new T.BoxGeometry(.32, .03, .48)), K.material('dark'), [0, .07, 0]), K.mesh(cyl(.022, .22, 24), K.material('steel'), [0, .19, 0]), K.mesh(sph(.036, 24, 16), K.material('dark'), [0, .31, 0])); H.add(pad);
    const rnd = K.rng(12), O = Array.from({ length: NO }, () => ({ x: (rnd() - .5) * 1.16, z: (rnd() - .5) * .42, y: .05 + rnd() * .24, q: .55 + rnd() * .75, a: rnd() * TAU })), U = Array.from({ length: ND }, (_, i) => ({ x: (rnd() - .5) * 1.10, z: (rnd() - .5) * .38, d: rnd() * 1.6, a: rnd() * TAU })), J = Array.from({ length: 400 }, () => [rnd(), rnd(), rnd()]);
    LAB.worn = (k, n) => k === 'skin' ? floor(n / 2) : n; /* cell layers rubbed off after n strokes */
    const r = base({ g, at: { top: no, bed: no, dust: no, ox: no, cil: no, gob: no }, D: 7, own: { init() { }, end: () => T0 + r.D, draw(t) { r.t = t; const P = r.P, u = max(0, t - T0), k = P.k; if (!S[k]) { S[k] = sheet(s, H, k); S[k].g.position.y = Y; } for (const q in S) S[q].g.visible = q === k; const c = S[k], top = Y + c.h, one = k !== 'skin', rub = P.q === 'rub', dust = P.q === 'dust', oxy = P.q === 'oxy'; ox.o.visible = oxy; du.o.visible = dust; sl.visible = k === 'cili'; sl.position.y = top + .076; c.beat(t); pad.visible = rub;
      /* rubbing: six strokes; a thin lining tears at the first ones */ const NS = 6, st = 1.05, sk = min(NS, u / st), n = floor(sk), f = sk - n, dir = n % 2 ? -1 : 1, px = rub ? dir * lerp(-.47, .47, smooth(f)) : 0; r.strokes = rub ? n : 0; const gone = (cx, layer, i) => { if (!rub || u <= 0) return -1; const need = one ? (J[i % 400][0] < .5 ? 0 : 1) : (8 - layer) * 2 + (J[i % 400][0] < .5 ? 0 : 1); if (need > n || need >= NS) return -1; const dr = need % 2 ? -1 : 1, fx = clamp((dr * cx + .47) / .94, 0, 1), tt = (need + (fx < .5 ? sqrt(fx / 2) : 1 - sqrt((1 - fx) / 2))) * st; return u - tt; }; let lost = 0; c.put((q, i) => { const w = gone(q[1], q[4], i); if (w < 0) return mat(q[1], q[2], q[3]); lost++; const jj = J[i % 400], y = q[2] + .9 * w * (.35 + .4 * jj[1]) - 4.9 * .35 * w * w, dx = (jj[2] - .5) * 1.0 * w, fl = -Y + .02, land = y < fl; if (land) return null; return mat(q[1] + dx, y, q[3] + .55 * w, w * 5 * jj[0], w * 3, w * 6 * (jj[1] - .5), .9); }); r.lost = lost / c.L.length; r.torn = one && lost > 0; r.layers = one ? (lost >= c.L.length * .98 ? 0 : 1) : LIN.skin.n - LAB.worn(k, n); pad.position.set(px, top - (rub ? (one ? min(1, r.lost * 1.5) * c.h : LAB.worn(k, n) * .033) : 0) + (k === 'cili' ? .08 * (1 - min(1, r.lost * 3)) : .006) + .10 * smooth((u - NS * st) / .4) + .12 * (1 - smooth(u / .25)), 0);
      if (oxy) { let inn = 0; O.forEach((p, i) => { const hang = top + (k === 'cili' ? .10 : .02), T = TA[k] * p.q * 1.05, v = u / T, d = hang - (Y - .10), wx = .016 * sin(t * 5 + p.a) + .010 * sin(t * 11 + p.a * 3), wy = .010 * sin(t * 7 + p.a * 2); let y = hang + p.y * (1 - min(1, v * 3)) + wy, x = p.x + wx, z = p.z + .010 * sin(t * 6 + p.a * 4); if (v > .1) { const e = sqrt(min(1, (v - .1) / .9)); y = hang - d * e + wy * (e < 1 ? 1 : .2); z = lerp(z, .250, e * e); } if (v >= 1) { inn++; const w = u - T; x = p.x + w * .22; if (x > W / 2) { ox.set(i); return; } y = Y - .085 + .015 * sin(p.a); z = .256; } ox.put(i, x, y, z, 1); }); ox.done(); r.inn = inn / NO; } else r.inn = 0;
      if (dust) { let left = 0; U.forEach((p, i) => { const land = top + (k === 'cili' ? .094 : k === 'flat' ? .028 : .013), y0 = 1.52, tf = p.d + (y0 - land) / .75, y = max(land, y0 - max(0, u - p.d) * .75); let x = p.x + (u < tf ? .02 * sin(u * 3 + p.a) : .02 * sin(tf * 3 + p.a)); if (k === 'cili' && u > tf) x += (u - tf) * .30; if (x > .60) { const w = (x - .60) / .30, yy = land - 4.9 * .3 * w * w; if (yy < .02) { du.set(i); return; } du.set(i, mat(x, yy, p.z, w * 4, p.a, 0)); return; } if (u >= tf || k !== 'cili') left++; du.set(i, mat(x, y, p.z, p.a, p.a * 2, 0)); }); du.done(); r.left = left; r.fell = U.filter(p => u > p.d + (1.52 - top) / .75).length; }
      const o = [X - .22, 0, .04]; r.at.top = [o[0] - .38, top - (rub ? .02 : 0), .26]; r.at.bed = [o[0] + .46, Y - .05, .28]; r.at.ox = oxy ? [o[0] + .1, top + .22, .05] : no; r.at.dust = dust && u > .6 ? [o[0] + .1, top + .14, .1] : no; r.at.cil = k === 'cili' && !(rub && r.lost > .2) ? [o[0] + .56, top + .04, .24] : no; r.at.ves = [o[0] - .50, Y - .085, .28]; } } }); return r;
  };

  /* ---------- three kinds of muscle ---------- */
  /* One signal releases an activator c that fades; force follows c / (c + h) with a delay. Heart muscle ignores signals while it recovers and makes its own beat. */
  const MU = LAB.MU = { sk: { k: 1, tc: .040, tf: .030, h: .6, top: .68 }, ca: { k: 1, tc: .150, tf: .055, h: .4, top: .53, ref: .30, own: .85 }, sm: { k: .35, tc: 2.5, tf: 1.0, h: .5, top: .98, tone: .08 } };
  LAB.trace = P => K.once('tr' + P.k + P.s + P.d, () => { const q = MU[P.k], T = P.d === 'long' ? 300 : 6, dt = T > 10 ? .004 : .001, N = 480, F = [], S = [], HI = []; let c = 0, f = 0, w = 1, next = P.s ? .3 : 1e9, own = .4, rec = 0, pk = 0, lo = 1; const step = T / N; let mark = step; const once = P.s === -1; if (once) next = .5; for (let t = 0; t <= T + dt; t += dt) { let hit = false; if (t >= next) { hit = true; next += once ? 1e9 : 1 / P.s; } if (q.own && t >= own) { hit = true; own = t + q.own; } if (hit && (!q.ref || t >= rec)) { c += q.k; if (q.ref) { rec = t + q.ref; own = t + q.own; c = q.k; } S.push(t); } c -= c / q.tc * dt; f += (c / (c + q.h) - f) / q.tf * dt; if (P.k === 'sk') w += (-(f / .68) * .9 / 60 * w + (1 - w) / 240) * dt; const F1 = clamp(max(q.tone || 0, f / q.top) * w, 0, 1); pk = max(pk, F1); lo = min(lo, F1); if (t >= mark) { F.push(F1); HI.push([lo, pk]); mark += step; pk = 0; lo = 1; } } while (F.length <= N) { F.push(F[F.length - 1]); HI.push(HI[HI.length - 1]); } return { F, S, HI, T, N }; });
  R.muscles = (s, X) => {
    const g = group(s, X), H = new T.Group(), Y = .88; H.position.set(0, Y, .06); g.add(H); const L0 = .98, x0 = -1.00, C = {}; const mk = { sk: q => q.add(K.part('mus', 'sk')), sm: q => { const p = K.part('mus', 'sm'); p.scale.set(.95, 1.05, 1.05); q.add(p); }, ca: q => { const p = new T.Group(); heartNet(s, p, 4, 4, 3, .82); p.scale.set(.80, .92, .92); q.add(p); } }; const cl = block(.05, .34, .28, K.material('dark')); cl.position.set(x0 - .035, 0, 0); H.add(cl); post(g, x0 - .035, Y - .11, .06, 1.2); const cR = block(.034, .32, .26, K.material('dark')); H.add(cR); const te = [0, 1].map(() => { const m = K.mesh(lit(new T.CylinderGeometry(.105, .135, .06, 48).rotateZ(-PI / 2)), K.material('tendk')); H.add(m); return m; }), rod = K.part('refl', 'rod'), ga = K.part('refl', 'gauge'), nd = K.part('refl', 'needle'); ga.scale.setScalar(1.25); nd.scale.setScalar(1.25); ga.rotation.x = nd.rotation.x = 1.05; H.add(rod, ga, nd); ga.position.x = .52; for (const x of [.42, .62]) post(g, x, Y - .078, .06, 1);
    const el = K.mesh(cyl(.0025, .26, 12, .010), K.material('steel'), [x0 + .10, .27, .02]); H.add(el); const sp = K.mesh(sph(.024, 20, 14), lamp(s, 0xffc21a, .95), [x0 + .10, .13, .02], false); H.add(sp); const run = many(s, H, sph(.013, 14, 10), lamp(s, 0xffc21a), 6);
    const r = base({ g, D: 8, at: { m: no, g: no, el: no }, own: { init() { }, end: () => T0 + r.D, draw(t) { r.t = t; const P = r.P, k = P.k, tr = LAB.trace(P), u = clamp((t - T0) / r.D, 0, 1), i = min(tr.N, floor(u * tr.N)); r.i = i; r.time = u * tr.T; const long = P.d === 'long'; let f = u > 0 ? tr.F[i] : k === 'sm' ? .08 : 0; if (long && k === 'ca') f = tr.HI[i][1] * pow(max(0, sin(t * 7.4)), 3); else if (long && k === 'sk' && P.s === 1) f = tr.HI[i][1] * pow(max(0, sin(t * 9)), 4); r.f = f; if (!C[k]) { C[k] = new T.Group(); H.add(C[k]); mk[k](C[k]); } for (const q in C) C[q].visible = q === k; const e = 1 - .13 * f, L = L0 * e, w = 1 / sqrt(e); C[k].scale.set(L, w, w); C[k].position.x = x0 + .03 + L / 2; const xr = x0 + .03 + L; te[0].position.x = x0 + .012; te[0].rotation.z = PI; te[1].position.x = xr + .012; cR.position.x = xr + .052; rod.position.x = xr + .29; ga.position.x = .56; nd.position.x = .56 - .1375 + .275 * f; const T1 = tr.S, tm = r.time; let ls = -9; for (const q of T1) if (q <= tm) ls = q; else break; const since = (tm - ls) / tr.T * r.D; sp.visible = u > 0 && u < 1 && since < .14; for (let j = 0; j < 6; j++) { const v = k === 'sm' ? since * .9 : since * 3.2; const on = u > 0 && u < 1 && v < 1 && !long && (k !== 'sk' || P.s < 5); const a = j * TAU / 6; run.put(j, lerp(x0 + .08, xr - .04, v), .165 * cos(a) * w, .165 * sin(a) * w, on ? 1 : 0); } run.done(); el.visible = P.s !== 0; r.at.m = [X + x0 + .03 + L * .55, Y + .20, .1]; r.at.g = [X + .56, Y + .12, .06]; r.at.el = P.s ? [X + x0 + .10, Y + .40, .06] : no; } } }); return r;
  };

  /* ---------- signal: hot plate, nerve, spinal cord, muscle ---------- */
  LAB.reflex = P => { const cm = P.len / 100, vs = P.coat === 'yes' ? 15 : 1, vm = P.coat === 'yes' ? 80 : 1, seg = [['to', cm / vs * 1000], ['cord', 2]]; if (P.way === 'brain') seg.push(['up', (P.coat === 'yes' ? .4 / 50 : .4) * 1000], ['think', 150], ['down', (P.coat === 'yes' ? .4 / 80 : .4) * 1000], ['cord2', 1]); seg.push(['from', cm / vm * 1000], ['pull', 30]); return { seg, sum: seg.reduce((a, q) => a + q[1], 0) }; };
  R.nerves = (s, X) => {
    const g = group(s, X), P0 = [-.92, .28, .10], plate = new T.Group(); plate.position.set(-.93, .13, .10); g.add(K.mesh(lit(new T.BoxGeometry(.50, .13, .50)), K.material('white'), [-.93, .065, .10])); plate.add(K.part('refl', 'plate'), K.part('refl', 'coil')); g.add(plate); const piv = new T.Group(); piv.position.set(-.30, .345, .10); g.add(piv); const fm = own(s, 'skinm'), fi = K.part('refl', 'fing', { skinm: fm }), fc = fm.color.clone(); fi.rotation.y = PI; fi.position.set(-.60, -.055, 0); piv.add(fi); const cuff = K.mesh(cyl(.115, .09, 48).rotateZ(PI / 2), K.material('white'), [-.27, .43, .10]); g.add(cuff); post(g, -.27, .34, .10, 1.2);
    const bar = block(.34, .035, .06, K.material('white')); bar.position.set(-.55, 1.12, .02); g.add(bar); post(g, -.42, 1.11, -.12, 1.0); g.add(K.mesh(lit(new T.BoxGeometry(.05, .03, .16)), K.material('white'), [-.42, 1.12, -.06])); const mu = new T.Group(), mp = K.part('mus', 'sk'); mp.rotation.z = PI / 2; mp.position.y = -.5; mu.add(mp); g.add(mu); const td = K.mesh(cyl(.011, 1, 16).translate(0, -.5, 0), K.material('tendk')), td2 = K.mesh(cyl(.011, .06, 16), K.material('tendk'), [-.55, 1.075, .10]); g.add(td, td2); const ba = block(.03, .03, .10, K.material('white')); ba.position.set(-.55, 1.12, .07); g.add(ba);
    const cord = K.part('refl', 'cord'), br = K.part('refl', 'brain'), cx = .46, cy = .60; cord.position.set(cx, cy, 0); cord.rotation.z = PI; cord.scale.setScalar(1.05); g.add(cord); br.position.set(cx + .06, 1.27, -.04); br.scale.setScalar(.82); g.add(br); post(g, cx, .35, -.02, 1.1); const bk = K.mesh(cyl(.030, .30, 24), K.material('whitem'), [cx, .93, -.03]); g.add(bk);
    const PA = { to: [[-.86, .30, .12], [-.72, .335, .19], [-.50, .30, .23], [-.22, .22, .27], [.06, .26, .24], [.22, .38, .17], [.33, .47, .12], [.385, .49, .115]], cord: [[.385, .49, .115], [.375, .55, .12], [.365, .62, .12]], up: [[.385, .49, .115], [.45, .62, .13], [.47, .80, .10], [.47, .98, .10], [.46, 1.16, .17]], think: [[.46, 1.16, .17], [.36, 1.30, .17], [.48, 1.40, .15], [.60, 1.28, .16], [.50, 1.18, .17]], down: [[.50, 1.18, .17], [.51, .98, .11], [.50, .80, .11], [.44, .68, .13], [.365, .63, .12]], from: [[.365, .63, .12], [.27, .72, .13], [.10, .80, .16], [-.12, .82, .17], [-.34, .80, .16], [-.49, .76, .155]] }, CV = {}; for (const k in PA) CV[k] = new T.CatmullRomCurve3(PA[k].map(V)); CV.cord2 = CV.cord;
    const nm = K.material('nervk'), tube = (k, r) => { const m = K.mesh(lit(new T.TubeGeometry(CV[k], 90, r, 12)), nm); g.add(m); return m; }; tube('to', .0095); tube('from', .0095); tube('cord', .006); const BT = [tube('up', .008), tube('down', .008), tube('think', .005)]; const cell = (p, r) => { const o = K.mesh(sph(r, 26, 18), nm, p); g.add(o); o.add(K.mesh(sph(r * .48, 16, 12), K.material('nucleus'), [0, 0, r * .72])); }; cell([.20, .335, .185], .034); cell([.372, .555, .125], .020); cell([.355, .640, .125], .030);
    const caps = (() => { const h = new T.SphereGeometry(1, 20, 14), A = h.attributes.position; for (let i = 0; i < A.count; i++) { const y = A.getY(i), rr = hypot(A.getX(i), A.getZ(i)) || 1e-6, q = pow(1 - pow(abs(y), 7), .5); A.setX(i, A.getX(i) / rr * q); A.setZ(i, A.getZ(i) / rr * q); } h.computeVertexNormals(); return lit(h); })(), NN = { to: 13, from: 10 }, MY = {}; for (const k in NN) { const m = many(s, g, caps, K.material('myelin'), NN[k], true), l = CV[k].getLength() / NN[k]; for (let i = 0; i < NN[k]; i++) { const u = (i + .5) / NN[k], p = CV[k].getPointAt(u), d = CV[k].getTangentAt(u); M.compose(p, Q.setFromUnitVectors(V1.set(0, 1, 0), d), V2.set(.0195, l * .43, .0195)); m.set(i, M); } m.done(); MY[k] = m; }
    const sg = K.mesh(sph(.027, 22, 16), lamp(s, 0xffe04a), null, false), ha = K.mesh(sph(.052, 22, 16), lamp(s, 0xffb400, .35), null, false); ha.renderOrder = 8; g.add(sg, ha); const hot = lamp(s, 0xffb400, .5), hz = K.mesh(sph(.07, 20, 14), hot, null, false); hz.scale.y = .4; g.add(hz);
    const r = base({ g, D: 6.4, at: { fing: no, sig: no, cord: [X + cx + .06, cy - .26, .1], brain: [X + cx + .1, 1.47, 0], mus: [X - .47, .98, .12], sens: [X - .16, .235, .28], mot: [X + .05, .81, .18], coat: no }, own: { init() { }, end: () => T0 + r.D + 1.2, draw(t) { r.t = t; const P = r.P, q = LAB.reflex(P), u = clamp((t - T0) / r.D, 0, 1), ms = u * q.sum; r.ms = ms; r.slow = r.D / (q.sum / 1000); let a = ms, k = 0; while (k < q.seg.length - 1 && a > q.seg[k][1]) { a -= q.seg[k][1]; k++; } const nk = q.seg[k][0], f = clamp(a / q.seg[k][1], 0, 1); r.now = nk; MY.to.o.visible = MY.from.o.visible = P.coat === 'yes'; BT.forEach(b => { b.visible = P.way === 'brain'; }); let v = f; if (P.coat === 'yes' && NN[nk]) { const w = f * NN[nk], n = floor(w); v = (n + smooth((w - n - .55) / .45)) / NN[nk]; } const on = u > 0 && u < 1 && nk !== 'pull'; sg.visible = ha.visible = on; if (on) { CV[nk].getPointAt(clamp(v, 0, 1), V1); if (nk === 'think') CV.think.getPointAt((f * 3) % 1, V1); sg.position.copy(V1); ha.position.copy(V1); ha.scale.setScalar(1 + .2 * sin(t * 18)); }
      const pl = nk === 'pull' ? smooth((f - .35) / .65) : 0, lift = max(pl, u >= 1 ? 1 : 0), sw = .30 * lift; r.lift = lift; piv.rotation.z = -sw; const down = u > 0 ? 1 : 0; fm.color.copy(fc).lerp(new T.Color(0xc8402c), .55 * clamp(ms / 900, 0, 1)); hz.visible = u > 0 && lift < .3; hz.position.set(-.90, .285, .10); const Fy = .345 + .25 * sin(sw) + .115 * cos(sw), top = 1.045, len = .40 * (1 - .22 * lift); mu.position.set(-.55, top, .10); mu.scale.set(.42 / sqrt(1 - .22 * lift), len, .42 / sqrt(1 - .22 * lift)); td.position.set(-.55, top - len, .10); td.scale.y = max(.02, top - len - Fy); r.at.fing = [X - .93, .40 + .20 * lift, .16]; r.at.sig = on ? [X + sg.position.x, sg.position.y, sg.position.z] : no; r.at.coat = P.coat === 'yes' ? [X - .02, .245, .27] : no; } } }); return r;
  };

  /* ---------- connective tissue between two plates ---------- */
  /* 1 cm² × 1 cm. E in MPa, m = largest possible change of length, br = strength in MPa */
  LAB.CON = { bone: { pr: [10000, .5, 150], pu: [10000, .5, 100], m: 'boneo' }, cart: { pr: [1, .62, 25], pu: [8, 1.2, 8], m: 'cartk' }, ten: { pr: [1, .62, 30], pu: [600, .4, 80], m: 'tendk' }, fat: { pr: [.003, .86, .3], pu: [.003, 2, .02], m: 'fatk' }, blood: { pr: [0, 1, 0], pu: [0, 1, 0], m: 'artk' } };
  LAB.stress = P => { const [E, m, br] = LAB.CON[P.k][P.q === 'press' ? 'pr' : 'pu'], sg = P.f / 100; if (P.k === 'blood') return { sg, e: P.q === 'press' ? -1 : 0, liquid: true, broke: false }; const x = sg / E, broke = sg > br, e = m * x / (x + m); return { sg, e: P.q === 'press' ? -e : broke ? min(e, m * .5) : e, broke, liquid: false }; };
  R.connect = (s, X) => {
    const g = group(s, X), H = new T.Group(), H0 = .30, yb = .105, RR = .082; H.position.set(-.66, 0, .02); g.add(H); H.add(K.part('refl', 'press')); const ram = K.part('refl', 'ram'); H.add(ram); const N = 28, geo = [0, 1].map(() => lit(new T.CylinderGeometry(1, 1, 1, 48, N))), SM = {}, me = geo.map(q => { const m = new T.Mesh(q, K.material('boneo')); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; H.add(m); return m; }), B0 = geo[0].attributes.position.array.slice(); const rag = Array.from({ length: 60 }, (_, i) => .5 + .5 * sin(i * 12.9898) * cos(i * 4.1));
    const form = (i, y0, y1, rf, tear) => { const A = geo[i].attributes.position; for (let j = 0; j < A.count; j++) { const x = B0[j * 3], v = B0[j * 3 + 1] + .5, z = B0[j * 3 + 2], a = Math.atan2(z, x), rr = hypot(x, z); let y = lerp(y0, y1, v); if (tear) { const e = tear > 0 ? v : 1 - v; y += tear * pow(e, 6) * .035 * rag[floor((a + PI) / TAU * 40)] * (rr + .1); } const R1 = rf(v); A.setXYZ(j, x * R1, y, z * R1); } A.needsUpdate = true; geo[i].computeVertexNormals(); };
    const pud = K.mesh(cyl(1, 1, 64), K.material('artk')); H.add(pud); const dr = many(s, H, sph(.013, 14, 10), K.material('artk'), 10); const hook = K.mesh(cyl(.092, .022, 48), K.material('chrome')), hook2 = hook.clone(); H.add(hook, hook2); const C = {}, D = {}, cx = .32, cy = .82; for (const x of [-.22, .22]) post(g, cx + x, .40, -.08, .9);
    const r = base({ g, at: { cell: no, mx: no, sam: no, ram: no }, own: { init() { }, end: () => T0 + 4.5, draw(t) { r.t = t; const P = r.P, k = P.k, q = LAB.stress(P), u = max(0, t - T0), f = smooth(u / 1.8), pull = P.q === 'pull', now = LAB.stress({ k, q: P.q, f: P.f * f }); r.q = q; r.fn = P.f * f; const e = q.liquid ? (pull ? 0 : -.985 * f) : pull && q.broke ? (now.broke ? q.e : now.e) : now.e; r.e = e; const torn = pull && (q.broke && now.broke || q.liquid && f > .1), gap = torn ? .12 * smooth(f * 2 - 1 + (q.liquid ? .8 : 0)) : 0, h = H0 * max(.03, 1 + e); r.torn = torn; const up = clamp(h + gap + (q.liquid && pull ? .05 * f : 0), .008, .80); ram.position.y = yb + up; const mm = K.material(LAB.CON[k].m); me.forEach(m => { m.material = mm; m.visible = !q.liquid; }); pud.visible = q.liquid; hook.visible = hook2.visible = pull && !q.liquid; hook.position.y = yb + .009; hook2.position.y = yb + up - .009; if (!q.liquid) { const l = max(.05, 1 + e), Rm = RR / sqrt(l), bar = v => pull ? lerp(RR, min(RR, Rm), smooth(min(v, 1 - v) * 5)) : lerp(RR * 1.0, min(.19, Rm * 1.16), pow(sin(PI * clamp(v, .02, .98)), .6)); if (torn) { form(0, yb, yb + h / 2, v => bar(v / 2), 1); form(1, yb + h / 2 + gap, yb + h + gap, v => bar(.5 + v / 2), -1); me[1].visible = true; } else { form(0, yb, yb + h, bar, 0); me[1].visible = false; } } else { const rr = lerp(.080, .175, smooth(u / 1.2)); pud.scale.set(rr, .009, rr); pud.position.y = yb - .012; } for (let i = 0; i < 10; i++) { const w = u - .6 - i * .16, a = i * 2.4; if (!q.liquid || w < 0) { dr.set(i); continue; } const y = yb - 4.9 * .4 * w * w, x = .19 + w * .10; y < .075 ? dr.set(i, mat(.20 * cos(a) * 1.05, .073, .20 * sin(a) * .8, 0, 0, 0, 1.4, .4, 1.4)) : dr.set(i, mat(x * cos(a), y, x * sin(a) * .8)); } dr.done();
      if (!C[k]) { const c = new T.Group(); c.position.set(cx, cy, .05); g.add(c); D[k] = SAMPLE[k](s, c); C[k] = c; } for (const p in C) C[p].visible = p === k; const sy = k === 'ten' ? 1 : clamp(1 + e * .55, .60, 1.25), sx = k === 'ten' ? clamp(1 + e, .7, 1.1) : 1; C[k].scale.set(sx * .82, sy * .82, .82); C[k].rotation.set(.04, -.16 + .16 * sin(t * .5), 0); if (D[k]) D[k](t); const SP = { bone: [[-.02, .115], [.05, -.20]], cart: [[-.18, .12], [.20, -.18]], ten: [[-.17, .08], [.26, -.16]], fat: [[-.12, .10], [.10, -.12]], blood: [[-.20, .15], [.26, -.20]] }[k]; r.at.cell = world(C[k], SP[0][0], SP[0][1], .12); r.at.mx = world(C[k], SP[1][0], SP[1][1], .12); r.at.sam = [X - .66 - .30, yb + .12, .1]; r.at.ram = [X - .66, 1.13, 0]; } } }); return r;
  };
})();
/* ===== tabs ===== */
(function () {
  const LAB = window.LAB, F = LAB.fmt, vec = f => v => v.set(...f()), T0 = LAB.T0, C = LAB.C, { min, max, round, floor } = Math, OK = '#7fe0a0', D = [1.24, -.98, -.36], no = [0, -9, 0];
  const manual = () => LAB.app.mode === 'manual', opt = (v, label) => ({ v, label }), wipe = o => { for (const k in o) delete o[k]; }, last = (got, n, none) => { const q = Object.values(got).slice(-n); return q.length ? q : [none]; }, eq = s => s.done ? 'equation rest' : 'equation', cap = q => q[0].toUpperCase() + q.slice(1);

  /* ---------- 1 ---------- */
  const TI = {
    epi: ['Skin surface', 'Epithelial', 'packed closely, in layers', 'covers and protects', 'Epithelial tissue covers the outside of the body and lines the inside of its organs. Its cells sit close together, with almost nothing between them.', 'Upper layers of the skin'],
    mus: ['Muscle', 'Muscular', 'long fibres with stripes', 'pulls and moves the arm', 'Muscular tissue can shorten. When this muscle on the front of the arm pulls, the elbow bends.', 'Muscle fibres'],
    nerve: ['Nerve', 'Nervous', 'cells with long wires', 'carries signals', 'Nervous tissue carries electrical signals. The long part of the cell, the axon, can be about a metre long.', 'Nerve cell'],
    bone: ['Bone', 'Connective', 'far apart in a hard material', 'holds the body up', 'Bone cells sit in small holes. The material around them contains calcium and is very hard. The red dots are blood vessels.', 'Slice of bone'],
    cart: ['Cartilage', 'Connective', 'far apart in a firm gel', 'makes joints smooth', 'Cartilage covers the ends of the bones in a joint. It is firm but gives way a little.', 'Cartilage'],
    ten: ['Tendon', 'Connective', 'flat, between strong fibres', 'ties muscle to bone', 'Tendons join muscles to bones. Ligaments are similar, but they join bone to bone.', 'Tendon fibres'],
    fat: ['Fat', 'Connective', 'large and full of fat', 'stores energy, keeps warm', 'Fat lies under the skin. Each cell is filled with one large drop of fat.', 'Fat cells'],
    blood: ['Blood', 'Connective', 'float in a liquid', 'carries substances', 'Blood is a connective tissue too. The material between its cells is a liquid, the plasma. The red tube in the arm is a blood vessel.', 'Blood']
  }, KT = Object.keys(TI);
  LAB.tabs.push({
    nav: 'Inside an arm', title: 'Which tissues are in your arm?', startLabel: 'Show it', again: 'Show it again', hold: 1.0,
    explain: 'The skin of this arm is open at the front. Choose a tissue. It keeps its colour in the arm, and an enlarged piece appears on the right.',
    params: [{ key: 'k', type: 'choice', label: 'Tissue', def: 'epi', options: KT.map(k => opt(k, TI[k][0])) }],
    reads: [{ k: 'g', label: 'Group', c: 'amber' }, { k: 's', label: 'Its cells', c: 'cyan' }, { k: 'j', label: 'Main job', c: 'teal' }, { k: 'n', label: 'Place', c: 'net' }],
    steps: ['Choose each tissue and find it in the arm.', 'Sort the eight tissues into four groups: epithelial, muscular, nervous, connective.', 'Compare skin and bone. Where are the cells close together, where are they far apart?', 'Follow one muscle to its end. Which tissue ties it to the bone?', 'Predict: what could the arm not do without its nerve?'],
    remember: ['Animals have four main groups of tissue: epithelial, muscular, nervous and connective.', 'Epithelial cells sit close together. Connective tissue cells lie in a lot of material that they made.', 'One arm needs all four groups at the same time.'],
    auto: KT.map(k => ({ set: { k }, say: `${TI[k][0]}: ${TI[k][3]}.` })),
    note: 'The arm is simplified: a real arm has many more muscles, nerves and blood vessels, and the skin and nerves are drawn too thick. The enlarged pieces have different scales. Colours help to tell the parts apart.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.arm(s, 0), mon = s.display(...D), q = () => TI[s.P.k], pl = { epi: 'outside', mus: 'front of the arm', nerve: 'spine to fingers', bone: 'centre of the arm', cart: 'elbow joint', ten: 'ends of the muscles', fat: 'under the skin', blood: 'in blood vessels' };
      Object.assign(s, { cam: { target: [.08, .72, 0], dir: [.02, .15, 1], w: 3.0, h: 1.72, wNarrow: 2.15, tNarrow: [-.10, .76, 0] }, manual() { s.reset(); }, targets: () => [r.g], onParam: () => 'play',
        sync() { r.draw(s.t); LAB.board(mon, s.P.k, { title: q()[0], rows: [['Group', q()[1], C.E], ['Cells', q()[2], C.K], ['Job', q()[3], C.P]], foot: (q()[1] + ' tissue').toUpperCase(), big: 32, px: 40 }); },
        read: () => ({ r: { g: q()[1], s: q()[2], j: q()[3], n: pl[s.P.k] }, verdict: [eq(s), q()[1] + ' tissue', q()[4]] }),
        labels: [{ cls: 'gold', pr: 9, text: () => q()[0], at: vec(() => r.at.t), lift: 34 }, { cls: 'cyan', pr: 8, text: () => q()[5], at: vec(() => r.at.c), lift: 10 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 2 ---------- */
  const LK = { flat: ['Flat', 'the lungs', 'One layer of very flat cells'], cube: ['Cube-shaped', 'kidney tubes', 'One layer of cube-shaped cells'], cili: ['Tall with cilia', 'the windpipe', 'Tall cells with cilia'], skin: ['Many layers', 'the skin', 'Nine layers of cells'] }, LT = { oxy: 'Oxygen', rub: 'Rubbing', dust: 'Dust' }, ms = v => v < 1 ? F(v, 2) + ' ms' : v < 1000 ? F(v, 0) + ' ms' : F(v / 1000, 1) + ' s';
  LAB.tabs.push({
    nav: 'Linings', title: 'Why do linings look so different?', startLabel: 'Run the test', again: 'Test again', hold: 1.6, table: true, tableTitle: 'Your tests',
    explain: 'Epithelial tissue lines the body inside and outside. Choose a lining and test it: how fast does oxygen pass, does it stand rubbing, does it clean itself?',
    params: [{ key: 'k', type: 'choice', label: 'Lining', def: 'flat', options: Object.keys(LK).map(k => opt(k, LK[k][0])) }, { key: 'q', type: 'choice', label: 'Test', def: 'oxy', options: Object.keys(LT).map(k => opt(k, LT[k])) }],
    reads: [{ k: 'p', label: 'Found in', c: 'amber' }, { k: 'h', label: 'Thickness', c: 'cyan' }, { k: 'o', label: 'Oxygen needs', c: 'net' }, { k: 'r', label: 'Result of the test', c: 'teal' }],
    steps: ['Let oxygen pass through each lining. Compare the times.', 'Ten times thicker: how many times longer does oxygen need?', 'Rub each lining. Which one still covers the tissue below?', 'Drop dust on the linings. Which one moves it away?', 'Match each lining with its place: lungs, kidney, windpipe, skin. Give a reason.'],
    remember: ['The shape of an epithelial tissue fits its job.', 'Thin lets substances pass quickly. Many layers protect against rubbing.', 'Cilia are tiny moving hairs. In the windpipe they carry slime and dust away.'],
    auto: [{ set: { k: 'flat', q: 'oxy' }, say: 'Flat cells: oxygen passes almost at once.' }, { set: { k: 'skin', q: 'oxy' }, say: 'Many layers: oxygen needs far longer.' }, { set: { k: 'flat', q: 'rub' }, say: 'A thin lining tears when it is rubbed.' }, { set: { k: 'skin', q: 'rub' }, say: 'The skin loses only its top cells.' }, { set: { k: 'cili', q: 'dust' }, say: 'Cilia sweep slime and dust away.' }],
    note: 'Thickness: 0.5, 10, 50 and 100 micrometres (thousandths of a millimetre); the drawing does not keep these proportions. Oxygen time is calculated for diffusion in water; the film shows it slowed down by different amounts. The rubbing test is a simple model. Dead skin cells stop oxygen more than water does.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.lining(s, 0), mon = s.display(...D), got = {}, q = () => LK[s.P.k], um = () => F(LAB.UM[s.P.k], s.P.k === 'flat' ? 1 : 0) + ' µm', one = () => s.P.k !== 'skin', left = () => one() ? r.torn ? 'torn' : 'whole' : (r.layers || 9) + ' of 9 layers', res = () => s.P.q === 'oxy' ? ms(LAB.cross(s.P.k)) : s.P.q === 'rub' ? left() : s.P.k === 'cili' ? s.done ? 'swept away' : 'sweeping' : 'dust stays';
      Object.assign(s, { cam: { target: [.08, .68, 0], dir: [.02, .22, 1], w: 3.0, h: 1.74, wNarrow: 1.75, tNarrow: [-.20, .72, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) { const k = s.P.k + s.P.q; delete got[k]; got[k] = [q()[0], LT[s.P.q], res()]; } },
        sync() { r.draw(s.t); LAB.board(mon, [s.P.k, s.P.q, res(), round(r.inn * 20)].join('|'), { title: q()[2], rows: [['Thickness', um(), C.K], ['Test', LT[s.P.q], C.E], [s.P.q === 'oxy' ? 'Time to pass' : 'Result', res(), s.P.q === 'rub' && r.torn ? C.H : C.P]], foot: 'found in ' + q()[1], px: 40, big: 42 }); },
        read: () => ({ r: { p: q()[1], h: um(), o: ms(LAB.cross(s.P.k)), r: s.t <= T0 ? 'not tested' : res() }, table: { head: ['Lining', { t: 'Test', c: 'amber' }, { t: 'Result', c: 'teal' }], rows: last(got, 7, ['–', '–', '–']) },
          verdict: s.t <= T0 ? ['equation', 'What do you expect?', 'Think about the thickness and the shape of the cells.'] : s.P.q === 'oxy' ? [eq(s), 'Oxygen needs ' + ms(LAB.cross(s.P.k)), s.P.k === 'flat' ? 'The way is extremely short. This is why the lungs can take in oxygen so quickly.' : s.P.k === 'skin' ? 'The way is long. We cannot breathe through our skin.' : 'The particles move in all directions by chance, so a longer way costs much more time.'] : s.P.q === 'rub' ? r.torn ? [eq(s), 'The lining is torn', 'There is only one layer. Now the soft tissue below has no cover.'] : one() ? [eq(s), 'Rubbing starts', 'Watch the single layer of cells.'] : [eq(s), 'Still closed', 'Only dead cells from the top come off. New cells from the lowest layer replace them later.'] : s.P.k === 'cili' ? [eq(s), 'The dust is carried away', 'Dust sticks to the slime. The cilia beat together and push the slime towards the throat.'] : [eq(s), 'The dust stays', 'These cells have no cilia and no slime to move the dust.'] }),
        labels: [{ cls: 'gold', pr: 8, text: () => ({ flat: 'Flat cells', cube: 'Cube-shaped cells', cili: 'Tall cells', skin: 'Many layers' })[s.P.k], at: vec(() => r.at.top), lift: 26 }, { cls: 'net', pr: 5, text: 'Connective tissue', at: vec(() => r.at.bed), lift: -44 }, { cls: 'amber', pr: 6, text: 'Blood vessel', at: vec(() => r.at.ves), lift: -50 }, { cls: 'cyan', pr: 7, text: 'Oxygen', at: vec(() => r.at.ox), lift: 14 }, { cls: 'teal', pr: 7, text: 'Dust', at: vec(() => r.at.dust), lift: 20 }, { cls: 'cyan', pr: 9, text: 'Cilia', at: vec(() => r.at.cil), lift: 44 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  const MK = { sk: ['Skeletal muscle', 'yes', 'stripes', 'arms, legs, face'], ca: ['Heart muscle', 'no', 'stripes, branched', 'only in the heart'], sm: ['Smooth muscle', 'no', 'no stripes, pointed', 'stomach, gut, vessels'] }, SN = { 0: 'None', 1: '1 a second', 30: '30 a second' }, DN = { short: '6 seconds', long: '5 minutes' }, pc = v => round(v * 100) + ' %';
  const word = P => { const k = P.k, f = P.s, l = P.d === 'long'; return k === 'sk' ? f === 0 ? ['No pull', 'Skeletal muscle waits for a signal from a nerve.'] : f === 1 ? ['Short, quick pulls', 'Each signal gives one short pull. In between, the muscle rests.'] : l ? ['It gets tired', 'Without a break the pull becomes weaker and weaker.'] : ['One strong, steady pull', 'The signals follow so fast that the single pulls melt into one.'] : k === 'ca' ? f === 30 ? ['It keeps its beats', 'After each beat the heart muscle must recover for a moment and ignores new signals. So it always relaxes and can fill with blood again.'] : [l ? 'It never gets tired' : f ? 'It beats in rhythm' : 'It beats on its own', l ? 'The heart muscle beats all life long. The short rest after each beat is enough.' : 'Heart muscle makes its own signals. It needs no order from your will.'] : f === 0 ? ['A weak, steady pull', 'Many smooth muscles keep a little tension all the time.'] : [l ? 'It holds without tiring' : 'Slow and long', l ? 'Smooth muscle can hold its pull for a very long time with little energy.' : 'The pull grows slowly over seconds and also fades slowly.']; };
  LAB.tabs.push({
    nav: 'Three muscles', title: 'Are all muscles the same?', startLabel: 'Start the test', again: 'Test again', hold: 1.6, table: true, tableTitle: 'Your measurements',
    explain: 'Three strips of muscle, one machine. Send electrical signals into the strip and read how strongly it pulls.',
    params: [{ key: 'k', type: 'choice', label: 'Muscle', def: 'sk', options: Object.keys(MK).map(k => opt(k, MK[k][0])) }, { key: 's', type: 'choice', label: 'Signals', def: 1, options: [0, 1, 30].map(v => opt(v, SN[v])) }, { key: 'd', type: 'choice', label: 'Length of the test', def: 'short', options: Object.keys(DN).map(k => opt(k, DN[k])) }],
    reads: [{ k: 'f', label: 'Pull now', c: 'amber' }, { k: 't', label: 'Time' }, { k: 'w', label: 'Controlled by your will?', c: 'net' }, { k: 'l', label: 'Its cells', c: 'cyan' }],
    steps: ['Send one signal a second to all three muscles. Compare the curves.', 'Switch the signals off. Which muscle still beats?', 'Send 30 signals a second. Why would a heart that reacts like an arm muscle be dangerous?', 'Run the 5-minute test with 30 signals a second. Which muscle gets tired?', 'Look closely at the strips. Which ones have stripes? Which cells are pointed?'],
    remember: ['Skeletal muscle: striped, fast and strong. You control it, and it gets tired.', 'Heart muscle: striped and branched. It beats by itself and does not get tired.', 'Smooth muscle: no stripes. It works slowly, for a long time, without your will.'],
    auto: [{ set: { k: 'sk', s: 1, d: 'short' }, say: 'Skeletal muscle: one quick pull for each signal.' }, { set: { k: 'ca', s: 0, d: 'short' }, say: 'Heart muscle beats without any signal from outside.' }, { set: { k: 'sm', s: 1, d: 'short' }, say: 'Smooth muscle reacts slowly.' }, { set: { k: 'ca', s: 30, d: 'short' }, say: 'Even fast signals cannot cramp the heart muscle.' }, { set: { k: 'sk', s: 30, d: 'long' }, say: 'Skeletal muscle gets tired after some minutes.' }],
    note: 'A simple model with typical times: about 0.1 s for one pull of skeletal muscle, 0.4 s for heart muscle, several seconds for smooth muscle. The pull is given in % of the strongest pull of each strip. In the 5-minute test time runs fast, and the strip shows only some of the beats. The strips have different scales.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.muscles(s, 0), mon = s.display(...D), got = {}, w = () => word(s.P), long = () => s.P.d === 'long';
      Object.assign(s, { cam: { target: [.08, .70, 0], dir: [.02, .17, 1], w: 3.0, h: 1.72, wNarrow: 2.05, tNarrow: [-.18, .76, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) { const k = s.P.k + s.P.s + s.P.d; delete got[k]; got[k] = [MK[s.P.k][0].split(' ')[0], SN[s.P.s], DN[s.P.d], w()[0]]; } },
        sync() { r.draw(s.t); const tr = LAB.trace(s.P), i = r.i || 0, C0 = C; mon.set([s.P.k, s.P.s, s.P.d, floor(i / 3), s.done].join(), (g, W, H) => { const x = 110, y = 92, ww = W - 170, h = 310; LAB.txt(g, MK[s.P.k][0] + ': pull in %', 56, 46, 36, C0.T, 720, 'left'); g.fillStyle = '#0d2434'; g.fillRect(x, y, ww, h); g.strokeStyle = 'rgba(147,173,186,.22)'; g.lineWidth = 2; for (let j = 0; j <= 4; j++) { const v = y + h * j / 4; g.beginPath(); g.moveTo(x, v); g.lineTo(x + ww, v); g.stroke(); LAB.txt(g, String(100 - 25 * j), x - 14, v, 26, C0.M, 650, 'right'); } LAB.txt(g, long() ? '5 min' : '6 s', x + ww, y + h + 24, 26, C0.M, 650, 'right'); const X = j => x + ww * j / tr.N, Y = v => y + h * (1 - v * .96); if (long()) { g.fillStyle = 'rgba(255,194,74,.75)'; for (let j = 0; j < i; j++) { const [a, b] = tr.HI[j]; g.fillRect(X(j), Y(b), ww / tr.N + 1, max(5, Y(a) - Y(b))); } } else { g.strokeStyle = C0.E; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); for (let j = 0; j <= i; j++) j ? g.lineTo(X(j), Y(tr.F[j])) : g.moveTo(X(j), Y(s.P.k === 'sm' ? .08 : 0)); g.stroke(); if (s.P.s === 1) { g.fillStyle = C0.K; tr.S.forEach(q => { if (s.P.k !== 'ca' && q <= r.time) g.fillRect(x + ww * q / tr.T - 2, y + h - 16, 5, 16); }); } } LAB.txt(g, 'signals: ' + SN[s.P.s].toLowerCase(), x + 10, y + h + 62, 32, C0.K, 700, 'left'); LAB.txt(g, w()[0], W / 2, H - 28, 36, OK, 780); }); },
        read: () => ({ r: { f: pc(r.f || 0), t: long() ? F((r.time || 0) / 60, 1) + ' min' : F(r.time || 0, 1) + ' s', w: MK[s.P.k][1], l: MK[s.P.k][2] }, table: { head: ['Muscle', { t: 'Signals', c: 'cyan' }, { t: 'Test' }, { t: 'What it did', c: 'teal' }].map(q => q.t ? { t: q.t, c: q.c } : q), rows: last(got, 6, ['–', '–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', MK[s.P.k][0], 'Found in: ' + MK[s.P.k][3] + '. How will it react?'] : [eq(s), ...w()] }),
        labels: [{ cls: 'gold', pr: 9, text: () => MK[s.P.k][0], at: vec(() => r.at.m), lift: 22 }, { cls: 'cyan', pr: 7, text: () => 'Pull ' + pc(r.f || 0), at: vec(() => r.at.g), lift: 14 }, { cls: 'amber', pr: 8, text: 'Signal', at: vec(() => r.at.el), lift: 4 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 4 ---------- */
  const NW = { reflex: 'Spinal cord', brain: 'Brain' }, NOW = { to: 'The signal runs from the finger to the spinal cord', cord: 'Nerve cells in the spinal cord pass it on', up: 'The signal runs up to the brain', think: 'The brain decides', down: 'The answer runs down the spinal cord', cord2: 'The answer is passed on', from: 'The answer runs to the muscle', pull: 'The muscle pulls' }, mil = v => v < 1000 ? F(v, 0) + ' ms' : F(v / 1000, 2) + ' s';
  LAB.tabs.push({
    nav: 'Nerve signals', title: 'How fast can you pull your finger away?', startLabel: 'Touch the hot plate', again: 'Touch it again', hold: 1.6, table: true, tableTitle: 'Your measurements',
    explain: 'A finger touches a hot plate. Follow the signal in slow motion through the nervous tissue until the muscle lifts the finger.',
    params: [{ key: 'way', type: 'choice', label: 'Who gives the order?', def: 'reflex', options: Object.keys(NW).map(k => opt(k, NW[k])) }, { key: 'coat', type: 'choice', label: 'Fatty cover around the nerve', def: 'yes', options: [opt('yes', 'With cover'), opt('no', 'No cover')] }, { key: 'len', type: 'range', label: 'Length of the nerve', min: 20, max: 120, step: 10, def: 80, unit: 'cm', dec: 0 }],
    reads: [{ k: 't', label: 'Time since the touch', c: 'amber' }, { k: 'x', label: 'Finger stays on the plate for', c: 'net' }, { k: 'v', label: 'Speed of the signal', c: 'cyan' }, { k: 's', label: 'Film is slowed down', c: 'teal' }],
    steps: ['Touch the plate and follow the yellow light. Name the stations.', 'Let the brain decide. How much longer does the finger stay on the plate?', 'Take the fatty cover away. What happens to the time?', 'Compare 20 cm and 120 cm of nerve. Which part of the body could each one belong to?', 'Why is it good that this reflex does not wait for the brain?'],
    remember: ['Nerve cells carry electrical signals over long distances.', 'A fatty cover (myelin) makes the signal much faster: it jumps from gap to gap.', 'In a reflex the spinal cord answers at once. The brain learns about it a little later.'],
    auto: [{ set: { way: 'reflex', coat: 'yes', len: 80 }, say: 'Reflex: the spinal cord gives the order.' }, { set: { way: 'brain', coat: 'yes', len: 80 }, say: 'The way through the brain takes longer.' }, { set: { way: 'reflex', coat: 'no', len: 80 }, say: 'Without the fatty cover the signal is slow.' }],
    note: 'Calculated with typical speeds: with cover 15 metres a second for pain and 80 to the muscle, without cover 1 metre a second. The brain gets 0.15 s to decide. Measured reflexes are often slower than this sum. The parts have different scales, and a real nerve is a bundle of very many such wires.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.nerves(s, -.08), mon = s.display(...D), got = {}, q = () => LAB.reflex(s.P), leg = { to: 'finger to cord', cord: 'cord', up: 'up to brain', think: 'brain decides', down: 'down again', from: 'cord to muscle', pull: 'muscle' };
      Object.assign(s, { cam: { target: [.08, .74, 0], dir: [.02, .16, 1], w: 3.0, h: 1.80, wNarrow: 2.0, tNarrow: [-.16, .78, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) { const k = s.P.way + s.P.coat + s.P.len; delete got[k]; got[k] = [NW[s.P.way], s.P.coat, s.P.len + ' cm', mil(q().sum)]; } },
        sync() { r.draw(s.t); const S = q().seg.filter(x => x[0] !== 'cord2'), t = r.ms || 0; let a = 0; const rows = S.map(([k, d]) => { const b = a; a += d; return [cap(leg[k]), t >= b && t > 0 ? mil(min(d, t - b)) : '–', k === 'think' ? C.E : C.P, r.now === k && t < q().sum && t > 0]; }); mon.set(JSON.stringify(rows) + s.done, (g, W) => { LAB.txt(g, 'Where is the signal?', 56, 46, 36, C.T, 720, 'left'); const st = rows.length > 4 ? 56 : 80; rows.forEach(([n, v, c, on], i) => { const y = 108 + i * st; g.fillStyle = on ? '#1d5a80' : '#0d2434'; g.fillRect(48, y - st * .42, W - 96, st * .84); LAB.txt(g, n, 72, y, 30, on ? C.T : C.M, 650, 'left'); LAB.txt(g, v, W - 72, y, 34, c, 800, 'right'); }); LAB.txt(g, 'total ' + mil(t), W / 2, 512, 44, C.E, 800); }); },
        read: () => ({ r: { t: mil(r.ms || 0), x: mil(q().sum), v: s.P.coat === 'yes' ? '15 and 80 m/s' : '1 m/s', s: round(r.slow || 1) + ' times' }, table: { head: ['Order from', { t: 'Cover', c: 'cyan' }, 'Nerve', { t: 'Time', c: 'amber' }], rows: last(got, 6, ['–', '–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'Ready', 'Who will be faster, the spinal cord or the brain?'] : r.lift > .9 ? [eq(s), 'Finger off after ' + mil(q().sum), s.P.coat === 'no' ? 'Without the cover the signal creeps along the wire. The finger stays far too long on the plate.' : s.P.way === 'brain' ? 'The brain needs time to decide. In real danger this would be too slow.' : 'The spinal cord did not ask the brain. That saves time and protects the skin.'] : [eq(s), NOW[r.now] || '', 'The film is slowed down about ' + round(r.slow || 1) + ' times.'] }),
        labels: [{ cls: 'amber', pr: 9, text: () => r.lift > .5 ? 'Finger lifted' : 'Hot plate', at: vec(() => r.at.fing), lift: 26 }, { cls: 'gold', pr: 8, text: 'Signal', at: vec(() => r.at.sig), lift: 30 }, { cls: 'cyan', pr: 7, text: 'Spinal cord (slice)', at: vec(() => r.at.cord), lift: -14 }, { cls: 'net', pr: 6, text: 'Brain', at: vec(() => r.at.brain), lift: 4 }, { cls: 'teal', pr: 7, text: 'Muscle', at: vec(() => r.at.mus), lift: 6 }, { cls: 'cyan', pr: 4, text: () => s.P.coat === 'yes' ? 'Fatty cover' : '', at: vec(() => r.at.coat), lift: -34 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  const CK = { bone: ['Bone', 'hard, with calcium', 'Hard material'], cart: ['Cartilage', 'firm gel', 'Firm gel'], ten: ['Tendon', 'strong fibres side by side', 'Strong fibres'], fat: ['Fat', 'very little', 'Fat drop'], blood: ['Blood', 'a liquid (plasma)', 'Liquid plasma'] }, CELL = { bone: 'Bone cell', cart: 'Cartilage cell', ten: 'Fibre-making cell', fat: 'Cell nucleus', blood: 'Red blood cell' }, tn = v => v >= 1000 ? '1 000 N' : v + ' N', mm = v => { const a = Math.abs(v) * 10; return a < .001 ? 'less than 0.001 mm' : a < .1 ? F(a, 3) + ' mm' : F(a, 1) + ' mm'; };
  LAB.tabs.push({
    nav: 'Connective', title: 'What makes bone hard and fat soft?', startLabel: 'Start the machine', again: 'Test again', hold: 1.6, table: true, tableTitle: 'Your measurements',
    explain: 'In connective tissue the material between the cells decides. Press or pull a small piece, 1 cm long and 1 cm² thick, and look at its enlarged inside.',
    params: [{ key: 'k', type: 'choice', label: 'Tissue', def: 'bone', options: Object.keys(CK).map(k => opt(k, CK[k][0])) }, { key: 'q', type: 'choice', label: 'Test', def: 'press', options: [opt('press', 'Press'), opt('pull', 'Pull')] }, { key: 'f', type: 'choice', label: 'Force', def: 100, options: [1, 10, 100, 1000].map(v => opt(v, tn(v))) }],
    reads: [{ k: 'e', label: 'Change of length', c: 'amber' }, { k: 'f', label: 'Force now', c: 'cyan' }, { k: 'm', label: 'Between its cells', c: 'teal' }, { k: 'r', label: 'Result', c: 'net' }],
    steps: ['Press all five tissues with 100 N. Put them in order from hard to soft.', 'Look at the enlarged pieces. What lies between the cells?', 'Pull the tendon with 1 000 N. That is the weight of about 100 kg. How much longer does it get?', 'Now press the tendon. Why is it strong in one test and soft in the other?', 'Blood cannot be pressed or pulled like the others. Why is it still a connective tissue?'],
    remember: ['Connective tissue joins, supports and fills. Its cells lie in material that they made themselves.', 'Hard material makes bone, firm gel makes cartilage, strong fibres make tendons.', 'Tendons join muscle to bone. Ligaments join bone to bone.'],
    auto: [{ set: { k: 'bone', q: 'press', f: 1000 }, say: 'Bone: 1 000 newtons change almost nothing.' }, { set: { k: 'cart', q: 'press', f: 100 }, say: 'Cartilage gives way and works like a cushion.' }, { set: { k: 'fat', q: 'press', f: 10 }, say: 'Fat is soft and is squeezed flat.' }, { set: { k: 'ten', q: 'pull', f: 1000 }, say: 'The tendon holds: its fibres all run in the direction of the pull.' }, { set: { k: 'blood', q: 'press', f: 1 }, say: 'Blood is liquid and flows away.' }],
    note: 'Calculated from typical stiffness values: bone 10 000 MPa, tendon 600 MPa for pulling, cartilage about 1 MPa for pressing, fat 0.003 MPa. Values for cartilage, fat and tearing are rough. Tiny changes are too small to see. The enlarged pieces have different scales.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.connect(s, 0), mon = s.display(...D), got = {}, q = () => LAB.stress(s.P), press = () => s.P.q === 'press', res = z => z.liquid ? 'flows away' : z.broke ? press() ? 'cells burst' : 'tears' : Math.abs(z.e) < .02 ? 'keeps its shape' : Math.abs(z.e) < .3 ? 'gives way a little' : press() ? 'is squeezed' : 'stretches a lot', chg = z => z.liquid ? 'no fixed shape' : !press() && z.broke ? 'torn' : mm(z.e);
      Object.assign(s, { cam: { target: [.08, .66, 0], dir: [.02, .17, 1], w: 3.0, h: 1.74, wNarrow: 2.05, tNarrow: [-.14, .72, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) { const k = s.P.k + s.P.q + s.P.f; delete got[k]; got[k] = [CK[s.P.k][0], press() ? 'press' : 'pull', tn(s.P.f), chg(q())]; } },
        sync() { r.draw(s.t); const z = q(); LAB.board(mon, [s.P.k, s.P.q, s.P.f, s.t > T0 + 1.6].join('|'), { title: CK[s.P.k][0] + ': ' + (press() ? 'pressing' : 'pulling'), rows: [['Force', tn(s.P.f), C.K], ['Between cells', CK[s.P.k][1], C.P], [press() ? 'Shorter by' : 'Longer by', s.t > T0 + 1.6 ? chg(z) : '–', C.E]], foot: s.t > T0 + 1.6 ? res(z) : 'testing', px: 42, big: 32 }); },
        read() { const z = q(), t = s.t > T0 + 1.6; return { r: { e: t ? chg(z) : 'measuring', f: F(r.fn || 0, 0) + ' N', m: CK[s.P.k][1], r: t ? res(z) : 'testing' }, table: { head: ['Tissue', { t: 'Test', c: 'net' }, { t: 'Force', c: 'cyan' }, { t: 'Change', c: 'amber' }], rows: last(got, 7, ['–', '–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'What will happen?', 'Look at the material between the cells first.'] : !t ? ['equation', 'Testing', 'The force is rising.'] : [eq(s), CK[s.P.k][0] + ' ' + (z.liquid ? 'flows away' : z.broke ? press() ? 'is crushed' : 'tears' : res(z)), { bone: 'The hard material with calcium carries the load. The fibres inside it keep it from breaking easily.', cart: press() ? 'The firm gel gives way and comes back. In a joint this softens every step.' : 'Cartilage is made for pressing, not for hanging loads on it.', ten: press() ? 'Fibres are like ropes: strong when you pull, limp when you press.' : 'Thousands of fibres lie side by side in the direction of the pull, like in a rope.', fat: 'The cells are filled with liquid fat and have only thin material around them. This makes a good soft cushion.', blood: 'The material between the cells is a liquid. So blood can flow through every vessel.' }[s.P.k]] }; },
        labels: [{ cls: 'gold', pr: 9, text: () => CK[s.P.k][0], at: vec(() => r.at.sam), lift: 2 }, { cls: 'cyan', pr: 8, text: () => CELL[s.P.k], at: vec(() => r.at.cell), lift: 54 }, { cls: 'teal', pr: 8, text: () => CK[s.P.k][2], at: vec(() => r.at.mx), lift: -44 }, { cls: 'net', pr: 6, text: () => (press() ? 'Press ' : 'Pull ') + F(r.fn || 0, 0) + ' N', at: vec(() => r.at.ram), lift: 6 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 ---------- */
  const won = new Set(), KEYS = [1, 2, 3, 4, 5], ABC = ['A', 'B', 'C'], MIS = {
    1: { n: 'Dusty air', g: 'lining', P: { k: 'cube', q: 'dust' }, q: 'This lining would be bad for a windpipe. What is missing?', o: ['Blood cells', 'Cilia and slime', 'Hard calcium'], ok: 1, why: 'Slime catches the dust, and the cilia push it out towards the throat.', no: 'The dust just lies there. What could catch it and move it?' },
    2: { n: 'Tired strip', g: 'muscles', P: { k: 'sk', s: 30, d: 'long' }, q: 'This muscle gets weaker and weaker. Which kind is it?', o: ['Smooth muscle', 'Heart muscle', 'Skeletal muscle'], ok: 2, why: 'Skeletal muscle is strong and fast, but it gets tired without a break.', no: 'The heart works all life long, and smooth muscle can hold for hours.' },
    3: { n: 'Slow finger', g: 'nerves', P: { way: 'reflex', coat: 'no', len: 80 }, q: 'The signal is far too slow here. What does the nerve need?', o: ['A fatty cover', 'More blood', 'A thicker skin'], ok: 0, why: 'With the fatty cover (myelin) the signal jumps from gap to gap and is many times faster.', no: 'Compare this nerve with the first one in tab 4. What is not there?' },
    4: { n: 'Strong rope', g: 'connect', P: { k: 'ten', q: 'pull', f: 1000 }, q: 'This tissue hardly stretches under 1 000 N. What does it do in the body?', o: ['It stores energy', 'It ties muscle to bone', 'It carries oxygen'], ok: 1, why: 'It is a tendon. Its fibres run side by side and pass the pull of the muscle on to the bone.', no: 'Where in the arm do you need a strong rope that must not get longer?' },
    5: { n: 'Rubbed raw', g: 'lining', P: { k: 'flat', q: 'rub' }, q: 'This lining tears when it is rubbed. Which one protects your hand?', o: ['Many layers', 'One layer of cubes', 'One layer with cilia'], ok: 0, why: 'In the skin only the dead top cells rub off. Below them, new cells grow.', no: 'Every lining with one single layer has the same problem.' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'Which tissue does the job?', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems about animal tissues. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['Epithelial tissue covers, muscular tissue pulls, nervous tissue signals, connective tissue joins and supports.', 'The shape of the cells and the material between them fit the job.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'What is missing in this lining?', 'Which kind of muscle gets tired?', 'Why is this signal so slow?', 'Where does the body need such a rope?', 'Which lining stands rubbing?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5.',
    build() {
      const s = LAB.stage(), mon = s.display(...D), m = () => MIS[s.P.k], good = () => s.P.ans === m().ok, rig = {}, make = k => { const n = MIS[k].g; let r = rig[n]; if (!r) { r = rig[n] = LAB.rigs[n](s, n === 'nerves' ? -.08 : 0); const st = r.start; r.start = () => st(Object.assign({}, MIS[s.P ? s.P.k : k].P)); r.start(); r.draw(0); } return r; }, cur = () => make(s.P ? s.P.k : 1), show = () => { const c = cur(); for (const k in rig) rig[k].g.visible = rig[k] === c; };
      const L = { 1: () => ['One layer of cells', 'top', 'Dust', 'dust'], 2: () => [good() ? 'Skeletal muscle' : 'Which muscle?', 'm', 'Pull ' + pc(cur().f || 0), 'g'], 3: () => ['Signal', 'sig', 'Bare nerve', 'sens'], 4: () => [good() ? 'Tendon' : 'Which tissue?', 'sam', 'Pull 1 000 N', 'ram'], 5: () => ['Thin lining', 'top', '', 'bed'] }, lab = i => ({ text: () => L[s.P.k]()[i], at: vec(() => cur().at[L[s.P.k]()[i + 1]] || no) });
      Object.assign(s, { cam: { target: [.08, .72, .02], dir: [.02, .19, 1], w: 3.0, h: 1.80, wNarrow: 2.05, tNarrow: [-.15, .74, .02] }, passed: () => won, manual() { s.P.ans = -1; s.reset(); }, targets: () => [cur().g],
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
  const PAGES = ['arm', 'lining', 'muscles', 'nerves', 'connect', 'challenge'];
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
    if (!['dais', 'kit', 'tools', 'arm', 'epi', 'mus', 'con', 'refl', 'nerve', 'blood', 'heartc'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

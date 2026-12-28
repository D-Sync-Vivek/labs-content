/* Discovery of sub-atomic particles lab. Needs three.js r128 (three.min.js). Includes three.js r128 example add-ons (MIT). */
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
    m.userData.board = [w / 2, h / 2]; m.set = (k, draw) => { if (k === key) return; key = k; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#04121f'; g.fillRect(0, 0, c.width, c.height); draw(g, c.width, c.height); t.needsUpdate = true; }; return m;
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

/* ===== tabs/1-cathode-rays ===== */
/* Tab 1: a discharge tube with a pump. At very low pressure rays leave the cathode, and a metal cross throws a shadow. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt, YC = .4, XC = -.58, XV = -1.2, XE = .53, XX = .1, HP = Math.PI / 2, one = [1, 1, 1], ZERO = [0, 0, 0], VMIN = 5, rows = [];
  const GAS = [{ n: 'Normal air', g: '1 atm' }, { n: '1/100 of the air', g: '0.01 atm' }, { n: 'One millionth', g: '0.000001 atm' }], arm = [[.016, .012], [.04, .08], [-.04, .08], [-.016, .012]];
  const cross = [0, 1, 2, 3].flatMap(i => { const a = -i * HP; return [arm[3], arm[2], arm[1], arm[0]].map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]); }), inside = LAB.sdf.poly(cross);
  const glow = shade => (g, w) => { const c = w / 2, R = .175 / .2 * c, s = g.createRadialGradient(c, c, 0, c, c, R); s.addColorStop(0, 'rgba(120,255,150,1)'); s.addColorStop(.75, 'rgba(70,235,110,.85)'); s.addColorStop(1, 'rgba(20,120,50,0)'); g.fillStyle = s; g.fillRect(0, 0, w, w); if (!shade) return; const k = (XE - XV) / (XX - XV) / .2 * c; g.globalCompositeOperation = 'destination-out'; g.beginPath(); cross.forEach(([x, y]) => g.lineTo(c + x * k, c - y * k)); g.fill(); g.fillRect(c - .006 * k, c, .012 * k, c); g.globalCompositeOperation = 'source-over'; };
  LAB.tabs.push({
    nav: 'Cathode rays', title: 'Rays from the negative plate', startLabel: 'Switch on', hold: 1.6,
    explain: 'A high voltage joins two metal plates in a glass tube. Take the air out in steps. Watch the inside and the far end.',
    params: [{ key: 'p', type: 'choice', label: 'Air left in the tube', def: 0, options: [{ v: 0, label: 'Normal air' }, { v: 1, label: '1/100' }, { v: 2, label: '1 millionth' }] }, { key: 'V', type: 'range', label: 'Voltage', min: 0, max: 20, step: 1, dec: 0, unit: 'kV', def: 15 }, { key: 'c', type: 'choice', label: 'Metal cross', def: 0, options: [{ v: 0, label: 'Lying down' }, { v: 1, label: 'Standing up' }] }, { key: 'rec', type: 'pad', label: 'Notebook', options: [{ v: 'rec', label: 'Write down what I see' }] }],
    reads: [{ k: 'p', label: 'Pressure in the tube' }, { k: 'v', label: 'Voltage', c: 'amber' }, { k: 'i', label: 'Inside the tube', c: 'cyan' }, { k: 'e', label: 'Far end of the tube' }], table: true, tableTitle: 'Your observations',
    steps: ['Start with normal air and 15 kV. Does anything pass through the tube?', 'Pump the air out to 1/100, then to one millionth.', 'Stand the metal cross up. Predict the shape you will see at the far end.', 'Lower the voltage. Find the point where the glow stops.'],
    remember: ['Cathode rays start at the cathode, the negative plate.', 'They need very low pressure and very high voltage.', 'They travel in straight lines, so an object in the way makes a sharp shadow.', 'We cannot see the rays themselves. We see the glow where they hit the glass.'],
    auto: [{ set: { p: 0, V: 15, c: 0 }, say: 'Normal air: nothing passes, even at 15 kV.' }, { set: { p: 1, V: 15, c: 0 }, say: 'With 1/100 of the air left, the gas itself glows.' }, { set: { p: 2, V: 15, c: 0 }, say: 'Almost no air: the glow is gone, but the far end shines green.' }, { set: { p: 2, V: 15, c: 1 }, say: 'The cross throws a sharp shadow: the rays travel straight.' }],
    note: 'Simplified: the rays start at 5 kV here. In a real tube this depends on its size and the gas. Dots show where the unseen rays go.',
    build() {
      const { scene, root, s0, g, b } = LAB.bench(3);
      const prof = [[-.72, 0], [-.715, .045], [-.66, .088], [-.5, .092], [-.2, .13], [.2, .195], [.44, .232], [.53, .222], [.58, .15], [.6, 0]]; g.add(K.mesh(LAB.vessel(prof), M.glass(0xcfeaf5, .13), [0, YC, 0], null, false));
      LAB.cradle(b, -.52, YC, .095); LAB.cradle(b, .34, YC, .222);
      // cathode, anode, side tube to the pump
      b.add(K.xlathe([[0, -.006], [.056, -.006], [.06, -.002], [.06, .003], [0, .003]], 48), M.metal(0xd3dae0, .2), [XC, YC, 0]).add(K.cyl(.005, .005, .15, 14), M.steel(), [XC - .08, YC, 0], [0, 0, HP]).add(K.xlathe([[0, 0], [.016, 0], [.016, .035], [0, .035]], 28), M.black(), [-.755, YC, 0]);
      b.add(new T.TorusGeometry(.034, .006, 12, 40), M.brass(), [-.16, YC - .1, 0], [0, HP, 0]).add(K.cyl(.005, .005, .09, 14), M.brass(), [-.16, YC - .17, 0]).add(K.cyl(.014, .014, .03, 24), M.black(), [-.16, YC - .2, 0]);
      const hv = LAB.supply(g, b, -1.0, -.08), ga = LAB.supply(g, b, -.3, .3), mon = LAB.monitor(root, b, .4, .42, .84, .66, -.4, 560); LAB.wire(b, [[-1.0, .15, .03], [-.99, .34, .06], [-.88, .42, .02], [-.78, YC, 0]], 0x1f5fb0); LAB.wire(b, [[-.9, .1, .03], [-.76, .03, .1], [-.4, .02, .06], [-.2, .06, .02], [-.16, .19, 0]]);
      // vacuum pump
      b.add(K.rbox(.3, .13, .2, .03, 3), M.paint(0x1f5a9c), [.6, .08, -.28]).add(K.cyl(.058, .058, .17, 36), M.shell(0x8d9aa8), [.66, .17, -.28], [0, 0, HP]).add(K.cyl(.02, .02, .06, 24), M.steel(), [.5, .17, -.28]); LAB.wire(b, [[.5, .2, -.28], [.49, .34, -.26], [.3, .4, -.26], [.1, .42, -.19], [.06, .41, -.165]], 0x39434d, .013);
      // the hinged cross
      const cr = new T.Group(), cb = new K.Batch(); cb.add(K.extrude(cross, .007, .0015), M.metal(0xc3ccd4, .3), [0, .135, 0], [0, HP, 0]).add(K.cyl(.0035, .0035, .07, 12), M.steel(), [0, .03, 0]).build(cr); cr.position.set(XX, YC - .135, 0); g.add(cr); b.add(K.zcyl(.006, .006, .05, 16), M.brass(), [XX, YC - .138, 0]).add(K.cyl(.004, .004, .04, 12), M.steel(), [XX, YC - .156, 0]); b.build(g);
      // what the student sees
      const add = (geo, c, o, pos) => { const m = K.mesh(geo, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), pos, null, false); m.receiveShadow = false; g.add(m); return m; };
      const pink = [.042, .062, .078].map((r, i) => add(LAB.vessel([[-.57, r * .9], [-.4, r], [-.1, r * 1.25], [.2, r * 1.5], [.4, r * 1.2], [.46, 0]]), [0xff7ad0, 0xe85bd6, 0x9a4bff][i], .2 - i * .05, [0, YC, 0])), cone = add(LAB.vessel([[XC, .061], [XE, .173]], 8), 0x5fa8ff, .035, [0, YC, 0]), halo = add(LAB.vessel([[.36, .222], [.44, .23], [.53, .22], [.58, .149], [.6, 0]]), 0x3dff7a, .12, [0, YC, 0]);
      const plain = LAB.glowDisc(g, .2, glow(false), [XE, YC, 0]), shade = LAB.glowDisc(g, .2, glow(true), [XE, YC, 0]); let ang = -HP;
      const rnd = K.rng(8), E = Array.from({ length: 110 }, () => { const r = Math.sqrt(rnd()) * .1, a = rnd() * 7; return { y: r * Math.sin(a), z: r * Math.cos(a), o: rnd() }; }), dots = LAB.swarm(g, 110, .0042, 0x7fc4ff, 1.5);
      const s = LAB.beamRun(LAB.timed({
        scene, root, mirror: s0.mirror, cull: s0.cull, ON: .5, tmax: 5, cam: { target: [.06, .36, 0], dir: [.42, .28, 1], w: 2.2, h: .92, wNarrow: 1.8, min: .28, max: 1.5, floor: .08 }, clear() { rows.length = 0; }, reset() { s.restart(); }, manual() { Object.assign(s.P, { p: 0, V: 15, c: 0 }); s.reset(); }, onParam() { s.wake(); }, state: () => s.P.V < VMIN || !s.P.p ? 0 : s.P.p,
        snap() { ang = s.P.c ? 0 : -HP; s.sync(); }, ease(dt) { const w = s.P.c ? 0 : -HP; if (ang === w) return false; ang += Math.sign(w - ang) * Math.min(Math.abs(w - ang), dt * 5); return true; },
        seen() { const q = s.state(); return q === 2 ? ['nothing to see', s.P.c ? 'cross shadow' : 'green glow'] : q === 1 ? ['pink-purple glow', 'dark'] : ['nothing', 'dark']; },
        action() { const w = s.seen(); rows.unshift([GAS[s.P.p].n, s.P.V + ' kV', w[0], w[1]]); rows.length = Math.min(6, rows.length); },
        sync() {
          const q = s.t > 0 ? s.state() : 0, k = K.smooth(s.t / .5), up = s.P.c && ang > -.12, r = q === 2 ? k : 0; cr.rotation.z = ang; pink.forEach((m, i) => { m.visible = q === 1; m.material.opacity = (.2 - i * .05) * k * (.7 + s.P.V / 50); }); cone.visible = halo.visible = q === 2; const dim = .45 + s.P.V / 36; cone.material.opacity = .035 * r; halo.material.opacity = .13 * r * dim; plain.visible = q === 2 && !up; shade.visible = q === 2 && up; plain.material.opacity = shade.material.opacity = r * dim;
          const L = []; if (q === 2) for (const e of E) { const u = (e.o + s.t * .8) % 1, x = XC + u * (XE - XC); if (u > s.t * 2.4) continue; const at = XX - XV; if (up && x > XX && inside(-e.z * at, e.y * at) < 0) continue; L.push([x, YC + e.y * (x - XV), e.z * (x - XV)]); } dots.put(L);
          K.say(hv, 'HIGH VOLTAGE', s.t > 0 ? s.P.V + ' kV' : 'off', '#ffc861'); mon.set([q, up, s.P.V, s.t > .4].join(), (c, W, H) => { c.textAlign = 'center'; c.fillStyle = '#dff3ff'; c.font = `700 ${H * .062}px system-ui,sans-serif`; c.fillText('Far end, front view', W / 2, H * .1); const R = H * .37, cy = H * .55; c.strokeStyle = 'rgba(180,220,240,.6)'; c.lineWidth = 4; c.beginPath(); c.arc(W / 2, cy, R, 0, 7); c.stroke(); if (q === 2 && s.t > .4) { c.globalAlpha = Math.min(1, dim + .1); c.drawImage((up ? shade : plain).material.map.image, W / 2 - R, cy - R, 2 * R, 2 * R); c.globalAlpha = 1; } });
          K.say(ga, 'PRESSURE', ['1 atm', '0.01 atm', '10⁻⁶ atm'][s.P.p]);
        },
        clock: () => s.t ? 'voltage on' : 'ready',
        read() {
          const q = s.state(), w = s.seen(), low = s.P.V < VMIN, off = !s.t;
          const v = off ? ['equation', 'Switched off', 'Predict what you will see, then switch on.'] : low ? ['equation', 'The voltage is too low', s.P.p === 2 ? 'Nothing leaves the cathode yet. Raise the voltage.' : 'Raise the voltage and try again.'] : q === 0 ? ['equation', 'No current flows', 'Normal air is a good insulator. There are too many gas particles in the way.'] : q === 1 ? ['equation', 'The gas glows', 'With less gas, a current can flow. It makes the gas particles between the plates glow.'] : s.P.c ? ['equation rest', 'A sharp shadow of the cross', 'Something comes from the cathode in straight lines. The metal cross stops it, so that part of the glass stays dark.'] : ['equation rest', 'The far end glows green', 'The gas is dark now, but unseen rays from the cathode cross the tube and hit the glass. These are cathode rays.'];
          return { r: { p: GAS[s.P.p].g, v: off ? 'off' : s.P.V + ' kV', i: off ? 'dark' : w[0], e: off ? 'dark' : w[1] }, verdict: v, table: { head: ['Air left', 'Voltage', 'Inside', 'Far end'], rows: rows.length ? rows : [['Press the notebook button', '–', '–', '–']] } };
        }
      }));
      s.labels = [{ cls: 'cyan', text: 'Cathode (−)', at: v => v.set(XC, YC + .06, 0), pr: 6, lift: 34 }, { cls: 'amber', text: 'Anode (+)', at: v => v.set(-.16, YC - .13, .03), pr: 5, lift: -40 }, { text: () => s.P.c ? 'Metal cross' : '', at: v => v.set(XX, YC + .08, 0), pr: 4, lift: 40 }, { text: () => s.t > .4 && s.state() === 2 ? s.P.c ? 'Shadow of the cross' : 'Green glow' : '', at: v => v.set(XE, YC + (s.P.c ? .02 : .17), 0), pr: 7, lift: 46 }, { text: () => s.t > .4 && s.state() === 1 ? 'Glowing gas' : '', at: v => v.set(.06, YC + .07, 0), pr: 7, lift: 44 }, { text: 'Vacuum pump', at: v => v.set(.56, .06, -.17), pr: 2, lift: -34 }];
      return s;
    }
  });
})();

/* ===== tabs/2-bend-the-rays ===== */
/* Tab 2: Thomson's experiment. An electric and a magnetic push act on the same ray. When they balance, charge ÷ mass can be found. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt, YC = .37, SC = 4, X0 = -.36, X1 = -.16, XE = .64, XS = -.68, VA = 2000, D = .02, LD = .05 * (.025 + .2), EM = 1.7588e11, V0 = Math.sqrt(2 * EM * VA), HP = Math.PI / 2, one = [1, 1, 1], ZERO = [0, 0, 0], rows = [];
  const MET = [{ n: 'Aluminium', c: 0xd5dde3 }, { n: 'Copper', c: 0xc8743c }, { n: 'Iron', c: 0x6d7883 }], P = LAB.bent(XS, X0, X1, XE, YC);
  LAB.tabs.push({
    nav: 'Bend the rays', title: 'Two pushes on one ray', startLabel: 'Switch on', hold: 1.4,
    explain: 'Charged plates push the ray one way and a magnet pushes it back. When they balance, you can find its charge ÷ mass.',
    params: [{ key: 'V', type: 'range', label: 'Voltage on the plates', min: 0, max: 300, step: 10, dec: 0, unit: 'V', def: 200 }, { key: 'B', type: 'range', label: 'Strength of the magnet', min: 0, max: .6, step: .005, dec: 3, unit: 'mT', def: 0 }, { key: 'c', type: 'choice', label: 'Metal of the cathode', def: 0, options: MET.map((m, v) => ({ v, label: m.n })) }, { key: 'rec', type: 'pad', label: 'Notebook', options: [{ v: 'rec', label: 'Record this balance' }] }],
    reads: [{ k: 'y', label: 'Spot on the screen' }, { k: 'e', label: 'Electric push', c: 'amber' }, { k: 'b', label: 'Magnetic push', c: 'cyan' }, { k: 'v', label: 'Ray speed, v = E ÷ B', c: 'net' }], table: true, tableTitle: 'Your balances',
    steps: ['Use 200 V with the magnet at 0. Which plate attracts the ray?', 'Raise the magnet until the spot is back at 0 mm.', 'Record it. Then change the voltage and balance again.', 'Change the metal. Predict: will charge ÷ mass change?'],
    remember: ['The ray bends towards the positive plate, so it is made of negative particles.', 'When the pushes balance, eE = evB, so v = E ÷ B.', 'Charge ÷ mass is always 1.76 × 10¹¹ C/kg, whatever the metal or the gas. These particles are electrons, and they are in every atom.'],
    auto: [{ set: { V: 0, B: 0, c: 0 }, say: 'No push: the ray goes straight to the middle.' }, { set: { V: 200, B: 0, c: 0 }, say: 'The ray bends towards the positive plate: it is negative.' }, { set: { V: 0, B: .375, c: 0 }, say: 'The magnet alone pushes the ray down.' }, { set: { V: 200, B: .375, c: 0 }, say: 'Both together: the pushes balance and the ray is straight.' }, { set: { V: 200, B: .375, c: 1 }, say: 'A copper cathode gives exactly the same ray.' }],
    note: 'Plates and screen distance are to scale: 5 cm plates, 20 cm to the screen. Tube voltage 2000 V. Small bends only.',
    build() {
      const { scene, root, s0, g, b } = LAB.bench(3);
      g.add(K.mesh(LAB.vessel([[-.78, 0], [-.775, .04], [-.74, .066], [-.5, .068], [-.12, .069], [.02, .085], [.3, .16], [.58, .212], [.66, .206], [.69, .12], [.7, 0]]), M.glass(0xcfeaf5, .12), [0, YC, 0], null, false)); LAB.cradle(b, -.64, YC, .072); LAB.cradle(b, .4, YC, .182);
      const cat = new T.MeshStandardMaterial({ color: MET[0].c, metalness: 1, roughness: .28 }), cd = K.mesh(K.xlathe([[0, -.012], [.034, -.012], [.036, 0], [.022, .004], [0, .001]], 40), cat, [XS, YC, 0]); g.add(cd); b.add(K.cyl(.0045, .0045, .1, 12), M.steel(), [XS - .05, YC, 0], [0, 0, HP]).add(K.xlathe([[0, 0], [.015, 0], [.015, .03], [0, .03]], 28), M.black(), [-.812, YC, 0]);
      for (const x of [-.55, -.47]) b.add(K.xlathe([[.007, -.006], [.056, -.006], [.056, .006], [.007, .006], [.007, -.006]], 48), M.brass(), [x, YC, 0]); LAB.plates(b, X0, X1, YC, D * SC, .088); LAB.coils(b, (X0 + X1) / 2, YC, .098, .1);
      const gv = LAB.supply(g, b, -.98, -.02), pv = LAB.supply(g, b, -.52, .3), bv = LAB.supply(g, b, .06, .3); LAB.wire(b, [[-.98, .17, .06], [-.97, .34, .06], [-.9, .4, .02], [-.82, YC, 0]], 0x1f5fb0); LAB.wire(b, [[-.87, .1, .08], [-.76, .12, .1], [-.6, .22, .07], [-.55, YC - .06, .02]]);
      const mon = LAB.monitor(root, b, .42, .38, .93, .58, -.34, 640); b.build(g); const face = LAB.glowDisc(g, .19, (c, w) => { c.fillStyle = 'rgba(80,170,130,.32)'; c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, 7); c.fill(); c.strokeStyle = 'rgba(190,255,220,.5)'; c.lineWidth = 3; const k = w / 2 / .19 * SC / 1000; for (let i = -40; i <= 40; i += 10) { c.lineWidth = i ? 2 : 5; c.beginPath(); c.moveTo(w * (i ? .3 : .06), w / 2 - i * k); c.lineTo(w * (i ? .7 : .94), w / 2 - i * k); c.stroke(); } }, [XE + .004, YC, 0]);
      const ray = LAB.ray(root, 0x4fe39a, .0036), el = LAB.swarm(root, 26, .0068, 0x7fc4ff, 1.6), spot = LAB.swarm(root, 1, .013, 0x9dffc4, 2.6), aE = K.vec(K.FORCE, .0075), aB = K.vec(K.SPEED, .0075); root.add(aE, aB); face.renderOrder = 1;
      const s = LAB.beamRun(LAB.timed({
        scene, root, mirror: s0.mirror, cull: s0.cull, ON: .9, tmax: 5.5, cam: { target: [.03, .33, .05], dir: [.2, .3, 1], w: 2.2, h: .92, wNarrow: 1.72, min: .28, max: 1.5, floor: .08 }, clear() { rows.length = 0; }, reset() { s.restart(); }, manual() { Object.assign(s.P, { V: 200, B: 0, c: 0 }); s.tried = false; s.reset(); }, onParam() { s.tried = false; s.wake(); },
        calc() { const E = s.P.V / D, B = s.P.B / 1000, a = EM * (E - V0 * B); return { E, B, y: a * LD / (V0 * V0) * 1000, em: B ? E * E / (2 * VA * B * B) : 0 }; }, bal: q => s.P.V >= 50 && s.P.B > 0 && Math.abs(q.y) < .3,
        action() { const q = s.calc(); s.tried = !s.bal(q) || !s.t; if (s.tried) return; rows.unshift([MET[s.P.c].n, s.P.V + ' V', F(s.P.B, 3) + ' mT', F(q.em / 1e11, 2) + ' × 10¹¹']); rows.length = Math.min(6, rows.length); },
        sync() {
          const q = s.q = s.calc(), u = K.clamp(s.t / .9, 0, 1), h = q.y / 1000 * SC, f = P.f(h), xm = (X0 + X1) / 2, k = 8e13; cat.color.setHex(MET[s.P.c].c); ray.put(f, u); el.put(s.t ? LAB.along(f, u, 24, s.t, .5) : []); spot.put(u >= 1 ? [[XE, YC + h, 0]] : []); if (s.bal(q)) s.tried = false;
          const on = s.t > .2, fe = LAB.e * q.E, fb = LAB.e * V0 * q.B, ym = YC + P.y(xm, h); aE.put([xm - .03, ym, .05], [0, 1, 0], on && fe ? fe * k * .6 : 0); aB.put([xm + .03, ym, .05], [0, -1, 0], on && fb ? fb * k * .6 : 0);
          K.say(gv, 'RAY TUBE', s.t ? '2000 V' : 'off', '#ffc861'); K.say(pv, 'PLATES', s.P.V + ' V', '#ff8aa0'); K.say(bv, 'MAGNET', F(s.P.B, 3) + ' mT'); LAB.spotView(mon, q.y, u >= 1, '#6dffa8', 40, 'Screen, front view');
        },
        clock: () => s.t ? 'ray on' : 'ready',
        read() {
          const q = s.q, on = s.t > 0, bal = on && s.bal(q), up = q.y > 0;
          const v = !on ? ['equation', 'The ray is off', 'Switch it on, then change the plates and the magnet.'] : s.tried ? ['equation', 'Not balanced yet', 'Bring the spot back to 0 mm first. Then record.'] : bal ? ['equation rest', `e/m = E² ÷ (2VB²) = ${F(q.em / 1e11, 2)} × 10¹¹ C/kg`, `The two pushes are equal, so the ray is straight. V is the tube voltage, 2000 V. The accepted value is 1.76 × 10¹¹ C/kg.`] : !s.P.V && !s.P.B ? ['equation', 'A straight ray', 'With no push the spot sits at 0 mm.'] : !s.P.B ? ['equation', 'Bent towards the positive plate', 'Opposite charges attract. The ray must be negative.'] : !s.P.V ? ['equation', 'Pushed down by the magnet', 'A moving charge feels a push in a magnetic field. Now add the plates.'] : ['equation', up ? 'The electric push is winning' : 'The magnetic push is winning', up ? 'The spot is above 0 mm. Make the magnet a little stronger.' : 'The spot is below 0 mm. Make the magnet a little weaker.'];
          return { r: { y: on ? (q.y > .05 ? '+' : '') + F(q.y, 1) + ' mm' : '–', e: LAB.sci(LAB.e * q.E) + ' N ↑', b: LAB.sci(LAB.e * V0 * q.B) + ' N ↓', v: bal ? LAB.sci(q.E / q.B) + ' m/s' : 'balance first' }, verdict: v, table: { head: ['Cathode', 'Plates', 'Magnet', 'e/m in C/kg'], rows: rows.length ? rows : [['Balance, then record', '–', '–', '–']] } };
        }
      }));
      s.labels = [{ cls: 'amber', text: () => s.P.V ? 'Positive plate' : 'Plates', at: v => v.set(-.26, YC + .1, 0), pr: 6, lift: 20 }, { cls: 'cyan', text: () => s.P.V ? 'Negative plate' : '', at: v => v.set(-.3, YC - .06, .05), pr: 5, lift: -62 }, { cls: 'cyan', text: 'Cathode (−)', at: v => v.set(XS, YC + .04, 0), pr: 4, lift: 40 }, { text: () => s.t ? '' : 'Magnet coils', at: v => v.set(-.26, YC - .1, .13), pr: 3, lift: -40 }, { text: () => s.t >= .9 ? 'Spot ' + (s.q.y > .05 ? '+' : '') + F(s.q.y, 1) + ' mm' : '', at: v => v.set(XE, YC + s.q.y / 1000 * SC, 0), pr: 7, lift: -52 }];
      return s;
    }
  });
})();

/* ===== tabs/3-oil-drop ===== */
/* Tab 3: Millikan's experiment. The plates pull a charged oil drop up while its weight pulls it down. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt, XC = -.34, YC = .36, SC = 60, GAP = .005, ETA = 1.81e-5, FAST = 10, HP = Math.PI / 2, one = [1, 1, 1], ZERO = [0, 0, 0], rows = [];
  /* radius in micrometres and number of extra electrons. Oil 858.8 kg/m³, air 1.2 kg/m³, g = 9.8 m/s² */
  const DR = [[1.0, 2], [.85, 1], [1.2, 3], [1.1, 5], [.95, 4]].map(([r, n]) => { const W = 4 / 3 * Math.PI * Math.pow(r * 1e-6, 3) * 857.6 * 9.8; return { r, n, W, vt: W / (6 * Math.PI * ETA * r * 1e-6), V: W * GAP / (n * LAB.e) }; });
  LAB.tabs.push({
    nav: 'Oil drop', title: 'Hold a drop still', startLabel: 'Spray', hold: 1.2,
    explain: 'A tiny oil drop has picked up extra electrons. Its weight pulls it down and the positive plate pulls it up. Find the voltage that holds it still. Then its charge is q = W × d ÷ V.',
    params: [{ key: 'k', type: 'choice', label: 'Oil drop', def: 0, physical: true, options: DR.map((d, v) => ({ v, label: 'ABCDE'[v] })) }, { key: 'V', type: 'range', label: 'Voltage on the plates', min: 0, max: 900, step: 5, dec: 0, unit: 'V', def: 0 }, { key: 'rec', type: 'pad', label: 'Notebook', options: [{ v: 'rec', label: 'Record this charge' }] }],
    reads: [{ k: 'w', label: 'Weight of the drop, W', c: 'cyan' }, { k: 'f', label: 'Plate voltage, V', c: 'amber' }, { k: 'v', label: 'Drop is moving' }, { k: 'q', label: 'Charge, q = W d ÷ V', c: 'net' }], table: true, tableTitle: 'Charges you have found',
    steps: ['Spray drop A and watch it fall with no voltage.', 'Raise the voltage until the drop hangs still.', 'Record its charge. Do the same for drops B to E.', 'Look at the last column. What do you notice about the numbers?'],
    remember: ['A still drop means the electric pull up equals the weight down: qV ÷ d = W.', 'Every charge is a whole number times 1.6 × 10⁻¹⁹ C. There is never a half.', 'This smallest charge is the charge of one electron, e.', 'With e and e/m, the mass of the electron is 9.1 × 10⁻³¹ kg.'],
    auto: [{ set: { k: 0, V: 0 }, say: 'No voltage: the drop falls slowly under its weight.' }, { set: { k: 0, V: 900 }, say: 'Too much voltage: the drop rises.' }, { set: { k: 0, V: 550 }, say: '550 V holds drop A still. Its charge is 2 × 1.6 × 10⁻¹⁹ C.' }, { set: { k: 1, V: 675 }, say: 'Drop B needs 675 V. It carries just one extra electron.' }],
    note: 'The gap is really 5 mm and the drop only about 2 µm wide, so both are drawn larger. Motion is 10 times faster. Weight includes the small lift of the air.',
    build() {
      const { scene, root, s0, g, b } = LAB.bench(2.8), R = .33, H = GAP * SC / 2;
      for (const q of [-1, 1]) b.add(K.lathe([[q > 0 ? .012 : 0, 0], [R, 0], [R + .006, .005], [R + .006, .023], [R, .028], [q > 0 ? .012 : 0, .028]], 72), M.brass(), [XC, YC + (q > 0 ? H : -H - .028), 0]); for (let i = 0; i < 3; i++) { const a = i * K.TAU / 3 + HP; b.add(K.cyl(.011, .011, 2 * H, 20), M.shell(0xe6edf2), [XC + (R - .03) * Math.cos(a), YC, -(R - .03) * Math.sin(a)]); }
      b.add(K.cyl(.16, .2, .03, 48), M.black(), [XC, .016, 0]).add(K.cyl(.05, .05, YC - H - .04, 32), M.shell(0x8d9aa8), [XC, (YC - H) / 2, 0]); g.add(K.mesh(new T.CylinderGeometry(R + .012, R + .012, 2 * H + .03, 72, 1, true), M.glass(0xcfeaf5, .07), [XC, YC, 0], null, false), K.mesh(K.lathe([[.21, 0], [.21, .06], ...Array.from({ length: 24 }, (_, i) => [.21 * Math.cos((i + 1) / 24 * HP), .06 + .15 * Math.sin((i + 1) / 24 * HP)])], 64), M.glass(0xcfeaf5, .14), [XC, YC + H + .028, 0], null, false));
      // sprayer
      const sy = YC + H + .12; b.add(K.cyl(.007, .012, .2, 20), M.steel(), [XC + .27, sy, 0], [0, 0, HP]).add(K.cyl(.028, .028, .07, 28), M.glass(0xffd27a, .5), [XC + .36, sy - .045, 0]).add(K.cyl(.017, .02, .03, 24), M.brass(), [XC + .36, sy, 0]).add(new T.SphereGeometry(.045, 32, 24), M.rubber(), [XC + .47, sy, 0], ZERO, [1.25, 1, 1]).add(K.cyl(.006, .006, .08, 14), M.black(), [XC + .41, sy, 0], [0, 0, HP]); b.add(K.cyl(.007, .008, sy - .07, 16), M.steel(), [XC + .41, (sy - .07) / 2, -.03]).add(K.cyl(.04, .046, .014, 32), M.black(), [XC + .41, .008, -.03]);
      // lamp, microscope, supply, monitor
      b.add(K.xlathe([[0, 0], [.05, 0], [.055, .02], [.055, .1], [.04, .14], [.04, .18], [0, .18]], 40), M.shell(0x3a4656), [-1.0, YC, .02]).add(K.xlathe([[0, 0], [.034, 0], [0, .003]], 32), M.white(2.6), [-.818, YC, .02], ZERO, one, true).add(K.cyl(.01, .012, YC - .05, 18), M.steel(), [-.93, (YC - .05) / 2, .02]).add(K.cyl(.05, .058, .014, 36), M.black(), [-.93, .008, .02]);
      b.add(K.xlathe([[0, 0], [.017, 0], [.02, .05], [.03, .07], [.03, .2], [.036, .21], [.036, .25], [.025, .27], [.025, .3], [0, .3]], 40), M.shell(0xe6edf2), [.06, YC - .02, .06]).add(K.xlathe([[.031, 0], [.0335, 0], [.0335, .012], [.031, .012]], 40), M.paint(0x1f74d6), [.17, YC - .02, .06]).add(K.cyl(.01, .012, YC - .06, 18), M.steel(), [.21, (YC - .06) / 2, .06]).add(K.cyl(.055, .062, .014, 36), M.black(), [.21, .008, .06]);
      const pv = LAB.supply(g, b, -.86, -.28), mon = LAB.monitor(root, b, .6, .5, .74, .44, -.12, 720); LAB.wire(b, [[-.76, .16, -.17], [-.72, .4, -.16], [-.69, YC + H + .02, -.06], [XC - R, YC + H + .014, 0]]); LAB.wire(b, [[-.76, .13, -.17], [-.7, .12, -.05], [XC - R, YC - H - .014, 0]], 0x1f5fb0); b.build(g);
      const light = K.mesh(new T.CylinderGeometry(.03, .04, 1.0, 32, 1, true).rotateZ(HP), new T.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: .035, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }), [XC, YC, .02], null, false); light.receiveShadow = false; g.add(light);
      const drop = LAB.swarm(root, 1, .0135, 0xffd46a, 1.5), mist = LAB.swarm(root, 46, .0036, 0xffe2a0, 1.1), rnd = K.rng(5), fog = Array.from({ length: 46 }, () => [(rnd() - .5) * .26, rnd() * .12, (rnd() - .5) * .22, rnd()]), up = K.vec(K.FORCE, .0085), dn = K.vec(K.SPEED, .0085); root.add(up, dn);
      const s = {
        scene, root, mirror: s0.mirror, cull: s0.cull, t: 0, y: 0, done: false, tmax: 99, cam: { target: [-.02, .38, 0], dir: [.1, .22, 1], w: 2.14, h: .96, wNarrow: 1.7, min: .25, max: 1.5, floor: .08 }, clear() { rows.length = 0; },
        d: () => DR[s.P.k], speed: () => s.d().vt * (s.P.V / s.d().V - 1), still: () => s.t > 0 && !s.lost && Math.abs(s.P.V / s.d().V - 1) < .03, reset() { const q = s.P.V / s.d().V; s.t = 0; s.done = s.lost = s.tried = false; s.y = q < .97 ? .0014 : q > 1.03 ? -.0014 : 0; },
        manual() { s.P.V = 0; s.reset(); }, onParam(k) { s.tried = false; if (k === 'V' && s.t && !s.lost) LAB.app.playing = true; },
        action() { if (!s.still()) { s.tried = true; return; } const d = s.d(), q = d.W * GAP / s.P.V, w = [`Drop ${'ABCDE'[s.P.k]}`, s.P.V + ' V', F(q * 1e19, 2), F(q / 1.602e-19, 2)], i = rows.findIndex(r => r[0] === w[0]); if (i >= 0) rows.splice(i, 1); rows.push(w); rows.sort((a, c) => a[0] < c[0] ? -1 : 1); },
        step(dt) { s.t += dt; if (s.t > .5) s.y += s.speed() * FAST * dt; const m = GAP / 2 - .00026; if (Math.abs(s.y) > m) { s.y = Math.sign(s.y) * m; s.lost = true; } s.done = s.lost || LAB.app.mode === 'auto' && s.t > 4.2; },
        sync() {
          const d = s.d(), y = YC + s.y * SC, on = s.t > 0; drop.put(on ? [[XC, y, .02]] : []); mist.put(on && s.t < 1.6 ? fog.map(q => [XC + .1 - q[0] * .2 - s.t * .1 * q[3] + q[0] * s.t * .6, sy - .02 + q[1] * .5 - s.t * .06 * (1 + q[3]), q[2] * Math.min(1, s.t), Math.max(0, 1.6 - s.t) / 1.6]) : []);
          const A = .1; dn.put([XC, y - .017, .02], [0, -1, 0], on ? A : 0); up.put([XC, y + .017, .02], [0, 1, 0], on && s.P.V ? Math.min(.16, A * s.P.V / d.V) : 0); K.say(pv, 'PLATES', s.P.V + ' V', '#ff8aa0');
          const v = s.speed(), txt = !on ? 'no drop yet' : s.lost ? 'touched the plate' : s.still() ? 'still' : F(Math.abs(v) * 1000, 3) + ' mm/s ' + (v > 0 ? 'up' : 'down');
          mon.set([(s.y * 1e6).toFixed(0), txt].join(), (c, w, h) => { const cy = h * .5, m = h * .15 / .001, cx = w * .5; c.textAlign = 'center'; c.fillStyle = '#dff3ff'; c.font = `700 ${h * .06}px system-ui,sans-serif`; c.fillText('Through the microscope', cx, h * .085); for (let i = -2.5; i <= 2.5; i += .5) { const Y = cy - i * .001 * m, B = Number.isInteger(i); c.strokeStyle = Math.abs(i) === 2.5 ? '#d8b25a' : `rgba(120,200,240,${B ? .5 : .22})`; c.lineWidth = Math.abs(i) === 2.5 ? 7 : 2; c.beginPath(); c.moveTo(w * .22, Y); c.lineTo(w * .78, Y); c.stroke(); if (B) { c.fillStyle = '#a9c8dc'; c.textAlign = 'right'; c.font = `600 ${h * .05}px system-ui,sans-serif`; c.fillText(LAB.fmt(i, 0) + ' mm', w * .2, Y + h * .017); } } if (on) { const Y = cy - s.y * m, q = c.createRadialGradient(cx, Y, 0, cx, Y, h * .06); q.addColorStop(0, '#fff'); q.addColorStop(.3, '#ffd46a'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(cx - h * .06, Y - h * .06, h * .12, h * .12); } c.textAlign = 'center'; c.fillStyle = '#ffc861'; c.font = `800 ${h * .068}px system-ui,sans-serif`; c.fillText(txt, cx, h * .965); });
        },
        clock: () => !s.t ? 'ready' : s.lost ? 'drop lost' : 't = ' + F(s.t * FAST, 0) + ' s',
        read() {
          const d = s.d(), st = s.still(), v = s.speed(), q = s.P.V ? d.W * GAP / s.P.V : 0, n = q / 1.602e-19;
          const r = !s.t ? ['equation', 'No drop in the chamber', 'Spray a drop to begin.'] : s.lost ? ['equation', 'The drop touched a plate', 'Press Run again for a fresh drop with the same charge. Change the voltage sooner this time.'] : s.tried ? ['equation', 'The drop is still moving', 'Its forces are not balanced yet. Hold it still, then record.'] : st ? ['equation rest', `q = ${F(q * 1e19, 2)} × 10⁻¹⁹ C`, `The drop hangs still, so the two forces are equal. This is ${F(n, 2)} times 1.602 × 10⁻¹⁹ C, about ${d.n} extra electron${d.n > 1 ? 's' : ''}.`] : v < 0 ? ['equation', 'The drop is falling', s.P.V ? 'The weight is larger than the electric pull. Raise the voltage.' : 'Only its weight and the air act on it. Now raise the voltage.'] : ['equation', 'The drop is rising', 'The electric pull is larger than the weight. Lower the voltage.'];
          return { r: { w: LAB.sci(d.W) + ' N ↓', f: s.P.V + ' V', v: !s.t || s.lost ? '–' : st ? 'still' : F(Math.abs(v) * 1000, 3) + ' mm/s ' + (v > 0 ? '↑' : '↓'), q: st ? LAB.sci(q) + ' C' : 'hold it still' }, verdict: r, table: { head: ['Drop', 'Voltage', 'q in 10⁻¹⁹ C', 'q ÷ e'], rows: rows.length ? rows : [['Hold a drop, then record', '–', '–', '–']] } };
        }
      };
      s.labels = [{ cls: 'amber', text: () => s.P.V ? 'Positive plate' : 'Top plate', at: v => v.set(XC - .24, YC + H + .02, .23), pr: 5, lift: 8 }, { cls: 'cyan', text: () => s.P.V ? 'Negative plate' : 'Bottom plate', at: v => v.set(XC - .16, YC - H - .02, .28), pr: 5, lift: -34 }, { cls: 'amber', text: () => s.t && s.P.V ? 'Electric pull' : '', at: v => v.set(XC + .15, YC + s.y * SC + .09, .02), pr: 7, lift: -10 }, { cls: 'cyan', text: () => s.t ? 'Weight' : '', at: v => v.set(XC - .13, YC + s.y * SC - .09, .02), pr: 6, lift: -10 }, { text: () => s.t ? '' : 'Oil sprayer', at: v => v.set(XC + .4, sy + .04, 0), pr: 3 }, { text: () => s.t ? '' : 'Microscope', at: v => v.set(.22, YC + .02, .06), pr: 2 }];
      return s;
    }
  });
})();

/* ===== tabs/4-canal-rays ===== */
/* Tab 4: a tube whose cathode has holes. Positive ions of the gas pass through and are bent by a magnet. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt, YC = .37, SC = 4, XA = -.78, XK = -.3, X0 = -.2, X1 = 0, XE = .8, VA = 2000, LD = .05 * (.025 + .2), EME = 1.7588e11, HP = Math.PI / 2, one = [1, 1, 1], ZERO = [0, 0, 0], rows = [];
  const GAS = [{ n: 'Hydrogen', i: 'H⁺', em: 9.5788e7, c: 0xff5c8a }, { n: 'Helium', i: 'He⁺', em: 2.4109e7, c: 0xffc27a }, { n: 'Neon', i: 'Ne⁺', em: 4.8262e6, c: 0xff6a2e }], P = LAB.bent(XK, X0, X1, XE, YC);
  LAB.tabs.push({
    nav: 'Canal rays', title: 'Rays that go the other way', startLabel: 'Switch on', hold: 1.4,
    explain: 'Gas atoms that lose electrons become positive ions. They rush to the cathode and some shoot through its holes. Does the gas matter now?',
    params: [{ key: 'g', type: 'choice', label: 'Gas in the tube', def: 0, options: GAS.map((q, v) => ({ v, label: q.n })) }, { key: 'B', type: 'range', label: 'Strength of the magnet', min: 0, max: 15, step: .5, dec: 1, unit: 'mT', def: 0 }, { key: 'rec', type: 'pad', label: 'Notebook', options: [{ v: 'rec', label: 'Record this gas' }] }],
    reads: [{ k: 'y', label: 'Spot on the screen' }, { k: 'q', label: 'Charge ÷ mass', c: 'net' }, { k: 'c', label: 'Sign of the charge', c: 'amber' }, { k: 'r', label: 'Electron’s e/m is larger by', c: 'cyan' }], table: true, tableTitle: 'Your gases',
    steps: ['Switch on with hydrogen and raise the magnet to 10 mT. Which way does the spot move?', 'Compare with tab 2. There, the same magnet pushed the electrons down.', 'Record hydrogen. Then try helium and neon with the same magnet.', 'Which gas has the largest charge ÷ mass?'],
    remember: ['Canal rays are positive ions of the gas in the tube.', 'Unlike cathode rays, their charge ÷ mass depends on the gas.', 'Hydrogen gives the lightest positive ion. It is the proton.', 'A proton is about 1836 times heavier than an electron.'],
    auto: [{ set: { g: 0, B: 0 }, say: 'Positive ions pass through the hole and go straight on.' }, { set: { g: 0, B: 10 }, say: 'Hydrogen ions bend up: the opposite way to electrons.' }, { set: { g: 1, B: 10 }, say: 'Helium ions are heavier, so they bend less.' }, { set: { g: 2, B: 10 }, say: 'Neon ions are heavier still. The gas does matter.' }],
    note: 'Simplified: every ion has lost one electron and gained the full 2000 V. The distances are the same as in tab 2.',
    build() {
      const { scene, root, s0, g, b } = LAB.bench(3);
      g.add(K.mesh(LAB.vessel([[-.88, 0], [-.875, .05], [-.83, .088], [-.5, .09], [-.26, .086], [0, .078], [.16, .09], [.46, .165], [.74, .212], [.82, .206], [.85, .12], [.86, 0]]), M.glass(0xcfeaf5, .12), [0, YC, 0], null, false)); LAB.cradle(b, -.66, YC, .092); LAB.cradle(b, .56, YC, .186);
      b.add(K.xlathe([[0, -.004], [.05, -.004], [.053, 0], [.05, .004], [0, .004]], 44), M.brass(), [XA, YC, 0]).add(K.cyl(.0045, .0045, .12, 12), M.steel(), [XA - .06, YC, 0], [0, 0, HP]).add(K.xlathe([[0, 0], [.015, 0], [.015, .03], [0, .03]], 28), M.black(), [-.912, YC, 0]);
      // cathode with holes: a disc shape with real openings, then a slit plate that keeps one ray
      const sh = new T.Shape(); sh.absarc(0, 0, .072, 0, 7); const hole = (x, y, r) => { const p = new T.Path(); p.absarc(x, y, r, 0, 7, true); sh.holes.push(p); }; hole(0, 0, .009); for (let i = 0; i < 6; i++) hole(.034 * Math.cos(i * HP * 2 / 3), .034 * Math.sin(i * HP * 2 / 3), .008); const cg = new T.ExtrudeGeometry(sh, { depth: .012, bevelEnabled: false, curveSegments: 40 }); g.add(K.mesh(cg, M.metal(0xc3ccd4, .25), [XK - .006, YC, 0], [0, HP, 0])); b.add(K.xlathe([[.008, -.004], [.062, -.004], [.062, .004], [.008, .004], [.008, -.004]], 44), M.black(), [XK + .05, YC, 0]).add(K.cyl(.0045, .0045, .06, 12), M.steel(), [XK, YC - .098, 0]).add(K.cyl(.012, .012, .024, 20), M.black(), [XK, YC - .115, 0]); LAB.coils(b, (X0 + X1) / 2, YC, .098, .1);
      const hv = LAB.supply(g, b, -1.06, -.02), bv = LAB.supply(g, b, .17, .3); LAB.wire(b, [[-1.06, .17, .05], [-1.05, .33, .04], [-.99, .4, .01], [-.915, YC, 0]]); LAB.wire(b, [[-.95, .12, .08], [-.8, .03, .16], [-.4, .03, .14], [-.31, .14, .02], [XK, YC - .125, 0]], 0x1f5fb0);
      [[-.62, 0xff5c8a, 'H'], [-.51, 0xffc27a, 'He'], [-.4, 0xff6a2e, 'Ne']].forEach(([x, c]) => b.add(K.lathe([[0, 0], [.04, 0], [.044, .008], [.044, .17], [.03, .205], [.012, .215], [0, .215]], 36), M.paint(c), [x - .02, 0, -.36]).add(K.cyl(.009, .009, .04, 16), M.brass(), [x - .02, .232, -.36]).add(K.rbox(.04, .014, .014, .004), M.brass(), [x - .005, .248, -.36]));
      const mon = LAB.monitor(root, b, .42, .38, 1.06, .58, -.36, 640); b.build(g); LAB.glowDisc(g, .19, (c, w) => { c.fillStyle = 'rgba(80,170,130,.32)'; c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, 7); c.fill(); c.strokeStyle = 'rgba(190,255,220,.5)'; const k = w / 2 / .19 * SC / 1000; for (let i = -40; i <= 40; i += 10) { c.lineWidth = i ? 2 : 5; c.beginPath(); c.moveTo(w * (i ? .3 : .06), w / 2 - i * k); c.lineTo(w * (i ? .7 : .94), w / 2 - i * k); c.stroke(); } }, [XE + .004, YC, 0]);
      const gas = K.mesh(LAB.vessel([[XA + .02, .04], [-.65, .066], [-.42, .066], [XK - .02, .05]]), new T.MeshBasicMaterial({ color: GAS[0].c, transparent: true, opacity: .09, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }), [0, YC, 0], null, false); gas.receiveShadow = false; g.add(gas);
      const ray = LAB.ray(root, GAS[0].c, .0036), ion = LAB.swarm(root, 20, .0095, 0xff7a90, 1.3), inG = LAB.swarm(root, 26, .0085, 0xff7a90, 1.1), el = LAB.swarm(root, 26, .0048, 0x7fc4ff, 1.6), spot = LAB.swarm(root, 1, .013, 0x9dffc4, 2.6), rnd = K.rng(3), J = Array.from({ length: 26 }, () => ({ y: (rnd() - .5) * .09, z: (rnd() - .5) * .09, o: rnd(), x: XA + .08 + rnd() * .3 }));
      const s = LAB.beamRun(LAB.timed({
        scene, root, mirror: s0.mirror, cull: s0.cull, ON: 1.3, tmax: 6, cam: { target: [.04, .33, .05], dir: [.2, .3, 1], w: 2.42, h: .92, wNarrow: 1.94, min: .28, max: 1.5, floor: .08 }, clear() { rows.length = 0; }, reset() { s.restart(); }, manual() { Object.assign(s.P, { g: 0, B: 0 }); s.tried = false; s.reset(); }, onParam() { s.tried = false; s.wake(); }, G: () => GAS[s.P.g],
        y: () => s.P.B / 1000 * LD * Math.sqrt(s.G().em / (2 * VA)) * 1000,
        action() { s.tried = !s.t || s.P.B < 2; if (s.tried) return; const G = s.G(), w = [G.n, F(s.P.B, 1) + ' mT', '+' + F(s.y(), 1) + ' mm', LAB.sci(G.em)], i = rows.findIndex(r => r[0] === w[0]); if (i >= 0) rows.splice(i, 1); rows.push(w); },
        sync() {
          const G = s.G(), t = s.t, u = K.clamp((t - .4) / .9, 0, 1), h = s.y() / 1000 * SC, f = P.f(h); ray.tint(G.c); ion.tint(G.c); inG.tint(G.c); ray.put(f, u); ion.put(u ? LAB.along(f, u, 16, t, .32) : []); spot.put(u >= 1 ? [[XE, YC + h, 0]] : []); gas.visible = t > 0; gas.material.color.setHex(G.c); gas.material.opacity = .1 * K.smooth(t / .4);
          const a = [], c = []; if (t) for (const q of J) { const w = (q.o + t * .5) % 1; a.push([q.x + (XK - .02 - q.x) * w * w, YC + q.y, q.z]); const x = q.x + (XA + .01 - q.x) * Math.min(1, w * 1.8) ** 2; if (w < .55) c.push([x, YC + q.y * .9 + .008, q.z]); } inG.put(a); el.put(c);
          K.say(hv, 'TUBE', t ? '2000 V' : 'off', '#ffc861'); K.say(bv, 'MAGNET', F(s.P.B, 1) + ' mT'); LAB.spotView(mon, s.y(), u >= 1, '#6dffa8', 40, 'Screen, front view');
        },
        clock: () => s.t ? 'voltage on' : 'ready',
        read() {
          const G = s.G(), on = s.t > 0, m = on && s.P.B > 0, y = s.y();
          const v = !on ? ['equation', 'The tube is off', 'Choose a gas and switch on.'] : s.tried ? ['equation', 'The bend is too small to measure', 'Set the magnet to 2 mT or more. Then record.'] : !m ? ['equation', 'A straight ray', 'The ions are positive, so they are pulled to the negative cathode and fly through its hole. Now turn on the magnet.'] : ['equation rest', `${G.i}: q/m = ${LAB.sci(G.em)} C/kg`, s.P.g ? `Same magnet, same voltage, but a smaller bend than hydrogen. ${G.n} ions are heavier.` : 'The spot moves up. Electrons moved down, so these ions are positive. No other gas bends more than this one.'];
          return { r: { y: on ? (y > .05 ? '+' : '') + F(y, 1) + ' mm' : '–', q: m ? LAB.sci(G.em) + ' C/kg' : 'use the magnet', c: m ? 'positive' : '?', r: m ? Math.round(EME / G.em).toLocaleString('en-IN') + ' times' : '–' }, verdict: v, table: { head: ['Gas', 'Magnet', 'Spot', 'q/m in C/kg'], rows: rows.length ? rows : [['Bend a ray, then record', '–', '–', '–']] } };
        }
      }));
      s.labels = [{ cls: 'amber', text: 'Anode (+)', at: v => v.set(XA, YC + .05, 0), pr: 5, lift: 36 }, { cls: 'cyan', text: 'Cathode (−) with holes', at: v => v.set(XK, YC + .07, 0), pr: 6, lift: 58 }, { text: () => s.t > 1 ? 'Canal ray' : '', at: v => v.set(.3, YC + P.y(.3, s.y() / 1000 * SC), 0), pr: 4, lift: 66 }, { text: () => s.t >= 1.3 ? 'Spot ' + (s.y() > .05 ? '+' : '') + F(s.y(), 1) + ' mm' : '', at: v => v.set(XE, YC + s.y() / 1000 * SC, 0), pr: 7, lift: -52 }, { text: () => s.t ? '' : 'Magnet coils', at: v => v.set(-.1, YC - .1, .13), pr: 3, lift: -40 }];
      return s;
    }
  });
})();

/* ===== tabs/5-neutron ===== */
/* Tab 5: Chadwick's experiment. Alpha particles hit beryllium. The ray that comes out has no charge, but knocks protons out of wax. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt, YC = .3, XA = -.86, XB = -.56, XP = -.24, XW = .04, XD = .5, MIN = 60, HP = Math.PI / 2, one = [1, 1, 1], ZERO = [0, 0, 0], rows = [];
  const BL = { none: { n: 'Nothing', m: 240 }, paper: { n: 'Paper', m: 240 }, lead: { n: 'Lead', m: 228 }, wax: { n: 'Wax', m: 576 } }; let run = 0;
  LAB.tabs.push({
    nav: 'Neutron', title: 'A ray that hides', startLabel: 'Count', hold: 1.8,
    explain: 'Alpha particles hit beryllium and something new comes out. Put things in its way and find out what it is.',
    params: [{ key: 'b', type: 'choice', label: 'Beryllium sheet', def: 1, physical: true, options: [{ v: 1, label: 'In place' }, { v: 0, label: 'Taken out' }] }, { key: 'f', type: 'choice', label: 'Charged plates', def: 0, physical: true, options: [{ v: 0, label: 'Off' }, { v: 1, label: 'On' }] }, { key: 'w', type: 'choice', label: 'Block in the way', def: 'none', physical: true, options: Object.entries(BL).map(([v, q]) => ({ v, label: q.n })) }],
    reads: [{ k: 'n', label: 'Counts so far', c: 'amber' }, { k: 'm', label: 'Time' }, { k: 'q', label: 'Bent by the plates?', c: 'cyan' }, { k: 'p', label: 'Fastest proton out of it', c: 'net' }], table: true, tableTitle: 'Your counts',
    steps: ['Count with nothing in the way.', 'Switch the plates on. Did the count change much?', 'Try lead. Then predict: will wax raise or lower the count?', 'Count with wax and check.', 'Take the beryllium out. What happens?'],
    remember: ['The new ray is not bent by charged plates, so it has no charge.', 'It passes through lead, but it knocks protons out of wax, which is rich in hydrogen.', 'Only a particle about as heavy as a proton can do this. Chadwick named it the neutron in 1932.', 'A neutron has no charge, and its mass is slightly more than that of a proton.'],
    auto: [{ set: { b: 1, f: 0, w: 'none' }, say: 'The new ray slips through the counter: only about 4 counts a minute.' }, { set: { b: 1, f: 1, w: 'none' }, say: 'Charged plates do not bend it: it has no charge.' }, { set: { b: 1, f: 0, w: 'lead' }, say: '2 cm of lead hardly stops it.' }, { set: { b: 1, f: 0, w: 'wax' }, say: 'Wax makes the count go up: protons fly out of it.' }],
    note: 'Counts are model numbers based on Chadwick’s report and vary a little by chance. Neutrons cannot be seen: the pale dots only show where they go.',
    build() {
      const { scene, root, s0, g, b } = LAB.bench(2.9);
      // rail with a scale
      b.add(K.rbox(1.9, .03, .16, .008), M.shell(0x8d9aa8), [-.08, .02, 0]).add(K.rbox(1.9, .006, .05, .002, 1), M.black(), [-.08, .037, 0]); const post = (x, y0, w = .05) => b.add(K.rbox(w + .04, .03, .12, .008), M.black(), [x, .05, 0]).add(K.cyl(.011, .011, Math.max(.01, y0 - .06), 18), M.steel(), [x, .06 + (y0 - .06) / 2, 0]);
      // alpha source in a lead pot
      post(XA, YC - .08); b.add(K.xlathe([[0, -.09], [.075, -.09], [.082, -.08], [.082, .06], [.075, .07], [.022, .07], [.018, 0], [0, 0]], 48), M.metal(0x77828c, .5), [XA, YC, 0]).add(K.xlathe([[0, 0], [.015, 0], [0, .004]], 28), M.gold(1.8), [XA + .004, YC, 0], ZERO, one, true).add(new T.TorusGeometry(.0825, .003, 8, 56), M.paint(0xffb300), [XA - .02, YC, 0], [0, HP, 0]);
      const be = new T.Group(), bb = new K.Batch(); bb.add(new T.TorusGeometry(.078, .008, 12, 56), M.paint(0x1f74d6), ZERO, [0, HP, 0]).add(K.xlathe([[0, -.003], [.074, -.003], [.074, .003], [0, .003]], 48), LAB.std('beryl', { color: 0xc9d6de, metalness: .35, roughness: .4 })).add(K.cyl(.009, .009, YC - .145, 18), M.steel(), [0, -.08 - (YC - .145) / 2, 0]).build(be); be.position.set(XB, YC, 0); g.add(be); b.add(K.rbox(.09, .03, .12, .008), M.black(), [XB, .05, 0]);
      // charged plates
      for (const e of [-1, 1]) b.add(K.rbox(.2, .007, .15, .003), M.brass(), [XP, YC + e * .085, 0]); post(XP, YC - .088); b.add(K.rbox(.018, .19, .012, .004), M.shell(0xe6edf2), [XP, YC, -.078]); const sg = [-1, 1].map(e => { const m = K.mesh(K.box(.19, .003, .004), M.glow(e > 0 ? 0xff2f55 : 0x2b95ff, 2.2), [XP, YC + e * .085, .0765], null, false); g.add(m); return m; });
      // blocks
      const bk = {}; const block = (k, th, mat, h = .19) => { const q = new T.Group(), o = new K.Batch(); o.add(K.rbox(th, h, .19, k === 'paper' ? .001 : .008), mat, [0, YC, 0]).add(K.rbox(Math.max(th, .03) + .02, YC - h / 2 - .064, .12, .006), M.shell(0x5a6b7e), [0, .064 + (YC - h / 2 - .064) / 2, 0]).build(q); q.position.x = XW; g.add(q); bk[k] = q; }; block('paper', .004, M.satin(0xf4f1e6)); block('lead', .08, M.metal(0x5d6770, .55)); block('wax', .08, LAB.phy('wax', { color: 0xf3e3bd, roughness: .42, clearcoat: .5, transparent: true, opacity: .93 })); b.add(K.rbox(.11, .028, .13, .008), M.black(), [XW, .05, 0]);
      // counter
      post(XD + .1, YC - .1, .12); b.add(K.xlathe([[0, 0], [.092, 0], [.098, .008], [.098, .26], [.085, .275], [0, .275]], 56), M.shell(0xcfd9e1), [XD, YC, 0]).add(K.xlathe([[.03, 0], [.09, 0], [.09, -.004], [.03, -.004]], 48), M.black(), [XD, YC, 0]).add(K.xlathe([[0, 0], [.074, 0], [0, -.003]], 48), M.copper(), [XD - .002, YC, 0]).add(new T.TorusGeometry(.0985, .004, 8, 60), M.cyan(1.6), [XD + .2, YC, 0], [0, HP, 0], one, true).add(K.cyl(.02, .024, .03, 28), M.black(), [XD + .14, YC + .108, 0]);
      const lamp = new T.MeshStandardMaterial({ color: 0, emissive: 0xff2f55, emissiveIntensity: .1 }); g.add(K.mesh(new T.SphereGeometry(.018, 24, 18), lamp, [XD + .14, YC + .13, 0], null, false)); const mon = LAB.monitor(root, b, .5, .4, 1.0, .5, -.28, 640); LAB.wire(b, [[XD + .27, YC, 0], [.88, .28, -.06], [.98, .2, -.2], [1.0, .26, -.29]], 0x222a33); const pv = LAB.supply(g, b, XP - .02, .3); b.build(g);
      const al = LAB.swarm(root, 16, .0125, 0xffb52e, 1.5), nu = LAB.swarm(root, 60, .0092, 0xdfeaf2, .95), pr = LAB.swarm(root, 14, .011, 0xff4a62, 1.7), rnd = K.rng(12), N = Array.from({ length: 60 }, () => ({ y: (rnd() - .5) * .16, z: (rnd() - .5) * .16, o: rnd() })), Q = Array.from({ length: 14 }, () => ({ y: (rnd() - .5) * .12, z: (rnd() - .5) * .1, o: rnd() }));
      const s = LAB.timed({
        scene, root, mirror: s0.mirror, cull: s0.cull, tmax: 5, cam: { target: [.06, .3, 0], dir: [-.16, .3, 1], w: 2.24, h: .92, wNarrow: 1.86, min: .28, max: 1.5, floor: .06 }, clear() { rows.length = 0; }, manual() { Object.assign(s.P, { b: 1, f: 0, w: 'none' }); s.reset(); },
        reset() { s.restart(); s.logged = false; const r = K.rng(1000 + ++run * 37), m = s.P.b ? BL[s.P.w].m : 0, L = []; let t = 0; if (m) for (;;) { t -= Math.log(1 - r()) / m; if (t >= 1) break; L.push(t * 5); } s.ev = L; },
        n: () => s.ev.filter(t => t <= s.t).length,
        sync() {
          const t = s.t, on = t > 0 && !s.done, w = s.P.w; be.visible = !!s.P.b; for (const k in bk) bk[k].visible = k === w; sg.forEach(m => { m.visible = !!s.P.f; });
          const A = [], C = [], R = []; if (t) { for (let i = 0; i < 14; i++) { const u = (i / 14 + t * .7) % 1, end = s.P.b ? XB - .01 : XB + .02; A.push([XA + .02 + u * (end - XA - .02), YC + Math.sin(i * 2.4) * .03 * u, Math.cos(i * 2.4) * .03 * u, s.P.b ? 1 : 1 - Math.max(0, u - .7) * 3]); }
            if (s.P.b) { for (const q of N) { const u = (q.o + t * .42) % 1, x = XB + .01 + u * 1.75; if (u > t * .9) continue; C.push([x, YC + q.y * u * 1.1, q.z * u * 1.1]); } if (w === 'wax') for (const q of Q) { const u = (q.o + t * .9) % 1; if (t > .5) R.push([XW + .045 + u * (XD - XW - .05), YC + q.y * .6 + q.y * .5 * u, q.z * .6 + q.z * .5 * u]); } } }
          al.put(A); nu.put(C); pr.put(R); const f = on && s.ev.some(e => t - e >= 0 && t - e < .05); lamp.emissiveIntensity = f ? 4 : .1; K.say(pv, 'PLATES', s.P.f ? '2000 V' : 'off', '#ff8aa0');
          const n = s.n(); mon.set([n, F(t * MIN / 5, 0), rows.length].join(), (c, W, h) => { c.textAlign = 'center'; c.fillStyle = '#a9c8dc'; c.font = `600 ${h * .085}px system-ui,sans-serif`; c.fillText('COUNTER', W / 2, h * .15); c.fillStyle = '#ffc861'; c.font = `800 ${h * .34}px system-ui,sans-serif`; c.fillText(String(n), W / 2, h * .5); c.fillStyle = '#7fe3ff'; c.font = `700 ${h * .085}px system-ui,sans-serif`; c.fillText(F(t * MIN / 5, 0) + ' of 60 minutes', W / 2, h * .66); c.fillStyle = 'rgba(120,200,240,.2)'; c.fillRect(W * .1, h * .78, W * .8, h * .09); c.fillStyle = '#ffb52e'; c.fillRect(W * .1, h * .78, W * .8 * Math.min(1, n / 700), h * .09); });
        },
        clock: () => !s.t ? 'ready' : s.done ? '60 min' : F(s.t * MIN / 5, 0) + ' min',
        read() {
          const { b: be, f, w } = s.P, n = s.n(), wax = be && w === 'wax'; if (s.done && !s.logged && LAB.app.mode === 'manual') { s.logged = true; rows.unshift([be ? BL[w].n : 'No beryllium', f ? 'on' : 'off', String(n)]); rows.length = Math.min(7, rows.length); }
          const v = !s.t ? ['equation', 'Ready to count', w === 'wax' && be ? 'Predict first: will the wax make the count go up or down?' : 'Each count runs for one hour, shown in 5 seconds.'] : !s.done ? ['equation', 'Counting', be ? 'The new ray crosses the bench to the counter.' : 'Without beryllium only alpha particles leave the source. They stop after a few centimetres of air.'] : !be ? ['equation', 'No beryllium, no ray', 'The alpha particles stop in the air. The new ray really does come from the beryllium.'] : wax ? ['equation rest', `${n} counts: the wax makes it go up`, 'The ray knocks protons out of the wax. They are charged, so the counter sees them easily. The ray must be made of particles about as heavy as protons.'] : f ? ['equation rest', `${n} counts: the plates change nothing`, 'A charged ray would bend and miss the counter. This one goes straight on, so it is neutral.'] : w === 'lead' ? ['equation', `${n} counts: it goes through lead`, 'So much lead would stop charged particles and weaken gamma rays a lot. This ray hardly notices it.'] : ['equation', `${n} counts in one hour`, w === 'paper' ? 'Paper stops alpha particles, but not this ray.' : 'About 4 counts a minute. A ray with no charge hardly disturbs the gas in the counter.'];
          return { r: { n: String(n), m: F(s.t * MIN / 5, 0) + ' min', q: !be ? '–' : f ? s.t ? 'no' : '?' : 'plates off', p: wax && s.t ? '3.3 × 10⁷ m/s' : 'none' }, verdict: v, table: { head: ['In the way', 'Plates', 'Counts'], rows: rows.length ? rows : [['Count in Manual mode', '–', '–']] } };
        }
      });
      s.labels = [{ cls: 'gold', text: 'Alpha source', at: v => v.set(XA, YC + .08, 0), pr: 5, lift: 26 }, { text: () => s.P.b ? 'Beryllium' : '', at: v => v.set(XB, YC + .085, 0), pr: 6, lift: 46 }, { text: () => s.P.w === 'none' ? '' : s.P.w === 'lead' ? 'Lead, 2 cm' : BL[s.P.w].n, at: v => v.set(XW, YC + .095, 0), pr: 7, lift: 30 }, { cls: 'amber', text: () => s.P.b && s.P.w === 'wax' && s.t > .6 ? 'Protons' : '', at: v => v.set(.29, YC + .03, 0), pr: 6, lift: 52 }, { cls: 'cyan', text: () => s.P.b && s.t > .5 ? s.P.w === 'wax' ? 'Neutrons' : 'New ray' : '', at: v => v.set(s.P.f ? -.06 : -.38, YC - .03, 0), pr: 4, lift: -66 }, { text: 'Counter', at: v => v.set(XD + .06, YC + .098, 0), pr: 3, lift: 26 }, { cls: 'amber', text: () => s.P.f ? '+' : '', at: v => v.set(XP - .08, YC + .09, .07), pr: 5, lift: 4 }, { cls: 'cyan', text: () => s.P.f ? '−' : '', at: v => v.set(XP - .08, YC - .09, .07), pr: 5, lift: -26 }];
      return s;
    }
  });
})();

/* ===== tabs/6-challenge ===== */
/* Tab 6: a beam line with charged plates and three detectors. Choose the particle and the plates to complete each mission. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, F = LAB.fmt, YC = .37, SC = 4, XS = -.68, X0 = -.36, X1 = -.16, XE = .64, LD = .05 * (.025 + .2), VV = 2e6, HIT = 24.7, TOL = 4, HP = Math.PI / 2, one = [1, 1, 1], ZERO = [0, 0, 0], got = new Set(), P = LAB.bent(XS, X0, X1, XE, YC);
  /* q/m in C/kg; + bends away from a positive plate */
  const PT = { e: { n: 'Electron', q: -1.7588e11, c: 0x5fb4ff, r: .0075 }, p: { n: 'Proton', q: 9.5788e7, c: 0xff4a62, r: .012 }, n: { n: 'Neutron', q: 0, c: 0xdfeaf2, r: .012 } }, VO = [0, 1, 10, 1000, 2000], X = { c: 0xffd46a, r: .0105 };
  const MIS = {
    1: { n: 'Hit the top detector', q: 'The top plate is positive. Choose a particle and a voltage so that the beam hits the top detector.', ok: h => h === 'top', eff: 'Electrons are negative, so the positive plate pulls them up. They are so light that 1 V is enough.' },
    2: { n: 'Hit the bottom detector', q: 'The top plate is still positive. Now hit the bottom detector.', ok: h => h === 'bottom', eff: 'Protons are pushed away from the positive plate. They needed 2000 V where electrons needed 1 V, because a proton is about 1836 times heavier.' },
    3: { n: 'Go straight through', q: 'The plates stay at 2000 V. Hit the middle detector.', V: 2000, ok: h => h === 'middle', eff: 'A neutron has no charge, so even 2000 V cannot bend it.' },
    4: { n: 'Name the mystery beam', q: 'You cannot see what is in this beam. Fire it at different voltages, then give your answer.', hide: 'p', eff: 'At 1 V it looked neutral, but 2000 V pushed it away from the positive plate. It is a beam of protons.' },
    5: { n: 'Only electrons left', q: 'You have electrons only. Hit the bottom detector.', g: 'e', turn: true, ok: h => h === 'bottom', eff: 'With the positive plate at the bottom, the electrons bend down.' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'Steer the beam', startLabel: 'Fire', pips: 5, hold: 2.6,
    explain: 'Every particle enters at the same speed, 2.0 × 10⁶ m/s. Use charge and mass to finish five missions.',
    params: [{ key: 'm', type: 'choice', label: 'Mission', def: 1, physical: true, options: [1, 2, 3, 4, 5].map(v => ({ v, label: String(v) })) }, { key: 'g', type: 'choice', label: 'Particle', def: '', physical: true, show: s => s.P.m < 4, options: Object.entries(PT).map(([v, q]) => ({ v, label: q.n })) }, { key: 'd', type: 'choice', label: 'Top plate', def: 1, physical: true, show: s => s.P.m === 5, options: [{ v: 1, label: 'Positive' }, { v: -1, label: 'Negative' }] }, { key: 'V', type: 'choice', label: 'Voltage on the plates', def: -1, physical: true, show: s => s.P.m !== 3, options: VO.map(v => ({ v, label: v + ' V' })) }, { key: 'a', type: 'choice', label: 'Your answer', def: '', show: s => s.P.m === 4, options: Object.entries(PT).map(([v, q]) => ({ v, label: q.n + 's' })) }, { key: 'go', type: 'pad', label: 'Continue', options: [{ v: 'next', label: 'Next mission' }] }],
    reads: [{ k: 'b', label: 'Beam' }, { k: 't', label: 'Top plate', c: 'amber' }, { k: 'v', label: 'Voltage', c: 'amber' }, { k: 'h', label: 'The beam hit', c: 'net' }],
    steps: ['Read the mission.', 'Decide which way the particle will bend, and how strongly.', 'Choose the particle and the voltage, then press Fire.', 'If it misses, use the result to choose again.'],
    remember: ['Electron: charge −1, mass 9.109 × 10⁻³¹ kg.', 'Proton: charge +1, mass 1.673 × 10⁻²⁷ kg.', 'Neutron: charge 0, mass 1.675 × 10⁻²⁷ kg.', 'At the same speed, a lighter particle bends more.'],
    auto: [{ set: { m: 1, g: 'e', d: 1, V: 1, a: '' }, say: 'Electrons bend up to the positive plate. 1 V is enough.' }, { set: { m: 2, g: 'p', d: 1, V: 10, a: '' }, say: '10 V hardly moves a proton: it is far heavier.' }, { set: { m: 2, g: 'p', d: 1, V: 2000, a: '' }, say: '2000 V pushes the protons down.' }, { set: { m: 3, g: 'n', d: 1, V: 2000, a: '' }, say: 'Neutrons go straight on: no charge, no bend.' }],
    note: 'Simplified: small bends, and the tube is empty. Plates and distances are to scale; the particles are not.',
    build() {
      const { scene, root, s0, g, b } = LAB.bench(3);
      g.add(K.mesh(LAB.vessel([[-.6, .064], [-.5, .069], [-.12, .07], [.02, .086], [.3, .15], [.56, .19], [.6, .19]]), M.glass(0xcfeaf5, .11), [0, YC, 0], null, false)); LAB.cradle(b, -.5, YC, .073); LAB.cradle(b, .36, YC, .17);
      // particle gun
      b.add(K.xlathe([[0, -.16], [.07, -.16], [.085, -.14], [.085, .03], [.07, .06], [.03, .075], [.014, .075], [.014, 0], [0, 0]], 52), M.shell(0xe6edf2), [XS, YC, 0]).add(new T.TorusGeometry(.0855, .0045, 8, 60), M.cyan(2), [XS - .02, YC, 0], [0, HP, 0], one, true).add(new T.TorusGeometry(.0855, .0045, 8, 60), M.paint(0x1f74d6), [XS - .1, YC, 0], [0, HP, 0]).add(K.rbox(.16, .024, .2, .008), M.black(), [XS - .06, .013, 0]).add(K.rbox(.07, YC - .1, .08, .012), M.shell(0x8d9aa8), [XS - .06, (YC - .08) / 2, 0]);
      LAB.plates(b, X0, X1, YC, .08, .088); const sg = [1, -1].map(e => { const m = K.mesh(K.box(.19, .004, .005), new T.MeshBasicMaterial({ color: 0xff2f55 }), [(X0 + X1) / 2, YC + e * .043, .0455], null, false); g.add(m); return m; });
      // three detectors on a mast
      b.add(K.rbox(.16, .024, .2, .008), M.black(), [XE + .1, .013, 0]).add(K.rbox(.035, YC + .15, .05, .008), M.frame(0x3a4656), [XE + .12, (YC + .15) / 2 + .02, 0]); const W = TOL * SC / 1000 * 2, lampM = {}, YD = { top: HIT, middle: 0, bottom: -HIT }; for (const k in YD) { const y = YC + YD[k] / 1000 * SC; b.add(K.rbox(.1, W + .022, .1, .008), M.shell(0x5a6b7e), [XE + .056, y, 0]).add(K.rbox(.006, W, .076, .002, 1), M.black(), [XE + .004, y, 0]); lampM[k] = new T.MeshStandardMaterial({ color: 0, emissive: 0x22e07a, emissiveIntensity: .08 }); g.add(K.mesh(K.rbox(.085, .016, .006, .003, 1), lampM[k], [XE + .056, y, .052], null, false)); }
      const pv = LAB.supply(g, b, -.26, .28), nm = LAB.supply(g, b, -.74, .28, .3); b.build(g); const ray = LAB.ray(root, 0x5fb4ff, .0022, 3, .14), sw = { e: LAB.swarm(root, 9, PT.e.r, PT.e.c, 1.8), p: LAB.swarm(root, 9, PT.p.r, PT.p.c, 1.5), n: LAB.swarm(root, 9, PT.n.r, PT.n.c, 1.05), x: LAB.swarm(root, 9, X.r, X.c, 1.3) };
      const SET = m => ({ g: MIS[m].g || '', d: 1, V: MIS[m].V === undefined ? -1 : MIS[m].V, a: '' });
      const s = LAB.timed({
        scene, root, mirror: s0.mirror, cull: s0.cull, res: null, passed: () => got, tmax: 2.6, cam: { target: [0, .32, .05], dir: [.16, .24, 1], w: 1.98, h: .88, wNarrow: 1.72, min: .26, max: 1.5, floor: .08 }, M: () => MIS[s.P.m], who: () => s.M().hide || s.P.g, ready: () => !!s.who() && s.P.V >= 0,
        reset() { s.res = null; s.nudge = ''; s.out = s.ready() ? s.trace() : null; s.restart(); }, fresh() { Object.assign(s.P, SET(s.P.m)); s.top = 0; s.reset(); }, manual() { s.fresh(); }, action() { s.P.m = s.P.m % 5 + 1; s.fresh(); return 'stop'; },
        onParam(k) { if (k === 'm') s.fresh(); if (k === 'a') { const right = s.P.a === s.M().hide; s.nudge = !s.top ? 'none' : right && s.top < 1000 ? 'weak' : ''; s.res = s.nudge ? null : right; if (s.res) got.add(4); } },
        /* Final height in mm, the place where the beam ends and what it hits */
        trace() { const q = PT[s.who()].q, V = s.P.V * s.P.d, y = -q * V / .02 * LD / (VV * VV) * 1000, L = X1 - X0, D = XE - X1, k = L / 2 + D, h = y / 1000 * SC; if (Math.abs(P.y(X1, h)) > .038) { const x = X0 + Math.sqrt(.038 * 2 * L * k / Math.abs(h)); return { y, h, end: (x - XS) / (XE - XS), hit: h > 0 ? 'top plate' : 'bottom plate' }; } const z = Object.entries({ top: HIT, middle: 0, bottom: -HIT }).find(e => Math.abs(y - e[1]) <= TOL); return { y, h, end: 1, hit: z ? z[0] : 'nothing' }; },
        sync() {
          const o = s.out, w = s.who(), k = s.M().hide && !s.res ? 'x' : w, t = s.t; for (const a in sw) sw[a].put([]); const front = t * .62, L = []; if (o && t) { const f = P.f(o.h); for (let i = 0; i < 9; i++) { const u = front - i * .075; if (u >= 0 && u <= o.end) L.push(f(u)); } sw[k].put(L); ray.tint(k === 'x' ? X.c : PT[k].c); ray.put(f, Math.min(o.end, front)); } else ray.put(() => ZERO, 0);
          const hot = o && front >= o.end ? o.hit : ''; for (const a in lampM) lampM[a].emissiveIntensity = a === hot ? 3 : .08; const on = s.P.V > 0; sg.forEach((m, i) => { m.visible = on; m.material.color.setHex((i ? -s.P.d : s.P.d) > 0 ? 0xff2f55 : 0x2b95ff).multiplyScalar(2); });
          K.say(pv, 'PLATES', s.P.V < 0 ? '–' : s.P.V + ' V', '#ff8aa0'); K.say(nm, 'BEAM', k === 'x' ? 'mystery' : w ? PT[w].n + 's' : 'choose', k === 'x' ? '#ffd46a' : '#7fe3ff');
        },
        clock: () => s.done ? 'beam off' : !s.t ? 'ready' : 'beam on',
        read() {
          const m = s.P.m, Q = s.M(), o = s.out, w = s.who(), end = s.done && o; let v = ['equation', `Mission ${m}: ${Q.n}`, Q.q];
          if (s.nudge === 'pick') v = ['equation', Q.hide || w ? 'Choose a voltage first' : 'Choose a particle and a voltage first', Q.q]; else if (s.nudge === 'none') v = ['equation', 'Test the beam first', 'Fire it through the charged plates, then decide.']; else if (s.nudge === 'weak') v = ['equation', 'You have no proof yet', 'At a low voltage protons and neutrons look the same. Try a higher voltage, then answer.'];
          else if (s.res) v = ['equation rest', `Mission ${m} complete`, Q.eff];
          else if (Q.hide && s.res === false) v = ['equation', 'Not that one', s.P.a === 'e' ? 'Electrons would bend towards the positive plate. Which way did this beam go?' : 'A neutral beam would go straight at every voltage. Try 2000 V.'];
          else if (Q.hide && end) v = ['equation', o.hit === 'middle' ? `At ${s.P.V} V it goes straight` : 'It bends', o.hit === 'middle' ? 'Is it neutral, or just heavy? Try another voltage before you answer.' : 'Look at which way it bends. Then give your answer.'];
          else if (end) v = ['equation', /plate/.test(o.hit) ? 'The beam crashed into a plate' : o.hit === 'nothing' ? 'It missed the detectors' : `It hit the ${o.hit} detector`, /plate/.test(o.hit) ? `${PT[w].n}s are very light. ${s.P.V} V is far too much for them.` : w === 'n' ? 'A neutron has no charge. The plates cannot bend it.' : m === 3 ? 'This beam bends, so it has a charge. You need one that has none.' : s.P.V === 0 ? 'With 0 V nothing bends. Turn up the voltage.' : (w === 'e') === (s.P.d > 0) === (m === 1) ? 'It bends the right way, but not by the right amount. Change the voltage.' : m === 5 ? 'It bends the wrong way. Swap the plates.' : 'It bends the wrong way. Think about its charge.'];
          return { r: { b: Q.hide && !s.res ? 'mystery' : w ? PT[w].n + 's' : 'not chosen', t: s.P.d > 0 ? 'positive' : 'negative', v: s.P.V < 0 ? 'not chosen' : s.P.V + ' V', h: !end ? '–' : /plate|nothing/.test(o.hit) ? o.hit : o.hit + ' detector' }, verdict: v };
        }
      }, () => { if (!s.done || !s.out) return; if (s.M().hide) { s.top = Math.max(s.top || 0, s.P.V); if (LAB.app.mode === 'auto') s.res = null; return; } s.res = s.M().ok(s.out.hit); if (s.res && LAB.app.mode === 'manual') got.add(s.P.m); });
      /* The shared Start button sets nudge to true when something is still missing. */
      Object.defineProperty(s, 'nudge', { get: () => s._n === true ? 'pick' : s._n || '', set: v => { s._n = v; } });
      s.labels = [{ text: () => s.t ? '' : 'Particle gun', at: v => v.set(XS - .06, YC + .09, 0), pr: 3, lift: 22 }, { text: () => s.P.V > 0 ? '' : 'Plates', at: v => v.set(-.26, YC + .07, 0), pr: 6, lift: 30 }, ...[1, -1].flatMap(e => [['amber', 'Positive plate', 1], ['cyan', 'Negative plate', -1]].map(([cls, t, q]) => ({ cls, text: () => s.P.V > 0 && s.P.d * e === q ? t : '', at: v => v.set(-.26, YC + e * .07, 0), pr: 6, lift: e > 0 ? 30 : -58 }))), ...['top', 'middle', 'bottom'].map((k, i) => ({ text: ['Top', 'Middle', 'Bottom'][i], at: v => v.set(XE + .2, YC + [HIT, 0, -HIT][i] / 1000 * SC - .02, 0), pr: 7, lift: 0 }))];
      return s;
    }
  });
})();

/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width:820px),(max-height:519px),(max-width:1099px) and (max-height:599px)'); // small screens show the main result on the 3D view
  const PAGES = ['cathode','bend','oildrop','canal','neutron','challenge'];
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

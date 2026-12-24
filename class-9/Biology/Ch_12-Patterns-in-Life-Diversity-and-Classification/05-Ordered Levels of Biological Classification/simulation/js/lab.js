/* Ordered Levels of Biological Classification. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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

  LAB.board = (mon, key, o) => mon.set(key, (g, W) => { const C = LAB.C, n = o.rows.length, st = n > 6 ? 61 : n > 4 ? 72 : 92; LAB.txt(g, o.title, 56, 52, 36, C.T, 720, 'left'); o.rows.forEach(([a, b, c, on], i) => { const y = (n > 6 ? 116 : n > 4 ? 122 : 142) + i * st; g.fillStyle = on ? '#16405c' : '#0d2434'; g.fillRect(48, y - st * .41, W - 96, st * .82); LAB.txt(g, a, 72, y, n > 4 ? 30 : 32, on ? C.T : C.M, 650, 'left'); LAB.txt(g, b, W - 72, y, o.big || (n > 4 ? 34 : 44), c, 800, 'right'); }); LAB.txt(g, o.foot, W / 2, 142 + n * st + (n > 4 ? 6 : (4 - n) * 40), o.px || 42, C.E, 800); });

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
    tiger: { real: 2.9, box: [-.94, .78, 0, .73], make: tailed }, lion: { real: 2.7, box: [-.85, .80, 0, .80], make: tailed }, cat: { real: .75, box: [-.72, .75, 0, .98], make: tailed }, wolf: { real: 1.6, box: [-.64, .84, 0, .81], make: tailed }, pea: { real: 1, box: [-.34, .34, 0, 1.03], make(s, g, P) { g.add(P('all')); return () => { }; } },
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
  function tailed(s, g, P) { const u = { uT: { value: 0 } }; g.add(P('all', 'tail', u, '{float q=max(0.,-.48-position.x);transformed.z+=.32*q*sin(uT-q*4.);}')); return t => { u.uT.value = t * 1.3; }; }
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
    tiger: { n: 'Tiger', r: -.45, f: 1.25 }, lion: { n: 'Lion', r: -.45, f: 1.22 }, cat: { n: 'House cat', r: -.45, f: 1.05 }, wolf: { n: 'Wolf', r: -.45, f: 1.12 }, pea: { n: 'Pea plant', r: .3, f: 1.15 },
    bacterium: { n: 'Bacterium', hov: 1, r: .3, dx: .28 }, blue: { n: 'Blue-green bacterium', hov: 1, r: .2 }, paramecium: { n: 'Paramecium', hov: 1, r: -.3 }, amoeba: { n: 'Amoeba', hov: 1, r: .3, tilt: .5 }, alga: { n: 'Green alga', hov: 1, r: 0 }, yeast: { n: 'Yeast', hov: 1, r: .2 }, mushroom: { n: 'Mushroom', r: 0 }, moss: { n: 'Moss', r: 0 }, fern: { n: 'Fern', r: .3 }, sunflower: { n: 'Sunflower', r: 0, f: 1.12 },
    jelly: { n: 'Jellyfish', hov: 1, r: 0 }, worm: { n: 'Earthworm', r: -.5, f: 1.1 }, snail: { n: 'Snail', r: -.35 }, butterfly: { n: 'Butterfly', hov: 1, r: .6, tilt: .7, f: .62 }, spider: { n: 'Spider', r: -.6 }, fish: { n: 'Rohu fish', hov: 1, r: -.3 }, frog: { n: 'Frog', r: -.5 }, lizard: { n: 'Lizard', r: -.4, f: 1.25 }, penguin: { n: 'Penguin', r: -.75, f: 1.1 }, parakeet: { n: 'Parakeet', hov: .3, r: -.4, f: 1.1 }, bat: { n: 'Bat', hov: 1, r: -.75, tilt: 0, pitch: .45, f: 1.15 }, elephant: { n: 'Elephant', r: -.45, f: 1.1 }, human: { n: 'Human', r: 0, f: 1.25 }, whale: { n: 'Whale', hov: 1, r: -.35, f: 1.2 }
  };
  const GEO = { disc: null };
  const item = LAB.item = (s, par, n, size) => { const q = IT[n], b = LAB.being(s, n), bx = b.d.box, k = size * (q.f || 1) / max(bx[1] - bx[0], (bx[3] - bx[2]) * 1.0), w = new T.Group(), h = new T.Group(), rr = size * .46, dm = lamp(s, 0x12b5d6); b.g.scale.setScalar(k); b.g.position.x = (q.dx || 0) * k - (bx[0] + bx[1]) / 2 * k * (n === 'bat' ? 0 : 1); if (n === 'spider') b.g.userData.y0 = 0; h.add(b.g); w.add(h);
    const disc = K.mesh(cyl(rr, .016, 56, rr * .93), K.material('dark')), ring = K.mesh(torus(rr * .95, .0045), dm, null, false); disc.position.y = .012; ring.position.y = .020; w.add(disc, ring); par.add(w); const base0 = .020 + (q.hov ? size * .16 * q.hov : 0) - (n === 'bat' ? -.32 * size : bx[2] * k); h.position.y = base0;
    return { n, w, h, b, q, k, size, dm, rr, top: base0 + bx[3] * k, draw(t, ph = 0) { b.draw(t + ph); h.rotation.y = q.r; b.g.rotation.x = q.tilt || 0; if (q.pitch) b.g.rotation.z = q.pitch; h.position.y = base0 + (q.hov ? .010 * sin(t * 1.5 + ph) + (b.g.userData.lift || 0) * k * .4 : 0); if (n === 'frog') { b.g.userData.auto = false; } if (n === 'bacterium') b.g.rotation.x = (b.g.userData.roll || 0) * .5; } }; };
  /* places inside a round group for n carriers, first one in the middle */
  const seats = (n, gap) => Array.from({ length: n }, (_, i) => { if (n === 1) return [0, 0]; if (n <= 4) { const a = i * TAU / n + (n === 2 ? 0 : -PI / 2), r = gap * (n === 2 ? .5 : n === 3 ? .58 : .71); return [cos(a) * r, sin(a) * r]; } const r = gap * .58 * sqrt(i + .35), a = i * 2.39996; return [cos(a) * r, sin(a) * r]; });

  /* ---------- the address of each life form: kingdom, phylum, class, order, family, genus, species ---------- */
  const RK = LAB.RK = ['Kingdom', 'Phylum', 'Class', 'Order', 'Family', 'Genus', 'Species'], AD = LAB.AD = {}, put = (n, s) => { AD[n] = s.split(' '); };
  put('tiger', 'Animalia Chordata Mammalia Carnivora Felidae Panthera tigris'); put('lion', 'Animalia Chordata Mammalia Carnivora Felidae Panthera leo'); put('cat', 'Animalia Chordata Mammalia Carnivora Felidae Felis catus'); put('wolf', 'Animalia Chordata Mammalia Carnivora Canidae Canis lupus');
  put('elephant', 'Animalia Chordata Mammalia Proboscidea Elephantidae Elephas maximus'); put('human', 'Animalia Chordata Mammalia Primates Hominidae Homo sapiens'); put('parakeet', 'Animalia Chordata Aves Psittaciformes Psittaculidae Psittacula krameri'); put('fish', 'Animalia Chordata Actinopterygii Cypriniformes Cyprinidae Labeo rohita');
  put('butterfly', 'Animalia Arthropoda Insecta Lepidoptera Nymphalidae Danaus chrysippus'); put('pea', 'Plantae Tracheophyta Magnoliopsida Fabales Fabaceae Pisum sativum'); put('sunflower', 'Plantae Tracheophyta Magnoliopsida Asterales Asteraceae Helianthus annuus'); put('mushroom', 'Fungi Basidiomycota Agaricomycetes Agaricales Amanitaceae Amanita muscaria');
  LAB.shared = (a, b) => { let n = 0; while (n < 7 && AD[a][n] === AD[b][n]) n++; return n; };
  const HUE = LAB.HUE = [0x2f6fd0, 0x1f93c8, 0x14a89a, 0x46a84a, 0xe0a01c, 0xe8742a, 0xd8405a], ringed = (h, R, d, q = .008) => { const L = [[h, 0], [R - q, 0], [R, q], [R, d - q], [R - q, d], [h, d], [h, 0]].map(p => new T.Vector2(...p)); const g = new T.LatheGeometry(L, 96); g.computeVertexNormals(); const f = g.toNonIndexed(); f.computeVertexNormals(); const p = f.attributes.position, n = f.attributes.normal; for (let i = 0; i < p.count; i++) if (abs(n.getY(i)) < .3) { const x = p.getX(i), z = p.getZ(i), r = hypot(x, z) || 1, k = r > (h + R) / 2 ? 1 : -1; n.setXYZ(i, x / r * k, 0, z / r * k); } return lit(f); };

  /* ---------- 1 the sorting stage: at every level the light ring closes and one life form has to leave ---------- */
  const LV = LAB.LV = ['tiger', 'lion', 'cat', 'wolf', 'elephant', 'parakeet', 'butterfly', 'sunflower'], HOME = { 8: [[0, .30], [-.43, .24], [.43, .24], [-.24, -.10], [.24, -.10], [.68, -.12], [-.68, -.12], [0, -.42]], 7: [[0, .28], [-.44, .20], [.44, .20], [-.26, -.18], [.26, -.18], [.70, -.14], [-.70, -.14]], 6: [[0, .26], [-.46, .16], [.46, .16], [-.28, -.22], [.28, -.22], [.68, -.24]], 5: [[0, .24], [-.48, .10], [.48, .10], [-.28, -.26], [.30, -.26]], 4: [[0, .22], [-.48, .04], [.48, .04], [0, -.30]], 3: [[0, .20], [-.42, -.14], [.42, -.14]], 2: [[.34, .06], [-.34, .06]], 1: [[0, .04]] }, SZ = [0, .84, .62, .56, .50, .44, .40, .38, .36], RG = [0, .47, .74, .70, .74, .74, .80, .82, .84];
  R.levels = (s, X) => {
    const g = group(s, X), cx = -.06, L = LV.map(n => item(s, g, n, .36)), xt = -1.20, zs = -.72, ys = .74, slot = l => cx - .82 + (l - 1) * .25;
    g.add(K.mesh(lit(new T.BoxGeometry(1.76, .028, .27)), K.material('white'), [cx - .07, ys - .014, zs])); for (const x of [-.84, .70]) g.add(K.mesh(cyl(.016, ys - .02, 24), K.material('steel'), [cx + x, (ys - .02) / 2, zs]), K.mesh(cyl(.07, .018, 40), K.material('dark'), [cx + x, .009, zs])); g.add(K.mesh(lit(new T.BoxGeometry(1.76, .007, .005)), lamp(s, 0x9fb2c0), [cx - .07, ys - .014, zs + .137], false));
    const lm = lamp(s, 0x12b5d6), ring = K.mesh(torus(1, .007), lm, [cx, .010, 0], false), wm = lamp(s, 0x35c3e8, .09), wall = K.mesh(lit(new T.CylinderGeometry(1, 1, 1, 96, 1, true)), wm, [cx, 0, 0], false), fm = lamp(s, 0x35c3e8, .07), floorD = K.mesh(lit(new T.CircleGeometry(1, 96).rotateX(-PI / 2)), fm, [cx, .004, 0], false); wm.side = T.DoubleSide; g.add(ring, wall, floorD);
    g.add(K.mesh(cyl(.011, 1.16, 24), K.material('steel'), [xt, .58, 0]), K.mesh(cyl(.12, .018, 56), K.material('dark'), [xt, .009, 0]), K.mesh(sph(.02), K.material('dark'), [xt, 1.17, 0])); const D = RK.map((_, i) => { const R0 = .265 - i * .031, y = 1.08 - i * .145, m = own(s, 'satin'), q = lamp(s, 0x9fb2c0), o = K.mesh(ringed(.011, R0, .034), m, [xt, y - .017, 0]), e = K.mesh(torus(R0 + .001, .0045), q, [xt, y, 0], false); g.add(o, e); return { R0, y, m, q, o, e }; }); let next = null;
    const r = base({ g, at: { a: no, x: no, t: no }, v: 0, own: { init() { r.from = next === null ? 0 : next; next = null; r.v = r.from; }, keep() { next = r.v; }, end: () => T0 + max(1, abs(r.P.l - r.from) * 1.5) + .8, draw(t) {
      const P = r.P, u = max(0, t - T0), d = P.l - r.from, raw = r.from + Math.sign(d) * min(abs(d), u / 1.5), f = floor(raw + 1e-6), v = r.v = raw, fr = clamp(v - f, 0, 1), e = smooth(clamp((fr - .15) / .75, 0, 1)), n = 8 - f, n2 = max(1, n - (fr > 0 ? 1 : 0)), sz = lerp(SZ[n], SZ[n2], e), R1 = lerp(RG[n], RG[n2], e);
      r.lev = fr > 0 ? f + 1 : f; r.out = fr > 0 ? LV[8 - r.lev] : null; r.n = fr > .8 ? n2 : n;
      L.forEach((o, j) => { const l = 8 - j, w = o.w, k0 = sz / .36, kg = .235 / .36, home = i => HOME[i][j] || HOME[j + 1][j]; if (j > 0 && l <= f) { w.position.set(slot(l), ys, zs); w.scale.setScalar(kg); o.dm.color.setHex(0x9fb2c0); } else if (j > 0 && l === f + 1 && fr > 0) { const a = home(n), x = lerp(cx + a[0], slot(l), e), z = lerp(a[1], zs, e); w.position.set(x, lerp(.004, ys, smooth(clamp(e * 1.35, 0, 1))) + .30 * sin(PI * e) * .6, z); w.scale.setScalar(lerp(SZ[n] / .36, kg, e)); o.dm.color.setHex(0xff6a4a); } else { const a = home(n), b = home(n2); w.position.set(cx + lerp(a[0], b[0], e), .004, lerp(a[1], b[1], e)); w.scale.setScalar(k0); o.dm.color.setHex(j ? 0x12b5d6 : 0xf0a81e); } o.draw(t, j * 1.7); w.rotation.y = f === 7 && !j ? .35 * sin(u * .6) : 0; });
      ring.scale.set(R1, 1, R1); floorD.scale.set(R1, 1, R1); const h = .30 + .05 * sin(t * 2); wall.scale.set(R1, h, R1); wall.position.y = h / 2; wm.opacity = fr > 0 ? .15 : .08; lm.color.setHex(fr > 0 ? 0xf0a81e : 0x12b5d6);
      D.forEach((q, i) => { const on = i + 1 <= r.lev, cur = i + 1 === r.lev; q.m.color.setHex(on ? HUE[i] : 0xdfe5ea).convertSRGBToLinear(); q.q.color.setHex(cur ? 0xffc24a : on ? 0x5fe3cb : 0xb9c4ce); const b = cur ? 1.10 + .03 * sin(t * 5) : 1; q.o.scale.set(b, 1, b); q.e.scale.set(b, 1, b); });
      const a = L[0], k = a.w.scale.x, x = r.out ? L[LV.indexOf(r.out)] : null; r.at.a = [X + a.w.position.x, a.w.position.y + (a.top + .02) * k, a.w.position.z]; r.at.x = x ? [X + x.w.position.x, x.w.position.y + (x.top + .03) * x.w.scale.x, x.w.position.z] : no; const c = D[max(0, r.lev - 1)]; r.at.t = r.lev ? [X + xt, 1.16, 0] : no; } } }); return r;
  };

  /* ---------- 2 two addresses: one road that splits ---------- */
  R.road = (s, X) => {
    const g = group(s, X), cx = -.22, SA = {}, SB = {}, get = (S, n) => S[n] || (S[n] = item(s, g, n, .62)), hide = (S, o) => { for (const k in S) S[k].w.visible = S[k] === o; }, W = 1.02, H = 1.16, y0 = .68, zb = -.12, PX = 640, pn = K.screen(PX, round(PX * H / W)), Yi = i => y0 + H / 2 - .115 - i * .155, z1 = zb + .035; s.own.push(pn);
    g.add(K.mesh(lit(new T.BoxGeometry(W + .05, H + .05, .030)), K.material('dark'), [cx, y0, zb]), K.mesh(new T.PlaneGeometry(W, H), pn, [cx, y0, zb + .0165], false)); for (const x of [-.36, .36]) { g.add(K.mesh(cyl(.014, .12, 24), K.material('steel'), [cx + x, .06, zb]), K.mesh(cyl(.06, .016, 40), K.material('dark'), [cx + x, .008, zb])); }
    const seg = (m) => { const o = K.mesh(cyl(.0095, 1, 16).translate(0, .5, 0), m, null, false); g.add(o); return o; }, lay = (o, a, b, e) => { V1.set(b[0] - a[0], b[1] - a[1], 0); const l = V1.length(); o.visible = e > .001; o.position.set(a[0], a[1], z1); o.quaternion.setFromUnitVectors(UP, V1.normalize()); o.scale.set(1, max(.001, l * e), 1); };
    const N = RK.map((_, i) => [0, 1].map(j => { const m = lamp(s, 0x2f7de0), o = K.mesh(sph(.024), m, null, false); g.add(o); return { m, o, s: i ? seg(m) : null }; })), tail = [0, 1].map(j => [seg(N[6][j].m), seg(N[6][j].m)]), pm = lamp(s, 0xffffff), pt = [0, 1].map(() => { const o = K.mesh(sph(.013), pm, null, false); g.add(o); return o; });
    const r = base({ g, at: { a: no, b: no, f: no }, own: { init() { }, end: () => T0 + 5.4, draw(t) {
      const P = r.P, a = get(SA, P.a), b = get(SB, P.b), n = LAB.shared(P.a, P.b), u = max(0, t - T0), v = clamp((u - .5) / .6, 0, 7), A = AD[P.a], B2 = AD[P.b]; r.n = n; r.v = v; r.see = min(7, floor(v + 1e-6)); r.found = min(n, r.see); r.fork = r.see > n || (n === 7 && r.see === 7); hide(SA, a); hide(SB, b);
      [[a, cx - .84], [b, cx + .84]].forEach(([o, x], j) => { o.w.position.set(x, .004, .10); o.draw(t, j * 2); o.w.rotation.y = .28 * sin(u * .5) * (j ? -1 : 1); o.dm.color.setHex(n === 7 && r.see === 7 ? 0x1fae5f : j ? 0xf08a1a : 0x2f7de0); r.at[j ? 'b' : 'a'] = [X + x, .004 + o.top + .02, .10]; });
      const xp = (i, j) => cx + (i < n ? 0 : (j ? 1 : -1) * .145), pos = i => [0, 1].map(j => [xp(i, j), Yi(i)]); N.forEach((q, i) => q.forEach((c, j) => { const sh = i < n, on = v >= i + 1 - 1e-6 || v > i + .85, p = [xp(i, j), Yi(i)]; c.m.color.setHex(sh ? 0x2fd07a : j ? 0xf08a1a : 0x3f8df0); c.o.position.set(p[0], p[1], z1); c.o.visible = v > i + .8; c.o.scale.setScalar(r.see === i + 1 && u < 5 ? 1.25 : 1); if (c.s) lay(c.s, [xp(i - 1, j), Yi(i - 1)], p, clamp(v - i, 0, 1)); }));
      tail.forEach(([o, q], j) => { const f = n === 7 ? 0 : clamp((u - 4.75) / .55, 0, 1), yb = Yi(6) - .066; lay(o, [xp(6, j), Yi(6)], [xp(6, j), yb], clamp(f * 5, 0, 1)); lay(q, [xp(6, j), yb], [cx + (j ? 1 : -1) * (W / 2 + .05), yb], clamp((f - .2) / .8, 0, 1)); }); const w = r.see === 7 ? (u * .9) % 6.6 : -1; pt.forEach((o, j) => { o.visible = w >= 0 && w < 6; if (o.visible) { const i = floor(w), f = w - i; o.position.set(lerp(xp(i, j), xp(i + 1, j), f), lerp(Yi(i), Yi(i + 1), f), z1 + .008); } });
      pn.set([P.a, P.b, r.see].join('|'), (c, w2, h2) => { const S = w2 / W, xx = x => w2 / 2 + x * S, yy = i => h2 / 2 - (Yi(i) - y0) * S; for (let i = 0; i < 7; i++) { const on = r.see > i, Yv = yy(i), sh = i < n; if (i % 2 === 0) { c.fillStyle = '#0b2030'; c.fillRect(0, Yv - .0775 * S, w2, .155 * S); } if (sh || !on) LAB.txt(c, RK[i], xx(-.075), Yv, 31, on ? '#e6f1f6' : '#58717f', 650, 'right'); else LAB.txt(c, RK[i], xx(0), Yv, 24, '#93adba', 650); if (!on) continue; const it = i > 4 ? 'italic ' : '', T2 = (tx, x, col, al, px) => { c.font = `${it}700 ${px}px system-ui,"Segoe UI",sans-serif`; c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; const mw = al === 'center' ? 999 : .325 * S, k = c.measureText(tx).width; if (k > mw) c.font = `${it}700 ${floor(px * mw / k)}px system-ui,"Segoe UI",sans-serif`; c.fillText(tx, xx(x), Yv); }; if (sh) T2(A[i], .075, '#6fe6a4', 'left', 36); else { T2(A[i], -.180, '#7fb6ff', 'right', 32); T2(B2[i], .180, '#ffb35c', 'left', 32); } } });
      r.at.f = r.fork && n < 7 ? [X + cx, Yi(max(0, n - 1)) - .04, z1] : no; } } }); return r;
  };

  /* ---------- 3 discs on a post that gets thinner: every disc stops where its hole fits ---------- */
  const DH = .088, DY = .137, YB = .10, TOPY = 1.44, PR = y => lerp(.150, .030, clamp((y - .03) / 1.15, 0, 1));
  R.stack = (s, X) => {
    const g = group(s, X), cx = .10, S = {}, get = n => S[n] || (S[n] = item(s, g, n, .66)), Yk = k => YB + (k - 1) * DY; g.add(K.mesh(lit(new T.CylinderGeometry(PR(1.18), PR(.03), 1.15, 64)), K.material('steel'), [cx, .605, 0]), K.mesh(sph(PR(1.18), 32, 20), K.material('steel'), [cx, 1.18, 0]), K.mesh(cyl(.50, .030, 96), K.material('dark'), [cx, .015, 0])); const bm = lamp(s, 0x12b5d6), br = K.mesh(torus(.485, .0055), bm, [cx, .031, 0], false); g.add(br);
    g.add(K.mesh(cyl(.016, TOPY + .05, 24), K.material('steel'), [cx, (TOPY + .05) / 2, -.62]), K.mesh(cyl(.09, .02, 40), K.material('dark'), [cx, .01, -.62]), K.mesh(lit(new T.BoxGeometry(.03, .03, .20)), K.material('steel'), [cx, TOPY + .05, -.53]), K.mesh(lit(new T.TorusGeometry(.45, .022, 20, 96).rotateX(PI / 2)), K.material('dark'), [cx, TOPY + .05, 0])); const cm = lamp(s, 0x12b5d6); g.add(K.mesh(torus(.45, .008), cm, [cx, TOPY + .026, 0], false));
    const D = RK.map((_, i) => { const k = i + 1, R0 = .430 - i * .045, m = own(s, 'satin'), q = lamp(s, 0xffffff), w = new T.Group(); m.color.setHex(HUE[i]).convertSRGBToLinear(); w.add(K.mesh(ringed(PR(Yk(k)) + .0015, R0, DH), m), K.mesh(torus(R0, .005), q, [0, DH / 2, 0], false)); w.position.set(cx, Yk(k), 0); g.add(w); return { w, m, q, R0 }; });
    const r = base({ g, at: Object.fromEntries([['a', no], ['p', no], ...RK.map((_, i) => ['d' + i, no])]), own: { init(P) { P.have = P.have || 0; P.pick = P.pick || 0; r.st = ''; }, end: () => T0 + (r.P.pick ? r.P.pick === r.P.have + 1 ? 3.2 : 5.2 : .3), draw(t) {
      const P = r.P, o = get(P.w || 'tiger'), u = max(0, t - T0), k = P.pick, ok = k === P.have + 1; for (const n in S) S[n].w.visible = S[n] === o; const cnt = P.have + (ok && u > 2.2 ? 1 : 0); r.cnt = cnt; r.ok = ok; r.k = k; r.fall = k && u < 2.2; const all = cnt === 7; o.w.position.set(cx - .98, .004, .10); o.draw(t); o.w.rotation.y = .30 * sin(t * .5); o.dm.color.setHex(all ? 0x1fae5f : 0x12b5d6); bm.color.setHex(all ? 0x1fae5f : 0x12b5d6); r.at.a = [X + cx - .98, o.top + .03, .10];
      D.forEach((d, i) => { const l = i + 1, on = l <= P.have, me = l === k && l > P.have; let y = Yk(l), v = on || me; if (me) { const y1 = Yk(l), f = clamp((u - .3) / 1.9, 0, 1); y = lerp(TOPY - .06, y1, f < 1 ? f * f * (3 - 2 * f) : 1); if (!ok) { const b = clamp((u - 3.4) / 1.4, 0, 1); y = lerp(y, TOPY - .06, smooth(b)); if (b >= 1) v = false; } d.w.scale.setScalar(smooth(clamp(u / .35, 0, 1)) || .001); if (u <= 0) v = false; } else d.w.scale.setScalar(1); d.w.visible = v; d.w.position.y = y; const bad = me && !ok && u > 2.2; d.q.color.setHex(bad ? 0xff3a3a : on || (me && u > 2.2) ? 0x5fe3cb : 0xffc24a); r.at['d' + i] = v && !(me && u < .2) ? [X + cx + d.R0 + .02, y + DH / 2 - .02, .10] : no; }); r.bad = k && !ok && u > 2.2; cm.color.setHex(r.bad ? 0xff3a3a : r.fall && u > 0 ? 0xffc24a : 0x12b5d6); } } }); return r;
  };

  /* ---------- 4 one bead for every species ---------- */
  const NS = LAB.NS = [1500000, 70000, 6750, 290, 41, 5, 1], BD = .0084;
  R.beads = (s, X) => {
    const g = group(s, X), P1 = [[-.79, -.22], [.02, -.02], [.33, .12], [.52, .20], [.655, .24], [.77, .27], [.87, .30]], P2 = [null, null, null, [-.72, .0], [-.06, .06], [.38, .10], [.72, .14]], ZM = 9, cv = document.createElement('canvas'); cv.width = cv.height = 64; const c2 = cv.getContext('2d'); c2.fillStyle = '#5a3206'; c2.fillRect(0, 0, 64, 64); const gr = c2.createRadialGradient(25, 23, 2, 32, 32, 32); gr.addColorStop(0, '#fff0bd'); gr.addColorStop(.35, '#f2b23a'); gr.addColorStop(.8, '#c47a14'); gr.addColorStop(1, '#6e3f08'); c2.fillStyle = gr; c2.beginPath(); c2.arc(32, 32, 31.5, 0, 7); c2.fill();
    const tex = (n) => { const x = new T.CanvasTexture(cv); x.wrapS = x.wrapT = T.RepeatWrapping; x.anisotropy = 8; x.encoding = T.sRGBEncoding; x.repeat.set(n, n); return x; }, U = NS.map((N, i) => { const e = Math.cbrt(N) * BD, w = new T.Group(), q = { N, e, w, i }; g.add(w); if (i < 3) { const n = round(Math.cbrt(N)), A = tex(n), B3 = tex(n), mk = x => { const m = new T.MeshStandardMaterial({ map: x, roughness: .45, metalness: .05 }); s.own.push(m); return m; }, a = mk(A), b = mk(B3); q.box = new T.Mesh(new T.BoxGeometry(e, e, e).translate(0, e / 2, 0), [a, a, b, b, a, a]); q.box.castShadow = q.box.receiveShadow = true; q.tx = A; q.n = n; w.add(q.box); } else { const n = Math.ceil(Math.cbrt(N) - .02), m = own(s, 'satin'), L = []; m.color.setHex(0xf2a62a).convertSRGBToLinear(); q.c = many(s, w, sph(BD / 2, 14, 10), m, N, true); const nn = N === 5 ? [[0, 0], [1, 0], [0, 1], [1, 1], [.5, .5, 1]] : null; for (let j = 0; j < N; j++) { const y = floor(j / (n * n)), z = floor((j % (n * n)) / n), x = j % n; L.push(nn ? [(nn[j][0] - .5) * BD, BD / 2 + (nn[j][2] ? .707 * BD : 0), (nn[j][1] - .5) * BD] : [(x - (n - 1) / 2) * BD, (y + .5) * BD, (z - (n - 1) / 2) * BD]); } q.L = L; q.e = N === 5 ? BD * 2 : N === 1 ? BD : n * BD; } const pl = new T.Group(), hw = max(q.e * .5 + .02, .032), lm = lamp(s, 0x12b5d6); pl.add(K.mesh(lit(new T.BoxGeometry(hw * 2, .020, hw * 2)), K.material('dark'), [0, .010, 0])); const fr = new T.Group(); for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) fr.add(K.mesh(lit(new T.BoxGeometry(a ? .006 : hw * 2, .006, a ? hw * 2 : .006)), lm, [a * hw, .021, b * hw], false)); pl.add(fr); g.add(pl); q.pl = pl; q.lm = lm; q.hw = hw; return q; });
    const big = U.map((q, i) => { if (i < 3) return null; const o = new T.Group(), hw = max(q.e * ZM * .5 + .04, .10), lm = lamp(s, 0x12b5d6); o.add(K.mesh(cyl(hw * 1.32, .026, 80), K.material('dark'), [0, .013, 0]), K.mesh(torus(hw * 1.30, .005), lm, [0, .027, 0], false)); g.add(o); return { o, lm }; });
    const r = base({ g, at: Object.fromEntries(RK.map((_, i) => ['c' + i, no])), own: { init() { }, end: () => T0 + 4.2, draw(t) {
      const P = r.P, u = max(0, t - T0), Z = P.v === 'lens'; r.cnt = U.map((q, i) => { const e = u <= 0 ? 0 : smooth(clamp((u - i * .22) / 2.2, 0, 1)), vis = !Z || i > 2, p = Z && i > 2 ? P2[i] : P1[i], k = Z ? ZM : 1; q.w.visible = vis; q.w.position.set(p[0], Z ? .027 : .020, p[1]); q.w.scale.setScalar(k); q.w.rotation.y = Z ? .35 : i ? .35 : .30; const n = max(1, round(q.N * e)); if (q.box) { const l = max(1, round(q.n * e)); q.box.scale.y = l / q.n; q.tx.repeat.set(q.n, l); } else { const m = e >= 1 ? q.N : e > 0 ? n : 0; if (q.m !== m) { q.m = m; q.L.forEach((a, j) => { if (j < m) q.c.put(j, ...a); else q.c.set(j, null); }); q.c.done(); } } q.pl.visible = vis && !Z; q.pl.position.set(p[0], 0, p[1]); q.pl.rotation.y = q.w.rotation.y; q.lm.color.setHex(i + 1 === P.l ? 0xf0901a : 0x12b5d6); if (big[i]) { big[i].o.visible = Z; big[i].o.position.set(...[P2[i][0], 0, P2[i][1]]); big[i].lm.color.setHex(i + 1 === P.l ? 0xf0901a : 0x12b5d6); } r.at['c' + i] = vis ? [X + p[0], (q.N === 5 ? BD * 1.7 : q.e) * k + .04, p[1]] : no; return e >= 1 ? q.N : e > 0 ? n : 0; }); } } }); return r;
  };

  /* ---------- 5 a laser writes the scientific name on a metal plate, then a scanner checks it ---------- */
  LAB.sci = P => { const A = AD[P.w], G = A[5], S = A[6]; return [P.g === 'cap' ? G : G.toLowerCase(), P.s === 'cap' ? S[0].toUpperCase() + S.slice(1) : S]; }; LAB.rules = P => [P.g === 'cap', P.s === 'small', P.f !== 'plain'];
  R.plate = (s, X) => {
    const g = group(s, X), cx = .02, S = {}, get = n => S[n] || (S[n] = item(s, g, n, .62)), W = 1.10, H = .40, y0 = .60, pl = new T.Group(), PX = 1100, PY = 400, pn = K.screen(PX, PY); s.own.push(pn); pl.position.set(cx, y0, .02); pl.rotation.x = -.16; g.add(pl); pl.add(K.mesh(lit(new T.BoxGeometry(W + .07, H + .07, .034)), K.material('dark')), K.mesh(new T.PlaneGeometry(W, H), pn, [0, 0, .0185], false)); post(g, cx - .38, y0 - .22, -.02, .9); post(g, cx + .38, y0 - .22, -.02, .9);
    const Zr = .20, yr = H / 2 + .16; pl.add(K.mesh(cyl(.012, W + .16, 24).rotateZ(PI / 2), K.material('steel'), [0, yr, Zr])); for (const x of [-1, 1]) pl.add(K.mesh(lit(new T.BoxGeometry(.03, .24, .03)), K.material('steel'), [x * (W / 2 + .055), yr - .10, .02]), K.mesh(lit(new T.BoxGeometry(.03, .03, .22)), K.material('steel'), [x * (W / 2 + .055), yr, .11])); const head = new T.Group(), hm = lamp(s, 0xffc24a); head.add(K.mesh(lit(new T.BoxGeometry(.085, .095, .075)), K.material('white'), [0, 0, 0]), K.mesh(cyl(.016, .05, 24), K.material('dark'), [0, -.065, 0]), K.mesh(lit(new T.BoxGeometry(.05, .008, .004)), hm, [0, .015, .040], false)); head.position.set(0, yr, Zr); pl.add(head);
    const bm = lamp(s, 0xff4a3a, .85), beam = K.mesh(cyl(.0032, 1, 10).translate(0, .5, 0), bm, null, false); pl.add(beam); const hot = K.mesh(sph(.011), lamp(s, 0xfff0c0), null, false); pl.add(hot); const sp = many(s, pl, new T.SphereGeometry(.0042, 8, 6), lamp(s, 0xffb43a), 26), scm = lamp(s, 0x35e0ff, .55), scan = K.mesh(lit(new T.BoxGeometry(.010, H, .004)), scm, null, false); pl.add(scan); const LM = [0, 1, 2].map(i => { const m = lamp(s, 0x9fb2c0), o = K.mesh(sph(.024), m, [(i - 1) * .30, -H / 2 - .085, .03], false); pl.add(K.mesh(cyl(.032, .02, 32).rotateX(PI / 2), K.material('dark'), [(i - 1) * .30, -H / 2 - .085, .012]), o); return m; }); pl.add(K.mesh(lit(new T.BoxGeometry(.78, .085, .022)), K.material('white'), [0, -H / 2 - .085, 0]));
    const mc = document.createElement('canvas').getContext('2d'), font = f => f === 'line' ? '500 92px "Segoe Print","Bradley Hand","Comic Sans MS",cursive' : (f === 'italic' ? 'italic ' : '') + '600 100px Georgia,"Times New Roman",serif', TW = 2.9;
    const r = base({ g, at: { a: no, h: no, l0: no, l1: no, l2: no }, own: { init() { }, end: () => T0 + TW + 2.3, draw(t) {
      const P = r.P, o = get(P.w), u = max(0, t - T0); for (const n in S) S[n].w.visible = S[n] === o; o.w.position.set(cx - .98, .004, .10); o.draw(t); o.w.rotation.y = .28 * sin(t * .5); r.at.a = [X + cx - .98, o.top + .03, .10]; const [A, B2] = LAB.sci(P), tx = A + ' ' + B2, f = font(P.f); mc.font = f; const full = mc.measureText(tx).width, sc = min(1, 960 / full), w = full * sc, x0 = (PX - w) / 2, e = clamp((u - .2) / TW, 0, 1), px = x0 + w * e, wr = e > 0 && e < 1, R3 = LAB.rules(P), ck = clamp((u - TW - .5) / 1.3, 0, 1); r.e = e; r.ck = ck; r.res = R3.map((v, i) => ck > (i + .8) / 3 ? v : null); r.good = R3.every(v => v); r.fin = ck >= 1;
      pn.set([tx, P.f, round(px / 5)].join('|'), c => { const G = c.createLinearGradient(0, 0, PX, PY); G.addColorStop(0, '#cfd6dc'); G.addColorStop(.5, '#eef2f5'); G.addColorStop(1, '#b9c2ca'); c.fillStyle = G; c.fillRect(0, 0, PX, PY); const rn = K.rng(3); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${rn() > .5 ? '255,255,255' : '70,85,98'},${.03 + .05 * rn()})`; c.fillRect(0, rn() * PY, PX, 1 + rn() * 1.5); } for (const [a, b] of [[34, 34], [PX - 34, 34], [34, PY - 34], [PX - 34, PY - 34]]) { c.fillStyle = '#6a7782'; c.beginPath(); c.arc(a, b, 11, 0, 7); c.fill(); c.fillStyle = '#9fabb5'; c.beginPath(); c.arc(a - 2, b - 2, 8, 0, 7); c.fill(); } c.save(); c.beginPath(); c.rect(0, 0, px, PY); c.clip(); c.translate(x0, PY / 2 + 8); c.scale(sc, sc); c.font = f; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,255,255,.9)'; c.fillText(tx, 2, 3); c.fillStyle = '#1d2a36'; c.fillText(tx, 0, 0); if (P.f === 'line') { const a = c.measureText(A).width, b = c.measureText(A + ' ').width; c.fillRect(0, 66, a, 7); c.fillRect(b, 66, full - b, 7); } c.restore(); });
      const hx = (px / PX - .5) * W, hy = wr ? .07 * sin(u * 31) + .015 * sin(u * 77) : 0; head.position.x = e >= 1 ? lerp((x0 + w) / PX * W - W / 2, W / 2 - .06, smooth((u - TW - .2) / .6)) : hx; beam.visible = hot.visible = wr; if (wr) { V1.set(hx, yr - .09, Zr); V2.set(hx, hy, .02); hot.position.copy(V2); beam.position.copy(V2); V1.sub(V2); beam.scale.set(1, V1.length(), 1); beam.quaternion.setFromUnitVectors(UP, V1.normalize()); } for (let i = 0; i < 26; i++) { const a = (u * 2.4 + i * .173) % 1, q = (i * 2.399) % TAU; if (wr) sp.put(i, hx + cos(q) * .10 * a, hy + (.13 * a * (1 + .5 * sin(i * 5)) - .30 * a * a), .022 + .09 * a, 1 - a); else sp.set(i, null); } sp.done(); hm.color.setHex(wr ? 0xff4a3a : 0x12b5d6);
      scan.visible = ck > 0 && ck < 1; scan.position.set((ck - .5) * W, 0, .024); LM.forEach((m, i) => m.color.setHex(r.res[i] === null ? 0x9fb2c0 : r.res[i] ? 0x1fc56a : 0xf03a3a)); for (let i = 0; i < 3; i++) r.at['l' + i] = at(pl, (i - 1) * .30, -H / 2 - .13, .04); r.at.h = at(pl, 0, yr + .06, Zr); } } }); return r;
  };
})();
/* ===== tabs ===== */
(function () {
  const LAB = window.LAB, F = LAB.fmt, vec = f => v => v.set(...f()), C = LAB.C, { min, max, round, floor, log10 } = Math, OK = '#7fe0a0', D = [1.22, -.98, -.36, .80], no = [0, -9, 0];
  const manual = () => LAB.app.mode === 'manual', opt = (v, label) => ({ v, label }), wipe = o => { for (const k in o) delete o[k]; }, last = (got, n, none) => { const q = Object.values(got).slice(-n); return q.length ? q : [none]; }, eq = s => s.done ? 'equation rest' : 'equation', low = q => q[0].toLowerCase() + q.slice(1);
  const std = (s, got) => ({ clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, onParam: () => 'play' });
  const RK = LAB.RK, AD = LAB.AD, NM = { tiger: 'Tiger', lion: 'Lion', cat: 'House cat', wolf: 'Wolf', elephant: 'Elephant', human: 'Human', parakeet: 'Parakeet', fish: 'Rohu fish', butterfly: 'Butterfly', pea: 'Pea plant', sunflower: 'Sunflower', mushroom: 'Mushroom' }, NK = Object.keys(NM), KEYS7 = [1, 2, 3, 4, 5, 6, 7];

  /* ---------- 1 ---------- */
  const FEA = ['are animals: they eat other living things and have no cell walls', 'have a stiff rod along the back, in most of them a backbone', 'have hair and feed their young with milk', 'have ancestors with strong meat-cutting teeth', 'have short faces and walk softly on their toes', 'are the big cats. Most of them can roar', 'are tigers. They can have young together'], WHYL = ['The sunflower is a plant. It makes its own food.', 'The butterfly has no backbone.', 'The parakeet has feathers and lays eggs.', 'The elephant has grinding teeth and eats plants.', 'The wolf belongs to the dog family.', 'The house cat is in the genus Felis, not Panthera.', 'The lion is a species of its own: Panthera leo.'];
  LAB.tabs.push({
    nav: 'Seven levels', title: 'Who stays with the tiger?', startLabel: 'Sort', again: 'Sort again', hold: 2, table: true, tableTitle: 'Who left, and why',
    explain: 'Eight life forms start together. At each level the light ring closes, and the one that does not belong to the tiger\'s group has to leave. Choose how far to go.',
    params: [{ key: 'l', type: 'choice', label: 'Go to level', def: 7, options: KEYS7.map(k => opt(k, k + ' ' + RK[k - 1])) }],
    reads: [{ k: 'l', label: 'Level', c: 'amber' }, { k: 'g', label: 'The tiger\'s group', c: 'teal' }, { k: 'n', label: 'Still in the ring', c: 'cyan' }, { k: 'o', label: 'Has just left', c: 'net' }],
    steps: ['Go from kingdom to species, one level at a time. Who leaves at each level?', 'Who stays with the tiger the longest?', 'Go back up from species to kingdom. What happens to the group?', 'Which level separates the wolf from the cats?', 'Learn the order: kingdom, phylum, class, order, family, genus, species.'],
    remember: ['There are seven main levels, from kingdom down to species. The kingdom is the largest group.', 'Going down, a group has fewer members, but they share more features.', 'For plants, the second level is often called division instead of phylum.'],
    auto: [3, 5, 7, 2].map(l => ({ set: { l }, say: `Down to ${low(RK[l - 1])} ${AD.tiger[l - 1]}: ${8 - l === 1 ? 'only the tiger is left' : (8 - l) + ' of 8 stay in the ring'}.` })),
    note: 'Not to scale. The stage shows 8 examples; each group has many more members. Real sorting uses many features together, also DNA. Only one clear feature is named here.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.levels(s, 0), mon = s.display(1.36, -1.0, -.36, .80), full = l => l === 7 ? 'Panthera tigris' : AD.tiger[l - 1], rows = () => { const L = []; for (let l = 1; l <= floor(r.v + 1e-6); l++) L.push([RK[l - 1], full(l), low(NM[LAB.LV[8 - l]])]); return L.length ? L : [['–', '–', '–']]; };
      Object.assign(s, { clear() { }, manual() { s.reset(); }, onParam: () => { r.keep(); return 'play'; }, cam: { target: [.08, .46, -.06], dir: [.02, .30, 1], w: 3.4, h: 1.68, wNarrow: 2.35, tNarrow: [-.24, .54, -.06] }, targets: () => [r.g],
        sync() { r.draw(s.t); LAB.board(mon, [r.lev, r.n, !!r.out].join('|'), { title: 'The tiger\'s address', rows: RK.map((k, i) => [k, i < r.lev ? AD.tiger[i] : '...', i + 1 === r.lev ? C.E : C.P, i + 1 === r.lev]), foot: '', px: 30, big: 34 }); },
        read() { const l = r.lev, k = max(1, l); return { r: { l: l ? l + ' ' + RK[l - 1] : 'start', g: l ? full(l) : 'all life', n: r.n === 1 ? 'only the tiger' : r.n + ' of 8', o: r.out ? low(NM[r.out]) + ' ...' : l ? low(NM[LAB.LV[8 - l]]) : 'nobody' }, table: { head: ['Level', { t: 'Group', c: 'teal' }, { t: 'Leaves', c: 'net' }], rows: rows() }, verdict: !l ? ['equation', 'All eight start together', 'Which one is the least like the tiger?'] : [eq(s), RK[l - 1] + ' ' + full(l), WHYL[k - 1] + ' All members ' + FEA[k - 1] + '.'] }; },
        labels: [{ cls: 'gold', pr: 20, text: () => 'Tiger', at: vec(() => r.at.a), lift: 4 }, { cls: 'amber', pr: 19, text: () => r.out ? NM[r.out] + ' leaves' : '', at: vec(() => r.at.x), lift: 4 }, { cls: 'teal', pr: 18, text: () => r.lev ? RK[r.lev - 1] : '', at: vec(() => r.at.t), lift: 8 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 2 ---------- */
  const SAME = ['They do not even share the kingdom. Still, both are made of cells.', 'They share only the kingdom.', 'They share kingdom and phylum.', 'They share kingdom, phylum and class.', 'They share everything down to the order.', 'They share everything down to the family.', 'They share even the genus. They are very close relatives.', 'Same species: the whole address is the same.'];
  LAB.tabs.push({
    nav: 'Shared address', title: 'How close are two life forms?', startLabel: 'Compare', again: 'Compare again', hold: 2, table: true, tableTitle: 'Your comparisons',
    explain: 'Follow the addresses of two life forms from the top. As long as the names are equal, there is one green road. Where the names differ, the road splits.',
    params: [{ key: 'a', type: 'choice', label: 'First life form', def: 'lion', options: NK.map(k => opt(k, NM[k])) }, { key: 'b', type: 'choice', label: 'Second life form', def: 'tiger', options: NK.map(k => opt(k, NM[k])) }],
    reads: [{ k: 'n', label: 'Shared levels', c: 'teal' }, { k: 'l', label: 'Same down to', c: 'cyan' }, { k: 'g', label: 'Smallest shared group', c: 'amber' }, { k: 'd', label: 'Road splits at', c: 'net' }],
    steps: ['Compare the tiger with the lion, the human and the pea plant.', 'Find two life forms that share five levels, but not six.', 'Is the wolf closer to the tiger or to the human?', 'Which life forms share exactly three levels with you?', 'Compare two plants. Where does the road split?'],
    remember: ['The more levels two life forms share, the closer their relationship.', 'If two life forms share a level, they also share all levels above it.', 'Lion and tiger: same genus Panthera. Human and tiger: same class Mammalia. Pea and tiger: not even the same kingdom.'],
    auto: [['lion', 'tiger'], ['cat', 'tiger'], ['human', 'tiger'], ['butterfly', 'fish'], ['pea', 'sunflower'], ['mushroom', 'pea']].map(([a, b]) => ({ set: { a, b }, get say() { const n = LAB.shared(a, b); return `${NM[a]} and ${low(NM[b])}: ${n} of 7 levels are the same.`; } })),
    note: 'Not to scale. Species shown for the general names: Asian elephant, plain tiger butterfly, fly agaric, rose-ringed parakeet. Names can change with new research, and some books use other names for plant and fish groups.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.road(s, 0), mon = s.display(1.44, -1.02, -.36, .80), got = {}, fin = () => r.fork || r.see === 7, n = () => r.n;
      Object.assign(s, std(s, got), { cam: { target: [.14, .62, .02], dir: [.02, .15, 1], w: 3.3, h: 1.6, wNarrow: 2.35, tNarrow: [-.22, .62, .02] }, targets: () => [r.g], after() { if (manual()) { const k = [s.P.a, s.P.b].sort().join(); delete got[k]; got[k] = [NM[s.P.a] + ', ' + low(NM[s.P.b]), n() + ' of 7', n() ? AD[s.P.a][n() - 1] : 'none']; } },
        sync() { r.draw(s.t); mon.set([s.P.a, s.P.b, r.see].join('|'), (g, W, H) => { LAB.txt(g, 'Shared levels', 56, 52, 36, C.T, 720, 'left'); for (let i = 0; i < 7; i++) { const x = 56 + i * 120, on = r.see > i, sh = i < n(); g.fillStyle = on ? sh ? '#1f9d5a' : '#7c3340' : '#0d2434'; g.fillRect(x, 120, 106, 150); LAB.txt(g, on ? sh ? '=' : '≠' : '?', x + 53, 178, 64, on ? '#fff' : '#58717f', 800); LAB.txt(g, RK[i], x + 53, 244, 24, on ? '#fff' : C.M, 650); } LAB.txt(g, r.found + ' of 7', W / 2, 368, 92, OK, 800); LAB.txt(g, fin() ? n() === 7 ? 'the same species' : n() ? 'same down to: ' + low(RK[n() - 1]) : 'different kingdoms' : 'comparing ...', W / 2, 480, 42, C.E, 780); }); },
        read() { const e = fin(); return { r: { n: r.found + ' of 7', l: e ? n() ? low(RK[n() - 1]) : 'nothing' : '...', g: e ? n() ? n() === 7 ? AD[s.P.a][5] + ' ' + AD[s.P.a][6] : AD[s.P.a][n() - 1] : 'none' : '...', d: e ? n() < 7 ? low(RK[n()]) : 'no split' : '...' }, table: { head: ['Pair', { t: 'Shared', c: 'teal' }, { t: 'Group', c: 'amber' }], rows: last(got, 10, ['–', '–', '–']) }, verdict: e ? [eq(s), n() === 0 ? 'No shared level' : n() + ' shared level' + (n() > 1 ? 's' : '') + ', down to the ' + low(RK[n() - 1]), SAME[n()]] : ['equation', 'We read the names from the top', 'Where will the road split?'] }; },
        labels: [{ cls: 'cyan', pr: 20, text: () => NM[s.P.a], at: vec(() => r.at.a), lift: 6 }, { cls: 'amber', pr: 19, text: () => NM[s.P.b], at: vec(() => r.at.b), lift: 6 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  const POST = ['Country', 'State', 'District', 'City', 'Area', 'Street', 'House'], ORD = [3, 6, 1, 5, 7, 2, 4];
  LAB.tabs.push({
    nav: 'Build the address', title: 'Can you put the levels in order?', startLabel: 'Drop the disc again', again: 'Drop it again', hold: 1.2, table: true, tableTitle: 'Your stack',
    explain: 'Each disc is one level. Its hole fits the post at only one height. Start with the largest group. If a level is missing below, the disc hangs above a gap and goes back.',
    params: [{ key: 'pick', type: 'pad', label: 'Drop the next disc', options: ORD.map(k => opt(k, RK[k - 1])) }, { key: 'w', type: 'choice', label: 'Whose address?', def: 'tiger', options: ['tiger', 'human', 'pea'].map(k => opt(k, NM[k])) }],
    reads: [{ k: 'd', label: 'This disc', c: 'amber' }, { k: 'n', label: 'Its name here', c: 'teal' }, { k: 'p', label: 'Like in a post address', c: 'cyan' }, { k: 'c', label: 'Discs in place', c: 'net' }],
    steps: ['Drop the disc of the largest group first.', 'Build the whole address of the tiger with seven discs.', 'Drop a wrong disc on purpose. Where does it stop, and why?', 'Build the address of the human. Which names are the same as for the tiger?', 'Write your own post address from country to house. Which part is like the species?'],
    remember: ['From large to small: kingdom, phylum, class, order, family, genus, species.', 'A help for the order: King Philip Came Over For Good Soup.', 'It works like a post address: the country is the largest part, the house is one exact place.'],
    auto: [[0, 1], [1, 2], [2, 3], [3, 6], [3, 4], [4, 5], [5, 6], [6, 7]].map(([have, pick]) => ({ set: { w: 'tiger', have, pick }, say: pick === have + 1 ? `${RK[pick - 1]} ${AD.tiger[pick - 1]} fits as number ${pick}.` : `${RK[pick - 1]} is too early: ${low(RK[have])} is missing below.` })),
    note: 'The discs sink slowly: strong magnets make electric currents in the metal, and these brake the fall. The post address is only a comparison, with example parts.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.stack(s, 0), mon = s.display(1.34, -1.0, -.36, .80), k = () => s.P.pick || 0, who = () => AD[s.P.w || 'tiger'], zero = () => { s.P.have = 0; s.P.pick = 0; };
      Object.assign(s, { clear() { zero(); s.reset(); }, manual() { zero(); s.reset(); }, onParam() { zero(); s.reset(); return ''; }, action(key, a) { if (s.P.have + 1 === s.P.pick) s.P.have++; if (s.P.have >= 7) s.P.have = 0; if (a <= s.P.have) { s.P.pick = 0; s.reset(); s.dup = a; return 'stop'; } s.dup = 0; s.P.pick = a; s.reset(); return 'play'; },
        cam: { target: [.10, .69, .02], dir: [.06, .26, 1], w: 3.2, h: 1.78, wNarrow: 2.15, tNarrow: [-.12, .74, .02] }, targets: () => [r.g],
        sync() { r.draw(s.t); LAB.board(mon, [r.cnt, k(), s.P.w, r.bad].join('|'), { title: r.cnt === 7 ? 'The address is complete' : 'Like a post address', rows: RK.map((q, i) => { const on = i < r.cnt; return [on ? q + '  ' + who()[i] : i === r.cnt ? 'next: ?' : '...', on ? POST[i] : '', on ? i === r.cnt - 1 ? C.E : C.P : C.M, i === r.cnt - 1]; }), foot: '', px: 30, big: 32 }); },
        read() { const a = k(), on = a > 0; return { r: { d: on ? RK[a - 1] : 'choose one', n: on ? who()[a - 1] : '...', p: on ? POST[a - 1] : '...', c: r.cnt + ' of 7' }, table: { head: ['Level', { t: 'Name', c: 'teal' }, { t: 'Post address', c: 'cyan' }], rows: r.cnt ? RK.slice(0, r.cnt).map((q, i) => [q, who()[i], POST[i]]) : [['–', '–', '–']] }, verdict: !on ? s.dup ? ['equation', RK[s.dup - 1] + ' is already in place', 'Choose a level that is still missing.'] : r.cnt ? ['equation', 'Which level comes next?', 'Choose a disc.'] : ['equation', 'Start with the largest group', 'Which disc has the widest hole?'] : r.fall ? ['equation', RK[a - 1] + ' sinks down', 'Does it fit on the stack?'] : r.ok ? [r.cnt === 7 ? 'equation rest' : eq(s), r.cnt === 7 ? 'Complete: ' + who()[5] + ' ' + who()[6] : RK[a - 1] + ' is in the right place', r.cnt === 7 ? 'Seven levels lead from a huge group to one species.' : 'It lies directly on the level above it in rank.'] : ['equation', 'Too early: a level is missing', `${RK[s.P.have]} has to come before ${low(RK[a - 1])}. The disc goes back.`] }; },
        labels: [{ cls: 'gold', pr: 20, text: () => NM[s.P.w || 'tiger'], at: vec(() => r.at.a), lift: 6 }, ...RK.map((q, i) => ({ cls: 'nm', pr: 15 - i, text: () => q + ': ' + who()[i], at: vec(() => { const p = r.at['d' + i]; return p === no || p[1] < -5 ? no : [p[0] + .22, p[1], p[2]]; }), lift: 0 }))] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 4 ---------- */
  const NS = LAB.NS, num = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '), ab = (n, i) => (i === 0 ? 'over ' : i < 4 ? 'about ' : '') + num(n), LT = ['1.5 million', '70 000', '6 750', '290', '41', '5', '1'], GN = i => i === 6 ? 'Panthera tigris' : AD.tiger[i];
  LAB.tabs.push({
    nav: 'One bead, one species', title: 'How fast do the groups shrink?', startLabel: 'Fill in the beads', again: 'Fill again', hold: 1.8, table: true, tableTitle: 'Your counts',
    explain: 'One bead stands for one known species. All beads have the same size, so the piles are true to scale. The kingdom of the tiger is huge. Can you find the single bead of the tiger?',
    params: [{ key: 'l', type: 'choice', label: 'Look at level', def: 1, options: KEYS7.map(k => opt(k, k + ' ' + RK[k - 1])) }, { key: 'v', type: 'choice', label: 'View', def: 'all', options: [opt('all', 'All seven piles'), opt('lens', 'The four small ones, 9 times larger')] }],
    reads: [{ k: 'g', label: 'Group', c: 'teal' }, { k: 'n', label: 'Known species', c: 'amber' }, { k: 'p', label: 'Part of the level above', c: 'cyan' }, { k: 'f', label: 'Shared features', c: 'net' }],
    steps: ['Read the number of species at all seven levels.', 'Zoom in to the front right corner. Where is the tiger?', 'Switch to the larger view. Count the beads of the genus Panthera.', 'At which step does the group shrink the most?', 'What grows when the number of species shrinks?'],
    remember: ['Large groups have many members with few shared features.', 'Small groups have few members with many shared features.', 'The genus Panthera has five species: tiger, lion, jaguar, leopard and snow leopard.'],
    auto: [[1, 'all'], [2, 'all'], [3, 'all'], [4, 'lens'], [5, 'lens'], [6, 'lens'], [7, 'lens']].map(([l, v]) => ({ set: { l, v }, say: `${RK[l - 1]} ${GN(l - 1)}: ${ab(NS[l - 1], l - 1)} known species.` })),
    note: 'Rounded counts of described species; they change with new research, and many species are not yet known. In the three large piles only the outer beads are drawn. The display uses steps of ten: each line is ten times the line below.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.beads(s, 0), mon = s.display(1.24, -.98, -.36, .80), got = {}, i = () => s.P.l - 1, part = k => k ? '1 in ' + (NS[k - 1] / NS[k] < 10 ? F(NS[k - 1] / NS[k], 0) : String(round(NS[k - 1] / NS[k]))) : '–';
      Object.assign(s, std(s, got), { onParam: q => { if (manual() && q === 'l') { if (s.done) { note(); return ''; } return 'play'; } return ''; }, cam: { target: [.06, .50, .02], dir: [.10, .30, 1], w: 3.2, h: 1.56, wNarrow: 2.2, tNarrow: [-.16, .50, .02] }, targets: () => [r.g], after() { if (manual()) note(); },
        sync() { r.draw(s.t); mon.set([s.P.l, ...r.cnt.map(v => round(log10(max(1, v)) * 30))].join('|'), (g, W, H) => { const x = 60, y = 92, w = W - 120, h = 360, bw = w / 7, Y = v => y + h - (log10(max(1, v)) + .25) * h / 6.6; LAB.txt(g, 'Species, in steps of ten', 56, 46, 36, C.T, 720, 'left'); g.fillStyle = '#0d2434'; g.fillRect(x, y, w, h); for (let k = 0; k <= 6; k++) { const q = Y(Math.pow(10, k)); g.strokeStyle = 'rgba(147,173,186,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, q); g.lineTo(x + w, q); g.stroke(); } r.cnt.forEach((v, k) => { const on = k === i(); if (v) { g.fillStyle = on ? C.E : '#2c86b8'; g.fillRect(x + k * bw + 14, Y(v), bw - 28, y + h - Y(v)); } LAB.txt(g, v === NS[k] ? LT[k].replace(' million', ' M') : '', x + (k + .5) * bw, Y(v) - 20, 25, on ? C.E : C.T, 760); LAB.txt(g, RK[k], x + (k + .5) * bw, y + h + 26, 25, on ? C.E : C.M, 680); }); LAB.txt(g, RK[i()] + ' ' + GN(i()), W / 2, H - 34, 38, C.E, 800); }); },
        read() { const k = i(), e = r.cnt[k] === NS[k]; return { r: { g: GN(k), n: e ? ab(NS[k], k) : num(r.cnt[k]) + ' ...', p: part(k), f: ['very few', 'few', 'some', 'more', 'many', 'very many', 'the most'][k] }, table: { head: ['Level', { t: 'Group', c: 'teal' }, { t: 'Species', c: 'amber' }], rows: last(got, 7, ['–', '–', '–']) }, verdict: [e ? eq(s) : 'equation', RK[k] + ' ' + GN(k) + ': ' + ab(NS[k], k), k ? `Only about ${part(k)} species of the ${low(RK[k - 1])} ${GN(k - 1)} belongs to this group.` : 'More than two thirds of them are insects and other arthropods.'] }; },
        labels: RK.map((q, k) => ({ cls: k === 0 ? 'cyan' : 'gold', pr: 12 - k, text: () => { const on = k === i(), z = s.P.v === 'lens'; return on || z || k < 2 ? (z && !on ? q : q + ': ' + LT[k]) : ''; }, at: vec(() => r.at['c' + k]), lift: 6 })) });
      function note() { const k = i(); delete got[k]; got[k] = [RK[k], GN(k), LT[k]]; }
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  const TON = { tiger: ['Bagh', 'Puli'], lion: ['Sher', 'Singam'], cat: ['Billi', 'Poonai'], human: ['Manushya', 'Manithan'], pea: ['Matar', 'Pattani'] }, WK = Object.keys(TON), RT = ['Genus with a capital letter', 'Species with a small letter', 'In italics or underlined'], FN = { italic: 'printed, slanted', plain: 'printed, upright', line: 'by hand, underlined' };
  LAB.tabs.push({
    nav: 'Scientific names', title: 'How do you write a name for the whole world?', startLabel: 'Write the name', again: 'Write it again', hold: 2, table: true, tableTitle: 'Your name plates',
    explain: 'The two lowest levels, genus and species, make the scientific name. Choose how the laser writes it. Then the scanner checks the three rules.',
    params: [{ key: 'w', type: 'choice', label: 'Life form', def: 'tiger', options: WK.map(k => opt(k, NM[k])) }, { key: 'g', type: 'choice', label: 'Genus starts with', def: 'small', options: [opt('cap', 'Capital letter'), opt('small', 'Small letter')] }, { key: 's', type: 'choice', label: 'Species starts with', def: 'small', options: [opt('cap', 'Capital letter'), opt('small', 'Small letter')] }, { key: 'f', type: 'choice', label: 'Way of writing', def: 'plain', options: [opt('italic', 'Printed, slanted'), opt('plain', 'Printed, upright'), opt('line', 'By hand, underlined')] }],
    reads: [{ k: 'g', label: 'Genus', c: 'cyan' }, { k: 's', label: 'Species', c: 'amber' }, { k: 'r', label: 'Rules kept', c: 'teal' }, { k: 'h', label: 'In Hindi / in Tamil', c: 'net' }],
    steps: ['Write the name of the tiger so that all three lamps turn green.', 'Do the same as if you wrote by hand.', 'Compare tiger and lion. Which part of the name is the same, and why?', 'Write your own species name: Homo sapiens. What do you have to do in your notebook?', 'How many different names for the pea do you know?'],
    remember: ['A scientific name has two parts: genus and species. Carl Linnaeus introduced this system.', 'Genus with a capital letter, species with a small letter. Printed in italics, by hand underlined.', 'A life form has many names in many languages, but one valid scientific name for all scientists.'],
    auto: [['tiger', 'small', 'small', 'plain'], ['tiger', 'cap', 'cap', 'italic'], ['tiger', 'cap', 'small', 'italic'], ['lion', 'cap', 'small', 'line'], ['pea', 'cap', 'small', 'italic']].map(([w, g, sp, f]) => ({ set: { w, g, s: sp, f }, get say() { const q = { w, g, s: sp, f }, n = LAB.rules(q).filter(v => v).length; return `${LAB.sci(q).join(' ')}, ${FN[f]}: ${n === 3 ? 'all three rules are kept' : n + ' of 3 rules kept'}.`; } })),
    note: 'Hindi and Tamil names are written in Latin letters here. Many languages have more than one word. Books may list the garden pea also as Lathyrus oleraceus, because research can change names.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.plate(s, 0), mon = s.display(1.36, -1.0, -.36, .80), got = {}, ok3 = () => LAB.rules(s.P), cnt = () => ok3().filter(v => v).length, nm = () => LAB.sci(s.P);
      Object.assign(s, std(s, got), { cam: { target: [.12, .60, .02], dir: [.04, .15, 1], w: 3.3, h: 1.56, wNarrow: 2.2, tNarrow: [-.26, .60, .02] }, targets: () => [r.g], after() { if (manual()) { const k = [s.P.w, s.P.g, s.P.s, s.P.f].join(); delete got[k]; got[k] = [nm().join(' '), { italic: 'slanted', plain: 'upright', line: 'underlined' }[s.P.f], cnt() + ' of 3']; } },
        sync() { r.draw(s.t); const v = i => r.res[i] === null ? '...' : r.res[i] ? 'yes' : 'no', c = i => r.res[i] === null ? C.M : r.res[i] ? OK : C.H; LAB.board(mon, [s.P.w, ...r.res, r.fin].join('|'), { title: 'Name check', rows: RT.map((q, i) => [(i + 1) + ' ' + q, v(i), c(i)]), foot: r.fin ? r.good ? 'valid all over the world' : 'please correct it' : r.e < 1 ? 'the laser writes ...' : 'scanning ...', px: 40, big: 46 }); },
        read() { const [a, b] = nm(), R3 = ok3(), bad = R3.indexOf(false); return { r: { g: a, s: b, r: r.fin ? cnt() + ' of 3' : '...', h: TON[s.P.w].join(' / ') }, table: { head: ['Name', { t: 'Writing', c: 'net' }, { t: 'Rules', c: 'teal' }], rows: last(got, 8, ['–', '–', '–']) }, verdict: !r.fin ? ['equation', r.e < 1 ? 'The laser writes the name' : 'The scanner checks the rules', 'Genus first, then species.'] : r.good ? [eq(s), 'Correct: ' + a + ' ' + b, s.P.f === 'line' ? 'By hand you cannot write slanted print, so you underline both words.' : 'Capital, small, slanted. Now everybody knows it is a scientific name.'] : [eq(s), 'Not yet: ' + cnt() + ' of 3 rules', ['The genus needs a capital letter: ' + AD[s.P.w][5] + '.', 'The species needs a small letter: ' + AD[s.P.w][6] + '.', 'Upright print looks like any other text. Use italics, or underline by hand.'][bad]] }; },
        labels: [{ cls: 'gold', pr: 20, text: () => NM[s.P.w], at: vec(() => r.at.a), lift: 6 }, { cls: 'cyan', pr: 12, text: () => r.e < 1 ? 'Laser' : 'Scanner', at: vec(() => r.at.h), lift: 6 }, ...['Rule 1', 'Rule 2', 'Rule 3'].map((q, i) => ({ cls: 'nm', pr: 8 - i, text: q, at: vec(() => r.at['l' + i]), lift: -30 }))] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 ---------- */
  const won = new Set(), KEYS = [1, 2, 3, 4, 5], ABC = ['A', 'B', 'C'], MIS = {
    1: { n: 'Two big cats', g: 'road', P: { a: 'lion', b: 'tiger' }, q: 'Lion and tiger share all levels down to one. Which is the lowest shared level?', o: ['Family', 'Genus', 'Species'], ok: 1, why: 'Both belong to the genus Panthera, but they are different species.', no: 'Follow the green road to its end.' },
    2: { n: 'The elephant leaves', g: 'levels', P: { l: 4 }, q: 'At which level does the elephant leave the tiger\'s group?', o: ['Class', 'Family', 'Order'], ok: 2, why: 'Both are mammals, but the tiger is in the order Carnivora and the elephant in Proboscidea.', no: 'Watch the disc that lights up when the elephant leaves.' },
    3: { n: 'The gap', g: 'stack', P: { w: 'tiger', have: 4, pick: 6 }, q: 'The genus disc hangs above a gap. Which level is missing?', o: ['Family', 'Class', 'Phylum'], ok: 0, W: { w: 'tiger', have: 4, pick: 5 }, why: 'Order, family, genus: the family comes between them.', no: 'Read the discs from below: kingdom, phylum, class, order ...' },
    4: { n: 'Big or small group', g: 'beads', P: { l: 6, v: 'lens' }, q: 'Compare the genus with the order. What is true for the genus?', o: ['It has more species', 'Its members share more features', 'Its members share fewer features'], ok: 1, why: 'Going down, groups get smaller and their members share more features.', no: 'Count the beads. Then think of lion and tiger.' },
    5: { n: 'Wrong name plate', g: 'plate', P: { w: 'lion', g: 'cap', s: 'cap', f: 'italic' }, q: 'One lamp is red. What has to change on this plate?', o: ['Genus with a small letter', 'Upright print', 'Species with a small letter'], ok: 2, W: { w: 'lion', g: 'cap', s: 'small', f: 'italic' }, why: 'Panthera leo: capital letter for the genus, small letter for the species.', no: 'Rule 2 is about the second word.' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'Do you know the seven levels?', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems about levels, relatives, order, numbers and names. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['Kingdom, phylum, class, order, family, genus, species.', 'Genus and species together make the scientific name.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'Which is the lowest shared level?', 'When does the elephant leave?', 'Which disc is missing?', 'What is special about a small group?', 'What is wrong on this plate?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5.',
    build() {
      const s = LAB.stage(), mon = s.display(1.38, -.98, -.36, .80), m = () => MIS[s.P.k], good = () => !!s.P && s.P.ans === m().ok, rig = {}, make = k => { const n = MIS[k].g; let r = rig[n]; if (!r) { r = rig[n] = LAB.rigs[n](s, 0); const st = r.start; r.start = () => st(Object.assign({}, good() && MIS[k].W || MIS[k].P)); r.start(); r.draw(0); } return r; }, cur = () => make(s.P ? s.P.k : 1), show = () => { const c = cur(); for (const k in rig) rig[k].g.visible = rig[k] === c; };
      const row = (cls, text, at, lift, pr) => ({ cls, lift, pr, text, at: vec(at) }), is = n => m().g === n, A = k => cur().at[k] || no;
      const labs = [row('cyan', () => is('road') ? 'Lion' : '', () => A('a'), 6, 20), row('amber', () => is('road') ? 'Tiger' : '', () => A('b'), 6, 20), row('gold', () => is('levels') || is('stack') ? 'Tiger' : is('plate') ? 'Lion' : '', () => A('a'), 6, 20), row('amber', () => is('levels') && cur().out === 'elephant' ? 'Elephant leaves' : '', () => A('x'), 6, 19), ...[0, 1, 2, 3, 5].map(i => row('nm', () => is('stack') ? RK[i] : '', () => { const p = A('d' + i); return [p[0] + .09, p[1], p[2]]; }, 0, 14 - i)), row('nm', () => is('stack') && good() ? 'Family' : '', () => { const p = A('d4'); return [p[0] + .09, p[1], p[2]]; }, 0, 15), row('gold', () => is('beads') ? 'Genus' : '', () => A('c5'), 6, 18), row('cyan', () => is('beads') ? 'Order' : '', () => A('c3'), 6, 17), ...[0, 1, 2].map(i => row('nm', () => is('plate') ? 'Rule ' + (i + 1) : '', () => A('l' + i), -30, 10 - i))];
      Object.assign(s, { cam: { target: [.08, .68, .02], dir: [.06, .24, 1], w: 3.35, h: 1.78, wNarrow: 2.35, tNarrow: [-.18, .68, .02] }, passed: () => won, manual() { s.P.ans = -1; s.reset(); }, targets: () => [cur().g],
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
  const PAGES = ['levels', 'shared', 'build', 'count', 'names', 'challenge'];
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
    if (!['dais', 'kit', 'tools', 'tiger', 'lion', 'cat', 'wolf', 'elephant', 'human', 'parakeet', 'fish', 'butterfly', 'pea', 'sunflower', 'mushroom'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

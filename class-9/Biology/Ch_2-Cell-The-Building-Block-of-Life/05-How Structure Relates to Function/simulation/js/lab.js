/* How Structure Relates to Function. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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
    mfib: () => tex(P({ color: 0xb8342f, roughness: .38, clearcoat: .6, clearcoatRoughness: .2 }), 'mf', '{float x=vPw.x*34.;float k=smoothstep(.30,.70,.5+.5*sin(x*6.2832));k=mix(k,.5,smoothstep(.3,.9,fwidth(x)));diffuseColor.rgb*=mix(.55,1.15,k)*(.86+.22*n3(vPw*vec3(6.,80.,80.)));}'), mthread: () => tex(P({ color: 0xe06a5c, roughness: .38, clearcoat: .5 }), 'mt', '{float x=vPw.x*34.;float k=smoothstep(.30,.70,.5+.5*sin(x*6.2832));k=mix(k,.5,smoothstep(.3,.9,fwidth(x)));diffuseColor.rgb*=mix(.55,1.12,k);}'),
    lskin: () => tex(P({ color: 0x7fb84e, roughness: .34, clearcoat: .8, clearcoatRoughness: .15 }), 'ls', 'diffuseColor.rgb*=.86+.20*n3(vPw*26.);'), lin: () => S({ color: 0x1d3a16, roughness: .9 }), guard: () => tex(P({ color: 0x3f8f2c, roughness: .32, clearcoat: .8, clearcoatRoughness: .15 }), 'gd', 'diffuseColor.rgb*=.84+.22*n3(vPw*30.);'),
    cilc: () => tex(P({ color: 0xe79a8c, roughness: .4, clearcoat: .5, clearcoatRoughness: .25, transparent: true, opacity: .62, depthWrite: false }), 'ci', 'diffuseColor.rgb*=.84+.24*n3(vPw*24.);'), ciliumb: () => P({ color: 0xf6d9b8, roughness: .4, clearcoat: .4 }), dust: () => tex(S({ color: 0x5b5148, roughness: .95 }), 'du', 'diffuseColor.rgb*=.6+.7*n3(vPw*60.);'),
    stone0: () => tex(S({ color: 0x9a7a54, roughness: .85 }), 's0', 'diffuseColor.rgb*=.62+.65*n3(vPw*48.);'), stone1: () => tex(S({ color: 0x6b4e36, roughness: .9 }), 's1', 'diffuseColor.rgb*=.62+.65*n3(vPw*48.);'), rbcm: () => tex(P({ color: 0xffffff, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), 'rm', 'diffuseColor.rgb*=.90+.14*n3(vPw*12.);'),
    /* cells seen through a lens */
    cwall: () => tex(S({ color: 0xc48b52, roughness: .7 }), 'cw', 'diffuseColor.rgb*=.82+.34*n3(vPw*60.);'), cfloor: () => tex(S({ color: 0x86552c, roughness: .85 }), 'cf', 'diffuseColor.rgb*=.70+.55*n3(vPw*40.);'),
    pwall: () => P({ color: 0x78b534, roughness: .4, clearcoat: .4 }), cyto: () => tex(P({ color: 0xd2eb98, roughness: .3, clearcoat: .6 }), 'cy', 'diffuseColor.rgb*=.90+.14*n3(vPw*45.);'), smem: () => P({ color: 0xd98a7c, roughness: .4, clearcoat: .5 }), scyto: () => tex(P({ color: 0xf6cdbe, roughness: .4, clearcoat: .5 }), 'sc', 'diffuseColor.rgb*=.86+.20*n3(vPw*60.);'),
    nucleus: () => tex(P({ color: 0x7347b8, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), 'nu', 'diffuseColor.rgb*=.72+.50*n3(vPw*52.);'), food: () => tex(P({ color: 0xc08a35, roughness: .5, clearcoat: .4 }), 'fo', 'diffuseColor.rgb*=.6+.7*n3(vPw*70.);'), gullet: () => P({ color: 0xd9925a, roughness: .4, clearcoat: .5 }), eyespot: () => P({ color: 0xe33a14, roughness: .3, clearcoat: .8 }),
    chloro: () => tex(P({ color: 0x1f7f2a, roughness: .4, clearcoat: .5, clearcoatRoughness: .25 }), 'ch', 'diffuseColor.rgb*=.70+.55*n3(vPw*46.);'), coli: () => tex(P({ color: 0x3f9c90, roughness: .42, clearcoat: .5 }), 'co', 'diffuseColor.rgb*=.80+.34*n3(vPw*26.);'), cilium: () => P({ color: 0x93b5ad, roughness: .4, clearcoat: .3 }), rbc: () => P({ color: 0xc2182a, roughness: .36, clearcoat: .6, clearcoatRoughness: .25 }),
    cheek: () => tex(P({ color: 0xeda698, roughness: .42, clearcoat: .5, clearcoatRoughness: .3 }), 'ck', 'diffuseColor.rgb*=.84+.26*n3(vPw*28.);'), hairk: () => tex(P({ color: 0x6e4a30, roughness: .45, clearcoat: .4 }), 'hk', 'diffuseColor.rgb*=.8+.35*n3(vPw*vec3(14.,3.,14.));'), ooplasm: () => tex(P({ color: 0xf0bf7c, roughness: .45, clearcoat: .4 }), 'oo', 'diffuseColor.rgb*=.78+.36*n3(vPw*42.);'),
    leaf: () => { const m = tex(P({ color: 0x2d7d22, roughness: .42, clearcoat: .45, clearcoatRoughness: .35 }), 'lf', 'diffuseColor.rgb*=.80+.24*n3(vPw*22.)+.12*n3(vPw*130.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.62,.20),smoothstep(.016,.004,abs(vPw.z))*.7);'); m.side = D2; return m; }, stem: () => P({ color: 0x79ad48, roughness: .5, clearcoat: .3 }), root: () => S({ color: 0xe4cfa6, roughness: .75 }), petal: () => { const m = P({ color: 0xf5a000, roughness: .6, clearcoat: .1 }); m.side = D2; return m; }, disc: () => S({ color: 0x6a3b17, roughness: .7 }),
    heart: () => tex(P({ color: 0x9c1d1e, roughness: .34, clearcoat: .8, clearcoatRoughness: .2 }), 'hr', '{float f=n3(vPw*vec3(16.,7.,16.));diffuseColor.rgb*=.78+.34*n3(vPw*24.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.52,.22),smoothstep(.62,.80,f)*smoothstep(.30,.56,vPw.y)*.75);}'), artery: () => P({ color: 0xd8202c, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), vein: () => P({ color: 0x2c5fc0, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }),
    muscle: () => tex(P({ color: 0xb8403c, roughness: .38, clearcoat: .6, clearcoatRoughness: .25 }), 'mu', '{float x=vPw.x*30.;float k=smoothstep(.25,.75,.5+.5*sin(x*6.2832));k=mix(k,.5,smoothstep(.3,.9,fwidth(x)));diffuseColor.rgb*=mix(.62,1.12,k)*(.88+.2*n3(vPw*vec3(8.,70.,70.)));}'), band: () => P({ color: 0x7d2430, roughness: .5, clearcoat: .3 }),
    amem: () => glass(S({ color: 0x86b4c4, roughness: .10, transparent: true, depthWrite: false }), .26, .88, 1.5), pmem: () => glass(S({ color: 0xd8b48c, roughness: .12, transparent: true, depthWrite: false }), .22, .85, 1.6), chmem: () => glass(S({ color: 0x9fd6a4, roughness: .08, transparent: true, depthWrite: false }), .12, .80, 1.8), zona: () => glass(S({ color: 0xb4cde6, roughness: .08, transparent: true, depthWrite: false }), .10, .80, 1.7), cwallg: () => glass(S({ color: 0xb5cf8a, roughness: .12, transparent: true, depthWrite: false }), .07, .80, 1.8), bodyg: () => glass(S({ color: 0x7fa8cc, roughness: .22, transparent: true, depthWrite: false }), .30, .92, 1.3), vac: () => glass(S({ color: 0x74c0f0, roughness: .05, transparent: true, depthWrite: false }), .30, .85, 1.5),
    broth: () => glass(S({ color: 0xe59412, roughness: .04, transparent: true, depthWrite: false }), .60, .85, 1.5),
    glass: () => glass(S({ color: 0xa9cdd3, roughness: .03, transparent: true, depthWrite: false, side: D2 }), .035, .62), clear: () => glass(S({ color: 0x8fb9d6, roughness: .06, transparent: true, depthWrite: false }), .07, .72, 1.7), water: () => glass(S({ color: 0x58b4dc, roughness: .03, transparent: true, depthWrite: false }), .34, .72, 1.6)
  }, CLEAR = ['lampg', 'glowg', 'cornea', 'liqw', 'liqi', 'sol', 'wallg', 'acell', 'pcellg', 'lysog', 'glass', 'clear', 'glow', 'water', 'amem', 'pmem', 'chmem', 'zona', 'cwallg', 'bodyg', 'vac', 'broth'], SHADED = n => !CLEAR.includes(n), MC = {};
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
/* The exhibits. Random movements use fixed starting numbers, so every run can be repeated. */
(function () {
  const LAB = window.LAB, K = LAB.kit, T = THREE, { base, group, post, sparks, many, lit, copies } = LAB.tool, T0 = LAB.T0, R = LAB.rigs, { sin, cos, abs, PI, min, max, floor, round, sqrt, hypot, pow, exp } = Math, TAU = 2 * PI, { clamp, smooth, lerp } = K, no = [0, -9, 0];
  const own = (s, set, p) => { const sw = {}; Object.keys(LAB_ASSETS[set].geo[p]).forEach(n => { sw[n] = K.fresh(n); s.own.push(sw[n]); }); const o = K.part(set, p, sw); o.mats = Object.values(sw); return o; }, put = (par, o, p, k = 1, r) => { o.position.set(...p); o.scale.setScalar(k); if (r) o.rotation.set(...r); par.add(o); return o; };
  const M = new T.Matrix4(), Q = new T.Quaternion(), Eu = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3(), mat = (x, y, z, a = 0, b = 0, c = 0, k = 1) => { Eu.set(a, b, c); Q.setFromEuler(Eu); V1.set(x, y, z); V2.setScalar(k); return M.compose(V1, Q, V2); };
  /* small bodies that travel along a line; run(t, how many) */
  const flow = (s, par, set, n, path, k = 1, sp = .22) => { const V = new T.Vector3(), c = new T.CatmullRomCurve3(path.map(p => new T.Vector3(...p))), q = copies(s, par, 'mole', set, n); return (t, on) => { for (let i = 0; i < n; i++) { const z = (t * sp + i / n) % 1; if (i * 7 % n >= on || t <= 0) { q.set(i); continue; } c.getPoint(z, V); q.set(i, mat(V.x, V.y, V.z, t + i, t * .7 + i * 2, 0, k * min(1, min(z, 1 - z) * 9))); } q.done(); }; };

  /* ---------- red blood cell. Lengths in µm; every shape has the same volume ---------- */
  const R0 = 3.91, disc = a => { const r = sin(a), q = r * r; return [R0 * r, .5 * cos(a) * (.81 + 7.83 * q - 4.39 * q * q)]; }, NA = 72;
  const measure = P => { let v = 0, a = 0; for (let i = 0; i < P.length - 1; i++) { const [r, z] = P[i], [r2, z2] = P[i + 1]; v += PI * (r * r + r * r2 + r2 * r2) / 3 * (z - z2); a += PI * (r + r2) * hypot(r2 - r, z2 - z); } return { v, a }; };
  const prof = f => Array.from({ length: NA + 1 }, (_, i) => f(i / NA * PI)), VD = measure(prof(disc)).v, RB = Math.cbrt(VD * 3 / 4 / PI);
  const scaled = P => { const k = Math.cbrt(VD / measure(P).v); return P.map(([r, z]) => [r * k, z * k]); }, shape = s => scaled(prof(a => { const d = disc(a); return [lerp(RB * sin(a), d[0], s), lerp(RB * cos(a), d[1], s)]; }));
  /* sausage of radius q with the same volume, for the narrow vessel */
  const VR = 2.0, saus = q => { const L = (VD - 4 / 3 * PI * q ** 3) / (PI * q * q); return prof(a => { const S = L + PI * q, u = a / PI * S; if (u < PI * q / 2) return [q * sin(u / q), L / 2 + q * cos(u / q)]; if (u < PI * q / 2 + L) return [q, L / 2 - (u - PI * q / 2)]; const w = (u - L) / q; return [q * sin(w), -L / 2 + q * cos(w)]; }); }, NEED = measure(saus(VR)).a;
  LAB.rbc = s => { const a = measure(shape(s)).a; return { area: a, vol: VD, need: NEED, fits: a >= NEED, t90: 5 * measure(shape(1)).a / a }; };
  const NU = .062; /* scene length of 1 µm */
  const blood = (s, par, k = NU) => { const g = lit(new T.SphereGeometry(1, 64, NA)), p = g.attributes.position, m = K.fresh('rbcm'), o = new T.Mesh(g, m), dark = new T.Color(0x5e1020), red = new T.Color(0xe01a24); s.own.push(m); o.castShadow = true; par.add(o); let key; return { o, m, set(P, id) { if (id === key) return; key = id; for (let i = 0; i <= NA; i++) for (let j = 0; j <= 64; j++) { const a = j / 64 * TAU; p.setXYZ(i * 65 + j, -P[i][0] * k * cos(a), P[i][1] * k, P[i][0] * k * sin(a)); } p.needsUpdate = true; g.computeVertexNormals(); }, tone(x) { m.color.lerpColors(dark, red, x); } }; };
  R.blood = (s, X) => {
    const g = group(s, X), A = new T.Group(), B = new T.Group(), Y = .72; g.add(A, B); const c1 = blood(s, A, .098); c1.o.position.set(-.18, Y, .04); post(A, -.18, .20, .04, 1); A.add(K.mesh(new T.TorusGeometry(.12, .010, 12, 60).rotateX(PI / 2), K.material('steel'), [-.18, .21, .04])); const N = 26, ox = copies(s, A, 'mole', 'o2', N), rnd = K.rng(5), dirs = Array.from({ length: N }, (_, i) => { const y = 1 - 2 * (i + .5) / N, a = i * 2.39996, q = sqrt(1 - y * y); return [q * cos(a), y, q * sin(a), rnd()]; });
    /* vessel that becomes narrow; its axis is x */
    const tube = [], WR = 4.7, nk = x => x < -.28 ? 0 : x > .02 ? 1 : smooth((x + .28) / .30), rad = x => lerp(WR, VR * 1.06, nk(x)) * NU; for (let i = 0; i <= 70; i++) { const x = -1.02 + 1.82 * i / 70; tube.push(new T.Vector2(rad(x), x)); } const tg = lit(new T.LatheGeometry(tube, 72).rotateZ(-PI / 2)), tm = K.fresh('glass'); s.own.push(tm); const tb = new T.Mesh(tg, tm); tb.position.y = Y; tb.renderOrder = 6; B.add(tb); post(B, -.80, Y - WR * NU, 0, 1); post(B, .56, Y - VR * NU * 1.1, 0, .8); for (const [x, r] of [[-1.02, WR], [.80, VR * 1.06]]) B.add(K.mesh(new T.TorusGeometry(r * NU, .008, 12, 60).rotateY(PI / 2), K.material('steel'), [x, Y, 0]));
    const c2 = blood(s, B); c2.o.rotation.z = -PI / 2; c2.o.position.y = Y; const pl = many(s, B, lit(new T.SphereGeometry(.008, 10, 8)), K.material('vesic'), 40), pd = Array.from({ length: 40 }, () => [rnd(), rnd() * TAU, sqrt(rnd()) * .8]);
    const r = base({ g, at: { cell: [X - .18, Y + .40, .04], o2: [X - .62, Y + .22, .1], wide: [X - .78, Y + .32, 0], narrow: [X + .30, Y - .14, 0], c2: no }, own: { end: () => T0 + 9, S: (f, t) => 1 - exp(-2.303 * max(0, t - T0) / LAB.rbc(f).t90), hist: f => { const o = []; for (let i = 0; i <= ((r.t || 0) - T0) / .2; i++) o.push(round(100 * r.S(f, T0 + i * .2))); return o; }, draw(t) { r.t = t; const f = r.P.s / 100, u = max(0, t - T0), ox0 = r.P.m === 'oxygen'; A.visible = ox0; B.visible = !ox0; const q = LAB.rbc(f); r.q = q; const P = shape(f);
      if (ox0) { c1.set(P, 's' + f); c1.o.rotation.set(.75, 0, .30 + .10 * sin(t * .7)); const S = r.S(f, t); r.sat = S; c1.tone(S); c1.o.updateMatrix(); const on = round(N * min(1, q.area / 138) * (1 - S * .85)); for (let i = 0; i < N; i++) { const d = dirs[i], z = (u * .55 + d[3]) % 1, l = lerp(.62, .06, z); if ((i * 11) % N >= on || u <= 0) { ox.set(i); continue; } const a = Math.acos(clamp(d[1], -1, 1)), pr = P[round(a / PI * NA)], b = Math.atan2(d[2], d[0]); V1.set(pr[0] * .098 * cos(b), pr[1] * .098, pr[0] * .098 * sin(b)).applyQuaternion(c1.o.quaternion); const h = V1.length(), k = (h + l * .75) / max(h, .05); const vx = V1.x * k, vy = V1.y * k, vz = V1.z * k; ox.set(i, mat(-.18 + vx, Y + vy, .04 + vz, t + i, i, 0, min(1, min(z, 1 - z) * 6))); } ox.done(); }
      else { const x0 = -.72, hold = -.115, fit = q.fits, go = u - .3; let x = x0 + max(0, go) * .20; r.stuck = false; if (!fit) { const lim = hold - .055 * (q.area > 100 ? 0 : 1) - .02; if (x > lim) { x = lim + .012 * sin(u * 9) * exp(-max(0, x - lim) * 1.2); r.stuck = true; } } x = min(x, .62); const z = fit ? smooth((x + .34) / .34) : 0, S = saus(VR * .94), W = P.map((p, i) => [lerp(p[0], S[i][0], z), lerp(p[1], S[i][1], z) + (z > 0 ? sin(PI * z) * .5 * (p[0] / R0) : 0)]); c2.set(z > .001 ? scaled(W) : P, 'v' + f + z.toFixed(3)); c2.o.position.x = x; c2.o.position.y = Y; c2.tone(.9); r.through = fit && x >= .3; r.at.c2 = [X + x, Y + (z > .5 ? .13 : .27), .1]; for (let i = 0; i < 40; i++) { const d = pd[i], sp = r.stuck ? .25 : 1, w = (d[0] + u * .11 * sp + (r.stuck ? 0 : 0)) % 1, xx = -1.0 + 1.78 * w, q = rad(xx) * d[2]; pl.put(i, xx, Y + q * cos(d[1]), q * sin(d[1])); } pl.done(); } } } }); return r;
  };

  /* ---------- nerve cell ---------- */
  const nerveCell = (s, par, cover, sm = 1) => { const G = new T.Group(); par.add(G); ['soma', 'axon', 'ends', 'snuc'].forEach(n => { const q = K.part('nerve', n); if (n[0] === 's') { q.scale.setScalar(sm); q.position.x = .19 * (1 - sm); } G.add(q); }); const nd = 5, xs = Array.from({ length: nd }, (_, i) => .305 + .235 * i); if (cover) xs.forEach(x => { const q = K.part('nerve', 'sheath'); q.position.x = x; G.add(q); }); const hm = new T.MeshBasicMaterial({ color: 0xffd21a, toneMapped: false, transparent: true, opacity: .95 }), hg = new T.MeshBasicMaterial({ color: 0xffb400, toneMapped: false, transparent: true, opacity: .34, depthWrite: false }), h = new T.Mesh(new T.SphereGeometry(1, 24, 18), hm), h2 = new T.Mesh(new T.SphereGeometry(1, 24, 18), hg); h2.renderOrder = 8; s.own.push(hm, hg); G.add(h, h2); const X0 = .12, X1 = 1.55;
    return { G, h, X0, X1, /* place u 0..1 of the signal; with a cover it jumps from gap to gap */ pulse(u, on = true) { const v = on && u > 0 && u < 1; h.visible = h2.visible = v; if (!v) return 0; let x = lerp(X0, X1, u); if (cover) { const g = [X0, .1875, ...xs.slice(0, -1).map(q => q + .1175), xs[nd - 1] + .1175, X1], n = g.length - 1, i = min(n - 1, floor(u * n)), f = u * n - i; x = lerp(g[i], g[i + 1], smooth(clamp((f - .45) / .55, 0, 1))); } const y = x > 1.42 ? 0 : 0; h.position.set(x, y, 0); h2.position.copy(h.position); h.scale.set(.030, .030, .030); h2.scale.set(.062, .062, .062); return x; } }; };
  const muscleBit = (s, par) => { const G = new T.Group(); par.add(G); G.add(K.part('muscle', 'fib'), K.part('muscle', 'threads'), K.part('muscle', 'mnuc')); return { G, pull(k, S = 1) { G.scale.set(S * (1 - .30 * k), S / sqrt(1 - .30 * k), S / sqrt(1 - .30 * k)); } }; };
  LAB.WAY = { face: ['To the face', .1], hand: ['To the hand', 1], toe: ['To the toes', 1.5] }; LAB.SPEED = [100, 1];
  R.nerve = (s, X) => {
    const g = group(s, X), N = [[1.02, true], [.50, false]].map(([y, c]) => { const n = nerveCell(s, g, c, .72); n.G.position.set(-1.02, y, .04); n.G.scale.setScalar(.92); n.y = y; const m = muscleBit(s, g); m.G.position.set(.585, y, .04); m.G.rotation.y = -.25; n.m = m; post(g, -.97, y - .09, .04, .8); post(g, .24, y - .02, .04, .6); return n; });
    const r = base({ g, at: { a: [X - .30, 1.10, .08], b: [X - .30, .55, .08], ma: [X + .57, .98, .1], mb: [X + .57, .46, .1], gap: [X - 1.02 + .4225 * .92, .99, .1], den: [X - 1.16, 1.22, 0] }, own: { d: () => LAB.WAY[r.P.d][1], time: i => r.d() / LAB.SPEED[i], rate: () => r.P.v === 'slow' ? .01 : 1, end: () => T0 + (r.P.v === 'slow' ? 5 : r.d() + 1.2), clock: t => max(0, t - T0) * r.rate(), draw(t) { const c = r.clock(t); r.u = N.map((n, i) => { const u = c / r.time(i); n.pulse(u, t > T0); const a = max(0, c - r.time(i)) / r.rate(), k = u >= 1 ? smooth(a / .25) * (1 - .35 * smooth((a - .8) / .6)) : 0; n.m.pull(k, .27); return min(1, u); }); } } }); return r;
  };

  /* ---------- root hair ---------- */
  const box = (a, b, c, n) => { const g = new T.SphereGeometry(1, 60, 40), p = g.attributes.position; lit(g); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), l = pow(pow(abs(x), n) + pow(abs(y), n) + pow(abs(z), n), -1 / n); p.setXYZ(i, x * l * a, y * l * b, z * l * c); } g.computeVertexNormals(); return g; };
  LAB.root = L => { const f = 2000, h = PI * 16 * L; return { area: (f + h) / 1e6, times: (f + h) / f }; };
  const rootCell = (s, par) => { const G = new T.Group(); par.add(G); const mw = K.fresh('wallg'), mc = K.fresh('pcellg'), mk = K.fresh('wallg'); mw.color.setHex(0xd8c48a); mc.color.setHex(0xe6d59c); mk.color.setHex(0xcdb77a); s.own.push(mw, mc, mk); const bx = new T.Mesh(box(.20, .15, .17, 8), mw), bi = new T.Mesh(box(.185, .135, .155, 7), mc); bi.renderOrder = 5; bx.renderOrder = 6; G.add(bx, bi); for (const y of [-.305, .305]) for (const x of [0]) { const q = new T.Mesh(box(.20, .148, .17, 8), mk), v = new T.Mesh(box(.13, .09, .10, 4), K.material('vac')); q.position.set(x, y, 0); v.position.copy(q.position); q.renderOrder = 6; v.renderOrder = 5; G.add(q, v); const nu = K.part('cell', 'nucleolus'); nu.scale.setScalar(.55); nu.position.set(.10, y - .06, .08); G.add(nu); } const va = new T.Mesh(box(.12, .085, .10, 4), K.material('vac')); va.position.x = -.03; va.renderOrder = 5; G.add(va);
    const nu = K.part('cell', 'nucleolus'); nu.scale.setScalar(.55); G.add(nu); const hg = lit(new T.CylinderGeometry(1, 1, 1, 28, 60, true)), hp = hg.attributes.position, ht = new T.Mesh(hg, mw), h2 = new T.Mesh(hg, mc); ht.frustumCulled = h2.frustumCulled = false; h2.scale.set(1, .80, .80); ht.renderOrder = 6; h2.renderOrder = 5; G.add(ht, h2); const cy = x => .020 * sin(x * 7) * smooth(x / .3); let key = -1; const len = L => { if (L === key) return; key = L; for (let i = 0; i <= 60; i++) { const u = i / 60, cap = .05, x = L * u, d = L - x, rr = L < .02 ? 0 : .042 * (d < cap ? sqrt(max(0, 1 - (1 - d / cap) ** 2)) : 1) * (1 + .55 * exp(-x / .03)); for (let j = 0; j <= 28; j++) { const a = j / 28 * TAU; hp.setXYZ(i * 29 + j, .185 + x, cy(x) + rr * cos(a), rr * sin(a)); } } hp.needsUpdate = true; hg.computeVertexNormals(); ht.visible = h2.visible = L > .02; };
    return { G, cy, len, set(L) { len(L); const n = L > .35 ? .5 * L : .02; nu.position.set(.185 + n - (L > .35 ? .03 : .10), L > .35 ? cy(n) - .005 : -.07, L > .35 ? 0 : .08); } }; };
  const grains = (s, par, x0, x1, y0, y1, keep, n, seed) => { const rnd = K.rng(seed), P = [], Lk = [0, 1, 2, 3].map(k => copies(s, par, 'root', 'grain' + k, n)); Lk.forEach(q => q.L.forEach(m => { m.o.castShadow = m.o.receiveShadow = true; })); for (let i = 0; i < 6000 && P.length < n; i++) { const k = .55 + .75 * rnd(), x = lerp(x0, x1, rnd()), y = lerp(y0, y1, rnd()), z = lerp(-.20, .10, rnd()), rr = .062 * k; if (abs(y - keep(x)) < rr + .055 && z > -.10 - rr) continue; if (P.some(p => hypot(p[0] - x, p[1] - y, p[2] - z) < p[3] + rr)) continue; P.push([x, y, z, rr, k]); } const used = [0, 0, 0, 0]; P.forEach((p, i) => { const q = i % 4; Lk[q].set(used[q]++, mat(p[0], p[1], p[2], rnd() * 6, rnd() * 6, rnd() * 6, p[4])); }); Lk.forEach(q => q.done()); return P; };
  const HL = 1.02; /* scene length of a hair of 1 mm */
  R.root = (s, X) => {
    const g = group(s, X), Y = .70, C = rootCell(s, g); C.G.position.set(-.86, Y, .04); post(g, -.86, Y - .455, .04, 1); const tray = K.mesh(new T.BoxGeometry(1.36, .022, .42), K.material('white'), [.05, .205, -.03]); tray.geometry.computeVertexNormals(); lit(tray.geometry); g.add(tray); post(g, -.40, .20, -.03, .9); post(g, .50, .20, -.03, .9); const gl = K.mesh(new T.BoxGeometry(1.36, .92, .42), K.material('clear'), [.05, .675, -.03], false); gl.renderOrder = 8; g.add(gl); const Gs = grains(s, g, -.57, .66, .28, 1.07, x => Y + C.cy(max(0, x + .675)), 150, 4);
    const NW = 46, wm = new T.MeshStandardMaterial({ color: 0x1668e8, roughness: .2, emissive: 0x0a3a9a, emissiveIntensity: .4 }), W = many(s, g, lit(new T.SphereGeometry(.0125, 12, 9)), wm, NW), film = many(s, g, lit(new T.SphereGeometry(.0085, 10, 8)), wm, 150), rnd = K.rng(3); s.own.push(wm); const J = Array.from({ length: NW }, () => [rnd(), rnd(), rnd() * TAU, rnd()]); Gs.forEach((p, i) => { const a = i * 2.4; film.put(i, p[0] + p[3] * cos(a) * .95, p[1] + p[3] * sin(a) * .95, p[2] + p[3] * .5); }); film.done(); let from = 0, now = 0;
    const r = base({ g, at: { cell: [X - .86, Y + .47, .04], hair: no, soil: [X + .12, 1.12, .1], nuc: no, tip: no }, own: { init() { from = now; }, end: () => T0 + 8, L: () => r.P.l / 1000, hist: L => { const q = LAB.root(L).times, o = []; for (let i = 0; i <= ((r.t || 0) - T0 - 1) / .25; i++) o.push(round(q * i * .25)); return o; }, draw(t) { r.t = t; const u = max(0, t - T0), L = r.L(); now = lerp(from, L, smooth(t / 1.4)); C.set(now * HL); const q = LAB.root(now * 1000).times; r.took = round(LAB.root(r.P.l).times * max(0, u - 1)); const on = u > .6 ? clamp(round(2 + (NW - 2) * (q - 1) / 25), 2, NW) : 0; for (let i = 0; i < NW; i++) { const [a, b, c, d] = J[i], z = (u * .20 + d) % 1; if (i >= on) { W.set(i); continue; } const h = now > .05 && i > 1 ? .185 + (.04 + .94 * a) * now * HL : .19, e = z < .45 ? 1 - z / .45 : 0, y0 = h > .2 ? C.cy(h - .185) : (b - .5) * .2, x = z < .45 ? h : lerp(h, -.05, (z - .45) / .55), y = z < .45 ? y0 + (.035 + .16 * e) * cos(c) : lerp(h > .2 ? C.cy(max(0, x - .185)) : y0, 0, 0) + .014 * cos(c), zz = z < .45 ? (.035 + .16 * e) * abs(sin(c)) : .014 * sin(c); W.put(i, -.86 + x, Y + y, .04 + zz, min(1, min(z, 1 - z) * 10)); } W.done(); const k = -.86 + .185 + now * HL; r.at.hair = [X + (-.675 + k) / 2, Y + .04, .1]; r.at.tip = [X + k, Y - .03, .08]; r.now = now; } } }); return r;
  };

  /* ---------- leaf pore with two guard cells ---------- */
  const pore = (s, par, S = 1) => { const G = new T.Group(); G.scale.setScalar(S); par.add(G); G.add(K.part('leafsk', 'skin'), K.part('leafsk', 'under')); const nl = 56, nr = 26, L0 = .285, side = [-1, 1].map(sd => { const g = lit(new T.CylinderGeometry(1, 1, 1, nr, nl, true)), m = K.fresh('guard'), o = new T.Mesh(g, m); s.own.push(m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; G.add(o); const rings = many(s, G, lit(new T.TorusGeometry(1, .035, 8, 40)), K.material('lhead'), 7); return { sd, g, p: g.attributes.position, m, rings }; }), cg = many(s, G, lit(new T.SphereGeometry(1, 14, 10)), K.material('chloro'), 16), eg = lit(new T.CylinderGeometry(1, 1, 1, 72, 7, true)), ep = eg.attributes.position, em = K.fresh('lskin'), eo = new T.Mesh(eg, em); em.side = T.DoubleSide; em.color.setHex(0x6aa83c); s.own.push(em); eo.receiveShadow = true; eo.frustumCulled = false; G.add(eo); let key = '';
    return { G, set(v, hoops, t = 0) { const rr = hoops ? lerp(.056, .070, v) : lerp(.056, .104, v), w = hoops ? .110 * v : 0, flat = hoops ? 1 : lerp(1, 1.05, v), k = [v, hoops].join(); const line = (sd, z) => { const u = z / L0, c = cos(u * PI / 2), e = sqrt(max(0, 1 - pow(abs(u), 4))), q = rr * (.42 + .58 * e); return [sd * (q * .97 + w * pow(max(0, c), .9)), .012, z, q]; }; if (k !== key) { key = k; side.forEach(o => { for (let i = 0; i <= nl; i++) { const f = i / nl * 2 - 1, z = f * L0 * 1.0, a = line(o.sd, z), b = line(o.sd, min(L0, z + .002)), c = line(o.sd, max(-L0, z - .002)), dx = b[0] - c[0], dz = b[2] - c[2], l = hypot(dx, dz) || 1, nx = dz / l, nz = -dx / l, end = min(1, sqrt(max(0, 1 - pow(abs(f), 14)))), q = a[3] * end; for (let j = 0; j <= nr; j++) { const h = -j / nr * TAU; o.p.setXYZ(i * (nr + 1) + j, a[0] + nx * q * cos(h), a[1] + q * sin(h) * .92 * flat, a[2] + nz * q * cos(h)); } } o.p.needsUpdate = true; o.g.computeVertexNormals(); });
          /* soft skin between the guard cells and the firm leaf skin, so that gas passes only through the pore */
          for (let j = 0; j <= 72; j++) { const a = j / 72 * TAU, sd = cos(a) >= 0 ? 1 : -1, zi = L0 * .97 * sin(a), l = line(sd, zi), xi = (abs(l[0]) + l[3] * .55) * smooth(min(1, abs(cos(a)) * 4)) * sd, xo = .325 * cos(a), zo = .415 * sin(a); for (let i = 0; i <= 7; i++) { const f = i / 7; ep.setXYZ(i * 73 + j, lerp(xi, xo, f), lerp(.020, -.022, smooth(f)) + .016 * sin(PI * f), lerp(zi, zo, f)); } } ep.needsUpdate = true; eg.computeVertexNormals(); }
        side.forEach((o, n) => { for (let i = 0; i < 7; i++) { if (!hoops) { o.rings.set(i); continue; } const z = (i - 3) / 3 * L0 * .74, a = line(o.sd, z), b = line(o.sd, z + .002), c = line(o.sd, z - .002), an = Math.atan2(b[0] - c[0], b[2] - c[2]); Eu.set(0, an, 0); Q.setFromEuler(Eu); V1.set(a[0], a[1], a[2]); V2.set(a[3] * 1.0, a[3] * .925, a[3]); o.rings.o.setMatrixAt(i, M.compose(V1, Q, V2)); } o.rings.done(); for (let i = 0; i < 8; i++) { const z = ((i * .37 + .1) % 1 * 2 - 1) * L0 * .72, a = line(o.sd, z), h = PI / 2 + ((i % 3) - 1) * .5; Eu.set(0, i, 0); Q.setFromEuler(Eu); V1.set(a[0] + a[3] * cos(h) * .92, a[1] + a[3] * sin(h) * .87, z); V2.set(.017, .009, .012); cg.o.setMatrixAt(n * 8 + i, M.compose(V1, Q, V2)); } }); cg.done(); return 2 * w; } }; };
  R.pores = (s, X) => {
    const g = group(s, X), B = new T.Group(); B.position.set(-.14, .62, .04); B.rotation.x = .72; g.add(B); const p = pore(s, B, .98); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + PI / 2; post(g, -.14 + .42 * cos(a), i ? .74 : .22, .04 + .42 * sin(a) * .8, .8); }
    const F = [flow(s, B, 'co2', 8, [[-.42, .80, -.10], [-.20, .46, -.05], [-.03, .14, 0], [0, -.03, 0]], .95), flow(s, B, 'o2', 6, [[.02, -.03, .06], [.05, .16, .07], [.24, .50, .10], [.44, .82, .06]], .95)], wm = new T.MeshStandardMaterial({ color: 0x1668e8, roughness: .25, emissive: 0x0a3a9a, emissiveIntensity: .35 }), W = many(s, B, lit(new T.SphereGeometry(.0125, 12, 9)), wm, 22), inn = many(s, B, lit(new T.SphereGeometry(.0125, 12, 9)), wm, 16); s.own.push(wm); let from = 0, now = 0, h0 = true;
    const r = base({ g, at: { ga: no, pore: no, skin: no, co: no, wa: no, ox: no }, own: { init() { from = h0 === (r.P.h === 'yes') ? now : 0; h0 = r.P.h === 'yes'; }, end: () => T0 + 6, draw(t) { const u = max(0, t - T0), G = r.P.w / 100; now = lerp(from, G, smooth((t - .3) / 2.2)); r.v = now; const op = p.set(now, r.P.h === 'yes'); r.w = op / .22 * 8; const o = r.w / 8; F[0](u, round(8 * o)); F[1](u, round(6 * o)); for (let i = 0; i < 22; i++) { const z = (t * .20 + i / 22) % 1; i * 7 % 22 < round(22 * o) && u > 0 ? W.put(i, .05 * sin(i * 3) * (1 + 6 * z), -.03 + .85 * z, .09 * cos(i * 5) * (1 + 3 * z), min(1, min(z, 1 - z) * 8)) : W.set(i); } W.done(); const mv = G - from, f = clamp(abs(mv) * 4, 0, 1) * (1 - smooth((t - 2.3) / .5)); for (let i = 0; i < 16; i++) { const z = (t * .7 + i / 16) % 1, q = mv > 0 ? 1 - z : z, sd = i % 2 ? 1 : -1; inn.put(i, sd * (.12 + .26 * q), .06 + .05 * q, (i / 16 - .5) * .5, f * min(1, min(z, 1 - z) * 8)); } inn.done(); B.updateWorldMatrix(true, false); const w = (x, y, z) => { V1.set(x, y, z).applyMatrix4(B.matrixWorld); return [V1.x, V1.y, V1.z]; }; r.at.ga = w(-.12 - .12 * now, .08, .20); r.at.pore = w(0, .02, .16); r.at.skin = w(.55, .02, .25); r.at.co = w(-.42, .72, -.10); r.at.ox = w(.44, .72, .06); r.at.wa = w(.02, .82, 0); } } }); return r;
  };

  /* ---------- airway cells with moving hairs ---------- */
  const airway = (s, par) => { const G = new T.Group(); par.add(G); const nc = 5, hs = []; for (let i = 0; i < nc; i++) { const c = K.part('cilia', 'col'); c.position.x = (i - 2) * .405; G.add(c); const q = K.part('cell', 'nucleolus'); q.position.set((i - 2) * .405, .17 + .03 * (i % 2), 0); q.scale.setScalar(1.7); G.add(q); for (let a = 0; a < 7; a++) for (let b = 0; b < 5; b++) hs.push([(i - 2) * .405 + (a - 3) * .050, (b - 2) * .054]); } const hr = copies(s, G, 'cilia', 'hair', hs.length), D = Array.from({ length: 5 }, () => { const d = K.part('cilia', 'dust'); G.add(d); return d; }), mu = new T.Mesh(box(1.02, .040, .165, 8), K.material('water')); mu.position.y = .775; mu.renderOrder = 5; G.add(mu); return { G, draw(t, run = 1) { hs.forEach(([x, z], i) => { const f = t * 7 * run - x * 7, a = .50 * sin(f) + .16 * sin(2 * f + .6); hr.set(i, mat(x, .618, z, .10 * cos(f), 0, -a)); }); hr.done(); D.forEach((d, i) => { const x = ((t * .16 * run + i * .41) % 2.05) - 1.02, e = min(1, (1.02 - abs(x)) * 8); d.position.set(x, .800, .11 * sin(i * 2.6)); d.rotation.set(t * .3 * run + i, i, 0); d.scale.setScalar(max(.01, e) * (.75 + .1 * (i % 3))); }); } }; };

  /* ---------- 1 · gallery ---------- */
  R.shapes = (s, X) => {
    const g = group(s, X), O = Array.from({ length: 6 }, () => { const q = new T.Group(); g.add(q); return q; }); const RB3 = [[-.52, .62, .10, .7], [-.02, .84, -.08, 1.0], [.34, .56, .12, .6]].map(([x, y, z, k]) => { const b = blood(s, O[0], .075); b.set(shape(1), 'd'); b.tone(.95); return { b, x, y, z, k }; });
    const n = nerveCell(s, O[1], true); n.G.position.set(-.86, .76, .04); post(O[1], -.86, .67, .04, .9); post(O[1], .32, .74, .04, .7); const m = muscleBit(s, O[2]); m.G.position.set(-.14, .72, .04); m.G.rotation.set(0, -.55, 0); post(O[2], -.40, .60, -.12, .9); post(O[2], .14, .60, .21, .9);
    const c = rootCell(s, O[3]); c.G.position.set(-.80, .74, .04); post(O[3], -.80, .28, .04, 1); grains(s, O[3], -.45, .42, .36, 1.12, x => .74 + c.cy(max(0, x + .615)), 60, 9); const B = new T.Group(); B.position.set(-.14, .64, .04); B.rotation.x = .72; O[4].add(B); const p = pore(s, B, .95); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + PI / 2; post(O[4], -.14 + .38 * cos(a), i ? .74 : .28, .04 + .30 * sin(a), .8); } const a = airway(s, O[5]); a.G.position.set(-.16, .22, .04); a.G.scale.setScalar(.86); const bs = K.mesh(new T.BoxGeometry(1.80, .03, .34), K.material('white'), [-.16, .205, .04]); lit(bs.geometry); O[5].add(bs); for (const x of [-.8, .48]) post(O[5], x, .20, .04, .9);
    const r = base({ g, at: { f: no, f2: no }, own: { end: () => T0 + 6, draw(t) { const k = r.P.k, u = max(0, t - T0); O.forEach((q, i) => { q.visible = i === k; }); const w = p => { V1.set(...p).applyMatrix4(B.matrixWorld); return [V1.x, V1.y, V1.z]; };
      if (k === 0) { RB3.forEach((q, i) => { q.b.o.position.set(q.x + .02 * sin(t + i), q.y + .02 * cos(t * .8 + i), q.z); q.b.o.rotation.set(q.k + .25 * sin(t * .7 + i), 0, t * .35 * (i % 2 ? 1 : -1) + i); }); r.at.f = [X - .02, .88, .06]; r.at.f2 = no; } if (k === 1) { n.pulse((u * .45) % 1.2, u > 0); r.at.f = [X - .86 + .775, .84, .06]; r.at.f2 = [X - .86 - .14, .96, .04]; } if (k === 2) { m.pull(.5 - .5 * cos(u * 2.1), 1.05); r.at.f = [X + .22, .84, .30]; r.at.f2 = [X - .40, .88, -.10]; } if (k === 3) { c.set(.92 * smooth(t / 1.6)); r.at.f = [X - .15, .80, .08]; r.at.f2 = no; } if (k === 4) { p.set(.5 - .5 * cos(u * 1.05), true); B.updateWorldMatrix(true, false); r.at.f = w([-.17, .08, .18]); r.at.f2 = w([0, .02, 0]); } if (k === 5) { a.draw(t); r.at.f = [X - .16, .90, .16]; r.at.f2 = [X + .40, .94, .16]; } } } }); r.airway = a; return r;
  };
})();
/* ===== tabs ===== */
(function () {
  const LAB = window.LAB, F = LAB.fmt, vec = f => v => v.set(...f()), T0 = LAB.T0, C = LAB.C, { min, max, round, abs } = Math, F1 = x => (Math.round(x * 10) / 10).toFixed(1), OK = '#7fe0a0', D = [1.20, -.98, -.36], no = [0, -9, 0];
  const manual = () => LAB.app.mode === 'manual', opt = (v, label) => ({ v, label }), wipe = o => { for (const k in o) delete o[k]; }, last = (got, n, none) => { const q = Object.values(got).slice(-n); return q.length ? q : [none]; }, eq = s => s.done ? 'equation rest' : 'equation';

  /* ---------- 1 ---------- */
  const SH = [
    ['Red blood cell', 'flat disc with a dent', 'soft, no nucleus', 'carries oxygen', 'The disc has a large surface for its size, so oxygen gets in and out quickly. Without a nucleus there is more room for the red substance that holds oxygen.', 'Dent on both sides', ''],
    ['Nerve cell', 'very long and thin', 'branches and cover', 'carries signals', 'The long fibre reaches from one part of the body to another. The branches collect and pass on signals. The fatty cover makes them fast.', 'Fatty cover', 'Branches'],
    ['Muscle fibre', 'long cylinder', 'threads that slide', 'pulls and moves', 'It is full of long threads. They slide between each other, so the whole fibre becomes shorter and pulls.', 'Threads inside', 'Many nuclei'],
    ['Root hair cell', 'box with a long tube', 'very large surface', 'takes up water', 'The hair grows between the grains of soil. It gives the cell a much larger surface that touches water.', 'Long root hair', ''],
    ['Guard cells', 'two curved sausages', 'bend when full', 'open and close a pore', 'Full of water they bend apart and a pore opens in the leaf. When they lose water, the pore closes.', 'Guard cell', 'Pore'],
    ['Airway cells', 'columns with hairs', 'tiny moving hairs', 'sweep out dust', 'Hundreds of tiny hairs on each cell beat like oars. They move slime with trapped dust up and out of the airways.', 'Tiny hairs', 'Dust in slime']];
  LAB.tabs.push({
    nav: 'Shape fits the job', title: 'Six cells, six jobs', startLabel: 'Watch it work', again: 'Watch again', hold: 1.4,
    explain: 'Most cells have a nucleus, a membrane and cytoplasm, but they can look very different. Choose a cell, watch it work and find the special feature that helps it.',
    params: [{ key: 'k', type: 'choice', label: 'Cell', def: 0, options: SH.map((q, i) => opt(i, q[0])) }],
    reads: [{ k: 'n', label: 'Cell', c: 'amber' }, { k: 's', label: 'Shape', c: 'cyan' }, { k: 'f', label: 'Special feature', c: 'net' }, { k: 'j', label: 'Job', c: 'teal' }],
    steps: ['Choose a cell and turn it around. Describe its shape in your own words.', 'Watch it work. Which feature helps it most?', 'Which of these cells have a very large surface? Why do they need it?', 'Which cells can move or change their shape?', 'Predict: what would go wrong if a nerve cell were as short as a blood cell?'],
    remember: ['Structure means how something is built. Function means what it does.', 'The shape and the parts of a cell fit its function.', 'Cells with different shapes and jobs work together in one body.'],
    auto: SH.map((q, i) => ({ set: { k: i }, say: `${q[0]}: ${q[1]}. It ${q[3]}.`.replace('cells: two curved sausages. It open and close', 'cells: two curved sausages. They open and close').replace('hairs. It sweep', 'hairs. They sweep') })),
    note: 'Every cell has its own scale. In life a blood cell is about 0.008 mm wide, while a nerve fibre can be about 1 m long. The nerve cell is drawn far too short. Movements are slowed down or sped up. Colours help to see the parts.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.shapes(s, 0), mon = s.display(...D), q = () => SH[s.P.k];
      Object.assign(s, { cam: { target: [.10, .68, 0], dir: [.02, .30, 1], w: 3.05, h: 1.68, wNarrow: 2.2, tNarrow: [-.12, .68, 0] }, manual() { s.reset(); }, targets: () => [r.g], onParam: () => 'play',
        sync() { r.draw(s.t); LAB.board(mon, 'k' + s.P.k, { title: q()[0], rows: [['Shape', q()[1], C.K], ['Special', q()[2], C.E], ['Job', q()[3], C.P]], foot: 'shape fits the job', big: 34, px: 38 }); },
        read: () => ({ r: { n: q()[0], s: q()[1], f: q()[2], j: q()[3] }, verdict: [eq(s), q()[0] + ': ' + q()[3], q()[4]] }),
        labels: [{ cls: 'gold', pr: 8, text: () => q()[5], at: vec(() => r.at.f), lift: 16 }, { cls: 'cyan', pr: 7, text: () => q()[6], at: vec(() => r.at.f2), lift: 12 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 2 ---------- */
  const nameS = v => v < 13 ? 'ball' : v < 38 ? 'nearly a ball' : v < 63 ? 'thick disc' : v < 88 ? 'flat disc' : 'disc with a dent', squ = s => s.P.m === 'squeeze';
  LAB.tabs.push({
    nav: 'Red blood cell', title: 'Why is it a disc and not a ball?', startLabel: 'Start the test', again: 'Test again', hold: 1.8, table: true, tableTitle: 'Your tests',
    explain: 'Change the shape of a blood cell from a ball to a disc. The amount inside stays the same. Then test how fast it fills with oxygen and whether it fits through a narrow blood vessel.',
    params: [{ key: 's', type: 'range', label: 'Shape, from ball to disc', min: 0, max: 100, step: 25, fmt: nameS, def: 100 }, { key: 'm', type: 'choice', label: 'Test', def: 'oxygen', options: [opt('oxygen', 'Take up oxygen'), opt('squeeze', 'Squeeze through')] }],
    reads: [{ k: 'a', label: 'Surface', c: 'cyan' }, { k: 'v', label: 'Volume' }, { k: 'o', label: 'Filled with oxygen', c: 'amber' }, { k: 'f', label: 'Narrow vessel', c: 'teal' }],
    steps: ['Look at the surface while you change the shape. Does the volume change?', 'Test the ball and the disc with oxygen. Which curve rises faster?', 'Now send both through the narrow vessel. What happens?', 'Find the shape closest to a ball that still gets through.', 'Explain: why must a cell have “spare” surface to be able to squeeze?'],
    remember: ['A disc has more surface than a ball with the same volume.', 'More surface means faster exchange of oxygen.', 'With spare membrane and no nucleus, a red blood cell can fold and pass through vessels narrower than itself.'],
    auto: [{ set: { s: 0, m: 'oxygen' }, say: 'A ball has the smallest surface. Oxygen enters more slowly.' }, { set: { s: 100, m: 'oxygen' }, say: 'The disc has about one third more surface and fills faster.' }, { set: { s: 0, m: 'squeeze' }, say: 'The ball gets stuck in the narrow vessel.' }, { set: { s: 100, m: 'squeeze' }, say: 'The disc folds and slips through.' }],
    note: 'The surfaces are calculated from the average shape of a human red blood cell. For the oxygen test the lab assumes that the speed depends only on the surface; the time is slowed down. A membrane can bend but hardly stretch, and this decides whether the cell fits. The narrow vessel is 4 thousandths of a millimetre wide. Real cells often fold like a parachute. Oxygen is not to scale.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.blood(s, 0), mon = s.display(...D), got = {}, q = () => LAB.rbc(s.P.s / 100), A = () => round(q().area), sat = () => round(100 * (r.sat || 0)), st = () => r.through ? 'passed' : r.stuck ? 'stuck' : 'on its way';
      Object.assign(s, { cam: { target: [.10, .68, 0], dir: [.02, .22, 1], w: 3.05, h: 1.62, wNarrow: 2.2, tNarrow: [-.12, .68, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (!manual()) return; const o = got['s' + s.P.s] = got['s' + s.P.s] || [nameS(s.P.s), String(A()), '–', '–']; if (squ(s)) o[3] = q().fits ? 'passed' : 'stuck'; else o[2] = F1(q().t90) + ' s'; },
        sync() { r.draw(s.t); if (squ(s)) LAB.board(mon, s.P.s + st(), { title: 'Narrow blood vessel', rows: [['Surface it has', A() + ' µm²', C.K], ['Surface it needs', round(q().need) + ' µm²', C.E], ['Result', st().toUpperCase(), r.through ? OK : r.stuck ? C.H : C.M]], foot: q().fits ? 'enough spare membrane' : 'too little membrane', px: 38 }); else { const a = r.hist(0), b = r.hist(s.P.s / 100); LAB.curves(mon, s.P.s + '|' + a.length, { title: 'Filled with oxygen, in %', max: 100, n: 46, lines: s.P.s ? [[b.length ? b : [0], C.H, 'this'], [a.length ? a : [0], C.K, 'ball']] : [[a.length ? a : [0], C.K, 'ball']], foot: 'surface ' + A() + ' µm²' }); } },
        read: () => ({ r: { a: A() + ' µm²', v: round(q().vol) + ' µm³, always', o: squ(s) ? 'see the other test' : sat() + ' %', f: squ(s) ? st() : 'see the other test' }, table: { head: ['Shape', { t: 'Surface', c: 'cyan' }, { t: '90 % full', c: 'amber' }, { t: 'Vessel', c: 'teal' }], rows: last(got, 5, ['–', '–', '–', '–']) }, verdict: squ(s) ? r.through ? [eq(s), 'It slips through', 'Its membrane is large enough to fold into a narrow shape with the same volume.'] : r.stuck ? [eq(s), 'It gets stuck', `To fit through, it needs about ${round(q().need)} µm² of membrane. It has only ${A()} µm², and a membrane hardly stretches.`] : ['equation', 'Will it fit?', 'The cell drifts towards the narrow part.'] : [eq(s), `Surface: ${A()} µm²`, s.P.s === 0 ? 'A ball has the smallest surface of all shapes with this volume.' : `That is ${round(100 * (q().area / LAB.rbc(0).area - 1))} % more than the ball. Oxygen enters faster.`] }),
        labels: [{ cls: 'amber', pr: 8, text: () => squ(s) ? '' : 'Blood cell: ' + nameS(s.P.s), at: vec(() => r.at.cell), lift: 18 }, { cls: 'cyan', pr: 6, text: () => squ(s) ? '' : 'Oxygen', at: vec(() => r.at.o2), lift: 8 }, { cls: 'net', pr: 5, text: () => squ(s) ? 'Wide vessel' : '', at: vec(() => r.at.wide), lift: 14 }, { cls: 'teal', pr: 6, text: () => squ(s) ? 'Narrow vessel' : '', at: vec(() => r.at.narrow), lift: -16 }, { cls: 'amber', pr: 8, text: () => squ(s) ? r.stuck ? 'Stuck' : r.through ? 'Through' : s.t > 2.6 && q().fits ? 'It folds' : nameS(s.P.s) : '', at: vec(() => r.at.c2), lift: 14 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  const ms = x => x >= 1 ? F1(x) + ' s' : round(x * 1000) + ' ms', WAY = LAB.WAY;
  LAB.tabs.push({
    nav: 'Nerve cell', title: 'How does a signal travel so fast?', startLabel: 'Send the signal', again: 'Send again', hold: 1.8, table: true, tableTitle: 'Your measurements',
    explain: 'Two nerve cells send a signal to a muscle at the same moment. The upper fibre has a fatty cover with small gaps. The lower fibre is bare. Which muscle pulls first?',
    params: [{ key: 'd', type: 'choice', label: 'Way of the signal', def: 'hand', options: Object.keys(WAY).map(k => opt(k, WAY[k][0])) }, { key: 'v', type: 'choice', label: 'Speed of the film', def: 'real', options: [opt('real', 'Real time'), opt('slow', '100 times slower')] }],
    reads: [{ k: 'd', label: 'Length of the way', c: 'cyan' }, { k: 'a', label: 'With cover', c: 'amber' }, { k: 'b', label: 'Without cover', c: 'net' }, { k: 'c', label: 'Clock', c: 'teal' }],
    steps: ['Predict: which signal arrives first?', 'Send the signal in real time. Can you still see the upper one move?', 'Now watch it 100 times slower. What does the signal do at the gaps?', 'Compare the ways to the face, the hand and the toes.', 'You step on something sharp. Why is a cover on the nerve fibre useful?'],
    remember: ['A nerve cell is long, so one cell can carry a signal over a long way.', 'The fatty cover works like the plastic around a wire. The signal jumps from gap to gap.', 'Fibres with a cover can be about 100 times faster than bare ones.'],
    auto: [{ set: { d: 'hand', v: 'real' }, say: 'Real time: the upper signal arrives at once, the lower one needs a whole second.' }, { set: { d: 'hand', v: 'slow' }, say: 'Slowed down: the signal jumps from gap to gap.' }, { set: { d: 'toe', v: 'real' }, say: 'To the toes: without a cover the way takes 1.5 seconds.' }],
    note: 'The lab uses 100 metres per second with a cover and 1 metre per second without. Real fibres differ: from about 0.5 to 10 without and up to about 150 with a cover; thick fibres are faster. The fibre is drawn far too short and with only 5 pieces of cover instead of many hundreds. The nerves that really move our muscles all have a cover. The yellow ball stands for an electrical signal.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.nerve(s, 0), mon = s.display(1.29, -.98, -.36), got = {}, ck = () => r.clock(s.t), show = i => ck() >= r.time(i) ? ms(r.time(i)) : 'on its way', slow = () => s.P.v === 'slow';
      Object.assign(s, { cam: { target: [.12, .70, 0], dir: [.02, .28, 1], w: 3.1, h: 1.66, wNarrow: 2.35, tNarrow: [-.12, .70, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) got[s.P.d] = [WAY[s.P.d][0], ms(r.time(0)), ms(r.time(1))]; },
        sync() { r.draw(s.t); const c = min(ck(), r.time(1)); LAB.board(mon, [s.P.d, s.P.v, round(c * 1000)].join('|'), { title: 'Race of the signals', rows: [['Clock', ms(c), C.K], ['With cover', show(0), ck() >= r.time(0) ? OK : C.M], ['Without cover', show(1), ck() >= r.time(1) ? C.E : C.M]], foot: slow() ? '100 times slower' : 'real time', px: 38 }); },
        read: () => ({ r: { d: F1(r.d()) + ' m', a: show(0), b: show(1), c: ms(min(ck(), r.time(1))) }, table: { head: ['Way', { t: 'Cover', c: 'amber' }, { t: 'Bare', c: 'net' }], rows: last(got, 3, ['–', '–', '–']) }, verdict: ck() < r.time(0) ? ['equation', 'Which signal wins?', 'Both signals start at the same moment.'] : ck() < r.time(1) ? [eq(s), 'The covered fibre has won', slow() && s.done ? `The bare fibre has done only ${round(100 * r.u[1])} % of the way.` : 'The signal in the bare fibre is still on its way.'] : [eq(s), `${ms(r.time(0))} against ${ms(r.time(1))}`, 'The cover makes the signal about 100 times faster.'] }),
        labels: [{ cls: 'amber', pr: 9, text: 'With fatty cover', at: vec(() => r.at.a), lift: 16 }, { cls: 'net', pr: 9, text: 'Bare fibre', at: vec(() => r.at.b), lift: 14 }, { cls: 'cyan', pr: 6, text: 'Gap', at: vec(() => r.at.gap), lift: -22 }, { cls: 'teal', pr: 7, text: () => r.u && r.u[0] >= 1 ? 'Muscle pulls' : 'Muscle', at: vec(() => r.at.ma), lift: -16 }, { cls: 'teal', pr: 7, text: () => r.u && r.u[1] >= 1 ? 'Muscle pulls' : 'Muscle waits', at: vec(() => r.at.mb), lift: -16 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 4 ---------- */
  const mm = v => v ? F1(v / 1000) + ' mm' : 'no hair';
  LAB.tabs.push({
    nav: 'Root hair', title: 'How can one cell drink more water?', startLabel: 'Take up water', again: 'Take up again', hold: 1.8, table: true, tableTitle: 'Your measurements',
    explain: 'A cell on the outside of a root takes up water from the soil. Let a hair grow out of it and see how its surface and the amount of water change.',
    params: [{ key: 'l', type: 'range', label: 'Length of the root hair', min: 0, max: 1000, step: 100, fmt: mm, def: 600 }],
    reads: [{ k: 'l', label: 'Hair', c: 'amber' }, { k: 'a', label: 'Surface in the soil', c: 'cyan' }, { k: 'x', label: 'Compared with no hair', c: 'teal' }, { k: 'w', label: 'Water taken up' }],
    steps: ['Start with no hair. How much water gets into the cell?', 'Let the hair grow step by step and write down the surface.', 'Double the length from 0.4 mm to 0.8 mm. What happens to the water?', 'Why does a thin hair fit into soil better than a thick root?', 'Why should you keep soil around the roots when you move a young plant?'],
    remember: ['A root hair is part of one single cell, not a hair like on your head.', 'It makes the surface of the cell many times larger, so more water enters.', 'Its cell has a thin wall and a large vacuole, but no chloroplasts, because it is dark in the soil.'],
    auto: [{ set: { l: 0 }, say: 'Without a hair only a small face of the cell touches the soil.' }, { set: { l: 500 }, say: 'A hair of half a millimetre: about 14 times the surface.' }, { set: { l: 1000 }, say: 'A hair of one millimetre: about 26 times the surface.' }],
    note: 'Calculated for a hair 0.016 mm thick on a cell face of 0.002 square millimetres. The lab assumes that the water taken up depends only on the surface and that there is enough water in the soil. The hair is drawn thicker than it is. The water balls and the water units are free examples. Real root hairs are about 0.1 to 1.5 mm long.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.root(s, 0), mon = s.display(...D), got = {}, q = () => LAB.root(s.P.l), ar = () => q().area.toFixed(3) + ' mm²', x = () => round(q().times);
      Object.assign(s, { cam: { target: [.10, .68, 0], dir: [.02, .24, 1], w: 3.1, h: 1.66, wNarrow: 2.35, tNarrow: [-.14, .68, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) got['l' + s.P.l] = [mm(s.P.l), ar(), r.took + ' units']; },
        sync() { r.draw(s.t); const a = r.hist(s.P.l), b = r.hist(0); LAB.curves(mon, s.P.l + '|' + a.length, { title: 'Water taken up, in units', max: 200, n: 28, lines: s.P.l ? [[a.length ? a : [0], C.K, 'this'], [b.length ? b : [0], C.E, 'no hair']] : [[b.length ? b : [0], C.E, 'no hair']], foot: x() > 1 ? 'surface: ' + x() + ' times larger' : 'surface: only the cell face' }); },
        read: () => ({ r: { l: mm(s.P.l), a: ar(), x: x() > 1 ? 'about ' + x() + ' times' : 'the same', w: r.took + ' units' }, table: { head: ['Hair', { t: 'Surface', c: 'cyan' }, { t: 'Water', c: 'teal' }], rows: last(got, 6, ['–', '–', '–']) }, verdict: s.P.l ? [eq(s), `About ${x()} times the surface`, `The hair reaches ${mm(s.P.l)} into the soil and takes up about ${x()} times as much water.`] : [eq(s), 'Only a small surface', 'Without a hair only one face of the cell touches the wet soil.'] }),
        labels: [{ cls: 'teal', pr: 8, text: 'Cell of the root', at: vec(() => r.at.cell), lift: 14 }, { cls: 'gold', pr: 8, text: () => s.P.l ? 'Root hair, ' + mm(s.P.l) : '', at: vec(() => s.P.l && r.now > .08 ? r.at.hair : no), lift: 34 }, { cls: 'amber', pr: 6, text: 'Soil grains with water', at: vec(() => r.at.soil), lift: 12 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  const hoop = s => s.P.h === 'yes', opn = w => w > 5 ? 'wide open' : w > .4 ? 'partly open' : 'closed';
  LAB.tabs.push({
    nav: 'Leaf pores', title: 'How can two cells open a door?', startLabel: 'Move the water', again: 'Move again', hold: 1.8, table: true, tableTitle: 'Your measurements',
    explain: 'Leaves have tiny pores. Two guard cells lie around each one. Let water into them and watch. Then take away the stiff fibres that run around them like hoops.',
    params: [{ key: 'w', type: 'range', label: 'Water in the guard cells', min: 0, max: 100, step: 25, fmt: v => v === 0 ? 'little' : v === 100 ? 'full' : v + ' %', def: 100 }, { key: 'h', type: 'choice', label: 'Fibres in the wall', def: 'yes', options: [opt('yes', 'Like hoops'), opt('no', 'No hoops')] }],
    reads: [{ k: 'g', label: 'Guard cells', c: 'teal' }, { k: 'o', label: 'Opening', c: 'amber' }, { k: 'c', label: 'Carbon dioxide in', c: 'cyan' }, { k: 'v', label: 'Water vapour lost' }],
    steps: ['Fill the guard cells with water. What happens to their shape?', 'Which gases pass through the open pore? In which direction?', 'Take the water away. Why is this good for a plant on a hot, dry day?', 'Remove the hoops and fill the cells again. Why does the pore stay shut?', 'Try it at home: stick tape along one side of a long balloon and blow it up. It bends.'],
    remember: ['Full guard cells bend apart and open the pore. When they lose water, the pore closes.', 'They can bend because their walls are special: the hoops stop them from getting fatter, and their ends are joined.', 'An open pore lets carbon dioxide in, but the plant loses water vapour.'],
    auto: [{ set: { w: 0, h: 'yes' }, say: 'Little water: the guard cells lie close together, the pore is closed.' }, { set: { w: 100, h: 'yes' }, say: 'Full of water: they bend apart, the pore opens.' }, { set: { w: 100, h: 'no' }, say: 'Without hoops they only get fatter. The pore stays shut.' }],
    note: 'A pore is only about one hundredth of a millimetre wide. The opening is a simple model with a largest width of 8 thousandths of a millimetre. Guard cells without hoops are a thought experiment. Many books add that the wall next to the pore is thicker; this also helps the cells to bend. Oxygen is drawn as red pairs, carbon dioxide dark with two red balls, water blue.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.pores(s, 0), mon = s.display(...D), got = {}, W = () => F1(r.w || 0) + ' µm', lv = () => r.w > 5 ? 'a lot' : r.w > .4 ? 'some' : 'almost none', gs = () => s.P.w === 0 ? 'limp' : hoop(s) ? 'longer and bent' : 'fat, not bent';
      Object.assign(s, { cam: { target: [.12, .72, 0], dir: [.02, .30, 1], w: 3.05, h: 1.80, wNarrow: 2.1, tNarrow: [-.12, .66, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) got['w' + s.P.w + s.P.h] = [s.P.w + ' %', hoop(s) ? 'hoops' : 'none', W()]; },
        sync() { r.draw(s.t); LAB.board(mon, [s.P.w, s.P.h, W()].join('|'), { title: 'Pore in the leaf', rows: [['Water inside', s.P.w ? s.P.w + ' %' : 'little', C.K], ['Opening', W(), C.E], ['Pore', opn(r.w).toUpperCase(), r.w > .4 ? OK : C.H]], foot: r.w > .4 ? 'gases pass through' : 'water is saved', px: 40 }); },
        read: () => ({ r: { g: gs(), o: W(), c: lv(), v: lv() }, table: { head: ['Water', { t: 'Fibres', c: 'teal' }, { t: 'Opening', c: 'amber' }], rows: last(got, 6, ['–', '–', '–']) }, verdict: s.P.w === 0 ? [eq(s), 'The pore is closed', 'The guard cells have lost water. The plant saves water, but gets hardly any carbon dioxide.'] : hoop(s) ? [eq(s), 'The pore is ' + opn(r.w), 'The hoops do not let the cells get much fatter, so they grow longer. Their ends are joined, so they bend apart.'] : [eq(s), 'Fat cells, but no opening', 'Without hoops the cells swell in all directions and press against each other.'] }),
        labels: [{ cls: 'teal', pr: 8, text: 'Guard cell', at: vec(() => r.at.ga), lift: -30 }, { cls: 'gold', pr: 8, text: () => 'Pore ' + opn(r.w), at: vec(() => r.at.pore), lift: -34 }, { cls: 'net', pr: 4, text: 'Leaf skin', at: vec(() => r.at.skin), lift: -20 }, { pr: 6, text: () => r.w > .4 ? 'Carbon dioxide in' : '', at: vec(() => r.at.co), lift: 10 }, { cls: 'cyan', pr: 6, text: () => r.w > .4 ? 'Water vapour out' : '', at: vec(() => r.at.wa), lift: 22 }, { cls: 'amber', pr: 6, text: () => r.w > .4 ? 'Oxygen out' : '', at: vec(() => r.at.ox), lift: 6 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 ---------- */
  const won = new Set(), KEYS = [1, 2, 3, 4, 5], ABC = ['A', 'B', 'C'], MIS = {
    1: { n: 'Round cell', g: 'blood', P: { s: 0, m: 'squeeze' }, q: 'This blood cell is shaped like a ball. Why does it not get through?', o: ['Its surface is too small', 'It has no nucleus', 'It carries oxygen'], ok: 0, why: 'A ball has no spare membrane. It cannot fold into a narrow shape with the same volume.', no: 'The volume is the same as in a disc. What does the ball have less of?' },
    2: { n: 'Race', g: 'nerve', P: { d: 'hand', v: 'slow' }, q: 'The upper signal wins by far. Which structure is the reason?', o: ['The larger muscle', 'The larger nucleus', 'The fatty cover'], ok: 2, why: 'The cover works like the plastic around a wire. The signal jumps from gap to gap.', no: 'Compare the two fibres. What does the upper one have that the lower one lacks?' },
    3: { n: 'Thirsty root', g: 'root', P: { l: 1000 }, q: 'How does the long hair help this cell?', o: ['It makes sugar', 'It enlarges the surface', 'It keeps the root warm'], ok: 1, why: 'A larger surface touches more wet soil, so more water enters.', no: 'It is dark in the soil. Watch where the blue balls enter.' },
    4: { n: 'Dry day', g: 'pores', P: { w: 0, h: 'yes' }, q: 'It is hot and dry. What do the guard cells do for the plant?', o: ['They save water', 'They take up water', 'They make the leaf warm'], ok: 0, why: 'They have lost water and closed the pore. Now hardly any water vapour escapes.', no: 'What leaves the leaf when the pore is open?' },
    5: { n: 'Unknown cells', g: 'shapes', P: { k: 5 }, q: 'These cells have tiny moving hairs. Where in the body do they fit best?', o: ['In a bone', 'In a leg muscle', 'In the windpipe'], ok: 2, why: 'There the hairs sweep slime with trapped dust up and out.', no: 'Look at the dark grains. Where does dust enter our body?' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'Which structure does the job?', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems about structure and function. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['Large surface: fast exchange, as in red blood cells and root hairs.', 'Long and thin: reaches far, as in nerve cells.', 'Special walls or threads: bend and pull, as in guard cells and muscle fibres.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'Why does the ball get stuck?', 'Why does the upper signal win?', 'How does the hair help?', 'What do the guard cells do?', 'Where do these cells belong?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5.',
    build() {
      const s = LAB.stage(), mon = s.display(...D), m = () => MIS[s.P.k], good = () => s.P.ans === m().ok, rig = {}, make = k => { const n = MIS[k].g; if (rig[n]) return rig[n]; const r = rig[n] = LAB.rigs[n](s, 0), st = r.start; r.start = () => st(MIS[s.P ? s.P.k : k].P); r.start(); r.draw(0); return r; }, cur = () => make(s.P ? s.P.k : 1), show = () => { const c = cur(); for (const k in rig) rig[k].g.visible = rig[k] === c; };
      const L = { 1: () => ['Ball-shaped blood cell', 'c2', 'Narrow vessel', 'narrow'], 2: () => [good() ? 'Fatty cover' : 'Upper fibre', 'a', 'Lower fibre', 'b'], 3: () => ['Root hair', 'hair', 'Cell of the root', 'cell'], 4: () => ['Pore', 'pore', 'Guard cell', 'ga'], 5: () => [good() ? 'Hairs of the windpipe' : 'Tiny hairs', 'f', 'Dark grains', 'f2'] }, lab = i => ({ text: () => L[s.P.k]()[i], at: vec(() => cur().at[L[s.P.k]()[i + 1]] || no) });
      Object.assign(s, { cam: { target: [.10, .70, 0], dir: [.03, .22, 1], w: 3.1, h: 1.72, wNarrow: 2.4, tNarrow: [-.10, .70, 0] }, passed: () => won, manual() { s.P.ans = -1; s.reset(); }, targets: () => [cur().g],
        onParam(k) { if (k === 'k') { s.P.ans = -1; s.reset(); return ''; } if (good()) won.add(s.P.k); return 'play'; }, action(k, a) { if (a === 'next') { s.P.k = s.P.k % 5 + 1; s.P.ans = -1; s.reset(); return 'stop'; } },
        sync() { const q = m(), g = good(); show(); cur().draw(s.t); LAB.board(mon, s.P.k + '|' + s.P.ans, { title: `Problem ${s.P.k}: ${q.n}`, rows: q.o.map((o, i) => [ABC[i], o, s.P.ans === i ? g ? OK : C.H : C.T]), foot: s.P.ans < 0 ? 'A, B or C?' : g ? 'CORRECT' : 'NOT YET', big: 36 }); },
        read() { const q = m(); return { r: { a: q.o[0], b: q.o[1], c: q.o[2], y: s.P.ans < 0 ? 'Not yet' : ABC[s.P.ans] }, verdict: s.P.ans < 0 ? ['equation', `Problem ${s.P.k}: ${q.n}`, q.q] : good() ? ['equation rest', 'Correct', q.why] : ['equation', 'Not yet', q.no] }; },
        labels: [{ cls: 'gold', pr: 8, lift: 24, ...lab(0) }, { cls: 'teal', pr: 7, lift: 14, ...lab(2) }] });
      return LAB.source(s, cur);
    }
  });
})();
/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const PAGES = ['shapes', 'blood', 'nerve', 'root', 'pores', 'challenge'];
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
    if (q.type === 'pad') { if (s.action(q.key, v) === 'stop') A.playing = false; } else { s.P[q.key] = v; if (q.physical) { A.playing = false; s.reset(); } if (s.onParam && s.onParam(q.key) === 'play') { s.reset(); A.playing = true; } }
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
    if (!['dais', 'kit', 'tools', 'ped', 'nerve', 'muscle', 'leafsk', 'cilia', 'root', 'cell', 'mole'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

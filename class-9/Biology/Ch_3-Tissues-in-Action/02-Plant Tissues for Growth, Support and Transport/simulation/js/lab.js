/* Plant Tissues. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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
  }, CLEAR = ['dye', 'soilg', 'stemg', 'wbcg', 'waxy', 'lampg', 'glowg', 'cornea', 'liqw', 'liqi', 'sol', 'wallg', 'acell', 'pcellg', 'lysog', 'glass', 'clear', 'glow', 'water', 'amem', 'pmem', 'chmem', 'zona', 'cwallg', 'bodyg', 'vac', 'broth'], SHADED = n => !CLEAR.includes(n), MC = {};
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
  const LAB = window.LAB, K = LAB.kit, T = THREE, { base, group, post, sparks, many, lit, copies } = LAB.tool, T0 = LAB.T0, R = LAB.rigs, { sin, cos, abs, PI, min, max, floor, round, sqrt, hypot, pow, exp, atan2 } = Math, TAU = 2 * PI, { clamp, smooth, lerp } = K, no = [0, -9, 0];
  const M = new T.Matrix4(), Q = new T.Quaternion(), Eu = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3(), mat = (x, y, z, a = 0, b = 0, c = 0, k = 1, ky = k, kz = k) => { Eu.set(a, b, c); Q.setFromEuler(Eu); V1.set(x, y, z); V2.set(k, ky, kz); return M.compose(V1, Q, V2); };
  const own = (s, n) => { const m = K.fresh(n); s.own.push(m); return m; }, sph = (r, a = 14, b = 10) => lit(new T.SphereGeometry(r, a, b)), world = (g, x, y, z) => { g.updateWorldMatrix(true, false); V1.set(x, y, z).applyMatrix4(g.matrixWorld); return [V1.x, V1.y, V1.z]; };
  const cyl = (r, h, n = 24, r2 = r) => lit(new T.CylinderGeometry(r2, r, h, n)), blue = s => { const m = new T.MeshStandardMaterial({ color: 0x1668e8, roughness: .2, emissive: 0x0a3a9a, emissiveIntensity: .4 }); s.own.push(m); return m; };
  /* a round tube that can change its course; set(points, radii) */
  const hose = (par, m, n, nr) => { const g = lit(new T.CylinderGeometry(1, 1, 1, nr, n, true)), P = g.attributes.position, N = g.attributes.normal, o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; par.add(o); const t = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(); return { o, set(C, rad) { for (let i = 0; i <= n; i++) { const p = C[i], q = C[min(n, i + 1)], w = C[max(0, i - 1)]; t.set(q[0] - w[0], q[1] - w[1], q[2] - w[2]).normalize(); a.set(0, 0, 1).addScaledVector(t, -t.z).normalize(); b.crossVectors(a, t); for (let j = 0; j <= nr; j++) { const f = j / nr * TAU, c = cos(f), s = sin(f), r = rad(i / n), k = i * (nr + 1) + j, x = a.x * c + b.x * s, y = a.y * c + b.y * s, z = a.z * c + b.z * s; P.setXYZ(k, p[0] + r * x, p[1] + r * y, p[2] + r * z); N.setXYZ(k, x, y, z); } } P.needsUpdate = N.needsUpdate = true; } }; };
  /* the cut stem made of its tissues; every tissue can be moved and coloured on its own */
  const TIS = LAB.TIS = ['epi', 'col', 'par', 'scl', 'phl', 'cam', 'xyl'], slice = (s, par, list = TIS) => { const o = {}; list.forEach(t => { const a = own(s, 'w' + t), b = own(s, 'f' + t), p = K.part('stem', t, { ['w' + t]: a, ['f' + t]: b }); par.add(p); o[t] = { p, a, b, a0: a.color.clone(), b0: b.color.clone() }; }); return o; };
  /* a light leaf for trees; x runs from the stalk to the tip */
  const leafGeo = K.once('leafGeo', () => { const nu = 14, nv = 6, V = [], I = [], w = u => u < .10 ? .012 : .012 + .30 * pow(sin(PI * pow((u - .10) / .90, .72)), .85); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv * 2 - 1; V.push(u, .10 * sin(PI * u) + .16 * abs(v) * w(u) * 2 - .06 * u * u, v * max(.0001, i === nu ? 0 : w(u))); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, a + 1, b, b, a + 1, b + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); return lit(g); });
  const GREY = new T.Color(0xaab2ac);

  /* ---------- the open stem and one enlarged cell ---------- */
  R.tour = (s, X) => {
    const g = group(s, X), H = new T.Group(); H.position.set(-.70, .86, .05); H.rotation.set(.74, 0, 0); H.scale.setScalar(1.12); g.add(H); const S = slice(s, H); for (const x of [-.24, .24]) post(g, -.70 + x, .40, -.10, 1);
    const cx = .26, cy = .80, C = {}; TIS.forEach(t => { const q = new T.Group(); if (t === 'xyl') for (let i = -1; i < 2; i++) { const p = K.part('pipes', 'cut'); p.position.y = i * .262; p.rotation.y = .35; q.add(p); } else q.add(K.part('cells', t)); q.scale.setScalar({ epi: 1.05, col: 1.15, par: 1.3, scl: 1.05, phl: 1.0, cam: 1.2, xyl: .95 }[t]); q.rotation.x = t === 'epi' ? .62 : .14; const w = new T.Group(); w.add(q); w.position.set(cx, cy, .05); g.add(w); w.traverse(m => { m.receiveShadow = false; }); C[t] = w; }); const ped = K.mesh(cyl(.17, .05, 64, .15), K.material('white'), [cx, .025, .05]), rg = K.mesh(lit(new T.TorusGeometry(.155, .006, 10, 72).rotateX(PI / 2)), K.material('glow'), [cx, .053, .05]); g.add(ped, rg); const cp = post(g, cx, .40, .05, 1);
    const W = many(s, C.xyl, sph(.013, 12, 9), blue(s), 14), sm = own(s, 'glucose'), F = many(s, C.phl, sph(.013, 14, 10), sm, 12);
    const r = base({ g, at: { t: no, c: no }, own: { init() { }, end: () => T0 + 5.5, draw(t) { const k = r.P.k, u = max(0, t - T0), e = smooth(u / .9); TIS.forEach(q => { const o = S[q], on = q === k; o.p.position.y = on ? .17 * e : 0; const f = on ? 0 : .62 * e; o.a.color.copy(o.a0).lerp(GREY, f); o.b.color.copy(o.b0).lerp(GREY, f); C[q].visible = on; }); const c = C[k]; c.scale.setScalar(lerp(.02, 1, smooth((u - .3) / .8)) || .02); c.rotation.y = .25 * sin(u * .6); for (let i = 0; i < 14; i++) { const v = (t * .22 + i / 14) % 1; W.put(i, .028 * cos(i * 2.4), -.40 + .80 * v, .028 * sin(i * 2.4) + .02, min(1, 12 * min(v, 1 - v))); } W.done(); for (let i = 0; i < 12; i++) { const v = (t * .14 + i / 12) % 1; F.put(i, .040 * cos(i * 2.4), .36 - .72 * v, .040 * sin(i * 2.4), min(1, 12 * min(v, 1 - v))); } F.done(); const p = LAB_ASSETS.stem.at[k]; r.at.t = world(H, p[0], .17 * e + .02, p[1]); r.at.c = [X + cx, cy + .30 + (k === 'scl' || k === 'xyl' ? .10 : 0), .05]; cp[0].scale.y = { epi: .66, col: .47, par: .50, scl: .43, phl: .53, cam: .55, xyl: .435 }[k]; r.at.b = [X + cx + .26, cy - .26, .1]; } } }); return r;
  };

  /* ---------- growth: two roots, two trunks, two lawns ---------- */
  const GR = LAB.GROW = { root: { g: .8, l0: 1, T: 6, unit: 'day', cut: 1 }, trunk: { g: .9, l0: 8, T: 10, unit: 'year' }, grass: { g: .7, l0: 2, T: 6, unit: 'day', stay: 1.5 } };
  LAB.grown = (P, d) => { const q = GR[P.p], a = q.l0 + q.g * d; if (P.p === 'trunk') return [a, q.l0]; const c = q.l0 + q.g * P.d; if (P.p === 'root') return [a, d < P.d ? a : max(0, c - q.cut)]; return d < P.d ? [a, a] : [min(c, q.stay) + q.g * (d - P.d), 0]; };
  const XS = [-.70, .30];
  const jars = (s, par) => {
    const CM = .066, NR = 13, S = XS.map((x, side) => { const g = new T.Group(); g.position.x = x; g.scale.setScalar(1.12); par.add(g); g.add(K.part('things', 'jar'), K.part('things', 'jarw')); const b = K.part('things', 'bulb'), Y = .528; b.position.y = Y; b.rotation.y = side * 2; g.add(b); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5, p = K.mesh(cyl(.0042, .20, 10), K.material('pick'), [.205 * cos(a), Y + .072, .205 * sin(a)]); p.rotation.set(0, -a, PI / 2 + .0, 'YXZ'); g.add(p); } const L = []; for (let i = 0; i < NR; i++) { const a = i * 2.4 + PI / 2 + side, rr = i ? .012 + .036 * sqrt(i / NR) : .044, f = i ? .16 + .30 * ((i * .618) % 1) : .20, ang = i ? a : PI / 2; L.push({ h: hose(g, K.material('rootw'), 26, 9), p: q => [cos(ang) * (rr + f * q * .75 + .10 * q * q) + .006 * sin(q * 26 + i * 2) * min(1, q * 8), Y - .018 - q * (1 - f * .22), sin(ang) * (rr + f * q * .75 + .10 * q * q) + .006 * cos(q * 23 + i) * min(1, q * 8)] }); } return { g, L, tips: many(s, g, sph(1, 14, 12), K.material('gtip'), NR), marks: many(s, g, cyl(1, 1, 16), K.material('ink'), 6) }; });
    const Z = 1.0; /* growth zone: the last centimetre */
    const mk = (d0, d) => { const tz = d0 >= Z ? 0 : Z / GR.root.g * Math.log(Z / d0); return d < tz ? d0 * exp(GR.root.g / Z * d) : max(d0, Z) + GR.root.g * (d - tz); };
    return { draw(P, d, t, at) { const [A, B] = LAB.grown(P, d); S.forEach((o, side) => { const len = side ? B : A, full = A, cut = side && d >= P.d, since = max(0, d - P.d); o.L.forEach((l, i) => { const v = (.86 + .28 * ((i * .37) % 1)), q = len * CM * (i ? v : 1); const pts = Array.from({ length: 27 }, (_, j) => l.p(q * j / 26)); l.h.set(pts, u => .0100 * (cut ? 1 : 1 - .55 * pow(max(0, (u - .9) / .1), 2))); const c0 = LAB.grown(P, P.d - 1e-6)[0] * CM * (i ? v : 1), e = l.p(cut ? c0 : q); if (!cut) o.tips.set(i, mat(e[0], e[1] + .006, e[2], 0, 0, 0, .0084, .022, .0084)); else { const f = min(1, since / .7), y = max(.032 + .008 * (i % 3), lerp(e[1], .03, f * f)); o.tips.set(i, mat(e[0] * (1 + f * .3), y, e[2] * (1 + f * .3), f * PI / 2, i, 0, .0084, .022, .0084)); } if (!i) { for (let j = 0; j < 5; j++) { const m0 = .2 + j * .16, dt = cut ? P.d : d, back = mk(m0, dt), pos = LAB.grown(P, min(dt, P.d * (side ? 1 : 1e9)) - (side && cut ? 1e-6 : 0))[0] - back, L0 = side ? len : full; if (pos > L0 || pos < .02) { o.marks.set(j); continue; } const w = l.p(pos * CM); o.marks.set(j, mat(w[0], w[1], w[2], 0, 0, 0, .0104, .0052, .0104)); } o.marks.done(); at[side ? 'tipB' : 'tipA'] = world(o.g, ...l.p(q)); if (!side) at.mark = world(o.g, ...l.p(max(.3, (full - mk(.52, d))) * CM)); } }); o.tips.done(); }); at.a = world(S[0].g, 0, .98, 0); at.b = world(S[1].g, 0, .98, 0); at.cut = d >= P.d ? world(S[1].g, .12, .05, .20) : no; } };
  };
  const trunks = (s, par) => {
    const CM = .042, HT = .40, gA = new T.Group(), gB = new T.Group(), YB = .42; gA.position.set(XS[0], YB, -.10); gB.position.set(XS[1], YB, -.16); gA.rotation.x = gB.rotation.x = .80; for (const x of XS) { post(par, x - .09, YB + .06, -.05, 1); post(par, x + .09, YB + .06, -.05, 1); } par.add(gA, gB); const bk = K.part('things', 'bark'); gA.add(bk); const uR = { value: 4 }; const wm = K.patch(new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .92 }), 'rings', { u: { uR }, vh: 'varying vec3 vPw;', v: 'vPw=position;', fh: 'varying vec3 vPw;uniform float uR;float hh(float a){return fract(sin(a*91.7)*4375.5);}', f: '{float a=atan(vPw.z,vPw.x),r=length(vPw.xz)*uR*(1.+.012*sin(a*3.+1.)+.008*sin(a*7.));float x=r/.45,f=fract(x);float w=fwidth(x);float k=smoothstep(.45,.95,f)*(1.-smoothstep(.96,1.,f));k=mix(k,.35,smoothstep(.3,1.,w));vec3 c=mix(vec3(.60,.37,.17),vec3(.17,.07,.02),k*.95);c*=.88+.16*fract(sin(floor(a*160.)*12.9)*437.5);c=mix(c,c*vec3(1.12,1.10,1.0),smoothstep(4.,4.1,r));c*=1.-.35*smoothstep(.92,1.,fract(sin(floor((a+3.2)*9.)*7.7)*43.7))*smoothstep(.5,.0,abs(fract((a+3.2)*9.)-.5)*22.)*smoothstep(3.6,1.,r);diffuseColor.rgb=c*.42;}' }); K.shade(wm); s.own.push(wm);
    const cmat = own(s, 'gtip'); cmat.color.setHex(0xa01050); cmat.roughness = .9; cmat.clearcoat = 0; const wood = new T.Mesh(cyl(1, 1, 128), wm); wood.castShadow = wood.receiveShadow = true; gA.add(wood); const cam = new T.Mesh(lit(new T.RingGeometry(.965, 1.05, 128).rotateX(-PI / 2)), cmat); gA.add(cam); const pin = K.mesh(lit(new T.TorusGeometry(1, .012, 8, 96).rotateX(PI / 2)), K.material('brass')); pin.scale.set(1, .5, 1);
    const RB = GR.trunk.l0 / 2 * CM, pr = (r, y) => new T.Vector2(r, y); const tb = lit(new T.LatheGeometry([pr(RB * .72, 0), pr(RB, 0), pr(RB, .30), pr(RB * 1.02, .312), pr(RB * 1.05, .325), pr(RB * 1.0, .335), pr(RB * .985, .345), pr(RB, .36), pr(RB, .74)], 72)), tm = K.mesh(tb, K.material('bamb')); gB.add(tm); const inn = K.mesh(lit(new T.LatheGeometry([pr(RB, .74), pr(RB * .72, .74), pr(RB * .70, .60), pr(RB * .70, .345), pr(0, .335)], 72)), K.material('bambin')); inn.material.side = T.DoubleSide; gB.add(inn);
    return { draw(P, d, t, at) { const [A] = LAB.grown(P, d), Rw = A / 2 * CM; wood.scale.set(Rw, HT - .012, Rw); wood.position.y = (HT - .012) / 2; bk.scale.set(Rw / .925, HT, Rw / .925); uR.value = A / 2; cam.scale.setScalar(Rw); cam.position.y = HT + .0015; at.a = world(gA, 0, HT + .06, -Rw * 1.1); at.b = world(gB, 0, .80, 0); at.tipA = world(gA, Rw * .55, HT, Rw * .82); at.tipB = no; at.mark = world(gA, 0, HT, Rw * .45); at.cut = no; } };
  };
  const lawns = (s, par) => {
    const CM = .062, SC = .74, SY = .39 * SC, N = 260, rnd = K.rng(5), B = Array.from({ length: N }, () => ({ x: (rnd() - .5) * .60, z: (rnd() - .5) * .28, a: rnd() * TAU, l: rnd() * .30, k: .82 + .36 * rnd(), w: .009 + .007 * rnd() })); B.sort((a, b) => b.z - a.z); for (let i = 0; i < 9; i++) { B[i].z = .150; B[i].x = -.28 + i * .07; B[i].l = .06; B[i].k = 1; B[i].a = 0; B[i].w = .016; }
    const S = XS.map(x => { const g = new T.Group(); g.position.x = x; par.add(g); const tr = K.part('things', 'tray'); tr.scale.set(SC, SC, SC); g.add(tr); return { g, a: copies(s, g, 'things', 'blade', N), c: copies(s, g, 'things', 'bladec', N), f: copies(s, g, 'things', 'bladec', N), z: many(s, g, sph(1, 10, 8), K.material('gtip'), N), m: many(s, g, cyl(1, 1, 4), K.material('ink'), 9), bar: g.add(K.mesh(lit(new T.BoxGeometry(.012, .012, .52)), K.material('chrome'))).children.slice(-1)[0] }; });
    return { draw(P, d, t, at) { const q = GR.grass, tot = q.l0 + q.g * P.d; S.forEach((o, side) => { const dc = d - P.d, y0 = side ? -.4 : q.stay; o.bar.visible = abs(dc) < .22; o.bar.position.set(clamp(dc / .4, -.5, .5) * .85, SY + max(.0, y0) * CM + .006, 0); B.forEach((b, i) => { const c = dc > b.x / .85 * .4, h0 = (q.l0 + q.g * d) * b.k, stay = c ? side ? 0 : q.stay + q.g * max(0, dc) * b.k : h0, m = mat(b.x, SY, b.z, b.l * cos(b.a), b.a, b.l * sin(b.a) + .02 * sin(t * 1.3 + b.x * 6), b.w, max(.001, stay * CM), b.w); if (c && !side) { o.c.set(i, m); o.a.set(i); } else { o.a.set(i, stay > 0 ? m : null); o.c.set(i); } if (!c) o.f.set(i); else { const f = min(1, max(0, dc - b.x / .85 * .4) / .5), L = tot * b.k - max(0, y0), z = clamp(b.z + (i % 3 - 1) * .05, -.16, .17); o.f.set(i, mat(clamp(b.x - f * L * CM * .5 * cos(b.a), -.14, .24), lerp(SY + max(0, y0) * CM, SY + .006 + (i % 7) * .0035 + (side ? 0 : .5 * CM), f * f), z, 0, i * .7, -f * 1.52, b.w, L * CM * .96, b.w)); } o.z.set(i, c && side ? null : mat(b.x, SY + .006, b.z, 0, 0, 0, b.w * .42, .016, b.w * .42)); if (i < 9) { const mh = (.7 + q.g * d); const top = c ? side ? 0 : stay : h0; mh < top ? o.m.set(i, mat(b.x, SY + mh * CM * .998, b.z + .003 + sin(b.l) * mh * CM, 0, PI / 4, 0, b.w * .55, .010, b.w * .30)) : o.m.set(i); } }); [o.a, o.c, o.f, o.z, o.m].forEach(w => w.done()); const L = LAB.grown(P, d)[side]; at[side ? 'b' : 'a'] = [o.g.position.x, SY + max(L, 2) * CM * 1.1 + .06, 0]; }); at.tipA = [XS[0] + .28, SY + .01, .16]; at.tipB = no; at.mark = .7 + q.g * d < LAB.grown(P, d)[0] ? [XS[0] - .28, SY + (.7 + q.g * d) * CM, .16] : no; at.cut = d > P.d ? [XS[1] + .16, SY + .02, .16] : no; } };
  };
  R.growth = (s, X) => {
    const g = group(s, X), MK = { root: jars, trunk: trunks, grass: lawns }, O = {}, D = {}; for (const k in MK) { O[k] = new T.Group(); g.add(O[k]); }
    const r = base({ g, D: 8, at: { a: no, b: no, tipA: no, tipB: no, mark: no, cut: no }, own: { init() { }, end: () => T0 + r.D + .4, draw(t) { const p = r.P.p; if (!D[p]) D[p] = MK[p](s, O[p]); for (const k in O) O[k].visible = k === p; r.d = clamp((t - T0) / r.D, 0, 1) * GR[p].T; D[p].draw(r.P, r.d, t, r.at); } } }); return r;
  };

  /* ---------- support: a stem that carries a load ---------- */
  const SL = .15, SR = 3e-3, RHO = 1000, G = 9.81; /* stem 15 cm long, 6 mm thick */
  LAB.stiff = P => { const q4 = (a, b) => PI / 4 * (pow(a, 4) - pow(b, 4)), wet = P.w === 'wet'; return (wet ? 6e6 : .3e6) * q4(SR, 0) + (P.m > 0 ? (wet ? 80e6 : 55e6) * q4(2.85e-3, 2.6e-3) : 0) + (P.m > 1 ? 15e9 * .4 * q4(2.3e-3, 2.0e-3) : 0); };
  /* bending line of a clamped rod: EI·θ'' = −(F + w·(L − s))·cos θ, θ(0) = 0, θ'(L) = 0. Solved for 60 pieces with Newton's method. */
  const NS = 60; LAB.bend = (EI, F, w) => { const h = SL / NS, a = new Float64Array(NS + 1), q = i => (F + w * (SL - i * h)) * h * h / EI; for (let n = 0; n < 60; n++) { const c = new Float64Array(NS + 1), d = new Float64Array(NS + 1); let big = 0; for (let i = 1; i <= NS; i++) { const end = i === NS, k = end ? .5 : 1, res = (end ? a[i - 1] - a[i] : a[i + 1] - 2 * a[i] + a[i - 1]) + k * q(i) * cos(a[i]), dia = -(end ? 1 : 2) - k * q(i) * sin(a[i]), m = dia - c[i - 1]; c[i] = end ? 0 : 1 / m; d[i] = (-res - d[i - 1]) / m; } for (let i = NS; i > 0; i--) { d[i] -= i < NS ? c[i] * d[i + 1] : 0; } for (let i = 1; i <= NS; i++) { const v = clamp(a[i] + d[i], 0, PI / 2); big = max(big, abs(v - a[i])); a[i] = v; } if (big < 1e-10) break; } const P = [[0, 0]]; for (let i = 0; i < NS; i++) { const m = (a[i] + a[i + 1]) / 2, p = P[i]; P.push([p[0] + h * cos(m), p[1] - h * sin(m)]); } return { P, A: a, drop: -P[NS][1] }; };
  LAB.load = (P, f = 1) => LAB.bend(LAB.stiff(P), P.f / 1000 * G * f, RHO * PI * SR * SR * G);
  R.support = (s, X) => {
    const g = group(s, X), x0 = -.98, y0 = 1.27, z0 = -.06, SC = .98 / SL, cl = K.part('things', 'clamp'); cl.position.set(x0, y0, z0); g.add(cl); post(g, x0 - .05, y0 - .06, z0, 1.25); const st = own(s, 'stem'), h = hose(g, st, NS, 22), cap = K.mesh(sph(.036, 22, 14), st); cap.scale.set(1, 1, 1); g.add(cap); const wt = K.part('things', 'weight'); g.add(wt);
    for (let i = 0; i < 3; i++) { const lf = K.part('plant', 'leaf'); lf.scale.setScalar(.15); lf.userData.u = [.30, .58, .84][i]; g.add(lf); h['l' + i] = lf; }
    const rul = new T.Group(), rm = K.material('white'); rul.add(K.mesh(lit(new T.BoxGeometry(.05, 1.02, .012)), rm, [0, y0 - .49, 0])); for (let i = 0; i <= 15; i++) rul.add(K.mesh(lit(new T.BoxGeometry(i % 5 ? .018 : .032, .004, .004)), K.material('dark'), [-.010 + (i % 5 ? -.004 : 0), y0 - i * .01 * SC, .008])); rul.position.set(.17, 0, z0 - .10); g.add(rul);
    const C = new T.Group(); C.position.set(.60, .66, .22); C.rotation.x = .95; C.scale.setScalar(.72); g.add(C); const S = slice(s, C); for (const x of [-.13, .13]) post(g, .60 + x, .38, .08, .9); const NEW = { col: 1, scl: 2 };
    const r = base({ g, at: { tip: no, soft: no, col: no, scl: no, sec: no }, own: { init() { }, end: () => T0 + 4, draw(t) { const u = max(0, t - T0), P = r.P, EI = LAB.stiff(P), wv = 1 - exp(-u * 1.7) * cos(u * 5.2) * (u > 0 ? 1 : 1), f = u > 0 ? clamp(wv, 0, 1.25) : 0, b = LAB.load(P, f); r.b = b; r.full = r.full && r.key === JSON.stringify(P) ? r.full : LAB.load(P); r.key = JSON.stringify(P); const pts = b.P.map(p => [x0 + p[0] * SC, y0 + p[1] * SC, z0]); h.set(pts, v => .036 * (1 - .12 * v)); const e = pts[NS]; cap.position.set(...e); cap.scale.setScalar(.88); st.color.setHex(P.w === 'wet' ? 0x6fa63c : 0xa3a04a); wt.visible = P.f > 0; const k = lerp(.62, 1.35, sqrt(P.f / 100)); const w = pts[NS - 2]; wt.position.set(w[0], w[1] - .02, z0); wt.scale.setScalar(k); for (let i = 0; i < 3; i++) { const l = h['l' + i], n = round(l.userData.u * NS), p = pts[n]; l.position.set(p[0], p[1] + .015, z0); l.rotation.set(0, [.9, -2.2, .7][i], (P.w === 'wet' ? .45 : -.75) - (i === 1 ? -1 : 1) * b.A[n] * .35); }
      TIS.forEach(q => { const n = NEW[q], on = n === undefined || P.m >= n; S[q].a.color.copy(on ? S[q].a0 : S.par.a0); S[q].b.color.copy(on ? S[q].b0 : S.par.b0); S[q].p.position.y = n && P.m === n ? .10 * smooth(u / .8) : 0; }); r.at.tip = [X + e[0] + .06, e[1], z0]; const pl = (q, d = 0) => { const p = LAB_ASSETS.stem.at[q]; return world(C, p[0], S[q].p.position.y, p[1]); }; r.at.soft = world(C, .02, 0, .10); r.at.col = P.m > 0 ? world(C, -.10, S.col.p.position.y, -.37) : no; r.at.scl = P.m > 1 ? world(C, -.29, S.scl.p.position.y, .02) : no; r.at.w = P.f ? [X + w[0], w[1] - .20 * k, z0] : no; } } }); return r;
  };

  /* ---------- water rises in the xylem ---------- */
  const AX = 3; /* mm² of open pipes */ LAB.sip = P => { const leaf = P.air === 'fan' ? .35 : .15, ml = .03 + P.n * leaf; return { ml, v: ml * 1000 / AX / 10 }; }; LAB.STEM = 20;
  R.water = (s, X) => {
    const g = group(s, X), B = new T.Group(); B.position.set(-.42, 0, .04); g.add(B); const jr = new T.Group(); jr.add(K.part('things', 'jar'), K.part('things', 'jarb')); jr.scale.set(.78, .56, .78); B.add(jr); const Y0 = .06, CM = .0535, L = LAB.STEM, dyeM = own(s, 'root'), dH = { value: 0 }; const line = K.patch(dyeM, 'rise', { u: { dH }, vh: 'varying float vYw;', v: 'vYw=position.y;', fh: 'varying float vYw;uniform float dH;', f: 'diffuseColor.rgb=mix(vec3(.72,.62,.40),vec3(.012,.07,.72),smoothstep(dH+.004,dH-.004,vYw));' });
    const stem = new T.Group(); stem.position.y = Y0; B.add(stem); const HT = L * CM, sk = new T.Mesh(cyl(.056, HT, 48, .046).translate(0, HT / 2, 0), K.material('stemg')); sk.renderOrder = 5; stem.add(sk); const cp = new T.Mesh(sph(.046, 32, 16), K.material('stemg')); cp.scale.y = .5; cp.position.y = HT; cp.renderOrder = 5; stem.add(cp); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .39, q = K.mesh(cyl(.0085, HT, 12, .0075).translate(0, HT / 2, 0), line, [.030 * cos(a), 0, .030 * sin(a)]); stem.add(q); }
    const LV = [], vein = []; for (let i = 0; i < 6; i++) { const lv = own(s, 'leaf'), uD = { value: 0 }; K.patch(lv, 'blueveins', { u: { uD }, fh: 'uniform float uD;', f: '{float m=smoothstep(.020,.006,abs(vPw.z)),q=fract((vPw.x-abs(vPw.z)*.75)*11.);m=max(m,smoothstep(.10,.02,abs(q-.5))*.8);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02,.10,.75),max(m,.12)*smoothstep(uD,uD-.12,vPw.x));}' }); const w = new T.Group(), q = new T.Group(); q.add(K.part('plant', 'leaf', { leaf: lv })); q.scale.setScalar(.44 - i * .025); w.add(q); const h = 9.5 + i * 1.9; w.position.y = Y0 + h * CM; w.rotation.y = [.25, PI - .25, 1.45, -.5, PI + .5, .9][i]; q.rotation.z = .42; B.add(w); LV.push({ w, q, h, uD }); }
    const F = new T.Group(); F.position.set(-1.22, 0, .10); F.scale.setScalar(1.05); g.add(F); F.add(K.part('things', 'fan')); const pr = K.part('things', 'prop'); pr.position.set(.085, .72, 0); pr.scale.set(1, .98, .98); F.add(pr);
    const C = new T.Group(); C.position.set(.48, .72, .06); C.rotation.x = .78; C.scale.setScalar(.86); g.add(C); const S = slice(s, C), BL = new T.Color(0x0a3ae0), BD = new T.Color(0x062a9c); post(g, .36, .42, -.08, .9); post(g, .60, .42, -.08, .9); const cut = K.mesh(lit(new T.TorusGeometry(.072, .007, 10, 60).rotateX(PI / 2)), K.material('glow')); B.add(cut); const vm = new T.MeshBasicMaterial({ color: 0x4fb4ea, transparent: true, opacity: .75, toneMapped: false }); s.own.push(vm); const NV = 60, vp = many(s, g, sph(.0085, 10, 8), vm, NV); let a = 0, lt = 0;
    const r = base({ g, D: 8, at: { dye: no, slice: no, cut: no, leaf: no, xyl: no, fan: no }, own: { init() { lt = 0; }, end: () => T0 + r.D, draw(t) { const u = clamp((t - T0) / r.D, 0, 1), P = r.P, q = LAB.sip(P); r.min = u * 60; r.h = min(L, 4 + q.v * u); r.used = q.ml * u; dH.value = r.h * CM; LV.forEach((l, i) => { l.w.visible = i < P.n; const over = 4 + q.v * u - l.h; l.uD.value = clamp(.16 + over * .09, 0, 1.2); l.q.rotation.z = .42 + (P.air === 'fan' ? .05 * sin(t * 9 + i * 2) : .012 * sin(t * 1.4 + i)); }); F.visible = P.air === 'fan'; pr.rotation.x = t * 16; const b = r.h >= P.c; r.blue = b; const f = b ? 1 : 0; S.xyl.a.color.copy(S.xyl.a0).lerp(BL, f); S.xyl.b.color.copy(S.xyl.b0).lerp(BD, f); cut.position.y = Y0 + P.c * CM; for (let i = 0; i < NV; i++) { const n = i % 6; if (n >= P.n || t <= T0) { vp.set(i); continue; } const l = LV[n], v = (t * (P.air === 'fan' ? .55 : .28) + i * .618) % 1, k = .25 + .65 * ((i * .37) % 1), sc = l.q.scale.x, p = V1.set(k * sc, sc * k * .42 + .02, .10 * sc * sin(i * 9)).applyAxisAngle(V2.set(0, 1, 0), l.w.rotation.y); const on = (P.air === 'fan' ? 1 : (floor(i / 6) % 2 ? 0 : 1)) * min(1, 6 * min(v, 1 - v)); vp.put(i, -.42 + p.x + (P.air === 'fan' ? v * .34 : .02 * sin(v * 6 + i)), l.w.position.y + p.y + v * (P.air === 'fan' ? .05 : .16), .04 + p.z, on); } vp.done(); r.at.dye = world(stem, .05, r.h * CM, .03); const p = LAB_ASSETS.stem.at.xyl; r.at.xyl = world(C, p[0], 0, p[1]); r.at.slice = world(C, -.20, 0, -.36); r.at.cut = [X - .42 - .075, Y0 + P.c * CM, .04]; r.at.leaf = P.n ? [X - .42 + .28, Y0 + LV[0].h * CM + .18, .02] : no; r.at.fan = P.air === 'fan' ? [X - 1.18, 1.02, .1] : no; } } }); return r;
  };

  /* ---------- food moves down in the phloem ---------- */
  LAB.tree = (P, w) => { const ring = P.r !== 'none', deep = P.r === 'deep', store = ring ? max(0, 100 * (1 - w / 6)) : 100, water = deep ? 0 : ring ? clamp(100 * (1 - (w - 6) / 2), 0, 100) : 100, sag = deep ? smooth(w / 1.2) : ring ? smooth((w - 6.3) / 1.7) : 0; return { store, water, sag, bulge: ring && !deep ? 1 - exp(-w / 2.2) : 0 }; };
  R.food = (s, X) => {
    const g = group(s, X), B = new T.Group(); B.position.set(-.18, 0, .02); g.add(B); const Y0 = .40, Y1 = .95, YR = .70, HR = .040, rad = y => lerp(.150, .098, pow((y - Y0) / (Y1 - Y0), .7)); let bul = 0; const bulge = y => y > YR ? 1 + .42 * bul * exp(-pow((y - YR - HR - .012) / .035, 2)) : 1;
    /* part of a layer of the trunk: from f0 to f1 of the radius, around an open window at the front */
    const shell = (m, f0, f1, win, y0, y1, k = 1) => { const na = 64, ny = max(2, round((y1 - y0) / .012)), V = [], I = [], a0 = PI / 2 + win, a1 = PI / 2 - win + TAU, sec = [[f1, 0], [f0, 0]]; const g0 = new T.BufferGeometry(), idx = (l, i, j) => l * (na + 1) * (ny + 1) + j * (na + 1) + i; for (let l = 0; l < 2; l++) for (let j = 0; j <= ny; j++) for (let i = 0; i <= na; i++) V.push(0, 0, 0); const quad = (a, b, c, d) => I.push(a, b, c, a, c, d); for (let j = 0; j < ny; j++) for (let i = 0; i < na; i++) { quad(idx(0, i, j), idx(0, i, j + 1), idx(0, i + 1, j + 1), idx(0, i + 1, j)); quad(idx(1, i, j), idx(1, i + 1, j), idx(1, i + 1, j + 1), idx(1, i, j + 1)); } for (let i = 0; i < na; i++) { quad(idx(0, i, ny), idx(1, i, ny), idx(1, i + 1, ny), idx(0, i + 1, ny)); quad(idx(0, i, 0), idx(0, i + 1, 0), idx(1, i + 1, 0), idx(1, i, 0)); } if (win) for (let j = 0; j < ny; j++) { quad(idx(0, 0, j), idx(1, 0, j), idx(1, 0, j + 1), idx(0, 0, j + 1)); quad(idx(0, na, j), idx(0, na, j + 1), idx(1, na, j + 1), idx(1, na, j)); } g0.setIndex(I); g0.setAttribute('position', new T.Float32BufferAttribute(V, 3)); const pos = g0.attributes.position, upd = () => { let q = 0; for (const [f] of sec) for (let j = 0; j <= ny; j++) { const y = lerp(y0, y1, j / ny), r = rad(y) * f * k * bulge(y); for (let i = 0; i <= na; i++) { const a = lerp(a0, a1, i / na); pos.setXYZ(q++, r * cos(a), y, r * sin(a)); } } pos.needsUpdate = true; geo.computeVertexNormals(); }; const geo = g0; const mm = own(s, m); mm.side = T.DoubleSide; const o = new T.Mesh(lit(geo), mm); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; B.add(o); upd(); return { o, upd, mm }; };
    const W = [shell('woodv', .02, .70, 0, Y0 - .05, YR - HR), shell('woodv', .02, .70, 0, YR + HR, Y1 + .02)], wm = shell('woodv', .02, .70, 0, YR - HR, YR + HR), wt = shell('woodv', .02, .26, 0, YR - HR, YR + HR), PH = [shell('phm', .70, .84, .50, Y0 - .04, YR - HR), shell('phm', .70, .84, .50, YR + HR, Y1)], pm = shell('phm', .70, .84, .50, YR - HR, YR + HR), BK = [shell('brk', .84, 1, .98, Y0 - .04, YR - HR), shell('brk', .84, 1, .98, YR + HR, Y1)], bm = shell('brk', .84, 1, .98, YR - HR, YR + HR);
    const cr = new T.Group(); cr.position.y = Y1 - .02; cr.scale.set(1.42, 1.18, 1.42); cr.add(K.part('things', 'crown')); B.add(cr); const rt = new T.Group(); rt.position.y = Y0 + .02; rt.scale.set(1.35, 1.35, 1.0); rt.position.z = .03; const rmat = own(s, 'rootm'), rc = rmat.color.clone(); rt.add(K.part('things', 'troots', { rootm: rmat })); const flare = K.mesh(lit(new T.LatheGeometry([[.060, -.13], [.11, -.07], [.150, -.03], [.168, -.004], [.158, .012]].map(p => new T.Vector2(...p)), 48)), rmat, [0, Y0 - .005, 0]); B.add(rt, flare);
    const sb = new T.Mesh(lit(new T.BoxGeometry(1.0, .345, .62)), K.material('soilg')); sb.position.set(0, .195, 0); sb.renderOrder = 6; B.add(sb); B.add(K.mesh(lit(new T.BoxGeometry(1.06, .024, .68)), K.material('white'), [0, .012, 0])); const sf = K.mesh(lit(new T.BoxGeometry(.985, .35, .22)), K.material('soil'), [0, .199, -.195]); B.add(sf);
    const rod = (a, b) => { const A = new T.Vector3(...a), D3 = new T.Vector3(...b).sub(A), m = K.mesh(cyl(.0028, D3.length(), 8), K.material('dark'), null, false); m.position.copy(A).addScaledVector(D3, .5); m.quaternion.setFromUnitVectors(V1.set(0, 1, 0), D3.normalize()); B.add(m); }; rod([-.02, .50, .100], [-.30, .50, .10]); rod([.074, .56, .096], [.30, .56, .10]); rod([-.098, .84, .02], [-.30, .84, .04]);
    const lm = own(s, 'leaf'); lm.color.setHex(0x1d5a17); lm.roughness = .62; lm.clearcoat = .15; const lc = lm.color.clone(), dead = new T.Color(0x9a7a3a), tips = LAB_ASSETS.things.tips, LN = 6, lo = many(s, B, leafGeo, lm, tips.length * LN, true), lv = lo, sg = own(s, 'glucose'), wb = blue(s), NF = 54, NW = 30, fd = many(s, B, sph(.0115, 14, 10), sg, NF), wa = many(s, B, sph(.0095, 12, 9), wb, NW);
    const r = base({ g, D: 9, at: { crown: no, root: no, ring: no, bulge: no, wood: no, ph: no, bark: no }, own: { init() { }, end: () => T0 + r.D, draw(t) { const u = clamp((t - T0) / r.D, 0, 1), P = r.P, wk = r.wk = u * 8, q = r.q = LAB.tree(P, wk), ring = P.r !== 'none', deep = P.r === 'deep'; if (abs(bul - q.bulge) > .004 || q.bulge === 0 && bul) { bul = q.bulge; [W[1], PH[1], BK[1]].forEach(w => w.upd()); } pm.o.visible = bm.o.visible = !ring; wm.o.visible = !deep; wt.o.visible = deep; lm.color.copy(lc).lerp(dead, q.sag * .85); rmat.color.copy(rc).lerp(new T.Color(0x5a4028), (1 - q.store / 100) * .8);
      tips.forEach((p, i) => { for (let j = 0; j < LN; j++) { const a = atan2(-p[5], p[3]) + (j - 2.5) * 1.05 + sin(i * 3) * .3, k = .165 + .035 * sin(i * 5 + j * 2), e = lerp(.75 - .22 * ((j * 2.6 + i) % 5), -1.25, q.sag) + .02 * sin(t * 1.5 + i + j); lv.set(i * LN + j, mat(p[0] * 1.42, Y1 - .02 + p[1] * 1.18, p[2] * 1.42, 0, a, e, k)); } }); lv.done();
      const yTop = Y1 + .05, yBot = Y0 - .02; for (let i = 0; i < NF; i++) { const v = (t * .16 + i / NF) % 1, a = PI / 2 + (i % 2 ? 1 : -1) * (.56 + .10 * ((i * .618) % 1) * 2), stop = YR + HR + .012; let y = lerp(yTop, yBot, v), on = min(1, 14 * min(v, 1 - v)) * (1 - q.sag); if (ring && t > T0) { const slot = i / NF, pile = 1 - exp(-wk / 1.6); if (slot < pile * .75 && !deep) { y = stop + ((i * .37) % 1) * .085 * (.4 + pile); on = 1; } else if (y < stop) on = 0; } const yy = min(y, Y1), rr = rad(yy) * bulge(yy) * .85; fd.put(i, rr * cos(a), y, rr * sin(a), on); } fd.done(); for (let i = 0; i < NW; i++) { const v = (t * .20 + i / NW) % 1, y = lerp(yBot - .05, yTop + .04, v), a = PI / 2 + ((i * .618) % 1 - .5) * .80, rr = rad(clamp(y, Y0, Y1)) * .715 * bulge(y); const on = min(1, 14 * min(v, 1 - v)) * q.water / 100 * (deep && t > T0 ? 0 : 1); wa.put(i, rr * cos(a), y, rr * sin(a), on); } wa.done();
      const bx = X - .18; r.at.crown = [bx + .34, 1.42, .1]; r.at.root = [bx + .36, .22, .28]; r.at.ring = ring ? [bx + .27, YR, .08] : no; r.at.bulge = q.bulge > .5 ? [bx - .34, YR + .04, .09] : no; r.at.wood = [bx - .30, .50, .12]; r.at.ph = [bx + .30, .56, .12]; r.at.bark = [bx - .30, .84, .06]; } } }); return r;
  };
})();
/* ===== tabs ===== */
(function () {
  const LAB = window.LAB, F = LAB.fmt, vec = f => v => v.set(...f()), T0 = LAB.T0, C = LAB.C, { min, max, round, floor } = Math, OK = '#7fe0a0', D = [1.20, -.98, -.36], no = [0, -9, 0];
  const manual = () => LAB.app.mode === 'manual', opt = (v, label) => ({ v, label }), wipe = o => { for (const k in o) delete o[k]; }, last = (got, n, none) => { const q = Object.values(got).slice(-n); return q.length ? q : [none]; }, eq = s => s.done ? 'equation rest' : 'equation';

  /* ---------- 1 ---------- */
  const TI = {
    epi: ['Epidermis', 'Flat cells, wax outside', 'yes', 'protects the stem', 'Protection', 'One layer of flat cells covers the stem. A layer of wax on the outside keeps water in.', 'Epidermis cells'],
    col: ['Collenchyma', 'Long, thick corners', 'yes', 'bends without breaking', 'Support', 'Living cells with walls that are thick at the corners. They hold a young stem up and still let it bend and grow. The strings in celery are made of them.', 'Collenchyma cell'],
    par: ['Parenchyma', 'Round, thin walls', 'yes', 'stores and fills', 'Filling and storage', 'The most common plant tissue. Its large cells store water and food. Green ones make food with light.', 'Parenchyma cell'],
    scl: ['Sclerenchyma', 'Long, very thick walls', 'mostly dead', 'makes the plant stiff', 'Support', 'The walls contain hard lignin. Most of these cells are dead when they do their job. Jute and coconut husk are made of such fibres.', 'Sclerenchyma fibre'],
    phl: ['Phloem', 'Tubes with sieve plates', 'yes', 'carries food', 'Transport', 'Living tubes carry dissolved sugar from the leaves to all parts. The plates between the cells have holes like a sieve. Small companion cells keep the tubes alive.', 'Sieve tube, companion cell'],
    cam: ['Cambium', 'Small, thin walls', 'yes', 'makes new cells', 'Growth', 'This is meristematic tissue, the growth tissue of a plant. Its cells divide again and again and make the stem thicker. The other six tissues came from such cells.', 'Dividing cells'],
    xyl: ['Xylem', 'Empty, strong pipes', 'pipes are dead', 'carries water up', 'Transport', 'Dead, empty cells form long pipes. Water and minerals rise in them from the roots to the leaves. Their hard walls support the plant too.', 'Pipe of xylem']
  }, KT = ['epi', 'col', 'par', 'scl', 'phl', 'cam', 'xyl'];
  LAB.tabs.push({
    nav: 'Inside a stem', title: 'What is inside a stem?', startLabel: 'Lift it out', again: 'Lift it out again', hold: 1.0,
    explain: 'A thin stem is built from seven tissues. Choose one: it rises out of the cut stem, and one part of it appears enlarged and open on the right.',
    params: [{ key: 'k', type: 'choice', label: 'Tissue', def: 'epi', options: KT.map(k => opt(k, TI[k][0])) }],
    reads: [{ k: 's', label: 'Its cells', c: 'cyan' }, { k: 'l', label: 'Alive at work?', c: 'net' }, { k: 'j', label: 'Main job', c: 'teal' }, { k: 'g', label: 'Group', c: 'amber' }],
    steps: ['Choose each tissue and look where it sits in the stem.', 'Turn the enlarged cell. Compare the walls: which are thin, which are thick?', 'Find the two tissues that carry something. What moves in each one, and which way?', 'Find the tissues that hold the stem up. Which of them is alive?', 'Predict: what happens to a stem that has no cambium?'],
    remember: ['Growth: meristematic tissue divides and makes new cells.', 'Support and filling: parenchyma, collenchyma and sclerenchyma.', 'Transport: xylem carries water up, phloem carries food.'],
    auto: KT.map(k => ({ set: { k }, say: `${TI[k][0]}: ${TI[k][3]}.` })),
    note: 'The stem is a simplified model, much larger than life, with fewer and larger cells. The colours imitate a stained slice under a microscope, not nature. The enlarged cells have different scales; real fibres are much longer.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.tour(s, 0), mon = s.display(...D), q = () => TI[s.P.k];
      Object.assign(s, { cam: { target: [.08, .66, 0], dir: [.03, .24, 1], w: 3.0, h: 1.72, wNarrow: 2.15, tNarrow: [-.10, .74, 0] }, manual() { s.reset(); }, targets: () => [r.g], onParam: () => 'play',
        sync() { r.draw(s.t); LAB.board(mon, s.P.k, { title: q()[0], rows: [['Cells', q()[1], C.K], ['Alive', q()[2], C.E], ['Job', q()[3], C.P]], foot: q()[4].toUpperCase(), big: 34, px: 40 }); },
        read: () => ({ r: { s: q()[1], l: q()[2], j: q()[3], g: q()[4] }, verdict: [eq(s), q()[0] + ': ' + q()[3], q()[5]] }),
        labels: [{ cls: 'gold', pr: 9, text: () => q()[0], at: vec(() => r.at.t), lift: 30 }, { cls: 'cyan', pr: 8, text: () => q()[6], at: vec(() => r.at.c), lift: 12 }, { cls: 'teal', pr: 6, text: () => s.P.k === 'xyl' ? 'Water goes up' : s.P.k === 'phl' ? 'Sugar moves here' : '', at: vec(() => r.at.b), lift: 4 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 2 ---------- */
  const GP = { root: ['Onion roots', 'at the tips', 'Tips kept', 'Tips cut off', 'length', 'Growth tissue at the tip', 'Apical meristem'], trunk: ['Tree trunk', 'ring under the bark', 'Tree: has cambium', 'Bamboo: no cambium', 'width', 'Cambium', 'Lateral meristem'], grass: ['Grass', 'at the base', 'Only mown', 'Cut below the base', 'height', 'Growth tissue at the base', 'Intercalary meristem'] }, cm = v => F(v, 1) + ' cm';
  LAB.tabs.push({
    nav: 'Growth', title: 'Where does a plant grow?', startLabel: 'Let them grow', again: 'Grow again', hold: 1.6, table: true, tableTitle: 'Your measurements',
    explain: 'A plant grows only at places with growth tissue, shown in pink. Compare the two sides: the left one keeps its growth tissue, the right one loses it or never had it.',
    params: [{ key: 'p', type: 'choice', label: 'Plant part', def: 'root', options: Object.keys(GP).map(k => opt(k, GP[k][0])) }, { key: 'd', type: 'range', label: 'Cut on day', min: 1, max: 5, step: 1, def: 3, fmt: v => 'day ' + v, show: s => s.P.p !== 'trunk' }],
    reads: [{ k: 't', label: 'Time' }, { k: 'w', label: 'Growth tissue', c: 'net' }, { k: 'a', label: 'Left', c: 'cyan' }, { k: 'b', label: 'Right', c: 'amber' }],
    steps: ['Let the onion roots grow. What happens on the day of the cut?', 'Watch the black ink rings on the front root. Between which rings does the root get longer?', 'Compare the tree with the bamboo after ten years.', 'Why can you mow a lawn every week, and it still grows?', 'Predict the right length when you cut one day later. Then test it.'],
    remember: ['Tissue at the tips (apical meristem) makes roots and stems longer.', 'Cambium (lateral meristem) makes stems and roots thicker. It adds wood on its inside, and one year often shows as one ring.', 'Tissue at the base of leaves or stem pieces (intercalary meristem) lets grass grow again after mowing.'],
    auto: [{ set: { p: 'root', d: 3 }, say: 'Without their tips, roots stop growing longer.' }, { set: { p: 'trunk' }, say: 'Cambium makes the tree thicker, ring by ring.' }, { set: { p: 'grass', d: 3 }, say: 'Grass grows from its base, so mowing does not stop it.' }],
    note: 'Growth speeds are typical, simplified values. The cambium is drawn much too thick; in life it is thinner than paper. A real cut root can form new side roots, which are not shown. Bamboo gets its full width as a young shoot. Real bark splits as the trunk grows.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.growth(s, 0), mon = s.display(1.24, -.98, -.36), got = {}, G = () => GP[s.P.p], Q = () => LAB.GROW[s.P.p], now = () => LAB.grown(s.P, r.d || 0), un = () => Q().unit + ' ' + F(r.d || 0, Q().unit === 'day' ? 1 : 0), cutd = () => s.P.p !== 'trunk' && (r.d || 0) >= s.P.d;
      Object.assign(s, { cam: { target: [.08, .50, 0], dir: [.03, .30, 1], w: 3.0, h: 1.74, wNarrow: 1.95, tNarrow: [-.20, .56, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) { const [a, b] = now(), k = s.P.p + s.P.d; delete got[k]; got[k] = [G()[0], s.P.p === 'trunk' ? '–' : 'day ' + s.P.d, cm(a), cm(b)]; } },
        sync() { r.draw(s.t); const n = 60, T = Q().T, k = floor((r.d || 0) / T * n), A = [[], []]; for (let i = 0; i <= k; i++) { const v = LAB.grown(s.P, i / n * T); A[0].push(+v[0].toFixed(1)); A[1].push(+v[1].toFixed(1)); } LAB.curves(mon, [s.P.p, s.P.d, k].join(), { title: G()[0] + ': ' + G()[4] + ' in cm', max: s.P.p === 'trunk' ? 20 : 8, n, lines: [[A[0], C.K, 'left'], [A[1], C.E, 'right']], foot: G()[6] + ': ' + G()[1] }); },
        read() { const [a, b] = now(), p = s.P.p; return { r: { t: un(), w: G()[1], a: cm(a), b: cm(b) }, table: { head: ['Part', { t: 'Cut on', c: 'net' }, { t: 'Left', c: 'cyan' }, { t: 'Right', c: 'amber' }], rows: last(got, 5, ['–', '–', '–', '–']) },
          verdict: s.t <= T0 ? ['equation', 'Which side will grow?', 'Look for the pink tissue first.'] : p === 'trunk' ? [eq(s), s.done ? `${F(a - b, 0)} cm wider` : 'The tree gets thicker', 'The pink ring makes new wood on its inside and new phloem on its outside. The bamboo has no such ring, so it keeps its width.'] : !cutd() ? [eq(s), 'Both sides grow', 'So far both sides are the same.'] : p === 'root' ? [eq(s), 'The right roots stopped', 'The growth tissue was cut off with the tips. The old part of a root does not get longer: look at the ink rings.'] : [eq(s), 'The mown grass grows on', 'Mowing removes only the old tips. The growth tissue at the base stays and pushes the blades up. On the right it was cut away too.'] }; },
        labels: [{ cls: 'cyan', pr: 9, text: () => G()[2], at: vec(() => r.at.a), lift: 6 }, { cls: 'amber', pr: 9, text: () => s.P.p === 'trunk' || cutd() ? G()[3] : 'Cut on day ' + s.P.d, at: vec(() => r.at.b), lift: 6 }, { cls: 'net', pr: 8, text: () => G()[5], at: vec(() => r.at.tipA), lift: -22 }, { cls: 'teal', pr: 7, text: () => s.P.p === 'trunk' ? 'Year rings' : 'Ink marks', at: vec(() => r.at.mark), lift: s2() }, { cls: 'gold', pr: 6, text: () => s.P.p === 'root' ? 'Cut tips' : s.P.p === 'trunk' ? '' : 'No growth tissue left', at: vec(() => r.at.cut), lift: 14 }] });
      function s2() { return 10; }
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  const MN = ['Soft tissue only', '+ collenchyma', '+ fibres'], ML = ['Parenchyma only', 'With collenchyma', 'With collenchyma and sclerenchyma'], WN = { wet: 'Full of water', dry: 'Wilted' };
  LAB.tabs.push({
    nav: 'Support', title: 'What keeps a stem from hanging down?', startLabel: 'Hang the load', again: 'Hang it again', hold: 1.6, table: true, tableTitle: 'Your measurements',
    explain: 'One end of a stem is held in a clamp. Choose the tissues in the stem, its water and the load. How far does the free end drop?',
    params: [{ key: 'm', type: 'choice', label: 'Tissues in the stem', def: 0, options: MN.map((q, i) => opt(i, q)) }, { key: 'w', type: 'choice', label: 'Water in the cells', def: 'wet', options: Object.keys(WN).map(k => opt(k, WN[k])) }, { key: 'f', type: 'choice', label: 'Load at the end', def: 5, options: [0, 5, 20, 100].map(v => opt(v, v ? v + ' g' : 'none')) }],
    reads: [{ k: 'd', label: 'The end drops by', c: 'amber' }, { k: 'f', label: 'Weight of the load', c: 'cyan' }, { k: 'x', label: 'Stiffness compared with fresh soft tissue', c: 'teal' }, { k: 'w', label: 'Water', c: 'net' }],
    steps: ['Test the soft stem without a load. It bends under its own weight.', 'Let the soft stem wilt. What changes, and why?', 'Add collenchyma, then fibres. Compare the drop with the same load.', 'Find the only stem that carries 100 g well.', 'Fibres stay stiff in a wilted stem. Why does water not matter for them?'],
    remember: ['Soft parenchyma is firm only while its cells are full of water.', 'Collenchyma is a living support that can still bend.', 'Sclerenchyma has thick walls with lignin. It stays stiff even without water.'],
    auto: [{ set: { m: 0, w: 'wet', f: 5 }, say: 'Soft tissue only: the stem bends a lot.' }, { set: { m: 0, w: 'dry', f: 5 }, say: 'Soft and wilted: the stem hangs straight down.' }, { set: { m: 1, w: 'wet', f: 5 }, say: 'Collenchyma helps the stem.' }, { set: { m: 1, w: 'wet', f: 100 }, say: '100 grams are too much for it.' }, { set: { m: 2, w: 'dry', f: 100 }, say: 'Fibres carry 100 grams, even in a wilted stem.' }],
    note: 'Calculated for a stem 15 cm long and 6 mm thick, with its own weight of 4 g. Stiffness values are typical and differ between plants. A real soft stem would fold under a large load.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.support(s, 0), mon = s.display(1.24, -.98, -.36), got = {}, dr = () => s.t > T0 ? r.b.drop * 100 : 0, fin = () => r.full.drop * 100, st = () => LAB.stiff(s.P) / LAB.stiff({ m: 0, w: 'wet' }), xs = v => v < 10 ? F(v, v < .1 ? 2 : 1) + ' ×' : round(v) + ' ×', rate = v => v < 2 ? 'stays nearly straight' : v < 7 ? 'bends' : 'hangs down';
      Object.assign(s, { cam: { target: [.08, .66, 0], dir: [.03, .16, 1], w: 3.0, h: 1.84, wNarrow: 2.1, tNarrow: [-.18, .72, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) { const k = s.P.m + s.P.w + s.P.f; delete got[k]; got[k] = [MN[s.P.m], WN[s.P.w], s.P.f + ' g', cm(fin())]; } },
        sync() { r.draw(s.t); LAB.board(mon, [s.P.m, s.P.w, s.P.f, cm(dr())].join('|'), { title: ML[s.P.m], rows: [['Load', s.P.f + ' g', C.K], ['Water', WN[s.P.w], C.P], ['Drop of the end', cm(dr()), C.E]], foot: s.t > T0 + 1.5 ? rate(fin()) : 'the stem is 15 cm long', px: 40, big: 40 }); },
        read: () => ({ r: { d: cm(dr()), f: s.P.f ? F(s.P.f * 9.81, 0) + ' mN' : 'no load', x: xs(st()), w: WN[s.P.w] }, table: { head: ['Tissues', { t: 'Water', c: 'net' }, { t: 'Load', c: 'cyan' }, { t: 'Drop', c: 'amber' }], rows: last(got, 6, ['–', '–', '–', '–']) },
          verdict: s.t <= T0 ? ['equation', 'How far will it drop?', 'Make a guess first.'] : [eq(s), `The stem ${rate(fin())}`, s.P.m === 0 ? s.P.w === 'dry' ? 'The cells have lost water. They are limp like a flat ball, and nothing else holds the stem.' : 'Only the water pressure in the soft cells holds the stem. That is not much.' : s.P.m === 1 ? 'The collenchyma lies near the edge of the stem. There it works best against bending.' : 'The hard walls of the fibres hold the stem. They work without water, because they are not filled like a balloon.'] }),
        labels: [{ cls: 'gold', pr: 9, text: () => 'Drop ' + cm(dr()), at: vec(() => r.at.tip), lift: 22 }, { cls: 'cyan', pr: 7, text: () => s.P.f + ' g', at: vec(() => r.at.w), lift: -26 }, { cls: 'amber', pr: 6, text: 'Parenchyma', at: vec(() => r.at.soft), lift: -64 }, { cls: 'teal', pr: 7, text: 'Collenchyma', at: vec(() => r.at.col), lift: 14 }, { cls: 'net', pr: 8, text: 'Sclerenchyma', at: vec(() => r.at.scl), lift: -14 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 4 ---------- */
  const AN = { still: 'Still air', fan: 'Fan on' };
  LAB.tabs.push({
    nav: 'Water up', title: 'How does water reach the leaves?', startLabel: 'Watch one hour', again: 'Watch again', hold: 1.6, table: true, tableTitle: 'Your measurements',
    explain: 'A cut stem stands in water with blue dye. The dye shows the way of the water. Choose the number of leaves and the air. The slice on the right shows the stem at the height of the glowing ring.',
    params: [{ key: 'n', type: 'choice', label: 'Leaves', def: 4, options: [0, 2, 4, 6].map(v => opt(v, String(v))) }, { key: 'air', type: 'choice', label: 'Air', def: 'still', options: Object.keys(AN).map(k => opt(k, AN[k])) }, { key: 'c', type: 'range', label: 'Height of the slice', min: 5, max: 19, step: 1, def: 12, unit: 'cm', dec: 0 }],
    reads: [{ k: 't', label: 'Time' }, { k: 'h', label: 'Dye has reached', c: 'cyan' }, { k: 'v', label: 'Speed of the dye', c: 'net' }, { k: 'u', label: 'Water used', c: 'teal' }],
    steps: ['Start with four leaves. Which part of the slice turns blue?', 'Remove all leaves. What happens to the speed?', 'Use six leaves and the fan. Compare the speeds.', 'Move the slice up and down. Where does the blue end?', 'Explain why clothes and leaves both lose water faster in the wind.'],
    remember: ['Water rises only in the xylem, not in the whole stem.', 'Leaves lose water to the air. This is called transpiration. It pulls new water up through the xylem.', 'More leaves and moving air mean faster water flow.'],
    auto: [{ set: { n: 4, air: 'still', c: 12 }, say: 'The dye climbs, and only the xylem turns blue.' }, { set: { n: 0, air: 'still', c: 12 }, say: 'Without leaves almost nothing moves.' }, { set: { n: 6, air: 'fan', c: 12 }, say: 'Wind and many leaves: the water rises fast.' }],
    note: 'One hour runs in 8 seconds. Simple model: each leaf loses 0.15 ml an hour, or 0.35 ml with the fan. The stem is drawn clear and too thick. Blue dots stand for vapour, which you cannot see in life.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.water(s, 0), mon = s.display(1.24, -.98, -.36), got = {}, q = () => LAB.sip(s.P), hh = () => min(LAB.STEM, r.h || 4);
      Object.assign(s, { cam: { target: [.08, .56, 0], dir: [.03, .20, 1], w: 3.0, h: 1.80, wNarrow: 2.0, tNarrow: [-.05, .74, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: k => k === 'c' ? '' : 'play', after() { if (manual()) { const k = s.P.n + s.P.air; delete got[k]; got[k] = [String(s.P.n), AN[s.P.air], F(q().v, 0) + ' cm/h', F(q().ml, 2) + ' ml']; } },
        sync() { r.draw(s.t); const n = 60, k = floor((r.min || 0) / 60 * n), A = []; for (let i = 0; i <= k; i++) A.push(+min(LAB.STEM, 4 + q().v * i / n).toFixed(1)); LAB.curves(mon, [s.P.n, s.P.air, k].join(), { title: 'Height of the dye in cm', max: 20, n, lines: [[A, C.K, 'height']], foot: s.P.n ? 'only the xylem carries water' : 'no leaves, almost no pull' }); },
        read: () => ({ r: { t: round(r.min || 0) + ' min', h: F(hh(), 1) + ' cm', v: F(q().v, 0) + ' cm per hour', u: F(r.used || 0, 2) + ' ml' }, table: { head: ['Leaves', { t: 'Air', c: 'amber' }, { t: 'Speed', c: 'net' }, { t: 'Used', c: 'teal' }], rows: last(got, 6, ['–', '–', '–', '–']) },
          verdict: s.t <= T0 ? ['equation', 'Where will the dye go?', 'Will the whole stem turn blue?'] : hh() >= LAB.STEM ? [eq(s), 'The dye is at the top', 'The leaves pull water up through the xylem. The other tissues stay clear.'] : s.P.n === 0 ? [eq(s), 'Hardly any flow', 'There are no leaves that lose water, so almost nothing pulls the water up.'] : r.blue ? [eq(s), 'The xylem in the slice is blue', 'The dye has passed the glowing ring. Only the pipes of the xylem carry it.'] : [eq(s), 'The dye is climbing', 'Each leaf loses water to the air and pulls new water up.'] }),
        labels: [{ cls: 'cyan', pr: 9, text: () => 'Dye ' + F(hh(), 1) + ' cm', at: vec(() => r.at.dye), lift: 4 }, { cls: 'gold', pr: 8, text: () => 'Slice at ' + s.P.c + ' cm', at: vec(() => r.at.slice), lift: 14 }, { cls: 'net', pr: 8, text: 'Xylem', at: vec(() => r.at.xyl), lift: -40 }, { cls: 'teal', pr: 7, text: 'Water vapour leaves', at: vec(() => r.at.leaf), lift: 24 }, { cls: 'amber', pr: 5, text: 'Fan', at: vec(() => r.at.fan), lift: 8 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  const RN = { none: 'No cut', bark: 'Bark and phloem', deep: 'Wood as well' }, pc = v => round(v) + ' %';
  LAB.tabs.push({
    nav: 'Food down', title: 'What happens if you cut a ring into a tree?', startLabel: 'Watch 8 weeks', again: 'Watch again', hold: 1.8, table: true, tableTitle: 'Your experiments',
    explain: 'Leaves make sugar, and the roots need it. Sugar travels in the phloem, close under the bark. Water travels in the xylem, the wood. Cut a ring and see what is missing.',
    params: [{ key: 'r', type: 'choice', label: 'Cut a ring out of', def: 'none', options: Object.keys(RN).map(k => opt(k, RN[k])) }],
    reads: [{ k: 't', label: 'Time' }, { k: 'w', label: 'Water to the leaves', c: 'cyan' }, { k: 'f', label: 'Food store in the roots', c: 'amber' }, { k: 'l', label: 'Leaves', c: 'teal' }],
    steps: ['Watch the tree without a cut. Which way do the blue and the yellow balls go?', 'Cut away a ring of bark and phloem. Where does the sugar pile up?', 'The leaves look healthy for weeks after this cut. Why?', 'Cut into the wood as well. Why does the tree wilt much sooner?', 'Explain why you must never peel a ring of bark off a living tree.'],
    remember: ['Phloem carries sugar from the leaves to the roots and to all growing parts.', 'Xylem carries water and minerals from the roots to the leaves.', 'Without its phloem a tree dies slowly: the roots starve first.'],
    auto: [{ set: { r: 'none' }, say: 'Sugar moves down in the phloem, water moves up in the wood.' }, { set: { r: 'bark' }, say: 'Sugar piles up above the ring, and the roots starve.' }, { set: { r: 'deep' }, say: 'Without the wood no water reaches the leaves.' }],
    note: 'A thought experiment: do not try it on a real tree. The times are simplified; a real tree can live on its stores for months. Balls stand for dissolved sugar and water. Phloem can also carry sugar up, to fruits and buds.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.food(s, 0), mon = s.display(1.24, -.98, -.36), got = {}, q = () => LAB.tree(s.P, r.wk || 0), lf = v => v < .1 ? 'fresh' : v < .7 ? 'wilting' : 'wilted';
      Object.assign(s, { cam: { target: [.12, .68, 0], dir: [.05, .17, 1], w: 2.8, h: 1.80, wNarrow: 1.7, tNarrow: [-.26, .80, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) { const k = s.P.r; delete got[k]; got[k] = [RN[k], pc(q().water), pc(q().store), lf(q().sag)]; } },
        sync() { r.draw(s.t); const n = 64, k = floor((r.wk || 0) / 8 * n), A = [], B = []; for (let i = 0; i <= k; i++) { const v = LAB.tree(s.P, i / n * 8); A.push(round(v.water)); B.push(round(v.store)); } LAB.curves(mon, [s.P.r, k].join(), { title: 'Water flow and root store, in %', max: 100, n, lines: [[A, C.K, 'water'], [B, C.E, 'root store']], foot: s.P.r === 'none' ? 'both transport tissues work' : s.P.r === 'bark' ? 'the phloem is cut' : 'phloem and xylem are cut' }); },
        read() { const v = q(), w = r.wk || 0; return { r: { t: 'week ' + F(w, 1), w: pc(v.water), f: pc(v.store), l: lf(v.sag) }, table: { head: ['Ring cut out of', { t: 'Water', c: 'cyan' }, { t: 'Root store', c: 'amber' }, { t: 'Leaves', c: 'teal' }], rows: last(got, 3, ['–', '–', '–', '–']) },
          verdict: s.t <= T0 ? ['equation', 'What will be missing first?', 'Food in the roots or water in the leaves?'] : s.P.r === 'none' ? [eq(s), 'Both ways are open', 'Sugar goes down in the phloem and feeds the roots. Water goes up in the wood.'] : s.P.r === 'deep' ? [eq(s), 'No water, no food', 'The ring cuts both transport tissues. The leaves dry out within days.'] : v.sag > .1 ? [eq(s), 'Now the leaves suffer too', 'The starved roots die and take up no more water. So the whole tree dies.'] : [eq(s), 'The roots are starving', 'Water still rises in the wood, so the leaves look fine. But sugar cannot pass the ring. It piles up and the bark swells above it.'] }; },
        labels: [{ cls: 'teal', pr: 5, text: 'Leaves make sugar', at: vec(() => r.at.crown), lift: 14 }, { cls: 'amber', pr: 9, text: 'Phloem: food', at: vec(() => r.at.ph), lift: 4 }, { cls: 'cyan', pr: 8, text: 'Wood (xylem): water', at: vec(() => r.at.wood), lift: 4 }, { cls: 'gold', pr: 6, text: 'Bark', at: vec(() => r.at.bark), lift: 4 }, { cls: 'net', pr: 9, text: 'Ring cut', at: vec(() => r.at.ring), lift: 0 }, { cls: 'amber', pr: 7, text: 'Sugar piles up', at: vec(() => r.at.bulge), lift: 4 }, { cls: 'gold', pr: 4, text: () => 'Root store ' + pc(q().store), at: vec(() => r.at.root), lift: 2 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 ---------- */
  const won = new Set(), KEYS = [1, 2, 3, 4, 5], ABC = ['A', 'B', 'C'], MIS = {
    1: { n: 'Short roots', g: 'growth', P: { p: 'root', d: 2 }, q: 'The roots on the right stopped growing. What did they lose?', o: ['Their water', 'Their growth tissue', 'Their xylem'], ok: 1, why: 'The tissue that makes a root longer sits at the tip. It was cut off.', no: 'Both jars hold the same water. What lies at the bottom of the right jar?' },
    2: { n: 'Limp stem', g: 'support', P: { m: 0, w: 'dry', f: 5 }, q: 'This stem has no water left. Which tissue would still keep it stiff?', o: ['More parenchyma', 'More epidermis', 'Sclerenchyma'], ok: 2, why: 'Its thick walls contain lignin. They are stiff even when the cells are dead and dry.', no: 'Look for a tissue that does not need water pressure to be stiff.' },
    3: { n: 'Lazy dye', g: 'water', P: { n: 0, air: 'still', c: 12 }, q: 'The dye hardly climbs. What would speed it up most?', o: ['Leaves and wind', 'A thicker bark', 'More dye'], ok: 0, why: 'Leaves lose water to the air, faster in wind. This pulls new water up the xylem.', no: 'What pulls water up a stem? Compare this stem with the ones in tab 4.' },
    4: { n: 'Swollen bark', g: 'food', P: { r: 'bark' }, q: 'Why does the bark swell above the ring?', o: ['Water cannot rise', 'Sugar cannot go down', 'The tree grows new leaves'], ok: 1, why: 'The phloem is cut. Sugar from the leaves cannot pass and piles up above the ring.', no: 'Look at the balls. Which colour stops at the ring?' },
    5: { n: 'Many years', g: 'growth', P: { p: 'trunk', d: 3 }, q: 'What makes the tree thicker while the bamboo keeps its width?', o: ['The cambium', 'The tip of the stem', 'The bark'], ok: 0, why: 'The cambium lies between bark and wood and adds new wood on its inside, year after year.', no: 'Find the thin pink ring. Which of the two stems has it?' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'Can you help these plants?', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems about plant tissues. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['Meristematic tissue makes a plant longer and thicker.', 'Collenchyma and sclerenchyma support. Water pressure helps the soft parenchyma.', 'Xylem: water up. Phloem: food to all parts.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'Why did these roots stop?', 'What would keep this stem stiff?', 'How could the dye climb faster?', 'Why does the bark swell here?', 'Why does only one of them get thicker?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5.',
    build() {
      const s = LAB.stage(), mon = s.display(1.24, -.98, -.36), m = () => MIS[s.P.k], good = () => s.P.ans === m().ok, rig = {}, make = k => { const n = MIS[k].g; let r = rig[n]; if (!r) { r = rig[n] = LAB.rigs[n](s, 0); const st = r.start; r.start = () => st(Object.assign({}, MIS[s.P ? s.P.k : k].P)); r.start(); r.draw(0); } return r; }, cur = () => make(s.P ? s.P.k : 1), show = () => { const c = cur(); for (const k in rig) rig[k].g.visible = rig[k] === c; };
      const L = { 1: () => ['Left', 'a', 'Right', 'b'], 2: () => ['Parenchyma only', 'soft', '5 g', 'w'], 3: () => ['Dye', 'dye', good() ? 'Xylem' : '', 'xyl'], 4: () => [good() ? 'Sugar piles up' : 'Swollen bark', 'bulge', 'Ring cut', 'ring'], 5: () => ['Tree', 'a', 'Bamboo', 'b'] }, lab = i => ({ text: () => L[s.P.k]()[i], at: vec(() => cur().at[L[s.P.k]()[i + 1]] || no) });
      Object.assign(s, { cam: { target: [.08, .62, .02], dir: [.04, .24, 1], w: 3.0, h: 1.92, wNarrow: 2.1, tNarrow: [-.15, .74, .02] }, passed: () => won, manual() { s.P.ans = -1; s.reset(); }, targets: () => [cur().g],
        onParam(k) { if (k === 'k') { s.P.ans = -1; s.reset(); return ''; } if (good()) won.add(s.P.k); return 'play'; }, action(k, a) { if (a === 'next') { s.P.k = s.P.k % 5 + 1; s.P.ans = -1; s.reset(); return 'stop'; } },
        sync() { const q = m(), g = good(); show(); cur().draw(s.t); LAB.board(mon, s.P.k + '|' + s.P.ans, { title: `Problem ${s.P.k}: ${q.n}`, rows: q.o.map((o, i) => [ABC[i], o, s.P.ans === i ? g ? OK : C.H : C.T]), foot: s.P.ans < 0 ? 'A, B or C?' : g ? 'CORRECT' : 'NOT YET', big: 34 }); },
        read() { const q = m(); return { r: { a: q.o[0], b: q.o[1], c: q.o[2], y: s.P.ans < 0 ? 'Not yet' : ABC[s.P.ans] }, verdict: s.P.ans < 0 ? ['equation', `Problem ${s.P.k}: ${q.n}`, q.q] : good() ? ['equation rest', 'Correct', q.why] : ['equation', 'Not yet', q.no] }; },
        labels: [{ cls: 'gold', pr: 8, lift: 18, ...lab(0) }, { cls: 'teal', pr: 7, lift: 10, ...lab(2) }] });
      return LAB.source(s, cur);
    }
  });
})();
/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const PAGES = ['tour', 'growth', 'support', 'water', 'food', 'challenge'];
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
    if (!['dais', 'kit', 'tools', 'stem', 'cells', 'things', 'plant', 'pipes'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

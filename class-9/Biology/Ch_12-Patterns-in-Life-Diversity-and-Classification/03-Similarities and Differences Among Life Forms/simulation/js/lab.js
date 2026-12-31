/* Similarities and Differences Among Life Forms. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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
/* Numbers, materials and the reader for the modelled parts in /assets. */
(function () {
  const LAB = window.LAB = window.LAB || {}, T = THREE, K = LAB.kit = {}, AS = window.LAB_ASSETS = window.LAB_ASSETS || {};
  LAB.life = {};
  const rawHex = T.Color.prototype.setHex; T.Color.prototype.setHex = function (h) { return rawHex.call(this, h).convertSRGBToLinear(); }; // colours are given in sRGB, light is computed in linear
  const clamp = K.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  K.lerp = (a, b, t) => a + (b - a) * t; K.smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }; K.step = (x, a, b) => K.smooth((x - a) / (b - a));
  K.rng = (a = 7) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const memo = {}; K.once = (key, make) => memo[key] || (memo[key] = make());

  /* ---------- modelled parts ---------- */
  const bytes = s => { const b = atob(s), n = b.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = b.charCodeAt(i); return a.buffer; };
  const geoOf = d => {
    if (d._g) return d._g; const p = new Uint16Array(bytes(d.p)), n = p.length / 3, P = new Float32Array(n * 3), g = new T.BufferGeometry(), N0 = new Int16Array(bytes(d.n)), N = new Int16Array(n * 4);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { P[3 * i + k] = d.lo[k] + p[3 * i + k] / 65535 * d.sp[k]; N[4 * i + k] = clamp(N0[3 * i + k] * 1.142, -32767, 32767); }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(N, 4), 3, 0, true)); g.setAttribute('a4', new T.BufferAttribute(new Uint8Array(bytes(d.a)), 4, true)); g.setAttribute('uv', d.u ? new T.BufferAttribute(new Uint16Array(bytes(d.u)), 2, true) : new T.BufferAttribute(new Uint8Array(n * 2), 2, true));
    g.setIndex(new T.BufferAttribute(d.b ? new Uint32Array(bytes(d.i)) : new Uint16Array(bytes(d.i)), 1)); g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.shared = true; d.p = d.n = d.a = d.i = d.u = null; return d._g = g;
  };
  /* pictures for the surfaces; everything waits until they are decoded */
  const texOf = (set, id, k) => K.once(set + id + k, () => { const im = new Image(), t = new T.Texture(im); if (k === 'c') t.encoding = T.sRGBEncoding; t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; K.wait.push(new Promise(ok => { im.onload = () => { t.needsUpdate = true; if (LAB.engine) LAB.engine.dirty = true; ok(); }; im.onerror = ok; })); im.src = AS[set].tex[id][k]; return t; });
  K.wait = [];

  /* ---------- materials ----------
     patch(material, id, {u: uniforms, vh/v: vertex code, fh/f: colour code, nm: normal code, end: final code}) can be used several times on one material. */
  const patch = K.patch = (m, id, o) => {
    const L = m.userData.px = (m.userData.px || []).concat([[id, o]]);
    m.onBeforeCompile = sh => { for (const [, q] of L) { Object.assign(sh.uniforms, q.u || {}); const V = (a, b) => { sh.vertexShader = sh.vertexShader.replace(a, b); }, F = (a, b) => { sh.fragmentShader = sh.fragmentShader.replace(a, b); };
      if (q.vh) V('#include <common>', '#include <common>\n' + q.vh); if (q.vn) V('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + q.vn); if (q.v) V('#include <begin_vertex>', '#include <begin_vertex>\n' + q.v); if (q.fh) F('#include <common>', '#include <common>\n' + q.fh); if (q.cut) F('#include <logdepthbuf_fragment>', '#include <logdepthbuf_fragment>\n' + q.cut); if (q.f) F('#include <color_fragment>', '#include <color_fragment>\n' + q.f); if (q.nm) F('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + q.nm); if (q.pre) F('#include <tonemapping_fragment>', q.pre + '\n#include <tonemapping_fragment>'); if (q.end) F('#include <dithering_fragment>', '#include <dithering_fragment>\n' + q.end); } };
    m.customProgramCacheKey = () => L.map(q => q[0]).join('|'); return m;
  };
  const NOISE = '\n#ifndef NZ\n#define NZ\nfloat h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n#endif\n';
  K.NOISE = NOISE;
  /* clear bodies: nearly invisible face-on, stronger towards the edge, bright where they reflect a lamp */
  const glass = K.glass = (m, base, edge, pw = 2.2) => patch(m, 'glass' + base + edge + pw, { pre: `{float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),${pw.toFixed(2)});float sp=dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.333));float a=mix(${base.toFixed(3)},${edge.toFixed(3)},fr)*opacity;float w=clamp(sp*.42,0.,.75)*opacity;gl_FragColor=vec4(mix(mix(diffuseColor.rgb,diffuseColor.rgb*.45,fr),vec3(1.25),w/(w+a+1e-4)),clamp(a+w*(1.-a),0.,1.));}` });
  /* build a material from its short description; o.sel: highlight, o.win: cut-open window, o.pre: movement of the vertices */
  K.make = (set, name, o = {}) => {
    const d = Object.assign({}, AS[set].mats[name], o.mat || {}), q = { color: d.color === undefined ? 0xffffff : d.color, roughness: d.rough === undefined ? .5 : d.rough, metalness: d.metal || 0 }, phys = d.coat !== undefined;
    if (d.tex) { q.map = texOf(set, d.tex, 'c'); if (AS[set].tex[d.tex].n) { q.normalMap = texOf(set, d.tex, 'n'); q.normalScale = new T.Vector2(d.bump || 1, d.bump || 1); } } if (d.em) { q.emissive = new T.Color(1, 1, 1).multiplyScalar(d.em); if (d.tex) q.emissiveMap = q.map; else q.emissive = new T.Color(d.color || 0xffffff).multiplyScalar(d.em); }
    if (phys) { q.clearcoat = d.coat; q.clearcoatRoughness = d.coatr === undefined ? .2 : d.coatr; } if (d.two) q.side = T.DoubleSide; if (d.glass || d.op) { q.transparent = true; q.depthWrite = !!d.dw; if (d.op) q.opacity = d.op; }
    const m = new (phys ? T.MeshPhysicalMaterial : T.MeshStandardMaterial)(q);
    patch(m, d.flat ? 'a4f' : 'a4', { vh: 'attribute vec4 a4;varying vec4 vA4;varying vec3 vPw;', v: 'vA4=a4;vPw=position;', fh: 'varying vec4 vA4;varying vec3 vPw;' + NOISE, f: 'diffuseColor.rgb*=pow(vA4.yzw,vec3(2.2));', pre: d.flat ? '' : 'gl_FragColor.rgb*=mix(vec3(.10,.09,.10),vec3(1.),pow(vA4.x,.8));' });
    if (d.det) patch(m, 'det' + d.det, { f: `diffuseColor.rgb*=1.+${(+d.det[0]).toFixed(3)}*(n3(vPw*${(+d.det[1]).toFixed(1)})*2.-1.);` });
    if (d.code) patch(m, 'code' + name, { f: d.code }); if (d.ncode) patch(m, 'ncode' + name, { nm: d.ncode });
    if (d.glass) glass(m, ...d.glass);
    if (o.move) patch(m, 'mv' + o.move.id, { u: o.move.u, vh: Object.keys(o.move.u).map(k => `uniform ${o.move.u[k].value.isVector3 ? 'vec3' : 'float'} ${k};`).join('') + (o.move.vh || ''), v: o.move.v, vn: o.move.vn });
    if (o.win) patch(m, 'win' + o.win.id, { u: o.win.u, fh: Object.keys(o.win.u).map(k => `uniform ${o.win.u[k].value.isVector4 ? 'vec4' : o.win.u[k].value.isVector3 ? 'vec3' : 'float'} ${k};`).join(''), cut: o.win.f });
    if (o.sel) K.select(m, o.sel);
    m.name = name; return m;
  };
  K.select = (m, sel) => patch(m, 'sel', { u: { uSel: sel }, fh: 'uniform float uSel;', pre: '{float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),1.6);gl_FragColor.rgb+=uSel*vec3(.02,.55,.85)*(.10+.75*fr);}' });
  K.part = (set, part, o = {}) => { const g = new T.Group(); for (const [n, d] of Object.entries(AS[set].geo[part])) { const m = o.swap && o.swap[n] || K.make(set, n, o), x = new T.Mesh(geoOf(d), m), q = AS[set].mats[n] || {}; x.name = n; x.castShadow = !q.glass && !q.noshadow; x.receiveShadow = !q.glass; if (q.glass) x.renderOrder = q.order || 4; if (o.move || o.win) { x.frustumCulled = false; }
    if (o.move) { const dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); patch(dm, 'mvd' + o.move.id, { u: o.move.u, vh: 'attribute vec4 a4;' + Object.keys(o.move.u).map(k => `uniform ${o.move.u[k].value.isVector3 ? 'vec3' : 'float'} ${k};`).join('') + (o.move.vh || ''), v: o.move.v }); x.customDepthMaterial = dm; }
    x.userData.glass = !!q.glass; if (q.glass && q.two) { const b = m.clone(); b.userData.px = m.userData.px; b.onBeforeCompile = m.onBeforeCompile; b.customProgramCacheKey = m.customProgramCacheKey; b.side = T.BackSide; m.side = T.FrontSide; const y = new T.Mesh(x.geometry, b); y.renderOrder = (q.order || 4) - 2; y.name = n; g.add(y); }
    g.add(x); } return g; };
})();
/* ===== core/engine ===== */
/* One renderer for all tabs: plain white space, studio lighting, soft shadows, full 360 degree orbit. */
(function () {
  const T = THREE, K = LAB.kit, E = LAB.engine = { dirty: true, adaptive: true, stats: {} };
  let R, cam, ctl, canvas, box, overlay, sim = null, W = 1, H = 1, pr = 1, lvl = 0, zoomTo = null, flying = null, moved = false, env, svg;
  const v = new T.Vector3(), reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Photo studio: bright walls with large lamps, and dark panels that give metal and glass their contrast. */
  function studio() {
    const s = new T.Scene(), b = (c, i, w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide, toneMapped: false })); m.position.set(x, y, z); s.add(m); };
    b(0xe9eef4, .50, 20, 12, 20, 0, 4, 0); b(0xf2f4f6, .55, 19.8, .1, 19.8, 0, -1.9, 0); b(0xffffff, 7, 6, .1, 5, -1, 9.6, 2); b(0xfff4e6, 8, .1, 5, 3.2, -9.6, 4.5, 3); b(0xeaf4ff, 5, .1, 6, 2.2, 9.6, 4, -2); b(0xffffff, 5, 3.4, 5, .1, 3.5, 4.5, 9.6); b(0xffffff, 4, 3, 5, .1, -4, 4, -9.6);
    for (const [x, z, w, d] of [[-9.4, -2.6, .1, 3.4], [9.4, 3.4, .1, 3.6], [-3.4, 9.4, 3.6, .1], [2.4, -9.4, 4.2, .1]]) b(0x1b2530, .8, w, 9, d, x, 3, z);
    const pm = new T.PMREMGenerator(R), t = pm.fromScene(s, .012).texture; pm.dispose(); s.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); return t;
  }
  E.init = (cv, stage, ov) => {
    canvas = cv; box = stage; overlay = ov; R = E.renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }); R.setClearColor(0xffffff, 1); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .82; R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.info.autoReset = false;
    pr = Math.min(2, Math.max(1, window.devicePixelRatio || 1)); if (pr < 1.5) pr = 1.5; /* also on ordinary screens, so that thin edges stay smooth; E.tune lowers it on slow devices */
    cam = E.camera = new T.PerspectiveCamera(28, 1, .1, 100); ctl = E.controls = new T.OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.dampingFactor = .09; ctl.rotateSpeed = .6; ctl.panSpeed = .7; ctl.zoomSpeed = .8; ctl.addEventListener('start', () => { moved = true; zoomTo = null; flying = null; if (E.onGrab) E.onGrab(); }); ctl.addEventListener('change', () => { E.dirty = true; });
    env = studio();
    new ResizeObserver(() => E.resize()).observe(box); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); E.lost = true; }); canvas.addEventListener('webglcontextrestored', () => { E.lost = false; env = studio(); E.scenes.forEach(s => { s.environment = env; }); E.dirty = true; });
    let dn = null; canvas.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; }); window.addEventListener('pointerup', e => { if (!dn) return; const q = dn; dn = null; if (Math.hypot(e.clientX - q[0], e.clientY - q[1]) < 6 && performance.now() - q[2] < 500 && e.target === canvas) tap(e); }); E.resize();
  };
  /* A tap on a model: the open tab decides what happens. */
  const ray = new T.Raycaster(); ray.params.Line.threshold = .02;
  function tap(e) { if (!sim || !sim.tap) return; const r = canvas.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; sim.tap(E.pick(x, y), p => { v.copy(p).project(cam); return Math.hypot((v.x * .5 + .5) * W - x, (-v.y * .5 + .5) * H - y); }); }
  /* what lies under a point of the picture; places that are cut away are skipped */
  E.pick = (x, y) => { cam.updateMatrixWorld(); ray.setFromCamera({ x: x / W * 2 - 1, y: 1 - y / H * 2 }, cam); const shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; }; return ray.intersectObjects(sim.targets(), true).filter(h => shown(h.object) && !(h.object.userData.gone && h.object.userData.gone(h.object.worldToLocal(h.point.clone())))); };
  E.scenes = new Set();
  E.stage = () => {
    const s = new T.Scene(), root = new T.Group(); s.environment = env; E.scenes.add(s); s.add(root); const k = new T.DirectionalLight(0xfff6ea, 2.3); k.position.set(-1.7, 4.4, 2.6); k.target.position.set(0, .4, 0); s.add(k.target, k); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); const c = k.shadow.camera; c.left = -1.9; c.right = 1.9; c.top = 2.0; c.bottom = -1.7; c.near = 1.5; c.far = 9; k.shadow.bias = -.0005; k.shadow.normalBias = .006; k.shadow.radius = 4;
    const f = new T.DirectionalLight(0xe6f0ff, .5); f.position.set(3, 2.2, -3.2); s.add(f);
    /* floor: the page white, darker only where the plinth keeps light away */
    const fl = new T.Mesh(new T.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 p;void main(){vec2 q=p-vec2(.06,-.06);float d=length(q)-1.30;float a=.30*exp(-max(d,0.)*14.)+.055*exp(-max(d,0.)*3.2);a*=smoothstep(3.6,2.4,length(p));gl_FragColor=vec4(.16,.22,.30,a);}' })); fl.position.y = -.121; fl.renderOrder = -2; s.add(fl);
    return { scene: s, root };
  };
  E.setSim = s => { sim = s; overlay.textContent = ''; moved = false; if (s) { s.labels.forEach(l => { l.el = null; l.w = 0; l._sel = undefined; }); E.home(true); } E.dirty = true; };
  const insets = () => H < 420 ? [42, 44] : [40, 48];
  function homePose() { const c = sim.cam, [a, b] = insets(), asp = W / H, n = K.clamp((1.25 - asp) / .6, 0, 1); cam.fov = K.lerp(28, 40, n); const tv = Math.tan(cam.fov * Math.PI / 360), w = K.lerp(c.w, c.wNarrow || c.w, n), d = Math.max(w / 2 / (tv * asp), c.h / 2 / (tv * (H - a - b) / H)), t = new T.Vector3(...c.target); if (n > .5 && c.tNarrow) t.set(...c.tNarrow); return { t, p: new T.Vector3(...c.dir).normalize().multiplyScalar(d).add(t), d }; }
  E.home = now => { if (!sim) return; const q = homePose(); moved = false; zoomTo = null; ctl.minDistance = q.d * .07; ctl.maxDistance = q.d * 1.9; ctl.minPolarAngle = .03; ctl.maxPolarAngle = 2.3; if (now || reduced()) { ctl.target.copy(q.t); cam.position.copy(q.p); ctl.update(); flying = null; } else flying = { u: 0, p0: cam.position.clone(), t0: ctl.target.clone(), ...q }; E.dirty = true; };
  /* fly to one part: point, direction from which it is seen, width of the picture */
  E.focus = (t, dir, w) => { const asp = W / H, n = K.clamp((1.25 - asp) / .6, 0, 1); cam.fov = K.lerp(28, 40, n); const tv = Math.tan(cam.fov * Math.PI / 360), [a, b] = insets(), d = Math.max(w / 2 / (tv * asp), w * .30 / (tv * (H - a - b) / H)), q = { t: t.clone(), p: dir.clone().normalize().multiplyScalar(d).add(t), d }; if (q.p.y < .06) q.p.y = .06; moved = true; zoomTo = null; if (reduced()) { ctl.target.copy(q.t); cam.position.copy(q.p); flying = null; } else flying = { u: 0, p0: cam.position.clone(), t0: ctl.target.clone(), slow: 1, ...q }; E.dirty = true; };
  E.land = () => { if (flying) { flying.u = 1 - 1e-6; E.cameraTick(.01); } };
  E.zoom = k => { moved = true; flying = null; const d = cam.position.distanceTo(ctl.target); zoomTo = K.clamp((zoomTo || d) * k, ctl.minDistance, ctl.maxDistance); E.dirty = true; };
  E.orbit = (da, dp) => { moved = true; flying = null; const o = cam.position.clone().sub(ctl.target), s = new T.Spherical().setFromVector3(o); s.theta += da; s.phi = K.clamp(s.phi + dp, ctl.minPolarAngle, ctl.maxPolarAngle); cam.position.copy(ctl.target).add(o.setFromSpherical(s)); E.dirty = true; };
  E.resize = () => { if (!R) return; const r = box.getBoundingClientRect(); W = Math.max(2, Math.round(r.width)); H = Math.max(2, Math.round(r.height)); R.setPixelRatio(pr); R.setSize(W, H, false); if (sim && !moved) E.home(true); E.dirty = true; if (sim) E.render(); };
  E.cameraTick = dt => {
    if (flying) { flying.u = Math.min(1, flying.u + dt / (flying.slow ? 1.25 : .7)); const k = K.smooth(flying.u); /* swing round the model instead of flying through it */ const a = new T.Spherical().setFromVector3(flying.p0.clone().sub(flying.t0)), b = new T.Spherical().setFromVector3(flying.p.clone().sub(flying.t)); let d = b.theta - a.theta; d -= Math.round(d / 6.28318531) * 6.28318531; ctl.target.lerpVectors(flying.t0, flying.t, k); cam.position.setFromSpherical(new T.Spherical(K.lerp(a.radius, b.radius, k), K.lerp(a.phi, b.phi, k), a.theta + d * k)).add(ctl.target); if (flying.u >= 1) flying = null; E.dirty = true; }
    if (zoomTo) { const o = cam.position.clone().sub(ctl.target), d = o.length(), n = reduced() ? zoomTo : d + (zoomTo - d) * Math.min(1, dt * 9); cam.position.copy(ctl.target).add(o.setLength(n)); if (Math.abs(n - zoomTo) < zoomTo * .002) zoomTo = null; E.dirty = true; }
    if (sim) { const p = 1.35, c = sim.cam.target, t = ctl.target, ox = t.x, oy = t.y, oz = t.z; t.set(K.clamp(ox, c[0] - p, c[0] + p), K.clamp(oy, .05, 2.3), K.clamp(oz, c[2] - p, c[2] + p)); cam.position.x += t.x - ox; cam.position.y += t.y - oy; cam.position.z += t.z - oz; }
    ctl.enableDamping = !flying; ctl.update(); if (cam.position.y < .03) { cam.position.y = .03; cam.lookAt(ctl.target); }
  };
  E.render = () => {
    if (!sim || E.lost) return; R.info.reset(); cam.aspect = W / H; const [a, b] = insets(), d = cam.position.distanceTo(ctl.target); cam.setViewOffset(W, H, 0, (b - a) / 2, W, H); cam.near = Math.max(.012, d * .05); cam.far = d + 9; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); R.render(sim.scene, cam); { const p = cam.position, q = ctl.target, k = p.x * 3.1 + p.y * 5.7 + p.z * 7.3 + q.x * 11 + q.y * 13 + q.z * 17; if (sim.sight && Math.abs(k - (E._pose || 0)) < 1e-3) sim.sight(cam, E.settled); E._pose = k; } layoutLabels(); E.stats.calls = R.info.render.calls; E.stats.tris = R.info.render.triangles; E.dirty = false;
  };
  /* Labels in the manner of an anatomy chart: names stand in two columns, a thin line leads to a dot on the exact spot.
     On narrow screens the dots carry numbers and only the chosen part shows its name. */
  const NS = 'http://www.w3.org/2000/svg', nrm = new T.Vector3(), eye = new T.Vector3();
  function layoutLabels() {
    const narrow = W < 620, L = [], R_ = [], cap = document.querySelector('.caption'), top = Math.max(16, cap && cap.offsetHeight > 8 && cap.textContent.trim() ? cap.offsetTop + cap.offsetHeight + 10 : 16), bot = H - 62;
    if (!svg || svg.parentNode !== overlay) { svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'lines'); overlay.appendChild(svg); }
    for (const l of sim.labels) {
      if (!l.el) { const e = l.el = document.createElement('button'); e.type = 'button'; e.tabIndex = -1; e.className = 'lb'; e.textContent = l.text; e.onclick = () => l.pick && l.pick(); overlay.appendChild(e); l.pl = document.createElementNS(NS, 'path'); l.dot = document.createElementNS(NS, 'circle'); l.dot.setAttribute('r', 3.4); svg.append(l.pl, l.dot); l.num = document.createElement('button'); l.num.type = 'button'; l.num.tabIndex = -1; l.num.className = 'num'; l.num.textContent = l.n; l.num.onclick = e.onclick; overlay.appendChild(l.num); }
      let on = l.on() && (!l.behind || l.sel()); if (on) { l.at(v); if (l.normal) { l.normal(nrm); eye.copy(cam.position).sub(v).normalize(); if (nrm.dot(eye) < -.12) on = false; } v.project(cam); if (v.z > 1 || Math.abs(v.x) > .97 || Math.abs(v.y) > .93) on = false; }
      l.vis = on; const big = on && (!narrow || l.sel()); l.el.style.display = big ? '' : 'none'; l.pl.style.display = l.dot.style.display = big ? '' : 'none'; l.num.style.display = on && narrow && !l.sel() ? '' : 'none'; if (!on) continue;
      l.x = (v.x * .5 + .5) * W; l.y = (-v.y * .5 + .5) * H; if (narrow) l.num.style.transform = `translate(${(l.x - 11).toFixed(1)}px,${(l.y - 11).toFixed(1)}px)`; if (!big) continue;
      const sel = l.sel(); if (l._sel !== sel) { l._sel = sel; l.el.classList.toggle('on', sel); l.pl.classList.toggle('on', sel); l.dot.classList.toggle('on', sel); } if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; } if (!narrow && !sel && (l.x < l.w + 26 && l.x < W / 2 || l.x > W - l.w - 26 && l.x > W / 2)) { l.el.style.display = l.pl.style.display = l.dot.style.display = 'none'; continue; }
      if (!l.side) l.side = l.x < W / 2 ? -1 : 1; else if (l.x < W / 2 - 40) l.side = -1; else if (l.x > W / 2 + 40) l.side = 1; (l.side < 0 ? L : R_).push(l);
    }
    const step = narrow ? 30 : 27, cnt = Math.max(1, Math.floor((bot - top) / step)); for (const [A, B, s] of [[L, R_, 1], [R_, L, -1]]) if (A.length > cnt || A.length > B.length + 5) { A.sort((a, b) => s * (b.x - a.x)); while (A.length > cnt || A.length > B.length + 5) B.push(A.shift()); }
    for (const [A, s] of [[L, -1], [R_, 1]]) {
      A.sort((a, b) => a.y - b.y); const n = A.length; if (!n) continue; const y = A.map(a => K.clamp(a.y, top + 12, bot - 12)); for (let k = 0; k < 30; k++) for (let i = 1; i < n; i++) { const o = step - (y[i] - y[i - 1]); if (o > 0) { y[i - 1] -= o / 2; y[i] += o / 2; } } y[0] = Math.max(y[0], top + 12); for (let i = 1; i < n; i++) y[i] = Math.max(y[i], y[i - 1] + step); y[n - 1] = Math.min(y[n - 1], bot - 12); for (let i = n - 2; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] - step);
      A.forEach((a, i) => { let x = s < 0 ? 14 : W - 14 - a.w; if (narrow) x = K.clamp(a.x + (a.x < W / 2 ? 26 : -26 - a.w), 6, W - a.w - 6); const yy = y[i], ex = s < 0 || narrow && a.x > W / 2 ? x + a.w : x, kx = ex + (ex < a.x ? 14 : -14); a.el.style.transform = `translate(${x.toFixed(1)}px,${(yy - a.h / 2).toFixed(1)}px)`; a.pl.setAttribute('d', `M${ex.toFixed(1)} ${yy.toFixed(1)}H${kx.toFixed(1)}L${a.x.toFixed(1)} ${a.y.toFixed(1)}`); a.dot.setAttribute('cx', a.x.toFixed(1)); a.dot.setAttribute('cy', a.y.toFixed(1)); });
    }
  }
  let acc = 0, cnt = 0; // step quality down on slow devices instead of dropping frames
  E.tune = ms => { if (!E.adaptive) return; acc += ms; if (++cnt < 45) return; const a = acc / cnt; acc = cnt = 0; if (a > 34 && lvl < 3) { lvl++; if (lvl === 2) { pr = 1; E.resize(); } if (lvl === 3) { pr = .75; E.scenes.forEach(s => s.traverse(o => { if (o.isDirectionalLight) o.castShadow = false; })); E.resize(); } E.dirty = true; } E.stats.level = lvl; };
  E.disposeSim = s => { E.scenes.delete(s.scene); s.scene.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } }); (s.own || []).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); };
})();
/* ===== the organism viewer ===== */
/* One large model per tab. Every part of a model can be chosen by a click on it, on its label or on its button.
   An organism gives: make(c) builds the model and returns tick(dt) ; parts: the list of what can be chosen. */
(function () {
  const T = THREE, LAB = window.LAB, K = LAB.kit, E = LAB.engine, V = (x, y, z) => new T.Vector3(x, y, z), clamp = K.clamp, lerp = K.lerp; LAB.tabs = [];
  const PI2 = Math.PI * 2, wrap = a => Math.abs(((a + Math.PI) % PI2 + PI2) % PI2 - Math.PI);
  /* Ways to open a model. Each has the colour code that leaves the cut part out and the same rule for clicks. */
  const CUT = {
    wedgeX: (c, w, ok) => ({ id: 'wx', u: { uC: { value: c }, uW: w }, f: 'if(uW>.004){float q=atan(vPw.y,vPw.z)-uC;q=abs(mod(q+PI,PI2)-PI);if(q<uW)discard;}', gone: p => w.value > .004 && wrap(Math.atan2(p.y, p.z) - c) < w.value }),
    wedgeY: (c, w, lo = -9, hi = 9) => ({ id: 'wy', u: { uC: { value: c }, uW: w, uL: { value: lo }, uH: { value: hi } }, f: 'if(uW>.004&&vPw.y>uL&&vPw.y<uH){float q=atan(vPw.x,vPw.z)-uC;q=abs(mod(q+PI,PI2)-PI);if(q<uW)discard;}', gone: p => w.value > .004 && p.y > lo && p.y < hi && wrap(Math.atan2(p.x, p.z) - c) < w.value }),
    window: (o, e) => ({ id: 'wo', u: { uE: { value: new T.Vector4(...e) }, uO: o }, f: 'if(uO>.01&&vPw.z>0.){vec2 q=abs((vPw.xy-uE.xy)/(uE.zw*uO));q*=q;q*=q;if(q.x+q.y<1.)discard;}', gone: p => o.value > .01 && p.z > 0 && ((p.x - e[0]) / (e[2] * o.value)) ** 4 + ((p.y - e[1]) / (e[3] * o.value)) ** 4 < 1 })
  };
  /* a round tube along a moving line: at(t) gives the point, r(t) the radius */
  const bendy = (mat, n, k = 9) => { const g = new T.BufferGeometry(), P = new Float32Array(n * k * 3), N = new Float32Array(n * k * 3), I = [], c = [], a = V(), b = V(), t = V(), q = V(); for (let i = 0; i < n - 1; i++) for (let j = 0; j < k; j++) { const h = (j + 1) % k; I.push(i * k + j, i * k + h, (i + 1) * k + h, i * k + j, (i + 1) * k + h, (i + 1) * k + j); }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex(I); const m = new T.Mesh(g, mat); m.frustumCulled = false; m.castShadow = true; for (let i = 0; i < n; i++) c.push(V());
    m.shape = (at, r) => { for (let i = 0; i < n; i++) at(i / (n - 1), c[i]); a.set(.31, .87, .39); for (let i = 0; i < n; i++) { t.copy(c[Math.min(i + 1, n - 1)]).sub(c[Math.max(i - 1, 0)]).normalize(); a.addScaledVector(t, -a.dot(t)).normalize(); b.crossVectors(t, a); const R = typeof r === 'function' ? r(i / (n - 1)) : r; for (let j = 0; j < k; j++) { const w = j / k * PI2; q.copy(a).multiplyScalar(Math.cos(w)).addScaledVector(b, Math.sin(w)); q.toArray(N, (i * k + j) * 3); q.multiplyScalar(R).add(c[i]).toArray(P, (i * k + j) * 3); } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.computeBoundingSphere(); }; m.pts = c; return m; };
  /* many small equal bodies */
  const swarm = (par, geo, mat, n) => { const o = new T.InstancedMesh(geo, mat, n), M = new T.Matrix4(), Q = new T.Quaternion(), S = V(), X = V(1, 0, 0); o.frustumCulled = false; o.raycast = () => { }; par.add(o); return { o, put(i, p, k = 1, dir) { if (dir) Q.setFromUnitVectors(X, dir); else Q.identity(); S.setScalar(Math.max(k, 1e-5)); M.compose(p, Q, S); o.setMatrixAt(i, M); }, done() { o.instanceMatrix.needsUpdate = true; } }; };
  const dye = (c, o = {}) => new T.MeshPhysicalMaterial(Object.assign({ color: new T.Color(c), roughness: .35, clearcoat: .6, clearcoatRoughness: .2 }, o));

  function build(def, P) {
    const { scene, root } = E.stage(), s = { scene, root, own: [], labels: [], cam: def.cam, P, open: 0, t: 0, sel: {}, el: 0 }, g = new T.Group(); s.g = g; root.add(g);
    const deck = K.part('stand', 'deck'); deck.children.forEach(m => { m.castShadow = false; }); scene.add(deck); const by = {}; def.parts.forEach(p => { by[p.id] = p; s.sel[p.id] = { value: 0 }; });
    const c = { g, root, s, sel: s.sel, CUT, bendy: (id, col, n, k, o) => { const m = dye(col, o); if (id) K.select(m, s.sel[id]); s.own.push(m); const b = bendy(m, n, k); b.userData.id = id; return b; }, swarm: (par, geo, col, n, o) => { const m = dye(col, o); s.own.push(m); return swarm(par, geo, m, n); }, faces: [],
      /* put a modelled part into the scene; id: which part of the list it belongs to */
      add(name, id, o = {}, par = g) { const x = K.part(def.key, name, Object.assign({ sel: id && s.sel[id] }, o)); x.traverse(m => { if (m.isMesh) { m.userData = { id, veil: o.veil, glass: m.userData.glass, gone: o.win && o.win.gone }; if (o.win && m.castShadow) c.shells.push(m); } }); par.add(x); return x; }, shells: [],
      rod(a, b, grip = true) { const r = K.part('stand', 'rod'), f = K.part('stand', 'foot'), d = V().subVectors(b, a), l = d.length(); r.scale.set(1, l, 1); r.position.copy(a); r.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); f.position.set(a.x, 0, a.z); root.add(r, f); if (grip) { const h = K.part('stand', 'grip'); h.position.copy(b); h.quaternion.copy(r.quaternion); root.add(h); } } };
    s.targets = () => [g]; const live = def.make(c); s.live = live; scene.updateMatrixWorld(true);
    /* every label point is moved to the nearest corner of the surface that it names */
    { const w = V(), b = V(), L = V(); for (const p of def.parts) { if (live.at && live.at[p.id] || p.fix) continue; const h = p.on ? live.spots[p.on] : g; h.updateMatrixWorld(true); w.set(...p.at); h.localToWorld(w); let d0 = .06; s.targets().forEach(r => r.traverse(m => { const u = m.userData; if (!m.isMesh || !m.visible || (u.sort ? 0 : u.id !== p.id) || !m.geometry.attributes.position) return; L.copy(w); m.worldToLocal(L); const A = m.geometry.attributes.position.array; for (let i = 0; i < A.length; i += 3) { const x = A[i] - L.x, y = A[i + 1] - L.y, z = A[i + 2] - L.z, q = x * x + y * y + z * z; if (q < d0 && (!u.sort || u.sort({ x: A[i], y: A[i + 1], z: A[i + 2] }) === p.id)) { d0 = q; b.set(A[i], A[i + 1], A[i + 2]); m.localToWorld(b); } } })); if (d0 < .06) p.at = h.worldToLocal(b).toArray(); } }
    const W = V(), Q = V(), holder = p => p.on ? live.spots[p.on] : g;
    s.point = (p, v) => { if (live.at && live.at[p.id]) live.at[p.id](v); else { v.set(...p.at); if (live.warp) live.warp(v); } return holder(p).localToWorld(v); };
    s.dir = (p, v) => { v.set(...(p.dir || p.n || [.2, .2, 1])); return p.free ? v.normalize() : v.transformDirection(holder(p).matrixWorld); };
    s.labels = def.parts.map((p, i) => ({ n: i + 1, text: p.name, at: v => s.point(p, v), normal: p.n && (v => v.set(...p.n).transformDirection(holder(p).matrixWorld)), sel: () => P.part === p.id, p, on: () => P.names === 'on' && !(live.busy && live.busy()) && !(live.off && live.off(p.id)) && (!p.inside || s.open > .55) && !(s.open > .12 && !p.inside && !p.on && live.cut && live.cut(p.at)) && !(p.hide && s.open > .3) && !(p.when && !p.when(P)), pick: () => s.choose(p.id) }));
    s.by = by; s.choose = () => { };
    /* a click close to the dot of a part counts for that part */
    s.tap = (h, far) => { const near = P.names === 'quiz' ? s.ask && by[s.ask] : (s.labels.filter(l => l.vis && far(s.point(l.p, W)) < 13)[0] || {}).p; if (near && far(s.point(near, W)) < 24 && !(P.names === 'quiz' && hidden({ p: near, at: v => s.point(near, v) }, E.camera))) { s.choose(near.id); return; } const id = x => { const u = x.object.userData; return u.sort ? u.sort(x.loc || x.object.worldToLocal(x.point.clone())) : u.id; }, k = h.find(id); if (!k) return; const solid = id(k) !== 'oral' && h.find(x => id(x) && !x.object.userData.veil); s.choose(id(solid || k)); };
    s.look = id => { const p = by[id]; if (!p) { E.home(); return; } if (p.look) g.localToWorld(W.set(...p.look)); else s.point(p, W); s.dir(p, Q); E.focus(W, Q, p.w || .8); };
    s.actView = a => { const o = def.actView && def.actView[a]; if (o) { const q = V(...o.at); E.focus(q, V(...o.dir), o.w); } else E.home(); };
    s.openView = () => { const o = def.openView; if (o) { const q = V(...o.at); g.localToWorld(q); E.focus(q, V(...o.dir), o.w); } else E.home(); };
    s.tick = dt => { s.t += dt; s.open = Math.abs(P.open / 100 - s.open) < .002 ? P.open / 100 : s.open + (P.open / 100 - s.open) * Math.min(1, dt * 5); const lit = P.names === 'quiz' ? s.mark : P.part; s.el += dt; for (const k in s.sel) { const w = k === lit ? (s.el < 2.4 ? .45 + .35 * Math.sin(s.el * 5.2 - 1.2) : .16) : 0, u = s.sel[k]; u.value += (w - u.value) * Math.min(1, dt * 7); if (u.value < .002) u.value = 0; } const shut = s.open < .02; c.shells.forEach(m => { m.castShadow = shut; }); live.tick(dt, s.open, P.act, s.t); };
    /* names of parts that lie behind something else are left out; one part is tested in each picture once the camera rests */
    const eye = V(), ray = new T.Raycaster(), hidden = (l, cam) => { l.at(W); eye.copy(cam.position); const d = W.distanceTo(eye); Q.copy(W).sub(eye).normalize(); ray.set(eye, Q); ray.far = d - .05; const id = l.p.id; return ray.intersectObjects(s.targets(), true).some(h => { const u = h.object.userData; if (u.glass || u.veil || !u.id) return false; for (let o = h.object; o; o = o.parent) if (!o.visible) return false; if (u.gone && u.gone(h.object.worldToLocal(h.point.clone()))) return false; return (u.sort ? u.sort(h.loc || h.object.worldToLocal(h.point.clone())) : u.id) !== id; }); }; let turn = 0;
    s.sight = (cam, all) => { for (let i = 0; i < (all ? s.labels.length : 1); i++) { const l = s.labels[turn++ % s.labels.length]; l.behind = l.on() && hidden(l, cam); } };
    s.start = act => { s.at0 = s.t; if (live.start) live.start(act); }; s.tick(0); return s;
  }
  LAB.life = def => LAB.tabs.push({ def, title: def.title, build: P => build(def, P) });
  LAB.tool = { V, CUT, swarm, dye, PI2, wrap };
})();
/* ===== the six life forms ===== */
/* Lengths are free units: 2.5 to 2.8 for the longest side of each model. */
(function () {
  const T = THREE, LAB = window.LAB, K = LAB.kit, { V, PI2 } = LAB.tool, { sin, cos, PI, max, min, abs, sqrt } = Math, lerp = K.lerp, clamp = K.clamp, step = K.step;
  const drops = (r, a = 10, b = 7) => new T.SphereGeometry(r, a, b);
  /* skin that draws back from the tip of a limb to its root: ax = direction, a = start, b = end */
  const peel = (ax, a, b, w) => ({ id: 'pe', u: { uAx: { value: V(...ax) }, uA0: { value: a }, uB0: { value: b }, uO: w }, f: 'if(uO>.01&&dot(vPw,uAx)>mix(uA0,uB0,uO))discard;', gone: p => w.value > .01 && p.x * ax[0] + p.y * ax[1] + p.z * ax[2] > lerp(a, b, w.value) });
  /* bones that match in all limbs can be coloured alike */
  const TINT = { hum: '#e0563c', rad: '#3f86d8', uln: '#e8b32c', wri: '#4fb36a', pal: '#a06ad0', fin: '#f08a3c' }, BONES = Object.keys(TINT);
  const tint = (m, id, u) => m.traverse(q => { if (q.isMesh) { const c = new T.Color(TINT[id]).convertSRGBToLinear(); K.patch(q.material, 'tint', { u: { uTn: u, uTc: { value: V(c.r, c.g, c.b) } }, fh: 'uniform float uTn;uniform vec3 uTc;', f: 'diffuseColor.rgb=mix(diffuseColor.rgb,uTc*(.45+.75*diffuseColor.g),uTn);' }); } });
  const boneText = { hum: ['Upper arm bone', 'One bone at the shoulder.'], rad: ['Radius', 'Runs along the thumb side.'], uln: ['Ulna', 'The second bone beside the radius.'], wri: ['Wrist bones', 'A group of small bones.'], pal: ['Palm bones', 'They carry the fingers.'], fin: ['Finger bones', 'Small bones in a row.'] };
  const bone = (id, at, w, t, o = {}) => Object.assign({ id, name: boneText[id][0], at, inside: 1, w, s: boneText[id][1], t }, o);

  /* ---------- 1 dolphin ---------- */
  LAB.life({
    key: 'dolph', title: 'Dolphin', sci: 'Tursiops, bottlenose dolphin', explain: 'It looks like a fish and lives like a fish, but it is a mammal like you. Open it and compare it with the shark.', pair: 'shark',
    facts: { group: 'Mammal', size: '2.5 to 3.8 m long', home: 'warm seas, also round India', food: 'fish and squid' }, cam: { target: [-.02, .84, 0], dir: [.16, .13, 1], w: 3.05, h: 1.55, wNarrow: 2.95 }, openView: { at: [.32, -.04, 0], dir: [.14, .10, 1], w: 2.35 },
    acts: [['rest', 'Rest'], ['swim', 'Swim'], ['blow', 'Breathe out'], ['bones', 'Matching bones']], actText: { swim: 'The tail beats up and down. A mammal bends its back in this direction when it runs, and the dolphin kept that movement. A shark beats its tail from side to side.', blow: 'At the surface the dolphin blows the used air out and breathes in again, all in a third of a second. It would drown if it could not reach the air.', bones: 'The flipper hides the bones of an arm. Each colour marks the same bone in the dolphin, the bat, the pigeon and you.' },
    note: 'The stand holds the animal. The finger bones are drawn a little simpler than in life.',
    parts: [
      { id: 'skin', name: 'Smooth skin', at: [.18, .10, .24], n: [0, .4, .9], w: 1.0, hide: 1, s: 'No scales and almost no hair.', t: 'The skin is bare and as smooth as rubber. Only newborn dolphins have a few hairs on the beak. Hair is a sign of mammals.' },
      { id: 'blow', name: 'Blowhole', at: [.765, .235, .0], n: [.1, 1, .1], dir: [.35, 1, .8], w: .5, s: 'The nostril lies on top of the head.', t: 'The dolphin breathes through this hole. It is the nose, moved to the top of the head. Under water a strong muscle keeps it shut.' },
      { id: 'eye', name: 'Eye', at: [.85, .012, .195], n: [.1, .1, 1], dir: [.45, .1, 1], w: .5, s: 'Sees in water and in air.', t: 'The eye has lids, like yours. It sees well in water and in air.' },
      { id: 'mouth', name: 'Beak', at: [1.20, -.07, .05], n: [.2, .1, 1], dir: [.65, .08, 1], w: .7, s: 'Long jaws to catch fish.', t: 'The long jaws hold slippery fish. The curved line of the mouth looks like a smile, but it never changes.' },
      { id: 'dorsal', name: 'Dorsal fin', at: [-.07, .40, .01], n: [0, 0, 1], w: .9, s: 'Keeps it upright. No bones inside.', t: 'The fin keeps the dolphin from rolling over. The shark has the same shape on its back. Both got it on their own, because it works well in water.' },
      { id: 'flip', name: 'Flipper', at: [.31, -.33, .37], n: [.2, .4, 1], dir: [.15, .15, 1], w: .8, hide: 1, s: 'Outside a fin, inside an arm.', t: 'With the flippers it steers and brakes. From outside they look like fins. Open the model and you will find the bones of an arm with five fingers.' },
      { id: 'fluke', name: 'Tail fluke', at: [-1.25, .03, .22], n: [0, 1, .3], dir: [-.6, .75, 1], w: 1.1, s: 'Lies flat and beats up and down.', t: 'The tail fin lies flat like a paddle and beats up and down. In fish the tail fin stands upright. This is the quickest way to tell them apart.' },
      bone('hum', [.465, -.185, .19], .62, 'The upper arm bone is short and thick. It sits deep in the body, so the flipper stays short and stiff.'),
      bone('rad', [.455, -.255, .27], .5, 'The radius is flat and wide, like a board. You have the same bone on the thumb side of your lower arm.'),
      bone('uln', [.36, -.24, .27], .5, 'The ulna lies beside the radius, just as in your arm. Here both are pressed flat and can hardly turn.'),
      bone('wri', [.345, -.315, .35], .42, 'Small round bones, as in your wrist. In the dolphin they are held tight, so the flipper does not bend.'),
      bone('pal', [.30, -.35, .385], .42, 'Five palm bones carry five fingers. You can count the same five in your own hand.'),
      bone('fin', [.22, -.42, .44], .72, 'Five fingers lie hidden in the flipper. The second and third have many more small bones than yours, so the flipper gets long.', { look: [.30, -.36, .39] }),
      { id: 'spine', name: 'Backbone', at: [-.40, .10, .03], inside: 1, w: 1.0, s: 'A chain of small bones.', t: 'The backbone runs to the tail. Shark, bat, pigeon and human have one too. All five are vertebrates. The flytrap has none.' },
      { id: 'lung', name: 'Lungs', at: [.24, .06, .20], inside: 1, w: .8, s: 'It breathes air.', t: 'Two lungs, as in your chest, and no gills. That is why it must come up to breathe every few minutes.' },
      { id: 'heart', name: 'Heart', at: [.505, -.060, .085], inside: 1, w: .5, s: 'Four chambers.', t: 'Four chambers, as in your heart. Blood rich in oxygen and used blood stay apart. That helps to keep the body at about 37 °C, even in cool water.' },
      { id: 'melon', name: 'Melon', at: [.95, .08, .08], inside: 1, w: .5, s: 'A lens for sound.', t: 'This cushion of fat bundles clicks into a beam. The echo tells the dolphin where a fish is. The flying fox next door uses its eyes instead.' },
      { id: 'brain', name: 'Brain', at: [.745, .09, .085], inside: 1, w: .42, s: 'Large, with many folds.', t: 'The brain is even heavier than ours and has many folds. The skull is taken away here to show it. Dolphins learn, play and know each other by whistles.' },
      { id: 'teeth', name: 'Jaws and teeth', at: [1.12, -.08, .035], inside: 1, w: .6, s: 'All teeth look alike.', t: 'The teeth are simple cones, all alike, made to hold a fish and not to chew it. A dolphin keeps its teeth for life. A shark grows new ones all the time.' },
      { id: 'gut', name: 'Liver and gut', at: [.17, -.13, .17], inside: 1, w: .85, s: 'Digest the fish.', t: 'The dark liver, the stomach and the long gut work as they do in you.' },
      { id: 'hip', name: 'Hip bones', at: [-.57, -.065, .05], inside: 1, w: .42, s: 'A rest from ancestors with legs.', t: 'Two tiny hip bones lie loose in the body. There are no legs any more. They show that the ancestors of dolphins walked on land.' }],
    make(c) {
      const { g, CUT, s } = c; g.position.y = .84; const o_ = { value: 0 }, op = { value: 0 }, W = CUT.window(o_, [.30, .0, .99, .277]), uT = { value: 0 }, uA = { value: 0 }, tn = { value: 0 };
      const mv = (push = 0) => ({ id: 'dive', u: { uT, uA, uP: { value: push } }, v: 'float sk=clamp((.55-position.x)/1.8,0.,1.);transformed+=normal*uP;transformed.y+=uA*(.008+.20*sk*sk)*sin(uT+position.x*2.4);' }), M = mv(), d = [-.55, -.55, .60], P = peel(d, .67, -.17, op);
      c.add('skin', 'skin', { win: W, move: M }).traverse(m => { if (m.isMesh) m.userData.sort = p => p.x > 1.02 ? 'mouth' : Math.hypot(p.x - .765, p.z) < .045 && p.y > .1 ? 'blow' : p.y > .285 ? 'dorsal' : p.x < -1.08 ? 'fluke' : p.y < -.12 && p.z < -.20 ? 'flip' : 'skin'; });
      const walls = [.0, .010, .020, .030].map(p => c.add('wall', 'skin', { win: W, move: mv(p) })); c.add('flip', 'flip', { win: P, move: M }); c.add('eye', 'eye', { move: M });
      const IN = {}; for (const [n, i] of [['spine', 'spine'], ['lung', 'lung'], ['heart', 'heart'], ['melon', 'melon'], ['brain', 'brain'], ['skull', 'teeth'], ['teeth', 'teeth'], ['liver', 'gut'], ['gut', 'gut'], ['hip', 'hip'], ...BONES.map(b => [b, b])]) { IN[n] = c.add(n, i, { move: M }); if (TINT[n]) tint(IN[n], n, tn); }
      c.rod(V(-.05, 0, 0), V(-.05, .84 - .272, 0)); const r = K.rng(4), sp = c.swarm(g, drops(.010), '#7aa7c4', 80, { transparent: true, opacity: .5 }), S = Array.from({ length: 80 }, () => { const a = r() * PI2, q = .46 + r() * .38; return V(r() * 3.8 - 1.9, q * sin(a), q * cos(a)); });
      /* breath: drops start upwards and fall back with the acceleration of gravity */
      const n = 150, mist = c.swarm(g, drops(.0085, 7, 5), '#9fc6dd', n, { transparent: true, opacity: .75 }), D = Array.from({ length: n }, () => ({ d: r() * .30, v: V((r() - .5) * .34 - .10, 1.55 + r() * .75, (r() - .5) * .34) })), p = V(); let sw = 0, tb = 9;
      return { spots: {}, cut: q => W.gone({ x: q[0], y: q[1], z: q[2] }) || P.gone({ x: q[0], y: q[1], z: q[2] }), start(a) { if (a === 'blow') tb = 0; }, warp: v => { const k = clamp((.55 - v.x) / 1.8, 0, 1); v.y += uA.value * (.008 + .20 * k * k) * sin(uT.value + v.x * 2.4); return v; },
        tick(dt, o, act, t) {
          o_.value = sqrt(max(0, o)); op.value = K.smooth(o); walls.forEach(q => { q.visible = o > .01; }); IN.skull.visible = s.P.part !== 'brain' && s.mark !== 'brain'; tn.value += ((act === 'bones') - tn.value) * min(1, dt * 3); sw += ((act === 'swim') - sw) * min(1, dt * 2.5); uT.value += dt * (1 + 3.6 * sw); uA.value = .08 + .92 * sw;
          S.forEach((q, i) => { q.x -= dt * sw * .95; if (q.x < -1.9) q.x += 3.8; sp.put(i, q, sw * step(q.x, -1.9, -1.6) * (1 - step(q.x, 1.5, 1.9))); }); sp.done();
          tb += dt; if (act === 'blow' && tb > 3.4) tb = 0; D.forEach((q, i) => { const h = tb - q.d; p.set(.765 + q.v.x * h, .245 + q.v.y * h - 1.6 * h * h, q.v.z * h); mist.put(i, p, h > 0 && h < 1.5 && (act === 'blow' || tb < 2) ? step(h, 0, .08) * (1 - step(h, 1.0, 1.5)) : 0); }); mist.done();
        } };
    }
  });

  /* ---------- 2 shark ---------- */
  LAB.life({
    key: 'shark', title: 'Reef shark', sci: 'Carcharhinus melanopterus, blacktip reef shark', explain: 'A true fish. Its shape is like that of a dolphin, because both have to glide through water. Inside, nearly everything is different.', pair: 'dolph',
    facts: { group: 'Fish (cartilage fish)', size: 'about 1.6 m long', home: 'coral reefs, also round India', food: 'mostly fish' }, cam: { target: [-.06, .88, 0], dir: [.16, .13, 1], w: 3.0, h: 1.5, wNarrow: 2.9 }, openView: { at: [.28, .0, 0], dir: [.14, .08, 1], w: 2.3 },
    acts: [['rest', 'Rest'], ['swim', 'Swim'], ['breathe', 'Breathe']], actText: { swim: 'A wave runs through the body from head to tail, and the tail beats from side to side. The dolphin beats it up and down.', breathe: 'Water flows in at the mouth, passes the gills and leaves through the five slits. Bright drops still carry oxygen, dark ones have given it to the blood.' },
    note: 'The stand holds the animal. The gill threads are drawn larger than in life.',
    parts: [
      { id: 'skin', name: 'Rough skin', at: [.05, .13, .13], n: [0, .5, .9], w: .7, hide: 1, s: 'Covered with tiny teeth.', t: 'The skin is covered with tiny scales built like teeth. It feels like sandpaper. The small grooves help the water to flow past.' },
      { id: 'slit', name: 'Gill slits', at: [.566, -.02, .185], n: [0, 0, 1], dir: [.15, .05, 1], w: .6, hide: 1, s: 'Five openings on each side.', t: 'Used water leaves through five open slits. A bony fish like the rohu has one gill cover instead. A dolphin has neither, because it breathes air.' },
      { id: 'eye', name: 'Eye', at: [.955, .03, .155], n: [.1, .1, 1], dir: [.4, .1, 1], w: .42, s: 'Narrow pupil like a cat.', t: 'The eye works well in dim light. When the shark bites, a skin slides over the eye to protect it.' },
      { id: 'mouth', name: 'Mouth', at: [.90, -.13, .10], n: [.1, -1, .4], dir: [.5, -.55, 1], w: .6, s: 'Lies on the lower side.', t: 'The mouth lies below the snout. New rows of teeth grow behind the old ones all through life.' },
      { id: 'pore', name: 'Electric sense', at: [1.10, .0, .09], n: [.6, -.1, .8], dir: [.8, -.12, 1], w: .4, s: 'Feels the weak current of muscles.', t: 'The dark dots on the snout are openings filled with jelly. With them the shark feels the weak electric current of a hidden fish. We have nothing like it.' },
      { id: 'dorsal', name: 'Dorsal fin', at: [-.03, .33, .01], n: [0, 0, 1], w: .85, s: 'Keeps it upright, like the dolphin fin.', t: 'It does the same job as the fin of the dolphin and looks nearly the same. Living in the same place gave both the same shape. Such parts are called analogous.' },
      { id: 'flip', name: 'Front fin', at: [.31, -.19, .33], n: [.1, .8, .8], dir: [.1, .55, 1], w: .85, hide: 1, s: 'A fin with rays, not an arm.', t: 'It lifts and steers like a small wing. Inside there are stiff rays and no arm with fingers. Compare it with the flipper of the dolphin.' },
      { id: 'tail', name: 'Tail fin', at: [-1.20, .25, .01], n: [0, 0, 1], w: 1.0, s: 'Stands upright and beats sideways.', t: 'The tail fin stands upright and swings from side to side. The upper part is longer, and the backbone runs into it.' },
      { id: 'spine', name: 'Backbone', at: [-.40, .035, .025], inside: 1, w: .9, s: 'Made of cartilage, not bone.', t: 'A shark has a backbone, so it is a vertebrate like us. But it is made of cartilage, the bendy stuff in your ears and nose. It weighs less than bone.' },
      { id: 'rays', name: 'Fin rays', at: [.32, -.19, .32], inside: 1, w: .7, dir: [.1, .3, 1], s: 'Many thin rods.', t: 'Many thin rods of cartilage spread the fin. There is no upper arm, no wrist and no finger. It is a fin through and through.' },
      { id: 'gills', name: 'Gills', at: [.56, -.02, .13], inside: 1, w: .5, dir: [.3, .1, 1], s: 'Take oxygen from the water.', t: 'Blood flows close to the water in the red threads and takes up oxygen. A shark has no lungs and never needs to come up for air.' },
      { id: 'heart', name: 'Heart', at: [.575, -.150, .02], inside: 1, w: .4, s: 'Only two chambers.', t: 'The heart of a fish has two chambers and pumps blood to the gills first. The dolphin and you have four. The shark is about as warm as the water round it.' },
      { id: 'liver', name: 'Oily liver', at: [.18, -.04, .16], inside: 1, w: .8, s: 'Helps the shark to float.', t: 'A shark has no swim bladder. Its huge liver is full of oil, which is lighter than water, so it sinks less.' },
      { id: 'gut', name: 'Gut', at: [-.36, -.075, .03], inside: 1, w: .6, s: 'Short, with a spiral inside.', t: 'The gut is short. A spiral fold inside gives it a large surface all the same.' },
      { id: 'brain', name: 'Brain', at: [.87, .10, .02], inside: 1, w: .45, dir: [.1, .4, 1], s: 'Long, with large parts for smell.', t: 'The brain is long and slim. The front ends lie at the nostrils and serve the sense of smell.' },
      { id: 'skull', name: 'Jaws and teeth', at: [.90, -.07, .07], inside: 1, w: .5, dir: [.5, .0, 1], s: 'Several rows of blades.', t: 'Flat, sharp teeth stand in rows. When a front tooth falls out, the next one moves up. The jaws are cartilage too.' }],
    make(c) {
      const { g, CUT } = c; g.position.y = .88; const o_ = { value: 0 }, op = { value: 0 }, W = CUT.window(o_, [.40, 0, .84, .226]), uT = { value: 0 }, uA = { value: 0 };
      const mv = (push = 0) => ({ id: 'swimz', u: { uT, uA, uP: { value: push } }, v: 'float sk=clamp((.60-position.x)/1.9,0.,1.);transformed+=normal*uP;transformed.z+=uA*(.010+.22*sk*sk)*sin(uT+position.x*2.9);' }), M = mv(), P = peel([-.55, -.22, .80],   .52, -.20, op);
      c.add('skin', 'skin', { win: W, move: M }).traverse(m => { if (m.isMesh) m.userData.sort = p => p.x > 1.03 ? 'pore' : p.x > .48 && p.x < .66 && abs(p.y + .02) < .10 ? 'slit' : p.x > .75 && p.y < -.05 ? 'mouth' : p.y > .245 && p.x > -.3 ? 'dorsal' : p.x < -.95 ? 'tail' : p.x > .1 && p.z < -.19 ? 'flip' : 'skin'; });
      const walls = [.0, .009, .018, .026].map(p => c.add('wall', 'skin', { win: W, move: mv(p) })); c.add('flip', 'flip', { win: P, move: M }); c.add('eye', 'eye', { move: M }); for (const [n, i] of [['spine', 'spine'], ['rays', 'rays'], ['gills', 'gills'], ['heart', 'heart'], ['liver', 'liver'], ['gut', 'gut'], ['brain', 'brain'], ['skull', 'skull'], ['teeth', 'skull']]) c.add(n, i, { move: M });
      c.rod(V(.05, 0, 0), V(.05, .88 - .186, 0)); const n = 80, wt = [0, 1].map(k => c.swarm(g, drops(.012), k ? '#33506b' : '#35b4ee', n, { transparent: true, opacity: .85 })), way = new T.CatmullRomCurve3([[1.75, -.22, 0], [1.35, -.19, 0], [1.02, -.12, 0], [.88, -.065, .02], [.72, -.03, .07], [.57, -.02, .20], [.38, -.03, .30], [.05, -.03, .38]].map(q => V(...q))), r = K.rng(8), J = Array.from({ length: n }, (_, i) => ({ u: i / n, k: i % 2 ? 1 : -1, y: r() - .5, z: r() - .5 })), sp = c.swarm(g, drops(.010), '#7aa7c4', 80, { transparent: true, opacity: .5 }), S = Array.from({ length: 80 }, () => { const a = r() * PI2, q = .42 + r() * .38; return V(r() * 3.8 - 1.9, q * sin(a), q * cos(a)); }), p = V(); let sw = 0, br = 0;
      return { spots: {}, cut: q => W.gone({ x: q[0], y: q[1], z: q[2] }) || P.gone({ x: q[0], y: q[1], z: q[2] }), warp: v => { const k = clamp((.60 - v.x) / 1.9, 0, 1); v.z += uA.value * (.010 + .22 * k * k) * sin(uT.value + v.x * 2.9); return v; },
        tick(dt, o, act) {
          o_.value = sqrt(max(0, o)); op.value = K.smooth(o); walls.forEach(q => { q.visible = o > .01; }); const k = min(1, dt * 2.5); sw += ((act === 'swim') - sw) * k; br += ((act === 'breathe') - br) * k; uT.value += dt * (1 + 3.8 * sw); uA.value = .09 + .91 * sw;
          J.forEach((d, i) => { d.u = (d.u + dt * .15) % 1; way.getPointAt(d.u, p); const wd = lerp(.24, .06, step(d.u, 0, .36)) + .20 * step(d.u, .65, 1); p.y += d.y * wd; p.z = p.z * d.k + d.z * wd * .4; const z = br * step(d.u, 0, .1) * (1 - step(d.u, .88, 1)), used = d.u > .62; wt[0].put(i, p, used ? 0 : z); wt[1].put(i, p, used ? z : 0); }); wt.forEach(q => q.done());
          S.forEach((q, i) => { q.x -= dt * sw * .95; if (q.x < -1.9) q.x += 3.8; sp.put(i, q, sw * step(q.x, -1.9, -1.6) * (1 - step(q.x, 1.5, 1.9))); }); sp.done();
        } };
    }
  });

  /* two wings that turn round the shoulders */
  const wings = (c, sh) => { const m = k => { const q = new T.Group(), i = new T.Group(); q.position.x = sh * k; i.position.x = -sh * k; q.add(i); c.g.add(q); q.inn = i; return q; }; return { R: m(1), L: m(-1) }; };
  const beat = (() => { let ph = 0, fl = 0; return () => ({ ph: 0, fl: 0, go(w, dt, act, t, speed, amp) { this.fl += ((act === 'flap') - this.fl) * min(1, dt * 2.5); this.ph += dt * speed * this.fl; const a = this.fl * (.12 + amp * sin(this.ph)) + (1 - this.fl) * .035 * sin(t * .9); w.R.rotation.y = -a; w.L.rotation.y = a; return this.fl; } }); })();
  const bendW = { id: 'wb', v: 'float wr=max(abs(position.x)-.14,0.);transformed.z+=uW*wr*wr;' };

  /* ---------- 3 bat ---------- */
  LAB.life({
    key: 'bat', title: 'Flying fox', sci: 'Pteropus medius, Indian flying fox', explain: 'A bat, the largest in India. It flies like a bird, yet it is a mammal: it has fur, and its young drink milk. The wing is a hand.', pair: 'pig',
    facts: { group: 'Mammal', size: 'wings over 1 m across', home: 'India and its neighbours', food: 'fruit and nectar' }, cam: { target: [0, 1.06, 0], dir: [.10, .10, 1], w: 3.05, h: 1.75, wNarrow: 2.95 }, openView: { at: [.42, .06, 0], dir: [.10, .08, 1], w: 2.35 },
    acts: [['rest', 'Rest'], ['flap', 'Flap'], ['bones', 'Matching bones']], actText: { flap: 'The down stroke pushes the air down and back, so the air pushes the bat up and forward. The bat can change the shape of its wing with every finger.', bones: 'Each colour marks the same bone in the dolphin, the bat, the pigeon and you. Look how long the fingers of the bat are.' },
    note: 'The stand holds the bat. The right side of the picture opens; the other wing stays covered.',
    parts: [
      { id: 'fur', name: 'Fur', at: [.02, .0, .17], n: [0, .1, 1], w: .75, hide: 1, s: 'Hair keeps the body warm.', t: 'Thick hair holds warm air close to the skin. Hair is a sign of mammals. Feathers do the same job for the pigeon.' },
      { id: 'mem', name: 'Wing skin', at: [-.62, .05, .0], n: [0, 0, 1], w: .9, s: 'A thin skin between the fingers.', t: 'The wing is a double layer of thin, stretchy skin. It reaches from the fingers to the feet. The dark lines are blood vessels. A bird wing is made of feathers instead.' },
      { id: 'finger', name: 'Fingers', at: [-1.02, .06, .055], n: [0, 0, 1], w: .8, s: 'They spread the wing like an umbrella.', t: 'The long ribs in the wing are fingers. Hold your hand up with the fingers wide apart: that is a bat wing without the skin.' },
      { id: 'claw', name: 'Thumb', at: [-.752, .54, .085], n: [-.2, .2, 1], dir: [-.2, .1, 1], w: .5, s: 'Short, with a claw for climbing.', t: 'The thumb stays free and carries a claw. With it the bat climbs through trees and holds fruit.' },
      { id: 'eye', name: 'Eyes', at: [.056, .505, .135], n: [.2, .1, 1], dir: [.25, .02, 1], w: .5, s: 'Large, for seeing at night.', t: 'Flying foxes find their way with large eyes and a good nose. Small bats that hunt insects use echoes, like the dolphin.' },
      { id: 'ear', name: 'Ears', at: [-.12, .62, .03], n: [-.1, 0, 1], w: .5, s: 'Outer ears, as in most mammals.', t: 'Only mammals have ear flaps like these. The pigeon hears well too, but its ears are simple holes under the feathers.' },
      { id: 'snout', name: 'Snout', at: [.0, .44, .26], n: [0, 0, 1], dir: [.35, -.05, 1], w: .42, s: 'Smells ripe fruit.', t: 'With its fine nose the bat finds ripe fruit and flowers. It carries pollen and seeds and so helps the forest to grow.' },
      { id: 'leg', name: 'Feet', at: [-.11, -.49, .03], n: [0, 0, 1], w: .5, s: 'Hooks to hang from a branch.', t: 'By day the bat hangs upside down. Its weight pulls the toes shut, so holding on costs no strength.' },
      bone('hum', [.25, .135, .02], .75, 'The upper arm bone, long and slim. It is the same bone as in your upper arm.'),
      bone('rad', [.55, .22, .03], .75, 'The radius is the main bone of the lower arm. It is long and carries the front of the wing.', { on: 'wR' }),
      bone('uln', [.45, .07, .0], .45, 'The ulna has nearly gone. Only a thin piece near the elbow is left. In you it is a full bone.', { on: 'wR' }),
      bone('wri', [.715, .395, .03], .35, 'Small wrist bones let the wing fold up beside the body.', { on: 'wR' }),
      bone('pal', [.87, .365, .045], .7, 'The palm bones are stretched into long thin rods. They make the bat hand so large.', { on: 'wR' }),
      bone('fin', [1.16, .25, .065], .8, 'Four long fingers spread the wing. The finger bones are the same as yours, only much longer and thinner.', { on: 'wR' }),
      { id: 'spine', name: 'Ribs and backbone', at: [.03, .26, .02], inside: 1, w: .5, dir: [.1, .1, 1], s: 'A light cage round heart and lungs.', t: 'Backbone and ribs are built like yours, only much lighter. All five animals with a backbone are vertebrates.' },
      { id: 'lung', name: 'Lungs', at: [-.07, .06, .05], inside: 1, w: .45, s: 'Large, because flying is hard work.', t: 'Two lungs take in air, as in you. Flying needs much oxygen, so they are large for such a small body.' },
      { id: 'heart', name: 'Heart', at: [.01, .09, .11], inside: 1, w: .4, s: 'Four chambers.', t: 'Four chambers, as in the dolphin, the pigeon and you. In flight it beats many times a second.' },
      { id: 'gut', name: 'Liver and gut', at: [-.02, -.13, .08], inside: 1, w: .45, s: 'Fruit passes in under an hour.', t: 'Fruit runs through the gut in less than an hour. The bat stays light, and the seeds fall far from their tree.' }],
    make(c) {
      const { g, CUT, s } = c; g.position.y = 1.06; const o_ = { value: 0 }, op = { value: 0 }, tn = { value: 0 }, uW = { value: 0 }, W = CUT.window(o_, [0, -.02, .125, .305]), P = peel([1, 0, 0], 1.44, .125, op), mv = Object.assign({ u: { uW } }, bendW), w = wings(c, .10);
      for (const [n, i] of [['body', 'fur'], ['fur', 'fur'], ['wall', 'fur']]) c.add(n, i, { win: W }).traverse(m => { if (m.isMesh && n !== 'wall') m.userData.sort = p => p.z > .185 && p.y > .38 ? 'snout' : 'fur'; }); c.add('ear', 'ear'); c.add('eye', 'eye'); c.add('face', 'snout'); c.add('leg', 'leg');
      const feet = c.add('claw', 'leg', { win: { id: 'cl', u: {}, f: 'if(vPw.y>0.)discard;', gone: p => p.y > 0 } }); for (const [k, q] of [['R', w.R.inn], ['L', w.L.inn]]) { const o = k === 'R' ? { win: P, move: mv } : { move: mv }, sg = k === 'R' ? 1 : -1; c.add('mem' + k, 'mem', o, q); c.add('arm' + k, 'finger', o, q); c.add('claw', 'claw', { win: { id: 'cw' + k, u: { uO: k === 'R' ? op : { value: 0 } }, f: `if(vPw.y<0.||vPw.x*${sg}.<0.||uO>.45)discard;`, gone: p => p.y < 0 || p.x * sg < 0 || k === 'R' && op.value > .45 }, move: mv }, q); }
      BONES.forEach(b => { const m = c.add(b, b, { move: mv }, w.R.inn); tint(m, b, tn); m.bone = 1; (c.bones = c.bones || []).push(m); }); for (const [n, i] of [['spine', 'spine'], ['lung', 'lung'], ['heart', 'heart'], ['liver', 'gut'], ['gut', 'gut']]) c.add(n, i);
      c.rod(V(0, 0, -.45), V(0, 1.06 + .02, -.175)); const f = beat(); c.g.updateMatrixWorld(true);
      return { spots: { wR: w.R.inn, wL: w.L.inn }, still() { f.fl = 0; uW.value = 0; w.R.rotation.y = w.L.rotation.y = 0; g.updateMatrixWorld(true); }, cut: q => W.gone({ x: q[0], y: q[1], z: q[2] }), tick(dt, o, act, t) { o_.value = sqrt(max(0, o)); op.value = K.smooth(o); c.bones.forEach(m => { m.visible = o > .03; }); tn.value += ((act === 'bones') - tn.value) * min(1, dt * 3); const k = f.go(w, dt, act, t, 6.4, .62); uW.value = -k * .16 * cos(f.ph); g.position.y = 1.06 + k * .02 * sin(f.ph + 1.6); } };
    }
  });

  /* ---------- 4 pigeon ---------- */
  LAB.life({
    key: 'pig', title: 'Pigeon', sci: 'Columba livia, rock pigeon', explain: 'You see it on every roof. It flies like the bat, but its wing is built from feathers. Open the wing and look for the arm bones.', pair: 'bat',
    facts: { group: 'Bird', size: 'wings about 65 cm across', home: 'nearly the whole world', food: 'seeds and grain' }, cam: { target: [0, 1.10, 0], dir: [.14, .08, 1], w: 3.05, h: 1.75, wNarrow: 2.95 }, openView: { at: [.36, .06, 0], dir: [.12, .08, 1], w: 2.1 },
    acts: [['rest', 'Rest'], ['flap', 'Flap'], ['bones', 'Matching bones']], actText: { flap: 'Strong breast muscles pull the wings down. The feathers close and push the air back and down, and the air pushes the bird up and forward.', bones: 'Each colour marks the same bone in the dolphin, the bat, the pigeon and you. A bird has only three fingers left.' },
    note: 'The stand holds the pigeon. The right side of the picture opens; the other wing stays covered.',
    parts: [
      { id: 'feat', name: 'Body feathers', at: [.02, -.05, .19], n: [0, 0, 1], w: .7, hide: 1, s: 'Warm, light and smooth.', t: 'Only birds have feathers today. They keep the body warm and smooth. Hair and feathers do the same job, but they are built in different ways.' },
      { id: 'neck', name: 'Shining neck', at: [.03, .31, .11], n: [.1, .1, 1], w: .5, s: 'Colour without dye.', t: 'Green and purple come from very thin layers in the feathers that bend the light, like a soap bubble. They change when the bird turns.' },
      { id: 'beak', name: 'Beak', at: [.0, .50, .17], n: [.2, .1, 1], dir: [.7, .05, 1], w: .42, s: 'Light, and without teeth.', t: 'A beak of horn weighs much less than jaws with teeth. The dolphin, the bat and you have teeth. The white cushion lies over the nostrils.' },
      { id: 'eye', name: 'Eye', at: [.074, .522, .08], n: [.9, 0, .4], dir: [.9, .05, .8], w: .4, s: 'Sees nearly all round.', t: 'The eyes stand at the sides, so the pigeon sees nearly all round without turning its head. It even sees ultraviolet light.' },
      { id: 'prim', name: 'Flight feathers', at: [-1.18, .10, .10], n: [0, 0, 1], w: .85, s: 'Long feathers that carry the bird.', t: 'Ten long feathers on the hand push the bird forward, and those on the lower arm carry it. A lost feather grows again. The bat has skin here.' },
      { id: 'cov', name: 'Small wing feathers', at: [-.52, .23, .03], n: [0, 0, 1], w: .75, s: 'They make the wing smooth.', t: 'Rows of small feathers lie over each other like tiles. They give the wing its curved shape, thick in front and thin at the back.' },
      { id: 'tail', name: 'Tail', at: [.02, -.50, -.09], n: [0, 0, 1], w: .7, s: 'A fan to steer and brake.', t: 'The tail feathers open like a fan when the pigeon lands. Only feathers: the bony tail is very short.' },
      { id: 'leg', name: 'Feet', at: [-.082, -.37, .13], n: [0, .2, 1], w: .5, s: 'Covered with scales.', t: 'The feet have scales like those of a lizard. This is one of the signs that birds come from reptiles.' },
      bone('hum', [.24, .15, -.015], .6, 'The upper arm bone is hollow and filled with air. That makes it light. You have the same bone, but a heavier one.', { on: 'wR' }),
      bone('rad', [.46, .22, .0], .5, 'The thin radius lies along the front of the wing.', { on: 'wR' }),
      bone('uln', [.49, .20, .0], .5, 'The ulna is the thicker one here. The small knobs on it are the places where flight feathers are fixed.', { on: 'wR' }),
      bone('wri', [.63, .345, .015], .35, 'Only two wrist bones are free. The others have grown together with the palm.', { on: 'wR' }),
      bone('pal', [.74, .375, .02], .45, 'The palm bones have grown together into one stiff piece. It carries the long feathers.', { on: 'wR' }),
      bone('fin', [.90, .385, .04], .5, 'Three fingers are left. You have five. The small one in front works as a brake flap when the bird lands.', { on: 'wR' }),
      { id: 'musc', name: 'Flight muscles', at: [.075, .06, .17], inside: 1, w: .5, s: 'About a quarter of the weight.', t: 'These two breast muscles pull the wings down. They are about a quarter of the whole bird.' },
      { id: 'keel', name: 'Keel', at: [.0, .05, .18], inside: 1, w: .5, dir: [.5, .05, 1], s: 'A ridge for the muscles.', t: 'The breast bone carries a high ridge, the keel. The flight muscles are fixed to it. The bat has only a small one, and you have none.' },
      { id: 'sacs', name: 'Lungs and air sacs', at: [-.082, -.011, .034], inside: 1, w: .6, dir: [-.2, .05, 1], s: 'Fresh air all the time.', t: 'Clear air sacs work like bellows. They push fresh air through the pink lungs when the bird breathes in and also when it breathes out. Mammals cannot do that.' },
      { id: 'heart', name: 'Heart', at: [.0, .08, .07], inside: 1, w: .4, s: 'Four chambers.', t: 'Four chambers, as in the bat, the dolphin and you. The pigeon is warm-blooded too, even warmer than we are: about 41 °C.' },
      { id: 'gut', name: 'Crop and gizzard', at: [.03, -.075, .085], inside: 1, w: .55, s: 'A mill instead of teeth.', t: 'Seeds wait in the crop at the neck. The strong gizzard grinds them with small stones the bird has swallowed.' },
      { id: 'spine', name: 'Ribs and backbone', at: [.0, .02, .0], inside: 1, w: .6, dir: [-.35, .05, 1], s: 'Backbone, like the other four.', t: 'The bird has a backbone and ribs, like the dolphin, the bat, the shark and you.' }],
    make(c) {
      const { g, CUT, s } = c; g.position.y = 1.10; const o_ = { value: 0 }, op = { value: 0 }, tn = { value: 0 }, uW = { value: 0 }, W = CUT.window(o_, [0, .035, .152, .305]), P = peel([1, 0, 0], 1.55, .13, op), mv = Object.assign({ u: { uW } }, bendW), w = wings(c, .12), IN = {}, bn = [];
      for (const [n, i] of [['body', 'feat'], ['feat', 'feat'], ['wall', 'feat']]) c.add(n, i, { win: W }).traverse(m => { if (m.isMesh && n !== 'wall') m.userData.sort = p => p.y > .20 && p.y < .43 ? 'neck' : 'feat'; }); c.add('head', 'beak'); c.add('eye', 'eye'); c.add('tail', 'tail'); c.add('leg', 'leg');
      for (const [k, q] of [['R', w.R.inn], ['L', w.L.inn]]) { const o = k === 'R' ? { win: P, move: mv } : { move: mv }; c.add('fly' + k, 'prim', o, q); c.add('cov' + k, 'cov', o, q); } BONES.forEach(b => { const m = c.add(b, b, { move: mv }, w.R.inn); tint(m, b, tn); bn.push(m); }); for (const [n, i] of [['spine', 'spine'], ['keel', 'keel'], ['musc', 'musc'], ['heart', 'heart'], ['sacs', 'sacs'], ['gut', 'gut']]) IN[n] = c.add(n, i);
      c.rod(V(0, 0, -.50), V(0, 1.10 + .02, -.145)); const f = beat(), deep = () => ['heart', 'sacs', 'gut', 'spine'].some(q => q === s.P.part || q === s.mark || q === s.ask);
      return { spots: { wR: w.R.inn, wL: w.L.inn }, still() { f.fl = 0; uW.value = 0; w.R.rotation.y = w.L.rotation.y = 0; g.updateMatrixWorld(true); }, cut: q => W.gone({ x: q[0], y: q[1], z: q[2] }), off: id => (id === 'musc' || id === 'keel') && deep() || ['heart', 'sacs', 'gut'].includes(id) && !deep(), tick(dt, o, act, t) { o_.value = sqrt(max(0, o)); op.value = K.smooth(o); bn.forEach(m => { m.visible = o > .03; }); IN.musc.visible = IN.keel.visible = !deep(); tn.value += ((act === 'bones') - tn.value) * min(1, dt * 3); const k = f.go(w, dt, act, t, 9, .66); uW.value = -k * .14 * cos(f.ph); g.position.y = 1.10 + k * .02 * sin(f.ph + 1.6); } };
    }
  });

  /* ---------- 5 human arm ---------- */
  LAB.life({
    key: 'arm', title: 'Human arm', sci: 'Homo sapiens', explain: 'Your own arm, from the shoulder to the finger tips. It has the same plan as the flipper and both wings. Slide to the middle for the muscles, to the end for the bones.', pair: 'bat',
    facts: { group: 'Mammal', size: 'about 75 cm long', home: 'nearly the whole world', food: 'plants and animals' }, cam: { target: [.02, .90, 0], dir: [.10, .14, 1], w: 2.85, h: 1.4, wNarrow: 2.8 }, openView: { at: [.05, 0, 0], dir: [.06, .10, 1], w: 2.8 },
    acts: [['rest', 'Rest'], ['bend', 'Bend the elbow'], ['bones', 'Matching bones']], actView: { bend: { at: [-.18, 1.22, 0], dir: [.12, .12, 1], w: 3.45 } }, actText: { bend: 'The biceps gets short and thick and pulls the lower arm up. A muscle can only pull. To stretch the arm, the triceps on the back has to pull.', bones: 'Each colour marks the same bone in the dolphin, the bat, the pigeon and you.' },
    note: 'Left arm with the palm towards you. Blood vessels and nerves are drawn a little thicker than in life.',
    parts: [
      { id: 'skin', name: 'Skin', at: [-.70, .02, .165], n: [0, .1, 1], w: 1.0, hide: 1, s: 'Bare, with fine hairs.', t: 'Our skin has hair like that of other mammals, only finer and shorter on most places. Millions of sweat glands cool us.' },
      { id: 'palm', name: 'Palm', at: [.84, -.03, .05], n: [0, 0, 1], w: .75, hide: 1, s: 'Skin that grips.', t: 'The palm has no hair. Its fine ridges give a good grip and make your finger prints, which no one else has.' },
      { id: 'thumb', name: 'Thumb', at: [.94, .215, .075], n: [0, .1, 1], w: .6, hide: 1, s: 'Can touch every finger tip.', t: 'Your thumb can turn and touch every other finger. So we can hold a needle or write. The bat has a thumb too, but only as a hook.' },
      { id: 'nail', name: 'Nails', at: [1.245, .03, -.01], n: [0, 0, -1], dir: [.25, .15, -1], w: .6, s: 'Flat claws.', t: 'Nails are flat claws made of keratin. Hair, claws, feathers and beaks are made of the same kind of stuff.' },
      { id: 'hair', name: 'Hair', at: [.28, .02, -.11], n: [0, .2, -1], dir: [.1, .3, -1], w: .5, s: 'A sign of mammals.', t: 'Fine hairs grow on the outside of the arm. Bat fur is the same thing, only thicker. Birds and fish have no hair.' },
      { id: 'bic', name: 'Biceps', at: [-.70, .03, .16], inside: 1, open: 60, w: .9, s: 'Bends the arm.', t: 'The biceps runs from the shoulder to the radius. It gets shorter and bends the elbow. Choose Bend the elbow to watch it.' },
      { id: 'tri', name: 'Triceps', at: [-.66, .12, -.08], inside: 1, open: 60, dir: [.1, .9, .5], w: 1.0, s: 'Stretches the arm.', t: 'The triceps lies on the back of the upper arm. It works against the biceps and stretches the arm again.' },
      { id: 'fore', name: 'Forearm muscles', at: [.08, -.02, .12], inside: 1, open: 60, w: .8, s: 'They move the fingers.', t: 'The muscles that close your hand lie here and not in the hand. Hold your lower arm and make a fist: you can feel them.' },
      { id: 'ten', name: 'Tendons', at: [.52, .008, .055], inside: 1, open: 60, w: .7, s: 'Strong cords to the fingers.', t: 'White tendons join muscle to bone. They run through the wrist to the finger tips and pull like strings on a puppet.' },
      { id: 'ves', name: 'Blood vessels', at: [.30, -.05, .08], inside: 1, open: 60, w: .7, s: 'Red to the hand, blue back.', t: 'Arteries, red here, bring blood with oxygen. Veins, blue here, take the used blood back. Real blood is always red.' },
      { id: 'nerv', name: 'Nerve', at: [.42, .006, .07], inside: 1, open: 60, w: .8, s: 'Carries signals to and from the brain.', t: 'The yellow cord is a nerve. It tells the muscles when to pull and brings back what the finger tips feel.' },
      bone('hum', [-.65, .01, .03], 1.1, 'One strong bone in the upper arm. You find the same bone in the flipper and in both wings.'),
      bone('rad', [.30, .04, .02], .9, 'The radius lies on the thumb side. When you turn your palm down, it rolls over the ulna.'),
      bone('uln', [.25, -.04, .0], .9, 'The ulna forms the tip of your elbow. In the bat nearly nothing is left of it.'),
      bone('wri', [.733, .01, .02], .45, 'Eight small bones slide against each other, so the hand can move in all directions.'),
      bone('pal', [.86, .02, .015], .6, 'Five bones in the palm. In the bat they are long thin rods. In the pigeon they have grown together.'),
      bone('fin', [1.10, .03, .02], .65, 'Two bones in the thumb and three in every finger, 14 in all.')],
    make(c) {
      const { g, CUT, s } = c; g.position.y = .90; const o_ = { value: 0 }, om = { value: 0 }, tn = { value: 0 }, uF = { value: 0 }, XE = -.18, Z0 = -.012, W = CUT.window(o_, [.03, 0, 1.24, .60]), P = peel([1, 0, 0], 1.34, -1.30, om);
      /* the elbow is a hinge: everything behind it turns round one axis */
      const hinge = (soft, fat = 0) => ({ id: 'hin' + soft + fat, u: { uF }, vh: `mat2 hinge(float x){float w=${soft ? `smoothstep(${(XE - soft).toFixed(3)},${(XE + soft).toFixed(3)},x)` : '1.'};float a=uF*w;return mat2(cos(a),sin(a),-sin(a),cos(a));}`, vn: 'objectNormal.xz=hinge(position.x)*objectNormal.xz;', v: `${fat ? `float fb=1.+${fat}*uF*exp(-pow((position.x+.66)/.24,2.));transformed.y*=fb;transformed.z=.06+(transformed.z-.06)*fb;` : ''}transformed.xz=hinge(position.x)*(transformed.xz-vec2(${XE},${Z0}))+vec2(${XE},${Z0});` }), H = { soft: hinge(.11), stiff: hinge(0), bic: hinge(.05, .20), skin: hinge(.12, .05) };
      const base = T.Mesh.prototype.raycast, R = new T.Matrix4(), M0 = new T.Matrix4(), q = V(), Ry = new T.Matrix4();
      /* clicks: the ray is tested against the still part and against the turned part */
      const ray = (m, still, gone) => { m.raycast = function (rc, hits) { const a = uF.value, L = []; M0.copy(this.matrixWorld); for (const k of [0, 1]) { if (k === 1 && still) break; if (k === 1) { R.makeTranslation(XE, 0, Z0).multiply(Ry.makeRotationY(-a)).multiply(new T.Matrix4().makeTranslation(-XE, 0, -Z0)); this.matrixWorld.multiplyMatrices(M0, R); } const h = []; base.call(this, rc, h); const inv = new T.Matrix4().copy(this.matrixWorld).invert(); for (const x of h) { q.copy(x.point).applyMatrix4(inv); if (!still && (k === 0) !== (q.x < XE)) continue; if (gone && gone(q)) continue; x.loc = q.clone(); L.push(x); } this.matrixWorld.copy(M0); } hits.push(...L); }; };
      const put = (n, id, mv, win, still) => { const x = c.add(n, id, { move: mv, win }); x.traverse(m => { if (m.isMesh) { m.userData.gone = null; ray(m, still, win && win.gone); } }); return x; };
      const area = p => p.x > .72 && p.y > .075 + max(0, p.x - .90) * .5 ? 'thumb' : p.x > .69 ? 'palm' : 'skin'; put('skin', 'skin', H.skin, W).traverse(m => { if (m.isMesh) m.userData.sort = area; }); const wall = put('wall', 'skin', H.skin, W); put('nail', 'nail', H.stiff); put('hair', 'hair', H.stiff, W); c.add('cuff', null);
      const MU = []; for (const [n, i, m] of [['bic', 'bic', H.bic], ['tri', 'tri', H.soft], ['fore', 'fore', H.soft], ['thb', 'fore', H.stiff], ['ten', 'ten', H.stiff], ['ves', 'ves', H.soft], ['nerv', 'nerv', H.soft]]) MU.push(put(n, i, m, P)); const BN = BONES.map(b => { const m = put(b, b, b === 'hum' ? null : H.stiff, null, b === 'hum'); tint(m, b, tn); return m; });
      c.rod(V(-.72, 0, 0), V(-.72, .90 - .172, 0)); let k = 0, ph = 0; const mid = ['bic', 'tri', 'fore', 'ten', 'ves', 'nerv'];
      return { spots: {}, still() { k = 0; ph = 0; uF.value = 0; g.rotation.x = 0; g.updateMatrixWorld(true); }, cut: q => W.gone({ x: q[0], y: q[1], z: q[2] }), off: id => mid.includes(id) && om.value > .45 || BONES.includes(id) && om.value < .55, warp: v => { if (v.x > XE) { const a = uF.value, x = v.x - XE, z = v.z - Z0; v.x = XE + x * cos(a) - z * sin(a); v.z = Z0 + x * sin(a) + z * cos(a); } return v; },
        tick(dt, o, act) { o_.value = sqrt(min(1, max(0, o) / .55)); om.value = K.smooth((o - .66) / .30); wall.visible = o > .01; const on = o > .02; MU.forEach(m => { m.visible = on && om.value < .99; }); BN.forEach(m => { m.visible = on; }); tn.value += ((act === 'bones') - tn.value) * min(1, dt * 3); k += ((act === 'bend') - k) * min(1, dt * 2); ph = act === 'bend' ? ph + dt : 0; const e = K.smooth(k); g.rotation.x = -1.22 * e; uF.value = e * (.95 - .80 * cos(ph * 1.15)); } };
    }
  });

  /* ---------- 6 Venus flytrap ---------- */
  const Sx = x => .44 * sqrt(max(0, 1 - abs(2 * x) ** 2.6)) * (1 - .10 * Math.exp(-((x / .10) ** 2))) + .004;
  const foldGL = 'float Sx(float x){return .44*sqrt(max(0.,1.-pow(abs(2.*x),2.6)))*(1.-.10*exp(-pow(x/.10,2.)))+.004;}float phi(vec3 p,out float a0,out float K){float S=Sx(p.x),o=1.-uC;a0=.60*uC+1.10*o;K=1.95*uC-.62*o;if(abs(K)<.01)K=.01;return a0+K*min(p.y/S,1.);}';
  const fold = (v, c) => { const { x, y, z } = v, S = Sx(x), o = 1 - c, a0 = .60 * c + 1.10 * o; let k = 1.95 * c - .62 * o; if (abs(k) < .01) k = .01; const ph = a0 + k * min(y / S, 1), e = max(y - S, 0); return v.set(x, (cos(a0) - cos(ph)) / k * S + sin(ph + e * 1.2) * e + cos(ph) * z - .35 * x * x, (sin(ph) - sin(a0)) / k * S + cos(ph + e * 1.2) * e - sin(ph) * z); };
  LAB.life({
    key: 'trap', title: 'Venus flytrap', sci: 'Dionaea muscipula', explain: 'It catches flies, and still it is a plant. It has roots, flowers and green leaves that make sugar from light. Click a trigger hair twice.', pair: 'arm',
    facts: { group: 'Flowering plant', size: 'each trap 2 to 4 cm long', home: 'wet, poor soil in the south-east of the USA', food: 'makes sugar; insects give minerals' }, cam: { target: [-.02, 1.07, 0], dir: [.08, .34, 1], w: 2.9, h: 2.1, wNarrow: 2.6 }, openView: { at: [0, .50, .1], dir: [-.10, .24, 1], w: 2.9 },
    acts: [['rest', 'Rest'], ['catch', 'Catch a fly']], actText: { catch: 'One touch is not enough. When a hair is touched twice within about 20 seconds, the trap snaps shut in a tenth of a second. Then it closes tight and digests the fly for about a week. Here time runs faster.' },
    note: 'One trap, about 40 times larger than life, with smaller ones behind it. Digesting takes 5 to 12 days.',
    parts: [
      { id: 'lobe', name: 'Trap leaf', at: [-.22, .30, 0], n: [0, .3, 1], dir: [.05, .35, 1], w: 1.15, s: 'One leaf with two halves.', t: 'The trap is a single leaf with a hinge in the middle. The red colour and sweet juice attract insects. The red dots are glands that give off digestive juice, like your stomach.' },
      { id: 'hairs', name: 'Trigger hairs', at: [0, .17, .10], n: [0, .4, 1], dir: [.1, .30, 1], w: .55, s: 'Two touches close the trap.', t: 'Three stiff hairs on each half feel a touch. Click them twice and the trap snaps shut. The plant feels and answers, as animals do, but it has no nerves, brain or muscles.' },
      { id: 'tee', name: 'Teeth', at: [.16, .52, 0], n: [0, .4, 1], w: .8, s: 'Bars of a cage.', t: 'The teeth lock into each other like fingers and make a cage. Very small insects slip out, because they would not be worth the work.' },
      { id: 'leaf', name: 'Green leaf stalk', at: [-.60, .42, .18], n: [.2, .1, 1], dir: [.2, .1, 1], w: .9, s: 'Makes sugar from light.', t: 'The wide green stalk makes sugar from light, water and carbon dioxide. No animal can do that. Insects only add minerals that the poor soil does not have.' },
      { id: 'flower', name: 'Flower', at: [-.88, 1.22, -.42], n: [.1, .4, 1], dir: [.1, .2, 1], w: .6, s: 'White, on a long stalk.', t: 'The flowers stand high above the traps, so that helpful bees are not caught. Flowers and seeds show the group: it is a flowering plant.' },
      { id: 'cells', name: 'Leaf cells', at: [.20, .24, -.02], inside: 1, dir: [1, .15, .45], w: .30, s: 'With walls and green chloroplasts.', t: 'The cut leaf shows cells with firm walls and green chloroplasts. Animal cells have neither. But both have a nucleus, a membrane and DNA. That is what all six life forms share.' },
      { id: 'bulb', name: 'Bulb', at: [-.43, -.10, .19], inside: 1, dir: [.35, .1, 1], w: .55, s: 'Stores food for the winter.', t: 'The white leaf bases store food. In winter the traps die, and the plant grows again from here.' },
      { id: 'root', name: 'Roots', at: [-.35, -.27, .38], inside: 1, dir: [.0, .1, 1], w: .8, s: 'Hold on and take up water.', t: 'A few dark roots hold the plant and take up water. It stays in one place all its life. The animals in this lab move.' }],
    make(c) {
      const { g, CUT, s } = c; g.position.y = .426; const C = -.50, w = { value: 0 }, W = CUT.wedgeY(C, w), uC = { value: 0 }, sl = { value: 0 }, mv = { id: 'fold', u: { uC }, vh: foldGL, vn: '{float a0,K,ph=phi(position,a0,K);vec3 q=objectNormal;objectNormal=-vec3(q.x,q.y*sin(ph)+q.z*cos(ph),q.y*cos(ph)-q.z*sin(ph));}', v: '{float a0,K,ph=phi(position,a0,K),S=Sx(position.x),e=max(position.y-S,0.),z=position.z;transformed=vec3(position.x,(cos(a0)-cos(ph))/K*S+sin(ph+e*1.2)*e+cos(ph)*z-.35*position.x*position.x,(sin(ph)-sin(a0))/K*S+cos(ph+e*1.2)*e-sin(ph)*z);}' };
      for (const [n, i] of [['soil', null], ['moss', null]]) c.add(n, i, { win: W }); c.add('side', null, { win: CUT.wedgeY(C, w, -.408) }); c.add('leafs', 'leaf'); c.add('flower', 'flower'); c.add('bulb', 'bulb'); c.add('root', 'root');
      const F = [-1, 1].map(k => { const q = new T.Group(); q.k = k; g.add(q); c.add('fsoil', null, {}, q); return q; });
      /* the trap: two equal halves, the second one is the mirror image */
      const tr = new T.Group(); tr.position.set(.075, .765, .19); tr.rotation.x = .78; tr.scale.setScalar(1.12); g.add(tr); c.add('rib', 'lobe', { move: { id: 'arch', u: {}, v: 'transformed.y-=.35*position.x*position.x;' } }, tr); const cutP = { id: 'sl', u: { uS: sl }, f: 'if(uS>.5&&vPw.x>.20)discard;', gone: p => sl.value > .5 && p.x > .20 }, noRay = o => o.traverse(m => { m.raycast = () => { }; }), half = [1, -1].map(k => { const q = new T.Group(); q.scale.z = k; tr.add(q); const win = k > 0 ? cutP : null; noRay(c.add('lobe', 'lobe', { move: mv, win }, q)); noRay(c.add('lobo', 'lobe', { move: mv, win }, q)); noRay(c.add(k > 0 ? 'teeR' : 'teeL', 'tee', { move: mv, win, mat: { two: 1 } }, q)); noRay(c.add('hairs', 'hairs', { move: mv, mat: { two: 1 } }, q)); return q; }); const slice = c.add('slice', 'cells', { move: mv }, half[0]); noRay(slice);
      /* unseen meshes that follow the shape, for clicks and hidden labels */
      const px = half.map((h, k) => [['lobe', 0, 1, 26, 10], ['tee', 1, 1.42, 26, 2]].map(([id, a, b, n, m]) => { const G = new T.PlaneGeometry(1, 1, n, m), M = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }), o = new T.Mesh(G, M); s.own.push(M); o.userData = { id, gone: k ? null : cutP.gone, veil: id === 'tee' }; o.renderOrder = -5; h.add(o); const flat = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const x = (i / n - .5) * .96, q = lerp(a, b, j / m); flat.push(x, Sx(x) * q); } return { o, flat }; })).flat(); { const G = new T.PlaneGeometry(1, 1, 12, 1), M = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }), o = new T.Mesh(G, M), flat = [], zs = []; s.own.push(M); o.userData = { id: 'cells', gone: () => sl.value < .5 }; o.renderOrder = -5; half[0].add(o); for (let j = 0; j < 2; j++) for (let i = 0; i <= 12; i++) { flat.push(.201, Sx(.2) * i / 12); zs.push(-.036 * j); } px.push({ o, flat, zs }); } let pc = -1; const v = V(); const follow = () => { if (abs(pc - uC.value) < .004) return; pc = uC.value; px.forEach(({ o, flat, zs }) => { const A = o.geometry.attributes.position; for (let i = 0; i < A.count; i++) { v.set(flat[2 * i], flat[2 * i + 1], zs ? zs[i] : 0); fold(v, pc); A.setXYZ(i, v.x, v.y, v.z); } A.needsUpdate = true; o.geometry.computeBoundingSphere(); }); };
      const fl = c.add('fly', null, {}, tr); noRay(fl); fl.traverse(m => { m.castShadow = false; }); let tau = 0, touch = -99, snap = -1, now = 0; const p0 = V(), hx = (x, t, z, c_, k) => { v.set(x, Sx(x) * t, z); fold(v, c_); v.z *= k; return v; };
      const pt = { lobe: [-.26, .62, 0, -1], hairs: [0, .40, .07, -1], tee: [.18, 1.22, 0, -1], cells: [.20, .60, -.018, 1] }, at = {}; for (const k in pt) at[k] = u => { const [x, t, z, q] = pt[k]; hx(x, t, z, uC.value, q); return tr.localToWorld(u.copy(v)), g.worldToLocal(u); };
      return { spots: {}, at, cut: q => W.gone({ x: q[0], y: q[1], z: q[2] }), start(a) { tau = 0; snap = -1; }, off: id => (id === 'hairs' || id === 'lobe') && uC.value > .5, busy: () => false,
        picked(id) { if (id !== 'hairs') return; if (now - touch < 20 && snap < 0) { snap = 0; touch = -99; } else touch = now; },
        tick(dt, o, act, t) {
          now = t; w.value = o * 1.06; F.forEach(q => { q.visible = o > .01; q.rotation.y = C + q.k * w.value; }); sl.value = o > .5 ? 1 : 0; slice.visible = o > .5; let c_ = 0; fl.visible = false;
          if (act === 'catch') {
            tau = (tau + dt) % 19; const a = tau; c_ = a < 5.2 ? 0 : a < 14.5 ? .80 * step(a, 5.2, 5.32) + .20 * step(a, 6.5, 9.5) : 1 - step(a, 14.5, 17.5); fl.visible = a < 14; /* lands, walks to one hair, then to the next */
            const A = [.34, .80], B = [.03, .46], D = [-.15, .60]; const u1 = step(a, 1.2, 3.2), u2 = step(a, 3.7, 5.1), x = a < 3.5 ? lerp(A[0], B[0], u1) : lerp(B[0], D[0], u2), q = a < 3.5 ? lerp(A[1], B[1], u1) : lerp(B[1], D[1], u2); hx(x, q, .008, c_, -1); const e = 1 - step(a, 0, 1.2); fl.position.copy(v); fl.position.x += e * .8; fl.position.y += e * .7 + (e > .01 ? .02 * sin(a * 40) : 0); fl.position.z += e * .5; const sh = c_ > .5 ? 1 : 0; if (sh) { fl.position.lerp(p0.set(-.12, .17, 0), step(a, 5.2, 5.4)); }
            const S = Sx(x), ph = 1.10 - .62 * min(1, q); fl.rotation.set(sh ? .3 : ph - PI / 2 + PI / 2 - .05, sh ? 1 : PI, 0); fl.scale.setScalar(.95 * (1 - .35 * step(a, 9, 14)));
          } else if (snap >= 0) { snap += dt; c_ = snap < 5 ? .86 * step(snap, 0, .12) : .86 * (1 - step(snap, 5, 8)); if (snap > 8) snap = -1; }
          uC.value = clamp(c_, 0, 1); follow();
        } };
    }
  });

  /* ---------- the comparison: thirteen features, one line for each ---------- */
  /* [name, {life form: [text, code, part]}]; equal codes mean alike */
  const row = (name, d, s, b, p, a, t) => ({ name, dolph: d, shark: s, bat: b, pig: p, arm: a, trap: t });
  LAB.compare = [
    row('Made of cells with DNA', ['yes', 1, 'skin'], ['yes', 1, 'skin'], ['yes', 1, 'fur'], ['yes', 1, 'feat'], ['yes', 1, 'skin'], ['yes', 1, 'cells']),
    row('Food', ['eats others', 1, 'teeth'], ['eats others', 1, 'skull'], ['eats fruit', 1, 'gut'], ['eats seeds', 1, 'gut'], ['eats others', 1, 'palm'], ['makes sugar', 2, 'leaf']),
    row('Walls round the cells', ['no', 1, 'skin'], ['no', 1, 'skin'], ['no', 1, 'fur'], ['no', 1, 'feat'], ['no', 1, 'skin'], ['yes', 2, 'cells']),
    row('Backbone', ['yes', 1, 'spine'], ['yes', 1, 'spine'], ['yes', 1, 'spine'], ['yes', 1, 'spine'], ['yes', 1, 'hum'], ['no', 2, 'leaf']),
    row('Skeleton', ['bone', 1, 'spine'], ['cartilage', 2, 'spine'], ['bone', 1, 'spine'], ['bone', 1, 'spine'], ['bone', 1, 'hum'], ['none', 3, 'leaf']),
    row('Breathes with', ['lungs', 1, 'lung'], ['gills', 2, 'gills'], ['lungs', 1, 'lung'], ['lungs', 1, 'sacs'], ['lungs', 1, 'ves'], ['tiny leaf pores', 3, 'leaf']),
    row('Heart', ['4 chambers', 4, 'heart'], ['2 chambers', 2, 'heart'], ['4 chambers', 4, 'heart'], ['4 chambers', 4, 'heart'], ['4 chambers', 4, 'ves'], ['none', 0, 'root']),
    row('Body heat', ['always warm', 1, 'heart'], ['like the water', 2, 'heart'], ['always warm', 1, 'fur'], ['always warm', 1, 'feat'], ['always warm', 1, 'skin'], ['like the air', 2, 'lobe']),
    row('Hair', ['a few at birth', 1, 'skin'], ['no', 2, 'skin'], ['thick fur', 1, 'fur'], ['no, feathers', 2, 'feat'], ['yes', 1, 'hair'], ['none like ours', 2, 'hairs']),
    row('Arm bones inside', ['yes', 1, 'hum'], ['no, fin rays', 2, 'rays'], ['yes', 1, 'hum'], ['yes', 1, 'hum'], ['yes', 1, 'hum'], ['no', 2, 'leaf']),
    row('Front limb used to', ['steer in water', 1, 'flip'], ['steer in water', 1, 'flip'], ['fly', 2, 'mem'], ['fly', 2, 'prim'], ['hold and work', 3, 'thumb'], ['has no limbs', 4, 'leaf']),
    row('Young', ['born alive', 1, 'gut'], ['born alive', 1, 'gut'], ['born alive', 1, 'fur'], ['hatch from eggs', 2, 'feat'], ['born alive', 1, 'skin'], ['grow from seeds', 3, 'flower']),
    row('Milk for the young', ['yes', 1, 'skin'], ['no', 2, 'skin'], ['yes', 1, 'fur'], ['no, but crop milk', 2, 'gut'], ['yes', 1, 'skin'], ['no', 2, 'flower'])
  ];
  LAB.sameBones = BONES;
})();
/* ===== app ===== */
/* Interface, guided tour, free exploring, quiz and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), FILES = { dolph: 'dolphin', shark: 'reef-shark', bat: 'flying-fox', pig: 'pigeon', arm: 'human-arm', trap: 'flytrap' };
  const A = LAB.app = { i: -1, mode: 'tour', run: true, cache: [], ti: 0, tt: 0, quiz: null };
  let ui = {}, visible = true, last = 0, lastUi = 0;
  const set = (e, s) => { if (e && e._s !== s) { e.textContent = s; e._s = s; } };

  /* ---------- models are read only when their tab is opened ---------- */
  const load = key => K.once('file' + key, () => new Promise((ok, no) => { if (window.LAB_ASSETS[key]) return ok(); const s = document.createElement('script'); s.src = 'assets/' + FILES[key] + '.js'; s.onload = () => window.LAB_ASSETS[key] ? ok() : no(); s.onerror = no; document.head.append(s); }));

  /* ---------- panel ---------- */
  const card = (p, title, cls) => { const s = el('section', 'card' + (cls ? ' ' + cls : '')); s.append(el('h2', '', title)); p.append(s); return s; };
  const btn = (id, label, cls, fn) => { const b = el('button', 'btn' + (cls ? ' ' + cls : ''), label); b.type = 'button'; if (id) b.id = id; b.addEventListener('click', fn); return b; };
  function seg(c, key, label, opts, pick) { const r = el('div', 'control row'), h = el('div', 'control-head'), l = el('span', '', label), s = el('div', 'seg'); l.id = 'p-' + key; h.append(l); s.setAttribute('role', 'group'); s.setAttribute('aria-labelledby', l.id); const bs = opts.map(([v, t]) => { const b = btn('', t, '', () => pick(v)); b._v = v; s.append(b); return b; }); r.append(h, s); c.append(r); ui[key] = { r, bs }; }
  function panel() {
    const d = A.def, sec = $(d.key), p = sec.querySelector('.panel'); document.querySelectorAll('.lab').forEach(s => { s.hidden = s !== sec; }); sec.prepend($('stage')); document.querySelectorAll('.panel').forEach(x => { x.textContent = ''; x.removeAttribute('id'); }); p.id = 'panel'; ui = {};
    const c = card(p, d.title, 'ctl'); c.append(el('p', 'sci', d.sci), el('p', '', d.explain)); const ac = el('div', 'action'); ac.append(btn('mTour', 'Guided tour', '', () => A.setMode('tour')), btn('mFree', 'Explore', '', () => A.setMode('free')), btn('mQuiz', 'Quiz', '', () => A.setMode('quiz')), btn('play', 'Pause', '', A.pause)); c.append(ac);
    const v = card(p, 'Part in view', 'pick'); ui.vs = el('div', 'equation rest'); ui.vt = el('p', 'verdict-text'); ui.pips = el('div', 'pips'); ui.pips.setAttribute('role', 'img'); for (let i = 0; i < 5; i++) ui.pips.append(el('span')); ui.next = btn('next', 'New quiz', 'primary', () => A.setMode('quiz', true)); ui.same = el('div', 'same'); v.append(ui.vs, ui.vt, ui.same, ui.pips, ui.next);
    const k = card(p, 'Try it'); const r = el('div', 'control row'), h = el('div', 'control-head'), l = el('label', '', 'Look inside'), o = el('output'), n = el('input'); l.htmlFor = o.htmlFor = 'p-open'; h.append(l, o); Object.assign(n, { type: 'range', id: 'p-open', min: 0, max: 100, step: 1 }); n.addEventListener('input', () => { take(); A.open(+n.value); }); r.append(h, n); k.append(r); ui.open = { r, n, o };
    seg(k, 'act', 'Watch it live', d.acts, a => { take(); A.act(a); }); seg(k, 'part', 'Go to a part', [['', 'Whole model'], ...d.parts.map(q => [q.id, q.name])], id => { take(); A.go(id); }); seg(k, 'names', 'Labels', [['on', 'Show'], ['off', 'Hide']], x => { A.P.names = x; sync(); });
    const cm = card(p, 'Compare', 'cmp'), others = LAB.tabs.filter(t => t.def !== d); A.pair = d.pair; seg(cm, 'pair', d.title + ' and', others.map(t => [t.def.key, t.def.title]), v => { A.pair = v; compare(); sync(); }); ui.cs = el('p', 'score'); ui.cb = el('div', 'bar'); ui.cb.append(el('span')); ui.ct = el('div', 'table-wrap'); ui.go = btn('goPair', '', 'primary', () => A.select(LAB.tabs.findIndex(t => t.def.key === A.pair))); cm.append(ui.cs, ui.cb, ui.ct, el('p', 'hint', 'Click a line to see that feature on the model.'), ui.go); compare();
    const f = card(p, 'Facts'), g = el('div', 'readings'); for (const [q, t] of [['group', 'Group'], ['size', 'Real size'], ['home', 'Lives in'], ['food', 'Food']]) { const x = el('div', 'reading'); x.append(el('span', '', t), el('b', q === 'group' ? 'moving' : '', d.facts[q])); g.append(x); } f.append(g);
  }
  /* two life forms side by side: which features are alike, which are different */
  function compare() {
    const d = A.def, o = LAB.tabs.find(t => t.def.key === A.pair).def, tb = el('table'), hr = el('tr'), th = el('thead'), b = el('tbody'); ['', d.title, o.title].forEach(x => { const e = el('th', '', x); e.scope = 'col'; hr.append(e); }); th.append(hr); let same = 0;
    LAB.compare.forEach(q => { const x = q[d.key], y = q[o.key], eq = x[1] === y[1]; same += eq; const tr = el('tr', eq ? 'eq' : 'ne'), z = el('th'), k = el('button', 'rowb', q.name); z.scope = 'row'; k.type = 'button'; k.append(el('i', '', eq ? 'alike' : 'different')); k.addEventListener('click', () => { if (A.mode === 'quiz') A.setMode('free'); take(); A.go(x[2]); $('stage').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }); z.append(k); tr.append(z, el('td', '', x[0]), el('td', '', y[0])); b.append(tr); });
    tb.append(th, b); ui.ct.textContent = ''; ui.ct.append(tb); A.score = [same, LAB.compare.length]; ui.cs.textContent = same + ' of ' + LAB.compare.length + ' features are alike'; ui.cb.firstChild.style.width = same / LAB.compare.length * 100 + '%'; ui.go.textContent = 'Open: ' + o.title;
  }
  function sync() {
    const s = A.sim, P = A.P, d = A.def; if (!s) return; const q = A.quiz, p = s.by[P.part], a = d.acts.find(x => x[0] === P.act), stop = A.mode === 'tour' ? A.tour[A.ti] : null;
    let t1, t2, cls = 'equation rest'; if (A.mode === 'quiz') { if (q.over) { t1 = q.good + ' of 5 found at once'; t2 = q.good === 5 ? 'Excellent. You know this life form well.' : 'Take the guided tour and try again.'; } else { t1 = 'Find: ' + s.by[q.ask].name; t2 = q.msg || 'Click it on the model. You can turn the model and zoom.'; if (q.bad) cls = 'equation warn'; } } else if (p) { t1 = p.name; t2 = p.t; } else if (P.act !== 'rest') { t1 = a[1]; t2 = d.actText[P.act]; } else { t1 = d.title; t2 = 'Click any part of the model, a label or a button below.'; }
    ui.vs.className = cls; set(ui.vs, t1); set(ui.vt, t2); ui.pips.hidden = A.mode !== 'quiz'; ui.next.hidden = !(A.mode === 'quiz' && q.over); if (q) { [...ui.pips.children].forEach((e, i) => { e.className = q.res[i] === undefined ? '' : q.res[i] ? 'ok' : 'no'; }); ui.pips.setAttribute('aria-label', q.res.length + ' of 5 questions done, ' + q.good + ' found at once'); }
    const n = ui.open.n; if (+n.value !== P.open) n.value = P.open; n.style.setProperty('--f', P.open + '%'); set(ui.open.o, P.open + ' %'); n.setAttribute('aria-valuetext', P.open + ' percent open');
    for (const k of ['act', 'part', 'names', 'pair']) ui[k].bs.forEach(b => { const v = String(b._v === (k === 'pair' ? A.pair : P[k] || '')); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); }); ui.part.r.hidden = ui.names.r.hidden = A.mode === 'quiz';
    const tw = A.mode !== 'quiz' && LAB.sameBones.includes(P.part) ? P.part : ''; if (ui.same._v !== tw) { ui.same._v = tw; ui.same.textContent = ''; if (tw) { ui.same.append(el('span', '', 'Same bone in:')); LAB.tabs.forEach((t, i) => { if (t.def !== d && t.def.parts.some(x => x.id === tw)) ui.same.append(btn('', t.def.title, '', () => A.select(i, tw))); }); } }
    for (const [id, m] of [['mTour', 'tour'], ['mFree', 'free'], ['mQuiz', 'quiz']]) $(id).setAttribute('aria-pressed', String(A.mode === m)); set($('play'), A.run ? 'Pause' : 'Play');
    set($('stateText'), A.mode === 'tour' ? 'Tour ' + (A.ti + 1) + ' of ' + A.tour.length : A.mode === 'quiz' ? 'Quiz' : ''); set($('caption'), A.mode === 'tour' ? stop.say : A.mode === 'quiz' ? (q.over ? t1 : t1 + (q.msg ? '. ' + q.msg : '')) : ''); $('capBox').hidden = A.mode === 'free'; E.dirty = true;
  }

  /* ---------- what the visitor can do (nothing until the model has loaded: A.sim is null) ---------- */
  A.go = id => { const s = A.sim; if (!s) return; const P = A.P, p = s.by[id]; P.part = id || ''; s.el = 0; if (p) { if (p.inside) { const lv = p.open || 100; if (P.open < 60 || p.open && P.open > 72 || !p.open && A.def.parts.some(x => x.open) && P.open < 90) P.open = lv; } if (!p.inside && !p.on && P.open > 0 && (p.hide || s.live.cut && s.live.cut(p.at))) P.open = 0; if (P.act !== 'rest' && !(P.act === 'bones' && LAB.sameBones.includes(id))) P.act = 'rest'; if (s.live.picked) s.live.picked(id); } if (s.live.still) s.live.still(); s.look(id); sync(); };
  A.act = a => { const s = A.sim; if (!s) return; A.P.act = a; A.P.part = ''; if (a === 'bones') A.P.open = 100; else if (a !== 'rest' && !(a === 'bend' && A.P.open <= 72)) A.P.open = 0; s.start(a); if (a === 'bones') s.openView(); else s.actView(a); A.run = true; sync(); };
  A.open = v => { const s = A.sim, was = A.P.open; if (!s) return; A.P.open = v; if (A.P.act === 'bones' && v < 90 || A.P.act === 'catch' && v >= 12) A.P.act = 'rest'; const p = s.by[A.P.part]; if (p && (p.inside && v < 55 || p.open && v > 72 || p.hide && v > 30)) A.P.part = ''; if (was < 12 && v >= 12) s.openView(); sync(); };
  const take = () => { if (A.mode === 'tour') { A.mode = 'free'; } };
  A.pause = () => { A.run = !A.run; sync(); };
  const choose = id => { if (A.mode === 'quiz') { answer(id); return; } take(); A.go(id); };

  /* guided tour: overview, every part, then the moving scenes */
  const lvl = p => p.inside ? p.open ? 1 : 2 : 0;
  const makeTour = d => [{ say: d.title + ', ' + d.sci + '. ' + d.facts.size[0].toUpperCase() + d.facts.size.slice(1) + '.', part: '', open: 0, act: 'rest' }, ...[...d.parts].sort((a, b) => lvl(a) - lvl(b)).map(p => ({ say: p.name + ': ' + p.s, part: p.id, open: p.inside ? p.open || 100 : 0, act: 'rest' })), ...d.acts.slice(1).map(a => ({ say: a[1] + '. ' + d.actText[a[0]].split('. ')[0].replace(/\.$/, '') + '.', part: '', open: a[0] === 'bones' ? 100 : 0, act: a[0], long: 1 }))];
  function stop(i) { const q = A.tour[A.ti = i % A.tour.length], P = A.P, s = A.sim; A.tt = 0; P.open = q.open; P.act = q.act; P.part = q.part; P.names = 'on'; s.el = 0; if (q.act !== 'rest') s.start(q.act); if (q.act === 'bones') s.openView(); else if (q.act !== 'rest') s.actView(q.act); else { if (s.live.still) s.live.still(); s.look(q.part); } sync(); }
  /* quiz: five parts have to be found by a click */
  function newQuiz() { const d = A.def, r = d.parts.filter(p => !['keel', 'sacs', 'spine', 'brain', 'hip'].includes(p.id)); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } A.quiz = { list: r.slice(0, 5).sort((a, b) => lvl(a) - lvl(b)).map(p => p.id), k: 0, res: [], good: 0, wrong: 0 }; ask(); }
  function ask() { const q = A.quiz, s = A.sim; s.mark = s.ask = ''; if (q.k >= 5) { q.over = true; A.P.open = 0; E.home(); sync(); return; } q.ask = s.ask = q.list[q.k]; q.wrong = 0; q.msg = ''; q.bad = false; q.wait = 0; const p = s.by[q.ask], o = p.inside ? p.open || 100 : 0; if (q.k === 0 || A.P.open !== o) { A.P.open = o; if (o) s.openView(); else E.home(); } A.P.act = 'rest'; sync(); }
  function answer(id) { const q = A.quiz, s = A.sim; if (!q || q.over || q.wait || !id) return; if (id === q.ask) { q.res.push(q.wrong === 0); if (!q.wrong) q.good++; q.msg = 'Right! ' + s.by[id].s; q.bad = false; s.mark = id; s.el = 0; q.wait = 3; } else { q.wrong++; q.bad = true; if (q.wrong >= 2) { q.res.push(false); q.msg = 'That is: ' + s.by[id].name + '. Look, here it is.'; s.mark = q.ask; s.el = 0; s.look(q.ask); q.moved = true; q.wait = 4.5; } else q.msg = 'That is: ' + s.by[id].name + '. Try again.'; } sync(); }
  A.answer = answer;
  A.setMode = (m, again) => { if (!A.sim || A.mode === m && !again) return; A.mode = m; A.run = true; const P = A.P; A.quiz = null; A.sim.mark = ''; if (m === 'tour') stop(0); else if (m === 'quiz') { P.part = ''; P.names = 'quiz'; newQuiz(); } else { P.names = 'on'; P.act = 'rest'; sync(); } sync(); };

  /* ---------- tabs ---------- */
  A.select = async (i, want) => {
    if (i === A.i) return; A.i = i; const t = LAB.tabs[i], d = A.def = t.def; [...$('tabs').children].forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; }); const tb = $('tab-' + i), nv = $('tabs'); nv.scrollLeft = tb.offsetLeft - (nv.clientWidth - tb.offsetWidth) / 2;
    A.sim = null; A.quiz = null; A.mode = 'tour'; A.P = { part: '', open: 0, act: 'rest', names: 'on' }; panel(); $('labels').textContent = ''; const m = $('msg'); m.hidden = false; m.textContent = 'Loading the model'; $('note').textContent = '';
    let c = A.cache.find(x => x.i === i); try { if (!c) { await new Promise(r => setTimeout(r, 30)); await load(d.key); if (A.i !== i) return; const sim = t.build(A.P); await Promise.all(K.wait); c = { i, sim }; A.cache.push(c); if (A.i !== i) return; } } catch (e) { console.warn(e); if (A.i === i) m.textContent = 'The model could not be loaded. Keep the assets folder next to index.html.'; return; }
    A.cache = A.cache.filter(x => x.i !== i); A.cache.push(c); while (A.cache.length > 2) E.disposeSim(A.cache.shift().sim); /* two scenes at most stay in memory */
    A.sim = c.sim; const s = A.sim; s.P = Object.assign(s.P, A.P); A.P = s.P; s.choose = choose; s.open = 0; A.tour = makeTour(d); A.mode = reduced.matches ? 'free' : 'tour'; A.run = !reduced.matches; E.setSim(s); set($('note'), d.note); s.tick(0); if (A.mode === 'tour') { stop(0); E.home(true); } sync(); E.render(); m.hidden = true; if (want) { A.mode = 'free'; A.run = true; A.go(want); } $('live').textContent = d.title; A.shown = i;
  };

  /* ---------- loop ---------- */
  A.tick = dt => {
    const s = A.sim; if (!s) return; const P = A.P;
    if (A.run) { s.tick(dt); if (A.mode === 'tour') { A.tt += dt; if (A.tt > (A.tour[A.ti].long ? 9 : 5.5 + A.tour[A.ti].say.length * .02)) stop(A.ti + 1); } E.dirty = true; } else if (Math.abs(s.open - P.open / 100) > .001 || s.el < 3) { const o = s.t; s.tick(Math.min(dt, .03)); s.t = o; E.dirty = true; }
    const q = A.quiz; if (q && q.wait) { q.wait -= dt; if (q.wait <= 0) { q.wait = 0; q.k++; if (q.moved) { q.moved = false; if (A.P.open) s.openView(); else E.home(); } ask(); } }
    E.cameraTick(dt);
  };
  E.onGrab = () => { if (A.mode === 'tour' && A.sim) { take(); sync(); } };
  function frame(ts) { requestAnimationFrame(frame); const ms = ts - last; last = ts; if (A.hands) return; /* hands: automated tests drive the clock */ if (document.hidden || !visible || !A.sim) return; A.tick(Math.min(.08, ms / 1000)); if (E.dirty) { E.render(); if (ms < 400) E.tune(ms); } }
  A.sync = sync;

  /* ---------- start ---------- */
  function start() {
    [...$('tabs').children].forEach((b, i) => b.addEventListener('click', () => A.select(i)));
    $('tabs').addEventListener('keydown', e => { const n = LAB.tabs.length, d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; const i = d ? (A.i + d + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1; if (i < 0) return; e.preventDefault(); A.select(i); $('tabs').children[i].focus(); });
    const fail = t => { const m = $('msg'); m.hidden = false; m.textContent = t; };
    try { E.init($('gl'), $('stage'), $('labels')); } catch (err) { console.warn(err); fail('This lab needs WebGL to draw in 3D. Turn on hardware acceleration in your browser settings, or open the lab in a recent version of Chrome, Edge, Firefox or Safari.'); return; }
    if (!(window.LAB_ASSETS && LAB_ASSETS.stand)) { fail('The laboratory could not be loaded. Keep the assets folder next to index.html.'); return; }
    const z = f => () => { E.onGrab(); f(); }; $('zin').onclick = z(() => E.zoom(.8)); $('zout').onclick = z(() => E.zoom(1.25)); $('home').onclick = z(() => { if (A.mode === 'free') A.go(''); else E.home(); });
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: z(() => E.orbit(-.12, 0)), ArrowRight: z(() => E.orbit(.12, 0)), ArrowUp: z(() => E.orbit(0, -.08)), ArrowDown: z(() => E.orbit(0, .08)), '+': z(() => E.zoom(.8)), '=': z(() => E.zoom(.8)), '-': z(() => E.zoom(1.25)), '0': () => E.home(), ' ': A.pause }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage')); document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); requestAnimationFrame(frame);
  }
  start();
})();

/* Excretion in plants lab. Needs three.js r128 (three.min.js). Includes three.js r128 example add-ons (MIT). */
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
LAB.PLACE = ['farm','farm','farm','stage'];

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

/* ===== models/plants, people, cells and chromosomes ===== */
/* Models for control, coordination and heredity (Class 10 Biology) */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, S = LAB.sdf, std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .6 }, o)), V = (x, y, z) => new T.Vector3(x, y, z);
  const inst = (root, g, m, n) => { const q = new T.InstancedMesh(g, m, n), o = new T.Object3D(), c = new T.Color(); q.frustumCulled = false; q.castShadow = true; q.receiveShadow = true; for (let i = 0; i < n; i++) q.setColorAt(i, c.setHex(0xffffff)); q.count = 0; root.add(q); // the colour list gets its length from count, so count is set to 0 last
    return { m: q, o, c, i: 0, begin() { this.i = 0; }, push(col) { if (this.i >= n) return; o.updateMatrix(); q.setMatrixAt(this.i, o.matrix); if (col !== undefined) q.setColorAt(this.i, c.setHex(col)); this.i++; }, mat4(mx, col) { if (this.i >= n) return; q.setMatrixAt(this.i, mx); if (col !== undefined) q.setColorAt(this.i, c.setHex(col)); this.i++; }, end() { q.count = this.i; q.instanceMatrix.needsUpdate = true; q.instanceColor.needsUpdate = true; } }; };
  const merge = L => { const P = [], N = [], C = []; for (const [g, c] of L) { const q = g.index ? g.toNonIndexed() : g, k = new T.Color(c === undefined ? 0xffffff : c); P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let i = 0; i < q.attributes.position.count; i++) C.push(k.r, k.g, k.b); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g; };
  LAB.inst = inst; LAB.merged = merge;
  /* Material with bright edges, so that a clear body keeps a visible outline */
  LAB.clear = (c, op = .22, edge = .75) => { const m = new T.MeshPhysicalMaterial({ color: c, transparent: true, opacity: op, roughness: .25, clearcoat: .5, envMapIntensity: .6, depthWrite: false }); m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', `float eg=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.);gl_FragColor.rgb=mix(gl_FragColor.rgb,diffuse*1.5+.05,eg*.8);gl_FragColor.a=clamp(gl_FragColor.a+eg*${edge.toFixed(2)},0.,1.);\n#include <dithering_fragment>`); }; return m; };

  /* ---------- plants ---------- */
  /* Points of a stalk from p, length L. f(u) = angle from upright in radians, positive to the right */
  LAB.path = (p, L, f, n = 36) => { const O = [[p[0], p[1], p[2] || 0]]; let x = p[0], y = p[1]; for (let i = 0; i < n; i++) { const a = f((i + .5) / n); x += Math.sin(a) * L / n; y += Math.cos(a) * L / n; O.push([x, y, p[2] || 0]); } return O; };
  /* Tube through points in an upright plane; the geometry is written again only when the key changes. rad(u) = radius */
  LAB.stalk = (root, mat, rad = () => .008, n = 36, s = 14) => {
    const g = new T.BufferGeometry(), ix = [], N = (n + 1) * s + 2; for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) { const a = i * s + j, b = i * s + (j + 1) % s; ix.push(a, a + s, b, b, a + s, b + s); } for (let j = 0; j < s; j++) { ix.push(N - 2, j, (j + 1) % s, N - 1, n * s + (j + 1) % s, n * s + j); }
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(N * 3), 3)); g.setIndex(ix); const m = K.mesh(g, mat); m.frustumCulled = false; root.add(m); let key = null; m.pts = [[0, 0, 0], [0, .01, 0]];
    m.at = u => { const P = m.pts, k = K.clamp(u, 0, 1) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(k)), w = k - i, a = P[i], b = P[i + 1]; return { p: [0, 1, 2].map(q => a[q] + (b[q] - a[q]) * w), a: Math.atan2(b[0] - a[0], b[1] - a[1]) }; };
    m.put = (k, pts, f = rad) => { if (k === key) return false; key = k; m.pts = pts; const P = g.attributes.position, Q = g.attributes.normal; for (let i = 0; i <= n; i++) { const u = i / n, c = m.at(u), l = m.at(Math.max(0, u - .02)).a, h = m.at(Math.min(1, u + .02)).a, a = (l + h) / 2, r = f(u), nx = Math.cos(a), ny = -Math.sin(a); for (let j = 0; j < s; j++) { const q = j / s * 2 * Math.PI, e = Math.cos(q), z = Math.sin(q); P.setXYZ(i * s + j, c.p[0] + nx * e * r, c.p[1] + ny * e * r, c.p[2] + z * r); Q.setXYZ(i * s + j, nx * e, ny * e, z); } } const A = m.at(0), B = m.at(1); P.setXYZ(N - 2, ...A.p); P.setXYZ(N - 1, ...B.p); Q.setXYZ(N - 2, -Math.sin(A.a), -Math.cos(A.a), 0); Q.setXYZ(N - 1, Math.sin(B.a), Math.cos(B.a), 0); P.needsUpdate = Q.needsUpdate = true; return true; };
    return m;
  };
  /* Leaf blade along +x, a little folded and hanging */
  LAB.blade = (L = .1, W = .05, droop = .18, fold = .3, c = 0x4c9a34) => { const nx = 14, nz = 6, P = [], C = [], I = [], a = new T.Color(c), b = new T.Color(LAB.mix(c, 0xe8f5b0, .55)), q = new T.Color(); for (let i = 0; i <= nx; i++) { const u = i / nx, w = W / 2 * Math.pow(Math.sin(Math.PI * Math.pow(u, .72)), .85); for (let j = 0; j <= nz; j++) { const v = j / nz * 2 - 1; P.push(u * L, fold * Math.abs(v) * w - droop * L * u * u, v * w); q.copy(a).lerp(b, Math.abs(v) < .01 ? .9 : i % 3 === 0 ? .16 : 0); C.push(q.r, q.g, q.b); } } for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const k = i * (nz + 1) + j; I.push(k, k + 1, k + nz + 1, k + 1, k + nz + 2, k + nz + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  /* Shoot = stalk with leaves. leaves: [[place 0..1 on the stalk, direction, size, upward tilt]]. put(key, points, { size: i => 0..1, droop, r }) */
  LAB.shoot = (root, o = {}) => {
    const mat = std(o.c || 0x6fae45, { roughness: .55 }), r = o.r || .008, stem = LAB.stalk(root, mat, u => r * (1 - .45 * u)), blade = o.blade || LAB.blade(o.L || .1, o.W || .05, .18, .3, o.leaf || 0x4c9a34), L = (o.leaves || [[1, 0, 1, .5], [1, Math.PI, 1, .5]]).map(q => { const a = new T.Group(), b = new T.Group(), m = K.mesh(blade, M.leaf()); a.add(b); b.add(m); b.rotation.y = q[1]; root.add(a); return { a, m, q }; });
    return { stem, mat, L, put(key, pts, p = {}) { const k = key + [p.droop, p.r].join(); if (!stem.put(k, pts, p.r ? u => p.r * (1 - .45 * u) : undefined)) return; L.forEach(({ a, m, q }, i) => { const c = stem.at(q[0]), z = (p.size ? p.size(i) : 1) * q[2]; a.visible = z > .02; a.position.set(...c.p); a.rotation.z = -c.a; m.rotation.z = (q[3] === undefined ? .3 : q[3]) - (p.droop || 0) * 1.5; m.scale.setScalar(Math.max(.001, z)); }); }, show(v) { stem.visible = v; L.forEach(q => { q.a.visible = v && q.a.visible; }); } };
  };
  /* Clay pot with soil. The soil lies at height h * .9 */
  LAB.claypot = (root, pos, r = .09, h = .13, c = 0xb5653a) => { const g = new T.Group(); g.add(K.mesh(K.lathe([[0, 0], [r * .68, 0], [r * .92, h * .78], [r * 1.04, h * .78], [r * 1.06, h], [r * .92, h], [r * .88, h * .85]], 48), M.matte(c)), K.mesh(new T.SphereGeometry(r * .93, 32, 10, 0, 7, 0, HP).scale(1, .16, 1), M.matte(0x4a3222), [0, h * .84, 0])); g.position.set(...pos); root.add(g); return g; };
  /* Touch-me-not. Every leaf: stalk with four fingers, each with 13 pairs of leaflets. put(key, fold(leaf, finger, u 0..1) → 0..1, drop(leaf) → 0..1) */
  LAB.mimosa = (root, leaves, k = 1) => {
    const N = 13, F = [-.72, -.24, .24, .72], g = new T.SphereGeometry(1, 10, 6).scale(.5, .06, .24).translate(.5, 0, 0), lf = inst(root, g, new T.MeshStandardMaterial({ color: 0xffffff, roughness: .6 }), leaves.length * 4 * N * 2), st = std(0x7a8a3a), red = std(0x9a5a3a), pet = leaves.map(() => { const m = K.link(red, .0036 * k); root.add(m); return m; }), knob = leaves.map(() => { const m = K.mesh(new T.SphereGeometry(.0075 * k, 14, 10), std(0x8fae4a)); root.add(m); return m; }), fin = leaves.map(() => F.map(() => { const m = K.link(st, .002 * k); root.add(m); return m; })), X = V(0, 0, 0), Y = V(0, 0, 0), Z = V(0, 0, 0), mx = new T.Matrix4(); let key = null;
    const api = { tip: leaves.map(() => [0, 0, 0]), put(id, fold, drop) { if (id === key) return; key = id; lf.begin(); leaves.forEach((q, i) => { const e = (q.e === undefined ? .5 : q.e) - drop(i) * 1.25, h = V(Math.cos(q.az), 0, Math.sin(q.az)), d = h.clone().multiplyScalar(Math.cos(e)).add(V(0, Math.sin(e), 0)), a = V(...q.p), L = .12 * k * (q.s || 1), b = a.clone().addScaledVector(d, L); pet[i].put(a.toArray(), b.toArray()); knob[i].position.copy(a).addScaledVector(d, .006); api.tip[i] = b.toArray(); const e2 = e * .35 - drop(i) * .35, d2 = h.clone().multiplyScalar(Math.cos(e2)).add(V(0, Math.sin(e2), 0)), side = V(-Math.sin(q.az), 0, Math.cos(q.az)), up = side.clone().cross(d2).multiplyScalar(-1); if (up.y < 0) up.multiplyScalar(-1);
      F.forEach((f, j) => { const sp = f * (1 - .45 * fold(i, j, .5)), D = d2.clone().multiplyScalar(Math.cos(sp)).addScaledVector(side, Math.sin(sp)), W = D.clone().cross(up).normalize(), FL = .15 * k * (q.s || 1), c = b.clone().addScaledVector(D, FL); fin[i][j].put(b.toArray(), c.toArray()); for (let n = 0; n < N; n++) { const u = (n + 1) / (N + .4), o = K.clamp(fold(i, j, u), 0, 1), ph = .08 + o * 1.32, sz = .027 * k * (q.s || 1) * (.72 + .5 * Math.sin(Math.PI * (.15 + .75 * u))), base = b.clone().addScaledVector(D, FL * u); for (const s of [-1, 1]) { X.copy(W).multiplyScalar(s * Math.cos(ph)).addScaledVector(up, Math.sin(ph)).addScaledVector(D, .12 + .7 * o).normalize(); Z.copy(D).addScaledVector(X, -D.dot(X)).normalize(); Y.crossVectors(Z, X); mx.makeBasis(X.clone().multiplyScalar(sz), Y.clone().multiplyScalar(sz), Z.clone().multiplyScalar(sz)).setPosition(base); lf.mat4(mx, LAB.mix(0x3a8426, 0x478a34, o)); } } }); }); lf.end(); } }; return api;
  };
  /* Cells in two columns: put([[x, y, z, w, h, d, colour]]) */
  LAB.bricks = (root, n, op = .85) => { const q = inst(root, K.rbox(1, 1, 1, .14, 2), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .35, clearcoat: .5, transparent: op < 1, opacity: op }), n); let key = null; return { m: q.m, put(id, L) { if (id === key) return; key = id; q.begin(); for (const [x, y, z, w, h, d, c, a] of L) { q.o.position.set(x, y, z); q.o.rotation.set(0, 0, a || 0); q.o.scale.set(w, h, d); q.push(c); } q.end(); } }; };

  /* ---------- people ---------- */
  /* Body in units of its height: feet at 0, top of the head at 1 */
  const smin = (k, ...L) => L.reduce((a, b) => S.smin(a, b, k)), body = (x, y, z) => { const X = Math.abs(x); return smin(.035, S.smin(S.ell(X, y, z, 0, .925, 0, .058, .076, .066), S.ell(X, y, z, 0, .888, .012, .043, .045, .048), .02), S.cap(X, y, z, [0, .78, -.006], [0, .87, 0], .034, .028), S.ell(X, y, z, 0, .69, 0, .118, .125, .072), S.ell(X, y, z, 0, .565, 0, .096, .12, .066), S.ell(X, y, z, 0, .49, 0, .108, .075, .074), S.cap(X, y, z, [.03, .775, -.004], [.125, .755, 0], .034, .036), S.cap(X, y, z, [.13, .75, 0], [.175, .59, 0], .034, .026), S.cap(X, y, z, [.175, .59, 0], [.2, .45, .03], .026, .02), S.cap(X, y, z, [.054, .47, 0], [.062, .25, 0], .056, .036), S.cap(X, y, z, [.062, .25, 0], [.064, .05, 0], .034, .024), S.cap(X, y, z, [.064, .03, 0], [.07, .022, .075], .026, .02)); };
  /* Clear figure cut at height lo, scaled so that one unit is H metres; the cut stands at y0 */
  LAB.figure = (root, pos, H = .9, lo = .43, o = {}) => { const g = new T.Group(), y0 = lo, geo = K.once(['fig', lo, o.h].join(), () => S.mesh((x, y, z) => Math.max(body(x, y, z), lo - y), [-.26, lo - .02, -.11], [.26, 1.02, .13], o.h || .0085)); const mat = o.mat || LAB.clear(0x8fd0ff, .16, .8), m = K.mesh(geo, mat, null, null, !!o.mat); if (!o.mat) m.renderOrder = 5; g.add(m); const dk = M.satin(0x14202c); for (const s of [-1, 1]) g.add(K.mesh(new T.SphereGeometry(.0068, 14, 10), dk, [s * .022, .925, .0635])); g.add(K.mesh(K.tube([[-.018, .893, .0625], [0, .8875, .0655], [.018, .893, .0625]], .0022, 16, 8), dk)); g.scale.setScalar(H); g.position.set(pos[0], pos[1] - lo * H, pos[2] || 0); root.add(g); g.H = H; g.spot = (x, y, z = 0) => [pos[0] + x * H, pos[1] + (y - lo) * H, (pos[2] || 0) + z * H]; g.body = m; return g; };
  /* Head from the side, looking to the right, ear in the middle. put(skin, hair, style, free) */
  LAB.head = root => {
    const g = new T.Group(), skin = new T.MeshPhysicalMaterial({ color: 0xc98a5e, roughness: .55, clearcoat: .1 }), hair = std(0x1a100c, { roughness: .75 }), sk = (x, y, z) => S.smin(smin(.05, S.ell(x, y, z, -.02, .045, 0, .165, .155, .13), S.ell(x, y, z, .05, -.05, 0, .1, .13, .1), S.cap(x, y, z, [.06, -.13, 0], [.1, -.14, 0], .05, .038), S.cap(x, y, z, [-.035, -.08, 0], [-.055, -.3, 0], .078, .082)), S.cap(x, y, z, [.142, .005, 0], [.17, -.035, 0], .01, .017), .025);
    const face = K.once('hd-face', () => S.mesh((x, y, z) => Math.max(sk(x, y, z), -.29 - y), [-.22, -.31, -.16], [.22, .22, .16], .0068)), hr = (x, y, z) => { const d = S.ell(x, y, z, -.028, .052, 0, .172, .163, .139), line = Math.max(x - .1 - (y - .06) * .35, .012 - (y + .04 + (x < -.045 ? .055 : 0) - Math.max(0, x + .045) * .9)); return S.smax(d, line, .012); };
    const cap = K.once('hd-hair', () => S.mesh(hr, [-.22, -.12, -.16], [.18, .235, .16], .007)), bun = K.mesh(new T.SphereGeometry(.055, 26, 18), hair, [-.2, .09, 0]), tail = K.mesh(K.lathe([[0, 0], [.022, .03], [.034, .1], [.028, .17], [0, .2]], 26), hair, [-.215, -.12, 0], [0, 0, .12]);
    g.add(K.mesh(face, skin), K.mesh(cap, hair), bun, tail); for (const s of [-1, 1]) g.add(K.mesh(new T.SphereGeometry(.0165, 22, 16), M.satin(0xf6f4ee), [.106, .026, s * .062]), K.mesh(new T.SphereGeometry(.0095, 18, 12), M.satin(0x1c120e), [.1165, .026, s * .0655]), K.mesh(K.tube([[.085, .056, s * .085], [.108, .064, s * .072], [.128, .058, s * .053]], .0042, 16, 8), hair)); g.add(K.mesh(new T.SphereGeometry(1, 20, 12).scale(.012, .0055, .03), M.satin(0xa04a44), [.135, -.088, 0]), K.mesh(new T.SphereGeometry(1, 20, 12).scale(.012, .0065, .027), M.satin(0xa04a44), [.133, -.099, 0]), K.mesh(K.lathe([[.1, 0], [.17, -.05], [.2, -.11], [0, -.11]].reverse(), 40).scale(1, 1, .8), M.cloth(0x2f6fb0), [-.056, -.255, 0]));
    const ears = [0, 1].map(free => { const q = K.mesh(K.once('ear' + free, () => { const f = (x, y, z) => { const pl = (a, b, r) => S.cap(x, y, z, a, b, r); const rim = smin(.008, pl([.016, .008, .006], [.02, .03, .012], .006), pl([.02, .03, .012], [.004, .048, .016], .0062), pl([.004, .048, .016], [-.018, .043, .018], .0064), pl([-.018, .043, .018], [-.032, .02, .018], .0066), pl([-.032, .02, .018], [-.029, -.008, .015], .0066), pl([-.029, -.008, .015], [-.016, -.033, .012], .0068)), base = S.ell(x, y, z, -.006, .008, .002, .026, .042, .011), inner = smin(.006, pl([-.018, .022, .012], [-.017, -.004, .013], .0055), pl([-.017, -.004, .013], [-.006, -.02, .012], .0055)), trag = S.ell(x, y, z, .016, -.006, .012, .0055, .009, .006); const lobe = free ? smin(.01, S.ell(x, y, z, -.007, -.05, .011, .0165, .02, .0085), pl([-.016, -.033, .012], [-.004, -.03, .009], .009)) : smin(.012, pl([-.016, -.03, .011], [.004, -.043, .006], .0095), pl([.004, -.043, .006], [.026, -.05, -.004], .0075)); return smin(.007, rim, base, inner, trag, lobe); }; return S.mesh(f, [-.05, -.085, -.02], [.05, .07, .035], .0028); }), skin); q.scale.setScalar(1.25); q.position.set(-.012, -.028, .122); q.rotation.y = -.12; g.add(q); return q; });
    root.add(g); g.put = (c, h, style, free) => { skin.color.setHex(c); hair.color.setHex(h); bun.visible = style === 1; tail.visible = style === 2; ears[0].visible = !free; ears[1].visible = !!free; }; return g;
  };
  /* Small standing person made of simple parts */
  LAB.person = (root, pos, c, skin = 0xb97a50, k = 1, long = false) => { const g = new T.Group(), hair = M.satin(0x1a100c), s = M.skin(skin); g.add(K.mesh(K.lathe([[0, 0], [.052, 0], [.05, .06], [.038, .13], [.044, .17], [.03, .2], [0, .206]], 32).scale(1, 1, .72), M.cloth(c)), K.mesh(K.cyl(.014, .016, .03, 18), s, [0, .212, 0]), K.mesh(new T.SphereGeometry(.036, 30, 22).scale(.92, 1.08, .94), s, [0, .252, 0]), K.mesh(new T.SphereGeometry(.0385, 28, 16, 0, 7, 0, 1.35).scale(.96, 1.08, .98), hair, [0, .256, -.004], [-.32, 0, 0])); if (long) g.add(K.mesh(new T.SphereGeometry(.036, 24, 16).scale(1, 1.35, .5), hair, [0, .235, -.024])); for (const q of [-1, 1]) g.add(K.mesh(new T.SphereGeometry(.0042, 12, 8), M.satin(0x14100e), [q * .012, .255, .0335]), K.mesh(K.tube([[q * .04, .175, 0], [q * .058, .12, .006], [q * .05, .072, .02]], .0105, 16, 10), M.cloth(c)), K.mesh(new T.SphereGeometry(.0105, 14, 10), s, [q * .049, .066, .022])); g.add(K.mesh(K.tube([[-.01, .238, .0335], [0, .2345, .035], [.01, .238, .0335]], .0014, 12, 6), M.satin(0x8a3a34))); g.scale.setScalar(k); g.position.set(...pos); root.add(g); return g; };

  /* ---------- small animals and bacteria ---------- */
  /* Beetles, head to the right. put([{ p, s, a: turn, c: colour, w: width, h: horn 0..1, legs: 6, spots }]) */
  LAB.beetles = (root, n) => {
    const G = new T.Group(); root.add(G); const shell = inst(G, new T.SphereGeometry(1, 26, 14, 0, 7, 0, HP).scale(.5, .36, .36).translate(-.08, .1, 0), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .25, clearcoat: 1 }), n), dark = inst(G, merge([[new T.SphereGeometry(1, 20, 12).scale(.17, .2, .27).translate(.42, .14, 0)], [new T.SphereGeometry(1, 18, 12).scale(.13, .13, .16).translate(.6, .13, 0)], [new T.SphereGeometry(1, 20, 8, 0, 7, HP, HP).scale(.48, .1, .33).translate(-.08, .11, 0)], [K.tube([[-.56, .125, 0], [-.4, .375, 0], [-.08, .472, 0], [.2, .4, 0], [.38, .24, 0]], .011, 20, 6)], ...[-1, 1].map(s => [K.tube([[.68, .18, s * .06], [.8, .28, s * .12], [.92, .3, s * .2]], .011, 12, 6)])]), std(0x1c1a20, { roughness: .4 }), n), eye = inst(G, new T.SphereGeometry(.035, 10, 8), std(0xffffff), n * 2), leg = inst(G, K.tube([[0, .1, .22], [0, .17, .4], [.03, 0, .58]], .02, 14, 6), std(0x1c1a20), n * 6), horn = inst(G, K.tube([[.66, .2, 0], [.86, .34, 0], [.94, .56, 0]], .026, 14, 8), std(0x2a2430), n), dot = inst(G, new T.SphereGeometry(.062, 12, 8).scale(1, .4, 1), std(0x14100e), n * 6), A = new T.Matrix4(), B = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(); let key = null;
    return { G, put(id, L) { if (id === key) return; key = id; const all = [shell, dark, eye, leg, horn, dot]; all.forEach(x => x.begin()); for (const b of L) { const s = b.s || .1, w = b.w === undefined ? 1 : b.w; A.compose(V(...b.p), q.setFromEuler(e.set(b.rx || 0, b.a || 0, b.rz || 0, 'YXZ')), V(s, s * (.6 + .4 * w), s * w)); shell.mat4(A, b.c); dark.mat4(A); for (const z of [-1, 1]) eye.mat4(B.makeTranslation(.68, .19, z * .1).premultiply(A)); if (b.h) horn.mat4(B.makeScale(1, b.h, 1).premultiply(A)); for (let i = 0; i < 6; i++) { if ((b.legs === undefined ? 6 : b.legs) <= i) continue; const z = i % 2 ? -1 : 1, k = 2 - Math.floor(i / 2); B.compose(V(-.3 + k * .3, 0, 0), q.setFromEuler(e.set(0, (k - 1) * -.42 * z, 0)), V(1, 1, z)); leg.mat4(B.premultiply(A)); } if (b.spots) for (let i = 0; i < 6; i++) { const x = -.36 + .24 * Math.floor(i / 2), z = (i % 2 ? -1 : 1) * .19, y = .1 + .36 * Math.sqrt(Math.max(0, 1 - ((x + .08) / .5) ** 2 - (z / .36) ** 2)); dot.mat4(B.makeTranslation(x, y, z).premultiply(A)); } } all.forEach(x => x.end()); } };
  };
  /* Rod-shaped bacteria. put(key, [[x, y, z, size, angle, colour]]) */
  LAB.germs = (root, n, o = {}) => { const q = inst(root, K.lathe([[0, -.5], [.09, -.48], [.165, -.42], [.2, -.32], [.2, .32], [.165, .42], [.09, .48], [0, .5]], 20).rotateZ(HP), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .35, clearcoat: .6 }), n); let key = null; return { m: q.m, put(id, L) { if (id === key) return; key = id; q.begin(); for (const [x, y, z, s, a, c] of L) { q.o.position.set(x, y, z); if (o.flat) q.o.rotation.set(0, a || 0, 0); else q.o.rotation.set(0, 0, a || 0); q.o.scale.setScalar(s); q.push(c); } q.end(); } }; };

  /* ---------- cells and chromosomes ---------- */
  /* One chromosome, upright, middle at (0, 0, 0). L = length */
  LAB.chromo = (root, c, L = .12, r = .012, waist = .42) => { const g = new T.Group(), P = [[0, 0]], w = L * waist; for (let i = 1; i < 40; i++) { const y = L * i / 40, e = Math.min(1, Math.sqrt(Math.min(y, L - y) / (r * 1.1))), n = 1 - .5 * Math.exp(-(((y - w) / (r * .8)) ** 2)); P.push([r * e * n * (1 + .05 * Math.sin(y / r * 3)), y]); } P.push([0, L]); const m = std(c, { roughness: .4, emissive: c, emissiveIntensity: .18 }), geo = K.lathe(P, 22).translate(0, -L / 2, 0); g.add(K.mesh(geo, m)); for (const y of [.2, .62, .82]) g.add(K.mesh(K.cyl(r * 1.03, r * 1.03, L * .045, 20, 1, true), std(LAB.mix(c, 0x000000, .45)), [0, (y - .5) * L, 0])); root.add(g); g.mat = m; g.L = L; return g; };
  LAB.sperm = (root, c = 0xdfeaf4) => { const g = new T.Group(), m = LAB.clear(c, .5, .5); m.depthWrite = false; g.add(K.mesh(new T.SphereGeometry(1, 24, 16).scale(.05, .031, .031), m, null, null, false), K.mesh(K.cyl(.009, .011, .04, 14).rotateZ(HP), std(0xb8cede), [-.065, 0, 0])); const t = LAB.stalk(g, std(0xb8cede), u => .0055 * (1 - .7 * u), 30, 8); g.wag = k => t.put('w' + k.toFixed(2), Array.from({ length: 31 }, (_, i) => { const u = i / 30; return [-.08 - .17 * u, .02 * u * Math.sin(u * 9 - k * 9), 0]; })); g.wag(0); root.add(g); return g; };
  LAB.ovum = (root, r = .12, c = 0xffc9a0) => { const g = new T.Group(), a = K.mesh(new T.SphereGeometry(r, 48, 34), LAB.clear(c, .3, .6), null, null, false), b = K.mesh(new T.SphereGeometry(r * 1.12, 40, 28), LAB.clear(0xe8f4ff, .04, .35), null, null, false); a.renderOrder = 4; b.renderOrder = 5; g.add(a, b); root.add(g); g.r = r; return g; };
  /* Clear round cell */
  LAB.cell = (root, r, c = 0x9fd8c0, op = .14) => { const m = K.mesh(new T.SphereGeometry(r, 48, 34), LAB.clear(c, op, .6), null, null, false); m.renderOrder = 4; root.add(m); return m; };
  LAB.fract = v => v - Math.floor(v);
  LAB.gauss = r => { let a = 0; for (let i = 0; i < 6; i++) a += r(); return (a - 3) / Math.sqrt(.5); };
})();

/* ===== models/body and plant ===== */
/* Friendly organ models for the life-process labs: see-through torso, digestive canal, lungs, kidneys, nephron, runner, leaf and stoma.
   Torso units: y = 0 (hips) to .61 (top of the head). The person looks at us, so the person's right side is on our left. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, S = LAB.sdf;
  LAB.flesh = (c, op = 1, rough = .42) => new T.MeshPhysicalMaterial({ color: c, roughness: rough, clearcoat: .45, clearcoatRoughness: .35, envMapIntensity: .6, emissive: c, emissiveIntensity: .1, transparent: op < 1, opacity: op, depthWrite: op > .7, side: op < 1 ? T.DoubleSide : T.FrontSide });
  /* Clear skin with a brighter edge */
  LAB.rim = (c = 0xf0c4a0, op = .07, edge = .5) => { const m = new T.MeshPhysicalMaterial({ color: c, transparent: true, opacity: op, roughness: .5, envMapIntensity: .3, depthWrite: false, emissive: c, emissiveIntensity: .12 }); m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', `float eg=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.4);gl_FragColor.a=clamp(gl_FragColor.a+eg*${edge.toFixed(2)},0.,1.);\n#include <dithering_fragment>`); }; return m; };
  LAB.lit = (m, on) => { m.emissiveIntensity = on ? .55 : .1; };
  /* Smooth tube with a changing radius. r = number or r(u) */
  LAB.hose = (pts, r, seg = 60, rs = 14, ten = .5) => { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'catmullrom', ten), g = new T.TubeGeometry(c, seg, 1, rs, false), P = g.attributes.position, N = g.attributes.normal, f = typeof r === 'number' ? () => r : r; for (let i = 0; i <= seg; i++) { const q = f(i / seg) - 1; for (let j = 0; j <= rs; j++) { const k = i * (rs + 1) + j; P.setXYZ(k, P.getX(k) + q * N.getX(k), P.getY(k) + q * N.getY(k), P.getZ(k) + q * N.getZ(k)); } } return g; };
  /* Way along points: f(0..1) → [x, y, z] */
  LAB.way = (pts, ten = .5) => { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'catmullrom', ten), v = new T.Vector3(); c.arcLengthDivisions = 600; const f = u => { c.getPointAt(Math.max(0, Math.min(1, u)), v); return [v.x, v.y, v.z]; }; return f; };
  /* Glowing dots that can be seen through organs */
  LAB.xray = (root, n, r, c, k = 1.3) => { const m = LAB.swarm(root, n, r, c, k); m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 12; return m; };
  /* Matt balls that can be tinted one by one: put([[x, y, z, size, colour]]) */
  LAB.beads = (root, n, r) => { const m = new T.InstancedMesh(new T.SphereGeometry(r, 18, 12), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .35, clearcoat: .6, emissive: 0xffffff, emissiveIntensity: .04 }), n), o = new T.Object3D(), c = new T.Color(); m.frustumCulled = false; m.setColorAt(0, c.setHex(0xffffff)); m.count = 0; root.add(m); m.put = L => { const k = Math.min(n, L.length); for (let i = 0; i < k; i++) { o.position.set(L[i][0], L[i][1], L[i][2]); o.scale.setScalar(L[i][3] === undefined ? 1 : L[i][3]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHex(L[i][4] === undefined ? 0xffffff : L[i][4])); } m.count = k; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }; return m; };

  /* ---------- torso ---------- */
  LAB.torso = (root, o = {}) => { const g = new T.Group(), head = o.head !== false, geo = K.once('torso' + head, () => S.mesh((x, y, z) => { const a = Math.abs(x), e = S.ell; let d = S.smin(e(a, y, z, 0, .335, 0, .1, .115, .062), e(a, y, z, 0, .2, .002, .088, .13, .056), .05); d = S.smin(d, S.cap(a, y, z, [0, .415, -.004], [.118, .395, -.004], .032, .034), .05); d = S.smin(d, e(a, y, z, 0, .085, 0, .104, .07, .06), .05); d = S.smin(d, S.cap(a, y, z, [.05, .06, 0], [.054, -.06, 0], .05), .03); d = S.smin(d, S.cap(a, y, z, [.13, .388, -.004], [.158, .22, -.004], .032, .026), .02); d = S.smin(d, S.cap(a, y, z, [0, .42, -.006], [0, .5, -.004], .03, .027), .04); if (head) { d = S.smin(d, e(a, y, z, 0, .552, 0, .047, .06, .053), .02); d = S.smin(d, e(a, y, z, 0, .505, .02, .026, .02, .026), .02); d = S.smin(d, e(a, y, z, 0, .54, .053, .0075, .014, .011), .008); d = S.smin(d, e(a, y, z, .047, .545, -.004, .006, .014, .009), .006); } return Math.max(d, -y, y - (head ? 1 : .485), Math.min(.215 - y, a - .125)); }, [-.21, -.01, -.08], [.21, .63, .085], .0062)), m = K.mesh(geo, LAB.rim(o.c || 0xf2c6a2, o.op || .07, o.edge || .55), null, null, false); m.renderOrder = 8; m.receiveShadow = false; g.add(m); g.skin = m; if (head) for (const s of [-1, 1]) g.add(K.mesh(new T.SphereGeometry(.0048, 14, 10), M.satin(0x2a1a14), [s * .017, .557, .047])); root.add(g); return g; };
  /* Round foot for a floating model */
  LAB.foot = (b, x, z = 0, r = .15) => b.add(K.cyl(r, r * 1.06, .016, 60), M.shell(0x22384c), [x, .008, z]).add(new T.TorusGeometry(r, .003, 8, 80).rotateX(Math.PI / 2), M.cyan(1.4), [x, .017, z], [0, 0, 0], [1, 1, 1], true);

  /* ---------- digestive canal ---------- */
  const GUT = [[0, .519, .052], [0, .514, .024], [0, .49, .002], [0, .44, -.006], [0, .36, -.008], [.012, .318, -.002], [.034, .286, .006], [.052, .254, .012], [.046, .222, .014], [.018, .204, .014], [-.012, .206, .01], [-.036, .194, .004], [-.038, .17, .002], [-.012, .16, .004], [.026, .157, .012], [.046, .149, .016], [.02, .14, .026], [-.03, .139, .026], [-.046, .13, .02], [-.02, .121, .026], [.03, .121, .026], [.046, .111, .02], [.02, .102, .026], [-.03, .102, .024], [-.05, .09, .014], [-.072, .086, .006], [-.076, .13, .002], [-.074, .172, .006], [-.03, .178, .024], [.03, .178, .024], [.074, .178, .004], [.077, .13, .002], [.07, .085, .004], [.036, .066, .008], [.004, .066, .004], [0, .03, 0]];
  const cut = (a, b) => GUT.slice(a, b + 1);
  /* parts: gullet, stomach, liver, bile, pancreas, small, large, gland. f(u) = place along the whole canal, at = { mouth, stomach, small, large } as u */
  LAB.gut = root => { const g = new T.Group(), P = {}, mat = (k, c, op) => (P[k] = LAB.flesh(c, op)), add = (k, geo, c, op = 1) => { const m = K.mesh(geo, P[k] || mat(k, c, op), null, null, false); g.add(m); return m; };
    add('gullet', LAB.hose(cut(0, 5), u => u < .16 ? .011 - .03 * u : .0068, 50, 14), 0xe89a92, .8);
    add('stomach', K.once('stom', () => S.mesh((x, y, z) => { let d = S.cap(x, y, z, [.044, .292, .008], [.058, .256, .012], .024, .03); d = S.smin(d, S.cap(x, y, z, [.056, .245, .012], [.04, .222, .014], .025, .019), .02); d = S.smin(d, S.cap(x, y, z, [.04, .22, .014], [-.004, .206, .012], .017, .009), .02); return S.smin(d, S.cap(x, y, z, [.008, .33, -.004], [.03, .3, .004], .007, .012), .015); }, [-.03, .18, -.04], [.105, .345, .06], .0042)), 0xe8786e, .82);
    add('small', LAB.hose(cut(10, 24), .0098, 260, 12), 0xf0a07c, .86);
    add('large', LAB.hose(cut(24, 34).map((p, i) => i ? p : [-.064, .078, .008]), u => .0128 + .0022 * Math.cos(u * 190) - (u > .86 ? (u - .86) * .02 : 0), 260, 14), 0xc9786a, .86); add('large', LAB.hose([[.004, .066, .004], [0, .045, 0], [0, .018, 0]], .0105, 16, 14)); g.children[g.children.length - 1].material = P.large; g.add(K.mesh(new T.SphereGeometry(.0145, 20, 14), P.large, [-.066, .079, .008], null, false));
    add('liver', K.once('liv', () => S.mesh((x, y, z) => { let d = S.smin(S.ell(x, y, z, -.045, .278, .008, .05, .034, .04), S.ell(x, y, z, .012, .296, .018, .04, .018, .026), .03); return S.smax(d, (x * .5 - y + .232) * .8, .012); }, [-.105, .225, -.045], [.06, .33, .06], .0042)), 0x9a3f30, .92);
    add('bile', new T.SphereGeometry(.0125, 22, 16).scale(.8, 1.35, .8).translate(-.034, .238, .034), 0x5fae3c); add('bile', LAB.hose([[-.033, .228, .032], [-.03, .212, .024], [-.036, .192, .01]], .0028, 20, 8));
    add('pancreas', LAB.hose([[-.03, .184, .004], [0, .188, -.004], [.036, .194, -.012], [.066, .204, -.018]], u => .0095 * (1 - .45 * u) + .0014 * Math.sin(u * 40), 44, 12), 0xf2c96a);
    for (const s of [-1, 1]) add('gland', new T.SphereGeometry(.0085, 18, 14).scale(1.1, .8, 1.2).translate(s * .022, .497, .018), 0xf2b8a0);
    root.add(g); const f = LAB.way(GUT), D = {}; let best = {}; for (let i = 0; i <= 600; i++) { const p = f(i / 600); for (const [k, q] of Object.entries({ mouth: [0, .512, .02], stomach: [.05, .24, .013], small: [-.03, .139, .026], end: [-.05, .09, .014], large: [0, .178, .026] })) { const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (best[k] === undefined || d < best[k]) { best[k] = d; D[k] = i / 600; } } } g.parts = P; g.f = f; g.at = D; return g; };

  /* ---------- lungs ---------- */
  LAB.chest = (root, o = {}) => { const g = new T.Group(), side = s => K.once('lung' + s, () => S.mesh((x, y, z) => { let d = S.smin(S.ell(x, y, z, 0, .01, 0, .043, .066, .045), S.cap(x, y, z, [0, -.02, 0], [s * -.01, .075, -.004], .041, .021), .03); d = S.smax(d, -S.ell(x, y, z, s * -.05, -.082, 0, .095, .05, .07), .012); if (s > 0) d = S.smax(d, -S.ell(x, y, z, -.05, -.02, .03, .03, .034, .034), .012); return d; }, [-.055, -.06, -.055], [.055, .135, .055], .0045)), pink = LAB.flesh(0xf09aa0, .5), L = [-1, 1].map(s => { const q = new T.Group(), m = K.mesh(side(s), pink, null, null, false); m.renderOrder = 6; q.add(m); q.position.set(s * .052, .325, 0); g.add(q); return q; }), pipe = LAB.flesh(0xf4d8b0), tree = [];
    g.add(K.mesh(LAB.hose([[0, .519, .052], [0, .514, .028], [0, .495, .014], [0, .45, .008], [0, .392, .002]], .0078, 40, 14), pipe, null, null, false)); for (let i = 0; i < 9; i++) g.add(K.mesh(new T.TorusGeometry(.0084, .0014, 8, 26).rotateX(Math.PI / 2), M.satin(0xe0b98a), [0, .4 + i * .0075, .003 + i * .0008], null, false));
    const grow = (p, a, l, r, n, s) => { const q = [p[0] + s * Math.sin(a) * l, p[1] - Math.cos(a) * l, p[2] + (n % 2 ? .006 : -.006)]; if (n < 4) for (let e = 0; e < 8 && Math.hypot((q[0] - s * .052) / .033, (q[1] - .33) / .058) > 1; e++) for (let k = 0; k < 2; k++) q[k] = p[k] + (q[k] - p[k]) * .8; tree.push([p, q, r]); if (n > 0) { grow(q, a - .48, l * .72, r * .68, n - 1, s); grow(q, a + .5, l * .72, r * .68, n - 1, s); } }; for (const s of [-1, 1]) { grow([0, .392, .002], .8, .042, .0056, 4, s); } const pg = []; for (const [p, q, r] of tree) pg.push(LAB.hose([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + .001, (p[2] + q[2]) / 2], q], u => r * (1 - .3 * u), 4, 7)); const bt = new K.Batch(); pg.forEach(q => bt.add(q, pipe)); const tg = new T.Group(); bt.build(tg); g.add(tg);
    const dia = K.mesh(new T.SphereGeometry(1, 40, 14, 0, 7, 0, 1.45), LAB.flesh(0xc65a50, .9), [0, .2, 0], null, false); g.add(dia); if (o.heart !== false) g.add(K.mesh(K.once('hrt', () => S.mesh((x, y, z) => S.smin(S.ell(x, y, z, 0, .008, 0, .022, .022, .018), S.cap(x, y, z, [0, .002, 0], [.012, -.022, .004], .017, .009), .012), [-.03, -.04, -.03], [.035, .04, .03], .004)), LAB.flesh(0xb8303a), [.012, .305, .03], null, false)); root.add(g); g.pink = pink; g.pipe = pipe;
    /* breath 0 (out) .. 1 (in) */
    g.breathe = u => { const a = .94 + .1 * u; L.forEach(q => { q.scale.set(a, .96 + .26 * u, a); q.position.y = .325 - .012 * u; }); dia.scale.set(.092 + .004 * u, .072 - .032 * u, .052); dia.position.y = .2; }; g.breathe(.3); g.nose = LAB.way([[0, .53, .075], [0, .514, .028], [0, .45, .008], [0, .392, .002]]); g.sides = [-1, 1].map(s => LAB.way([[0, .53, .078], [0, .514, .028], [0, .45, .008], [0, .392, .002], [s * .03, .358, 0], [s * .045, .325, .002], [s * .055, .3, .004]])); return g; };

  /* ---------- kidneys and bladder ---------- */
  LAB.kidney = () => K.once('kid', () => S.mesh((x, y, z) => S.smax(S.smin(S.ell(x, y, z, 0, .014, 0, .021, .024, .016), S.ell(x, y, z, 0, -.014, 0, .021, .024, .016), .02), -S.ell(x, y, z, -.027, 0, 0, .014, .013, .03), .012), [-.03, -.048, -.025], [.03, .048, .025], .0032));
  LAB.urinary = root => { const g = new T.Group(), kid = LAB.flesh(0xa84436), ur = LAB.flesh(0xf0d08a), bl = LAB.flesh(0xf2b98a, .42), red = LAB.flesh(0xd02a34), blue = LAB.flesh(0x3a62c8), add = (q, m, p) => { const e = K.mesh(q, m, p, null, false); g.add(e); return e; };
    add(LAB.hose([[.009, .36, -.012], [.009, .2, -.012], [.009, .16, -.01], [.03, .1, -.006], [.045, .02, 0]], .0062, 50, 12), red); add(LAB.hose([[.009, .165, -.01], [-.012, .13, -.008], [-.04, .06, -.004], [-.05, .02, 0]], .0046, 40, 12), red); add(LAB.hose([[-.011, .36, -.014], [-.011, .2, -.014], [-.012, .15, -.014], [-.036, .09, -.012], [-.055, .02, -.006]], .0068, 50, 12), blue); add(LAB.hose([[-.011, .155, -.014], [.02, .11, -.014], [.05, .02, -.008]], .005, 40, 12), blue);
    for (const s of [-1, 1]) { const k = add(LAB.kidney(), kid, [s * .062, .235 + (s > 0 ? .008 : 0), -.004]); k.scale.set(s * 1.15, 1.15, 1.15); k.rotation.z = s * .14; const y = .235 + (s > 0 ? .008 : 0); add(LAB.hose([[.009 * (s > 0 ? 1 : -.6), y + .012, -.01], [s * .026, y + .008, -.006], [s * .046, y + .004, -.002]], .0034, 16, 10), red); add(LAB.hose([[-.011 * (s > 0 ? .6 : 1), y - .002, -.012], [s * .026, y - .004, -.006], [s * .046, y - .002, -.002]], .0038, 16, 10), blue); add(LAB.hose([[s * .046, y - .004, .004], [s * .038, y - .02, .008], [s * .034, .16, .01], [s * .03, .12, .012], [s * .016, .092, .012]], u => u < .12 ? .0075 - .035 * u : .0033, 50, 12), ur); }
    const bag = add(new T.SphereGeometry(.034, 36, 26), bl, [0, .082, .012]), fill = add(new T.SphereGeometry(.031, 36, 26), new T.MeshPhysicalMaterial({ color: 0xf2cf3a, roughness: .3, emissive: 0xc89a10, emissiveIntensity: .35 }), [0, .082, .012]); bag.renderOrder = 7; add(LAB.hose([[0, .052, .012], [0, .035, .012], [0, .014, .012]], .0045, 14, 10), ur); root.add(g);
    g.fill = (u, c) => { const k = .3 + .7 * Math.cbrt(Math.max(0, Math.min(1, u))), s = .62 + .38 * k; bag.scale.set(s, s * .92, s * .85); fill.visible = u > .015; fill.scale.set(k * s, k * s * .92, k * s * .85); fill.position.y = .082 - .031 * s * .92 * (1 - k); bag.position.y = .082; if (c !== undefined) { fill.material.color.setHex(c); fill.material.emissive.setHex(c); } }; g.kid = kid; g.ways = [-1, 1].map(s => { const y = .235 + (s > 0 ? .008 : 0); return LAB.way([[s * .046, y - .004, .004], [s * .038, y - .02, .008], [s * .034, .16, .01], [s * .03, .12, .012], [s * .016, .092, .012]]); }); g.out = LAB.way([[0, .06, .012], [0, .035, .012], [0, .002, .012]]); return g; };

  /* ---------- nephron, about 1 m wide and .52 m high ---------- */
  LAB.nephron = (root, x0 = 0) => { const g = new T.Group(), P = {}, C = [-.3, .42, 0], pr = [[-.232, .42, 0], [-.2, .43, .01], [-.165, .475, .02], [-.12, .47, -.01], [-.11, .425, .02], [-.15, .395, .03], [-.12, .365, .01], [-.075, .385, -.01], [-.065, .33, 0]], loop = [[-.065, .33, 0], [-.062, .24, 0], [-.06, .13, 0], [-.04, .085, 0], [-.012, .085, 0], [.006, .13, 0], [.008, .24, 0], [.01, .34, 0]], di = [[.01, .34, 0], [.02, .4, .01], [.05, .455, .02], [.09, .45, 0], [.085, .405, .02], [.115, .385, .02], [.16, .4, 0], [.2, .38, 0]], col = [[.2, .5, 0], [.2, .38, 0], [.2, .2, 0], [.2, .06, 0]];
    P.wall = LAB.flesh(0xf2d08c, .42); P.knot = LAB.flesh(0xd8323a); P.vein = LAB.flesh(0x4a62c0, .8); const add = (q, m) => { const e = K.mesh(q, m, null, null, false); g.add(e); return e; };
    const cup = add(K.once('cup', () => { const L = []; for (let i = 0; i <= 26; i++) { const a = .42 + i / 26 * (Math.PI - .42); L.push([.078 * Math.sin(a), -.078 * Math.cos(a)]); } for (let i = 26; i >= 0; i--) { const a = .46 + i / 26 * (Math.PI - .46); L.push([.066 * Math.sin(a), -.066 * Math.cos(a)]); } return K.xlathe(L, 48); }), P.wall); cup.position.set(...C); for (const L of [pr, loop, di]) add(LAB.hose(L, L === loop ? u => .0145 - .004 * Math.sin(Math.PI * Math.min(1, u * 1.05)) : .017, 110, 16), P.wall).renderOrder = 6; add(LAB.hose(col, .021, 40, 18), P.wall).renderOrder = 6;
    const N = []; for (let i = 0; i <= 64; i++) { const u = i / 64, a = u * 34, b = Math.PI * (.12 + .76 * ((u * 3) % 1 < .5 ? (u * 6) % 1 : 1 - (u * 6) % 1)), r = .036 + .008 * Math.sin(i * 1.7); N.push([C[0] - r * Math.cos(b), C[1] + r * Math.sin(b) * Math.cos(a), r * Math.sin(b) * Math.sin(a)]); } add(LAB.hose(N, .0088, 420, 9), P.knot);
    const af = [[-.56, .49, 0], [-.46, .475, 0], [-.39, .45, 0], [-.34, .43, .005]], ef = [[-.34, .41, .005], [-.39, .385, 0], [-.42, .34, 0], [-.36, .3, .02], [-.2, .31, .03], [-.12, .29, .03], [-.09, .2, .03], [-.085, .11, .03], [-.05, .05, .03], [.02, .052, .03], [.04, .12, .03], [.04, .24, .03], [.05, .32, .035], [.13, .33, .035], [.16, .24, .03], [.32, .22, 0]]; add(LAB.hose(af, .016, 40, 14), P.knot); const vg = LAB.hose(ef, u => u < .15 ? .012 : .009, 200, 12), cc = new Float32Array(vg.attributes.position.count * 3), a = new T.Color(0xd8323a), z = new T.Color(0x4a68d0), w = new T.Color(); for (let i = 0; i < cc.length / 3; i++) { w.copy(a).lerp(z, Math.max(0, Math.min(1, (Math.floor(i / 13) / 200 - .15) * 1.3))); cc.set([w.r, w.g, w.b], i * 3); } vg.setAttribute('color', new T.BufferAttribute(cc, 3)); P.vein = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .4, clearcoat: .4, emissive: 0x301018, emissiveIntensity: .5 }); add(vg, P.vein);
    g.position.x = x0; root.add(g); g.C = C; g.parts = P; g.blood = LAB.way([...af, [-.3, .42, .02], ...ef]); g.tube = LAB.way([[-.27, .42, .0], ...pr, ...loop.slice(1), ...di.slice(1), [.2, .2, 0], [.2, .03, 0]]); g.back = LAB.way(ef); return g; };

  /* ---------- runner: a jointed figure, about .5 high. put(phase, stride 0..1, lean, tired 0..1) ---------- */
  LAB.runner = (root, o = {}) => { const g = new T.Group(), sk = M.skin(o.skin || 0xa86a42), sh = M.cloth(o.shirt || 0x1f74d6), pt = M.cloth(0x16283a), so = M.paint(0xf2f4f6), mus = new T.MeshPhysicalMaterial({ color: 0xa86a42, roughness: .5, emissive: 0xff2010, emissiveIntensity: 0 }), limb = (m, r1, r2, L) => { const q = new T.Group(); q.add(K.mesh(K.cyl(r1, r2, L, 18), m, [0, -L / 2, 0]), K.mesh(new T.SphereGeometry(r1, 18, 12), m), K.mesh(new T.SphereGeometry(r2, 18, 12), m, [0, -L, 0])); return q; }, body = new T.Group(), trunk = K.mesh(K.lathe([[0, 0], [.036, .002], [.042, .02], [.037, .06], [.05, .115], [.052, .135], [.036, .158], [.014, .166], [0, .166]], 30), sh); trunk.scale.z = 1.12; trunk.scale.x = .78; body.add(trunk, K.mesh(K.cyl(.014, .016, .03, 16), sk, [0, .176, 0])); const head = new T.Group(); head.add(K.mesh(new T.SphereGeometry(.033, 28, 20).scale(.98, 1.18, .88), sk), K.mesh(new T.SphereGeometry(.0345, 28, 16, 0, 7, 0, 1.35).scale(1, 1.18, .92), M.satin(0x18100c), [-.003, .003, 0], [0, 0, .28]), K.mesh(new T.SphereGeometry(.006, 12, 8), sk, [.034, -.003, 0])); for (const z of [-1, 1]) head.add(K.mesh(new T.SphereGeometry(.0036, 10, 8), M.satin(0x140c0a), [.029, .006, z * .012])); if (o.tail) head.add(K.mesh(LAB.hose([[-.026, .014, 0], [-.05, .008, 0], [-.062, -.02, 0], [-.06, -.05, 0]], u => .003 + .0085 * Math.sin(Math.PI * Math.min(.97, .12 + u * .85)), 24, 12), M.satin(0x18100c)), K.mesh(new T.TorusGeometry(.008, .003, 8, 20), M.satin(0xdc143c), [-.035, .013, 0], [0, 1.4, 0])); head.position.set(.004, .222, 0); body.add(head); g.add(body);
    const legs = [-1, 1].map(z => { const a = limb(pt, .026, .02, .1), c = limb(mus, .019, .0115, .105), f = K.mesh(K.rbox(.055, .018, .024, .008), so, [.012, -.114, 0]); c.position.y = -.1; c.add(f); a.add(c); a.position.set(0, .012, z * .024); body.add(a); return [a, c]; }), arms = [-1, 1].map(z => { const a = limb(sh, .017, .014, .066), c = limb(sk, .0125, .0095, .07); c.position.y = -.066; a.add(c); a.position.set(0, .14, z * .062); body.add(a); return [a, c]; }); root.add(g);
    /* p = phase, k = stride 0 (stand) .. 1 (sprint), rest = 1: bent forward with the hands on the knees. The lower foot always finds the ground */
    g.put = (p, k = 1, rest = 0) => { const A = k ? .22 + .5 * k : 0, w = 1 - rest, lean = -(.03 + .16 * k) * w - .62 * rest; let low = 9; legs.forEach(([a, c], i) => { const q = p + i * Math.PI, h = (A * Math.sin(q) + .1 * k) * w + .16 * rest, n = ((k ? .12 : 0) + 1.35 * k * Math.max(0, Math.cos(q))) * w + .3 * rest; a.rotation.z = h - lean; c.rotation.z = -n; low = Math.min(low, .012 * Math.cos(lean) - .1 * Math.cos(h) - .123 * Math.cos(h - n)); }); arms.forEach(([a, c], i) => { const q = p + i * Math.PI; a.rotation.z = (-A * 1.05 * Math.sin(q) - .1 * k) * w + .78 * rest; c.rotation.z = (.12 + 1.35 * Math.min(1, k * 1.6)) * w + .1 * rest; }); head.rotation.z = -lean * .7; body.rotation.z = lean; body.position.y = -low + .03 * Math.max(0, k - .3) * Math.abs(Math.cos(p)); }; g.muscle = mus; g.put(0, 0); return g; };

  /* ---------- stoma ---------- */
  /* Surface of a leaf seen from outside, w × h, with one large pore in the middle. open(0..1) */
  LAB.stoma = (root, pos, R = .13, W = .62, H = .5, round = false) => { const g = new T.Group(), tex = K.once('epi' + W + H, () => K.canvasTex(1024, Math.round(1024 * H / W), (c, w, h) => { c.fillStyle = '#5f9c4a'; c.fillRect(0, 0, w, h); const n = 7, m = 6; for (let i = -1; i <= n; i++) for (let j = -1; j <= m; j++) { const x = (i + (j % 2 ? .5 : 0) + .15 * LAB.rnd(i * 9 + j, 1)) * w / n, y = (j + .15 * LAB.rnd(i * 9 + j, 2)) * h / m; c.beginPath(); for (let a = 0; a <= 60; a++) { const q = a / 60 * 6.283, r = 1 + .1 * Math.sin(q * 5 + i) + .07 * Math.sin(q * 8 + j); c.lineTo(x + w / n * (.5 + .46 * r * Math.cos(q)), y + h / m * (.5 + .46 * r * Math.sin(q))); } c.closePath(); const gr = c.createRadialGradient(x + w / n * .45, y + h / m * .4, 5, x + w / n * .5, y + h / m * .5, w / n * .7); gr.addColorStop(0, '#a4d483'); gr.addColorStop(1, '#6fae56'); c.fillStyle = gr; c.fill(); c.strokeStyle = '#3f7a34'; c.lineWidth = 5; c.stroke(); } })), hole = new T.Shape(); hole.absellipse(0, 0, W / 2, H / 2, 0, 2 * Math.PI); const sq = new T.Shape([new T.Vector2(-W / 2, -H / 2), new T.Vector2(W / 2, -H / 2), new T.Vector2(W / 2, H / 2), new T.Vector2(-W / 2, H / 2)]), ho = new T.Path(); ho.absellipse(0, 0, R * .36, R * .84, 0, 2 * Math.PI); (round ? hole : sq).holes.push(ho); const pg = new T.ShapeGeometry(round ? hole : sq, 40), uv = pg.attributes.uv, pp = pg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / W + .5, pp.getY(i) / H + .5); g.add(K.mesh(pg, new T.MeshStandardMaterial({ map: tex, roughness: .6 }), null, null, false), K.mesh(new T.CircleGeometry(R * 1.05, 40), new T.MeshBasicMaterial({ color: 0x06140a }), [0, 0, -.03], null, false));
    const seg = 40, rs = 16, cell = [-1, 1].map(s => { const q = LAB.hose([[0, -1, 0], [s, 0, 0], [0, 1, 0]], .1, seg, rs), m = K.mesh(q, LAB.flesh(0x6cc04a), null, null, false); g.add(m); return m; }), gr = LAB.beads(g, 40, R * .06); let last = -1; g.position.set(...pos); root.add(g); g.R = R;
    g.open = u => { if (Math.abs(u - last) < .002) return; last = u; const A = R * .98, B = R * (.2 + .3 * u), dots = []; cell.forEach((m, ci) => { const s = ci ? 1 : -1, P = m.geometry.attributes.position, N = m.geometry.attributes.normal; for (let i = 0; i <= seg; i++) { const a = -Math.PI / 2 + Math.PI * i / seg, x = s * B * Math.cos(a), y = A * Math.sin(a) * .86, r = R * (.1 + .115 * Math.cos(a) ** .8 * (1 + .12 * u)) || R * .1, tx = -s * B * Math.sin(a), ty = A * .86 * Math.cos(a), L = Math.hypot(tx, ty) || 1, nx = ty / L, ny = -tx / L; for (let j = 0; j <= rs; j++) { const b = j / rs * 6.28318 * (s > 0 ? 1 : 1), k = i * (rs + 1) + j, c = Math.cos(b), z = Math.sin(b); P.setXYZ(k, x + r * c * nx, y + r * c * ny, r * z); N.setXYZ(k, c * nx, c * ny, z); } if (i > 5 && i < 35 && i % 3 === 0) dots.push([x + (i % 2 ? .05 : -.05) * R, y, r * .93, 1, 0x2c7a24]); } P.needsUpdate = N.needsUpdate = true; m.geometry.computeBoundingSphere(); }); gr.put(dots); g.gap = Math.max(0, B - R * .215); }; g.open(1); return g; };
})();

/* ===== models/light in glass, drops and air ===== */
/* Exact ray tracing in prisms and raindrops, real glass, mixing of the colours of light, scattering in the air */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, RAD = Math.PI / 180;
  /* Refractive index of crown glass (BK7), flint glass (F2) and water for a wavelength in nm */
  const SEL = { crown: [[1.03961212, .00600069867], [.231792344, .0200179144], [1.01046945, 103.560653]], flint: [[1.34533359, .00997743871], [.209073176, .0470450767], [.937357162, 111.886764]], water: [[.5684027565, .005101829712], [.1726177391, .01821153936], [.02086189578, .02620722293], [.1130748688, 10.69792721]] };
  LAB.nOf = (kind, nm) => { const L = nm * nm / 1e6; return Math.sqrt(1 + SEL[kind].reduce((s, [b, c]) => s + b * L / (L - c), 0)); };
  /* Way of a ray through a polygon of glass. poly turns to the left. pts = corners of the way, ev = what happens at each surface, dir = last direction, out = true when it leaves */
  LAB.trace = (poly, p, d, n, turns = 6) => {
    let inside = false; const pts = [p.slice()], ev = []; p = p.slice(); d = d.slice();
    for (let k = 0; k < turns; k++) {
      let best = null; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], ex = b[0] - a[0], ey = b[1] - a[1], q = d[0] * ey - d[1] * ex; if (Math.abs(q) < 1e-12) return; const wx = a[0] - p[0], wy = a[1] - p[1], t = (wx * ey - wy * ex) / q, u = (wx * d[1] - wy * d[0]) / q; if (t > 1e-7 && u >= 0 && u <= 1 && (!best || t < best.t)) best = { t, i, ex, ey }; });
      if (!best) break; const h = Math.hypot(best.ex, best.ey); let nx = best.ey / h, ny = -best.ex / h, c = -(nx * d[0] + ny * d[1]); if (c < 0) { nx = -nx; ny = -ny; c = -c; }
      p = [p[0] + d[0] * best.t, p[1] + d[1] * best.t]; pts.push(p.slice()); const m = inside ? n : 1 / n, s2 = m * m * (1 - c * c), i = Math.acos(Math.min(1, c)) / RAD;
      if (s2 >= 1) { d = [d[0] + 2 * c * nx, d[1] + 2 * c * ny]; ev.push({ f: best.i, kind: 'tir', i }); continue; }
      const q = m * c - Math.sqrt(1 - s2); d = [m * d[0] + q * nx, m * d[1] + q * ny]; ev.push({ f: best.i, kind: inside ? 'out' : 'in', i, r: Math.asin(Math.sqrt(s2)) / RAD }); inside = !inside; if (!inside) break;
    }
    return { pts, ev, dir: d, out: !inside && ev.length > 0 };
  };
  /* The four angles of a prism: r at the first surface, q at the second, e outside, D = i + e − A. e is NaN when no light gets out there. */
  LAB.prismAngles = (A, i, n) => { const r = Math.asin(Math.sin(i * RAD) / n) / RAD, q = A - r, e = Math.asin(n * Math.sin(q * RAD)) / RAD; return { r, q, e, D: i + e - A }; };
  LAB.critical = n => Math.asin(1 / n) / RAD;
  /* Corners of a prism with the angle A at the top, sides of length s, base in the middle of (x, y). down: upside down, then (x, y) is still the middle of the base */
  LAB.tri = (A, s, x, y, down) => { const a = s * Math.sin(A * RAD / 2), h = s * Math.cos(A * RAD / 2); return down ? [[x, y - h], [x + a, y], [x - a, y]] : [[x, y + h], [x - a, y], [x + a, y]]; };
  /* Prism of clear glass that can change its shape. shape(corners) */
  LAB.prism = (root, depth = .12, c = 0xa8dcf4) => {
    const g = new T.Group(), m = K.mesh(new T.BufferGeometry(), new T.MeshPhysicalMaterial({ color: c, transparent: true, opacity: .26, roughness: .04, clearcoat: 1, envMapIntensity: 1.3, side: T.DoubleSide, depthWrite: false, emissive: c, emissiveIntensity: .1 }), null, null, false), ed = new T.MeshBasicMaterial({ color: 0xbfe8fa, transparent: true, opacity: .8 }), E = Array.from({ length: 9 }, () => { const k = K.link(ed, .0016); g.add(k); return k; }); m.renderOrder = 4; g.add(m); root.add(g); let key = '';
    g.shape = P => { const k = P.join(); if (k === key) return; key = k; m.geometry.dispose(); m.geometry = K.extrude(P, depth, 0); const z = depth / 2; P.forEach((p, i) => { const q = P[(i + 1) % 3]; E[i].put([...p, z], [...q, z]); E[i + 3].put([...p, -z], [...q, -z]); E[i + 6].put([...p, -z], [...p, z]); }); }; g.glass = m; return g;
  };
  /* Part of a circle between two directions in degrees */
  LAB.arc = (root, c, r = .0018) => { const y = LAB.ray(root, c, r, 2, .14); y.mark = (o, R, a, b, z = .07) => { y.visible = Math.abs(b - a) > .4; if (y.visible) y.put(u => { const w = (a + (b - a) * u) * RAD; return [o[0] + R * Math.cos(w), o[1] + R * Math.sin(w), z]; }, 1); }; return y; };

  /* ---------- colours of light ---------- */
  LAB.WL = Array.from({ length: 36 }, (_, i) => 400 + i * 300 / 35);
  const part = l => { const h = LAB.nm(l); return [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255]; }, ALL = LAB.WL.reduce((s, l) => { const c = part(l); return s.map((v, i) => v + c[i]); }, [0, 0, 0]);
  /* Colour of a mixture of wavelengths; all together give white. gain lifts a single thin colour to full brightness. */
  LAB.blend = L => { let c = [0, 0, 0]; for (const l of L) { const q = part(l); c = c.map((v, i) => v + q[i] / ALL[i]); } const m = Math.max(...c); if (m < 1e-6) return [0, 0, 0]; const k = Math.min(1 / m, 14); return c.map(v => Math.min(1, v * k)); };
  LAB.rgb = c => `rgb(${c.map(v => Math.round(255 * Math.max(0, Math.min(1, v)))).join()})`;
  /* Wide light beam of many colours. put([{ l: nm, a: [p, q], b: [p, q] }]): a and b are the two edges of the beam of this colour, from p to q. Where colours lie on each other they are mixed. */
  LAB.fan = (root, z = 0, power = 1.15) => {
    const N = 14, C = 44, g = new T.BufferGeometry(), n = (N + 1) * (C + 1), P = new Float32Array(n * 3), Q = new Float32Array(n * 3), ix = []; for (let i = 0; i < N; i++) for (let j = 0; j < C; j++) { const a = i * (C + 1) + j; ix.push(a, a + 1, a + C + 1, a + 1, a + C + 2, a + C + 1); }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(Q, 3)); g.setIndex(ix); const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .95, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); m.frustumCulled = false; m.renderOrder = 6; root.add(m); let key = '';
    const mid = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], unit = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], h = Math.hypot(x, y) || 1; return [x / h, y / h]; };
    m.put = L => { m.visible = L.length > 0; if (!m.visible) return; const k = L.map(o => [o.l | 0, ...[...o.a, ...o.b].flat().map(v => v.toFixed(4))].join()).join(); if (k === key) return; key = k; const d0 = unit(L[0].a[0], L[0].b[0]), d1 = unit(L[0].a[1], L[0].b[1]), sg = d0[0] * d1[0] + d0[1] * d1[1] < 0 ? -1 : 1;
      for (let i = 0; i <= N; i++) { const f = i / N, u = unit([0, 0], [d0[0] * (1 - f) + sg * d1[0] * f, d0[1] * (1 - f) + sg * d1[1] * f]), o = mid(L[0].a[0], L[0].a[1], f), S = L.map(e => { const p = mid(e.a[0], e.a[1], f), q = mid(e.b[0], e.b[1], f), s = (p[0] - o[0]) * u[0] + (p[1] - o[1]) * u[1], t = (q[0] - o[0]) * u[0] + (q[1] - o[1]) * u[1]; return [Math.min(s, t), Math.max(s, t), e.l]; }), lo = Math.min(...S.map(e => e[0])), hi = Math.max(...S.map(e => e[1]));
        for (let j = 0; j <= C; j++) { const w = lo + (hi - lo) * j / C, c = LAB.blend(S.filter(e => w >= e[0] - 1e-7 && w <= e[1] + 1e-7).map(e => e[2])), h = 3 * (i * (C + 1) + j), v = Math.min(1, Math.min(j, C - j) / 3 + .25); P[h] = o[0] + u[0] * w; P[h + 1] = o[1] + u[1] * w; P[h + 2] = z; for (let q = 0; q < 3; q++) Q[h + q] = Math.pow(c[q], 1.7) * v * power; } }
      g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; }; return m;
  };
  /* Paper screen on a foot, turned so that both the light and the viewer reach it. show(key, [[y0, y1, nm]], more) paints the light that falls on it; y counts from the table. */
  LAB.slate = (root, w, h, y, turn = -.95, px = 360) => { const g = new T.Group(), s = K.screen(w, h, px, 1), r = new T.Group(); r.add(s, K.mesh(K.rbox(w + .016, h + .016, .008, .003), M.shell(0x44566a), [0, 0, -.0055])); r.rotation.y = turn; r.position.y = y; g.add(r, K.mesh(K.cyl(.006, .006, y - h / 2, 14), M.steel(), [0, (y - h / 2) / 2, -.006]), K.mesh(K.cyl(.045, .05, .012, 36), M.black(), [0, .006, -.006])); root.add(g); g.screen = s; g.turn = turn;
    g.show = (key, L, more) => s.set(key, (c, W, H) => { c.fillStyle = '#20262c'; c.fillRect(0, 0, W, H); const Y = v => H / 2 - (v - y) / h * H; for (let i = 0; i < H; i += 2) { const v = y + (H / 2 - i - 1) / H * h, S = L.filter(e => v >= e[0] && v <= e[1]); if (!S.length) continue; c.fillStyle = LAB.rgb(LAB.blend(S.map(e => e[2]))); c.fillRect(W * .46, i, W * .22, 2.6); } if (more) more(c, W, H, Y); }); return g; };
  /* Lamp in a housing with a slit. put(x, y, angle): the light leaves at (x, y) */
  LAB.slitLamp = root => { const g = new T.Group(); g.add(K.mesh(K.rbox(.11, .075, .09, .01), M.paint(0x24384c), [-.062, 0, 0]), K.mesh(K.rbox(.008, .1, .11, .003), M.brass(), [-.004, 0, 0])); for (let i = 0; i < 4; i++) g.add(K.mesh(K.rbox(.07, .004, .06, .001), M.black(), [-.062, .041 + i * .006, 0])); root.add(g); g.put = (x, y, a) => { g.position.set(x, y, 0); g.rotation.z = a; }; return g; };

  /* ---------- colour as the eye sees it (CIE 1931, smooth fit), the Sun = white ---------- */
  const G = (l, m, a, b) => Math.exp(-.5 * ((l - m) / (l < m ? a : b)) ** 2), sun = l => (500 / l) ** 5 / (Math.exp(14387770 / (l * 5800)) - 1), EYE = Array.from({ length: 36 }, (_, i) => { const l = 390 + i * 9, x = 1.056 * G(l, 599.8, 37.9, 31) + .362 * G(l, 442, 16, 26.7) - .065 * G(l, 501.1, 20.4, 26.2), y = .821 * G(l, 568.8, 46.9, 40.5) + .286 * G(l, 530.9, 16.3, 31.1), z = 1.217 * G(l, 437, 11.8, 36) + .681 * G(l, 459, 26, 13.8), s = sun(l); return [l, s * (3.2406 * x - 1.5372 * y - .4986 * z), s * (-.9689 * x + 1.8758 * y + .0415 * z), s * (.0557 * x - .204 * y + 1.057 * z)]; }), W0 = [1, 2, 3].map(k => EYE.reduce((s, e) => s + e[k], 0));
  /* Sunlight after a change f(nm) → [r, g, b] in linear light; f = 1 gives [1, 1, 1] */
  LAB.sunlight = f => { const c = [0, 0, 0]; for (const e of EYE) { const v = f(e[0]); for (let k = 0; k < 3; k++) c[k] += v * e[k + 1] / W0[k]; } return c.map(v => Math.max(0, v)); };
  LAB.toCss = c => LAB.rgb(c.map(v => Math.pow(Math.max(0, Math.min(1, v)), 1 / 2.2)));
  /* Same colour, brightest part = top */
  LAB.full = (c, top = 1) => { const m = Math.max(...c, 1e-9); return c.map(v => v / m * top); };
  /* Air above a town at sea level: optical depth upwards by air molecules (λ in nm), dust, and how many times more air a low Sun shines through (Kasten and Young) */
  LAB.airDepth = l => .008735 * Math.pow(l / 1000, -4.08);
  LAB.dustDepth = (l, b) => b * Math.pow(l / 1000, -1.3);
  LAB.airMass = h => 1 / (Math.sin(h * RAD) + .50572 * Math.pow(h + 6.07995, -1.6364));

  /* ---------- open sky ---------- */
  /* Own sky over an outdoor place. set(colour at the top, colour at the horizon). The sky of the place is taken away. */
  LAB.openSky = (root, r = 84) => { root.children.slice().forEach(o => { if (o.isMesh && o.material.side === T.BackSide && !o.material.fog) root.remove(o); }); const m = new T.Mesh(new T.SphereGeometry(r, 40, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { a: { value: new T.Color(0x0a1830) }, c: { value: new T.Color(0x203a5c) } }, vertexShader: 'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float h;uniform vec3 a,c;void main(){gl_FragColor=vec4(mix(c,a,pow(clamp(h*2.6,0.,1.),.7)),1.);}' })); m.renderOrder = -20; m.frustumCulled = false; root.add(m); m.set = (a, c) => { m.material.uniforms.a.value.copy(a); m.material.uniforms.c.value.copy(c); }; return m; };
  /* Light of a place: sky light, sunlight and mist */
  LAB.mood = (scene, o) => scene.traverse(q => { if (q.isHemisphereLight) { q.intensity = o.hemi; if (o.up) q.color.setHex(o.up); if (o.down) q.groundColor.setHex(o.down); } if (q.isDirectionalLight) { q.intensity = q.castShadow ? o.key : o.rim || 0; if (o.sun && q.castShadow) q.color.setHex(o.sun); } if (q.isScene && q.fog && o.fog !== undefined) q.fog.color.setHex(o.fog); });
  /* Soft round light that always looks the same */
  LAB.glowSpot = (root, c, size, core = .16) => { const [r, g, b] = [c >> 16 & 255, c >> 8 & 255, c & 255], m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, map: K.canvasTex(256, 256, (q, w) => { const e = q.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); e.addColorStop(0, '#ffffff'); e.addColorStop(core, `rgba(${r},${g},${b},1)`); e.addColorStop(core * 1.6, `rgba(${r},${g},${b},.35)`); e.addColorStop(1, `rgba(${r},${g},${b},0)`); q.fillStyle = e; q.fillRect(0, 0, w, w); }) })); m.scale.setScalar(size); root.add(m); return m; };
  /* Young person, .21 high, looks to the right. o = { top, leg, skin, long: long hair } */
  LAB.folk = (root, o = {}) => { const g = new T.Group(), sk = M.skin(o.skin || 0xb97a50), to = M.cloth(o.top || 0x2f7fc0), le = M.cloth(o.leg || 0x3a3f4c), ha = M.satin(0x18100c), S = (r, x, y, z) => new T.SphereGeometry(r, 28, 20).scale(x || 1, y || 1, z || 1); g.add(K.mesh(S(.0225, .92, 1.1, .92), sk, [0, .2, 0]), K.mesh(new T.SphereGeometry(.0245, 28, 18, 0, 7, 0, 1.6).rotateZ(.5), ha, [-.002, .204, 0]), K.mesh(S(.0036), sk, [.0222, .197, 0]), K.mesh(K.cyl(.008, .009, .02, 16), sk, [0, .172, 0]), K.mesh(K.lathe([[0, 0], [.021, 0], [.023, .03], [.026, .068], [.02, .078], [.01, .082], [0, .082]], 30), to, [0, .084, 0])); if (o.long) g.add(K.mesh(K.tube([[-.012, .19, 0], [-.026, .165, 0], [-.027, .12, 0]], .006, 20, 10), ha)); for (const z of [-.0115, .0115]) g.add(K.mesh(K.cyl(.0105, .0085, .085, 16), le, [0, .046, z]), K.mesh(K.rbox(.032, .01, .015, .004), M.satin(0x4a2a1a), [.006, .005, z]), K.mesh(S(.0027), M.satin(0x100c0a), [.0205, .204, z * .72]), K.mesh(K.tube([[0, .158, z * 2.1], [.003, .125, z * 2.6], [.014, .098, z * 2.4]], .0066, 16, 10), to), K.mesh(S(.0072), sk, [.017, .094, z * 2.4])); root.add(g); return g; };
  /* Lift of a light by the air at sea level in degrees, for its true height in degrees (Saemundsson) */
  LAB.airLift = h => { const v = Math.max(-2, h); return 1.02 / Math.tan((v + 10.3 / (v + 5.11)) * RAD) / 60; };
})();

/* ===== tabs/0-models ===== */
(function () {
  const K = LAB.kit, M = K.mat, T3 = THREE;
  /* Light of the field: put(0 night .. 1 full day) */
  LAB.fieldLight = (root, scene) => { const sky = LAB.openSky(root), C = c => new T3.Color(c); let last = -1; return d => { if (Math.abs(d - last) < .003) return; last = d; sky.set(C(LAB.mix(0x0a1a38, 0x3f90da, d)), C(LAB.mix(0x1c3354, 0xdcecf4, d))); LAB.mood(scene, { hemi: .17 + .47 * d, key: .34 + 1.16 * d, rim: .18, sun: LAB.mix(0xa8c0ff, 0xfff0d2, Math.min(1, d * 1.6)), fog: LAB.mix(0x1c3354, 0xc2dcea, d) }); }; };
  /* Box of soil, cut open in front */
  LAB.soilbox = (b, x, w, top, z = 0) => { const wd = M.satin(0x9a6a3c), soil = K.once('soil', () => new T3.MeshStandardMaterial({ map: K.canvasTex(640, 256, (g, W, H) => { g.fillStyle = '#4a3222'; g.fillRect(0, 0, W, H); for (let i = 0; i < 1600; i++) { g.fillStyle = ['#5c4030', '#3a2618', '#6e5240', '#2e1e14'][i % 4]; g.beginPath(); g.arc(LAB.rnd(i, 1) * W, LAB.rnd(i, 2) * H, 1 + 4 * LAB.rnd(i, 3) ** 3, 0, 7); g.fill(); } }), roughness: 1 })); b.add(new T3.BoxGeometry(w - .03, top - .016, .11), soil, [x, top / 2 + .006, z - .03]).add(K.rbox(w, .016, .15, .005), wd, [x, .008, z - .02]); for (const q of [-1, 1]) b.add(K.rbox(.014, top + .014, .14, .004), wd, [x + q * (w / 2 - .008), top / 2 + .007, z - .02]); };
  /* Roots from one point, spread like a fan. Gives back the ways of the roots */
  LAB.rootfan = (b, x, y, z, n, L, c = 0xf4e6c4, r = .0042) => Array.from({ length: n }, (_, i) => { const a0 = (i / (n - 1) - .5) * 2.5, l = L * (.8 + .4 * LAB.rnd(i, 21)), p = LAB.path([x, y, z], l, u => Math.PI - a0 * (1 - .45 * u) + .22 * Math.sin(u * 9 + i * 2), 12); b.add(LAB.hose(p, u => r * (1 - .72 * u), 30, 8), M.satin(c)); for (const k of [4, 7, 9]) { const q = p[k], e = k % 2 ? 1 : -1; b.add(LAB.hose(LAB.path(q, l * .2, () => Math.PI - a0 * .6 + e * .9, 4), u => r * .4 * (1 - .7 * u), 8, 6), M.satin(c)); } return p; });
})();

/* ===== tabs/1-gases ===== */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, TOP = .19, X = -.36, O2 = 0x2f86ff, CO = 0xf06a2a;
  /* mL of gas in one hour. Respiration doubles with 10 °C more; photosynthesis follows the light and levels off */
  const gas = p => { const f = 2 ** ((p.t - 25) / 10), m = 100 * f, u = 1000 * p.l / (p.l + 30), n = u - m; return { m, u, n, r: 40 * f, even: Math.abs(n) <= .12 * m }; };
  LAB.act({
    nav: 'Gases, day and night', title: 'Which gas does a plant throw out?', live: 2, startLabel: 'Run', hold: 3, cam: { target: [.02, .28, 0], w: 1.26, wNarrow: 1.22, h: .61 },
    explain: 'Leaf cells respire day and night and make carbon dioxide. In light they also use carbon dioxide and make oxygen. What is left over goes out through the stomata. Find the light at which no gas is left over.',
    params: [{ key: 'l', type: 'range', label: 'Light', min: 0, max: 100, step: 1, dec: 0, unit: '%', def: 50 }, { key: 't', type: 'range', label: 'Temperature', min: 20, max: 40, step: 5, dec: 0, unit: '°C', def: 25 }, { key: 'x', type: 'pad', label: 'Notebook', options: P(['rec', 'Record this state']) }],
    reads: [{ k: 'm', label: 'CO₂ made in the leaves', c: 'amber' }, { k: 'u', label: 'CO₂ used in the leaves', c: 'net' }, { k: 'o', label: 'Leaves give off', c: 'cyan' }, { k: 'r', label: 'Roots give off' }], table: true,
    steps: ['Full sunlight: which gas goes out?', 'Make it completely dark. What changes?', 'Find the light at which no gas is left over.', 'Now 40 °C. Do you need more light or less?'],
    remember: ['Oxygen is a waste of photosynthesis.', 'Carbon dioxide is a waste of respiration.', 'Day: oxygen goes out. Night: carbon dioxide goes out.', 'Roots have no light: they always give off carbon dioxide.'],
    auto: [{ set: { l: 100, t: 25 }, say: 'Sunlight: more CO₂ is used than made. Oxygen goes out.' }, { set: { l: 0, t: 25 }, say: 'Night: no photosynthesis. Only CO₂ goes out.' }, { set: { l: 3, t: 25 }, say: 'Very weak light: hardly any gas is left over.' }, { set: { l: 3, t: 40 }, say: 'Same light, but hot: more respiration. CO₂ goes out again.' }],
    note: 'Invented numbers for a model plant. The dots show only the gas that is left over.', start: { l: 60, t: 30 },
    make(s, { root, b, scene }) {
      const light = LAB.fieldLight(root, scene), G = {}; LAB.soilbox(b, X, .44, TOP); const R = LAB.rootfan(b, X, TOP - .004, .034, 6, .15), L = [[.98, -.5, .8, .5], [.98, -2.5, .8, .5], [.8, -.25, 1.05, .3], [.78, -2.9, 1.05, .3], [.58, -.75, 1.2, .16], [.56, -2.35, 1.2, .16], [.36, -.15, 1.25, .06], [.34, -3, 1.25, .06]], sh = LAB.shoot(root, { r: .0085, L: .15, W: .085, leaf: 0x3f9636, leaves: L }); sh.put('a', LAB.path([X, TOP - .004, .034], .31, u => .1 * Math.sin(u * 5))); sh.L.forEach(({ m, q }) => { m.rotation.x = Math.cos(q[1]) > 0 ? .62 : -.62; });
      const from = L.map(q => { const c = sh.stem.at(q[0]).p, d = .15 * q[2] * .62; return [c[0] + d * Math.cos(q[1]) * Math.cos(q[3]), c[1] + d * Math.sin(q[3]) - .004, c[2] - d * Math.sin(q[1]) * Math.cos(q[3])]; }), dots = LAB.beads(root, 60, .0078), RX = .02, RY = .34, st = LAB.stoma(root, [RX, RY, .0], .088, .272, .272, true), mon = LAB.monitor(root, b, .4, .43, .44, .31, -.06, 800);
      b.add(new THREE.TorusGeometry(.137, .009, 14, 70), M.shell(0x22384c), [RX, RY, .002]).add(K.cyl(.137, .137, .01, 60), M.black(), [RX, RY, -.045], [Math.PI / 2, 0, 0]).add(K.cyl(.007, .007, RY - .14, 14), M.steel(), [RX, (RY - .14) / 2, -.02]).add(K.cyl(.055, .06, .014, 36), M.black(), [RX, .007, -.02]);
      return {
        tmax: 8, clock: () => s.P.l ? s.P.l + ' % light' : 'dark', action() { const g = gas(s.P); s.note([s.P.l + ' %, ' + s.P.t + ' °C', g.even ? 'nothing' : g.n > 0 ? 'oxygen' : 'CO₂', g.even ? 'about 0 mL' : LAB.num(Math.abs(g.n), 0) + ' mL']); },
        sync() {
          const g = gas(s.P), D = [], n = g.even ? 0 : Math.min(26, 4 + Math.round(Math.abs(g.n) / 30)), c = g.n > 0 ? O2 : CO; light(LAB.glide(G, 'd', Math.min(1, s.P.l / 100) ** .42, .004)); st.open(LAB.glide(G, 'o', .1 + .9 * Math.min(1, s.P.l / 25), .003));
          for (let i = 0; i < n; i++) { const f = LAB.fract(LAB.rnd(i, 1) + s.k * .16), p = from[i % from.length], q = p[0] < X ? -1 : 1; D.push([p[0] + q * f * .05 + .012 * Math.sin(f * 7 + i), p[1] + .012 + f * .13, p[2] + .02 + .02 * LAB.rnd(i, 2), Math.min(1, f * 6, (1 - f) * 5), c]); }
          for (let i = 0; i < Math.ceil(n / 2.4); i++) { const f = LAB.fract(LAB.rnd(i, 5) + s.k * .22), a = LAB.rnd(i, 6) * 6.283, w = .012 + .085 * f; D.push([RX + w * Math.cos(a) * (.25 + .75 * f), RY + w * Math.sin(a), .01 + .1 * f, 1.25 * Math.min(1, f * 6, (1 - f) * 5), c]); }
          const m = Math.round(6 * g.r / 40); for (let i = 0; i < Math.min(18, m); i++) { const f = LAB.fract(LAB.rnd(i, 8) + s.k * .1), p = R[i % 6][5 + i % 6]; D.push([p[0] + (LAB.rnd(i, 9) - .5) * .05 * f, p[1] + f * (TOP + .01 - p[1]), p[2] + .012, .85 * Math.min(1, f * 6, (1 - f) * 5), CO]); } dots.put(D);
          LAB.bars(mon, [s.P.l, s.P.t].join(), { title: 'mL of gas in one hour', y: [0, 1000], bars: [['CO₂ made', g.m, '#f08a4a', LAB.num(g.m, 0)], ['CO₂ used', g.u, '#6fcf6a', LAB.num(g.u, 0)], [g.even ? 'left over' : g.n > 0 ? 'O₂ out' : 'CO₂ out', g.even ? 0 : Math.abs(g.n), g.n > 0 ? '#4a9cff' : '#f06a2a', g.even ? 'about 0' : LAB.num(Math.abs(g.n), 0)]] });
        },
        read() {
          const g = gas(s.P), a = LAB.num(Math.abs(g.n), 0) + ' mL'; return { r: { m: LAB.num(g.m, 0) + ' mL', u: LAB.num(g.u, 0) + ' mL', o: g.even ? 'hardly any gas' : (g.n > 0 ? 'oxygen, ' : 'CO₂, ') + a, r: 'CO₂, ' + LAB.num(g.r, 0) + ' mL' }, verdict: g.even ? ['equation rest', 'No gas is left over', 'Photosynthesis uses almost exactly the CO₂ that respiration makes.'] : g.n > 0 ? ['equation', 'Oxygen goes out of the leaves', 'The plant makes more oxygen than it needs. Here oxygen is the waste.'] : s.P.l ? ['equation', 'Some CO₂ goes out', 'The light is too weak to use all the CO₂ of respiration.'] : ['equation', 'Only CO₂ goes out', 'No light, no photosynthesis. But the cells still respire.'], table: LAB.rec(s, ['Light, heat', 'Gas out', 'In one hour']) };
        },
        labels: [{ cls: 'cyan', text: () => { const g = gas(s.P); return g.even ? '' : g.n > 0 ? 'Oxygen' : 'Carbon dioxide'; }, at: v => v.set(X - .1, .545, .03), pr: 3, lift: 0 }, { cls: 'net', text: 'Stoma, magnified', at: v => v.set(RX, .17, .03), pr: 4, lift: 0 }, { cls: 'amber', text: 'CO₂ of the roots', at: v => v.set(X + .02, .02, .06), pr: 2, lift: 0 }]
      };
    }
  });
})();

/* ===== tabs/2-extra-water ===== */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, T3 = THREE, TOP = .19, X = -.24, NM = { v: 'Vapour', d: 'Drops', n: 'Very little' };
  /* mL in 12 hours. The air pulls water out (need); at night the roots push a little up (push). 2 % is kept */
  const day = p => { const need = { s: 1000, h: 200, n: 15 }[p.a], push = p.a === 'n' && p.g === 'w' ? 45 : 0, t = Math.min(p.g === 'w' ? 1200 : 90, need + push), d = .98 * Math.max(0, Math.min(push, t - need)), k = .02 * t; return { t, d, k, v: t - d - k, dry: need + push > t }; }, way = q => q.d > q.v ? 'd' : q.v > 100 ? 'v' : 'n';
  /* Heart-shaped leaf of arbi: the stalk is at 0, the tip at +x */
  const heart = () => K.once('arbi', () => { const A = 112, N = 10, P = [], C = [], I = [], a = new T3.Color(0x2f8038), v = new T3.Color(0xb4dc96), q = new T3.Color(), rim = t => { const k = Math.abs(t) / Math.PI; return k < .2 ? 1 - 1.75 * k + .2 * k * k * 25 * .35 : k < .82 ? .72 + .06 * Math.sin((k - .2) / .62 * Math.PI) - .08 * (k - .2) / .62 : .64 - .5 * ((k - .82) / .18) ** 2; }; for (let i = 0; i <= N; i++) for (let j = 0; j <= A; j++) { const t = (j / A * 2 - 1) * Math.PI, r = i / N * rim(t), x = r * Math.cos(t), z = r * Math.sin(t) * .92; P.push(x, -.16 * x * Math.abs(x) - .1 * z * z + .018 * Math.sin(t * 7) * (i / N) ** 2, z); q.copy(a).lerp(v, j === 56 ? .6 : j % 14 === 0 && i > 0 ? .42 : i < 2 ? .3 : .08 * (i / N)); C.push(q.r, q.g, q.b); } for (let i = 0; i < N; i++) for (let j = 0; j < A; j++) { const k = i * (A + 1) + j; I.push(k, k + 1, k + A + 1, k + 1, k + A + 2, k + A + 1); } const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g; });
  LAB.act({
    nav: 'Extra water', title: 'Where does all the water go?', startLabel: 'Live 12 hours', hold: 3, cam: { target: [.03, .28, 0], w: 1.26, wNarrow: 1.22, h: .61 },
    explain: 'The roots of this arbi plant take up much more water than it needs. How does the plant get rid of the rest? Choose the weather and the soil. Then make a guess: does it go out as vapour, as drops, or hardly at all?',
    params: [{ key: 'a', type: 'choice', label: 'The weather', def: 's', physical: true, options: P(['s', 'Sunny, dry'], ['h', 'Humid day'], ['n', 'Humid night']) }, { key: 'g', type: 'choice', label: 'The soil', def: 'w', physical: true, options: P(['w', 'Wet'], ['d', 'Dry']) }, { key: 'q', type: 'choice', label: 'My guess: it goes out as', def: 'v', physical: true, options: P(['v', 'Vapour'], ['d', 'Drops'], ['n', 'Very little']) }],
    reads: [{ k: 't', label: 'Taken up by roots', c: 'net' }, { k: 'v', label: 'Out as vapour', c: 'cyan' }, { k: 'd', label: 'Out as drops', c: 'amber' }, { k: 'k', label: 'Kept by the plant' }], table: true,
    steps: ['Sunny day, wet soil. How much is kept?', 'Same soil, but a humid day.', 'Humid night, wet soil. Look at the leaf tips.', 'Dry soil on a sunny day. What does the plant do?'],
    remember: ['A plant keeps only a very small part of its water.', 'Most water goes out as vapour through the stomata.', 'This is called transpiration.', 'In a humid night some plants press out drops.'],
    auto: [{ set: { a: 's', g: 'w', q: 'v' }, say: 'Sunny and dry: nearly all the water goes out as vapour.' }, { set: { a: 'n', g: 'w', q: 'd' }, say: 'Humid night: water drips from the leaf tips.' }, { set: { a: 's', g: 'd', q: 'n' }, say: 'Dry soil: the plant can give off only little water.' }],
    note: 'Invented numbers for one plant. Dots show the way of the vapour.', start: { a: 's', g: 'w', q: 'd' },
    make(s, { root, b, scene }) {
      const light = LAB.fieldLight(root, scene), G = {}, z0 = .03; LAB.soilbox(b, X, .56, TOP); b.add(new T3.SphereGeometry(.036, 30, 20).scale(1, 1.15, .8), M.matte(0x7a5638), [X, TOP - .03, z0]); const R = LAB.rootfan(b, X, TOP - .05, z0 + .008, 7, .13), st = M.satin(0x8a9f52), geo = heart();
      /* [x of the stalk end, y, z, direction, slope, size] */
      const L = [[-.19, .37, .05, 4.15, .8, .15], [-.085, .455, -.02, 4.05, .95, .165], [.05, .48, -.05, 4.85, 1.02, .165], [.17, .405, .03, 5.3, .85, .16], [.02, .35, .1, 4.65, 1.05, .135]].map(q => { const [x, y, z, a, t, k] = q, p = [[X, TOP - .02, z0], [X + x * .2, TOP + (y - TOP) * .45, z0 + (z - z0) * .2], [X + x * .7, TOP + (y - TOP) * .88, z0 + (z - z0) * .7], [X + x, y, z]]; b.add(LAB.hose(p, u => .0085 * (1 - .55 * u), 40, 12), st); const o = new T3.Group(), m = K.mesh(geo, M.leaf()); o.position.set(X + x, y, z); o.rotation.y = a; m.scale.setScalar(k); o.add(m); root.add(o); return { o, m, a, t, k, p: LAB.way(p), end: [X + x, y, z] }; });
      const at = (l, x, zz, sl) => { const u = x * l.k, h = -.16 * x * Math.abs(x) * l.k - .1 * zz * zz * l.k, c = Math.cos(sl), n = Math.sin(sl), X1 = u * c + h * n, Y1 = -u * n + h * c, Z1 = zz * l.k; return [l.end[0] + X1 * Math.cos(l.a) + Z1 * Math.sin(l.a), l.end[1] + Y1, l.end[2] - X1 * Math.sin(l.a) + Z1 * Math.cos(l.a)]; };
      const up = LAB.xray(root, 60, .0052, 0x4ab0ff, 1.35), vap = LAB.beads(root, 70, .0066), drop = LAB.balls(root, 20, .0125, 0x8fd0ff, .9), mon = LAB.monitor(root, b, .42, .43, .44, .31, -.06, 820), u = () => s.done ? 1 : Math.min(1, Math.max(0, (s.t - .3) / 4.4)), right = () => way(day(s.P)) === s.P.q;
      return {
        tmax: 5, fresh() { s.seen = 0; }, clock: () => { const h = Math.floor((s.P.a === 'n' ? 18 : 6) + 12 * u() + 1e-6) % 24; return h + ':00'; }, after() { LAB.once(s, () => { const d = day(s.P); return [{ s: 'Sunny', h: 'Humid day', n: 'Humid night' }[s.P.a] + (s.P.g === 'w' ? ', wet' : ', dry'), LAB.num(d.v + d.d, 0) + ' mL', NM[way(d)].toLowerCase()]; }); },
        sync() {
          const d = day(s.P), q = u(), run = s.t > .3 && !s.done, wilt = LAB.glide(G, 'w', s.P.g === 'd' && s.P.a !== 'n' ? .95 * LAB.ease(q, .1, .6) : 0, .003), A = [], B = [], D = []; light(LAB.glide(G, 'd', { s: 1, h: .72, n: 0 }[s.P.a], .004)); L.forEach(l => { l.m.rotation.z = -(l.t + wilt * (1.5 - l.t)); });
          if (run) { const n = d.t > 500 ? 60 : d.t > 100 ? 30 : d.t > 50 ? 16 : 6; for (let i = 0; i < n; i++) { const f = LAB.fract(i / n + s.k * .16 + LAB.rnd(i, 1) * .1), l = L[i % 5], r = R[i % 7]; if (f < .35) { const e = (1 - f / .35) * 11, j = Math.min(11, Math.floor(e)), w = e - j; A.push([0, 1, 2].map(c => r[j][c] + (r[j + 1][c] - r[j][c]) * w)); } else A.push(l.p((f - .35) / .65)); }
            const nv = d.v > 500 ? 64 : d.v > 100 ? 22 : d.v > 50 ? 9 : 3; for (let i = 0; i < nv; i++) { const l = L[i % 5], f = LAB.fract(LAB.rnd(i, 3) + s.k * .2), p = at(l, .75 * LAB.rnd(i, 4) - .15, (LAB.rnd(i, 5) - .5) * .9, -l.m.rotation.z); B.push([p[0] + .014 * Math.sin(f * 8 + i), p[1] + .01 + f * .12, p[2] + .012 + .02 * f, Math.min(1, f * 6, (1 - f) * 4), 0x8fd4ff]); } } up.put(A); vap.put(B);
          if (d.d) L.forEach((l, i) => { const f = q >= 1 ? .8 : LAB.fract(q * 4 + i * .23), on = q > .06, p = at(l, 1, 0, -l.m.rotation.z), g = Math.min(1, f / .75), y = p[1] - .008 - (f > .82 ? ((f - .82) / .18) ** 2 * (p[1] - TOP) : 0); if (on) D.push([p[0], y, p[2] + .004, .35 + .75 * g]); [-1, 1].forEach((e, k) => { if (q > .2 + .1 * k) { const c = at(l, .42, e * .5, -l.m.rotation.z); D.push([c[0], c[1] - .003, c[2] + .004, .5 * Math.min(1, (q - .2) * 2)]); } }); }); drop.put(D);
          LAB.bars(mon, [s.P.a, s.P.g, q.toFixed(2)].join(), { title: 'Water in mL', y: [0, 1050], bars: [['taken up', d.t * q, '#6fcf6a', LAB.num(d.t * q, 0)], ['vapour', d.v * q, '#6fc4ff', LAB.num(d.v * q, 0)], ['drops', d.d * q, '#ffc04a', LAB.num(d.d * q, 0)], ['kept', d.k * q, '#e8f0f6', LAB.num(d.k * q, 0)]] });
        },
        read() {
          const d = day(s.P), D = s.done, ok = right(), w = way(d), f = v => D ? LAB.num(v, 0) + ' mL' : '?'; return { r: { t: f(d.t), v: f(d.v), d: f(d.d), k: f(d.k) }, verdict: !D ? ['equation', s.t ? 'Water moves up from the roots' : 'What is your guess?', 'Blue dots in the stalks: water. Light dots over the leaves: vapour.'] : [ok ? 'equation rest' : 'equation', (ok ? 'Right: ' : 'No: ') + { v: 'most goes out as vapour', d: 'most goes out as drops', n: 'very little goes out' }[w], w === 'd' ? 'The air is full of vapour, so the roots press the water out as drops.' : w === 'v' ? `Only ${LAB.num(d.k, 0)} mL of ${LAB.num(d.t, 0)} mL stay in the plant. The rest is given to the air.` : d.dry ? 'The soil has little water. The stomata close to save it.' : 'At night most stomata are closed, and dry soil gives no extra water.'], table: LAB.rec(s, ['Weather, soil', 'Given off', 'Mostly as'], 'Live 12 hours') };
        },
        labels: [{ cls: 'cyan', text: 'Arbi leaf', at: v => v.set(X + .25, .47, .03), pr: 3, lift: 0 }, { cls: 'amber', text: () => day(s.P).d && u() > .15 ? 'Drops at the tips' : '', at: v => v.set(X + .37, .205, .05), pr: 4, lift: 0 }, { cls: 'net', text: 'Roots', at: v => v.set(X + .19, .06, .06), pr: 2, lift: 0 }]
      };
    }
  });
})();

/* ===== tabs/3-stores-for-waste ===== */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, T3 = THREE, LX = -.42, LY = .21, R0 = .165, BX = -.01, TOP = .2, HALF = 50;
  /* Waste from 0 to 100. a = 1 (young) .. 10 (old): leaf in months, wood in steps of 4 years, root in months */
  const test = p => { const a = p.a; if (p.p === 'l') return { w: 5 + 85 * ((a - 1) / 9) ** 1.6, age: a + (a > 1 ? ' months' : ' month'), job: a < 9 ? 'makes food' : 'nearly dead', next: a < 9 ? 'keeps working' : 'falls off' }; if (p.p === 'w') { const old = a > 5; return { w: old ? 70 + 3 * (a - 6) : 6 + a, age: a * 4 + ' years', job: old ? 'only holds the tree' : 'carries water', next: old ? 'stays in the tree' : 'becomes old wood' }; } return { w: 10 + 8 * (1 - Math.exp(-a / 3)), age: a + (a > 1 ? ' months' : ' month'), job: 'takes up water', next: 'rain takes it away' }; };
  const NAME = { l: 'Leaf', w: 'Wood', r: 'Soil at a root' }, tint = a => a < 5 ? LAB.mix(0x9ad850, 0x3a8a34, (a - 1) / 4) : a < 8 ? LAB.mix(0x3a8a34, 0xd8b030, (a - 5) / 3) : LAB.mix(0xd8b030, 0x9a5426, (a - 8) / 2);
  LAB.act({
    nav: 'Stores for waste', title: 'Where does a tree keep its waste?', startLabel: 'Take the sample', hold: 3, cam: { target: [.0, .29, 0], w: 1.3, wNarrow: 1.28, h: .63 },
    explain: 'A tree has no kidneys. Still its cells make wastes that must not stay in the living parts. You are the detective: choose a part and its age, make a guess and look at the sample under the microscope.',
    params: [{ key: 'p', type: 'choice', label: 'Sample from', def: 'l', physical: true, options: P(['l', 'Leaf'], ['w', 'Trunk'], ['r', 'Soil at root']) }, { key: 'a', type: 'range', label: 'Age: 1 young, 10 old', min: 1, max: 10, step: 1, dec: 0, unit: '', def: 3, physical: true }, { key: 'q', type: 'choice', label: 'My guess', def: 'n', physical: true, options: P(['n', 'Little waste'], ['m', 'Much waste']) }],
    reads: [{ k: 'g', label: 'Age of the part' }, { k: 'w', label: 'Waste, 0 to 100', c: 'amber' }, { k: 'j', label: 'Its work now', c: 'net' }, { k: 'n', label: 'What comes next', c: 'cyan' }], table: true,
    steps: ['Test a young leaf and a very old leaf.', 'Test young wood and old wood in the trunk.', 'At what age does the wood turn dark?', 'Test the soil at a root. Is much waste there?'],
    remember: ['Leaf cells keep wastes in their vacuoles.', 'Old leaves fall off and take the waste away.', 'Gums and resins are stored in old xylem.', 'Some wastes go into the soil around the roots.'],
    auto: [{ set: { p: 'l', a: 2, q: 'n' }, say: 'A young leaf: small vacuoles, little waste.' }, { set: { p: 'l', a: 10, q: 'm' }, say: 'An old leaf: full of waste, ready to fall.' }, { set: { p: 'w', a: 9, q: 'm' }, say: 'Old dark wood: its tubes are full of resin and gum.' }, { set: { p: 'r', a: 5, q: 'n' }, say: 'Soil at a root: a little waste goes out here.' }],
    note: 'Waste numbers are invented. The parts are not drawn to the same scale.', start: { p: 'l', a: 4, q: 'm' },
    make(s, { root, b }) {
      const wd = M.satin(0x8a5a34), bark = M.bark(), gum = new T3.MeshPhysicalMaterial({ color: 0xd8801a, roughness: .12, clearcoat: 1, transparent: true, opacity: .88, emissive: 0x7a3a06, emissiveIntensity: .35 }), face = new T3.MeshStandardMaterial({ roughness: .75, map: K.canvasTex(900, 900, (g, w) => { const c = w / 2, R = w / 2; g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, w); g.beginPath(); g.arc(c, c, R * .955, 0, 7); g.fillStyle = '#e6c48c'; g.fill(); g.beginPath(); g.arc(c, c, R * .955 * .5, 0, 7); g.fillStyle = '#7a3f1c'; g.fill(); for (let i = 1; i < 40; i++) { const r = R * .955 * i / 40; g.beginPath(); for (let k = 0; k <= 90; k++) { const a = k / 90 * 6.2832, q = r * (1 + .012 * Math.sin(a * 3 + 1) + .008 * Math.sin(a * 7)); g.lineTo(c + q * Math.cos(a), c + q * Math.sin(a)); } g.strokeStyle = i <= 20 ? 'rgba(40,16,4,.55)' : 'rgba(140,90,40,.6)'; g.lineWidth = i % 4 ? 2 : 4; g.stroke(); } }) });
      b.add(K.cyl(R0, R0 * 1.02, .11, 72, true), bark, [LX, LY, -.02], [Math.PI / 2, 0, 0]).add(new T3.CircleGeometry(R0 * .995, 72), face, [LX, LY, .036]); for (const q of [-1, 1]) b.add(K.rbox(.05, .07, .15, .01), wd, [LX + q * .1, .035, -.02], [0, 0, q * .5]); b.add(K.rbox(.32, .02, .15, .006), wd, [LX, .012, -.02]);
      for (const [a, k] of [[.5, 1], [.75, .7], [2.5, .85]]) b.add(new T3.SphereGeometry(.016 * k, 20, 14).scale(1, 1.25, 1), gum, [LX + (R0 + .004) * Math.cos(a), LY + (R0 + .004) * Math.sin(a), .0]);
      /* small tree with one branch: ten leaves, the youngest at the end */
      const TX = -.215, tip = [[TX, .47, -.07], [TX + .12, .535, -.03], [TX + .25, .545, 0], [TX + .39, .53, .01]], tw = LAB.way(tip); b.add(LAB.hose([[TX - .005, 0, -.09], [TX, .2, -.085], [TX - .004, .4, -.08], [TX + .006, .66, -.09]], u => .024 * (1 - .35 * u), 30, 18), bark).add(LAB.hose(tip, u => .0085 * (1 - .7 * u), 40, 12), bark); const spot = []; for (let a = 1; a <= 10; a++) { const u = 1 - (a - 1) * .083, p = tw(u), L = (a < 4 ? .055 + .016 * a : .11), g = LAB.blade(L, L * .5, .12, .22, tint(a)).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2 + (a % 2 ? .3 : -.3)); root.add(K.mesh(g, M.leaf(), [p[0], p[1] - .006, p[2] + (a % 2 ? .012 : .002)])); spot[a] = [p[0] + (a % 2 ? .3 : -.3) * L * .55, p[1] - .006 - L * .55, p[2] + .03]; }
      for (let i = 0; i < 9; i++) root.add(K.mesh(LAB.blade(.085, .045, .1, .25, LAB.mix(0xb8702a, 0x8a4a20, LAB.rnd(i, 1))), M.leaf(), [-.22 + .45 * LAB.rnd(i, 2), .012, .12 + .09 * LAB.rnd(i, 3)], [0, i * 2.1, 0]));
      LAB.soilbox(b, BX, .38, TOP, -.02); const RT = [[BX - .17, TOP - .03, .018], [BX - .06, TOP - .06, .02], [BX + .04, TOP - .1, .02], [BX + .15, TOP - .15, .02]], rw = LAB.way(RT); b.add(LAB.hose(RT, u => .0115 * (1 - .7 * u), 50, 14), M.satin(0xe8d2a4)); for (let i = 0; i < 26; i++) { const p = rw(.12 + .8 * i / 26), q = i % 2 ? 1 : -1, l = .022 + .02 * LAB.rnd(i, 4); b.add(LAB.hose(LAB.path(p, l, () => q > 0 ? .5 + .4 * LAB.rnd(i, 5) : Math.PI + .3 * LAB.rnd(i, 6), 3), .0011, 6, 5), M.satin(0xf4e6c4)); }
      const soilDots = LAB.beads(root, 26, .0042); soilDots.put(Array.from({ length: 26 }, (_, i) => { const p = rw(.1 + .85 * LAB.rnd(i, 7)), a = LAB.rnd(i, 8) * 6.28; return [p[0] + .034 * Math.cos(a), p[1] + .03 * Math.sin(a), .03, 1, 0xc8781e]; }));
      const ring = K.mesh(new T3.TorusGeometry(.025, .005, 12, 40), new T3.MeshBasicMaterial({ color: 0x0a8cff }), null, null, false), bit = K.mesh(new T3.SphereGeometry(.013, 24, 18), new T3.MeshPhysicalMaterial({ color: 0x9a5a24, roughness: .3, clearcoat: .8 })), G = {}, mon = LAB.monitor(root, b, .44, .47, .46, .33, -.08, 840); root.add(ring, bit);
      const place = p => p.p === 'l' ? spot[p.a] : p.p === 'w' ? [LX + R0 * .955 * (1 - (p.a - .5) / 10) * .82, LY + R0 * .955 * (1 - (p.a - .5) / 10) * .57, .05] : (q => [q[0], q[1] - .022, .045])(rw(1 - p.a * .085)), seen = () => s.done || s.t > 2.2;
      /* the microscope: vacuoles in a leaf, tubes in wood, root hairs in soil */
      const view = (c, w, h) => { const o = test(s.P), y0 = h * .16, H = h * .7, x0 = w * .06, W = w * .88, rn = LAB.rnd; c.fillStyle = '#071526'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.fillStyle = '#dff3ff'; c.font = `700 ${h * .066}px system-ui,sans-serif`; c.fillText('Under the microscope', w / 2, h * .1); c.save(); c.beginPath(); c.rect(x0, y0, W, H); c.clip(); if (!seen()) { c.fillStyle = '#102840'; c.fillRect(x0, y0, W, H); c.fillStyle = '#5f86a8'; c.font = `700 ${h * .2}px system-ui,sans-serif`; c.fillText('?', w / 2, y0 + H * .62); c.restore(); return; }
        const speck = (x, y, r) => { c.fillStyle = '#8a4310'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#e8963a'; c.beginPath(); c.arc(x - r * .3, y - r * .3, r * .4, 0, 7); c.fill(); }; if (s.P.p === 'l') { c.fillStyle = '#dff0c0'; c.fillRect(x0, y0, W, H); const col = LAB.css(LAB.mix(tint(s.P.a), 0xffffff, .35)); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const cw = W / 3, ch = H / 2, x = x0 + i * cw + 8, y = y0 + j * ch + 8; c.fillStyle = col; c.strokeStyle = '#4a6a2a'; c.lineWidth = 8; c.beginPath(); c.rect(x, y, cw - 16, ch - 16); c.fill(); c.stroke(); const f = .5 + .3 * Math.min(1, s.P.a / 5), rx = (cw - 16) * f / 2, ry = (ch - 16) * f / 2, mx = x + cw / 2 - 8, my = y + ch / 2 - 8; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; c.fillStyle = s.P.a > 7 ? '#c8a030' : '#2f8a34'; c.beginPath(); c.ellipse(mx + (cw / 2 - 26) * Math.max(-1, Math.min(1, 1.25 * Math.cos(a))), my + (ch / 2 - 26) * Math.max(-1, Math.min(1, 1.25 * Math.sin(a))), 13, 9, 0, 0, 7); c.fill(); } c.fillStyle = '#eaf6ff'; c.strokeStyle = '#7aa8c8'; c.lineWidth = 5; c.beginPath(); c.ellipse(mx, my, rx, ry, 0, 0, 7); c.fill(); c.stroke(); const n = Math.round(o.w * .3); for (let k = 0; k < n; k++) { const a = rn(k + i * 40, j + 2) * 6.283, q = Math.sqrt(rn(k + i * 40, j + 6)) * .82; speck(mx + rx * q * Math.cos(a), my + ry * q * Math.sin(a), 9); } } }
        else if (s.P.p === 'w') { const old = s.P.a > 5; c.fillStyle = old ? '#8a5228' : '#e8cc98'; c.fillRect(x0, y0, W, H); for (let i = 0; i < 300; i++) { c.strokeStyle = old ? '#5a2e12' : '#b89058'; c.lineWidth = 3; c.beginPath(); c.arc(x0 + rn(i, 1) * W, y0 + rn(i, 2) * H, 9, 0, 7); c.stroke(); } for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = x0 + W * (.14 + .24 * i + (j % 2 ? .06 : -.02)), y = y0 + H * (.18 + .32 * j), r = W * .078; c.fillStyle = '#5a2e12'; c.beginPath(); c.arc(x, y, r * 1.18, 0, 7); c.fill(); c.fillStyle = '#bfe2ff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (old) { c.fillStyle = '#c8741c'; c.beginPath(); c.arc(x, y, r * (.62 + .36 * o.w / 100), 0, 7); c.fill(); c.fillStyle = 'rgba(255,220,150,.5)'; c.beginPath(); c.arc(x - r * .3, y - r * .3, r * .22, 0, 7); c.fill(); } else for (let k = 0; k < Math.round(o.w / 6); k++) speck(x + r * .6 * (rn(k + i, j) - .5), y + r * .6 * (rn(k, i + j) - .5), 7); } }
        else { c.fillStyle = '#4a3222'; c.fillRect(x0, y0, W, H); for (let i = 0; i < 70; i++) { c.fillStyle = ['#6a4a34', '#7c5a40', '#38261a'][i % 3]; c.beginPath(); c.arc(x0 + rn(i, 1) * W, y0 + H * (.05 + .95 * rn(i, 2)), 12 + 26 * rn(i, 3), 0, 7); c.fill(); } c.strokeStyle = '#f2e2bc'; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { c.lineWidth = 20; const x = x0 + W * (.1 + .16 * i); c.beginPath(); c.moveTo(x, y0 + H * .2); c.quadraticCurveTo(x + 24, y0 + H * .45, x - 10 + 30 * rn(i, 4), y0 + H * (.6 + .15 * rn(i, 5))); c.stroke(); } c.fillStyle = '#f2e2bc'; c.fillRect(x0, y0, W, H * .22); c.strokeStyle = '#c8b080'; c.lineWidth = 5; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(x0 + W * i / 6, y0); c.lineTo(x0 + W * i / 6, y0 + H * .22); c.stroke(); } for (let i = 0; i < Math.round(o.w); i++) speck(x0 + W * rn(i, 8), y0 + H * (.3 + .65 * rn(i, 9)), 9); } c.restore();
        c.fillStyle = '#ffd9a0'; c.textAlign = 'center'; c.font = `700 ${h * .062}px system-ui,sans-serif`; c.fillText(s.P.p === 'l' ? 'Leaf cells, brown: waste' : s.P.p === 'w' ? 'Xylem tubes, brown: waste' : 'Root hairs, brown: waste', w / 2, h * .945); };
      return {
        tmax: 2.8, fresh() { s.seen = 0; }, clock: () => test(s.P).age, after() { LAB.once(s, () => { const o = test(s.P); return [NAME[s.P.p], o.age, LAB.num(o.w, 0)]; }); },
        sync() { const p = place(s.P), x = LAB.glide(G, 'x', p[0]), y = LAB.glide(G, 'y', p[1]), z = LAB.glide(G, 'z', p[2]), e = LAB.ease(s.t, .3, 2.1); ring.position.set(x, y, z + .004); ring.scale.setScalar(1 + .07 * Math.sin(s.k * 3)); bit.visible = s.t > .1 && !seen(); bit.position.set(p[0] + (.46 - p[0]) * e, p[1] + (.33 - p[1]) * e + .1 * Math.sin(Math.PI * e), p[2] + .03 + .06 * Math.sin(Math.PI * e)); bit.material.color.setHex(s.P.p === 'l' ? tint(s.P.a) : s.P.p === 'w' ? s.P.a > 5 ? 0x7a3f1c : 0xe6c48c : 0x5a3d28); mon.set([s.P.p, s.P.a, seen()].join(), view); },
        read() {
          const o = test(s.P), D = s.done, much = o.w >= HALF, ok = much === (s.P.q === 'm'); return { r: { g: o.age, w: D ? LAB.num(o.w, 0) : '?', j: D ? o.job : '?', n: D ? o.next : '?' }, verdict: !D ? ['equation', s.t ? 'The sample goes under the microscope' : 'Little waste or much waste?', 'The blue ring shows the place of your sample.'] : [ok ? 'equation rest' : 'equation', (ok ? 'Right: ' : 'No: ') + (much ? 'much waste' : 'little waste'), s.P.p === 'l' ? much ? 'The vacuoles are full. When the leaf falls, the tree loses this waste.' : 'The vacuoles still have much space. The leaf must work for months.' : s.P.p === 'w' ? much ? 'Gum and resin fill the old xylem. It does not carry water any more.' : 'This young xylem carries water, so its tubes stay open.' : 'Roots give off some wastes, but rain and soil life take them away.'], table: LAB.rec(s, ['Part', 'Age', 'Waste'], 'Take a sample') };
        },
        labels: [{ cls: 'amber', text: 'Trunk, cut across', at: v => v.set(LX, .035, .07), pr: 4, lift: 0 }, { cls: 'net', text: 'Root in the soil', at: v => v.set(BX - .03, .004, .07), pr: 3, lift: 0 }, { cls: 'cyan', text: 'Old leaves', at: v => v.set(TX + .13, .335, .04), pr: 2, lift: 0 }, { cls: 'amber', text: 'Gum', at: v => v.set(LX + .16, LY + .14, .02), pr: 2, lift: 0 }]
      };
    }
  });
})();

/* ===== tabs/4-challenge ===== */
LAB.quiz({
  title: 'Plant detective', explain: 'Five questions about how plants get rid of their wastes.',
  params: [{ key: 'g', type: 'choice', label: 'The waste gas', options: LAB.pick('carbon dioxide', 'nitrogen', 'oxygen') }, { key: 'o', type: 'choice', label: 'It leaves through the', options: LAB.pick('root hairs', 'stomata', 'vacuoles') }, { key: 'w', type: 'range', label: 'Given to the air', min: 400, max: 500, step: 10, dec: 0, unit: 'mL', def: 400 }, { key: 'x', type: 'choice', label: 'Stored in the', options: LAB.pick('young leaves', 'root hairs', 'old xylem') }, { key: 'v', type: 'choice', label: 'Part of the cell', options: LAB.pick('nucleus', 'vacuole', 'chloroplast') }],
  missions: {
    1: { n: 'Bright noon', q: 'Which gas is a waste of photosynthesis?', use: ['g'], check: P => P.g === 'oxygen' || (P.g === 'nitrogen' ? 'Photosynthesis does not make nitrogen.' : 'Photosynthesis uses this gas.'), eff: 'Carbon dioxide + water → glucose + oxygen.' },
    2: { n: 'The way out', q: 'Water vapour leaves a leaf. Through which openings?', use: ['o'], check: P => P.o === 'stomata' || (P.o === 'vacuoles' ? 'They are stores inside a cell.' : 'Here water goes into the plant.'), eff: 'The stomata are tiny pores in the leaf.' },
    3: { n: 'Count the water', q: 'Roots take up 500 mL. The plant keeps 2 %. How much goes into the air?', use: ['w'], check: P => P.w === 490 || '2 % of 500 mL = 10 mL are kept.', eff: '500 − 10 = 490 mL.' },
    4: { n: 'Sticky waste', q: 'Where does a tree store most of its gum and resin?', use: ['x'], check: P => P.x === 'old xylem' || 'This part is young and must work.', eff: 'Old xylem carries no water, so it can be a store.' },
    5: { n: 'Inside a cell', q: 'In which part does a leaf cell store its waste?', use: ['v'], check: P => P.v === 'vacuole' || (P.v === 'nucleus' ? 'This part controls the cell.' : 'This part makes food.'), eff: 'The waste leaves the tree when the leaf falls.' }
  },
  steps: ['Read the question.', 'Gas, water or solid waste?', 'Choose an answer.', 'Press Check.'], remember: ['Gases and vapour: stomata.', 'Vacuoles in leaves that fall.', 'Gum and resin: old xylem.', 'Some waste: into the soil.'],
  auto: [{ set: { m: 4, x: 'young leaves' }, say: 'No: young leaves must make food.' }, { set: { m: 4, x: 'old xylem' }, say: 'Old xylem. Correct.' }, { set: { m: 3, w: 490 }, say: '2 % stay, so 490 mL go into the air.' }]
}, { 1: [['light', 'Sun', 'at noon'], ['used', 'CO₂', 'and water'], ['waste', 'oxygen', '']], 2: [['from the', 'leaf', ''], ['into the', 'air', ''], ['through', 'stomata', '']], 3: [['taken up', '500', 'mL'], ['kept', '2 %', ''], ['to the air', '490', 'mL']], 4: [['waste', 'gum', 'and resin'], ['from a', 'tree', ''], ['store', 'old xylem', '']], 5: [['waste', 'solid', ''], ['in a', 'leaf cell', ''], ['store', 'vacuole', '']] }, { w: ' mL' });

/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width:820px),(max-height:519px),(max-width:1099px) and (max-height:599px)'); // small screens show the main result on the 3D view
  const PAGES = ['gases','water','stores','challenge'];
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

/* Seeds: monocots and dicots lab. Needs three.js r128 (three.min.js). Includes three.js r128 example add-ons (MIT). */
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
LAB.PLACE = ['kitchen','rsfield','wnveranda','stage'];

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

/* ===== models/drying and cooling ===== */
/* Things for labs about drying, cooling and pouring: shirt, pots, fan, room, wind and rising water */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, D = LAB.dry = {}, two = { side: T.DoubleSide };
  /* Even run of the clock: 0 to 1 while t goes from .2 to b */
  LAB.K1 = (t, b) => K.clamp((t - .2) / (b - .2), 0, 1);
  /* Many equal small marks. put([[x, y, z, scale, turn]]) */
  const many = (root, geo, mat, n) => { const m = new T.InstancedMesh(geo, mat, n), o = new T.Object3D(); m.frustumCulled = false; m.count = 0; m.renderOrder = 9; root.add(m); m.put = L => { const k = Math.min(n, L.length); for (let i = 0; i < k; i++) { o.position.set(L[i][0], L[i][1], L[i][2]); o.scale.setScalar(L[i][3] === undefined ? 1 : Math.max(.001, L[i][3])); o.rotation.set(0, 0, L[i][4] || 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; }; return m; };
  /* Small wavy lines: water that goes into the air. They are only a sign; real water in the air cannot be seen */
  D.rise = (root, n = 40, c = LAB.bright ? 0x1f86e0 : 0x8fdcff, k = 1) => many(root, K.tube([[0, 0, 0], [.009 * k, .016 * k, 0], [-.007 * k, .036 * k, 0], [.004 * k, .056 * k, 0]], .0022 * k, 14, 6), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .8, depthWrite: false }), n);
  /* List for D.rise: n lines leave the box [x0, x1, y0, z0, z1] and climb by h. t = running clock */
  D.climb = (n, t, [x0, x1, y0, z0, z1], h = .2, seed = 1, drift = 0) => Array.from({ length: Math.round(n) }, (_, i) => { const u = (t * (.32 + .12 * LAB.rnd(i, seed + 3)) + LAB.rnd(i, seed)) % 1; return [x0 + (x1 - x0) * LAB.rnd(i, seed + 1) + drift * u, y0 + h * u, z0 + (z1 - z0) * LAB.rnd(i, seed + 2), Math.min(1, u * 5, (1 - u) * 3)]; });
  /* Lines of wind. blow(strength 0..1, clock, [x0, x1, y0, y1, z0, z1]) */
  D.wind = (root, n = 18, c = 0xffffff) => { const m = many(root, new T.SphereGeometry(1, 10, 6).scale(.055, .0022, .0022), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .75, depthWrite: false }), n); m.blow = (k, t, [x0, x1, y0, y1, z0, z1]) => m.put(k <= 0 ? [] : Array.from({ length: Math.round(n * (.4 + .6 * k)) }, (_, i) => { const u = (t * (.35 + .5 * k) * (.8 + .4 * LAB.rnd(i, 5)) + LAB.rnd(i, 6)) % 1; return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * LAB.rnd(i, 7) + .012 * Math.sin(u * 9 + i), z0 + (z1 - z0) * LAB.rnd(i, 8), Math.min(1, u * 6, (1 - u) * 6)]; })); return m; };
  /* Sun with soft rays */
  D.sun = (root, pos, r = .07) => { const g = new T.Group(), halo = new T.Mesh(new T.PlaneGeometry(r * 6, r * 6), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: K.canvasTex(256, 256, (q, W) => { q.translate(W / 2, W / 2); const f = q.createRadialGradient(0, 0, W * .1, 0, 0, W / 2); f.addColorStop(0, 'rgba(255,226,120,.95)'); f.addColorStop(.35, 'rgba(255,214,90,.4)'); f.addColorStop(1, 'rgba(255,214,90,0)'); q.fillStyle = f; q.fillRect(-W / 2, -W / 2, W, W); q.fillStyle = 'rgba(255,214,70,.75)'; for (let i = 0; i < 12; i++) { q.rotate(Math.PI / 6); q.beginPath(); q.moveTo(W * .2, -7); q.lineTo(W * .38, 0); q.lineTo(W * .2, 7); q.fill(); } }) })); g.add(halo, new T.Mesh(new T.CircleGeometry(r, 48), new T.MeshBasicMaterial({ color: 0xffd62e }))); g.children[1].position.z = .002; g.position.set(...pos); root.add(g); g.halo = halo; return g; };
  /* Table or floor fan, blows to +x. spin(angle) */
  D.fan = (root, pos, h = .4, c = 0x2f7fd0) => { const g = new T.Group(), b = new K.Batch(), r = h * .3, y = h - r, w = M.satin(0xf2f5f7); b.add(K.cyl(r * .75, r * .85, .02, 44), M.satin(c), [-.03, .01, 0]).add(K.cyl(.009, .011, y - .02, 18), w, [-.03, y / 2, 0]).add(K.cyl(r * .26, r * .3, .06, 28).rotateZ(HP), M.satin(c), [-.045, y, 0]); for (const [q, x] of [[r, 0], [r, .035], [r * .68, .044], [r * .36, .048]]) b.add(new T.TorusGeometry(q, .0032, 8, 60).rotateY(HP), w, [x, y, 0]); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; b.add(K.box(.0024, r, .0024), w, [.042, y + r / 2 * Math.cos(a), r / 2 * Math.sin(a)], [a, 0, 0]); } b.build(g);
    const bl = new T.Group(); for (let i = 0; i < 3; i++) { const m = K.mesh(new T.SphereGeometry(1, 20, 12), M.satin(0x9fd0f0), [0, .52 * r * Math.cos(i * 2.094), .52 * r * Math.sin(i * 2.094)], [i * 2.094, .35, 0]); m.scale.set(.005, r * .42, r * .24); bl.add(m); } bl.add(K.mesh(K.cyl(r * .16, r * .16, .03, 24).rotateZ(HP), M.satin(c), [.008, 0, 0])); bl.position.set(.014, y, 0); g.add(bl); g.position.set(...pos); root.add(g); g.spin = a => { bl.rotation.x = a; }; g.top = y; return g; };
  /* School shirt that hangs from y = 0 downwards (spread, folded) or lies in a heap. mode(name), wet(0..1), swing(angle) */
  D.shirt = (root, pos, size = .4, c = 0x3f8fe0, dark = 0x1d4a80) => {
    const g = new T.Group(), dry = new T.Color(c), low = new T.Color(dark), m = new T.MeshStandardMaterial({ color: c, roughness: .92, ...two }), wh = M.satin(0xffffff), F = {}, col = new T.MeshStandardMaterial({ color: c, roughness: .92, ...two }), z = .03;
    F.spread = new T.Group(); F.spread.add(K.mesh(K.extrude([[-.13, 0], [-.5, -.17], [-.43, -.4], [-.29, -.32], [-.3, -.98], [.3, -.98], [.29, -.32], [.43, -.4], [.5, -.17], [.13, 0], [.06, -.06], [-.06, -.06]], .03, .008), m)); for (const s of [-1, 1]) { F.spread.add(K.mesh(K.extrude([[s * .01, -.1], [s * .15, -.02], [s * .13, .015], [s * .05, -.03]].slice()[s > 0 ? 'slice' : 'reverse'](), .012, .004), col, [0, 0, z])); F.spread.add(K.mesh(K.rbox(.022, .085, .03, .006), M.satin(0xf0a020), [s * .2, -.015, .012])); } F.spread.add(K.mesh(K.box(.05, .84, .004), col, [0, -.53, z])); for (let i = 0; i < 5; i++) F.spread.add(K.mesh(new T.SphereGeometry(.013, 14, 10), wh, [0, -.16 - i * .165, z + .004])); F.spread.add(K.mesh(K.rbox(.13, .14, .008, .004), col, [.15, -.4, z]));
    F.folded = new T.Group(); F.folded.add(K.mesh(K.rbox(.36, .52, .1, .035), m, [0, -.24, 0])); for (const x of [-.022, .022]) F.folded.add(K.mesh(K.rbox(.35, .5, .012, .005), col, [0, -.245, x * 1.6 + .012])); F.folded.add(K.mesh(K.rbox(.33, .016, .106, .007), col, [0, -.36, 0]), K.mesh(K.box(.05, .5, .004), col, [0, -.24, .053])); for (let i = 0; i < 3; i++) F.folded.add(K.mesh(new T.SphereGeometry(.013, 14, 10), wh, [0, -.1 - i * .15, .057])); for (const s of [-1, 1]) F.folded.add(K.mesh(K.rbox(.022, .085, .12, .006), M.satin(0xf0a020), [s * .12, .0, 0]));
    F.heap = new T.Group(); { const q = new T.SphereGeometry(1, 60, 36), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), w = p.getZ(i), k = 1 + .1 * Math.sin(x * 7 + 1) * Math.cos(w * 6) + .07 * Math.sin(w * 11 + x * 5) + .05 * Math.sin(y * 13 + x * 9); p.setXYZ(i, x * k * .3, Math.max(0, y * k) * .22, w * k * .24); } q.computeVertexNormals(); F.heap.add(K.mesh(q, m)); F.heap.add(K.mesh(K.rbox(.15, .02, .08, .008), col, [.1, .19, .1], [.75, .3, -.35])); for (const [x, y, w] of [[-.08, .18, .13], [-.02, .15, .175]]) F.heap.add(K.mesh(new T.SphereGeometry(.012, 14, 10), wh, [x, y, w])); }
    for (const k in F) g.add(F[k]); g.position.set(...pos); g.scale.setScalar(size); root.add(g); g.F = F; g.mode = k => { for (const j in F) F[j].visible = j === k; }; g.wet = u => { m.color.copy(dry).lerp(low, u); col.color.copy(m.color).offsetHSL(0, 0, .035); m.roughness = .92 - .4 * u; }; g.swing = a => { F.spread.rotation.x = a; F.folded.rotation.x = a * .4; }; g.wet(1); g.mode('spread'); return g; };
  /* Water pot (matka), 1 high at size 1, stands on y = 0. kind clay, paint or steel. wet(0..1) only for clay */
  D.matka = (root, pos, size = .4, kind = 'clay') => {
    const g = new T.Group(), body = [[0, 0], [.17, 0], [.3, .07], [.4, .2], [.44, .36], [.41, .52], [.31, .65], [.19, .72], [.17, .77], [.24, .84], [.225, .86], [.15, .79], [.14, .74], [0, .74]], dry = new T.Color(0xcf7a48), low = new T.Color(0x8f4524), m = kind === 'steel' ? new T.MeshStandardMaterial({ color: 0xe6ecf1, metalness: .55, roughness: .24, ...two }) : kind === 'paint' ? new T.MeshPhysicalMaterial({ color: 0x1f63c4, roughness: .25, clearcoat: 1, ...two }) : new T.MeshStandardMaterial({ color: 0xcf7a48, roughness: .92, ...two });
    g.add(K.mesh(K.lathe(body, 64), m)); const ring = (y, r, t, c) => g.add(K.mesh(new T.TorusGeometry(r, t, 10, 70).rotateX(HP), c, [0, y, 0])); if (kind === 'clay') { const w = M.matte(0xf6e6cc); ring(.5, .417, .008, w); ring(.55, .39, .008, w); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; g.add(K.mesh(new T.SphereGeometry(.018, 12, 8), w, [.436 * Math.sin(a), .43, .436 * Math.cos(a)])); } } else if (kind === 'paint') { const w = M.satin(0xffd23a); ring(.52, .408, .01, w); ring(.22, .407, .01, w); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; for (let j = 0; j < 5; j++) { const q = j * 1.257; g.add(K.mesh(new T.SphereGeometry(.022, 10, 8), M.satin(0xffffff), [.437 * Math.sin(a + .06 * Math.cos(q)), .37 + .034 * Math.sin(q), .437 * Math.cos(a + .06 * Math.cos(q))])); } g.add(K.mesh(new T.SphereGeometry(.02, 10, 8), w, [.45 * Math.sin(a), .37, .45 * Math.cos(a)])); } } else { ring(.52, .41, .006, M.steel()); ring(.2, .4, .006, M.steel()); }
    const lid = kind === 'steel' ? m : kind === 'paint' ? M.satin(0xffd23a) : m; g.add(K.mesh(K.lathe([[0, .92], [.03, .92], [.035, .89], [.12, .88], [.235, .85], [.235, .838], [0, .838]], 48), lid)); g.add(K.mesh(new T.SphereGeometry(.035, 20, 14), lid, [0, .935, 0])); const st = M.matte(0x3a4650); g.add(K.mesh(new T.TorusGeometry(.2, .03, 12, 50).rotateX(HP), st, [0, .02, 0])); g.position.set(...pos); g.scale.setScalar(size); root.add(g); g.wet = u => { if (kind === 'clay') { m.color.copy(dry).lerp(low, u); m.roughness = .92 - .35 * u; } }; return g; };
  /* Room with a window: back wall at z, floor, window [x, y, w, h] with a view. open(0..1), view(key, draw) */
  D.room = (root, b, o) => { const { x0, x1, h, z } = o, [wx, wy, ww, wh] = o.win, g = new T.Group(), q = new K.Batch(), wall = new T.MeshStandardMaterial({ color: o.c || 0xf0dcb4, roughness: .95 }), box = (a, c, d, e) => q.add(K.box(c - a, e - d, .03), wall, [(a + c) / 2, (d + e) / 2, z]), L = wx - ww / 2, R = wx + ww / 2, B = wy - wh / 2, U = wy + wh / 2, fr = M.satin(0xffffff), wd = M.satin(0x8a5a30); box(x0, L, -.02, h); box(R, x1, -.02, h); box(L, R, -.02, B); box(L, R, U, h); const depth = o.d || 1.6;
    q.add(new T.PlaneGeometry(x1 - x0, depth).rotateX(-HP), new T.MeshStandardMaterial({ roughness: .6, map: K.canvasTex(1024, 512, (c, W, H) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#b8683e' : '#c67a4c'; c.fillRect(i * W / 16, j * H / 8, W / 16, H / 8); c.strokeStyle = '#8f4c2a'; c.lineWidth = 3; c.strokeRect(i * W / 16, j * H / 8, W / 16, H / 8); } }) }), [(x0 + x1) / 2, .001, z + depth / 2]).add(K.box(x1 - x0, .04, .012), wd, [(x0 + x1) / 2, .02, z + .02]); for (const [w, t, x, y] of [[ww + .05, .025, wx, B], [ww + .05, .025, wx, U], [.025, wh, L, wy], [.025, wh, R, wy]]) q.add(K.rbox(w, t, .05, .006), fr, [x, y, z + .01]); q.add(K.rbox(ww + .09, .016, .09, .005), wd, [wx, B - .016, z + .04]); q.build(g); root.add(g);
    const vw = K.screen(ww, wh, 600); vw.position.set(wx, wy, z - .06); g.add(vw); const pane = new T.MeshStandardMaterial({ color: 0xdff2fb, transparent: true, opacity: .25, roughness: .1, depthWrite: false }), sh = [-1, 1].map(s => { const p = new T.Group(), w = ww / 2 - .008; p.add(K.mesh(K.box(w, wh - .02, .004), pane, [-s * w / 2, 0, 0], null, false)); for (const [a, c, x, y] of [[w, .014, -s * w / 2, wh / 2 - .012], [w, .014, -s * w / 2, -wh / 2 + .012], [w, .01, -s * w / 2, 0], [.014, wh - .01, -s * .007, 0], [.014, wh - .01, -s * (w - .007), 0]]) p.add(K.mesh(K.box(a, c, .012), wd, [x, y, 0])); p.position.set(wx + s * (ww / 2 - .004), wy, z + .022); g.add(p); return p; });
    g.open = u => { sh[0].rotation.y = -2.1 * u; sh[1].rotation.y = 2.1 * u; }; g.fog = u => { pane.opacity = .16 + .62 * u; }; g.view = (k, f) => vw.set(k, f); return g; };
  /* Pictures for the view: sky with trees; rain 0..1 */
  D.sky = (rain = 0, night = 0) => (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, rain > .5 ? '#6d7f8d' : '#4a9fe6'); g.addColorStop(.75, rain > .5 ? '#b4c0c8' : '#dcf0fa'); c.fillStyle = g; c.fillRect(0, 0, w, h); if (rain <= .5) { c.fillStyle = '#ffd62e'; c.beginPath(); c.arc(w * .78, h * .2, h * .09, 0, 7); c.fill(); } for (let i = 0; i < 46; i++) { c.fillStyle = (rain > .5 ? ['#37613a', '#446f42', '#527d4c'] : ['#3f8a36', '#53a042', '#74b850'])[i % 3]; c.beginPath(); c.arc(LAB.rnd(i, 1) * w, h * (.84 + .2 * LAB.rnd(i, 2)), 20 + 40 * LAB.rnd(i, 3), 0, 7); c.fill(); } if (rain > .5) { c.strokeStyle = 'rgba(235,245,255,.75)'; c.lineWidth = 3; for (let i = 0; i < 70; i++) { const x = LAB.rnd(i, 4) * w, y = LAB.rnd(i, 5) * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5, y + 24); c.stroke(); } } };
  /* Board with a round clock (part 0..1 of it is used) and upright bars. bars: [name, value text, share 0..1, colour, mark share] */
  D.board = (mon, key, title, bars, clock) => mon.set(key, (g, W, H) => { const F = (t, x, y, s, c, k = 800, al = 'center') => { g.fillStyle = c; g.textAlign = al; g.font = `${k} ${s}px system-ui,sans-serif`; g.fillText(t, x, y); }; g.fillStyle = '#06131f'; g.fillRect(0, 0, W, H); F(title, W / 2, H * .115, Math.min(H * .085, W * 1.7 / title.length), '#ffffff'); let x0 = W * .04, w = W * .92; if (clock) { const r = Math.min(W * .19, H * .24), cx = W * .25, cy = H * .5; g.fillStyle = '#f4f8fb'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.fillStyle = '#f0a030'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, r * .9, -HP, -HP + 2 * Math.PI * Math.min(.9999, clock[0])); g.fill(); g.strokeStyle = '#7f97a8'; g.lineWidth = r * .1; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); F(clock[1], cx, cy + r + H * .14, H * .1, '#ffd35a'); x0 = W * .48; w = W * .48; }
    const n = bars.length, q = w / n, B = H * .82, U = H * .26; bars.forEach(([a, v, s, c, m], i) => { const x = x0 + (i + .5) * q, bw = Math.min(q * .62, W * .2); g.fillStyle = '#17324a'; g.fillRect(x - bw / 2, U, bw, B - U); const e = Math.max(0, Math.min(1, s)) * (B - U); g.fillStyle = c; g.fillRect(x - bw / 2, B - e, bw, e); if (m !== undefined) { g.fillStyle = '#ffffff'; g.fillRect(x - bw * .6, B - m * (B - U) - 2, bw * 1.2, 4); } F(v, x, U - H * .025, Math.min(H * .078, q * 1.55 / Math.max(4, String(v).length)), '#ffffff'); F(a, x, H * .93, Math.min(H * .07, q * 1.75 / Math.max(5, a.length)), '#bcd3e4', 700); }); });
})();

/* ===== models/hands, forearms, fingers and feet as units ===== */
/* LAB.hand(root, kind, { skin, sleeve, print }) → group. Every kind is exactly 1 long along x, from −.5 to .5, and lies on y = 0:
   span = tip of the thumb to tip of the little finger, cubit = elbow to tip of the middle finger, angul = width of one finger (finger points away), foot = heel to toe.
   print: colour of a flat mark instead of a real hand. LAB.elder(root, pos, size, o) = grown-up with white hair. */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2;
  /* Smooth body from round rods [x1, y1, z1, r1, x2, y2, z2, r2]; f makes it flatter, k is the softness of the joints */
  const blob = LAB.blob = (rods, step, k = .04, f = 1) => {
    const lo = [9, 9, 9], hi = [-9, -9, -9]; rods.forEach(q => [0, 4].forEach(o => { for (let i = 0; i < 3; i++) { const r = q[o + 3] / (i === 1 ? f : 1); lo[i] = Math.min(lo[i], q[o + i] - r); hi[i] = Math.max(hi[i], q[o + i] + r); } }));
    const n = lo.map((v, i) => Math.ceil((hi[i] - v) / step) + 5), o = lo.map(v => v - 2 * step), D = new Float32Array(n[0] * n[1] * n[2]), at = (x, y, z) => x + n[0] * (y + n[1] * z);
    const d = (x, y, z) => { let s = 0; for (const [a, b, c, r, e, g, h, q] of rods) { const ux = e - a, uy = (g - b) * f, uz = h - c, px = x - a, py = (y - b) * f, pz = z - c, t = Math.max(0, Math.min(1, (px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz || 1))); s += Math.exp(-(Math.hypot(px - ux * t, py - uy * t, pz - uz * t) - r - (q - r) * t) / k * 4); } return -Math.log(Math.max(s, 1e-30)) * k / 4; };
    for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++) D[at(x, y, z)] = d(o[0] + x * step, o[1] + y * step, o[2] + z * step);
    const id = new Int32Array(D.length).fill(-1), P = [], N = [], I = [], e = step * .5;
    for (let z = 0; z < n[2] - 1; z++) for (let y = 0; y < n[1] - 1; y++) for (let x = 0; x < n[0] - 1; x++) { let c = 0, sx = 0, sy = 0, sz = 0; const v = q => D[at(x + (q & 1), y + (q >> 1 & 1), z + (q >> 2))]; for (let a = 0; a < 8; a++) for (const w of [1, 2, 4]) { if (a & w) continue; const p = v(a), q = v(a | w); if ((p < 0) === (q < 0)) continue; const t = p / (p - q); sx += (a & 1) + (w === 1 ? t : 0); sy += (a >> 1 & 1) + (w === 2 ? t : 0); sz += (a >> 2) + (w === 4 ? t : 0); c++; } if (!c) continue; id[at(x, y, z)] = P.length / 3; const X = o[0] + (x + sx / c) * step, Y = o[1] + (y + sy / c) * step, Z = o[2] + (z + sz / c) * step; P.push(X, Y, Z); const g = [d(X + e, Y, Z) - d(X - e, Y, Z), d(X, Y + e, Z) - d(X, Y - e, Z), d(X, Y, Z + e) - d(X, Y, Z - e)], l = Math.hypot(...g) || 1; N.push(g[0] / l, g[1] / l, g[2] / l); }
    const quad = (a, b, c, q, s) => { if (s) I.push(a, b, c, a, c, q); else I.push(a, c, b, a, q, c); };
    for (let z = 1; z < n[2] - 1; z++) for (let y = 1; y < n[1] - 1; y++) for (let x = 1; x < n[0] - 1; x++) { const a = D[at(x, y, z)] < 0; if (a !== D[at(x + 1, y, z)] < 0) quad(id[at(x, y - 1, z - 1)], id[at(x, y, z - 1)], id[at(x, y, z)], id[at(x, y - 1, z)], a); if (a !== D[at(x, y + 1, z)] < 0) quad(id[at(x - 1, y, z - 1)], id[at(x - 1, y, z)], id[at(x, y, z)], id[at(x, y, z - 1)], a); if (a !== D[at(x, y, z + 1)] < 0) quad(id[at(x - 1, y - 1, z)], id[at(x, y - 1, z)], id[at(x, y, z)], id[at(x - 1, y, z)], a); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); G.setIndex(I); return G;
  };
  /* Rods in the plane: [x, away, r, x, away, r]. All of them rest on y = 0 */
  const R = (L, f) => L.map(([a, b, r, c, d, q]) => [a, r / f, -b, r, c, q / f, -d, q]);
  /* f flatness, k softness, st step, L rods, nail [x, away, turn, size], sl sleeve [from, to, r] */
  const KIND = {
    span: { f: 1.15, k: .035, st: .0165, L: [[0, -.62, .085, 0, -.36, .088], [-.02, -.36, .085, -.13, .06, .062], [0, -.36, .085, -.04, .09, .062], [.02, -.36, .085, .06, .07, .06], [.04, -.36, .08, .14, .02, .056], [-.05, -.34, .07, -.2, -.17, .066], [-.2, -.17, .062, -.35, -.02, .052], [-.35, -.02, .05, -.455, .09, .043], [.14, .02, .05, .32, .075, .043], [.32, .075, .042, .462, .115, .036], [-.13, .06, .056, -.21, .3, .046], [-.21, .3, .045, -.25, .46, .039], [-.04, .09, .056, -.05, .36, .047], [-.05, .36, .046, -.055, .55, .039], [.06, .07, .055, .13, .32, .046], [.13, .32, .045, .17, .48, .038]], nail: [[-.468, .105, .76, .03], [.474, .118, -1.3, .024], [-.257, .477, .24, .027], [-.055, .567, 0, .028], [.175, .495, -.24, .026]], sl: [[0, 0, .92], [0, 0, .56], .125] },
    cubit: { f: 1.12, k: .03, st: .013, L: [[-.425, 0, .075, -.05, 0, .068], [-.05, 0, .06, .085, 0, .052], [.085, .012, .05, .27, .055, .034], [.085, .004, .05, .28, .02, .034], [.085, -.004, .05, .275, -.017, .033], [.085, -.012, .046, .26, -.052, .031], [.27, .055, .025, .435, .06, .019], [.28, .02, .025, .48, .02, .02], [.275, -.017, .025, .445, -.02, .019], [.26, -.052, .023, .385, -.058, .017], [.1, .02, .038, .19, .095, .028], [.19, .095, .027, .28, .125, .02]], nail: [[.441, .061, -HP, .013], [.486, .02, -HP, .0135], [.451, -.02, -HP, .013], [.39, -.058, -HP, .0115], [.285, .127, -1.3, .015]] },
    angul: { f: 1.02, k: .2, st: .15, L: [[0, 1.6, .5, 0, -.6, .52], [0, -.6, .52, 0, -2.4, .58], [0, -2.4, .75, .3, -4.6, 1.0], [1.05, -2.4, .62, 1, -4.6, .9], [2.05, -2.6, .6, 1.8, -4.6, .85], [2.9, -2.9, .54, 2.4, -4.6, .8], [1.05, -2.1, .55, 1.05, -2.9, .6], [2.05, -2.3, .53, 2.05, -3, .58], [2.9, -2.6, .47, 2.85, -3.2, .5], [-.2, -4.6, .75, -.75, -3.4, .55], [-.75, -3.4, .52, -.3, -2.5, .45], [1.1, -4.6, 1.1, 1.1, -7, 1]], nail: [[0, 1.72, 0, .36]], sl: [[1.1, 0, 9.4], [1.1, 0, 6.2], 1.45] }
  };
  const skinMat = {}, C = {}, geo = (kind, fine) => C[kind + fine] || (C[kind + fine] = blob(R(KIND[kind].L, KIND[kind].f), KIND[kind].st * (fine ? 1 : 1.5), KIND[kind].k, KIND[kind].f));
  const shoe = () => C.foot || (C.foot = K.once('footsole', () => { const s = new T.Shape(), p = [[-.5, 0], [-.47, .11], [-.36, .15], [-.1, .115], [.1, .15], [.3, .19], [.44, .16], [.5, .05], [.49, -.06], [.4, -.15], [.25, -.17], [0, -.12], [-.25, -.135], [-.4, -.14], [-.48, -.09]]; s.setFromPoints(new T.CatmullRomCurve3(p.map(q => new T.Vector3(q[0], q[1], 0)), true).getPoints(70).map(q => new T.Vector2(Math.max(-.5, Math.min(.5, q.x)), q.y))); return new T.ExtrudeGeometry(s, { depth: .06, bevelEnabled: false, curveSegments: 40 }).rotateX(-HP); }));
  LAB.hand = (root, kind, o = {}) => {
    const g = new T.Group(), flat = o.print !== undefined;
    if (kind === 'foot') { g.add(K.mesh(shoe(), flat ? new T.MeshStandardMaterial({ color: o.print, roughness: .9 }) : M.satin(o.sleeve || 0x8a4a22))); if (flat) g.children[0].scale.y = .1; else for (const u of [-1, 1]) g.add(K.mesh(K.tube([[.32, .06, 0], [.2, .15, .06 * u], [.02, .1, .13 * u], [0, .05, .14 * u]], .022, 24, 10), M.satin(0x2a2018))); if (root) root.add(g); return g; }
    const q = KIND[kind], m = K.mesh(geo(kind, !flat), flat ? new T.MeshStandardMaterial({ color: o.print, roughness: .9 }) : skinMat[o.skin] || (skinMat[o.skin] = new T.MeshStandardMaterial({ color: o.skin || 0x9c6038, roughness: .7 }))); g.add(m);
    if (flat) { m.scale.y = .06; m.castShadow = false; }
    else {
      const nm = K.once('nail', () => new T.MeshStandardMaterial({ color: 0xd09a80, roughness: .45 })); for (const [x, a, r, s] of q.nail) { const n = K.mesh(new T.SphereGeometry(1, 18, 10), nm, [x, 0, -a], [0, r, 0]); const e = q.L.reduce((v, w) => { const d = Math.hypot(w[3] - x, w[4] - a), d2 = Math.hypot(w[0] - x, w[1] - a); return d < v[0] ? [d, w[5]] : d2 < v[0] ? [d2, w[2]] : v; }, [9, 0]); n.position.y = 1.86 * e[1] / q.f; n.scale.set(s * .85, s * .28, s * 1.15); g.add(n); }
      const cl = new T.MeshStandardMaterial({ color: o.sleeve || 0xd08a18, roughness: .9 });
      if (q.sl) { const [a, c, r] = q.sl, L = a[2] - c[2]; g.add(K.mesh(K.zcyl ? new T.CylinderGeometry(r * 1.12, r, L, 30).rotateX(HP) : new T.CylinderGeometry(r, r, L, 30), cl, [a[0], r, (a[2] + c[2]) / 2])); }
      else { const e = new T.Group(); e.add(K.mesh(K.lathe([[0, 0], [.088, 0], [.1, .012], [.118, .2], [.115, .25], [.09, .3], [.05, .325], [0, .33]], 34), cl), K.mesh(K.cyl(.072, .074, .1, 24), m.material, [0, -.02, 0])); e.position.set(-.415, .1, .03); e.rotation.set(1.05, 0, .1); g.add(e); }
    }
    if (root) root.add(g); return g;
  };
  /* Grown-up with white hair and a moustache; same parts as LAB.child3 */
  LAB.elder = (root, pos, size = .6, o = {}) => { const g = LAB.child3(root, pos, size, Object.assign({ shirt: 0x3f8fd8, legs: 0xf2ecdc }, o)), w = M.cloth(0xf0eeea); g.add(K.mesh(new T.SphereGeometry(.118, 34, 18, 0, 7, 0, 1.42), w, [0, .845, -.009], [-.46, 0, 0])); g.children[g.children.length - 1].scale.set(1, 1.08, 1.02); for (const u of [-1, 1]) { const m = K.mesh(new T.SphereGeometry(1, 14, 10), w, [u * .022, .806, .1], [0, 0, u * -.25]); m.scale.set(.026, .008, .01); g.add(m); } return g; };
})();

/* ===== models/parts of mixtures: grains, stones, husk, salt ... as heaps ===== */
/* Lab 30901. LAB.sep.D[kind] = { n: name, mm: true size, s: size in the picture, N: pieces in a heap, few, light, dis: dissolves, food, vt: how fast it falls in still air at last, m/s }
   LAB.sep.cloud(root, kind, n) → put(i => [x, y, z, scale]) · wet(0..1)
   LAB.sep.heap(root, R, H) → show([kinds]) one mixed heap on y = 0; liquids stand in a glass
   LAB.sep.spot(i, n, R, H, seed) = place of piece i on a heap · one(root, kind, size) = one large piece
   LAB.sep.fly(kind, wind, height) = [[x, y] every hundredth of a second], metres, true motion in the wind
   LAB.sep.dish(b or group, x, y, z, r) · cow(root, pos, size) → nod(0..1) */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, V = LAB.sep = {}, G = {};
  const ball = (a = 12, c = 8) => new T.SphereGeometry(.5, a, c), ico = d => new T.IcosahedronGeometry(.5, d);
  const bump = (g, k, seed) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, y = p.getY(i) * 2, z = p.getZ(i) * 2, q = 1 + k * (Math.sin(x * 3.1 + seed) * Math.cos(y * 2.7 + seed * 2) + .7 * Math.sin(z * 4.3 + x * 2 + seed)); p.setXYZ(i, x * q / 2, y * q / 2, z * q / 2); } g.computeVertexNormals(); return g; };
  const merge = L => { const q = L.map(g => g.index ? g.toNonIndexed() : g), n = q.reduce((s, g) => s + g.attributes.position.count, 0), P = new Float32Array(n * 3), N = new Float32Array(n * 3); let k = 0; q.forEach(g => { P.set(g.attributes.position.array, k); N.set(g.attributes.normal.array, k); k += g.attributes.position.array.length; }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g; };
  const scallop = () => { const g = new T.SphereGeometry(.5, 44, 7, 0, Math.PI * 2, 0, HP), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z + .5, x), r = Math.hypot(x, z) * 2, w = .5 + .5 * Math.cos(a * 15); p.setXYZ(i, x * (1 - .06 * r * w), y * .62 * (1 - .22 * r * w), z * .86 * (1 - .05 * r * w)); } g.computeVertexNormals(); return g; };
  const D = V.D = {
    rice: { n: 'rice', c: 0xf2e9d6, s: .02, N: 140, mm: 6, vt: 8, food: 1, g: () => ball(8, 5).scale(1, .3, .3) },
    wheat: { n: 'wheat', c: 0xb8742a, s: .021, N: 130, mm: 6, vt: 8, food: 1, g: () => ball(8, 5).scale(1, .5, .46) },
    stone: { n: 'stones', c: 0x4a5058, s: .03, N: 7, mm: 6, vt: 12, few: 1, g: () => bump(ico(1), .1, 3).scale(1, .72, .85) },
    husk: { n: 'husk', c: 0xf2d98a, s: .027, N: 90, mm: 7, vt: 1.6, light: 1, two: 1, g: () => new T.SphereGeometry(.5, 10, 4, 0, Math.PI * 2, 0, 1.25).translate(0, -.25, 0).scale(1, .55, .42) },
    straw: { n: 'straw', c: 0xe8bc48, s: .085, N: 60, g: () => new T.CylinderGeometry(.022, .022, 1, 6).rotateZ(HP) },
    flour: { n: 'atta', c: 0xf0dcb4, s: .0055, N: 240, mm: .1, vt: .3, light: 1, g: () => ico(0) },
    bran: { n: 'bran', c: 0x9a5a24, s: .017, N: 80, mm: 2, vt: 1.3, light: 1, g: () => bump(ico(1), .16, 7).scale(1, .16, .7) },
    beetle: { n: 'beetles', c: 0x3a1a10, s: .024, N: 9, few: 1, g: () => merge([ball(12, 8).scale(.72, .5, .46).translate(-.12, .06, 0), ball(10, 6).scale(.34, .34, .34).translate(.32, .03, 0), ...[-.3, -.1, .1].map(x => new T.BoxGeometry(.05, .04, .75).translate(x, -.12, 0))]) },
    sand: { n: 'sand', c: 0xa8743c, s: .0085, N: 260, mm: .5, vt: 3.9, g: () => bump(ico(0), .08, 2) },
    salt: { n: 'salt', c: 0xe9eef0, s: .0075, N: 260, mm: .5, vt: 3.4, dis: 1, g: () => new T.BoxGeometry(.8, .8, .8) },
    sugar: { n: 'fine sugar', c: 0xeaf0ec, s: .0075, N: 260, mm: .5, vt: 3, dis: 1, g: () => new T.BoxGeometry(.95, .7, .7) },
    pea: { n: 'dry peas', c: 0x7fb03a, s: .025, N: 60, mm: 7, vt: 11, food: 1, g: () => ball(12, 8) },
    must: { n: 'mustard', c: 0x4a2a14, s: .0095, N: 190, mm: 2, vt: 6.5, food: 1, g: () => ball(8, 6) },
    shell: { n: 'shells', c: 0xf6a88c, s: .05, N: 6, mm: 20, few: 1, two: 1, g: scallop },
    dust: { n: 'sawdust', c: 0xe89a3c, s: .015, N: 140, mm: 3, vt: 1.2, light: 1, g: () => bump(ico(0), .1, 5).scale(1, .22, .5) },
    leaf: { n: 'used tea leaves', c: 0x2e1a10, s: .017, N: 80, g: () => bump(ico(0), .1, 4).scale(1, .3, .4) },
    cotton: { n: 'cotton', c: 0xf0efe8, s: .055, N: 26, g: () => bump(ico(2), .16, 2) },
    cseed: { n: 'cotton seeds', c: 0x3a2414, s: .022, N: 24, g: () => ball(10, 7).scale(1, .6, .6) },
    raisin: { n: 'raisins', c: 0x4a1a34, s: .026, N: 60, food: 1, g: () => bump(ico(1), .2, 6).scale(1, .6, .7) },
    stalk: { n: 'stalks', c: 0xa8b04a, s: .032, N: 26, g: () => merge([new T.CylinderGeometry(.045, .06, 1, 6).rotateZ(HP), new T.CylinderGeometry(.03, .04, .34, 5).rotateZ(.7).translate(.1, .13, 0)]) },
    glass: { n: 'broken glass', c: 0x2fc4a4, s: .04, N: 8, few: 1, clear: 1, g: () => new T.ConeGeometry(.36, 1, 3).scale(1, 1, .28).rotateX(HP) },
    butter: { n: 'butter', c: 0xffe27a, s: .036, N: 12, g: () => bump(ico(2), .13, 4) },
    tea: { n: 'tea', c: 0xd98200, liq: .85 }, milk: { n: 'buttermilk', c: 0xf6f6ee, liq: .95 }
  };
  const geo = k => G[k] || (G[k] = D[k].g());
  const mat = k => new T.MeshStandardMaterial({ color: D[k].c, roughness: D[k].clear ? .1 : .75, side: D[k].two ? T.DoubleSide : T.FrontSide, transparent: !!D[k].clear, opacity: D[k].clear ? .8 : 1, emissive: D[k].c, emissiveIntensity: LAB.bright ? 0 : .06 });
  V.cloud = (root, k, n = D[k].N) => {
    const mt = mat(k), m = new T.InstancedMesh(geo(k), mt, n), o = new T.Object3D(), dry = new T.Color(D[k].c), low = dry.clone().multiplyScalar(.5), flat = 'rice wheat husk bran straw shell stalk beetle raisin dust leaf cseed'.includes(k); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; m.count = 0; root.add(m);
    m.put = (f, c = n) => { let j = 0; for (let i = 0; i < Math.min(n, c); i++) { const q = f(i); if (!q) continue; const z = D[k].s * (q[3] === undefined ? 1 : q[3]) * (.85 + .3 * rnd(i, 7)); if (z < 1e-5) continue; o.position.set(q[0], q[1], q[2]); o.scale.setScalar(z); const w = q[4] || 0; if (flat) o.rotation.set(.5 * (rnd(i, 11) - .5) + w, 6.28 * rnd(i, 12), .5 * (rnd(i, 13) - .5) + w * 1.7); else o.rotation.set(3 * rnd(i, 11) + w, 6.28 * rnd(i, 12), 3 * rnd(i, 13)); o.updateMatrix(); m.setMatrixAt(j++, o.matrix); } m.count = j; m.instanceMatrix.needsUpdate = true; };
    m.wet = u => { mt.color.copy(dry).lerp(low, u); mt.roughness = D[k].clear ? .1 : .75 - .35 * u; }; return m;
  };
  /* Pieces lie on the skin of the heap, a core of the same colour fills it */
  const prof = (u, H) => H * (1 - Math.pow(u, 1.5));
  V.spot = (i, n, R, H, seed = 0) => { const u = Math.sqrt((i + .5) / n) * .98, a = i * 2.39996 + seed * 1.7; return [R * u * Math.cos(a), prof(u, H), R * u * Math.sin(a)]; };
  V.size = (k, R, H) => D[k].few ? [R * .62, H * .1] : [R, H];
  V.core = root => { const m = K.mesh(K.lathe(Array.from({ length: 9 }, (_, i) => [1 - i / 8, prof(1 - i / 8, 1)]), 32), new T.MeshStandardMaterial({ roughness: .95 })); root.add(m); m.put = (c, R, H) => { m.visible = !!c && H > .004; if (c) m.material.color.setHex(c); m.scale.set(R * .97, H * .93, R * .97); }; return m; };
  V.tone = L => { const q = L.filter(k => !D[k].few && !D[k].liq && !['straw', 'cotton', 'butter', 'stalk', 'pea', 'raisin'].includes(k)); return q.length ? q.slice(1).reduce((c, k) => LAB.mix(c, D[k].c, .45), LAB.mix(D[q[0]].c, 0x000000, .12)) : 0; };
  V.heap = (root, R = .1, H = .055) => {
    const g = new T.Group(), C = {}, core = V.core(g); let pot = null, was = ''; root.add(g);
    g.show = (L, k = 1) => {
      const key = L.join() + k; g.visible = L.length > 0; if (key === was) return; was = key; for (const j in C) C[j].visible = false; const w = L.find(j => D[j].liq), r = R * k, h = H * k; core.put(w ? 0 : V.tone(L), r, h); if (pot) pot.g.visible = !!w;
      if (w && !pot) pot = LAB.pot(g, LAB.SHAPE.jar(.064, .118), [0, .002, 0], { max: .106, tint: 1 }); if (w) pot.put(.8, D[w].c, D[w].liq);
      L.forEach((j, e) => { if (D[j].liq) return; const c = C[j] || (C[j] = V.cloud(g, j)); c.visible = true; const n = D[j].N, few = D[j].few;
        c.put(i => { if (w) { const a = i * 2.4, q = .052 * Math.sqrt((i + .5) / n); return j === 'butter' ? [q * Math.cos(a) * .8, .084 + .018 * rnd(i, 3), q * Math.sin(a) * .8] : [q * Math.cos(a) * 1.05, i % 3 ? .012 + .02 * rnd(i, 3) : .012 + .068 * rnd(i, 4), q * Math.sin(a) * 1.05]; }
          if (few && L.length > 1) { const u = .3 + .6 * rnd(i, 21), a = 1.57 + (i - (n - 1) / 2) * .62; return [r * u * Math.cos(a), prof(u, h) + D[j].s * .25, r * u * Math.sin(a)]; }
          const [x, y, z] = V.spot(i, n, few ? r * .6 : r, few ? h * .35 : h, e + 1); return [x, Math.max(y, 0) + D[j].s * (j === 'cotton' ? .4 : j === 'straw' ? .22 + .5 * rnd(i, 5) : .22), z]; }); });
    }; return g;
  };
  V.one = (root, k, size) => { const m = K.mesh(geo(k), mat(k)); m.scale.setScalar(size); root.add(m); return m; };
  /* Falls from a height in a level wind: air pushes with the square of the speed */
  V.fly = (k, wind = 2, h = .3) => { const vt = D[k].vt, L = []; let x = 0, y = h, vx = 0, vy = 0; for (let i = 0; i < 1600 && y > 0; i++) { if (i % 10 === 0) L.push([x, y]); const a = wind - vx, b = -vy, c = 9.81 * Math.hypot(a, b) / (vt * vt); vx += c * a * .001; vy += (c * b - 9.81) * .001; x += vx * .001; y += vy * .001; } L.push([x, 0]); return L; };
  V.dish = (b, x, y, z, r, m = M.satin(0x3f7fb4)) => b.add(K.lathe([[0, .004], [r * .8, .004], [r * .82, 0], [r * .86, 0], [r, .013], [r * .985, .016], [r * .84, .007], [0, .007]].reverse(), 48), m, [x, y, z]);
  /* Place 'sepyard': yard of a farm house with a mud wall, a haystack and clay pots, ground y = 0 */
  const old = LAB.where; LAB.where = (name, span, ...a) => name === 'sepyard' ? (LAB.bright = true, yard(span)) : old(name, span, ...a);
  function yard(span) {
    const S = LAB.engine.stage(span), root = S.root, g = new T.Group(), b = new K.Batch(), Z = -1.2, std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .92, envMapIntensity: .3 }, o)); root.add(g); S.scene.background = new T.Color(0xa9d6f2); S.scene.fog = new T.Fog(0xb6d8ee, 8, 46);
    S.scene.traverse(q => { if (q.isHemisphereLight) { q.color.setHex(0xd6eaff); q.groundColor.setHex(0x7a6a50); q.intensity = .58; } if (q.isDirectionalLight) { if (q.castShadow) { q.color.setHex(0xfff0d2); q.intensity = 1.35; } else q.intensity = .15; } });
    const earth = K.canvasTex(1024, 1024, (c, w) => { c.fillStyle = '#b98a58'; c.fillRect(0, 0, w, w); for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? 'rgba(120,80,44,.07)' : 'rgba(240,206,150,.08)'; c.beginPath(); c.arc(rnd(i, 1) * w, rnd(i, 2) * w, 20 + 70 * rnd(i, 3), 0, 7); c.fill(); } for (let i = 0; i < 1500; i++) { c.fillStyle = i % 3 ? 'rgba(90,60,34,.28)' : 'rgba(246,216,140,.6)'; c.fillRect(rnd(i, 4) * w, rnd(i, 5) * w, i % 3 ? 3 : 3 + 9 * rnd(i, 6), 2 + 2 * rnd(i, 7)); } });
    const mud = K.canvasTex(2048, 512, (c, w, h) => { c.fillStyle = '#c9784a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { c.fillStyle = i % 2 ? 'rgba(110,54,28,.07)' : 'rgba(250,190,140,.08)'; c.beginPath(); c.arc(rnd(i, 1) * w, rnd(i, 2) * h, 30 + 60 * rnd(i, 3), 0, 7); c.fill(); } c.fillStyle = '#8a4a2a'; c.fillRect(0, h * .84, w, h * .16); c.strokeStyle = c.fillStyle = '#fbf3e2'; c.lineWidth = 7; c.fillRect(0, h * .825, w, 8); for (let i = 0; i < 32; i++) { const x = (i + .5) * w / 32, y = h * .73; c.beginPath(); c.moveTo(x - 26, y + 26); c.lineTo(x, y - 20); c.lineTo(x + 26, y + 26); c.stroke(); c.beginPath(); c.arc(x, y + 14, 6, 0, 7); c.fill(); c.beginPath(); c.arc(x + 32, y - 14, 6, 0, 7); c.fill(); } c.fillRect(0, h * .63, w, 7); });
    const fl = K.mesh(new T.PlaneGeometry(9, 7).rotateX(-HP), std(0xffffff, { map: earth }), [0, -.012, 1], null, false); fl.receiveShadow = true; root.add(fl); const wall = K.mesh(new T.PlaneGeometry(5, 1.15), std(0xffffff, { map: mud }), [0, .56, Z], null, false); root.add(wall); b.add(K.rbox(5, .07, .16, .03), std(0x9a5630), [0, 1.15, Z]);
    const hay = std(0xe0b23e), pot = std(0xb5623a), leaf = std(0x3f8a34, { flatShading: true }); b.add(K.lathe([[0, .78], [.1, .7], [.26, .5], [.34, .26], [.36, 0]].reverse(), 28), hay, [1.35, -.01, Z + .42]); for (let i = 0; i < 90; i++) { const a = rnd(i, 1) * 6.28, u = rnd(i, 2), r = .36 - .22 * u * u; b.add(K.box(.004, .16, .004), i % 2 ? hay : std2(0xf4d272), [1.35 + r * Math.cos(a), .04 + .55 * u, Z + .42 + r * Math.sin(a)], [.5 * Math.sin(a) * u, 0, .55 * Math.cos(a)]); }
    [[-1.5, .16], [-1.18, .12], [.9, .12]].forEach(([x, r], i) => b.add(K.lathe([[0, 0], [r * .5, 0], [r, r * .7], [r * .95, r * 1.1], [r * .45, r * 1.55], [r * .62, r * 1.75], [r * .5, r * 1.75], [r * .36, r * 1.5], [0, r * 1.5]], 30), pot, [x, 0, Z + .24])); b.add(new T.IcosahedronGeometry(.2, 1), leaf, [-1.95, .3, Z + .25]); b.build(root);
    return { scene: S.scene, root, s0: { root }, g, b: new K.Batch(), S };
  }
  function std2(c) { return K.once('sep' + c, () => new T.MeshStandardMaterial({ color: c, roughness: .9 })); }
  /* Friendly cow, looks to the left. nod(0 = head up, 1 = head down) */
  V.cow = (root, pos, size = 1) => {
    const g = new T.Group(), b = new K.Batch(), w = M.satin(0xf6efe4), br = M.satin(0x9a5a30), pk = M.satin(0xe8a898), dk = M.satin(0x2a1c16), s = (q, m, p, r, z) => q.add(new T.SphereGeometry(1, 20, 14), m, p, [0, 0, 0], z);
    s(b, w, [.02, .27, 0], 0, [.2, .105, .095]); s(b, w, [-.12, .3, 0], 0, [.09, .1, .08]); s(b, br, [.06, .305, .035], 0, [.09, .068, .068]); s(b, br, [-.1, .27, .045], 0, [.045, .05, .045]); s(b, pk, [.1, .175, 0], 0, [.05, .035, .04]);
    for (const x of [-.11, .14]) for (const z of [-.05, .05]) b.add(K.cyl(.026, .02, .2, 14), w, [x, .115, z]).add(K.cyl(.024, .026, .03, 14), dk, [x, .015, z]); b.add(K.tube([[.21, .32, 0], [.25, .28, 0], [.25, .16, 0]], .008, 14, 8), w).add(new T.SphereGeometry(.022, 12, 8), dk, [.25, .145, 0]); b.build(g);
    const h = new T.Group(), q = new K.Batch(); s(q, w, [-.03, .03, 0], 0, [.07, .055, .05]); s(q, w, [-.1, .06, 0], 0, [.065, .055, .05]); s(q, br, [-.085, .085, .012], 0, [.045, .035, .042]); s(q, pk, [-.158, .035, 0], 0, [.034, .034, .038]);
    for (const z of [-1, 1]) { s(q, dk, [-.186, .042, z * .015], 0, [.005, .007, .006]); s(q, M.satin(0xffffff), [-.118, .082, z * .04], 0, [.013, .014, .009]); s(q, dk, [-.121, .081, z * .047], 0, [.007, .009, .005]); s(q, br, [-.055, .09, z * .066], 0, [.014, .012, .032]); q.add(K.tube([[-.07, .11, z * .022], [-.075, .14, z * .045], [-.08, .165, z * .038]], .007, 10, 8), M.satin(0xd8c8a0)); }
    q.build(h); h.position.set(-.17, .33, 0); g.add(h); g.position.set(...pos); g.scale.setScalar(size); root.add(g); g.nod = u => { h.rotation.z = .85 * u; }; return g;
  };
  /* Plate with several short lines */
  V.plate = (root, pos, w, h, rx = -.35, px = 420) => { const s = K.screen(w, h, px); s.position.set(...pos); s.rotation.x = rx; root.add(s); s.put = (L, bg = '#0d2b45', edge = '', cols = []) => s.set([L.join('|'), bg, edge, cols.join()].join('#'), (g, W, Y) => { g.fillStyle = bg; g.fillRect(0, 0, W, Y); if (edge) { g.strokeStyle = edge; g.lineWidth = Y * .06; g.strokeRect(Y * .03, Y * .03, W - Y * .06, Y - Y * .06); } g.textAlign = 'center'; g.textBaseline = 'middle'; const n = L.length, f = Y * (n === 1 ? .62 : .82 / n); L.forEach((t, i) => { let z = f; g.font = `800 ${z}px system-ui,sans-serif`; const q = g.measureText(t).width; if (q > W * .9) { z *= W * .9 / q; g.font = `800 ${z}px system-ui,sans-serif`; } g.fillStyle = cols[i] || '#ffffff'; g.fillText(t, W / 2, Y * (n === 1 ? .54 : .1 + .8 * (i + .54) / n)); }); }); return s; };
})();

/* ===== models/handpicking, threshing and winnowing ===== */
/* Lab 30902. Load after 'stuff', 'dry' and 'hand', before 'touch'.
   LAB.wn.fly(i, husk, h, w, seed) → { x, t, p } = flight of one grain (husk 0) or husk (husk 1) that falls from h metres in a wind of w metres per second, with air drag: x = landing place in metres down the wind, t = seconds, p = [x, y, x, y ...] every LAB.wn.DT seconds
   LAB.wn.pool(root, geometry, material, n).put([[x, y, z, size, rx, ry, rz]]) · geometries LAB.wn.grain(), flake(), pebble()
   LAB.wn.adult(root, pos, size, { shirt, legs, turban | sari }) = LAB.child3 as a grown-up · LAB.wn.sheaf(root) · LAB.wn.soop(root) · LAB.wn.ribbon(root, pos) · LAB.wn.grandpa(root, pos, size) sits on the floor
   Places (ground y = 0): 'wnfloor' = village threshing floor beside a ripe wheat field, 'wnveranda' = veranda of a village house */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, W = LAB.wn = { DT: .02 }, two = { side: T.DoubleSide };
  const std = (c, o) => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .9, metalness: 0, envMapIntensity: .3 }, o)), keep = (c, o) => K.once('wn' + c, () => std(c, o));

  /* ---------- flight ---------- */
  /* A thing that sinks steadily at speed vt in still air feels the drag g·(speed through the air / vt)². Wheat grain: about 7 to 9 m/s, husk: about 1 to 2 m/s. */
  W.fly = (i, husk, h, w, seed = 9) => { const vt = husk ? 1.1 + .9 * rnd(i, seed + 1) : 7.2 + 1.6 * rnd(i, seed + 2), g = 9.81, A = w * (1 + .14 * (rnd(i, seed + 3) * 2 - 1)), d = .005, p = []; let x = (rnd(i, seed + 4) - .5) * .16, y = h, u = .15, v = 0, n = 0; while (y > 0 && n < 1600) { if (n % 4 === 0) p.push(x, y); const e = A - u, k = g * Math.hypot(e, v) / (vt * vt); u += k * e * d; v += (-g - k * v) * d; x += u * d; y += v * d; n++; } p.push(x, 0); return { x, t: n * d, p }; };

  /* ---------- small things ---------- */
  W.pool = (root, geo, mat, n, shadow = true) => { const m = new T.InstancedMesh(geo, mat, n), o = new T.Object3D(); m.frustumCulled = false; m.count = 0; m.castShadow = shadow; m.receiveShadow = true; root.add(m); m.put = L => { const c = Math.min(n, L.length); for (let i = 0; i < c; i++) { const q = L[i]; o.position.set(q[0], q[1], q[2]); o.scale.setScalar(Math.max(.0001, q[3])); o.rotation.set(q[4] || 0, q[5] || 0, q[6] || 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.count = c; m.instanceMatrix.needsUpdate = true; }; return m; };
  W.grain = () => K.once('wngrain', () => new T.SphereGeometry(1, 8, 6).rotateZ(HP).scale(.5, .19, .21)); W.flake = () => K.once('wnflake', () => new T.SphereGeometry(1, 7, 4).rotateZ(HP).scale(.5, .06, .24)); W.pebble = () => K.once('wnpebble', () => new T.IcosahedronGeometry(.5, 0).scale(1, .74, .86));

  /* ---------- people ---------- */
  W.adult = (root, pos, size, o = {}) => {
    const g = LAB.child3(root, pos, size, o.sari ? { shirt: o.shirt, legs: o.legs, skirt: 1, skin: o.skin } : { shirt: o.shirt, legs: o.legs, skin: o.skin }), B = new T.SphereGeometry(1, 20, 14), add = (q, m, p, r, k) => { const e = K.mesh(q, m, p, r); if (k) e.scale.set(...k); g.add(e); return e; }, hair = M.satin(0x18100c);
    if (o.sari) { const s = M.cloth(o.legs), t = M.cloth(o.edge || 0xf0b428); add(K.lathe([[0, .03], [.13, .03], [.14, .05], [.135, .2], [.12, .36], [.1, .44], [0, .44]], 34), s, null, null, [1, 1, .8]); add(new T.TorusGeometry(.137, .009, 8, 40).rotateX(HP), t, [0, .06, 0], null, [1, 1, .8]); add(K.tube([[-.105, .4, .03], [-.03, .52, .095], [.06, .64, .075], [.075, .69, -.01], [.05, .56, -.1], [.02, .38, -.11]], .026, 30, 10), s, null, null, [1, 1, 1]); add(B, hair, [0, .84, -.125], null, [.05, .05, .045]); add(B, M.satin(0xc01a2a), [0, .888, .103], null, [.008, .008, .005]); }
    else { const t = M.cloth(o.turban || 0xd8342e); for (const [y, r, a] of [[.9, .1, .1], [.925, .088, -.18], [.948, .066, .15]]) add(new T.TorusGeometry(r, .03, 10, 34).rotateX(HP), t, [0, y, -.006], [a * .6, 0, a]); add(B, t, [0, .94, -.006], null, [.075, .04, .075]); for (const u of [-1, 1]) add(B, hair, [u * .022, .806, .1], [0, 0, u * -.25], [.026, .008, .01]); }
    g.arm.forEach(a => { a.rotation.z = 0; }); g.reach = up => g.arm.forEach(a => { a.rotation.x = -HP - up; }); return g;
  };

  /* Sits with crossed legs: the standing figure is sunk into the floor and gets new legs */
  W.grandpa = (root, [x, y, z], size) => { const g = new T.Group(), w = M.cloth(0xf2ecdc), sk = M.skin(0xa86a42); LAB.elder(g, [0, -.36, 0], 1, { shirt: 0x3f8fd8, legs: 0xf2ecdc }); for (const u of [-1, 1]) { g.add(K.mesh(K.tube([[u * .06, .06, .02], [u * .2, .06, .1], [u * .17, .05, .19], [u * -.04, .045, .2]], .05, 24, 12), w)); const f = K.mesh(new T.SphereGeometry(1, 16, 10), sk, [u * -.09, .04, .2]); f.scale.set(.06, .032, .04); g.add(f); } g.position.set(x, y, z); g.scale.setScalar(size); root.add(g); return g; };

  /* ---------- bundle of wheat ---------- */
  /* The hands hold it at the origin, the ears are at +x (.24 to .36). cast(kind): d = dry, w = wet, g = green. spots = 120 places of grains, ten on each of 12 ears: [x, y, z, 1, 0, turn, lift] */
  W.sheaf = root => {
    const g = new T.Group(), b = new K.Batch(), st = std(0xe0a83a), ea = std(0xb8862c), C = { d: [0xe2ae42, 0xc8922c], w: [0x7a5a2c, 0x5f4520], g: [0x7fae3c, 0x5f9430] }; g.spots = [];
    for (let i = 0; i < 46; i++) { const a = i * 2.4, r = .021 * Math.sqrt((i + .5) / 46), f = 1.7 + .5 * rnd(i, 2); b.add(K.tube([[-.075 - .02 * rnd(i, 1), r * Math.cos(a) * 1.4, r * Math.sin(a) * 1.4], [0, r * Math.cos(a) * .8, r * Math.sin(a) * .8], [.13, r * Math.cos(a) * 1.3, r * Math.sin(a) * 1.3], [.25 + .02 * rnd(i, 3), r * f * Math.cos(a), r * f * Math.sin(a)]], .0021, 7, 5), st); }
    for (let i = 0; i < 12; i++) { const a = i * 2.4, r = Math.sqrt((i + .4) / 12), y = .062 * r * Math.cos(a), z = .085 * r * Math.sin(a), x0 = .225 + .022 * rnd(i, 5), tilt = y * 2.4, yaw = -z * 2.4, e = new T.Euler(0, yaw, tilt, 'YZX'), at = (u, v, q) => { const p = new T.Vector3(u, v, q).applyEuler(e); return [x0 + p.x, y + p.y, z + p.z]; }; b.add(K.tube([[.16, y * .3, z * .3], at(0, 0, 0), at(.1, 0, 0)], .0026, 8, 5), ea); for (let k = 0; k < 10; k++) { const s = k % 2 ? 1 : -1, u = .012 + k * .0092; g.spots.push([...at(u, s * .0062, 0), 1, 0, yaw, tilt + s * .42]); b.add(K.cyl(.0004, .0008, .05, 4).rotateZ(-HP).translate(.025, 0, 0), ea, at(u, s * .006, 0), [0, yaw, tilt + s * .3]); } }
    b.add(new T.TorusGeometry(.024, .005, 8, 26).rotateY(HP), M.cloth(0xb03020), [.055, 0, 0]); b.build(g); const drops = W.pool(g, new T.SphereGeometry(1, 10, 8), new T.MeshStandardMaterial({ color: 0x4aa8f0, roughness: .1, envMapIntensity: 1.4 }), 26, false); root.add(g);
    g.cast = k => { if (g.kind === k) return; g.kind = k; st.color.setHex(C[k][0]); ea.color.setHex(C[k][1]); st.roughness = ea.roughness = k === 'w' ? .4 : .9; drops.put(k === 'w' ? Array.from({ length: 26 }, (_, i) => { const a = i * 1.9, x = .03 + .25 * rnd(i, 8), r = .024 + .05 * Math.max(0, x - .12) / .15; return [x, r * Math.cos(a), r * Math.sin(a), .0055]; }) : []); }; g.cast('d'); return g;
  };

  /* ---------- winnowing tray (soop) ---------- */
  /* Open edge at x = 0, the back with the hands at x = -.17 */
  W.soop = root => {
    const g = new T.Group(), b = new K.Batch(), rim = M.satin(0x8a4f1c), t = K.once('wnweave', () => K.canvasTex(256, 256, (c, w) => { c.fillStyle = '#b87a34'; c.fillRect(0, 0, w, w); for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { c.fillStyle = (i + j) % 2 ? '#d29a4e' : '#a86a2a'; c.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); } })), m = new T.MeshStandardMaterial({ map: t, roughness: .85, ...two }), P = [[0, .1], [-.09, .09], [-.15, .068], [-.17, .04]], pos = [], uv = [], ix = [];
    P.forEach(([x, z], i) => { const h = .04 * Math.pow(-x / .17, 1.6), H = .012 + .034 * -x / .17; [[-z, h + H], [-z * .9, h], [z * .9, h], [z, h + H]].forEach(([q, y]) => { pos.push(x, y, q); uv.push(x * 8, q * 8 + (y - h) * 6); }); if (i) for (let k = 0; k < 3; k++) { const a = (i - 1) * 4 + k; ix.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); } }); pos.push(-.18, .088, -.034, -.18, .088, .034); uv.push(-1.5, -.3, -1.5, .3); const e = (P.length - 1) * 4; ix.push(e + 1, e + 2, e + 4, e + 2, e + 5, e + 4, e, e + 1, e + 4, e + 2, e + 3, e + 5);
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals(); g.add(K.mesh(q, m)); const s = P.map(([x, z]) => [x, .04 * Math.pow(-x / .17, 1.6) + .012 + .034 * -x / .17, z]); b.add(K.tube([...s.map(v => [v[0], v[1], -v[2]]), [-.18, .088, -.034], [-.18, .088, .034], ...s.slice().reverse()], .0048, 60, 8), rim); b.build(g); root.add(g); return g;
  };

  /* Cloth ribbon on a bamboo pole. blow(strength 0..1, side 1 = to the right, clock) */
  W.ribbon = (root, [x, y, z], L = .24) => {
    const N = 14, geo = new T.PlaneGeometry(1, .034, N, 1), p = geo.attributes.position, m = K.mesh(geo, std(0xe0202e, two), [x, y, z]); root.add(m, K.mesh(K.cyl(.006, .008, y + .03, 12), M.satin(0xc8a040), [x, (y + .03) / 2, z])); let key = '';
    m.blow = (k, side, t) => { const q = [k, side, k ? t.toFixed(3) : 0].join(); if (q === key) return; key = q; const a = -HP * Math.pow(1 - Math.min(1, k), 1.6); let X = 0, Y = 0; for (let i = 0; i <= N; i++) { const f = a + (k ? (.12 + .3 * k) * Math.sin(i * .75 - t * (5 + 9 * k)) * i / N : 0); if (i) { X += Math.cos(f) * L / N; Y += Math.sin(f) * L / N; } for (const r of [0, 1]) { const v = r * (N + 1) + i, h = (r ? -1 : 1) * .017; p.setXYZ(v, side * (X - Math.sin(f) * h), Y + Math.cos(f) * h, .012 * Math.sin(i * .9 - t * 6) * (k ? 1 : .3) * i / N); } } p.needsUpdate = true; geo.computeVertexNormals(); }; m.blow(0, 1, 0); return m;
  };

  /* ---------- village threshing floor ---------- */
  const floor = span => {
    const S = LAB.engine.stage(span), root = S.root, g = new T.Group(), b = new K.Batch(); root.add(g); S.scene.fog = new T.Fog(0xcfe4ee, 9, 46); S.scene.background = new T.Color(0xcfe4ee); S.scene.traverse(e => { if (e.isHemisphereLight) { e.color.setHex(0xcfe8ff); e.groundColor.setHex(0x8a7048); e.intensity = .58; } if (e.isDirectionalLight) { if (e.castShadow) { e.color.setHex(0xfff0d2); e.intensity = 1.35; } else e.intensity = .16; } });
    const t = K.canvasTex(512, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#2f86dc'); q.addColorStop(.5, '#cfe8f4'); q.addColorStop(1, '#cfe8f4'); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < 80; i++) { const x = rnd(i, 1) * w, y = h * (.3 + .13 * rnd(i, 2)), r = 6 + 13 * rnd(i, 3), p = c.createRadialGradient(x, y, 0, x, y, r); p.addColorStop(0, 'rgba(255,255,255,.42)'); p.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = p; c.fillRect(x - r, y - r, 2 * r, 2 * r); } }), d = new T.Mesh(new T.SphereGeometry(60, 32, 20), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false })); d.renderOrder = -10; root.add(d);
    root.add(LAB.land(-16, 16, -20, 4, 80, 50, () => -.004, (x, z) => { const n = LAB.noise.fbm(x * 1.7, z * 1.7); return z < -1.7 ? n > .48 ? 0xb8903c : 0xa67e32 : n > .5 ? 0xa06c42 : n > .42 ? 0x98643c : 0x8e5c36; }));
    /* ripe wheat */
    const L = [], o = new T.Object3D(), blade = new T.ConeGeometry(.035, .5, 4).translate(0, .25, 0); for (let r = 0; r < 13; r++) for (let i = 0; i < 74; i++) L.push([(i - 37) * .17 * (1 + r * .055) + .1 * rnd(i + r * 80, 1), -1.95 - r * .3 - .12 * rnd(i, r + 2), .75 + .35 * rnd(i + r * 80, 3), rnd(i + r * 80, 4)]); const I = new T.InstancedMesh(blade, std(0xffffff, { flatShading: true }), L.length), c = new T.Color(); L.forEach(([x, z, s, a], i) => { o.position.set(x, -.01, z); o.scale.set(1, s, 1); o.rotation.set(.12 * (a - .5), a * 6, .22 * (rnd(i, 7) - .5)); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.setHex([0xe0b04a, 0xd2a03c, 0xe8bc5c, 0xc8942f][i % 4])); }); I.frustumCulled = false; I.receiveShadow = false; root.add(I);
    /* stacks of straw, hut, trees, a threshing machine far away */
    const straw = keep(0xd9a844, { flatShading: true }), dk = keep(0xb8862c), mud = keep(0xc88a58), thatch = keep(0x9a7434, { flatShading: true }), red = keep(0xc8322a), ty = keep(0x22262a), pale = keep(0xe8e4d8); for (const [x, z, r] of [[-1.28, -1.25, .3], [1.5, -1.45, .36]]) b.add(new T.CylinderGeometry(r * .92, r, r * .9, 18), straw, [x, r * .45, z]).add(new T.ConeGeometry(r * 1.06, r * .85, 18), straw, [x, r * 1.3, z]).add(new T.TorusGeometry(r * .98, .012, 6, 30).rotateX(HP), dk, [x, r * .62, z]);
    const q = new K.Batch(), fg = new T.Group(); q.add(K.box(1.5, .8, 1), mud, [-3.7, .4, -6.6]).add(new T.ConeGeometry(1.32, .75, 4).rotateY(Math.PI / 4), thatch, [-3.7, 1.15, -6.6]).add(K.box(.3, .55, .03), keep(0x5a3a24), [-3.6, .28, -6.08]); q.add(K.rbox(1.1, .55, .5, .05), red, [2.7, .62, -6.6]).add(K.box(.5, .3, .42), pale, [2.6, 1.02, -6.6]).add(K.cyl(.09, .11, .7, 14), pale, [3.3, .95, -6.6], [0, 0, -.8]).add(new T.ConeGeometry(.42, .5, 16), straw, [3.95, .25, -6.5]); for (const x of [2.35, 3.05]) q.add(new T.CylinderGeometry(.24, .24, .62, 20).rotateX(HP), ty, [x, .24, -6.6]); q.build(fg); fg.scale.setScalar(.55); fg.position.set(0, 0, -2.6); root.add(fg);
    const F = []; for (let i = 0; i < 60; i++) F.push([(i - 30) * .36 + .3 * rnd(i, 4), -.18, -8 - 3 * rnd(i, 5), .5 + .4 * rnd(i, 6), i]); LAB.wood(root, 'leaf', F); root.children.slice(-2).forEach(e => { e.castShadow = false; });
    return { scene: S.scene, root, s0: { root }, g, b, S };
  };
  /* ---------- veranda ---------- */
  const veranda = span => {
    const S = LAB.engine.stage(span), root = S.root, g = new T.Group(), b = new K.Batch(); root.add(g); S.scene.background = new T.Color(0xcfe4ee); S.scene.traverse(e => { if (e.isHemisphereLight) { e.color.setHex(0xfff4e2); e.groundColor.setHex(0x8a6a50); e.intensity = .56; } if (e.isDirectionalLight) { if (e.castShadow) { e.color.setHex(0xfff0d2); e.intensity = 1.1; } else e.intensity = .16; } });
    const tile = K.canvasTex(1024, 512, (c, w, h) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { const v = Math.round(12 * rnd(i * 9 + j, 3)); c.fillStyle = `rgb(${158 + v},${84 + v},${58 + v})`; c.fillRect(i * w / 16, j * h / 8, w / 16, h / 8); c.strokeStyle = '#7c4028'; c.lineWidth = 4; c.strokeRect(i * w / 16, j * h / 8, w / 16, h / 8); } }), fl = K.mesh(new T.PlaneGeometry(5, 2.5).rotateX(-HP), std(0xffffff, { map: tile, roughness: .8 }), [0, -.002, .3], null, false); fl.receiveShadow = true; root.add(fl);
    const wall = std(0xf2dca8), blue = std(0x2f7a8c), dk = std(0x5a3a24), wh = std(0xf6f1e4), pot = std(0xb5623a), leaf = std(0x3f8a34, { flatShading: true }); b.add(K.box(5, 1.8, .05), wall, [0, .9, -.95]).add(K.box(5, .16, .06), std(0xb4532e), [0, .08, -.945]); b.add(K.box(.5, 1.1, .03), blue, [-.95, .55, -.92]).add(K.box(.012, 1.06, .036), dk, [-.95, .55, -.918]).add(K.box(.56, .05, .05), dk, [-.95, 1.12, -.92]); b.add(K.box(.5, .42, .03), dk, [.2, .74, -.93]); for (let i = 0; i < 5; i++) b.add(K.box(.014, .42, .04), wh, [-.0 + i * .1, .74, -.92]); b.add(K.box(.58, .04, .07), wh, [.2, .52, -.91]);
    b.add(K.lathe([[0, 0], [.07, 0], [.1, .14], [.11, .15], [.09, .15], [0, .13]], 30), pot, [.92, 0, -.72]); for (let i = 0; i < 7; i++) b.add(new T.IcosahedronGeometry(.075, 1), leaf, [.92 + .07 * Math.cos(i * 2.4), .22 + .035 * i, -.72 + .06 * Math.sin(i * 2.4)]); b.build(root); return { scene: S.scene, root, s0: { root }, g, b: new K.Batch(), S };
  };
  const PL = { wnfloor: floor, wnveranda: veranda }, old = LAB.where; LAB.where = (name, span, ...a) => PL[name] ? (LAB.bright = true, PL[name](span)) : old(name, span, ...a);
})();

/* ===== models/leaves with their real veins ===== */
/* Made for lab 30203 and written so that 30204 (roots) and 30205 (seeds) can use it too. Needs only c10.js. Load it with uses: [..., 'vein'].
   LEAF UNITS: every leaf is 1 long. x runs from the base (0) to the tip (1), y goes across (0 = middle vein). A stalk lies at x < 0. Multiply by the size you want.
   Kinds, net (reticulate): hib hibiscus, pee peepal, man mango, tul tulsi. Side by side (parallel): gra grass, whe wheat, mai maize, bam bamboo.
   LAB.vein.D[kind]  = { n: name, t: 'net' | 'par', w: widest place, feat: one sentence about its veins }
   LAB.vein.get(kind) → { out: closed outline [[x, y] ...], up: upper edge from base to tip, veins: [{ o: 1 middle vein, 2 side veins, 3 small veins, w: width, k: side 1 | -1 | 0, p: [[x, y] ...] }], box: [x0, x1, y0, y1], stalk: length }
   LAB.vein.inside(kind, x, y) → true or false
   LAB.vein.paint(g, kind, { x, y, s, sy, turn, fill, line, edge, plain, wide, side, only }) draws the leaf on a canvas: base at pixel (x, y), s pixels long, turned by `turn` (0 = tip to the right, y upwards), sy = stretched across (only without turn).
       fill, line, edge = colours (leave out = not drawn) · plain: only the middle vein · wide: factor for the thickness of the veins · side: only the veins of this side · only: highest order that is drawn
   LAB.vein.sheet(kind, px, o) → { c: canvas, X(x), Y(y): pixel of a leaf point, s } the painted leaf as a picture, remembered for each kind and look
   LAB.vein.leaf(root, kind, size, o) → group: a thin curved 3D leaf with its veins, base at the origin, tip towards +x, upper side +y. o = { plain, arch: how much it hangs, fold: V shape, wave: how wavy a maize leaf is, colour, seg }
   LAB.vein.plant(root, kind, [x, y, z], height, { leaves }) → a whole plant that shows how the leaves sit; stem or tuft starts at y = 0, so roots can be added below it
   LAB.vein.flow(kind, lines) → where water gets to when the lower half (y < 0) of the leaf has only these veins; see there */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, V = LAB.vein = {}, memo = {}, mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  /* e: upper edge from base to tip · s: side veins [start on the middle vein, end on the edge (share of its length)] · tooth: [number, size] · loop: side veins join near the edge · par: parallel veins on each side */
  const D = V.D = {
    hib: { n: 'hibiscus', t: 'net', w: .68, col: 0x3f8f36, stalk: .16, feat: 'Several thick veins start at one point. The edge has teeth.', e: [[0, 0], [.012, .13], [.09, .27], [.22, .338], [.37, .33], [.53, .268], [.7, .18], [.86, .085], [1, 0]], s: [[0, .2], [.004, .385], [.17, .545], [.32, .665], [.47, .775], [.62, .87], [.76, .945]], tooth: [10, .02] },
    pee: { n: 'peepal', t: 'net', w: .74, col: 0x4c9a3c, stalk: .22, feat: 'Side veins join near the smooth edge. The tip is long and thin.', e: [[0, 0], [-.045, .1], [-.03, .22], [.06, .33], [.2, .37], [.34, .335], [.48, .235], [.6, .13], [.7, .062], [.82, .026], [1, 0]], s: [[0, .17], [.02, .32], [.12, .43], [.22, .52], [.32, .6], [.42, .67], [.52, .74], [.61, .8]], loop: 1 },
    man: { n: 'mango', t: 'net', w: .26, col: 0x2f7a34, stalk: .09, feat: 'One thick middle vein with many side veins.', e: [[0, 0], [.06, .036], [.2, .095], [.38, .128], [.55, .13], [.72, .104], [.86, .058], [.95, .022], [1, 0]], s: Array.from({ length: 12 }, (_, i) => [.045 + i * .073, .135 + i * .07]), loop: 1 },
    tul: { n: 'tulsi', t: 'net', w: .45, col: 0x5a9a4a, stalk: .14, feat: 'A small leaf with a net and small teeth.', e: [[0, 0], [.03, .075], [.15, .175], [.34, .225], [.54, .2], [.74, .13], [.9, .055], [1, 0]], s: [[.03, .3], [.15, .46], [.29, .6], [.44, .73], [.6, .85], [.75, .93]], tooth: [9, .012] },
    gra: { n: 'grass', t: 'par', w: .13, col: 0x6aac3a, stalk: 0, feat: 'Narrow, with thin veins side by side.', e: [[0, 0], [.003, .026], [.1, .046], [.35, .062], [.65, .054], [.86, .03], [1, 0]], par: 3, mid: .008 },
    whe: { n: 'wheat', t: 'par', w: .17, col: 0x7ab04a, stalk: 0, feat: 'Long, with many thin veins side by side.', e: [[0, 0], [.003, .04], [.12, .068], [.4, .085], [.66, .074], [.86, .042], [1, 0]], par: 4, mid: .008 },
    mai: { n: 'maize', t: 'par', w: .28, col: 0x4f9a34, stalk: 0, feat: 'One thick pale middle vein, all other veins run beside it.', e: [[0, 0], [.004, .062], [.1, .1], [.26, .135], [.45, .142], [.64, .124], [.8, .085], [.92, .04], [1, 0]], par: 6, mid: .024, wave: .007 },
    bam: { n: 'bamboo', t: 'par', w: .25, col: 0x3f8a3a, stalk: .05, feat: 'Shaped like a mango leaf, but the veins run side by side.', e: [[0, 0], [.03, .046], [.11, .092], [.25, .122], [.44, .126], [.63, .104], [.8, .064], [.93, .022], [1, 0]], par: 5, mid: .011 }
  };
  V.NET = ['hib', 'pee', 'man', 'tul']; V.PAR = ['gra', 'whe', 'mai', 'bam'];
  /* Smooth curve through points (Catmull-Rom), n steps between two of them */
  const curve = V.curve = (P, n = 8) => { const R = [], at = i => P[Math.max(0, Math.min(P.length - 1, i))]; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < n; k++) { const u = k / n, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); R.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u))); } R.push(P[P.length - 1].slice()); return R; };
  /* Point at share q of the length of a line */
  const along = V.along = (P, q) => { let L = 0; for (let i = 1; i < P.length; i++) L += dist(P[i], P[i - 1]); let r = Math.max(0, Math.min(1, q)) * L; for (let i = 1; i < P.length; i++) { const d = dist(P[i], P[i - 1]); if (r <= d) return mix(P[i - 1], P[i], d ? r / d : 0); r -= d; } return P[P.length - 1].slice(); };
  const part = (P, a, b, n = 10) => Array.from({ length: n + 1 }, (_, i) => along(P, a + (b - a) * i / n)), long = P => P.reduce((s, p, i) => i ? s + dist(p, P[i - 1]) : 0, 0), flip = P => P.map(([x, y]) => [x, -y]);
  const bez = (a, c, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return mix(mix(a, c, u), mix(c, b, u), u); });
  V.get = kind => memo[kind] || (memo[kind] = (() => {
    const q = D[kind], up0 = curve(q.e, 10), veins = []; let up = up0;
    if (q.tooth) { const N = 260, R = part(up0, 0, 1, N); up = R.map((p, i) => { const u = i / N, a = R[Math.max(0, i - 1)], b = R[Math.min(N, i + 1)], l = dist(a, b) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, f = Math.max(0, (u - .2) / .8) * q.tooth[0], h = u < .2 || u > .985 ? 0 : q.tooth[1] * ((f % 1) - .35) * Math.min(1, (u - .2) * 9, (1 - u) * 6); return [p[0] + nx * h, p[1] + ny * h]; }); }
    if (q.wave) up = part(up0, 0, 1, 120).map(([x, y], i) => [x, y + q.wave * Math.sin(x * 34) * Math.min(1, x * 6, (1 - x) * 5)]);
    const inn = up0.map(([x, y]) => [x + (.4 - x) * .035, y * (q.tooth ? .955 : .93)]);
    if (q.t === 'par') {
      veins.push({ o: 1, w: q.mid, k: 0, p: [[0, 0], [.25, 0], [.5, 0], [.75, 0], [.985, 0]] }); const h = x => { let i = 1; while (i < up0.length - 1 && up0[i][0] < x) i++; const a = up0[i - 1], b = up0[i]; return a[1] + (b[1] - a[1]) * (b[0] > a[0] ? Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))) : 1); };
      for (const k of [1, -1]) for (let j = 1; j <= q.par; j++) { const c = (j - .1) / (q.par + .55), m = q.mid / 2 * (1 - c), x1 = .985 - .1 * c * c; veins.push({ o: 2, w: j % 2 ? .0062 : .0048, k, p: Array.from({ length: 41 }, (_, i) => { const x = .004 + (x1 - .004) * i / 40; return [x, k * (c * h(x) + m * Math.min(1, h(x) * 12))]; }) }); }
    } else {
      veins.push({ o: 1, w: kind === 'man' ? .017 : .015, k: 0, p: [[0, 0], [.25, 0], [.5, 0], [.75, 0], [.985, 0]] }); let seed = 1;
      for (const k of [1, -1]) {
        const S = q.s.map(([s, e], i) => { const d = k < 0 && s > .03 ? .016 : 0, a = [s + d, 0], b = along(inn, Math.min(.985, e + d)); return bez(a, [a[0] + (b[0] - a[0]) * (s < .01 ? .4 : .34), b[1] * (s < .01 ? .56 : .62)], b); }), add = (p, o, w) => veins.push({ o, w, k, p: k > 0 ? p : flip(p) });
        S.forEach((p, i) => { add(p, 2, q.s[i][0] < .01 ? .0092 : .0072); if (q.loop && S[i + 1]) { const E = p[p.length - 1], F = along(S[i + 1], .8), qE = Math.min(.985, q.s[i][1]), qF = Math.min(.985, q.s[i + 1][1]); add(bez(E, along(inn, qE + (qF - qE) * .55), F, 8), 2, .0066); } });
        /* Small veins: between two side veins a zigzag line runs outwards, and short links join it to both of them. So closed fields come out: a net. */
        const cell = kind === 'man' ? .034 : .05, G = [part(inn, .02, q.s[0][1] * .97, 12), ...S, part(inn, q.s[q.s.length - 1][1], .99, 8)];
        for (let i = 0; i < G.length - 1; i++) { const A = G[i], B = G[i + 1], n = Math.max(2, Math.round((long(A) + long(B)) / 2 / cell)), last = i === G.length - 2, C = []; if (last || kind === 'man' && i === 0) continue; if (!i) add(A, 3, .0038);
          const wide = dist(along(A, .6), along(B, .6)); for (let j = 0; j < n; j++) { const u = (j + .62) / (n + .35), a = along(A, u), b = along(B, u), d = dist(a, b); seed++; if (d < .02) continue; if (wide < .052) { if (j) add([a, mix(a, b, .5).map((v, z) => v + (rnd(seed, 3 + z) - .5) * .008), along(B, Math.min(1, u + .05))], 3, .0036); } else { const c = mix(a, b, (j % 2 ? .64 : .36) + .1 * (rnd(seed, 1) - .5)); C.push(c); add([c, along(j % 2 ? B : A, Math.min(1, u + .03 * (rnd(seed, 2) - .3)))], 3, .0038); } }
          if (C.length > 1) add([j0(C, A, B), ...C], 3, .0042); if (C.length && i && !q.loop) { const e = C[C.length - 1], f = mix(along(A, .97), along(B, .97), .5), m = [f[0], f[1] * .97]; add([along(A, .95), mix(m, e, .15), along(B, .95)], 3, .0036); add([e, mix(m, e, .15)], 3, .0036); } }
      }
    }
    const out = [...up, ...flip(up).reverse().slice(1, -1)], xs = out.map(p => p[0]), ys = out.map(p => p[1]); return { out, up, veins, stalk: q.stalk, box: [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)] };
  })());
  /* the zigzag line begins at the side vein that is nearer to its first corner */
  const j0 = (C, A, B) => { const a = along(A, .04), b = along(B, .04); return dist(a, C[0]) < dist(b, C[0]) ? a : b; };
  V.inside = (kind, x, y) => { const P = V.get(kind).out; let s = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if (P[i][1] > y !== P[j][1] > y && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) s = !s; return s; };

  /* ---------- painting ---------- */
  V.paint = (g, kind, o) => {
    const q = V.get(kind), c = Math.cos(o.turn || 0), n = Math.sin(o.turn || 0), X = p => o.x + (p[0] * c - p[1] * n) * o.s, Y = p => o.y - (p[0] * n + p[1] * c) * o.s * (o.sy || 1), wide = o.wide || 1; g.lineCap = g.lineJoin = 'round';
    const path = P => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(X(p), Y(p)) : g.moveTo(X(p), Y(p))); };
    if (o.stalk !== false && q.stalk && (o.fill || o.line)) { g.strokeStyle = o.stem || o.line || o.fill; g.lineWidth = .02 * o.s; path([[-q.stalk, 0], [.02, 0]]); g.stroke(); }
    if (o.fill || o.edge) { path(q.out); g.closePath(); if (o.fill) { g.fillStyle = o.fill; g.fill(); } if (o.edge) { g.strokeStyle = o.edge; g.lineWidth = (o.edgeW || .005) * o.s; g.stroke(); } }
    if (!o.line) return; g.strokeStyle = o.line;
    for (const v of [...q.veins].reverse()) { if (o.plain && v.o > 1 || o.only && v.o > o.only || o.side && v.k && v.k !== o.side) continue; const w = v.w * o.s * wide; if (v.o === 3 || D[kind].t === 'par' && v.o > 1) { g.lineWidth = w; path(v.p); g.stroke(); continue; } const N = 14; for (let i = 0; i < N; i++) { g.lineWidth = w * (1 - .62 * i / N); path([along(v.p, i / N), along(v.p, (i + .5) / N), along(v.p, (i + 1) / N)]); g.stroke(); } } // thick at the start, thin at the end
  };
  const css = c => '#' + ('00000' + c.toString(16)).slice(-6), sheets = {};
  V.sheet = (kind, px = 1024, o = {}) => { const key = [kind, px, JSON.stringify(o)].join(); if (sheets[key]) return sheets[key]; const q = V.get(kind), [x0, x1, y0, y1] = q.box, m = .03, w = x1 - x0 + 2 * m, h = y1 - y0 + 2 * m, s = px / w, c = document.createElement('canvas'); c.width = px; c.height = Math.ceil(h * s); const X = x => (x - x0 + m) * s, Y = y => (y1 + m - y) * s, g = c.getContext('2d'); if (o.back) { g.fillStyle = o.back; g.fillRect(0, 0, c.width, c.height); } V.paint(g, kind, Object.assign({ x: X(0), y: Y(0), s, stalk: false, fill: css(D[kind].col), line: css(LAB.mix(D[kind].col, 0xe8f4b0, .62)) }, o)); return sheets[key] = { c, X, Y, s, w, h, x0: x0 - m, y1: y1 + m }; };

  /* ---------- 3D leaves ---------- */
  /* Strips from the middle vein to the edge. Every point keeps its leaf coordinates for the picture. */
  const blade = (kind, size, o) => {
    const q = V.get(kind), N = o.seg || 44, W = 5, sh = o.sheet, arch = o.arch === undefined ? .12 : o.arch, fold = o.fold === undefined ? .16 : o.fold, P = [], U = [], I = [];
    for (const k of [1, -1]) for (let i = 0; i <= N; i++) { const e = along(q.up, i / N), a = [K.clamp(e[0] > 0 ? e[0] : 0, 0, 1) * .75 + .25 * i / N, 0]; for (let j = 0; j <= W; j++) { const u = j / W, x = a[0] + (e[0] - a[0]) * u, y = k * e[1] * u, z = fold * Math.abs(y) - arch * x * x + (D[kind].wave ? .02 * (o.wave === undefined ? 1 : o.wave) * u * Math.sin(x * 34 + k) : 0); P.push(x * size, z * size, -y * size); if (sh) U.push((x - sh.x0) / sh.w, 1 - (sh.y1 - y) / sh.h); else U.push(x, y); if (i && j) { const n = W + 1, b = (k < 0 ? (N + 1) * n : 0) + i * n + j, L = [b - n - 1, b - 1, b, b - n - 1, b, b - n]; I.push(...(k > 0 ? L : [L[0], L[2], L[1], L[3], L[5], L[4]])); } } }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals(); return G;
  };
  V.blade = blade;
  V.leaf = (root, kind, size, o = {}) => {
    const g = new T.Group(), q = V.get(kind), look = o.plain ? { plain: true } : {}, px = o.px || 1024; if (o.colour) look.fill = css(o.colour); const sh = V.sheet(kind, px, look), t = new T.CanvasTexture(sh.c); t.encoding = T.sRGBEncoding; t.anisotropy = 8;
    const m = K.mesh(blade(kind, size, Object.assign({ sheet: sh }, o)), new T.MeshStandardMaterial({ map: t, roughness: .62, envMapIntensity: .5, side: T.DoubleSide })); g.add(m); g.blade = m; if (q.stalk && o.stalk !== 0) g.add(K.mesh(K.tube([[.015 * size, .002, 0], [-q.stalk * .5 * size, .004 * size, 0], [-q.stalk * size, .02 * size, 0]], .0085 * size, 12, 8), M.satin(LAB.mix(D[kind].col, 0xd8e08a, .45)))); root.add(g); return g;
  };
  /* Plants: net kinds have a stem with leaves on both sides, the others a tuft or a stalk with long leaves. Flat green leaves, one colour: cheap. */
  V.plant = (root, kind, pos, h, o = {}) => {
    const g = new T.Group(), b = new K.Batch(), d = D[kind], net = d.t === 'net', green = K.once('veinleaf' + kind, () => new T.MeshStandardMaterial({ color: d.col, roughness: .7, envMapIntensity: .4, side: T.DoubleSide })), stem = M.satin(kind === 'man' || kind === 'pee' ? 0x7a5a3a : kind === 'hib' ? 0x7a6a3c : LAB.mix(d.col, 0xd8d890, .3)), one = (s, arch) => blade(kind, s, { seg: 14, arch, fold: .2, wave: 0 });
    if (net) { b.add(K.cyl(.008 * h + .003, .016 * h + .004, h * .96, 12), stem, [0, h * .48, 0]); const n = o.leaves || 11, L = one(h * (kind === 'man' ? .5 : .36), .35); for (let i = 0; i < n; i++) { const a = i * 2.4 + .5, y = h * (.34 + .62 * i / n), r = .07 * h; b.add(K.cyl(.0035 * h + .0015, .006 * h + .0015, r * 1.5, 6), stem, [r * .6 * Math.cos(a), y, -r * .6 * Math.sin(a)], [0, a, -.9]); b.add(L, green, [r * 1.1 * Math.cos(a), y + r * .45, -r * 1.1 * Math.sin(a)], [0, a, .25 + .5 * i / n]); } }
    else { const tall = kind === 'mai' || kind === 'bam', n = o.leaves || (tall ? 9 : 13); if (tall) { b.add(K.cyl(.012 * h, .02 * h, h * .92, 14), stem, [0, h * .46, 0]); for (let i = 1; i < 6; i++) b.add(new T.TorusGeometry(.019 * h, .004 * h, 6, 16).rotateX(HP), stem, [0, h * .15 * i, 0]); } const L = one(h * (kind === 'mai' ? .62 : kind === 'bam' ? .4 : .85), tall ? .75 : .4); for (let i = 0; i < n; i++) { const a = i * (tall ? Math.PI : 2.4) + .5 * rnd(i, 3) - .25, y = tall ? h * (.2 + .7 * i / n) : 0; b.add(L, green, [tall ? 0 : .03 * h * Math.cos(a), y, tall ? 0 : -.03 * h * Math.sin(a)], [0, a, tall ? .9 : 1.05 + .3 * rnd(i, 5)], [1, 1, 1].map((v, j) => v * (.75 + .3 * rnd(i, 6)))); } }
    b.build(g); g.position.set(...pos); root.add(g); return g;
  };

  /* ---------- water in the veins ---------- */
  /* The upper half (y > 0) of the leaf is complete. The lower half has only the middle vein and the lines [[x, y] ...] that somebody drew there. Water enters at the base and runs along every vein that touches a vein with water. A field of the leaf gets water when a wet vein is near.
     → { cells: [[x, y, time or -1]], lines: [{ ok: gets water, t: [time at each point] }], dry: number of dry patches, spots: [[x, y] middle of each patch], loops: closed fields made by the lines, meet: places where the lines of a parallel leaf touch, tmax } */
  V.STEP = .02; V.TOUCH = .024; V.REACH = { net: .052, par: .027 };
  const grid = {}, cells = kind => grid[kind] || (grid[kind] = (() => { const L = [], [x0, x1, y0] = V.get(kind).box; for (let y = -V.STEP / 2; y > y0; y -= V.STEP) for (let x = x0 + V.STEP / 2; x < x1; x += V.STEP) if (V.inside(kind, x, y)) L.push([+x.toFixed(4), +y.toFixed(4)]); return L; })());
  V.dense = P => { const L = [P[0]]; for (let i = 1; i < P.length; i++) { const n = Math.max(1, Math.ceil(dist(P[i], P[i - 1]) / .012)); for (let k = 1; k <= n; k++) L.push(mix(P[i - 1], P[i], k / n)); } return L; };
  V.flow = (kind, lines) => {
    const par = D[kind].t === 'par', R = V.REACH[D[kind].t], N = [], mid = V.dense([[0, 0], [.985, 0]]), S = [mid, ...lines.map(V.dense)], at = []; S.forEach((P, k) => { at.push(N.length); P.forEach((p, i) => N.push({ p, k, i, d: 1e9, e: [] })); for (let i = 1; i < P.length; i++) { const a = at[k] + i, l = dist(P[i], P[i - 1]); N[a].e.push([a - 1, l]); N[a - 1].e.push([a, l]); } });
    /* touching lines */
    let meet = 0, links = 0; const root = S.map((_, i) => i), find = i => root[i] === i ? i : (root[i] = find(root[i])); let groups = S.length;
    for (let a = 0; a < S.length; a++) for (let b = a + 1; b < S.length; b++) { let run = 0, hit = 0; const tol = par ? .0125 : V.TOUCH; S[b].forEach((p, j) => { let m = -1, md = tol; S[a].forEach((q, i) => { const d = dist(p, q); if (d < md) { md = d; m = i; } }); if (m >= 0) { N[at[a] + m].e.push([at[b] + j, md]); N[at[b] + j].e.push([at[a] + m, md]); if (!run) { hit++; if (par && p[0] > .11 && p[0] < .8) meet++; } else if (par && run === 1 && p[0] > .11 && p[0] < .8 && S[b][j - 1][0] <= .11) meet++; run = 1; } else run = 0; }); if (hit) { links += hit; const x = find(a), y = find(b); if (x !== y) { root[x] = y; groups--; } } }
    /* shortest way of the water */
    const Q = []; N.forEach((n, i) => { if (n.k === 0 && n.i === 0 || par && n.p[0] < .07) { n.d = Math.max(0, n.p[0]); Q.push(i); } }); while (Q.length) { let b = 0; for (let i = 1; i < Q.length; i++) if (N[Q[i]].d < N[Q[b]].d) b = i; const a = N[Q.splice(b, 1)[0]]; for (const [j, l] of a.e) if (a.d + l < N[j].d - 1e-9) { if (N[j].d > 1e8 || !Q.includes(j)) Q.push(j); N[j].d = a.d + l; } }
    const wet = N.filter(n => n.d < 1e8), C = cells(kind).map(([x, y]) => { let t = 1e9; for (const n of wet) { const d = Math.hypot(n.p[0] - x, n.p[1] - y); if (d < R && n.d + 2 * d < t) t = n.d + 2 * d; } return [x, y, t < 1e8 ? t : -1]; });
    /* dry patches: neighbours without water. Tiny ones do not count and get water. */
    const id = new Map(C.map((c, i) => [Math.round(c[0] / V.STEP * 2) + ',' + Math.round(c[1] / V.STEP * 2), i])), seen = new Set(), spots = [], small = par ? 6 : 9; C.forEach((c, i) => { if (c[2] >= 0 || seen.has(i)) return; const L = [i]; seen.add(i); for (let k = 0; k < L.length; k++) { const X = Math.round(C[L[k]][0] / V.STEP * 2), Y = Math.round(C[L[k]][1] / V.STEP * 2); for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) { const j = id.get((X + a) + ',' + (Y + b)); if (j !== undefined && C[j][2] < 0 && !seen.has(j)) { seen.add(j); L.push(j); } } } if (L.length < small) L.forEach(j => { C[j][2] = 1; }); else { const m = L.reduce((s, j) => [s[0] + C[j][0] / L.length, s[1] + C[j][1] / L.length], [0, 0]), q = L.reduce((b, j) => dist(C[j], m) < dist(C[b], m) ? j : b, L[0]); spots.push([C[q][0], C[q][1], L.length]); } });
    const out = lines.map((_, k) => { const t = S[k + 1].map((_, i) => N[at[k + 1] + i].d); return { p: S[k + 1], t, ok: t.some(v => v < 1e8) }; }); return { cells: C, lines: out, dry: spots.length, spots, loops: links - S.length + groups, meet, tmax: Math.max(1, ...C.map(c => c[2]), ...out.flatMap(l => l.t.filter(v => v < 1e8))) };
  };
  /* What this drawing is worth: 'float' a line without water · 'meet' lines of a parallel leaf touch · 'dry' dry patches · 'noloop' water everywhere, but no net · 'ok' */
  V.judge = (kind, f) => f.lines.some(l => !l.ok) ? 'float' : f.meet ? 'meet' : f.dry ? 'dry' : D[kind].t === 'net' && f.loops < 3 ? 'noloop' : 'ok';
  /* The line of V.hints that helps most now, or null */
  V.help = (kind, lines) => { let b = null, v = -1; const n0 = V.flow(kind, lines), w = f => f.cells.filter(c => c[2] >= 0).length, w0 = w(n0); if (V.judge(kind, n0) === 'ok') return null; for (const h of V.hints(kind)) { if (lines.some(l => dist(l[0], h[0]) < 1e-6 && l.length === h.length)) continue; const f = V.flow(kind, [...lines, h]); if (f.meet > n0.meet || !f.lines[lines.length].ok) continue; const g = w(f) - w0 + (f.loops > n0.loops ? .5 + (w0 / f.cells.length > .97 ? 9 : 0) : 0); if (g > v) { v = g; b = h; } } return v > 0 ? b : null; };
  /* Good lines for the lower half, in the order in which one would draw them */
  V.hints = kind => { const q = D[kind], v = V.get(kind).veins; if (q.t === 'par') { const L = v.filter(e => e.o === 2 && e.k < 0), n = L.length; return (n > 5 ? [1, 3, 5] : n > 4 ? [1, 3] : n > 3 ? [1, 3] : [1]).map(i => L[i].p.filter((_, j) => j % 4 === 0)); } const S = v.filter(e => e.o === 2 && e.k < 0 && Math.abs(e.p[0][1]) < 1e-9).map(e => e.p), L = S.map(p => p.filter((_, i) => i % 3 === 0)); for (let i = 0; i < S.length - 1; i++) for (const u of dist(along(S[i], .7), along(S[i + 1], .7)) > .1 ? [.45, .85] : [.7]) L.push([along(S[i], u), mix(along(S[i], u), along(S[i + 1], u), .5), along(S[i + 1], u)]); return L; };
})();

/* ===== models/whole plants with their real roots ===== */
/* Made for lab 30204 and written so that 30205 (seeds) can use it too. Load it with uses: [..., 'vein', 'rootsys'].
   ROOT UNITS: the stem starts at y = 0, the roots go down to about y = -1. Multiply by the size you want (metres of the picture).
   Kinds with a taproot: mus mustard, hib hibiscus, man young mango plant, cha chana, raj rajma, car carrot, rad radish. With fibrous roots: gra grass, whe wheat, mai maize, ric rice, oni onion.
   LAB.rts.D[kind]  = { n: name, t: 'tap' | 'fib', leaf: kind of leaf in LAB.vein.D or '', col: colour of the thick root, food: 1 = we eat the root, ... } see below. A new plant needs only a new line here.
   LAB.rts.TAP, LAB.rts.FIB = lists of the kinds
   LAB.rts.lines(kind) → [{ o: 1 main root | 2 side root (or one root of a bunch) | 3 thin hair, p: [[x, y, z] ...], r: [radius at the start, at the end] }]
   LAB.rts.roots(root, kind, size, { cut, flat, thin, grow }) → mesh of the roots. cut: what is deeper than this is torn off (root units) · flat: pressed together from front to back (1 = round) · thin: factor for the thickness · grow: 0..1 young root, only the first part of every line (for seedlings)
   LAB.rts.top(root, kind, size) → group: the part above the ground, about `size` high, base at y = 0 (the bulb of the onion reaches a little below)
   LAB.rts.plant(root, kind, { top, root }) → group with .top, .roots, .stub (a torn plant) and .soil. torn(true) shows the stub, dirt(0..1) = how much soil sticks to the roots
   LAB.rts.clods(root, kind, size, n) → instanced lumps of soil on the roots, put(share 0..1)
   LAB.rts.wall(root, w, h, d, [x, y, z]) → cut soil: dark on top, lighter below, with stones; its top is at y
   It adds the leaves mus (mustard), rad (radish), ric (rice) to LAB.vein.D.
   Places (ground y = 0): 'rsfield' = vegetable field, 'rshill' = green hills with a hut */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, V = LAB.vein, R = LAB.rts = {}, O3 = [0, 0, 0];
  Object.assign(V.D, {
    mus: { n: 'mustard', t: 'net', w: .52, col: 0x5f9e3e, stalk: .2, feat: 'A broad leaf with a net.', e: [[0, 0], [.02, .06], [.12, .15], [.32, .235], [.55, .25], [.76, .175], [.91, .07], [1, 0]], s: [[.03, .24], [.15, .4], [.29, .55], [.44, .69], [.6, .82], [.75, .92]], tooth: [8, .02] },
    rad: { n: 'radish', t: 'net', w: .38, col: 0x4f9440, stalk: .16, feat: 'A long leaf with a net.', e: [[0, 0], [.03, .04], [.2, .085], [.42, .135], [.64, .185], [.82, .16], [.94, .075], [1, 0]], s: [[.05, .22], [.19, .37], [.33, .52], [.47, .67], [.62, .8], [.77, .92]], tooth: [9, .02] },
    ric: { n: 'rice', t: 'par', w: .11, col: 0x74b03c, stalk: 0, feat: 'Narrow, with thin veins side by side.', e: [[0, 0], [.003, .022], [.1, .04], [.4, .053], [.7, .044], [.88, .024], [1, 0]], par: 3, mid: .007 }
  });
  /* body: thickness of the main root [depth, radius] · side: number of side roots, long: their length · n: number of roots in a bunch, wide: how far they spread · y0: where the roots start */
  const D = R.D = {
    mus: { n: 'mustard', t: 'tap', leaf: 'mus', col: 0xf0d79c, body: [[0, .05], [.12, .047], [.5, .03], [1, .007]], side: 18, long: .4 },
    hib: { n: 'hibiscus', t: 'tap', leaf: 'hib', col: 0xd2a868, body: [[0, .058], [.12, .054], [.5, .034], [1, .008]], side: 22, long: .46 },
    man: { n: 'mango', t: 'tap', leaf: 'man', col: 0xc89a5e, body: [[0, .056], [.12, .057], [.5, .036], [1, .008]], side: 14, long: .36 },
    cha: { n: 'chana', t: 'tap', leaf: '', col: 0xeedcb0, body: [[0, .03], [.12, .028], [.5, .018], [1, .005]], side: 20, long: .34 },
    raj: { n: 'rajma', t: 'tap', leaf: '', col: 0xf0e0b8, body: [[0, .032], [.12, .03], [.5, .018], [1, .005]], side: 22, long: .4 },
    car: { n: 'carrot', t: 'tap', leaf: '', food: 1, col: 0xffbe66, body: [[0, .1], [.03, .145], [.1, .155], [.4, .115], [.7, .062], [.86, .02], [1, .005]], side: 16, long: .15 },
    rad: { n: 'radish', t: 'tap', leaf: 'rad', food: 1, col: 0xfff2cc, body: [[0, .08], [.03, .105], [.12, .118], [.45, .105], [.68, .064], [.84, .02], [1, .005]], side: 12, long: .16 },
    gra: { n: 'grass', t: 'fib', leaf: 'gra', col: 0xf0e2ba, n0: 38, wide: .5, thick: .012 },
    whe: { n: 'wheat', t: 'fib', leaf: 'whe', col: 0xf2e4bc, n0: 32, wide: .46, thick: .0135 },
    mai: { n: 'maize', t: 'fib', leaf: 'mai', col: 0xf0deae, n0: 26, wide: .52, thick: .019 },
    ric: { n: 'rice', t: 'fib', leaf: 'ric', col: 0xf4ead0, n0: 36, wide: .4, thick: .0125 },
    oni: { n: 'onion', t: 'fib', leaf: '', col: 0xf6f0de, n0: 30, wide: .42, thick: .014, y0: -.3 }
  };
  R.TAP = Object.keys(D).filter(k => D[k].t === 'tap'); R.FIB = Object.keys(D).filter(k => D[k].t === 'fib');
  const at = (L, u) => { let i = 1; while (i < L.length - 1 && L[i][0] < u) i++; const a = L[i - 1], b = L[i], q = K.clamp((u - a[0]) / (b[0] - a[0]), 0, 1); return a[1] + (b[1] - a[1]) * q; };

  /* ---------- the lines of the roots ---------- */
  const LN = {};
  R.lines = kind => LN[kind] || (LN[kind] = (() => {
    const q = D[kind], L = [], sd = kind.charCodeAt(0) + 7 * kind.charCodeAt(1), r = (i, k) => rnd(i + 1, k + sd * .013), hair = (p, i, len, th, k) => { const a = r(i, k) * 6.283, b = p[1]; L.push({ o: 3, p: [p, [p[0] + len * .5 * Math.cos(a), b - len * .22, p[2] + len * .5 * Math.sin(a)], [p[0] + len * .9 * Math.cos(a + .3), b - len * .62, p[2] + len * .9 * Math.sin(a + .3)]], r: [th, th * .45] }); };
    if (q.t === 'tap') {
      const w = q.food ? .012 : .045, main = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [w * Math.sin(u * 5.2 + sd) * Math.min(1, u * 3) + (u > .8 ? w * (u - .8) * 4 : 0), -u, w * .6 * Math.cos(u * 4.1 + sd) * Math.min(1, u * 3)]; }), on = u => { const x = u * 8, i = Math.min(7, Math.floor(x)), f = x - i; return main[i].map((v, j) => v + (main[i + 1][j] - v) * f); };
      L.push({ o: 1, p: main, r: [at(q.body, 0), at(q.body, 1)], body: q.body });
      for (let i = 0; i < q.side; i++) { const u = .09 + .8 * (i + .5 * r(i, 1)) / q.side, a = i * 2.4 + r(i, 2) * .7, len = q.long * (1 - .5 * u) * (.7 + .55 * r(i, 3)), c = Math.cos(a), s = Math.sin(a), p = on(u), th = q.food ? .0085 : .0135 * (1 - .3 * u), P = [p]; for (let k = 1; k < 5; k++) { const f = k / 4; P.push([p[0] + c * len * f + .02 * (r(i, k + 5) - .5) * f, p[1] - len * (.16 * f + .42 * f * f) - .01 * f, p[2] + s * len * f]); } L.push({ o: 2, p: P, r: [th, th * .35] }); if (len > .2) for (const [k, h] of [[2, .3], [3, .26]]) hair(P[k], i * 2 + k, len * h + .03, th * .5, 40); }
    } else {
      const y0 = q.y0 || 0; for (let i = 0; i < q.n0; i++) { const f = Math.sqrt((i + .4) / q.n0), a = i * 2.39996 + .5 * r(i, 1), reach = q.wide * f * (.75 + .4 * r(i, 2)), deep = (1 + y0) * (1 - .42 * f * f) * (.78 + .22 * r(i, 3)), c = Math.cos(a), s = Math.sin(a), P = []; for (let k = 0; k < 7; k++) { const u = k / 6, w = .035 * Math.sin(u * 7 + i) * u; P.push([c * (.028 * f + reach * Math.pow(u, .72)) - s * w, y0 - deep * Math.pow(u, 1.25), s * (.028 * f + reach * Math.pow(u, .72)) + c * w]); } L.push({ o: 2, p: P, r: [q.thick, q.thick * .55] }); if (i % 2) hair(P[3 + i % 3], i, .1, q.thick * .5, 41); }
    }
    return L;
  })());

  /* ---------- thin tapered tubes in one geometry ---------- */
  const V3 = p => new T.Vector3(...p), mat = () => K.once('rsroot', () => new T.MeshStandardMaterial({ vertexColors: true, roughness: .72, envMapIntensity: .4 })), C = new T.Color();
  const tubes = L => { const P = [], N = [], Q = [], I = []; for (const { p, rad, col, n, s, u1 = 1 } of L) { const cv = new T.CatmullRomCurve3(p.map(V3), false, 'catmullrom', .5), fr = cv.computeFrenetFrames(24, false), b0 = P.length / 3; for (let i = 0; i <= n; i++) { const u = i / n * u1, c = cv.getPoint(u), f = Math.min(24, Math.round(u * 24)), A = fr.normals[f], B = fr.binormals[f], r = rad(u); C.setHex(col(u)).convertSRGBToLinear(); for (let j = 0; j < s; j++) { const a = j / s * 6.2832, x = Math.cos(a), y = Math.sin(a), nx = A.x * x + B.x * y, ny = A.y * x + B.y * y, nz = A.z * x + B.z * y; P.push(c.x + nx * r, c.y + ny * r, c.z + nz * r); N.push(nx, ny, nz); Q.push(C.r, C.g, C.b); if (i) { const k = b0 + (i - 1) * s, e = (j + 1) % s; I.push(k + j, k + s + j, k + e, k + e, k + s + j, k + s + e); } } } const cp = cv.getPoint(u1), m = P.length / 3; P.push(cp.x, cp.y, cp.z); const t = cv.getTangent(u1); N.push(t.x, t.y, t.z); Q.push(C.r, C.g, C.b); for (let j = 0; j < s; j++) I.push(b0 + n * s + j, m, b0 + n * s + (j + 1) % s); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(Q, 3)); g.setIndex(I); return g; };
  R.geo = (kind, o = {}) => {
    const q = D[kind], cut = o.cut || 9, th = o.thin || 1, pale = LAB.mix(q.col, 0xfff4d8, .45), L = [];
    for (const l of R.lines(kind)) { if (l.p[0][1] < -cut) continue; let u1 = o.grow === undefined ? 1 : l.o === 1 || q.t === 'fib' && l.o === 2 ? K.clamp(o.grow, .04, 1) : K.clamp((o.grow + l.p[0][1]) * 2.2, 0, 1); if (u1 < .04) continue; const cv = new T.CatmullRomCurve3(l.p.map(V3), false, 'catmullrom', .5); if (o.cut) for (let i = 1; i <= 40; i++) if (cv.getPoint(i / 40).y < -cut) { u1 = Math.min(u1, i / 40); break; }
      const ends = o.grow !== undefined && o.grow < 1; L.push({ p: l.p, u1, n: l.o === 1 ? q.food ? 34 : 26 : l.o === 2 ? 11 : 4, s: l.o === 1 ? q.food ? 22 : 12 : l.o === 2 ? 6 : 4, rad: u => th * (l.body ? at(l.body, u) * (q.food && !o.cut ? 1 + .025 * Math.sin(u * 95) : 1) : l.r[0] + (l.r[1] - l.r[0]) * u) * (ends ? Math.min(1, .3 + (u1 - u) * 5) : 1), col: u => l.o === 1 ? q.food ? LAB.mix(q.col, kind === 'car' ? 0xe89a40 : 0xe2cf9c, .5 * Math.max(0, Math.sin(u * 95)) ** 6) : LAB.mix(q.col, 0x8a5a2a, .25 * (1 - u)) : l.o === 2 && q.t === 'fib' ? LAB.mix(q.col, 0xffffff, .3 * u) : pale }); }
    return tubes(L);
  };
  R.roots = (root, kind, size, o = {}) => { const m = K.mesh(R.geo(kind, o), mat()); m.scale.set(size, size, size * (o.flat || 1)); if (root) root.add(m); return m; };

  /* ---------- above the ground ---------- */
  const css = c => '#' + ('00000' + c.toString(16)).slice(-6), look = k => V.sheet(k, 512, { fill: css(LAB.mix(V.D[k].col, 0xb8ec58, V.D[k].t === 'net' ? .2 : .42)), line: css(LAB.mix(V.D[k].col, 0xeef8b0, V.D[k].t === 'net' ? .55 : .62)) });
  /* Narrow leaf of a grass: a strip with a fold, few triangles. wide: factor for the width */
  const strap = (k, arch, wide, n = 7) => K.once(['rsstrap', k, arch, wide].join(), () => { const q = V.get(k), sh = look(k), P = [], U = [], I = []; for (let i = 0; i <= n; i++) { const e = V.along(q.up, i / n); for (const j of [-1, 0, 1]) { const y = j * e[1]; P.push(e[0], .35 * Math.abs(y) * wide - arch * e[0] * e[0], -y * wide); U.push((e[0] - sh.x0) / sh.w, 1 - (sh.y1 - y) / sh.h); } if (i) for (const j of [0, 1]) { const b = i * 3 + j; I.push(b - 3, b - 2, b, b - 2, b + 1, b); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }), E1 = new T.Euler(), Q1 = new T.Quaternion(), Q2 = new T.Quaternion();
  /* a: direction around the stem, tilt: upwards, roll: turns the upper side to the front, so that one sees the leaf */
  const turnTo = (a, tilt, roll) => { Q1.setFromEuler(E1.set(0, a, tilt, 'XYZ')); Q2.setFromEuler(E1.set(roll * Math.cos(a), 0, 0, 'XYZ')); E1.setFromQuaternion(Q1.multiply(Q2), 'XYZ'); return [E1.x, E1.y, E1.z]; }, band = (b, k, s, p, a, tilt, arch, wide) => b.add(strap(k, arch, wide), leafMat(k), p, turnTo(a, tilt, .35), [s, s, s]);
  const leafMat = k => K.once('rsleaf' + k, () => { const t = new T.CanvasTexture(look(k).c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return new T.MeshStandardMaterial({ map: t, roughness: .66, envMapIntensity: .45, side: T.DoubleSide }); });
  const leaf = (b, k, s, p, a, tilt, o = {}) => b.add(K.once(['rsblade', k, o.arch, o.seg, o.fold].join(), () => V.blade(k, 1, { sheet: look(k), seg: o.seg || 12, arch: o.arch === undefined ? .3 : o.arch, fold: o.fold === undefined ? .22 : o.fold, wave: .6 })), leafMat(k), p, turnTo(a, tilt, o.roll === undefined ? .6 : o.roll), [s, s, s]);
  const dir = (a, r, y) => [r * Math.cos(a), y, -r * Math.sin(a)], stalk = (b, m, p, q, r) => b.add(K.tube([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + .012, (p[2] + q[2]) / 2], q], r, 5, 5), m), S = (r, m = 8, n = 6) => K.once('rsball' + [r, m, n], () => new T.SphereGeometry(r, m, n));
  const TOP = {
    hib(b) { const st = M.satin(0x7a6038), gr = M.satin(0x6a8a3c), red = M.satin(0xe0263a); b.add(K.cyl(.012, .026, .86, 10), st, [0, .43, 0]); for (let i = 0; i < 12; i++) { const a = i * 2.4 + .3, y = .2 + .62 * i / 11, q = dir(a, .1, y + .05); stalk(b, gr, [0, y, 0], q, .006); leaf(b, 'hib', .34 - .1 * i / 11, q, a, .3 - .25 * (i % 3) / 2, { arch: .4 }); } for (const [a, y, s] of [[-1.2, .9, 1], [-2.5, .68, .8]]) { const c = dir(a, .1 * s, y); stalk(b, gr, [0, y - .07, 0], c, .006); for (let i = 0; i < 5; i++) b.add(S(1, 10, 6), red, [c[0] + .055 * s * Math.cos(i * 1.257), c[1] + .055 * s * Math.sin(i * 1.257), c[2] + .02], [0, 0, i * 1.257], [.062 * s, .044 * s, .012]); b.add(K.cyl(.006, .008, .11 * s, 6), M.satin(0xf6d04a), [c[0], c[1], c[2] + .07 * s], [HP, 0, 0]); } },
    man(b) { const st = M.satin(0x6a5030), gr = M.satin(0x7a9a4a); b.add(K.cyl(.015, .027, .66, 10), st, [0, .33, 0]); for (let i = 0; i < 13; i++) { const top = i > 3, a = i * 2.4, y = top ? .6 + .006 * i : .28 + .1 * i, q = dir(a, .05, y + .02); stalk(b, gr, [0, y, 0], q, .006); leaf(b, 'man', top ? .5 : .4, q, a, top ? .95 - .11 * (i - 4) : .3, { arch: .42, fold: .3 }); } },
    mus(b) { const st = M.satin(0x7aa84a), ye = M.satin(0xf8d21e); b.add(K.cyl(.009, .02, .8, 9), st, [0, .4, 0]); for (let i = 0; i < 9; i++) { const a = i * 2.4 + .4, y = .03 + .56 * (i / 8) ** 1.1, s = .5 - .22 * i / 8, q = dir(a, .075, y + .04); stalk(b, st, [0, y, 0], q, .007); leaf(b, 'mus', s, q, a, .6 - .2 * (i % 2), { arch: .55 }); } for (let j = 0; j < 4; j++) { const a = j * 1.9 + .6, e = j ? dir(a, .13, .84 + .03 * j) : [0, .97, 0]; stalk(b, st, [0, .66 + .03 * j, 0], e, .006); for (let i = 0; i < 15; i++) { const w = i * 2.4, r = .062 * Math.sqrt(i / 14); b.add(S(1, 6, 5), ye, [e[0] + r * Math.cos(w), e[1] + .035 - r * .8, e[2] + r * Math.sin(w)], O3, [.021, .016, .021]); } } },
    rad(b) { const st = M.satin(0x9ac06a); for (let i = 0; i < 9; i++) { const a = i * 2.4, t = .75 + .55 * rnd(i, 5), q = dir(a, .1, .1 + .06 * t); stalk(b, st, dir(a, .025, 0), q, .013); leaf(b, 'rad', .78 - .18 * rnd(i, 6), q, a, t, { arch: .45 }); } },
    car(b) { const st = M.satin(0x6a9a3c), fr = [0x4f9a34, 0x5fae3e, 0x448a2e].map(c => K.once('rsfern' + c, () => new T.MeshStandardMaterial({ color: c, roughness: .8, side: T.DoubleSide }))), one = K.once('rsfern', () => { const P = [], tri = (x, y, a, l, w) => P.push(x - w * Math.sin(a), y + w * Math.cos(a), 0, x + w * Math.sin(a), y - w * Math.cos(a), 0, x + l * Math.cos(a), y + l * Math.sin(a), 0); tri(0, 0, 0, 1, .03); for (let i = 1; i < 7; i++) for (const k of [1, -1]) tri(i / 7.5, 0, k * .85, .42 * (1 - i / 9), .06); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; });
      for (let i = 0; i < 10; i++) { const a = i * 2.4, out = .16 + .22 * rnd(i, 3), h = .72 + .26 * rnd(i, 4), P = [0, .3, .65, 1].map(u => dir(a, .02 + out * u * u, h * (u - .12 * u * u))), cv = new T.CatmullRomCurve3(P.map(V3)); b.add(new T.TubeGeometry(cv, 8, .008, 5), st); for (let j = 0; j < 8; j++) { const u = .3 + .1 * j, p = cv.getPoint(Math.min(1, u)), l = .24 * (1.12 - u); for (const k of j === 7 ? [0] : [1, -1]) b.add(one, fr[(i + j) % 3], [p.x, p.y, p.z], [.5 * (rnd(i * 9 + j, 7) - .5), a + k * 1.15, .55], [l, l, l]); } } },
    cha(b) { const st = M.satin(0x7a9a4c), lf = M.satin(0x5a9a44); for (let i = 0; i < 6; i++) { const a = i * 2.4, e = dir(a, .1 + .16 * rnd(i, 2), .62 + .34 * rnd(i, 3)), cv = new T.CatmullRomCurve3([[0, 0, 0], [e[0] * .3, e[1] * .5, e[2] * .3], e].map(V3)); b.add(new T.TubeGeometry(cv, 8, .009, 5), st); for (let j = 0; j < 9; j++) { const p = cv.getPoint(.25 + .09 * j); for (let k = -1; k < 2; k += 2) for (let m = 1; m < 4; m++) b.add(S(1, 6, 4), lf, [p.x + k * m * .028 * Math.cos(j * 1.3), p.y + m * .008, p.z + k * m * .028 * Math.sin(j * 1.3)], [0, j, .3 * k], [.017, .006, .012]); } } },
    raj(b) { const st = M.satin(0x7aa04c); b.add(K.cyl(.011, .02, .8, 9), st, [0, .4, 0]); for (let i = 0; i < 6; i++) { const a = i * 2.4, y = .24 + .11 * i, q = dir(a, .13, y + .08); stalk(b, st, [0, y, 0], q, .007); for (const k of [-1, 0, 1]) leaf(b, 'pee', .24, q, a + k * 1.25, .1, { arch: .4 }); } },
    gra(b) { for (let i = 0; i < 46; i++) { const a = i * 2.4, u = rnd(i, 5); band(b, 'gra', .62 + .42 * rnd(i, 6), dir(a, .06 * rnd(i, 7), 0), a, .9 + .6 * u, [.3, .45, .6][i % 3], .42); } },
    whe(b) { const st = M.satin(0x9ab84e), ea = M.satin(0xd8b24a); for (let i = 0; i < 18; i++) { const a = i * 2.4; band(b, 'whe', .56 + .2 * rnd(i, 6), dir(a, .03, .02 + .2 * (i % 3) / 2), a, 1 + .35 * rnd(i, 5), [.4, .55, .7][i % 3], .6); } for (let i = 0; i < 6; i++) { const a = i * 2.4 + .7, h = .74 + .1 * rnd(i, 3), e = dir(a, .06 + .1 * rnd(i, 4), h); b.add(K.tube([dir(a, .02, 0), dir(a, .04, h * .5), e], .008, 6, 5), st); const t = [e[0] * .5, .2, e[2] * .5]; for (let j = 0; j < 14; j++) { const u = j / 13, w = j * 2.4; b.add(S(1, 6, 5), ea, [e[0] + t[0] * u + .013 * Math.cos(w), e[1] + t[1] * u, e[2] + t[2] * u + .013 * Math.sin(w)], O3, [.012, .02, .012]); if (j > 4 && j % 2) b.add(K.cyl(.0008, .0016, .1, 3), ea, [e[0] + t[0] * u + .03 * Math.cos(w), e[1] + t[1] * u + .05, e[2] + t[2] * u + .03 * Math.sin(w)], [.3 * Math.sin(w), 0, -.3 * Math.cos(w)]); } } },
    ric(b) { const st = M.satin(0x9aba4e), ea = M.satin(0xe0b848); for (let i = 0; i < 34; i++) { const a = i * 2.4; band(b, 'ric', .7 + .3 * rnd(i, 6), dir(a, .05 * rnd(i, 7), 0), a, 1.1 + .36 * rnd(i, 5), [.2, .32, .45][i % 3], .6); } for (let i = 0; i < 6; i++) { const a = i * 2.4 + .4, cv = new T.CatmullRomCurve3([dir(a, .02, 0), dir(a, .05, .55), dir(a, .13, .86), dir(a, .27, .84), dir(a, .36, .66)].map(V3)); b.add(new T.TubeGeometry(cv, 14, .006, 5), st); for (let j = 0; j < 20; j++) { const p = cv.getPoint(.66 + .017 * j), w = j * 2.4; b.add(S(1, 6, 4), ea, [p.x + .016 * Math.cos(w), p.y - .008, p.z + .016 * Math.sin(w)], O3, [.011, .017, .011]); } } },
    mai(b) { const st = M.satin(0x7aa848), ta = M.satin(0xd8b860), hu = M.satin(0x9ac45a), si = M.satin(0xc8823a); b.add(K.cyl(.017, .033, .86, 12), st, [0, .43, 0]); for (let i = 1; i < 6; i++) b.add(new T.TorusGeometry(.028, .006, 5, 14).rotateX(HP), st, [0, .14 * i, 0]); for (let i = 0; i < 9; i++) { const a = i * Math.PI + .7 * (rnd(i, 3) - .5); leaf(b, 'mai', .64 - .12 * Math.abs(i - 4) / 4, dir(a, .02, .1 + .68 * i / 8), a, .95, { arch: .85, seg: 14 }); } b.add(S(1, 12, 9), hu, [.06, .46, .02], [0, 0, -.35], [.04, .11, .04]).add(S(1, 8, 6), si, [.1, .57, .02], [0, 0, -.35], [.02, .03, .02]); for (let i = 0; i < 7; i++) { const a = i * 2.4, e = i ? .07 : 0; b.add(K.tube([[0, .84, 0], dir(a, e * .5, .93), dir(a, e, 1)], .008, 4, 5), ta); } },
    oni(b) { const gr = [0x4f9a4a, 0x5caa50].map(c => M.satin(c)), pk = M.satin(0xb0386a), lt = M.satin(0xe6b0c4); b.add(K.lathe([[0, -.29], [.05, -.285], [.12, -.24], [.15, -.17], [.135, -.09], [.08, -.02], [.045, .05], [.04, .1]], 26), pk); for (let i = 0; i < 9; i++) { const a = i * .698; b.add(K.tube([[.045 * Math.cos(a), .06, .045 * Math.sin(a)], [.137 * Math.cos(a), -.09, .137 * Math.sin(a)], [.151 * Math.cos(a), -.17, .151 * Math.sin(a)], [.06 * Math.cos(a), -.28, .06 * Math.sin(a)]], .0028, 12, 4), lt); } for (let i = 0; i < 7; i++) { const a = i * 2.4, h = .7 + .3 * rnd(i, 3), o = .08 + .16 * rnd(i, 4), P = [dir(a, .012, .06), dir(a, .03 + o * .3, h * .5), dir(a, .03 + o, h)]; b.add(K.once('rsoni' + i, () => tubes([{ p: P, n: 10, s: 8, rad: u => .021 * (1 - u) ** .6 + .003, col: () => 0xffffff }])), gr[i % 2]); } }
  };
  const TC = {}; R.top = (root, kind, size = 1) => { if (!TC[kind]) { const b = new K.Batch(), g = new T.Group(); TOP[kind](b); b.build(g); TC[kind] = g; } const g = TC[kind].clone(); g.scale.setScalar(size); if (root) root.add(g); return g; };

  /* ---------- soil ---------- */
  const lump = () => K.once('rslump', () => { const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position, m = {}; for (let i = 0; i < p.count; i++) { const k = [0, 1, 2].map(j => p.array[i * 3 + j].toFixed(2)).join(), f = m[k] || (m[k] = .78 + .4 * rnd(Object.keys(m).length, 5)); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); } g.computeVertexNormals(); return g; });
  R.lump = lump; R.soilMat = c => K.once('rssoil' + c, () => new T.MeshStandardMaterial({ color: c, roughness: 1, envMapIntensity: .15, flatShading: true }));
  R.clods = (root, kind, size, n = 90) => {
    const m = new T.InstancedMesh(lump(), new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, envMapIntensity: .15, flatShading: true }), n), o = new T.Object3D(), Q = [], L = R.lines(kind).filter(l => l.o < 3), y0 = D[kind].y0 || 0; for (let i = 0; i < n; i++) { const l = L[i % 3 ? Math.floor(rnd(i, 2) * L.length) : 0], u = .04 + .8 * rnd(i, 3), k = Math.min(l.p.length - 2, Math.floor(u * (l.p.length - 1))), f = u * (l.p.length - 1) - k, p = l.p[k].map((v, j) => v + (l.p[k + 1][j] - v) * f); Q.push([p, .075 + .075 * rnd(i, 4), i % 2 ? rnd(i, 6) : .3 + .7 * rnd(i, 6)]); m.setColorAt(i, C.setHex([0x6a4426, 0x5c3a20, 0x774e2c][i % 3])); }
    m.frustumCulled = false; m.castShadow = true; m.scale.setScalar(size); if (root) root.add(m); let was = -1; m.put = u => { u = Math.round(u * 100) / 100; m.visible = u > .01; if (u === was) return; was = u; let j = 0; Q.forEach(([p, r, t], i) => { const k = K.clamp((u * 1.15 - t * .95) * 6, 0, 1); if (k < .02) return; o.position.set(p[0], p[1], p[2]); o.scale.setScalar(r * k); o.rotation.set(i, i * 2, 0); o.updateMatrix(); m.setMatrixAt(j++, o.matrix); }); m.count = j; m.instanceMatrix.needsUpdate = true; }; m.y0 = y0; m.put(0); return m;
  };
  R.plant = (root, kind, o = {}) => {
    const g = new T.Group(), rs = o.root || .24; g.top = R.top(g, kind, o.top || .3);
    g.roots = R.roots(g, kind, rs, o); g.soil = R.clods(g, kind, rs, o.n); g.torn = on => { if (on && !g.stub) { g.stub = R.roots(g, kind, rs, Object.assign({}, o, { cut: .24 - (D[kind].y0 || 0) })); } g.roots.visible = !on; if (g.stub) g.stub.visible = !!on; g.isTorn = !!on; }; g.dirt = u => g.soil.put(g.isTorn ? 0 : u); if (root) root.add(g); return g;
  };
  /* Colour of soil at a depth of u metres of the picture */
  const soilTex = () => K.once('rswall', () => K.canvasTex(1024, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#3a2414'); g.addColorStop(.12, '#4a2f1a'); g.addColorStop(.55, '#5a3a22'); g.addColorStop(1, '#6a4829'); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = i % 2 ? 'rgba(20,10,4,.22)' : 'rgba(190,140,90,.13)'; const s = 2 + 5 * rnd(i, 3); c.beginPath(); c.arc(rnd(i, 1) * w, rnd(i, 2) * h, s / 1.4, 0, 7); c.fill(); } for (let i = 0; i < 46; i++) { const x = rnd(i, 4) * w, y = h * (.25 + .75 * rnd(i, 5)), r = 5 + 9 * rnd(i, 6); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(x + 2, y + 3, r, r * .7, i, 0, 7); c.fill(); c.fillStyle = ['#8a7a66', '#7a6a58', '#988a74'][i % 3]; c.beginPath(); c.ellipse(x, y, r, r * .7, i, 0, 7); c.fill(); } }));
  R.wallMat = () => K.once('rswallm', () => new T.MeshStandardMaterial({ map: soilTex(), roughness: 1, envMapIntensity: .15 }));
  R.wall = (root, w, h, d, [x, y, z]) => { const g = new T.Group(), f = K.mesh(new T.PlaneGeometry(w, h), R.wallMat(), [0, -h / 2, d / 2 + .0005]); g.add(K.mesh(K.box(w, h, d), R.soilMat(0x4a2f1a), [0, -h / 2, 0]), f); g.front = f; g.position.set(x, y, z); if (root) root.add(g); return g; };
  /* Crumbs of loose soil. put([[x, y, z, size, turn]]) */
  R.crumbs = (root, n, c = 0x6a4426) => { const m = new T.InstancedMesh(lump(), R.soilMat(c), n), o = new T.Object3D(); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; m.count = 0; root.add(m); m.put = L => { const k = Math.min(n, L.length); for (let i = 0; i < k; i++) { o.position.set(L[i][0], L[i][1], L[i][2]); o.scale.setScalar(Math.max(.0001, L[i][3])); o.rotation.set(L[i][4] || i, i * 1.7, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.count = k; m.instanceMatrix.needsUpdate = true; }; return m; };

  /* ---------- places ---------- */
  const std = (c, o) => K.once('rsstd' + c + (o ? JSON.stringify(o) : ''), () => new T.MeshStandardMaterial(Object.assign({ color: c, roughness: .92, envMapIntensity: .3 }, o)));
  const open = (span, fogC) => {
    const S0 = LAB.engine.stage(span), root = S0.root, g = new T.Group(); root.add(g); S0.scene.fog = new T.Fog(fogC, 8, 46); S0.scene.background = new T.Color(fogC); S0.scene.traverse(e => { if (e.isHemisphereLight) { e.color.setHex(0xd2e8ff); e.groundColor.setHex(0x7a7050); e.intensity = .6; } if (e.isDirectionalLight) { if (e.castShadow) { e.color.setHex(0xfff2d8); e.intensity = 1.35; } else e.intensity = .17; } });
    const t = K.canvasTex(512, 256, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#2f86dc'); q.addColorStop(.5, '#c4e4f6'); q.addColorStop(1, '#c4e4f6'); c.fillStyle = q; c.fillRect(0, 0, w, h); for (let i = 0; i < 80; i++) { const x = rnd(i, 1) * w, y = h * (.33 + .12 * rnd(i, 2)), r = 6 + 13 * rnd(i, 3), p = c.createRadialGradient(x, y, 0, x, y, r); p.addColorStop(0, 'rgba(255,255,255,.42)'); p.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = p; c.fillRect(x - r, y - r, 2 * r, 2 * r); } }), d = new T.Mesh(new T.SphereGeometry(60, 32, 20), new T.MeshBasicMaterial({ map: t, side: T.BackSide, fog: false, depthWrite: false })); d.renderOrder = -10; root.add(d);
    return { scene: S0.scene, root, s0: { root }, g, b: new K.Batch(), S: S0, dome: d.material };
  };
  const trees = (root, n, z0, dz, y = -.02) => { const L = []; for (let i = 0; i < n; i++) L.push([(rnd(i, 4) - .5) * 30, y, z0 - dz * rnd(i, 5), .5 + .5 * rnd(i, 6), i]); LAB.wood(root, 'leaf', L); root.children.slice(-2).forEach(e => { e.castShadow = false; }); };
  const hut = (b, x, z, y = 0, k = 1) => b.add(K.box(1.5 * k, .8 * k, k), std(0xd89a68), [x, y + .4 * k, z]).add(new T.CylinderGeometry(.001, 1.2 * k, .6 * k, 4).rotateY(Math.PI / 4), std(0x9a7434, { flatShading: true }), [x, y + 1.08 * k, z]).add(K.box(.3 * k, .52 * k, .02), std(0x5a3a24), [x + .25 * k, y + .26 * k, z + .5 * k + .01]);
  const PL = {
    rsfield(span) {
      const B = open(span, 0xc4e0f0), { root, b } = B; root.add(LAB.land(-16, 16, -20, 4, 80, 50, () => -.006, (x, z) => { const n = LAB.noise.fbm(x * 1.7, z * 1.7); return z < -7 ? n > .5 ? 0x6a9c3c : 0x5c8c34 : n > .5 ? 0x9a6a40 : n > .42 ? 0x8e6038 : 0x845832; }));
      const L = [], o = new T.Object3D(), G = new T.IcosahedronGeometry(.13, 0).scale(1, .8, 1); for (let r = 0; r < 7; r++) for (let i = 0; i < 46; i++) L.push([(i - 23) * .27 * (1 + r * .07) + .06 * rnd(i + r * 50, 1), -1.5 - r * .62, .8 + .4 * rnd(i + r * 50, 3), i + r]); const I = new T.InstancedMesh(G, std(0xffffff, { flatShading: true }), L.length); L.forEach(([x, z, s, a], i) => { o.position.set(x, .06, z); o.scale.setScalar(s); o.rotation.y = a; o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, C.setHex([0x4f8f34, 0x5c9c3a, 0x447f2c][i % 3])); }); I.frustumCulled = false; I.receiveShadow = true; root.add(I); hut(b, -3.6, -7.6); trees(root, 60, -8.6, 5); return B;
    },
    rshill(span) {
      const B = open(span, 0xc0dff0), { root, b } = B, H = (x, z) => z > -1.6 ? -.008 : -.008 + Math.min(1, (-1.6 - z) / 5) * (2.6 * LAB.noise.fbm(x * .22 + 3, z * .22, 3) - .35) * (1 + Math.max(0, x) * .1);
      root.add(LAB.land(-18, 18, -22, 4, 90, 64, H, (x, z, y, s) => { const n = LAB.noise.fbm(x * 1.6, z * 1.6); return s > .75 ? 0x8a6a42 : n > .5 ? 0x6aa443 : n > .42 ? 0x5c9639 : 0x4f8832; })); const L = []; for (let i = 0; i < 70; i++) { const x = (rnd(i, 4) - .5) * 26, z = -4.5 - 9 * rnd(i, 5); L.push([x, H(x, z) - .02, z, .4 + .4 * rnd(i, 6), i]); } LAB.wood(root, 'leaf', L); root.children.slice(-2).forEach(e => { e.castShadow = false; }); hut(b, -1.05, -1.45, -.01, .42); const N = []; for (let i = 0; i < 16; i++) { const x = -.45 + i * .16 + .1 * rnd(i, 8), z = -1.05 - 1.1 * rnd(i, 9); N.push([x, H(x, z) - .01, z, .26 + .22 * rnd(i, 10), i]); } LAB.wood(root, 'leaf', N); return B;
    }
  }, old = LAB.where; LAB.where = (name, span, ...a) => PL[name] ? (LAB.bright = true, PL[name](span)) : old(name, span, ...a);
})();

/* ===== models/seeds that open, and seeds that sprout ===== */
/* Made for lab 30205. Load it with uses: [..., 'vein', 'seeds'].
   SEED UNITS: the seed lies on its flat side, half its length is about 1, x to the right, z to the viewer, y = 0 is the plane between the two halves. Multiply by the size you want.
   LAB.sd.D[kind] = { n: name, t: 'di' (two seed leaves) | 'mo' (one), coat, inn: colours ... }: cha chana, raj rajma, pea, mus mustard | mai maize, whe wheat, ric rice
   LAB.sd.hgt(kind, x, z) → height of the seed above the plane y = 0
   LAB.sd.dome(kind, k, grow) → curved half, k = 1 upper, -1 lower · LAB.sd.face(kind) → flat inner side · LAB.sd.body(root, kind, size) → whole closed seed with its coat
   LAB.sd.open(root, kind) → seed that can be used: put({ peel: 0..1, fold: 0..1, dry: 0..1, away: 0..1 })
   LAB.sd.pair(root, kind, size) → both halves side by side, as they lie after opening
   LAB.sd.cut(root, kind, size) → a grain that is cut lengthwise: food store, one thin seed leaf, baby plant. .at.store / .leaf / .baby = points in seed units
   LAB.sd.rope(root, material, n, s) → bending tube, put(points, u => radius)
   LAB.sd.sprout(root, kind) → young plant from the seed, soil surface at y = 0, put(day 0..10); parts() = [{ k: 'seed' | 'low' | 'top', ok: true for the seed leaves, p: [x, y, z], r: size }], cutaway(on) opens the grain */
(function () {
  const K = LAB.kit, M = K.mat, T = THREE, HP = Math.PI / 2, rnd = LAB.rnd, V = LAB.vein, S = LAB.sd = {}, C = {}, once = (k, f) => C[k] || (C[k] = f());
  const D = S.D = {
    cha: { n: 'chana', t: 'di', coat: 0x9a5a2c, dry: 0x7a4220, inn: 0xf2cf72, H: .8, out: a => { const r = .92 + .3 * Math.exp(-((a / .3) ** 2)) - .03 * Math.cos(2 * a); return [r * Math.cos(a), r * Math.sin(a) * .95]; }, baby: [.93, .5], turn: 0 },
    raj: { n: 'rajma', t: 'di', coat: 0x8a2024, dry: 0x6a1418, inn: 0xe8cc92, H: .44, out: a => [.55 * Math.cos(a) + .4 * Math.sin(a) ** 2 - .18, 1.06 * Math.sin(a)], baby: [.3, .3], c: -.12 },
    pea: { n: 'pea', t: 'di', coat: 0x9cc454, dry: 0x86a04a, inn: 0xc4dc74, H: .86, out: a => [.9 * Math.cos(a), .9 * Math.sin(a)], baby: [.8, .42] },
    mus: { n: 'mustard', t: 'di', coat: 0x4a2a14, dry: 0x3a2010, inn: 0xe8d060, H: .86, out: a => [.9 * Math.cos(a), .9 * Math.sin(a)], baby: [.8, .42] },
    mai: { n: 'maize', t: 'mo', coat: 0xf0b428, dry: 0xd89a20, inn: 0xf8d878, H: .36, pts: [[-1, 0], [-.97, .16], [-.8, .27], [-.45, .43], [0, .6], [.36, .66], [.62, .67], [.8, .54], [.88, .3], [.87, 0]] },
    whe: { n: 'wheat', t: 'mo', coat: 0xc88a40, dry: 0xb47830, inn: 0xecd8ae, H: .43, pts: [[-1, 0], [-.94, .16], [-.72, .34], [-.3, .47], [.15, .47], [.6, .36], [.88, .19], [.98, 0]], groove: 1 },
    ric: { n: 'rice', t: 'mo', coat: 0xd0a868, dry: 0xc09a58, inn: 0xeee2c4, H: .3, pts: [[-1, 0], [-.92, .13], [-.66, .27], [-.2, .35], [.25, .34], [.68, .25], [.92, .12], [1, 0]] }
  };
  S.DI = ['cha', 'raj', 'pea', 'mus']; S.MO = ['mai', 'whe', 'ric'];
  /* outline: list of points around the seed; far(k, angle) = distance of the edge from the middle */
  const N = 56, ring = S.ring = k => once('ring' + k, () => { const q = D[k]; if (q.out) return Array.from({ length: N }, (_, i) => q.out((i / N * 2 - 1) * Math.PI)); const up = V.curve(q.pts, 6), all = [...up, ...up.slice(1, -1).reverse().map(p => [p[0], -p[1]])]; return Array.from({ length: N }, (_, i) => { let l = i / N * all.length; const a = all[Math.floor(l)], b = all[(Math.floor(l) + 1) % all.length], f = l % 1; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }); });
  const mid = k => D[k].c || 0, far = (k, a) => { const T0 = once('far' + k, () => { const R = ring(k), c = mid(k), L = new Float32Array(181); for (let i = 0; i <= 180; i++) { const w = (i / 90 - 1) * Math.PI, dx = Math.cos(w), dz = Math.sin(w); let m = .01; for (let j = 0; j < N; j++) { const p = R[j], q = R[(j + 1) % N], ex = q[0] - p[0], ez = q[1] - p[1], dt = dx * ez - dz * ex; if (Math.abs(dt) < 1e-9) continue; const px = p[0] - c, pz = p[1], t = (px * ez - pz * ex) / dt, u = (px * dz - pz * dx) / dt; if (t > 0 && u >= -.001 && u <= 1.001) m = Math.max(m, t); } L[i] = m; } return L; }), x = (a / Math.PI + 1) * 90, i = Math.max(0, Math.min(179, Math.floor(x))); return T0[i] + (T0[i + 1] - T0[i]) * (x - i); };
  const rise = (k, u, z = 1) => u >= 1 ? 0 : D[k].H * Math.sqrt(1 - Math.pow(u, 2.3)) * (D[k].groove ? 1 - .5 * Math.exp(-((z / .055) ** 2)) : 1);
  S.hgt = (k, x, z) => { const dx = x - mid(k), u = Math.hypot(dx, z) / far(k, Math.atan2(z, dx)); return rise(k, u, z); };
  const grid = (k, sg, grow, NR = 14) => { const R = ring(k), c = mid(k), P = [], I = []; for (let j = 0; j <= NR; j++) { const u = Math.sin(j / NR * HP); for (let i = 0; i <= N; i++) { const p = R[i % N], z = p[1] * u; P.push((c + (p[0] - c) * u) * grow, sg * rise(k, u, z) * grow, z * grow); if (i && j) { const b = j * (N + 1) + i, a = b - N - 1; if (sg > 0) I.push(a - 1, a, b - 1, a, b, b - 1); else I.push(a - 1, b - 1, a, a, b - 1, b); } } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); return g; };
  /* one normal for the first and the last column, so that no seam is seen */
  const smooth = g => { g.computeVertexNormals(); const n = g.attributes.normal; for (let j = 0; j < n.count; j += N + 1) { const v = [0, 1, 2].map(q => n.array[j * 3 + q] + n.array[(j + N) * 3 + q]), l = Math.hypot(...v) || 1; n.setXYZ(j, v[0] / l, v[1] / l, v[2] / l); n.setXYZ(j + N, v[0] / l, v[1] / l, v[2] / l); } return g; };
  S.dome = (k, sg = 1, grow = 1) => once(['dome', k, sg, grow].join(), () => smooth(grid(k, sg, grow)));
  S.face = k => once('face' + k, () => { const R = ring(k), c = mid(k), P = [c, 0, 0], Q = [0, 1, 0], I = []; for (let i = 0; i <= N; i++) { P.push(...[R[i % N][0], 0, R[i % N][1]]); Q.push(0, 1, 0); if (i) I.push(0, i + 1, i); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); g.setIndex(I); return g; });
  const two = c => once('two' + c, () => new T.MeshStandardMaterial({ color: c, roughness: .62, envMapIntensity: .4, side: T.DoubleSide }));
  /* marks on the outside: the pale spot of rajma, the pale patch and tip of maize */
  const marks = (g, k) => { const m = (geo, c, p, r, s) => { const q = K.mesh(geo, two(c), p, r, false); if (s) q.scale.set(...s); g.add(q); }, b = once('ball', () => new T.SphereGeometry(1, 20, 12)); if (k === 'raj') m(b, 0xf6ecd8, [.36, 0, 0], [0, 0, 0], [.035, .09, .17]); if (k === 'mai') { m(b, 0xf8ecc0, [-.4, .27, 0], [0, 0, .12], [.44, .085, .2]); m(b, 0xe0c890, [-.97, 0, 0], [0, 0, 0], [.09, .13, .15]); } if (k === 'whe') { m(b, 0xe2b878, [-.76, .2, 0], [0, 0, .5], [.17, .06, .17]); for (let i = 0; i < 9; i++) m(once('hair', () => new T.CylinderGeometry(.004, .008, .16, 4).rotateZ(-HP)), 0xe8d0a0, [1.02, .02 * (i % 3 - 1), (i - 4) * .025], [0, -(i - 4) * .1, .15 * (i % 3 - 1)]); } if (k === 'ric') m(b, 0xf2e2b8, [-.8, .06, .12], [0, .3, .3], [.13, .07, .09]); };
  S.body = (root, k, size = 1, dry) => { const g = new T.Group(), m = two(dry ? D[k].dry : D[k].coat); g.add(K.mesh(S.dome(k, 1), m), K.mesh(S.dome(k, -1), m)); marks(g, k); g.scale.setScalar(size); if (root) root.add(g); return g; };
  /* the baby plant between the two halves: a small root and two tiny leaves */
  const baby = (root, k) => { const [x, l] = D[k].baby, g = new T.Group(), m = two(0x8cb83c), b = once('ball', () => new T.SphereGeometry(1, 20, 12)), add = (p, r, s, c) => { const q = K.mesh(b, c || m, p, r); q.scale.set(...s); g.add(q); }; add([x - l * .28, .03, l * .1], [0, .35, 0], [l * .42, .055, .07], two(0xf0f0c0)); add([x - l * .78, .035, l * .34], [0, .9, 0], [l * .28, .04, .065]); add([x - l * .86, .035, l * .06], [0, -.1, 0], [l * .28, .04, .065]); root.add(g); return g; };
  const half = (root, k, sg) => { const g = new T.Group(), m = two(LAB.mix(D[k].inn, 0xc89838, .16)); g.add(K.mesh(S.dome(k, sg, .97), m), K.mesh(S.face(k), two(D[k].inn), [0, 0, 0], sg > 0 ? [Math.PI, 0, 0] : [0, 0, 0])); g.children[1].scale.setScalar(.97); if (sg > 0) g.children[1].scale.z = .97; const e = K.mesh(once('edge' + k, () => { const c = new T.CatmullRomCurve3(ring(k).filter((_, i) => i % 2 === 0).map(p => new T.Vector3(p[0] * .8 + mid(k) * .2, 0, p[1] * .8)), true); return new T.TubeGeometry(c, 60, .009, 5, true); }), two(LAB.mix(D[k].inn, 0x9a7020, .4)), [0, 0, 0], null, false); g.add(e); if (sg < 0) g.add(K.mesh(once('seam' + k, () => new T.TubeGeometry(new T.CatmullRomCurve3(ring(k).filter((_, i) => i % 2 === 0).map(p => new T.Vector3((p[0] - mid(k)) * .972 + mid(k), 0, p[1] * .972)), true), 70, .013, 5, true)), two(LAB.mix(D[k].inn, 0x6a4a10, .62)), null, null, false)); root.add(g); return g; };
  /* where the upper half turns over: the right edge at z = 0 */
  S.edge = k => mid(k) + far(k, 0);
  S.open = (root, k) => {
    const g = new T.Group(), q = D[k], di = q.t === 'di', xh = S.edge(k) + .03, low = new T.Group(), hinge = new T.Group(), skin = new T.Group(); root.add(g); g.add(low, hinge, skin); hinge.position.x = xh; let cm = null, geo = null, base = null, was = '';
    if (di) {
      half(low, k, -1); baby(low, k); const up = half(hinge, k, 1); up.position.x = -xh;
      cm = new T.MeshStandardMaterial({ color: q.coat, roughness: .55, envMapIntensity: .5, side: T.DoubleSide }); geo = grid(k, 1, 1.03, 20); base = geo.attributes.position.array.slice(); smooth(geo); const top = K.mesh(geo, cm); top.frustumCulled = false; skin.add(top); g.shell = K.mesh(S.dome(k, -1, 1.03), cm); skin.add(g.shell); marks(skin, k); g.marks = skin.children.slice(2);
    } else { const b = S.body(low, k); cm = new T.MeshStandardMaterial({ color: q.coat, roughness: .5, envMapIntensity: .5, side: T.DoubleSide }); b.children[0].material = b.children[1].material = cm; }
    const c1 = new T.Color(q.coat), c0 = new T.Color(q.dry);
    /* The front runs from left to right. The skin behind it rolls up like a carpet. */
    const curl = u => { const P = geo.attributes.position, x0 = mid(k) - far(k, Math.PI) * 1.05, x1 = S.edge(k) * 1.0 + .1, xf = x0 + (x1 - x0) * u, r0 = .17; for (let i = 0; i < P.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2], d = xf - x; if (u <= 0 || d <= 0) { P.setXYZ(i, x, y, z); continue; } const lay = .0035, a = (r0 - Math.sqrt(Math.max(1e-4, r0 * r0 - 2 * lay * d))) / lay, rr = r0 - lay * a, yb = S.hgt(k, Math.min(xf, x1 - .1), z) * 1.03; P.setXYZ(i, xf - rr * Math.sin(a), yb + r0 - rr * Math.cos(a), z * (1 - .12 * u)); } P.needsUpdate = true; smooth(geo); };
    g.put = o => {
      const key = [o.peel || 0, o.fold || 0, o.dry || 0, o.away || 0, o.tilt || 0].map(v => v.toFixed(3)).join(); if (key === was) return; was = key; cm.color.copy(c1).lerp(c0, o.dry || 0);
      if (di) { curl(o.peel || 0); const w = o.away || 0; skin.position.set(-.8 * w, -(q.H - .12) * w * (w > .99 ? 1 : w), 1.4 * w); skin.scale.setScalar(1 - .25 * w); skin.rotation.y = -.5 * w; g.shell.visible = (o.peel || 0) < .97; g.marks.forEach(m => { m.visible = (o.peel || 0) < .9; }); hinge.rotation.z = -Math.PI * (o.fold || 0); hinge.visible = low.visible = true; }
      g.tilt = o.tilt || 0; low.rotation.z = -g.tilt; low.position.set(di ? 0 : (1 - Math.cos(g.tilt)) * xh, di ? 0 : Math.sin(g.tilt) * xh, 0);
    };
    g.put({}); return g;
  };
  S.pair = (root, k, size = 1) => { const g = new T.Group(), xh = S.edge(k) + .03, a = new T.Group(), b = new T.Group(); half(a, k, -1); baby(a, k); const u = half(b, k, 1); u.rotation.z = -Math.PI; a.position.x = -xh; b.position.x = xh; g.add(a, b); g.scale.setScalar(size); if (root) root.add(g); return g; };

  /* ---------- a grain, cut lengthwise ---------- */
  const PXC = 512, U = 2.3, X = x => (x / U + .5) * PXC, CUT = { mai: { l: [[-.93, .1], [-.7, .27], [-.3, .3], [.12, .2], [.24, .02], [.02, -.1], [-.4, -.12], [-.8, -.12]], b: [[-.62, .06], [-.3, .09], [-.05, .05]] }, whe: { l: [[-.96, .02], [-.86, .16], [-.66, .24], [-.5, .16], [-.46, -.02], [-.56, -.2], [-.74, -.2], [-.9, -.12]], b: [[-.85, -.02], [-.72, .02], [-.6, .03]] }, ric: { l: [[-.96, .02], [-.88, .1], [-.7, .18], [-.54, .13], [-.5, 0], [-.6, -.14], [-.76, -.14], [-.9, -.09]], b: [[-.86, 0], [-.74, .02], [-.63, .02]] } };
  const css = c => '#' + ('00000' + c.toString(16)).slice(-6);
  S.cutMap = k => once('cut' + k, () => K.canvasTex(PXC, PXC, (c, w, h) => { const line = (L, close) => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(X(p[0]), X(p[1])) : c.moveTo(X(p[0]), X(p[1]))); if (close) c.closePath(); }, q = CUT[k], soft = L => V.curve([...L, L[0]], 8); c.clearRect(0, 0, w, h); c.lineJoin = c.lineCap = 'round'; line(ring(k), 1); c.fillStyle = css(D[k].inn); c.fill(); c.save(); c.clip(); for (let i = 0; i < 260; i++) { c.fillStyle = 'rgba(200,140,40,.16)'; c.beginPath(); c.arc(w * rnd(i, 1), h * rnd(i, 2), 3 + 5 * rnd(i, 3), 0, 7); c.fill(); } line(soft(q.l), 1); c.fillStyle = '#e0408c'; c.fill(); c.strokeStyle = '#8a1450'; c.lineWidth = 4; c.stroke(); line(soft(q.l.map(p => { const m = q.b[1]; return [m[0] + (p[0] - m[0]) * .66, m[1] + (p[1] - m[1]) * .62]; })), 1); c.fillStyle = '#fbf4d8'; c.fill(); c.restore(); c.strokeStyle = css(LAB.mix(D[k].coat, 0x5a3008, .35)); c.lineWidth = 11; line(ring(k), 1); c.stroke(); line(V.curve(q.b, 8)); c.strokeStyle = '#3f8a28'; c.lineWidth = k === 'mai' ? 26 : 17; c.stroke(); }));
  S.cut = (root, k, size = 1) => { const g = new T.Group(), m = K.once('sdcut' + k, () => new T.MeshStandardMaterial({ map: S.cutMap(k), color: 0xe0e0e0, transparent: true, alphaTest: .5, roughness: .8, envMapIntensity: .25 })); g.add(K.mesh(S.dome(k, -1), two(D[k].coat)), K.mesh(new T.PlaneGeometry(U, U).rotateX(-HP), m, [0, .012, 0], null, false)); const q = CUT[k], a = q.l[Math.min(4, q.l.length - 1)]; g.at = { store: [k === 'mai' ? .66 : .5, .02, k === 'mai' ? -.2 : -.08], leaf: k === 'mai' ? [-.42, .02, -.12] : [-.72, .02, -.17], baby: [q.b[1][0], .02, q.b[1][1]] }; g.scale.setScalar(size); if (root) root.add(g); return g; };

  /* ---------- a tube that bends without new geometry (points mostly in the plane of the picture) ---------- */
  S.rope = (root, mat, n = 16, s = 7) => {
    const g = new T.BufferGeometry(), P = new Float32Array((n + 1) * (s + 1) * 3), Q = new Float32Array(P.length), I = []; for (let i = 1; i <= n; i++) for (let j = 1; j <= s; j++) { const b = i * (s + 1) + j, a = b - s - 1; I.push(a - 1, a, b - 1, a, b, b - 1); } g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(Q, 3)); g.setIndex(I); const m = K.mesh(g, mat); m.frustumCulled = false; root.add(m);
    m.put = (L, rad) => { const cv = new T.CatmullRomCurve3(L.map(p => new T.Vector3(p[0], p[1], p[2] || 0)), false, 'catmullrom', .5), c = new T.Vector3(), t = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), z = new T.Vector3(0, 0, 1); for (let i = 0; i <= n; i++) { const u = i / n, r = rad(u); cv.getPoint(u, c); cv.getTangent(u, t); a.crossVectors(t, z).normalize(); b.crossVectors(t, a).normalize(); for (let j = 0; j <= s; j++) { const w = j / s * 6.2832, x = Math.cos(w), y = Math.sin(w), k = (i * (s + 1) + j) * 3; for (const [e, f] of [[0, 'x'], [1, 'y'], [2, 'z']]) { const d = a[f] * x + b[f] * y; Q[k + e] = d; P[k + e] = c[f] + d * r; } } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; return cv; };
    return m;
  };

  /* ---------- young plants, day 0 to 10 ---------- */
  const E = LAB.ease, heart = () => once('heart', () => { const s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.12, .12, .55, .3, .52, .72); s.bezierCurveTo(.5, 1.02, .16, 1.06, 0, .8); s.bezierCurveTo(-.16, 1.06, -.5, 1.02, -.52, .72); s.bezierCurveTo(-.55, .3, -.12, .12, 0, 0); return new T.ExtrudeGeometry(s, { depth: .07, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 14 }).translate(0, 0, -.035); });
  const UP = { raj: { late: 0, H: .13, d: .075, sz: .05, stem: 0xc4d890, leaf: 'pee', L: .12, tilt: .35 }, mus: { late: -.8, H: .13, d: .05, sz: .062, stem: 0xc8dc94, leaf: 'mus', L: .1, tilt: .6 } };
  S.sprout = (root, k) => {
    const g = new T.Group(), rootM = M.satin(0xf6ecd0), RP = []; root.add(g); const rope = (m, n, s) => S.rope(g, m, n, s), q = D[k], d = k === 'mai' ? .085 : k === 'pea' ? .085 : UP[k].d;
    /* roots: one main root with side roots, or a bunch */
    const bunch = q.t === 'mo'; RP.push(rope(rootM, 18, 7)); for (let i = 0; i < (bunch ? 5 : 8); i++) RP.push(rope(rootM, 9, 5));
    const roots = (e, x0, y0) => { const L = .148 * E(e, 0, 6), len = Math.max(.004, L); RP[0].visible = L > .004; RP[0].put([[x0, y0], [x0 + .006, y0 - len * .35], [x0 - .005, y0 - len * .7], [x0 + .004, y0 - len]], u => (bunch ? .0055 : .0085 * (1 - .6 * u)) * Math.min(1, .3 + (1 - u) * 6)); for (let i = 1; i < RP.length; i++) { const s = i % 2 ? 1 : -1; let a, b, c, G; if (bunch) { G = E(e, 2.6 + i * .5, 8 + i * .35); const w = .04 + .024 * i, h = .14 - .012 * i; a = [x0 + s * .006, y0 + .012]; b = [x0 + s * w * .7 * G, y0 - h * .4 * G]; c = [x0 + s * w * G, y0 - h * G]; } else { const f = .12 + .085 * i; G = E(e, 2.5 + f * 4, 6.5 + f * 4) * (L > len * .5 ? 1 : 0); const w = (.075 - .05 * f) * G; a = [x0, y0 - len * f]; b = [x0 + s * w * .6, a[1] - w * .28]; c = [x0 + s * w, a[1] - w * .7]; } RP[i].visible = G > .03; if (RP[i].visible) RP[i].put([a, b, c], u => (bunch ? .0052 : .0036) * Math.min(1, .3 + (1 - u) * 4)); } };
    const leaf = (kind, size, o) => { const a = new T.Group(), b = new T.Group(), l = V.leaf(b, kind, size, Object.assign({ px: 512, seg: 18 }, o)); a.add(b); g.add(a); a.b = b; a.l = l; return a; }, aim = (a, side, tilt, roll, sc, p) => { a.visible = sc > .03; a.position.set(...p); a.rotation.y = side < 0 ? Math.PI : 0; a.b.rotation.z = tilt; a.l.rotation.x = side * roll; a.scale.setScalar(Math.max(.01, sc)); }; let was = '', P = [];
    if (UP[k]) {
      const o = UP[k], stem = rope(M.satin(o.stem), 26, 9), epi = rope(M.satin(LAB.mix(o.stem, 0x7ab04a, .5)), 10, 7), pale = new T.Color(q.inn), green = new T.Color(k === 'raj' ? 0xa2c654 : 0x5cb23a), cm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .6, envMapIntensity: .4, side: T.DoubleSide }), cot = [-1, 1].map(s => { const a = new T.Group(), b = new T.Group(); let m; if (k === 'raj') { m = K.mesh(once('ball', () => new T.SphereGeometry(1, 20, 12)), cm, [0, o.sz * .98, 0]); m.scale.set(o.sz * .3, o.sz, o.sz * .6); } else { m = K.mesh(heart(), cm); m.scale.setScalar(o.sz); } b.add(m); a.add(b); a.b = b; a.s = s; g.add(a); return a; }), coat = K.mesh(k === 'raj' ? S.dome('raj', 1) : S.dome('mus', 1), two(q.coat)), coat2 = K.mesh(k === 'raj' ? S.dome('raj', -1) : S.dome('mus', -1), two(q.coat)), shell = new T.Group(); shell.add(coat, coat2); const sh = k === 'raj' ? .052 : .024; shell.scale.setScalar(sh); g.add(shell); const L = [-1, 1].map(() => leaf(o.leaf, o.L, { arch: .25 }));
      g.put = e0 => { const e = K.clamp(e0 - o.late * Math.min(1, e0 / 2), 0, 10.8), key = e.toFixed(2); if (key === was) return; was = key; roots(e, 0, -d); const up = E(e, 3, 6.6), k0 = 1 - E(e, 5.3, 6.9), k1 = E(e, .4, 1.9) * k0, yA = -d + (o.H + d) * up, c = [k1 * .042, yA - k1 * .03], open = E(e, 6.2, 7.8); stem.visible = up > .02 || k1 > .3; stem.put([[0, -d - .002], [0, -d + (yA + d) * .5], [k1 * .002, yA - k1 * .004 + .002], [k1 * .022, yA + k1 * .012 + .003], [c[0], c[1] + .004]], u => .0088 - .0016 * u);
        const small = k === 'mus' ? .34 + .66 * E(e, 4.5, 8.6) : 1; cot.forEach(a => { a.visible = e > 5.05; a.position.set(c[0], c[1], 0); a.rotation.z = -Math.PI * k0 - a.s * (k === 'raj' ? 1.0 : 1.05) * open - a.s * .06; a.b.rotation.y = a.s * (k === 'raj' ? .75 : 0); a.b.rotation.x = k === 'mus' ? .3 * open : 0; a.scale.setScalar(small); a.b.position.x = 0; }); cm.color.copy(pale).lerp(green, E(e, 5.5, 8.5));
        const f = E(e, 5, 6), dir = -Math.PI * k0, m = sh * (k === 'raj' ? 1 : .8); shell.position.set(c[0] + Math.sin(-dir) * m * (1 - f) + .085 * f, (c[1] + Math.cos(dir) * m) * (1 - f) + .008 * f, .012 * f); shell.rotation.set(k === 'raj' ? HP * (1 - f) : 0, 0, k === 'raj' ? 0 : 0); coat2.visible = f < .5; shell.scale.set(sh, sh * (1 - .4 * f), sh); shell.visible = true;
        const h = .1 * E(e, 7.2, 10), top = [c[0], c[1] + h]; epi.visible = h > .004; if (epi.visible) epi.put([[c[0], c[1]], [c[0] + .003, c[1] + h * .5], top], () => .0052); L.forEach((a, i) => aim(a, i ? 1 : -1, o.tilt + .5 * (1 - E(e, 8, 10)), 1.22, E(e, 7.4, 10), [top[0], top[1] - .003, .004])); P = [{ k: 'low', ok: true, p: [c[0], c[1] + (k0 > .5 ? -.04 : .035), .03], r: .088 }, { k: 'top', ok: false, p: [top[0], top[1] + .045, .05], r: .1, off: e < 8 }]; };
    } else if (k === 'pea') {
      const st = rope(M.satin(0x9ac464), 22, 8), halves = [-1, 1].map(s => { const a = new T.Group(), h = new T.Group(); half(h, 'pea', -1); h.scale.setScalar(.044); h.rotation.z = -s * HP; a.add(h); a.s = s; g.add(a); return a; }), coat = K.mesh(S.dome('pea', 1), two(0xb4c078)), coat2 = K.mesh(S.dome('pea', -1), two(0xb4c078)), sh = new T.Group(); sh.add(coat, coat2); g.add(sh); const L = [0, 1, 2].flatMap(i => [-1, 1].map(s => Object.assign(leaf('tul', .085 - .008 * i, { arch: .2 }), { i, s }))), ten = rope(M.satin(0x8ab854), 16, 5);
      g.put = e => { e = K.clamp(e, 0, 10); const key = e.toFixed(2); if (key === was) return; was = key; roots(e, 0, -d - .036); const o = E(e, 2, 4.5); halves.forEach(a => { a.position.set(a.s * .016 * o, -d + .0, 0); a.rotation.z = -a.s * .38 * o; a.rotation.y = -a.s * .5 * o; }); const c = E(e, 1.8, 3); sh.position.set(0, -d - .012 * c, -.012 * c); sh.scale.set(.046, .046 * (1 - .15 * c), .046); sh.rotation.x = .9 * c; coat.visible = c < .3; const H = .25 * E(e, 2.8, 10) + .0, y0 = -d + .01, yA = y0 + (H + d - .01) * E(e, 2.4, 6.2), h = E(e, 2.2, 3.4) * (1 - E(e, 5.4, 7)); st.visible = e > 2.4; st.put([[0, y0], [0, y0 + (yA - y0) * .5 + .001], [0, yA + .002], [h * .014, yA + h * .012 + .004], [h * .026, yA - h * .012 + .006]], u => .0062 - .002 * u); L.forEach(a => { const f = .4 + .28 * a.i, G = E(e, 5.6 + a.i, 8 + a.i); aim(a, a.s, .32, .95, G, [0, Math.max(.01, yA * f), .004 + .002 * a.i]); }); const t = E(e, 8.5, 10); ten.visible = t > .05; if (ten.visible) ten.put([[0, yA], [.012 * t, yA + .03 * t], [.036 * t, yA + .036 * t], [.034 * t, yA + .014 * t], [.02 * t, yA + .02 * t]], u => .0025); P = [{ k: 'seed', ok: true, p: [0, -d, .05], r: .066 }, { k: 'top', ok: false, p: [0, Math.max(.05, yA * .68), .05], r: .1, off: e < 7 }]; };
    } else {
      const holder = new T.Group(), body = S.body(holder, k), cut = S.cut(holder, k), sh = rope(M.satin(0xb8d878), 16, 8), L = [0, 1, 2].map(i => leaf('mai', [.2, .25, .2][i], { arch: .55, fold: .3, wave: .4 })); holder.scale.setScalar(.055); holder.rotation.set(HP, 0, 0); const spin = new T.Group(); spin.add(holder); spin.rotation.z = HP; g.add(spin); cut.visible = false; const x0 = 0; g.cutaway = on => { cut.visible = on; body.visible = !on; };
      g.put = e => { e = K.clamp(e, 0, 10); const key = e.toFixed(2); if (key === was) return; was = key; roots(e, x0, -d - .05); spin.position.set(0, -d, 0); const H = .1 * E(e, 2.2, 6.4) + .055 * E(e, 6, 10), y0 = -d - .008, yA = y0 + (H - y0) * E(e, 2, 6); sh.visible = e > 2.1; sh.put([[0, y0, .022], [.004, y0 + (yA - y0) * .3 + .001, .024], [.002, y0 + (yA - y0) * .7 + .002, .012], [0, yA + .004, .008]], u => (.0085 - .002 * u) * Math.min(1, .08 + (1 - u) * 5)); L.forEach((a, i) => { const G = E(e, 5.2 + i * 1.1, 8 + i); aim(a, i % 2 ? -1 : 1, 1.32 - .42 * G + .12 * (i === 2 ? 1 : 0), .7, G, [0, Math.max(.0, yA * [.62, .8, .95][i]), .01]); a.l.scale.z = .35 + .65 * G; }); P = [{ k: 'seed', ok: true, p: [0, -d, .05], r: .07 }, { k: 'top', ok: false, p: [0, yA + .075, .05], r: .105, off: e < 6.4 }]; };
    }
    g.parts = () => P.filter(p => !p.off); g.kind = k; if (!g.cutaway) g.cutaway = () => {}; g.put(0); return g;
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

/* ===== tabs/1-open-a-seed ===== */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, T = THREE, HP = Math.PI / 2, Q = LAB.sd, SZ = .145, PL = [.2, .0], BOWL = [-.4, -.01], BR = .185, DRY = .8, ORD = ['cha', 'mai', 'raj', 'whe', 'pea', 'ric'], D = k => Q.D[k], di = k => D(k).t === 'di', up = t => t[0].toUpperCase() + t.slice(1);
  /* First every seed once, then again and again in a new order */
  const KIND = i => { if (i < 6) return ORD[i]; const c = Math.floor(i / 6); return ORD.map((k, j) => [LAB.rnd(c * 6 + j, 6), k]).sort((a, b) => a[0] - b[0]).map(q => q[1])[i % 6]; }, WHAT = { cha: 'a chana seed', raj: 'a rajma seed', pea: 'a pea', mai: 'a maize grain', whe: 'a wheat grain', ric: 'a brown rice grain' };
  LAB.act({
    nav: 'Open a seed', title: 'Two halves or one piece?', startLabel: 'Check', hold: 3.2, keep: 8, cam: { target: [-.02, .05, .0], dir: [0, 1.15, 1], w: 1.2, wNarrow: 1.17, h: .58 },
    explain: 'A baby plant sleeps in every seed. It has seed leaves. Another word for seed leaf is cotyledon. How many are there? Soak the seed. Pull off its coat, that is its skin. Then try to open the seed with your fingers.',
    params: [{ key: 'a', type: 'choice', label: 'I get', def: '', options: P(['di', 'Two halves'], ['mo', 'One piece']) }, { key: 'k', type: 'pad', label: 'Drag in the picture, or press', options: P(['soak', 'Soak'], ['peel', 'Pull the coat'], ['open', 'Open it'], ['new', 'Next seed']) }],
    reads: [{ k: 'w', label: 'Seed', c: 'cyan' }, { k: 'c', label: 'Coat', c: 'amber' }, { k: 'h', label: 'You get' }, { k: 'n', label: 'Seed leaves', c: 'net' }], table: true,
    steps: ['Drag the seed into the water. One night goes by.', 'Pull at the left end of the coat, to the right.', 'Pull again to the right. Does the seed open?', 'Two halves, or one piece? Choose, then press Check.'],
    remember: ['Two seed leaves: a dicot. The seed opens into two halves.', 'One seed leaf: a monocot. The grain stays in one piece.', 'Dicots: chana, rajma, pea, mango, mustard.', 'Monocots: maize, wheat, rice.'],
    auto: [{ set: { d: 1, a: '' }, say: 'Soak it, pull off the coat, open it.' }, { set: { d: 2, a: '' }, say: 'Maize: does it open, too?' }, { set: { d: 3, a: '' }, say: 'A dry seed is hard as a stone.' }],
    note: 'Seeds are drawn very large. Only a grown-up cuts grains.', start: { d: '', a: '' },
    make(s, { root, b }) {
      /* table cloth, plate and bowl */
      b.add(K.rbox(1.2, .006, .68, .003), M.cloth(0x2f6f78), [-.02, .001, 0]); for (const z of [-.31, .31]) b.add(K.box(1.2, .001, .014), M.cloth(0xe8c060), [-.02, .0045, z]);
      b.add(K.lathe([[0, .006], [.27, .006], [.33, .022], [.338, .026], [.33, .029], [.27, .014], [0, .014]], 60), M.satin(0x20465e), [PL[0], 0, PL[1]]).add(new T.TorusGeometry(.334, .0035, 8, 70).rotateX(HP), M.satin(0xe8c060), [PL[0], .027, PL[1]]);
      b.add(K.lathe([[0, .004], [.1, .004], [.165, .06], [BR, .135], [BR + .006, .138], [BR + .01, .133], [.172, .055], [.105, 0], [0, 0]], 50), M.satin(0xe6ddc8), [BOWL[0], 0, BOWL[1]]); const water = K.mesh(new T.CircleGeometry(BR - .006, 44).rotateX(-HP), new T.MeshStandardMaterial({ color: 0x8fd0ee, transparent: true, opacity: .62, roughness: .1, envMapIntensity: 1, depthWrite: false }), [BOWL[0], .115, BOWL[1]], null, false); water.renderOrder = 3; root.add(water);
      const waves = [0, 1].map(() => { const m = K.mesh(new T.RingGeometry(.94, 1, 40).rotateX(-HP), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5, depthWrite: false }), [BOWL[0], .117, BOWL[1]], null, false); m.renderOrder = 4; root.add(m); return m; });
      const seeds = {}, get = k => seeds[k] || (seeds[k] = Q.open(root, k)), cuts = {}, cut = k => cuts[k] || (cuts[k] = Q.cut(root, k, SZ)); const R = k => (Q.edge(k) + .03) * SZ, L0 = k => -(k === 'raj' ? .92 : k === 'cha' ? .9 : k === 'pea' ? .9 : 1) * SZ;
      let i0 = 0, st = 'dry', X = PL[0], Z = PL[1], peel = 0, fold = 0, tilt = 0, tight = false, held = '', off = [0, 0], from = 0, job = null, msg = null, was, used = {}; const o = {};
      const auto = () => !!s.P.d, kind = () => auto() ? { 1: 'cha', 2: 'mai', 3: 'raj' }[s.P.d] : KIND(i0), ans = () => s.P.a === D(kind()).t;
      const clean = () => { st = 'dry'; X = PL[0]; Z = PL[1]; peel = fold = tilt = 0; tight = false; held = ''; job = null; msg = null; for (const k in o) delete o[k]; }, change = () => { LAB.app.playing = false; msg = null; s.nudge = false; if (s.t || s.done) s.reset(); }, HARD = ['Hard as a stone!', 'A dry seed does not open. Drag it into the water first.'];
      const at = () => { const g = get(kind()); return g.position; }, near = (x, z) => Math.hypot(x - BOWL[0], (z - BOWL[1]) * .8) < BR + .06, bare = () => { if (di(kind())) { peel = 1; st = 'bare'; } else { tight = true; st = 'bare'; msg = ['The coat sticks tight', 'It does not come off this grain. Leave it on and try to open the grain.']; } }, opened = () => { st = 'open'; if (di(kind())) fold = 1; };
      const film = t => { const E = LAB.ease, d = s.P.d, q = { x: PL[0], z: PL[1], y: 0, dry: 1, peel: 0, away: 0, fold: 0, tilt: 0, cut: 0, st: 'dry' }; if (d === 3) { q.tilt = .1 * Math.abs(Math.sin(t * 5)) * (t < 2.4 ? 1 : 0); q.hard = t > 1.2; return q; }
        const a = E(t, .3, 1), c = E(t, 3, 3.7), u = a * (1 - c); q.x += (BOWL[0] - PL[0]) * u; q.z += (BOWL[1] - PL[1]) * u; q.y = .12 * Math.sin(Math.PI * a) + .12 * Math.sin(Math.PI * c); q.dry = 1 - E(t, 1, 2.9); q.wet = u > .95; q.st = t < 1 ? 'dry' : t < 3.7 ? 'soak' : 'wet'; if (d === 1) { q.peel = E(t, 4, 5.4); q.away = E(t, 5.5, 6); q.fold = E(t, 6.4, 7.6); if (t > 6) q.st = 'bare'; if (t > 7.6) q.st = 'open'; } else { q.tilt = .4 * Math.abs(Math.sin((t - 4) * 2.4)) * (t > 4 && t < 6.6 ? 1 : 0); if (t > 4) q.st = 'bare'; q.cut = E(t, 7, 7.8); if (t > 6.7) q.st = 'open'; } return q; };
      const DUR = { 1: 9, 2: 9.4, 3: 3.4 }, TIP = u => u * 2.1;
      return {
        tmax: 1.2, clock: () => auto() ? 'watch' : s.done ? 'checked' : s.t ? 'checking' : D(kind()).n,
        fresh() { s.seen = 0; s.nudge = false; msg = null; if (was !== s.P.d) { was = s.P.d; clean(); } }, clear() { clean(); s.P.a = ''; s.rows.length = 0; }, ready: () => { msg = null; return auto() || st === 'open' && !job && !!s.P.a; },
        after() { if (!auto() && s.done && ans()) LAB.once(s, () => [D(kind()).n, di(kind()) ? 'two halves' : 'one piece', di(kind()) ? '2: dicot' : '1: monocot']); },
        onParam() { change(); },
        action(k, v) {
          change(); if (job) return 'stop'; if (v === 'new') { i0++; s.P.a = ''; clean(); return 'stop'; }
          if (v === 'soak') { if (st !== 'dry') msg = ['It is soaked already', 'Go on with the next step.']; else { used.soak = 1; job = { k: 'soak', u: 0 }; } }
          else if (st === 'dry') { msg = HARD; job = { k: 'hard', u: 0 }; }
          else if (v === 'peel') { if (st !== 'wet') msg = tight ? ['The coat sticks tight', 'Leave it on and try to open the grain.'] : ['The coat is off', 'Go on with the next step.']; else { used.peel = 1; job = { k: 'peel', u: 0 }; } }
          else if (st === 'wet') msg = ['The coat is still on', 'First pull at the coat.']; else if (st === 'open' && di(kind())) msg = ['It is open', 'Choose your answer and press Check.']; else { used.open = 1; job = { k: 'open', u: 0 }; } return 'stop';
        },
        ease(dt) {
          const q = LAB.moving; LAB.moving = false; let on = q && (!LAB.app.playing || !!s.done); if (auto()) return on; dt = Math.min(dt, .1);
          if (job) { job.u += dt / { soak: 2.9, peel: 1.2, open: 1.2, hard: .7 }[job.k]; const u = Math.min(1, job.u), k = kind(); if (job.k === 'peel') { if (di(k)) peel = Math.max(peel, u); else tilt = .1 * Math.abs(Math.sin(u * 9.42)); } if (job.k === 'open') { if (di(k)) fold = LAB.ease(u, 0, 1); else tilt = .4 * Math.sin(u * Math.PI); } if (job.k === 'hard') tilt = .08 * Math.abs(Math.sin(u * 9.42)); if (u >= 1) { const j = job.k; job = null; tilt = 0; if (j === 'soak') { st = 'wet'; X = PL[0]; Z = PL[1]; } if (j === 'peel') bare(); if (j === 'open') opened(); } on = true; LAB.app.syncUI(); }
          return on;
        },
        touch: {
          get y() { return LAB.pt.y; },
          grab(p, test) {
            if (job || auto() && false) return false; const k = kind(), g = get(k), px = LAB.pt.px, w = st === 'open' && di(k) ? -R(k) : 0, c = g.position, hit = Math.min(...[-.8, -.4, 0, .4, .8].map(u => px([c.x + u * SZ, c.y + .03, c.z]))) < 46; if (!hit || st === 'open' && di(k)) return false; if (test) return true;
            change(); const v = LAB.pt.onY(.06); held = st === 'dry' ? 'seed' : st === 'wet' ? 'peel' : 'open'; off = [c.x - v.x, c.z - v.z]; from = v.x; return true;
          },
          move() {
            const v = LAB.pt.onY(.06); if (!held || !v) return; const u = Math.max(0, (v.x - from) / SZ), k = kind();
            if (held === 'seed') { X = Math.max(-.62, Math.min(.5, v.x + off[0])); Z = Math.max(-.28, Math.min(.3, v.z + off[1])); }
            else if (held === 'peel') { used.peel = 1; if (di(k)) peel = Math.max(peel, Math.min(1, u / 1.7)); else tilt = Math.min(.09, u * .1); }
            else { used.open = 1; if (di(k)) fold = Math.min(1, u / 2.4); else tilt = .42 * (1 - Math.exp(-u * 1.1)); }
          },
          up(moved) {
            const h = held, k = kind(); held = ''; if (!moved) { msg = h === 'seed' ? [`This is ${WHAT[k]}`, 'It is dry and hard. Drag it into the water.'] : h === 'peel' ? ['Pull at the coat', 'Start at the left end and drag to the right.'] : ['Open it', 'Drag the seed to the right.']; return; }
            if (h === 'seed') { if (near(X, Z)) { used.soak = 1; job = { k: 'soak', u: .24 }; } else { X = PL[0]; Z = PL[1]; msg = HARD; } }
            else if (h === 'peel') { if (di(k)) { if (peel > .86) bare(); } else { const t = tilt; tilt = 0; if (t > .03) bare(); } } else if (di(k)) { if (fold > .42) opened(); else fold = 0; } else { const t = tilt; tilt = 0; if (t > .16) opened(); }
          },
          tap() { if (LAB.pt.px([BOWL[0], .08, BOWL[1]]) < 60) { change(); msg = st === 'dry' ? ['Water for one night', 'Drag the seed in here.'] : ['The seed has had its water', 'Now work on the seed on the plate.']; } }
        },
        at: { kind, state: () => ({ st, peel, fold, tight, job: !!job }), seed: (u = 0) => { const p = get(kind()).position; return [p.x + u * SZ, .06, p.z]; }, bowl: () => [BOWL[0], .06, BOWL[1]] },
        sync() {
          const A = auto(), k = kind(); s.tmax = A ? DUR[s.P.d] : 1.2; let q;
          if (A) q = film(s.done ? DUR[s.P.d] : s.t); else {
            q = { dry: 0, st, y: 0 }; if (job && job.k === 'soak') { const u = job.u, E = LAB.ease, a = E(u, 0, .24), c = E(u, .8, 1), w = a * (1 - c); if (o.x0 === undefined) { o.x0 = X; o.z0 = Z; } const bx = near(X, Z) ? X : PL[0]; q.x = c > 0 ? PL[0] + (BOWL[0] - PL[0]) * (1 - c) : (u < .24 ? bx : BOWL[0]) + (BOWL[0] - (u < .24 ? bx : BOWL[0])) * a; q.z = c > 0 ? PL[1] + (BOWL[1] - PL[1]) * (1 - c) : BOWL[1]; if (near(X, Z)) { q.x = c > 0 ? q.x : X + (BOWL[0] - X) * E(u, .24, .34); q.z = c > 0 ? q.z : Z + (BOWL[1] - Z) * E(u, .24, .34); q.y = .12 * Math.sin(Math.PI * c); } else q.y = .12 * Math.sin(Math.PI * a) + .12 * Math.sin(Math.PI * c); q.wet = w > .9; q.dry = 1 - E(u, .3, .78); o.x = q.x; o.z = q.z; o.y = 0; }
            else { q.dry = st === 'dry' ? 1 : 0; if (held === 'seed') { q.x = o.x = X; q.z = o.z = Z; q.y = o.y = .05; } else { q.x = LAB.glide(o, 'x', X, .001); q.z = LAB.glide(o, 'z', Z, .001); q.y = LAB.glide(o, 'y', 0, .001); } }
            q.peel = held === 'peel' || job ? (o.p = peel) : LAB.glide(o, 'p', peel, .004); q.away = LAB.glide(o, 'w', st === 'bare' || st === 'open' ? 1 : 0, .004); q.fold = held === 'open' || job ? (o.f = fold) : LAB.glide(o, 'f', fold, .004); q.tilt = held || job ? (o.t = tilt) : LAB.glide(o, 't', tilt, .003); q.cut = LAB.glide(o, 'c', s.done && ans() && !di(k) ? 1 : 0, .004);
          }
          for (const j in seeds) seeds[j].visible = false; for (const j in cuts) cuts[j].visible = false; const g = get(k), two = di(k); g.visible = true; g.put({ peel: q.peel, away: two ? q.away : 0, fold: q.fold, tilt: q.tilt, dry: q.dry }); const sc = SZ * (1 - (1 - DRY) * q.dry), sink = q.wet ? .005 : 0; g.scale.setScalar(sc);
          const mv = two ? -R(k) * LAB.ease(q.fold, 0, .8) : -.13 * (q.cut || 0); g.position.set(q.x + mv, .016 + D(k).H * sc + q.y + sink, q.z - (two ? 0 : .13 * (q.cut || 0))); if (!two && q.cut > .01) { const c = cut(k); c.visible = true; c.scale.setScalar(SZ * 1.2 * Math.max(.01, q.cut)); c.position.set(PL[0] + .1, .018 + D(k).H * SZ * 1.2, .07); }
          waves.forEach((m, i) => { m.visible = !!q.wet; if (q.wet) { const u = LAB.fract ? LAB.fract(s.k * .5 + i * .5) : (s.k * .5 + i * .5) % 1; m.scale.set(BR * .85 * (.45 + .5 * u), 1, BR * .85 * (.45 + .5 * u)); m.material.opacity = .6 * (1 - u); } }); o.q = q;
        },
        read() {
          const A = auto(), k = kind(), d = D(k), two = di(k), q = A ? film(s.done ? 99 : s.t) : null, S = A ? q.st : st, fin = A ? S === 'open' && (two || q.cut > .5) : s.done && ans(), N = up(d.n), G = two ? ['equation rest', 'Two halves: two seed leaves', `${N} is a dicot. The baby plant sits between the two halves.`] : ['equation rest', 'One piece: one seed leaf', { mai: 'Maize is a monocot. Pink: its one thin seed leaf. Most of the grain is a food store.', whe: 'Wheat is a monocot. The groove looks like a gap, but the grain does not split!', ric: 'Rice is a monocot. Pink: its one thin seed leaf beside the food store.' }[k]]; let v;
          const r = { w: S === 'soak' || job && job.k === 'soak' ? 'in water' : S === 'dry' ? 'dry' : 'soaked', c: !A && S === 'wet' && peel > .02 ? 'coming off' : S === 'dry' || S === 'wet' || S === 'soak' ? 'on' : two ? 'off' : 'sticks tight', h: S === 'open' ? two ? 'two halves' : 'one piece' : '?', n: fin ? two ? '2' : '1' : '?' }, table = LAB.rec(s, ['Seed', 'You get', 'Seed leaves'], 'Open one');
          if (A) v = s.P.d === 3 ? q.hard ? ['equation', 'Too hard!', 'Fingers cannot open a dry seed. Soak it first.'] : ['equation', 'A dry rajma seed', 'Can fingers open it?'] : fin ? G : S === 'dry' ? ['equation', 'Into the water', 'A dry seed is hard.'] : S === 'soak' ? ['equation', 'One night goes by', 'The seed gets bigger and softer.'] : S === 'wet' ? ['equation', 'Now the coat', 'Pull it from the left to the right.'] : S === 'bare' ? two ? ['equation', 'Open it slowly', 'What is inside?'] : ['equation', 'Pull ... pull ...', 'It does not split.'] : ['equation', 'It stays in one piece', 'A grown-up cuts a second grain for us.'];
          else if (job) v = { soak: ['equation', 'One night goes by', 'The seed drinks water. It gets bigger and softer.'], peel: ['equation', 'Pulling the coat ...', 'Does it come off?'], open: ['equation', 'Pulling ...', 'Does it split?'], hard: ['equation', ...HARD] }[job.k];
          else if (msg && !s.t) v = ['equation', ...msg]; else if (s.nudge) v = st === 'open' ? ['equation', 'What do you get?', 'Two halves, or one piece? Choose your answer.'] : ['equation', 'First open the seed', st === 'dry' ? 'Start with the water.' : st === 'wet' ? 'Pull at the coat, then open the seed.' : 'Drag the seed to the right.'];
          else if (s.done) v = ans() ? [G[0], G[1], G[2] + ' Press Next seed.'] : ['equation', 'Look at the plate again', two ? 'How many large parts do you see?' : 'Pull again. Does the grain really split?']; else if (s.t) v = ['equation', 'Checking ...', 'Look at the plate.'];
          else if (st === 'dry') v = held ? ['equation', near(X, Z) ? 'Let go here' : 'Into the water', near(X, Z) ? 'It stays in the water for one night.' : 'Drag it to the bowl.'] : ['equation', `Here is ${WHAT[k]}`, 'It is dry and hard. Drag it into the water.'];
          else if (st === 'wet') v = peel > .02 ? ['equation', 'The coat comes off', 'Go on, pull to the right.'] : ['equation', 'Now it is softer', 'Pull at the left end of its coat, to the right.'];
          else if (st === 'bare') v = held === 'open' && (fold > .08 || tilt > .1) ? two ? ['equation', 'It opens!', 'Go on, to the right.'] : ['equation', 'Pull ... pull ...', 'Do you see a gap? Now let go.'] : tight ? ['equation', 'Can you open the grain?', 'Pull it to the right.'] : ['equation', 'The coat is off', (k === 'raj' ? '' : 'Do you see the thin line? ') + 'Pull to the right and open the seed.'];
          else v = s.P.a ? ['equation', two ? 'The seed is open' : 'It does not split', 'Are you sure of your answer? Press Check.'] : two ? ['equation', 'The seed is open', 'Two halves, or one piece? Choose your answer.'] : ['equation', 'It does not split', 'You can pull again. Two halves, or one piece? Choose.']; return { r, verdict: v, table };
        },
        labels: (() => { const fin = () => { const q = o.q || {}; return auto() ? s.P.d === 1 ? q.fold > .97 ? 'di' : '' : s.P.d === 2 && q.cut > .97 ? 'mo' : '' : s.done && ans() ? di(kind()) ? 'di' : o.c > .97 ? 'mo' : '' : ''; }, pt = (v, k, n) => { const c = cut(k), a = c.at[n]; v.set(c.position.x + a[0] * SZ * 1.2, c.position.y + .01, c.position.z + a[2] * SZ * 1.2); }; return [
          { cls: 'amber', text: () => auto() || held || job || s.t || msg && st !== 'bare' ? '' : st === 'dry' && !used.soak ? 'drag me into the water' : st === 'wet' && !used.peel ? 'pull here, to the right' : st === 'bare' && !used.open ? 'pull to the right' : '', at: v => { const p = at(), k = kind(); v.set(p.x + (st === 'wet' ? L0(k) * .8 : 0), p.y + (st === 'wet' ? .03 : D(k).H * SZ + .01), p.z); }, pr: 5, lift: 4 },
          { cls: 'cyan', text: () => o.q && o.q.wet ? 'one night' : '', at: v => v.set(BOWL[0], .12, BOWL[1] + .12), pr: 3, lift: 0 },
          { cls: 'net', text: () => fin() === 'di' ? 'seed leaf' : fin() === 'mo' ? 'one thin seed leaf' : '', at: v => { if (fin() === 'mo') return pt(v, kind(), 'leaf'); v.set(PL[0] - Math.max(.13, R(kind()) * 1.1), at().y, PL[1] - .08); }, pr: 4, lift: 24 },
          { cls: 'net', text: () => fin() === 'di' ? 'seed leaf' : fin() === 'mo' ? 'food store' : '', at: v => { if (fin() === 'mo') return pt(v, kind(), 'store'); v.set(PL[0] + Math.max(.13, R(kind()) * 1.1), at().y, PL[1] - .08); }, pr: 4, lift: 24 },
          { cls: 'cyan', text: () => fin() ? 'baby plant' : '', at: v => { if (fin() === 'mo') return pt(v, kind(), 'baby'); const k = kind(), p = at(); v.set(p.x + (D(k).baby[0] - D(k).baby[1] * .5) * SZ, p.y, p.z + .02); }, pr: 3, lift: -46 }
        ]; })()
      };
    }
  });
})();

/* ===== tabs/2-sow-and-watch ===== */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, T = THREE, HP = Math.PI / 2, Q = LAB.sd, R = LAB.rts, CX = [-.23, .23], GY = .33, SH = .255, ZF = .13, ZS = ZF + .035, W = .98, SC = 1.02, KEY = ['raj', 'mai', 'pea', 'mus'], SRC = { raj: [-.66, .5], pea: [-.66, .24], mai: [.66, .5], mus: [.66, .24] }, RX = .4, RY = .045, GOOD = 0x3fe07a, BAD = 0xff8a3a;
  const D = k => Q.D[k], up = t => t[0].toUpperCase() + t.slice(1), NUM = { di: 2, mo: 1 }, UPW = { raj: 1, mus: 1 }, WHERE = k => UPW[k] ? 'in the light' : 'in the soil', SIDE = ['left', 'right'], CASE = i => [LAB.rnd(i, 3), i];
  /* why this ring is not on the seed leaves */
  const HINT = { raj: 'The top leaves of rajma are thin, with veins. Its seed leaves are thick. They come out of the seed.', mus: 'The top leaves of mustard came later. The seed leaves opened first, below them.', pea: 'The leaves of the pea came later. Its seed leaves never came up. Look into the soil!', mai: 'The long leaves of maize came later. Its one seed leaf is still in the grain. Look into the soil!' };
  const WHY = { raj: 'Rajma lifts its 2 thick seed leaves into the light.', mus: 'Mustard lifts its 2 seed leaves into the light.', pea: 'The 2 seed leaves of the pea stay in the soil.', mai: 'The 1 seed leaf of maize stays inside the grain.' };
  LAB.act({
    nav: 'Sow and watch', title: 'Where are the seed leaves?', startLabel: 'Check', hold: 3.6, keep: 8, cam: { target: [0, .335, 0], dir: [0, .17, 1], w: 1.56, wNarrow: 1.52, h: .87 },
    explain: 'What happens to the seed leaves when a seed grows? Sow two seeds behind the glass. Then drag the Sun from day to day. The first leaves that you see are not always seed leaves! Find the seed leaves and tap them.',
    params: [{ key: 'j', type: 'range', label: 'Day', min: 0, max: 10, step: .5, dec: 1, unit: '', def: 0, fmt: v => 'day ' + Math.floor(v) }, { key: 'k', type: 'pad', label: 'Sow: drag, or press', options: P(['raj', 'Rajma'], ['mai', 'Maize'], ['pea', 'Pea'], ['mus', 'Mustard']) }, { key: 'r', type: 'pad', label: 'Seed leaves: tap, or move the ring', options: P([0, 'Left'], [1, 'Right'], ['new', 'Sow again']) }],
    reads: [{ k: 'p', label: 'Sown', c: 'amber' }, { k: 'j', label: 'Time', c: 'cyan' }, { k: 'a', label: 'Left: seed leaves', c: 'net' }, { k: 'b', label: 'Right: seed leaves', c: 'net' }], table: true,
    steps: ['Drag two different seeds into the soil.', 'Drag the Sun slowly to day 10. Watch well!', 'Tap the seed leaves of both young plants.', 'Press Check. Then sow the other two seeds.'],
    remember: ['Seed leaves are already in the seed. They help to feed the baby plant.', 'Rajma and mustard lift their two seed leaves into the light.', 'The two seed leaves of pea and chana stay in the soil.', 'The one seed leaf of maize stays in the grain. A narrow point comes up.'],
    auto: [{ set: { d: 1, j: 0 }, say: 'Rajma and maize: ten days in fast time.' }, { set: { d: 2, j: 10 }, say: 'Are the top leaves seed leaves?' }, { set: { d: 3, j: 10 }, say: 'The pea keeps them in the soil.' }],
    note: 'Fast time, not to scale. Real seeds are not all equally quick.', start: { d: '', j: 0 },
    make(s, { root, b }) {
      /* box with soil behind glass */
      R.wall(root, W, SH, ZF * 2, [0, GY, 0]); const wd = M.satin(0x9a6434), wd2 = M.satin(0x7c4c28); for (const k of [-1, 1]) b.add(K.rbox(.028, SH + .1, ZF * 2 + .07, .005), wd2, [k * (W / 2 + .014), GY - SH / 2 - .02, .01]); b.add(K.rbox(W + .06, .024, ZF * 2 + .11, .005), wd, [0, GY - SH - .012, .02]);
      const turf = R.crumbs(root, 190, 0x6e4828); turf.put(Array.from({ length: 190 }, (_, i) => [(LAB.rnd(i, 1) - .5) * W * .97, GY + .001, -ZF + LAB.rnd(i, 2) * ZF * 1.9, .006 + .011 * LAB.rnd(i, 3), i])); const glass = K.mesh(new T.PlaneGeometry(W, SH), new T.MeshPhysicalMaterial({ color: 0xd8f0fa, transparent: true, opacity: .07, roughness: .05, clearcoat: 1, depthWrite: false }), [0, GY - SH / 2, ZS + .075], null, false); glass.renderOrder = 6; root.add(glass);
      /* plain board behind the plants */
      b.add(K.rbox(W + .02, .43, .012, .006), M.satin(0x9a6434), [0, GY + .2, -ZF - .02]).add(new T.PlaneGeometry(W - .02, .4), new T.MeshStandardMaterial({ color: 0x1d4f70, roughness: .95, envMapIntensity: .2 }), [0, GY + .205, -ZF - .012]);
      /* rail of the days with the Sun */
      const ry = RY, rz = ZF + .11; b.add(K.rbox(RX * 2 + .13, .094, .02, .008), M.satin(0x1d4f70), [0, ry, rz]); const dial = K.screen(RX * 2 + .11, .084, 1200); dial.position.set(0, ry, rz + .0115); root.add(dial); dial.set('days', (g, w, h) => { g.fillStyle = '#12385a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.font = `800 ${h * .74}px system-ui,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i <= 10; i += 1) { const x = w * (.5 + (i / 10 - .5) * RX * 2 / (RX * 2 + .11)); if (i % 2 === 0) g.fillText(String(i), x, h * .54); else { g.beginPath(); g.arc(x, h * .5, h * .07, 0, 7); g.fill(); } } });
      const sun = new T.Group(), sm = new T.MeshBasicMaterial({ color: 0xffd21e, toneMapped: false }), sr = new T.MeshBasicMaterial({ color: 0xff9a1e, toneMapped: false }); sun.add(K.mesh(new T.CircleGeometry(.028, 30), sm, [0, 0, .004], null, false)); for (let i = 0; i < 12; i++) sun.add(K.mesh(new T.CircleGeometry(.011, 3), sr, [.034 * Math.cos(i * .5236), .034 * Math.sin(i * .5236), .002], [0, 0, i * .5236], false)); sun.position.set(0, ry, rz + .02); root.add(sun);
      /* seed packets */
      const pack = {}, big = { raj: .052, pea: .046, mai: .055, mus: .03 }; for (const k of KEY) { const [x, y] = SRC[k], g = new T.Group(); g.add(K.mesh(K.rbox(.2, .22, .014, .008), M.satin(0xf2ead4), [0, 0, 0]), K.mesh(K.rbox(.2, .022, .018, .004), M.satin(0xc8452a), [0, .105, 0])); const e = new T.Group(); Q.body(e, k, big[k]); e.rotation.set(HP * .92, 0, k === 'mai' ? HP : .3, 'ZXY'); e.position.set(0, .034, .04); g.add(e); g.position.set(x, y, .13); root.add(g); const n = LAB.sep.plate(root, [x, y - .068, .14], .196, .072, 0, 380); n.put([D(k).n], '#0d2b45'); pack[k] = g; b.add(K.cyl(.007, .008, y - .1, 8), wd2, [x, (y - .1) / 2, .12]); }
      const hand = {}; for (const k of KEY) { const e = new T.Group(); Q.body(e, k, big[k] * 1.05); e.rotation.set(HP * .92, 0, k === 'mai' ? HP : .3, 'ZXY'); root.add(e); hand[k] = e; }
      const holes = CX.map(x => { const m = K.mesh(new T.TorusGeometry(.05, .0055, 8, 36), new T.MeshBasicMaterial({ color: 0xffd21e, toneMapped: false }), [x, GY - .08, ZS + .01], null, false); root.add(m); return m; }), rings = CX.map(() => { const m = K.mesh(new T.TorusGeometry(1, .045, 8, 48), new T.MeshBasicMaterial({ color: 0xffd21e, toneMapped: false, depthTest: false, transparent: true }), null, null, false); m.renderOrder = 9; root.add(m); return m; });
      const made = {}, plant = (k, i) => made[k + i] || (made[k + i] = (() => { const h = new T.Group(); h.position.set(CX[i], GY, ZS); h.scale.setScalar(SC); root.add(h); const g = Q.sprout(h, k); g.h = h; return g; })());
      let sown = ['', ''], ring = ['', ''], held = '', near = -1, hp = [0, 0], was, msg = null, used = {}, day = 0; const o = {}, AS = { 1: ['raj', 'mai'], 2: ['raj', 'mai'], 3: ['pea', 'mus'] }, AR = { 1: ['', ''], 2: ['top', 'top'], 3: ['seed', 'low'] };
      const auto = () => !!s.P.d, seeds = () => auto() ? AS[s.P.d] : sown, marks = () => auto() ? s.t > .6 || s.done ? AR[s.P.d] : ['', ''] : ring, dayNow = () => auto() ? s.P.d === 1 ? 10 * LAB.ease(s.done ? 99 : s.t, .5, 6.5) : 10 : day, okAt = i => { const k = seeds()[i], r = marks()[i]; return !!k && r === (UPW[k] ? 'low' : 'seed'); }, checked = () => s.done || auto() && s.P.d > 1 && s.t > 1.8;
      const clean = () => { sown = ['', '']; ring = ['', '']; held = ''; msg = null; near = -1; day = 0; o.j = 0; }, change = () => { LAB.app.playing = false; msg = null; s.nudge = false; if (s.t || s.done) s.reset(); }, setDay = v => { v = Math.max(0, Math.min(10, v)); if (v !== day) used.sun = 1; day = v; if (day < 8) ring = ['', '']; }, both = () => sown[0] && sown[1];
      const sow = (k, i) => { used.seed = 1; if (i < 0) { msg = ['Both places are full', 'Press Sow again to take new seeds.']; return; } sown[i] = k; ring = ['', '']; day = s.P.j = 0; o.j = 0; msg = null; }, spots = i => { const g = seeds()[i] && plant(seeds()[i], i); return g ? g.parts().map(q => ({ k: q.k, ok: q.ok, r: q.r * SC, p: [CX[i] + q.p[0] * SC, GY + q.p[1] * SC, ZS + q.p[2]] })) : []; };
      const place = () => hp[1] > GY + .24 ? -1 : CX.findIndex(x => Math.abs(hp[0] - x) < .21);
      return {
        tmax: 1.6, clock: () => 'day ' + Math.floor(dayNow() + .01),
        fresh() { s.seen = 0; s.nudge = false; msg = null; if (was !== s.P.d) { was = s.P.d; clean(); } }, clear() { clean(); s.P.j = 0; s.rows.length = 0; }, ready: () => { msg = null; return auto() || !!(both() && day >= 9.9 && ring[0] && ring[1]); },
        after() { if (!auto() && s.done && !s.seen && LAB.app.mode === 'manual') { s.seen = 1; [1, 0].forEach(i => { if (okAt(i)) s.note([D(sown[i]).n, D(sown[i]).t === 'di' ? '2: dicot' : '1: monocot', WHERE(sown[i])]); }); } },
        onParam(k) { change(); if (k === 'j') setDay(s.P.j); },
        action(k, v) { change(); if (v === 'new') { clean(); s.P.j = 0; } else if (k === 'k') sow(v, sown.indexOf('')); else { const L = spots(v); if (!sown[v]) msg = ['Nothing is sown there', 'Drag a seed into the soil.']; else if (day < 9.9) msg = ['Wait until day 10', 'Drag the Sun to the right.']; else { used.ring = 1; ring[v] = L[(L.findIndex(q => q.k === ring[v]) + 1) % L.length].k; } } return 'stop'; },
        touch: {
          get y() { return LAB.pt.y; },
          grab(p, test) { if (LAB.app.playing && !auto()) return false; const px = LAB.pt.px, a = px([sun.position.x, ry, rz + .02]) < 34, k = a ? '' : KEY.find(j => px([SRC[j][0], SRC[j][1] + .02, .15]) < 42 || px([SRC[j][0], SRC[j][1] - .06, .15]) < 30); if (!a && !k) return false; if (test) return true; change(); held = a ? 'sun' : k; const v = LAB.pt.onZ(ZS + .06); hp = [v.x, v.y]; near = -1; return true; },
          move() { if (held === 'sun') { const v = LAB.pt.onZ(rz + .02); if (v) { setDay((v.x / RX + 1) * 5); s.P.j = Math.round(day * 2) / 2; } return; } const v = LAB.pt.onZ(ZS + .06); if (!held || !v) return; hp = [Math.max(-.72, Math.min(.72, v.x)), Math.max(.06, Math.min(.74, v.y))]; near = place(); },
          up(moved) { const h = held; held = ''; if (h === 'sun') { day = s.P.j = Math.round(day * 2) / 2; if (!moved) msg = ['This is the Sun', 'Drag it to the right. Every step is one day.']; return; } if (!moved) msg = [up(D(h).n) + ' seeds', 'Drag one into the soil.']; else if (near >= 0) sow(h, near); else msg = ['Let go over the soil', 'Drag the seed to a yellow ring.']; near = -1; },
          tap() { if (LAB.app.playing && !auto()) return; const px = LAB.pt.px, L = [0, 1].flatMap(i => spots(i).map(q => ({ i, q, d: px(q.p) }))).sort((a, b) => a.d - b.d)[0]; if (px([sun.position.x, ry, rz]) > 60 && LAB.pt.nearest([-1, -.5, 0, .5, 1].map(u => [u * RX, ry, rz]), 26) >= 0) { change(); const v = LAB.pt.onZ(rz + .02); setDay(Math.round((v.x / RX + 1) * 5)); s.P.j = day; return; } if (!L || L.d > 56) return; change(); if (!both()) { msg = ['Sow two seeds', 'Then you can compare them.']; return; } if (day < 9.9) { msg = ['Wait until day 10', 'Drag the Sun to the right.']; return; } used.ring = 1; ring[L.i] = L.q.k; }
        },
        at: { src: k => [SRC[k][0], SRC[k][1] + .02, .15], hole: i => [CX[i], GY - .07, ZS + .06], sun: v => [((v === undefined ? dayNow() : v) / 5 - 1) * RX, ry, rz + .02], spot: (i, k) => (spots(i).find(q => q.k === k) || {}).p, truth: i => UPW[sown[i]] ? 'low' : 'seed', state: () => ({ sown, ring, day }) },
        sync() {
          const A = auto(), q = seeds(), c = checked(), m = marks(); s.tmax = A ? s.P.d === 1 ? 7.6 : 4 : 1.6; if (A && s.P.d === 1) s.P.j = Math.floor(dayNow() * 2 + .02) / 2; const e = A ? dayNow() : held === 'sun' ? (o.j = day) : LAB.glide(o, 'j', day, .01); for (const k in made) made[k].h.visible = false;
          q.forEach((k, i) => { const f = !!held && held !== 'sun'; holes[i].visible = !k || f; holes[i].material.color.setHex(f && near === i ? 0xffffff : 0xffd21e); if (!k) { rings[i].visible = false; return; } const g = plant(k, i); g.h.visible = true; g.put(e); g.cutaway(c && okAt(i)); const L = spots(i), r = L.find(x => x.k === m[i]); rings[i].visible = !!r; if (r) { rings[i].position.set(...r.p); rings[i].scale.setScalar(r.r); rings[i].material.color.setHex(c ? okAt(i) ? GOOD : BAD : 0xffd21e); } });
          sun.position.x = (e / 5 - 1) * RX; sun.rotation.z = -e * 1.2; for (const k of KEY) { hand[k].visible = held === k; if (held === k) hand[k].position.set(near >= 0 ? CX[near] : hp[0], near >= 0 ? GY - .07 : hp[1], ZS + .06); }
        },
        read() {
          const A = auto(), q = seeds(), c = checked(), n = q.filter(e => e).length, d = Math.floor(dayNow() + .01), okN = [0, 1].filter(okAt).length, m = marks(); let v; const cell = i => c && okAt(i) ? `${NUM[D(q[i]).t]}, ${WHERE(q[i])}` : '?', bad = [0, 1].find(i => !okAt(i)), same = q[0] === q[1];
          const R0 = { p: n === 2 ? D(q[0]).n + ', ' + D(q[1]).n : n ? '1 of 2' : 'nothing yet', j: 'day ' + d, a: cell(0), b: cell(1) }, all = ['equation rest', 'You found the seed leaves!', same ? WHY[q[0]] : WHY[q[0]] + ' ' + WHY[q[1]]], no = () => ['equation', okN ? 'One ring is right' : 'Seed leaves are elsewhere', HINT[q[bad]]];
          if (A) v = s.P.d === 1 ? d < 3 ? ['equation', 'First comes the root', 'It grows down into the soil.'] : d < 5 ? ['equation', 'Something pushes up', 'Rajma bends like a hook. Maize comes up as a point.'] : d < 8 ? ['equation', 'Rajma opens', 'Two thick parts come out of the soil.'] : ['equation', 'Day 10', 'Where are the seed leaves now?'] : !c ? ['equation', 'Are these the seed leaves?', 'A guess with two yellow rings.'] : bad === undefined ? all : no();
          else if (msg && !s.t) v = ['equation', ...msg]; else if (s.nudge) v = n < 2 ? ['equation', n ? 'Sow one more seed' : 'First sow two seeds', 'Drag a seed into the soil.'] : day < 9.9 ? ['equation', 'Let them grow first', 'Drag the Sun to day 10.'] : ['equation', 'Where are the seed leaves?', `Tap them on the ${ring[0] ? 'right' : ring[1] ? 'left' : 'left and on the right'} plant.`];
          else if (s.done) v = bad === undefined ? all : no(); else if (s.t) v = ['equation', 'Checking ...', 'Were these parts already in the seed?'];
          else if (n < 2) v = ['equation', n ? 'One more seed' : 'Sow two seeds', n ? 'Take another kind, then you can compare.' : 'Drag them into the soil, one to each yellow ring.'];
          else if (day < .5) v = ['equation', 'Now drag the Sun', 'Move it slowly to day 10 and watch.']; else if (day < 9.9) { const a = q.find(k => k === 'raj' ? day > 3.9 && day < 6.4 : k === 'mus' && day > 3 && day < 5.4); v = ['equation', day < 1.4 ? 'The seeds take in water' : day < 3 ? 'First comes the root' : a ? `The ${a === 'raj' ? 'rajma' : 'mustard'} bends like a hook` : 'They grow', day < 1.4 ? 'Go on slowly.' : day < 3 ? 'It grows down into the soil.' : a ? 'In this way it pulls its 2 seed leaves out of the soil. Go on.' : 'Look at every new leaf. Where does it come from? Go on to day 10.']; }
          else v = ring[0] && ring[1] ? ['equation', 'Your rings are ready', 'Sure? Press Check. If you go back before day 8, the rings go away.'] : ['equation', 'Tap the seed leaves', `They were in the seed on day 0. ${ring[0] || ring[1] ? 'Now the other plant.' : 'Not sure? Move the Sun back.'}`];
          return { r: R0, verdict: v, table: LAB.rec(s, ['Plant', 'Seed leaves', 'Where?'], 'Sow two') };
        },
        labels: [
          { cls: 'amber', text: () => auto() || held || s.t || msg ? '' : !used.seed ? 'drag a seed into the soil' : both() && !used.sun ? 'drag the Sun' : '', at: v => used.seed ? v.set(sun.position.x + .04, ry + .035, rz) : v.set(0, GY + .02, ZS), pr: 5, lift: 6 },
          ...[0, 1].map(i => ({ cls: 'net', text: () => { const k = seeds()[i]; return k && checked() && okAt(i) ? NUM[D(k).t] === 2 ? '2 seed leaves' : '1 seed leaf' : ''; }, at: v => { const q = spots(i).find(x => x.ok); if (q) v.set(q.p[0] + (UPW[seeds()[i]] ? (i ? .235 : -.235) : (i ? .2 : -.2)), q.p[1] - (UPW[seeds()[i]] ? .05 : -.015), q.p[2]); }, pr: 4, lift: 0 }))
        ]
      };
    }
  });
})();

/* ===== tabs/3-build-the-plant ===== */
(function () {
  const K = LAB.kit, M = K.mat, P = LAB.pick, T = THREE, HP = Math.PI / 2, Q = LAB.sd, R = LAB.rts, V = LAB.vein, BX = -.33, W = .4, BH = .235, AP = W / (2 * Math.sqrt(3)), Y = { leaf: .645, seed: .4, root: .155 }, PARTS = ['leaf', 'seed', 'root'], PX = .35, GOOD = 0x1c9a50, BAD = 0xe0600c, STEP = 2 * Math.PI / 3;
  /* hidden plants: [plant, known part]. First eight fixed rounds, then always new ones */
  const FIX = [['raj', 'seed'], ['mai', 'seed'], ['rad', 'root'], ['gra', 'leaf'], ['cha', 'seed'], ['ric', 'root'], ['man', 'leaf'], ['whe', 'seed']], SEED = ['raj', 'mai', 'cha', 'whe', 'mus', 'ric'], LEAF = ['gra', 'man', 'mus', 'whe', 'hib', 'mai'], ROOT = ['rad', 'ric', 'mus', 'gra', 'hib', 'whe'];
  const CASE = i => { if (FIX[i]) return FIX[i]; const p = PARTS[Math.floor(LAB.rnd(i, 3) * 3)], L = { leaf: LEAF, seed: SEED, root: ROOT }[p]; let j = Math.floor(LAB.rnd(i, 5) * L.length); const w = CASE(i - 1)[0]; if (L[j] === w) j = (j + 1) % L.length; return [L[j], p]; };
  const type = k => R.D[k].t === 'tap' ? 'di' : 'mo', TX = { leaf: { di: 'a net', mo: 'side by side' }, seed: { di: 'two halves', mo: 'one piece' }, root: { di: 'one main root', mo: 'a bunch' } }, EX = { leaf: { di: ['hib', 'pee', 'man'], mo: ['mai', 'bam', 'whe'] }, seed: { di: ['raj', 'pea', 'cha'], mo: ['mai', 'whe', 'ric'] }, root: { di: ['mus', 'hib', 'man'], mo: ['whe', 'mai', 'gra'] } }, BG = { leaf: 0xf3ecd2, seed: 0x5d4330, root: 0x3c2818 }, css = c => '#' + ('00000' + c.toString(16)).slice(-6);
  LAB.act({
    nav: 'Build the plant', title: 'Which parts belong together?', startLabel: 'Check', hold: 3.4, keep: 9, cam: { target: [0, .385, 0], dir: [0, .1, 1], w: 1.42, wNarrow: 1.36, h: .97 },
    explain: 'A plant hides behind the cloth. You know only one part of it. Which leaf, seed and root go together? Turn the other two blocks with your finger. If all three fit, the cloth goes up.',
    params: [{ key: 'k', type: 'pad', label: 'Swipe over a block, or press', options: P(['leaf', 'Turn leaf'], ['seed', 'Turn seed'], ['root', 'Turn root'], ['new', 'Next plant']) }],
    reads: [{ k: 'leaf', label: 'Veins of the leaf', c: 'cyan' }, { k: 'seed', label: 'The seed gives', c: 'amber' }, { k: 'root', label: 'Root' }, { k: 'n', label: 'Hidden plant', c: 'net' }], table: true,
    steps: ['Look at the known part. It has a yellow frame.', 'Swipe over the other two blocks to turn them.', 'Press Check. Do all three parts fit?', 'Build more plants. Do you find a rule in My results?'],
    remember: ['Dicots have two seed leaves, and mostly a net of veins and a taproot.', 'Monocots have one seed leaf, and mostly parallel veins and fibrous roots.', 'So one part of a plant tells you about the other parts.', 'Outside, look at leaves, but do not pull plants out.'],
    auto: [{ set: { d: 1 }, say: 'This seed has two halves. What fits?' }, { set: { d: 2 }, say: 'Do these three parts fit together?' }, { set: { d: 3 }, say: 'One piece, side by side, a bunch.' }],
    note: 'Not to scale. The blocks that you turn show parts of other plants.', start: { d: '' },
    make(s, { root, b }) {
      const wd = M.satin(0x8a5a30); b.add(K.cyl(.24, .26, .022, 48), wd, [BX, .011, 0]).add(K.cyl(.012, .012, .8, 14), M.brass(), [BX, .41, 0]).add(new T.SphereGeometry(.022, 18, 12), M.brass(), [BX, .82, 0]);
      const prism = new T.CylinderGeometry(W / Math.sqrt(3) + .004, W / Math.sqrt(3) + .004, BH - .008, 3).rotateY(Math.PI), body = [M.satin(0x3f86a8), M.satin(0xb8603a), M.satin(0x6a4a30)], turn = new T.Matrix4().makeBasis(new T.Vector3(0, 1, 0), new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0));
      const paint = (g, w, h, p) => { g.fillStyle = css(BG[p]); g.fillRect(0, 0, w, h); }, plane = K.once('sbplane', () => new T.PlaneGeometry(W - .035, BH - .03));
      const back = { }; for (const p of PARTS) { back[p] = [0, 1].map(q => new T.MeshStandardMaterial({ roughness: .95, envMapIntensity: .2, map: K.canvasTex(480, 270, (g, w, h) => { paint(g, w, h, p); if (q) { g.fillStyle = p === 'leaf' ? '#2f5a3a' : '#ffe9b8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${h * .56}px system-ui,sans-serif`; g.fillText('?', w / 2, h * .44); g.font = `800 ${h * .17}px system-ui,sans-serif`; g.fillText(p, w / 2, h * .85); } }) })); }
      /* what is on a face */
      const draw = { leaf(g, k) { const w = V.D[k].w, sz = Math.min(.3 / (1 + V.D[k].stalk * .6), .185 / w), l = V.leaf(g, k, sz, { arch: 0, fold: .04, wave: .3, px: 768 }); l.rotation.x = HP; l.position.set(-sz * (1 - V.D[k].stalk * .6) / 2, 0, .008); }, seed(g, k) { const e = new T.Group(), di = Q.D[k].t === 'di'; if (di) Q.pair(e, k, .07); else Q.body(e, k, .1); e.rotation.x = HP; e.position.z = di ? .004 : .01; e.scale.y = .3; g.add(e); }, root(g, k) { const m = R.roots(g, k, .195, { flat: .16, thin: 1.5 }); m.position.set(0, .098, .02); } };
      const cache = {}, face = (p, k) => cache[p + k] || (cache[p + k] = (() => { const g = new T.Group(); draw[p](g, k); return g; })());
      const blocks = {}; PARTS.forEach((p, i) => { const g = new T.Group(); g.position.set(BX, Y[p], 0); g.add(K.mesh(prism, body[i])); g.f = [0, 1, 2].map(j => { const h = new T.Group(); h.rotation.y = j * STEP; const pl = K.mesh(plane, back[p][j ? 0 : 1], [0, 0, AP + .0045], null, false), slot = new T.Group(); slot.position.z = AP + .006; h.add(pl, slot); h.pl = pl; h.slot = slot; g.add(h); return h; }); const fm = new T.MeshBasicMaterial({ color: 0xffd21e, toneMapped: false }), fr = new T.Group(); for (const q of [-1, 1]) fr.add(K.mesh(K.box(W + .02, .009, .009), fm, [0, q * (BH / 2 - .006), 0], null, false), K.mesh(K.box(.009, BH - .012, .009), fm, [q * (W / 2 + .006), 0, 0], null, false)); fr.position.set(BX, Y[p], AP + .012); root.add(fr); g.fr = fr; g.fm = fm; root.add(g); blocks[p] = g; });
      /* closed seed on the known block: tap it and it opens */
      const known = {}, knownSeed = k => known[k] || (known[k] = (() => { const h = new T.Group(), g = Q.open(h, k); h.rotation.x = HP; h.scale.set(.085, .03, .085); h.g = g; return h; })());
      /* board with the hidden plant */
      const board = new T.Group(); board.add(K.mesh(K.rbox(.54, .8, .02, .008), M.satin(0xc89a5a), [0, .42, -.02]), K.mesh(new T.PlaneGeometry(.51, .77), new T.MeshStandardMaterial({ color: 0x2f6f98, roughness: .95, envMapIntensity: .2 }), [0, .42, -.009]), K.mesh(new T.PlaneGeometry(.51, .34), new T.MeshStandardMaterial({ color: 0x4a2f1a, roughness: 1, envMapIntensity: .15 }), [0, .205, -.008])); for (const q of [-1, 1]) board.add(K.mesh(K.rbox(.03, .1, .2, .006), M.satin(0x8a5a30), [q * .2, .02, -.02])); board.position.set(PX, 0, -.02); root.add(board);
      const plants = {}, get = k => plants[k] || (plants[k] = (() => { const g = new T.Group(); R.top(g, k, .34); const r = R.roots(g, k, .285, { flat: .25, thin: 1.15 }); r.position.z = .02; g.position.set(PX, .375, .05); root.add(g); return g; })());
      const cg = new T.PlaneGeometry(.56, .8, 48, 1), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) cp.setZ(i, .012 * Math.sin(cp.getX(i) * 70)); cg.computeVertexNormals(); const cloth = new T.Group(), sheet = K.mesh(cg.translate(0, -.4, 0), new T.MeshStandardMaterial({ color: 0xa83a52, roughness: .9, envMapIntensity: .3, side: T.DoubleSide })); const ask = K.mesh(new T.PlaneGeometry(.26, .32), new T.MeshBasicMaterial({ transparent: true, map: K.canvasTex(208, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#ffe9b8'; c.font = '800 230px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', w / 2, h * .54); }) }), [0, -.4, .02], null, false); cloth.add(sheet, ask); cloth.position.set(PX, .825, .115); root.add(cloth); b.add(K.cyl(.011, .011, .62, 14).rotateZ(HP), M.brass(), [PX, .828, .115]); for (const q of [-1, 1]) b.add(K.cyl(.009, .011, .83, 12), M.brass(), [PX + q * .3, .415, .115]);
      const plate = LAB.sep.plate(root, [PX, .055, .17], .36, .075, -.1, 520);
      let i0 = 0, pos = { leaf: 0, seed: 0, root: 0 }, held = '', x0 = 0, a0 = 0, da = 0, seen = false, was, msg = null, used = {}, shown = ''; const o = {};
      const auto = () => !!s.P.d, now = () => auto() ? { 1: ['raj', 'seed'], 2: ['mai', 'seed'], 3: ['mai', 'seed'] }[s.P.d] : CASE(i0), kind = () => now()[0], give = () => now()[1], ex = (p, t) => { const L = EX[p][t], n = auto() ? s.P.d : i0; for (let j = 0; j < 3; j++) { const k = L[(n + j) % 3]; if (k !== kind()) return k; } }, wrap = v => ((v % 3) + 3) % 3, order = () => LAB.rnd(auto() ? 1 : i0, 8) < .5 ? ['di', 'mo'] : ['mo', 'di'];
      const AP1 = { 1: [['leaf', 'di', .9], ['root', 'di', 2.4]], 2: [['leaf', 'di', .2], ['root', 'mo', .2]], 3: [['leaf', 'mo', .2], ['root', 'mo', .2]] }, idx = t => order().indexOf(t) + 1;
      const val = p => { if (p === give()) return type(kind()); if (auto()) { const q = AP1[s.P.d].find(e => e[0] === p); return s.done || s.t > q[2] + .6 ? q[1] : ''; } const w = wrap(pos[p]); return w ? order()[w - 1] : ''; }, right = () => PARTS.every(p => val(p) === type(kind())), good = p => val(p) === type(kind());
      const clean = () => { pos = { leaf: 0, seed: 0, root: 0 }; held = ''; msg = null; seen = false; for (const k in o) delete o[k]; }, change = () => { LAB.app.playing = false; msg = null; s.nudge = false; if (s.t || s.done) s.reset(); }, nm = () => R.D[kind()].n, isSeed = () => give() === 'seed';
      const open1 = () => auto() ? LAB.ease(s.done ? 99 : s.t, .1, .9) : LAB.glide(o, 'sd', seen || s.done ? 1 : 0, .004), DUR = { 1: 6, 2: 3.6, 3: 3.6 }, T1 = { 1: 4, 2: 1.4, 3: 1.4 }, chk = () => auto() ? s.done || s.t > T1[s.P.d] : s.done;
      const giveMsg = () => isSeed() ? seen ? type(kind()) === 'di' ? [`The ${nm()} seed has two halves`, 'So it has two seed leaves. What fits?'] : [`The ${nm()} grain does not split`, 'So it has one seed leaf. What fits?'] : [`This is ${{ mai: 'a maize grain', whe: 'a wheat grain', ric: 'a rice grain' }[kind()] || `a ${nm()} seed`}`, 'Tap it and it opens.'] : give() === 'leaf' ? ['This leaf is known', 'Look at its veins: a net, or side by side?'] : ['This root is known', 'One main root, or a bunch?'];
      return {
        tmax: 1.9, clock: () => auto() ? 'watch' : s.done ? 'checked' : s.t ? 'checking' : 'plant ' + (i0 + 1),
        fresh() { s.seen = 0; s.nudge = false; msg = null; if (was !== s.P.d) { was = s.P.d; clean(); } }, clear() { clean(); s.rows.length = 0; }, ready: () => { msg = null; return auto() || PARTS.every(val); },
        after() { if (!auto() && s.done && right()) LAB.once(s, () => { const t = type(kind()); return [nm(), t === 'di' ? 'two' : 'one', t === 'di' ? 'a net' : 'side by side', t === 'di' ? 'main root' : 'a bunch']; }); },
        action(k, v) { change(); if (v === 'new') { i0++; clean(); } else if (v === give()) { if (isSeed()) seen = true; msg = isSeed() ? giveMsg() : ['This part is known', 'Turn the other two blocks.']; } else { pos[v]++; used.turn = 1; } return 'stop'; },
        touch: {
          get y() { return LAB.pt.y; },
          grab(p, test) { if (LAB.app.playing && !auto()) return false; const v = LAB.pt.onZ(AP); if (!v || Math.abs(v.x - BX) > W / 2 + .03) return false; const q = PARTS.find(e => Math.abs(v.y - Y[e]) < BH / 2 + .004); if (!q) return false; if (test) return true; change(); held = q; x0 = v.x; da = 0; return true; },
          move() { const v = LAB.pt.onZ(AP); if (!held || !v || held === give()) return; da = Math.max(-1.3, Math.min(1.3, (v.x - x0) / (W * .8))); },
          up(moved) { const h = held; held = ''; if (h === give()) { if (isSeed()) seen = true; msg = moved && !isSeed() ? ['This block does not turn', 'It is the known part. Turn the other two.'] : giveMsg(); return; } if (!moved) { pos[h]++; used.turn = 1; return; } o[h] = pos[h] - da; const n = Math.abs(da) < .14 ? 0 : Math.max(1, Math.round(Math.abs(da))) * Math.sign(da); pos[h] -= n; da = 0; if (n) used.turn = 1; },
          tap() { if (LAB.pt.px([PX, .42, .13]) < 90) { change(); msg = ['A plant hides here', 'Turn the blocks until all three parts fit.']; } }
        },
        at: { block: (p, u = 0) => [BX + u * W, Y[p], AP], given: give, kind, truth: () => type(kind()), val, cloth: () => [PX, .45, .13] },
        sync() {
          const A = auto(), t = s.done ? 99 : s.t; s.tmax = A ? DUR[s.P.d] : 1.9; const key = [A ? s.P.d : 'm' + i0].join(); 
          if (key !== shown) { shown = key; for (const p of PARTS) blocks[p].f.forEach((h, j) => { h.slot.clear(); if (p === give()) { h.pl.material = back[p][0]; if (j === 0) { if (p === 'seed') h.slot.add(knownSeed(kind())); else h.slot.add(face(p, kind())); } } else { h.pl.material = back[p][j ? 0 : 1]; if (j) h.slot.add(face(p, ex(p, order()[j - 1]))); } }); }
          const c = chk(), all = right(), wob = c && !all ? (A ? LAB.ease(t, 1.4, 1.6) * (1 - LAB.ease(t, 2.4, 2.8)) : 0) : 0, sh = !A && s.t > .2 && !s.done ? LAB.ease(s.t, .2, .4) * (1 - LAB.ease(s.t, 1.2, 1.5)) : wob;
          for (const p of PARTS) { let v; if (p === give()) v = 0; else if (A) { const q = AP1[s.P.d].find(e => e[0] === p); v = idx(q[1]) * LAB.ease(t, q[2], q[2] + .6); } else if (held === p) v = pos[p] - da; else v = LAB.glide(o, p, pos[p], .004); const g = blocks[p]; g.rotation.y = -v * STEP + .07 * sh * Math.sin(s.k * 26 + Y[p] * 9); g.fr.visible = p === give() || c || held === p; g.fm.color.setHex(c && p !== give() ? good(p) ? GOOD : BAD : 0xffd21e); }
          if (isSeed()) { const u = open1(), k = kind(), h = knownSeed(k), di = Q.D[k].t === 'di'; h.g.put({ peel: di ? Math.min(1, u * 2.5) : 0, away: 0, fold: di ? LAB.ease(u, .35, 1) : 0, tilt: di ? 0 : .5 * Math.sin(Math.PI * Math.min(1, u)) }); h.g.children[2].visible = di && u < .42; h.position.set(di ? -(Q.edge(k) + .03) * .085 * LAB.ease(u, .35, 1) : 0, 0, .004); }
          const up1 = A ? all ? LAB.ease(t, T1[s.P.d], T1[s.P.d] + 1) : 0 : LAB.glide(o, 'up', s.done && all ? 1 : 0, .003); cloth.scale.y = Math.max(.06, 1 - .94 * up1); ask.visible = up1 < .1; cloth.rotation.z = .02 * sh * Math.sin(s.k * 20); for (const k in plants) plants[k].visible = false; if (up1 > .02) get(kind()).visible = true; plate.visible = up1 > .6; if (plate.visible) plate.put([nm() + ' plant'], css(GOOD)); o.v = up1;
        },
        read() {
          const A = auto(), k = kind(), t = type(k), c = chk(), all = right(), d = c && all; let v; const word = p => { const e = val(p); return p === 'seed' && p === give() && !A && !seen && !s.done ? '?' : p !== 'seed' && p === give() && !d ? 'look at it' : e ? TX[p][e] : '?'; }, bad = PARTS.find(p => val(p) && !good(p));
          const known = give() === 'seed' ? t === 'di' ? 'The seed has two halves' : 'The grain stays in one piece' : give() === 'leaf' ? t === 'di' ? 'The veins of the leaf make a net' : 'The veins of the leaf run side by side' : t === 'di' ? 'The plant has one main root' : 'The plant has a bunch of thin roots', R1 = ['equation rest', `Yes! It is a ${nm()} plant`, (t === 'di' ? 'Two seed leaves, a net of veins and a taproot: a dicot.' : 'One seed leaf, parallel veins and fibrous roots: a monocot.') + (k === 'rad' ? ' And we eat this root!' : '')], NO = ['equation', 'What a strange plant!', `${known}. ${{ leaf: 'Do these veins fit?', seed: 'Does this seed fit?', root: 'Does this root fit?' }[bad]} ${PARTS.filter(p => !good(p)).length > 1 ? 'Turn both orange blocks.' : 'Turn the orange block.'}`];
          if (A) v = c ? all ? R1 : NO : s.P.d === 1 ? ['equation', 'A rajma seed: two halves', 'Which veins and which root belong to it?'] : ['equation', 'A maize grain: one piece', 'Which veins and which root belong to it?'];
          else if (msg && !s.t) v = ['equation', ...msg]; else if (s.nudge) v = ['equation', 'A part is missing', `Turn the ${PARTS.filter(p => !val(p)).join(' block and the ')} block.`];
          else if (s.done) v = all ? [R1[0], R1[1], R1[2] + ' Press Next plant.'] : NO; else if (s.t) v = ['equation', 'Do the parts fit?', 'Watch the cloth.'];
          else if (PARTS.every(val)) v = ['equation', 'Your plant is ready', 'Do all three parts belong together? Press Check.']; else v = ['equation', `Known: its ${give()}`, isSeed() && !seen ? `Tap the ${nm()} seed. Does it open? Then turn the other two blocks.` : 'Turn the other two blocks. Which parts fit?'];
          return { r: { leaf: word('leaf'), seed: word('seed'), root: word('root'), n: d ? nm() : '?' }, verdict: v, table: LAB.rec(s, ['Plant', 'Seed leaves', 'Veins', 'Root'], 'Build one') };
        },
        labels: [
          { cls: 'amber', text: () => auto() || held || s.t || msg ? '' : isSeed() && !seen && !used.turn ? 'tap the seed' : !used.turn ? 'swipe here to turn' : '', at: v => { const p = isSeed() && !seen ? 'seed' : give() === 'leaf' ? 'root' : 'leaf'; isSeed() && !seen ? v.set(BX + .33, Y[p] - .03, AP + .02) : v.set(BX, Y[p] - .1, AP + .02); }, pr: 5, lift: 0 },
          { cls: 'net', text: () => o.v > .97 && kind() === 'rad' ? 'we eat this root' : '', at: v => v.set(PX + .1, .2, .12), pr: 3, lift: 0 }
        ]
      };
    }
  });
})();

/* ===== tabs/4-challenge ===== */
LAB.quiz({
  title: 'Seed detective', explain: 'Five short problems about seeds.', note: 'Everyday cases.',
  params: [{ key: 'n', type: 'range', label: 'Whole seeds', min: 0, max: 24, step: 1, dec: 0, unit: 'seeds', def: 0, fmt: v => v + (v === 1 ? ' seed' : ' seeds') }, { key: 'a', type: 'choice', label: 'Its seed', options: LAB.pick('has 2 halves', 'has 3 parts', 'is one piece') }, { key: 'b', type: 'choice', label: 'They are', options: LAB.pick('at the top', 'in the soil', 'in the flower') }, { key: 'c', type: 'range', label: 'Seeds that open', min: 0, max: 20, step: 1, dec: 0, unit: 'seeds', def: 0, fmt: v => v + (v === 1 ? ' seed' : ' seeds') }, { key: 'e', type: 'choice', label: 'Its root is mostly', options: LAB.pick('a taproot', 'fibrous', 'an onion bulb') }],
  missions: {
    1: { n: 'The dal puzzle', q: 'Chana dal is made from chana seeds. The coat comes off and each seed splits. Asha counts 12 whole pieces of dal. From how many seeds do they come?', use: ['n'], check: P => P.n === 6 || (P.n === 12 ? 'One piece of dal is only one half of a seed.' : P.n === 24 ? 'Turn it around: two pieces come from one seed.' : P.n < 6 ? 'Too few. Each seed gives 2 pieces.' : 'Too many. Each seed gives 2 pieces.'), eff: 'Each seed has 2 halves, and 6 × 2 = 12. So each piece of dal is one seed leaf!' },
    2: { n: 'The striped leaf', q: 'Kabir finds a plant with long leaves. The veins run side by side. What is its seed mostly like?', use: ['a'], check: P => P.a === 'is one piece' || (P.a === 'has 2 halves' ? 'That fits a net of veins. These veins run side by side.' : 'We know seeds with one or with two seed leaves.'), eff: 'Parallel veins: mostly a monocot. Its seed stays in one piece.' },
    3: { n: 'Pea on day 10', q: 'Meera sowed a pea. After ten days she sees small green leaves. Where are the two seed leaves of the pea?', use: ['b'], check: P => P.b === 'in the soil' || (P.b === 'at the top' ? 'The top leaves came later. Remember the pea behind the glass.' : 'A young pea plant has no flower yet.'), eff: 'The seed leaves of the pea stay in the soil and feed the young plant.' },
    4: { n: 'The mixed tray', q: 'On a tray lie 5 chana, 4 maize, 3 rajma and 6 rice seeds. Riya soaks them all. How many will open into two halves?', use: ['c'], check: P => P.c === 8 || (P.c === 5 || P.c === 3 ? 'Two kinds on the tray are dicots. Add both.' : P.c === 18 ? 'Not all of them. Maize and rice stay in one piece.' : P.c < 8 ? 'Too few. Think of chana and rajma.' : 'Too many. Maize and rice stay in one piece.'), eff: '5 chana and 3 rajma: 5 + 3 = 8.' },
    5: { n: 'The unknown seed', q: 'Grandmother gives Arun a seed that he does not know. He soaks it and it opens into two halves. What will the root of the plant mostly be like?', use: ['e'], check: P => P.e === 'a taproot' || (P.e === 'fibrous' ? 'That fits a seed that stays in one piece.' : 'An onion bulb is not a root.'), eff: 'Two halves: a dicot. Dicots mostly have a taproot.' }
  },
  steps: ['Read the problem slowly.', 'Think of the seeds that you have opened.', 'Choose your answer.', 'Press Check.'], remember: ['Dicot: two seed leaves. Monocot: one seed leaf.', 'Each piece of chana dal is one seed leaf.', 'The seed leaves of the pea stay in the soil.', 'Leaf, seed and root mostly go together.'],
  auto: [{ set: { m: 1, n: 12 }, say: 'Not yet: one piece is only half a seed.' }, { set: { m: 3, b: 'in the soil' }, say: 'The pea keeps its seed leaves in the soil.' }, { set: { m: 5, e: 'fibrous' }, say: 'Not yet: two halves mean a dicot.' }]
}, { 1: [['pieces of dal', '12', ''], ['one seed', 'splits', 'and has a coat'], ['chana', '6', 'seeds']], 2: [['leaf', 'long', ''], ['its veins', 'lines', 'side by side'], ['seed', 'one piece', 'one seed leaf']], 3: [['plant', 'pea', 'day 10'], ['you see', 'leaves', 'small, green'], ['seed leaves', 'in the soil', '2']], 4: [['tray', '5 + 3', 'chana, rajma'], ['tray', '4 + 6', 'maize, rice'], ['open', '8', 'seeds']], 5: [['seed', '?', 'not known'], ['soaked', 'opens', 'two halves'], ['root', 'taproot', 'mostly']] }, { n: '', c: '' });

/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width:820px),(max-height:519px),(max-width:1099px) and (max-height:599px)'); // small screens show the main result on the 3D view
  const PAGES = ['open','sow','build','challenge'];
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

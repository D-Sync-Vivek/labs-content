/* Levels of Organisation. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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
  }, CLEAR = ['lungg', 'drop', 'hotm', 'cartg', 'slime', 'dye', 'soilg', 'stemg', 'wbcg', 'waxy', 'lampg', 'glowg', 'cornea', 'liqw', 'liqi', 'sol', 'wallg', 'acell', 'pcellg', 'lysog', 'glass', 'clear', 'glow', 'water', 'amem', 'pmem', 'chmem', 'zona', 'cwallg', 'bodyg', 'vac', 'broth'], SHADED = n => !CLEAR.includes(n), MC = {};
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
  const heartNet = (s, par, nx, ny, nz, k) => { const N = nx * ny * nz, c = copies(s, par, 'heartc', 'cell', N), n = copies(s, par, 'heartc', 'nuc', N); c.L.forEach(q => { q.o.castShadow = q.o.receiveShadow = true; }); const J = many(s, par, cyl(.037 * k, .010, 20).rotateZ(PI / 2), K.material('artk'), N); let i = 0; for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++, i++) { const X = (x - (nx - 1) / 2 + ((y + z) % 2 ? .25 : -.25)) * .335 * k, Y = (y - (ny - 1) / 2) * .098 * k, Z = (z - (nz - 1) / 2) * .092 * k; c.set(i, mat(X, Y, Z, 0, 0, 0, k)); n.set(i, mat(X, Y, Z, 0, 0, 0, k)); J.set(i, mat(X + .170 * k, Y + .008 * k, Z)); } c.done(); n.done(); J.done(); };
  const GREY = new T.Color(0xb4b8bb);
  /* ---------- the transparent body and its organs (height 1, feet at y = 0) ---------- */
  const SYS = LAB.SYS = { dig: ['gullet', 'stomach', 'liver', 'pancreas', 'small', 'colon'], air: ['airway', 'lungs', 'dia'], blood: ['heart', 'arts', 'veins'], exc: ['kid', 'blad'], ner: ['brain', 'nerv'] };
  const bodyOf = (s, par, k, bust) => {
    const g = new T.Group(); g.scale.setScalar(k); par.add(g); const O = {}, cut = bust ? 'if(vCy<.4552)discard;' : '';
    const add = (n, set, parts, pos, sc, ry = 0) => { const q = new T.Group(); for (const p of parts) { const sw = {}, geo = window.LAB_ASSETS[set].geo[p]; for (const m in geo) { const c = own(s, m); if (cut && set === 'human') K.patch(c, 'cut', { vh: 'varying float vCy;', v: 'vCy=position.y;', fh: 'varying float vCy;', f: cut }); sw[m] = c; } q.add(K.part(set, p, sw)); } q.position.set(...pos); q.scale.setScalar(sc); q.rotation.y = ry; g.add(q); O[n] = q; return q; };
    for (const n of ['gullet', 'liver', 'colon', 'small', 'pancreas', 'dia', 'kid', 'blad', 'airway', 'lungs', 'arts', 'veins', 'nerv']) add(n, 'human', [n], [0, 0, 0], 1); add('stomach', 'stomach', ['out', 'lin'], [.016, .628, .022], .115); add('heart', 'heart', ['body', 'atr', 'art', 'vein', 'cor'], [.012, .722, .022], .088); add('brain', 'refl', ['brain'], [0, .950, -.004], .158, -PI / 2);
    const lg = O.lungs; lg.children[0].position.set(0, -.737, 0); lg.position.y = .737; O.heart.userData.k = .088; const sk = K.part('human', bust ? 'bust' : 'full'); sk.children.forEach(c => { c.renderOrder = 9; c.castShadow = false; }); g.add(sk); if (!bust) { const sh = K.mesh(cyl(.105, .012, 48), K.material('white'), [0, -.006, .02]); g.add(sh); }
    return { g, O, show(list) { for (const n in O) O[n].visible = list.includes(n); }, beat(p) { const e = 1 - .10 * pow(max(0, sin(p * TAU)), 2); O.heart.scale.setScalar(.088 * e); }, breathe(p) { const e = .5 - .5 * cos(p * TAU); O.lungs.scale.set(1 + .06 * e, 1 + .08 * e, 1 + .10 * e); O.lungs.position.y = .737 - .006 * e; O.dia.position.y = -.010 * e; } };
  };
  const ALL = Object.values(SYS).flat(), line = P => new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p)), false, 'centripetal');

  /* ---------- 1 five levels ---------- */
  /* pictures of one level; the smaller one shrinks to its place p with the size k in the next one */
  const spindle = s => { const g = new T.Group(), pt = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pt.push(new T.Vector2(.004 + .105 * pow(sin(PI * u), 1.5) * (1 + .05 * sin(u * 30)), (u - .5) * 1.10)); } const m = K.mesh(lit(new T.LatheGeometry(pt, 48).rotateZ(PI / 2)), K.material('smm')); g.add(m); const n = K.mesh(sph(.052, 28, 20), K.material('nucleus'), [0, .012, .085]); n.scale.set(2.1, .85, .7); g.add(n); return g; };
  const plantOf = (roots) => { const g = new T.Group(), st = K.part('plantfull', 'stem'); st.scale.set(1.1, 1, 1.1); g.add(st); [[.22, .3, .44], [.36, 2.5, .42], [.50, 4.6, .38], [.62, 1.3, .33], [.74, 3.4, .27], [.85, 5.4, .20]].forEach(([y, a, k]) => { const l = K.part('plantfull', 'leaf'); l.position.set(0, y, 0); l.rotation.set(0, a, .28); l.scale.setScalar(k); g.add(l); }); const f = K.part('plantfull', 'flower'); f.position.set(0, 1.0, 0); f.rotation.x = .55; f.scale.setScalar(.34); g.add(f); if (roots) g.add(K.part('plantfull', 'roots')); return g; };
  const CH = {
    stomach: [{ make: spindle, p: [.02, .035, .07], k: .33 }, { make: s => { const q = K.part('mus', 'sm'); q.scale.setScalar(.98); return q; }, p: [-.13, -.10, .10], k: .16 }, { make: () => { const q = new T.Group(), a = K.part('stomach', 'out'), b = K.part('stomach', 'lin'); a.position.y = b.position.y = -.12; q.add(a, b); q.scale.setScalar(1.02); return q; }, p: [.03, .185, .03], k: .17 }, { make: s => { const b = bodyOf(s, new T.Group(), 2.05, true); b.show(SYS.dig); b.g.position.y = -1.50; const q = new T.Group(); q.add(b.g); return q; }, p: [0, .12, 0], k: .56 }, { make: s => { const b = bodyOf(s, new T.Group(), 1.24); b.show(ALL); b.g.position.y = -.62; const q = new T.Group(); q.add(b.g); q.userData.b = b; return q; } }],
    heart: [{ make: s => { const q = new T.Group(); q.add(K.part('heartc', 'cell'), K.part('heartc', 'nuc')); q.scale.setScalar(2.5); const w = new T.Group(); w.add(q); return w; }, p: [.05, 0, .1], k: .30 }, { make: s => { const q = new T.Group(); heartNet(s, q, 4, 4, 3, .82); return q; }, p: [.06, -.10, .16], k: .20 }, { make: () => { const q = new T.Group(); ['body', 'atr', 'art', 'vein', 'cor'].forEach(n => q.add(K.part('heart', n))); q.position.y = -.12; const w = new T.Group(); w.add(q); w.userData.beat = q; return w; }, p: [.015, .28, .03], k: .115 }, { make: s => { const b = bodyOf(s, new T.Group(), 1.24); b.show(SYS.blood); b.g.position.y = -.62; const q = new T.Group(); q.add(b.g); q.userData.b = b; return q; }, p: [0, 0, 0], k: .9 }, { make: s => { const b = bodyOf(s, new T.Group(), 1.24); b.show(ALL); b.g.position.y = -.62; const q = new T.Group(); q.add(b.g); q.userData.b = b; return q; } }],
    leaf: [{ make: () => { const q = K.part('pali', 'c0'); q.scale.setScalar(1.45); const w = new T.Group(); w.add(q); return w; }, p: [0, 0, .09], k: .58 }, { make: s => { const q = new T.Group(); for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) { const c = K.part('pali', 'c' + (i * 2 + j) % 4); c.position.set((i - 3 + (j % 2) * .5) * .155, .01 * sin(i * 3 + j), -.145 * j + .1); q.add(c); } q.scale.setScalar(.92); const w = new T.Group(); w.add(q); return w; }, p: [.05, .04, .03], k: .11 }, { make: () => { const q = K.part('plantfull', 'leaf'); q.position.set(-.55, 0, 0); q.rotation.set(1.0, 0, .0); const w = new T.Group(); w.add(q); w.scale.setScalar(1.05); return w; }, p: [-.16, -.16, .06], k: .36 }, { make: () => { const q = plantOf(false); q.position.y = -.56; q.scale.setScalar(1.08); const w = new T.Group(); w.add(q); return w; }, p: [0, .16, 0], k: .66 }, { make: () => { const w = new T.Group(), q = plantOf(true); q.scale.setScalar(.72); q.position.y = -.10; w.add(q); return w; } }]
  };
  LAB.CH = CH;
  R.zoomer = (s, X) => {
    const g = group(s, X), H = new T.Group(), cx = -.36, cy = .80; H.position.set(cx, cy, .02); g.add(H); const S = {}, N = 5; const ped = K.mesh(cyl(.40, .030, 96), K.material('white'), [cx, .015, .02]), rg = K.mesh(lit(new T.TorusGeometry(.385, .0055, 12, 96).rotateX(PI / 2)), lamp(s, 0x12b5d6), [cx, .031, .02], false); g.add(ped, rg);
    /* a staircase of five steps; the lit step shows the level */
    const ST = Array.from({ length: N }, (_, i) => { const h = .07 + i * .075, b = block(.118, h, .20, K.material('white')); b.position.set(.27 + i * .122, h / 2, .20); g.add(b); const l = block(.100, .008, .18, null), m = lamp(s, 0x9fb0bd); l.material = m; l.position.set(.27 + i * .122, h + .004, .20); l.castShadow = false; g.add(l); return { m, h, x: .27 + i * .122 }; }), ball = K.mesh(sph(.032, 28, 20), lamp(s, 0xffb21a), null, false); g.add(ball);
    const get = (c, i) => { const k = c + i; if (!S[k]) { const q = CH[c][i].make(s), w = new T.Group(); w.add(q); H.add(w); S[k] = { w, q }; } return S[k]; };
    const r = base({ g, at: { m: no, part: no, step: no }, own: { init() { }, end: () => T0 + (r.P.l > 1 ? 6.2 : 4), draw(t) { const P = r.P, l = P.l, u = max(0, t - T0), z = l > 1 ? smooth((u - .7) / 2.4) : 1; r.z = z; for (const k in S) S[k].w.visible = false; const c = CH[P.c], b = get(P.c, l - 1), turn = .28 * sin(t * .5), sc = l > 1 ? smooth((z - .25) / .75) : smooth(u / .6 + .3); b.w.visible = sc > .002; b.w.scale.setScalar(max(.002, sc)); b.w.rotation.y = turn; const A = l > 1 ? c[l - 2] : null; if (A) { const a = get(P.c, l - 2), k = lerp(1, A.k, z), m = smooth(z * 1.3); a.w.visible = z < .995; a.w.scale.setScalar(k * (z > .9 ? 1 - smooth((z - .9) / .1) * .98 : 1)); const p = V1.set(...A.p).applyAxisAngle(UP, turn); a.w.position.set(p.x * m, p.y * m, p.z * m + .12 * sin(PI * z)); a.w.rotation.y = turn; b.w.position.set(p.x * (1 - sc), p.y * (1 - sc), p.z * (1 - sc)); r.at.part = z > .35 && z < .93 ? [X + cx + a.w.position.x, cy + a.w.position.y, .1] : no; } else { b.w.position.set(0, 0, 0); r.at.part = no; }
      const q = b.q.userData; if (q.beat) q.beat.scale.setScalar(1 - .06 * pow(max(0, sin(t * 7.3)), 2)); if (q.b) { q.b.beat(t * 1.17); q.b.breathe(t * .22); }
      const e = l > 1 ? smooth((u - .7) / 2.4) : 1, i0 = max(0, l - 2), i1 = l - 1, f = l > 1 ? e : 1; ST.forEach((q, i) => q.m.color.setHex(i === (f > .5 ? i1 : i0) ? 0x12b5d6 : 0x9fb0bd)); ball.position.set(lerp(ST[i0].x, ST[i1].x, f), lerp(ST[i0].h, ST[i1].h, f) + .042 + .14 * sin(PI * f) * (l > 1 ? 1 : 0), .20); r.at.step = [X + ball.position.x, ball.position.y + .04, .2]; r.at.m = [X + cx, cy + ({ stomach: [.12, .20, .48, .54, .62], heart: [.20, .24, .50, .62, .62], leaf: [.47, .32, .30, .56, .66] })[P.c][l - 1], .05]; } } }); return r;
  };

  /* ---------- 2 the stomach and its wall ---------- */
  const LAY = LAB.LAY = { w6: 'cover', w5: 'mus', wn: 'ner', w4: 'mus', w3: 'mus', w2: 'con', w1: 'lin' };
  R.organ = (s, X) => {
    const g = group(s, X), H = new T.Group(); H.position.set(-.62, .70, 0); H.scale.setScalar(1.12); g.add(H); const U = { uT: { value: 0 }, uK: { value: 0 } }, code = '{float w=.5+.5*sin(position.y*11.+uT);float k=uK*w*w*(1.-smoothstep(.20,.36,position.y))*smoothstep(-.30,-.05,position.x+.12);vec2 c=vec2(.09,.0)+vec2(-.10,0.)*smoothstep(.0,-.18,position.y);transformed.xz-=k*(position.xz-c);}'; H.add(bent(s, 'stomach', 'out', 'st', U, code, null, ['stom']), bent(s, 'stomach', 'lin', 'st', U, code, null, ['rugm'])); const S2 = {}; H.children.forEach(o => o.children.forEach(c => { S2[c.name] = c.material; }));
    const col = [S2.stom.color.clone(), S2.rugm.color.clone()]; post(g, -.97, .39, -.02, .9); post(g, -.50, .40, -.02, .9); const rnd = K.rng(4), F = Array.from({ length: 60 }, (_, i) => ({ a: rnd() * TAU, q: sqrt(rnd()), y: rnd(), s: .5 + rnd() * .8, z: rnd() })), fo = many(s, H, lit(new T.IcosahedronGeometry(.017, 2)), K.material('food'), 60, true), acid = K.mesh(lit(new T.SphereGeometry(1, 40, 24)), own(s, 'slime')); acid.scale.set(.125, .11, .11); acid.position.set(.06, -.075, .0); acid.renderOrder = 6; H.add(acid);
    const W = new T.Group(); W.position.set(.36, .36, .06); W.rotation.y = -.30; W.scale.setScalar(1.12); g.add(W); const L = {}, hs = { w6: .014, w5: .034, wn: .013, w4: .034, w3: .034, w2: .050, w1: .055 }; for (const n in LAY) { const sw = {}, geo = window.LAB_ASSETS.stomach.geo[n]; for (const m in geo) sw[m] = own(s, m); const o = K.part('stomach', n, sw); W.add(o); L[n] = { o, sw, c: Object.fromEntries(Object.entries(sw).map(([k, m]) => [k, m.color.clone()])) }; } for (const x of [-.18, .18]) post(g, .36 + x, .35, .06, .9); const sp = many(s, W, sph(.0085, 12, 9), lamp(s, 0xffe04a), 10), rb = copies(s, W, 'blood', 'rbc', 14); const rod = K.mesh(cyl(.0035, 1, 8), K.material('dark'), null, false); g.add(rod);
    const r = base({ g, at: { sto: no, lay: no, food: no, wall: no, tag: no }, own: { init() { }, end: () => T0 + 7, draw(t) { const P = r.P, u = max(0, t - T0), k = P.k, bad = P.on === 'no', e = smooth(u / .8), gap = P.g / 100 * .098 * smooth(u / 1.1 + .15); let y = 0; for (const n in LAY) { const q = L[n], on = LAY[n] === k; q.o.position.y = y; if (on && n !== 'w5' && n !== 'w3') r.ly = y + hs[n] / 2; const move = LAY[n] === 'mus' && !(bad && (k === 'mus')) ? .012 * sin(t * 2.2 + (n === 'w4' ? 1 : 0)) : 0; q.o.scale.set(1 + (n === 'w5' || n === 'w3' ? -abs(move) : 0), 1, 1 + (n === 'w4' ? -abs(move) : 0)); y += hs[n] + gap; for (const m in q.sw) { q.sw[m].color.copy(q.c[m]); if (!on) q.sw[m].color.lerp(GREY, .38 * e); else if (bad) q.sw[m].color.lerp(new T.Color(0x4a4a50), .70 * e); } }
      const still = bad && k === 'mus', weak = bad && k === 'ner', amp = (still ? .22 * (1 - e) : weak ? lerp(.22, .10, e) : .22); if (r.t0 !== undefined && t < r.t0) r.ph = 0; r.t0 = t; U.uT.value = u * (weak ? 2.6 + 1.4 * sin(u * 3.1) / 3 : 2.6); U.uK.value = amp; S2.stom.color.copy(col[0]); S2.rugm.color.copy(col[1]); if (bad && k === 'lin') S2.rugm.color.lerp(new T.Color(0x7a0d10), .75 * e); if (bad && k === 'con') { S2.stom.color.lerp(new T.Color(0xa7a0a4), .65 * e); S2.rugm.color.lerp(new T.Color(0xa59aa0), .65 * e); } if (bad && k === 'cover') S2.stom.color.lerp(new T.Color(0xb01818), .5 * e);
      const mv = still ? 1 - e : weak ? .5 : 1, sm = still ? 1 : lerp(1, .55, u / 7), th = still ? min(u, .5) : u * mv; F.forEach((f, i) => { const a = f.a + th * 1.5 * (i % 2 ? 1 : -.7), R1 = .095 * f.q, yy = -.12 + .17 * f.y * (still ? .75 : 1) + (still ? 0 : .025 * sin(th * 2.2 + i)); fo.set(i, mat(.075 + R1 * cos(a) - .05 * smooth((-.06 - yy) / .1), yy, .01 + R1 * sin(a) * .8, a, i, 0, f.s * (i % 3 ? sm : still ? 1 : lerp(1, .8, u / 7)))); }); fo.done(); acid.position.x = .065 + (still ? 0 : .012 * sin(u * 2.6)); acid.scale.set(.125 * (1 - amp * .3 * (1 + sin(u * 2.6))), .105, .11);
      const yn = L.wn.o.position.y + .012, ns = !(bad && k === 'ner'); for (let i = 0; i < 10; i++) { const w = (i / 10 + t * .45) % 1; sp.put(i, -.21 + .42 * w, yn, -.13 + (i % 5) * .066, ns && u > 0 && gap > .02 ? smooth(w * 10) * smooth((1 - w) * 10) : 0); } sp.done(); const yb = L.w2.o.position.y + .056, bl = !(bad && k === 'con'); for (let i = 0; i < 14; i++) { const w = (i / 14 + (bl ? t * .14 : 0)) % 1; rb.set(i, gap > .02 ? mat(-.22 + .44 * w, yb + .004, i % 2 ? .072 : -.09 + .012 * sin(w * 6), i, i * 2, 0, .016) : null); } rb.done();
      const wy = .36 + 1.12 * (r.ly || 0), A = new T.Vector3(-.62 + .10 * 1.12 + .22, .70, .10), B = new T.Vector3(.36 - .27, .36 + 1.12 * y * .45, .10), d = B.clone().sub(A); rod.position.copy(A).addScaledVector(d, .5); rod.scale.y = d.length(); rod.quaternion.setFromUnitVectors(UP, d.normalize()); r.at.sto = [X - .54, 1.28, 0]; r.at.lay = [X + .36 + .27, wy, .10]; r.at.food = [X - .54, .66, .16]; r.at.wall = [X + .36, .36 + 1.12 * y + .02, .06]; r.at.tag = [X + .12, wy, .24]; } } }); return r;
  };

  /* ---------- 3 organ systems and a journey through them ---------- */
  /* stations: [label, place on the way 0..1, time there, organ] */
  const J = LAB.JOUR = {
    dig: { way: [[0, .890, .062], [0, .886, .030], [0, .868, .004], [0, .82, -.010], [.004, .74, -.012], [.0235, .688, .020], [.032, .655, .026], [.026, .620, .026], [-.004, .610, .026], [-.021, .598, .022], [-.030, .586, .012], [-.036, .571, .032], [.036, .571, .032], [.038, .559, .032], [-.036, .559, .032], [-.036, .547, .032], [.036, .547, .032], [.036, .535, .032], [-.036, .535, .030], [-.055, .525, .018], [-.061, .585, .014], [-.055, .608, .018], [0, .578, .046], [.056, .621, .014], [.063, .585, .010], [.056, .527, .012], [.010, .515, 0], [0, .480, -.014]], st: [['Mouth', .05, 'about a minute', ''], ['Food pipe', .20, 'about 10 seconds', 'gullet'], ['Stomach', .32, 'some hours', 'stomach'], ['Small intestine', .70, '3 to 7 hours', 'small'], ['Large intestine', 1, 'about a day', 'colon']] },
    air: { way: [[0, .912, .085], [0, .905, .050], [0, .894, .022], [0, .872, .010], [0, .83, .006], [0, .775, -.002], [.018, .757, 0], [.038, .738, .004], [.055, .715, .012], [.062, .705, .018], [.055, .715, .010], [.038, .738, .0], [.018, .757, -.004], [0, .775, -.006], [0, .83, .002], [0, .872, .008], [0, .894, .020], [0, .905, .050], [0, .912, .085]], st: [['Nose', .10, 'air is warmed and cleaned', ''], ['Windpipe', .32, 'tube with cartilage rings', 'airway'], ['Lung', .68, 'oxygen in, carbon dioxide out', 'lungs'], ['Out again', 1, 'one breath: about 5 seconds', 'airway']] },
    blood: { way: [[-.006, .728, .032], [.004, .716, .036], [.012, .735, .034], [.030, .752, .012], [.052, .735, .012], [.036, .728, .0], [.020, .728, .012], [.020, .705, .030], [.012, .735, .024], [.010, .765, .012], [.040, .806, .008], [.095, .802, .008], [.128, .745, .010], [.150, .68, .010], [.163, .622, .012], [.182, .540, .014], [.160, .625, .006], [.147, .68, .0], [.125, .745, -.002], [.092, .798, -.004], [.038, .800, -.002], [-.004, .775, .006], [-.006, .728, .032]], st: [['Right heart', .07, 'pumps blood to the lungs', 'heart'], ['Lungs', .20, 'blood takes up oxygen', ''], ['Left heart', .30, 'pumps blood to the body', 'heart'], ['Arteries', .62, 'oxygen for the muscles', 'arts'], ['Veins', 1, 'one round at rest: about 1 min', 'veins']] },
    exc: { way: [[.004, .735, .010], [.004, .70, -.018], [.004, .64, -.018], [.022, .634, -.024], [.044, .634, -.024], [.050, .625, -.020], [.038, .628, -.018], [.028, .612, -.018], [.026, .57, -.012], [.020, .525, 0], [.010, .507, .012], [0, .503, .022], [0, .490, .016], [0, .470, .014]], st: [['Artery', .30, 'brings blood to the kidney', 'arts'], ['Kidney', .52, 'filters about 180 L a day', 'kid'], ['Urine tube', .84, 'leads to the bladder', 'kid'], ['Bladder', 1, 'stores 1 to 2 L a day', 'blad']] },
    ner: { way: [[.020, .930, .062], [.018, .938, .030], [.006, .950, -.030], [.0, .958, .0], [.006, .966, .020], [0, .935, -.010], [0, .905, -.016], [0, .87, -.022], [0, .84, -.028], [.05, .815, -.012], [.108, .795, -.008], [.135, .735, -.008], [.160, .632, -.010], [.182, .55, .004], [.198, .475, .012]], st: [['Eye', .12, 'sees the ball', ''], ['Brain', .32, 'decides: about 150 ms', 'brain'], ['Spinal cord', .50, 'passes the order on', 'nerv'], ['Arm nerve', 1, 'about 10 ms to the hand', 'nerv']] }
  };
  R.systems = (s, X) => {
    const g = group(s, X), H = new T.Group(), k = 2.45, y0 = .150 - .455 * k; H.position.set(-.40, y0, 0); g.add(H); const b = bodyOf(s, H, k, true), pl = K.mesh(cyl(.33, .12, 96), K.material('white'), [-.40, .06, 0]); pl.scale.z = .75; g.add(pl); const ring = K.mesh(lit(new T.TorusGeometry(.33, .005, 12, 96).rotateX(PI / 2)), lamp(s, 0x12b5d6), [-.40, .121, 0], false); ring.scale.z = .75; g.add(ring);
    const top = (m) => { m.depthTest = false; m.transparent = true; return m; }, dot = K.mesh(sph(.0068, 20, 14), top(lamp(s, 0xffd21a)), null, false), hal = K.mesh(sph(.0125, 20, 14), top(lamp(s, 0xffb400, .35)), null, false); dot.renderOrder = 21; hal.renderOrder = 20; b.g.add(dot, hal); const tr = many(s, b.g, sph(.0030, 10, 8), top(lamp(s, 0xffd21a, .75)), 26); tr.o.renderOrder = 19; const CV = {}; for (const q in J) CV[q] = line(J[q].way); const mats = {}; for (const n in b.O) { mats[n] = []; b.O[n].traverse(o => { if (o.isMesh) mats[n].push([o.material, o.material.color.clone()]); }); } const ball = K.mesh(sph(.026, 30, 20), K.material('cred'), null, true); b.g.add(ball);
    const r = base({ g, at: { dot: no, sys: no }, own: { init() { }, end: () => T0 + 9, draw(t) { const P = r.P, q = P.k, u = max(0, t - T0), f = clamp((u - .6) / 7.6, 0, 1), C = CV[q], S = J[q].st; if (r.sh !== q) { r.sh = q; b.show(q === 'exc' ? ['kid', 'blad', 'arts'] : SYS[q]); } let i = 0; const n = S.length, seg = f * n; i = min(n - 1, floor(seg)); const a = i ? S[i - 1][1] : 0, w = lerp(a, S[i][1], clamp(seg - i, 0, 1)); r.i = i; r.f = f; C.getPointAt(clamp(w, 0, 1), V1); dot.position.copy(V1); hal.position.copy(V1); hal.scale.setScalar(1 + .25 * sin(t * 8)); const on = u > .2; dot.visible = hal.visible = on; const hex = q === 'blood' ? (w > .16 && w < .66 ? 0xff2a2a : 0x4a7cff) : q === 'air' ? (w < .5 ? 0x25b7ff : 0x8a96a6) : q === 'exc' ? (w < .45 ? 0xff2a2a : 0xffd21a) : q === 'ner' ? 0xffe04a : 0xff8a1a; dot.material.color.setHex(hex); hal.material.color.setHex(hex); tr.o.material.color.setHex(hex); const px = [V1.x, V1.y, V1.z]; for (let j = 0; j < 26; j++) { const e = w - j * .008 - .012; if (e <= 0 || !on || f >= 1 && j > 40) { tr.put(j, 0, 0, 0, 0); continue; } C.getPointAt(e, V1); tr.put(j, V1.x, V1.y, V1.z, 1 - j / 28); } tr.done();
      const act = on ? S[i][3] : ''; for (const m in mats) mats[m].forEach(([c, c0]) => { c.color.copy(c0); if (c.emissive) c.emissive.copy(c0).multiplyScalar(m === act ? .22 + .14 * sin(t * 6) : 0); }); b.beat(t * 1.17); b.breathe(q === 'air' ? (f < .5 ? f : f) : t * .2); ball.visible = q === 'ner'; ball.position.set(.205 - .10 * (1 - smooth(u / 1.2)), .80 - .335 * smooth((u - .2) / 7), .10 + .10 * (1 - smooth(u / 6))); const wp = V1.set(...px); b.g.updateWorldMatrix(true, false); wp.applyMatrix4(b.g.matrixWorld); r.at.dot = on ? [wp.x, wp.y, wp.z] : no; r.at.sys = [X - .40, y0 + 1.005 * k, 0]; } } }); return r;
  };

  /* ---------- 4 systems as a team ---------- */
  /* Oxygen delivered = pumped blood x oxygen in one litre x share taken out. */
  LAB.team = P => { const A = { rest: [.25, .25, .07, 12], walk: [1.0, .5, .10, 20], run: [2.6, .70, .12, 38] }[P.a], f = { none: 1, lung: .75, heart: 1, blood: .5 }[P.w], Ca = 200 * f, Qm = P.w === 'heart' ? 5 : 20, SV = P.w === 'heart' ? .045 : A[2]; let ext = min(.8, A[1] / sqrt(f)), Q = A[0] * 1000 / Ca / ext; if (Q > Qm) { Q = Qm; ext = min(.8, A[0] * 1000 / Ca / Q); } const sup = Q * Ca * ext / 1000; return { need: A[0], sup: min(sup, A[0]), Q, hr: Q / SV, br: round(A[3] * (P.w === 'lung' ? 1.4 : 1)), Ca, ok: sup > A[0] * .985 }; };
  R.team = (s, X) => {
    const g = group(s, X), H = new T.Group(), k = 1.40; H.position.set(-.62, .045, 0); g.add(H); const b = bodyOf(s, H, k), base1 = K.mesh(cyl(.26, .034, 72), K.material('white'), [-.62, .017, .02]); g.add(base1); b.show(['airway', 'lungs', 'dia', 'heart', 'arts', 'veins']); const mt = {}; for (const n of ['lungs', 'heart', 'arts']) { mt[n] = []; b.O[n].traverse(o => { if (o.isMesh) mt[n].push([o.material, o.material.color.clone()]); }); }
    const L1 = [], LEG = sg => [[.012, .722, .02], [.004, .745, .004], [.003, .70, -.020], [.003, .60, -.020], [.003, .562, -.020], [sg * .024, .53, -.006], [sg * .046, .47, .010], [sg * .056, .37, .006], [sg * .058, .28, -.010], [sg * .060, .20, -.010], [sg * .056, .28, -.018], [sg * .052, .37, .0], [sg * .042, .47, .004], [sg * .020, .53, -.012], [-.004, .562, -.024], [-.004, .66, -.024], [-.006, .72, .010], [.012, .722, .02], [sg * .030, .748, .010], [sg * .052, .735, .010], [sg * .030, .724, .004], [.012, .722, .02]], CV = [line(LEG(1)), line(LEG(-1))], top = m => { m.depthTest = false; m.transparent = true; return m; }, NB = 44, red = many(s, b.g, sph(.0040, 10, 8), top(lamp(s, 0xff2424)), NB), blu = many(s, b.g, sph(.0040, 10, 8), top(lamp(s, 0x2f62ff)), NB); red.o.renderOrder = blu.o.renderOrder = 18; const air = many(s, b.g, sph(.0036, 10, 8), top(lamp(s, 0x18a8f0)), 24), AP = line([[0, .912, .12], [0, .905, .05], [0, .872, .010], [0, .775, -.002], [.030, .745, .004], [.055, .715, .012]]), AP2 = line([[0, .912, .12], [0, .905, .05], [0, .872, .010], [0, .775, -.002], [-.030, .745, .004], [-.055, .715, .012]]); air.o.renderOrder = 18;
    /* two measuring tubes: 1 L/min = .30 */
    const tb = [[.12, 0xf08a1a], [.44, 0x18a05c]].map(([x, hex]) => { const m = lamp(s, hex), c = K.mesh(cyl(.050, 1, 48).translate(0, .5, 0), m, [x, .10, .05], false), gl = K.mesh(cyl(.066, .88, 48), own(s, 'glass'), [x, .53, .05], false); gl.renderOrder = 7; g.add(c, gl, K.mesh(cyl(.095, .07, 56), K.material('white'), [x, .045, .05]), K.mesh(cyl(.074, .03, 56), K.material('dark'), [x, .09, .05]), K.mesh(cyl(.074, .02, 56), K.material('white'), [x, .975, .05])); for (let i = 0; i <= 28; i++) { const q = block(i % 5 ? .018 : .034, .0024, .003, K.material('dark')); q.position.set(x, .10 + i * .03, .05 + .067); g.add(q); } return c; }); const mark = block(.42, .005, .012, null); mark.material = lamp(s, 0xf08a1a); mark.castShadow = false; g.add(mark);
    const r = base({ g, at: { lung: no, heart: no, leg: no, need: no, sup: no }, own: { init() { }, end: () => T0 + 7, draw(t) { const P = r.P, q = LAB.team(P), u = max(0, t - T0), e = smooth(u / 1.6); r.q = q; r.e = e; const hz = q.hr / 60, bz = q.br / 60; b.beat(u * hz); b.breathe(u * bz); const y1 = q.need * .30 * e, y2 = q.sup * .30 * smooth((u - .5) / 2); tb[0].scale.y = max(.004, y1); tb[1].scale.y = max(.004, y2); mark.position.set(.28, .10 + y1, .05); r.now = y2 / .30; const sp = .035 * q.Q / 5; for (let i = 0; i < NB; i++) { const w = (i / NB + u * sp * 1.4) % 1, c = CV[i % 2]; c.getPointAt(w, V1); const ox = w < .46 || w > .92, thin = P.w === 'blood' && i % 4 > 1; const z = thin ? 0 : 1; red.put(i, V1.x, V1.y, V1.z, ox ? z * (P.w === 'lung' && i % 4 === 1 ? 0 : 1) : 0); blu.put(i, V1.x, V1.y, V1.z, ox ? z * (P.w === 'lung' && i % 4 === 1 ? 1 : 0) : z); } red.done(); blu.done(); const ph = (u * bz) % 1; for (let i = 0; i < 24; i++) { const w = ph < .5 ? ph * 2 - (i % 12) * .035 : (1 - ph) * 2 - (i % 12) * .035; if (w <= 0 || u <= 0) { air.put(i, 0, 0, 0, 0); continue; } const c = i % 2 && P.w !== 'lung' ? AP2 : AP; c.getPoint(clamp(w, 0, 1), V1); air.put(i, V1.x + .003 * sin(i * 5), V1.y, V1.z + .003 * cos(i * 3), 1); } air.done(); air.o.material.color.setHex(ph < .5 ? 0x18a8f0 : 0x8a96a6);
      const dim = (n, on) => mt[n].forEach(([c, c0]) => { c.color.copy(c0); if (on) c.color.lerp(new T.Color(0x5a5f66), .6); }); dim('lungs', P.w === 'lung'); dim('heart', P.w === 'heart'); dim('arts', false); const o = X - .62; r.at.lung = [o - .07, .045 + .755 * k, .06]; r.at.heart = [o + .03, .045 + .715 * k, .06]; r.at.leg = [o + .085, .045 + .30 * k, .03]; r.at.need = [X + .12, .99, .05]; r.at.sup = [X + .44, .99, .05]; } } }); return r;
  };

  /* ---------- 5 ball of living cells in water ---------- */
  /* Oxygen spreads by diffusion from the surface. K = 11e-6 cm2/(atm min), 0.21 atm, use 0.25 L/min for 70 kg. */
  const RC = LAB.RC = sqrt(6 * 11e-6 * .21 / (250 / 70000)) * 10; /* largest ball in mm that needs no blood: about 0.6 */
  LAB.sphere = R0 => K.once('sp' + R0, () => { let rd = 0; if (R0 > RC) { let a = 0, b = R0; for (let i = 0; i < 60; i++) { rd = (a + b) / 2; const v = R0 * R0 - 3 * rd * rd + 2 * pow(rd, 3) / R0; v > RC * RC ? a = rd : b = rd; } } const c = x => { const y = x * R0; return y <= rd ? 0 : clamp(1 - (R0 * R0 - y * y) / RC / RC + (rd ? 2 * pow(rd, 3) * (1 / y - 1 / R0) / RC / RC : 0), 0, 1); }; return { rd, c, dead: pow(rd / R0, 3), shell: R0 - rd, time: pow(R0 * 1e-3, 2) / 2 / 2e-9, cells: 4 / 3 * PI * pow(R0 * 1e-3, 3) / 1e-15 }; });
  R.ball = (s, X) => {
    const g = group(s, X), R1 = .46, H = new T.Group(), cx = -.52, cy = .74; H.position.set(cx, cy, 0); H.rotation.y = .22; g.add(H); post(g, cx, cy - R1 + .02, 0, 1.3); const d = .056, L = []; for (let i = -9; i <= 9; i++) for (let j = -10; j <= 10; j++) for (let k = -10; k <= 10; k++) { const x = (i + (j % 2 ? .5 : 0) + (k % 2 ? .25 : 0)) * d, y = j * d * .87, z = k * d * .84, q = hypot(x, y, z); if (q > R1 - .01 || (z > .03 && y > -.02) || q < R1 - .13 && (z < -.09 || (y < -.12 && z > .03)) && !(z > -.10 && y > -.03) && !(y > -.13 && z > -.03)) continue; L.push([x, y, z, q / R1]); } const cm = own(s, 'satin'); cm.roughness = .38; cm.color.setHex(0xffffff); const cs = new T.InstancedMesh(lit(new T.IcosahedronGeometry(.0335, 2)), cm, L.length), nu = new T.InstancedMesh(sph(.0105, 10, 8), K.material('nucleus'), L.length); cs.castShadow = cs.receiveShadow = true; cs.frustumCulled = nu.frustumCulled = false; H.add(cs, nu); const rnd = K.rng(2); L.forEach((p, i) => { cs.setMatrixAt(i, mat(p[0], p[1], p[2], rnd() * 6, rnd() * 6, 0, .94 + .1 * rnd())); const f = p[2] > -.03 && p[1] > -.03 && p[2] < .04; nu.setMatrixAt(i, f ? mat(p[0], p[1], p[2] + .027) : p[1] < 0 && p[1] > -.07 && p[2] > .03 ? mat(p[0], p[1] + .028, p[2]) : M.makeScale(0, 0, 0)); cs.setColorAt(i, new T.Color(1, 1, 1)); });
    const NO = 90, ox = many(s, H, sph(.0085, 12, 9), own(s, 'cblu'), NO), OP = Array.from({ length: NO }, () => { const a = rnd() * TAU, z = rnd() * 2 - 1, q = sqrt(1 - z * z); return { v: [q * cos(a), z, q * sin(a)], w: rnd(), a: rnd() * 6 }; });
    /* blood vessels in the cut faces, joined to a heart */
    const V0 = new T.Group(), am = K.material('artk'), vm = K.material('veink'), rn = K.rng(9), tube = (P, r0, m) => { V0.add(K.mesh(lit(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p))), 30, r0, 9)), m)); }; H.add(V0); const twig = (x, y, a, l, r0, n, m, z) => { const x1 = x + l * cos(a), y1 = y + l * sin(a); if (hypot(x1, y1) > R1 * .95 || y1 < .0) return; tube([[x, y, z], [(x + x1) / 2 + (rn() - .5) * .02, (y + y1) / 2 + (rn() - .5) * .02, z + .004], [x1, y1, z]], r0, m); if (n) for (const q of [-1, 1]) twig(x1, y1, a + q * (.35 + .4 * rn()), l * .82, r0 * .72, n - 1, m, z); }; for (const [m, x, z] of [[am, .03, .062], [vm, -.03, .068]]) { tube([[R1 + .02, -.0 + x, z + .02], [.25, .015 + x * .5, z], [x, .02, z]], .013, m); for (const a of [.25, .85, 1.45, 2.05, 2.75]) twig(x, .02, a + x, .13, .0085, 3, m, z); }
    const he = new T.Group(); ['body', 'atr', 'art', 'vein', 'cor'].forEach(n => he.add(K.part('heart', n))); he.position.set(.42, .68, .02); const hw = new T.Group(); hw.add(he); g.add(hw); const hp = post(g, .43, .46, -.04, .9), pipes = new T.Group(); g.add(pipes); const pipe = (P, m) => pipes.add(K.mesh(lit(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p))), 50, .013, 12)), m)); pipe([[.40, .98, .0], [.24, 1.03, .05], [.08, .92, .08], [-.02, .78, -.015], [-.07, .765, -.025]], am); pipe([[.35, .56, -.02], [.22, .55, .03], [.08, .64, .06], [-.02, .70, -.01], [-.07, .705, -.02]], vm); const rb = copies(s, g, 'blood', 'rbc', 1); rb.set(0); rb.done(); const A = new T.Color(0xc9462f), B = new T.Color(0xe08a62), Dd = new T.Color(0x6d7480), Cc = new T.Color();
    const r = base({ g, at: { ball: no, dead: no, live: no, heart: no, ox: no }, own: { init() { }, end: () => T0 + 6, draw(t) { const P = r.P, q = LAB.sphere(P.r), bl = P.b === 'yes', u = max(0, t - T0), e = smooth((u - .4) / 2.8); r.q = q; const key = P.r + P.b + round(e * 60); if (r.ck !== key) { r.ck = key; L.forEach((p, i) => { const c = bl ? .85 : max(p[3] > .87 ? .6 : 0, q.c(min(1, p[3]))), now = lerp(1, c, e); if (c <= .001 && !bl) Cc.copy(B).lerp(Dd, e); else Cc.copy(Dd).lerp(B, .35 + .65 * min(1, now * 1.6)).lerp(A, .25 * now); cs.setColorAt(i, Cc); }); cs.instanceColor.needsUpdate = true; } V0.visible = hw.visible = pipes.visible = bl; hp.forEach(o => { o.visible = bl; }); he.scale.setScalar(1 - .06 * pow(max(0, sin(t * 7.3)), 2));
      const pen = bl ? .02 : min(1, q.shell / P.r); OP.forEach((o, i) => { const w = (o.w + u * .22) % 1, h = lerp(1.32, 1 - pen * .98, w), x = o.v[0] * h * R1 + .012 * sin(t * 3 + o.a), y = o.v[1] * h * R1 + .012 * sin(t * 4 + o.a), z = o.v[2] * h * R1; ox.put(i, x, y, z, u > 0 ? smooth(w * 8) * smooth((1 - w) * 6) : .8 * (h > 1.02 ? 1 : 0)); }); ox.done(); const o = X + cx; r.at.ball = [o, cy + R1, 0]; r.at.dead = !bl && q.rd / P.r > .12 && e > .6 ? [o - .02, cy + .04, .06] : no; r.at.live = e > .6 ? [o - R1 * .80, cy + .10, .10] : no; r.at.heart = bl ? [X + .42, 1.28, 0] : no; r.at.ox = [o + R1 * .85, cy + R1 * .75, .1]; } } }); return r;
  };
})();
/* ===== tabs ===== */
(function () {
  const LAB = window.LAB, F = LAB.fmt, vec = f => v => v.set(...f()), T0 = LAB.T0, C = LAB.C, { min, max, round, floor } = Math, OK = '#7fe0a0', D = [1.24, -.98, -.36], no = [0, -9, 0];
  const manual = () => LAB.app.mode === 'manual', opt = (v, label) => ({ v, label }), wipe = o => { for (const k in o) delete o[k]; }, last = (got, n, none) => { const q = Object.values(got).slice(-n); return q.length ? q : [none]; }, eq = s => s.done ? 'equation rest' : 'equation', cap = q => q[0].toUpperCase() + q.slice(1);

  const std = (s, got) => ({ clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, onParam: () => 'play' });
  /* ---------- 1 ---------- */
  const LV = ['Cell', 'Tissue', 'Organ', 'Organ system', 'Organism'], CN = { stomach: 'Stomach', heart: 'Heart', leaf: 'Leaf' };
  const CT = {
    stomach: [['Smooth muscle cell', '0.2 mm long', 'parts of a cell', 'shorten a little', 'One cell is alive, but alone it can move no food.'], ['Smooth muscle tissue', 'some mm thick', 'many cells of one kind', 'pull together', 'Many similar cells lie side by side and pull at the same time.'], ['Stomach', 'about 25 cm long', 'all four groups of tissue', 'store and mix food', 'Muscle, lining, connective tissue and nerves work as one organ.'], ['Digestive system', 'a tube of several metres', 'organs from mouth to bowel', 'break food down and take it in', 'The stomach is one station. The other organs do the rest of the work.'], ['Human being', 'about 1.7 m', 'all organ systems', 'live on its own', 'Only all systems together make a living body.']],
    heart: [['Heart muscle cell', '0.1 mm long', 'parts of a cell', 'beat', 'One heart cell can beat, but it can pump no blood.'], ['Heart muscle tissue', 'about 1 cm thick', 'branched cells joined to a net', 'beat in step', 'The cells are joined. They pull at the same time.'], ['Heart', 'about 12 cm long', 'muscle, lining, connective tissue, nerves', 'pump blood', 'The tissues form chambers and valves. Now the pull moves blood.'], ['Circulatory system', 'through the whole body', 'heart, blood vessels, blood', 'carry substances everywhere', 'Without vessels the heart could pump, but nothing would arrive.'], ['Human being', 'about 1.7 m', 'all organ systems', 'live on its own', 'The blood carries oxygen from the lungs and food from the gut. The systems need each other.']],
    leaf: [['Leaf cell', '0.08 mm long', 'parts of a cell', 'make food in light', 'The green bodies in the cell use light to make food.'], ['Food-making tissue', 'about 0.1 mm thick', 'many upright cells', 'catch much light', 'The cells stand side by side under the skin of the leaf.'], ['Leaf', 'about 10 cm long', 'skin, food-making and transport tissue', 'make and send out food', 'Leaves, stems and roots are the organs of a plant.'], ['Shoot system', 'about 0.5 m', 'stem, leaves, flowers', 'hold leaves in the light', 'A plant has two main systems: the shoot above the ground and the roots below.'], ['Whole plant', 'about 0.8 m', 'shoot and root system', 'live on its own', 'The roots take in water, the shoot makes food. Each needs the other.']]
  };
  LAB.tabs.push({
    nav: 'From cell to body', title: 'What are the levels of a living being?', startLabel: 'Go to this level', again: 'Show it again', hold: 1.2,
    explain: 'Choose an example and climb the steps from one cell to the whole living being. Watch how each level becomes a small part of the next one.',
    params: [{ key: 'c', type: 'choice', label: 'Example', def: 'stomach', options: Object.keys(CN).map(k => opt(k, CN[k])) }, { key: 'l', type: 'choice', label: 'Level', def: 1, options: LV.map((q, i) => opt(i + 1, (i + 1) + ' ' + q)) }],
    reads: [{ k: 'n', label: 'You see', c: 'amber' }, { k: 's', label: 'Real size', c: 'cyan' }, { k: 'm', label: 'Made of', c: 'net' }, { k: 'd', label: 'What it can do', c: 'teal' }],
    steps: ['Start with the cell of the stomach and climb all five levels.', 'At each step say what is new: what can this level do that the smaller one cannot?', 'Do the same with the heart, then with the leaf.', 'Compare the human being and the plant. Which levels do both have?', 'Close your eyes and say the five levels in the right order.'],
    remember: ['Cells form tissues, tissues form organs, organs form organ systems, and organ systems form an organism.', 'An organ is made of two or more tissues that share a job.', 'Each level can do something that its parts cannot do alone.'],
    auto: [1, 2, 3, 4, 5].map(l => ({ set: { c: 'stomach', l }, say: `Level ${l}: ${CT.stomach[l - 1][0].toLowerCase()}.` })).concat([{ set: { c: 'heart', l: 3 }, say: 'Another example: heart muscle tissue is part of the heart.' }, { set: { c: 'leaf', l: 3 }, say: 'Plants have organs too: a leaf is one.' }]),
    note: 'Every level has its own scale, and sizes are typical values. In real tissue there are thousands to millions of cells. The body is shown as clear as glass, and small organs and most vessels are left out.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.zoomer(s, 0), mon = s.display(...D), q = () => CT[s.P.c][s.P.l - 1];
      Object.assign(s, { cam: { target: [.08, .76, 0], dir: [.02, .15, 1], w: 3.0, h: 1.80, wNarrow: 1.85, tNarrow: [-.10, .70, 0] }, manual() { s.reset(); }, targets: () => [r.g], onParam: () => 'play',
        sync() { r.draw(s.t); mon.set(s.P.c + s.P.l, (g, W) => { LAB.txt(g, CN[s.P.c] + ': five levels', 56, 46, 36, C.T, 720, 'left'); for (let i = 4; i >= 0; i--) { const y = 112 + (4 - i) * 84, on = i === s.P.l - 1; g.fillStyle = on ? '#1d5a80' : '#0d2434'; g.fillRect(48, y - 36, W - 96, 72); LAB.txt(g, (i + 1) + '  ' + LV[i], 72, y, 34, on ? C.T : C.M, 700, 'left'); LAB.txt(g, CT[s.P.c][i][0], W - 72, y, 34, on ? C.E : i < s.P.l - 1 ? C.P : C.M, 760, 'right'); } }); },
        read: () => ({ r: { n: q()[0], s: q()[1], m: q()[2], d: q()[3] }, verdict: [eq(s), 'Level ' + s.P.l + ': ' + LV[s.P.l - 1].toLowerCase(), q()[4]] }),
        labels: [{ cls: 'gold', pr: 9, text: () => r.z > .55 ? q()[0] : '', at: vec(() => r.at.m), lift: 14 }, { cls: 'teal', pr: 8, text: () => s.P.l > 1 ? CT[s.P.c][s.P.l - 2][0] : '', at: vec(() => r.at.part), lift: -44 }, { cls: 'cyan', pr: 7, text: () => r.z > .5 ? LV[s.P.l - 1] : '', at: vec(() => r.at.step), lift: 10 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 2 ---------- */
  const OT = {
    lin: ['Lining', 'Epithelial', 'makes acid, enzymes and slime', 'Epithelial tissue forms the inner surface. Its small pits make the liquid that breaks food down, and slime that protects the wall.', ['The acid attacks the wall', 'Without new lining cells and slime the acid reaches the tissue below. This hurts and can bleed.']],
    con: ['Connective layer', 'Connective', 'holds the layers, brings blood', 'Connective tissue joins the lining to the muscle. The blood vessels in it feed all the other layers.', ['No blood arrives', 'Without vessels no oxygen comes. All other tissues in the wall stop working soon.']],
    mus: ['Muscle layers', 'Muscular', 'mix and push the food', 'Smooth muscle lies in three layers with three directions. So the stomach can squeeze, shorten and twist.', ['The food lies still', 'Nothing mixes the food with the acid, and nothing pushes it on to the gut.']],
    ner: ['Nerve net', 'Nervous', 'controls the muscles', 'A net of nerve cells lies between the muscle layers. It controls how strongly and when they pull.', ['The waves are weak and disordered', 'Muscle cells can still pull, but nobody leads them. The food is moved badly.']],
    cover: ['Outer cover', 'Epithelial, connective', 'lets organs slide smoothly', 'A thin, wet cover lies on the outside. The stomach can move without rubbing on its neighbours.', ['The stomach rubs', 'A rough cover sticks to and rubs on other organs. Every movement hurts.']]
  };
  LAB.tabs.push({
    nav: 'Inside an organ', title: 'What makes the stomach an organ?', startLabel: 'Fill the stomach', again: 'Fill it again', hold: 1.2, table: true, tableTitle: 'Tissues that you switched off',
    explain: 'On the left a working stomach with a window, on the right a piece of its wall, enlarged. Pull the layers apart, choose a tissue and switch it off.',
    params: [{ key: 'k', type: 'choice', label: 'Tissue', def: 'lin', options: Object.keys(OT).map(k => opt(k, OT[k][0])) }, { key: 'g', type: 'range', label: 'Pull the layers apart', min: 0, max: 100, step: 10, def: 70, unit: '%', dec: 0 }, { key: 'on', type: 'choice', label: 'This tissue', def: 'yes', options: [opt('yes', 'Works'), opt('no', 'Fails')] }],
    reads: [{ k: 'g', label: 'Group of tissue', c: 'amber' }, { k: 'j', label: 'Its job here', c: 'teal' }, { k: 'f', label: 'Food', c: 'net' }, { k: 'o', label: 'Is the stomach healthy?', c: 'cyan' }],
    steps: ['Pull the layers fully apart and find all five.', 'Which of the four groups of animal tissue do you find in the stomach?', 'Look at the muscle fibres. In how many directions do they run?', 'Switch off one tissue after another and watch the stomach.', 'Explain why a piece of muscle alone is not a stomach.'],
    remember: ['An organ is made of several tissues. Each one has its own job.', 'All four groups of animal tissue work together in the stomach.', 'If one tissue fails, the whole organ works badly.'],
    auto: ['lin', 'con', 'mus', 'ner', 'cover'].map(k => ({ set: { k, g: 70, on: 'yes' }, say: `${OT[k][0]}: ${OT[k][2]}.` })).concat([{ set: { k: 'mus', g: 70, on: 'no' }, say: 'Without muscle the food lies still.' }]),
    note: 'The layers of the wall are not drawn to scale; the real wall is only some millimetres thick. The third muscle direction is found only in parts of the stomach. The waves run faster than in life, where about three pass each minute. What happens when a tissue fails is simplified.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.organ(s, 0), mon = s.display(...D), got = {}, q = () => OT[s.P.k], bad = () => s.P.on === 'no';
      Object.assign(s, std(s, got), { cam: { target: [.08, .76, 0], dir: [.02, .27, 1], w: 3.0, h: 1.74, wNarrow: 1.95, tNarrow: [-.18, .78, 0] }, targets: () => [r.g], after() { if (manual() && bad()) got[s.P.k] = [q()[0], q()[4][0]]; },
        sync() { r.draw(s.t); LAB.board(mon, s.P.k + s.P.on, { title: 'Wall of the stomach', rows: Object.keys(OT).map(k => [OT[k][0], s.P.k === k && bad() ? 'fails' : OT[k][1], s.P.k === k && bad() ? C.H : s.P.k === k ? C.E : C.P, s.P.k === k]), foot: '', px: 20 }); },
        read: () => ({ r: { g: q()[1], j: q()[2], f: !bad() ? 'mixed well' : { mus: 'not mixed', ner: 'mixed badly' }[s.P.k] || 'mixed for now', o: bad() ? 'no' : 'yes' }, table: { head: ['Tissue', { t: 'What happens', c: 'amber' }], rows: last(got, 5, ['–', '–']) }, verdict: bad() ? ['equation', ...q()[4]] : [eq(s), q()[0], q()[3]] }),
        labels: [{ cls: 'cyan', pr: 6, text: () => bad() ? 'Stomach in trouble' : 'Stomach', at: vec(() => r.at.sto), lift: 4 }, { cls: 'gold', pr: 9, text: () => q()[0], at: vec(() => r.at.lay), lift: -10 }, { cls: 'teal', pr: 7, text: 'Food and acid', at: vec(() => r.at.food), lift: -70 }, { cls: 'net', pr: 5, text: 'Inside of the stomach', at: vec(() => r.at.wall), lift: 16 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  const SN = {
    dig: ['Digestive', 'food', 'breaks food down and takes it into the blood', 'Digestive system', 'liver and pancreas add juices'], air: ['Breathing', 'air', 'takes oxygen in and gives carbon dioxide out', 'Breathing system', 'the muscle below the lungs pulls air in'], blood: ['Circulatory', 'blood', 'carries oxygen, food and waste', 'Circulatory system', 'heart, vessels and blood'], exc: ['Excretory', 'waste water', 'cleans the blood and removes waste', 'Excretory system', 'two kidneys and a bladder'], ner: ['Nervous', 'a signal', 'senses, decides and gives orders', 'Nervous system', 'brain, spinal cord and nerves']
  };
  LAB.tabs.push({
    nav: 'Organ systems', title: 'Which organs form a team?', startLabel: 'Start the journey', again: 'Travel again', hold: 1.2, table: true, tableTitle: 'Your journeys',
    explain: 'This body is as clear as glass. Choose an organ system and follow one small light on its journey from organ to organ. The organ at work glows.',
    params: [{ key: 'k', type: 'choice', label: 'Organ system', def: 'dig', options: Object.keys(SN).map(k => opt(k, SN[k][0])) }],
    reads: [{ k: 'n', label: 'Station now', c: 'amber' }, { k: 't', label: 'What happens there', c: 'cyan' }, { k: 'j', label: 'Job of the system', c: 'teal' }, { k: 'o', label: 'Good to know', c: 'net' }],
    steps: ['Follow the food. Name the organs in the right order.', 'In which organ does the food stay longest?', 'Follow the air, then the blood. Where do these two systems meet?', 'Turn the body and look from behind. Where are the kidneys?', 'Follow the signal from the eye to the hand. Why is it so much faster than the food?'],
    remember: ['An organ system is a group of organs that work together on one big job.', 'The body has more systems than these five, for example skeleton, muscles and skin.', 'Some organs help more than one system: the lungs belong to breathing and give oxygen to the blood.'],
    auto: Object.keys(SN).map(k => ({ set: { k }, say: `${SN[k][3]}: ${SN[k][2]}.` })),
    note: 'The journey is shown fast and with equal time for each station. Real times differ between people and meals. The body is simplified: the gut is much longer in life, and only the largest vessels and nerves are drawn. In the picture you look at the front, so the right side of the body is on your left.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.systems(s, 0), mon = s.display(...D), got = {}, q = () => SN[s.P.k], S = () => LAB.JOUR[s.P.k].st, now = () => s.t <= T0 + .2 ? null : S()[r.i || 0];
      Object.assign(s, std(s, got), { cam: { target: [.08, .82, 0], dir: [.02, .10, 1], w: 3.0, h: 1.80, wNarrow: 1.62, tNarrow: [-.30, .82, 0] }, targets: () => [r.g], after() { if (manual()) { delete got[s.P.k]; got[s.P.k] = [q()[0], S().map(x => x[0]).join(', ')]; } },
        sync() { r.draw(s.t); const n = now(); LAB.board(mon, s.P.k + (n ? r.i : '-'), { title: q()[3] + ': journey of ' + q()[1], rows: S().map((x, i) => [(i + 1) + '  ' + x[0], x[2], n && i === r.i ? C.E : C.P, !!n && i === r.i]), foot: '', px: 20, big: 28 }); },
        read() { const n = now(); return { r: { n: n ? n[0] : 'start', t: n ? n[2] : '–', j: q()[2], o: q()[4] }, table: { head: ['System', { t: 'Way', c: 'amber' }], rows: last(got, 5, ['–', '–']) }, verdict: !n ? ['equation', q()[3], 'Which organs will the light pass?'] : s.done ? [eq(s), 'The journey is over', q()[3] + ': ' + S().map(x => x[0].toLowerCase()).join(', ') + '. Together they do one big job: the system ' + q()[2] + '.'] : ['equation', n[0], cap(n[2]) + '.'] }; },
        labels: [{ cls: 'gold', pr: 9, text: () => now() ? now()[0] : '', at: vec(() => r.at.dot), lift: 26 }, { cls: 'cyan', pr: 6, text: () => q()[3], at: vec(() => r.at.sys), lift: 6 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 4 ---------- */
  const AN = { rest: 'Rest', walk: 'Fast walk', run: 'Hard run' }, WN = { none: 'All healthy', lung: 'Weak lungs', heart: 'Weak heart', blood: 'Thin blood' }, L2 = v => F(v, 2) + ' L/min';
  LAB.tabs.push({
    nav: 'Systems as a team', title: 'How do the systems keep the cells alive?', startLabel: 'Start', again: 'Start again', hold: 1.4, table: true, tableTitle: 'Your measurements',
    explain: 'Every cell needs oxygen. Lungs take it in, blood carries it, the heart pumps. Choose what the body does and make one part of the team weak.',
    params: [{ key: 'a', type: 'choice', label: 'What the body does', def: 'rest', options: Object.keys(AN).map(k => opt(k, AN[k])) }, { key: 'w', type: 'choice', label: 'The team', def: 'none', options: Object.keys(WN).map(k => opt(k, WN[k])) }],
    reads: [{ k: 's', label: 'Oxygen that arrives', c: 'teal' }, { k: 'n', label: 'Oxygen that the cells need', c: 'amber' }, { k: 'h', label: 'Heartbeats a minute', c: 'cyan' }, { k: 'q', label: 'Blood pumped by the heart', c: 'net' }],
    steps: ['Read the four values at rest, then for a hard run. How many times more oxygen do the cells need?', 'Which systems work faster during the run?', 'Give the body weak lungs. What does the heart do to help?', 'Test a weak heart at rest, walking and running. When does it fail?', 'Thin blood carries half the oxygen. How does the body make up for it at rest?'],
    remember: ['No organ system works alone. Breathing and circulation bring oxygen, digestion brings food.', 'If one system is weak, others work harder to help, up to a limit.', 'The nervous system adjusts them all, so that the inside of the body stays steady.'],
    auto: [{ set: { a: 'rest', w: 'none' }, say: 'At rest the team has little to do.' }, { set: { a: 'run', w: 'none' }, say: 'Running: lungs and heart work much faster.' }, { set: { a: 'run', w: 'heart' }, say: 'A weak heart cannot pump enough for a run.' }, { set: { a: 'rest', w: 'blood' }, say: 'Thin blood: the heart beats faster to help.' }, { set: { a: 'walk', w: 'lung' }, say: 'Weak lungs: heart and breathing speed up.' }],
    note: 'Calculated: oxygen = pumped blood × oxygen in each litre (200 mL if healthy) × share that the cells take out (at most 80 %). A healthy heart pumps up to 20 litres a minute here. Weak lungs load 75 %, thin blood carries 50 %, a weak heart pumps at most 5 litres. These faults are examples, not medical data.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.team(s, 0), mon = s.display(...D), got = {}, q = () => LAB.team(s.P), run = () => s.t > T0 + 2.4;
      Object.assign(s, std(s, got), { cam: { target: [.08, .78, 0], dir: [.02, .13, 1], w: 3.0, h: 1.82, wNarrow: 2.05, tNarrow: [-.10, .64, 0] }, targets: () => [r.g], after() { if (manual()) { const k = s.P.a + s.P.w, z = q(); delete got[k]; got[k] = [AN[s.P.a], WN[s.P.w], String(round(z.hr)), z.ok ? 'yes' : 'no']; } },
        sync() { r.draw(s.t); const z = q(); LAB.board(mon, [s.P.a, s.P.w, run()].join('|'), { title: AN[s.P.a] + ', ' + WN[s.P.w].toLowerCase(), rows: [['Breaths a minute', String(z.br), C.K], ['Heartbeats a minute', String(round(z.hr)), C.H], ['Blood pumped', F(z.Q, 1) + ' L/min', C.E]], foot: !run() ? 'measuring' : z.ok ? 'ENOUGH OXYGEN' : 'NOT ENOUGH OXYGEN', px: 38, big: 42 }); },
        read() { const z = q(); return { r: { s: L2(r.now || 0), n: L2(z.need), h: String(round(z.hr)), q: F(z.Q, 1) + ' L/min' }, table: { head: ['Body', 'Team', { t: 'Heartbeats', c: 'cyan' }, { t: 'Enough?', c: 'teal' }], rows: last(got, 7, ['–', '–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'Ready', 'Which systems bring oxygen to a muscle in the leg?'] : !run() ? ['equation', 'Measuring', 'Watch the lungs, the heart and the two tubes.'] : !z.ok ? ['equation', 'Not enough oxygen', { heart: 'The heart is at its limit. Healthy lungs and healthy blood cannot replace the missing pump.', lung: 'The heart already pumps as much as it can, but each litre of blood brings too little oxygen.', blood: 'The heart pumps at full power, but the blood carries only half the oxygen.' }[s.P.w] + ' The body must slow down.'] : [eq(s), 'The cells get enough', s.P.w === 'none' ? s.P.a === 'rest' ? 'About a quarter of a litre of oxygen a minute is enough at rest.' : 'Lungs and heart speed up together, and the muscles take more oxygen out of the blood.' : s.P.w === 'heart' ? 'At rest it just works. The weak heart pumps little with each beat, so it beats faster.' : 'The heart beats faster and the cells take more oxygen out of each litre. The team makes up for the weak part.'] }; },
        labels: [{ cls: 'cyan', pr: 7, text: () => s.P.w === 'lung' ? 'Weak lungs' : 'Lungs', at: vec(() => r.at.lung), lift: 40 }, { cls: 'amber', pr: 8, text: () => s.P.w === 'heart' ? 'Weak heart' : 'Heart', at: vec(() => r.at.heart), lift: -30 }, { cls: 'teal', pr: 5, text: 'Leg muscles', at: vec(() => r.at.leg), lift: -4 }, { cls: 'gold', pr: 8, text: () => 'Needed ' + L2(q().need), at: vec(() => r.at.need), lift: 34 }, { cls: 'teal', pr: 9, text: () => 'Arrives ' + L2(r.now || 0), at: vec(() => r.at.sup), lift: 6 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  const RS = [.1, .3, 1, 3, 10], tm = v => v < 1 ? F(v, 1) + ' s' : v < 90 ? F(v, 0) + ' s' : v < 5400 ? F(v / 60, 0) + ' min' : F(v / 3600, 0) + ' h', big = v => v < 1e6 ? 'about ' + round(v / 1000) + ' thousand' : v < 1e9 ? 'about ' + round(v / 1e6) + ' million' : 'about ' + round(v / 1e9) + ' billion', dp = v => v <= 0 ? '0 %' : v < .01 ? 'under 1 %' : v > .99 ? 'over 99 %' : round(v * 100) + ' %';
  LAB.tabs.push({
    nav: 'Why so many levels?', title: 'Why does a big body need organ systems?', startLabel: 'Wait and watch', again: 'Watch again', hold: 1.4, table: true, tableTitle: 'Your balls of cells',
    explain: 'A ball of living cells floats in fresh water. Oxygen comes in only through its surface. Make the ball bigger, then give it a heart and blood vessels.',
    params: [{ key: 'r', type: 'choice', label: 'From the surface to the centre', def: .3, options: RS.map(v => opt(v, v + ' mm')) }, { key: 'b', type: 'choice', label: 'Heart and blood vessels', def: 'no', options: [opt('no', 'None'), opt('yes', 'Yes')] }],
    reads: [{ k: 'd', label: 'Cells without oxygen', c: 'amber' }, { k: 's', label: 'Oxygen reaches down to', c: 'cyan' }, { k: 't', label: 'Oxygen needs to the centre', c: 'net' }, { k: 'c', label: 'Number of cells', c: 'teal' }],
    steps: ['Start with 0.1 mm and go up step by step. When do the first cells get no oxygen?', 'Compare 1 mm and 3 mm. Does the living outer layer become thicker or thinner?', 'Ten times bigger: how many times longer does oxygen need to the centre?', 'Take the 10 mm ball and add heart and vessels. What changes?', 'You are far thicker than 10 mm. List the systems that bring oxygen to your deepest cells.'],
    remember: ['Oxygen spreads by itself only over very short ways.', 'A tiny living being can live without organs. A big one needs lungs, a heart and blood vessels.', 'More levels of organisation allow bodies to be large, and cells to do special jobs.'],
    auto: [{ set: { r: .1, b: 'no' }, say: 'A tiny ball gets oxygen everywhere.' }, { set: { r: 1, b: 'no' }, say: 'At 1 mm the cells in the centre get none.' }, { set: { r: 10, b: 'no' }, say: 'At 10 mm only a thin skin stays alive.' }, { set: { r: 10, b: 'yes' }, say: 'Blood vessels bring oxygen to every cell.' }],
    note: 'Calculated for cells that use as much oxygen as the human body does on average at rest, and for water full of oxygen. The ball always has the same size in the picture, and its cells are drawn far too large. With vessels we assume that every cell lies close to a small blood vessel. The food supply is left out.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.ball(s, 0), mon = s.display(...D), got = {}, q = () => LAB.sphere(s.P.r), bl = () => s.P.b === 'yes', dead = () => bl() ? 0 : q().dead, way = () => bl() ? 'every cell' : q().rd > 0 ? F(q().shell, 2) + ' mm' : 'the centre';
      Object.assign(s, std(s, got), { cam: { target: [.08, .76, 0], dir: [.02, .30, 1], w: 3.0, h: 1.74, wNarrow: 1.95, tNarrow: [-.16, .78, 0] }, targets: () => [r.g], after() { if (manual()) { const k = s.P.r + s.P.b; delete got[k]; got[k] = [s.P.r + ' mm', bl() ? 'yes' : 'no', way(), dp(dead())]; } },
        sync() { r.draw(s.t); LAB.board(mon, [s.P.r, s.P.b, s.t > T0 + 2].join('|'), { title: 'Ball of cells, ' + s.P.r + ' mm to the centre', rows: [['Oxygen reaches', way(), C.K], ['Time to the centre', bl() ? 'short, by blood' : tm(q().time), C.E], ['Without oxygen', dp(dead()), dead() ? C.H : C.P]], foot: s.t <= T0 + 2 ? 'watching' : dead() ? 'THE CENTRE DIES' : 'ALL CELLS LIVE', px: 40, big: 38 }); },
        read() { const z = q(); return { r: { d: dp(dead()), s: way(), t: bl() ? 'blood brings it' : tm(z.time), c: big(z.cells) }, table: { head: ['Size', { t: 'Blood', c: 'net' }, { t: 'Oxygen reaches', c: 'cyan' }, { t: 'Without', c: 'amber' }], rows: last(got, 7, ['–', '–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'What do you expect?', 'Will oxygen reach the cell in the centre?'] : bl() ? [eq(s), 'All cells live', 'The heart pumps blood into fine vessels close to every cell. Now size is no problem, but the body needs organs and systems.'] : z.rd <= 0 ? [eq(s), 'All cells live', 'The way is so short that oxygen arrives by itself. No heart is needed.'] : [eq(s), dp(z.dead) + ' of the cells get no oxygen', 'The outer cells use up the oxygen before it reaches the centre. Only a layer of ' + F(z.shell, 2) + ' mm stays alive.'] }; },
        labels: [{ cls: 'net', pr: 6, text: () => 'Ball of cells, cut open', at: vec(() => r.at.ball), lift: 18 }, { cls: 'amber', pr: 9, text: 'No oxygen here', at: vec(() => r.at.dead), lift: 34 }, { cls: 'teal', pr: 7, text: () => 'Living cells', at: vec(() => r.at.live), lift: 30 }, { cls: 'gold', pr: 7, text: 'Heart', at: vec(() => r.at.heart), lift: 8 }, { cls: 'cyan', pr: 5, text: 'Oxygen in the water', at: vec(() => r.at.ox), lift: 14 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 ---------- */
  const won = new Set(), KEYS = [1, 2, 3, 4, 5], ABC = ['A', 'B', 'C'], MIS = {
    1: { n: 'Name the level', g: 'zoomer', P: { c: 'heart', l: 2 }, q: 'Many similar heart cells beat in step here. Which level is this?', o: ['Organ', 'Tissue', 'Organ system'], ok: 1, why: 'Similar cells that share one job form a tissue. A heart also needs other tissues.', no: 'How many kinds of cells do you see? An organ is made of several tissues.' },
    2: { n: 'Still stomach', g: 'organ', P: { k: 'mus', g: 70, on: 'no' }, q: 'The food in this stomach lies still. Which tissue failed?', o: ['Muscular tissue', 'Epithelial tissue', 'Connective tissue'], ok: 0, why: 'Smooth muscle mixes the food. Without it the other tissues cannot do the job of the organ.', no: 'Which tissue can shorten and so move something?' },
    3: { n: 'Clean blood', g: 'systems', P: { k: 'exc' }, q: 'Follow the light. What is the job of this organ system?', o: ['Take in oxygen', 'Break food down', 'Remove waste from the blood'], ok: 2, why: 'The kidneys filter the blood. The waste leaves the body as urine.', no: 'The light goes from an artery into the kidney and then to the bladder.' },
    4: { n: 'Out of breath', g: 'team', P: { a: 'run', w: 'heart' }, q: 'The lungs are healthy, but the runner gets too little oxygen. Why?', o: ['The heart pumps too little blood', 'The stomach is empty', 'The lungs breathe too slowly'], ok: 0, why: 'The oxygen is there, but too little blood carries it to the muscles. Systems depend on each other.', no: 'Compare the blood pumped each minute with the healthy run in tab 4.' },
    5: { n: 'Dead centre', g: 'ball', P: { r: 3, b: 'no' }, q: 'Cells in the centre die. What would help this ball to stay so big?', o: ['A thicker skin', 'More cells', 'Vessels that carry oxygen inside'], ok: 2, why: 'A transport system brings oxygen close to every cell. This is why big bodies need organ systems.', no: 'The oxygen is used up on the way. How could it travel faster?' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'Do you know the levels of life?', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems about cells, tissues, organs and systems. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['Cell, tissue, organ, organ system, organism: each level is built from the one before.', 'A living being works only if all its levels work together.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'Which level is this?', 'Which tissue failed in this stomach?', 'What does this organ system do?', 'Why does the runner get too little oxygen?', 'What does this ball of cells need?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5.',
    build() {
      const s = LAB.stage(), mon = s.display(...D), m = () => MIS[s.P.k], good = () => s.P.ans === m().ok, rig = {}, make = k => { const n = MIS[k].g; let r = rig[n]; if (!r) { r = rig[n] = LAB.rigs[n](s, 0); const st = r.start; r.start = () => st(Object.assign({}, MIS[s.P ? s.P.k : k].P)); r.start(); r.draw(0); } return r; }, cur = () => make(s.P ? s.P.k : 1), show = () => { const c = cur(); for (const k in rig) rig[k].g.visible = rig[k] === c; };
      const L = { 1: () => [good() ? 'Heart muscle tissue' : cur().z > .55 ? 'Which level?' : '', 'm', '', 'part'], 2: () => [good() ? 'Muscle has stopped' : 'What is wrong?', 'sto', 'Food', 'food'], 3: () => [s.t > T0 + .3 ? LAB.JOUR.exc.st[cur().i || 0][0] : '', 'dot', good() ? 'Excretory system' : 'Which job?', 'sys'], 4: () => ['Lungs', 'lung', 'Arrives ' + L2(cur().now || 0), 'sup'], 5: () => ['3 mm to the centre', 'ball', 'No oxygen here', 'dead'] }, lab = i => ({ text: () => L[s.P.k]()[i], at: vec(() => cur().at[L[s.P.k]()[i + 1]] || no) });
      Object.assign(s, { cam: { target: [.08, .80, .02], dir: [.02, .19, 1], w: 3.0, h: 1.84, wNarrow: 2.05, tNarrow: [-.15, .74, .02] }, passed: () => won, manual() { s.P.ans = -1; s.reset(); }, targets: () => [cur().g],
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
  const PAGES = ['zoomer', 'organ', 'systems', 'team', 'ball', 'challenge'];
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
    if (!['dais', 'kit', 'tools', 'stomach', 'heart', 'human', 'refl', 'mus', 'heartc', 'pali', 'plantfull', 'pot', 'blood'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

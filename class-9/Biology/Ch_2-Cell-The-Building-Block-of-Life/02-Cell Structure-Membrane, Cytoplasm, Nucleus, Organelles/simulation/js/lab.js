/* Cell Structure. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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
  }, CLEAR = ['sol', 'wallg', 'acell', 'pcellg', 'lysog', 'glass', 'clear', 'glow', 'water', 'amem', 'pmem', 'chmem', 'zona', 'cwallg', 'bodyg', 'vac', 'broth'], SHADED = n => !CLEAR.includes(n), MC = {};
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
  const LAB = window.LAB, K = LAB.kit, T = THREE, { base, group, post, sparks, many, lit, copies } = LAB.tool, T0 = LAB.T0, R = LAB.rigs, { sin, cos, abs, PI, min, max, floor, round, sqrt, hypot, pow, exp } = Math, TAU = 2 * PI, { clamp, smooth, lerp } = K;
  const part = (a, b, sw) => K.part(a, b, sw), put = (par, o, p, k = 1, r) => { o.position.set(...p); o.scale.setScalar(k); if (r) o.rotation.set(...r); par.add(o); return o; }, EMI = (m, hex, k) => { m.emissive.setHex(hex); m.emissiveIntensity = k; };
  /* copies of all materials of a part, so that it can light up alone */
  const own = (s, set, p) => { const sw = {}; Object.keys(LAB_ASSETS[set].geo[p]).forEach(n => { sw[n] = K.fresh(n); s.own.push(sw[n]); }); const o = K.part(set, p, sw); o.mats = Object.values(sw); return o; };
  const M = new T.Matrix4(), Q = new T.Quaternion(), Eu = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3(), mat = (x, y, z, a = 0, b = 0, c = 0, k = 1) => { Eu.set(a, b, c); Q.setFromEuler(Eu); V1.set(x, y, z); V2.setScalar(k); return M.compose(V1, Q, V2); };
  const cradle = (g, y, r, x = 0, z = 0) => { g.add(K.mesh(new T.TorusGeometry(r, .014, 14, 80).rotateX(PI / 2), K.material('steel'), [x, y, z])); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + PI / 2; post(g, x + r * cos(a), y, z + r * sin(a), .8); } };

  /* ---------- 1 · open animal cell ---------- */
  LAB.PARTS = ['Cell membrane', 'Cytoplasm', 'Nucleus', 'Mitochondria', 'Rough ER', 'Smooth ER', 'Ribosomes', 'Golgi apparatus', 'Lysosomes', 'Centrioles'];
  R.tour = (s, X) => {
    const g = group(s, X), S = 1.16, B = new T.Group(), Y = .74, tilt = .50; B.position.set(0, Y, 0); B.rotation.x = tilt; B.scale.setScalar(S); g.add(B); cradle(g, .19, .455);
    const P = [], add = (i, o, p, k, r) => { const w = new T.Group(); w.add(o); put(B, w, p, k || 1, r); w.home = w.position.clone(); w.k0 = k || 1; (P[i] = P[i] || { g: [], m: [] }).g.push(w); if (o.mats) P[i].m.push(...o.mats); return w; }, inn = o => { o.traverse(q => { if (q.isMesh) q.castShadow = true; }); return o; };
    const mb = own(s, 'cell', 'memb'), cy = own(s, 'cell', 'cytos'); B.add(mb, cy); P[0] = { g: [], m: mb.mats }; P[1] = { g: [], m: cy.mats };
    const nu = new T.Group(), n1 = own(s, 'cell', 'envel'), n2 = own(s, 'cell', 'nucleolus'), n3 = own(s, 'cell', 'chrom'); nu.add(n1, n2, n3); nu.mats = [...n1.mats, ...n2.mats, ...n3.mats]; add(2, inn(nu), [-.02, 0, -.10]);
    const mc = own(s, 'cell', 'mitocut'), mw = own(s, 'cell', 'mito'); add(3, mc, [.0, .012, .365], 1.2, [.12, .1, 0]); [[.275, .385, .55], [-.29, .40, -.55], [.475, -.17, 1.45], [.30, -.40, -.60], [-.515, -.06, 1.5]].forEach(([x, z, a], i) => { const o = i ? mw.clone() : mw; if (!i) o.mats = mw.mats; else o.mats = null; add(3, o, [x, -.018, z], 1, [0, a, 0]); });
    const rr = own(s, 'cell', 'rer'); add(4, rr, [-.02, 0, -.10]); add(5, own(s, 'cell', 'ser'), [0, -.02, 0]); const rb = K.fresh('ribo'); s.own.push(rb); const RP = LAB_ASSETS.cell.ribo, nr = RP.length / 3, r1 = many(s, rr, lit(new T.SphereGeometry(.0052, 7, 5)), rb, nr); for (let i = 0; i < nr; i++) r1.put(i, RP[3 * i], RP[3 * i + 1], RP[3 * i + 2]); r1.done();
    const free = many(s, B, lit(new T.SphereGeometry(.0066, 8, 6)), rb, 170), rnd = K.rng(5), FP = Array.from({ length: 170 }, () => { const a = rnd() * TAU, q = .56 * sqrt(rnd()); return [q * cos(a), -.046, q * sin(a), rnd() * TAU]; }); P[6] = { g: [], m: [rb] };
    add(7, own(s, 'cell', 'golgi'), [.35, .002, .10]); const ly = own(s, 'cell', 'lyso'); [[.165, .275], [-.14, .245], [.12, -.49]].forEach(([x, z], i) => { const o = i ? ly.clone() : ly; o.mats = i ? null : ly.mats; add(8, o, [x, -.02, z], [1.05, .85, .9][i]); }); add(9, own(s, 'cell', 'centri'), [.175, .012, .115], .85, [.2, .5, .3]);
    const L0 = [[-.50, .02, .36], [-.40, -.03, .33], [-.06, .20, -.14], [-.07, .03, .40], [-.27, .10, -.36], [-.33, .02, .16], [.36, -.03, .28], [.39, .06, .10], [.165, .02, .275], [.18, .05, .115]], top = [.10, .0, .32, .09, .16, .06, .0, .11, .07, .09], v = new T.Vector3();
    const r = base({ g, at: { p: L0.map(() => [0, 0, 0]) }, own: { end: () => T0 + 4.2, draw(t) { const k = r.P.k, u = smooth((t - T0 + .1) / 1.1), out = t < .02 ? 0 : u, b = .5 + .5 * sin(t * 4); P.forEach((p, i) => { const on = i === k; p.g.forEach((w, j) => { const up = on ? out : 0, sp = p.g.length > 1 && j ? .16 : .30; w.position.copy(w.home); w.position.y += up * sp * (i === 2 ? .95 : 1); w.position.z += up * .05; w.scale.setScalar(w.k0 * (1 + up * (j ? .25 : i === 2 || i === 4 ? .15 : .6))); }); p.m.forEach(m => EMI(m, on ? 0xff9a20 : 0, on ? (i === 1 ? .12 : i === 6 ? .9 : .10) + .10 * b : 0)); });
      for (let i = 0; i < 170; i++) { const f = FP[i], q = .010; free.put(i, f[0] + q * sin(t * .9 + f[3]), f[1], f[2] + q * cos(t * .8 + f[3] * 2), k === 6 ? 1 + .9 * out : 1); } free.done(); B.updateWorldMatrix(true, false); L0.forEach((p, i) => { const on = i === k ? out : 0; v.set(p[0], p[1] + (P[i].g.length ? on * (.30 + top[i] * .3) : 0), p[2]).applyMatrix4(B.matrixWorld); r.at.p[i] = [v.x, v.y, v.z]; }); } } }); return r;
  };

  /* ---------- 2 · cell membrane: what gets through? ---------- */
  LAB.STUFF = { o2: ['Oxygen', 'small'], co2: ['Carbon dioxide', 'small'], gluc: ['Glucose', 'needs a channel'], starch: ['Starch', 'too large'] };
  R.membrane = (s, X) => {
    const g = group(s, X), D = put(g, part('ped', 'ped'), [0, 0, 0]); D.scale.set(3.35, 1.1, 1.35); const Y = .665, BX = .80, BZ = .235, y0 = .115, y1 = 1.215, nx = 25, nz = 8, dx = .0655, CH = [[-.46, 0], [.06, 0], [.56, 0]], GL = [[-.70, .05], [-.20, -.06], [.32, .06]];
    const hs = [], rnd = K.rng(4); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = (i - (nx - 1) / 2) * dx + (j % 2) * dx * .5 - dx * .25, z = (j - (nz - 1) / 2) * dx * .93; if (CH.some(c => hypot(x - c[0], z - c[1]) < .108) || GL.some(c => hypot(x - c[0], z - c[1]) < .082)) continue; hs.push([x, z, rnd() * TAU, rnd() * TAU]); }
    const n = hs.length * 2, hd = copies(s, g, 'mole', 'head', n), tl = copies(s, g, 'mole', 'tails', n); hd.L.forEach(q => { q.o.castShadow = true; }); CH.forEach(c => put(g, part('mole', 'channel'), [c[0], Y, c[1]])); GL.forEach((c, i) => put(g, part('mole', 'glyco'), [c[0], Y, c[1]], 1, [0, i * 2, 0]));
    const bx = K.mesh(new T.BoxGeometry(2 * BX + .06, y1 - y0 + .05, 2 * BZ + .06), K.material('clear'), [0, (y0 + y1) / 2, 0], false); bx.renderOrder = 7; g.add(bx); for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(K.mesh(new T.CylinderGeometry(.006, .006, y1 - y0 + .05, 10), K.material('steel'), [a * (BX + .03), (y0 + y1) / 2, b * (BZ + .03)]));
    const N = 80, pc = {}; for (const k in LAB.STUFF) pc[k] = copies(s, g, 'mole', k, N, {}); let A = [], tl0 = 0, rg = null, acc = 0; const HT = .150, dir = () => { const a = rg() * TAU, y = rg() * 2 - 1, q = sqrt(1 - y * y); return [q * cos(a), y, q * sin(a)]; };
    const step = dt => { const kind = r.P.s, big = kind === 'starch', rr = big ? .11 : .03, sp = big ? .30 : .62; for (const p of A) { if (rg() < dt * 1.3 && !p.c) p.v = dir(); if (p.c) { /* inside a channel: along its axis */ const c = CH[p.c - 1]; p.x += (c[0] - p.x) * min(1, dt * 14); p.z += (c[1] - p.z) * min(1, dt * 14); p.y += p.w * .42 * dt; if (abs(p.y - Y) > HT + .05) { p.c = 0; p.v = [rg() * .8 - .4, p.w * .8, rg() * .8 - .4]; } continue; }
        const oy = p.y; p.x += p.v[0] * sp * dt; p.y += p.v[1] * sp * dt; p.z += p.v[2] * sp * dt; if (abs(p.x) > BX - rr) { p.x = Math.sign(p.x) * (BX - rr); p.v[0] *= -1; } if (abs(p.z) > BZ - rr) { p.z = Math.sign(p.z) * max(0, BZ - rr); p.v[2] *= -1; } if (p.y < y0 + rr) { p.y = y0 + rr; p.v[1] = abs(p.v[1]); } if (p.y > y1 - rr) { p.y = y1 - rr; p.v[1] = -abs(p.v[1]); }
        const side = oy > Y ? 1 : -1, H = HT + rr + (big ? .03 : 0); if (kind === 'gluc' || big) { if (abs(p.y - Y) < H) { const c = big ? -1 : CH.findIndex(q => hypot(p.x - q[0], p.z - q[1]) < .115); if (c >= 0) { p.c = c + 1; p.w = -side; } else { p.y = Y + side * H; p.v[1] = side * abs(p.v[1]); } } } else if (abs(p.y - Y) < HT + .04) { const q = [...CH, ...GL].find(q => hypot(p.x - q[0], p.z - q[1]) < .10); if (q) { const a = p.x - q[0], b = p.z - q[1], l = hypot(a, b) || 1; p.x = q[0] + a / l * .10; p.z = q[1] + b / l * .10; } } } };
    const r = base({ g, hist: [[], []], at: { out: [X - .62, 1.24, .2], in: [X - .62, .20, .3], ch: [X + .06, Y + .19, .1], lip: [X - .33, Y + .15, .24], gl: [X + .34, Y + .32, .06] }, own: { end: () => T0 + 14,
      init(P) { rg = K.rng(77); A = []; tl0 = 0; acc = 0; r.hist = [[], []]; const o = P.a, i = P.b, f = P.s === 'starch' ? .2 : 1, no = round(o * f), ni = round(i * f); for (let k = 0; k < no + ni; k++) { const up = k < no; A.push({ x: (rg() * 2 - 1) * .68, z: (rg() * 2 - 1) * .11, y: up ? lerp(Y + .30, y1 - .12, rg()) : lerp(y0 + .12, Y - .30, rg()), v: dir(), c: 0, w: 0, r: [rg() * 6, rg() * 6, rg() * 2 - 1] }); } r.cnt(); },
      cnt() { r.no = A.filter(p => p.y > Y).length; r.ni = A.length - r.no; return r; }, max: () => max(10, r.no + r.ni),
      draw(t) { let d = clamp(t - max(tl0, T0), 0, .5); if (t > T0) while (d > 1e-4) { const q = min(.025, d); step(q); d -= q; acc += q; if (acc > .25) { acc -= .25; r.cnt(); r.hist[0].push(r.no); r.hist[1].push(r.ni); } } tl0 = t; r.cnt();
        hs.forEach((h, i) => { const wx = .006 * sin(t * 2.1 + h[2]), wz = .006 * cos(t * 1.7 + h[3]), wy = .005 * sin(t * 1.9 + h[2] * 2); mat(h[0] + wx, Y + wy, h[1] + wz, .05 * sin(t * 2 + h[3]), h[2], .06 * sin(t * 1.6 + h[2])); hd.set(2 * i, M); tl.set(2 * i, M); mat(h[0] - wx, Y + wy, h[1] - wz, PI + .05 * sin(t * 2.2 + h[2]), h[3], .06 * cos(t * 1.8 + h[3])); hd.set(2 * i + 1, M); tl.set(2 * i + 1, M); }); hd.done(); tl.done();
        for (const k in pc) { const on = k === r.P.s; pc[k].L.forEach(q => { q.o.visible = on; }); if (on) { for (let i = 0; i < N; i++) { const p = A[i]; pc[k].set(i, p ? mat(p.x, p.y, p.z, p.r[0] + t * p.r[2], p.r[1] + t * p.r[2] * 1.3, 0) : null); } pc[k].done(); } } } } }); return r;
  };

  /* ---------- 3 · osmosis ---------- */
  LAB.SALT = [0, .6, .9, 2, 4];
  /* rounded body between ball (n = 2) and box (large n) */
  const GA = z => { const g = 7, C = [.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]; z -= 1; let x = C[0]; for (let i = 1; i < g + 2; i++) x += C[i] / (z + i); const t = z + g + .5; return sqrt(TAU) * pow(t, z + .5) * exp(-t) * x; }, VOL = n => 8 * GA(1 + 1 / n) ** 3 / GA(1 + 3 / n);
  const blob = (a, b, c, n0) => { const g = new T.SphereGeometry(1, 72, 48), p = g.attributes.position, D = p.array.slice(); let key = ''; g.form = (k, n, w = 0) => { const q = [k, n, w].map(v => v.toFixed(4)).join(); if (q === key) return; key = q; for (let i = 0; i < p.count; i++) { const x = D[3 * i], y = D[3 * i + 1], z = D[3 * i + 2], l = pow(pow(abs(x), n) + pow(abs(y), n) + pow(abs(z), n), -1 / n), f = l * k * (1 + w * (sin(x * 15 + 1) * sin(y * 13 + 2) * sin(z * 14) * 1.6 + .35 * sin(x * 9 + y * 7) * sin(z * 8 + 1))); p.setXYZ(i, x * f * a, y * f * b, z * f * c); } p.needsUpdate = true; g.computeVertexNormals(); }; g.form(1, n0); return g; };
  R.osmosis = (s, X) => {
    const g = group(s, X), S = 1.18, G = new T.Group(); G.position.y = .06; G.scale.setScalar(S); g.add(G); G.add(part('beaker', 'stand'), part('beaker', 'glass')); const sol = part('beaker', 'sol'); sol.children[0].renderOrder = 3; G.add(sol); const C = new T.Group(); C.position.y = .45; G.add(C);
    const cl = (n, id) => { const m = K.fresh(n), uH = { value: 0 }; K.patch(m, 'hole' + id, { u: { uH }, vh: 'varying vec3 vHp;', v: 'vHp=position;', fh: 'varying vec3 vHp;uniform float uH;', f: 'if(uH>0.){float q=.5+.5*sin(vHp.x*23.+1.)*sin(vHp.y*21.+2.)*sin(vHp.z*25.);if(q<uH*.62)discard;}' }); s.own.push(m); return [m, uH]; };
    const ma = 'acell', [m1, uH] = cl(ma, 'a'), ga = blob(.27, .27, .27, 2), an = new T.Group(), ab = new T.Mesh(ga, m1); ab.renderOrder = 5; an.add(ab); const an1 = new T.Group(); an1.add(put(new T.Group(), part('cell', 'envel'), [0, 0, 0], .46), put(new T.Group(), part('cell', 'nucleolus'), [0, 0, 0], .46)); an1.position.set(-.03, 0, 0); an.add(an1); [[.13, .05, .06, .4], [-.10, -.12, .07, 1], [.05, -.14, -.06, 2], [-.13, .10, -.05, 2.6], [.08, .13, -.04, .9]].forEach(([x, y, z, a]) => put(an, part('cell', 'mito'), [x, y, z], .50, [a, a * 2, a])); C.add(an);
    const pl = new T.Group(), wl = new T.Mesh(blob(.345, .345, .262, 7), K.material('wallg')), wl2 = new T.Mesh(blob(.320, .320, .238, 7), K.fresh('wallg')); wl2.material.side = T.BackSide; s.own.push(wl2.material); wl.renderOrder = 6; wl2.renderOrder = 4; const gp = blob(.318, .318, .236, 7), pb = new T.Mesh(gp, K.fresh('pcellg')), gv = blob(.24, .24, .165, 5), vb = new T.Mesh(gv, K.material('vac')); s.own.push(pb.material); pb.renderOrder = 5; vb.renderOrder = 5; const cg = many(s, pl, lit(new T.SphereGeometry(1, 14, 10)), K.material('chloro'), 34), pn = put(pl, part('cell', 'nucleolus'), [0, 0, 0], .9); pl.add(wl2, wl, pb, vb); C.add(pl);
    const NW = 60, wm = new T.MeshStandardMaterial({ color: 0x1668e8, roughness: .25, emissive: 0x0a3a9a, emissiveIntensity: .35 }), W = many(s, G, new T.SphereGeometry(.0125, 12, 9), wm, NW), sm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .35, emissive: 0x777777, emissiveIntensity: .3 }), SA = many(s, G, new T.BoxGeometry(.022, .022, .022), sm, 130), SI = many(s, C, new T.BoxGeometry(.020, .020, .020), sm, 22), rnd = K.rng(31); s.own.push(wm, sm); const wp = Array.from({ length: NW }, (_, i) => { const y = 1 - 2 * (i + .5) / NW, a = i * 2.39996, q = sqrt(1 - y * y); return [q * cos(a), y, q * sin(a), rnd()]; }), sp = []; while (sp.length < 130) { const a = rnd() * TAU, q = .53 * sqrt(rnd()), y = .07 + .76 * rnd(), x = q * cos(a), z = q * sin(a); if (abs(x) > .375 || abs(y - .45) > .375 || abs(z) > .30) sp.push([x, y, z, rnd() * 6]); } const si = Array.from({ length: 22 }, () => { const a = rnd() * TAU, y = rnd() * 1.6 - .8, q = sqrt(1 - y * y) * (.55 + .4 * rnd()); return [q * cos(a), y, q * sin(a), rnd() * 6]; });
    const r = base({ g, at: { cell: [0, 0, 0], sol: [X - .52, .92, .3], nuc: [0, 0, 0], wall: [0, 0, 0], w: [0, 0, 0] }, own: { end: () => T0 + 8, c: () => LAB.SALT[r.P.c], animal: () => r.P.o === 'animal', goal: () => { const q = r.c() ? .25 + .75 * .9 / r.c() : 9; return r.animal() ? min(1.75, q) : min(1.03, q); }, vol: t => 1 + (r.goal() - 1) * (1 - exp(-max(0, t - T0) / 1.7)), burst: t => r.animal() && r.c() === 0 ? smooth((t - T0 - 4.2) / .7) : 0,
      /* share of the water that goes in; one half means balance */
      share: t => { const b = r.burst(t); if (t <= T0) return .5; const full = r.c() === 0 ? 1 : clamp(.5 + .5 * Math.log2(.9 / r.c()) / 1.6, 0, 1), left = clamp(abs(r.goal() - r.vol(t)) / max(.02, abs(r.goal() - 1)), 0, 1); return lerp(.5, lerp(.5, full, .84), left * (1 - b)); },
      draw(t) { const a = r.animal(), v = r.vol(t), u = t - T0, b = r.burst(t), k3 = pow(v, 1 / 3); an.visible = a; pl.visible = !a; let R0; if (a) { const w = v < .995 ? .13 * smooth((1 - v) / .55) : 0; ga.form(k3, 2, w); uH.value = b; an1.scale.setScalar(lerp(1, .9, 1 - min(1, v))); an1.position.y = -.08 * b; an.children.slice(2).forEach((o, i) => { const q = [[.13, .05, .06], [-.10, -.12, .07], [.05, -.14, -.06], [-.13, .10, -.05], [.08, .13, -.04]][i], f = min(1.1, k3) * (1 + 1.0 * b); o.position.set(q[0] * f, q[1] * f - .12 * b * smooth(u - 5), q[2] * f); }); R0 = () => .27 * k3; }
        else { const z = clamp((1 - v) / .58, 0, 1), n = lerp(7, 2.3, smooth(z)), f = pow(v * VOL(7) / VOL(n), 1 / 3), F = v > 1 ? 1.008 : min(1, f); gp.form(F, n); const vk = pow(clamp((v - .28) / .72, .08, 1.02), 1 / 3); gv.form(vk, lerp(5, 2.2, smooth(z))); for (let i = 0; i < 34; i++) { const y = 1 - 2 * (i + .5) / 34, aa = i * 2.39996 + .06 * t, q = sqrt(1 - y * y), x = q * cos(aa), zz = q * sin(aa), l = pow(pow(abs(x), n) + pow(abs(y), n) + pow(abs(zz), n), -1 / n) * F * .915; Eu.set(0, 0, aa); Q.setFromEuler(Eu); V1.set(x * l * .318, y * l * .318, zz * l * .236); V2.set(.026, .020, .016); cg.set(i, M.compose(V1, Q, V2)); } cg.done(); pn.position.set(-.20 * F, -.17 * F, .15 * F); R0 = (x, y, z) => { const l = pow(pow(abs(x), n) + pow(abs(y), n) + pow(abs(z), n), -1 / n) * F; return l; }; }
        const sh = r.share(t); for (let i = 0; i < NW; i++) { const p = wp[i], inn = (i + .5) / NW * 1 < sh ? 1 : -1, ii = (i * 37) % NW, w = wp[ii], q = (t * .42 + w[3]) % 1, l = a ? R0() : 0, e = lerp(1.42, .62, inn > 0 ? q : 1 - q); let x, y, z; if (a) { x = w[0] * l * e; y = w[1] * l * e; z = w[2] * l * e; } else { const m = R0(w[0], w[1], w[2]) * lerp(1.36, .72, inn > 0 ? q : 1 - q); x = w[0] * m * .318; y = w[1] * m * .318; z = w[2] * m * .236; } W.put(i, x, .45 + y, z, u > 0 && !b ? sin(PI * q) ** .5 : 0); } W.done();
        const ns = min(130, round(r.c() * 32)); for (let i = 0; i < 130; i++) { const p = sp[i]; SA.set(i, i < ns ? mat(p[0] + .008 * sin(t + p[3]), p[1] + .008 * cos(t * .9 + p[3]), p[2], p[3], p[3] * 2 + t * .3, 0) : null); } SA.done(); for (let i = 0; i < 22; i++) { const p = si[i], l = (a ? k3 * .27 * .80 : min(1, k3) * .24) * (1 + .9 * b); SI.set(i, mat(p[0] * l, p[1] * l, p[2] * l * (a ? 1 : .7), p[3], p[3] + t * .3, 0)); } SI.done(); const H = a ? .27 * k3 : .345; r.at.cell = [X, .06 + S * (.45 + H), 0]; r.at.nuc = a ? [X - .03, .06 + S * .45, .1] : [X + .10 * k3, .06 + S * .45, .2]; r.at.wall = [X + .33 * S, .06 + S * .30, .26]; r.v = v; r.b = b; } } }); return r;
  };

  /* ---------- 4 · nucleus and chromosome ---------- */
  R.nucleus = (s, X) => {
    const g = group(s, X), S = 2.35, Y = .66, B = new T.Group(); B.position.set(-.56, Y, 0); B.rotation.x = .10; B.scale.setScalar(S); g.add(B); cradle(g, Y - sqrt((.215 * S) ** 2 - .30 ** 2) - .01, .30, -.56, 0); const e = own(s, 'cell', 'envel'), nl = own(s, 'cell', 'nucleolus'), ch = own(s, 'cell', 'chrom'); B.add(e, nl, ch);
    let bp = null; for (let k = 0; k < 120; k++) { const y = 1 - 2 * (k + .5) / 120, a = k * 2.39996, n = [sqrt(1 - y * y) * cos(a), y, sqrt(1 - y * y) * sin(a)]; if (n[1] * .215 > -.022 && n[2] * .215 > -.025) continue; const d = n[0] * .93 + n[1] * -.12 + n[2] * .34; if (!bp || d > bp[0]) bp = [d, n]; } const N = bp[1], pt = f => N.map(v => v * .215 * f), sg = sparks(s, B, 12, [[.05, .02, .03], [.09, .03, .04], pt(.86), pt(1.0), pt(1.2), [pt(1.5)[0], .02, .10]], .0072, 0xffb000);
    const NB = 1300, bm = [K.fresh('chroma'), K.fresh('chromb')], bg = lit(new T.SphereGeometry(.0118, 9, 7)), bs = bm.map(m => { s.own.push(m); return many(s, g, bg, m, NB / 2, true); }), rnd = K.rng(8), H = NB / 2, C0 = [.40, .66, .02], loose = [0, 1].map(c => { const w = Array.from({ length: 5 }, (_, i) => [2 + i * 3.1 + rnd() * 2, rnd() * TAU, rnd() * TAU, rnd() * TAU, 1 / (1 + i * .55)]); return i => { const u = i / H * TAU; let x = 0, y = 0, z = 0; for (const [f, a, b, q, k] of w) { x += k * sin(f * u + a); y += k * sin(f * u * .93 + b); z += k * sin(f * u * 1.07 + q); } return [x * .135, y * .135, z * .085]; }; }), tight = c => i => { const v = i / (H - 1) * 2 - 1, sd = c ? 1 : -1, a = i * .36, rr = .046 * (abs(v) < .10 ? .55 + 4.5 * abs(v) : 1) * (abs(v) > .93 ? .75 : 1), cx = sd * (.040 + .13 * pow(abs(v), 1.7)), lean = sd * .30 * abs(v) * Math.sign(v); return [cx + rr * cos(a) * (1 - .1 * abs(lean)), v * .335, rr * sin(a)]; }, LP = [0, 1].map(c => Array.from({ length: H }, (_, i) => loose[c](i))), TP = [0, 1].map(c => { const f = tight(c); return Array.from({ length: H }, (_, i) => f(i)); });
    const holder = put(g, part('ped', 'ped'), [C0[0], 0, C0[2]], 1.0); let last = -1, from = 0, now = 0; const r = base({ g, at: { env: [X - .56 - .36, Y + .36, -.05], pore: [0, 0, 0], nl: [X - .56 + .045 * S, Y + .10, .16], ch: [X - .56 - .10 * S, Y + .04, .24], c: [X + C0[0], Y + .37, 0], m: [0, 0, 0] }, own: {
      init() { from = now; }, end: () => T0 + 5, pack: () => now, draw(t) { now = lerp(from, r.P.p / 100, smooth((t - .1) / 1.6)); const k = r.P.k, b = .10 + .10 * (.5 + .5 * sin(t * 4)); e.mats.forEach(m => EMI(m, k === 0 ? 0xff9a20 : 0, k === 0 ? b : 0)); nl.mats.forEach(m => EMI(m, k === 2 ? 0xff9a20 : 0, k === 2 ? b + .12 : 0)); ch.mats.forEach(m => EMI(m, k === 1 ? 0xff9a20 : 0, k === 1 ? b + .06 : 0)); for (let i = 0; i < 12; i++) { const q = (t - T0) * .30 - i / 12; sg.put(i, k === 3 && q > 0 ? q % 1 : 0); }
        const wob = (1 - now) * .010, key = now.toFixed(3) + (wob > .001 ? t.toFixed(2) : ''); if (key !== last) { last = key; for (let c = 0; c < 2; c++) { for (let i = 0; i < H; i++) { const a = LP[c][i], d = TP[c][i], z = smooth(clamp(now * 1.35 - .35 * abs(i / H - .5) * 2, 0, 1)); bs[c].put(i, C0[0] + lerp(a[0], d[0], z) + wob * sin(t * 1.3 + i * .02), C0[1] + lerp(a[1], d[1], z) + wob * cos(t * 1.1 + i * .023), C0[2] + lerp(a[2], d[2], z)); } bs[c].done(); } }
        const p = pt(1.02); r.at.pore = [X - .56 + p[0] * S, Y + p[1] * S, p[2] * S]; const m = pt(1.4); r.at.m = [X - .56 + m[0] * S, Y + m[1] * S + .02, m[2] * S]; } } }); return r;
  };

  /* ---------- 5 · organelles at work ---------- */
  R.work = (s, X) => {
    const g = group(s, X), O = {}, at = r => r, V = new T.Vector3(); const flow = (par, set, n, path, k = 1) => { const c = new T.CatmullRomCurve3(path.map(p => new T.Vector3(...p))), q = copies(s, par, 'mole', set, n); return (t, sp, on = true) => { for (let i = 0; i < n; i++) { const u = t * sp - i / n, z = u > 0 && on ? u % 1 : 0; if (!z) { q.set(i); continue; } c.getPoint(z, V); q.set(i, mat(V.x, V.y, V.z, t + i, t * .7 + i * 2, 0, k * min(1, min(z, 1 - z) * 9))); } q.done(); }; };
    const ball = (par, m, r0, n, path) => { const c = new T.CatmullRomCurve3(path.map(p => new T.Vector3(...p))), q = many(s, par, lit(new T.SphereGeometry(r0, 18, 14)), K.material(m), n, true); return (t, sp, k = 1) => { for (let i = 0; i < n; i++) { const u = t * sp - i / n, z = u > 0 ? u % 1 : 0; if (!z) { q.set(i); continue; } c.getPoint(z, V); q.put(i, V.x, V.y, V.z, k * min(1, min(z, 1 - z) * 9)); } q.done(); }; };
    /* mitochondrion */
    { const G = new T.Group(), Y = .60, B = put(G, part('cell', 'mitocut'), [0, Y, 0], 4.7, [.55, 0, 0]); post(G, -.36, Y - .24, -.02); post(G, .36, Y - .24, -.02); g.add(G); B.children.forEach(o => { o.castShadow = true; }); const f = ball(G, 'glucose', .024, 9, [[-1.0, 1.02, .30], [-.66, .86, .24], [-.42, .66, .12], [-.10, .62, .08]]), o = flow(G, 'o2', 9, [[-.75, 1.22, -.10], [-.42, .98, .0], [-.22, .76, .06], [.0, .63, .06]]), c = flow(G, 'co2', 7, [[.10, .63, .06], [.22, .86, .0], [.36, 1.08, -.10], [.44, 1.30, -.2]]), e = sparks(s, G, 18, [[.0, .62, .08], [.30, .66, .14], [.62, .74, .26], [.98, .74, .42]], .019, 0xffc400); O.mito = { G, at: { a: [-.62, .88, .24], b: [-.42, 1.02, 0], c: [.33, 1.04, -.08], d: [.80, .77, .34], e: [-.22, .60, .20] }, draw(t) { const u = t - T0; f(u, .30); o(u, .30); c(u - 1.8, .32); for (let i = 0; i < 18; i++) { const q = (u - 1.8) * .42 - i / 18; e.put(i, q > 0 ? q % 1 : 0); } } }; }
    /* from the nucleus over rough ER and Golgi to the membrane */
    { const G = new T.Group(), Y = .62, k = 1.42, x0 = -.80, nu = put(G, new T.Group(), [x0, Y, -.05], k, [.32, 0, 0]); nu.add(part('cell', 'envel'), part('cell', 'nucleolus'), part('cell', 'chrom')); const rr = part('cell', 'rer'); rr.rotation.y = PI * .94; nu.add(rr); const RP = LAB_ASSETS.cell.ribo, n = RP.length / 3, rb = many(s, rr, lit(new T.SphereGeometry(.0062, 8, 6)), K.material('ribo'), n); for (let i = 0; i < n; i++) rb.put(i, RP[3 * i], RP[3 * i + 1], RP[3 * i + 2]); rb.done(); post(G, x0, Y - .30, -.08); const go = part('cell', 'golgi'); go.children.filter(o => o.name === 'vesic').forEach(o => { o.visible = false; }); put(G, go, [.14, Y, .02], 1.75, [.32, 0, 0]); post(G, .10, Y - .10, .0, .7); const mm = K.fresh('memb'); mm.side = T.DoubleSide; s.own.push(mm); for (const q of [.70, .735]) { const o = K.mesh(lit(new T.CylinderGeometry(q, q, .56, 60, 1, true, PI / 2 - .42, .84)), mm, [.02, Y, .02]); G.add(o); } for (const y of [-.28, .28]) { const o = K.mesh(lit(new T.RingGeometry(.70, .735, 60, 1, -.42, .84).rotateX(-PI / 2)), mm, [.02, Y + y, .02]); G.add(o); } post(G, .738, Y - .28, .02, .8); g.add(G);
      const v1 = ball(G, 'vesic', .030, 4, [[-.30, .60, .26], [-.20, .68, .30], [-.10, .68, .22], [.0, .62, .06]]), v2 = ball(G, 'vesic', .034, 4, [[.24, .62, .05], [.36, .68, .12], [.52, .66, .12], [.705, .62, .06]]), ms = sparks(s, G, 7, [[x0 + .05, .66, .02], [x0 + .22, .72, .20], [x0 + .36, .72, .30], [x0 + .50, .66, .30]], .011, 0xff4fa0), out = many(s, G, lit(new T.IcosahedronGeometry(.013, 1)), K.material('prot'), 30); O.factory = { G, at: { a: [x0 - .05, .94, -.05], b: [-.40, .74, .16], c: [.14, .74, .04], d: [.755, .92, .02], e: [.92, .70, .15] }, draw(t) { const u = t - T0; for (let i = 0; i < 7; i++) { const q = u * .40 - i / 7; ms.put(i, q > 0 ? q % 1 : 0); } v1(u - 1.6, .38); v2(u - 3.4, .34); for (let i = 0; i < 30; i++) { const q = (u - 6.2) * .45 - i / 30, z = q > 0 ? q % 1 : 0, a = i * 2.4; z ? out.put(i, .765 + z * .32, .62 + .13 * z * sin(a) , .06 + .16 * z * cos(a), 1 - z * .3) : out.set(i); } out.done(); } }; }
    /* lysosome digests a worn-out mitochondrion */
    { const G = new T.Group(), Y = .70, c = [.08, Y, 0], R0 = .37, sh = new T.Mesh(lit(new T.SphereGeometry(R0, 64, 44)), K.material('lysog')), rnd = K.rng(6); sh.position.set(...c); sh.renderOrder = 5; const en = many(s, G, lit(new T.IcosahedronGeometry(.021, 1)), K.material('ebead'), 46), old = own(s, 'cell', 'mito'), dots = many(s, G, lit(new T.SphereGeometry(.0125, 10, 8)), K.material('vesic'), 90), P = Array.from({ length: 90 }, () => { const a = rnd() * TAU, y = rnd() * 2 - 1, q = sqrt(1 - y * y), l = Math.cbrt(rnd()); return [q * cos(a), y, q * sin(a), l, rnd()]; }); old.mats.forEach(m => { m.color.setHex(0x8a6a5c); }); G.add(sh, old); post(G, c[0], Y - R0, 0, 1); g.add(G); O.lyso = { G, at: { a: [c[0] + .1, Y + R0, 0], b: [c[0] + .17, Y - .02, .30], c: [0, 0, 0], d: [c[0] + .62, Y + .1, .1] }, draw(t) { const u = t - T0, q = smooth(u / 2.4), dg = smooth((u - 3.0) / 3.2); old.position.set(lerp(-.92, c[0], q), Y + .06 * sin(PI * q), .0); old.rotation.set(.3, .4 + q, .3); old.scale.setScalar(2.1 * (1 - .96 * dg)); old.visible = dg < .97; sh.scale.setScalar(1 + .06 * sin(PI * clamp((u - 1.0) / 1.6, 0, 1))); for (let i = 0; i < 46; i++) { const p = P[i], l = R0 * (.52 + .38 * p[3]), z = smooth((u - 2.6) / .8) * (1 - smooth((u - 6.2) / .8)), f = lerp(l, .13 + .10 * p[4], z), a = t * .35; en.put(i, c[0] + f * (p[0] * cos(a) - p[2] * sin(a)), c[1] + f * p[1], c[2] + f * (p[0] * sin(a) + p[2] * cos(a))); } en.done(); for (let i = 0; i < 90; i++) { const p = P[i], on = dg > p[4] * .95, go = smooth((u - 4.4 - p[4] * 2.6) / 2.2), l = lerp(.05 + .22 * p[3], .30, 0) + go * .62; on ? dots.put(i, c[0] + p[0] * l, c[1] + p[1] * l, c[2] + p[2] * l, 1 - .25 * go) : dots.set(i); } dots.done(); O.lyso.at.c = [old.position.x, old.position.y + .16 * (1 - dg), 0]; O.lyso.dg = dg; } }; }
    /* chloroplast */
    { const G = new T.Group(), Y = .62, B = put(G, part('chloro', 'chl'), [0, Y, 0], 4.1, [.55, 0, 0]); post(G, -.32, Y - .30, -.02); post(G, .32, Y - .30, -.02); B.children.forEach(o => { o.castShadow = true; }); g.add(G); const l = [0, 1, 2].map(i => sparks(s, G, 13, [[-.95 + i * .13, 1.42, .30 - i * .1], [-.40 + i * .2, .98, .16 - i * .05], [-.22 + i * .20, .66, .08]], .014, 0xffb400)), c = flow(G, 'co2', 7, [[-1.05, .72, .42], [-.80, .74, .34], [-.50, .70, .20], [-.2, .64, .1]]), w = ball(G, 'vac', .022, 7, [[-1.0, .42, .52], [-.74, .52, .44], [-.44, .58, .28], [-.1, .62, .1]]), o = flow(G, 'o2', 7, [[.10, .66, .02], [.28, .90, -.02], [.42, 1.12, -.08], [.50, 1.32, -.12]]), f = flow(G, 'gluc', 7, [[.15, .64, .10], [.45, .70, .20], [.74, .72, .30], [1.0, .68, .40]], 1.15); O.chloro = { G, at: { a: [-.62, 1.16, .2], b: [-.84, .77, .36], c: [.38, 1.08, -.06], d: [.76, .76, .3], e: [.10, .68, .10], f: [-.84, .46, .48] }, draw(t) { const u = t - T0; l.forEach(q => { for (let i = 0; i < 13; i++) { const z = u * .55 - i / 13; q.put(i, z > 0 ? z % 1 : 0); } }); c(u, .30); w(u, .30); o(u - 2, .32); f(u - 2, .30); } }; }
    const r = base({ g, at: {}, own: { end: () => T0 + 10, draw(t) { for (const k in O) O[k].G.visible = k === r.P.o; const q = O[r.P.o]; q.draw(t); r.at = {}; for (const k in q.at) r.at[k] = [X + q.at[k][0], q.at[k][1], q.at[k][2]]; r.dg = O.lyso.dg; } } }); return r;
  };
})();
/* ===== tabs ===== */
(function () {
  const LAB = window.LAB, F = LAB.fmt, vec = f => v => v.set(...f()), T0 = LAB.T0, C = LAB.C, { min, max, floor, round, abs } = Math, OK = '#7fe0a0', D = [1.20, -.98, -.36], no = [0, -9, 0];
  const manual = () => LAB.app.mode === 'manual', opt = (v, label) => ({ v, label }), wipe = o => { for (const k in o) delete o[k]; }, last = (got, n, none) => { const q = Object.values(got).slice(-n); return q.length ? q : [none]; };

  /* ---------- 1 ---------- */
  const PT = LAB.PARTS, JOB = [
    ['the border of the cell', 'thin skin of fat and protein', 'It surrounds the whole cell and controls what goes in and out.'], ['the filling', 'jelly, mostly water', 'All organelles lie in it, and many reactions of the cell happen here.'], ['the control centre', 'ball with a double cover', 'It keeps the DNA, the plans for building and running the cell.'],
    ['release energy', 'beans with a folded inside', 'They release energy from food with the help of oxygen. The cell uses it for all its work.'], ['makes and moves proteins', 'folded sheets with dots', 'The dots are ribosomes. The proteins they make travel on inside the sheets.'], ['makes fats', 'net of smooth tubes', 'It has no ribosomes. It makes fats and helps to break down poisons.'],
    ['build proteins', 'tiny grains', 'They join small building blocks to proteins, following the plan from the nucleus.'], ['packs and sends', 'stack of flat sacs', 'It finishes proteins and fats, packs them in bubbles and sends them to the right place.'], ['clean up', 'bubbles with digestive juice', 'They digest food particles and worn-out parts of the cell.'], ['help in cell division', 'two short tubes', 'They help to arrange the threads that pull the chromosomes apart when an animal cell divides.']];
  LAB.tabs.push({
    nav: 'Tour of the cell', title: 'What is inside a cell?', startLabel: 'Lift it out', again: 'Lift it again', hold: 1.0,
    explain: 'This animal cell is cut open like a melon. Every small part inside has its own job. Such parts are called organelles, “little organs”. Choose a part to lift it out and read what it does.',
    params: [{ key: 'k', type: 'choice', label: 'Part of the cell', def: 2, options: PT.map((q, i) => opt(i, q)) }, { key: 'n', type: 'choice', label: 'Names', def: 'all', options: [opt('all', 'Show all'), opt('one', 'Only this part'), opt('no', 'Hide (quiz)')] }],
    reads: [{ k: 'p', label: 'Part', c: 'amber' }, { k: 'j', label: 'Its job', c: 'teal' }, { k: 'l', label: 'It looks like', c: 'cyan' }, { k: 'w', label: 'Found in' }],
    steps: ['Lift out the nucleus. What do you see inside?', 'Go through all ten parts. Say the job of each one aloud.', 'Compare rough ER and smooth ER. What makes the rough one rough?', 'Turn the cell with the mouse and look at the cut mitochondrion in front.', 'Hide the names. Can you still name every part that rises?'],
    remember: ['Three main parts: cell membrane, cytoplasm and nucleus. In the cytoplasm lie the organelles.', 'Every organelle has its own job, like the rooms and machines of a factory.', 'Plant cells also have a cell wall, a large vacuole and plastids such as chloroplasts.'],
    auto: PT.map((q, k) => ({ set: { k, n: 'all' }, say: `${q}: ${JOB[k][0]}.` })),
    note: 'Model of a typical animal cell, greatly enlarged and cut open. Real cells are much more crowded and mostly colourless; colours are chosen for clarity. Ribosomes and centrioles are drawn too large. Only a few of each organelle are shown.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.tour(s, -.12), mon = s.display(...D), k = () => s.P.k;
      Object.assign(s, { cam: { target: [.13, .73, 0], dir: [.02, .50, 1], w: 3.05, h: 1.80, wNarrow: 2.0, tNarrow: [-.12, .66, 0] }, manual() { s.reset(); }, targets: () => [r.g], onParam: q => q === 'n' ? '' : 'play',
        sync() { r.draw(s.t); const h = s.P.n === 'no'; LAB.board(mon, k() + '|' + h, { title: h ? 'Which part is this?' : PT[k()], rows: [['Job', h ? '?' : JOB[k()][0], C.P], ['Looks like', JOB[k()][1], C.K], ['Part', (k() + 1) + ' of 10', C.E]], foot: h ? 'say its name aloud' : k() < 3 ? 'main part of the cell' : 'organelle', big: 32 }); },
        read: () => { const h = s.P.n === 'no', q = JOB[k()]; return { r: { p: h ? '?' : PT[k()], j: h ? '?' : q[0], l: q[1], w: k() === 9 ? 'animal cells' : 'animal and plant cells' }, verdict: h ? ['equation', 'Which part is glowing?', 'Say its name and its job. Then show the names again to check.'] : [s.done ? 'equation rest' : 'equation', `${PT[k()]}: ${q[0]}`, q[2]] }; },
        labels: PT.map((q, i) => ({ cls: ['gold', '', 'net', 'amber', 'cyan', 'teal', '', 'gold', 'teal', ''][i], pr: 5, text: () => s.P.n === 'all' || s.P.n === 'one' && i === k() ? q : '', at: vec(() => r.at.p[i]), lift: [26, -8, 34, -46, 22, 30, -20, 40, 12, 14][i] })) });
      return LAB.source(s, () => { s.labels.forEach((l, i) => { l.pr = s.P && i === s.P.k ? 9 : 5; }); return r; });
    }
  });

  /* ---------- 2 ---------- */
  const ST = LAB.STUFF, GO = { o2: 'yes, between the fat molecules', co2: 'yes, between the fat molecules', gluc: 'yes, but only through a channel', starch: 'no, too large' };
  LAB.tabs.push({
    nav: 'Cell membrane', title: 'The gatekeeper of the cell', startLabel: 'Let them move', again: 'Repeat it', hold: 1.6, table: true, tableTitle: 'Your results',
    explain: 'A tiny piece of the cell membrane, enlarged millions of times. Two layers of fat molecules form a flexible skin with proteins in it. The particles move at random. Which ones get through?',
    params: [{ key: 's', type: 'choice', label: 'Particles', def: 'o2', options: Object.keys(ST).map(k => opt(k, ST[k][0])) }, { key: 'a', type: 'range', label: 'Outside at the start', min: 0, max: 40, step: 10, fmt: v => String(v), def: 40, physical: true }, { key: 'b', type: 'range', label: 'Inside at the start', min: 0, max: 40, step: 10, fmt: v => String(v), def: 0, physical: true }],
    reads: [{ k: 'o', label: 'Outside now', c: 'amber' }, { k: 'i', label: 'Inside now', c: 'cyan' }, { k: 'g', label: 'Do they get through?', c: 'teal' }, { k: 'n', label: 'Overall movement' }],
    steps: ['Start with oxygen: 40 outside, none inside. Watch the two curves.', 'When both sides are equal, do the particles stop moving?', 'Try glucose. Where exactly does it pass the membrane?', 'Try starch. Why is it still outside at the end?', 'Set 20 outside and 20 inside. What do you expect?'],
    remember: ['The membrane lets some substances pass and stops others. It is selectively permeable.', 'Diffusion: particles spread from where there are many to where there are few.', 'Oxygen goes in and carbon dioxide goes out in this way, without the cell using energy.'],
    auto: [{ set: { s: 'o2', a: 40, b: 0 }, say: 'Oxygen slips through between the fat molecules.' }, { set: { s: 'gluc', a: 40, b: 0 }, say: 'Glucose needs a protein channel.' }, { set: { s: 'starch', a: 40, b: 0 }, say: 'Starch is too large. It stays outside.' }, { set: { s: 'co2', a: 0, b: 40 }, say: 'Carbon dioxide leaves the cell.' }],
    note: 'Not to scale: the real membrane is only 0.000 007 mm thick, and particles are far more numerous and faster. Water is not drawn. Starch molecules are so large that only a fifth of the chosen number is drawn. The glucose channel is simplified: the real protein changes its shape to let glucose pass.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.membrane(s, -.13), mon = s.display(...D), got = {}, mean = q => { const L = r.hist[q].slice(-12); return L.length ? L.reduce((x, y) => x + y, 0) / L.length : q ? r.ni : r.no; }, even = () => abs(mean(0) - mean(1)) <= .25 * (r.no + r.ni), net = () => { const n = r.no + r.ni; return !n ? 'nothing there' : s.P.s === 'starch' ? 'none' : even() ? 'none, balance' : r.no > r.ni ? 'into the cell' : 'out of the cell'; };
      Object.assign(s, { cam: { target: [.10, .68, 0], dir: [.16, .20, 1], w: 3.05, h: 1.62, wNarrow: 2.1, tNarrow: [-.13, .68, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: k => k === 's' ? 'play' : '', after() { if (manual()) got[JSON.stringify(s.P)] = [ST[s.P.s][0], s.a0 + ' / ' + s.b0, r.no + ' / ' + r.ni]; },
        sync() { r.draw(s.t); if (s.t < T0) { s.a0 = r.no; s.b0 = r.ni; } const m = max(10, Math.ceil((r.no + r.ni) / 20) * 20); LAB.curves(mon, [s.P.s, r.no, r.ni, r.hist[0].length].join('|'), { title: ST[s.P.s][0] + ': number of particles', max: m, n: 56, lines: [[r.hist[0].length ? r.hist[0] : [r.no], C.E, 'outside'], [r.hist[1].length ? r.hist[1] : [r.ni], C.K, 'inside']], foot: s.P.s === 'starch' ? 'cannot pass' : even() ? 'balance' : 'spreading …' }); },
        read: () => ({ r: { o: String(r.no), i: String(r.ni), g: GO[s.P.s], n: net() }, table: { head: ['Particle', { t: 'Start out / in', c: 'cyan' }, { t: 'End out / in', c: 'amber' }], rows: last(got, 5, ['–', '–', '–']) },
          verdict: r.no + r.ni === 0 ? ['equation', 'No particles', 'Choose how many particles start outside or inside.'] : s.t <= T0 ? ['equation', 'Predict: will they get through?', 'Think about the size of the particles and the gaps in the membrane.'] : s.P.s === 'starch' ? [s.done ? 'equation rest' : 'equation', 'Starch cannot pass', 'The molecule is much too large. Cells must first break starch into glucose.'] : even() ? [s.done ? 'equation rest' : 'equation', 'Equal on both sides', 'Particles still cross all the time, but about equally many in both directions. The numbers go up and down a little by chance.'] : ['equation', 'More particles go ' + net(), s.P.s === 'gluc' ? 'Glucose bounces off the fat layer. It passes only where a blue protein forms a channel.' : 'The small particles slip between the fat molecules anywhere.'] }),
        labels: [{ cls: 'amber', pr: 8, text: () => 'Outside: ' + r.no, at: vec(() => r.at.out), lift: 6 }, { cls: 'cyan', pr: 8, text: () => 'Inside the cell: ' + r.ni, at: vec(() => r.at.in), lift: -12 }, { cls: 'cyan', pr: 7, text: 'Channel protein', at: vec(() => r.at.ch), lift: 34 }, { cls: 'gold', pr: 6, text: 'Double layer of fat', at: vec(() => r.at.lip), lift: -58 }, { cls: 'teal', pr: 5, text: 'Protein with sugar', at: vec(() => r.at.gl), lift: 20 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  const SA = LAB.SALT, SN = ['pure water', 'weak', 'equal to the cell', 'strong', 'very strong'], st3 = (r, s) => { const c = r.c(); return r.animal() ? c === 0 ? r.b > .5 ? 'burst' : 'swelling' : c < .9 ? 'swollen' : c > .9 ? 'shrunken' : 'normal' : c < .9 ? 'firm (turgid)' : c > .9 ? 'shrunk from its wall' : 'soft'; };
  LAB.tabs.push({
    nav: 'Osmosis', title: 'Why does a cell swell or shrink?', startLabel: 'Put the cell in', again: 'Repeat it', hold: 1.8, table: true, tableTitle: 'Your measurements',
    explain: 'Water passes the cell membrane, but salt hardly does. Water moves to the side where more is dissolved. This is called osmosis. Choose a cell and the salt solution around it.',
    params: [{ key: 'o', type: 'choice', label: 'Cell', def: 'animal', options: [opt('animal', 'Animal cell'), opt('plant', 'Plant cell')] }, { key: 'c', type: 'range', label: 'Salt in the water outside', min: 0, max: 4, step: 1, fmt: v => F(SA[v], 1) + ' %, ' + SN[v], def: 3 }],
    reads: [{ k: 'v', label: 'Volume of the living cell', c: 'amber' }, { k: 'w', label: 'Water moves mostly', c: 'cyan' }, { k: 's', label: 'State of the cell', c: 'teal' }, { k: 'o', label: 'Outside, compared with inside' }],
    steps: ['Put the animal cell in 2 % salt water. Which way does the water go?', 'Find the solution in which the cell keeps its size.', 'Predict what happens in pure water. Then test it.', 'Repeat all this with the plant cell. Why does it not burst?', 'Explain why grapes swell in water and salted cucumber becomes limp.'],
    remember: ['Osmosis: water moves through a selectively permeable membrane to the side with more dissolved substance.', 'Weak solution outside: the cell swells. Equal: no change. Strong: the cell shrinks.', 'The firm cell wall stops a plant cell from bursting. In strong solution the inside pulls away from the wall. This is called plasmolysis.'],
    auto: [{ set: { o: 'animal', c: 3 }, say: 'Strong salt water: water leaves, the cell shrinks.' }, { set: { o: 'animal', c: 2 }, say: 'Equal: as much water goes in as out.' }, { set: { o: 'animal', c: 0 }, say: 'Pure water: too much water goes in. The cell bursts.' }, { set: { o: 'plant', c: 0 }, say: 'The wall holds the plant cell. It becomes firm.' }, { set: { o: 'plant', c: 4 }, say: 'Very strong: the inside pulls away from the wall.' }],
    note: 'Blue balls stand for water, white cubes for dissolved salt and other substances. They are drawn far too large and far too few. Volumes are calculated with a simple model. 0.9 % is right for human cells; for plant cells the balance point differs from plant to plant and the same value is used here.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.osmosis(s, -.16), mon = s.display(...D), got = {}, pc = () => r.b > .5 ? '–' : round(100 * r.v) + ' %', way = () => { if (s.t <= T0) return '–'; if (r.b > .5) return 'no border any more'; const q = r.share(s.t); return q > .55 ? 'into the cell' : q < .45 ? 'out of the cell' : 'equally in and out'; };
      Object.assign(s, { cam: { target: [.10, .66, 0], dir: [.06, .20, 1], w: 3.05, h: 1.62, wNarrow: 1.9, tNarrow: [-.16, .66, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) got[s.P.o + s.P.c] = [s.P.o, F(r.c(), 1) + ' %', pc(), st3(r, s)]; },
        sync() { r.draw(s.t); LAB.board(mon, [s.P.o, s.P.c, pc(), way()].join('|'), { title: s.P.o === 'animal' ? 'Animal cell' : 'Plant cell', rows: [['Salt outside', F(r.c(), 1) + ' %', C.K], ['Volume', pc(), C.E], ['Water', way(), C.P]], foot: s.t <= T0 ? SN[s.P.c] : st3(r, s).toUpperCase(), big: 38, px: 40 }); },
        read: () => { const c = r.c(), a = r.animal(); return { r: { v: pc(), w: way(), s: s.t <= T0 ? 'just put in' : st3(r, s), o: c < .9 ? 'fewer dissolved particles' : c > .9 ? 'more dissolved particles' : 'the same' }, table: { head: ['Cell', { t: 'Salt', c: 'cyan' }, { t: 'Volume', c: 'amber' }, 'State'], rows: last(got, 6, ['–', '–', '–', '–']) },
          verdict: s.t <= T0 ? ['equation', 'Which way will the water go?', 'Compare the salt outside with the 0.9 % that fits the inside of the cell.'] : [s.done ? 'equation rest' : 'equation', c === .9 ? 'Balance: no change' : c > .9 ? 'Water leaves the cell' : r.b > .5 ? 'The cell has burst' : 'Water enters the cell', c === .9 ? 'Water still crosses the membrane, but equally much in both directions.' : c > .9 ? a ? 'More is dissolved outside. The cell loses water and shrinks.' : 'The vacuole loses water. The living inside pulls away from the stiff wall. The plant wilts.' : a ? c === 0 ? 'An animal cell has no wall. The thin membrane cannot hold so much water.' : 'Less is dissolved outside. The cell takes in water and swells.' : 'The cell presses against its wall and becomes firm. This keeps soft plants upright.'] }; },
        labels: [{ cls: 'amber', pr: 9, text: () => r.b > .5 ? 'Burst' : s.P.o === 'animal' ? 'Animal cell ' + pc() : 'Plant cell ' + pc(), at: vec(() => r.at.cell), lift: 14 }, { cls: 'cyan', pr: 7, text: () => s.t <= T0 || r.b > .5 ? '' : 'Water: ' + way(), at: vec(() => [r.at.cell[0], .30, .3]), lift: -20 }, { cls: 'teal', pr: 6, text: () => s.P.o === 'plant' ? 'Cell wall' : '', at: vec(() => r.at.wall), lift: 40 }, { pr: 5, text: () => s.P.o === 'plant' ? 'Vacuole' : '', at: vec(() => r.at.nuc), lift: 8 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 4 ---------- */
  const NK = [['Cover and pores', 'Two membranes surround the nucleus. Pores let messages out and building material in.'], ['Chromatin', 'Long thin threads of DNA and protein. The DNA carries the genes, the plans for the whole body.'], ['Nucleolus', 'In this dark, dense place the parts of new ribosomes are made.'], ['A message leaves', 'The DNA stays in the nucleus. A copy of one plan travels out through a pore to the ribosomes.']], sh4 = p => p < 20 ? 'loose thread' : p < 80 ? 'getting shorter and thicker' : 'chromosome';
  LAB.tabs.push({
    nav: 'Nucleus', title: 'The control centre and its thread of life', startLabel: 'Show it', again: 'Show it again', hold: 1.6,
    explain: 'The nucleus keeps the DNA. Most of the time the DNA lies there as long, loose threads. Before a cell divides, each thread is copied and packed into a short, thick chromosome. Use the slider to pack one.',
    params: [{ key: 'k', type: 'choice', label: 'Light up in the nucleus', def: 0, options: NK.map((q, i) => opt(i, q[0])) }, { key: 'p', type: 'range', label: 'Pack the thread', min: 0, max: 100, step: 5, fmt: v => v + ' %', def: 0 }],
    reads: [{ k: 'n', label: 'Shown in the nucleus', c: 'amber' }, { k: 's', label: 'The thread is now', c: 'net' }, { k: 'c', label: 'Chromosomes in a human body cell', c: 'cyan' }, { k: 'd', label: 'DNA in one human cell', c: 'teal' }],
    steps: ['Light up the cover. Find the small round pores.', 'Light up the chromatin. How many threads can you follow?', 'Watch a message leave through a pore. Does the DNA leave too?', 'Pack the thread slowly to 100 %. What shape appears?', 'Why is it useful to pack the DNA before a cell divides?'],
    remember: ['The nucleus controls the activities of the cell. It has a double cover with pores.', 'Chromosomes consist of DNA and proteins. Parts of the DNA that carry a plan are called genes.', 'Human red blood cells lose their nucleus while they mature. Bacteria have no nucleus; their DNA lies free in the cell.'],
    auto: [{ set: { k: 0, p: 0 }, say: 'A double cover with many pores.' }, { set: { k: 3, p: 0 }, say: 'A copy of a plan leaves through a pore.' }, { set: { k: 1, p: 100 }, say: 'The loose thread is packed into a chromosome.' }],
    note: 'The nucleus is cut open and only a few threads and pores are drawn; a real one has thousands of pores. The big thread on the right is one copied chromosome: two equal halves, light and dark. Each ball stands for a very long piece of DNA wound round proteins. Nucleus and thread have different scales.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.nucleus(s, -.06), mon = s.display(...D), q = () => round(r.pack() * 100);
      Object.assign(s, { cam: { target: [.08, .64, 0], dir: [.02, .30, 1], w: 3.0, h: 1.60, wNarrow: 2.4, tNarrow: [-.12, .64, 0] }, manual() { s.reset(); }, targets: () => [r.g], onParam: () => 'play',
        sync() { r.draw(s.t); LAB.board(mon, s.P.k + '|' + sh4(q()), { title: 'Nucleus of a human cell', rows: [['Chromosomes', '46', C.E], ['Length of all DNA', 'about 2 m', C.K], ['Width of the nucleus', '0.006 mm', C.P]], foot: q() < 80 ? 'loose thread: plans can be read' : 'packed: ready to divide', big: 42, px: 34 }); },
        read: () => ({ r: { n: NK[s.P.k][0], s: sh4(q()), c: '46', d: 'about 2 m' }, verdict: q() >= 80 ? [s.done ? 'equation rest' : 'equation', 'A chromosome', 'Packed like this, the DNA can be shared out without tangling. The two halves are equal copies.'] : [s.done ? 'equation rest' : 'equation', NK[s.P.k][0], NK[s.P.k][1]] }),
        labels: [{ cls: 'net', pr: 7, text: 'Double cover', at: vec(() => r.at.env), lift: 14 }, { cls: 'cyan', pr: 8, text: () => s.P.k === 0 || s.P.k === 3 ? 'Pore' : '', at: vec(() => r.at.pore), lift: -26 }, { cls: 'net', pr: 6, text: () => s.P.k === 2 ? 'Nucleolus' : '', at: vec(() => r.at.nl), lift: 60 }, { cls: 'amber', pr: 6, text: () => s.P.k === 1 ? 'Chromatin' : '', at: vec(() => r.at.ch), lift: 60 }, { cls: 'gold', pr: 9, text: () => s.P.k === 3 && s.t > T0 + 2.4 ? 'Message' : '', at: vec(() => r.at.m), lift: 26 }, { cls: 'amber', pr: 8, text: () => q() < 20 ? 'Loose thread' : q() < 80 ? 'Packing …' : 'Chromosome', at: vec(() => r.at.c), lift: 14 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  const WK = {
    mito: { n: 'Mitochondrion', j: 'releases energy', i: 'food, oxygen', o: 'energy (ATP), carbon dioxide, water', w: 'animal and plant cells', t: 'Food and oxygen react here step by step. The energy is stored in small molecules called ATP. The folds give more room for this work.' }, factory: { n: 'Rough ER and Golgi', j: 'make, pack and send proteins', i: 'plan from the nucleus', o: 'finished proteins', w: 'animal and plant cells', t: 'Ribosomes build the protein. Bubbles carry it to the Golgi apparatus, which packs it. At the membrane it is released.' },
    lyso: { n: 'Lysosome', j: 'digests waste', i: 'worn-out parts, food', o: 'small building blocks', w: 'mainly animal cells', t: 'Digestive proteins cut the old mitochondrion into small pieces. The cell uses the pieces again.' }, chloro: { n: 'Chloroplast', j: 'makes sugar with light', i: 'light, carbon dioxide, water', o: 'glucose, oxygen', w: 'green plant cells', t: 'The green stacks catch light. With its energy, carbon dioxide and water become glucose. Oxygen is set free.' } };
  LAB.tabs.push({
    nav: 'Organelles at work', title: 'Tiny machines at work', startLabel: 'Start the work', again: 'Start again', hold: 1.6,
    explain: 'Now look closer at four organelles while they work. Watch what goes in, what happens inside and what comes out.',
    params: [{ key: 'o', type: 'choice', label: 'Organelle', def: 'mito', options: Object.keys(WK).map(k => opt(k, WK[k].n)) }],
    reads: [{ k: 'j', label: 'Job', c: 'amber' }, { k: 'w', label: 'Found in' }, { k: 'i', label: 'Goes in', c: 'cyan' }, { k: 'o', label: 'Comes out', c: 'teal' }],
    steps: ['Start the mitochondrion. Name everything that goes in and out.', 'Follow one protein from the ribosomes to the membrane.', 'Watch the lysosome. What remains of the old mitochondrion?', 'Compare chloroplast and mitochondrion. What does one give that the other needs?', 'Muscle cells have very many mitochondria. Can you explain why?'],
    remember: ['Mitochondria release energy from food. They are called the powerhouses of the cell.', 'Protein way: nucleus (plan) → ribosome → rough ER → Golgi apparatus → membrane.', 'Mitochondria and chloroplasts have two membranes and a little DNA of their own.'],
    auto: [{ set: { o: 'mito' }, say: 'Food and oxygen in, energy out.' }, { set: { o: 'factory' }, say: 'Proteins are made, packed and sent.' }, { set: { o: 'lyso' }, say: 'Old parts are digested and used again.' }, { set: { o: 'chloro' }, say: 'Light, carbon dioxide and water become glucose and oxygen.' }],
    note: 'Every organelle has its own scale and is cut open where needed. Colours: glucose or food yellow, oxygen red pairs, carbon dioxide dark with two red balls, energy golden lights. Particles are drawn far too large, their numbers are not exact, and many steps in between are left out.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.work(s, -.10), mon = s.display(...D), q = () => WK[s.P.o], L = { mito: [['a', 'gold', 'Food', 20], ['b', 'amber', 'Oxygen', 16], ['c', '', 'Carbon dioxide', 20], ['d', 'gold', 'Energy (ATP)', -20], ['e', 'amber', 'Folded inner membrane', -70]], factory: [['a', 'net', 'Nucleus', 16], ['b', 'cyan', 'Rough ER with ribosomes', -88], ['c', 'gold', 'Golgi apparatus', 34], ['d', 'gold', 'Cell membrane', 14], ['e', 'net', 'Protein leaves', -60]], lyso: [['a', 'teal', 'Lysosome', 14], ['b', 'teal', 'Digestive proteins', -50], ['c', 'amber', 'Worn-out mitochondrion', 56], ['d', 'gold', 'Small building blocks', 20]], chloro: [['a', 'gold', 'Light', 16], ['b', '', 'Carbon dioxide', 14], ['f', 'cyan', 'Water', -14], ['c', 'amber', 'Oxygen', 20], ['d', 'gold', 'Glucose', -24], ['e', 'teal', 'Green stacks', 50]] };
      const text = (o, i) => { const q = L[o][i], u = s.t - T0; if (s.P.o !== o) return ''; if (o === 'lyso' && (i === 2 && r.dg > .9 || i === 3 && u < 5.4)) return ''; if ((o === 'mito' && (i === 2 || i === 3) || o === 'chloro' && (i === 3 || i === 4)) && u < 2.6) return ''; if (o === 'factory' && i === 4 && u < 6.6) return ''; return q[2]; };
      Object.assign(s, { cam: { target: [.10, .68, 0], dir: [.02, .30, 1], w: 3.05, h: 1.66, wNarrow: 2.3, tNarrow: [-.08, .68, 0] }, manual() { s.reset(); }, targets: () => [r.g], onParam: () => 'play',
        sync() { r.draw(s.t); LAB.board(mon, s.P.o, { title: q().n, rows: [['In', q().i, C.K], ['Out', q().o.replace('energy (ATP), carbon dioxide, water', 'ATP, CO₂, water'), C.E], ['Found in', q().w, C.P]], foot: q().j, big: 32, px: 40 }); },
        read: () => ({ r: { j: q().j, w: q().w, i: q().i, o: q().o }, verdict: [s.done ? 'equation rest' : 'equation', `${q().n}: ${q().j}`, q().t] }),
        labels: Object.keys(L).flatMap(o => L[o].map(([k, cls, , lift], i) => ({ cls, pr: 8 - i, text: () => text(o, i), at: vec(() => s.P.o === o ? r.at[k] : no), lift }))) });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 ---------- */
  const won = new Set(), KEYS = [1, 2, 3, 4, 5], ABC = ['A', 'B', 'C'], MIS = {
    1: { n: 'Name it', g: 'tour', X: -.12, P: { k: 7, n: 'no' }, q: 'Which organelle has been lifted out? It looks like a stack of flat sacs.', o: ['Rough ER', 'Golgi apparatus', 'Mitochondrion'], ok: 1, why: 'The Golgi apparatus finishes proteins and fats, packs them and sends them to the right place.', no: 'It has no ribosomes on it, and it is not a bean with folds inside.' },
    2: { n: 'Gate', g: 'membrane', X: -.13, P: { s: 'gluc', a: 40, b: 0 }, q: 'How does glucose get into the cell here?', o: ['Through protein channels', 'Anywhere in the fat layer', 'Not at all'], ok: 0, why: 'Glucose cannot pass the fat layer well. Proteins in the membrane let it through.', no: 'Watch closely: where do the yellow particles cross the membrane?' },
    3: { n: 'Salt', g: 'osmosis', X: -.16, P: { o: 'animal', c: 3 }, q: 'An animal cell lies in 2 % salt water. What happens to it?', o: ['It bursts', 'It stays the same', 'It shrinks'], ok: 2, why: 'More is dissolved outside. Water leaves the cell by osmosis.', no: 'The inside fits to 0.9 %. On which side is more dissolved?' },
    4: { n: 'Power', g: 'work', X: -.10, P: { o: 'mito' }, q: 'A flight muscle needs very much energy. Which organelle does it have in large numbers?', o: ['Mitochondria', 'Lysosomes', 'Centrioles'], ok: 0, why: 'Mitochondria release energy from food with the help of oxygen.', no: 'Play the scene. Which organelle gives off the golden energy?' },
    5: { n: 'Plans', g: 'nucleus', X: -.06, P: { k: 3, p: 0 }, q: 'How does the plan for a protein reach the ribosomes?', o: ['The DNA leaves the nucleus', 'Ribosomes enter the nucleus', 'A copy leaves by a pore'], ok: 2, why: 'The DNA stays protected in the nucleus. Only a copy travels out through a pore.', no: 'Look at the golden lights. Do the pink threads leave the nucleus?' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'Are you a cell expert?', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems about the parts of the cell. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['Membrane: border and gatekeeper. Cytoplasm: jelly that holds the organelles. Nucleus: control centre.', 'Water moves by osmosis to the side with more dissolved substance.', 'Each organelle has its own job, and all work together.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'Which organelle is this?', 'How does glucose get in?', 'What happens to this cell?', 'Which organelle gives energy?', 'How does the plan get out?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5.',
    build() {
      const s = LAB.stage(), mon = s.display(...D), m = () => MIS[s.P.k], good = () => s.P.ans === m().ok, rig = {}, make = k => { if (rig[k]) return rig[k]; const q = MIS[k], r = rig[k] = LAB.rigs[q.g](s, q.X), st = r.start; r.start = () => st(q.P); r.start(); r.draw(0); return r; }, cur = () => make(s.P ? s.P.k : 1), show = () => { const c = cur(); for (const k in rig) rig[k].g.visible = rig[k] === c; };
      const L = { 1: () => [good() ? 'Golgi apparatus' : '?', () => cur().at.p[7]], 2: () => ['Glucose', () => cur().at.out], 3: () => ['2 % salt water', () => cur().at.sol], 4: () => ['', () => no], 5: () => ['Pore', () => cur().at.pore] };
      Object.assign(s, { cam: { target: [.10, .68, 0], dir: [.04, .34, 1], w: 3.05, h: 1.70, wNarrow: 2.2, tNarrow: [-.12, .68, 0] }, passed: () => won, manual() { s.P.ans = -1; s.reset(); }, targets: () => [cur().g],
        onParam(k) { if (k === 'k') { s.P.ans = -1; s.reset(); return ''; } if (good()) won.add(s.P.k); return 'play'; }, action(k, a) { if (a === 'next') { s.P.k = s.P.k % 5 + 1; s.P.ans = -1; s.reset(); return 'stop'; } },
        sync() { const q = m(), g = good(); show(); cur().draw(s.t); LAB.board(mon, s.P.k + '|' + s.P.ans, { title: `Problem ${s.P.k}: ${q.n}`, rows: q.o.map((o, i) => [ABC[i], o, s.P.ans === i ? g ? OK : C.H : C.T]), foot: s.P.ans < 0 ? 'A, B or C?' : g ? 'CORRECT' : 'NOT YET', big: 38 }); },
        read() { const q = m(); return { r: { a: q.o[0], b: q.o[1], c: q.o[2], y: s.P.ans < 0 ? 'Not yet' : ABC[s.P.ans] }, verdict: s.P.ans < 0 ? ['equation', `Problem ${s.P.k}: ${q.n}`, q.q] : good() ? ['equation rest', 'Correct', q.why] : ['equation', 'Not yet', q.no] }; },
        labels: [{ cls: 'gold', pr: 8, text: () => L[s.P.k]()[0], at: vec(() => L[s.P.k]()[1]() || no), lift: 22 }] });
      return LAB.source(s, cur);
    }
  });
})();
/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const PAGES = ['tour', 'membrane', 'osmosis', 'nucleus', 'work', 'challenge'];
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
    if (!['dais', 'kit', 'tools', 'ped', 'cell', 'mole', 'chloro', 'beaker'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

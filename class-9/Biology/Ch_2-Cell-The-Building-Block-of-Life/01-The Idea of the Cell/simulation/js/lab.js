/* The Idea of the Cell. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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
    /* cells seen through a lens */
    cwall: () => tex(S({ color: 0xc48b52, roughness: .7 }), 'cw', 'diffuseColor.rgb*=.82+.34*n3(vPw*60.);'), cfloor: () => tex(S({ color: 0x86552c, roughness: .85 }), 'cf', 'diffuseColor.rgb*=.70+.55*n3(vPw*40.);'),
    pwall: () => P({ color: 0x78b534, roughness: .4, clearcoat: .4 }), cyto: () => tex(P({ color: 0xd2eb98, roughness: .3, clearcoat: .6 }), 'cy', 'diffuseColor.rgb*=.90+.14*n3(vPw*45.);'), smem: () => P({ color: 0xd98a7c, roughness: .4, clearcoat: .5 }), scyto: () => tex(P({ color: 0xf6cdbe, roughness: .4, clearcoat: .5 }), 'sc', 'diffuseColor.rgb*=.86+.20*n3(vPw*60.);'),
    nucleus: () => tex(P({ color: 0x7347b8, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), 'nu', 'diffuseColor.rgb*=.72+.50*n3(vPw*52.);'), food: () => tex(P({ color: 0xc08a35, roughness: .5, clearcoat: .4 }), 'fo', 'diffuseColor.rgb*=.6+.7*n3(vPw*70.);'), gullet: () => P({ color: 0xd9925a, roughness: .4, clearcoat: .5 }), eyespot: () => P({ color: 0xe33a14, roughness: .3, clearcoat: .8 }),
    chloro: () => tex(P({ color: 0x1f7f2a, roughness: .4, clearcoat: .5, clearcoatRoughness: .25 }), 'ch', 'diffuseColor.rgb*=.70+.55*n3(vPw*46.);'), coli: () => tex(P({ color: 0x3f9c90, roughness: .42, clearcoat: .5 }), 'co', 'diffuseColor.rgb*=.80+.34*n3(vPw*26.);'), cilium: () => P({ color: 0x93b5ad, roughness: .4, clearcoat: .3 }), rbc: () => P({ color: 0xc2182a, roughness: .36, clearcoat: .6, clearcoatRoughness: .25 }),
    cheek: () => tex(P({ color: 0xeda698, roughness: .42, clearcoat: .5, clearcoatRoughness: .3 }), 'ck', 'diffuseColor.rgb*=.84+.26*n3(vPw*28.);'), hairk: () => tex(P({ color: 0x6e4a30, roughness: .45, clearcoat: .4 }), 'hk', 'diffuseColor.rgb*=.8+.35*n3(vPw*vec3(14.,3.,14.));'), ooplasm: () => tex(P({ color: 0xf0bf7c, roughness: .45, clearcoat: .4 }), 'oo', 'diffuseColor.rgb*=.78+.36*n3(vPw*42.);'),
    leaf: () => { const m = tex(P({ color: 0x2d7d22, roughness: .42, clearcoat: .45, clearcoatRoughness: .35 }), 'lf', 'diffuseColor.rgb*=.80+.24*n3(vPw*22.)+.12*n3(vPw*130.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.62,.20),smoothstep(.016,.004,abs(vPw.z))*.7);'); m.side = D2; return m; }, stem: () => P({ color: 0x79ad48, roughness: .5, clearcoat: .3 }), root: () => S({ color: 0xe4cfa6, roughness: .75 }), petal: () => { const m = P({ color: 0xf5a000, roughness: .6, clearcoat: .1 }); m.side = D2; return m; }, disc: () => S({ color: 0x6a3b17, roughness: .7 }),
    heart: () => tex(P({ color: 0x9c1d1e, roughness: .34, clearcoat: .8, clearcoatRoughness: .2 }), 'hr', '{float f=n3(vPw*vec3(16.,7.,16.));diffuseColor.rgb*=.78+.34*n3(vPw*24.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.52,.22),smoothstep(.62,.80,f)*smoothstep(.30,.56,vPw.y)*.75);}'), artery: () => P({ color: 0xd8202c, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), vein: () => P({ color: 0x2c5fc0, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }),
    muscle: () => tex(P({ color: 0xb8403c, roughness: .38, clearcoat: .6, clearcoatRoughness: .25 }), 'mu', '{float x=vPw.x*30.;float k=smoothstep(.25,.75,.5+.5*sin(x*6.2832));k=mix(k,.5,smoothstep(.3,.9,fwidth(x)));diffuseColor.rgb*=mix(.62,1.12,k)*(.88+.2*n3(vPw*vec3(8.,70.,70.)));}'), band: () => P({ color: 0x7d2430, roughness: .5, clearcoat: .3 }),
    amem: () => glass(S({ color: 0x86b4c4, roughness: .10, transparent: true, depthWrite: false }), .26, .88, 1.5), pmem: () => glass(S({ color: 0xd8b48c, roughness: .12, transparent: true, depthWrite: false }), .22, .85, 1.6), chmem: () => glass(S({ color: 0x9fd6a4, roughness: .08, transparent: true, depthWrite: false }), .12, .80, 1.8), zona: () => glass(S({ color: 0xb4cde6, roughness: .08, transparent: true, depthWrite: false }), .10, .80, 1.7), cwallg: () => glass(S({ color: 0x8cc65a, roughness: .12, transparent: true, depthWrite: false }), .20, .85, 1.5), bodyg: () => glass(S({ color: 0x7fa8cc, roughness: .22, transparent: true, depthWrite: false }), .30, .92, 1.3), vac: () => glass(S({ color: 0x74c0f0, roughness: .05, transparent: true, depthWrite: false }), .30, .85, 1.5),
    broth: () => glass(S({ color: 0xe59412, roughness: .04, transparent: true, depthWrite: false }), .60, .85, 1.5),
    glass: () => glass(S({ color: 0xa9cdd3, roughness: .03, transparent: true, depthWrite: false, side: D2 }), .035, .62), clear: () => glass(S({ color: 0x8fb9d6, roughness: .06, transparent: true, depthWrite: false }), .07, .72, 1.7), water: () => glass(S({ color: 0x58b4dc, roughness: .03, transparent: true, depthWrite: false }), .34, .72, 1.6)
  }, CLEAR = ['glass', 'clear', 'glow', 'water', 'amem', 'pmem', 'chmem', 'zona', 'cwallg', 'bodyg', 'vac', 'broth'], SHADED = n => !CLEAR.includes(n), MC = {};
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

  /* Round picture of what a lens shows. Everything in `in` is cut off at the ring. Opening radius .42 × k */
  const lens = (s, par, x, y, z, k, back = 0x1a120b, stand = true) => {
    const g = new T.Group(), inn = new T.Group(), uV = { value: new T.Matrix4() }, uB = { value: 1 }; g.position.set(x, y, z); g.scale.setScalar(k); g.add(K.part('frame', 'ring'), inn); par.add(g); if (stand) post(par, x, y - .44 * k, z - .02, .9);
    const cut = m => { K.patch(m, 'cut', { u: { uV, uB }, vh: 'uniform mat4 uV;varying vec2 vCut;', v: '{vec4 cq=vec4(position,1.);\n#ifdef USE_INSTANCING\ncq=instanceMatrix*cq;\n#endif\nvCut=(uV*(modelMatrix*cq)).xy;}', fh: 'varying vec2 vCut;uniform float uB;', f: 'if(length(vCut)>.419)discard;', end: 'gl_FragColor.rgb*=uB*mix(1.,.82,smoothstep(.26,.42,length(vCut)));' }); s.own.push(m); return m; };
    const bm = cut(new T.MeshStandardMaterial({ color: back, roughness: .8 })), b = new T.Mesh(new T.CircleGeometry(.419, 72), bm); b.position.z = -.043; g.add(b);
    const wm = new T.MeshStandardMaterial({ color: 0x3a2c20, roughness: .7, side: T.BackSide }), wl = new T.Mesh(new T.CylinderGeometry(.4172, .4172, .058, 96, 1, true).rotateX(PI / 2), wm); wl.position.z = -.016; s.own.push(wm); g.add(wl);
    const gl = new T.Mesh(new T.SphereGeometry(.95, 48, 12, 0, 2 * PI, 0, .458).rotateX(PI / 2), K.material('clear')); gl.position.z = -.835; gl.renderOrder = 9; g.add(gl);
    return { g, in: inn, cut, uB, back: bm, sync() { g.updateWorldMatrix(true, false); uV.value.copy(g.matrixWorld).invert(); } };
  };
  /* A sheet of cells that repeats on all sides. extra(cells) can add moving parts once; they are drawn in every tile. */
  const sheet = (L, name, extra) => {
    const G = new T.Group(), mats = {}, tiles = [], proto = Object.keys(LAB_ASSETS.tiles.geo[name]); proto.forEach(n => { mats[n] = L.cut(K.fresh(n)); }); const inst = extra ? extra(LAB_ASSETS.tiles.cells[name], L) : [];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const p = K.part('tiles', name, mats); p.children.forEach(o => { o.castShadow = o.receiveShadow = false; }); inst.forEach(q => { const o = new T.InstancedMesh(q.o.geometry, q.o.material, q.o.count); o.instanceMatrix = q.o.instanceMatrix; o.frustumCulled = false; p.add(o); }); p.position.set(i, j, 0); p.userData.d = Math.max(Math.abs(i), Math.abs(j)); G.add(p); tiles.push(p); }
    L.in.add(G); return { G, scale(k, x = 0, y = 0) { G.scale.set(k, k, k * .52); G.position.set(x, y, -.004); tiles.forEach(p => { p.visible = Math.abs(p.position.x * k + x) < .42 + .5 * k && Math.abs(p.position.y * k + y) < .42 + .5 * k; }); } };
  };
  /* Closed way inside a cell, a little away from its wall; at(u) gives the point */
  const loop = (P, d) => { const c = P.reduce((a, p) => [a[0] + p[0] / P.length, a[1] + p[1] / P.length], [0, 0]), Q = P.map(p => { const x = p[0] - c[0], y = p[1] - c[1], l = Math.hypot(x, y); return [c[0] + x * (1 - d * 1.35 / l), c[1] + y * (1 - d * 1.35 / l)]; }), L = [0]; Q.forEach((p, i) => { const q = Q[(i + 1) % Q.length]; L.push(L[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); }); const n = L[Q.length]; return { c, n, at(u) { u = ((u % n) + n) % n; let i = 0; while (L[i + 1] < u) i++; const a = Q[i], b = Q[(i + 1) % Q.length], k = (u - L[i]) / (L[i + 1] - L[i] || 1); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, Math.atan2(b[1] - a[1], b[0] - a[0])]; } }; };
  LAB.tool = { base, group, post, sparks, many, lens, sheet, loop };

  LAB.board = (mon, key, o) => mon.set(key, (g, W) => { const C = LAB.C, n = o.rows.length, st = n > 4 ? 72 : 92; LAB.txt(g, o.title, 56, 52, 36, C.T, 720, 'left'); o.rows.forEach(([a, b, c, on], i) => { const y = (n > 4 ? 122 : 142) + i * st; g.fillStyle = on ? '#16405c' : '#0d2434'; g.fillRect(48, y - st * .41, W - 96, st * .82); LAB.txt(g, a, 72, y, n > 4 ? 30 : 32, on ? C.T : C.M, 650, 'left'); LAB.txt(g, b, W - 72, y, o.big || (n > 4 ? 34 : 44), c, 800, 'right'); }); LAB.txt(g, o.foot, W / 2, 142 + n * st + (n > 4 ? 6 : (4 - n) * 40), o.px || 42, C.E, 800); });

  /* The clock of a tab */
  LAB.source = (s, get) => {
    s.reset = () => { s.t = 0; s.done = false; get().start(s.P); }; s.restart = s.reset;
    s.step = dt => { s.t += dt; if (s.t >= get().end()) { s.t = get().end(); s.done = true; if (s.after) s.after(); } };
    s.clock = () => s.done ? 'finished' : s.t <= T0 ? 'ready' : 't = ' + F(s.t - T0) + ' s'; return s;
  };
})();
/* ===== models/rigs ===== */
/* The six exhibits. Movements are calculated from the time t, so every run is the same and can be repeated. */
(function () {
  const LAB = window.LAB, K = LAB.kit, T = THREE, { base, group, post, sparks, many, lens, sheet, loop } = LAB.tool, T0 = LAB.T0, R = LAB.rigs, { sin, cos, abs, PI, min, max, floor, sqrt, hypot } = Math, TAU = 2 * PI, { clamp, smooth, lerp } = K;
  const holder = (par, ...parts) => { const g = new T.Group(); parts.forEach(([a, b, sw]) => g.add(K.part(a, b, sw))); par.add(g); return g; };
  const capsule = (r, h, n = 14) => { const p = []; for (let i = 0; i <= 8; i++) { const a = PI / 2 * i / 8; p.push(new T.Vector2(r * sin(a), -h - r * cos(a))); } for (let i = 0; i <= 8; i++) { const a = PI / 2 * i / 8; p.push(new T.Vector2(r * cos(a), h + r * sin(a))); } return new T.LatheGeometry(p, n); };

  /* Living cells of a water plant: green chloroplasts drift round every cell with the streaming cytoplasm */
  const TILE = 336; /* µm shown by one tile of the sheet */
  const weedLife = (cells, L) => {
    const n = 15, N = cells.length * n, geo = new T.SphereGeometry(1, 12, 8), o = new T.InstancedMesh(geo, L.cut(K.fresh('chloro')), N), nu = new T.InstancedMesh(new T.SphereGeometry(1, 18, 12), L.cut(K.fresh('nucleus')), cells.length), W = cells.map(P => loop(P, .0195)), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s = new T.Vector3(), p = new T.Vector3(), rnd = K.rng(3), off = Array.from({ length: N }, () => (rnd() - .5) * .5); [o, nu].forEach(x => { x.geometry.deleteAttribute('ao'); });
    [[o, 1], [nu, 1]].forEach(([x]) => { x.geometry.setAttribute('ao', new T.BufferAttribute(new Float32Array(x.geometry.attributes.position.count).fill(1), 1)); });
    L.flow = t => { W.forEach((w, i) => { const dir = i % 3 ? 1 : -1; for (let k = 0; k < n; k++) { const a = w.at((k + off[i * n + k]) / n * w.n + dir * t * .016); e.set(0, 0, a[2]); q.setFromEuler(e); p.set(a[0], a[1], -.013); s.set(.0125, .0088, .007); M.compose(p, q, s); o.setMatrixAt(i * n + k, M); } const a = w.at(.16 * w.n + i); p.set(a[0] * .75 + w.c[0] * .25, a[1] * .75 + w.c[1] * .25, -.012); q.identity(); s.set(.014, .014, .008); M.compose(p, q, s); nu.setMatrixAt(i, M); }); o.instanceMatrix.needsUpdate = nu.instanceMatrix.needsUpdate = true; }; L.flow(0); return [{ o }, { o: nu }];
  };
  const skinLife = (cells, L) => { const geo = new T.SphereGeometry(1, 20, 14), o = new T.InstancedMesh(geo, L.cut(K.fresh('nucleus')), cells.length), M = new T.Matrix4(); geo.setAttribute('ao', new T.BufferAttribute(new Float32Array(geo.attributes.position.count).fill(1), 1)); cells.forEach((P, i) => { const c = loop(P, .02).c; M.makeScale(.021, .018, .009); M.setPosition(c[0], c[1], -.006); o.setMatrixAt(i, M); }); return [{ o }]; };

  /* ---------- 1 · Hooke's microscope and what it shows ---------- */
  R.hooke = (s, X) => {
    const g = group(s, X), S = 1.32, B = new T.Group(); g.add(B); B.position.set(-.62, 0, .12); B.scale.setScalar(S); const sc = holder(B, ['hooke', 'scope']); sc.rotation.y = PI; const lamp = holder(B, ['hooke', 'lamp'], ['hooke', 'globe']); lamp.position.set(-.40, 0, .13); lamp.rotation.y = .35; s.contact('hooke', -.62, .12, 0, g, S);
    const cork = holder(g, ['hooke', 'stopper']); cork.position.set(-.17, 0, .44); cork.scale.setScalar(.95);
    const L = lens(s, g, .30, .64, .04, 1.04), a = sheet(L, 'cork'), b = sheet(L, 'weed', weedLife); s.shut = L;
    const fm = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 u;uniform float t;void main(){u=uv;vec3 p=position;p.x+=.006*sin(t*9.+uv.y*5.)*uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'varying vec2 u;void main(){float w=.42*sqrt(u.y+.02)*(1.-u.y)*1.7;float d=abs(u.x-.5)/max(w,.001);float a=smoothstep(1.,.55,d);vec3 c=mix(vec3(1.,.42,.05),vec3(1.,.86,.42),smoothstep(.9,.1,d)*(1.-u.y*.5));gl_FragColor=vec4(c,a);}' }); s.own.push(fm); const fl = new T.Group(); [0, 1, 2].forEach(i => { const q = new T.Mesh(new T.PlaneGeometry(.034, .062), fm); q.rotation.y = i * PI / 3; q.renderOrder = 6; fl.add(q); }); fl.position.set(.055, .426, 0); lamp.add(fl); const pl = new T.PointLight(0xffb45a, .5, 1.1); pl.position.copy(fl.position); lamp.add(pl);
    lamp.updateMatrix(); const w = p => { const v = new T.Vector3(...p).applyMatrix4(lamp.matrix); return [v.x, v.y, v.z]; }, tip = [.112, .790, 0], sp = sparks(s, B, 22, [w([.055, .43, 0]), w([.20, .33, 0]), [-.092, .072, 0], [-.085, .13, 0], [0, .40, 0], tip], .0075);
    const bm = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), bar = new T.Group(), bb = K.mesh(new T.BoxGeometry(1, .008, .004), bm, null, false), e0 = K.mesh(new T.BoxGeometry(.006, .036, .004), bm, null, false), e1 = e0.clone(); s.own.push(bm); bar.add(bb, e0, e1); bar.position.set(0, -.27, .035); L.g.add(bar);
    const r = base({ g, at: { scope: [X - .47, 1.07, .12], lamp: [X - 1.13, .62, .20], spec: [X - .74, .12, .14], cork: [X - .17, .19, .46], view: [X + .30, 1.10, .1], bar: [X + .30, .36, .1], wall: [0, 0, 0] }, own: {
      end: () => T0 + 6, lit: t => smooth((t - T0 - 1.5) / .8), draw(t) { const u = t - T0, v = r.lit(t), k = r.P.m / 50, c = r.P.s === 'cork'; for (let i = 0; i < 22; i++) { const q = u * .5 - i * .06; sp.put(i, u > 0 ? (q > 0 ? q % 1.32 : 0) : 0); } fm.uniforms.t.value = t; L.uB.value = .10 + .90 * v; a.G.visible = c; b.G.visible = !c; const z = k * 1.02; a.scale(z); b.scale(z); if (!c) L.flow(t); L.back.color.setHex(c ? 0x2a190d : 0xcfe6a0); const len = 100 / TILE * z; bb.scale.x = len; e0.position.x = -len / 2; e1.position.x = len / 2; bar.visible = v > .5; r.v = v; r.at.wall = [X + .30 + .13, .64 + .12, .1]; L.sync(); } } }); return r;
  };

  /* ---------- 2 · living things of one cell and of many cells ---------- */
  R.alive = (s, X) => {
    const g = group(s, X), uT = { value: 0 }, uG = { value: 0 }, own = m => { s.own.push(m); return m; }, D = holder(g, ['ped', 'ped']); D.scale.set(2.5, 1.5, 2.5); s.contact('ped', 0, 0, 0, g, 2.5); const Y = .26, YM = .12, O = {};
    /* Amoeba: the body flows; its front grows round the food */
    { const G = new T.Group(), sw = 'vec3 aw=vec3(sin(position.x*9.-uT*1.6),sin(position.z*11.+uT*1.3),sin(position.x*7.+position.z*5.-uT*1.1));transformed+=vec3(.010*aw.y,.008*aw.x*smoothstep(.0,.08,position.y),.012*aw.z);float ff=smoothstep(.20,.54,position.x);transformed.x+=uG*.22*ff;transformed.y+=uG*.05*ff*smoothstep(.05,.10,position.y);transformed.z+=uG*.05*ff*sign(position.z+.05)*smoothstep(.0,.03,abs(position.z+.05));', m = own(K.patch(K.fresh('amem'), 'amo', { u: { uT, uG }, vh: 'uniform float uT;uniform float uG;', v: sw })); G.add(K.part('life', 'ainner'), K.part('life', 'amoeba', { amem: m })); const vac = K.part('life', 'avac'), f = K.mesh(new T.IcosahedronGeometry(.036, 2), K.material('food')); f.geometry.setAttribute('ao', new T.BufferAttribute(new Float32Array(f.geometry.attributes.position.count).fill(1), 1)); const gr = many(s, G, new T.SphereGeometry(.007, 6, 5), own(new T.MeshStandardMaterial({ color: 0x5f8290, roughness: .5 })), 110), rnd = K.rng(9), P = Array.from({ length: 110 }, () => { const a = rnd() * TAU, q = sqrt(rnd()); return [-.05 + .27 * q * cos(a), .05 + .12 * rnd(), .20 * q * sin(a), rnd() * 6]; }); G.add(vac, f); G.scale.setScalar(1.24); G.position.set(-.14, Y, 0); g.add(G); O.amoeba = { G, c: [-.10, .135, .02], cv: [-.24, .115, -.06], top: [.30, .20, .02], food: f, draw(u, d) { const go = d === 'move' ? smooth(u / .5) * smooth((6.8 - u) / .5) : 0, k = d === 'feed' ? smooth(u / 1.6) : 0, back = d === 'feed' ? smooth((u - 2.8) / 2) : 0; uG.value = max(k * (1 - back), go * (.35 + .35 * sin(u * 1.6))); G.position.x = -.14 + go * .10 * sin(u * .9); f.visible = d === 'feed'; f.position.set(lerp(.70, .16, back), .085 + .035 * back, -.05); P.forEach((p, i) => gr.put(i, p[0] + .035 * sin(uT.value * .8 + p[3]) + uG.value * .06, p[1], p[2] + .02 * cos(uT.value + p[3]))); gr.done(); const cy = (u % 3.2) / 3.2, z = d === 'water' ? cy < .82 ? .45 + .75 * cy / .82 : 1.2 - .95 * smooth((cy - .82) / .1) : .85; vac.scale.setScalar(z); vac.position.set(-.24 * (1 - z), .115 * (1 - z), -.06 * (1 - z)); } }; }
    /* Paramecium: rows of cilia beat in waves; the body turns round its long axis while it swims */
    { const G = new T.Group(), B = new T.Group(), C = LAB_ASSETS.life.cilia, n = C.length / 6, cg = new T.CylinderGeometry(.0011, .0030, .052, 5, 5).translate(0, .026, 0), cm = own(K.patch(K.fresh('cilium'), 'cil', { u: { uT }, vh: 'uniform float uT;', v: '{float ph=uT*11.-instanceMatrix[3].x*26.+atan(instanceMatrix[3].y,instanceMatrix[3].z)*2.;float h=position.y/.052;transformed.x+=-.030*h*h*(sin(ph)+.35);transformed.y-=.007*h*h*abs(sin(ph));}' })); cg.setAttribute('ao', new T.BufferAttribute(new Float32Array(cg.attributes.position.count).fill(1), 1)); const c = new T.InstancedMesh(cg, cm, n), M = new T.Matrix4(), x = new T.Vector3(), y = new T.Vector3(), z = new T.Vector3(); for (let i = 0; i < n; i++) { y.set(C[6 * i + 3], C[6 * i + 4], C[6 * i + 5]).normalize(); x.set(1, 0, 0).addScaledVector(y, -y.x); if (x.length() < .1) x.set(0, 1, 0); x.normalize(); z.crossVectors(x, y); M.makeBasis(x, y, z); M.setPosition(C[6 * i], C[6 * i + 1], C[6 * i + 2]); c.setMatrixAt(i, M); } c.frustumCulled = false; const vac = K.part('life', 'pvac'); B.add(K.part('life', 'pinner'), K.part('life', 'para'), vac, c); G.add(B); G.scale.setScalar(1.46); G.position.set(-.02, Y + .42, 0); g.add(G); const fd = many(s, G, new T.SphereGeometry(.0105, 10, 8), K.material('food'), 26); fd.o.geometry.setAttribute('ao', new T.BufferAttribute(new Float32Array(fd.o.geometry.attributes.position.count).fill(1), 1)); O.para = { G, c: [-.02, .02, -.02], cv: [.30, .03, -.055], top: [.32, .15, 0], draw(u, d) { const go = d === 'move' ? smooth(u / .5) * smooth((6.8 - u) / .5) : 0; B.rotation.x = d === 'move' ? u > 0 ? TAU * smooth(u / 6.8) * 2 : 0 : 0; G.position.x = -.02 + .13 * sin(u * .9) * go; G.position.y = Y + .42 + .03 * sin(u * 1.8) * go; for (let i = 0; i < 26; i++) { const v = u * .34 - i / 26 * 1.1, q = v < 0 ? 0 : v % 1.1; if (d !== 'feed' || v < 0 || u < 0) { fd.set(i); continue; } const a = i * 2.4 + q * 5, k = smooth(q / .62), R0 = .20 * (1 - k); if (q < .62) fd.put(i, .10 + .22 * (1 - k) + R0 * .7 * cos(a), .055 + R0 * sin(a), .13 + .16 * (1 - k)); else { const w = clamp((q - .62) / .4, 0, 1); fd.put(i, lerp(.10, -.03, w), lerp(.055, -.06, w), lerp(.12, .03, w)); } } fd.done(); const cy = (u % 2.4) / 2.4, zz = d === 'water' ? cy < .8 ? .5 + .6 * cy / .8 : 1.1 - .8 * smooth((cy - .8) / .1) : .85; vac.children.forEach(o => { o.scale.setScalar(1); }); vac.scale.set(1, zz, zz); vac.position.set(0, .03 * (1 - zz), -.055 * (1 - zz)); } }; }
    /* Chlamydomonas: two flagella beat like the arms of a swimmer */
    { const G = new T.Group(), P = [], ph = { value: 0 }, fg = side => { const m = own(K.patch(K.fresh('cilium'), 'fla' + side, { u: { ph }, vh: 'uniform float ph;', v: `{float s=position.y;float a0=${side}.*(.35+.55*(.5+.5*sin(ph)));float cv=${side}.*(1.1+1.5*sin(ph-1.1));vec2 c=vec2(0.);const int N=12;float ds=s/float(N);float a=a0;for(int i=0;i<N;i++){a+=cv*ds*1.6;c+=ds*vec2(sin(a),cos(a));}vec2 nn=vec2(cos(a),-sin(a));transformed=vec3(c+nn*position.x,position.z).xyz;}` })), q = new T.CylinderGeometry(.0065, .0105, .74, 10, 40, true).translate(0, .37, 0); q.setAttribute('ao', new T.BufferAttribute(new Float32Array(q.attributes.position.count).fill(1), 1)); const o = new T.Mesh(q, m); o.position.set(side * .035, .772, 0); o.frustumCulled = false; return o; }, vac = K.part('life', 'chv'); G.add(K.part('life', 'chi'), K.part('life', 'chl'), fg(1), fg(-1), vac); G.scale.setScalar(.84); G.position.set(0, Y + .02, 0); g.add(G); const sun = sparks(s, G, 22, [[-.95, .98, .35], [-.60, .75, .24], [-.24, .50, .10]], .014, 0xffb400); O.chl = { G, c: [0, .475, 0], cv: [-.05, .685, .02], top: [.20, .62, .1], draw(u, d) { ph.value = (d === 'move' && u > 0 ? u * 8 : .6 + sin(uT.value * .7) * .12); G.position.y = Y + .02 + (d === 'move' && u > 0 ? .05 * (1 - cos(u * 8 - .6)) * .5 + .07 * smooth(u) * smooth(7 - u) : 0); for (let i = 0; i < 22; i++) { const v = u * .5 - i / 22; sun.put(i, d === 'feed' && v > 0 ? v % 1 : 0); } const cy = (u % 2.4) / 2.4, z = d === 'water' ? cy < .8 ? .4 + .9 * cy / .8 : 1.3 - cy * .9 : 1; vac.scale.set(1, z, z); vac.position.y = .685 * (1 - z); } }; }
    /* many cells: a sunflower and a person, each with a lens on a small piece */
    const pl = plantModel(s, 1.02); pl.g.position.set(-.38, YM, -.02); g.add(pl.g); const hu = bodyModel(s); hu.g.position.set(-.38, YM, -.02); hu.g.scale.setScalar(.66); g.add(hu.g); const L = lens(s, g, .36, .72, .22, .80, 0xdcefb4), a = sheet(L, 'weed', weedLife), b = sheet(L, 'skin', skinLife), lg = [L.g, ...g.children.slice(-2)];
    const ln = new T.MeshBasicMaterial({ color: 0xc77700, toneMapped: false }), rod = (p, q) => { const v = new T.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), o = K.mesh(new T.CylinderGeometry(.0028, .0028, v.length(), 8), ln, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], false); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); g.add(o); return o; }, tr = new T.Mesh(new T.TorusGeometry(.028, .003, 10, 40), ln), rp = rod([-.25, .73, .06], [.03, .72, .22]), rh = rod([-.335, 1.185, .06], [.08, .97, .22]); s.own.push(ln); g.add(tr);
    const r = base({ g, at: { a: [0, 0, 0], c: [0, 0, 0], v: [0, 0, 0], view: [X + .36, 1.07, .24] }, own: {
      one: () => ['amoeba', 'para', 'chl'].includes(r.P.o), end: () => T0 + 7, seen: t => { const k = r.zoom(t); return Math.round(PI * .419 ** 2 / k ** 2 * (r.P.o === 'plant' ? 48 : 36)); }, zoom: t => lerp(r.P.o === 'plant' ? 3.4 : 5.2, .62, smooth((t - T0) / 5.2)),
      draw(t) { const u = t - T0, o = r.P.o; uT.value = t; for (const k in O) O[k].G.visible = k === o; pl.g.visible = rp.visible = o === 'plant'; hu.g.visible = rh.visible = o === 'human'; const many = !r.one(); lg.forEach(q => { q.visible = many; }); tr.visible = many; D.scale.set(many ? 3.1 : 2.5, many ? 1.5 : 3.25, many ? 1.9 : 2.5);
        if (many) { const p = o === 'plant'; tr.position.set(...(p ? [-.25, .73, .06] : [-.335, 1.185, .06])); a.G.visible = p; b.G.visible = !p; const k = r.zoom(t), c = LAB_ASSETS.tiles.cells[p ? 'weed' : 'skin'][p ? 21 : 14], m = c.reduce((q, v) => [q[0] + v[0] / c.length, q[1] + v[1] / c.length], [0, 0]); (p ? a : b).scale(k, -m[0] * k, -m[1] * k); L.back.color.setHex(p ? 0xcfe6a0 : 0xf3c5b6); if (p) L.flow(t); else hu.beat(t); L.sync(); r.at.a = p ? [X - .38, 1.22, 0] : [X - .38, 1.30, 0]; }
        else { const q = O[o]; q.draw(u, r.P.d); G0.copy(q.G.position); const S = q.G.scale.x, at = p => [X + G0.x + p[0] * S, G0.y + p[1] * S, p[2] * S]; r.at.a = at(q.top); r.at.c = at(q.c); r.at.v = at(q.cv); } } } }); const G0 = new T.Vector3(); return r;
  };

  /* sunflower built from one leaf, stem, roots and flower; height about 1 × k */
  function plantModel(s, k, roots = false, flower = true, stem = true) {
    const g = new T.Group(), up = new T.Group(); g.add(up); g.scale.setScalar(k); const h = .86; if (stem) { const m = K.part('plant', 'stem'); m.scale.set(1, h, 1); up.add(m); } for (let i = 0; i < 9; i++) { const l = K.part('plant', 'leaf'), y = .12 + i * .076, z = .40 - .022 * i; l.position.set(0, y, 0); l.rotation.set(0, i * 2.4 + .3, .42 - .02 * i, 'YXZ'); l.scale.setScalar(z); up.add(l); } if (flower) { const f = K.part('plant', 'flower'); f.position.set(0, h, .01); f.rotation.set(.95, .2, 0); f.scale.setScalar(.56); up.add(f); } if (roots) g.add(K.part('plant', 'roots')); return { g, up };
  }
  function bodyModel(s, skin = true) { const g = new T.Group(), h = new T.Group(); if (skin) g.add(K.part('human', 'body')); g.add(K.part('human', 'circ')); h.add(K.part('human', 'heart'), K.part('human', 'vessels')); h.scale.setScalar(.125); h.position.set(.012, 1.215, .015); g.add(h); return { g, h, beat(t) { const q = 1 + .07 * pulse(t); h.scale.setScalar(.125 * q); } }; }
  /* one heartbeat per .86 s, about 70 in a minute */
  const pulse = t => { const u = ((t / .86) % 1 + 1) % 1; return u < .12 ? -smooth(u / .12) : u < .38 ? -1 + smooth((u - .12) / .26) : 0; };

  /* ---------- 3 · cells in their true relation of size ---------- */
  LAB.CELLS = [['Bacterium (E. coli)', 2, 'coli'], ['Red blood cell', 7.5, 'rbc'], ['Cork cell', 24, 'corkcell'], ['Cheek cell', 60, 'cheek'], ['Human hair (many cells)', 80, 'hair'], ['Human egg cell', 120, 'egg'], ['Paramecium', 250, 'para']];
  R.sizes = (s, X) => {
    const g = group(s, X), F = new T.Group(), Y = .062, f0 = .70, px = []; g.add(K.part('sizes', 'slab')); s.contact('sizes', 0, 0, 0, g); F.position.set(.42, Y, .05); g.add(F); let x = 0;
    const G = LAB.CELLS.map(([, d, n], i) => { const q = new T.Group(), b = new T.Group(); if (i) x += (LAB.CELLS[i - 1][1] + d) / 2 + d * .22; px.push(x); if (n === 'para') { b.add(K.part('life', 'pinner'), K.part('life', 'para'), K.part('life', 'pvac')); b.position.y = .17; } else if (n === 'egg') { b.add(K.part('sizes', 'egg'), K.part('sizes', 'egn'), K.part('sizes', 'eggz')); b.position.y = .5; } else { b.add(K.part('sizes', n)); if (n === 'coli') { b.scale.setScalar(1); b.position.y = .30; } if (n === 'rbc') { b.rotation.set(1.15, 0, .15); b.position.y = .48; } if (n === 'corkcell') { b.rotation.set(.55, -.5, 0); b.position.y = .62; } if (n === 'cheek') { b.rotation.set(.85, 0, .08); b.position.y = .40; } if (n === 'hair') b.scale.set(1, .72, 1); } q.add(b); if (['coli', 'rbc', 'corkcell', 'cheek'].includes(n)) q.add(K.mesh(new T.CylinderGeometry(.012, .016, b.position.y - .2, 14), K.material('steel'), [0, b.position.y / 2 - .1, -.02])); q.scale.setScalar(d); q.position.x = x; F.add(q); return q; });
    const bm = new T.MeshBasicMaterial({ color: 0xdc143c, toneMapped: false }), bar = new T.Group(), bb = K.mesh(new T.BoxGeometry(1, .010, .010), bm, null, false), e0 = K.mesh(new T.BoxGeometry(.007, .04, .010), bm, null, false), e1 = e0.clone(); s.own.push(bm); bar.add(bb, e0, e1); bar.position.set(.42, Y + .022, .43); g.add(bar);
    let from = 0, now = 0; const kOf = i => f0 / LAB.CELLS[i][1], r = base({ g, bars: [1, 5, 10, 50, 50, 100, 100], at: { bar: [0, 0, 0], cell: LAB.CELLS.map(() => [0, -9, 0]) }, own: {
      init(P) { from = now; }, end: () => T0 + 4, k: 1, draw(t) { const u = smooth((t - .1) / 1.7), i = r.P.i; now = lerp(from, i, u); const a = floor(now), z = now - a, k = r.k = Math.exp(lerp(Math.log(kOf(a)), Math.log(kOf(min(6, a + 1))), z)), cx = lerp(px[a], px[min(6, a + 1)], z); F.scale.setScalar(k); F.position.x = .42 - cx * k; G.forEach((q, j) => { const w = LAB.CELLS[j][1] * k, xx = F.position.x + px[j] * k, on = xx + w / 2 < .99 && w > .004; q.visible = on; r.at.cell[j] = on && (j === i || w > .03) ? [X + xx, Y + w * [.60, .98, 1.12, .72, .72, 1, .36][j] + (j === 4 ? w * .8 : 0), .05] : [0, -9, 0]; }); const len = r.bars[i] * k; bar.visible = u > .98 || t < .1; bb.scale.x = len; e0.position.x = -len / 2; e1.position.x = len / 2; r.at.bar = [X + .42, Y + .03, .44]; } } }); now = from = 0; return r;
  };

  /* ---------- 4 · from one cell to the whole body ---------- */
  LAB.LEVEL = ['Cell', 'Tissue', 'Organ', 'Organ system', 'Organism'];
  LAB.ROWS = { human: ['Heart muscle cell', 'Heart muscle tissue', 'Heart', 'Circulatory system', 'Human'], plant: ['Palisade cell', 'Palisade tissue', 'Leaf', 'Shoot system', 'Sunflower plant'] };
  R.levels = (s, X) => {
    const g = group(s, X), P = [], uM = { value: 0 }, set = { human: [], plant: [] }, x0 = -1.12, dx = .47; for (let i = 0; i < 5; i++) { const q = new T.Group(); q.add(K.part('ped', 'ped')); const h = new T.Group(); h.add(K.contact('ped')); s.hide.push(h); q.add(h); g.add(q); P.push(q); for (const k in set) { const o = new T.Group(); o.position.y = .085; q.add(o); set[k].push(o); } }
    const H = set.human, V = set.plant, cell = () => K.part('human', 'mcell'), hold = (par, y, r1 = .008) => par.add(K.mesh(new T.CylinderGeometry(r1, r1, y, 14), K.material('steel'), [0, y / 2, 0])); const mc = [];
    { const c = cell(); c.scale.setScalar(.50); c.position.y = .30; c.rotation.z = .12; H[0].add(c); mc.push(c); hold(H[0], .26); const q = new T.Group(); for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) for (let i = -1; i <= 1; i++) { const m = cell(); m.position.set(i * 1.0 + (a % 2) * .5 - .25, a * .30 - .1 * i, b * -.28); if (abs(m.position.x) < 1.0) q.add(m); } q.scale.setScalar(.215); q.position.set(0, .245, .03); H[1].add(q); mc.push(q); hold(H[1], .24); }
    const he = new T.Group(); he.add(K.part('human', 'heart'), K.part('human', 'vessels')); he.scale.setScalar(.44); he.position.set(0, .075, 0); H[2].add(he); hold(H[2], .11, .012); const ci = bodyModel(s, false); ci.g.scale.setScalar(.34); ci.h.scale.setScalar(.125); H[3].add(ci.g); hold(H[3], .33, .004); const bo = bodyModel(s); bo.g.scale.setScalar(.34); H[4].add(bo.g);
    const pc = () => { const q = new T.Group(); q.add(K.part('plant', 'pcin'), K.part('plant', 'pvacu'), K.part('plant', 'pcell')); return q; }; { const c = pc(); c.scale.setScalar(.56); V[0].add(c); const q = new T.Group(); for (let i = -2; i <= 2; i++) for (let j = 0; j < 2; j++) { const m = pc(); m.position.set(i * .345, 0, -j * .345 + .17); q.add(m); } q.scale.setScalar(.29); q.position.y = .10; V[1].add(q); V[1].add(K.mesh(new T.CylinderGeometry(.02, .05, .10, 24), K.material('satin'), [0, .05, 0])); const l = K.part('plant', 'leaf'); l.scale.setScalar(.56); l.position.set(-.02, .02, 0); l.rotation.set(.9, 0, 1.05, 'ZXY'); const lg = new T.Group(); lg.add(l); lg.position.x = -.12; V[2].add(lg); const a = plantModel(s, .58); V[3].add(a.g); const b = plantModel(s, .42, true); b.g.position.y = .27; V[4].add(b.g); }
    const am = new T.MeshBasicMaterial({ color: 0xc77700, toneMapped: false }), ar = [0, 1, 2, 3].map(() => { const q = new T.Group(); q.add(K.mesh(new T.CylinderGeometry(.006, .006, .07, 12).rotateZ(PI / 2), am, [-.02, 0, 0], false), K.mesh(new T.ConeGeometry(.018, .042, 20).rotateZ(-PI / 2), am, [.032, 0, 0], false)); g.add(q); return q; }); s.own.push(am);
    const r = base({ g, at: { n: P.map(() => [0, 0, 0]) }, own: { end: () => T0 + 1.1 * (r.P.l + 1) + 2.4, cur: t => clamp(floor((t - T0) / 1.1), 0, r.P.l), draw(t) { const e = (t - T0) / 1.1; for (const k in set) set[k].forEach(o => { o.visible = k === r.P.o; }); P.forEach((q, i) => { const on = smooth((e - i) / .3) * (i < r.P.l ? 1 - smooth((e - i - .7) / .3) : 1), w = i > r.P.l ? 0 : t < .02 && i === r.P.l ? 0 : on, k = lerp(.80, 1.20, w); q.scale.setScalar(k); q.position.set(x0 + dx * i, 0, lerp(-.12, .34, w)); r.at.n[i] = [X + x0 + dx * i, k * [[.52, .46, .62, .69, .69], [.68, .50, .62, .70, .76]][r.P.o === 'plant' ? 1 : 0][i] + .03, q.position.z]; }); ar.forEach((q, i) => { q.position.set(x0 + dx * (i + .5), .03, (P[i].position.z + P[i + 1].position.z) / 2 + .16); q.visible = e > i + .5 && i < r.P.l; }); const b = pulse(t); mc.forEach((c, i) => { const k = [.50, .215][i]; c.scale.set(k * (1 + .07 * b), k * (1 - .04 * b), k * (1 - .04 * b)); }); he.scale.setScalar(.44 * (1 + .045 * b)); ci.beat(t); bo.beat(t); } } }); return r;
  };

  /* ---------- 5 · Pasteur's flasks: where do new cells come from? ---------- */
  /* family of dividing rods: every rod becomes two; places are found once and then only blended */
  const FAM = (() => { const rnd = K.rng(21), L = .062, G = [[[0, 0, .6]]]; for (let q = 1; q <= 6; q++) { const A = []; G[q - 1].forEach(([x, y, a]) => { for (const e of [-1, 1]) A.push([x + e * L * .52 * cos(a), y + e * L * .52 * sin(a), a + (rnd() - .5) * 1.1]); }); for (let n = 0; n < 60; n++) for (let i = 0; i < A.length; i++) { for (let j = 0; j < i; j++) { const dx = A[i][0] - A[j][0], dy = A[i][1] - A[j][1], d = hypot(dx, dy) || 1e-3, m = .071; if (d < m) { const k = (m - d) / d * .5; A[i][0] += dx * k; A[i][1] += dy * k; A[j][0] -= dx * k; A[j][1] -= dy * k; } } const l = hypot(A[i][0], A[i][1]); if (l > .36) { A[i][0] *= .36 / l; A[i][1] *= .36 / l; } } G.push(A); } return { G, L }; })();
  R.flask = (s, X) => {
    const g = group(s, X), S = .92, Y = .275 * S, build = x => {
      const B = new T.Group(), uC = { value: 0 }, bm = K.patch(K.fresh('broth'), 'cloud', { u: { uC }, fh: 'uniform float uC;', pre: 'gl_FragColor=mix(gl_FragColor,vec4(vec3(.96,.82,.50)*(.80+.25*max(0.,normal.y)+.12*normal.x),.985),uC);' }); s.own.push(bm); B.scale.setScalar(S); B.position.set(x, Y, 0); g.add(B); B.add(K.part('flask', 'stand')); const swan = K.part('flask', 'swan'), brok = K.part('flask', 'brok'), bur = K.part('flask', 'burner'); bur.position.y = -.27; B.add(K.part('flask', 'broth', { broth: bm }), K.part('flask', 'glassb'), swan, brok, bur); for (const q of B.children) q.traverse(o => { if (o.name === 'broth') o.renderOrder = 3; });
      const fm = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { t: { value: 0 }, k: { value: 1 } }, vertexShader: 'varying vec2 u;uniform float t;void main(){u=uv;vec3 p=position;p.x+=.012*sin(t*11.+uv.y*5.)*uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'varying vec2 u;uniform float k;void main(){float w=.42*sqrt(u.y+.02)*(1.-u.y)*1.9;float d=abs(u.x-.5)/max(w,.001);float a=smoothstep(1.,.5,d)*k;vec3 c=mix(vec3(.25,.50,1.),vec3(1.,.62,.18),smoothstep(.05,.45,u.y));c=mix(c,vec3(1.,.9,.6),smoothstep(.6,.0,d)*.6);gl_FragColor=vec4(c,a*.92);}' }); s.own.push(fm); const fl = new T.Group(); [0, 1, 2].forEach(i => { const q = new T.Mesh(new T.PlaneGeometry(.075, .15), fm); q.rotation.y = i * PI / 3; q.renderOrder = 6; fl.add(q); }); fl.position.y = -.075; B.add(fl);
      const wm = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .1, transparent: true, opacity: .7 }), bub = many(s, B, new T.SphereGeometry(.0085, 10, 8), wm, 40), dm = new T.MeshStandardMaterial({ color: 0x6b4a2a, roughness: .8 }), dust = many(s, B, new T.IcosahedronGeometry(.0105, 0), dm, 46); s.own.push(wm, dm);
      const L = lens(s, g, x, 1.31, -.12, .56, 0xf0c050, false); post(g, x, 1.08, -.34, .7); const mm = L.cut(K.fresh('coli')), rg = capsule(.0165, .015); rg.setAttribute('ao', new T.BufferAttribute(new Float32Array(rg.attributes.position.count).fill(1), 1)); const rods = many(s, L.in, rg, mm, 64), M = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), p = new T.Vector3(), sc = new T.Vector3();
      return { B, uC, fm, fl, bur, bub, dust, swan, brok, L, mm, rods, back: new T.Color(), draw(n, k, t) { /* n = doublings so far (−1: no cells); k = size of the rods */ if (n < 0 || k <= 0) { for (let i = 0; i < 64; i++) rods.set(i); rods.done(); return; } n = min(n, 5.999); const a = floor(n), z = n - a, A = FAM.G[a], C = FAM.G[a + 1]; for (let i = 0; i < 64; i++) { if (i >= C.length) { rods.set(i); continue; } const h = A[i >> 1], c = C[i], sg = i % 2 ? 1 : -1, grow = FAM.L * .26 * smooth(z / .62), m = smooth((z - .62) / .38), x0 = h[0] + sg * grow * cos(h[2]), y0 = h[1] + sg * grow * sin(h[2]); p.set(lerp(x0, c[0], m) + .003 * sin(t * 2 + i), lerp(y0, c[1], m) + .003 * cos(t * 1.7 + i * 2), .0); e.set(0, 0, lerp(h[2], c[2], m) - PI / 2); q.setFromEuler(e); sc.setScalar(k); M.compose(p, q, sc); rods.set(i, M); } rods.done(); } };
    }, A = build(-.86), C = build(.16), DAY = 1.15, B0 = 2.6;
    const track = (u, i, open) => { /* dust sinks slowly. Open neck: into the broth. Long neck: into the opening, then it stays in the low bend */ const h = (i * .61803) % 1, w = (i * .414) % 1, v = u * .16 - i * .11; if (v < 0) return null; if (open) { const y = .86 - v, x = (h - .5) * .30, z = (w - .5) * .22; if (i % 2 === 0) { const k = smooth((.86 - y) / .24); const X0 = lerp(x, x * .2, k); return y > .212 ? [X0, y, lerp(z, z * .2, k)] : null; } return [.27 * sign(x) + x, max(-.262, .9 - v * 1.4), z]; } if (i % 3 === 0) { const q = min(1, v / .55), P = [[.80, .74], [.66, .59], [.55, .60], [.475, .55], [.43, .470], [.36, .436]], a = min(4.999, q * 5), j = floor(a), f = a - j; return [lerp(P[j][0], P[j + 1][0], f) + (h - .5) * .02, lerp(P[j][1], P[j + 1][1], f) - .008, (w - .5) * .02]; } return [.70 + (h - .5) * .5, max(-.262, .86 - v), (w - .5) * .3]; }, sign = Math.sign;
    const r = base({ g, at: { a: [X - .86, .02, .30], c: [X + .16, .02, .30], bend: [X - .86 + .36 * S, Y + .42 * S, 0], neck: [X + .16, Y + .56 * S, 0], la: [X - .86, 1.56, -.1], lc: [X + .16, 1.56, -.1] }, own: {
      end: () => T0 + B0 + 5 * DAY + 1.2, day: t => clamp((t - T0 - B0) / DAY, 0, 5), gen: (t, open) => { const d = r.day(t); return r.P.b === 'no' ? min(5.99, 1.2 + d * 2.0) : open ? d < .9 ? -1 : min(5.99, (d - .9) * 1.6) : -1; }, cloud: (t, open) => smooth((r.gen(t, open) - 3.0) / 3), clear: open => !(r.P.b === 'no' || open),
      draw(t) { const u = t - T0, boil = r.P.b === 'yes', b = boil ? smooth(u / .5) * smooth((B0 - u) / .5) : 0; [[A, false], [C, r.P.n === 'broken']].forEach(([f, open]) => { f.swan.visible = !open; f.brok.visible = open; f.fl.visible = b > .02; f.fm.uniforms.t.value = t; f.fm.uniforms.k.value = b; f.uC.value = r.cloud(t, open) * .92; for (let i = 0; i < 40; i++) { const h = (i * .618) % 1, q = ((t * .9 + h * 7) % 1), a = i * 2.4, w = .17 * sqrt(((i * .37) % 1)); b > .3 ? f.bub.put(i, w * cos(a), .03 + q * .178, w * sin(a), .5 + q) : f.bub.set(i); } f.bub.done(); for (let i = 0; i < 46; i++) { const p = u > B0 ? track(u - B0, i, open) : null; p ? f.dust.put(i, ...p, 1) : f.dust.set(i); } f.dust.done();
        const n = r.gen(t, open), dead = boil && u < B0; if (dead) f.draw(2.0, 1 - smooth((u - 1.0) / 1.2), t); else f.draw(n, 1, t); f.mm.color.setHex(dead && u > .6 ? 0x9aa39f : 0x2f9c8c); f.L.back.color.setHex(0xf3c65e); f.L.sync(); }); } } }); return r;
  };
})();
/* ===== tabs ===== */
(function () {
  const LAB = window.LAB, F = LAB.fmt, vec = f => v => v.set(...f()), T0 = LAB.T0, C = LAB.C, { min, max, floor, round } = Math, OK = '#7fe0a0', W = 1.18, D = [W, -.98, -.36];
  const manual = () => LAB.app.mode === 'manual', opt = (v, label) => ({ v, label }), wipe = o => { for (const k in o) delete o[k]; }, last = (got, n, none) => { const q = Object.values(got).slice(-n); return q.length ? q : [none]; }, big = n => n >= 10000 ? floor(n / 1000) + ' ' + String(n % 1000).padStart(3, '0') : String(n);

  /* ---------- 1 ---------- */
  const SMP = { cork: { n: 'Cork', w: 24, wide: '0.024 mm', in: 'empty', st: 'dead' }, weed: { n: 'Water plant', w: 84, wide: '0.08 mm long', in: 'filled and moving', st: 'living' } };
  LAB.tabs.push({
    nav: 'Hooke’s cork', title: 'The first look at cells', startLabel: 'Light the lamp', again: 'Look again', hold: 1.6,
    explain: 'In 1665 Robert Hooke put a very thin slice of cork under his microscope. He saw tiny empty boxes and called them “cells”, which means small rooms. Light the lamp and look for yourself.',
    params: [{ key: 's', type: 'choice', label: 'On the microscope', def: 'cork', options: [opt('cork', 'Cork (dead)'), opt('weed', 'Water plant (living)')] }, { key: 'm', type: 'range', label: 'Magnification', min: 20, max: 50, step: 10, fmt: v => v + ' ×', def: 50 }],
    reads: [{ k: 'r', label: 'Real size of one cell', c: 'cyan' }, { k: 'l', label: 'It looks as big as', c: 'amber' }, { k: 'n', label: 'Cells side by side in 1 mm' }, { k: 'i', label: 'Inside the cells', c: 'teal' }],
    steps: ['Light the lamp. Follow the light: flame, water globe, cork, lenses, eye.', 'Look into the round picture. What do the small boxes remind you of?', 'Lower the magnification to 20 ×. Do the cells change, or only their picture?', 'Now choose the living water plant. What is inside its cells?', 'Explain why Hooke’s cork cells were empty.'],
    remember: ['The cell was discovered by Robert Hooke in 1665, in a slice of cork.', 'He saw only the walls of dead cells. In living cells the space is filled.', 'About ten years later Antonie van Leeuwenhoek was the first to see tiny living things made of one cell.'],
    auto: [{ set: { s: 'cork', m: 50 }, say: 'Cork: empty little rooms. Hooke called them cells.' }, { set: { s: 'cork', m: 20 }, say: 'Less magnification: the same cells look smaller.' }, { set: { s: 'weed', m: 50 }, say: 'A living water plant: these cells are filled.' }],
    note: 'Hooke counted about 60 cork cells on 1/18 inch, so one is about 0.024 mm wide. The round picture is drawn in modern sharpness; Hooke’s own view was much less clear. The green grains really drift, but far more slowly. Light is drawn as yellow dots.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.hooke(s, .02), mon = s.display(...D), q = () => SMP[s.P.s], on = () => r.v > .5;
      Object.assign(s, { cam: { target: [.08, .60, 0], dir: [.02, .20, 1], w: 3.15, h: 1.50, wNarrow: 2.6, tNarrow: [-.12, .60, 0] }, manual() { s.reset(); }, targets: () => [r.g], onParam: k => k === 'm' && (LAB.app.playing && s.t > T0 + 2.4 || s.done) ? (s.done && (s.t = T0 + 2.5, s.done = false, LAB.app.playing = true), '') : 'play',
        sync() { r.draw(s.t); LAB.board(mon, s.P.s + s.P.m, { title: q().n + ' under the microscope', rows: [['Magnification', s.P.m + ' ×', C.E], ['Cells are', q().in === 'empty' ? 'EMPTY' : 'FILLED', q().in === 'empty' ? C.H : OK], ['The material is', q().st, C.K]], foot: q().in === 'empty' ? 'only walls are left' : 'the inside is alive' }); },
        read: () => ({ r: { r: q().wide, l: F(q().w * s.P.m / 1000, 1) + ' mm', n: 'about ' + round(1000 / q().w), i: q().in }, verdict: !on() ? ['equation', 'Too dark to see anything', 'The specimen needs light. The lenses gather it for your eye.'] : s.P.s === 'cork' ? [s.done ? 'equation rest' : 'equation', 'Small empty rooms: cells', 'Cork is dead bark. Only the walls are left, the living inside is gone.'] : [s.done ? 'equation rest' : 'equation', 'Living cells are not empty', 'You see green grains that drift along the wall and a violet nucleus. More about them in the next topic.'] }),
        labels: [{ cls: 'gold', pr: 8, text: 'Hooke’s microscope', at: vec(() => r.at.scope), lift: 14 }, { pr: 5, text: 'Oil lamp', at: vec(() => r.at.lamp), lift: 20 }, { cls: 'amber', pr: 6, text: () => s.P.s === 'cork' ? 'Thin slice of cork' : 'Leaf of a water plant', at: vec(() => r.at.spec), lift: -22 }, { pr: 4, text: 'Bottle cork', at: vec(() => r.at.cork), lift: 6 }, { cls: 'cyan', pr: 7, text: () => 'What the eye sees, ' + s.P.m + ' ×', at: vec(() => r.at.view), lift: 14 }, { cls: 'teal', pr: 9, text: () => on() ? '0.1 mm' : '', at: vec(() => r.at.bar), lift: -4 }, { cls: 'amber', pr: 9, text: () => on() ? s.P.s === 'cork' ? 'Cell' : 'Living cell' : '', at: vec(() => r.at.wall), lift: 16 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 2 ---------- */
  const ONE = { amoeba: { n: 'Amoeba', z: 'up to 0.5 mm', move: 'It lets its body flow into “false feet”.', feed: 'It flows round the food and closes it in a bubble.' }, para: { n: 'Paramecium', z: 'about 0.25 mm', move: 'Thousands of tiny hairs beat in waves. The body turns while it swims.', feed: 'The hairs sweep bacteria into a groove, the “mouth” of the cell.' }, chl: { n: 'Chlamydomonas', z: 'about 0.01 mm', move: 'Two whips pull it through the water like the arms of a swimmer.', feed: 'It makes its own food with light, like a plant.' }, plant: { n: 'Sunflower', z: 'up to 3 m' }, human: { n: 'Human', z: 'about 1.7 m' } }, JOB = { move: 'Moving', feed: 'Getting food', water: 'Pumping out water' };
  LAB.tabs.push({
    nav: 'One or many', title: 'Every living thing is made of cells', startLabel: 'Watch it live', again: 'Watch again', hold: 1.4,
    explain: 'Some living things are one single cell. That one cell does everything needed for life. Other living things, like a sunflower or you, are built from a huge number of cells that share the work.',
    params: [{ key: 'o', type: 'choice', label: 'Living thing', def: 'para', options: Object.keys(ONE).map(k => opt(k, ONE[k].n)) }, { key: 'd', type: 'choice', label: 'What the single cell does', def: 'move', show: s => s.P.o !== 'plant' && s.P.o !== 'human', options: Object.keys(JOB).map(k => opt(k, JOB[k])) }],
    reads: [{ k: 'n', label: 'Number of cells', c: 'amber' }, { k: 'z', label: 'Size of the whole body', c: 'cyan' }, { k: 't', label: 'This living thing is' }, { k: 'w', label: 'Who does the work?', c: 'teal' }],
    steps: ['Watch the Paramecium swim. Then see how it gets food and pumps out water.', 'Compare it with the Amoeba. How does each one move?', 'Which of the three makes its own food with light?', 'Choose the sunflower, then the human. Watch how one cell in the lens becomes many.', 'Finish the sentence: “Unicellular means …, multicellular means …”.'],
    remember: ['All living things are made of one or more cells. Schleiden said this for plants in 1838, Schwann for animals in 1839.', 'Unicellular: one cell, for example Amoeba and Paramecium. Multicellular: many cells, for example plants and animals.', 'A single cell can carry out all the activities of life.'],
    auto: [{ set: { o: 'para', d: 'move' }, say: 'Paramecium: one cell that swims.' }, { set: { o: 'amoeba', d: 'feed' }, say: 'Amoeba: one cell that catches food.' }, { set: { o: 'chl', d: 'feed' }, say: 'Chlamydomonas: one cell that uses light.' }, { set: { o: 'human', d: 'move' }, say: 'A human: tens of trillions of cells.' }],
    note: 'Every living thing has its own scale, none is drawn in true relation to the others. Real cells are mostly see-through; colours are chosen for clarity. Movements and cell patterns are simplified, and the green part of Chlamydomonas is drawn cut open. The water they live in is not drawn. The number of cells in a human is an estimate.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.alive(s, -.10), mon = s.display(...D), q = () => ONE[s.P.o], one = () => r.one(), cells = () => one() ? '1' : s.P.o === 'human' ? 'about 30 trillion' : 'many billions', doing = () => s.P.d === 'water' ? 'Water keeps seeping in. The clear bubble collects it and squeezes it out.' : q()[s.P.d];
      Object.assign(s, { cam: { target: [.18, .60, 0], dir: [.06, .26, 1], w: 3.0, h: 1.60, wNarrow: 2.2, tNarrow: [-.10, .58, 0] }, manual() { s.reset(); }, targets: () => [r.g], onParam: () => 'play',
        sync() { r.draw(s.t); const n = one() ? 0 : r.seen(s.t); LAB.board(mon, [s.P.o, s.P.d, n].join('|'), one() ? { title: q().n, rows: [['Number of cells', '1', C.E], ['It is', 'UNICELLULAR', OK], ['Now', JOB[s.P.d].toLowerCase(), C.K]], foot: 'one cell does it all', big: 40 } : { title: q().n, rows: [['Number of cells', cells(), C.E], ['It is', 'MULTICELLULAR', OK], ['Cells in the lens', String(max(1, n)), C.K]], foot: 'many cells share the work', big: 40 }); },
        read: () => ({ r: { n: cells(), z: q().z, t: one() ? 'unicellular' : 'multicellular', w: one() ? 'one cell does it all' : 'cells share the work' }, verdict: one() ? [s.done ? 'equation rest' : 'equation', `${q().n}: ${JOB[s.P.d].toLowerCase()}`, doing()] : [s.done ? 'equation rest' : 'equation', 'One cell, then more and more', s.P.o === 'plant' ? 'The lens shows a tiny piece of a green leaf. Root, stem and flower are made of cells too.' : 'The lens shows a tiny piece of the thin skin inside the cheek. Bones, muscles and brain are made of cells too.'] }),
        labels: [{ cls: 'gold', pr: 8, text: () => q().n, at: vec(() => r.at.a), lift: 18 }, { pr: 6, text: () => one() ? 'Nucleus' : '', at: vec(() => r.at.c), lift: 64 }, { cls: 'cyan', pr: 7, text: () => one() && s.P.d === 'water' ? 'Pumps out water' : '', at: vec(() => r.at.v), lift: 46 }, { cls: 'cyan', pr: 7, text: () => one() ? '' : s.P.o === 'plant' ? 'Cells of a leaf' : 'Cells of the cheek', at: vec(() => r.at.view), lift: 10 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  const SZ = LAB.CELLS, mm = d => F(d / 1000, d < 10 ? 4 : d < 100 ? 3 : 2).replace(/0+$/, '') + ' mm', SH = ['short rod', 'disc with a dent', 'small box', 'flat and thin', 'long thread', 'ball', 'slipper'], EYE = d => d === 80 ? 'yes, because it is long' : d >= 100 ? 'just, as a tiny dot' : 'no';
  LAB.tabs.push({
    nav: 'Cell sizes', title: 'How small is a cell?', startLabel: 'Measure it', again: 'Measure again', hold: 1.6, table: true, tableTitle: 'Your measurements',
    explain: 'Travel from a tiny bacterium to a Paramecium. The models keep their true relation of size, so when you move on, the cells before shrink. We measure cells in micrometres: 1 mm = 1000 µm.',
    params: [{ key: 'i', type: 'range', label: 'In front', min: 0, max: 6, step: 1, fmt: v => SZ[v][0], def: 1 }],
    reads: [{ k: 'd', label: 'Real size (width or length)', c: 'cyan' }, { k: 'm', label: 'In millimetres' }, { k: 'n', label: 'How many side by side make 1 mm?', c: 'amber' }, { k: 'e', label: 'Visible without a microscope?', c: 'teal' }],
    steps: ['Start with the red blood cell. Read its size at the red measuring bar.', 'Move the slider step by step to the right. What happens to the cells before?', 'Which cells could you just see without a microscope?', 'How many red blood cells fit across a hair?', 'Move back to the bacterium. How much shorter is it than a cheek cell?'],
    remember: ['Most cells are too small for the naked eye. It can just see a dot of about 0.1 mm (100 µm).', '1 mm = 1000 µm. Most plant and animal cells are 10 to 100 µm wide.', 'A big animal mostly has more cells, not bigger cells.'],
    auto: [{ set: { i: 0 }, say: 'A bacterium: 500 of them make 1 mm.' }, { set: { i: 2 }, say: 'A cork cell, as Hooke saw it.' }, { set: { i: 4 }, say: 'A human hair for comparison.' }, { set: { i: 6 }, say: 'A Paramecium: a giant among single cells.' }],
    note: 'Typical sizes: single cells differ. All models in view have the same scale; bigger ones appear only when you reach them. The hair is not one cell, it is built from many dead cells and stands here for comparison. The thin rods only hold the models. Colours are chosen for clarity.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.sizes(s, -.12), mon = s.display(...D), q = () => SZ[s.P.i], got = {}, row = i => { const d = SZ[i][1]; return [SZ[i][0], F(d, d === 7.5 ? 1 : 0) + ' µm', String(round(1000 / d))]; };
      Object.assign(s, { cam: { target: [.14, .60, 0], dir: [.02, .24, 1], w: 3.05, h: 1.62, wNarrow: 2.2, tNarrow: [-.02, .56, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) { delete got['k' + s.P.i]; got['k' + s.P.i] = row(s.P.i); } },
        sync() { r.draw(s.t); const d = q()[1]; LAB.board(mon, s.P.i, { title: q()[0], rows: [['Size', row(s.P.i)[1], C.E], ['Shape', SH[s.P.i], C.P], ['In 1 mm', round(1000 / d) + ' side by side', C.K]], foot: d >= 100 ? 'just visible as a dot' : s.P.i === 4 ? 'made of many cells' : 'needs a microscope', big: 40 }); },
        read: () => ({ r: { d: row(s.P.i)[1], m: mm(q()[1]), n: 'about ' + round(1000 / q()[1]), e: EYE(q()[1]) }, table: { head: ['Object', { t: 'Size', c: 'cyan' }, { t: 'In 1 mm', c: 'amber' }], rows: last(got, 7, ['–', '–', '–']) },
          verdict: [s.done ? 'equation rest' : 'equation', `${q()[0]}: ${row(s.P.i)[1]}`, ['It is much smaller than the cells of plants and animals.', 'About ten of them fit across one hair.', 'Hooke counted about 60 of them on 1/18 inch. That gives this size.', 'You can scrape such cells gently from the inside of your cheek.', 'It is not a single cell, but it helps you to imagine the sizes.', 'The largest cell of the human body by volume. It is just visible as a dot.', 'Large for a single cell, but still only a quarter of a millimetre long.'][s.P.i]] }),
        labels: [...SZ.map((c, i) => ({ cls: ['teal', 'amber', 'gold', 'net', '', 'gold', 'cyan'][i], pr: 5, text: () => c[0].replace(' (many cells)', '').replace(' (E. coli)', ''), at: vec(() => r.at.cell[i]), lift: 16 })), { cls: 'amber', pr: 9, text: () => s.t > T0 + 1.5 || s.t < .1 ? r.bars[s.P.i] + ' µm' : '', at: vec(() => r.at.bar), lift: -4 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 4 ---------- */
  const LV = LAB.LEVEL, WHAT = {
    human: ['One heart muscle cell. It can shorten and relax.', 'Many equal cells are joined and shorten together. This is a tissue.', 'Muscle and other tissues form the heart. It pumps the blood.', 'Heart and blood vessels work together and carry blood everywhere.', 'All organ systems together form a complete living person.'],
    plant: ['One leaf cell, packed with green grains that catch light.', 'Many equal cells stand side by side. This is a tissue.', 'This and other tissues form a leaf. It makes food for the plant.', 'Stem, leaves and flower work together above the ground.', 'Shoot and roots together form a complete living plant.'] };
  LAB.tabs.push({
    nav: 'Cell to body', title: 'How cells build a body', startLabel: 'Build it up', again: 'Build again', hold: 1.6,
    explain: 'In a big body, cells do not live alone. Equal cells form a tissue, tissues form an organ, organs work together in an organ system, and all systems form the organism.',
    params: [{ key: 'o', type: 'choice', label: 'Living thing', def: 'human', options: [opt('human', 'Human'), opt('plant', 'Sunflower')] }, { key: 'l', type: 'choice', label: 'Build up to', def: 4, options: LV.map((q, i) => opt(i, q)) }],
    reads: [{ k: 'l', label: 'Level', c: 'amber' }, { k: 'x', label: 'Example', c: 'cyan' }, { k: 'm', label: 'Made of' }, { k: 'n', label: 'Step', c: 'teal' }],
    steps: ['Build up the human. Name each level aloud as it comes forward.', 'Look at the heart cell, the tissue and the heart. What do all three do in the same rhythm?', 'Choose the sunflower. Which part is the organ?', 'Stop at “Tissue”. What do its cells have in common?', 'Find another example of each level in your own body.'],
    remember: ['Cell → tissue → organ → organ system → organism.', 'The cell is the smallest unit of life. A tissue is a group of similar cells that do the same job.', 'Cells in a body share the work. This is called division of labour.'],
    auto: [{ set: { o: 'human', l: 4 }, say: 'From a heart cell to a whole person.' }, { set: { o: 'plant', l: 4 }, say: 'From a leaf cell to a whole sunflower.' }],
    note: 'Every model has its own scale: the cell is enlarged more than ten thousand times more than the person. Only a few cells and the main blood vessels are shown. Red stands for blood rich in oxygen, blue for blood poor in oxygen. The heart beats about 70 times a minute.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.levels(s, -.03), mon = s.display(1.16, -1.02, -.36), cur = () => s.t < .02 && !s.done ? 0 : r.cur(s.t), row = () => LAB.ROWS[s.P.o];
      Object.assign(s, { cam: { target: [.02, .58, 0], dir: [.02, .28, 1], w: 3.1, h: 1.62, wNarrow: 2.75, tNarrow: [-.04, .46, 0] }, manual() { s.reset(); }, targets: () => [r.g], onParam: () => 'play',
        sync() { r.draw(s.t); const c = cur(); LAB.board(mon, [s.P.o, s.P.l, c].join('|'), { title: 'From cell to organism', rows: LV.map((q, i) => [(i + 1) + '  ' + q, i <= c ? row()[i] : '…', i === c ? C.E : i < c ? C.P : C.M, i === c]), foot: LV[c], px: 34 }); },
        read: () => { const c = cur(); return { r: { l: LV[c], x: row()[c], m: ['one cell', 'similar cells', 'several tissues', 'several organs', s.P.o === 'human' ? 'all organ systems' : 'shoot and roots'][c], n: (c + 1) + ' of 5' }, verdict: [s.done ? 'equation rest' : 'equation', `${LV[c]}: ${row()[c].toLowerCase()}`, WHAT[s.P.o][c]] }; },
        labels: LV.map((q, i) => ({ cls: ['amber', 'gold', 'net', 'cyan', 'teal'][i], pr: 5, text: () => (i + 1) + ' ' + q, at: vec(() => r.at.n[i]), lift: 12 })) }); s.labels.forEach((l, i) => { l.pr = 9 - i; });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  LAB.tabs.push({
    nav: 'New cells', title: 'Where do new cells come from?', startLabel: 'Start the experiment', again: 'Repeat it', hold: 2.2, table: true, tableTitle: 'Your results',
    explain: 'People once believed that tiny living things simply appear in old broth. Around 1860 Louis Pasteur tested this with boiled broth and a bent glass neck. Air can get in, but dust with microbes gets stuck in the bend.',
    params: [{ key: 'b', type: 'choice', label: 'Before the test', def: 'yes', options: [opt('yes', 'Boil the broth'), opt('no', 'Do not boil')] }, { key: 'n', type: 'choice', label: 'Neck of the right flask', def: 'broken', options: [opt('broken', 'Broken off'), opt('whole', 'Whole, like the left one')] }],
    reads: [{ k: 'd', label: 'Time', c: 'cyan' }, { k: 'a', label: 'Left flask, bent neck', c: 'amber' }, { k: 'c', label: 'Right flask', c: 'amber' }, { k: 'w', label: 'Where the new cells come from', c: 'teal' }],
    steps: ['Predict: which broth becomes cloudy? Then start the experiment.', 'Watch the brown dust. Where does it go in each flask?', 'Look into the round pictures. How does one cell become two?', 'Repeat without boiling. Why do both flasks become cloudy now?', 'Choose a whole neck for the right flask too. What do you expect?'],
    remember: ['New cells come only from cells that already exist. They do not appear from nothing.', 'A cell grows and divides: 1 → 2 → 4 → 8 → 16 …', 'Rudolf Virchow stated this in 1855. It completed the cell theory.'],
    auto: [{ set: { b: 'yes', n: 'broken' }, say: 'Boiled. Only the open flask becomes cloudy.' }, { set: { b: 'no', n: 'broken' }, say: 'Not boiled: cells were already there and divide.' }, { set: { b: 'yes', n: 'whole' }, say: 'Two bent necks: both stay clear.' }],
    note: 'Days pass in seconds. The microbes are enlarged several thousand times and only a few are drawn; cloudy broth holds millions in every drop. Dust grains are drawn far too large. Never open or smell a cloudy flask at home or at school.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.flask(s, .04), mon = s.display(1.20, -.92, -.36), got = {}, open = () => s.P.n === 'broken', st = o => { const c = r.cloud(s.t, o); return c > .6 ? 'cloudy' : c > .08 ? 'getting cloudy' : 'clear'; }, fin = o => r.clear(o) ? 'clear' : 'cloudy', boiling = () => s.P.b === 'yes' && s.t < T0 + 2.6, src = () => s.P.b === 'no' ? 'cells already in the broth' : open() ? 'cells that fell in with dust' : 'no cells, so no new cells';
      Object.assign(s, { cam: { target: [.06, .74, 0], dir: [.03, .15, 1], w: 3.05, h: 1.96, wNarrow: 2.5, tNarrow: [-.18, .74, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) got[s.P.b + s.P.n] = [s.P.b === 'yes' ? 'boiled' : 'not boiled', open() ? 'broken' : 'whole', fin(false), fin(open())]; },
        sync() { r.draw(s.t); const d = floor(r.day(s.t)), a = st(false), c = st(open()), k = q => q === 'clear' ? OK : q === 'cloudy' ? C.H : C.E; LAB.board(mon, [s.P.b, s.P.n, d, a, c, boiling()].join('|'), { title: 'Pasteur’s experiment', rows: [['Time', boiling() ? 'boiling' : 'day ' + d, C.K], ['Left broth', a, k(a)], ['Right broth', c, k(c)]], foot: d >= 5 ? c === a ? c === 'clear' ? 'no cells, no growth' : 'cells were there before' : 'cells came in with dust' : 'watch the broth …', px: 38 }); },
        read: () => ({ r: { d: boiling() ? s.t <= T0 ? 'not started' : 'boiling' : 'day ' + floor(r.day(s.t)), a: st(false), c: st(open()), w: s.done ? src() : 'find out' }, table: { head: ['Broth', 'Right neck', { t: 'Left', c: 'amber' }, { t: 'Right', c: 'amber' }], rows: last(got, 4, ['–', '–', '–', '–']) },
          verdict: s.t <= T0 ? ['equation', 'Which flask becomes cloudy?', 'Think first: which flask can cells get into?'] : boiling() ? ['equation', 'Boiling kills the cells', 'After this no living cell is left in the broth.'] : !s.done ? ['equation', 'Day ' + floor(r.day(s.t)), 'Dust from the air sinks slowly. Watch where it ends up.'] : ['equation rest', 'New cells come from cells', s.P.b === 'no' ? 'The living cells already in the broth divided again and again in both flasks.' : open() ? 'Dust carried cells into the open flask, and they divided. The bent neck stopped them.' : 'No cell could get in, so nothing grew in either flask, although air could enter.'] }),
        labels: [{ cls: 'gold', pr: 7, text: 'Left: bent neck', at: vec(() => r.at.a), lift: -2 }, { cls: 'gold', pr: 7, text: () => open() ? 'Right: neck broken off' : 'Right: bent neck', at: vec(() => r.at.c), lift: -2 }, { cls: 'amber', pr: 6, text: 'Dust gets stuck here', at: vec(() => r.at.bend), lift: -18 }, { cls: 'cyan', pr: 5, text: 'Broth, enlarged', at: vec(() => r.at.la), lift: 6 }, { cls: 'cyan', pr: 5, text: 'Broth, enlarged', at: vec(() => r.at.lc), lift: 6 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 ---------- */
  const won = new Set(), KEYS = [1, 2, 3, 4, 5], ABC = ['A', 'B', 'C'], MIS = {
    1: { n: 'Cork', g: 'hooke', X: .02, P: { s: 'cork', m: 50 }, q: 'What did Hooke really see in his slice of cork?', o: ['Living cells', 'Walls of dead cells', 'Bacteria'], ok: 1, why: 'Cork is dead bark. The living inside was gone, only the walls were left.', no: 'Look into the round picture. Is there anything inside the small rooms?' },
    2: { n: 'Swimmer', g: 'alive', X: -.10, P: { o: 'para', d: 'move' }, q: 'This Paramecium swims, feeds and pumps out water. How many cells does it have?', o: ['Exactly one', 'About a hundred', 'One for each job'], ok: 0, why: 'Paramecium is unicellular. Its single cell carries out all the activities of life.', no: 'The hairs and bubbles are parts of a cell. Count the cells again.' },
    3: { n: 'Order', g: 'levels', X: -.03, P: { o: 'human', l: 4 }, q: 'Which order goes from small to large?', o: ['Tissue → cell → organ', 'Cell → organ → tissue', 'Cell → tissue → organ'], ok: 2, why: 'Similar cells form a tissue. Several tissues form an organ, for example the heart.', no: 'Play the scene and read the numbers on the labels.' },
    4: { n: 'Hair', g: 'sizes', X: -.12, P: { i: 4 }, q: 'A hair is 80 µm wide, a bacterium is 2 µm long. How many bacteria fit in a row across the hair?', o: ['About 4', 'About 40', 'About 160'], ok: 1, why: '80 µm ÷ 2 µm = 40. Bacteria are very small, even for cells.', no: 'Divide the width of the hair by the length of one bacterium.' },
    5: { n: 'Broth', g: 'flask', X: .04, P: { b: 'yes', n: 'broken' }, q: 'Both broths were boiled. Why does only the right one become cloudy?', o: ['Broth turned into cells', 'Only it had air', 'Cells fell in and divided'], ok: 2, why: 'Dust carried living cells through the open neck. New cells come only from existing cells.', no: 'Air could enter both flasks. What else came through the open neck?' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'Think like a cell scientist', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems about the idea of the cell. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['Cell theory 1: all living things are made of one or more cells.', 'Cell theory 2: the cell is the basic unit of structure and function of life.', 'Cell theory 3: new cells come only from existing cells.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'What did Hooke really see?', 'How many cells does this swimmer have?', 'Which order is right?', 'How many bacteria fit across a hair?', 'Why is only one broth cloudy?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5.',
    build() {
      const s = LAB.stage(), mon = s.display(1.20, -.98, -.36), m = () => MIS[s.P.k], good = () => s.P.ans === m().ok, rig = {}; for (const k of KEYS) { const q = MIS[k], r = rig[k] = LAB.rigs[q.g](s, q.X), st = r.start; r.start = () => st(q.P); r.start(); r.draw(0); r.g.visible = false; } const cur = () => rig[s.P.k], show = () => { for (const k in rig) rig[k].g.visible = +k === s.P.k; }, no = [0, -9, 0];
      const L = { 1: () => ['Slice of cork, 50 ×', 'view'], 2: () => ['Paramecium', 'a'], 3: () => ['', ''], 4: () => ['Hair', null], 5: () => ['Neck broken off', 'neck'] };
      Object.assign(s, { cam: { target: [.04, .72, 0], dir: [.03, .18, 1], w: 3.15, h: 1.92, wNarrow: 2.75, tNarrow: [-.06, .68, 0] }, passed: () => won, manual() { s.P.ans = -1; s.reset(); }, targets: () => [cur().g],
        onParam(k) { if (k === 'k') { s.P.ans = -1; s.reset(); return ''; } if (good()) won.add(s.P.k); return 'play'; }, action(k, a) { if (a === 'next') { s.P.k = s.P.k % 5 + 1; s.P.ans = -1; s.reset(); return 'stop'; } },
        sync() { const q = m(), g = good(); show(); cur().draw(s.t); LAB.board(mon, s.P.k + '|' + s.P.ans, { title: `Problem ${s.P.k}: ${q.n}`, rows: q.o.map((o, i) => [ABC[i], o, s.P.ans === i ? g ? OK : C.H : C.T]), foot: s.P.ans < 0 ? 'A, B or C?' : g ? 'CORRECT' : 'NOT YET' }); },
        read() { const q = m(); return { r: { a: q.o[0], b: q.o[1], c: q.o[2], y: s.P.ans < 0 ? 'Not yet' : ABC[s.P.ans] }, verdict: s.P.ans < 0 ? ['equation', `Problem ${s.P.k}: ${q.n}`, q.q] : good() ? ['equation rest', 'Correct', q.why] : ['equation', 'Not yet', q.no] }; },
        labels: [{ cls: 'gold', pr: 8, text: () => L[s.P.k]()[0], at: vec(() => s.P.k === 4 ? cur().at.cell[4] : cur().at[L[s.P.k]()[1]] || no), lift: 16 }, { cls: 'amber', pr: 7, text: () => s.P.k === 5 ? 'Bent neck' : '', at: vec(() => s.P.k === 5 ? cur().at.bend : no), lift: -18 }, { cls: 'teal', pr: 9, text: () => s.P.k === 1 && cur().v > .5 ? '0.1 mm' : '', at: vec(() => s.P.k === 1 ? cur().at.bar : no), lift: -4 }, ...LV.map((q, i) => ({ cls: 'cyan', pr: 6 - i, text: () => s.P.k === 3 ? (i + 1) + ' ' + q : '', at: vec(() => s.P.k === 3 ? cur().at.n[i] : no), lift: 12 }))] });
      return LAB.source(s, cur);
    }
  });
})();
/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const PAGES = ['cork', 'alive', 'sizes', 'levels', 'origin', 'challenge'];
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
    if (!['dais', 'kit', 'tools', 'hooke', 'frame', 'tiles', 'life', 'sizes', 'plant', 'human', 'flask', 'ped'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

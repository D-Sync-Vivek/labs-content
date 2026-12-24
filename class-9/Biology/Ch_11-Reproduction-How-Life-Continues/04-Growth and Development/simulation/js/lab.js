/* Growth and Development. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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
    if (d.c) { const c = new Uint8Array(bytes(d.c)), q = new Uint8Array(n * 4); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) q[4 * i + k] = c[3 * i + k]; g.setAttribute('pc', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(q, 4), 3, 0, true)); }
    g.setIndex(new T.BufferAttribute(d.b ? new Uint32Array(bytes(d.i)) : new Uint16Array(bytes(d.i)), 1)); g.computeBoundingSphere(); g.userData.shared = true; d.p = d.n = d.a = d.i = d.c = null; return d._g = g;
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
  const NOISE = '\n#ifndef NZ\n#define NZ\nfloat h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n#endif\n';
  const wood = (m, a, b, ring, amt, streak) => { const A = new T.Color(a), B = new T.Color(b), v = c => `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; return patch(m, 'wood' + a + ring, { vh: 'varying vec3 vPw;', v: 'vPw=position;', fh: 'varying vec3 vPw;' + NOISE, f: `{vec3 q=vPw*vec3(1.3,1.,1.);float w=n3(q*vec3(1.6,5.,5.))*${streak.toFixed(2)};float x=(q.y+q.z*.35)*${ring.toFixed(1)}+w*6.;float k=.5+.5*sin(x*6.2832);float fw=fwidth(x);k=mix(k,.5,smoothstep(.35,.9,fw));float fi=n3(vPw*vec3(9.,240.,240.));fi=mix(fi,.5,smoothstep(.3,1.,fwidth(vPw.y*240.)+fwidth(vPw.z*240.)));float s=n3(q*vec3(1.1,16.,16.)+7.);diffuseColor.rgb=mix(${v(A)},${v(B)},clamp(pow(k,2.)*${amt.toFixed(2)}+(fi-.5)*.35+(s-.4)*.55,0.,1.));}` }); };
  /* grain and colour changes calculated from the position on the model */
  const texb = (m, id, f) => { patch(m, id, { vh: 'varying vec3 vPw;', v: 'vPw=position;', fh: NOISE + PW, f }); return m; };
  const tex = (m, id, f) => patch(m, id, { vh: 'varying vec3 vPw;', v: 'vPw=position;', fh: 'varying vec3 vPw;' + NOISE, f });
  /* colours painted on the corners of the model, and a fine relief that bends the light */
  const PW = '\n#ifndef PWV\n#define PWV\nvarying vec3 vPw;\n#endif\n';
  const painted = (m, id, f) => patch(m, id, { vh: 'attribute vec3 pc;varying vec3 vPc;varying vec3 vPw;', v: 'vPc=pc;vPw=position;', fh: 'varying vec3 vPc;' + NOISE + PW, f: 'diffuseColor.rgb*=pow(vPc,vec3(2.35))*.66;' + f });
  const bump = (m, id, h, amt) => patch(m, 'bump' + id, { vh: m.userData.px ? '' : 'varying vec3 vPw;', v: m.userData.px ? '' : 'vPw=position;', fh: NOISE + PW + `uniform mat3 normalMatrix;float bh(vec3 q){return ${h};}`, nm: `{float e=.0022,b0=bh(vPw);vec3 g=vec3(bh(vPw+vec3(e,0,0))-b0,bh(vPw+vec3(0,e,0))-b0,bh(vPw+vec3(0,0,e))-b0)/e;float fa=1.-smoothstep(.004,.014,length(fwidth(vPw)));vec3 gv=normalMatrix*g*${(amt * .01).toFixed(5)}*fa;normal=normalize(normal-(gv-dot(gv,normal)*normal));}` });
  /* clear glass on white: nearly invisible face-on, darker towards its edges, bright where it reflects a lamp */
  const glass = K.glass = (m, base, edge, pw = 2.2) => patch(m, 'glass' + base + edge + pw, { pre: `{float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),${pw.toFixed(2)});float sp=dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.333));vec3 tint=mix(diffuse,diffuse*.30,fr);float a=mix(${base.toFixed(3)},${edge.toFixed(3)},fr);float w=clamp(sp*.42,0.,.75);gl_FragColor=vec4(mix(tint,vec3(1.25),w/(w+a+1e-4)),clamp(a+w*(1.-a),0.,1.));}` });
  const P = o => new T.MeshPhysicalMaterial(o), S = o => new T.MeshStandardMaterial(o), D2 = T.DoubleSide;
  const MAT = {
    satin: () => S({ color: 0xdde3e8, roughness: .30 }), white: () => P({ color: 0xe2e7eb, roughness: .33, clearcoat: .6, clearcoatRoughness: .10 }), dark: () => S({ color: 0x20262d, roughness: .42, metalness: .35 }), black: () => S({ color: 0x121417, roughness: .62 }),
    steel: () => S({ color: 0xb9c1c8, roughness: .24, metalness: 1 }), chrome: () => S({ color: 0xdfe4e8, roughness: .075, metalness: 1 }), glow: () => new T.MeshBasicMaterial({ color: 0x12b5d6, toneMapped: false }), walnut: () => wood(P({ roughness: .42, clearcoat: .35, clearcoatRoughness: .2 }), 0x8a5a36, 0x54321d, 52, .55, .5),
    soil: () => tex(S({ color: 0x5a3d29, roughness: .95 }), 'so', 'diffuseColor.rgb*=.45+1.0*n3(vPw*90.);'),
    /* animals: colours painted on the model, fine skin relief added here */
    vwet: () => bump(painted(P({ color: 0xffffff, roughness: .34, clearcoat: .75, clearcoatRoughness: .22 }), 'vw', 'diffuseColor.rgb*=.86+.26*n3(vPw*90.);'), 'bw', 'n3(q*110.)', .13), vwet2: () => painted(P({ color: 0xffffff, roughness: .45, clearcoat: .45, clearcoatRoughness: .3 }), 'vx', 'diffuseColor.rgb*=.88+.22*n3(vPw*70.);'),
    vshell: () => bump(painted(P({ color: 0xffffff, roughness: .42, clearcoat: .55, clearcoatRoughness: .25 }), 'vs', 'diffuseColor.rgb*=.80+.36*n3(vPw*vec3(60.,20.,60.));'), 'bs', 'n3(q*60.)', .16), vdry: () => bump(painted(S({ color: 0xffffff, roughness: .82 }), 'vd', 'diffuseColor.rgb*=.80+.34*n3(vPw*vec3(46.,80.,46.));'), 'be', '(.6*n3(q*vec3(60.,95.,60.))+.4*n3(q*170.))', .36),
    vfeat: () => bump(painted(S({ color: 0xffffff, roughness: .72 }), 'vf', 'diffuseColor.rgb*=.78+.42*n3(vPw*vec3(60.,150.,150.));'), 'bf', 'n3(q*vec3(55.,130.,130.))', .13), vegg: () => painted(P({ color: 0xffffff, roughness: .38, clearcoat: .3 }), 've', ''), vtub: () => bump(painted(S({ color: 0xffffff, roughness: .78 }), 'vt', 'diffuseColor.rgb*=.82+.32*n3(vPw*60.);'), 'bt', 'n3(q*70.)', .22), vpet: () => { const m = bump(painted(P({ color: 0xffffff, roughness: .52, clearcoat: .15, emissive: 0x3a2228, emissiveIntensity: .45 }), 'vp', ''), 'bp', 'n3(q*vec3(24.,24.,130.))', .12); m.side = D2; return m; },
    eyeg: () => tex(P({ color: 0xd9a62a, roughness: .12, clearcoat: 1, clearcoatRoughness: .03 }), 'eg', 'diffuseColor.rgb*=.45+1.0*n3(vPw*150.);'), gblack: () => P({ color: 0x0c0b0a, roughness: .08, clearcoat: 1, clearcoatRoughness: .02 }), drumm: () => P({ color: 0x9a7a42, roughness: .4, clearcoat: .5 }), webm: () => P({ color: 0x8f8f52, roughness: .35, clearcoat: .6, side: D2 }), embm: () => P({ color: 0x1d1a17, roughness: .4, clearcoat: .5 }),
    lidm: () => S({ color: 0xc9bd96, roughness: .6 }), lidm2: () => S({ color: 0x5b534d, roughness: .8 }), beakm: () => P({ color: 0x7a7350, roughness: .4, clearcoat: .4 }), eggw: () => P({ color: 0xf6f1e6, roughness: .5, clearcoat: .2 }), eggs: () => P({ color: 0xeceae0, roughness: .45, clearcoat: .2, side: D2 }), legm: () => tex(P({ color: 0xb98a74, roughness: .5, clearcoat: .3 }), 'lg', 'diffuseColor.rgb*=.75+.45*n3(vPw*vec3(40.,220.,40.));'), bkm: () => P({ color: 0x2a2624, roughness: .35, clearcoat: .6 }), bkf: () => P({ color: 0xa58a5a, roughness: .35, clearcoat: .6 }), gapem: () => P({ color: 0xe8503a, roughness: .3, clearcoat: .8, side: D2 }), gaper: () => P({ color: 0xf6c62e, roughness: .35, clearcoat: .7 }), fluff: () => S({ color: 0x8d7f70, roughness: .9 }), straw1: () => S({ color: 0xc9a869, roughness: .8 }), straw2: () => S({ color: 0x9a7a48, roughness: .85 }), straw3: () => S({ color: 0x75593a, roughness: .9 }), nailk: () => S({ color: 0xcbb8a0, roughness: .5 }), ivory: () => P({ color: 0xf3ead2, roughness: .3, clearcoat: .6 }), hairm: () => S({ color: 0x2a2320, roughness: .6 }),
    hyd: () => glass(S({ color: 0xd98a3c, roughness: .12, transparent: true, depthWrite: false }), .42, .96, 1.2), hygut: () => tex(P({ color: 0xa8521c, roughness: .4, clearcoat: .5 }), 'hg', 'diffuseColor.rgb*=.65+.6*n3(vPw*60.);'), hyt: () => tex(P({ color: 0xe0a057, roughness: .32, clearcoat: .7 }), 'ht', 'diffuseColor.rgb*=.80+.34*n3(vPw*70.);'), hyn: () => P({ color: 0xf6d9a8, roughness: .3, clearcoat: .7 }),
    /* plants */
    sprm: () => P({ color: 0xd9b3cf, roughness: .4, clearcoat: .4 }), sprl: () => P({ color: 0x7d9a4a, roughness: .5, side: D2 }), stem: () => P({ color: 0x4f7f28, roughness: .5, clearcoat: .3 }), potl: () => { const m = tex(P({ color: 0x205c17, roughness: .5, clearcoat: .3, clearcoatRoughness: .4 }), 'pl', 'diffuseColor.rgb*=.78+.36*n3(vPw*40.);'); m.side = D2; return m; }, sleaf: () => { const m = tex(P({ color: 0x256a1a, roughness: .5, clearcoat: .3 }), 'sl', 'diffuseColor.rgb*=.78+.36*n3(vPw*40.);'); m.side = D2; return m; }, rootm: () => tex(S({ color: 0xe0c79a, roughness: .8 }), 'rt', 'diffuseColor.rgb*=.65+.6*n3(vPw*50.);'), petal: () => { const m = P({ color: 0xf08c00, roughness: .6, clearcoat: .1 }); m.side = D2; return m; }, sdisc: () => tex(S({ color: 0x5a3212, roughness: .8 }), 'sd', 'diffuseColor.rgb*=.5+1.1*n3(vPw*130.);'),
    filam: () => P({ color: 0xcfe0a0, roughness: .4, clearcoat: .5 }), anth: () => tex(S({ color: 0xb4501a, roughness: .9 }), 'an', 'diffuseColor.rgb*=.62+.75*n3(vPw*160.);'), ovw: () => { const m = tex(P({ color: 0x9cc65c, roughness: .4, clearcoat: .5 }), 'ow', 'diffuseColor.rgb*=.86+.22*n3(vPw*60.);'); m.side = D2; return m; }, ovd: () => { const m = P({ color: 0xe3efbf, roughness: .5 }); m.side = D2; return m; }, ovc: () => P({ color: 0xd5e6a2, roughness: .4, clearcoat: .4 }), stig: () => tex(P({ color: 0x9a6fa8, roughness: .22, clearcoat: 1, clearcoatRoughness: .08 }), 'sg', 'diffuseColor.rgb*=.75+.45*n3(vPw*120.);'), ovul: () => P({ color: 0xf7f3dc, roughness: .35, clearcoat: .6 }), seedm: () => P({ color: 0xa8713a, roughness: .55, clearcoat: .3 }), polm: () => bump(P({ color: 0xd8701c, roughness: .6, clearcoat: .2 }), 'pb', 'n3(q*9.)', 1.2), coat1: () => P({ color: 0xb8d47c, roughness: .4, clearcoat: .5, side: D2 }), coat2: () => P({ color: 0xd9e8a8, roughness: .4, clearcoat: .5, side: D2 }), nucl: () => P({ color: 0xf1eec8, roughness: .4, clearcoat: .5, side: D2 }), brist: () => S({ color: 0xd9b98a, roughness: .7 }), podm: () => P({ color: 0x8fb050, roughness: .5, clearcoat: .3 }),
    /* DNA, chromosomes, sex cells */
    baseA: () => P({ color: 0x1f9a4a, roughness: .32, clearcoat: .7, clearcoatRoughness: .15 }), baseT: () => P({ color: 0xd42a2e, roughness: .32, clearcoat: .7, clearcoatRoughness: .15 }), baseG: () => P({ color: 0xeaa400, roughness: .32, clearcoat: .7, clearcoatRoughness: .15 }), baseC: () => P({ color: 0x1f62d8, roughness: .32, clearcoat: .7, clearcoatRoughness: .15 }), rail: () => P({ color: 0x6f8296, roughness: .3, clearcoat: .7 }), phos: () => P({ color: 0x3d4c5e, roughness: .28, clearcoat: .8 }),
    chra: () => tex(P({ color: 0x9a3fc4, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), 'xa', 'diffuseColor.rgb*=.78+.36*n3(vPw*60.);'), chrb: () => tex(P({ color: 0x7a2fae, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), 'xb', 'diffuseColor.rgb*=.78+.36*n3(vPw*60.);'), chrc: () => P({ color: 0x4a1f78, roughness: .36, clearcoat: .6 }), chrm: () => bump(P({ color: 0xffffff, roughness: .36, clearcoat: .6, clearcoatRoughness: .2 }), 'cm', 'n3(q*34.)', .5),
    envel: () => tex(P({ color: 0x7f5cc8, roughness: .36, clearcoat: .6, clearcoatRoughness: .2, side: D2 }), 'ev', 'diffuseColor.rgb*=.80+.32*n3(vPw*14.);'), pore: () => P({ color: 0xd9c3f4, roughness: .35, clearcoat: .5 }), sphead: () => P({ color: 0x5fa8e6, roughness: .25, clearcoat: .9 }), spmid: () => P({ color: 0xe89a3a, roughness: .35, clearcoat: .6 }), sptail: () => P({ color: 0x9cc4ea, roughness: .35, clearcoat: .6 }), bcell: () => glass(S({ color: 0xe9a088, roughness: .10, transparent: true, depthWrite: false }), .13, .82, 1.6), ecell: () => glass(S({ color: 0xf0b050, roughness: .10, transparent: true, depthWrite: false }), .16, .85, 1.6), scell: () => glass(S({ color: 0x5f9fe0, roughness: .10, transparent: true, depthWrite: false }), .16, .85, 1.6),
    vwing: () => { const m = painted(P({ color: 0xffffff, roughness: .62, clearcoat: .08, emissive: 0x2a1408, emissiveIntensity: .35 }), 'vg', 'diffuseColor.rgb*=1.25*(.86+.24*n3(vPw*vec3(160.,160.,160.)));'); m.side = D2; return m; },
    /* pea plant */
    peal: () => { const m = tex(P({ color: 0x28591c, roughness: .5, clearcoat: .25, clearcoatRoughness: .4 }), 'pel', 'diffuseColor.rgb*=.80+.34*n3(vPw*60.);'); m.side = D2; return m; }, pst: () => { const m = tex(P({ color: 0x9a4fc0, roughness: .55, clearcoat: .1 }), 'pst', 'diffuseColor.rgb*=.86+.22*n3(vPw*vec3(60.,60.,200.));'); m.side = D2; return m; }, pwi: () => { const m = P({ color: 0x6a1558, roughness: .5, clearcoat: .15 }); m.side = D2; return m; }, pke: () => { const m = P({ color: 0xe6d3ea, roughness: .5 }); m.side = D2; return m; }, podg: () => tex(P({ color: 0x4f8f2e, roughness: .38, clearcoat: .5 }), 'pdg', 'diffuseColor.rgb*=.82+.3*n3(vPw*70.);'), peas: () => P({ color: 0x8fb83a, roughness: .35, clearcoat: .6 }), terra: () => tex(S({ color: 0xb5552c, roughness: .78 }), 'te', 'diffuseColor.rgb*=.82+.28*n3(vPw*vec3(12.,60.,12.));'),
    /* bean, caterpillar, chick, hen, body cells, bone */
    vbean: () => painted(P({ color: 0xffffff, roughness: .22, clearcoat: .9, clearcoatRoughness: .12 }), 'vbn', 'diffuseColor.rgb*=1.3*(.9+.2*n3(vPw*20.));'), cotm: () => tex(P({ color: 0xe6dcae, roughness: .45, clearcoat: .35 }), 'cot', 'diffuseColor.rgb*=.86+.24*n3(vPw*14.);'), beanl: () => { const m = tex(P({ color: 0x3f8a2a, roughness: .5, clearcoat: .25, clearcoatRoughness: .4 }), 'bnl', 'diffuseColor.rgb*=.80+.34*n3(vPw*34.);'); m.side = D2; return m; }, hypo: () => tex(P({ color: 0x9cc060, roughness: .42, clearcoat: .4 }), 'hyp', 'diffuseColor.rgb*=.86+.22*n3(vPw*60.);'), rootw: () => tex(P({ color: 0xefe6cf, roughness: .5, clearcoat: .35 }), 'rtw', 'diffuseColor.rgb*=.84+.26*n3(vPw*vec3(70.,24.,70.));'),
    vcat: () => painted(P({ color: 0xffffff, roughness: .35, clearcoat: .6, clearcoatRoughness: .2 }), 'vct', 'diffuseColor.rgb*=1.35*(.9+.2*n3(vPw*60.));'), vpup: () => painted(P({ color: 0xffffff, roughness: .22, clearcoat: .9, clearcoatRoughness: .1 }), 'vpu', 'diffuseColor.rgb*=1.25;'), goldm: () => S({ color: 0xffc83c, roughness: .18, metalness: 1 }), milkl: () => { const m = tex(P({ color: 0x5f9450, roughness: .55, clearcoat: .15 }), 'mlk', 'diffuseColor.rgb*=.82+.30*n3(vPw*26.);'); m.side = D2; return m; }, eggy: () => P({ color: 0xf1ecd0, roughness: .3, clearcoat: .8 }),
    vdown: () => painted(S({ color: 0xffffff, roughness: 1 }), 'vdn', 'diffuseColor.rgb*=1.1;'), vdown2: () => { const m = painted(S({ color: 0xffffff, roughness: 1, emissive: 0x4a3208, emissiveIntensity: .35 }), 'vd2', 'diffuseColor.rgb*=1.25;'); m.side = D2; return m; }, vfeat2: () => { const m = painted(S({ color: 0xffffff, roughness: .62 }), 'vf2', 'diffuseColor.rgb*=1.2*(.85+.3*n3(vPw*vec3(60.,150.,150.)));'); m.side = D2; return m; }, beakc: () => P({ color: 0xe39a4a, roughness: .4, clearcoat: .4 }), legc: () => tex(P({ color: 0xe0a040, roughness: .5, clearcoat: .25 }), 'lgc', 'diffuseColor.rgb*=.78+.4*n3(vPw*vec3(50.,190.,50.));'), combm: () => tex(P({ color: 0xc41c1c, roughness: .5, clearcoat: .3 }), 'cmb', 'diffuseColor.rgb*=.78+.4*n3(vPw*90.);'), embs: () => tex(P({ color: 0xe8a898, roughness: .28, clearcoat: .8, clearcoatRoughness: .15 }), 'ebs', 'diffuseColor.rgb*=.84+.28*n3(vPw*24.);'), hrt: () => P({ color: 0xc01420, roughness: .25, clearcoat: .9 }), eggc: () => { const m = tex(S({ color: 0xc98f66, roughness: .6 }), 'egc', 'diffuseColor.rgb*=.90+.16*n3(vPw*40.);'); m.side = D2; return m; }, yolkm: () => P({ color: 0xf0a010, roughness: .18, clearcoat: 1, clearcoatRoughness: .05 }), white2: () => glass(S({ color: 0xe8e2b8, roughness: .05, transparent: true, depthWrite: false }), .16, .5, 1.6),
    nrvm: () => tex(P({ color: 0xe0a63c, roughness: .38, clearcoat: .6, clearcoatRoughness: .2 }), 'nrv', 'diffuseColor.rgb*=.82+.32*n3(vPw*40.);'), myel: () => P({ color: 0xf2ecdf, roughness: .3, clearcoat: .8 }), vmus: () => painted(P({ color: 0xffffff, roughness: .32, clearcoat: .7, clearcoatRoughness: .2 }), 'vms', 'diffuseColor.rgb*=1.3;'), rbcm: () => tex(P({ color: 0xc0141c, roughness: .3, clearcoat: .7, clearcoatRoughness: .2 }), 'rbc', 'diffuseColor.rgb*=.88+.2*n3(vPw*18.);'), airm: () => tex(P({ color: 0xc85a72, roughness: .32, clearcoat: .7 }), 'arm', 'diffuseColor.rgb*=.82+.32*n3(vPw*26.);'), cilm: () => P({ color: 0xf6d0d4, roughness: .4, clearcoat: .5 }), stemc: () => tex(P({ color: 0xf0b07a, roughness: .3, clearcoat: .8, clearcoatRoughness: .15 }), 'stc', 'diffuseColor.rgb*=.86+.24*n3(vPw*22.);'),
    vbone: () => bump(painted(P({ color: 0xffffff, roughness: .5, clearcoat: .25 }), 'vbo', 'diffuseColor.rgb*=1.4;'), 'vbo', 'n3(q*150.)', .10), cartm: () => P({ color: 0x3aa8dc, roughness: .2, clearcoat: 1, clearcoatRoughness: .08 }),
    /* turtle, penguin, guppy, seeds */
    vtshell: () => bump(painted(P({ color: 0xffffff, roughness: .30, clearcoat: .7, clearcoatRoughness: .25 }), 'vts', 'diffuseColor.rgb*=1.25*(.84+.30*n3(vPw*60.));'), 'vts', 'n3(q*70.)', .25), vtskin: () => bump(painted(P({ color: 0xffffff, roughness: .45, clearcoat: .35, clearcoatRoughness: .35 }), 'vtk', 'diffuseColor.rgb*=1.25*(.86+.26*n3(vPw*90.));'), 'vtk', 'n3(q*120.)', .28), vtlid: () => P({ color: 0x4a2c16, roughness: .5, clearcoat: .3 }),
    vpeng: () => bump(painted(S({ color: 0xffffff, roughness: .55 }), 'vpg', 'diffuseColor.rgb*=1.30*(.90+.18*n3(vPw*vec3(150.,46.,150.)));'), 'vpg', 'n3(q*vec3(170.,55.,170.))', .16), vdownp: () => bump(painted(S({ color: 0xffffff, roughness: 1 }), 'vdp', 'diffuseColor.rgb*=1.2*(.72+.5*n3(vPw*220.));'), 'vdp', 'n3(q*260.)', .5), pbeak: () => P({ color: 0x1b1a1c, roughness: .3, clearcoat: .6 }), pbill: () => P({ color: 0xd86a4a, roughness: .35, clearcoat: .6 }), pfoot: () => bump(texb(P({ color: 0x24262a, roughness: .5, clearcoat: .3 }), 'pft', 'diffuseColor.rgb*=.7+.6*n3(vPw*140.);'), 'pft', 'n3(q*150.)', .5), vegg2: () => tex(P({ color: 0xe9ebe0, roughness: .42, clearcoat: .3 }), 've2', 'diffuseColor.rgb*=.93+.1*n3(vPw*90.);'),
    vfish: () => painted(P({ color: 0xffffff, roughness: .22, metalness: .25, clearcoat: 1, clearcoatRoughness: .08 }), 'vfs', 'diffuseColor.rgb*=1.5;'), vfin: () => { const m = painted(P({ color: 0xffffff, roughness: .4, clearcoat: .5, transparent: false }), 'vfn', 'diffuseColor.rgb*=1.5;'); m.side = D2; return m; }, fiseye: () => S({ color: 0xd9c477, roughness: .15, metalness: .5 }),
    achn: () => P({ color: 0x7a5a30, roughness: .6 }), fil: () => S({ color: 0xe4e6e4, roughness: .5 }), vsam: () => { const m = painted(P({ color: 0xffffff, roughness: .5, clearcoat: .2 }), 'vsm', 'diffuseColor.rgb*=1.4;'); m.side = D2; return m; }, nutm: () => tex(P({ color: 0x8a6030, roughness: .5, clearcoat: .2 }), 'ntm', 'diffuseColor.rgb*=.75+.5*n3(vPw*30.);'), acorn: () => tex(P({ color: 0xa8661c, roughness: .25, clearcoat: .9, clearcoatRoughness: .15 }), 'acn', 'diffuseColor.rgb*=.72+.5*n3(vPw*vec3(26.,3.,26.));'), cupm: () => tex(S({ color: 0x7d6240, roughness: .85 }), 'cpm', 'diffuseColor.rgb*=.65+.7*n3(vPw*40.);'), vleaf: () => { const m = painted(P({ color: 0xffffff, roughness: .5, clearcoat: .15 }), 'vlf', 'diffuseColor.rgb*=1.3;'); m.side = D2; return m; }, sand: () => bump(texb(S({ color: 0xd9b987, roughness: .95 }), 'snd', 'diffuseColor.rgb*=(.80+.30*n3(vPw*14.))*(.84+.32*n3(vPw*260.));'), 'snd', '(.6*n3(q*18.)+.4*n3(q*130.))', .5), ice: () => bump(texb(P({ color: 0xa9cadd, roughness: .35, clearcoat: .5, clearcoatRoughness: .3 }), 'icm', 'diffuseColor.rgb*=.86+.22*n3(vPw*7.);'), 'icm', 'n3(q*24.)', 1.),
    /* monarch, map, strawberry, sea urchin, barley */
    vmon: () => { const m = painted(P({ color: 0xffffff, roughness: .6, clearcoat: .12, emissive: 0x2a1004, emissiveIntensity: .35 }), 'vmo', 'diffuseColor.rgb*=1.45*(.88+.2*n3(vPw*190.));'); m.side = D2; return m; }, vland: () => bump(painted(S({ color: 0xffffff, roughness: .85 }), 'vld', 'diffuseColor.rgb*=1.35*(.84+.3*n3(vPw*90.));'), 'vld', 'n3(q*120.)', .25), bordr: () => new T.MeshBasicMaterial({ color: 0xeaf7fb, toneMapped: false }), vberry: () => painted(P({ color: 0xffffff, roughness: .24, clearcoat: .9, clearcoatRoughness: .12 }), 'vbr', 'diffuseColor.rgb*=1.4;'), spinm: () => P({ color: 0x7a3f94, roughness: .35, clearcoat: .6 }), vbarl: () => painted(P({ color: 0xffffff, roughness: .5, clearcoat: .25 }), 'vbl', 'diffuseColor.rgb*=1.3*(.86+.24*n3(vPw*vec3(12.,60.,60.)));'), mflow: () => P({ color: 0xe06a9a, roughness: .5, clearcoat: .3 }),
    /* hydra, strawberry, apple, womb, banana */
    vgen: () => painted(P({ color: 0xffffff, roughness: .45, clearcoat: .3 }), 'vgn', 'diffuseColor.rgb*=1.3*(.88+.2*n3(vPw*70.));'), vgen2: () => P({ color: 0xf08a4a, roughness: .35, clearcoat: .5 }), vtent: () => painted(P({ color: 0xffffff, roughness: .4, clearcoat: .4 }), 'vtn', 'diffuseColor.rgb*=1.3;'), vlf: () => { const m = painted(P({ color: 0xffffff, roughness: .48, clearcoat: .25 }), 'vlf', 'diffuseColor.rgb*=1.3*(.86+.24*n3(vPw*60.));'); m.side = D2; return m; }, vpetl: () => { const m = painted(P({ color: 0xffffff, roughness: .6, clearcoat: .1, emissive: 0x2a2022, emissiveIntensity: .6 }), 'vptl', 'diffuseColor.rgb*=1.2;'); m.side = D2; return m; }, vapple: () => painted(P({ color: 0xffffff, roughness: .22, clearcoat: .9, clearcoatRoughness: .12 }), 'vap', 'diffuseColor.rgb*=1.3;'), vflesh: () => painted(P({ color: 0xffffff, roughness: .35, clearcoat: .4 }), 'vfs', 'diffuseColor.rgb*=1.15*(.94+.1*n3(vPw*120.));'), vwetp: () => bump(painted(P({ color: 0xffffff, roughness: .30, clearcoat: .8, clearcoatRoughness: .2 }), 'vwp', 'diffuseColor.rgb*=1.25*(.88+.2*n3(vPw*70.));'), 'vwp', 'n3(q*90.)', .14), vban: () => P({ color: 0xb8c83a, roughness: .4, clearcoat: .4 }),
    /* frog, unborn baby, clothed figure */
    vskin: () => bump(painted(P({ color: 0xffffff, roughness: .46, clearcoat: .22, clearcoatRoughness: .4 }), 'vsk', 'diffuseColor.rgb*=1.45*(.94+.1*n3(vPw*60.));'), 'vsk', 'n3(q*150.)', .05), vhair: () => bump(painted(S({ color: 0xffffff, roughness: .62 }), 'vhr', 'diffuseColor.rgb*=1.3*(.8+.4*n3(vPw*vec3(90.,9.,90.)));'), 'vhr', 'n3(q*vec3(70.,7.,70.))', .22), vcloth: () => { const m = bump(painted(S({ color: 0xffffff, roughness: .86 }), 'vcl', 'diffuseColor.rgb*=1.4*(.93+.12*n3(vPw*260.));'), 'vcl', 'n3(q*230.)', .03); m.side = D2; return m; }, irism: () => P({ color: 0x5a3a1c, roughness: .1, clearcoat: 1 }), tealm: () => P({ color: 0x12a5c4, roughness: .4 }),
    /* station */
    lcd: () => tex(new T.MeshBasicMaterial({ color: 0x0c3a52, toneMapped: false }), 'lcd', '{vec3 q=vPw*vec3(240.,160.,240.);float a=step(.42,fract(q.y*.5))*step(.35,h3(floor(vec3(q.x*.35+q.z*.35,q.y*.5,1.))));diffuseColor.rgb=mix(vec3(.004,.02,.035),vec3(.05,.62,.85),a*.85);}'), eyeb: () => P({ color: 0x0a1c3a, roughness: .04, clearcoat: 1, clearcoatRoughness: .02 }), fluid: () => glass(S({ color: 0x2fb9d9, roughness: .05, transparent: true, depthWrite: false }), .55, .9, 1.4),
    /* snail, meadow, wood */
    snsh: () => { const m = tex(P({ color: 0xffffff, roughness: .28, clearcoat: .8, clearcoatRoughness: .15 }), 'sns', 'diffuseColor.rgb*=.88+.20*n3(vPw*vec3(26.,9.,26.));'); m.side = D2; return m; }, snlip: () => P({ color: 0x3a1c10, roughness: .3, clearcoat: .7 }), snband: () => { const m = P({ color: 0x33180c, roughness: .3, clearcoat: .7 }); m.side = D2; return m; }, snsoft: () => bump(texb(P({ color: 0xa8926c, roughness: .35, clearcoat: .6, clearcoatRoughness: .3 }), 'snf', 'diffuseColor.rgb*=.70+.55*n3(vPw*34.);'), 'snf', 'n3(q*60.)', .4), bleaf: () => { const m = tex(P({ color: 0xffffff, roughness: .7, clearcoat: .1 }), 'blf', 'diffuseColor.rgb*=.78+.40*n3(vPw*9.);'); m.side = D2; return m; }, moss: () => bump(texb(S({ color: 0x4d7a2a, roughness: 1 }), 'mos', 'diffuseColor.rgb*=.55+.85*n3(vPw*38.);'), 'mos', 'n3(q*70.)', 1.2), litter: () => bump(texb(S({ color: 0x5a3a22, roughness: 1 }), 'ltr', 'diffuseColor.rgb*=.5+.95*n3(vPw*30.);'), 'ltr', 'n3(q*60.)', 1.2),
    /* alga, flatworm, mould */
    chlo: () => tex(P({ color: 0x1f8a24, roughness: .4, clearcoat: .5 }), 'chl', 'diffuseColor.rgb*=.78+.36*n3(vPw*60.);'), pyr: () => P({ color: 0xd8d27a, roughness: .4, clearcoat: .4 }), cwallg: () => glass(S({ color: 0x6fb86a, roughness: .06, transparent: true, depthWrite: false }), .08, .75, 1.7), vworm: () => painted(P({ color: 0xffffff, roughness: .30, clearcoat: .8, clearcoatRoughness: .22 }), 'vwm', 'diffuseColor.rgb*=1.5*(.80+.40*n3(vPw*42.));'),
    crust: () => tex(S({ color: 0x8a4a18, roughness: .8 }), 'crs', 'diffuseColor.rgb*=.62+.62*n3(vPw*22.);'), crumb: () => bump(texb(S({ color: 0xdcb87c, roughness: .95 }), 'crm', 'diffuseColor.rgb*=.80+.34*n3(vPw*48.);'), 'crb', 'n3(q*90.)', .8), hypha: () => P({ color: 0xd5d8d2, roughness: .5, clearcoat: .3 }), sporang: () => tex(P({ color: 0x23262b, roughness: .55, clearcoat: .3 }), 'spg', 'diffuseColor.rgb*=.6+1.1*n3(vPw*9.);'), amo: () => glass(S({ color: 0x7fa9c4, roughness: .05, transparent: true, depthWrite: false }), .12, .80, 1.6), endo: () => glass(S({ color: 0xb09a62, roughness: .10, transparent: true, depthWrite: false }), .30, .62, 1.3),
    /* strawberry, bryophyllum, rose, apple */
    sbl: () => { const m = tex(P({ color: 0x2c6b1e, roughness: .5, clearcoat: .25, clearcoatRoughness: .4 }), 'sbl', 'diffuseColor.rgb*=.76+.40*n3(vPw*46.);'); m.side = D2; return m; }, sblw: () => { const m = tex(P({ color: 0xffffff, roughness: .5, clearcoat: .25, clearcoatRoughness: .4 }), 'sbl', 'diffuseColor.rgb*=.76+.40*n3(vPw*46.);'); m.side = D2; return m; }, wpet: () => { const m = S({ color: 0xe9e9e4, roughness: .55 }); m.side = D2; return m; }, anthy: () => S({ color: 0xe0a800, roughness: .75 }), sfru: () => P({ color: 0xc4101c, roughness: .24, clearcoat: .9, clearcoatRoughness: .12 }), acht: () => P({ color: 0xe0b84a, roughness: .4 }), bryl: () => { const m = tex(P({ color: 0x4c8a34, roughness: .38, clearcoat: .55, clearcoatRoughness: .2 }), 'bry', 'diffuseColor.rgb*=.80+.34*n3(vPw*24.);'); m.side = D2; return m; }, bryst: () => P({ color: 0x9a5a56, roughness: .45, clearcoat: .4 }),
    rstem: () => tex(P({ color: 0x4d7a34, roughness: .45, clearcoat: .4 }), 'rst', 'diffuseColor.rgb*=.80+.34*n3(vPw*36.);'), thorn: () => P({ color: 0x8c3a2c, roughness: .4, clearcoat: .5 }), budm: () => P({ color: 0xa8443a, roughness: .45, clearcoat: .5 }), rosl: () => { const m = tex(P({ color: 0x24561f, roughness: .42, clearcoat: .45, clearcoatRoughness: .3 }), 'rol', 'diffuseColor.rgb*=.78+.36*n3(vPw*50.);'); m.side = D2; return m; }, rpet: () => { const m = tex(P({ color: 0xc01838, roughness: .55, clearcoat: .15 }), 'rpt', 'diffuseColor.rgb*=.82+.28*n3(vPw*40.);'); m.side = D2; return m; }, bark: () => bump(texb(S({ color: 0x6b4d36, roughness: .9 }), 'brk', 'diffuseColor.rgb*=.55+.75*n3(vPw*vec3(60.,14.,60.));'), 'brk', 'n3(q*vec3(80.,18.,80.))', 1.), bark2: () => tex(P({ color: 0x7c4a34, roughness: .6, clearcoat: .2 }), 'br2', 'diffuseColor.rgb*=.7+.5*n3(vPw*vec3(60.,20.,60.));'), woodc: () => tex(S({ color: 0xc9d08a, roughness: .7 }), 'wdc', 'diffuseColor.rgb*=.85+.25*n3(vPw*vec3(120.,14.,120.));'), tapem: () => P({ color: 0xd9d4c4, roughness: .45, clearcoat: .4 }), apl: () => { const m = tex(P({ color: 0x34702a, roughness: .5, clearcoat: .3 }), 'apl', 'diffuseColor.rgb*=.78+.36*n3(vPw*44.);'); m.side = D2; return m; }, vapp: () => painted(P({ color: 0xffffff, roughness: .25, clearcoat: .9, clearcoatRoughness: .1 }), 'vap', 'diffuseColor.rgb*=1.2*(.9+.18*n3(vPw*60.));'),
    /* grass, bee, womb */
    gstem: () => P({ color: 0x6f9440, roughness: .5, clearcoat: .2 }), gleaf: () => { const m = P({ color: 0x4d7f2a, roughness: .5, clearcoat: .2 }); m.side = D2; return m; }, glume: () => tex(P({ color: 0x86a050, roughness: .5 }), 'glu', 'diffuseColor.rgb*=.8+.35*n3(vPw*90.);'), anthg: () => S({ color: 0xc79a2a, roughness: .7 }), stigw: () => P({ color: 0xe4dcee, roughness: .5 }), beeh: () => S({ color: 0xb98a4a, roughness: .9 }), wingg: () => { const m = glass(S({ color: 0x9db3bd, roughness: .12, transparent: true, depthWrite: false }), .16, .55, 1.4); return m; },
    wombm: () => tex(P({ color: 0xc25a62, roughness: .42, clearcoat: .5, clearcoatRoughness: .3, side: D2 }), 'wbm', 'diffuseColor.rgb*=.78+.36*n3(vPw*vec3(18.,34.,18.));'), wombl: () => tex(P({ color: 0xa3202c, roughness: .30, clearcoat: .8, clearcoatRoughness: .2, side: D2 }), 'wbl', 'diffuseColor.rgb*=.72+.46*n3(vPw*42.);'), tubem: () => tex(P({ color: 0xd9786e, roughness: .4, clearcoat: .6, clearcoatRoughness: .25, side: D2 }), 'tbm', 'diffuseColor.rgb*=.80+.34*n3(vPw*30.);'), ovam: () => tex(P({ color: 0xe3b9a4, roughness: .42, clearcoat: .5 }), 'ovm', 'diffuseColor.rgb*=.82+.3*n3(vPw*26.);'), ligm: () => P({ color: 0xd8a08e, roughness: .5 }),
    cotton: () => S({ color: 0xf6f6f3, roughness: 1 }), foamy: () => tex(S({ color: 0xf3e6c4, roughness: .8 }), 'fm', 'diffuseColor.rgb*=.80+.35*n3(vPw*130.);'), nucleus: () => tex(P({ color: 0x7347b8, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), 'nu', 'diffuseColor.rgb*=.72+.50*n3(vPw*52.);'), eggcell: () => tex(P({ color: 0xf09a5a, roughness: .3, clearcoat: .8 }), 'ec', 'diffuseColor.rgb*=.84+.28*n3(vPw*60.);'),
    liqy: () => glass(S({ color: 0xe0b55a, roughness: .04, transparent: true, depthWrite: false }), .55, .85, 1.5), soilg: () => glass(S({ color: 0x7a4e2c, roughness: .3, transparent: true, depthWrite: false }), .20, .42, 1.4), jelly: () => glass(S({ color: 0x9cc4d8, roughness: .04, transparent: true, depthWrite: false }), .07, .72, 1.7), yeastg: () => glass(S({ color: 0xdc9a35, roughness: .10, transparent: true, depthWrite: false }), .42, .96, 1.3), sac: () => glass(S({ color: 0xbfe3ea, roughness: .05, transparent: true, depthWrite: false }), .10, .60, 1.6), pond: () => glass(S({ color: 0x58b4dc, roughness: .03, transparent: true, depthWrite: false }), .10, .42, 1.8),
    glass: () => glass(S({ color: 0xa9cdd3, roughness: .03, transparent: true, depthWrite: false, side: D2 }), .035, .62), clear: () => glass(S({ color: 0x8fb9d6, roughness: .06, transparent: true, depthWrite: false }), .07, .72, 1.7), water: () => glass(S({ color: 0x58b4dc, roughness: .03, transparent: true, depthWrite: false }), .34, .72, 1.6)
  }, CLEAR = ['lcd', 'bordr', 'fluid', 'white2', 'cwallg', 'amo', 'endo', 'wingg', 'bcell', 'ecell', 'scell', 'hyd', 'liqy', 'soilg', 'jelly', 'yeastg', 'sac', 'pond', 'glass', 'clear', 'water', 'glow'], SHADED = n => !CLEAR.includes(n), MC = {};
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
    canvas = cv; box = stage; overlay = ov; R = E.renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }); R.setClearColor(0xffffff, 1); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.0; R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.info.autoReset = false;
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
    const { scene, root } = E.stage(), s = { scene, root, hide: [], labels: [], own: [], t: 0, done: false }, d = K.part('deck', 'deck', { satin: K.once('top', () => E.polish(K.fresh('satin'))) }); d.children.forEach(m => { m.castShadow = false; }); scene.add(d); s.hide.push(d); root.add(K.part('bank', 'bank'));
    /* the display on its stand */
    s.display = (x, z, ry) => { const m = K.screen(944, 556), g = new T.Group(), f = new T.Group(); s.own.push(m); f.add(K.part('screen', 'frame'), K.part('screen', 'scr', { screen: m })); f.position.set(0, 1.07, 0); f.scale.setScalar(1.2); g.add(f, K.part('screen', 'stand')); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g); return m; };
    /* robot arm with a camera head: the two joints are calculated so that the head hangs above the point (x, y, z) */
    s.robot = (bx = -1.02, bz = -.78) => { const g = new T.Group(), yaw = new T.Group(), u = K.part('arm', 'upper'), f = K.part('arm', 'fore'), h = K.part('arm', 'head'), A = .50, B = .42; g.position.set(bx, 0, bz); yaw.position.y = .225; yaw.add(u); u.add(f); f.position.y = A; f.add(h); h.position.y = B; g.add(K.part('arm', 'base'), yaw); root.add(g); const bm = new T.MeshBasicMaterial({ color: 0x35c6ee, transparent: true, opacity: .16, depthWrite: false, side: T.DoubleSide, toneMapped: false }), c = new T.Mesh(new T.ConeGeometry(1, 1, 48, 1, true), bm); s.own.push(bm); c.renderOrder = 7; root.add(c); g.beam = c;
      g.aim = (x, y, z, gap = .22, beam = 0) => { const dx = x - bx, dz = z - bz, wy = y + gap + .16 - .225, r = Math.min(Math.hypot(dx, dz, wy), .915) / Math.max(Math.hypot(dx, dz, wy), 1e-6), q = Math.hypot(dx, dz) * r, v = wy * r, cs = clamp((q * q + v * v - A * A - B * B) / (2 * A * B), -1, 1), e = Math.acos(cs), a = Math.atan2(q, v) - Math.atan2(B * Math.sin(e), A + B * cs); yaw.rotation.y = -Math.atan2(dz, dx); u.rotation.z = -a; f.rotation.z = -e; h.rotation.z = -(PI - a - e); c.visible = beam > 0; if (beam > 0) { const hx = bx + dx * r, hz = bz + dz * r, hy = .225 + v - .16; c.position.set(hx, (hy + y) / 2, hz); c.scale.set(beam, Math.max(.01, hy - y), beam); } }; return g; };
    s.contact = () => null; return s;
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

  LAB.board = (mon, key, o) => mon.set(key, (g, W) => { const C = LAB.C, n = o.rows.length, st = n > 4 ? 72 : 92; LAB.txt(g, o.title, 48, 52, 44, C.T, 760, 'left'); o.rows.forEach(([a, b, c, on], i) => { const y = (n > 4 ? 122 : 142) + i * st; g.fillStyle = on ? '#16405c' : '#0d2434'; g.fillRect(36, y - st * .41, W - 72, st * .82); LAB.txt(g, a, 56, y, n > 4 ? 30 : 38, on ? C.T : C.M, 650, 'left'); LAB.txt(g, b, W - 56, y, o.big || (n > 4 ? 34 : 44), c, 800, 'right'); }); LAB.txt(g, o.foot, W / 2, 142 + n * st + (n > 4 ? 6 : (4 - n) * 40), o.px || 42, C.E, 800); });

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
  const LAB = window.LAB, K = LAB.kit, T = THREE, { base, group, post, many, lit, copies } = LAB.tool, T0 = LAB.T0, R = LAB.rigs, { sin, cos, abs, PI, min, max, floor, round, sqrt, hypot, pow, ceil } = Math, TAU = 2 * PI, { clamp, smooth, lerp } = K, no = [0, -9, 0];
  const M = new T.Matrix4(), Q = new T.Quaternion(), Eu = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3(), UP = new T.Vector3(0, 1, 0), mat = (x, y, z, a = 0, b = 0, c = 0, k = 1, ky = k, kz = k) => { Eu.set(a, b, c); Q.setFromEuler(Eu); V1.set(x, y, z); V2.set(k, ky, kz); return M.compose(V1, Q, V2); };
  const own = (s, n) => { const m = K.fresh(n); s.own.push(m); return m; }, sph = (r, a = 14, b = 10) => lit(new T.SphereGeometry(r, a, b)), cyl = (r, h, n = 24, r2 = r) => lit(new T.CylinderGeometry(r2, r, h, n)), block = (w, h, d, m) => K.mesh(lit(new T.BoxGeometry(w, h, d)), m), lamp = (s, hex, o = 1) => { const m = new T.MeshBasicMaterial({ color: hex, toneMapped: false, transparent: o < 1, opacity: o, depthWrite: o === 1 }); s.own.push(m); return m; };
  const step = (f, a, b) => smooth((f - a) / (b - a)), lin = (f, a, b) => clamp((f - a) / (b - a), 0, 1), put = (o, x, y, z, k = 1, ry = 0) => { o.position.set(x, y, z); o.scale.setScalar(max(k, 1e-4)); o.rotation.set(0, ry, 0); o.visible = k > .002; return o; };
  const whole = (set, parts, swap = {}) => { const g = new T.Group(); parts.forEach(p => g.add(K.part(set, p, swap))); return g; };
  const wavy = (s, n, id, u, v) => { const m = K.patch(own(s, n), id, { u, vh: 'uniform float uT;', v }); return m; };
  const plinth = (s, g, x, z, r, h = .05) => { g.add(K.mesh(cyl(r, h, 96), K.material('white'), [x, h / 2, z])); const q = K.mesh(lit(new T.TorusGeometry(r * .985, .005, 12, 96).rotateX(PI / 2)), lamp(s, 0x12b5d6), [x, h + .001, z], false); g.add(q); return q; };

  const drum = (s, x, z, r, h) => { const q = new T.Group(); plinth(s, q, 0, 0, r, h); q.position.set(x, -h, z); return q; };

  const phyl = (i, n, R) => { const a = i * 2.39996 + .5, q = R * sqrt((i + .5) / n); return [q * cos(a), q * sin(a)]; }, rn2 = i => { const v = sin(i * 12.9898) * 43758.5453; return v - floor(v); };
  /* a tube with its own thickness at every point; show(f) shows only the first part */
  const taper = (P, rad, k = 12) => { const n = P.length, p = [], nn = [], ix = [], a = new T.Vector3(), b = new T.Vector3(), t = new T.Vector3(), z = new T.Vector3(.13, .21, .97).normalize(); for (let i = 0; i < n; i++) { t.subVectors(P[min(i + 1, n - 1)], P[max(i - 1, 0)]).normalize(); a.crossVectors(z, t).normalize(); b.crossVectors(t, a); for (let j = 0; j <= k; j++) { const w = j / k * TAU, c = cos(w), d = sin(w), x = a.x * c + b.x * d, y = a.y * c + b.y * d, q = a.z * c + b.z * d; p.push(P[i].x + rad[i] * x, P[i].y + rad[i] * y, P[i].z + rad[i] * q); nn.push(x, y, q); } } for (let i = 0; i < n - 1; i++) for (let j = 0; j < k; j++) { const u = i * (k + 1) + j; ix.push(u, u + 1, u + k + 1, u + 1, u + k + 2, u + k + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setIndex(ix); lit(g); g.show = f => g.setDrawRange(0, floor(clamp(f, 0, 1) * (n - 1)) * k * 6); return g; };
  const poles = (s, g, list) => list.map(([x, y, z, k]) => post(g, x, y, z, k || 1)), curve = p => new T.CatmullRomCurve3(p.map(q => new T.Vector3(...q))), DUR = LAB.DUR = 7;
  const tubeOf = (g, p, r, m, n = 60) => { const c = curve(p), P = c.getPoints(n), e = taper(P, P.map(() => r), 10), o = K.mesh(e, m); g.add(o); return Object.assign(o, { show: f => { e.show(f); o.visible = f > .01; }, c }); };

  const lens = (s, g, x, y, r) => { const f = K.mesh(lit(new T.TorusGeometry(r, .022, 20, 120)), K.material('white'), [x, y, -.06]), l = K.mesh(lit(new T.TorusGeometry(r * .972, .006, 12, 120)), lamp(s, 0x12b5d6), [x, y, -.045], false), d = K.mesh(cyl(r * .98, .012, 96).rotateX(PI / 2), own(s, 'clear'), [x, y, -.16], false); d.renderOrder = 1; g.add(f, l, d); poles(s, g, [[x, y - r - .02, -.06, 1.4]]); return f; };
  const tint = (ms, f, hex) => { const c = tint.c || (tint.c = {}), W = c[hex] || (c[hex] = new T.Color(hex)); ms.forEach(m => { if (!m.userData.c0) m.userData.c0 = m.color.clone(); m.color.copy(m.userData.c0).lerp(W, f); }); };

  const pillow = (e = .42, a = 20, b = 14) => { const g = new T.SphereGeometry(1, a, b), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const f = v => Math.sign(v) * pow(abs(v), e); p.setXYZ(i, f(p.getX(i)), f(p.getY(i)), f(p.getZ(i))); } g.computeVertexNormals(); return lit(g); };
  const A7 = (r, X, a) => { for (const n in r.at) { const v = a[n] || no; r.at[n] = v === no ? no : [X + v[0], v[1], v[2]]; } };


  const seeds = {}, fresh = k => (seeds[k] = (seeds[k] || 0) + 1), slab = (s, g, w, h, d, x, y, z, m) => { const o = K.mesh(lit(new T.BoxGeometry(w, h, d)), typeof m === 'string' ? K.material(m) : m, [x, y, z]); g.add(o); return o; };
  const strip = (s, g, w, h, x, y, z, rx = 0, px = 1600) => { const m = K.screen(px, round(px * h / w)); s.own.push(m); const o = K.mesh(new T.PlaneGeometry(w, h), m, [x, y, z], false); o.rotation.x = rx; g.add(o); return m; };
  /* a projector plate for enlarged pictures: dark ring with a light edge */
  const emitter = (s, g, x, y, z, r) => { g.add(K.mesh(cyl(r, .05, 64), K.material('dark'), [x, y + .025, z]), K.mesh(cyl(r * .86, .012, 64), K.material('steel'), [x, y + .054, z]), K.mesh(lit(new T.TorusGeometry(r * .93, .006, 12, 80).rotateX(PI / 2)), lamp(s, 0x12b5d6), [x, y + .052, z], false)); const m = lamp(s, 0x35c6ee, .13); m.side = T.DoubleSide; return (top, R2) => { const c = K.mesh(lit(new T.CylinderGeometry(R2, r * .8, top - y - .06, 64, 1, true)), m, [x, (top + y + .06) / 2, z], false); c.renderOrder = 1; g.add(c); return c; }; };


  /* dark far wall: only the side away from the eye is drawn, so bright things in front stay easy to see from everywhere */
  const far = (s, hex, o = .95) => { const m = K.patch(new T.MeshBasicMaterial({ color: hex, transparent: true, opacity: o, side: T.BackSide, depthWrite: false, toneMapped: false }), 'far' + hex, { vh: 'varying float vHy;', v: 'vHy=position.y;', fh: 'varying float vHy;', f: 'diffuseColor.rgb*=1.+.9*vHy;' }); s.own.push(m); return m; };
  const chamber = (s, g, CX, RR, y0, y1, hex) => { const dk = K.material('dark'), st = K.material('steel'), wh = K.material('white'), ring = lamp(s, 0x12b5d6); [[RR + .06, .07, y0 - .055, wh], [RR + .035, .05, y0 - .005, dk], [RR + .035, .035, y1 + .005, dk], [RR + .05, .03, y1 + .035, wh]].forEach(([r, h, y, m]) => g.add(K.mesh(cyl(r, h, 128), m, [CX, y, 0]))); [y0 + .022, y1 - .016].forEach(y => g.add(K.mesh(lit(new T.TorusGeometry(RR + .036, .005, 10, 128).rotateX(PI / 2)), ring, [CX, y, 0], false))); [.25, .75, 1.25, 1.75].forEach(a => { g.add(K.mesh(cyl(.016, y1 - y0, 20), st, [CX + (RR + .015) * cos(a * PI), (y0 + y1) / 2, (RR + .015) * sin(a * PI)])); }); g.add(K.mesh(cyl(RR * .5, .02, 64), st, [CX, y1 + .055, 0])); const w = K.mesh(lit(new T.CylinderGeometry(RR, RR, y1 - y0, 96, 1, true)), far(s, hex), [CX, (y0 + y1) / 2, 0], false); w.renderOrder = 0; const gf = own(s, 'pond'); gf.color.setHex(0x9fd8e8); const f = K.mesh(w.geometry, gf, [CX, (y0 + y1) / 2, 0], false); f.renderOrder = 9; g.add(w, f); return ring; };
  /* thin rods between two points, many at once */
  const rods = (s, g, n, m, k = 8) => { const q = many(s, g, cyl(1, 1, k), m, n), A = new T.Vector3(), B = new T.Vector3(), D = new T.Vector3(), Mr = new T.Matrix4(), Qr = new T.Quaternion(), Vs = new T.Vector3(); return { o: q.o, done: q.done, put(i, a, b, r) { if (!a || r <= 0) { q.set(i); return; } A.set(...a); B.set(...b); D.subVectors(B, A); const L = D.length() || 1e-6; Qr.setFromUnitVectors(UP, D.multiplyScalar(1 / L)); A.lerp(B, .5); Vs.set(r, L, r); q.set(i, Mr.compose(A, Qr, Vs)); } }; };
  /* a cell that can be pinched into two: u from -1 to 1 along the axis, a round it */
  const CEL = `uniform float uR,uD,uE,uC,uS;vec3 shp(float u,float a){float s=u<0.?-1.:1.,q=2.*abs(u)-1.;float x0=u*uR*(1.+.24*uE),r0=uR*sqrt(max(0.,1.-u*u))*(1.-.10*uE),x1=s*max(.002,uC*uR+uS*uR*q),r1=uS*uR*sqrt(max(0.,1.-q*q));float r=mix(r0,r1,uD);return vec3(mix(x0,x1,uD),r*cos(a),r*sin(a));}vec3 shn(float u,float a){float s=(u>.97||(u<0.&&u>-.03))?-1.:1.,h=u<0.?-1.:1.;vec3 p=shp(u,a);vec3 q=normalize(cross(shp(u,a+.02)-p,(shp(u+.012*s,a)-p)*s));return abs(u)>.997?vec3(h,0.,0.):(abs(u)<.002&&uD>.5)?vec3(-h,0.,0.):q;}`;
  const celGeo = () => K.once('celg', () => { const h = 40, k = 64, g = new T.BufferGeometry(), p = [], ix = []; for (const s of [-1, 1]) for (let i = 0; i <= h; i++) { const q = s < 0 ? cos(PI * i / h) : -cos(PI * i / h), u = s * max(1e-4, (q + 1) / 2); for (let j = 0; j <= k; j++) p.push(u, j / k * TAU, 0); } for (let i = 0; i < 2 * h + 1; i++) if (i !== h) for (let j = 0; j < k; j++) { const u = i * (k + 1) + j; ix.push(u, u + 1, u + k + 1, u + 1, u + k + 2, u + k + 1); } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map(() => .577), 3)); g.setIndex(ix); lit(g); g.userData.shared = true; return g; });
  const cel = (s, g, hex, R0, edge = [.62, .95, 1], a0 = .14, order = 5) => { const u = { uR: { value: R0 }, uD: { value: 0 }, uE: { value: 0 }, uC: { value: .80 }, uS: { value: .79 } }, m = own(s, 'cwallg'); m.color.setHex(hex); m.userData.px[0][1].pre = `{float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),1.5);float sp=dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.333));gl_FragColor=vec4(mix(diffuse*.8,vec3(${edge.map(v => v.toFixed(2))}),fr*.8)+sp*.5,clamp(mix(${a0.toFixed(2)},.95,fr)+sp*.45,0.,1.));}`; m.userData.px[0][0] += 'ce' + a0 + edge; K.patch(m, 'cel', { u, vh: CEL, vn: 'objectNormal=shn(position.x,position.y);', v: 'transformed=shp(position.x,position.y);' }); const o = K.mesh(celGeo(), m, null, false); o.frustumCulled = false; o.renderOrder = order; g.add(o); o.u = u; o.m = m; return o; };


  /* the window into the small world: a dark ball above a projector */
  const windowBall = (s, g, x, y, z, r, foot = .02) => { emitter(s, g, x, foot, z, r * .6)(y - r * .4, r * .84); const b = K.mesh(sph(r, 56, 40), far(s, 0x0d3b52, .95), [x, y, z], false), e = K.mesh(lit(new T.TorusGeometry(r * 1.01, .006, 12, 100)), lamp(s, 0x12b5d6), [x, y, z], false), q = new T.Group(); b.renderOrder = 0; q.position.set(x, y, z); g.add(b, e, q); return q; };
  const plain = (s, hex, o = 1) => { const m = own(s, 'ovul'); m.color.setHex(hex); if (o < 1) { m.transparent = true; m.opacity = o; m.depthWrite = false; } return m; };
  const TAIL = (s, hex) => { const U = { uT: { value: 0 } }, m = own(s, 'cilm'); m.color.setHex(hex); K.patch(m, 'sptail', { u: U, vh: 'uniform float uT;', v: 'float pw=0.;\n#ifdef USE_INSTANCING\npw=instanceMatrix[3].x*31.+instanceMatrix[3].z*23.;\n#endif\nfloat kk=-transformed.x;transformed.y+=.10*kk*sin(kk*9.-uT*24.+pw);' }); return [m, U]; };
  const spermSet = (s, g, n, hex = 0xf2f8ff) => { const hm = plain(s, hex), [tl, U] = TAIL(s, hex); hm.emissive = new T.Color(0x5a7f96); const H = many(s, g, lit(new T.ConeGeometry(.052, .20, 14, 3).rotateZ(-PI / 2).translate(.06, 0, 0)), hm, n), L = many(s, g, lit(new T.CylinderGeometry(.013, .006, 1.05, 5, 22).rotateZ(PI / 2).translate(-.545, 0, 0)), tl, n), Mx = new T.Matrix4(), q = new T.Quaternion(), X1 = new T.Vector3(1, 0, 0), p = new T.Vector3(), k3 = new T.Vector3(); return { U, set(i, x, y, z, d, k) { if (!(k > 0)) { H.set(i); L.set(i); return; } q.setFromUnitVectors(X1, d); p.set(x, y, z); k3.set(k, k, k); Mx.compose(p, q, k3); H.set(i, Mx); L.set(i, Mx); }, done() { H.done(); L.done(); } }; };


  /* a soft tube that can take a new form at any time: set(i => [x, y, z, r]) */
  const flex = (n, k = 14) => { const g = new T.BufferGeometry(), p = new Float32Array(n * (k + 1) * 3), q = p.slice(), ix = [], P = Array.from({ length: n }, () => new T.Vector3()), a = new T.Vector3(), b = new T.Vector3(), t = new T.Vector3(), R1 = new Float32Array(n); for (let i = 0; i < n - 1; i++) for (let j = 0; j < k; j++) { const u = i * (k + 1) + j; ix.push(u, u + 1, u + k + 1, u + 1, u + k + 2, u + k + 1); } g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(q, 3)); g.setIndex(ix); lit(g); g.set = f => { for (let i = 0; i < n; i++) { const v = f(i, i / (n - 1)); P[i].set(v[0], v[1], v[2]); R1[i] = v[3]; } b.set(.12, .2, .97); for (let i = 0; i < n; i++) { t.subVectors(P[min(i + 1, n - 1)], P[max(i - 1, 0)]); if (t.lengthSq() < 1e-12) t.set(0, 1, 0); t.normalize(); a.crossVectors(b, t); if (a.lengthSq() < 1e-6) a.set(1, 0, 0); a.normalize(); b.crossVectors(t, a); for (let j = 0; j <= k; j++) { const w = j / k * TAU, c = cos(w), d = sin(w), o = (i * (k + 1) + j) * 3, x = a.x * c + b.x * d, y = a.y * c + b.y * d, z = a.z * c + b.z * d; q[o] = x; q[o + 1] = y; q[o + 2] = z; p[o] = P[i].x + R1[i] * x; p[o + 1] = P[i].y + R1[i] * y; p[o + 2] = P[i].z + R1[i] * z; } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; }; return g; };
  const free = (g, m, pos, sh) => { const o = K.mesh(g, m, pos, sh); o.frustumCulled = false; return o; };
  const table = L => v => { let i = 0; while (i < L.length - 2 && v > L[i + 1][0]) i++; const [a, b] = L[i], [c, d] = L[i + 1]; return lerp(b, d, clamp((v - a) / (c - a), 0, 1)); };
  /* a smooth curve through the points of a table, without waves between them */
  const table2 = L => { const n = L.length, m = L.map((_, i) => { if (!i || i === n - 1) { const j = i ? n - 2 : 0; return (L[j + 1][1] - L[j][1]) / (L[j + 1][0] - L[j][0]); } const a = (L[i][1] - L[i - 1][1]) / (L[i][0] - L[i - 1][0]), b = (L[i + 1][1] - L[i][1]) / (L[i + 1][0] - L[i][0]); return a * b <= 0 ? 0 : 2 * a * b / (a + b); }); return v => { v = clamp(v, L[0][0], L[n - 1][0]); let i = 0; while (i < n - 2 && v > L[i + 1][0]) i++; const h = L[i + 1][0] - L[i][0], t = (v - L[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * L[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * L[i + 1][1] + (t3 - t2) * h * m[i + 1]; }; };
  const TANK = (s, g, x0, x1, D0, y0, y1, hex, yw) => { const CX = (x0 + x1) / 2, W = x1 - x0; slab(s, g, W + .06, .12, D0 + .06, CX, .06, 0, 'white'); slab(s, g, W + .035, .04, D0 + .035, CX, .14, 0, 'dark'); const gl = lamp(s, 0x12b5d6); slab(s, g, W + .064, .006, .004, CX, .118, D0 / 2 + .031, gl); slab(s, g, W + .035, .05, D0 + .035, CX, y1 + .025, 0, 'dark'); slab(s, g, W + .038, .006, .004, CX, y1 + .010, D0 / 2 + .018, gl); [[x0, -1], [x0, 1], [x1, -1], [x1, 1]].forEach(([x, z]) => slab(s, g, .014, y1 - y0 + .02, .014, x, (y0 + y1) / 2, z * D0 / 2, 'steel')); const wm = own(s, 'pond'); wm.color.setHex(0x5fbcd8); const bb = lit(new T.BoxGeometry(W - .01, y1 - y0, D0 - .01)), bg = lit(new T.BoxGeometry(W - .01, yw - y0, D0 - .01)), a = K.mesh(bb, far(s, hex, .94), [CX, (y0 + y1) / 2, 0], false), b = K.mesh(bg, wm, [CX, (y0 + yw) / 2, 0], false); a.renderOrder = 0; b.renderOrder = 9; g.add(a, b); };

  /* ---------- 1 tadpole and frog: growth and development ----------
     D: how far the shape has changed from a young tadpole (0) to a frog (1). mm: length from the mouth to the end. */
  LAB.TAD = P => { const cr = P.c === 22 ? 1 : .62, D = w => P.h === 'extra' && w > 2 ? max(lin(w, 1, 10 / cr), lin(w, 2, 2 + 3 / cr)) : P.h === 'none' ? min(.20, lin(w, 1, 10 / cr)) : lin(w, 1, 10 / cr), T1 = w => 10 + 32 * smooth(lin(w, -1.5, 6.5 / cr)) + (P.h === 'none' ? (cr === 1 ? 27 : 18) * lin(w, 6 / cr, 20) : 0), wf = P.h === 'extra' ? 2.2 : P.h === 'none' ? 99 : 7.6 / cr, tail = d => 1 - step(d, .74, 1), mm = w => T1(min(w, wf)) * (.36 + .64 * tail(D(w))); return { D, mm, tail, body: w => .36 * T1(min(w, wf)), end: P.h === 'extra' ? 2 + 3 / cr : P.h === 'none' ? 0 : 10 / cr }; };
  const BT = { w: table2([[0, .001], [.05, .13], [.14, .22], [.28, .30], [.42, .31], [.6, .27], [.78, .17], [.9, .10], [1, .001]]), t: table2([[0, .001], [.05, .11], [.14, .18], [.28, .24], [.42, .25], [.6, .22], [.78, .15], [.9, .10], [1, .001]]), b: table2([[0, .001], [.05, .11], [.14, .18], [.28, .25], [.45, .28], [.62, .24], [.78, .15], [.9, .09], [1, .001]]) }, BF = { w: table2([[0, .001], [.05, .13], [.13, .21], [.26, .285], [.40, .265], [.58, .29], [.76, .25], [.9, .15], [1, .001]]), t: table2([[0, .001], [.05, .065], [.13, .11], [.26, .17], [.42, .20], [.60, .215], [.78, .16], [.9, .10], [1, .001]]), b: table2([[0, .001], [.05, .07], [.13, .10], [.26, .13], [.42, .19], [.60, .21], [.78, .15], [.9, .08], [1, .001]]) };
  const nz = (x, y, z) => (sin(x * 11 + y * 7 + 1) * sin(y * 13 - z * 9 + 2) + .6 * sin(z * 23 + x * 17) * sin(y * 27 + x * 5 + 4)) * .7, rgb = h => [(h >> 16) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255], mixa = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  const bodyGeo = () => { const n = 74, m = 60, N = n * (m + 1), g = new T.BufferGeometry(), p = new Float32Array(N * 3), c = new Float32Array(N * 3), CT = new Float32Array(N * 3), CF = new Float32Array(N * 3), ix = [], spot = Array.from({ length: 44 }, (_, i) => [rn2(i * 3 + 1), rn2(i * 7 + 2) * PI, .035 + .035 * rn2(i + 9)]); for (let i = 0; i < n - 1; i++) for (let j = 0; j < m; j++) { const u = i * (m + 1) + j; ix.push(u, u + m + 1, u + 1, u + 1, u + m + 1, u + m + 2); }
    const at = (u, a, d) => { const sn = sin(a), cs = cos(a), w = lerp(BT.w(u), BF.w(u), d), h = sn > 0 ? lerp(BT.t(u), BF.t(u), d) : lerp(BT.b(u), BF.b(u), d), bl = d * .055 * (Math.exp(-(((u - .20) / .075) ** 2) - ((abs(cs) - .62) / .28) ** 2) * (sn > 0 ? 1 : 0)), ln = d * step(.27 - u, 0, .03) * Math.exp(-(((sn + .16) / .07) ** 2)), k = 1 - .05 * ln, rd = d * .012 * Math.exp(-(((abs(cs) - .55) / .10) ** 2)) * (sn > 0 && u > .3 && u < .85 ? 1 : 0); return [.5 - u, h * sn * k + bl * 1.2 + rd, w * cs * k + bl * .4 * Math.sign(cs)]; };
    for (let i = 0; i < n; i++) for (let j = 0; j <= m; j++) { const u = i / (n - 1), a = (j % m) / m * TAU, o = (i * (m + 1) + j) * 3, sn = sin(a), v = at(u, a, 0), f = at(u, a, 1), q = nz(...v), up = smooth((sn + .55 + .15 * q) / .7); let t = mixa(rgb(0x4e4426), rgb(0x9a8444), clamp(.5 + q * .7, 0, 1)); if (nz(v[0] * 5, v[1] * 5, v[2] * 5) > .62) t = rgb(0xd9b860); t = mixa(rgb(0xc9b98a), t, up); let k = mixa(rgb(0x6f8028), rgb(0x93a03c), clamp(.5 + q * .8, 0, 1)), sd = 9; spot.forEach(([x, y, r]) => { sd = min(sd, hypot(u - x, (a - y) * .30) - r); }); k = mixa(k, rgb(0x2a3012), .9 * (1 - smooth((sd + .008) / .016)) * (sn > -.1 ? 1 : 0)); k = mixa(rgb(0xebe6c0), k, smooth((sn + .42 + .10 * q) / .35)); k = mixa(k, rgb(0x4a3618), Math.exp(-(((u - .29) / .06) ** 2) - (((sn - .30) / .22) ** 2)) * .9); k = mixa(k, rgb(0x26260f), .95 * Math.exp(-(((sn + .16) / .045) ** 2)) * (1 - step(u, .25, .29))); k = mixa(k, rgb(0xcdbd62), .8 * Math.exp(-(((abs(cos(a)) - .55) / .06) ** 2)) * (sn > 0 && u > .3 && u < .85 ? 1 : 0)); for (let e = 0; e < 3; e++) { CT[o + e] = t[e]; CF[o + e] = k[e]; } }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('pc', new T.BufferAttribute(c, 3)); g.setIndex(ix); lit(g); let old = -1; g.at = at; g.shape = d => { if (abs(d - old) < .002) return; old = d; for (let i = 0; i < n; i++) for (let j = 0; j <= m; j++) { const v = at(i / (n - 1), (j % m) / m * TAU, d), o = (i * (m + 1) + j) * 3; p[o] = v[0]; p[o + 1] = v[1]; p[o + 2] = v[2]; } for (let i = 0; i < N * 3; i++) c[i] = lerp(CT[i], CF[i], d); g.computeVertexNormals(); const q = g.attributes.normal; for (let i = 0; i < n; i++) { const A = i * (m + 1), B = A + m; V1.set(q.getX(A) + q.getX(B), q.getY(A) + q.getY(B), q.getZ(A) + q.getZ(B)).normalize(); q.setXYZ(A, V1.x, V1.y, V1.z); q.setXYZ(B, V1.x, V1.y, V1.z); } g.attributes.position.needsUpdate = g.attributes.pc.needsUpdate = q.needsUpdate = true; }; return g; };
  const animal = (s, g, geo) => { const A = new T.Group(), B = new T.Group(), sk = own(s, 'vwet'), TL = 34, TH = 8, tg = new T.BufferGeometry(), tp = new Float32Array(TL * (2 * TH + 1) * 2 * 3), tc = new Float32Array(tp.length), ix = [], KW = 2 * TH + 1; g.add(A); A.add(B); B.add(free(geo, sk)); for (let sd = 0; sd < 2; sd++) for (let i = 0; i < TL - 1; i++) for (let j = 0; j < KW - 1; j++) { const a = sd * TL * KW + i * KW + j; sd ? ix.push(a, a + 1, a + KW, a + 1, a + KW + 1, a + KW) : ix.push(a, a + KW, a + 1, a + 1, a + KW, a + KW + 1); } for (let sd = 0; sd < 2; sd++) for (let i = 0; i < TL; i++) for (let j = 0; j < KW; j++) { const u = i / (TL - 1), q = abs(j / TH - 1), o = (sd * TL * KW + i * KW + j) * 3, v = nz(u * 5, q * 3, 1), c = q < .34 ? mixa(rgb(0x5a4c2a), rgb(0x9a8444), clamp(.5 + v, 0, 1)) : mixa(rgb(0xc9b67c), rgb(0x6a5a34), clamp(v * 1.6 - .1 + .25 * (sin(u * 60 + q * 16) > .8 ? 1 : 0), 0, 1)); tc.set(c, o); } tg.setAttribute('position', new T.BufferAttribute(tp, 3)); tg.setAttribute('pc', new T.BufferAttribute(tc, 3)); tg.setIndex(ix); lit(tg); const tm = own(s, 'vwet2'); tm.side = T.DoubleSide; const tl = free(tg, tm); B.add(tl);
    const eyes = [1, -1].map(q => { const e = new T.Group(), gold = K.mesh(sph(1, 26, 18), K.material('eyeg')), pu = K.mesh(sph(1, 20, 14), K.material('gblack')), lid = K.mesh(sph(1, 26, 18), own(s, 'lidm')); lid.material.color.setHex(0x7d8a34); e.add(gold, pu, lid); B.add(e); return { e, gold, pu, lid, q }; }), LP = ['thigh', 'shank', 'foot', 'upper', 'fore', 'hand'], legs = [1, -1].map(q => { const o = {}; LP.forEach(n => { o[n] = K.part('frog', n); A.add(o[n]); }); return { o, q }; });
    const X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), seg = (o, a, b, q, th, L) => { X.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = X.length() || 1e-5; X.multiplyScalar(1 / l); Y.set(0, 1, 0); Z.crossVectors(X, Y).normalize(); Y.crossVectors(Z, X); M.makeBasis(X, Y, Z); o.quaternion.setFromRotationMatrix(M); o.position.set(...a); o.scale.set(L || l, th, th * q); o.visible = l > .012; };
    const mir = (v, q) => [v[0], v[1], v[2] * q], mx = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
    return { A, sk, pose(d, t, sit, tf) { const sh = step(d, .50, .96), hl = step(d, .20, .62), fl = step(d, .62, .76); geo.shape(sh); const pit = .40 * sit, hB = lerp(0, .335, sit), cp = cos(pit), sp = sin(pit), W = v => [v[0] * cp - v[1] * sp, v[0] * sp + v[1] * cp + hB, v[2]]; B.rotation.z = pit; B.position.y = hB; const TL0 = 1.80 * tf; tl.visible = tf > .01; for (let sd = 0; sd < 2; sd++) for (let i = 0; i < TL; i++) for (let j = 0; j < KW; j++) { const u = i / (TL - 1), q = j / TH - 1, o = (sd * TL * KW + i * KW + j) * 3, h = .27 * pow(sin(PI * min(1, .055 + u * .915)), .8) * (1 - pow(u, 7)) * (.35 + .65 * tf), mu = (.085 + .06 * (1 - smooth(u / .25))) * (1 - .9 * u) * (1 - smooth(abs(q) / lerp(1.0, .42, smooth(u / .3)))) + .006; tp[o] = -.27 - u * (TL0 + .17); tp[o + 1] = h * q; tp[o + 2] = (sd ? -1 : 1) * mu * (tf > .3 ? 1 : .5 + tf) + .16 * u * tf * sin(t * 7 - u * 5.5) * (1 - sit); } tg.computeVertexNormals(); tg.attributes.position.needsUpdate = tg.attributes.normal.needsUpdate = true;
      eyes.forEach(({ e, gold, pu, lid, q }) => { const p = geo.at(lerp(.19, .205, sh), .86, sh), r = lerp(.042, .058, sh); e.position.set(p[0], p[1] - lerp(.0, .020, sh), q * (p[2] - lerp(.012, .030, sh))); gold.scale.setScalar(r); pu.scale.set(r * lerp(.62, .60, sh), r * lerp(.62, .38, sh), r * .30); pu.position.set(r * .30, r * .18, q * r * .80); pu.rotation.y = q * .35; lid.scale.set(r * 1.08, r * 1.0, r * 1.04); lid.position.set(-r * .10, r * .13, -q * r * .12); lid.visible = sh > .05; });
      const kick = .5 + .5 * sin(t * 2.4); legs.forEach(({ o, q }) => { const hip = W([-.34, -.03, .17]), H1 = [hip, mx([-.52 + .10 * kick, -.05, .40 + .05 * kick], [.04, .25, .40], sit), mx([-.86 + .20 * kick, -.06, .30 + .12 * kick], [-.34, .055, .43], sit), mx([-1.30 + .22 * kick, -.05, .44 + .12 * kick], [.05, .035, .60], sit)], k = hl, S1 = H1.map(v => mx(hip, v, k)); if (tf > .35 && sit < .1 && hl < .99) S1.forEach((v, i) => { v[2] = lerp(v[2], .16 + .05 * i, .5 * (1 - hl)); }); seg(o.thigh, mir(S1[0], q), mir(S1[1], q), q, .36 * k); seg(o.shank, mir(S1[1], q), mir(S1[2], q), q, .40 * k); seg(o.foot, mir(S1[2], q), mir(S1[3], q), q, .46 * k, .46 * k); if (k < .02) o.thigh.visible = o.shank.visible = o.foot.visible = false; const so = W([.13, -.10, .20]), F1 = [so, mx([.02, -.20, .36], [.10, .17, .335], sit), mx([.10, -.26, .46], [.21, .045, .31], sit), mx([.24, -.28, .56], [.42, .030, .40], sit)], kf = fl, S2 = F1.map(v => mx(so, v, kf)); seg(o.upper, mir(S2[0], q), mir(S2[1], q), q, .27 * kf); seg(o.fore, mir(S2[1], q), mir(S2[2], q), q, .30 * kf); seg(o.hand, mir(S2[2], q), mir(S2[3], q), q, .24 * kf, .24 * kf); if (kf < .02) o.upper.visible = o.fore.visible = o.hand.visible = false; }); } }; };
  R.tadpole = (s, X) => {
    const g = group(s, X), x0 = -1.20, x1 = .46, D0 = .62, y0 = .16, y1 = .66, YW = .425, CX = (x0 + x1) / 2, PMM = 1.36 / 70; TANK(s, g, x0, x1, D0, y0, y1, 0x0f4a63, YW); slab(s, g, x1 - x0 - .02, .03, D0 - .02, CX, y0 + .015, 0, own(s, 'sand')); const gv = own(s, 'ovul'), GR = many(s, g, lit(new T.IcosahedronGeometry(1, 1)), gv, 420), gc = [0xb99f78, 0x8c7354, 0xd8c7a4, 0x6d5c48, 0xa7937a].map(h => new T.Color(h)); gv.roughness = .8; for (let i = 0; i < 420; i++) { GR.o.setColorAt(i, gc[i % 5]); GR.set(i, mat(lerp(x0 + .02, x1 - .02, rn2(i)), y0 + .030, lerp(-D0 / 2 + .02, D0 / 2 - .02, rn2(i + 2e3)), i, i * 2, 0, .013 + .011 * rn2(i + 7), .010, .013 + .009 * rn2(i + 9))); } GR.done();
    const U = { uT: { value: 0 } }, pm = own(s, 'gleaf'); pm.color.setHex(0x3f8f35); K.patch(pm, 'sway', { u: U, vh: 'uniform float uT;', v: 'float pw=0.;\n#ifdef USE_INSTANCING\npw=instanceMatrix[3].x*7.+instanceMatrix[3].z*13.;\n#endif\ntransformed.x+=.12*position.y*position.y*sin(uT*.9+pw+position.y*3.);transformed.x*=mix(1.,.3,smoothstep(.7,1.,position.y));' }); const PL = many(s, g, lit(new T.PlaneGeometry(.018, 1, 2, 14).translate(0, .5, 0)), pm, 80); for (let i = 0; i < 80; i++) PL.set(i, mat(lerp(x0 + .05, x1 - .05, rn2(i + 11)), y0 + .02, -.27 + .03 * rn2(i + 4), 0, i, 0, 1, .12 + .15 * rn2(i + 60), 1)); PL.done();
    const SX = .12, st = own(s, 'terra'), sg = new T.IcosahedronGeometry(1, 5), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) { V1.fromBufferAttribute(sp, i); const k = 1 + .10 * nz(V1.x * .5, V1.y * .5, V1.z * .5); sp.setXYZ(i, V1.x * k, max(-1, min(.80, V1.y * k)), V1.z * k); } sg.computeVertexNormals(); st.color.setHex(0x8d9494); const stone = K.mesh(lit(sg), st, [SX, .30, -.13]); stone.scale.set(.22, .17, .15); g.add(stone);
    const rl0 = strip(s, g, 1.44, .075, CX - .02, .075, D0 / 2 + .0325, 0, 1600); rl0.set('ruler', (c, W, H) => { c.fillStyle = '#0d2434'; c.fillRect(0, 0, W, H); const k = W * (1.36 / 1.44) / 70, a = W * .028; for (let i = 0; i <= 70; i++) { c.fillStyle = i % 10 ? '#5fc9e6' : '#ffffff'; c.fillRect(a + i * k - 1.5, 0, 3, i % 10 ? H * .22 : H * .40); if (i % 10 === 0) LAB.txt(c, i + (i === 70 ? ' mm' : ''), min(a + i * k, W - 62), H * .70, 36, '#ffffff', 760); } });
    const RX = CX - .02 - .68, geo = bodyGeo(), a1 = animal(s, g, geo), a2 = animal(s, g, geo), beam = emitter(s, g, CX, y1 + .045, 0, .30)(1.04, .46); beam.scale.z = .5; const mk = K.mesh(lit(new T.BoxGeometry(1, .010, .006)), lamp(s, 0xffb400), null, false); g.add(mk);
    const drops = many(s, g, sph(1, 10, 8), lamp(s, 0xff8a1e), 24);
    const r = base({ g, at: { a: no, b: no, h: no, f: no, t: no, d: no, s: no }, own: { init(P) { r.S = LAB.TAD(P); }, end: () => T0 + 11, draw(t) { const P = r.P, S = r.S, w = r.w = 20 * lin(t, T0, T0 + 11), D = r.D = S.D(w), tf = S.tail(D), mm = r.mm = S.mm(w), bl = S.body(w) * PMM, sit = step(D, .93, 1); U.uT.value = t; r.tf = tf;
      a1.pose(D, t * .8, sit, tf); a1.A.scale.setScalar(bl); const Lh = bl * .5, sx = lerp(RX + mm * PMM - Lh, SX, sit); a1.A.position.set(sx, lerp(.318 + .010 * sin(t * 1.3), .432, sit), lerp(.175, -.10, sit)); a1.A.rotation.set(0, 0, 0); mk.scale.x = mm * PMM; mk.position.set(RX + mm * PMM / 2, .117, D0 / 2 + .036);
      const tot = 1 + 1.45 * tf, k = lerp(.98 / tot, .80, sit), cx = CX + .02; a2.pose(D, t, sit, tf); a2.A.scale.setScalar(k); a2.A.position.set(cx + (tot / 2 - .5) * k * lerp(1, 0, sit), lerp(1.02 + .015 * sin(t * 1.1), y1 + .108, sit), 0); beam.visible = sit < .3; a2.A.rotation.y = .10 * sin(t * .5) + -.30 * sit; const px = a2.A.position.x, py = a2.A.position.y, dose = P.h === 'extra' && w > 1.6 && w < 5.2; for (let i = 0; i < 24; i++) { const v = (rn2(i) + t * .35) % 1; drops.put(i, lerp(x0 + .15, x1 - .1, rn2(i + 5)), lerp(YW, y0 + .05, v), lerp(-.2, .25, rn2(i + 8)), dose ? .007 : 0); } drops.done();
      const top = lerp(.30, .60, sit) * k; A7(r, X, { a: [px + .1, py + top, .05], t: tf > .25 && tf < .95 ? [px - k * (.9 + .4 * tf), py + .1, .05] : no, h: D > .30 && D < .95 && P.h !== 'none' ? [px - .55 * k, py - .02 + .1 * sit, .42 * k] : no, f: D > .68 && D < .97 ? [px + .12 * k, py - .24 * k + .2 * sit, .45 * k] : no, b: [sx, a1.A.position.y + (sit ? .5 * bl : .25 * bl) + .02, .13], d: dose ? [CX - .3, YW, .25] : no, s: no }); } } }); return r;
  };

  /* ---------- 2 a seedling bends to the light ---------- */
  LAB.BEND = P => { const side = P.l === 'top' ? 0 : P.l === 'left' ? -1 : 1, see = P.c !== 'tip'; return { side, bend: side && see ? 1 : 0, ang: h => side && see ? 62 * smooth(lin(h, .5, 8.6)) : 0, len: h => 20 + 1.0 * h }; };
  R.bend = (s, X) => {
    const g = group(s, X), PX = -.55, SY = .44, UL = .0225; plinth(s, g, PX, 0, .33, .05); const pr = .235; g.add(K.mesh(cyl(pr + .012, .05, 72), K.material('dark'), [PX, .075, 0]), K.mesh(cyl(pr - .01, SY - .10, 72), (() => { const m = own(s, 'soil'); return m; })(), [PX, (SY + .10) / 2, 0])); const gm = own(s, 'pond'); gm.color.setHex(0xa8dcea); const gl = K.mesh(lit(new T.CylinderGeometry(pr + .008, pr + .008, SY - .06, 72, 1, true)), gm, [PX, (SY + .14) / 2, 0], false); gl.renderOrder = 9; g.add(gl, K.mesh(lit(new T.TorusGeometry(pr + .008, .009, 12, 80).rotateX(PI / 2)), K.material('white'), [PX, SY + .04, 0]), K.mesh(lit(new T.TorusGeometry(pr + .014, .004, 12, 80).rotateX(PI / 2)), lamp(s, 0x12b5d6), [PX, .104, 0], false));
    const sg = new T.CircleGeometry(pr - .008, 80, 0, TAU).rotateX(-PI / 2); void sg; const cl = many(s, g, lit(new T.IcosahedronGeometry(1, 1)), (() => { const m = own(s, 'soil'); return m; })(), 420, true); for (let i = 0; i < 420; i++) { const a = i * 2.39996, q = (pr - .014) * sqrt((i + .5) / 420); cl.set(i, mat(PX + q * cos(a), SY + .002 + .006 * rn2(i), q * sin(a), i, i * 2, i * 3, .009 + .013 * rn2(i + 40))); } cl.done(); const rm = plain(s, 0xf2e6c8), RT = []; for (let i = 0; i < 9; i++) { const a0 = .35 + i * .30, p = []; for (let j = 0; j <= 8; j++) { const f = j / 8, a = a0 + .20 * sin(j * 1.3 + i) * f, q = lerp(.03, pr - .004, smooth(min(1, f * 2.6))); p.push([PX + q * cos(a), SY - .02 - (SY - .16) * f * (.6 + .4 * rn2(i + 3)), q * sin(a)]); } RT.push(tubeOf(g, p, .0045, rm, 40)); }
    const hair = rods(s, g, 90, rm, 5); for (let i = 0; i < 90; i++) { const q = RT[i % 9].c.getPoint(.35 + .6 * rn2(i)), a = Math.atan2(q.z, q.x - PX) + .22 * (rn2(i + 5) - .5) * 2, y = q.y - .05 * rn2(i + 9); hair.put(i, [q.x, q.y, q.z], [PX + (pr - .004) * cos(a), y, (pr - .004) * sin(a)], .0014); } hair.done(); const grain = K.mesh(sph(1, 26, 18), plain(s, 0xc79a4a), [PX + .035, SY + .004, .045]); grain.scale.set(.075, .032, .036); g.add(grain);
    /* the shoot: a tube with lines for the cells. The lines are fixed to the tissue, so cells look longer where the tissue is stretched. */
    const NS = 96, KS = 40, fg = flex(NS, KS), uv = new Float32Array(NS * (KS + 1) * 2); for (let i = 0; i < NS; i++) for (let j = 0; j <= KS; j++) uv.set([i / (NS - 1), j / KS], (i * (KS + 1) + j) * 2); fg.setAttribute('cuv', new T.BufferAttribute(uv, 2)); const US = { uS: { value: 0 }, uW: { value: 0 } }, cm = K.patch(plain(s, 0xffffff), 'cells', { u: US, vh: 'attribute vec2 cuv;varying vec2 vC;varying float vNx;', v: 'vC=cuv;vNx=normal.x;', fh: 'varying vec2 vC;varying float vNx;uniform float uS,uW;', f: '{vec2 q=vec2(vC.x*30.,vC.y*20.);q.x+=.5*mod(floor(q.y),2.);vec2 f=abs(fract(q)-.5);vec2 w=fwidth(q);float e=max(smoothstep(.46-w.x,.49,f.x),smoothstep(.43-w.y,.48,f.y));vec3 a=mix(vec3(.30,.52,.10),vec3(.62,.72,.24),smoothstep(.35,1.,vC.x));a*=.90+.2*fract(sin(dot(floor(q),vec2(12.9,78.2)))*43758.5);diffuseColor.rgb=mix(a,a*.42,e*.75);diffuseColor.rgb*=1.+uW*.55*max(0.,vNx*uS)*vec3(1.2,1.,.4);}' }); const shoot = free(fg, cm); g.add(shoot);
    const cg = flex(20, 32), cap = free(cg, own(s, 'black')); cap.material.side = T.DoubleSide; g.add(cap); const kg = flex(24, 32), col = free(kg, own(s, 'steel')); col.material.side = T.DoubleSide; g.add(col);
    /* lamp on a stand */
    const lp = new T.Group(), hd = new T.Group(); hd.add(K.mesh(lit(new T.CylinderGeometry(.115, .075, .13, 48).rotateZ(PI / 2).translate(-.02, 0, 0)), K.material('white')), K.mesh(lit(new T.CylinderGeometry(.100, .100, .014, 48).rotateZ(PI / 2)), lamp(s, 0xfff2b0), [-.090, 0, 0], false), K.mesh(lit(new T.TorusGeometry(.112, .008, 12, 60).rotateY(PI / 2)), K.material('dark'), [-.086, 0, 0]), K.mesh(cyl(.035, .10, 24).rotateZ(PI / 2), K.material('dark'), [.09, 0, 0])); const bmM = lamp(s, 0xffd95a, .20); bmM.side = T.DoubleSide; const bm = K.mesh(lit(new T.CylinderGeometry(.095, .19, 1, 48, 1, true).translate(0, -.5, 0).rotateZ(-PI / 2)), bmM, [-.095, 0, 0], false); bm.renderOrder = 7; hd.add(bm); g.add(hd); const pole = K.mesh(cyl(.012, 1, 20), K.material('steel')), ft = K.mesh(cyl(.09, .025, 40), K.material('dark')), arm0 = rods(s, g, 1, K.material('steel'), 16); g.add(pole, ft); void lp;
    const BX = .26, BY = .56, BR = .33, wb0 = windowBall(s, g, BX, BY, .16, BR), wb = new T.Group(), pg = pillow(.30, 26, 18), wm = own(s, 'cwallg'), W1 = many(s, wb, pg, wm, 6), nu = many(s, wb, sph(1, 18, 12), plain(s, 0xd0a020), 6), ch = many(s, wb, sph(1, 8, 6), plain(s, 0x4f9a2c), 60), AU = many(s, wb, sph(1, 10, 8), lamp(s, 0xff8a1e), 44), base0 = slab(s, wb, .42, .012, .12, 0, -.225, 0, 'steel'); void base0; wm.color.setHex(0xb8e08a); W1.o.renderOrder = 4; const AX = many(s, g, sph(1, 10, 8), lamp(s, 0xff8a1e), 70), sunB = K.mesh(sph(.022, 18, 14), lamp(s, 0xffd95a), null, false); wb.add(sunB); wb0.add(wb); wb.scale.setScalar(1.10); wb.position.y = .005;
    const PT = Array.from({ length: NS }, () => [0, 0, 0, 0]), TG = new Float32Array(NS);
    const r = base({ g, at: { t: no, z: no, l: no, c: no, b: no, a: no, k: no, i: no, d: no }, own: { init(P) { r.S = LAB.BEND(P); }, end: () => T0 + 9, draw(t) { const P = r.P, S = r.S, h = r.h = 9 * lin(t, T0, T0 + 9), ang = r.ang = S.ang(h), L = r.len = S.len(h), LL = L * UL, R0 = .062, sd = S.side, ds = LL / (NS - 1); let x = PX, y = SY - .01, th = 0; for (let i = 0; i < NS; i++) { const u = i / (NS - 1), rr = R0 * (u < .80 ? 1 : sqrt(max(0, 1 - pow((u - .80) / .20, 2.3)))) * (1 - .10 * u) + .0004; TG[i] = th; PT[i] = [x, y, 0, rr]; const w0 = u > .34 && u < .90 ? sin((u - .34) / .56 * PI) : 0; th += sd * ang * PI / 180 * w0 * PI / 2 / (.56 * (NS - 1)); x += ds * sin(th); y += ds * cos(th); } fg.set(i => PT[i]); US.uS.value = sd; US.uW.value = sd ? 1 : .4; const tip = PT[NS - 1], at = u => PT[clamp(round(u * (NS - 1)), 0, NS - 1)];
      cap.visible = P.c === 'tip'; if (cap.visible) cg.set((i, u) => { const p = at(lerp(.79, 1, u)); return [p[0], p[1] + (i === 19 ? .006 : 0), 0, i === 19 ? .0005 : p[3] + .008]; }); col.visible = P.c === 'base'; if (col.visible) kg.set((i, u) => { const p = at(lerp(.05, .40, u)); return [p[0], p[1], 0, p[3] + (i === 0 || i === 23 ? .003 : .010)]; });
      const lx = sd < 0 ? -1.12 : sd > 0 ? -.02 : PX, ly = sd ? 1.04 : 1.36, tx = PX, ty = SY + .46, aa = Math.atan2(ly - ty, lx - tx); hd.position.set(lx, ly, 0); hd.rotation.z = aa; bm.scale.x = -1; bm.scale.set(hypot(lx - tx, ly - ty) - (sd ? .06 : .10), 1, 1); bm.position.x = -.095; pole.scale.y = ly - .02; pole.position.set(lx + (sd || -1) * .05, (ly) / 2, -.26); ft.position.set(lx + (sd || -1) * .05, .0125, -.26); arm0.put(0, [lx + (sd || -1) * .05, ly - .02, -.26], [lx + .07 * cos(aa), ly + .07 * sin(aa), 0], .010); arm0.done(); bmM.opacity = .17 + .03 * sin(t * 2);
      for (let i = 0; i < 70; i++) { const v = (rn2(i) + h * .22) % 1, u = lerp(.985, .30, v), p = at(u), q0 = (i % 2 ? 1 : -1), sh = sd && P.c !== 'tip' ? step(v, .02, .30) * step(h, .1, .8) : 0, side = sh && rn2(i + 7) < .80 ? lerp(q0, -sd, sh) : q0, k = side * (.25 + .7 * rn2(i + 11)), thh = TG[clamp(round(u * (NS - 1)), 0, NS - 1)], zz = sqrt(max(0, 1 - k * k)); AX.put(i, p[0] + k * p[3] * cos(thh), p[1] - k * p[3] * sin(thh), zz * p[3] + .003, h > .02 && !(P.c === 'tip' && u > .80) && !(P.c === 'base' && u < .41) ? .0062 : 0); } AX.done();
      const bend = S.bend, f = smooth(lin(h, .5, 8.6)), ln = bend ? [lerp(.092, .100, f), lerp(.092, .160, f)] : [lerp(.092, .118, f), lerp(.092, .118, f)]; r.cell = ln.map(v => v / .092 * 40); const ls = sd || -1; let a = 0; for (let j = 0; j < 2; j++) { const cx = j ? -ls * .090 : ls * .090; let yy = -.217; for (let i = 0; i < 3; i++) { const l = ln[j]; W1.set(j * 3 + i, mat(cx, yy + l / 2, 0, 0, 0, 0, .062, l / 2 - .002, .05)); nu.put(j * 3 + i, cx + .02, yy + l * .5, .01, .016); for (let c = 0; c < 10; c++) { const q = (j * 3 + i) * 10 + c; ch.set(q, mat(cx + .046 * (rn2(q) * 2 - 1), yy + l * (.12 + .76 * rn2(q + 80)), .030 * (rn2(q + 9) - .3), q, q, 0, .0085, .005, .0085)); } yy += l; } r['top' + j] = [BX + cx * 1.10, BY + .005 + yy * 1.10, .2]; const na = h < .3 ? 6 : bend ? j ? 22 : 5 : 12; for (let i = 0; i < 22; i++) { const v = (rn2(i + j * 30) + t * .10) % 1; AU.put(a++, cx + .040 * (rn2(i + 50 + j) * 2 - 1), lerp(yy - .01, -.21, v), .030 * rn2(i + 2), i < na ? .0072 : 0); } } W1.done(); nu.done(); ch.done(); AU.done(); sunB.position.set(ls * .225, .08, .06); sunB.visible = !!sd;
      A7(r, X, { t: P.c === 'tip' ? no : [tip[0], tip[1] + .01, .04], c: P.c === 'tip' ? [tip[0], tip[1] + .02, .04] : no, k: P.c === 'base' ? [PX - .07, SY + .12, .07] : no, z: [at(.55)[0] - (sd || 1) * .06, at(.55)[1], .05], l: [lx, ly + .12, 0], b: r.top0.map((v, i) => v + (i === 1 ? .012 : 0)), d: r.top1.map((v, i) => v + (i === 1 ? .012 : 0)), a: no, i: no }); } } }); return r;
  };

  /* ---------- 3 a pine grows for twenty years ---------- */
  LAB.TREE = P => { const dry = y => P.r === 'dry' && y >= 13 && y <= 15, N = []; let h = 0; const top = [0], ring = [0]; for (let y = 1; y <= 26; y++) { const gd = dry(y) ? .42 : 1, br = P.s === 'cut' && y >= 15 && y <= 16 ? .45 : 1; h += (y < 4 ? .22 : .43) * gd * br * (.94 + .12 * rn2(y + 2)); if (P.s === 'cut' && y === 14) { const alive = N.filter(o => o.y < 12); N.forEach(o => { if (o.y >= 12) o.dead = 14; }); h = alive[alive.length - 1].h; top.push(h); } else top.push(h); N.push({ y, h, dead: 99 }); ring.push(ring[y - 1] + 4.1 * (dry(y) ? .33 : 1) * (.80 + .4 * rn2(y * 3 + 1))); } if (P.s === 'cut') N[13].dead = 14; const it = L => a => { const i = min(25, floor(a)); return lerp(L[i], L[i + 1], a - i); }; return { N, top, ring, H: a => { const i = min(25, floor(a)); if (P.s === 'cut' && i === 13) return a - i < .5 ? lerp(top[13], top[13] + .22, (a - i) * 2) : top[14]; return lerp(top[i], top[i + 1], a - i); }, R: it(ring), dry }; };
  R.tree = (s, X) => {
    const g = group(s, X), TX = -.66, UM = .111, Y0 = .10; g.add(K.mesh(cyl(.50, .07, 96), K.material('white'), [TX, .035, 0]), K.mesh(lit(new T.TorusGeometry(.498, .005, 10, 96).rotateX(PI / 2)), lamp(s, 0x12b5d6), [TX, .072, 0], false)); const gg = new T.CircleGeometry(.47, 90).rotateX(-PI / 2); void gg; const mg = new T.SphereGeometry(.47, 80, 24, 0, TAU, 0, PI / 2), mp = mg.attributes.position; for (let i = 0; i < mp.count; i++) { const x = mp.getX(i), z = mp.getZ(i); mp.setY(i, mp.getY(i) * .062 + .004 * nz(x * 4, 1, z * 4)); } mg.computeVertexNormals(); g.add(K.mesh(lit(mg), own(s, 'moss'), [TX, .068, 0])); const bl = own(s, 'gleaf'); bl.color.setHex(0x5a9a34); const GS = many(s, g, lit(new T.PlaneGeometry(.006, 1, 1, 4).translate(0, .5, 0)), bl, 900); for (let i = 0; i < 900; i++) { const a = i * 2.39996, q = .45 * sqrt((i + .5) / 900); GS.set(i, mat(TX + q * cos(a), .068 + .062 * sqrt(max(0, 1 - (q / .47) ** 2)) - .006, q * sin(a), .3 * (rn2(i) - .5), i, .4 * (rn2(i + 3) - .5), 1, .018 + .025 * rn2(i + 8), 1)); } GS.done();
    const TB = .068 + .058, trg = flex(80, 18), tr = free(trg, own(s, 'bark')); g.add(tr); const NB = 7, BR = copies(s, g, 'pine', 'branch', 27 * NB), TP = copies(s, g, 'pine', 'tip', 1); BR.L.forEach(l => { l.o.castShadow = true; });
    /* ruler */
    const RX = -1.20; slab(s, g, .075, 11.6 * UM, .02, RX, TB + 11.6 * UM / 2, -.05, 'white'); const rm = K.screen(120, 1900); s.own.push(rm); const rp = K.mesh(new T.PlaneGeometry(.062, 11.4 * UM), rm, [RX, TB + 11.4 * UM / 2, -.039], false); g.add(rp); rm.set('r', (c, W, H) => { c.fillStyle = '#0d2434'; c.fillRect(0, 0, W, H); const k = H / 11.4; for (let i = 0; i <= 11; i++) { c.fillStyle = '#ffffff'; c.fillRect(0, H - i * k - 3, W * .42, 6); c.fillStyle = '#5fc9e6'; c.fillRect(0, H - (i + .5) * k - 2, W * .25, 4); if (i) LAB.txt(c, String(i), W * .70, H - i * k, 62, '#ffffff', 800); } });
    /* nest box, 1.5 m above the ground, drawn larger */
    const BM = 1.5, by = TB + BM * UM, nb = new T.Group(), wd = own(s, 'bark2'); wd.color.setHex(0xd8a860); nb.add(block(.075, .090, .062, wd)); const rf = block(.098, .010, .090, own(s, 'terra')); rf.position.set(0, .052, .006); rf.rotation.x = .18; const ho = K.mesh(cyl(.014, .004, 24).rotateX(PI / 2), K.material('black'), [0, .014, .032]); nb.add(rf, ho); g.add(nb); const lh = lamp(s, 0xffb400, .85), line = slab(s, g, 1, .004, .004, 0, by, 0, lh), mt = K.mesh(sph(.012, 16, 12), lamp(s, 0xffb400), null, false); g.add(mt); const tl = slab(s, g, 1, .004, .004, 0, 1, 0, lamp(s, 0x12b5d6, .9));
    /* slice of the trunk at the nest box */
    const CX = .14, CY = .58, CZ = .16, UR = .30 / 112, sl = new T.Group(); sl.position.set(CX, CY, CZ); sl.rotation.x = -.16; g.add(sl); g.add(K.mesh(cyl(.17, .05, 64), K.material('white'), [CX, .025, CZ - .05]), K.mesh(lit(new T.TorusGeometry(.168, .005, 10, 80).rotateX(PI / 2)), lamp(s, 0x12b5d6), [CX, .052, CZ - .05], false), K.mesh(cyl(.018, CY, 24), K.material('steel'), [CX, CY / 2, CZ - .07]), K.mesh(cyl(.09, .02, 40).rotateX(PI / 2), K.material('dark'), [CX, CY, CZ - .055])); const UD = { uR: { value: new Array(28).fill(0) }, uN: { value: 0 } }, fm = K.patch(plain(s, 0xffffff), 'rings', { u: UD, vh: 'varying vec3 vQ;', v: 'vQ=position;', fh: 'varying vec3 vQ;uniform float uR[28];uniform float uN;float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}', f: '{float a=atan(vQ.y,vQ.x);float r=length(vQ.xy)*(1.+.018*sin(a*3.+1.)+.012*sin(a*5.));float k=0.,lo=0.,hi=1.;for(int i=0;i<27;i++){if(r>=uR[i]&&uR[i+1]>uR[i]){lo=uR[i];hi=uR[i+1];k=float(i);}}float f=clamp((r-lo)/max(hi-lo,1e-4),0.,1.);float w=fwidth(r)/max(hi-lo,1e-4);float e=smoothstep(.42,.93,f)*(1.-smoothstep(1.-.05-w,1.,f)*.6);vec3 c=mix(vec3(.70,.44,.19),vec3(.17,.062,.018),e);c*=.92+.16*nn(vec2(a*60.,r*14.));c=mix(c,c*vec3(.86,.70,.58),1.-smoothstep(.10,.13,r));c*=1.-.25*step(.93,nn(vec2(a*36.,2.)))*step(.02,r);diffuseColor.rgb=c;}' }); const FN = 96, fgeo = new T.CircleGeometry(1, FN), wob = a => 1 / (1 + .018 * sin(a * 3 + 1) + .012 * sin(a * 5)), face = free(lit(fgeo), fm), fb2 = free(fgeo, fm, [0, 0, -.074]); fm.side = T.DoubleSide; sl.add(face, fb2); const bkg = new T.BufferGeometry(), bp = new Float32Array((FN + 1) * 4 * 3), bi = []; for (let i = 0; i < FN; i++) for (let j = 0; j < 3; j++) { const a = i * 4 + j; bi.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); } bkg.setAttribute('position', new T.BufferAttribute(bp, 3)); bkg.setIndex(bi); lit(bkg); const bk = free(bkg, own(s, 'bark')); bk.material.side = T.DoubleSide; sl.add(bk); const cam = flex(97, 10), cml = free(cam, lamp(s, 0x59d84a), null, false); sl.add(cml); const dm = lamp(s, 0xff7a1e), dg = [0, 1].map(() => { const q = flex(97, 8), o = free(q, dm, null, false); sl.add(o); return [q, o]; });
    const nail = new T.Group(); nail.add(K.mesh(cyl(.0075, .070, 18).rotateZ(PI / 2), K.material('chrome'), [-.035, 0, 0]), K.mesh(cyl(.020, .007, 24).rotateZ(PI / 2), K.material('chrome'), [.002, 0, 0])); sl.add(nail); nb.scale.setScalar(1.35); nail.scale.setScalar(1.6); const NA = .62;
    const r = base({ g, at: { b: no, t: no, w: no, n: no, c: no, d: no, s: no, g: no }, own: { init(P) { r.S = LAB.TREE(P); r.k = ''; }, end: () => T0 + 12, draw(t) { const P = r.P, S = r.S, a = r.a = 6 + 20 * lin(t, T0, T0 + 12), H = r.H = S.H(a), Rm = r.R = S.R(a), Hu = H * UM, sw = .012 * sin(t * 1.1); trg.set((i, u) => { const y = u * Hu, c = max(0, 1 - pow(u, .9)); return [TX + sw * u * u * Hu * 2, TB - .01 + y, 0, (Rm / 1000 * UM * 2.3) * c + .0022 + .012 * Math.exp(-y / .02) * Rm / 100]; }); let q = 0; const wi = y => sw * (y / max(Hu, .1)) ** 2 * Hu * 2; S.N.forEach(o => { const ag = a - o.y, on = ag > 0 && a < o.dead + (o.dead < 90 ? .35 : 0) && o.h <= H + .02, old = step(ag, 14, 17), L = min(ag * .30, 1.1 + ag * .10) * UM * 1.05 * (1 - .10 * rn2(o.y)) * (1 - old), y = o.h * UM, lead = P.s === 'cut' && o.y === 11 && a > 14; void lead; for (let j = 0; j < NB; j++) { const az = o.y * 1.1 + j / NB * TAU + .25 * (rn2(q + 3) - .5), up = lerp(.95, .02, step(ag, 0, 9)) + .12 * (rn2(q + 8) - .5) + .015 * sin(t * 1.3 + q), l = on && o.h > 1.72 && L > .004 ? L * (.86 + .25 * rn2(q + 1)) : 0; if (l) { M.copy(mat(TX + wi(y), TB - .01 + y, 0, 0, az, 0, 1)).multiply(new T.Matrix4().makeRotationZ(up)).multiply(new T.Matrix4().makeScale(l, l, l)); BR.set(q, M); } else BR.set(q); q++; } }); BR.done(); TP.set(0, mat(TX + wi(Hu), TB - .012 + Hu - .015, 0, 0, 0, 0, .065)); TP.done();
      const tr0 = Rm / 1000 * UM * 2.3; nb.position.set(TX, by, tr0 + .046); line.scale.x = TX - RX - .04; line.position.set((TX + RX) / 2 + .0, by, .0); mt.position.set(RX + .04, by, -.02); tl.scale.x = TX - RX - .04; tl.position.set((TX + RX) / 2, TB - .01 + Hu, 0);
      const Ru = Rm * UR, ai = floor(a); for (let i = 0; i < 28; i++) UD.uR.value[i] = i <= ai ? S.ring[i] * UR : i === ai + 1 ? Ru + 1e-4 : 0; const fp = fgeo.attributes.position; fp.setXYZ(0, 0, 0, 0); for (let i = 0; i <= FN; i++) { const th = i / FN * TAU, k = Ru * wob(th); fp.setXYZ(i + 1, k * cos(th), k * sin(th), 0); const b = k + .010 + Ru * .06, rg = 1 + .05 * sin(th * 23) + .04 * sin(th * 37 + 1); [[k, .001], [lerp(k, b, .6), .006], [k + (b - k) * rg, -.012], [k + (b - k) * rg, -.075]].forEach(([q2, z], j) => { const o2 = (i * 4 + j) * 3; bp[o2] = q2 * cos(th); bp[o2 + 1] = q2 * sin(th); bp[o2 + 2] = z; }); } fp.needsUpdate = true; bkg.computeVertexNormals(); bkg.attributes.position.needsUpdate = true; cam.set((i, u) => { const th = u * TAU, k = Ru * wob(th); return [k * cos(th), k * sin(th), .003, .0035 + .0008 * sin(t * 4)]; }); dg.forEach(([q, o], i) => { o.visible = P.r === 'dry' && a > 15.05; const rr = S.ring[i ? 15 : 12] * UR; if (o.visible) q.set((k, u) => { const th = u * TAU, z = rr * wob(th); return [z * cos(th), z * sin(th), .002, .0022]; }); }); const rn = S.ring[6] * UR * 1.10 + .012; nail.position.set(rn * cos(NA), rn * sin(NA), .004); nail.rotation.z = NA;
      const Wd = (x, y) => [CX + x, CY + y * .987, CZ + .02 - y * .16], dr = P.r === 'dry' && a > 15.3 ? S.ring[14] * UR : 0; r.broke = P.s === 'cut' && a > 13.5; A7(r, X, { b: [TX + .04, by + .05, .10], t: [TX, TB + Hu + .04, 0], w: [RX + .03, TB + Hu, 0], n: Wd(rn * cos(NA) + .01, rn * sin(NA)), c: Wd(-Ru * .72, Ru * .72), d: dr ? Wd(-dr * .5, -dr * .87) : no, s: Wd(0, Ru + .02), g: r.broke && a < 17 ? [TX + .05, TB + S.top[14] * UM, .05] : no }); } } }); return r;
  };

  /* ---------- 4 nine months ---------- */
  const CRL = table2([[5, .25], [6, .5], [7, .95], [8, 1.6], [10, 3.1], [12, 5.4], [16, 11.6], [20, 16.4], [24, 21], [28, 25], [32, 28.5], [36, 32], [40, 36]]), LEN = table2([[5, .2], [6, .5], [8, 1.6], [10, 3.1], [12, 5.4], [13, 7.4], [14, 14.7], [16, 18.6], [20, 25.7], [24, 32.2], [28, 37.9], [32, 43], [36, 47.3], [40, 51]]), WGT = table2([[5, .1], [8, 1.5], [10, 35], [12, 58], [16, 146], [20, 331], [24, 670], [28, 1210], [32, 1953], [36, 2813], [40, 3619]]), WKS = [5, 6, 7, 8, 10, 12, 16, 22, 30, 40];
  LAB.BABY = P => { const sm = P.m === 'smoke'; return { crl: w => CRL(w) * (sm ? 1 - .02 * step(w, 14, 40) : 1), len: w => LEN(w) * (sm ? 1 - .02 * step(w, 14, 40) : 1), g: w => WGT(w) * (sm ? 1 - .055 * step(w, 14, 40) : 1) }; };
  const BSET = k => [k < 5 ? 'baby_a' : 'baby_b', 'b' + k], stages = (s, g) => { const L = WKS.map((_, k) => { const o = K.part(...BSET(k)); g.add(o); const b = new T.Box3().setFromObject(o), h = b.max.y - b.min.y; o.k = 1 / h; o.c = (b.max.y + b.min.y) / 2; o.cx = (b.max.x + b.min.x) / 2; return o; }); return w => { let k = 0; while (k < 9 && w > (WKS[k] + WKS[k + 1]) / 2) k++; L.forEach((o, i) => { o.visible = i === k; o.scale.setScalar(o.k); o.position.set(-o.cx * o.k, -o.c * o.k, 0); }); const o = L[k]; return [(-.035 - o.cx) * o.k, (-.16 - o.c) * o.k, .02]; }; };
  R.baby = (s, X) => {
    const g = group(s, X), WX = -.64, NP = 40, NA = 44, wg = new T.BufferGeometry(), VN = 2 * NP * (NA + 1), wp = new Float32Array(VN * 3), wc = new Float32Array(VN * 3), wi = [], cg = new T.BufferGeometry(), cp = new Float32Array(NP * 4 * 3), cc = new Float32Array(NP * 4 * 3), ci = []; for (let sd = 0; sd < 2; sd++) for (let i = 0; i < NP - 1; i++) for (let j = 0; j < NA; j++) { const a = sd * NP * (NA + 1) + i * (NA + 1) + j; wi.push(a, a + 1, a + NA + 1, a + 1, a + NA + 2, a + NA + 1); } for (let sd = 0; sd < 2; sd++) for (let i = 0; i < NP - 1; i++) { const a = sd * NP * 2 + i * 2; ci.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const wm = own(s, 'vwetp'); wm.side = T.DoubleSide; for (let i = 0; i < VN; i++) { const inn = i >= VN / 2, q = nz((i % (NA + 1)) * .09, floor(i / (NA + 1)) * .13, 1); wc.set(mixa(rgb(inn ? 0xc84a55 : 0xc8545a), rgb(inn ? 0xe0787c : 0x9e3440), clamp(.5 + q, 0, 1)), i * 3); } for (let i = 0; i < NP * 4; i++) cc.set(mixa(rgb(0xe8969a), rgb(0xcf6a72), rn2(i)), i * 3); [[wg, wp, wc, wi], [cg, cp, cc, ci]].forEach(([q, a, b, c]) => { q.setAttribute('position', new T.BufferAttribute(a, 3)); q.setAttribute('pc', new T.BufferAttribute(b, 3)); q.setIndex(c); lit(q); g.add(free(q, wm)); });
    plinth(s, g, WX, 0, .34, .07); g.add(K.mesh(cyl(.10, .02, 48), K.material('dark'), [WX, .08, -.03]), K.mesh(cyl(.018, .16, 24), K.material('steel'), [WX, .13, -.06]));
    const bg = new T.Group(), show = stages(s, bg); g.add(bg); const sac = K.mesh(sph(1, 60, 40), own(s, 'pond'), null, false); sac.material.color.setHex(0xffd9b8); sac.renderOrder = 8; g.add(sac); const pl = (() => { const q = new T.SphereGeometry(1, 48, 32), p = q.attributes.position; for (let i = 0; i < p.count; i++) { V1.fromBufferAttribute(p, i); const k = 1 + .10 * nz(V1.x * .8, V1.y * .8, V1.z * .8); p.setXYZ(i, V1.x * k, V1.y * k, V1.z * k); } q.computeVertexNormals(); const m = plain(s, 0x9a2030); return K.mesh(lit(q), m); })(); g.add(pl);
    const cdg = flex(70, 12), cdm = plain(s, 0xe8c4cc), cord = free(cdg, cdm); g.add(cord); const vs = [0, 1].map(i => { const q = flex(90, 6), o = free(q, plain(s, i ? 0x3a5ac0 : 0xc82030), null, false); g.add(o); return q; }), SP = many(s, g, sph(1, 10, 8), lamp(s, 0xffc21a), 16), SQ = many(s, g, sph(1, 10, 8), lamp(s, 0x5fb8ff), 16);
    const BX = .20, BY = .62, BR = .38, wb = windowBall(s, g, BX, BY, .16, BR), eb = new T.Group(), show2 = stages(s, eb); wb.add(eb);
    /* the placenta, enlarged: a branch with blood of the baby hangs in the blood of the mother */
    const vg = new T.Group(); wb.add(vg); const TW = [[[0, .30, 0], [0, .16, 0], [.02, .02, .02], [-.01, -.14, .03], [0, -.22, .02]], [[0, .16, 0], [-.10, .08, .03], [-.17, -.02, .05], [-.19, -.11, .04]], [[.01, .08, 0], [.11, .04, .03], [.18, -.05, .05], [.19, -.14, .03]], [[.01, -.02, .02], [-.07, -.09, .09], [-.10, -.18, .08]], [[0, .02, .02], [.08, -.08, .09], [.10, -.19, .07]]], hm = own(s, 'cwallg'), vr = plain(s, 0xd02434), vb = plain(s, 0x3f62cc); hm.color.setHex(0xf0a0a8); TW.forEach((p, i) => { const c = curve(p), P = c.getPoints(36), R0 = i ? .036 : .048, o = K.mesh(taper(P, P.map((_, k) => R0 * (k > 33 ? sqrt(max(.01, 1 - ((k - 33) / 3) ** 2)) : 1) * (1 - .18 * k / 36)), 18), hm, null, false); o.renderOrder = 6; vg.add(o); [1, -1].forEach(q => { const L = P.slice(0, 35).map((v, k) => new T.Vector3(v.x + q * .013 * cos(k * .35), v.y, v.z + q * .013 * sin(k * .35))); vg.add(K.mesh(taper(L, L.map((_, k) => .0085 * (1 - .3 * k / 35)), 8), q > 0 ? vr : vb, null, false)); }); }); const crv = TW.map(curve), RB = many(s, vg, lit(new T.TorusGeometry(.0105, .0072, 8, 16).scale(1, 1, .9)), plain(s, 0xd8202c), 130), OX = many(s, vg, sph(1, 10, 8), lamp(s, 0xffc21a), 60), CO = many(s, vg, sph(1, 10, 8), lamp(s, 0x5fb8ff), 40), SMK = many(s, vg, lit(new T.IcosahedronGeometry(1, 0)), plain(s, 0x2a2a2e), 34); const DV = Array.from({ length: 60 }, (_, i) => { const c = crv[i % 5], f = .25 + .7 * rn2(i + 3), p = c.getPoint(f), a = rn2(i + 9) * TAU; return [p, new T.Vector3(cos(a), .3 * (rn2(i) - .5), sin(a)).normalize()]; });
    const r = base({ g, at: { b: no, w: no, p: no, c: no, e: no, m: no, v: no, x: no, k: no }, own: { init(P) { r.S = LAB.BABY(P); }, end: () => T0 + 13, draw(t) { const P = r.P, S = r.S, w = r.w = 5 + 35 * lin(t, T0, T0 + 13), cr = S.crl(w), hb = .5 + .5 * sin(t * 14), sc = cr / 36 * .60, ih = max(.050, sc * .60 + .030), iw = max(.042, sc * .52 + .024), tk = lerp(.052, .022, step(w, 8, 34)), CY = .20 + ih + tk + .02; r.cr = cr;
      const prof = (u, h, k, nk) => { const a = PI * u, y = -cos(a); let q = sin(a) * (1 + .10 * y); return [k * q, h * y - nk * pow(1 - u, 6)]; }, put3 = (A, o, R1, y, th) => { A[o] = WX + R1 * cos(th); A[o + 1] = CY + y; A[o + 2] = R1 * sin(th) * .92; }; for (let i = 0; i < NP; i++) { const u = i / (NP - 1), O = prof(u, ih + tk, iw + tk, .05), I = prof(u, ih, iw, .0), nk = u < .16 ? .030 * smooth((.16 - u) / .16) : 0; O[0] += nk; for (let j = 0; j <= NA; j++) { const th = PI + PI * j / NA; put3(wp, (i * (NA + 1) + j) * 3, O[0], O[1], th); put3(wp, (NP * (NA + 1) + i * (NA + 1) + j) * 3, I[0], I[1], th); } for (let sd = 0; sd < 2; sd++) { const th = sd ? 0 : PI, o = (sd * NP * 2 + i * 2) * 3; put3(cp, o, O[0], O[1], th); put3(cp, o + 3, I[0], I[1], th); } } [wg, cg].forEach(q => { q.computeVertexNormals(); q.attributes.position.needsUpdate = true; }); if (r.flip === undefined) r.flip = 1; sac.position.set(WX, CY, 0); sac.scale.set(iw * .985, ih * .985, iw * .9);
      const nv = show(w), tn = PI * step(w, 27, 33), ks = max(.028, sc) * (1 + .004 * hb); bg.scale.setScalar(ks); bg.rotation.set(0, -.12, tn); const drift = (1 - step(w, 18, 34)) * .012 * step(w, 9, 12); bg.position.set(WX + drift * sin(t * .9), CY + drift * sin(t * 1.3) - .004, -.005 - iw * .04); const c1 = cos(tn), s1 = sin(tn), nx = WX + drift * sin(t * .9) + ks * (nv[0] * c1 - nv[1] * s1), ny = bg.position.y + ks * (nv[0] * s1 + nv[1] * c1), pa = 2.25, px = WX + iw * .80 * cos(pa), py = CY + ih * .80 * sin(pa), pz = -iw * .30, pr = lerp(.026, .125, step(w, 5, 30)); pl.position.set(px, py, pz); pl.rotation.z = pa - PI / 2 + .1; pl.scale.set(pr, pr * .30, pr * .85); const L1 = [[px, py, pz], [px + .30 * iw, py - .12 * ih, iw * .30], [WX + iw * .62, CY + ih * .10, iw * .52], [WX + iw * .55 * (tn > 1 ? -.2 : 1), CY - ih * .30, iw * .50], [nx + .10 * ks, ny, .14 * ks], [nx, ny, .06 * ks]], cc1 = curve(L1), rr = lerp(.0045, .016, step(w, 7, 32)); cdg.set((i, u) => { cc1.getPoint(u, V2); return [V2.x, V2.y, V2.z, rr]; }); vs.forEach((q, k) => q.set((i, u) => { cc1.getPoint(u, V2); const a = u * 34 + k * PI; return [V2.x + rr * .86 * cos(a), V2.y + rr * .86 * sin(a) * .8, V2.z + rr * .86 * sin(a), rr * .36]; })); for (let i = 0; i < 16; i++) { let f = (i / 16 + t * .16) % 1; cc1.getPoint(f, V2); SP.put(i, V2.x, V2.y, V2.z + rr * 1.1, P.m === 'smoke' && i % 3 === 0 ? 0 : rr * .42); cc1.getPoint(1 - f, V2); SQ.put(i, V2.x, V2.y, V2.z - rr * .2, rr * .40); } SP.done(); SQ.done();
      const baby = P.z === 'baby'; eb.visible = baby; vg.visible = !baby; if (baby) { show2(w); eb.scale.setScalar(.58 * (1 + .004 * hb)); eb.rotation.y = -.15 + .35 * sin(t * .4); } else { vg.rotation.y = .15 * sin(t * .3); const sm = P.m === 'smoke'; for (let i = 0; i < 130; i++) { const a = rn2(i) * TAU + t * .10 * (i % 2 ? 1 : -1), q = lerp(.10, .30, sqrt(rn2(i + 200))), y = lerp(-.30, .22, (rn2(i + 400) + t * .03) % 1), k = q * q + y * y < .108 && y < .20 ? 1 : 0; RB.set(i, k ? mat(q * cos(a), y, q * sin(a), i + t * .3, i * 2, t * .2 + i, .95) : null); } RB.done(); for (let i = 0; i < 60; i++) { const [p, d] = DV[i], f = (rn2(i + 70) + t * .22) % 1, R1 = lerp(.11, .008, smooth(f)); OX.put(i, p.x + d.x * R1, p.y + d.y * R1, p.z + d.z * R1, sm && i % 5 < 2 ? 0 : .0072); if (i < 40) CO.put(i, p.x - d.x * (.12 - R1), p.y - d.y * (.12 - R1) + .01, p.z - d.z * (.12 - R1), .0062); if (i < 34) SMK.put(i, p.x + d.z * R1, p.y + d.y * R1 - .02, p.z - d.x * R1, sm ? .0085 : 0); } OX.done(); CO.done(); SMK.done(); }
      r.st = w < 9.99 ? 'embryo' : 'fetus'; A7(r, X, { b: [WX + .05 * sc, CY - (tn > 1 ? -.1 : .1) * sc, iw * .5], w: [WX + (iw + tk) * .55, CY + (ih + tk) * .84, 0], p: w < 11 ? no : [px, py + .02, .02], c: w < 11 ? no : [WX + iw * .62, CY + ih * .10, iw * .55], e: baby ? [BX, BY + BR, .16] : no, m: !baby ? [BX - .22, BY - .22, .28] : no, v: !baby ? [BX, BY + .17, .22] : no, x: !baby ? [BX + .17, BY + .03, .26] : no, k: !baby && P.m === 'smoke' ? [BX, BY - .30, .3] : no }); } } }); return r;
  };

  /* ---------- 5 growing up ---------- */
  const CDC = { boy: [[2, 86.9], [3, 95.3], [4, 102.5], [5, 109.2], [6, 115.7], [7, 122.0], [8, 128.1], [9, 133.7], [10, 138.8], [11, 143.7], [12, 149.3], [13, 156.4], [14, 164.1], [15, 170.1], [16, 173.6], [17, 175.3], [18, 176.2], [19, 176.6], [20, 176.8]], girl: [[2, 85.4], [3, 94.2], [4, 101.0], [5, 108.0], [6, 115.0], [7, 121.7], [8, 127.8], [9, 133.1], [10, 138.2], [11, 144.2], [12, 151.5], [13, 157.3], [14, 160.5], [15, 161.9], [16, 162.5], [17, 162.9], [18, 163.1], [19, 163.2], [20, 163.3]] }, HC = { boy: table2(CDC.boy), girl: table2(CDC.girl) };
  LAB.GROW = P => { const sh = { early: 1.5, mid: 0, late: -1.5 }[P.c], c0 = P.s === 'girl' ? 5 : 6, warp = a => a + sh * step(a, c0, c0 + 6) * (1 - step(a, c0 + 9, 20)), H = a => HC[P.s](warp(a)), v = a => (H(min(20, a + .5)) - H(max(2, a - .5))) / (min(20, a + .5) - max(2, a - .5)); let pk = 9, best = 0; for (let a = 8; a < 18; a += .05) if (v(a) > best) { best = v(a); pk = a; } return { H, v, warp, pk, best }; };
  const HR = table2([[2, .205], [4, .182], [6, .168], [10, .150], [14, .137], [20, .130]]), LR = table2([[2, .385], [4, .42], [6, .445], [10, .47], [14, .485], [20, .48]]), AR = table2([[2, .37], [6, .40], [12, .43], [20, .44]]);
  const figure = (s, g, sex, shirt, jeans, shoes) => { const F = new T.Group(), cm = own(s, 'vcloth'), jm = own(s, 'vcloth'), sm = own(s, 'vcloth'), girl = sex === 'girl' ? 1 : 0; cm.color.setHex(shirt); jm.color.setHex(jeans); sm.color.setHex(shoes); const head = K.part('person', 'head' + girl), body = K.part('person', 'shirt', { vcloth: cm }), S = [1, -1].map(q => { const o = { arm: new T.Group(), leg: K.part('person', 'leg', { vcloth: jm }), shoe: K.part('person', 'shoe', { vcloth: sm }), a: K.part('person', 'arm'), sl: K.part('person', 'sleeve', { vcloth: cm }), q }; o.cap = K.mesh(sph(1, 24, 16), cm); { const e = o.cap.geometry; e.setAttribute('pc', new T.BufferAttribute(new Float32Array(e.attributes.position.count * 3).fill(.97), 3)); } o.arm.add(o.a, o.sl, o.cap); F.add(o.arm, o.leg, o.shoe); return o; }); const seat = K.mesh(sph(1, 30, 20), jm); jm.userData.seat = 1; const sg = seat.geometry; sg.setAttribute('pc', new T.BufferAttribute(new Float32Array(sg.attributes.position.count * 3).fill(.97), 3)); F.add(head, body, seat); g.add(F);
    F.pose = (age, H, bio, t) => { const hr = HR(age), hd = H * hr, chin = H - hd, sho = chin - H * lerp(.012, .040, step(age, 2, 12)), hip = H * LR(age), tor = sho - hip, pu = step(bio, 10, 17), hw = H * (girl ? lerp(.106, .102, pu) : lerp(.106, .121, pu)), br = .006 * sin(t * 1.7); head.position.set(hd * .10, chin, 0); head.scale.set(hd * .98, hd * .955, hd * .98); head.rotation.y = .10 * sin(t * .6 + age); const wz = girl ? lerp(1, .92, pu) : 1, dx = H * lerp(.60, .54, step(age, 2, 14)); body.position.set(0, hip, 0); body.scale.set(dx * (1 + br), tor * .955, hw / .272 * wz); seat.position.set(-.004 * H, hip - .004 * H, 0); seat.scale.set(dx * .150, H * .060, hw * .72 * (girl ? lerp(1, 1.06, pu) : 1)); S.forEach(({ arm, a, sl, cap, leg, shoe, q }) => { const al = H * AR(age), th = H * lerp(.52, girl ? .43 : .50, step(age, 2, 14)); arm.position.set(0, sho - H * .058, q * hw * .80); arm.rotation.set(-q * (.13 + .02 * sin(t * 1.7)), 0, .06 + .03 * sin(t * .9 + q)); arm.rotation.order = 'XYZ'; a.scale.set(th, al, th * q); a.position.y = -.010 * H; sl.scale.set(H * .52, al * .40, H * .52); cap.scale.set(H * .0325, H * .026, H * .0345); const lz = q * hw * .37; leg.position.set(0, hip, lz); leg.scale.set(H * lerp(.52, .46, step(age, 2, 14)), (hip - H * .028) / .95, H * lerp(.52, .46, step(age, 2, 14))); shoe.position.set(0, 0, lz * 1.04); shoe.scale.setScalar(H * lerp(.50, .45, step(age, 2, 16))); shoe.rotation.y = -q * .16; }); }; return F; };
  R.grow = (s, X) => {
    const g = group(s, X), x0 = -1.26, x1 = .48, UM = .66, FY = .07, WZ = -.30, W = x1 - x0, AX = a => lerp(-1.02, .32, (a - 2) / 18); slab(s, g, W, .06, .84, (x0 + x1) / 2, .03, .08, 'white'); slab(s, g, W - .04, .012, .80, (x0 + x1) / 2, .062, .08, 'satin'); slab(s, g, W + .002, .006, .004, (x0 + x1) / 2, .046, .502, lamp(s, 0x12b5d6)); const HM = 1.96, WH = HM * UM; slab(s, g, W, WH + .05, .035, (x0 + x1) / 2, FY + (WH + .05) / 2 - .01, WZ - .022, 'white'); const wm = K.screen(1880, round(1880 * WH / (W - .04))); s.own.push(wm); const wp = K.mesh(new T.PlaneGeometry(W - .04, WH), wm, [(x0 + x1) / 2, FY + WH / 2, WZ], false); g.add(wp); const PWX = 1880 / (W - .04), xp = x => (x - x0 - .02) * PWX; slab(s, g, W + .01, .02, .06, (x0 + x1) / 2, FY + WH + .045, WZ - .015, 'dark');
    const TR = AX(20) - AX(2); slab(s, g, TR + .1, .004, .03, (AX(2) + AX(20)) / 2, .0695, .07, 'dark'); const disc = new T.Group(); disc.add(K.mesh(cyl(.150, .012, 64), K.material('dark'), [0, .006, 0]), K.mesh(lit(new T.TorusGeometry(.148, .005, 10, 72).rotateX(PI / 2)), lamp(s, 0xffb400), [0, .012, 0], false)); g.add(disc); const AG = [2, 6, 10, 14], SC = { girl: [0x7a4fd0, 0x2c4a7a, 0xe8e8ee], boy: [0x1f7fd0, 0x3a4048, 0xd84a2a] }, ST = {}, rg = AG.map(a => { const o = K.mesh(cyl(.125, .006, 56), K.material('white'), [AX(a), .071, -.10]); o.visible = false; g.add(o); return o; }), mk = K.mesh(sph(.013, 16, 12), lamp(s, 0xffb400), null, false); g.add(mk); ['girl', 'boy'].forEach(q => { const c = SC[q]; ST[q] = { live: figure(s, g, q, ...c), old: null }; ST[q].old = AG.map(() => figure(s, g, q, c[0], c[1], c[2])); });
    const r = base({ g, at: { a: no, t: no, h: no, p: no, s: no, o: no }, own: { init(P) { r.S = LAB.GROW(P); }, end: () => T0 + 13, draw(t) { const P = r.P, S = r.S, a = r.a = 2 + 18 * lin(t, T0, T0 + 13), H = r.H = S.H(a), Hu = H / 100 * UM; for (const q in ST) { const on = q === P.s; ST[q].live.visible = on; ST[q].old.forEach((o, i) => { o.visible = on && a > AG[i] + 1.75; if (o.visible) { const h = S.H(AG[i]) / 100 * UM; o.position.set(AX(AG[i]), .074, -.10); o.rotation.y = -PI / 2 + .05; o.pose(AG[i], h, S.warp(AG[i]), i); } }); } rg.forEach((o, i) => { o.visible = a > AG[i] + 1.75; }); const L = ST[P.s].live, x = AX(a), z = .07; L.position.set(x, .082, z); L.rotation.y = -PI / 2 + .12 * sin(t * .5); L.pose(a, Hu, S.warp(a), t); disc.position.set(x, .070, z); mk.position.set(x, FY + Hu, WZ + .006);
      wm.set([P.s, P.c, round(a * 12)].join(), (c, CW, CH) => { c.fillStyle = '#0b2130'; c.fillRect(0, 0, CW, CH); const Y = h => CH * (1 - h / 100 / HM); for (let h = 10; h <= 190; h += 10) { const big = h % 50 === 0; c.strokeStyle = big ? 'rgba(140,215,240,.55)' : 'rgba(140,190,210,.18)'; c.lineWidth = big ? 4 : 2; c.beginPath(); c.moveTo(0, Y(h)); c.lineTo(CW, Y(h)); c.stroke(); if (big) LAB.txt(c, h + ' cm', 14, Y(h) - 24, 38, '#bfe6f2', 720, 'left'); } for (let y = 2; y <= 20; y += 2) { c.strokeStyle = 'rgba(140,190,210,.18)'; c.lineWidth = 2; c.beginPath(); c.moveTo(xp(AX(y)), 0); c.lineTo(xp(AX(y)), CH); c.stroke(); } if (P.c !== 'mid') { const M0 = LAB.GROW({ s: P.s, c: 'mid' }); c.setLineDash([16, 14]); c.strokeStyle = 'rgba(191,230,242,.75)'; c.lineWidth = 5; c.beginPath(); for (let y = 2; y <= 20; y += .25) c.lineTo(xp(AX(y)), Y(M0.H(y))); c.stroke(); c.setLineDash([]); } c.strokeStyle = '#ffc93c'; c.lineWidth = 11; c.lineJoin = 'round'; c.beginPath(); for (let y = 2; y <= a; y += .1) c.lineTo(xp(AX(y)), Y(S.H(y))); c.lineTo(xp(x), Y(H)); c.stroke(); });
      r.heads = 1 / HR(a); r.v = S.v(a); const pkx = AX(S.pk); A7(r, X, { a: [x, .082 + Hu + .02, z], t: [x, .082 + Hu * (1 - HR(a) / 2), z + .08], h: no, p: a > S.pk + .6 ? [pkx, FY + S.H(S.pk) / 100 * UM + .02, WZ + .02] : no, s: a > 4 ? [AX(2), .074 + S.H(2) / 100 * UM + .01, 0] : no, o: P.c !== 'mid' ? [AX(17.6), FY + S.H(17.6) / 100 * UM + .05, WZ + .02] : no }); } } }); return r;
  };
})();
/* ===== tabs ===== */
(function () {
  const LAB = window.LAB, F = LAB.fmt, vec = f => v => v.set(...f()), T0 = LAB.T0, C = LAB.C, { min, max, round, floor } = Math, OK = '#7fe0a0', D = [1.14, -.60, -.42], no = [0, -9, 0];
  const manual = () => LAB.app.mode === 'manual', opt = (v, label) => ({ v, label }), wipe = o => { for (const k in o) delete o[k]; }, LAST = (got, n, none) => { const q = Object.values(got).slice(-n); return q.length ? q : [none]; }, eq = s => s.done ? 'equation rest' : 'equation', num = v => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const std = (s, got, end) => ({ clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, onParam(k) { if (k !== 'v') return 'play'; s.t = min(s.P.v, end()); s.done = s.t >= end() - 1e-6; LAB.app.playing = false; return ''; } });
  const time = (label, end, fmt) => ({ key: 'v', type: 'time', label, min: 0, max: end, step: .05, def: 0, fmt });
  LAB.std = std;

  const cap = v => v[0].toUpperCase() + v.slice(1), DUR = LAB.DUR;

  /* the steps of a story on the display; the running step is bright */
  const story = (mon, key, title, rows, i, foot) => LAB.board(mon, key, { title, rows: rows.map(([a, b], j) => [(j + 1) + '  ' + a, b, j === i ? C.E : C.P, j === i]), foot, px: 42, big: 38 });
  /* one or two curves: [values from 0 to 1 of the time, colour, name] */
  const plot = (mon, key, o) => mon.set(key, (g, W, H) => { const x = 104, y = 92, w = W - 160, h = 300, Y = v => y + h * (o.max - v) / (o.max - o.min); LAB.txt(g, o.title, 48, 46, 44, C.T, 760, 'left'); g.fillStyle = '#0d2434'; g.fillRect(x, y, w, h); g.lineWidth = 2; o.ticks.forEach(v => { g.strokeStyle = v === o.mark ? '#5fc9e6' : 'rgba(147,173,186,.22)'; g.beginPath(); g.moveTo(x, Y(v)); g.lineTo(x + w, Y(v)); g.stroke(); LAB.txt(g, String(v).replace('-', '−'), x - 14, Y(v), 34, C.M, 700, 'right'); }); LAB.txt(g, o.unit, x + w, y + h + 28, 34, C.M, 650, 'right'); o.lines.forEach(([L, c]) => { g.strokeStyle = c; g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath(); L.forEach(([u, v], i) => { i ? g.lineTo(x + w * u, Y(v)) : g.moveTo(x + w * u, Y(v)); }); g.stroke(); }); LAB.txt(g, o.foot, W / 2, H - 54, 54, C.E, 800); });
  const VIEW = { cam: { target: [.10, .62, 0], dir: [.02, .22, 1], w: 3.0, h: 1.72, wNarrow: 2.02, tNarrow: [-.28, .44, 0] } };



  /* ---------- 1 ---------- */
  const TN = { normal: 'normal', none: 'none', extra: 'extra' }, E1 = T0 + 11;
  LAB.tabs.push({
    nav: 'Tadpole to frog', title: 'Is growing the same as becoming a frog?', startLabel: 'Start 20 weeks', again: 'Start again', hold: 2.2, table: true, tableTitle: 'Your tadpoles',
    explain: 'The idea: growth means getting bigger. Development means changing the shape and getting new parts. The tank shows the real change in size. Above it you see the same animal, always enlarged, so that you can compare its shape.',
    params: [{ key: 'h', type: 'choice', label: 'Thyroid hormone', def: 'normal', options: [opt('normal', 'Normal'), opt('none', 'None'), opt('extra', 'Extra, from week 2')] }, { key: 'c', type: 'choice', label: 'Water', def: 22, options: [opt(22, 'Warm, 22 °C'), opt(15, 'Cool, 15 °C')] }, time('Move through time', E1, () => 'week ' + F(LAB.app.sim.w(), 1))],
    reads: [{ k: 'w', label: 'Week', c: 'cyan' }, { k: 'l', label: 'Length', c: 'teal' }, { k: 'd', label: 'Changed into a frog', c: 'amber' }, { k: 'p', label: 'New parts', c: 'net' }],
    steps: ['Watch the ruler on the tank. When is the animal longest?', 'Look at the animal above. Which legs come first, the front or the hind legs?', 'What happens to the tail? Is it cut off or taken in by the body?', 'Take away the hormone. Does the tadpole still grow? Does it still develop?', 'Give extra hormone early. What kind of frog do you get, and why?'],
    remember: ['Growth: the body gets bigger. Development: the body changes and gets new parts.', 'Both usually go together, but they are controlled separately.', 'Hormones are messengers in the blood. The thyroid hormone starts the change from tadpole to frog.'],
    auto: [{ set: { h: 'normal', c: 22 }, say: 'It grows first and then changes into a frog.' }, { set: { h: 'none', c: 22 }, say: 'Without the hormone: a giant tadpole, but no frog.' }, { set: { h: 'extra', c: 22 }, say: 'Extra hormone: a frog very early, and a tiny one.' }],
    note: 'Experiments of this kind were done with frogs from 1912 on (Gudernatsch, Allen). Tadpoles without a thyroid gland keep growing for a long time and stay tadpoles. The weeks and lengths here are typical values, rounded; in nature they depend strongly on the kind of frog, the food and the water. After week 20 the experiment stops.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.tadpole(s, 0), mon = s.display(...D), got = {}, frog = () => r.D > .995, parts = () => r.D < .22 ? 'none' : r.D < .66 ? 'hind legs' : r.D < .995 ? '4 legs, lungs' : 'all';
      Object.assign(s, std(s, got, () => E1), VIEW, { w: () => r.w || 0, targets: () => [r.g], after() { if (manual()) { const k = s.P.h + s.P.c; delete got[k]; got[k] = [TN[s.P.h], s.P.c + ' °C', F(r.mm, 0) + ' mm', frog() ? 'week ' + F(r.S.end, 0) : 'never']; } },
        sync() { r.draw(s.t); const n = Math.floor(r.w * 4), A = [], B = []; for (let i = 0; i <= n; i++) { A.push([i / 80, r.S.mm(i / 4)]); B.push([i / 80, r.S.D(i / 4) * 100]); } A.push([r.w / 20, r.mm]); B.push([r.w / 20, r.D * 100]); plot(mon, [s.P.h, s.P.c, n].join(), { title: 'Blue: length in mm · Yellow: shape in %', min: 0, max: 100, ticks: [0, 25, 50, 75, 100], unit: '20 weeks', lines: [[A, '#5fd0f0'], [B, '#ffc93c']], foot: frog() ? `A FROG, ${F(r.mm, 0)} MM LONG` : s.done ? `A TADPOLE, ${F(r.mm, 0)} MM LONG` : `${F(r.mm, 0)} MM · ${F(r.D * 100, 0)} % FROG` }); },
        read() { const h = s.P.h, d = r.D; return { r: { w: F(r.w, 1), l: F(r.mm, 0) + ' mm', d: F(d * 100, 0) + ' %', p: parts() }, table: { head: ['Hormone', 'Water', 'Length', { t: 'Frog', c: 'amber' }], rows: LAST(got, 4, ['–', '–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'A young tadpole, 10 mm long', 'It has gills and a tail and eats algae.'] : s.done ? [eq(s), h === 'none' ? 'Growth without development' : h === 'extra' ? 'Early development, little growth' : 'First growth, then development', h === 'none' ? 'The tadpole is bigger than all others, but it never became a frog.' : h === 'extra' ? `A complete frog after week ${F(r.S.end, 0)}, but only ${F(r.mm, 0)} mm long. It had no time to grow.` : `A frog after ${F(r.S.end, 0)} weeks. It is shorter than the tadpole, because the tail is gone.`] : frog() ? ['equation', 'A young frog', 'It breathes with lungs and can leave the water. Now it will grow for years.'] : h === 'none' && r.w > 5 ? ['equation', 'It gets longer, but no legs grow', 'The signal for the change is missing.'] : d < .2 ? ['equation', 'It grows', 'Its shape hardly changes yet.'] : d < .66 ? ['equation', 'The hind legs grow', 'The animal is almost at its full length.'] : d < .78 ? ['equation', 'The front legs come out', 'They grew hidden under the skin.'] : ['equation', 'The tail gets shorter', 'The body takes it in and uses the material again.'] }; },
        labels: [{ cls: 'gold', pr: 8, text: () => frog() ? 'Frog, enlarged' : 'Same animal, enlarged', at: vec(() => r.at.a), lift: 20 }, { cls: 'teal', pr: 7, text: 'Tail', at: vec(() => r.at.t), lift: 18 }, { cls: 'net', pr: 9, text: 'Hind legs', at: vec(() => r.at.h), lift: -26 }, { cls: 'net', pr: 8, text: 'Front legs', at: vec(() => r.at.f), lift: -30 }, { cls: 'cyan', pr: 8, text: () => 'Real change in size: ' + F(r.mm, 0) + ' mm', at: vec(() => r.at.b), lift: 10 }, { cls: 'gold', pr: 6, text: 'Hormone', at: vec(() => r.at.d), lift: -20 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 2 ---------- */
  const E2 = T0 + 9, CN = { none: 'nothing', tip: 'the tip', base: 'the base' }, LN = { left: 'left', right: 'right', top: 'above' };
  LAB.tabs.push({
    nav: 'Bend to the light', title: 'How does a plant turn without muscles?', startLabel: 'Switch on the lamp', again: 'Try again', hold: 2.2, table: true, tableTitle: 'Your seedlings',
    explain: 'The idea: a plant moves by growing. The tip of the seedling feels the light and sends a growth hormone, auxin, down the shaded side. There the cells become longer, so the seedling bends to the light. The round window shows cells from both sides.',
    params: [{ key: 'c', type: 'choice', label: 'Cover', def: 'none', options: [opt('none', 'Nothing'), opt('tip', 'The tip'), opt('base', 'The base')] }, { key: 'l', type: 'choice', label: 'Light from', def: 'left', options: [opt('left', 'Left'), opt('right', 'Right'), opt('top', 'Above')] }, time('Move through time', E2, () => 'hour ' + F(LAB.app.sim.h(), 1))],
    reads: [{ k: 'h', label: 'Hour', c: 'cyan' }, { k: 'a', label: 'Bend', c: 'amber' }, { k: 'x', label: 'Cells, light side', c: 'teal' }, { k: 'y', label: 'Cells, dark side', c: 'net' }],
    steps: ['Follow the orange dots. On which side do they collect: in the light or in the shade?', 'Look at the lines on the seedling. Where do the cells get longer?', 'Cover the tip. Then cover the base. Which part feels the light?', 'Light from the right, then from above. Predict first what will happen.', 'Why do house plants lean to the window, and what happens if you turn the pot?'],
    remember: ['Plants react to their surroundings by growing in a certain direction. Growing to the light is called phototropism.', 'Auxin is a growth hormone. More auxin in the shoot makes the cells longer.', 'The tip feels the light. The bend happens lower down.'],
    auto: [{ set: { c: 'none', l: 'left' }, say: 'The shaded side grows faster: the seedling bends.' }, { set: { c: 'tip', l: 'left' }, say: 'With a cap on the tip it cannot feel the light.' }, { set: { c: 'base', l: 'right' }, say: 'With a covered base it bends as usual.' }],
    note: 'After an experiment by Charles and Francis Darwin with grass seedlings (1880). The hormone was found later and named auxin. The seedling is enlarged about ten times; the lines show cells much larger than they are. The bend per hour and the cell lengths are typical values, made simple. Cells under a cap still get auxin, but the same amount on both sides.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.bend(s, 0), mon = s.display(...D), got = {}, sd = () => LAB.BEND(s.P).side, bd = () => LAB.BEND(s.P).bend;
      Object.assign(s, std(s, got, () => E2), VIEW, { h: () => r.h || 0, targets: () => [r.g], after() { if (manual()) { const k = s.P.c + s.P.l; delete got[k]; got[k] = [CN[s.P.c], LN[s.P.l], r.ang > 5 ? F(r.ang, 0) + '°' : 'straight']; } },
        sync() { r.draw(s.t); const a = r.cell; LAB.board(mon, [s.P.c, s.P.l, round(r.ang), round(r.h * 2)].join(), { title: 'After ' + F(r.h, 0) + ' hours', rows: [[sd() ? 'Cells on the light side' : 'Cells on the left', F(a[0], 0) + ' µm', '#ffd95a'], [sd() ? 'Cells on the dark side' : 'Cells on the right', F(a[1], 0) + ' µm', '#8fd0ff', !!bd()], ['Bend', F(r.ang, 0) + '°', C.E]], foot: s.P.c === 'tip' ? 'THE TIP IS IN THE DARK' : !sd() ? 'BOTH SIDES GROW EQUALLY' : r.ang > 5 ? 'BENDING TO THE LIGHT' : 'THE LAMP IS ON', px: 40, big: 48 }); },
        read() { const a = r.cell, u = v => F(v, 0) + ' µm'; return { r: { h: F(r.h, 1), a: F(r.ang, 0) + '°', x: u(a[0]), y: u(a[1]) }, table: { head: ['Covered', 'Light', { t: 'Bend', c: 'amber' }], rows: LAST(got, 5, ['–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'A straight grass seedling', 'It has grown in the dark for a few days.'] : s.done ? [eq(s), bd() ? `Bent by ${F(r.ang, 0)}° to the light` : 'It stayed straight', bd() ? s.P.c === 'base' ? 'The base does not need light. The tip has felt it.' : 'The cells on the dark side became longer than those on the light side.' : s.P.c === 'tip' ? 'The tip could not feel from where the light came.' : 'With light from above both sides get the same amount of auxin.'] : bd() ? ['equation', r.h < 1.2 ? 'Auxin moves to the shaded side' : 'The dark side grows faster', r.h < 1.2 ? 'Watch the orange dots.' : 'So the seedling must bend. It is not pulled by the light.'] : ['equation', 'Both sides grow equally', s.P.c === 'tip' ? 'The cap keeps the light away from the tip.' : 'It grows straight up.'] }; },
        labels: [{ cls: 'gold', pr: 8, text: 'Tip: feels the light', at: vec(() => r.at.t), lift: 24 }, { cls: 'cyan', pr: 9, text: 'Cap', at: vec(() => r.at.c), lift: 20 }, { cls: 'teal', pr: 7, text: () => bd() ? 'Here it bends' : 'Here it grows', at: vec(() => r.at.z), lift: -30 }, { cls: 'cyan', pr: 9, text: 'Cover', at: vec(() => r.at.k), lift: -30 }, { cls: 'gold', pr: 5, text: 'Lamp', at: vec(() => r.at.l), lift: 10 }, { cls: 'gold', pr: 8, text: () => sd() ? 'Light side' : 'Left', at: vec(() => r.at.b), lift: 12 }, { cls: 'net', pr: 9, text: () => sd() ? 'Dark side' : 'Right', at: vec(() => r.at.d), lift: 12 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  const E3 = T0 + 12;
  LAB.tabs.push({
    nav: 'A tree grows', title: 'Will the nest box move up?', startLabel: 'Grow 20 years', again: 'Grow again', hold: 2.4, table: true, tableTitle: 'Your trees',
    explain: 'The idea: a tree does not stretch like you. It gets taller only at its tips and thicker only in a thin layer under the bark. A nest box hangs 1.5 m above the ground, held by a nail. The slice shows the trunk at the nest box.',
    params: [{ key: 'r', type: 'choice', label: 'Rain', def: 'good', options: [opt('good', 'Enough every year'), opt('dry', '3 dry years')] }, { key: 's', type: 'choice', label: 'The top of the tree', def: 'ok', options: [opt('ok', 'Stays healthy'), opt('cut', 'Breaks in a storm')] }, time('Move through the years', E3, () => 'age ' + F(Math.floor(LAB.app.sim.a()), 0))],
    reads: [{ k: 'a', label: 'Age', c: 'cyan' }, { k: 'h', label: 'Height', c: 'amber' }, { k: 'd', label: 'Trunk, across', c: 'teal' }, { k: 'n', label: 'Nest box', c: 'net' }],
    steps: ['Guess first: how high will the nest box be when the tree is 26 years old?', 'Look at the slice. Where is the newest wood: in the middle or outside?', 'What happens to the nail?', 'Choose dry years. Find them in the slice. How old was the tree then?', 'Let the top break. How does the tree go on growing?'],
    remember: ['Plants grow at special places: in the tips of shoots and roots, and in a layer under the bark, the cambium.', 'Each year the cambium makes one ring: light wood in spring, dark wood in summer.', 'Many animals stop growing. A tree grows as long as it lives.'],
    auto: [{ set: { r: 'good', s: 'ok' }, say: 'The tree gets 8 metres taller. The nest box stays.' }, { set: { r: 'dry', s: 'ok' }, say: 'Dry years leave narrow rings.' }, { set: { r: 'good', s: 'cut' }, say: 'A broken top: a side branch takes over.' }],
    note: 'A pine with typical growth of about 40 cm in height and 4 mm in ring width a year. Trunk, nail and nest box are drawn thicker than in life; the slice is enlarged. In the storm at age 13 the tree loses its youngest shoots, and a side branch becomes the new top. The rings form where winters are cold; many tropical trees have no clear rings. Real tree owners hang boxes with bands or special nails that do little harm.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.tree(s, 0), mon = s.display(...D), got = {}, dry = () => s.P.r === 'dry';
      Object.assign(s, std(s, got, () => E3), VIEW, { a: () => r.a || 6, targets: () => [r.g], after() { if (manual()) { const k = s.P.r + s.P.s; delete got[k]; got[k] = [dry() ? '3 dry years' : 'enough', s.P.s === 'cut' ? 'broken' : 'healthy', F(r.H, 1) + ' m', '1.5 m']; } },
        sync() { r.draw(s.t); const n = Math.floor(r.a), L = []; for (let y = 6; y <= n; y++) L.push([(y - 6) / 20, r.S.H(y)]); L.push([(r.a - 6) / 20, r.H]); plot(mon, [s.P.r, s.P.s, round(r.a * 8)].join(), { title: 'Yellow: tree · Blue: nest box (m)', min: 0, max: 12, ticks: [0, 3, 6, 9, 12], unit: 'age 26', lines: [[[[0, 1.5], [(r.a - 6) / 20, 1.5]], '#5fd0f0'], [L, '#ffc93c']], foot: `AGE ${n}: TREE ${F(r.H, 1)} M, BOX 1.5 M` }); },
        read() { const a = Math.floor(r.a), d = r.a, br = s.P.s === 'cut'; return { r: { a: a + ' years', h: F(r.H, 1) + ' m', d: F(r.R / 5, 1) + ' cm', n: '1.5 m' }, table: { head: ['Rain', 'Top', 'Tree', { t: 'Box', c: 'amber' }], rows: LAST(got, 4, ['–', '–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'A pine, 6 years old', 'A nest box is nailed to its trunk at 1.5 m.'] : s.done ? [eq(s), 'The nest box is still at 1.5 m', `The tree grew to ${F(r.H, 1)} m, but only at its tips. The trunk grew thicker around the nail.`] : br && d >= 13.5 && d < 17 ? ['equation', 'The top has broken off', 'A side branch turns up and becomes the new top. That costs time.'] : dry() && d >= 12 && d < 15.3 ? ['equation', 'A dry year', 'Little water means little growth: a narrow ring and a short shoot.'] : ['equation', 'New shoots at the top, new wood outside', 'Every year adds one floor of branches and one ring.'] }; },
        labels: [{ cls: 'net', pr: 9, text: 'Nest box: 1.5 m', at: vec(() => r.at.b), lift: -34 }, { cls: 'gold', pr: 8, text: () => 'Top: ' + F(r.H, 1) + ' m', at: vec(() => r.at.t), lift: 10 }, { cls: 'gold', pr: 9, text: 'Broken off here', at: vec(() => r.at.g), lift: 34 }, { cls: 'cyan', pr: 7, text: 'Nail', at: vec(() => r.at.n), lift: 34 }, { cls: 'teal', pr: 8, text: 'Growing layer', at: vec(() => r.at.c), lift: 26 }, { cls: 'gold', pr: 9, text: 'Dry years: narrow rings', at: vec(() => r.at.d), lift: -76 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 4 ---------- */
  const E4 = T0 + 13;
  LAB.tabs.push({
    nav: 'Before birth', title: 'What happens in the nine months before birth?', startLabel: 'Start in week 5', again: 'Start again', hold: 2.4, table: true, tableTitle: 'Your births',
    explain: 'The idea: before birth development comes first and growth comes later. On the left you see the womb and the baby with their true change in size. The round window always enlarges the baby to the same size, so that you can see how its shape changes.',
    params: [{ key: 'z', type: 'choice', label: 'The window shows', def: 'baby', options: [opt('baby', 'The baby, enlarged'), opt('pla', 'Inside the placenta')] }, { key: 'm', type: 'choice', label: 'The mother', def: 'well', options: [opt('well', 'Lives healthily'), opt('smoke', 'Smokes')] }, time('Move through the weeks', E4, () => 'week ' + F(Math.floor(LAB.app.sim.w() + 1e-6), 0))],
    reads: [{ k: 'w', label: 'Week of pregnancy', c: 'cyan' }, { k: 'l', label: 'Length', c: 'teal' }, { k: 'g', label: 'Weight', c: 'amber' }, { k: 'n', label: 'What is new', c: 'net' }],
    steps: ['Watch the round window. By which week can you see arms, legs and fingers?', 'Compare with the left side. When does the baby grow most?', 'Compare the size of the head with the body in week 8 and in week 40.', 'Open the window into the placenta. Does the blood of mother and baby mix?', 'What reaches the baby when the mother smokes? What does that do to its weight?'],
    remember: ['Until about week 10 it is called an embryo: all organs are laid out. After that it is a fetus: it mainly grows and matures.', 'The placenta brings food and oxygen to the baby and takes away waste. The blood does not mix.', 'Alcohol, nicotine and some medicines pass through the placenta. They can harm the baby.'],
    auto: [{ set: { z: 'baby', m: 'well' }, say: 'First the organs form, then the baby grows.' }, { set: { z: 'pla', m: 'well' }, say: 'Food and oxygen pass over. The blood does not mix.' }, { set: { z: 'pla', m: 'smoke' }, say: 'Smoke reaches the baby too, and less oxygen arrives.' }],
    note: 'Weeks are counted as doctors do, from the first day of the last period; the baby itself is about two weeks younger. Average lengths and weights (perinatology.com); up to week 13 the length is measured from head to bottom, later to the heels. Every baby differs. Smoking lowers the birth weight by about 200 g on average. The models are simplified, and the window into the placenta is enlarged and not to scale.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.baby(s, 0), mon = s.display(...D), got = {}, sm = () => s.P.m === 'smoke', wk = () => Math.floor(r.w + 1e-6), kg = v => v < 1 ? 'under 1 g' : v < 1000 ? F(v, 0) + ' g' : num(round(v / 10) * 10) + ' g', nw = w => w < 6 ? 'heart beats' : w < 8 ? 'arm and leg buds' : w < 10 ? 'fingers, toes' : w < 13 ? 'moves' : w < 18 ? 'grows fast' : w < 26 ? 'hears sounds' : w < 28 ? 'opens its eyes' : w < 34 ? 'turns head down' : w < 39.9 ? 'stores fat' : 'ready for birth', ln = v => (v < 10 ? F(v, 1) : F(v, 0)) + ' cm';
      Object.assign(s, std(s, got, () => E4), VIEW, { w: () => r.w || 5, targets: () => [r.g], after() { if (manual()) { delete got[s.P.m]; got[s.P.m] = [sm() ? 'smokes' : 'healthy', ln(r.S.len(40)), kg(r.S.g(40))]; } },
        sync() { r.draw(s.t); const w = wk(); LAB.board(mon, [s.P.m, w].join(), { title: 'Week ' + w + ' of 40', rows: [['Length', ln(r.S.len(w)), C.P], ['Weight', kg(r.S.g(w)), C.E, true], [w < 10 ? 'Embryo' : 'Fetus', nw(w), C.T]], foot: w < 10 ? 'THE ORGANS FORM' : w < 40 ? 'THE BABY GROWS' : sm() ? 'ABOUT 200 G LIGHTER' : 'READY FOR BIRTH', px: 42, big: 44 }); },
        read() { const w = wk(), pl = s.P.z === 'pla'; return { r: { w: String(w), l: ln(r.S.len(w)), g: kg(r.S.g(w)), n: nw(w) }, table: { head: ['Mother', 'Length', { t: 'Birth weight', c: 'amber' }], rows: LAST(got, 2, ['–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'Week 5: smaller than a pea', 'The heart is just beginning to beat.'] : s.done ? [eq(s), sm() ? 'Ready for birth, but lighter' : 'Ready for birth', sm() ? 'Less oxygen reached the baby. Children of smokers are born about 200 g lighter on average.' : 'After birth the child breathes by itself. The cord is no longer needed.'] : pl ? ['equation', sm() ? 'Smoke passes into the blood of the baby' : 'Exchange without mixing', sm() ? 'Black: poisons from the smoke. Some of the yellow oxygen is missing.' : 'Yellow: oxygen and food go to the baby. Blue: waste goes back to the mother.'] : w < 10 ? ['equation', 'Development: new parts appear', 'Head, heart, arms and legs are laid out while it is still tiny.'] : w < 28 ? ['equation', 'Growth: longer and heavier', 'Nearly all parts are there. They get bigger and start to work.'] : ['equation', w < 34 ? 'The baby turns' : 'It stores fat', w < 34 ? 'Most babies lie head down before birth.' : 'The lungs get ready for the first breath.'] }; },
        labels: [{ cls: 'gold', pr: 8, text: () => wk() < 10 ? 'Embryo' : 'Baby', at: vec(() => r.at.b), lift: -46 }, { cls: 'net', pr: 5, text: 'Womb', at: vec(() => r.at.w), lift: 18 }, { cls: 'teal', pr: 7, text: 'Placenta', at: vec(() => r.at.p), lift: 40 }, { cls: 'cyan', pr: 6, text: 'Cord', at: vec(() => r.at.c), lift: 22 }, { cls: 'gold', pr: 7, text: 'Always enlarged to the same size', at: vec(() => r.at.e), lift: 8 }, { cls: 'net', pr: 8, text: 'Blood of the mother', at: vec(() => r.at.m), lift: -34 }, { cls: 'teal', pr: 9, text: 'Blood vessels of the baby', at: vec(() => r.at.v), lift: 50 }, { cls: 'gold', pr: 7, text: 'Oxygen and food', at: vec(() => r.at.x), lift: 34 }, { cls: 'cyan', pr: 8, text: 'Poisons from smoke', at: vec(() => r.at.k), lift: -16 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  const E5 = T0 + 13, KN = { early: 'early', mid: 'average', late: 'late' };
  LAB.tabs.push({
    nav: 'Growing up', title: 'Why are some 13-year-olds much taller than others?', startLabel: 'Start at age 2', again: 'Start again', hold: 2.4, table: true, tableTitle: 'Your young people',
    explain: 'The idea: everybody has an own clock. In puberty hormones start a growth spurt: early in some, late in others. Follow one person from 2 to 20. Every four years a figure stays behind, so that you can compare size and shape.',
    params: [{ key: 's', type: 'choice', label: 'Person', def: 'girl', options: [opt('girl', 'Girl'), opt('boy', 'Boy')] }, { key: 'c', type: 'choice', label: 'Own clock', def: 'mid', options: [opt('early', 'Early'), opt('mid', 'Average'), opt('late', 'Late')] }, time('Move through the years', E5, () => 'age ' + F(LAB.app.sim.a(), 1))],
    reads: [{ k: 'a', label: 'Age', c: 'cyan' }, { k: 'h', label: 'Height', c: 'amber' }, { k: 'v', label: 'Growth', c: 'net' }, { k: 'k', label: 'The head fits', c: 'teal' }],
    steps: ['Compare the figures at 2 and at 20. Is a child a small adult? Look at head and legs.', 'In which year does the person grow fastest?', 'Compare girl and boy at 12 and at 16.', 'Choose early and late. Compare the heights at 13. Compare them at 20.', 'A friend is the smallest in the class. What could you tell this friend?'],
    remember: ['Body parts grow at different speeds: the head early, the legs later. So the shape changes.', 'Puberty: hormones start a growth spurt and turn a child into an adult. On average girls start about two years earlier.', 'Early or late is normal. Most people end up near the height set by their genes, if they have enough food, sleep and health.'],
    auto: [{ set: { s: 'girl', c: 'mid' }, say: 'A girl with average timing.' }, { set: { s: 'boy', c: 'late' }, say: 'A late boy: small at 13, and he catches up.' }, { set: { s: 'boy', c: 'early' }, say: 'An early boy: tall at 13, but he stops sooner.' }],
    note: 'Average heights of the CDC growth charts (USA, 50th percentile). Averages of many people hide how steep the spurt of a single person is: in the fastest year many grow 8 to 10 cm. Early and late are drawn with the spurt 1.5 years sooner or later. Healthy people can be much shorter or taller than this. The head share is a typical value: about 1/5 at age 2 and between 1/7 and 1/8 in adults.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.grow(s, 0), mon = s.display(...D), got = {}, he = () => s.P.s === 'girl' ? 'She' : 'He';
      Object.assign(s, std(s, got, () => E5), VIEW, { a: () => r.a || 2, targets: () => [r.g], after() { if (manual()) { const k = s.P.s + s.P.c; delete got[k]; got[k] = [s.P.s + ', ' + KN[s.P.c], F(r.S.H(13), 0) + ' cm', F(r.S.H(20), 0) + ' cm']; } },
        sync() { r.draw(s.t); const n = Math.floor(r.a * 6), L = []; for (let i = 15; i <= n; i++) L.push([(i / 6 - 2) / 18, r.S.v(i / 6)]); if (r.a > 2.5) L.push([(r.a - 2) / 18, r.v]); else L.push([0, r.S.v(2.5)], [(r.a - 2) / 18, r.S.v(2.5)]); plot(mon, [s.P.s, s.P.c, n].join(), { title: 'Growth in cm a year', min: 0, max: 10, ticks: [0, 2, 4, 6, 8, 10], unit: 'age 20', lines: [[L, '#ffc93c']], foot: `AGE ${Math.floor(r.a)}: ${F(r.H, 0)} CM TALL` }); },
        read() { const a = r.a, pk = r.S.pk; return { r: { a: F(a, 1), h: F(r.H, 0) + ' cm', v: F(r.v, 1) + ' cm a year', k: F(r.heads, 1) + ' times' }, table: { head: ['Person', 'At 13', { t: 'At 20', c: 'amber' }], rows: LAST(got, 6, ['–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'Two years old', 'The head is large and the legs are short.'] : s.done ? [eq(s), `Grown up: ${F(r.H, 0)} cm`, s.P.c === 'mid' ? `The spurt was fastest at about ${F(pk, 0)}. Now the bones have stopped growing.` : `The spurt came ${s.P.c === 'early' ? 'early' : 'late'}, but the final height is the same as with average timing.`] : a < pk - 2.2 ? ['equation', 'Childhood: slow and steady', 'A few centimetres every year. The legs catch up with the head.'] : a < pk + 1.6 ? ['equation', 'Puberty: the growth spurt', 'Hormones make the bones grow faster. The shape of the body changes too.'] : ['equation', 'Growth slows down', `${he()} is almost grown up. The brain goes on developing until about 25.`] }; },
        labels: [{ cls: 'gold', pr: 9, text: () => Math.floor(r.a) + ' years, ' + F(r.H, 0) + ' cm', at: vec(() => r.at.a), lift: 14 }, { cls: 'net', pr: 8, text: () => 'Growth spurt', at: vec(() => r.at.p), lift: 40 }, { cls: 'teal', pr: 6, text: 'Age 2', at: vec(() => r.at.s), lift: 12 }, { cls: 'cyan', pr: 5, text: 'Dotted: average', at: vec(() => r.at.o), lift: 14 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 ---------- */
  const ABC = ['A', 'B', 'C'], KEYS = [1, 2, 3, 4, 5], won = new Set(), MIS = {
    1: { n: 'The giant', g: 'tadpole', P: { h: 'none', c: 22 }, q: 'This tadpole is huge, but it never becomes a frog. What is missing?', o: ['Growth', 'Development', 'Food'], ok: 1, why: 'It grows, but its shape does not change. The signal of the thyroid hormone is missing.', no: 'Compare its length with its shape.' },
    2: { n: 'The blind tip', g: 'bend', P: { c: 'tip', l: 'left' }, q: 'The lamp is on the left, but the seedling grows straight up. Why?', o: ['Its tip is covered', 'It has no muscles', 'It needs more water'], ok: 0, why: 'The tip feels the light. Under the cap both sides get the same amount of auxin.', no: 'Which part of the seedling is in the dark?' },
    3: { n: 'Names in the bark', g: 'tree', P: { r: 'good', s: 'ok' }, q: 'Somebody cut a heart into the bark at 1.5 m. How high is it 20 years later?', o: ['About 9 m', 'About 3 m', 'Still 1.5 m'], ok: 2, why: 'A trunk gets thicker, but it does not stretch. Only the tips get higher.', no: 'Watch the nest box.' },
    4: { n: 'First or later?', g: 'baby', P: { z: 'baby', m: 'well' }, q: 'In which part of pregnancy are the organs laid out?', o: ['In the first 10 weeks', 'In weeks 20 to 30', 'Just before birth'], ok: 0, why: 'Development comes first, while the embryo is still tiny. Most of the growth comes later.', no: 'Watch the round window at the beginning.' },
    5: { n: 'The late one', g: 'grow', P: { s: 'boy', c: 'late' }, q: 'Tom is 13 and smaller than his friends. His growth spurt has not begun. What is likely?', o: ['He will stay small', 'He will catch up later', 'He is ill'], ok: 1, why: 'A late spurt is normal. He goes on growing when others have stopped.', no: 'Compare the yellow line with the dotted line at 20.' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'Bigger or different?', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems about growing and changing. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['Growth: more cells and bigger cells. Development: new shapes and new parts.', 'Hormones control both, in plants and in animals.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'What is missing here?', 'Why does it not bend?', 'Does the mark move up?', 'What comes first?', 'Will he catch up?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5.',
    build() {
      const s = LAB.stage(), mon = s.display(...D), m = () => MIS[s.P.k], good = () => s.P.ans === m().ok, rig = {}, make = k => { const n = MIS[k].g; let r = rig[n]; if (!r) { r = rig[n] = LAB.rigs[n](s, 0); const st = r.start; r.start = () => st(Object.assign({}, MIS[s.P ? s.P.k : k].P)); r.start(); r.draw(0); } return r; }, cur = () => make(s.P ? s.P.k : 1), show = () => { const c = cur(); for (const k in rig) rig[k].g.visible = rig[k] === c; };
      const L = { 1: () => ['Same animal, enlarged', 'a', 'Real change in size', 'b'], 2: () => ['Cap', 'c', 'Lamp', 'l'], 3: () => ['Nest box', 'b', 'Top', 't'], 4: () => ['Enlarged to the same size', 'e', 'Womb', 'w'], 5: () => ['Tom', 'a', 'Dotted: average', 'o'] }, lab = i => ({ text: () => L[s.P.k]()[i], at: vec(() => cur().at[L[s.P.k]()[i + 1]] || no) });
      Object.assign(s, { ...VIEW, passed: () => won, manual() { s.P.ans = -1; s.reset(); }, targets: () => [cur().g],
        onParam(k) { if (k === 'k') { s.P.ans = -1; s.reset(); return ''; } if (good()) won.add(s.P.k); return 'play'; }, action(k, a) { if (a === 'next') { s.P.k = s.P.k % 5 + 1; s.P.ans = -1; s.reset(); return 'stop'; } },
        sync() { const q = m(), g = good(); show(); cur().draw(s.t); LAB.board(mon, s.P.k + '|' + s.P.ans, { title: `Problem ${s.P.k}: ${q.n}`, rows: q.o.map((o, i) => [ABC[i], o, s.P.ans === i ? g ? OK : C.H : C.T]), foot: s.P.ans < 0 ? 'A, B or C?' : g ? 'CORRECT' : 'NOT YET', big: 32 }); },
        read() { const q = m(); return { r: { a: q.o[0], b: q.o[1], c: q.o[2], y: s.P.ans < 0 ? 'Not yet' : ABC[s.P.ans] }, verdict: s.P.ans < 0 ? ['equation', `Problem ${s.P.k}: ${q.n}`, q.q] : good() ? ['equation rest', 'Correct', q.why] : ['equation', 'Not yet', q.no] }; },
        labels: [{ cls: 'gold', pr: 8, lift: 12, ...lab(0) }, { cls: 'teal', pr: 7, lift: 10, ...lab(2) }] });
      return LAB.source(s, cur);
    }
  });
})();
/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const PAGES = ['tadpole', 'bend', 'tree', 'baby', 'grow', 'challenge'];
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
    if (!['deck', 'bank', 'arm', 'screen', 'frog', 'pine', 'baby_a', 'baby_b', 'person'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

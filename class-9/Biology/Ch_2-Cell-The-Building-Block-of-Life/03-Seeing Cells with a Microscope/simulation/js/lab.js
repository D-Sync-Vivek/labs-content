/* Seeing Cells with a Microscope. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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
/* ===== models/optic ===== */
/* What the eye sees through the eyepiece. The samples are painted once; the shader then calculates field of view, upside-down image, sharpness and light. */
(function () {
  const LAB = window.LAB, K = LAB.kit, T = THREE, { PI, sin, cos, sqrt, max, min, round } = Math, TAU = 2 * PI;
  const paint = {}, cache = {};
  const tone = (g, W, rnd, n, r, c) => { g.fillStyle = c; for (let i = 0; i < n; i++) { g.globalAlpha = .15 + .5 * rnd(); g.beginPath(); g.arc(rnd() * W, rnd() * W, r * (.4 + rnd()), 0, TAU); g.fill(); } g.globalAlpha = 1; };
  const wrap = (W, x, y, r, f) => { for (const a of [-W, 0, W]) for (const b of [-W, 0, W]) if (x + a > -r && x + a < W + r && y + b > -r && y + b < W + r) f(x + a, y + b); };
  const dot = (g, W, x, y, a, b, w, c0, c1, al = 1) => wrap(W, x, y, max(a, b) * 1.2, (X, Y) => { g.save(); g.translate(X, Y); g.rotate(w); g.scale(1, b / a); const q = g.createRadialGradient(-a * .2, -a * .2, 0, 0, 0, a); q.addColorStop(0, c0); q.addColorStop(.75, c0); q.addColorStop(1, c1); g.globalAlpha = al; g.fillStyle = q; g.beginPath(); g.arc(0, 0, a, 0, TAU); g.fill(); g.restore(); });
  /* rows of long plant cells; the picture repeats without a seam */
  const rows = (g, W, nr, nc, rnd, amp, o) => {
    const y = Array.from({ length: nr }, (_, j) => { const f = [1, 2, 3, 5].map(k => [k, rnd() * TAU, amp / sqrt(k) * (.6 + .6 * rnd())]); return x => (j + .5) * W / nr + f.reduce((s, q) => s + q[2] * sin(q[0] * x / W * TAU + q[1]), 0); }), Y = (j, x) => y[(j + nr) % nr](x) + (j < 0 ? -W : j >= nr ? W : 0), cells = [];
    const line = (w, c, al = 1) => { g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = al; g.lineCap = 'round'; for (let j = -1; j <= nr; j++) { g.beginPath(); for (let x = -8; x <= W + 8; x += 8) x < 0 ? g.moveTo(x, Y(j, x)) : g.lineTo(x, Y(j, x)); g.stroke(); } cells.forEach(q => { for (const a of [-W, 0, W]) { g.beginPath(); g.moveTo(q.x + a, Y(q.j, q.x)); g.quadraticCurveTo(q.x + a + q.s * .5 + q.b, (Y(q.j, q.x) + Y(q.j + 1, q.x)) / 2, q.x + a + q.s, Y(q.j + 1, q.x + q.s)); g.stroke(); if (q.j === nr - 1) { g.beginPath(); g.moveTo(q.x + a, Y(-1, q.x)); g.lineTo(q.x + a + q.s, Y(0, q.x + q.s)); g.stroke(); } } }); g.globalAlpha = 1; };
    for (let j = 0; j < nr; j++) { const o0 = rnd(); for (let i = 0; i < nc; i++) cells.push({ j, x: ((i + o0 + (rnd() - .5) * .42) / nc % 1) * W, s: (rnd() - .5) * W / nr * 1.1, b: (rnd() - .5) * W / nr * .4, l: W / nc }); }
    return { cells, Y, line };
  };
  paint.onion = [2048, 1.2, true, (g, W, st) => {
    const rnd = K.rng(11); g.fillStyle = st ? '#f6e3a6' : '#f1f3ec'; g.fillRect(0, 0, W, W); const { cells, Y, line } = rows(g, W, 20, 4, rnd, 9); 
    cells.forEach(q => { const tint = rnd(); wrap(W, q.x + q.l / 2, (Y(q.j, q.x) + Y(q.j + 1, q.x)) / 2, q.l, (X, y0) => { g.globalAlpha = (st ? .22 : .05) * tint; g.fillStyle = st ? '#d99a2e' : '#a9b59a'; g.fillRect(X - q.l / 2, y0 - 50, q.l, 100); }); });
    g.globalAlpha = 1; tone(g, W, rnd, st ? 5200 : 2200, 2.0, st ? '#b9781e' : '#b7bda6'); line(st ? 15 : 13, st ? '#d9a84a' : '#d8dcca', .55); line(st ? 8.5 : 7, st ? '#7a430f' : '#b4b9a2', st ? .95 : .7); line(2.4, st ? '#f0cf83' : '#f3f5ec', .9);
    cells.forEach(q => { const x = q.x + q.l * (.25 + .5 * rnd()), k = rnd() < .5 ? .30 : .70, y = Y(q.j, x) * (1 - k) + Y(q.j + 1, x) * k, a = 17 + 4 * rnd(); dot(g, W, x % W, y, a * 1.25, a, rnd(), st ? '#a65a14' : '#d5dac6', st ? '#5f2c06' : '#a9af96', st ? .96 : .55); if (st) { dot(g, W, x % W + 4, y - 3, 4.5, 4.5, 0, '#4a2004', '#4a2004', .9); dot(g, W, x % W - 7, y + 3, 3.6, 3.6, 0, '#4a2004', '#4a2004', .8); } });
  }];
  paint.weed = [1024, .4, true, (g, W) => {
    const rnd = K.rng(5); g.fillStyle = '#e6f2c4'; g.fillRect(0, 0, W, W); const { cells, Y, line } = rows(g, W, 13, 4, rnd, 5); tone(g, W, rnd, 900, 2, '#a9c878'); line(9, '#a8c870', .7); line(4.6, '#46702a', .95); line(1.4, '#d7ecac', .8);
    cells.forEach(q => { for (let i = 0; i < 26; i++) { const e = i < 18, x = q.x + 14 + (q.l - 26) * rnd(), a = Y(q.j, x), b = Y(q.j + 1, x), k = e ? (i % 2 ? .20 : .80) + .05 * (rnd() - .5) : .3 + .4 * rnd(); dot(g, W, (x + W) % W, a + (b - a) * k, 7.4, 5.6, rnd() * 3, '#3f9a2c', '#1d5c16', .92); } });
  }];
  const blobPath = (g, X, Y, r, f) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = r * f(a); i ? g.lineTo(X + q * cos(a), Y + q * sin(a)) : g.moveTo(X + q * cos(a), Y + q * sin(a)); } g.closePath(); };
  paint.cheek = [1024, .6, true, (g, W, st) => {
    const rnd = K.rng(9), pts = []; g.fillStyle = st ? '#f3f6fb' : '#f3f3ef'; g.fillRect(0, 0, W, W); tone(g, W, rnd, 260, 1.6, st ? '#7f9cd0' : '#c5c5bb');
    for (let k = 0; k < 4000 && pts.length < 34; k++) { const x = rnd() * W, y = rnd() * W; if (pts.every(p => { let a = Math.abs(p[0] - x), b = Math.abs(p[1] - y); a = min(a, W - a); b = min(b, W - b); return Math.hypot(a, b) > 105; })) pts.push([x, y]); }
    pts.forEach(([x, y]) => { const r = 48 + 9 * rnd(), p = [3, 4, 5, 7].map(k => [k, rnd() * TAU, .10 * rnd()]), f = a => 1 + p.reduce((s, q) => s + q[2] * sin(q[0] * a + q[1]), 0), fold = rnd() * TAU, gr = Array.from({ length: 46 }, () => [rnd() * TAU, sqrt(rnd()) * .85]); wrap(W, x, y, 90, (X, Y) => { const q = g.createRadialGradient(X, Y, 0, X, Y, r * 1.15); q.addColorStop(0, st ? '#b9cff0' : '#e6e6df'); q.addColorStop(1, st ? '#9ab7e4' : '#deded6'); blobPath(g, X, Y, r, f); g.fillStyle = q; g.globalAlpha = .82; g.fill(); g.globalAlpha = st ? .9 : .55; g.strokeStyle = st ? '#5478bd' : '#bcbcb0'; g.lineWidth = 2.2; g.stroke(); g.globalAlpha = st ? .35 : .25; g.beginPath(); g.moveTo(X + r * .8 * cos(fold), Y + r * .8 * sin(fold)); g.quadraticCurveTo(X + r * .4 * cos(fold + .5), Y + r * .4 * sin(fold + .5), X + r * .8 * cos(fold + 1.4), Y + r * .8 * sin(fold + 1.4)); g.stroke(); g.fillStyle = st ? '#5478bd' : '#b0b0a4'; gr.forEach(([a, d]) => { g.beginPath(); g.arc(X + r * d * cos(a), Y + r * d * sin(a), 1.5, 0, TAU); g.fill(); }); g.globalAlpha = 1; }); dot(g, W, x + 6 * rnd(), y + 6 * rnd(), 9.5, 8, rnd() * 3, st ? '#27409c' : '#cfcfc4', st ? '#152566' : '#a8a89c', st ? .95 : .6); });
  }];
  paint.blood = [2048, .45, true, (g, W) => {
    const rnd = K.rng(21), pts = []; g.fillStyle = '#fbf1e6'; g.fillRect(0, 0, W, W); const far = (x, y, d) => pts.every(p => { let a = Math.abs(p[0] - x), b = Math.abs(p[1] - y); a = min(a, W - a); b = min(b, W - b); return Math.hypot(a, b) > d + p[2]; }); pts.push([1130, 900, 28], [300, 1620, 28], [1760, 260, 28]);
    for (let k = 0; k < 60000 && pts.length < 1650; k++) { const x = rnd() * W, y = rnd() * W; if (far(x, y, 13 + 4 * rnd())) pts.push([x, y, 17]); }
    pts.slice(3).forEach(([x, y]) => { const e = .93 + .1 * rnd(), w = rnd() * 3; wrap(W, x, y, 20, (X, Y) => { g.save(); g.translate(X, Y); g.rotate(w); g.scale(1, e); const q = g.createRadialGradient(0, 0, 0, 0, 0, 17); q.addColorStop(0, '#f3c4b4'); q.addColorStop(.30, '#eeb0a0'); q.addColorStop(.62, '#d9685a'); q.addColorStop(.92, '#cf5348'); q.addColorStop(1, '#b03c36'); g.fillStyle = q; g.globalAlpha = .93; g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.fill(); g.restore(); }); });
    pts.slice(0, 3).forEach(([x, y]) => { dot(g, W, x, y, 28, 27, 0, '#ece0f2', '#b9a3cf'); [[-9, -7, 11, 9, .5], [5, -11, 9, 8, 0], [11, 4, 9, 8, 1], [-1, 9, 10, 7, .2]].forEach(([a, b, c, d, w]) => dot(g, W, x + a, y + b, c, d, w, '#6a3fa0', '#4a2780', .97)); }); tone(g, W, rnd, 40, 2.4, '#9a7ac0');
  }];
  paint.letter = [1024, 5.4, false, (g, W) => {
    const rnd = K.rng(2); g.fillStyle = '#efe8d6'; g.fillRect(0, 0, W, W); g.strokeStyle = '#cdbf9f'; for (let i = 0; i < 1500; i++) { g.globalAlpha = .12 + .3 * rnd(); g.lineWidth = .6 + 1.4 * rnd(); const x = rnd() * W, y = rnd() * W, a = rnd() * TAU, l = 20 + 60 * rnd(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * .5 * cos(a + .5), y + l * .5 * sin(a + .5), x + l * cos(a), y + l * sin(a)); g.stroke(); } g.globalAlpha = 1;
    g.fillStyle = '#17181c'; g.font = '700 640px Georgia,"Times New Roman",serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText('e', W / 2, W / 2 + 152); g.fillStyle = '#efe8d6'; for (let i = 0; i < 700; i++) { g.globalAlpha = .5 * rnd(); g.beginPath(); g.arc(rnd() * W, rnd() * W, .6 + 1.6 * rnd(), 0, TAU); g.fill(); } g.globalAlpha = 1;
  }];
  const texture = (img, rep) => { const t = new T.CanvasTexture(img); t.wrapS = t.wrapT = rep ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t; };
  /* painted sample: two textures, plain and coloured, kept for the whole visit */
  const sample = n => cache[n] || (cache[n] = (() => { const [W, mm, rep, f] = paint[n], one = st => { const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'); f(g, W, st); return texture(c, rep); }, b = one(true); return { a: ['onion', 'cheek'].includes(n) ? one(false) : b, b, per: mm, px: W }; })());
  const photo = n => cache['p' + n] || (cache['p' + n] = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#dfe4ea'; g.fillRect(0, 0, 512, 512); const t = texture(c, false), i = new Image(); i.onload = () => { g.drawImage(i, 0, 0, 512, 512); t.needsUpdate = true; LAB.engine.dirty = true; }; i.src = LAB_ASSETS.pics[n]; return { a: t, b: t, per: 2, px: 512 }; })());
  const VS = 'varying vec2 vP;void main(){vP=position.xy/.419;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const FS = `varying vec2 vP;uniform sampler2D tA,tB;uniform float uM,uPer,uF,uI,uB,uL,uC,uW,uG,uPx,uT;uniform vec2 uX;
float h(float n){return fract(sin(n*91.7)*4375.5);}
void main(){vec2 p=vP;vec2 q=(uX+p*uF*.5*(uI>.5?-1.:1.))/uPer+.5;float k=uB*uF*.5/uPer,w=max(fwidth(q.x)+fwidth(q.y),1e-6)*.5*uPx;float bias=k<1e-5?-.4:max(-.4,log2(max(k*uPx*.42/max(w,1.),.7)));vec3 c=vec3(0.);
for(int i=0;i<22;i++){float r=sqrt((float(i)+.5)/22.),a=float(i)*2.39996;vec2 o=q+vec2(cos(a),sin(a))*r*k;c+=mix(texture2D(tA,o,bias),texture2D(tB,o,bias),uM).rgb;}c/=22.;
if(uW>.001){vec2 m=(q-.5)*uPer;for(int i=0;i<9;i++){float f=float(i);vec2 z=vec2(h(f+1.)-.5,h(f+21.)-.5)*1.9;float R=(.07+.17*h(f+41.))*min(1.,uW*1.4);float d=length(m-z)/R,e=.05+uB*uF*.5/R;float s=smoothstep(1.+e,1.-e,d);vec3 g=mix(vec3(1.),vec3(.04,.04,.05),smoothstep(.62-e,.90,d));g=mix(g,vec3(.85),smoothstep(.2,.0,length(m-z+vec2(.22,-.22)*R)/R)*.4);c=mix(c,g,s*uW);}}
c=mix(vec3(.95,.95,.92),c,uC);if(uG>.5){float l=dot(c,vec3(.3,.59,.11));l=pow(clamp(1.35*(l-.12),0.,1.),1.25);l+=.05*(h(floor(gl_FragCoord.y*.5)+floor(uT*9.)*.13)-.5)+.05*(h(dot(floor(gl_FragCoord.xy),vec2(.137,.731))+uT)-.5);c=vec3(l)*vec3(.95,.99,1.);}
float r=length(p);c*=uL;c*=mix(1.,.55,smoothstep(.78,1.,r));gl_FragColor=vec4(c,1.);}`;
  /* round picture in its ring; radius .42 × k */
  LAB.optic = (s, par, x, y, z, k, stand = true) => {
    const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(k); g.add(K.part('frame', 'ring')); par.add(g); if (stand) LAB.tool.post(par, x, y - .44 * k, z - .02, .9);
    const u = {}; Object.entries({ uM: 1, uPer: 1, uF: 1, uI: 1, uB: 0, uL: 1, uC: 1, uW: 0, uG: 0, uPx: 1024, uT: 0 }).forEach(([n, v]) => { u[n] = { value: v }; }); u.uX = { value: new T.Vector2() }; u.tA = { value: null }; u.tB = { value: null };
    const m = new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, extensions: { derivatives: true } }), b = new T.Mesh(new T.CircleGeometry(.419, 96), m); b.position.z = -.012; g.add(b); s.own.push(m); const gl = new T.Mesh(new T.SphereGeometry(.95, 48, 12, 0, TAU, 0, .458).rotateX(PI / 2), K.material('clear')); gl.position.z = -.835; gl.renderOrder = 9; g.add(gl);
    const bm = new T.MeshBasicMaterial({ color: 0x0d2434, toneMapped: false }), wm = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false, transparent: true, opacity: .82 }), bar = new T.Group(), bb = K.mesh(new T.BoxGeometry(1, .009, .004), bm, null, false), e0 = K.mesh(new T.BoxGeometry(.006, .036, .004), bm, null, false), e1 = e0.clone(), bk = K.mesh(new T.PlaneGeometry(1, .06), wm, [0, 0, -.004], false); s.own.push(bm, wm); bar.add(bb, e0, e1, bk); bar.position.set(0, -.31, .035); g.add(bar);
    const o = { g, u, bar, len: 0, use(q) { u.tA.value = q.a; u.tB.value = q.b; u.uPer.value = q.per; u.uPx.value = q.px; },
      /* mm = width of the field of view; draws a scale bar of a round length */
      field(mm, show = true) { u.uF.value = mm; const L = [2, 1, .5, .2, .1, .05, .02, .01, .005].find(q => q / mm < .34) || .005; o.len = L; const w = L / mm * .838; bb.scale.x = w; e0.position.x = -w / 2; e1.position.x = w / 2; bk.scale.x = w + .05; bar.visible = show; } }; return o;
  };
  LAB.sample = sample; LAB.photo = photo;
})();
/* ===== models/rigs ===== */
/* The exhibits. Lengths on the microscope follow one scale (45 mm from the lens holder to the slide), movements of the stage are enlarged. */
(function () {
  const LAB = window.LAB, K = LAB.kit, T = THREE, { base, group, post, sparks, lit } = LAB.tool, T0 = LAB.T0, R = LAB.rigs, { sin, cos, abs, PI, min, max, floor, sqrt, log, exp } = Math, TAU = 2 * PI, { clamp, smooth, lerp } = K, no = [0, -9, 0];
  const own = (s, set, p) => { const sw = {}; Object.keys(LAB_ASSETS[set].geo[p]).forEach(n => { sw[n] = K.fresh(n); s.own.push(sw[n]); }); const o = K.part(set, p, sw); o.mats = Object.values(sw); return o; };
  const glow = (L, on, t) => L.forEach(m => { if (m.emissive) { m.emissive.setHex(on ? 0xff8a10 : 0); m.emissiveIntensity = on ? .16 + .12 * sin(t * 4) : 0; } });
  LAB.PARTS = ['Eyepiece', 'Tube', 'Nosepiece', 'Objective lenses', 'Stage with clips', 'Diaphragm', 'Lamp', 'Coarse focus knob', 'Fine focus knob', 'Arm and base'];
  LAB.OBJ = [4, 10, 40]; LAB.SPEC = { letter: 'Letter e', onion: 'Onion skin', cheek: 'Cheek cells', weed: 'Water plant', blood: 'Blood' };
  const SHARP = 6.4; /* knob setting of the sharp picture */

  /* the 3D microscope. set({obj, h, light, sx, sy}) puts it into any state; obj may lie between two lenses */
  const micro = (s, par, x, z, S) => {
    const B = new T.Group(); B.position.set(x, 0, z); B.scale.setScalar(S); par.add(B); s.contact('micro', x, z, 0, par, S); const o = {}; ['base', 'arm', 'tube', 'eyep', 'cond', 'lampg', 'coarse', 'fine', 'lever'].forEach(n => { o[n] = own(s, 'micro', n); B.add(o[n]); });
    [o.coarse, o.fine].forEach(q => q.position.set(-.245, .205, 0)); const N = new T.Group(), rot = new T.Group(); N.position.set(0, .580, 0); N.rotation.z = -PI / 9; N.add(rot); B.add(N); o.nose = own(s, 'micro', 'nose'); rot.add(o.nose); o.obj = [0, 1, 2].map(i => { const q = own(s, 'micro', 'obj' + i); rot.add(q); return q; });
    const st = new T.Group(); o.stage = own(s, 'micro', 'stage'); st.add(o.stage); B.add(st); const sl = new T.Group(); const gl = K.part('prep', 'slide'), cv = K.part('prep', 'cover'), fr = K.part('prep', 'frost'); [gl, cv, fr].forEach(q => q.scale.set(.29, .29, .29)); cv.position.y = .0041; cv.scale.set(.24, .29, .24); const pm = new T.MeshStandardMaterial({ color: 0xd99a30, roughness: .5, transparent: true, opacity: .8 }), pc = K.mesh(lit(new T.BoxGeometry(.044, .0010, .036)), pm, [0, .0045, 0], false); s.own.push(pm); sl.add(gl, fr, pc, cv); sl.position.y = .3004; st.add(sl);
    const bm = new T.MeshBasicMaterial({ color: 0xffd65a, transparent: true, opacity: .5, depthWrite: false, toneMapped: false }), b1 = new T.Mesh(new T.CylinderGeometry(.020, .040, .095, 40, 1, true), bm), b2 = new T.Mesh(new T.CylinderGeometry(.004, .013, .028, 30, 1, true), bm); b1.position.y = .154; b2.position.y = .291; b1.renderOrder = b2.renderOrder = 5; s.own.push(bm); B.add(b1, b2); const ray = sparks(s, B, 30, [[0, .11, 0], [0, .25, 0], [0, .40, 0], [0, .62, 0], [-.03, .72, 0], [-.13, .82, 0], [-.27, .96, 0]], .0062, 0xffa800);
    const W = p => [x + p[0] * S, p[1] * S, z + p[2] * S];
    return Object.assign(o, { B, S, W, pm, set(q, t) { rot.rotation.y = -q.obj * TAU / 3; const e = clamp(q.h - SHARP, -6.5, 3.6), dy = e * (e > 0 ? .0022 : .0060); st.position.y = dy; sl.position.x = q.sx || 0; sl.position.z = .0 + (q.sy || 0); o.coarse.rotation.z = -q.h * .9; o.fine.rotation.z = -(q.h * 9 + (q.f || 0) * 1.2); o.lever.rotation.y = lerp(-.7, .7, q.light); const on = q.on === undefined ? 1 : q.on; bm.opacity = (.10 + .45 * q.light) * on; b1.visible = b2.visible = on > .02; o.lampg.mats[0].color.setRGB(lerp(.55, 1, on), lerp(.58, .95, on), lerp(.60, .72, on)); for (let i = 0; i < 30; i++) { const u = ((t * .28 + i / 30) % 1); ray.put(i, on > .3 ? u : 0, .55 + .6 * q.light); } o.dy = dy; } });
  };
  /* what this state shows in the eyepiece */
  const see = (V, q, sp) => { const f = Math.round(q.obj), away = abs(q.obj - f), m = exp(lerp(log(LAB.OBJ[floor(q.obj)]), log(LAB.OBJ[min(2, Math.ceil(q.obj))]), q.obj % 1)), err = q.h + (q.f || 0) * .1 - SHARP, gain = exp(lerp(log(.0075), log(.085), clamp(log(m / 4) / log(10), 0, 1))), F = 18 / m / ((q.ey || 10) / 10); V.use(LAB.sample(sp)); V.field(F, away < .02); const b = max(0, abs(err) * gain - .0025); V.u.uB.value = min(.8, b); const on = q.on === undefined ? 1 : q.on, L = q.light; V.u.uL.value = (.07 + .93 * smooth(on)) * (L < .6 ? lerp(.20, 1, clamp((L - .2) / .4, 0, 1)) : 1 + .42 * (L - .6)) * (1 - .85 * smooth(away * 5)) * (m > 20 ? .94 : 1); V.u.uC.value = L > .62 ? lerp(1, .42, (L - .62) / .38) : 1; V.u.uM.value = q.st === undefined ? 1 : q.st; V.u.uW.value = q.bub || 0; V.u.uX.value.set(-(q.vx || 0), q.vy || 0); return { F, m: m * (q.ey || 10), blur: b, err }; };

  /* ---------- 1 · parts and what they do ---------- */
  R.parts = (s, X) => {
    const g = group(s, X), M = micro(s, g, -.60, .06, 1.24), V = LAB.optic(s, g, .36, .64, .04, .98), L = [[M.eyep], [M.tube], [M.nose], M.obj, [M.stage], [M.cond, M.lever], [], [M.coarse], [M.fine], [M.arm, M.base]].map(a => a.flatMap(o => o.mats)), P0 = [[-.19, .95, .03], [.05, .84, .04], [.19, .53, .06], [.21, .42, .03], [.24, .295, .10], [.17, .205, .045], [.17, .115, .05], [-.42, .25, .08], [-.40, .165, .11], [-.41, .52, .045]];
    const r = base({ g, V, at: { p: P0.map(() => no), view: [X + .36, 1.07, .1] }, own: { end: () => T0 + 6.5, draw(t) { const k = r.P.k, u = max(0, t - T0), w = u > 0 ? sin(PI * clamp(u / 5.6, 0, 1)) : 0, c = clamp(u / 5.6, 0, 1), q = { obj: 1, h: SHARP, light: .6, on: 1 }; if (k === 2 || k === 3) { const z = u / 5.6 * 4; q.obj = u <= 0 ? 0 : z < 1 ? 0 : z < 1.5 ? smooth((z - 1) * 2) : z < 2.4 ? 1 : z < 2.9 ? 1 + smooth((z - 2.4) * 2) : 2; } if (k === 4) { q.sx = .035 * sin(c * TAU); q.vx = .7 * sin(c * TAU); } if (k === 5) q.light = .6 + .4 * sin(c * TAU) - (c > .5 ? .18 * w : 0); if (k === 6) q.on = u <= 0 ? 1 : c < .2 ? 1 - smooth(c * 10) : c < .5 ? 0 : smooth((c - .5) * 8); if (k === 7) { q.obj = 0; q.h = SHARP - 6 * sin(PI * c) * (u > 0); } if (k === 8) q.f = 9 * sin(c * TAU) * (c < 1); r.q = q; M.set(q, t); const v = see(V, q, 'onion'); Object.assign(r, v); L.forEach((m, i) => glow(m, i === k, t)); P0.forEach((p, i) => { const a = M.W(p); r.at.p[i] = [X + a[0], a[1] + (i === 4 ? M.dy : 0), a[2]]; }); } } }); return r;
  };

  /* ---------- 2 · preparing a slide ---------- */
  LAB.STEP = [0, 2.4, 5.4, 7.8, 10.8];
  R.slide = (s, X) => {
    const g = group(s, X), C = [-.52, .16, .16], D = K.part('ped', 'ped'); D.scale.set(2.1, 1.6, 1.0); D.position.set(C[0], 0, C[2]); g.add(D); const Y = .118; const ped = D; ped.scale.y = 1.6; const V = LAB.optic(s, g, .40, .66, -.10, .92), sl = new T.Group(); sl.position.set(C[0], Y, C[2]); g.add(sl); sl.add(K.part('prep', 'slide'), K.part('prep', 'frost'));
    const on = new T.Group(); on.add(K.part('prep', 'onion')); on.position.set(-1.06, .19, .30); on.rotation.set(.42, .5, 0); g.add(on);
    const bot = (x, z, m) => { const b = new T.Group(), q = K.part('prep', 'liq', { liqw: K.material(m) }); b.add(q, K.part('prep', 'bottle')); b.position.set(x, 0, z); g.add(b); const c = new T.Group(); c.add(K.part('prep', 'cap')); g.add(c); c.home = [x, 0, z]; return c; }, c1 = bot(-.98, -.36, 'liqw'), c2 = bot(-.70, -.46, 'liqi'), fo = new T.Group(), ne = K.part('prep', 'needle'); fo.add(K.part('prep', 'forc')); g.add(fo, ne);
    /* the skin: a thin sheet that hangs down while it is carried */
    const n = 26, pg = lit(new T.PlaneGeometry(.23, .20, n, n).rotateX(-PI / 2)), pp = pg.attributes.position, p0 = pp.array.slice(), pm = new T.MeshPhysicalMaterial({ color: 0xf0ecc8, roughness: .3, clearcoat: .7, transparent: true, opacity: .62, side: T.DoubleSide, depthWrite: false }), sk = new T.Mesh(pg, pm); pm.map = LAB.sample('onion').b; pm.map.repeat.set(1, 1); s.own.push(pm); sk.renderOrder = 4; g.add(sk);
    const dm = K.fresh('liqw'), dr = new T.Mesh(lit(new T.SphereGeometry(1, 40, 20, 0, TAU, 0, PI / 2)), dm), fl = new T.Mesh(lit(new T.SphereGeometry(.016, 20, 16)), dm); s.own.push(dm); dr.renderOrder = 5; fl.renderOrder = 6; g.add(dr, fl); const cv = new T.Group(); cv.add(K.part('prep', 'cover')); cv.children[0].position.set(.15, 0, 0); g.add(cv);
    const bu = [], bmt = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .05, clearcoat: 1 }); s.own.push(bmt); for (let i = 0; i < 9; i++) { const a = i * 2.4, b = new T.Mesh(lit(new T.TorusGeometry(.007 + .006 * ((i * 7) % 5) / 5, .0016, 10, 28).rotateX(PI / 2)), bmt); b.position.set(C[0] + .10 * sqrt((i + .5) / 9) * cos(a), Y + .0185, C[2] + .10 * sqrt((i + .5) / 9) * sin(a)); g.add(b); bu.push(b); }
    const Z = LAB.STEP, top = Y + .014, c0 = new T.Color(0x74c4e8), c3 = new T.Color(0xc8781a), path = (a, b, z, h) => [lerp(a[0], b[0], z), lerp(a[1], b[1], z) + h * sin(PI * z), lerp(a[2], b[2], z)];
    const r = base({ g, V, at: { onion: [X - 1.06, .30, .34], b1: [X - .98, .36, -.36], b2: [X - .70, .36, -.46], slide: [X + C[0] - .37, Y + .02, C[2] + .1], skin: no, cover: no, view: [X + .40, 1.07, 0], nuc: no }, own: { end: () => T0 + 13.5, step: t => { let i = 4; while (i && t - T0 < Z[i]) i--; return i; }, seen: t => smooth((t - T0 - 11.3) / .8), draw(t) {
      const u = max(0, t - T0), dye = r.P.st === 'iodine', flat = r.P.lid === 'flat', drop = (c, a, act) => { const z = act ? smooth(clamp(a / .8, 0, 1)) - smooth(clamp((a - 1.5) / .8, 0, 1)) : 0, tip = [C[0], top + .13 - .03, C[2]], h = c.home, q = path([h[0], 0, h[2]], [tip[0], tip[1], tip[2]], z, .0); const lift = .30 * smooth(clamp(z * 3, 0, 1)) * (1 - z) ; c.position.set(z < .3 ? h[0] : lerp(h[0], tip[0], (z - .3) / .7), z < .3 ? lerp(0, .26, z / .3) : lerp(.26, tip[1], (z - .3) / .7), z < .3 ? h[2] : lerp(h[2], tip[2], (z - .3) / .7)); return act ? clamp((a - .85) / .35, 0, 1) : 0; };
      const f1 = drop(c1, u, u > 0 && u < Z[1]), a2 = u - Z[2], f2 = drop(c2, a2, dye && a2 > 0 && a2 < 2.4), ff = f1 > 0 && f1 < 1 ? f1 : f2 > 0 && f2 < 1 ? f2 : 0; fl.visible = ff > 0; fl.position.set(C[0], lerp(top + .125, top + .02, ff * ff), C[2]);
      const wet = smooth((u - 1.15) / .4), a4 = u - Z[3], lid = flat ? smooth((a4 - .8) / .5) : smooth((a4 - 1.0) / 1.5), dyed = dye ? smooth((a2 - 1.2) / 1.2) : 0; dm.color.copy(c0).lerp(c3, dyed); dr.visible = wet > .01; const spread = 1 + .25 * smooth((u - Z[1] - 1.8) / .8) + .3 * lid; dr.scale.set(.105 * wet * spread, lerp(.030, .0035, lid) * wet, .100 * wet * spread); dr.position.set(C[0], top + .0005, C[2]);
      const a1 = u - Z[1], z1 = smooth(clamp((a1 - .5) / 1.3, 0, 1)), pk = [-1.06, .265, .33], land = [C[0], top + .006, C[2]], P = path(pk, land, z1, .30), hang = sin(PI * clamp((a1 - .2) / 1.7, 0, 1)); sk.visible = true; sk.position.set(...P); sk.rotation.set(lerp(.42, 0, z1), lerp(.5, 0, z1), 0); for (let i = 0; i < pp.count; i++) { const x = p0[3 * i], z = p0[3 * i + 2], e = (x + .115) / .23; pp.setY(i, -hang * .15 * e * e + .0025 * sin(x * 60 + z * 40) * (1 - .8 * lid) * (.3 + hang)); } pp.needsUpdate = true; pg.computeVertexNormals(); pm.color.setRGB(lerp(.86, .90, dyed), lerp(.84, .62, dyed), lerp(.50, .22, dyed)); pm.opacity = lerp(.80, .86, dyed);
      const fz = smooth(clamp(a1 / .5, 0, 1)) - smooth(clamp((a1 - 2.0) / .8, 0, 1)), rest = [-.62, .012, .50], tip = [P[0] - .11, P[1] + .004, P[2]]; fo.position.set(lerp(rest[0], tip[0], fz), lerp(rest[1], tip[1], fz), lerp(rest[2], tip[2], fz)); fo.rotation.set(0, lerp(PI * .97, PI * .82, fz), 0); fo.rotation.order = 'YXZ'; fo.rotation.z = lerp(0, .62, fz);
      /* cover glass: turns about its left edge, or falls flat */
      const come = smooth(clamp(a4 / .8, 0, 1)), wait = [C[0] - .15, Y + .02, -.42 + C[2]]; cv.visible = true; if (flat) { cv.position.set(C[0] - .15, lerp(lerp(.02, top + .22, come), top + .0055, lid), lerp(-.30, C[2], come)); cv.rotation.z = 0; } else { cv.position.set(C[0] - .15, lerp(lerp(.02, top + .05, come), top + .0055, smooth((a4 - .7) / .3)), lerp(-.30, C[2], come)); cv.rotation.z = .80 * come * (1 - lid); }
      const nz = flat ? 0 : smooth(clamp((a4 - .3) / .6, 0, 1)) - smooth(clamp((a4 - 2.5) / .4, 0, 1)), an = cv.rotation.z, ed = [cv.position.x + .30 * cos(an), cv.position.y + .30 * sin(an) - .004, C[2]]; ne.position.set(lerp(-.30, ed[0], nz), lerp(.012, ed[1], nz), lerp(.52, ed[2], nz)); ne.rotation.z = lerp(PI / 2, -.95, nz);
      const bb = flat ? smooth((a4 - 1.2) / .3) : 0; bu.forEach(b => { b.visible = bb > .01; b.scale.setScalar(max(.01, bb)); }); const v = r.seen(t); r.v = v; see(V, { obj: 1, h: SHARP, light: .6, on: v, st: dyed, bub: flat ? 1 : 0 }, 'onion'); V.bar.visible = v > .5; r.at.skin = [X + P[0], P[1] + .02, P[2] + .06]; r.at.cover = [X + ed[0], ed[1] + .02, C[2]]; } } }); return r;
  };

  /* ---------- 3 and 4 · focus, light, magnification ---------- */
  const state = P => ({ obj: LAB.OBJ.indexOf(P.ob), h: P.h === undefined ? SHARP : P.h, f: P.h === undefined ? 0 : P.f, light: P.li === undefined ? .6 : P.li / 5, ey: P.ey || 10, sx: 0, vx: 0 });
  R.look = (s, X) => {
    const g = group(s, X), M = micro(s, g, -.50, .06, 1.24), V = LAB.optic(s, g, .30, .64, .04, 1.02); let from = null, now = null;
    const r = base({ g, V, M, at: { view: [X + .30, 1.09, .1], bar: [X + .30, .345, .12], obj: no, knob: no, stage: no, eye: no, lev: no }, own: { init(P) { if (from === null || r.fresh) { now = state(P); r.fresh = false; } from = { ...now }; }, end: () => T0 + 2.6, touch: () => r.P.ob === 40 && r.P.h > 7, sp: () => r.P.sp || 'onion', draw(t) {
      const a = state(r.P), z = smooth(clamp((t - .05) / 1.3, 0, 1)); now = {}; for (const k in a) now[k] = lerp(from[k], a[k], z); now.ey = a.ey; const F = 18 / r.P.ob * 10 / a.ey, sh = (r.P.sl || 0) * .16 * F, sh0 = r.sh0 === undefined ? sh : r.sh0; if (t < .02) r.sh0 = r.sh === undefined ? sh : r.sh; r.sh = lerp(sh0, sh, z); now.vx = r.sh; now.sx = clamp((r.P.sl || 0) * .016, -.05, .05) * z + (1 - z) * (r.sx0 || 0); if (z > .999) r.sx0 = now.sx; if (r.touch()) now.h = min(now.h, 7.1); now.st = r.P.dy === 'no' ? 0 : 1; M.set(now, t); Object.assign(r, see(V, now, r.sp())); r.pic = now; M.pm.color.setHex({ onion: 0xd99a30, letter: 0x2a2a2e, cheek: 0x7f9fdc, weed: 0x4f9a34, blood: 0xc7463c }[r.sp()]);
      const W = p => { const q = M.W(p); return [X + q[0], q[1], q[2]]; }; r.at.obj = W([.03, .40, .03]); r.at.knob = W([-.245, .24, .08]); r.at.stage = W([.13, .30 + M.dy, .10]); r.at.eye = W([-.26, .92, .03]); r.at.lev = W([0, .21, .09]); } } }); return r;
  };

  /* ---------- 5 · how small a thing can we see? ---------- */
  LAB.TINY = [['Grain of salt', .3, 'salt'], ['Cheek cell', .06, 'cheek'], ['Red blood cell', .0075, 'blood'], ['Bacterium', .002, 'bact'], ['Virus', .0001, 'virus']];
  LAB.TOOL = { eye: ['Eye alone', .1], light: ['Light microscope', .0002], em: ['Electron microscope', .0000002] };
  R.limits = (s, X) => {
    const g = group(s, X), V = LAB.optic(s, g, .30, .64, .04, 1.02), O = { eye: new T.Group(), light: new T.Group(), em: new T.Group() }; for (const k in O) g.add(O[k]); const ey = new T.Group(); ey.add(K.part('emic', 'eye'), K.part('emic', 'cornea')); ey.position.set(-.52, .66, .06); ey.rotation.y = .62; ey.scale.setScalar(1.25); O.eye.add(ey); post(O.eye, -.52, .42, .06, 1);
    const M = micro(s, O.light, -.50, .06, 1.24); M.set({ obj: 2, h: SHARP, light: .6 }, 0); const em = new T.Group(); em.add(K.part('emic', 'col')); em.position.set(-.52, 0, .04); em.scale.setScalar(1.08); O.em.add(em); s.contact('emic', -.52, .04, 0, O.em, 1.08); const e = sparks(s, O.em, 10, [[-.52, 1.10, .04], [-.52, .2, .04]], .006, 0x37c8ff);
    const r = base({ g, V, at: { view: [X + .30, 1.09, .1], tool: no }, own: { end: () => T0 + 3.2, ok: () => LAB.TINY[r.P.o][1] >= LAB.TOOL[r.P.i][1], draw(t) { const [, d, pic] = LAB.TINY[r.P.o], i = r.P.i, lim = LAB.TOOL[i][1], u = t - T0, on = smooth(u / .7), hunt = .10 * (1 - smooth((u - .5) / 1.4)); for (const k in O) O[k].visible = k === i; V.use(LAB.photo(pic)); V.field(1, false); V.u.uF.value = 2; V.u.uI.value = 0; V.u.uB.value = min(1.3, .20 * lim / (d * .6) + hunt); V.u.uG.value = i === 'em' ? 1 : 0; V.u.uT.value = floor(t * 12) / 12; V.u.uC.value = clamp((d / lim - .35) / .8, 0, 1); V.u.uL.value = .06 + .94 * on; V.u.uW.value = 0; if (i === 'light') M.set({ obj: 2, h: SHARP, light: .6, on }, t); if (i === 'em') for (let k = 0; k < 10; k++) e.put(k, on > .3 ? (t * .8 + k / 10) % 1 : 0); r.on = on; r.at.tool = i === 'eye' ? [X - .52, .95, .06] : i === 'light' ? [X - .82, 1.18, .06] : [X - .52, 1.20, .04]; } } }); return r;
  };
})();
/* ===== tabs ===== */
(function () {
  const LAB = window.LAB, F = LAB.fmt, vec = f => v => v.set(...f()), T0 = LAB.T0, C = LAB.C, { min, max, round, abs } = Math, OK = '#7fe0a0', D = [1.20, -.98, -.36];
  const manual = () => LAB.app.mode === 'manual', opt = (v, label) => ({ v, label }), wipe = o => { for (const k in o) delete o[k]; }, last = (got, n, none) => { const q = Object.values(got).slice(-n); return q.length ? q : [none]; }, mm = v => String(v >= .1 ? +v.toFixed(2) : v >= .001 ? +v.toFixed(4) : v.toFixed(7).replace(/0+$/, '')) + ' mm', eq = s => s.done ? 'equation rest' : 'equation';
  const CAM = { target: [.10, .62, 0], dir: [.02, .22, 1], w: 3.05, h: 1.58, wNarrow: 2.35, tNarrow: [-.12, .62, 0] };

  /* ---------- 1 ---------- */
  const PT = LAB.PARTS, JOB = [
    ['you look in here', 'nothing changes', 'It is a lens that magnifies the picture once more, usually 10 times.'], ['holds the lenses in line', 'nothing changes', 'The light travels through it from the objective to the eyepiece.'], ['changes the objective', 'larger, but a smaller part', 'Turn this ring until the next lens clicks into place above the slide.'], ['make the first large picture', 'larger, but a smaller part', 'Three lenses: 4 ×, 10 × and 40 ×. The longest one magnifies most and comes closest to the slide.'], ['holds the slide', 'moves the other way', 'The slide lies over the hole, held by two clips. Move the slide to the right and the picture moves to the left.'],
    ['controls the amount of light', 'brighter or darker', 'Its opening can be made wider or narrower. The lens above it gathers the light on the sample.'], ['lights the sample from below', 'dark without it', 'The light must pass through the sample, so the sample has to be thin. Some microscopes use a mirror and daylight.'], ['fast focusing', 'blurred, then sharp', 'It moves the stage a lot. Use it only with the shortest objective.'], ['makes the picture sharp', 'changes a very little', 'It moves the stage by a tiny amount. Use it with the stronger objectives.'], ['carry the microscope', 'nothing changes', 'Always carry it with two hands: one on the arm, one under the base.']];
  LAB.tabs.push({
    nav: 'The microscope', title: 'Get to know your microscope', startLabel: 'Show what it does', again: 'Show it again', hold: 1.0,
    explain: 'Cells are too small for the eye alone. A light microscope sends light through a thin sample and enlarges the picture with two sets of lenses. Choose a part and watch what it does.',
    params: [{ key: 'k', type: 'choice', label: 'Part of the microscope', def: 2, options: PT.map((q, i) => opt(i, q)) }, { key: 'n', type: 'choice', label: 'Names', def: 'all', options: [opt('all', 'Show all'), opt('one', 'Only this part'), opt('no', 'Hide (quiz)')] }],
    reads: [{ k: 'p', label: 'Part', c: 'amber' }, { k: 'j', label: 'Its job', c: 'teal' }, { k: 'c', label: 'The picture', c: 'cyan' }, { k: 'm', label: 'Magnification now' }],
    steps: ['Follow the yellow light from the lamp to the eyepiece. Name every part it passes.', 'Turn the nosepiece. What happens to the picture?', 'Choose the stage. Which way does the picture move when the slide moves to the right?', 'Compare the coarse and the fine focus knob.', 'Hide the names. Can you still name every glowing part?'],
    remember: ['Way of the light: lamp → diaphragm → sample → objective → tube → eyepiece → eye.', 'Two sets of lenses work together: objective and eyepiece.', 'The sample must be thin, so that light can pass through it.'],
    auto: PT.map((q, k) => ({ set: { k, n: 'all' }, say: `${q}: ${JOB[k][0]}.` })),
    note: 'The round picture shows onion skin as seen through the eyepiece. Light is drawn as yellow dots and moves much too slowly. The movements of the stage are enlarged. On some microscopes the tube moves instead of the stage.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.parts(s, .02), mon = s.display(...D), k = () => s.P.k, h = () => s.P.n === 'no';
      Object.assign(s, { cam: CAM, manual() { s.reset(); }, targets: () => [r.g], onParam: q => q === 'n' ? '' : 'play',
        sync() { r.draw(s.t); LAB.board(mon, k() + '|' + h() + round(r.m), { title: h() ? 'Which part is this?' : PT[k()], rows: [['Job', h() ? '?' : JOB[k()][0], C.P], ['Picture', JOB[k()][1], C.K], ['Magnification', round(r.m) + ' ×', C.E]], foot: h() ? 'say its name aloud' : 'part ' + (k() + 1) + ' of 10', big: 32 }); },
        read: () => ({ r: { p: h() ? '?' : PT[k()], j: h() ? '?' : JOB[k()][0], c: JOB[k()][1], m: round(r.m) + ' ×' }, verdict: h() ? ['equation', 'Which part is glowing?', 'Say its name and its job. Then show the names again to check.'] : [eq(s), `${PT[k()]}: ${JOB[k()][0]}`, JOB[k()][2]] }),
        labels: PT.map((q, i) => ({ cls: ['gold', '', 'net', 'amber', 'cyan', 'teal', 'gold', 'amber', 'cyan', ''][i], pr: 5, text: () => s.P.n === 'all' || s.P.n === 'one' && i === k() ? q : '', at: vec(() => r.at.p[i]), lift: [14, 6, 2, 2, 2, 2, 2, 2, 2, 2][i] })).concat({ cls: 'cyan', pr: 8, text: 'What the eye sees', at: vec(() => r.at.view), lift: 14 }) });
      return LAB.source(s, () => { s.labels.forEach((l, i) => { if (i < 10) l.pr = s.P && i === s.P.k ? 9 : 5; }); return r; });
    }
  });

  /* ---------- 2 ---------- */
  const Z = LAB.STEP, SN = [['A drop of water', 'Put one drop of water in the middle of a clean slide. It stops the skin from drying and folding.'], ['The onion skin', 'Peel the thin, clear skin from the inside of an onion scale. It is only one layer of cells thick. Lay it flat in the water.'], ['The stain', 'Add a drop of iodine solution. It colours the nuclei and makes the cells easier to see. Wait a little.'], ['The cover glass', 'Touch the water with one edge and lower the other edge slowly with a needle. The air can escape.'], ['Look at it', 'Put the slide on the stage and start with the shortest objective.']];
  LAB.tabs.push({
    nav: 'Prepare a slide', title: 'Make your own onion slide', startLabel: 'Prepare the slide', again: 'Prepare another', hold: 2.6, table: true, tableTitle: 'Your slides',
    explain: 'Good preparation gives a clear picture. Prepare onion skin step by step. Then change the stain or the way you lower the cover glass, and compare the pictures.',
    params: [{ key: 'st', type: 'choice', label: 'Stain', def: 'iodine', options: [opt('iodine', 'Iodine'), opt('none', 'No stain')] }, { key: 'lid', type: 'choice', label: 'Cover glass', def: 'slow', options: [opt('slow', 'Lower slowly at an angle'), opt('flat', 'Drop it flat')] }, { key: 'go', type: 'pad', label: 'Go to step', options: SN.map((q, i) => opt(i, String(i + 1))) }],
    reads: [{ k: 's', label: 'Step', c: 'amber' }, { k: 'n', label: 'Nuclei', c: 'net' }, { k: 'a', label: 'Air bubbles', c: 'cyan' }, { k: 'q', label: 'Your slide', c: 'teal' }],
    steps: ['Prepare a slide with iodine and lower the cover glass slowly.', 'Prepare one without stain. What is hard to see now?', 'Drop the cover glass flat. What are the round things with thick black edges?', 'Why must the onion skin be only one layer thick?', 'With an adult, try it with a real onion. Iodine stains skin and clothes and must not get into the eyes.'],
    remember: ['Order: water, thin sample, stain, cover glass, look.', 'A stain makes parts of the cell visible. Iodine is used for onion cells, methylene blue for cheek cells.', 'Air bubbles are not cells. They are round and have a thick dark edge.'],
    auto: [{ set: { st: 'iodine', lid: 'slow' }, say: 'With stain and without bubbles: a good slide.' }, { set: { st: 'none', lid: 'slow' }, say: 'Without stain the nuclei are hard to see.' }, { set: { st: 'iodine', lid: 'flat' }, say: 'Dropped flat: air bubbles are trapped.' }],
    note: 'Slide, onion and bottles are drawn at different scales, and the skin is drawn far too thick. Waiting times are shortened. In some lessons the skin is stained in a dish before it is laid on the slide.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.slide(s, .02), mon = s.display(...D), got = {}, i = () => r.step(s.t), dye = () => s.P.st === 'iodine', flat = () => s.P.lid === 'flat', q = () => dye() && !flat() ? 'good' : flat() ? dye() ? 'bubbles in the way' : 'pale, with bubbles' : 'pale', name = () => i() === 2 && !dye() ? 'No stain' : SN[i()][0];
      Object.assign(s, { cam: { target: [.04, .62, 0], dir: [.02, .38, 1], w: 3.15, h: 1.80, wNarrow: 2.6, tNarrow: [-.18, .56, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', action(k, v) { s.reset(); s.t = T0 + Z[v] + .01; LAB.app.playing = true; }, after() { if (manual()) got[s.P.st + s.P.lid] = [dye() ? 'Iodine' : 'None', flat() ? 'Dropped' : 'Slowly', q()]; },
        sync() { r.draw(s.t); LAB.board(mon, [i(), s.P.st, s.P.lid, r.v > .5].join('|'), { title: 'Onion slide', rows: SN.slice(0, 4).map((a, j) => [(j + 1) + '  ' + (j === 2 && !dye() ? 'No stain' : a[0]), j < i() ? 'done' : j === i() ? 'now' : '…', j < i() ? OK : C.E, j === i()]), foot: r.v > .5 ? 'Result: ' + q() : 'step ' + (i() + 1) + ' of 5', big: 32, px: 38 }); },
        read: () => { const v = r.v > .5; return { r: { s: (i() + 1) + ' of 5', n: v ? dye() ? 'clear, brown' : 'hardly visible' : '–', a: v ? flat() ? 'many' : 'none' : '–', q: v ? q() : 'not ready' }, table: { head: ['Stain', { t: 'Cover', c: 'cyan' }, { t: 'Slide', c: 'teal' }], rows: last(got, 4, ['–', '–', '–']) },
          verdict: v ? [eq(s), flat() ? 'Air bubbles!' : dye() ? 'A good slide' : 'The picture is pale', flat() ? 'Round things with thick black edges are trapped air. They hide the cells. Lower the cover glass at an angle.' : dye() ? 'Walls and nuclei are easy to see. The cells lie side by side like bricks.' : 'Onion skin has no colour of its own. A stain would make the nuclei visible.'] : ['equation', `${i() + 1}. ${name()}`, i() === 2 && !dye() ? 'You leave the skin uncoloured this time. Look at the nuclei later.' : i() === 3 && flat() ? 'You drop the cover glass flat. Where can the air go?' : SN[i()][1]] }; },
        labels: [{ cls: 'amber', pr: 5, text: 'Onion', at: vec(() => r.at.onion), lift: -34 }, { cls: 'cyan', pr: 6, text: 'Water', at: vec(() => r.at.b1), lift: 26 }, { cls: 'gold', pr: 6, text: 'Iodine solution', at: vec(() => r.at.b2), lift: 40 }, { pr: 4, text: 'Slide', at: vec(() => r.at.slide), lift: -18 }, { cls: 'gold', pr: 8, text: () => i() === 1 ? 'Onion skin' : '', at: vec(() => r.at.skin), lift: 26 }, { cls: 'cyan', pr: 8, text: () => i() === 3 ? 'Cover glass' : '', at: vec(() => r.at.cover), lift: 20 }, { cls: 'cyan', pr: 7, text: () => r.v > .5 ? 'What the eye sees, 100 ×' : 'Eyepiece', at: vec(() => r.at.view), lift: 14 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  const OB = LAB.OBJ.map(v => opt(v, v + ' ×')), sharp = r => r.blur < .009 ? 'sharp' : r.blur < .02 ? 'nearly sharp' : 'blurred', LI = ['', 'very dark', 'a little dark', 'good', 'bright', 'too bright'];
  LAB.tabs.push({
    nav: 'Focus and light', title: 'Find a sharp, clear picture', startLabel: 'Look', again: 'Look again', hold: 1.7,
    explain: 'Now you work the microscope. Start with the shortest objective. Turn the coarse knob until you see the cells. Then change to a stronger lens and use only the fine knob.',
    params: [{ key: 'ob', type: 'choice', label: 'Objective', def: 4, options: OB }, { key: 'h', type: 'range', label: 'Coarse focus knob', min: 0, max: 10, step: 1, fmt: v => String(v), def: 1 }, { key: 'f', type: 'range', label: 'Fine focus knob', min: -5, max: 5, step: 1, fmt: v => (v > 0 ? '+' : '') + String(v).replace('-', '−'), def: 0 }, { key: 'li', type: 'range', label: 'Diaphragm opening', min: 1, max: 5, step: 1, fmt: v => LI[v], def: 3 }],
    reads: [{ k: 's', label: 'Picture', c: 'amber' }, { k: 'l', label: 'Light', c: 'teal' }, { k: 'm', label: 'Magnification', c: 'cyan' }, { k: 'g', label: 'Lens and slide' }],
    steps: ['Take the 4 × lens. Turn the coarse knob until you can see the cells.', 'Change to 10 ×, then to 40 ×. Is the picture still perfectly sharp?', 'With 40 ×, use only the fine knob to make it sharp.', 'Close the diaphragm, then open it fully. Which setting shows the walls best?', 'With 40 ×, turn the coarse knob to 8. Why is this dangerous?'],
    remember: ['Begin with the lowest magnification, then change to a stronger lens.', 'Coarse knob only with the shortest objective. Fine knob with the stronger ones.', 'Too little light: dark. Too much light: pale. Choose the opening that shows most detail.'],
    auto: [{ set: { ob: 4, h: 1, f: 0, li: 3 }, say: '4 × lens, far from focus: everything is blurred.' }, { set: { ob: 4, h: 6, f: 0, li: 3 }, say: 'Coarse knob: the cells appear.' }, { set: { ob: 10, h: 6, f: 0, li: 3 }, say: '10 ×: larger, and the cells are still sharp.' }, { set: { ob: 40, h: 6, f: 0, li: 4 }, say: '40 ×: now it is blurred again.' }, { set: { ob: 40, h: 6, f: 4, li: 4 }, say: 'Fine knob: sharp.' }, { set: { ob: 40, h: 6, f: 4, li: 1 }, say: 'Diaphragm nearly closed: too dark.' }],
    note: 'The numbers on the knobs are free units, and the movements of the stage are enlarged. The blur is calculated from the distance to the sharp position: the stronger the lens, the smaller the range that is sharp. Here the sharp position is the same for all three lenses.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.look(s, .02), mon = s.display(...D), good = () => sharp(r) === 'sharp' && [3, 4].includes(s.P.li);
      Object.assign(s, { cam: CAM, manual() { s.reset(); }, targets: () => [r.g], onParam: () => 'play',
        sync() { r.draw(s.t); LAB.board(mon, [round(r.m), sharp(r), s.P.li, r.touch()].join('|'), { title: 'Onion skin, iodine', rows: [['Magnification', round(r.m) + ' ×', C.K], ['Picture', sharp(r).toUpperCase(), sharp(r) === 'sharp' ? OK : sharp(r) === 'blurred' ? C.H : C.E], ['Light', LI[s.P.li], [3, 4].includes(s.P.li) ? OK : C.H]], foot: r.touch() ? 'STOP! Lens touches the slide' : good() ? 'a clear picture' : 'keep adjusting', big: 38, px: 38 }); },
        read: () => ({ r: { s: sharp(r), l: LI[s.P.li], m: 10 * s.P.ob + ' ×', g: r.touch() ? 'touching!' : { 4: 'wide gap', 10: 'small gap', 40: 'very close' }[s.P.ob] }, verdict: r.touch() ? ['equation', 'Stop! The lens touches the slide', 'The long lens can break the slide or get scratched. Turn the coarse knob back.'] : sharp(r) !== 'sharp' ? ['equation', sharp(r) === 'blurred' ? 'The picture is blurred' : 'Nearly sharp', s.P.ob === 4 ? 'Turn the coarse knob slowly until the walls look thin and clear.' : abs(r.err) > 1 ? 'You are far from focus. Go back to 4 × and find the cells first.' : 'You are close. Use the fine knob.'] : good() ? [eq(s), 'Sharp and clear', s.P.ob === 40 ? 'At 400 × you see walls and brown nuclei. Even one step of the fine knob matters.' : 'Now you may change to a stronger lens.'] : ['equation', s.P.li < 3 ? 'Sharp, but too dark' : 'Sharp, but too pale', s.P.li < 3 ? 'Open the diaphragm to let more light through.' : 'Close the diaphragm a little. The walls will stand out more.'] }),
        labels: [{ cls: 'cyan', pr: 8, text: () => 'What the eye sees, ' + round(r.m) + ' ×', at: vec(() => r.at.view), lift: 14 }, { cls: 'amber', pr: 7, text: () => 'Objective ' + s.P.ob + ' ×', at: vec(() => r.at.obj), lift: 26 }, { cls: 'gold', pr: 6, text: 'Focus knobs', at: vec(() => r.at.knob), lift: 22 }, { cls: 'cyan', pr: 6, text: 'Stage with slide', at: vec(() => r.at.stage), lift: -26 }, { cls: 'teal', pr: 5, text: 'Diaphragm', at: vec(() => r.at.lev), lift: -20 }, { cls: 'teal', pr: 9, text: () => mm(r.V.len), at: vec(() => r.at.bar), lift: 12 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 4 ---------- */
  const SP = { letter: ['Letter e', 0, 'printed letter'], onion: ['Onion skin', .06, 'cells'], cheek: ['Cheek cells', .06, 'cells'], weed: ['Water plant', .03, 'cells'], blood: ['Blood', .0075, 'red cells'] }, SEE = { letter: 'It is upside down and left and right are exchanged. The microscope turns every picture.', onion: 'Long cells with walls lie side by side like bricks. Each has a nucleus.', cheek: 'Flat cells without a wall and with an uneven edge. The blue spot is the nucleus.', weed: 'Small cells with walls. The green grains are chloroplasts.', blood: 'Many small red cells without a nucleus. The large one with the violet nucleus is a white blood cell.' };
  LAB.tabs.push({
    nav: 'Magnification', title: 'How large does a cell look?', startLabel: 'Look', again: 'Look again', hold: 1.8, table: true, tableTitle: 'Your measurements',
    explain: 'Objective and eyepiece work together. Total magnification = eyepiece × objective. Choose a sample and the lenses. Watch how much of the sample you can still see.',
    params: [{ key: 'sp', type: 'choice', label: 'Sample', def: 'letter', options: Object.keys(SP).map(k => opt(k, SP[k][0])) }, { key: 'ob', type: 'choice', label: 'Objective', def: 4, options: OB }, { key: 'ey', type: 'choice', label: 'Eyepiece', def: 10, options: [opt(10, '10 ×'), opt(15, '15 ×')] }, { key: 'sl', type: 'range', label: 'Move the slide', min: -3, max: 3, step: 1, fmt: v => v < 0 ? 'left ' + -v : v > 0 ? 'right ' + v : 'middle', def: 0 }],
    reads: [{ k: 'm', label: 'Total magnification', c: 'amber' }, { k: 'f', label: 'Width of the field you see', c: 'cyan' }, { k: 'n', label: 'Cells that fit side by side', c: 'teal' }, { k: 'w', label: 'Real width of one cell' }],
    steps: ['Look at the letter e. How has the microscope turned it?', 'Move the slide to the right. Which way does the picture move?', 'Go from 40 × to 400 ×. Do you see more or less of the sample?', 'Count the onion cells side by side at 100 ×. Divide the field width by this number. What is the width of one cell?', 'Compare cheek cells and onion cells. Which have walls?'],
    remember: ['Total magnification = magnification of the eyepiece × magnification of the objective.', 'The stronger the magnification, the smaller the part of the sample you see.', 'Real width of a cell = width of the field ÷ number of cells side by side.'],
    auto: [{ set: { sp: 'letter', ob: 4, ey: 10, sl: 0 }, say: 'The letter e is upside down.' }, { set: { sp: 'letter', ob: 4, ey: 10, sl: 2 }, say: 'The slide moves right, the picture moves left.' }, { set: { sp: 'onion', ob: 10, ey: 10, sl: 0 }, say: 'Onion skin, 100 ×.' }, { set: { sp: 'onion', ob: 40, ey: 10, sl: 0 }, say: 'Onion skin, 400 ×: larger, but fewer cells.' }, { set: { sp: 'cheek', ob: 40, ey: 10, sl: 0 }, say: 'Cheek cells, 400 ×: no walls.' }, { set: { sp: 'blood', ob: 40, ey: 15, sl: 0 }, say: 'Blood, 600 ×: very small cells.' }],
    note: 'The pictures are painted from real sizes and colours, not photographed. Onion is coloured with iodine, cheek cells with methylene blue, blood with a special stain. Field width for a 10 × eyepiece with 18 mm opening. Cells differ in size, so the widths are typical values.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.look(s, .02), mon = s.display(...D), got = {}, q = () => SP[s.P.sp], tot = () => s.P.ob * s.P.ey, fw = () => 18 / s.P.ob * 10 / s.P.ey, n = () => q()[1] ? round(fw() / q()[1]) : 0;
      Object.assign(s, { cam: CAM, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) got[s.P.sp + tot()] = [q()[0], tot() + ' ×', mm(fw()), n() ? 'about ' + n() : '–']; },
        sync() { r.draw(s.t); LAB.board(mon, [s.P.sp, s.P.ob, s.P.ey].join('|'), { title: q()[0], rows: [['Eyepiece × objective', s.P.ey + ' × ' + s.P.ob, C.K], ['Magnification', tot() + ' ×', C.E], ['Field of view', mm(fw()), C.P]], foot: n() ? 'about ' + n() + ' cells fit side by side' : 'the letter is upside down', big: 40, px: 38 }); },
        read: () => ({ r: { m: tot() + ' ×', f: mm(fw()), n: n() ? 'about ' + n() : '–', w: q()[1] ? 'about ' + mm(q()[1]) : '–' }, table: { head: ['Sample', { t: 'Magnif.', c: 'amber' }, { t: 'Field', c: 'cyan' }, { t: 'Cells', c: 'teal' }], rows: last(got, 6, ['–', '–', '–', '–']) },
          verdict: s.P.sl ? [eq(s), `The slide moves ${s.P.sl > 0 ? 'right' : 'left'}, the picture ${s.P.sl > 0 ? 'left' : 'right'}`, 'The picture is upside down and reversed, so it moves the other way.'] : [eq(s), `${s.P.ey} × ${s.P.ob} = ${tot()} times larger`, s.P.sp === 'letter' && s.P.ob === 40 ? 'You see only the edge of the black ink. The field has become too small for the whole letter.' : s.P.sp !== 'letter' && s.P.ob === 4 ? 'You see many cells, but they are very small. Choose a stronger objective.' : SEE[s.P.sp]] }),
        labels: [{ cls: 'cyan', pr: 8, text: () => 'What the eye sees, ' + tot() + ' ×', at: vec(() => r.at.view), lift: 14 }, { cls: 'amber', pr: 7, text: () => 'Objective ' + s.P.ob + ' ×', at: vec(() => r.at.obj), lift: 26 }, { cls: 'gold', pr: 6, text: () => 'Eyepiece ' + s.P.ey + ' ×', at: vec(() => r.at.eye), lift: 22 }, { cls: 'cyan', pr: 6, text: () => 'Slide: ' + q()[0], at: vec(() => r.at.stage), lift: -26 }, { cls: 'teal', pr: 9, text: () => mm(r.V.len), at: vec(() => r.at.bar), lift: 12 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  const TI = LAB.TINY, TO = LAB.TOOL, WHAT = { em: 'Very fine details, but only in black and white. The sample is specially prepared and no longer alive.' };
  LAB.tabs.push({
    nav: 'How small?', title: 'What is the smallest thing we can see?', startLabel: 'Look', again: 'Look again', hold: 1.6, table: true, tableTitle: 'Can we see it?',
    explain: 'Every way of seeing has a limit. If two points are closer together than this limit, they melt into one. Choose something tiny and find out what you need to see it.',
    params: [{ key: 'o', type: 'choice', label: 'Tiny thing', def: 0, options: TI.map((q, i) => opt(i, q[0])) }, { key: 'i', type: 'choice', label: 'Look with', def: 'eye', options: Object.keys(TO).map(k => opt(k, TO[k][0])) }],
    reads: [{ k: 'd', label: 'Real size', c: 'cyan' }, { k: 'l', label: 'Limit of this way of seeing', c: 'amber' }, { k: 'v', label: 'Can we see it?', c: 'teal' }, { k: 'a', label: 'Living samples?' }],
    steps: ['Look at a grain of salt with the eye alone. Then try the cheek cell.', 'Use the light microscope for the blood cell and the bacterium.', 'Can the light microscope show a virus? Compare its size with the limit.', 'Take the electron microscope. What do you notice about the colours?', 'A scientist wants to watch a living cell move. Which microscope should they choose?'],
    remember: ['The eye alone sees things down to about 0.1 mm. Most cells are smaller.', 'A light microscope shows cells, larger organelles and bacteria, and it can show living cells.', 'An electron microscope uses electrons instead of light. It shows the finest parts, such as ribosomes, and viruses, but no living cells.'],
    auto: [{ set: { o: 0, i: 'eye' }, say: 'A grain of salt: the eye alone is enough.' }, { set: { o: 1, i: 'eye' }, say: 'A cheek cell is too small for the eye.' }, { set: { o: 1, i: 'light' }, say: 'The light microscope shows it.' }, { set: { o: 3, i: 'light' }, say: 'Bacteria: small, but visible.' }, { set: { o: 4, i: 'light' }, say: 'A virus is smaller than the limit of light.' }, { set: { o: 4, i: 'em' }, say: 'The electron microscope shows the virus.' }],
    note: 'Every object is drawn so large that it fills the circle; only the fineness of detail is compared. A real light microscope cannot enlarge a bacterium that far with this sharpness. The limits are rounded. Objects are models, coloured as an aid. Eye and microscopes have different scales.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.limits(s, .02), mon = s.display(...D), got = {}, o = () => TI[s.P.o], t = () => TO[s.P.i], ok = () => r.ok();
      Object.assign(s, { cam: CAM, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) got[s.P.o + s.P.i] = [o()[0], t()[0].split(' ')[0], ok() ? 'yes' : 'no']; },
        sync() { r.draw(s.t); LAB.board(mon, s.P.o + s.P.i + s.done, { title: o()[0], rows: [['Real size', mm(o()[1]), C.K], ['Limit: ' + t()[0].toLowerCase(), mm(t()[1]), C.E], ['Visible?', s.done ? ok() ? 'YES' : 'NO' : '…', ok() ? OK : C.H]], foot: !s.done ? 'look closely …' : ok() ? 'larger than the limit' : 'smaller than the limit', big: 36, px: 38 }); },
        read: () => ({ r: { d: mm(o()[1]), l: 'about ' + mm(t()[1]), v: s.done ? ok() ? 'yes' : 'no' : '…', a: s.P.i === 'em' ? 'no' : 'yes' }, table: { head: ['Thing', { t: 'Seen with', c: 'cyan' }, { t: 'Visible', c: 'teal' }], rows: last(got, 6, ['–', '–', '–']) },
          verdict: !s.done ? ['equation', 'Can we see it?', 'Compare its size with the limit.'] : ok() ? [eq(s), 'Yes, we can see it', s.P.i === 'em' ? WHAT.em : s.P.i === 'eye' ? 'We see a tiny grain, but no fine details.' : s.P.o === 3 ? 'Bacteria appear as small rods. Their finest threads stay invisible.' : 'It is much larger than the limit, so we see it clearly.'] : [eq(s), 'No, it is too small', s.P.i === 'eye' ? 'All its details melt together. We need a microscope.' : 'It is smaller than the finest detail that light can show. Stronger lenses do not help.'] }),
        labels: [{ cls: 'amber', pr: 8, text: () => t()[0], at: vec(() => r.at.tool), lift: 14 }, { cls: 'cyan', pr: 8, text: () => o()[0] + ', ' + mm(o()[1]), at: vec(() => r.at.view), lift: 14 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 ---------- */
  const won = new Set(), KEYS = [1, 2, 3, 4, 5], ABC = ['A', 'B', 'C'], MIS = {
    1: { n: 'Magnify', g: 'look', P: { sp: 'cheek', ob: 40, ey: 10, sl: 0 }, q: 'The eyepiece magnifies 10 ×, the objective 40 ×. How large is the total magnification?', o: ['50 ×', '400 ×', '4000 ×'], ok: 1, why: '10 × 40 = 400. The two numbers are multiplied.', no: 'The second lens enlarges a picture that is already enlarged. Should you add or multiply?' },
    2: { n: 'Which way?', g: 'look', P: { sp: 'letter', ob: 4, ey: 10, sl: 0 }, q: 'You move the slide to the right. Where does the picture go?', o: ['To the left', 'To the right', 'It does not move'], ok: 0, why: 'The picture is upside down and reversed, so it moves the other way.', no: 'Look at the letter e. How has the microscope turned it?' },
    3: { n: 'Strange rings', g: 'slide', P: { st: 'iodine', lid: 'flat' }, q: 'Your slide shows round things with thick black edges. What are they?', o: ['Nuclei', 'Bacteria', 'Air bubbles'], ok: 2, why: 'The cover glass was dropped flat and trapped air. Lower it slowly at an angle.', no: 'Play the scene and watch how the cover glass comes down.' },
    4: { n: 'Blurred', g: 'look', P: { sp: 'onion', ob: 40, ey: 10, sl: 0, h: 6, f: 0, li: 4 }, q: 'With the 40 × lens the picture is a little blurred. What should you use?', o: ['The coarse knob', 'The fine knob', 'The diaphragm'], ok: 1, why: 'The strong lens is very close to the slide. The fine knob moves the stage only a little.', no: 'Look at the gap between lens and slide. What could happen with a large movement?' },
    5: { n: 'Virus', g: 'limits', P: { o: 4, i: 'light' }, q: 'A virus is 0.0001 mm wide. What do you need to see it?', o: ['An eyepiece of 15 ×', 'More light', 'An electron microscope'], ok: 2, why: 'The virus is smaller than the limit of a light microscope, which is about 0.0002 mm.', no: 'The limit of a light microscope is about 0.0002 mm. Stronger lenses do not change it.' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'Are you a microscope expert?', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems from the work with a microscope. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['Total magnification = eyepiece × objective.', 'Start low, focus, then go stronger and use the fine knob.', 'Light microscope: living cells. Electron microscope: the finest details.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'How large is the total magnification?', 'Which way does the picture move?', 'What are these rings?', 'Which knob helps?', 'How can we see a virus?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5.',
    build() {
      const s = LAB.stage(), mon = s.display(...D), m = () => MIS[s.P.k], good = () => s.P.ans === m().ok, rig = {}, show = () => { const c = cur(); for (const k in rig) rig[k].g.visible = rig[k] === c; };
      const pars = k => { const q = MIS[k], P = { ...q.P }; if (s.P && s.P.k === k && good()) { if (k === 2) P.sl = 2; if (k === 4) P.f = 4; if (k === 5) P.i = 'em'; } return P; }, make = k => { const n = MIS[k].g; if (rig[n]) return rig[n]; const r = rig[n] = LAB.rigs[n](s, .02), st = r.start; r.start = () => st(pars(s.P ? s.P.k : k)); r.start(); r.draw(0); return r; }, cur = () => make(s.P ? s.P.k : 1);
      const L = { 1: () => ['? ×', () => cur().at.view], 2: () => [good() ? 'The picture moves left' : 'Letter e', () => cur().at.view], 3: () => ['What are the rings?', () => cur().at.view], 4: () => [good() ? 'Sharp again' : 'A little blurred', () => cur().at.view], 5: () => [good() ? 'Electron microscope' : 'Light microscope', () => cur().at.view] };
      Object.assign(s, { cam: { ...CAM, h: 1.62 }, passed: () => won, manual() { s.P.ans = -1; s.reset(); }, targets: () => [cur().g],
        onParam(k) { if (k === 'k') { s.P.ans = -1; if (rig.look) rig.look.fresh = true; s.reset(); return ''; } if (good()) won.add(s.P.k); return 'play'; }, action(k, a) { if (a === 'next') { s.P.k = s.P.k % 5 + 1; s.P.ans = -1; if (rig.look) rig.look.fresh = true; s.reset(); return 'stop'; } },
        sync() { const q = m(), g = good(); show(); cur().draw(s.t); LAB.board(mon, s.P.k + '|' + s.P.ans, { title: `Problem ${s.P.k}: ${q.n}`, rows: q.o.map((o, i) => [ABC[i], o, s.P.ans === i ? g ? OK : C.H : C.T]), foot: s.P.ans < 0 ? 'A, B or C?' : g ? 'CORRECT' : 'NOT YET', big: 38 }); },
        read() { const q = m(); return { r: { a: q.o[0], b: q.o[1], c: q.o[2], y: s.P.ans < 0 ? 'Not yet' : ABC[s.P.ans] }, verdict: s.P.ans < 0 ? ['equation', `Problem ${s.P.k}: ${q.n}`, q.q] : good() ? ['equation rest', 'Correct', q.why] : ['equation', 'Not yet', q.no] }; },
        labels: [{ cls: 'gold', pr: 8, text: () => L[s.P.k]()[0], at: vec(() => L[s.P.k]()[1]()), lift: 14 }] });
      return LAB.source(s, cur);
    }
  });
})();
/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const PAGES = ['parts', 'slide', 'focus', 'magnify', 'limits', 'challenge'];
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
    if (!['dais', 'kit', 'tools', 'ped', 'frame', 'micro', 'prep', 'emic', 'pics'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

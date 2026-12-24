/* Plant and Animal Cells Compared. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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
  const texture = (img, rep) => { const t = new T.CanvasTexture(img); t.wrapS = t.wrapT = rep ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; return t; };
  /* painted sample: two textures, plain and coloured, kept for the whole visit */
  const sample = n => cache[n] || (cache[n] = (() => { const [W, mm, rep, f] = paint[n], one = st => { const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'); f(g, W, st); return texture(c, rep); }, b = one(true); return { a: ['onion', 'cheek'].includes(n) ? one(false) : b, b, per: mm, px: W }; })());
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
  LAB.sample = sample;
})();
/* ===== models/rigs ===== */
/* The exhibits. Random movements use fixed starting numbers, so every run can be repeated. */
(function () {
  const LAB = window.LAB, K = LAB.kit, T = THREE, { base, group, post, sparks, many, lit, copies } = LAB.tool, T0 = LAB.T0, R = LAB.rigs, { sin, cos, abs, PI, min, max, floor, round, sqrt, hypot, pow, exp } = Math, TAU = 2 * PI, { clamp, smooth, lerp } = K, no = [0, -9, 0];
  const own = (s, set, p) => { const sw = {}; Object.keys(LAB_ASSETS[set].geo[p]).forEach(n => { sw[n] = K.fresh(n); s.own.push(sw[n]); }); const o = K.part(set, p, sw); o.mats = Object.values(sw); return o; }, put = (par, o, p, k = 1, r) => { o.position.set(...p); o.scale.setScalar(k); if (r) o.rotation.set(...r); par.add(o); return o; };
  const M = new T.Matrix4(), Q = new T.Quaternion(), Eu = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3(), mat = (x, y, z, a = 0, b = 0, c = 0, k = 1) => { Eu.set(a, b, c); Q.setFromEuler(Eu); V1.set(x, y, z); V2.setScalar(k); return M.compose(V1, Q, V2); };
  const cradle = (g, y, r, x = 0, z = 0) => { g.add(K.mesh(new T.TorusGeometry(r, .012, 14, 80).rotateX(PI / 2), K.material('steel'), [x, y, z])); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + PI / 2; post(g, x + r * cos(a), y, z + r * sin(a), .7); } };

  /* ---------- open cells. The cut is the plane y = 0 ---------- */
  LAB.PARTS = ['Cell wall', 'Cell membrane', 'Cytoplasm', 'Nucleus', 'Mitochondria', 'Endoplasmic reticulum', 'Golgi apparatus', 'Large vacuole', 'Chloroplasts', 'Lysosomes', 'Centrioles'];
  LAB.HAS = [[1, 0], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 1], [1, 0], [1, 0], [0, 1], [0, 1]]; /* plant, animal */
  const open = (s, par, plant, extra) => {
    const P = LAB.PARTS.map(() => null), at = LAB.PARTS.map(() => null), add = (i, o, p, k = 1, r = [0, 0, 0]) => { const w = new T.Group(); w.add(o); put(par, w, p, k, r); w.home = w.position.clone(); w.k0 = k; const q = P[i] = P[i] || { g: [], m: [] }; q.g.push(w); if (o.mats) q.m.push(...o.mats); return w; }, fix = (i, o) => { par.add(o); P[i] = { g: [], m: o.mats, o }; };
    const nuc = (p, k) => { const nu = new T.Group(), L = ['envel', 'nucleolus', 'chrom'].map(n => own(s, 'cell', n)); nu.add(...L); nu.mats = L.flatMap(o => o.mats); return add(3, nu, p, k); };
    const er = (p, k, a) => { const rr = own(s, 'cell', 'rer'), rb = K.material('ribo'), RP = LAB_ASSETS.cell.ribo, n = RP.length / 3, q = many(s, rr, lit(new T.SphereGeometry(.0052, 7, 5)), rb, n); for (let i = 0; i < n; i++) q.put(i, RP[3 * i], RP[3 * i + 1], RP[3 * i + 2]); q.done(); return add(5, rr, p, k, [0, a, 0]); };
    const rep = (i, set, part, L) => { const o0 = own(s, set, part); return L.map(([x, z, a, k = 1, y = -.02], j) => { const o = j ? o0.clone() : o0; o.mats = j ? null : o0.mats; return add(i, o, [x, y, z], k, [0, a, 0]); }); };
    if (plant) {
      fix(0, own(s, 'pcell', 'pwall')); fix(1, own(s, 'pcell', 'pmem')); fix(2, own(s, 'pcell', 'pcyt')); nuc([-.44, 0, -.16], .74); er([-.44, 0, -.16], .74, 2.15 + PI * .52); rep(6, 'cell', 'golgi', [[-.38, .33, 2.6, .78, 0]]); add(7, own(s, 'pcell', 'vacu'), [.20, .012, 0]);
      rep(8, 'pcell', 'chls', [[-.07, .40, .05], [.18, .405, -.06], [.44, .395, .1], [-.02, -.40, .1], [.24, -.405, -.05], [.50, -.385, .15], [-.60, .10, 1.4, .92], [.615, -.27, 1.2, .8]]); rep(4, 'cell', 'mito', [[-.57, .30, .9, .9], [-.22, -.41, .2, .9]]); rep(4, 'cell', 'mitocut', [[-.16, .29, .9, .95, .004]]);
      at[0] = [.45, .02, .52]; at[1] = [.655, .0, .16]; at[2] = [-.24, -.02, .16]; at[3] = [-.44, .16, -.20]; at[4] = [-.57, .04, .30]; at[5] = [-.22, .06, -.14]; at[6] = [-.38, .05, .33]; at[7] = [.22, .02, 0]; at[8] = [.18, .04, .405];
    } else {
      fix(1, own(s, 'cell', 'memb')); fix(2, own(s, 'cell', 'cytos')); nuc([-.02, 0, -.10], 1); er([-.02, 0, -.10], 1, 0); const se = own(s, 'cell', 'ser'); se.mats.forEach(m => P[5].m.push(m)); se.mats = null; P[5].ser = add(5, se, [0, -.02, 0]); rep(6, 'cell', 'golgi', [[.35, .10, 0, 1, .002]]); P[4] = null;
      P4: { const c = own(s, 'cell', 'mitocut'), w = add(4, c, [0, .012, .365], 1.2, [.12, .1, 0]); P[4].cut = w; } rep(4, 'cell', 'mito', [[.275, .385, .55], [-.29, .40, -.55], [.475, -.17, 1.45], [.30, -.40, -.60], [-.515, -.06, 1.5]]); rep(9, 'cell', 'lyso', [[.165, .275, 0, 1.05], [-.14, .245, 0, .85], [.12, -.49, 0, .9]]); add(10, own(s, 'cell', 'centri'), [.175, .012, .115], .85, [.2, .5, .3]);
      at[1] = [.60, .0, .10]; at[2] = [.02, -.03, .50]; at[3] = [-.02, .20, -.14]; at[4] = [0, .03, .37]; at[5] = [-.27, .10, -.36]; at[6] = [.36, .07, .10]; at[9] = [.165, .02, .275]; at[10] = [.18, .05, .115];
    }
    if (extra) extra({ P, at, add, rep });
    const v = new T.Vector3(); return { P, at, g: par, /* lift part i by u (0..1) and let it glow */
      show(i, u, t, k = .30) { const p = P[i]; if (!p) return; const b = .5 + .5 * sin(t * 4), big = [3, 5, 7].includes(i); p.g.forEach((w, j) => { w.position.copy(w.home); w.position.y += u * (p.g.length > 1 && j ? k * .5 : k) * (i === 7 ? .75 : 1); w.scale.setScalar(w.k0 * (1 + u * (big ? .06 : .35))); }); p.m.forEach(m => { m.emissive.setHex(u > .02 ? 0xff9a20 : 0); m.emissiveIntensity = u * ([3, 5, 7].includes(i) ? .05 + .07 * b : .10 + .12 * b); }); },
      place(i, u, out, k = .30) { par.updateWorldMatrix(true, false); const a = at[i]; if (!a) return no; v.set(a[0], a[1] + (P[i] && P[i].g.length ? u * k * 1.1 : 0), a[2]).applyMatrix4(par.matrixWorld); return [v.x, v.y, v.z]; } };
  };

  /* ---------- 1 · side by side ---------- */
  R.compare = (s, X) => {
    const g = group(s, X), mk = (x, plant, S, y) => { const B = new T.Group(); B.position.set(x, y, .10); B.rotation.x = .56; B.scale.setScalar(S); g.add(B); return open(s, B, plant); }, a = mk(-.62, true, .70, .60), b = mk(.40, false, .70, .60); for (const x of [-.24, .24]) post(g, -.62 + x, .34, -.05, .9); post(g, .40, .18, .10, 1); g.add(K.mesh(new T.TorusGeometry(.16, .012, 14, 60).rotateX(PI / 2), K.material('steel'), [.40, .195, .10]));
    const sel = P => P.g === 'both' ? LAB.HAS.map(q => q[0] && q[1]) : P.g === 'plant' ? LAB.HAS.map(q => q[0] && !q[1]) : P.g === 'animal' ? LAB.HAS.map(q => !q[0] && q[1]) : LAB.HAS.map((_, i) => i === P.k);
    const r = base({ g, at: { pl: LAB.PARTS.map(() => no), an: LAB.PARTS.map(() => no), tp: [X - .62, .96, -.18], ta: [X + .40, .96, -.18] }, own: { end: () => T0 + 4, sel: i => !!sel(r.P)[i], draw(t) { const on = sel(r.P), u = smooth((t - T0 + .1) / 1.0), one = r.P.g === 'part'; LAB.PARTS.forEach((_, i) => { const w = on[i] ? u : 0, k = one ? .34 : .16; a.show(i, w, t, k); b.show(i, w, t, k); r.at.pl[i] = a.place(i, w, 0, k); r.at.an[i] = b.place(i, w, 0, k); }); } } }); return r;
  };

  /* ---------- 2 · build a cell ---------- */
  R.build = (s, X) => {
    const g = group(s, X), mk = plant => { const B = new T.Group(); B.position.set(-.10, .70, .04); B.rotation.x = .54; B.scale.setScalar(1.08); g.add(B); const q = {}; const c = open(s, B, plant, ({ P, add, rep }) => { q.small = add(plant ? 7 : 7, own(s, 'pcell', 'vacs'), plant ? [.10, -.01, .06] : [-.36, -.005, .20], plant ? 1.2 : .8); if (plant) q.cen = add(10, own(s, 'cell', 'centri'), [-.17, .012, .02], .85, [.2, .5, .3]); else { q.large = add(7, own(s, 'pcell', 'vacu'), [.02, .035, .335], .60); q.chl = rep(8, 'pcell', 'chls', [[.43, .30, .8, .95], [-.44, .27, -.7, .95], [.10, -.50, .1, .95], [.50, -.03, 1.4, .85], [-.02, .545, 0, .9]]); } }); if (plant) { q.large = c.P[7].g[0]; q.chl = c.P[8].g; } else q.cen = c.P[10].g[0]; c.q = q; c.B = B; c.plant = plant; return c; }, A = mk(true), Bn = mk(false); cradle(g, .20, .34, -.10, .04);
    let was = null; const r = base({ g, at: { p: LAB.PARTS.map(() => no), top: [X - .10, 1.32, -.3] }, own: { init(P) { was = r.now || null; r.now = { ...P }; r.from = was || {}; }, end: () => T0 + 2.4, draw(t) { const P = r.P, c = P.w === 'yes' ? A : Bn, o = c === A ? Bn : A; c.B.visible = true; o.B.visible = false; const flip = r.from.w !== P.w, u = smooth((t - .15) / 1.2); c.B.scale.setScalar(1.08 * (flip ? lerp(.82, 1, smooth(t / .7)) : 1)); const drop = (w, on, key) => { const fresh = flip || r.from[key] !== P[key], z = fresh ? u : 1; w.visible = on; w.position.copy(w.home); w.position.y += (1 - z) * .55; }; drop(c.q.large, P.v === 'large', 'v'); drop(c.q.small, P.v === 'small', 'v'); c.q.chl.forEach(w => drop(w, P.c === 'yes', 'c')); drop(c.q.cen, P.z === 'yes', 'z'); if (!c.plant) { c.P[4].cut.visible = P.v !== 'large'; c.P[5].ser.visible = true; }
      LAB.PARTS.forEach((_, i) => { r.at.p[i] = c.place(i, 0); }); const w = p => { V1.set(...p).applyMatrix4(c.B.matrixWorld); return [V1.x, V1.y, V1.z]; }; r.at.p[7] = w(c.q[P.v === 'large' ? 'large' : 'small'].position.toArray()); r.at.p[8] = w(c.q.chl[c.plant ? 1 : 0].position.toArray()); r.at.p[10] = w(c.q.cen.position.toArray()); } } }); return r;
  };

  /* ---------- see-through cells for the tests ---------- */
  /* round body pressed between two plates: x² + z² and y are joined with exponent n; volume stays equal */
  const IN = n => { let q = 0; for (let i = 0; i < 60; i++) q += pow(1 - pow((i + .5) / 60, n), 2 / n) / 60; return q; }, I2 = IN(2);
  const shell = (seg = 72) => { const g = new T.SphereGeometry(1, seg, 48), p = g.attributes.position, D = p.array.slice(); lit(g); g.flat = (a, b, n, w = 0) => { for (let i = 0; i < p.count; i++) { const x = D[3 * i], y = D[3 * i + 1], z = D[3 * i + 2], l = pow(pow(hypot(x, z), n) + pow(abs(y), n), -1 / n) * (1 + w * sin(x * 15 + 1) * sin(y * 13 + 2) * sin(z * 14)); p.setXYZ(i, x * l * a, y * l * b, z * l * a); } p.needsUpdate = true; g.computeVertexNormals(); }; g.box = (a, b, c, n) => { for (let i = 0; i < p.count; i++) { const x = D[3 * i], y = D[3 * i + 1], z = D[3 * i + 2], l = pow(pow(abs(x), n) + pow(abs(y), n) + pow(abs(z), n), -1 / n); p.setXYZ(i, x * l * a, y * l * b, z * l * c); } p.needsUpdate = true; g.computeVertexNormals(); }; return g; };
  const RP = [[.40, .20, .30, .4], [-.42, -.30, .25, 1], [.10, -.55, -.25, 2], [-.45, .38, -.15, 2.6], [.30, .52, -.10, .9]];
  const mito5 = (s, par) => RP.map(([, , , a]) => put(par, K.part('cell', 'mito'), [0, 0, 0], .42, [a, a * 2, a]));
  /* animal cell, radius r0. set(b, n): half height b × r0 */
  const animal = (s, par, r0) => { const G = new T.Group(), gm = shell(), m = K.fresh('acell'), b = new T.Mesh(gm, m), nu = new T.Group(), ml = mito5(s, G); s.own.push(m); b.renderOrder = 5; nu.add(put(new T.Group(), K.part('cell', 'envel'), [0, 0, 0], .42), put(new T.Group(), K.part('cell', 'nucleolus'), [0, 0, 0], .42)); G.add(b, nu); par.add(G); return { G, m, nu, ml, set(h, tear = 0) { const n = lerp(2, 5.5, smooth((1 - h) / .55)), a = r0 * sqrt(I2 / (h * IN(n))); gm.flat(a, r0 * h, n, tear * .16); nu.scale.set(1, min(1, h * 1.7), 1); ml.forEach((o, i) => { const q = RP[i]; o.position.set(q[0] * a * 1.05, q[1] * r0 * h * .9, q[2] * a * 1.05); }); return a; } }; };
  /* plant cell a × b × c (half lengths). set(squash, fill, wall): wall 1 = box, 0 = the wall was removed and the living inside is round */
  const plant = (s, par, a, b, c, nc = 30) => { const G = new T.Group(), gw = shell(), g2 = shell(), gp = shell(), gv = shell(), mw = K.fresh('wallg'), m2 = K.fresh('wallg'), mp = K.fresh('pcellg'), wl = new T.Mesh(gw, mw), w2 = new T.Mesh(g2, m2), pb = new T.Mesh(gp, mp), vb = new T.Mesh(gv, K.material('vac')); m2.side = T.BackSide; s.own.push(mw, m2, mp); mw.color.setHex(0x7fb344); w2.renderOrder = 4; wl.renderOrder = 6; pb.renderOrder = vb.renderOrder = 5; const cg = many(s, G, lit(new T.SphereGeometry(1, 14, 10)), K.material('chloro'), nc), nu = put(G, K.part('cell', 'nucleolus'), [0, 0, 0], .8), ml = [0, 1, 2].map(i => put(G, K.part('cell', 'mito'), [0, 0, 0], .36, [i, i * 2, 1])); G.add(w2, wl, pb, vb); par.add(G); const rr = Math.cbrt(a * b * c * 7.2 / (4 / 3 * PI)); let key = '';
    return { G, ml, r: rr, set(sq, fill, wall = 1, t = 0, bend = 0) { const k = [sq, fill, wall, bend].map(v => v.toFixed(3)).join(); wl.visible = w2.visible = wall > .02; mw.opacity = 1; let A, B, C, n; if (wall > .5) { const z = clamp((1 - fill) / .6, 0, 1); n = lerp(7, 2.6, smooth(z)); const f = pow(lerp(.50, 1, fill), 1 / 3) * lerp(1, 1.0, z); A = a * .925 * f; B = b * .925 * f * sq; C = c * .925 * f; if (k !== key) { gw.box(a, b * sq, c, 7); g2.box(a * .955, b * .955 * sq, c * .955, 7); gp.box(A, B, C, n); } } else { n = lerp(2, 5.5, smooth((1 - sq) / .55)); A = C = rr * sqrt(I2 / (sq * IN(n))); B = rr * sq; if (k !== key) gp.flat(A, B, n); }
      const vk = lerp(.42, .80, fill); if (k !== key) wall > .5 ? gv.box(A * vk, B * vk, C * vk * .9, lerp(5, 2.4, 1 - fill)) : gv.flat(A * .74, B * .74, n); key = k; r5(cg, nc, A, B, C, wall > .5 ? n : 0, n, t); nu.position.set(-A * .62, -B * .52, C * .62); ml.forEach((o, i) => o.position.set(A * [.7, -.72, .66][i], B * [-.70, .62, .68][i], C * [.6, .55, -.3][i])); return A; } }; };
  const r5 = (cg, nc, A, B, C, box, n, t) => { for (let i = 0; i < nc; i++) { const y = 1 - 2 * (i + .5) / nc, aa = i * 2.39996 + .05 * t, q = sqrt(1 - y * y), x = q * cos(aa), z = q * sin(aa), l = (box ? pow(pow(abs(x), n) + pow(abs(y), n) + pow(abs(z), n), -1 / n) : pow(pow(hypot(x, z), n) + pow(abs(y), n), -1 / n)) * .90; Eu.set(0, 0, aa); Q.setFromEuler(Eu); V1.set(x * l * A, y * l * B, z * l * C); V2.set(.026, .019, .017); cg.o.setMatrixAt(i, M.compose(V1, Q, V2)); } cg.done(); };

  /* ---------- 3 · strength: the same weights on both cells ---------- */
  R.strength = (s, X) => {
    const g = group(s, X), y0 = .066, R0 = .235, st = [-.58, .40].map(x => { const q = new T.Group(); q.position.set(x, 0, .06); g.add(q); q.scale.setScalar(.88); q.add(K.part('press', 'stand')); s.contact('press', x, .06, 0, g, .88); const pl = K.part('press', 'plate'), W = Array.from({ length: 5 }, () => { const w = K.part('press', 'weight'); q.add(w); return w; }); q.add(pl); return { q, pl, W, x }; }), pc = plant(s, st[0].q, .235, .235, .19, 34), an = animal(s, st[1].q, R0), leak = many(s, st[1].q, lit(new T.SphereGeometry(.014, 10, 8)), K.material('vesic'), 40);
    const squash = (n, wall) => wall ? 1 - .012 * n : 1 / (1 + .155 * n), H = (n, wall, k) => (k ? wall ? .235 : pc.r : R0) * 2 * squash(n, wall); LAB.squash = squash; let from = 0, now = 0; const wall = () => r.P.wall !== 'no';
    const r = base({ g, at: { p: no, a: no, w: no, wl: no, tp: no }, own: { init() { from = r.lastW === wall() ? now : 0; r.lastW = wall(); }, end: () => T0 + 4.2, torn: t => r.P.n === 5 ? smooth((t - T0 - 2.6) / .5) : 0, draw(t) { const n = r.P.n, u = t - .15, z = i => smooth((u - abs(i - (n > from ? from : from - 1)) * .30) / .8), eff = clamp(lerp(from, n, smooth((u - .55) / 1.9)), 0, 5); now = eff; const wa = wall(), to = r.torn(t), h1 = squash(eff, wa), h2 = lerp(squash(eff, false), .30, to); pc.set(h1, 1, wa ? 1 : 0, 0); an.set(h2, to); an.m.opacity = 1; const y = [y0 + (wa ? .235 : pc.r) * 2 * h1, y0 + R0 * 2 * h2]; pc.G.position.y = y0 + (y[0] - y0) / 2; an.G.position.y = y0 + (y[1] - y0) / 2;
      st.forEach((q, k) => { q.pl.position.y = y[k]; q.W.forEach((w, i) => { const on = i < n || i < from, inn = n >= from ? (i < from ? 1 : z(i)) : i < n ? 1 : 1 - smooth(u / .7); w.visible = on && inn > .01; w.position.y = y[k] + .042 + i * .043 + (1 - inn) * .42; w.scale.setScalar(inn > .5 ? 1 : max(.01, inn * 2)); }); }); for (let i = 0; i < 40; i++) { const a = i * 2.4, q = to * (.30 + .16 * ((i * 7) % 5) / 5); to > .02 ? leak.put(i, q * 1.0 * cos(a), y0 + .012 + .05 * (1 - to), q * .62 * sin(a), to) : leak.set(i); } leak.done();
      r.h = [round(100 * h1), round(100 * h2)]; r.to = to; const W = (k, x, yy, zz) => [X + st[k].x + .88 * x, .88 * yy, .06 + .88 * zz]; r.at.tp = W(0, 0, 1.25, 0); r.at.ta = W(1, 0, 1.25, 0); r.at.p = W(0, 0, (y[0] + y0) / 2, .24); r.at.a = W(1, 0, (y[1] + y0) / 2, .28); r.at.w = W(0, .13, y[0] + .06 + .04 * max(1, n), .05); r.at.wl = W(0, -.24, y0 + .30, .12); } } }); return r;
  };

  /* ---------- 4 · the vacuole keeps a plant upright ---------- */
  R.water = (s, X) => {
    const g = group(s, X), px = -.66, pz = .02, S = 1.0, pt = new T.Group(); pt.position.set(px, 0, pz); g.add(pt); pt.add(K.part('pot', 'pot')); const sm = K.fresh('soil'); s.own.push(sm); pt.add(K.part('pot', 'soil', { soil: sm })); s.contact('pot', px, pz, 0, g, 1); const can = K.part('pot', 'can'); g.add(can);
    /* stem as a bending tube; the bend grows towards the tip */
    const ns = 44, nr = 14, L = .74, sg = lit(new T.CylinderGeometry(1, 1, 1, nr, ns, true)), sp = sg.attributes.position, stem = new T.Mesh(sg, K.material('stem')); stem.castShadow = true; stem.frustumCulled = false; pt.add(stem); const C = Array.from({ length: ns + 1 }, () => [0, 0, 0]); const bend = d => { let x = 0, y = .255; for (let i = 0; i <= ns; i++) { const u = i / ns, a = .05 * sin(u * 5) + d * 2.35 * pow(u, 1.7); C[i] = [x, y, a]; x -= sin(a) * L / ns; y += cos(a) * L / ns; } for (let i = 0; i <= ns; i++) { const c = C[ns - i], rr = lerp(.021, .010, (ns - i) / ns); for (let j = 0; j <= nr; j++) { const f = j / nr * TAU, q = rr * cos(f); sp.setXYZ(i * (nr + 1) + j, c[0] + q * cos(c[2]), c[1] + q * sin(c[2]), rr * sin(f)); } } sp.needsUpdate = true; sg.computeVertexNormals(); };
    const LV = [[.30, .5, .36], [.42, 2.7, .37], [.55, 4.6, .35], [.68, 1.2, .32], [.79, 3.5, .29], [.90, 5.5, .23]].map(([u, a, k]) => { const w = new T.Group(), q = new T.Group(); q.add(K.part('plant', 'leaf')); q.scale.setScalar(k); w.add(q); pt.add(w); return { w, q, u, a, k }; }), fw = new T.Group(); fw.add(K.part('plant', 'flower')); fw.scale.setScalar(.24); pt.add(fw);
    const cx = .34, cy = .70, pc = plant(s, g, .30, .30, .225, 36); pc.G.position.set(cx, cy, .04); post(g, cx, cy - .30, .04, 1.1); const NW = 26, up = sparks(s, pt, 16, [[0, .20, 0], [0, .30, 0], [0, .6, 0], [0, .98, 0]], .0085, 0x1a78f0), wm = new T.MeshStandardMaterial({ color: 0x1668e8, roughness: .25, emissive: 0x0a3a9a, emissiveIntensity: .35 }), W = many(s, g, lit(new T.SphereGeometry(.013, 12, 9)), wm, NW), dr = many(s, g, lit(new T.SphereGeometry(.009, 10, 8)), wm, 24), ar = many(s, pc.G, lit(new T.ConeGeometry(.034, .085, 20)), K.material('cblu'), 6); s.own.push(wm);
    const goal = w => clamp(w / 60, 0, 1); let from = 1, now = 1, dir = 0; const r = base({ g, at: { plant: no, cell: [cx + X, cy + .32, .04], vac: [cx + X, cy, .2], soil: [px + X + .2, .27, .1], wall: [cx + X + .27, cy - .12, .2] }, own: { init() { from = now; }, end: () => T0 + 7, draw(t) { const w = r.P.w, G = goal(w), u = max(0, t - T0), pour = w > (r.w0 === undefined ? w : r.w0); if (t < .02) { r.w1 = r.w0 === undefined ? w : r.w0; } r.w0 = w; const wet = lerp(r.w1 === undefined ? w : r.w1, w, smooth(u / 1.6)), rise = w > (r.w1 === undefined ? w : r.w1); now = from + (G - from) * (1 - exp(-max(0, u - .8) / 1.35)); if (t >= r.end() - .01) now = G; dir = G - now; r.v = now; r.wet = wet; const d = pow(1 - now, 1.25) * .80; bend(d); sm.color.setHex(0x4a3222); sm.color.lerpColors(new T.Color(0x9a7654), new T.Color(0x3a2415), clamp(wet / 70, 0, 1));
      LV.forEach(q => { const c = C[round(q.u * ns)]; q.w.position.set(c[0], c[1], 0); q.w.rotation.set(0, q.a, 0); q.q.rotation.z = lerp(.42, -1.12, 1 - pow(now, .8)) + .015 * sin(t * 1.4 + q.a); q.q.rotation.x = .5 * (1 - now) * sin(q.a * 3); }); const c = C[ns]; fw.position.set(c[0] - sin(c[2]) * .014, c[1] + cos(c[2]) * .014, 0); fw.rotation.set(lerp(.75, .1, 1 - now), 0, c[2]);
      const go = rise ? smooth(u / .4) * (1 - smooth((u - 2.4) / .5)) : 0; can.position.set(px + lerp(-.42, -.36, go), lerp(.0, .42, go), pz + lerp(.42, .10, go)); can.rotation.set(0, lerp(.6, .1, go), -go * .62); for (let i = 0; i < 24; i++) { const q = (u * 1.6 + i / 24) % 1, on = go > .95; on ? dr.put(i, px - .10 + .03 * sin(i * 5) + q * .05, lerp(.50, .27, q * q), pz + .06 + .03 * cos(i * 7)) : dr.set(i); } dr.done();
      for (let i = 0; i < 16; i++) { const q = (u * .30 + i / 16) % 1, c = C[floor(q * ns)], on = u > .8 && wet > 8 ? .8 + .4 * min(1, wet / 60) : 0; M.makeScale(on, on, on); M.setPosition(c[0], c[1], .024); up.o.setMatrixAt(i, M); up.o.instanceMatrix.needsUpdate = true; } pc.set(1, now, 1, t); const net = clamp(dir * 3, -1, 1); for (let i = 0; i < NW; i++) { const a = i * 2.4, y = 1 - 2 * (i + .5) / NW, e = sqrt(1 - y * y), q = (t * .4 + (i * .37) % 1) % 1, inn = (i + .5) / NW < .5 + .45 * net, l = lerp(1.45, .75, inn ? q : 1 - q), m = pow(pow(abs(e * cos(a)), 7) + pow(abs(y), 7) + pow(abs(e * sin(a)), 7), -1 / 7) * l; W.put(i, cx + e * cos(a) * m * .30, cy + y * m * .30, .04 + e * sin(a) * m * .225, u > 0 ? sqrt(sin(PI * q)) : 0); } W.done();
      /* arrows: the vacuole presses the cell against its wall */ [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(([x, y, z], i) => { const p = smooth((now - .55) / .4), k = p * (1 + .1 * sin(t * 4)); if (k < .03 || i > 3) { ar.set(i); return; } ar.o.setMatrixAt(i, mat(x * .225, y * .225, .235, 0, 0, x ? -x * PI / 2 : y < 0 ? PI : 0, k)); }); ar.done(); r.at.plant = [X + px + min(0, c[0] * .5) + .02, max(.62, c[1]) + .10, pz]; } } }); return r;
  };

  /* ---------- 5 · where does the food come from? ---------- */
  LAB.LIGHT = [['Dark', 0], ['Weak light', 1], ['Bright light', 3]];
  R.food = (s, X) => {
    const g = group(s, X), y = .66, xp = -.52, xa = .42, pc = plant(s, g, .255, .255, .20, 30), an = animal(s, g, .245); pc.G.position.set(xp, y, .04); an.G.position.set(xa, y, .04); post(g, xp, y - .255, .04, 1); post(g, xa, y - .24, .04, 1); an.set(1); const sun = new T.Mesh(new T.SphereGeometry(.10, 40, 28), new T.MeshBasicMaterial({ color: 0xffc31a, toneMapped: false })); sun.position.set(xp - .40, 1.28, .02); s.own.push(sun.material); g.add(sun); const arm = K.mesh(new T.CylinderGeometry(.009, .009, 1.28, 14), K.material('steel'), [xp - .40, .64, -.06]); g.add(arm); const ft = K.part('tools', 'foot'); ft.position.set(xp - .40, 0, -.06); g.add(ft);
    const ray = [0, 1, 2].map(i => sparks(s, g, 10, [[xp - .34 + i * .05, 1.23 - i * .04, .06], [xp - .20 + i * .06, 1.03 - i * .02, .10], [xp - .10 + i * .07, .82 - i * .03, .14]], .0125, 0xffb400));
    const V = new T.Vector3(), flow = (set, n, path, k = 1) => { const c = new T.CatmullRomCurve3(path.map(p => new T.Vector3(...p))), q = copies(s, g, 'mole', set, n); return (t, on) => { for (let i = 0; i < n; i++) { const z = (t * .22 + i / n) % 1; if (i >= on || t <= 0) { q.set(i); continue; } c.getPoint(z, V); q.set(i, mat(V.x, V.y, V.z, t + i, t * .7 + i * 2, 0, k * min(1, min(z, 1 - z) * 9))); } q.done(); }; };
    const F = { pO2: flow('o2', 9, [[xp + .10, y + .08, .16], [xp + .22, y + .30, .12], [xp + .27, y + .62, .0]]), pO2i: flow('o2', 9, [[xp + .27, y + .62, .0], [xp + .22, y + .30, .12], [xp + .10, y + .08, .16]]), pC: flow('co2', 9, [[xp - .62, y - .10, .22], [xp - .36, y - .04, .20], [xp - .08, y, .14]]), pCo: flow('co2', 9, [[xp - .08, y, .14], [xp - .36, y - .04, .20], [xp - .62, y - .10, .22]]), aO: flow('o2', 4, [[xa + .16, y + .66, .0], [xa + .13, y + .32, .12], [xa + .06, y + .10, .16]]), aC: flow('co2', 4, [[xa - .08, y + .04, .14], [xa - .22, y + .24, .16], [xa - .30, y + .52, .1]]), food: flow('gluc', 7, [[xa + .56, y - .34, .34], [xa + .34, y - .18, .26], [xa + .08, y - .04, .16]], 1.1) };
    const NS = 14, gp = copies(s, g, 'mole', 'gluc', NS), ga = copies(s, g, 'mole', 'gluc', NS), en = [xp, xa].map((x, k) => sparks(s, g, 10, [[x + .12, y - .14, .15], [x + .02, y - .22, .24], [x - .10, y - .10, .26], [x - .02, y + .02, .22]], .0075, 0xffc400)), rate = .5;
    const net = P => [LAB.LIGHT[P.l][1] - 1, P.f === 'yes' ? 1 : -1], S = (n, t) => clamp(7 + n * rate * max(0, t - T0), 0, NS);
    const r = base({ g, at: { sun: [X + xp - .40, 1.39, 0], p: [X + xp, y + .27, .04], a: [X + xa, y + .26, .04], o2: [X + xp + .27, y + .58, 0], co2: [X + xp - .55, y - .12, .2], food: [X + xa + .42, y - .26, .3], ao: [X + xa + .16, y + .62, 0], ac: [X + xa - .30, y + .46, .1] }, own: { end: () => T0 + 12, net, hist: k => { const n = net(r.P)[k], o = []; for (let i = 0; i <= (r.t - T0) / .25; i++) o.push(Math.round(S(n, T0 + i * .25))); return o; }, draw(t) { r.t = t; const [a, b] = net(r.P), L = LAB.LIGHT[r.P.l][1], u = t - T0; r.s = [S(a, t), S(b, t)]; sun.material.color.setHex([0x8d949b, 0xe8b64a, 0xffc31a][r.P.l]); sun.scale.setScalar(1 + (L > 0 ? .03 * sin(t * 5) : 0)); ray.forEach((q, j) => { for (let i = 0; i < 10; i++) q.put(i, L && (L > 1 || (i + j) % 3 === 0) ? (t * .55 + i / 10) % 1 : 0); });
      const al = [r.s[0] > .01 || L > 0, r.s[1] > .01 || b > 0]; F.pO2(u, a > 0 ? 7 : 0); F.pC(u, a > 0 ? 7 : 0); F.pO2i(u, a < 0 && al[0] ? 3 : 0); F.pCo(u, a < 0 && al[0] ? 3 : 0); F.aO(u, al[1] ? 3 : 0); F.aC(u, al[1] ? 3 : 0); F.food(u, r.P.f === 'yes' ? 5 : 0); pc.set(1, 1, 1, t); an.m.color.setHex(0xee8a78).lerp(new T.Color(0xa8a29e), al[1] ? 0 : .8);
      [[gp, xp, 0], [ga, xa, 1]].forEach(([q, x, k]) => { for (let i = 0; i < NS; i++) { const f = i * 2.4 + t * .1, e = .16 * sqrt((i + .5) / NS), z = clamp(r.s[k] - i, 0, 1); z > .02 ? q.set(i, mat(x + e * cos(f), y + e * sin(f) * .9, .04 + (k ? .17 : .175) - .02 * (i % 3), t * .3 + i, i, 0, .95 * z)) : q.set(i); } q.done(); for (let i = 0; i < 10; i++) en[k].put(i, al[k] && u > 0 ? (t * .45 + i / 10) % 1 : 0); }); r.al = al; } } }); return r;
  };

  /* ---------- 6 · look into the microscope ---------- */
  R.mystery = (s, X) => { const g = group(s, X), O = LAB.optic(s, g, -.12, .72, .04, 1.30), r = base({ g, at: { view: [X - .12, 1.29, .1], bar: [X - .12, .335, .12] }, own: { end: () => T0 + 3, draw(t) { const u = t - T0; O.use(LAB.sample(r.P.sp)); O.field(r.P.f); O.u.uB.value = .14 * (1 - smooth(u / 1.4)); O.u.uL.value = lerp(.12, 1, smooth(t / .5)); O.u.uX.value.set(.05 * r.P.f * sin(t * .5), 0); r.len = O.len; } } }); return r; };
})();
/* ===== tabs ===== */
(function () {
  const LAB = window.LAB, F = LAB.fmt, vec = f => v => v.set(...f()), T0 = LAB.T0, C = LAB.C, { min, max, round, abs } = Math, OK = '#7fe0a0', D = [1.20, -.98, -.36], no = [0, -9, 0];
  const manual = () => LAB.app.mode === 'manual', opt = (v, label) => ({ v, label }), wipe = o => { for (const k in o) delete o[k]; }, last = (got, n, none) => { const q = Object.values(got).slice(-n); return q.length ? q : [none]; }, eq = s => s.done ? 'equation rest' : 'equation';

  /* ---------- 1 ---------- */
  const PT = LAB.PARTS, HAS = LAB.HAS, CL = ['teal', 'gold', '', 'net', 'amber', 'cyan', 'gold', 'cyan', 'teal', 'teal', 'gold'], JOB = [
    ['firm cover outside the membrane', 'It is made mainly of cellulose. It gives the plant cell a fixed shape and protects it.'], ['border and gatekeeper', 'Both cells have it. In the plant cell it lies just inside the wall.'], ['jelly that holds the organelles', 'Both cells are filled with it. In the plant cell it is often only a thin layer around the vacuole.'], ['control centre with the DNA', 'In the animal cell it often lies near the middle. In the plant cell the vacuole pushes it to the side.'], ['release energy from food', 'Both cells need energy day and night, so both have mitochondria.'], ['makes proteins and fats', 'Rough and smooth endoplasmic reticulum work in the same way in both cells.'], ['packs and sends', 'It packs proteins and fats in both cells.'], ['store for water and sap', 'It can fill most of the plant cell. Animal cells have only small vacuoles, or none.'], ['make sugar with light', 'Only cells in green parts of a plant have them. Animal cells never do.'], ['digest worn-out parts', 'They are typical of animal cells. In plant cells the vacuole does most of this work.'], ['help in cell division', 'Animal cells have a pair of them near the nucleus. The cells of flowering plants divide without them.']];
  const GR = { both: ['Parts of both cells', 'Both have a membrane, cytoplasm, a nucleus, mitochondria, endoplasmic reticulum and a Golgi apparatus.'], plant: ['Only in the plant cell', 'Cell wall, large vacuole and chloroplasts.'], animal: ['Typical of the animal cell', 'Centrioles and many lysosomes.'] };
  LAB.tabs.push({
    nav: 'Side by side', title: 'What is the same, what is different?', startLabel: 'Lift it out', again: 'Lift it again', hold: 1.2,
    explain: 'A plant cell and an animal cell, both cut open. Choose a group or a single part. It rises and glows in every cell that has it.',
    params: [{ key: 'g', type: 'choice', label: 'Show', def: 'both', options: [opt('both', 'In both cells'), opt('plant', 'Only plant'), opt('animal', 'Mostly animal'), opt('part', 'One part')] }, { key: 'k', type: 'choice', label: 'Part of the cell', def: 0, show: s => s.P.g === 'part', options: PT.map((q, i) => opt(i, q)) }],
    reads: [{ k: 'w', label: 'Shown', c: 'amber' }, { k: 'j', label: 'Job', c: 'teal' }, { k: 'p', label: 'Plant cell', c: 'cyan' }, { k: 'a', label: 'Animal cell', c: 'net' }],
    steps: ['Show the parts of both cells. How many can you name?', 'Show the parts that only the plant cell has. What is each one for?', 'Compare the outlines. Which cell has corners, which one is round?', 'Choose the nucleus. Where does it lie in each cell?', 'A friend says: “Plants have chloroplasts, so they need no mitochondria.” What do you answer?'],
    remember: ['Both: cell membrane, cytoplasm, nucleus, mitochondria, endoplasmic reticulum, Golgi apparatus, ribosomes.', 'Only plant cells: cell wall of cellulose, large vacuole, chloroplasts in green parts.', 'Animal cells: no wall, no chloroplasts, only small vacuoles. They have centrioles.'],
    auto: [{ set: { g: 'both', k: 0 }, say: 'These parts are found in both cells.' }, { set: { g: 'plant', k: 0 }, say: 'Only the plant cell: wall, large vacuole, chloroplasts.' }, { set: { g: 'animal', k: 0 }, say: 'Typical of animal cells: centrioles and lysosomes.' }, { set: { g: 'part', k: 7 }, say: 'The large vacuole takes up most of the plant cell.' }, { set: { g: 'part', k: 4 }, say: 'Mitochondria: both cells need energy.' }],
    note: 'Typical cells, greatly enlarged and cut open, in colours chosen for clarity. Plant cells are often larger than animal cells; here both are drawn about equally large. Only a few of each organelle are shown.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.compare(s, 0), mon = s.display(...D), one = () => s.P.g === 'part', hp = i => HAS[i][0], ha = i => HAS[i][1], say = (h, i, a) => h ? 'has it' : i === 7 ? 'small ones or none' : i === 9 ? 'rarely' : 'does not have it', cnt = k => HAS.filter((q, i) => r.sel(i) && q[k]).length;
      Object.assign(s, { cam: { target: [.08, .68, 0], dir: [.02, .44, 1], w: 3.1, h: 1.72, wNarrow: 2.35, tNarrow: [-.10, .64, 0] }, manual() { s.reset(); }, targets: () => [r.g], onParam: () => 'play',
        sync() { r.draw(s.t); const i = s.P.k; LAB.board(mon, s.P.g + '|' + i, one() ? { title: PT[i], rows: [['Plant cell', hp(i) ? 'YES' : 'NO', hp(i) ? OK : C.H], ['Animal cell', ha(i) ? 'YES' : i === 7 ? 'SMALL' : 'NO', ha(i) ? OK : i === 7 ? C.E : C.H], ['Job', JOB[i][0], C.P]], foot: hp(i) && ha(i) ? 'found in both' : hp(i) ? 'typical of plants' : 'typical of animals', big: 32 } : { title: GR[s.P.g][0], rows: [['Plant cell', cnt(0) + ' parts', C.P], ['Animal cell', cnt(1) + ' parts', C.K], ['Shared', s.P.g === 'both' ? 'YES' : 'NO', s.P.g === 'both' ? OK : C.H]], foot: s.P.g === 'both' ? 'every cell needs them' : s.P.g === 'plant' ? 'wall, vacuole, chloroplasts' : 'centrioles, lysosomes', big: 40, px: 38 }); },
        read: () => { const i = s.P.k; return one() ? { r: { w: PT[i], j: JOB[i][0], p: say(hp(i), i === 9 ? 9 : -1), a: say(ha(i), i === 7 ? 7 : -1) }, verdict: [eq(s), hp(i) && ha(i) ? PT[i] + ': in both cells' : PT[i] + (hp(i) ? ': only in the plant cell' : ': typical of the animal cell'), JOB[i][1]] } : { r: { w: GR[s.P.g][0], j: 'see the names', p: cnt(0) + ' parts glow', a: cnt(1) + ' parts glow' }, verdict: [eq(s), GR[s.P.g][0], GR[s.P.g][1]] }; },
        labels: [{ cls: 'teal', pr: 9, text: 'Plant cell', at: vec(() => r.at.tp), lift: 14 }, { cls: 'amber', pr: 9, text: 'Animal cell', at: vec(() => r.at.ta), lift: 14 }].concat(PT.flatMap((q, i) => [['pl', 0], ['an', 1]].map(([k, c]) => ({ cls: CL[i], pr: 6, text: () => r.sel(i) && HAS[i][c] ? i === 5 ? 'ER' : q : '', at: vec(() => r.at[k][i]), lift: [-16, -14, -12, 14, -10, 14, 12, 4, -30, -22, 10][i] })))) });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 2 ---------- */
  const YN = [opt('yes', 'Yes'), opt('no', 'No')], ORD = { leaf: ['Leaf cell', { w: 'yes', v: 'large', c: 'yes', z: 'no' }, 'It makes sugar with light and helps to hold the leaf up.'], onion: ['Onion cell', { w: 'yes', v: 'large', c: 'no', z: 'no' }, 'It lives in the dark under the ground, so it needs no chloroplasts.'], cheek: ['Cheek cell', { w: 'no', v: 'small', c: 'no', z: 'yes' }, 'It lines your mouth. It must be soft and gets its food from the blood.'] }, NM = { w: 'cell wall', v: 'vacuole', c: 'chloroplasts', z: 'centrioles' };
  const same = (a, b) => ['w', 'v', 'c', 'z'].every(k => a[k] === b[k]), kind = P => Object.keys(ORD).find(k => same(P, ORD[k][1])), hint = (P, o) => { const g = ORD[o][1], k = ['w', 'v', 'c', 'z'].find(k => P[k] !== g[k]); return { w: g.w === 'yes' ? 'This cell needs a firm cover outside.' : 'This cell must be soft. Take the wall away.', v: g.v === 'large' ? 'This cell needs a large store for water.' : 'A large vacuole does not belong in this cell.', c: g.c === 'yes' ? 'How does this cell make its sugar?' : 'Does this cell ever get sunlight to make sugar? Can it do so at all?', z: g.z === 'yes' ? 'Something that helps in cell division is missing.' : 'Flowering plants divide their cells without centrioles.' }[k]; }, away = (P, o) => ['w', 'v', 'c', 'z'].filter(k => P[k] === ORD[o][1][k]).length;
  LAB.tabs.push({
    nav: 'Build a cell', title: 'Build the cell that was ordered', startLabel: 'Build it', again: 'Build it again', hold: 1.6, pips: 3,
    explain: 'Your cell workshop has three orders. Every cell already has a membrane, cytoplasm, a nucleus and the other shared parts. Add or remove the parts that make the difference.',
    params: [{ key: 'o', type: 'choice', label: 'Order', def: 'leaf', physical: true, options: Object.keys(ORD).map(k => opt(k, ORD[k][0])) }, { key: 'w', type: 'choice', label: 'Cell wall', def: 'no', options: YN }, { key: 'v', type: 'choice', label: 'Vacuole', def: 'small', options: [opt('large', 'One large'), opt('small', 'Small ones')] }, { key: 'c', type: 'choice', label: 'Chloroplasts', def: 'no', options: YN }, { key: 'z', type: 'choice', label: 'Centrioles', def: 'yes', options: YN }],
    reads: [{ k: 'o', label: 'Order', c: 'amber' }, { k: 'k', label: 'You have built', c: 'teal' }, { k: 'n', label: 'Correct parts', c: 'cyan' }, { k: 'f', label: 'Shape' }],
    steps: ['Read the order. Where does this cell live and what is its job?', 'Switch the four parts until the cell fits the order.', 'Fill all three orders. The three dots turn green.', 'Which single part must you change to turn the leaf cell into the onion cell?', 'Try a cell with chloroplasts but without a wall. Why do you not find it in plants or animals?'],
    remember: ['A cell has the parts it needs for its work.', 'Not every plant cell is green. Onion and root cells have no chloroplasts, but they have a wall.', 'Without a wall a cell is soft and rounded.'],
    auto: [{ set: { o: 'cheek', w: 'no', v: 'small', c: 'no', z: 'yes' }, say: 'Cheek cell: soft, with small vacuoles and centrioles.' }, { set: { o: 'onion', w: 'yes', v: 'large', c: 'no', z: 'no' }, say: 'Onion cell: wall and large vacuole, but not green.' }, { set: { o: 'leaf', w: 'yes', v: 'large', c: 'yes', z: 'no' }, say: 'Leaf cell: wall, large vacuole and chloroplasts.' }],
    note: 'Real cells cannot be put together like this; the workshop is a game to compare parts. Typical cells of the three kinds are shown. Some other living things, such as certain single-celled ones, have other combinations.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.build(s, 0), mon = s.display(...D), okk = new Set(), P = () => s.P, k = () => kind(P()), good = () => k() === P().o, built = () => k() ? ORD[k()][0].toLowerCase() : 'no typical cell';
      Object.assign(s, { cam: { target: [.18, .70, 0], dir: [.02, .46, 1], w: 3.0, h: 1.72, wNarrow: 2.0, tNarrow: [-.10, .70, 0] }, passed: () => new Set([...okk].map(o => Object.keys(ORD).indexOf(o) + 1)), clear() { okk.clear(); }, manual() { okk.clear(); s.reset(); }, targets: () => [r.g], onParam: q => { if (q === 'o') return ''; return 'play'; }, after() { if (manual() && good()) okk.add(P().o); },
        sync() { r.draw(s.t); LAB.board(mon, JSON.stringify(P()) + s.done, { title: 'Order: ' + ORD[P().o][0], rows: [['Cell wall', P().w, P().w], ['Vacuole', P().v, 1], ['Chloroplasts', P().c, 1], ['Centrioles', P().z, 1]].map(([a, b]) => [a, b.toUpperCase(), b === 'no' ? C.M : C.P]), foot: !s.done ? 'building …' : good() ? 'ORDER FILLED' : 'NOT YET RIGHT', big: 36, px: 38 }); },
        read: () => ({ r: { o: ORD[P().o][0], k: built(), n: away(P(), P().o) + ' of 4', f: P().w === 'yes' ? 'box with corners' : 'soft and rounded' }, verdict: good() ? [eq(s), `Correct: ${ORD[P().o][0].toLowerCase()}`, ORD[P().o][2]] : ['equation', k() ? `This is a typical ${built()}` : 'Not a typical cell', hint(P(), P().o)] }),
        labels: [{ cls: 'teal', pr: 6, text: () => P().w === 'yes' ? 'Cell wall' : '', at: vec(() => r.at.p[0]), lift: -16 }, { cls: 'gold', pr: 5, text: 'Cell membrane', at: vec(() => r.at.p[1]), lift: 16 }, { cls: 'net', pr: 5, text: 'Nucleus', at: vec(() => r.at.p[3]), lift: 14 }, { cls: 'cyan', pr: 7, text: () => P().v === 'large' ? 'Large vacuole' : 'Small vacuoles', at: vec(() => r.at.p[7]), lift: () => 6 }, { cls: 'teal', pr: 7, text: () => P().c === 'yes' ? 'Chloroplast' : '', at: vec(() => r.at.p[8]), lift: -28 }, { cls: 'gold', pr: 7, text: () => P().z === 'yes' ? 'Centrioles' : '', at: vec(() => r.at.p[10]), lift: 14 }, { cls: 'amber', pr: 4, text: 'Mitochondria', at: vec(() => r.at.p[4]), lift: -14 }] });
      s.labels.forEach(l => { if (typeof l.lift === 'function') l.lift = 6; }); return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  LAB.tabs.push({
    nav: 'Strength test', title: 'Which cell can carry a load?', startLabel: 'Load the weights', again: 'Load again', hold: 1.8, table: true, tableTitle: 'Your measurements',
    explain: 'Both cells lie in the same press and carry the same weights. Compare their height. Then take the wall of the plant cell away and test again.',
    params: [{ key: 'n', type: 'range', label: 'Weights on each cell', min: 0, max: 5, step: 1, fmt: v => String(v), def: 3 }, { key: 'wall', type: 'choice', label: 'Wall of the plant cell', def: 'yes', options: [opt('yes', 'With wall'), opt('no', 'Wall removed')] }],
    reads: [{ k: 'p', label: 'Height of the plant cell', c: 'teal' }, { k: 'a', label: 'Height of the animal cell', c: 'amber' }, { k: 'w', label: 'Weights', c: 'cyan' }, { k: 's', label: 'Animal cell' }],
    steps: ['Predict: which cell will become flatter?', 'Add the weights one by one and compare the heights.', 'The animal cell becomes flat and wide. Why does it not simply become smaller?', 'What happens to the animal cell with 5 weights?', 'Remove the wall of the plant cell. Which shape does it take now?'],
    remember: ['The cell wall carries the load. It keeps the shape of the plant cell and protects it.', 'An animal cell has only a thin membrane, so it is soft and can change its shape.', 'Animals have bones and other firm parts instead. Soft cells allow muscles to move.'],
    auto: [{ set: { n: 2, wall: 'yes' }, say: 'Two weights: the animal cell is pressed flat.' }, { set: { n: 4, wall: 'yes' }, say: 'Four weights: the plant cell keeps its shape.' }, { set: { n: 4, wall: 'no' }, say: 'Without its wall the plant cell is soft, too.' }, { set: { n: 5, wall: 'yes' }, say: 'Five weights: the animal membrane tears.' }],
    note: 'Cells, press and weights are not to scale: a real cell would carry far less than a gram. The heights come from a simple model in which the volume stays equal; they are not measured values. Scientists really remove the wall with special proteins, and the rest of the cell then becomes round.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.strength(s, 0), mon = s.display(...D), got = {}, wall = () => s.P.wall === 'yes', aS = () => r.to > .5 ? 'torn' : r.h[1] > 95 ? 'round' : r.h[1] > 70 ? 'pressed' : 'flat';
      Object.assign(s, { cam: { target: [.10, .62, 0], dir: [.04, .22, 1], w: 3.1, h: 1.62, wNarrow: 2.4, tNarrow: [-.09, .62, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) got[s.P.n + s.P.wall] = [String(s.P.n), r.h[0] + ' %' + (wall() ? '' : ' *'), r.to > .5 ? 'torn' : r.h[1] + ' %']; },
        sync() { r.draw(s.t); LAB.board(mon, [s.P.n, s.P.wall, ...r.h, aS()].join('|'), { title: 'Height of the cells', rows: [['Weights', String(s.P.n), C.K], [wall() ? 'Plant cell' : 'Plant, no wall', r.h[0] + ' %', C.P], ['Animal cell', r.to > .5 ? 'TORN' : r.h[1] + ' %', C.E]], foot: wall() ? 'the wall carries the load' : 'no wall, no support', px: 38 }); },
        read: () => ({ r: { p: r.h[0] + ' %', a: r.to > .5 ? 'torn' : r.h[1] + ' %', w: String(s.P.n), s: aS() }, table: { head: ['Weights', { t: 'Plant', c: 'teal' }, { t: 'Animal', c: 'amber' }], rows: last(got, 6, ['–', '–', '–']) }, verdict: s.P.n === 0 ? ['equation', 'No load yet', wall() ? 'The plant cell is a box, the animal cell is round. Add weights.' : 'Without its wall the plant cell is as round as the animal cell.'] : !s.done ? ['equation', 'Which one gives way?', 'Watch the two plates.'] : r.to > .5 ? [eq(s), 'The animal cell has burst', wall() ? 'Its membrane cannot hold this load. The plant cell with its wall is hardly changed.' : 'Without its wall the plant cell is pressed flat as well.'] : wall() ? [eq(s), `Plant ${r.h[0]} %, animal ${r.h[1]} %`, 'The stiff cell wall carries the weights. The soft animal cell becomes flat and wide.'] : [eq(s), 'Both cells are soft now', 'Without the wall only a thin membrane is left. The plant cell gives way like the animal cell.'] }),
        labels: [{ cls: 'teal', pr: 9, text: () => wall() ? 'Plant cell' : 'Plant cell without wall', at: vec(() => r.at.tp), lift: 14 }, { cls: 'amber', pr: 9, text: 'Animal cell', at: vec(() => r.at.ta), lift: 14 }, { cls: 'teal', pr: 6, text: () => r.h[0] + ' %', at: vec(() => r.at.p), lift: -8 }, { cls: 'amber', pr: 6, text: () => r.to > .5 ? 'Torn' : r.h[1] + ' %', at: vec(() => r.at.a), lift: -8 }, { cls: 'gold', pr: 4, text: () => s.P.n ? s.P.n + (s.P.n > 1 ? ' weights' : ' weight') : '', at: vec(() => r.at.w), lift: 10 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 4 ---------- */
  const stW = v => v > .92 ? 'firm and upright' : v > .6 ? 'a little limp' : 'wilted';
  LAB.tabs.push({
    nav: 'Water store', title: 'Why does a dry plant droop?', startLabel: 'Watch the plant', again: 'Watch again', hold: 1.8, table: true, tableTitle: 'Your observations',
    explain: 'A soft plant has no bones. What holds it up? Change the water in the soil. Watch the whole plant and, enlarged beside it, one of its cells.',
    params: [{ key: 'w', type: 'range', label: 'Water in the soil', min: 0, max: 100, step: 20, fmt: v => v + ' %', def: 0 }],
    reads: [{ k: 'v', label: 'Vacuole filled', c: 'cyan' }, { k: 'p', label: 'Pressure on the wall', c: 'amber' }, { k: 's', label: 'The plant is', c: 'teal' }, { k: 'd', label: 'Water moves mostly' }],
    steps: ['Let the soil dry out to 0 %. What happens to the leaves and to the vacuole?', 'Now water the plant. How does it stand up again?', 'Look at the blue arrows. What presses against the wall?', 'Find the smallest amount of water that still keeps the plant upright.', 'Why do shopkeepers spray water on green vegetables?'],
    remember: ['The full vacuole presses the cell against its wall. This makes the cell firm.', 'If water is missing, the vacuoles shrink and the plant wilts. Water can make it firm again if it is not too late.', 'Wall and vacuole work together. Animal cells have neither, so animals need other support.'],
    auto: [{ set: { w: 0 }, say: 'Dry soil: the vacuoles lose water, the plant wilts.' }, { set: { w: 100 }, say: 'Watered: the vacuoles fill, the plant stands up.' }, { set: { w: 40 }, say: 'A little too dry: the leaves begin to droop.' }],
    note: 'The process takes hours in nature. The cell is enlarged several thousand times and its shrinking is exaggerated a little. The amounts are calculated with a simple model; real plants differ in how much water they need.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.water(s, 0), mon = s.display(...D), got = {}, fill = () => round(30 + 70 * r.v), pr = () => r.v > .92 ? 'high' : r.v > .6 ? 'low' : 'none', dir = () => { const g = min(1, s.P.w / 60) - r.v; return abs(g) < .03 ? 'equally in and out' : g > 0 ? 'into the cell' : 'out of the cell'; };
      Object.assign(s, { cam: { target: [.12, .68, 0], dir: [.04, .20, 1], w: 3.1, h: 1.70, wNarrow: 2.35, tNarrow: [-.13, .68, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) got[s.P.w] = [s.P.w + ' %', fill() + ' %', stW(r.v)]; },
        sync() { r.draw(s.t); LAB.board(mon, [s.P.w, fill(), pr()].join('|'), { title: 'Water in the plant', rows: [['Soil', s.P.w + ' %', C.K], ['Vacuole filled', fill() + ' %', C.P], ['Pressure on the wall', pr().toUpperCase(), pr() === 'high' ? OK : pr() === 'low' ? C.E : C.H]], foot: stW(r.v), px: 40 }); },
        read: () => ({ r: { v: 'about ' + fill() + ' %', p: pr(), s: stW(r.v), d: dir() }, table: { head: ['Soil', { t: 'Vacuole', c: 'cyan' }, { t: 'Plant', c: 'teal' }], rows: last(got, 6, ['–', '–', '–']) }, verdict: r.v > .92 ? [eq(s), 'Firm and upright', 'Every vacuole is full and presses against the wall, like air in a tyre.'] : r.v > .6 ? [eq(s), 'The pressure is low', 'The vacuoles are not full. The stem and the leaves are no longer quite firm.'] : [eq(s), 'The plant wilts', 'The vacuoles have shrunk. The living inside pulls away from the wall and no longer supports it.'] }),
        labels: [{ cls: 'teal', pr: 7, text: () => 'Plant: ' + stW(r.v), at: vec(() => r.at.plant), lift: 16 }, { cls: 'cyan', pr: 6, text: () => 'Soil: ' + s.P.w + ' % water', at: vec(() => r.at.soil), lift: -34 }, { cls: 'amber', pr: 8, text: 'One cell, enlarged', at: vec(() => r.at.cell), lift: 18 }, { cls: 'cyan', pr: 8, text: () => 'Vacuole ' + fill() + ' %', at: vec(() => r.at.vac), lift: -8 }, { cls: 'teal', pr: 6, text: 'Cell wall', at: vec(() => r.at.wall), lift: -40 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  const LI = LAB.LIGHT, chg = n => n > 0 ? 'grows' : n < 0 ? 'gets smaller' : 'stays the same';
  LAB.tabs.push({
    nav: 'Making food', title: 'Where does each cell get its sugar?', startLabel: 'Start the day', again: 'Start again', hold: 1.8,
    explain: 'Both cells need sugar all the time, because their mitochondria release its energy. One of them can make sugar itself. Change the light and the food, and watch the sugar stores.',
    params: [{ key: 'l', type: 'choice', label: 'Light on the plant cell', def: 2, options: LI.map((q, i) => opt(i, q[0])) }, { key: 'f', type: 'choice', label: 'Food for the animal cell', def: 'yes', options: [opt('yes', 'Blood brings sugar'), opt('no', 'No food')] }],
    reads: [{ k: 'p', label: 'Sugar in the plant cell', c: 'teal' }, { k: 'a', label: 'Sugar in the animal cell', c: 'amber' }, { k: 'g', label: 'Plant cell and oxygen', c: 'cyan' }, { k: 'h', label: 'Animal cell and oxygen' }],
    steps: ['Start in bright light. Which cell makes its own sugar?', 'Turn off the light. What does the plant cell do now? Watch the oxygen.', 'Find the light in which the sugar store of the plant cell stays the same.', 'Give the animal cell no food. Does light help it?', 'Explain why animals depend on plants.'],
    remember: ['Chloroplasts make sugar and oxygen from carbon dioxide and water with the energy of light.', 'Mitochondria release energy from sugar with oxygen. They work in both cells, day and night.', 'Plants make their own food. Animals must eat plants or other animals.'],
    auto: [{ set: { l: 2, f: 'yes' }, say: 'Bright light: the plant cell makes more sugar than it uses.' }, { set: { l: 0, f: 'yes' }, say: 'In the dark the plant cell uses up its store.' }, { set: { l: 1, f: 'yes' }, say: 'Weak light: it makes as much as it uses.' }, { set: { l: 2, f: 'no' }, say: 'Without food the animal cell runs out of energy. Light does not help.' }],
    note: 'Numbers of sugar pieces are free units; a day is shortened to a few seconds. Oxygen is drawn as red pairs, carbon dioxide dark with two red balls, sugar yellow. For the plant cell only the overall gas exchange with the air is drawn. Water is not drawn. Real plant cells store the extra sugar mostly as starch.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.food(s, 0), mon = s.display(...D), n = () => r.net(s.P), al = k => r.al ? r.al[k] : true, o2 = () => ({ 1: 'gives it off', 0: 'gives and takes equally', '-1': al(0) ? 'takes it in' : 'no more sugar to use' }[Math.sign(n()[0])]);
      Object.assign(s, { cam: { target: [.08, .74, 0], dir: [.03, .18, 1], w: 3.1, h: 1.72, wNarrow: 2.5, tNarrow: [-.05, .74, 0] }, manual() { s.reset(); }, targets: () => [r.g], onParam: () => 'play',
        sync() { r.draw(s.t); const a = r.hist(0), b = r.hist(1); LAB.curves(mon, [s.P.l, s.P.f, a.length].join('|'), { title: 'Sugar store', max: 16, n: 48, lines: [[a.length ? a : [7], C.P, 'plant'], [b.length ? b : [7], C.E, 'animal']], foot: LI[s.P.l][0] + (s.P.f === 'yes' ? ', food' : ', no food') }); },
        read: () => ({ r: { p: round(r.s[0]) + ', ' + chg(n()[0]), a: round(r.s[1]) + ', ' + chg(n()[1]), g: o2(), h: al(1) ? 'takes it in' : 'no more sugar to use' }, verdict: !al(1) ? [eq(s), 'The animal cell has no energy left', 'It has no chloroplasts, so light does not help. It needs food from outside.'] : !al(0) ? [eq(s), 'The plant cell has used its store', 'Without light it cannot make new sugar. A plant cannot live in the dark for ever.'] : n()[0] > 0 ? [eq(s), 'The plant cell makes sugar', 'In bright light it makes more than it uses and gives off oxygen.' + (n()[1] < 0 ? ' The animal cell gets no food and uses up its store.' : ' The animal cell gets its sugar from the blood.')] : n()[0] === 0 ? [eq(s), 'Making and using are equal', 'The chloroplasts make just as much sugar as the mitochondria use.'] : [eq(s), 'In the dark both cells use sugar', 'Now the plant cell also takes in oxygen and gives off carbon dioxide.'] }),
        labels: [{ cls: 'gold', pr: 7, text: () => LI[s.P.l][0], at: vec(() => r.at.sun), lift: 10 }, { cls: 'teal', pr: 9, text: 'Plant cell', at: vec(() => r.at.p), lift: 22 }, { cls: 'amber', pr: 9, text: () => al(1) ? 'Animal cell' : 'Animal cell, no energy', at: vec(() => r.at.a), lift: 22 }, { cls: 'amber', pr: 6, text: () => n()[0] ? 'Oxygen ' + (n()[0] > 0 ? 'out' : 'in') : '', at: vec(() => n()[0] < 0 && !al(0) ? no : r.at.o2), lift: 6 }, { pr: 6, text: () => n()[0] ? 'Carbon dioxide ' + (n()[0] > 0 ? 'in' : 'out') : '', at: vec(() => n()[0] < 0 && !al(0) ? no : r.at.co2), lift: -16 }, { cls: 'gold', pr: 6, text: () => s.P.f === 'yes' ? 'Sugar from the blood' : '', at: vec(() => r.at.food), lift: -18 }, { cls: 'amber', pr: 5, text: 'Oxygen in', at: vec(() => al(1) ? r.at.ao : no), lift: 8 }, { pr: 5, text: 'Carbon dioxide out', at: vec(() => al(1) ? r.at.ac : no), lift: 8 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 ---------- */
  const won = new Set(), KEYS = [1, 2, 3, 4, 5], ABC = ['A', 'B', 'C'], MIS = {
    1: { n: 'Look closely', g: 'mystery', P: { sp: 'onion', f: .45 }, q: 'Which cells are these? They have firm walls and a nucleus, but nothing green.', o: ['Cheek cells', 'Onion cells', 'Leaf cells'], ok: 1, why: 'The walls show that they are plant cells. Without chloroplasts they cannot be green leaf cells.', no: 'Look at the borders: thick, straight walls. Then look for green grains.' },
    2: { n: 'Soft cells', g: 'mystery', P: { sp: 'cheek', f: .45 }, q: 'Which sentence fits these cells?', o: ['Animal cells: no walls', 'Plant cells: chloroplasts', 'Plant cells: large vacuole'], ok: 0, why: 'Their outline is thin and uneven, and there is no wall. These are cheek cells.', no: 'Do these cells lie like bricks in a wall, or are they soft and single?' },
    3: { n: 'Load', g: 'strength', P: { n: 4, wall: 'yes' }, q: 'What lets the plant cell carry the weights?', o: ['Its nucleus', 'Its chloroplasts', 'Its cell wall'], ok: 2, why: 'The wall is stiff and strong. Without it the plant cell would be as soft as the animal cell.', no: 'Play the scene. Which part of the plant cell is missing in the animal cell and lies outside?' },
    4: { n: 'Sad plant', g: 'water', P: { w: 0 }, q: 'This plant has not been watered. What has happened in its cells?', o: ['The walls have melted', 'The vacuoles have shrunk', 'The nuclei have left'], ok: 1, why: 'The vacuoles have lost water and no longer press against the walls.', no: 'Look at the enlarged cell. Which part has become smaller?' },
    5: { n: 'At night', g: 'food', P: { l: 0, f: 'yes' }, q: 'It is dark. Which cells use oxygen now?', o: ['Both cells', 'Only the animal cell', 'Only the plant cell'], ok: 0, why: 'Both have mitochondria and need energy day and night.', no: 'Watch the red pairs. Into which cells do they go?' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'Plant or animal?', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems about plant and animal cells. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['Plant cell: wall, large vacuole, chloroplasts in green parts.', 'Animal cell: no wall, soft shape, centrioles.', 'Both: membrane, cytoplasm, nucleus, mitochondria and more.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'Which cells are these?', 'Plant or animal?', 'What carries the weights?', 'What has happened in the cells?', 'Which cells use oxygen at night?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5. The microscope pictures are painted from real sizes; onion is coloured with iodine, the cells of problem 2 with methylene blue.',
    build() {
      const s = LAB.stage(), mon = s.display(...D), m = () => MIS[s.P.k], good = () => s.P.ans === m().ok, rig = {}, make = k => { const n = MIS[k].g; if (rig[n]) return rig[n]; const r = rig[n] = LAB.rigs[n](s, 0), st = r.start; r.start = () => st(MIS[s.P ? s.P.k : k].P); r.start(); r.draw(0); return r; }, cur = () => make(s.P ? s.P.k : 1), show = () => { const c = cur(); for (const k in rig) rig[k].g.visible = rig[k] === c; };
      const L = { 1: () => [good() ? 'Onion cells' : 'Which cells?', () => cur().at.view], 2: () => [good() ? 'Cheek cells' : 'Which cells?', () => cur().at.view], 3: () => ['Plant cell', () => cur().at.tp], 4: () => ['No water', () => cur().at.soil], 5: () => ['Dark', () => cur().at.sun] };
      Object.assign(s, { cam: { target: [.10, .70, 0], dir: [.03, .22, 1], w: 3.1, h: 1.72, wNarrow: 2.4, tNarrow: [-.10, .70, 0] }, passed: () => won, manual() { s.P.ans = -1; s.reset(); }, targets: () => [cur().g],
        onParam(k) { if (k === 'k') { s.P.ans = -1; s.reset(); return ''; } if (good()) won.add(s.P.k); return 'play'; }, action(k, a) { if (a === 'next') { s.P.k = s.P.k % 5 + 1; s.P.ans = -1; s.reset(); return 'stop'; } },
        sync() { const q = m(), g = good(); show(); cur().draw(s.t); LAB.board(mon, s.P.k + '|' + s.P.ans, { title: `Problem ${s.P.k}: ${q.n}`, rows: q.o.map((o, i) => [ABC[i], o, s.P.ans === i ? g ? OK : C.H : C.T]), foot: s.P.ans < 0 ? 'A, B or C?' : g ? 'CORRECT' : 'NOT YET', big: 36 }); },
        read() { const q = m(); return { r: { a: q.o[0], b: q.o[1], c: q.o[2], y: s.P.ans < 0 ? 'Not yet' : ABC[s.P.ans] }, verdict: s.P.ans < 0 ? ['equation', `Problem ${s.P.k}: ${q.n}`, q.q] : good() ? ['equation rest', 'Correct', q.why] : ['equation', 'Not yet', q.no] }; },
        labels: [{ cls: 'gold', pr: 8, text: () => L[s.P.k]()[0], at: vec(() => L[s.P.k]()[1]()), lift: 14 }, { cls: 'amber', pr: 7, text: () => [3, 5].includes(s.P.k) ? 'Animal cell' : '', at: vec(() => s.P.k === 3 ? cur().at.ta : s.P.k === 5 ? cur().at.a : no), lift: 14 }, { cls: 'teal', pr: 7, text: () => s.P.k === 5 ? 'Plant cell' : s.P.k === 4 ? 'One cell, enlarged' : '', at: vec(() => s.P.k === 5 ? cur().at.p : s.P.k === 4 ? cur().at.cell : no), lift: 14 }] });
      return LAB.source(s, cur);
    }
  });
})();
/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const PAGES = ['compare', 'build', 'strength', 'water', 'food', 'challenge'];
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
    if (!['dais', 'kit', 'tools', 'ped', 'frame', 'cell', 'pcell', 'press', 'pot', 'plant', 'mole'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

/* Asexual and Sexual Reproduction. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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

  const TANK = (s, g, x0, x1, D0, y0, y1, hex) => { const CX = (x0 + x1) / 2, W = x1 - x0; slab(s, g, W + .06, .12, D0 + .06, CX, .06, 0, 'white'); slab(s, g, W + .035, .04, D0 + .035, CX, .14, 0, 'dark'); const gl = lamp(s, 0x12b5d6); slab(s, g, W + .064, .006, .004, CX, .118, D0 / 2 + .031, gl); slab(s, g, W + .035, .05, D0 + .035, CX, y1 + .045, 0, 'dark'); slab(s, g, W + .038, .006, .004, CX, y1 + .030, D0 / 2 + .018, gl); [[x0, -1], [x0, 1], [x1, -1], [x1, 1]].forEach(([x, z]) => slab(s, g, .014, y1 - y0 + .02, .014, x, (y0 + y1) / 2, z * D0 / 2, 'steel')); const wm = own(s, 'pond'); wm.color.setHex(0x5fbcd8); const bg = lit(new T.BoxGeometry(W - .01, y1 - y0 - .06, D0 - .01)), a = K.mesh(bg, far(s, hex, .94), [CX, (y0 + y1 - .06) / 2, 0], false), b = K.mesh(bg, wm, [CX, (y0 + y1 - .06) / 2, 0], false); a.renderOrder = 0; b.renderOrder = 9; g.add(a, b); };

  /* ---------- 1 hydra: budding and healing ---------- */
  const DB = { 8: 2.6, 2: 4.2, 0: 1e9 }, SLOT = [[-.42, .10], [-.88, -.06], [.08, .02], [-.64, -.20], [-.16, -.20], [-.95, .18], [.24, .18], [.24, -.20]];
  LAB.HYD = P => { const D = DB[P.f], L = [], add = (b, par, slot, rdy) => { L.push({ b, par, slot, rdy, rel: [] }); return L.length - 1; }; add(0, -1, 0, P.w === 'cut' ? 3 : 0); if (P.w === 'cut') add(0, 0, 1, 3); for (let i = 0; i < L.length && L.length < 9; i++) for (let k = 1; k < 9; k++) { const t = L[i].rdy + D * k + .12 * ((i * .618) % 1); if (t > 10) break; L[i].rel.push(t); } /* offspring in the order of time */ const ev = []; let q = L.map((_, i) => i), nx = L.length; const all = L.slice(); all.forEach(o => { o.rel = []; }); const go = (o, i) => { for (let k = 1; k < 9; k++) { const t = o.rdy + D * k + .10 * ((i * .618) % 1); if (t > 9.6) break; ev.push([t, i]); } }; q.forEach(i => go(all[i], i)); while (ev.length && nx < 9) { ev.sort((a, b) => a[0] - b[0]); const [t, i] = ev.shift(); if (nx > 7) break; all[i].rel.push([t, nx]); all.push({ b: t, par: i, slot: nx, rdy: t, rel: [] }); go(all[nx], nx); nx++; } return all; };
  R.hydra = (s, X) => {
    const g = group(s, X), x0 = -1.20, x1 = .46, D0 = .66, y0 = .16, y1 = 1.24, FY = y0 + .055; TANK(s, g, x0, x1, D0, y0, y1, 0x0f4a63); const gv = own(s, 'ovul'), GR = many(s, g, lit(new T.IcosahedronGeometry(1, 1)), gv, 700), gc = [0xb99f78, 0x8c7354, 0xd8c7a4, 0x6d5c48, 0xa7937a].map(h => new T.Color(h)); gv.roughness = .8; for (let i = 0; i < 700; i++) { GR.o.setColorAt(i, gc[i % 5]); GR.set(i, mat(lerp(x0 + .02, x1 - .02, rn2(i)), y0 + .036, lerp(-D0 / 2 + .02, D0 / 2 - .02, rn2(i + 2e3)), i, i * 2, 0, .015 + .012 * rn2(i + 7), .012, .015 + .009 * rn2(i + 9))); } GR.done(); const bs = own(s, 'sand'); slab(s, g, x1 - x0 - .02, .04, D0 - .02, (x0 + x1) / 2, y0 + .02, 0, bs);
    const U = { uT: { value: 0 } }, pm = own(s, 'gleaf'); pm.color.setHex(0x3f8f35); K.patch(pm, 'sway', { u: U, vh: 'uniform float uT;', v: 'float pw=0.;\n#ifdef USE_INSTANCING\npw=instanceMatrix[3].x*7.+instanceMatrix[3].z*13.;\n#endif\ntransformed.x+=.10*position.y*position.y*sin(uT*.9+pw+position.y*3.);transformed.x*=mix(1.,.3,smoothstep(.7,1.,position.y));' }); const PL = many(s, g, lit(new T.PlaneGeometry(.022, 1, 2, 20).translate(0, .5, 0)), pm, 90); for (let i = 0; i < 90; i++) PL.set(i, mat(lerp(x0 + .05, x1 - .05, rn2(i + 11)), y0 + .03, -.29 + .03 * rn2(i + 4), 0, i, 0, 1, .30 + .5 * rn2(i + 60), 1)); PL.done();
    const NH = 17, BO = copies(s, g, 'hydra', 'body', NH), tm = own(s, 'vtent'); K.patch(tm, 'tent', { u: U, vh: 'uniform float uT;', v: 'float pw=0.;\n#ifdef USE_INSTANCING\npw=instanceMatrix[3].x*9.+instanceMatrix[3].z*17.+instanceMatrix[0].x*3.;\n#endif\nfloat ll=position.y;transformed.x+=.40*ll*ll+.10*ll*sin(uT*1.1+pw+ll*4.);transformed.z+=.10*ll*cos(uT*.9+pw*1.7+ll*4.);transformed.y-=.12*ll*ll;' }); const TE = copies(s, g, 'hydra', 'tent', NH * 7, { vtent: tm }), SR = copies(s, g, 'hydra', 'shrimp', 26); void SR; const ls = lamp(s, 0xff5a4a, .8), blade = K.mesh(cyl(.17, .006, 48), ls, null, false); blade.renderOrder = 8; g.add(blade);
    const A = new T.Matrix4(), B = new T.Matrix4(), Z = new T.Matrix4(); const r = base({ g, at: { a: no, b: no, t: no, n: no, c: no, d: no }, own: { init(P) { r.L = LAB.HYD(P); }, end: () => T0 + 10, draw(t) { const P = r.P, u = max(0, t - T0), d = r.day = u, L = r.L; U.uT.value = t; let n = 0, k = 0, bud = null, nbud = 0; const cut = P.w === 'cut', live = L.filter(o => o.b <= d).length, H0 = lerp(.70, .52, step(live, 1, 5)) * (P.f === 0 ? 1 - .25 * step(d, 1, 10) : 1), fin = [no, no];
      const one = (x, y, z, h, wd, tl, rx, rz, ry) => { if (k >= NH) return; A.copy(mat(x, y, z, rx, ry, rz, 1)); B.copy(A).multiply(Z.makeScale(wd, h, wd)); BO.set(k, B); for (let j = 0; j < 7; j++) { const a = j / 7 * TAU; B.copy(A).multiply(mat(.042 * wd * cos(a), .905 * h, .042 * wd * sin(a), 0, -a, 0, 1)).multiply(mat(0, 0, 0, 0, 0, -.62 - .10 * sin(t * .5 + j * 2 + x * 5), wd * .9, max(.001, tl), wd * .9)); TE.set(k * 7 + j, tl > .01 ? B : null); } k++; };
      L.forEach((o, i) => { if (o.b > d) return; n++; const S = SLOT[o.slot], sw = .06 * sin(t * .6 + i * 2), pr = L[o.par]; let x = S[0], z = S[1], y = FY, h = H0, tl = .34 * H0 / .6, rz = sw; if (cut && i < 2) { const f = lin(d, .5, 1.3), re = step(d, .8, 3); h = H0 * lerp(.50, .92, re); if (i === 0) tl *= step(d, 1.4, 3); else { const q = SLOT[0]; x = lerp(q[0], S[0], smooth(f)); z = lerp(q[1], S[1], smooth(f)); y = FY + lerp(H0 * .5, 0, smooth(f)) + .25 * sin(PI * f); rz = sw + .5 * sin(PI * f); } if (d < .5) { if (i) return n; h = H0; tl = .34 * H0 / .6; } } else if (o.par >= 0 && i) { const f = lin(d, o.b, o.b + .8), q = SLOT[pr.slot], sd = S[0] > q[0] ? 1 : -1; x = lerp(q[0] + sd * .16 * H0, S[0], smooth(f)); z = lerp(q[1], S[1], smooth(f)); y = lerp(FY + .45 * H0, FY, smooth(f)) + .10 * sin(PI * f); rz = lerp(-sd * .9, sw, smooth(f)); const gr = step(d, o.b, o.b + 1.8); h = H0 * lerp(.58, 1, gr); tl *= lerp(.55, 1, gr); } one(x, y, z, h, H0 * 1.25 * (.72 + .28 * h / H0), tl, .04 * cos(t * .5 + i), rz, i * .7); if (i === 0) fin[0] = [x, y + h, z];
        o.rel.forEach(([tr, ni]) => { const q = lin(d, tr - 2, tr); if (q > 0 && d < tr) { nbud++; const s2 = SLOT[L[ni].slot][0] > S[0] ? 1 : -1, e = smooth(q); one(x + s2 * .045 * H0, y + .40 * H0, z + .02, H0 * lerp(.04, .58, e), H0 * 1.25 * lerp(.55, .85, e), .19 * H0 / .6 * step(q, .45, 1), 0, -s2 * lerp(1.35, .95, e), i); if (!bud) bud = [x + s2 * H0 * .5 * e, y + H0 * (.42 + .30 * e), z]; } }); });
      while (k < NH) { BO.set(k); for (let j = 0; j < 7; j++) TE.set(k * 7 + j); k++; } BO.done(); TE.done(); r.n = cut && d < .5 ? 1 : n; r.bud = nbud; const NF = { 8: 26, 2: 7, 0: 0 }[P.f]; for (let i = 0; i < 26; i++) { const a = t * (.25 + .2 * rn2(i)) + i * 2.4; SR.set(i, i < NF ? mat(-.37 + .72 * sin(a * .7 + i), .72 + .34 * sin(a * 1.1 + i * 3), .26 * cos(a + i), 0, -a, .3 * sin(a * 3), .055) : null); } SR.done(); blade.visible = cut && d > .05 && d < .55; blade.position.set(SLOT[0][0] + .5 * (1 - lin(d, .05, .3)), FY + H0 * .5, SLOT[0][1]);
      A7(r, X, { a: r.n < 2 || cut && d < 3 ? [fin[0][0], fin[0][1] - H0 * .45, fin[0][2]] : no, b: bud || no, t: r.n < 2 ? [fin[0][0] + .13, fin[0][1] + .12, .1] : no, c: blade.visible ? [SLOT[0][0], FY + .5 * H0, .1] : no, d: cut && d > 1.2 && d < 3.4 ? [SLOT[1][0], FY + .9 * H0, 0] : no, n: r.n > 2 ? [-.37, y1 - .06, .1] : no }); } } }); return r;
  };

  /* ---------- 2 strawberry: runners or seeds ---------- */
  const KIND = LAB.KIND = { m: { c: 0xd81020, w: 0, x: 1, y: 1, z: 1, k: 1 }, white: { c: 0xf6e6da, w: .92, x: 1.10, y: .80, k: .82 }, dark: { c: 0x5a0612, w: .85, x: .80, y: 1.30, k: .74 } };
  LAB.brood = f => { const n = fresh('br'), F0 = KIND[f], M0 = KIND.m, L = [], pick = q => q < .36 ? 0 : q < .64 ? .5 : 1; let j = 0; while (L.length < 4 && j < 200) { const a = [0, 1, 2].map(i => pick(rn2(n * 17 + j * 3 + i + 5))); j++; if (L.some(o => o.a.join() === a.join()) || a.every(v => !v) || a.every(v => v === 1)) continue; L.push({ a, w: F0.w * a[0], c: F0.c, x: lerp(M0.x, F0.x, a[1]), y: lerp(M0.y, F0.y, a[1]), k: lerp(M0.k, F0.k, a[2]) }); } return L; };
  R.straw = (s, X) => {
    const g = group(s, X), x0 = -1.20, x1 = .48, ZB = -.26, TY = .50; slab(s, g, x1 - x0, .44, .56, (x0 + x1) / 2, .23, ZB, 'white'); slab(s, g, x1 - x0 - .06, .30, .012, (x0 + x1) / 2, .20, ZB + .280, 'dark'); slab(s, g, x1 - x0 - .05, .02, .51, (x0 + x1) / 2, .455, ZB, 'dark'); const cy = lamp(s, 0x12b5d6); slab(s, g, x1 - x0 + .002, .006, .004, (x0 + x1) / 2, .41, ZB + .282, cy); const so = own(s, 'terra'); so.color.setHex(0x5a3a22); const sg = new T.PlaneGeometry(x1 - x0 - .06, .50, 120, 40).rotateX(-PI / 2), p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = min(1, min(.81 - abs(x), .25 - abs(z)) * 14); p.setY(i, .005 + .025 * max(0, e) + .010 * sin(x * 31 + z * 17) * sin(z * 43) + .006 * sin(x * 77) * sin(z * 91 + x * 20)); } sg.computeVertexNormals(); g.add(K.mesh(lit(sg), so, [(x0 + x1) / 2, .462, ZB])); const cl = many(s, g, lit(new T.IcosahedronGeometry(1, 0)), so, 260); for (let i = 0; i < 260; i++) cl.set(i, mat(lerp(x0 + .05, x1 - .05, rn2(i)), .488, ZB + .44 * (rn2(i + 400) - .5), i, i * 2, i, .006 + .010 * rn2(i + 90))); cl.done();
    const bm = () => { const m = own(s, 'vberry'), u = { uC: { value: new T.Color(0xffffff) }, uM: { value: 0 } }; K.patch(m, 'brt', { u, fh: 'uniform vec3 uC;uniform float uM;', r: '{float lm=dot(diffuseColor.rgb,vec3(.6,.3,.1));diffuseColor.rgb=mix(diffuseColor.rgb,uC*(.75+.5*lm),uM);}' }); m.u = u; return m; };
    const plant = (x, z, sc, seed) => { const q = new T.Group(), lm = own(s, 'vlf'), fm = bm(), lv = [], fr = [], fl = []; q.position.set(x, TY - .015, z); g.add(q); q.add(K.part('straw', 'crown')); q.children[0].scale.setScalar(.62); for (let i = 0; i < 7; i++) { const o = K.part('straw', 'leaf', { vlf: lm }), a = i * 2.4 + seed, e = new T.Group(); o.rotation.z = -(.10 + .55 * (i / 7)); o.scale.setScalar(.36 * (1 - .05 * i)); e.rotation.y = a; e.add(o); q.add(e); lv.push(o); o.k0 = o.scale.x; } for (let i = 0; i < 2; i++) { const o = K.part('straw', 'flower'), e = new T.Group(); o.rotation.z = -.30; o.rotation.y = 0; e.rotation.y = -1.0 + i * 1.7 + seed * .1; o.scale.setScalar(.34); e.add(o); q.add(e); fl.push(o); } for (let i = 0; i < 3; i++) { const a = -2.2 + i * .75, w = new T.Group(), b = K.part('berry', 'berry', { vberry: fm }); const st = tubeOf(w, [[0, .03, 0], [.08, .15, 0], [.16, .13, 0], [.185, .07, 0]], .0055, K.material('gstem'), 20); st.castShadow = false; b.position.set(.19, .015, 0); w.add(b); w.rotation.y = a; q.add(w); w.b = b; fr.push(w); } q.grow = (f, flo, ber, kd, shake = 0) => { q.visible = f > .01; lv.forEach((o, i) => { const v = clamp(f * 1.6 - i * .085, 0, 1); o.scale.setScalar(max(.001, o.k0 * sc * smooth(v))); o.rotation.z = -(.10 + .55 * (i / 7)) + .03 * sin(shake + i); }); q.children[0].scale.setScalar(.62 * sc * max(.01, min(1, f * 1.5))); fl.forEach(o => { o.visible = flo > .02; o.scale.setScalar(.34 * sc * max(.01, flo)); }); fr.forEach(w => { w.visible = ber > .02; w.scale.setScalar(sc); w.b.scale.set(.115 * kd.x * kd.k * ber, .115 * kd.y * kd.k * ber, .115 * kd.x * kd.k * ber); w.b.position.y = .06 - .06 * kd.y * kd.k * ber; }); fm.u.uC.value.setHex(kd.c); fm.u.uM.value = kd.w; }; q.lm = lm; return q; };
    const MX = -.93, DX = [-.52, -.20, .10, .36], mo = plant(MX, ZB, 1.40, 0), dz = [.02, -.08, .05, -.06], da = DX.map((x, i) => plant(x, ZB + dz[i], 1.12, i * 1.3 + .7)), rm = plain(s, 0xb8604a), RUN = DX.map((x, i) => { const a = i ? DX[i - 1] : MX, za = i ? ZB + dz[i - 1] : ZB, zb = ZB + dz[i], zf = .10; return tubeOf(g, [[a, TY + .03, za + .03], [lerp(a, x, .25), TY + .09, za + zf], [lerp(a, x, .7), TY + .06, zb + zf], [x, TY + .015, zb + .02]], .0075, rm, 60); }), seedM = plain(s, 0xe2c060), SD = many(s, g, sph(1, 10, 8), seedM, 4, true);
    const PX = [-1.0, -.56, -.21, .14, .48], PZ = .34, big = PX.map((x, i) => { const h = i ? .06 : .10; g.add(K.mesh(cyl(i ? .145 : .18, h, 64), K.material('white'), [x, h / 2, PZ]), K.mesh(cyl(i ? .12 : .155, .008, 64), K.material('dark'), [x, h + .003, PZ])); const rg = K.mesh(lit(new T.TorusGeometry(i ? .135 : .17, .005, 10, 64).rotateX(PI / 2)), lamp(s, i ? 0x12b5d6 : 0xffb400), [x, h + .002, PZ], false); g.add(rg); const m = bm(), o = K.part('berry', 'berry', { vberry: m }); g.add(o); return { o, m, x, h }; }); const fa = (() => { const m = bm(), o = K.part('berry', 'berry', { vberry: m }); g.add(o); return { o, m }; })();
    const bee = new T.Group(), W = [1, -1].map(sd => { const w = new T.Group(), q = K.part('bee', 'wing'); w.scale.z = sd; w.position.set(.03, .085, .03 * sd); w.add(q); bee.add(w); return q; }); bee.add(K.part('bee', 'body')); bee.scale.setScalar(.30); g.add(bee); const pol = many(s, g, sph(1, 8, 6), lamp(s, 0xffd23a), 14);
    const r = base({ g, at: { m: no, r: no, s: no, d: no, f: no, b: no, o: no }, own: { init(P) { r.B = P.w === 'run' ? [0, 1, 2, 3].map(() => ({ ...KIND.m, a: [0, 0, 0] })) : LAB.brood(P.f); }, end: () => T0 + 9.6, draw(t) { const P = r.P, u = max(0, t - T0), ru = P.w === 'run', B = r.B; r.u = u; r.ph = u <= 0 ? -1 : u < 2.6 ? 0 : u < 5.6 ? 1 : u < 7.4 ? 2 : 3; mo.grow(1, 1, ru ? .9 : .9, KIND.m, t); RUN.forEach((o, i) => o.show(ru ? lin(u, .2 + i * .75, 1.1 + i * .75) : 0)); da.forEach((q, i) => { const f = ru ? step(u, 1.0 + i * .75, 3.4 + i * .75) : step(u, 2.8 + .15 * i, 6.2 + .15 * i); q.grow(f, step(u, 5.8, 6.8) * (1 - step(u, 7.4, 8) * .5), step(u, 7.3, 8.6), B[i], t + i); });
      big.forEach((v, i) => { const kd = i ? B[i - 1] : KIND.m, f = i ? step(u, 7.6 + .2 * i, 8.4 + .2 * i) : 1, k = (i ? .37 : .42) * kd.k * f; v.o.visible = f > .01; v.o.scale.set(k * kd.x, k * kd.y, k * kd.x); v.o.position.set(v.x, v.h + .50 * k * kd.y + .012, PZ); v.o.rotation.y = t * .35 + i; v.m.u.uC.value.setHex(kd.c); v.m.u.uM.value = kd.w; }); fa.o.visible = false;
      const fly = !ru && u < 2.4, e = step(u, 0, 1.5), ex = step(u, 1.9, 2.4), fx = MX + .10, fy = TY + .60, fz = ZB + .20; bee.visible = fly; if (fly) { bee.position.set(lerp(.5, fx, e) - 1.0 * ex + .02 * sin(t * 5), lerp(1.05, fy, e) + .10 * sin(PI * e) + .5 * ex + .012 * sin(t * 9), lerp(.1, fz, e)); bee.rotation.set(0, PI - .3, 0); W.forEach(w => { w.rotation.x = -.5 + .75 * sin(t * 70); }); } for (let i = 0; i < 14; i++) pol.put(i, bee.position.x + .03 * (rn2(i) - .5), bee.position.y - .040 - .012 * rn2(i + 3), bee.position.z + .05 * (rn2(i + 8) - .5), fly && ex < .1 ? .008 : 0); pol.done(); for (let i = 0; i < 4; i++) { const f = lin(u, 1.9 + .15 * i, 2.7 + .15 * i); SD.set(i, !ru && f > 0 && u < 4 ? mat(lerp(MX + .12, DX[i], f), lerp(TY + .16, TY + .012, f) + .22 * sin(PI * f), lerp(ZB + .15, ZB + dz[i], f), 0, i, .5, .013, .008, .008) : null); } SD.done();
      A7(r, X, { m: [MX, TY + .56, ZB], r: ru && u > .8 ? [lerp(MX, DX[0], .5), TY + .09, ZB + .10] : no, s: !ru && u > 2.6 && u < 4 ? [DX[1], TY + .02, ZB] : no, d: u > 4.6 ? [DX[2], TY + .46, ZB] : no, b: fly ? [bee.position.x, bee.position.y + .05, bee.position.z] : no, f: [PX[0], .40, PZ], o: u > 8.6 ? [PX[3], .48, PZ] : no }); } } }); return r;
  };

  /* ---------- 3 from apple blossom to apple ---------- */
  LAB.APP = P => ({ d: { 15: 2, 5: 12.5 }[P.c], ok: P.p === 'other' && P.c === 15 }); const AX = -.50;
  R.apple = (s, X) => {
    const g = group(s, X), pl = plinth(s, g, AX, 0, .34, .06); void pl; const st = K.mesh(cyl(.022, 1, 20, .018), K.material('gstem')); g.add(st); const fr = new T.Group(); fr.position.x = AX; g.add(fr); const am = own(s, 'vapple'), cm = own(s, 'vflesh'), fl2 = new T.Group(); fl2.rotation.z = PI; fr.add(fl2); [am, cm].forEach(m => { m.u = { uG: { value: 1 } }; K.patch(m, 'grn', { u: m.u, fh: 'uniform float uG;', r: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.52,.16)*(.7+.6*dot(diffuseColor.rgb,vec3(.33))),uG);' }); }); const sk = K.part('bloom', 'skin', { vapple: am }), ct = K.part('bloom', 'cut', { vflesh: cm }); fl2.add(sk, ct);
    const SP = [[-.088, .055], [-.062, -.045], [.062, .055], [.088, -.045]], sdm = SP.map(() => { const m = own(s, 'ovul'); m.roughness = .25; return m; }), sgeo = (() => { const q = new T.SphereGeometry(1, 28, 20), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * .031 * (1 - .5 * smooth(max(0, y))), y * .064, p.getZ(i) * .022); } q.computeVertexNormals(); return lit(q); })(), SE = SP.map(([x, y], i) => { const o = new T.Group(); o.add(K.mesh(sgeo, sdm[i])); o.position.set(x, y, .004); o.rotation.z = i % 2 ? .1 : PI + .1; fr.add(o); return o; });
    const fw = new T.Group(); fr.add(fw); const PE = Array.from({ length: 5 }, (_, i) => { const e = new T.Group(), o = K.part('bloom', 'petal'); e.rotation.y = i * TAU / 5 - PI / 2 + PI; e.add(o); fw.add(e); return { e, o, a: i }; }), ST = Array.from({ length: 18 }, (_, i) => { const e = new T.Group(), o = K.part('bloom', 'stamen'); e.rotation.y = i * TAU / 18 + .1; o.position.x = .085; o.rotation.z = -.30 - .22 * (i % 3) / 3; o.scale.setScalar(.80 + .12 * (i % 3)); e.add(o); fw.add(e); return e; }), SY = Array.from({ length: 5 }, (_, i) => { const o = K.part('bloom', 'style'), a = i * TAU / 5 + PI / 2; o.position.set(.020 * cos(a), -.03, .020 * sin(a)); o.rotation.set(.16 * sin(a), 0, -.16 * cos(a)); o.scale.set(1, .38, 1); fw.add(o); return o; }), SPL = Array.from({ length: 5 }, (_, i) => { const e = new T.Group(); e.rotation.y = i * TAU / 5 + PI / 5; e.add(K.part('bloom', 'sepal')); fw.add(e); return e; });
    const S0 = .52, TOP = .385, tcol = plain(s, 0xffb020), tpath = SP.map(([x, y], i) => { const a = [1.9, 1.35, 1.75, 1.2][i] * 1, sx = [-.055, -.02, .055, .02][i], k = S0; void a; return [[sx, TOP * k + .335, .035], [sx * .7, TOP * k + .18, .045], [sx * .25, TOP * k + .03, .05], [x * k * .30, .20 * k, .035], [x * k, y * k + .05 * k, .022]]; }); tcol.emissive = new T.Color(0xc05000); tcol.emissiveIntensity = .55; tcol.depthTest = false; tcol.transparent = true; const TU = tpath.map(p => { const o = tubeOf(fr, p, .0055, tcol, 80); o.renderOrder = 9; o.castShadow = false; return o; }); const PG = many(s, fr, sph(1, 14, 10), plain(s, 0xffd23a), 22), bag = K.mesh(sph(1, 40, 28), own(s, 'sac'), null, false); bag.renderOrder = 8; g.add(bag); const wire = K.mesh(lit(new T.IcosahedronGeometry(1, 3)), (() => { const m = new T.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: .55 }); s.own.push(m); return m; })(), null, false); g.add(wire);
    const bee = new T.Group(), W = [1, -1].map(sd => { const w = new T.Group(), q = K.part('bee', 'wing'); w.scale.z = sd; w.position.set(.03, .085, .03 * sd); w.add(q); bee.add(w); return q; }); bee.add(K.part('bee', 'body')); bee.scale.setScalar(.36); g.add(bee); const bp = many(s, bee, sph(1, 8, 6), plain(s, 0xffd23a), 40); for (let i = 0; i < 40; i++) { const a = i * 2.4; bp.put(i, -.02 - .10 * rn2(i), -.085 - .05 * rn2(i + 4), .09 * sin(a), .012 + .008 * rn2(i + 8)); } bp.done();
    const BX = .36, BY = .42, BR = .27, wb = windowBall(s, g, BX, BY, .10, BR), ovm = own(s, 'cwallg'); ovm.color.setHex(0xbfe07a); const ov = K.mesh(sph(1, 40, 28), ovm, null, false); ov.renderOrder = 6; const eg = K.mesh(sph(.058, 32, 22), plain(s, 0xff8a6a), [0, -.05, 0]), en = K.mesh(sph(.024, 20, 14), plain(s, 0xff3d92), null, false), sn = K.mesh(sph(.024, 20, 14), plain(s, 0x2f8bff), null, false), emb = new T.Group(), eb = plain(s, 0x7ccf4a), ptm = plain(s, 0xffb020), pt = tubeOf(wb, [[.02, .27, 0], [-.02, .18, .01], [.012, .10, 0], [0, .005, 0]], .020, ptm, 50), coat = K.mesh(sph(1, 40, 28), plain(s, 0x5a2e12, .55), null, false); wb.add(ov, eg, en, sn, emb, coat); emb.add(K.mesh(sph(.05, 24, 16), eb, [0, -.02, 0]), K.mesh(pillow(.8, 18, 12), eb, [-.035, .065, 0]), K.mesh(pillow(.8, 18, 12), eb, [.035, .065, 0]), K.mesh(cyl(.018, .09, 16, .03), eb, [0, -.09, 0])); emb.children[1].scale.set(.030, .070, .040); emb.children[2].scale.set(.030, .070, .040); emb.children[1].rotation.z = .15; emb.children[2].rotation.z = -.15; coat.renderOrder = 7;
    const r = base({ g, at: { p: no, s: no, t: no, o: no, b: no, w: no, a: no, c: no, x: no }, own: { end: () => T0 + (LAB.APP(r.P).ok ? 11 : 8.2), draw(t) { const P = r.P, Q = LAB.APP(P), u = max(0, t - T0), ok = Q.ok, any = P.p !== 'none'; r.u = u; const tf = lin(u, 2.3, 5.2); r.day = 4 * tf; const reach = !any ? 0 : P.p === 'same' ? min(.24, 4 * tf / Q.d) : min(1, 4 * tf / Q.d); r.f = reach; r.ph = u <= 0 ? -1 : u < 2.3 ? 0 : u < 5.2 ? 1 : u < 7 ? 2 : 3; const gr = ok ? step(u, 7.0, 10.6) : 0, fall = ok ? step(u, 5.6, 7.2) : step(u, 6.0, 7.8), die = ok ? 0 : step(u, 4.8, 6.4), k = lerp(S0, .92, gr), CYa = lerp(.47, .58, gr); r.gr = gr; fr.position.y = CYa; fl2.scale.setScalar(k); const gg = ok ? 1 - step(u, 8.4, 10.6) : 1; am.u.uG.value = gg; cm.u.uG.value = gg * .75; const sb = CYa - .30 * k; st.position.set(AX, (sb + .05) / 2, -.02); st.scale.y = sb - .05; fr.rotation.z = die * .25; fr.rotation.y = -.62 * step(gr, .2, 1); SE.forEach((o, i) => { o.position.x = SP[i][0] * k; o.position.y = SP[i][1] * k; o.scale.setScalar(k * (ok ? lerp(.62, 1, gr) : .62)); sdm[i].color.setHex(0xf6f4dc); if (gr > 0) sdm[i].color.lerp(new T.Color(0x5a2a10), step(gr, .5, 1)); if (die) sdm[i].color.lerp(new T.Color(0x6a5a40), die); });
      fw.position.y = TOP * k; const fs = .95 * (1 - .55 * gr); fw.scale.setScalar(fs); PE.forEach(({ e, o, a }) => { const f = clamp(fall * 1.7 - a * .16, 0, 1); e.visible = f < .98; o.position.set(.5 * f + .10 * sin(f * 7 + a), -1.10 * f * f, .1 * sin(f * 9 + a)); o.rotation.set(1.6 * f * sin(a * 3 + 1), 0, .38 - .8 * f); }); ST.forEach(e => { e.visible = gr < .5; e.scale.setScalar(1 - .5 * fall); }); SY.forEach(o => { o.visible = gr < .6; }); SPL.forEach(e => { e.children[0].rotation.z = .9 * gr; });
      tcol.color.setHex(P.p === 'same' ? 0xff5a4a : 0xffb020); TU.forEach((o, i) => { o.show(clamp(reach * (1 + .06 * i) - .03 * i, 0, 1)); if (gr > .02 || fall > .6) o.visible = false; }); const land = step(u, 1.5, 2.1); for (let i = 0; i < 22; i++) { const q = tpath[i % 4][0], a = i * 2.4; PG.put(i, q[0] + .018 * cos(a), q[1] + .010 + .008 * (i % 3) - .005, q[2] + .018 * sin(a), any && fall < .5 ? .0105 * land : 0); } PG.done(); const bg = !any && fall < .9; bag.visible = wire.visible = bg; [bag, wire].forEach(o => { o.position.set(AX, .86, 0); o.scale.set(.60, .42, .60); });
      const e = step(u, 0, 1.4), ex = step(u, 2.1, 3.2), by = P.p === 'same' ? .4 : 1; void by; bee.visible = u < 3.2; bee.position.set(lerp(.6, AX + (any ? .11 : .46), e) + 1.0 * ex, lerp(1.15, any ? 1.15 : 1.12, e) + .22 * sin(PI * ex) + .3 * ex + .008 * sin(t * 11), lerp(.3, .16, e)); bee.rotation.set(0, PI + .35 - ex * 2.6, any ? .10 * e : 0); W.forEach(w => { w.rotation.x = -.45 + .75 * sin(t * 70) * (any && u > 1.45 && u < 2.05 ? .1 : 1); });
      const pa = ok ? step(u, 4.6, 5.2) : 0, jo = ok ? step(u, 5.2, 5.9) : 0; pt.show(ok ? lin(u, 4.2, 5.2) : 0); if (jo > .6) pt.visible = false; ov.scale.set(.145, .19, .13); ovm.color.setHex(die > .4 ? 0x9a8460 : 0xbfe07a); eg.scale.setScalar(max(.01, (1 - .55 * die) * (1 - step(gr, .1, .35)))); eg.material.color.setHex(die > .5 ? 0x8a6a50 : 0xff8a6a); en.position.set(-.012 * (1 - jo), -.05, .058 + .004); sn.position.set(lerp(.0, .012 * (1 - jo), jo), lerp(.12, -.05, max(pa * .5, jo)), .062); en.visible = gr < .2 && die < .5; sn.visible = pa > .1 && gr < .2; en.scale.setScalar(1 + .35 * jo); emb.visible = gr > .1; emb.scale.setScalar(.35 + .85 * gr); coat.visible = gr > .45; coat.scale.set(.148, .194, .133); coat.material.opacity = .62 * step(gr, .45, 1);
      A7(r, X, { p: fall < .2 ? [AX - .46, .90, .1] : no, s: u < 4.6 ? [AX + .06, CYa + TOP * k + .27, .06] : no, t: reach > .15 && u < 5.6 ? [AX - .02, CYa + TOP * k + .10, .08] : no, o: u < 7 && !die ? [AX + .09 * k, CYa - .05 * k, .03] : no, b: u < 1.9 ? [bee.position.x, bee.position.y + .07, .16] : no, w: [BX, BY + BR, .1], a: gr > .9 ? [AX, 1.02, .1] : no, c: gr > .9 ? [AX + .088 * k, CYa - .045 * k, .03] : no, x: die > .8 ? [AX, .66, .1] : no }); } } }); return r;
  };

  /* ---------- 4 how a human life begins ---------- */
  LAB.HUM = P => ({ ok: P.d === 12 }); const PA = [[.150, .690, -.02], [.30, .775, -.02], [.46, .800, -.015], [.60, .755, 0], [.69, .655, .01], [.675, .555, .02]];
  R.human = (s, X) => {
    const g = group(s, X), WX = -.42, WY = .28, KW = 1.04, w = new T.Group(); w.position.set(WX, WY, 0); w.scale.setScalar(KW); g.add(w); g.add(K.mesh(cyl(.22, .05, 64), K.material('white'), [WX, .025, -.05]), K.mesh(cyl(.17, .012, 64), K.material('dark'), [WX, .055, -.05]), K.mesh(cyl(.022, .60, 24), K.material('steel'), [WX, .34, -.16]), K.mesh(lit(new T.TorusGeometry(.205, .005, 10, 80).rotateX(PI / 2)), lamp(s, 0x12b5d6), [WX, .052, -.05], false)); w.add(K.part('womb', 'wall')); const lin0 = K.part('womb', 'lining', { vwetp: (() => { const m = own(s, 'vwetp'); return m; })() }), LM = lin0.children[0].material; w.add(lin0); const cv = curve(PA.map(([x, y, z]) => [-x, y, z + .022])), tv = new T.Vector3(), t2 = new T.Vector3(), fo = K.mesh(sph(.034, 28, 20), plain(s, 0xffc890, .85)), egg = K.mesh(sph(.022, 24, 18), (() => { const m = plain(s, 0xffe04a); m.emissive = new T.Color(0xa06a00); return m; })()), halo = K.mesh(lit(new T.TorusGeometry(.042, .004, 10, 40)), lamp(s, 0x12b5d6), null, false); w.add(fo, egg, halo); const NS = 70, SPM = spermSet(s, w, NS), dr = many(s, w, sph(1, 8, 6), plain(s, 0xc01828), 40);
    const BX = .30, BY = .37, BR = .27, wb = windowBall(s, g, BX, BY, .28, BR), cm = own(s, 'cwallg'), CE = many(s, wb, sph(1, 26, 18), cm, 40), NM = plain(s, 0xc05ad0), NU = many(s, wb, sph(1, 14, 10), NM, 40), zm = own(s, 'cwallg'), zon = K.mesh(sph(1, 44, 30), zm, null, false), CR = many(s, wb, sph(1, 12, 9), plain(s, 0xf4b070), 90), WS = spermSet(s, wb, 26); cm.color.setHex(0xffb890); cm.userData.px[0][1].pre = '{float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),1.5);float sp=dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.333));gl_FragColor=vec4(mix(diffuse*.95,vec3(1.,.92,.82),fr*.6)+sp*.4,clamp(mix(.55,.97,fr)+sp*.4,0.,1.));}'; cm.userData.px[0][0] += 'hc'; zm.color.setHex(0xa8dcf0); zon.renderOrder = 8; CE.o.renderOrder = 5; NM.transparent = true; NU.o.renderOrder = 6; wb.add(zon);
    const cells = n => { const L = []; if (n === 1) return [[0, 0, 0, .135]]; if (n === 2) return [[-.052, 0, 0, .100], [.052, 0, 0, .100]]; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, h = sqrt(1 - y * y), a = i * 2.4, R1 = n < 5 ? .070 : n < 9 ? .080 : .098; L.push([R1 * h * cos(a), R1 * y, R1 * h * sin(a), n < 5 ? .082 : n < 9 ? .066 : .046]); } return L; }, G = { 1: cells(1), 2: cells(2), 4: cells(4), 8: cells(8), 20: cells(20) };
    const r = base({ g, at: { o: no, e: no, u: no, w: no, s: no, b: no, i: no, t: no }, own: { end: () => T0 + 12, draw(t) { const P = r.P, u = max(0, t - T0), d = r.day = 1 + 27.99 * lin(u, 0, 12), sd = P.d, ok = LAB.HUM(P).ok; SPM.U.uT.value = WS.U.uT.value = t; const shed = d < 6 ? 1 - step(d, 1, 5) : ok ? 0 : step(d, 26.6, 28.9), th = d < 5 ? lerp(.9, .18, step(d, 1, 5)) : ok ? lerp(.18, 1, step(d, 5, 16)) : lerp(.18, 1, step(d, 5, 16)) * (1 - .55 * step(d, 26.6, 28.9)); LM.color.setRGB(1, 1, 1); lin0.scale.set(lerp(1.09, 1.0, th), lerp(1.05, 1, th), 1); lin0.position.set(0, lerp(-.02, 0, th), lerp(-.022, .002, th)); lin0.visible = th > .22; for (let i = 0; i < 40; i++) { const v = (rn2(i) + d * .35 * (1 + rn2(i + 4))) % 1; dr.put(i, .05 * (rn2(i + 9) - .5) * (1 + 2 * (1 - v)), lerp(.42, -.16, v), .012, shed > .05 && (d < 5 || d > 26.8) ? .006 + .005 * rn2(i + 2) : 0); } dr.done();
      const rip = step(d, 5, 14), rel = d >= 14; fo.position.set(-.50 - .045, .455 + .055, .045); fo.scale.setScalar(rel ? .35 : .3 + .9 * rip); let e = [fo.position.x, fo.position.y, fo.position.z], tp = 1; const alive = r.alive = rel ? ok ? true : d < 15.2 : true, pd = d - 14; if (rel) { tp = pd < .5 ? 1 : pd < 1.3 ? lerp(1, .72, lin(pd, .5, 1.3)) : ok ? lerp(.72, 0, step(pd, 1.3, 5)) : lerp(.72, .60, lin(pd, 1.3, 2.2)); cv.getPoint(tp, tv); if (pd < .5) { const f = smooth(pd / .5); e = [lerp(e[0], tv.x, f), lerp(e[1], tv.y, f) , lerp(.075, tv.z, f)]; } else e = [tv.x, tv.y, tv.z]; if (ok && pd > 5) { const f = step(pd, 5, 7); e = [lerp(tv.x, -.035, f), lerp(tv.y, .575, f), lerp(tv.z, .045, f)]; } } const fade = !rel ? 0 : ok ? 1 : 1 - step(d, 15.0, 16.4); egg.visible = halo.visible = fade > .03; egg.position.set(...e); egg.scale.setScalar(max(.01, fade)); halo.position.set(...e); halo.scale.setScalar(max(.01, fade) * (1 + .12 * sin(t * 4))); egg.material.color.setHex(!ok && d > 15 ? 0xa08a60 : 0xffe04a);
      const age = sd ? d - sd : -1, sl = sd && age >= 0 ? 1 - step(age, 3.4, 4.6) : 0; r.sp = sl > .3; r.age = age; for (let i = 0; i < NS; i++) { const sp = .55 + .6 * rn2(i), q = clamp(age * sp, 0, 1), sid = i % 2 ? 1 : -1; let x, y, z = .02 + .02 * rn2(i + 3); const wob = .012 * sin(t * 3 + i * 2); if (q < .5) { const f = q * 2; y = lerp(-.14, .52, f); x = wob + (rn2(i + 7) - .5) * lerp(.03, .16, f); t2.set(0, 1, 0); } else { const f = (q - .5) * 2 * (.62 + .24 * rn2(i + 5)); cv.getPoint(clamp(f, 0, .99), tv); const n2 = lin(q, .5, .62), x1 = sid < 0 ? tv.x : -tv.x; x = lerp((rn2(i + 7) - .5) * .16, x1, n2) + wob * .5; y = lerp(.52, tv.y, n2) + .012 * sin(t * 4 + i); z = lerp(z, tv.z, n2); cv.getTangent(clamp(f, 0, .99), t2); if (sid > 0) t2.x *= -1; t2.normalize(); } SPM.set(i, x, y, z, t2, age >= 0 && sl > .02 ? .078 * sl * (i < 40 ? 1 : age < .8 ? 1 : 0) : 0); } SPM.done();
      const pf = ok ? pd - .8 : -1; r.fert = pf > 0; let n = 1; if (pf > 0) n = pf < 1.2 ? 1 : pf < 2 ? 2 : pf < 2.8 ? 4 : pf < 3.6 ? 8 : 20; const bl = pf > 4.6; r.n = bl ? 100 : n; r.st = !rel ? 'ripening' : !fade ? 'gone' : pf < 0 ? 'egg' : bl ? d > 20.5 ? 'implanted' : 'ball' : n === 1 ? 'fertilised' : 'dividing'; const bg = step(pf, 4.6, 5.6); let c = 0, m = 0; const vis = fade > .03 || !rel; if (vis && !bl) (G[n] || []).forEach(([x, y, z, R1]) => { const kk = rel ? fade : .72 + .28 * rip; CE.put(c++, x, y, z, R1 * kk); if (n > 1 || pf < 0) NU.put(m++, x, y, z, R1 * .33 * kk); else { const f = step(pf, .1, .9); NU.put(m++, -.045 * (1 - f), 0, .02, .036 + .010 * f); if (f < .95) NU.put(m++, .045 * (1 - f) + .03 * (1 - f), .02 * (1 - f), .02, .034); } }); if (vis && bl) { for (let i = 0; i < 32; i++) { const y = 1 - 2 * (i + .5) / 32, h = sqrt(1 - y * y), a = i * 2.4, R1 = lerp(.10, .165, bg); CE.put(c++, R1 * h * cos(a), R1 * y, R1 * h * sin(a), .040); NU.put(m++, R1 * h * cos(a), R1 * y, R1 * h * sin(a), .012); } for (let i = 0; i < 8; i++) { const a = i * 2.4, q = .05 * sqrt(i / 8); CE.put(c++, -.07 + q * cos(a), .07 + q * sin(a), .03 * sin(i * 3), .042); NU.put(m++, -.07 + q * cos(a), .07 + q * sin(a), .03 * sin(i * 3), .014); } } while (c < 40) CE.set(c++); while (m < 40) NU.set(m++); CE.done(); NU.done(); wb.rotation.y = .25 * sin(t * .3); cm.color.setHex(!ok && d > 14.9 ? 0xa89a88 : 0xffb890); zon.visible = vis && !(bl && bg > .5); zon.scale.setScalar(.175 * max(.01, rel ? fade : .72 + .28 * rip)); for (let i = 0; i < 90; i++) { const y = 1 - 2 * (i + .5) / 90, h = sqrt(1 - y * y), a = i * 2.4, k = rel && pf > .6 ? 1 - step(pf, .6, 1.4) : 1; CR.put(i, .192 * h * cos(a), .192 * y, .192 * h * sin(a) - .001, vis && (rel ? fade : rip) > .3 && .192 * h * sin(a) < .07 ? .013 * k : 0); } CR.done(); const sw = rel && r.sp && pd > .3 && pf < 1.4; for (let i = 0; i < 26; i++) { const y = 1 - 2 * (i + .5) / 26, h = sqrt(1 - y * y), a = i * 2.4 + 1, v = lin(pd, .3 + .4 * rn2(i), .9 + .5 * rn2(i)), R1 = lerp(.34, .20, v); t2.set(-h * cos(a), -y, -h * sin(a)).normalize(); WS.set(i, R1 * h * cos(a), R1 * y, R1 * h * sin(a), t2, sw && v > .15 ? .10 : 0); } WS.done(); void alive;
      const Wp = (x, y, z) => [WX + x * KW, WY + y * KW, z * KW]; A7(r, X, { o: Wp(-.50, .395, .06), e: fade > .3 && r.st !== 'implanted' ? Wp(e[0], e[1] + .04, e[2]) : no, u: Wp(0, .74, .06), w: d > 9 && !(d > 18 && ok) ? Wp(.10, .45, .06) : no, t: Wp(.46, .80, .05), s: r.sp && age > .3 ? Wp(0, .30, .06) : no, b: vis ? [BX, BY + BR, .28] : no, i: r.st === 'implanted' ? Wp(-.035, .575, .06) : no }); } } }); return r;
  };

  /* ---------- 5 a field of copies and a field of mixed plants ---------- */
  LAB.FIELD = P => { const n = fresh('fd'), cl = P.f === 'clone'; return Array.from({ length: 20 }, (_, i) => { const q = j => rn2(n * 53 + i * 7 + j * 131); return { h: cl ? 1 : .72 + .42 * q(1), k: cl ? 1 : .30 + .75 * q(2), c: cl ? 0 : 1 + floor(q(3) * 9.99), old: cl || q(4) < .55, neu: cl ? false : q(5) < .35, a: rn2(i + 3) * 6 }; }); };
  R.field = (s, X) => {
    const g = group(s, X), x0 = -1.24, x1 = .24, CX = (x0 + x1) / 2, D0 = 1.10, TY = .17; slab(s, g, x1 - x0, .12, D0, CX, .06, 0, 'white'); slab(s, g, x1 - x0 - .04, .03, D0 - .04, CX, .125, 0, 'dark'); slab(s, g, x1 - x0 + .002, .006, .004, CX, .10, D0 / 2 + .001, lamp(s, 0x12b5d6)); const U = { uP: { value: new T.Vector3(-1.1, .42, 0) } }, so = own(s, 'terra'); so.color.setHex(0x6a4428); K.patch(so, 'fung', { u: U, vh: 'varying vec3 vFp;', v: 'vFp=position;', fh: 'varying vec3 vFp;uniform vec3 uP;', r: '{float d0=distance(vFp.xz,uP.xy)+.05*sin(vFp.x*23.+vFp.z*9.)+.04*sin(vFp.z*31.-vFp.x*13.);float q=1.-smoothstep(uP.z-.10,uP.z,d0);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.006,.045),q*.88*step(.001,uP.z));}' }); const sg = new T.PlaneGeometry(x1 - x0 - .05, D0 - .05, 110, 80).rotateX(-PI / 2).translate(CX, 0, 0), p = sg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, .010 * sin(z * 27) + .006 * sin(x * 61 + z * 17) * sin(z * 53)); } sg.computeVertexNormals(); g.add(K.mesh(lit(sg), so, [0, TY - .012, 0]));
    const N = 20, pos = Array.from({ length: N }, (_, i) => [x0 + .17 + (i % 5) * .285 + (floor(i / 5) % 2 ? .05 : -.02), -.40 + floor(i / 5) * .265]), LV = 8, SM = copies(s, g, 'banana', 'stem', N), LF = copies(s, g, 'banana', 'leaf', N * LV), BU = copies(s, g, 'banana', 'bunch', N), RN = many(s, g, lit(new T.TorusGeometry(1, .13, 10, 40).rotateX(PI / 2)), lamp(s, 0xffffff), N), COL = [0xffc21a, 0x35b8ff, 0xff5aa8, 0x4fd66a, 0xb07aff, 0xff8a3a, 0x2fe0c8, 0xe8e04a, 0xff6a6a, 0x7a9aff, 0xd8a0ff].map(h => new T.Color(h)), tc = new T.Color(), wht = new T.Color(1, 1, 1), br = new T.Color(3.4, .42, 1.5), ye = new T.Color(6.5, 1.7, 1.5), bs = new T.Color(.75, .24, .5); [SM, LF, BU].forEach(q => q.L.forEach(l => { for (let i = 0; i < l.o.count; i++) l.o.setColorAt(i, wht); l.o.instanceColor.setUsage(T.DynamicDrawUsage); })); for (let i = 0; i < N; i++) RN.o.setColorAt(i, COL[0]);
    const HX = .46, HZ = .38; plinth(s, g, HX, HZ, .24, .12); const ban = K.part('banana', 'fruit'); ban.scale.setScalar(.40); g.add(ban); const sds = many(s, g, sph(1, 12, 9), plain(s, 0x1c1612), 16, true); const A = new T.Matrix4();
    const r = base({ g, at: { p: no, f: no, b: no, s: no, r: no }, own: { init(P) { r.F = LAB.FIELD(P); }, end: () => T0 + 10, draw(t) { const P = r.P, u = max(0, t - T0), F = r.F, sick = P.d !== 'no', rad = sick ? 1.9 * smooth(lin(u, 3.2, 8.2)) : 0; r.u = u; r.ph = u <= 0 ? -1 : u < 3 ? 0 : u < 8.2 ? sick ? 1 : 0 : 2; U.uP.value.set(-1.12, .42, rad); let alive = 0, ha = 0, far1 = no; F.forEach((o, i) => { const [x, z] = pos[i], dd = hypot(x + 1.12, z - .42), res = !sick || (P.d === 'old' ? o.old : o.neu); let hit = 9; if (!res) { hit = 0; for (let v = 0; v <= 40; v++) if (1.9 * smooth(v / 40) >= dd) { hit = 3.2 + 5 * v / 40; break; } } const w = res ? 0 : clamp((u - hit) / 1.5, 0, 1), gr = step(u, .1 + .3 * rn2(i), 2.8), H = .36 * o.h * lerp(.35, 1, gr) * (1 - .25 * step(w, .6, 1)); if (w < .5) { alive++; } if (w > .9 && z > 0 && far1 === no) far1 = [x, TY + .22, z]; const sw = .03 * sin(t * 1.2 + i); SM.set(i, mat(x, TY, z, 0, o.a, 0, .36 * lerp(.6, 1, gr), H, .36 * lerp(.6, 1, gr))); tc.copy(wht).lerp(bs, w); SM.L.forEach(l => l.o.setColorAt(i, tc)); for (let j = 0; j < LV; j++) { const a = j * 2.4 + o.a, up = lerp(.95, .15, j / LV) + sw, dr = lerp(up, -.85 - .5 * rn2(i * 9 + j), smooth(clamp(w * 1.5 - .06 * (LV - j), 0, 1))), L = .30 * o.h * lerp(.4, 1, gr) * (1 - .05 * (j % 3)); A.copy(mat(x, TY + H * .97, z, 0, a, 0, 1)).multiply(mat(0, 0, 0, .5 * w * (rn2(j + i * 5) - .5), 0, dr, L, L, L * (1 - .55 * w))); LF.set(i * LV + j, A); tc.copy(wht).lerp(ye, clamp(w * 2.2 - .5 * (1 - j / LV), 0, 1)).lerp(br, step(w, .55, 1)); LF.L.forEach(l => l.o.setColorAt(i * LV + j, tc)); } const b = step(u, 5.2, 7.6) * (1 - step(w, .1, .5)) * o.k; if (w < .5) ha += o.k; BU.set(i, b > .03 ? mat(x, TY + H * .95, z, 0, -PI / 2 + (rn2(i + 5) - .5), 0, .40 * b) : null); RN.o.setColorAt(i, COL[o.c]); RN.put(i, x, TY + .008, z, .062); }); [SM, LF, BU].forEach(q => { q.done(); q.L.forEach(l => { l.o.instanceColor.needsUpdate = true; }); }); RN.done(); RN.o.instanceColor.needsUpdate = true; r.alive = alive; r.ha = ha / 20 * 100;
      const cl = P.f === 'clone', bk = cl ? .40 : .27; ban.scale.setScalar(bk); ban.position.set(HX, .12 + (cl ? .13 : .10) + .008 * sin(t), HZ); ban.rotation.set(.25, .35 + .3 * sin(t * .4), .05); for (let i = 0; i < 16; i++) { const a = i * 2.4, q = .15 * sqrt((i + .5) / 16); sds.put(i, HX + q * cos(a) * 1.1, .133, HZ + .02 + q * sin(a) * .8 + .03, cl ? 0 : .013); } sds.done(); A7(r, X, { p: far1 === no ? [pos[17][0], TY + .66, pos[17][1]] : no, f: rad > .25 && u < 7.6 ? [-1.12 + rad * .55, TY + .01, .50] : no, b: [HX, .40, HZ], s: no, r: u < 3 ? [pos[18][0] + .06, TY, pos[18][1]] : no, d: no }); r.at.s = far1 !== no ? [X + far1[0], far1[1], far1[2]] : no; } } }); return r;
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
  const E1 = T0 + 10, FD = { 8: '8 a day', 2: '2 a day', 0: 'none' };
  LAB.tabs.push({
    nav: 'Budding', title: 'Can an animal grow its own offspring?', startLabel: 'Start 10 days', again: 'Start again', hold: 2, table: true, tableTitle: 'Your hydras',
    explain: 'The idea: in asexual reproduction one single parent is enough. The hydra is a small animal in ponds. A bump grows on its side, gets arms and a mouth, and then lets go. The young one is an exact copy of its parent.',
    params: [{ key: 'f', type: 'choice', label: 'Shrimps to eat', def: 8, options: [8, 2, 0].map(v => opt(v, FD[v])) }, { key: 'w', type: 'choice', label: 'Start with', def: 'whole', options: [opt('whole', 'One hydra'), opt('cut', 'One hydra, cut in two')] }, time('Move through time', E1, () => 'day ' + F(LAB.app.sim.day(), 1))],
    reads: [{ k: 'd', label: 'Day', c: 'cyan' }, { k: 'n', label: 'Hydras now', c: 'amber' }, { k: 'b', label: 'Buds growing', c: 'net' }, { k: 'p', label: 'Parents needed', c: 'teal' }],
    steps: ['Watch the side of the hydra. What grows there first: the arms or the body?', 'Give 8 shrimps, then 2. How does the food change the number?', 'Give no food. What happens to the hydra?', 'Cut it in two. What does each piece have to grow again?', 'Is there any male or female in this tank?'],
    remember: ['Asexual reproduction: one parent, no egg and no sperm cells. The offspring are copies of the parent (clones).', 'Budding, dividing and growing from pieces are all asexual.', 'Food gives the material for new cells. A well-fed group doubles again and again.'],
    auto: [{ set: { f: 8, w: 'whole' }, say: 'With plenty of food one hydra becomes eight.' }, { set: { f: 2, w: 'whole' }, say: 'With little food there are fewer buds.' }, { set: { f: 8, w: 'cut' }, say: 'Even two halves become whole animals again.' }],
    note: 'Doubling times are measured for hydra tissue: about 2.6 days with 8 shrimps a day and 4.2 days with 2; hungry animals shrink. Here each hydra keeps exactly to this time. Healing after the cut takes about 3 days (typical value). Real hydras are about 1 cm long, and in autumn many kinds also make eggs and sperm.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.hydra(s, 0), mon = s.display(...D), got = {}, cut = () => s.P.w === 'cut';
      Object.assign(s, std(s, got, () => E1), VIEW, { day: () => r.day || 0, targets: () => [r.g], after() { if (manual()) { const k = s.P.f + s.P.w; delete got[k]; got[k] = [cut() ? 'cut' : 'whole', FD[s.P.f], String(r.n)]; } },
        sync() { r.draw(s.t); const d = Math.floor(r.day * 6), L = []; for (let i = 0; i <= d; i++) { const q = i / 6; L.push([i / 60, i ? cut() && q < .5 ? 1 : r.L.filter(o => o.b <= q).length : 1]); } L.push([r.day / 10, r.n]); plot(mon, [s.P.f, s.P.w, d, r.n].join(), { title: 'Number of hydras', min: 0, max: 8, ticks: [0, 2, 4, 6, 8], unit: '10 days', lines: [[L, '#ffc93c']], foot: `DAY ${Math.floor(r.day)}: ${r.n} ${r.n === 1 ? 'HYDRA' : 'HYDRAS'}` }); },
        read() { const d = r.day; return { r: { d: F(d, 1), n: String(r.n), b: String(r.bud), p: 'one' }, table: { head: ['Start', 'Shrimps', { t: 'After 10 days', c: 'amber' }], rows: LAST(got, 5, ['–', '–', '–']) }, verdict: d <= 0 ? ['equation', 'One hydra in a pond tank', 'It holds on with its foot and catches food with its arms.'] : s.done ? [eq(s), r.n === 1 ? 'Still one hydra, and it is smaller' : `1 hydra became ${r.n}`, s.P.f === 0 ? 'Without food there is no material for buds. The animal uses up its own body.' : 'No partner was needed. All of them carry the same plan.'] : cut() && d < .5 ? ['equation', 'The light blade cuts it in two', 'A hydra can survive this.'] : cut() && d < 3 ? ['equation', 'Both pieces heal', 'The upper part grows a new foot, the lower part grows new arms and a mouth.'] : r.bud ? ['equation', `${r.bud} ${r.bud === 1 ? 'bud is' : 'buds are'} growing`, 'First the body grows, then the arms. At the end the bud lets go.'] : ['equation', s.P.f ? 'The hydra eats and grows' : 'The hydra is hungry', s.P.f ? 'Soon there is enough material for a bud.' : 'It gets thinner and makes no buds.'] }; },
        labels: [{ cls: 'gold', pr: 7, text: 'Hydra', at: vec(() => r.at.a), lift: -20 }, { cls: 'net', pr: 9, text: 'Bud', at: vec(() => r.at.b), lift: 18 }, { cls: 'teal', pr: 6, text: 'Arms', at: vec(() => r.at.t), lift: 14 }, { cls: 'cyan', pr: 9, text: 'Light blade', at: vec(() => r.at.c), lift: 40 }, { cls: 'net', pr: 8, text: 'Lower and upper piece heal', at: vec(() => r.at.d), lift: 26 }, { cls: 'gold', pr: 8, text: () => r.n + ' copies of one animal', at: vec(() => r.at.n), lift: 4 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 2 ---------- */
  const E2 = T0 + 9.6, PS2 = ru => ru ? [['One plant is enough', ''], ['Runners take root', ''], ['The young plants flower', ''], ['Compare the berries', '']] : [['A bee brings pollen', ''], ['Seeds become plants', ''], ['The young plants flower', ''], ['Compare the berries', '']], FN = { white: 'white strawberry', dark: 'dark, long strawberry' };
  LAB.tabs.push({
    nav: 'Two ways', title: 'Copy yourself or mix with a partner?', startLabel: 'Grow new plants', again: 'Grow again', hold: 2.4, table: true, tableTitle: 'Your young plants',
    explain: 'The idea: a strawberry plant can do both. Its runners make new plants without a partner: exact copies. Its seeds need pollen, so two parents are mixed. Grow both kinds and compare the big berries in front.',
    params: [{ key: 'w', type: 'choice', label: 'New plants from', def: 'run', options: [opt('run', 'Runners'), opt('seed', 'Seeds')] }, { key: 'f', type: 'choice', label: 'Pollen comes from a', def: 'white', options: [opt('white', 'White strawberry'), opt('dark', 'Dark, long one')] }, time('Move through the year', E2, () => 'step ' + (max(0, LAB.app.sim.ph()) + 1))],
    reads: [{ k: 'w', label: 'Way', c: 'cyan' }, { k: 'p', label: 'Parents', c: 'teal' }, { k: 'x', label: 'New plants', c: 'net' }, { k: 'v', label: 'Different berries', c: 'amber' }],
    steps: ['Grow plants from runners. Compare their berries with the mother berry on the left.', 'Now use seeds. What is different? Run it again: do you get the same berries?', 'Change the partner. Which features come from the father?', 'You have one plant with perfect berries and want 100 like it. Which way do you choose?', 'You want to find a completely new kind of berry. Which way do you choose?'],
    remember: ['Asexual: one parent, all offspring are alike. Sexual: two parents, every offspring is a new mix.', 'New plants from runners, bulbs, cuttings or tubers are called vegetative reproduction.', 'Farmers use runners to copy the best plant and seeds to find new kinds.'],
    auto: [{ set: { w: 'run' }, say: 'Runners: four copies of the mother plant.' }, { set: { w: 'seed', f: 'white' }, say: 'Seeds: every young plant is a new mix.' }, { set: { w: 'seed', f: 'dark' }, say: 'Another father, another mix.' }],
    note: 'Simplified: the features colour, shape and size are inherited independently, each like the mother, like the father or in between, by chance. In real strawberries many genes act on each of them, and a flower can also use its own pollen. New plants from runners root in a few weeks; from seeds it takes months. The little "seeds" on a strawberry are its real fruits, with one seed inside each.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.straw(s, 0), mon = s.display(...D), got = {}, ru = () => s.P.w === 'run', word = (o, i) => { const v = o.a[i], w = s.P.f === 'white'; return i === 0 ? v === 0 ? 'red' : w ? v === 1 ? 'white' : 'pink' : v === 1 ? 'dark' : 'deep red' : i === 1 ? v === 0 ? 'heart' : w ? v === 1 ? 'round' : 'rounder' : v === 1 ? 'long' : 'longer' : v === 0 ? 'large' : v === 1 ? 'small' : 'medium'; };
      Object.assign(s, std(s, got, () => E2), VIEW, { ph: () => r.ph || 0, targets: () => [r.g], after() { if (manual()) { const k = s.P.w + (ru() ? '' : s.P.f); delete got[k]; got[k] = [ru() ? 'runners' : 'seeds', ru() ? '1' : '2', ru() ? 'none' : 'all 4']; } },
        sync() { r.draw(s.t); const e = r.u > 8.4, P = PS2(ru()); if (!e) story(mon, [s.P.w, r.ph].join(), ru() ? 'Without a partner' : 'With a partner', P, r.ph, ru() ? 'ONE PARENT' : 'TWO PARENTS'); else LAB.board(mon, 'e' + s.P.w + s.P.f + r.B.map(o => o.a.join()).join(), { title: 'The berries', rows: [['Mother', 'red, heart, large', C.E, true], ...r.B.map((o, i) => ['Young plant ' + (i + 1), [0, 1, 2].map(j => word(o, j)).join(', '), ru() ? C.P : ['#ff9ac8', '#8fd0ff', '#ffd27a', '#a8f0b8'][i]])], foot: ru() ? 'FOUR COPIES' : 'FOUR DIFFERENT PLANTS' }); },
        read() { const e = r.u > 8.4, p = r.ph; return { r: { w: ru() ? 'asexual' : 'sexual', p: ru() ? 'one' : 'two', x: r.u > 4.5 ? '4' : '0', v: e ? ru() ? 'none' : 'all 4' : '?' }, table: { head: ['From', 'Parents', { t: 'Different', c: 'amber' }], rows: LAST(got, 3, ['–', '–', '–']) }, verdict: p < 0 ? ['equation', 'A strawberry plant with red berries', ru() ? 'It is about to send out runners.' : `A bee brings pollen from a ${FN[s.P.f]}.`] : s.done ? [eq(s), ru() ? 'All four are like the mother' : 'All four are different', ru() ? 'The runners are part of the mother plant. So the plan is the same.' : 'Every seed got its own mix of both parents. The next run gives other mixes.'] : ['equation', PS2(ru())[p][0], (ru() ? ['Long thin stems creep over the soil.', 'Where a runner touches the soil, roots and leaves grow. Later the runner dries up.', 'They have the same leaves and flowers as the mother.', 'Look at colour, shape and size.'] : ['Pollen brings the plan of the father to the egg cells in the flower.', 'In each seed one sperm cell and one egg cell have joined.', 'Now each plant shows its own features.', 'Look at colour, shape and size.'])[p]] }; },
        labels: [{ cls: 'gold', pr: 7, text: 'Mother plant', at: vec(() => r.at.m), lift: 10 }, { cls: 'net', pr: 8, text: 'Runner', at: vec(() => r.at.r), lift: -26 }, { cls: 'net', pr: 8, text: 'Seeds', at: vec(() => r.at.s), lift: 24 }, { cls: 'teal', pr: 6, text: 'Young plants', at: vec(() => r.at.d), lift: 16 }, { cls: 'cyan', pr: 9, text: 'Bee with pollen', at: vec(() => r.at.b), lift: 16 }, { cls: 'gold', pr: 5, text: 'Mother berry', at: vec(() => r.at.f), lift: -92 }, { cls: 'gold', pr: 9, text: () => ru() ? 'Four copies' : 'Four new mixes', at: vec(() => r.at.o), lift: 4 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  const E3 = P => T0 + (LAB.APP(P).ok ? 11 : 8.2), PN = { other: 'another variety', same: 'the same tree', none: 'nowhere' };
  LAB.tabs.push({
    nav: 'Blossom to apple', title: 'What must happen before there is an apple?', startLabel: 'Open the blossom', again: 'Try again', hold: 2, table: true, tableTitle: 'Your blossoms',
    explain: 'The idea: flowers are for sexual reproduction. Bees bring pollen to the sticky tip. From each grain a tube grows down to an egg cell. Only when both join does a seed form, and only then does the flower become an apple.',
    params: [{ key: 'p', type: 'choice', label: 'Pollen from', def: 'other', options: [opt('other', 'Another variety'), opt('same', 'The same tree'), opt('none', 'No bee can get in')] }, { key: 'c', type: 'choice', label: 'Weather', def: 15, options: [opt(15, 'Mild, 15 °C'), opt(5, 'Cold, 5 °C')] }, time('Move through time', T0 + 11, () => LAB.app.sim.clk())],
    reads: [{ k: 'd', label: 'Time', c: 'cyan' }, { k: 'f', label: 'Way of the pollen tube', c: 'amber' }, { k: 'e', label: 'Egg cells', c: 'net' }, { k: 'a', label: 'Apple', c: 'teal' }],
    steps: ['Follow the orange tubes. Where do they start and where do they end?', 'Which part of the flower becomes the apple? Which part becomes the seeds?', 'Use pollen from the same tree. Where do the tubes stop?', 'Choose cold weather. Why is there no apple although the bee came?', 'Why do farmers plant different apple varieties side by side and put beehives there?'],
    remember: ['Pollination: pollen gets to the tip of the flower. Fertilisation: a sperm cell from the pollen joins the egg cell.', 'After that each ovule becomes a seed, and the parts around them become the fruit.', 'Many plants refuse their own pollen. So two different parents are mixed.'],
    auto: [{ set: { p: 'other', c: 15 }, say: 'Pollen of another variety: an apple with seeds.' }, { set: { p: 'same', c: 15 }, say: 'The flower refuses its own pollen.' }, { set: { p: 'other', c: 5 }, say: 'Too cold: the tube is too slow.' }],
    note: 'The blossom is cut open and enlarged; petals in front are kept. Growth of the tubes per day after the Penn State table: 8 % of the way at 5 °C and 50 % at 15 °C. The egg cells stay fresh for only a few days, here 4. An apple needs about 5 months. In nature the ripe fruit hangs down. All apple varieties need pollen of another variety for a good harvest; a few accept some of their own.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.apple(s, 0), mon = s.display(...D), got = {}, ok = () => LAB.APP(s.P).ok, E = () => E3(s.P), PS = () => [['Pollination', s.P.p === 'none' ? 'no' : r.u > 2.1 ? 'done' : ''], ['The tube grows', r.u > 2.3 ? F(100 * (r.f || 0), 0) + ' %' : ''], ['Egg and sperm cell join', r.u > 5.8 ? ok() ? 'done' : 'no' : ''], ['A fruit grows', r.gr > .95 ? 'done' : r.u > 7.8 && !ok() ? 'no' : '']];
      const why = () => s.P.p === 'none' ? 'No pollen, no seeds. The net kept the bees out.' : s.P.p === 'same' ? 'The flower recognises its own pollen and stops the tubes.' : 'The tubes grew only 8 % of the way each day. The egg cells did not live long enough.', clk = () => r.u < 5.2 ? 'day ' + F(r.day || 0, 1) : ok() ? r.u < 7 ? 'after a week' : 'month ' + F(1 + 4 * r.gr, 0) : 'after a week';
      Object.assign(s, std(s, got, E), VIEW, { clk, targets: () => [r.g], after() { if (manual()) { const k = s.P.p + s.P.c; delete got[k]; got[k] = [{ other: 'other', same: 'same tree', none: 'none' }[s.P.p], s.P.c + ' °C', ok() ? 'yes' : 'no']; } },
        sync() { s.tmax = E(); r.draw(s.t); const p = PS(); LAB.board(mon, p.join() + r.ph + s.P.p, { title: 'From blossom to apple', rows: p.map(([a, v], i) => [(i + 1) + '  ' + a, v, v === 'no' ? C.H : i === r.ph ? C.E : C.P, i === r.ph]), foot: r.gr > .95 ? 'AN APPLE WITH SEEDS' : r.u > 7.6 && !ok() ? 'NO APPLE' : 'POLLEN FROM: ' + PN[s.P.p].toUpperCase(), px: 40, big: 40 }); },
        read() { return { r: { d: clk(), f: F(100 * (r.f || 0), 0) + ' %', e: ok() ? r.u > 5.8 ? 'fertilised' : 'waiting' : r.u > 6 ? 'dead' : 'waiting', a: r.gr > .95 ? 'ripe' : r.gr > .02 ? 'growing' : r.u > 7.6 ? 'none' : '?' }, table: { head: ['Pollen', 'Weather', { t: 'Apple', c: 'amber' }], rows: LAST(got, 5, ['–', '–', '–']) }, verdict: r.ph < 0 ? ['equation', 'An apple blossom has opened', 'Its lower part is cut open. You see the ovules with the egg cells.'] : s.done ? [eq(s), ok() ? 'A ripe apple with seeds' : 'No apple', ok() ? 'Each seed is a new mix of both parent trees.' : why()] : ['equation', [s.P.p === 'none' ? 'The bee cannot get in' : 'The bee brings pollen', s.P.p === 'none' ? 'The tip stays empty' : r.f > .98 ? 'The tube has arrived' : 'Pollen tubes grow', ok() ? 'Sperm cell and egg cell join' : 'The egg cells die', ok() ? 'The apple grows' : 'The blossom falls apart'][r.ph], [s.P.p === 'none' ? 'A fine net surrounds the blossom.' : 'Grains stick to the wet tip.', s.P.p === 'same' ? 'They come from the same tree. The flower blocks them.' : s.P.p === 'none' ? 'Nothing can grow.' : s.P.c === 5 ? 'In the cold they hardly move.' : 'Each tube carries sperm cells to an ovule.', ok() ? 'Look into the round window: blue is from the father, pink from the mother.' : why(), ok() ? 'The ovules become seeds. The part around them becomes juicy.' : 'The tree saves its energy for other flowers.'][r.ph]] }; },
        labels: [{ cls: 'net', pr: 5, text: 'Petal', at: vec(() => r.at.p), lift: 20 }, { cls: 'cyan', pr: 8, text: 'Sticky tip', at: vec(() => r.at.s), lift: 22 }, { cls: 'gold', pr: 9, text: () => s.P.p === 'same' ? 'Blocked pollen tubes' : 'Pollen tubes', at: vec(() => r.at.t), lift: -90 }, { cls: 'teal', pr: 7, text: 'Ovules', at: vec(() => r.at.o), lift: -40 }, { cls: 'gold', pr: 8, text: () => s.P.p === 'none' ? 'Bee outside the net' : 'Bee with pollen', at: vec(() => r.at.b), lift: 22 }, { cls: 'cyan', pr: 7, text: () => r.gr > .5 ? 'A seed, enlarged' : 'One ovule, enlarged', at: vec(() => r.at.w), lift: 8 }, { cls: 'gold', pr: 9, text: 'Apple', at: vec(() => r.at.a), lift: 14 }, { cls: 'teal', pr: 9, text: 'Seeds', at: vec(() => r.at.c), lift: -60 }, { cls: 'gold', pr: 9, text: 'No seeds, no apple', at: vec(() => r.at.x), lift: 60 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 4 ---------- */
  const E4 = T0 + 12, SDN = { 7: 'day 7', 12: 'day 12', 17: 'day 17', 0: 'none' };
  LAB.tabs.push({
    nav: 'A human begins', title: 'How does a human life begin?', startLabel: 'Start the 28 days', again: 'Start again', hold: 2, table: true, tableTitle: 'Your cycles',
    explain: 'The idea: humans reproduce sexually. About every four weeks one egg cell ripens in an ovary of a woman. A sperm cell of a man must meet it within about one day. You see the womb, the tubes and the ovaries, opened from the front.',
    params: [{ key: 'd', type: 'choice', label: 'Sperm cells arrive on', def: 12, options: [opt(7, 'Day 7'), opt(12, 'Day 12'), opt(17, 'Day 17'), opt(0, 'Not at all')] }, time('Move through the days', E4, () => 'day ' + F(Math.floor(LAB.app.sim.day()), 0))],
    reads: [{ k: 'd', label: 'Day', c: 'cyan' }, { k: 'e', label: 'Egg cell', c: 'amber' }, { k: 's', label: 'Living sperm', c: 'teal' }, { k: 'c', label: 'Cells', c: 'net' }],
    steps: ['Start with day 12. Where do egg cell and sperm cells meet: in the ovary, the tube or the womb?', 'Watch the round window. How does one cell become many?', 'Try day 7 and day 17. Why do they not meet?', 'What happens to the lining of the womb if no egg cell was fertilised?', 'How many chromosomes come from the mother and how many from the father? Together there are 46.'],
    remember: ['Fertilisation: one sperm cell and one egg cell join in the tube. The new cell is called a zygote.', 'The zygote divides on its way and settles in the lining of the womb after about a week. This is the start of pregnancy, which lasts about 9 months.', 'Without fertilisation the lining leaves the body. This is the period, and it is healthy and normal.'],
    auto: [{ set: { d: 12 }, say: 'Sperm cells wait in the tube when the egg cell comes.' }, { set: { d: 7 }, say: 'Too early: the sperm cells are dead before day 14.' }, { set: { d: 17 }, say: 'Too late: the egg cell lives only about a day.' }],
    note: 'A cycle of 28 days with the egg cell released on day 14. In real life cycles are often shorter or longer and change from month to month, so these days cannot be used to plan or avoid a pregnancy. Egg cell: 12 to 24 hours, sperm cells: a few days, up to about 5. Cells are drawn enormously enlarged; an egg cell is about 0.1 mm wide. Only one of many ways of the sperm cells is shown.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.human(s, 0), mon = s.display(...D), got = {}, ok = () => s.P.d === 12, dd = () => Math.floor((r.day || 1) + 1e-6), ST = { ripening: 'ripens', egg: 'on its way', fertilised: 'fertilised', dividing: 'divides', ball: 'hollow ball', implanted: 'settled', gone: 'dissolved' };
      Object.assign(s, std(s, got, () => E4), VIEW, { day: () => r.day || 1, targets: () => [r.g], after() { if (manual()) { delete got[s.P.d]; got[s.P.d] = [SDN[s.P.d], ok() ? 'yes' : 'no', ok() ? 'pregnancy' : 'period']; } },
        sync() { r.draw(s.t); const d = r.day; mon.set([s.P.d, Math.floor(d * 4), r.st].join(), (g, W, H) => { LAB.txt(g, 'Day ' + dd() + ' of 28', 48, 52, 46, C.T, 760, 'left'); const x0 = 48, w = (W - 96) / 14; for (let i = 0; i < 28; i++) { const x = x0 + (i % 14) * w, y = 100 + Math.floor(i / 14) * 150, n = i + 1, per = n <= 5, ovu = n === 14; g.fillStyle = n === dd() ? '#ffc24a' : per ? '#6a2030' : ovu ? '#1d6a86' : '#0d2434'; g.fillRect(x + 3, y, w - 6, 118); LAB.txt(g, String(n), x + w / 2, y + 40, 34, n === dd() ? '#071521' : C.T, 760); if (n === s.P.d) LAB.txt(g, '●', x + w / 2, y + 86, 34, n === dd() ? '#071521' : '#8fd0ff', 800); if (ovu) LAB.txt(g, '○', x + w / 2, y + 86, 38, n === dd() ? '#071521' : '#ffe04a', 800); } LAB.txt(g, 'red: period   ○ egg cell   ● sperm cells', W / 2, 424, 34, C.M, 650); LAB.txt(g, r.st === 'ripening' ? 'AN EGG CELL RIPENS' : r.st === 'gone' ? dd() > 26 ? 'THE LINING IS SHED' : 'THE EGG CELL IS GONE' : r.fert ? r.st === 'implanted' ? 'SETTLED IN THE WOMB' : r.n > 20 ? 'ABOUT 100 CELLS' : r.n === 1 ? 'FERTILISED' : r.n + ' CELLS' : 'THE EGG CELL TRAVELS', W / 2, 500, 50, C.E, 800); }); },
        read() { const d = r.day, sp = s.P.d && r.age >= 0 ? r.sp ? 'yes' : 'no more' : s.P.d ? 'not yet' : 'none'; return { r: { d: String(dd()), e: ST[r.st], s: sp, c: r.fert ? r.n > 20 ? 'about 100' : String(r.n) : r.st === 'gone' ? '–' : '1' }, table: { head: ['Sperm', 'Met?', { t: 'Then', c: 'amber' }], rows: LAST(got, 4, ['–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'Day 1: a new cycle starts', 'The old lining of the womb leaves the body. An egg cell starts to ripen.'] : s.done ? [eq(s), ok() ? 'A new human life has begun' : 'No fertilisation this time', ok() ? 'The tiny ball of cells is settled in the lining. The next period does not come.' : s.P.d === 7 ? 'The sperm cells were dead before the egg cell came. A new cycle starts.' : s.P.d === 17 ? 'The egg cell was already gone. A new cycle starts.' : 'The egg cell met no sperm cell. A new cycle starts.'] : d < 14 ? ['equation', d < 5 ? 'The lining is shed' : r.sp ? 'Sperm cells swim through the womb' : 'An egg cell ripens', d < 5 ? 'This takes about 3 to 7 days.' : r.sp ? 'Of millions only a few hundred reach the tube.' : 'The lining of the womb becomes thick and rich in blood again.'] : r.st === 'gone' ? ['equation', d > 26.6 ? 'The lining is shed' : 'The egg cell has dissolved', d > 26.6 ? 'It is not needed this time.' : 'It lives only 12 to 24 hours.'] : r.fert ? ['equation', r.st === 'implanted' ? 'Settled in the lining' : r.st === 'ball' ? 'A hollow ball of cells' : r.n === 1 ? 'Egg and sperm cell have joined' : r.n + ' cells', r.st === 'implanted' ? 'Here it gets food and oxygen from the mother.' : r.st === 'ball' ? 'It reaches the womb after about 5 days.' : r.n === 1 ? '23 + 23 chromosomes make 46.' : 'It divides on its way through the tube and does not grow yet.'] : ['equation', 'The egg cell leaves the ovary', 'The fringes of the tube catch it.'] }; },
        labels: [{ cls: 'teal', pr: 6, text: 'Ovary', at: vec(() => r.at.o), lift: -30 }, { cls: 'gold', pr: 9, text: () => r.fert ? 'The new cells' : 'Egg cell', at: vec(() => r.at.e), lift: 30 }, { cls: 'net', pr: 5, text: 'Womb', at: vec(() => r.at.u), lift: 20 }, { cls: 'teal', pr: 4, text: 'Lining', at: vec(() => r.at.w), lift: -14 }, { cls: 'net', pr: 6, text: 'Tube', at: vec(() => r.at.t), lift: 20 }, { cls: 'cyan', pr: 8, text: 'Sperm cells', at: vec(() => r.at.s), lift: -24 }, { cls: 'cyan', pr: 7, text: () => r.fert ? 'The new cells, enlarged' : 'Egg cell, enlarged', at: vec(() => r.at.b), lift: 6 }, { cls: 'gold', pr: 9, text: 'Settled here', at: vec(() => r.at.i), lift: 30 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  const E5 = T0 + 10, DN = { no: 'no disease', old: 'disease type 1', neu: 'disease type 2' };
  LAB.tabs.push({
    nav: 'Copies at risk', title: 'Why can a field of copies die at once?', startLabel: 'Grow the bananas', again: 'Plant again', hold: 2.4, table: true, tableTitle: 'Your fields',
    explain: 'The idea: both ways have advantages. The bananas in shops have no seeds. Farmers plant shoots, so all plants are copies of one plant. That gives equal fruits. But what happens when a new disease comes? The coloured rings show which plants have the same plan.',
    params: [{ key: 'f', type: 'choice', label: 'The field was planted with', def: 'clone', options: [opt('clone', 'Shoots of one plant'), opt('mix', 'Seeds of two parents')] }, { key: 'd', type: 'choice', label: 'A fungus in the soil', def: 'neu', options: [opt('no', 'None'), opt('old', 'Type 1'), opt('neu', 'Type 2, new')] }, time('Move through time', E5, () => { const u = LAB.app.sim.u(); return u < 3 ? 'growing' : u < 8.2 ? 'season' : 'harvest'; })],
    reads: [{ k: 'k', label: 'Different plans', c: 'cyan' }, { k: 'a', label: 'Healthy plants', c: 'teal' }, { k: 'h', label: 'Harvest', c: 'amber' }, { k: 'q', label: 'Fruits', c: 'net' }],
    steps: ['Plant copies without any disease. Look at plants and fruits. What does a farmer like about them?', 'Let type 1 come. Then let type 2 come. What is different for the copies?', 'Do the same with plants from seeds. Run it more than once.', 'Which plants would you use to breed a new banana, and why?', 'When is asexual reproduction better, and when is sexual reproduction better?'],
    remember: ['Asexual: fast, no partner needed, proven plan. But what kills one can kill all.', 'Sexual: slower, needs a partner. But every offspring is different, so some may survive.', 'Many living beings use both: copies in good times, new mixes for hard times.'],
    auto: [{ set: { f: 'clone', d: 'old' }, say: 'These copies can resist type 1, all of them.' }, { set: { f: 'clone', d: 'neu' }, say: 'Against type 2 none of them can resist.' }, { set: { f: 'mix', d: 'neu' }, say: 'In a mixed field some plants survive.' }],
    note: 'Based on Panama disease: a soil fungus wiped out the plantations of the Gros Michel banana in the 1950s. Its successor Cavendish resists that form but not the newer TR4 (American Society for Microbiology). In the mixed field each plant resists by chance: about half of them type 1, about a third type 2. These shares and the harvest are assumptions. Wild bananas are full of hard seeds. Plants are not to scale with the enlarged fruit.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.field(s, 0), mon = s.display(...D), got = {}, cl = () => s.P.f === 'clone', kn = () => cl() ? 1 : new Set(r.F.map(o => [o.old, o.neu, o.c, o.h].join())).size;
      Object.assign(s, std(s, got, () => E5), VIEW, { u: () => r.u || 0, targets: () => [r.g], after() { if (manual()) { const k = s.P.f + s.P.d; delete got[k]; got[k] = [cl() ? 'copies' : 'mixed', { no: 'none', old: 'type 1', neu: 'type 2' }[s.P.d], r.alive + ' of 20']; } },
        sync() { r.draw(s.t); const e = r.u > 8; LAB.board(mon, [s.P.f, s.P.d, r.alive, e, Math.round(r.ha)].join(), { title: cl() ? 'A field of copies' : 'A mixed field', rows: [['Disease', { no: 'none', old: 'type 1', neu: 'type 2, new' }[s.P.d], C.T], ['Healthy plants', r.alive + ' of 20', r.alive > 14 ? OK : r.alive ? C.E : C.H, true], ['Harvest', e ? F(r.ha, 0) + ' %' : '?', C.P]], foot: !e ? 'WHO CAN RESIST?' : r.alive === 20 ? 'ALL PLANTS ARE HEALTHY' : r.alive ? 'SOME SURVIVE' : 'EVERYTHING IS LOST', px: 40, big: 48 }); },
        read() { const e = s.done; return { r: { k: String(kn()), a: r.alive + ' of 20', h: r.u > 8 ? F(r.ha, 0) + ' %' : '?', q: cl() ? 'equal, no seeds' : 'mixed, with seeds' }, table: { head: ['Field', 'Fungus', { t: 'Healthy', c: 'amber' }], rows: LAST(got, 6, ['–', '–', '–']) }, verdict: r.ph < 0 ? ['equation', '20 young banana plants', cl() ? 'All rings have the same colour: one plan, 20 times.' : 'Many colours: every plant has its own plan.'] : e ? [eq(s), r.alive === 20 ? cl() ? 'A perfect harvest of equal bananas' : 'All plants are healthy' : r.alive ? `${r.alive} plants survived` : 'All 20 plants are dead', cl() ? s.P.d === 'neu' ? 'They all had the same weak point.' : s.P.d === 'old' ? 'This plan can resist type 1, so all copies can.' : 'As long as nothing changes, copies are a success.' : s.P.d === 'no' ? 'But the fruits are uneven and full of seeds.' : 'By chance they had the right mix. Their offspring can fill the field again.'] : r.ph === 0 ? ['equation', 'The plants grow', cl() ? 'All of them grow equally fast.' : 'Some are tall, some are small.'] : ['equation', 'The fungus spreads through the soil', 'It enters through the roots and blocks the water pipes. The leaves turn yellow and hang down.'] }; },
        labels: [{ cls: 'teal', pr: 5, text: 'Banana plant', at: vec(() => r.at.p), lift: 10 }, { cls: 'net', pr: 8, text: 'Fungus in the soil', at: vec(() => r.at.f), lift: -28 }, { cls: 'gold', pr: 7, text: () => cl() ? 'Fruit without seeds' : 'Small fruit, many seeds', at: vec(() => r.at.b), lift: 14 }, { cls: 'net', pr: 9, text: 'Dead plant', at: vec(() => r.at.s), lift: 40 }, { cls: 'cyan', pr: 6, text: () => cl() ? 'Same colour: same plan' : 'Each colour: another plan', at: vec(() => r.at.r), lift: -30 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 challenge ---------- */
  const ABC = ['A', 'B', 'C'], KEYS = [1, 2, 3, 4, 5], won = new Set(), MIS = {
    1: { n: 'Alone in the pond', g: 'hydra', P: { f: 8, w: 'whole' }, q: 'A single hydra had 7 offspring. How do their plans compare with its own?', o: ['Half is the same', 'All is the same', 'Nothing is the same'], ok: 1, why: 'Budding is asexual. The buds are made of cells of the parent, so they are copies.', no: 'How many parents were there? Was anything mixed?' },
    2: { n: 'The best berry', g: 'straw', P: { w: 'run', f: 'white' }, q: 'A farmer wants 1,000 plants with exactly the same berries. What should they use?', o: ['Runners', 'Seeds', 'Pollen'], ok: 0, why: 'Runners make copies. Seeds would give 1,000 different plants.', no: 'Compare the berries from runners and from seeds in tab 2.' },
    3: { n: 'No apple', g: 'apple', P: { p: 'same', c: 15 }, q: 'An apple tree stands alone. Bees visit it, but there are hardly any apples. Why?', o: ['It is too warm', 'It has no pollen', 'It refuses its own pollen'], ok: 2, why: 'The tubes of its own pollen are stopped. It needs pollen of another variety.', no: 'Watch how far the tubes grow.' },
    4: { n: 'The meeting', g: 'human', P: { d: 12 }, q: 'Where do human egg and sperm cells normally meet?', o: ['In the ovary', 'In the tube', 'In the womb'], ok: 1, why: 'They meet in the tube. The new cells then travel to the womb.', no: 'Watch the yellow egg cell on day 14 and 15.' },
    5: { n: 'The empty field', g: 'field', P: { f: 'clone', d: 'neu' }, q: 'All 20 banana plants died of the same disease. Why all of them?', o: ['They were too old', 'They had the same plan', 'They got no water'], ok: 1, why: 'Copies share every strength and every weakness.', no: 'Look at the colours of the rings.' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'Alone or with a partner?', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems about the two ways to have offspring. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['Asexual: one parent, copies. Sexual: two parents, new mixes.', 'Neither way is better in general. It depends on whether the surroundings stay the same or change.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'Are the buds copies?', 'How do you get equal berries?', 'Why are there hardly any apples?', 'Where do the cells meet?', 'Why did all plants die?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5.',
    build() {
      const s = LAB.stage(), mon = s.display(...D), m = () => MIS[s.P.k], good = () => s.P.ans === m().ok, rig = {}, make = k => { const n = MIS[k].g; let r = rig[n]; if (!r) { r = rig[n] = LAB.rigs[n](s, 0); const st = r.start; r.start = () => st(Object.assign({}, MIS[s.P ? s.P.k : k].P)); r.start(); r.draw(0); } return r; }, cur = () => make(s.P ? s.P.k : 1), show = () => { const c = cur(); for (const k in rig) rig[k].g.visible = rig[k] === c; };
      const L = { 1: () => ['Hydra', 'a', 'Bud', 'b'], 2: () => ['Mother plant', 'm', 'Runner', 'r'], 3: () => ['Sticky tip', 's', 'Pollen tubes', 't'], 4: () => ['Ovary', 'o', 'Tube', 't'], 5: () => ['Same colour: same plan', 'r', 'Fungus in the soil', 'f'] }, lab = i => ({ text: () => L[s.P.k]()[i], at: vec(() => cur().at[L[s.P.k]()[i + 1]] || no) });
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
  const PAGES = ['hydra', 'straw', 'apple', 'human', 'field', 'challenge'];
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
    if (!['deck', 'bank', 'arm', 'screen', 'hydra', 'straw', 'bloom', 'womb', 'banana', 'berry', 'bee'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

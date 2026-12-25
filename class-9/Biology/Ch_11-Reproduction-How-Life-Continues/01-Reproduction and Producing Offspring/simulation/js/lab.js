/* Reproduction and Producing Offspring. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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
  }, CLEAR = ['lcd', 'fluid', 'white2', 'cwallg', 'amo', 'endo', 'wingg', 'bcell', 'ecell', 'scell', 'hyd', 'liqy', 'soilg', 'jelly', 'yeastg', 'sac', 'pond', 'glass', 'clear', 'water', 'glow'], SHADED = n => !CLEAR.includes(n), MC = {};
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

  /* ---------- 1 one parent: a Paramecium divides ---------- */
  const CELL = `uniform float uT,uD,uL,uW,uG;float prf(float x){return .5*pow(max(0.,1.-x*x),.56)*(1.-.10*x)*(.74+.26*smoothstep(-1.,-.1,x));}vec3 shp(float u,float a){float x=u>0.?2.*u-1.:2.*u+1.,r=mix(prf(u),.86*prf(x),uD)*uW;r*=1.-GRV*exp(-pow((a-1.25-u*.9)/.30,2.))*smoothstep(-.25,.15,u)*smoothstep(1.,.65,u)*(1.-uD);return vec3(u*.5*uL*mix(1.,1.28,uD)+sign(u)*uG,r*.52*cos(a),r*.52*sin(a));}vec3 shn(float u,float a){vec3 p=shp(u,a);float e=.012,s=u>.97?-1.:1.;vec3 q=normalize(cross(shp(u,a+.02)-p,(shp(u+e*s,a)-p)*s));return u<-.995?vec3(-1.,0.,0.):u>.995?vec3(1.,0.,0.):q;}`;
  const cellGeo = (n, k) => { const g = new T.BufferGeometry(), p = [], ix = []; /* two halves, so that they can come apart */ const h = n / 2; n++; for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) p.push(i === h ? -1e-4 : i === h + 1 ? 1e-4 : -cos(PI * (i > h ? i - 1 : i) / (2 * h)), j / k * TAU, 0); for (let i = 0; i < n; i++) if (i !== h) for (let j = 0; j < k; j++) { const u = i * (k + 1) + j; ix.push(u, u + 1, u + k + 1, u + 1, u + k + 2, u + k + 1); } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map(() => .577), 3)); g.setIndex(ix); return lit(g); };
  const hairGeo = n => { const g = new T.BufferGeometry(), p = [], q = [], ix = []; for (let i = 0; i < n; i++) { const u = -.985 + 1.97 * (i + .5) / n, a = i * 2.39996 % TAU, b = p.length / 3; for (let k = 0; k <= 4; k++) for (const s of [-1, 1]) { p.push(u, a, k / 4); q.push(s, 0, 0); } for (let k = 0; k < 4; k++) { const c = b + 2 * k; ix.push(c, c + 1, c + 2, c + 1, c + 3, c + 2); } } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(q, 3)); g.setIndex(ix); return lit(g); };
  const bend = (s, m, id, U, grv, hair) => { K.patch(m, id, { u: U, vh: CELL.replace('GRV', grv), vn: hair ? 'float hs=objectNormal.x;objectNormal=shn(position.x,position.y);' : 'objectNormal=shn(position.x,position.y);', v: hair ? `{float k=position.z,w=uT*8.-position.x*26.+position.y*2.;vec3 b=shp(position.x,position.y),n=shn(position.x,position.y);transformed=b+n*k*.050+vec3(-.030-.022*sin(w),0.,0.)*k*k+vec3(hs*.0022*(1.-k*.8),0.,0.);}` : 'transformed=shp(position.x,position.y);' }); return m; };
  const paraCell = (s, g) => {
    const q = new T.Group(), U = (o = {}) => Object.assign({ uT: { value: 0 }, uD: { value: 0 }, uL: { value: 1 }, uW: { value: 1 }, uG: { value: 0 } }, o), u = U(), n = U(), c = U(), G = K.once('cg', () => { const v = cellGeo(90, 48); v.userData.shared = true; return v; }), H = K.once('hg', () => { const v = hairGeo(2600); v.userData.shared = true; return v; }), add = (geo, m, o, sh = false) => { const x = K.mesh(geo, m, null, sh); x.frustumCulled = false; x.renderOrder = o; q.add(x); return x; };
    const skin = own(s, 'cwallg'); skin.color.setHex(0x4aa6b8); skin.userData.px[0][1].pre = '{float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),1.35);float sp=dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.333));gl_FragColor=vec4(mix(diffuse*.75,vec3(.62,.95,1.),fr*.75)+sp*.55,clamp(mix(.20,.95,fr)+sp*.5,0.,1.));}'; skin.userData.px[0][0] += 'pc'; add(G, bend(s, skin, 'pcs', u, '.34'), 5); const hm = own(s, 'cilm'); hm.color.setHex(0xa8e6f2); hm.side = T.DoubleSide; add(H, bend(s, hm, 'pch', u, '.34', true), 4);
    const mac = add(G, bend(s, own(s, 'nucleus'), 'pcn', n, '0.', false), 1), mic = add(G, bend(s, (() => { const m = own(s, 'eggcell'); m.color.setHex(0xff7a2a); return m; })(), 'pcm', c, '0.', false), 1); mac.scale.set(.36, .52, .52); mic.scale.set(.10, .20, .20); const vm = own(s, 'chrm'); vm.color.setHex(0x8fdcf2); const vac = [0, 1].map(() => { const w = new T.Group(); w.add(K.mesh(sph(.03, 20, 14), vm, null, false)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, y = K.mesh(sph(.010, 10, 8), vm, [.052 * cos(a), .052 * sin(a), 0], false); y.scale.set(2.4, .8, .8); y.rotation.z = a; w.add(y); } q.add(w); return w; }), fd = many(s, q, sph(1, 14, 10), (() => { const m = own(s, 'chlo'); m.color.setHex(0x7a8f2a); return m; })(), 9); g.add(q);
    q.set = (o, t) => { q.visible = !!o; if (!o) return; q.position.set(o.x, o.y, o.z || 0); q.scale.setScalar(o.k); q.rotation.set(.12 * sin(t * .8 + o.y * 9), 0, o.a || 0); u.uT.value = t; u.uD.value = o.d; u.uL.value = o.len; u.uW.value = o.wid; const cut = .32 * o.len, L = o.len; n.uD.value = min(1, o.n * 1.5); n.uG.value = o.n > 0 ? step(o.n, .55, 1) * (cut / .36 - .32) : 0; c.uD.value = min(1, o.m * 2); c.uG.value = o.m > 0 ? step(o.m, .45, 1) * (cut / .10 - .32) : 0; mac.position.set(-.02 * L * (1 - o.n), -.005, 0); mic.position.set(.05 * L * (1 - o.m), .082 * o.wid, .035); n.uW.value = c.uW.value = 1; mac.scale.set(.36 * lerp(.72, 1, (L - .64) / .36), .50 * o.wid, .50 * o.wid); vac.forEach((w, i) => { const f = (t * .55 + i * .5) % 1, z = i ? 1 : -1; w.position.set(z * .27 * L * (o.d > 0 ? lerp(1, 1.18, o.d) : 1), .04 * z, .085 * o.wid); w.children[0].scale.setScalar(f < .85 ? .35 + .85 * f : .35 + .7 * (1 - f) / .15); for (let j = 1; j < 9; j++) w.children[j].visible = f > .15 && f < .95; }); for (let i = 0; i < 9; i++) { const a = i * 2.4 + t * .15, xx = (.12 + .20 * ((i * .37) % 1)) * (i % 2 ? 1 : -1) * L; fd.put(i, xx, .058 * cos(a) * o.wid, .058 * sin(a) * o.wid, o.food ? .013 + .008 * ((i * .7) % 1) : i < 2 ? .010 : 0); } fd.done(); }; return q;
  };
  LAB.GEN = P => P.f === 'no' ? 0 : { 22: 3, 15: 2, 5: 0 }[P.c]; const GD = [3.4, 2.5, 2.5];
  R.para = (s, X) => {
    const g = group(s, X), CX = -.30, RR = .80, y0 = .10, y1 = 1.30, dk = K.material('dark'), st = K.material('steel'), wh = K.material('white'); [[RR + .06, .07, y0 - .055, wh], [RR + .035, .05, y0 - .005, dk], [RR + .035, .035, y1 + .005, dk], [RR + .05, .03, y1 + .035, wh]].forEach(([r, h, y, m]) => g.add(K.mesh(cyl(r, h, 128), m, [CX, y, 0]))); const ringm = lamp(s, 0x12b5d6); [y0 + .022, y1 - .016].forEach(y => g.add(K.mesh(lit(new T.TorusGeometry(RR + .036, .005, 10, 128).rotateX(PI / 2)), ringm, [CX, y, 0], false))); [.25, .75, 1.25, 1.75].forEach(a => { g.add(K.mesh(cyl(.016, y1 - y0, 20), st, [CX + (RR + .015) * cos(a * PI), (y0 + y1) / 2, (RR + .015) * sin(a * PI)])); }); const lid = K.mesh(cyl(RR * .5, .02, 64), st, [CX, y1 + .055, 0]); g.add(lid);
    const gm = K.patch(new T.MeshBasicMaterial({ color: 0x0d3b52, transparent: true, opacity: .95, side: T.BackSide, depthWrite: false, toneMapped: false }), 'far0x0d3b52', { vh: 'varying float vHy;', v: 'vHy=position.y;', fh: 'varying float vHy;', f: 'diffuseColor.rgb*=1.+.9*vHy;' }); s.own.push(gm); const wt = K.mesh(lit(new T.CylinderGeometry(RR, RR, y1 - y0, 96, 1, true)), gm, [CX, (y0 + y1) / 2, 0], false); wt.renderOrder = 0; const gf = own(s, 'pond'); gf.color.setHex(0x9fd8e8); const wf = K.mesh(wt.geometry, gf, [CX, (y0 + y1) / 2, 0], false); wf.renderOrder = 9; g.add(wt, wf);
    const C = Array.from({ length: 8 }, () => paraCell(s, g)), bm = own(s, 'chrm'); bm.color.setHex(0x9fdc6a); const BC = many(s, g, pillow(.7, 10, 8), bm, 150), KS = [.98, .70, .52, .47], SL = [[[0, 0]], [[0, .24], [0, -.24]], [[-.32, .26], [.32, .22], [-.32, -.22], [.32, -.26]], [[-.33, .42], [.33, .42], [-.33, .14], [.33, .14], [-.33, -.14], [.33, -.14], [-.33, -.42], [.33, -.42]]], CY = .70;
    const r = base({ g, at: { n: no, m: no, v: no, c: no, w: no, d: no, e: no }, own: { end: () => T0 + (LAB.GEN(r.P) === 3 ? 8.8 : LAB.GEN(r.P) === 2 ? 6.4 : 4), draw(t) { const P = r.P, n = LAB.GEN(P), T = r.end() - T0, u0 = max(0, t - T0); let gi = 0, a = u0; while (gi < n && a >= GD[gi]) { a -= GD[gi]; gi++; } const v = gi < n ? a / GD[gi] : 0; r.gi = gi; r.v = v; r.h = u0 / T * 24; if (gi >= n) r.h = u0 >= T - 1e-6 ? 24 : max(r.h, n ? 24 * min(1, gi / n) : 0); else r.h = 24 * (gi + v) / n; const N = r.n = 1 << gi, gr = step(v, 0, .28), pi = v < .66 ? step(v, .36, .66) * .55 : lerp(.55, 1, step(v, .66, .97)); r.ph = v < .05 && !gi ? 0 : v < .34 ? 0 : v < .58 ? 1 : v < .93 ? 2 : 3; let foc = null; C.forEach((c, i) => { if (i >= N) { c.set(null); return; } const s1 = SL[gi][i], par = gi ? SL[gi - 1][i >> 1] : s1, kp = gi ? KS[gi - 1] : KS[0], tl = .10, m = gi ? gr : 1, sg = i % 2 ? -1 : 1; const x0 = par[0] + (gi ? sg * .32 * kp * cos(tl) : 0), yy0 = par[1] + (gi ? sg * .32 * kp * sin(tl) : 0), k = lerp(kp, KS[gi], m), x = CX + lerp(x0, s1[0], m), y = CY + lerp(yy0, s1[1], m) + .010 * sin(t * 1.3 + i); c.set({ x, y, a: tl, k, len: gi ? lerp(.64, 1, m) : 1, wid: gi ? lerp(.86, 1, m) : 1, d: gi < n ? pi : 0, n: gi < n ? step(v, .42, .84) : 0, m: gi < n ? step(v, .30, .62) : 0, food: P.f === 'yes' }, P.c === 5 ? t * .25 : P.f === 'no' ? t * .6 : t); if (!i) foc = [x, y, k]; });
      for (let i = 0; i < 150; i++) { const q = i * .61803 % 1, w = i * .75488 % 1, a = i * 2.4, rr = (RR - .05) * sqrt(q); BC.set(i, P.f === 'yes' && i < 150 - 30 * gi ? mat(CX + rr * cos(a) + .02 * sin(t + i), y0 + .06 + w * (y1 - y0 - .12) + .02 * cos(t * .7 + i), rr * sin(a) * (rr * sin(a) > 0 ? .4 : 1) - .12, 0, 0, i, .010, .0045, .0045) : null); } BC.done(); const [x, y, k] = foc, one = gi === 0; A7(r, X, { n: one ? [x - (r.ph > 1 ? .32 * k * step(v, .42, .84) : .02), y + .02, .05] : no, m: one && v < .58 ? [x + .05 * k + (v > .3 ? .32 * k * step(v, .30, .62) : 0), y + .10, .05] : no, v: one && v < .5 ? [x + .27 * k, y + .04, .08] : no, c: one && v < .36 ? [x - .42 * k, y - .10, .06] : no, d: v > .66 && gi < n && one ? [x, y + .16, 0] : no, e: gi > 0 ? [CX, y1 - .05, 0] : no }); } } }); return r;
  };

  /* ---------- 2 two parents: the nest of a sea turtle ---------- */
  LAB.TUR = c => ({ days: 639.8 / (c - 17.6), fem: 1 / (1 + Math.exp(-2.2 * (c - 29))), ok: { 27: .94, 29: .94, 31: .82, 33: .04 }[c] });
  const kinds2 = [0x2f7fe0, 0xe0489a].map(h => new T.Color(h)), TT = [2.6, 6.4, 10.4];
  R.nest = (s, X) => {
    const g = group(s, X), x0 = -1.20, x1 = .66, z0 = -.46, z1 = .50, yb = .10, NXx = -.72, NY = .262, SEA = .385; const HH = (x, z) => .54 - .17 * smooth((x + .02) / .50) + .010 * sin(x * 9 + z * 5) + .007 * sin(z * 17 - x * 6); slab(s, g, x1 - x0 + .07, .085, z1 - z0 + .07, (x0 + x1) / 2, .045, (z0 + z1) / 2, 'white'); slab(s, g, x1 - x0 + .045, .03, z1 - z0 + .045, (x0 + x1) / 2, .095, (z0 + z1) / 2, 'dark'); const gl = lamp(s, 0x12b5d6); slab(s, g, x1 - x0 + .072, .006, .004, (x0 + x1) / 2, .083, z1 + .036, gl);
    const sm = own(s, 'sand'), wet = own(s, 'sand'); wet.color.setHex(0xb8935f); const nx = 150, nz = 80, tg = new T.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-PI / 2), p = tg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (x0 + x1) / 2, z = p.getZ(i) + (z0 + z1) / 2; p.setXYZ(i, x, HH(x, z), z); } tg.computeVertexNormals(); const top = K.mesh(lit(tg), sm); g.add(top);
    const wall = (pts, hole, z, m) => { const q = new T.Shape(pts.map(v => new T.Vector2(...v))); if (hole) q.holes.push(hole); const o = K.mesh(lit(new T.ShapeGeometry(q, 24)), m, [0, 0, z], false); g.add(o); return o; }, edge = z => { const L = []; for (let i = 0; i <= 80; i++) { const x = lerp(x0, x1, i / 80); L.push([x, HH(x, z)]); } return L; }, neck = .040, RB = .175; const a0 = Math.asin(neck / RB), cut = []; for (let i = 0; i <= 40; i++) { const a = PI / 2 + a0 + (TAU - 2 * a0) * i / 40; cut.push([NXx + RB * 1.12 * cos(a), NY + RB * .74 * sin(a)]); }
    const topL = edge(z1), L2 = []; topL.forEach(q => { if (q[0] < NXx - neck) L2.push(q); }); L2.push([NXx - neck, HH(NXx - neck, z1)], ...cut, [NXx + neck, HH(NXx + neck, z1)]); topL.forEach(q => { if (q[0] > NXx + neck) L2.push(q); }); wall([[x1, yb], [x0, yb], ...L2].map(q => q), null, z1, sm); const back = wall([[x0, yb], [x1, yb], ...edge(z0).reverse()], null, z0, sm); back.material = own(s, 'sand'); back.material.side = T.BackSide; [[x0, -PI / 2], [x1, PI / 2]].forEach(([x, ry]) => { const q = []; for (let i = 0; i <= 30; i++) { const z = lerp(z0, z1, i / 30); q.push([x === x0 ? z : -z, HH(x, z)]); } if (x !== x0) q.reverse(); const o = wall([[q[0][0], yb], ...q, [q[30][0], yb]], null, 0, back.material.clone()); o.material = own(s, 'sand'); o.material.side = T.DoubleSide; o.position.set(x, 0, 0); o.rotation.y = ry; });
    const cav = own(s, 'sand'); cav.color.setHex(0x8f6f46); cav.side = T.DoubleSide; const hol = K.mesh(lit(new T.SphereGeometry(1, 48, 32, 0, PI * 2)), cav, [NXx, NY, z1 - .002]); hol.scale.set(RB * 1.12, RB * .74, .19); const cs = new T.PlaneGeometry(1, 1); hol.material.side = T.BackSide; g.add(hol); const sh = K.mesh(lit(new T.CylinderGeometry(neck * 1.02, neck * 1.02, .22, 32, 1, true)), cav, [NXx, NY + RB * .74 + .08, z1 - .002]); g.add(sh); const fill = K.mesh(lit(new T.BoxGeometry(neck * 2 + .004, .185, .02)), sm, [NXx, NY + RB * .74 + .073, z1 - .009], false); g.add(fill); const mound = K.mesh(sph(.12, 32, 16), sm, [NXx, .515, z1 - .13]); mound.scale.set(1.2, .32, .9); g.add(mound); const glass = own(s, 'glass'); const gp = K.mesh(lit(new T.PlaneGeometry(x1 - x0, .52)), glass, [(x0 + x1) / 2, .36, z1 + .012], false); gp.renderOrder = 8; g.add(gp); [[x0, z1], [x1, z1]].forEach(([x, z]) => slab(s, g, .014, .52, .014, x, .36, z + .012, 'steel'));
    const wm = own(s, 'water'), U = { uT: { value: 0 } }; K.patch(wm, 'sea', { u: U, vh: 'uniform float uT;', v: 'if(position.y>0.)transformed.y+=.008*sin(position.x*20.-uT*2.)+.005*sin(position.z*26.+uT*1.6);' }); const sea = K.mesh(lit(new T.BoxGeometry(.38, .10, z1 - z0 - .004, 40, 1, 60)), wm, [x1 - .19, SEA - .05, (z0 + z1) / 2], false); sea.renderOrder = 5; g.add(sea); const foam = many(s, g, sph(1, 8, 6), lamp(s, 0xffffff, .9), 120);
    const EP = []; for (let i = 0; EP.length < 58 && i < 4000; i++) { const x = (rn2(i) - .5) * 2 * RB * 1.02, y = (rn2(i + 5e3) - .5) * 2 * RB * .66, z = -rn2(i + 9e3) * .14; if (y < .045 && pow(x / (RB * .98), 2) + pow(y / (RB * .62), 2) + pow(z / .16, 2) < .93 && EP.every(q => hypot(q[0] - x, q[1] - y, q[2] - z) > .043)) EP.push([x, y, z - .020]); } EP.sort((a, b) => a[1] - b[1]); const em = own(s, 'ovul'); em.color.setHex(0xf7f1e2); const EG = many(s, g, sph(1, 24, 16), em, EP.length, true);
    const TU = new T.Group(), limbs = []; TU.add(K.part('turtle', 'body')); [['ff', .22, .105, .22, 1], ['fr', -.29, .09, .18, .8]].forEach(([n, x, y, z]) => [1, -1].forEach(sd => { const q = new T.Group(); q.add(K.part('turtle', n)); q.position.set(x, y, z * sd); q.scale.z = sd; TU.add(q); limbs.push([q, sd, n]); })); g.add(TU);
    const NH = 24, HB = copies(s, g, 'turtle', 'hbody', NH), sides = [1, -1].map(sd => { const q = new T.Group(); q.scale.z = sd; g.add(q); return [copies(s, q, 'turtle', 'hff', NH), copies(s, q, 'turtle', 'hfr', NH), sd]; }), TAG = many(s, g, lit(new T.TorusGeometry(1, .12, 10, 40).rotateX(PI / 2)), lamp(s, 0xffffff), NH), Mb = new T.Matrix4(), Ml = new T.Matrix4(); HB.L[0].o.castShadow = true; for (let i = 0; i < NH; i++) TAG.o.setColorAt(i, kinds2[0]);
    const OX = .16, OY = 1.02, OZ = -.28, cone = emitter(s, g, OX, .0, OZ, .15); void cone; const pole = K.mesh(cyl(.03, .66, 24), K.material('steel'), [OX, .36, OZ]); g.add(pole); emitter(s, g, OX, .68, OZ, .12)(OY - .10, .17); const sg = own(s, 'jelly'); sg.color.setHex(0xe6c98a); const BIG = K.mesh(sph(.245, 56, 40), sg, [OX, OY, OZ], false); BIG.renderOrder = 6; g.add(BIG); const yk = K.mesh(sph(1, 40, 28), K.material('yolkm'), [OX, OY - .06, OZ], false), EMB = K.part('turtle', 'hbody'), er = new T.Group(); er.add(EMB); [1, -1].forEach(sd => { const q = K.part('turtle', 'hff'); const w = new T.Group(); w.add(q); w.scale.z = sd; w.position.set(.22, .10, .20 * sd); q.rotation.set(.3, .9, 0); er.add(w); }); g.add(yk, er); const spm = many(s, g, sph(1, 14, 10), (() => { const m = own(s, 'chrm'); m.color.setHex(0x2f7fe0); return m; })(), 1); let arm = null;
    const r = base({ g, at: { mo: no, ne: no, em: no, ho: no, se: no }, own: { end: () => T0 + TT[2], draw(t) { const P = r.P, Q = LAB.TUR(P.c), u = max(0, t - T0); U.uT.value = t; r.ph = u <= 0 ? -1 : u < TT[0] ? 0 : u < TT[1] ? 1 : 2; const lay = clamp(u / 2.0, 0, 1), dayf = clamp((u - TT[0]) / (TT[1] - TT[0]), 0, 1); r.day = Q.days * dayf; const go = step(u, 2.3, 4.6), mx = NXx + .37 + go * 1.05, mz = .20, py = HH(mx, mz) - .035 - .18 * step(u, 3.5, 4.6); TU.visible = go < .98; if (TU.visible) { TU.position.set(mx, py, mz); TU.scale.setScalar(.80 * (1 - .75 * step(u, 4.0, 4.6))); TU.rotation.set(0, -.10 * sin(go * 9), -.05 - .20 * step(u, 2.9, 3.6)); limbs.forEach(([q, sd, n]) => { const w = go > 0 && go < 1 ? sin(go * 26 + (n === 'ff' ? 0 : 1.6)) : .12 * sin(t * 1.4); q.rotation.set(-.10 + .25 * max(0, w), (n === 'ff' ? -.10 : .1) + .45 * w, 0); }); }
      const nf = lay * EP.length; EP.forEach((q, i) => { const a = (lay * 2.0 - i / EP.length * 1.75) / .24, y1e = NY + q[1]; const f = clamp(a, 0, 1), y = a <= 0 ? -9 : lerp(HH(NXx, z1) + .03, y1e, f * f), k = .0245 * (u > TT[1] + (i / EP.length) * 1.2 && i / EP.length < Q.ok ? 0 : 1); EG.put(i, NXx + q[0] * f, y, z1 + q[2], a <= 0 ? 0 : k); }); EG.done(); r.laid = round(100 * lay); fill.visible = mound.visible = u > 2.3; mound.scale.y = .32 * step(u, 2.3, 2.8) * (1 - .5 * step(u, TT[1], TT[1] + .6)) + .001; 
      const gr = pow(dayf, .8), dead = Q.ok < .1; const j = r.j = u < .6 ? -1 : u < TT[0] ? 0 : 1; const gone = step(u, TT[1] + .3, TT[1] + .9); BIG.scale.setScalar(max(.001, 1 - gone * (dead ? 0 : 1))); BIG.visible = true; const yq = .20 * (1 - .62 * gr); yk.scale.setScalar(max(.001, yq * (1 - gone * (dead ? 0 : 1)))); yk.position.set(OX - .03 * gr, OY - .03 - .10 * gr, OZ); const e = dead ? min(gr, .30) : gr; er.visible = dayf > .01 && (dead || gone < .98 || true); er.scale.setScalar(max(.002, .06 + .27 * e + (dead ? 0 : .10 * gone))); er.position.set(OX - .02 * e, OY + .015 + .01 * sin(t * 2), OZ + .02); er.rotation.set(-.15, -.5 + .15 * sin(t * .9), -.35 * (1 - gone)); spm.put(0, OX + .235 * cos(2.2), OY + .235 * sin(2.2), OZ + .05, 0); spm.done();
      let hs = 0; const nh = round(NH * Q.ok); for (let i = 0; i < NH; i++) { const st = TT[1] + .3 + i * .075, w = i < nh ? (u - st) / (1.7 + .7 * rn2(i + 90)) : -1, on = w > 0 && w < 1; if (w > 0) hs++; const fem = (i * .618034 + .31) % 1 < Q.fem, pop = clamp(w / .12, 0, 1), q = clamp((w - .10) / .9, 0, 1), za = z1 - .13, x = lerp(NXx + .02 * (rn2(i) - .5), x1 - .06, q), z = lerp(za, lerp(z0 + .08, z1 - .08, rn2(i + 40)), smooth(q * 1.7)), y = HH(x, z) + .002 - .035 * (1 - pop) - .06 * step(x, .47, .60), ry = -Math.atan2(lerp(z0 + .08, z1 - .08, rn2(i + 40)) - za, x1 - NXx) * 1.4 * 4 * q * (1 - q), k = on ? .135 : 0, sw = sin(u * 22 + i); r.hs = hs; if (!on) { HB.set(i); sides.forEach(v => { v[0].set(i); v[1].set(i); }); TAG.set(i); continue; } Mb.copy(mat(x, y, z, 0, ry + .10 * sw, 0, k)); HB.set(i, Mb); sides.forEach(([f1, f2, sd]) => { const Mm = new T.Matrix4().copy(mat(x, y, z * sd, 0, sd * (ry + .10 * sw), 0, k)); Ml.copy(Mm).multiply(mat(.22, .105, .20, 0, .5 * sw * sd, 0, 1)); f1.set(i, Ml); Ml.copy(Mm).multiply(mat(-.29, .09, .17, 0, -.4 * sw * sd, 0, 1)); f2.set(i, Ml); }); TAG.o.setColorAt(i, kinds2[fem ? 1 : 0]); TAG.put(i, x, HH(x, z) + .018, z, x < .42 && w > .1 ? .074 : 0); } if (u <= TT[1]) r.hs = 0; HB.done(); sides.forEach(v => { v[0].done(); v[1].done(); }); TAG.done(); if (TAG.o.instanceColor) TAG.o.instanceColor.needsUpdate = true;
      for (let i = 0; i < 120; i++) { const z = lerp(z0 + .01, z1 - .01, i / 119), x = x1 - .375 + .014 * sin(z * 19) + .02 * sin(t * 1.3 + z * 4); foam.put(i, x, max(SEA + .002, HH(x, z) + .002), z, .006 + .004 * rn2(i)); } foam.done();
      A7(r, X, { mo: TU.visible && u < 3.6 ? [mx + .1, py + .30, mz] : no, ne: [NXx + .33, NY + .02, z1], em: [OX, OY + .25, OZ], ho: r.hs > 0 && u < TT[2] - .4 ? [-.15, .56, .1] : no, se: [x1 - .14, SEA, .30] }); } } }); return r;
  };

  /* ---------- 3 care: the egg of the emperor penguin ---------- */
  const EGG = LAB.EGG = { T0: 38, m: .45, c: 3300, A: .027, h: { calm: 10, storm: 35 }, tau: w => .45 * 3300 / (EGG.h[w] * .027) / 60, at: (P, min) => P.a + (38 - P.a) * Math.exp(-min / EGG.tau(P.w)), zero: P => EGG.tau(P.w) * Math.log((38 - P.a) / (0 - P.a)) }, HOTC = [[-20, 0x1546c8], [0, 0x2f9bf0], [18, 0x3ccf9a], [30, 0xf5c531], [38, 0xff5a1f]].map(([a, h]) => [a, new T.Color(h)]), heat = (c, o) => { let i = 0; while (i < 3 && c > HOTC[i + 1][0]) i++; const [a, A] = HOTC[i], [b, B] = HOTC[i + 1]; return o.copy(A).lerp(B, clamp((c - a) / (b - a), 0, 1)); };
  LAB.HATCH = 65; LAB.WATCH = 180;
  R.egg = (s, X) => {
    const g = group(s, X), PX = -.80, PZ = .02, im = K.material('ice'), y0 = .13; plinth(s, g, -.30, .02, .92, .05); const ig = new T.CylinderGeometry(.86, .89, .10, 96, 3), ip = ig.attributes.position; for (let i = 0; i < ip.count; i++) { const x = ip.getX(i), y = ip.getY(i), z = ip.getZ(i), q = hypot(x, z); if (q > .5) { const w = 1 + .035 * sin(Math.atan2(z, x) * 13 + y * 30) + .02 * sin(Math.atan2(z, x) * 29); ip.setX(i, x * w); ip.setZ(i, z * w); } } ig.computeVertexNormals(); g.add(K.mesh(lit(ig), im, [-.30, .095, .02])); [[-1.02, -.42, .16], [-.12, -.55, .12], [.36, .42, .09]].forEach(([x, z, k], i) => { const o = K.mesh(lit(new T.IcosahedronGeometry(1, 1)), im, [x, y0 + k * .35, z]); o.scale.set(k * 1.2, k, k * .9); o.rotation.set(i, i * 2, 0); g.add(o); });
    const F = new T.Group(), po = K.part('penguin', 'pouch'), e1 = K.part('penguin', 'egg'), ch = K.part('penguin', 'chick'); F.add(K.part('penguin', 'body'), po); F.scale.setScalar(1.14); F.position.set(PX, y0 + .012, PZ); F.rotation.y = -.62; g.add(F, e1, ch); const eg2 = e1.children[0]; const em = own(s, 'vegg2'); eg2.material = em;
    const HX = .05, HY = .70, HZ = .02; emitter(s, g, HX, y0 + .012, HZ, .20)(HY - .22, .23); const cutE = (r0, m, a0, al) => { const q = new T.SphereGeometry(r0, 72, 48, a0, al), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), f = 1 - .55 * y; p.setX(i, p.getX(i) * f); p.setZ(i, p.getZ(i) * f); p.setY(i, y * 1.32); } q.computeVertexNormals(); const o = K.mesh(lit(q), m, [HX, HY, HZ], false); g.add(o); return o; }; const sm = own(s, 'vegg2'); sm.side = T.DoubleSide; const shell = cutE(.232, sm, PI * .02, PI * 1.02), wall = own(s, 'jelly'); wall.color.setHex(0xe9eff2); cutE(.226, wall, 0, TAU).renderOrder = 7; shell.rotation.y = -.10 + PI; shell.scale.z = 1; const core = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .35, clearcoat: .6 }); s.own.push(core); K.shade(core); const yolk = K.mesh(sph(1, 48, 32), core, [HX, HY - .05, HZ], false); g.add(yolk); const emb = K.part('penguin', 'chick', { vdownp: own(s, 'vdownp') }); g.add(emb); const e0 = new T.Group(), ek = K.material('embs'), ec = curve([[-.035, -.045, 0], [-.052, .0, 0], [-.030, .045, 0], [.010, .060, 0]]).getPoints(40); e0.add(K.mesh(taper(ec, ec.map((_, i) => .005 + .020 * sin(PI * min(1, .1 + i / 40 * .8))), 16), ek, null, false), K.mesh(sph(.040, 32, 24), ek, [.030, .048, 0], false), K.mesh(sph(.014, 20, 14), K.material('gblack'), [.040, .052, .031], false), K.mesh(sph(.012, 16, 12), K.material('hrt'), [-.018, .010, .012], false)); [[-.050, .012, .5], [-.044, -.026, .9]].forEach(([x, y, a]) => { const o = K.mesh(sph(.011, 14, 10), ek, [x + .018, y, .016], false); o.scale.set(2.2, .8, .7); o.rotation.z = -a; e0.add(o); }); g.add(e0); const halo = lamp(s, 0xff5a1f), ring = K.mesh(lit(new T.TorusGeometry(.30, .010, 14, 96)), halo, [HX, HY + .02, HZ - .02], false); g.add(ring);
    /* thermometer */ const TX = .405, TY = .36, TH = .72, tc = d => TY + (d + 40) / 80 * TH; g.add(K.mesh(cyl(.05, .30, 32), K.material('dark'), [TX, .20, HZ])); const col = lamp(s, 0xff5a1f), merc = K.mesh(cyl(.013, 1, 20), col, [TX, .5, HZ], false), bulb = K.mesh(sph(.032, 24, 16), col, [TX, TY - .02, HZ], false), tb = K.mesh(cyl(.024, TH + .05, 32), own(s, 'clear'), [TX, TY + TH / 2, HZ], false); tb.renderOrder = 6; g.add(merc, bulb, tb, K.mesh(cyl(.030, .02, 24), K.material('steel'), [TX, TY + TH + .03, HZ])); const sc = strip(s, g, .085, TH, TX + .074, TY + TH / 2, HZ, 0, 118); sc.set('t', (G, w, h) => { for (let d = -40; d <= 40; d += 20) { const y = clamp(h * (1 - (d + 40) / 80), 24, h - 24); LAB.txt(G, (d < 0 ? '−' : '') + abs(d) + '°', w * .56, y, 36, '#e6f1f6', 760); G.fillStyle = '#5fc9e6'; G.fillRect(0, y - 2, 18, 4); } });
    const SN = many(s, g, sph(1, 8, 6), (() => { const m = lamp(s, 0xb9cfdd, .95); return m; })(), 420), arrow = Array.from({ length: 6 }, (_, i) => { const q = new T.Group(), m = halo; q.add(K.mesh(cyl(.007, .07, 10).rotateZ(PI / 2), m, [.035, 0, 0], false), K.mesh(lit(new T.ConeGeometry(.018, .035, 16).rotateZ(-PI / 2)), m, [.085, 0, 0], false)); g.add(q); return q; });
    const cT = new T.Color(), r = base({ g, at: { f: no, e: no, h: no, t: no, k: no }, own: { end: () => T0 + 7.5, draw(t) { const P = r.P, f = clamp((t - T0) / 7, 0, 1), feet = P.p === 'feet'; r.f = f; const mn = r.min = f * LAB.WATCH, zero = EGG.zero(P), Te = r.T = feet ? 38 : max(0, EGG.at(P, mn)); r.ice = !feet && mn >= zero && f > 0; r.zero = zero; r.day = f * LAB.HATCH; const hatch = feet ? step(f, .93, .99) : 0; r.hatch = hatch > .5; F.rotation.z = .012 * sin(t * 1.1); F.position.y = y0 + .012; po.scale.y = 1 - .28 * hatch; po.position.y = .07 * hatch; const L = F.localToWorld.bind(F); F.updateMatrixWorld(true); V1.set(.112, .115, 0); L(V1); g.worldToLocal(V1); const ex = feet ? V1.x : PX + .56, ey = feet ? V1.y : y0 + .075, ez = feet ? V1.z : PZ + .52; e1.position.set(ex, ey, ez); e1.rotation.set(0, -.62, feet ? -1.0 : -1.45); e1.scale.setScalar(feet ? 1.06 * (1 - hatch) + 1e-4 : 1.14); e1.visible = hatch < .98; ch.visible = hatch > .02; V1.set(.168, .055, 0); L(V1); g.worldToLocal(V1); ch.position.set(V1.x, V1.y, V1.z); ch.rotation.y = -.62; ch.scale.setScalar(max(.001, .82 * hatch));
      heat(Te, cT); halo.color.copy(cT); col.color.copy(cT); core.color.copy(cT).lerp(heat(Te, new T.Color()), .5); em.color.setHex(0xe9ebe0); if (r.ice) em.color.lerp(new T.Color(0x9cc8ee), .7); sm.color.copy(em.color); const m0 = tc(-40), m1 = tc(Te); merc.scale.y = m1 - m0 + .001; merc.position.y = (m0 + m1) / 2; const gw = feet ? .22 + .78 * f : .30, q = .165 * (1 - .60 * (feet ? f : 0)); yolk.scale.set(q, q, q); yolk.position.y = HY - .07 - .06 * (feet ? f : 0); const em2 = feet ? step(f, .48, .54) : 0; e0.visible = em2 < 1; e0.scale.setScalar(max(.001, (feet ? lerp(.25, 1.25, min(1, f / .5)) : .8) * (1 - em2))); e0.position.set(HX + .01, HY + .085 + (feet ? .02 * f : 0), HZ + .06); e0.rotation.z = .06 * sin(t * 2) * (r.ice ? 0 : 1); emb.visible = em2 > 0; emb.scale.setScalar(.30 + .75 * gw); emb.position.set(HX - .01, HY - .02 - .150 * (.30 + .75 * gw), HZ + .035); emb.rotation.set(0, -1.1, .25 * (1 - hatch)); arrow.forEach((w, i) => { const a = i / 6 * TAU + .5, out = !feet && !r.ice && f > 0, k = (t * .9 + i * .17) % 1, R0 = .33 + .09 * k; w.visible = out; w.position.set(HX + R0 * cos(a), HY + .02 + R0 * sin(a), HZ); w.rotation.z = a; w.scale.setScalar(.6 + .6 * sin(PI * k)); });
      const v = P.w === 'storm' ? 1.5 : .12, n = P.w === 'storm' ? 420 : 110; for (let i = 0; i < 420; i++) { if (i >= n) { SN.set(i); continue; } const x = (rn2(i) * 1.8 + t * v * (.7 + .6 * rn2(i + 7))) % 1.8, y = ((rn2(i + 3) * 1.25 - t * .16 * (.6 + rn2(i + 5))) % 1.25 + 1.25) % 1.25; SN.put(i, -1.2 + x, y0 + y + .02 * sin(t * 3 + i), (rn2(i + 11) - .5) * 1.5, .0045 + .004 * rn2(i + 2)); } SN.done(); A7(r, X, { f: [PX - .02, y0 + 1.07, PZ], e: r.hatch ? no : [ex + (feet ? .20 : 0), ey + (feet ? -.03 : .05), ez + .05], h: [HX, HY + .34, HZ], t: no, k: r.hatch ? [ch.position.x, ch.position.y + .26, ch.position.z] : no }); } } }); return r;
  };

  /* ---------- 4 plants on the move ---------- */
  const SEEDS = LAB.SEEDS = { dan: { n: 'Dandelion', vt: .39, h: .3, ax: 3.5, sh: .15, d: 'parachute of fine hairs' }, map: { n: 'Maple', vt: 1.1, h: 10, ax: 35, sh: 4, d: 'wing that spins' }, oak: { n: 'Oak', vt: 25, h: 10, ax: 35, sh: 4, d: 'heavy, no wing' } }, NSd = 12, W4 = 1.60, X4 = -1.00;
  const fly = P => { const q = SEEDS[P.k], rn = K.rng(200 + 17 * fresh('s')), L = []; for (let i = 0; i < NSd; i++) { let x = q.sh * .55 * rn() * (P.k === 'dan' ? .1 : 1), y = q.h * (P.k === 'dan' ? 1 : .80 + .25 * rn()), vx = 0, vy = 0, t = 0; const w = P.w * (.66 + .52 * rn()), pts = [[0, x, y]], dt = P.k === 'dan' ? .002 : .005; let c = 0; while (y > 0 && t < 60) { const ux = vx - w, uy = vy, sp = hypot(ux, uy), k = 9.81 / (q.vt * q.vt) * sp; const e = 1 + k * dt; vx = (vx + k * dt * w) / e; vy = (vy - 9.81 * dt) / e; x += vx * dt; y += vy * dt; t += dt; if (++c % (P.k === 'dan' ? 5 : 10) === 0) pts.push([t, x, max(0, y)]); } pts.push([t, x, 0]); L.push({ pts, T: t, x, d: .9 * i / NSd + .1 * rn(), z: rn(), r: rn() }); } return L; };
  R.fly = (s, X) => {
    const g = group(s, X), zc = .30, dz = .40, yT = .26; slab(s, g, W4 + .09, .15, dz + .17, X4 + W4 / 2, .075, zc + .03, 'white'); slab(s, g, W4 + .06, .05, dz + .12, X4 + W4 / 2, .175, zc + .03, 'dark'); const gm = own(s, 'moss'); const gp = new T.PlaneGeometry(W4, dz, 150, 34).rotateX(-PI / 2), p = gp.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, .004 * sin(p.getX(i) * 31 + p.getZ(i) * 9) + .004 * sin(p.getZ(i) * 41)); gp.computeVertexNormals(); g.add(K.mesh(lit(gp), gm, [X4 + W4 / 2, yT, zc])); slab(s, g, W4, .05, dz, X4 + W4 / 2, .222, zc, 'soil'); const ax = strip(s, g, W4, .075, X4 + W4 / 2, .232, zc + dz / 2 + .075, -.55), gl = lamp(s, 0x12b5d6); slab(s, g, W4 + .092, .006, .004, X4 + W4 / 2, .148, zc + dz / 2 + .116, gl);
    const PAR = { dan: whole('seeds', ['dandy']), map: whole('seeds', ['maple']), oak: whole('seeds', ['oak']) }; for (const k in PAR) { const o = PAR[k]; o.position.set(X4 + .02, yT - .004, zc - .02); o.scale.setScalar(k === 'dan' ? .33 : .66); g.add(o); } const clock = copies(s, g, 'seeds', 'achlow', 90); const sm = lamp(s, 0x0d2a18, .34), shade = K.mesh(lit(new T.CircleGeometry(1, 64).rotateX(-PI / 2)), sm, [X4, yT + .012, zc], false); shade.renderOrder = 2; g.add(shade);
    const SM = { dan: copies(s, g, 'seeds', 'achlow', NSd), map: copies(s, g, 'seeds', 'samara', NSd), oak: copies(s, g, 'seeds', 'acorn', NSd) }, SP = copies(s, g, 'seeds', 'sprout', NSd), PT = many(s, g, sph(1, 8, 6), lamp(s, 0x12b5d6, .75), 700);
    /* wind tunnel with one enlarged seed */ const TX = .12, TZ = -.36, y0 = .30, y1 = 1.34, RR = .30; [[RR + .05, .20, .10, 'white'], [RR + .02, .05, .225, 'dark'], [RR + .03, .035, y0 - .03, 'steel'], [RR + .03, .035, y1 + .015, 'steel'], [RR + .02, .05, y1 + .055, 'dark']].forEach(([r0, h, y, m]) => g.add(K.mesh(cyl(r0, h, 96), K.material(m), [TX, y, TZ]))); [y0 - .008, y1 - .006].forEach(y => g.add(K.mesh(lit(new T.TorusGeometry(RR + .028, .005, 10, 96).rotateX(PI / 2)), gl, [TX, y, TZ], false))); const tb = K.mesh(lit(new T.CylinderGeometry(RR, RR, y1 - y0, 72, 1, true)), own(s, 'clear'), [TX, (y0 + y1) / 2, TZ], false); tb.renderOrder = 8; g.add(tb); [0, 1, 2].forEach(i => { const a = i * TAU / 3 + .5; g.add(K.mesh(cyl(.011, y1 - y0, 16), K.material('steel'), [TX + (RR + .012) * cos(a), (y0 + y1) / 2, TZ + (RR + .012) * sin(a)])); }); const fan = new T.Group(); for (let i = 0; i < 6; i++) { const b = slab(s, fan, .24, .006, .07, .13, 0, 0, 'steel'), q = new T.Group(); b.rotation.x = .5; q.add(b); q.rotation.y = i * PI / 3; fan.add(q); } fan.position.set(TX, y0 - .01, TZ); g.add(fan); const AIR = many(s, g, pillow(.8, 8, 6), lamp(s, 0x35b6e8, .55), 70), HERO = { dan: K.part('seeds', 'achene'), map: K.part('seeds', 'samara'), oak: K.part('seeds', 'acorn') }; const HG = new T.Group(); HG.position.set(TX, .84, TZ); g.add(HG); for (const k in HERO) HG.add(HERO[k]); HERO.dan.scale.setScalar(.44); HERO.dan.position.y = .07; HERO.map.scale.setScalar(.40); HERO.oak.scale.setScalar(.42);
    let L = [], Tm = 1; const r = base({ g, at: { p: no, s: no, h: no, f: no }, own: { init(P) { L = fly(P); Tm = max(...L.map(q => q.T)); r.L = L; }, end: () => T0 + 8, draw(t) { const P = r.P, q = SEEDS[P.k], u = max(0, t - T0), kx = W4 / q.ax, ky = P.k === 'dan' ? 1 : kx, sc = 4.4 / (Tm * 1.0), FT = 4.4; for (const k in PAR) { PAR[k].visible = k === P.k; HERO[k].visible = k === P.k; } ax.set(P.k, (G, w, h) => { const n = 7; for (let i = 0; i <= n; i++) { const m = q.ax * i / n, x = clamp(w * i / n, 46, w - 60); G.fillStyle = '#5fc9e6'; G.fillRect(w * i / n - 2, 0, 4, 14); LAB.txt(G, (P.k === 'dan' ? F1(m) : round(m)) + ' m', x, h * .60, 36, '#e6f1f6', 760); } }); shade.scale.setScalar(q.sh * kx); shade.position.x = X4 + .02;
      const rel = L.map(o => u - o.d * 1.6); let up = 0, land = 0; const flown = rel.filter(v => v > 0).length; for (let i = 0; i < 90; i++) { const e = Math.acos(1 - 2 * (i + .5) / 90), a = i * 2.39996, on = P.k === 'dan' && i >= flown * 5; clock.set(i, on ? (() => { const d = [sin(e) * cos(a), cos(e), sin(e) * sin(a)]; Q.setFromUnitVectors(UP, V2.set(...d).normalize()); V1.set(X4 + .02 + d[0] * .040, yT + .304 + d[1] * .040, zc - .02 + d[2] * .040); return M.compose(V1, Q, V2.set(.058, .058, .058)); })() : null); } clock.done();
      let c = 0; const trail = 58; r.now = 0; L.forEach((o, i) => { const v = rel[i] / FT * Tm, fz = zc + (o.z - .5) * dz * .78, P2 = o.pts; let x, y; if (v <= 0) { x = P2[0][1]; y = P2[0][2]; } else { let j = 0, b = P2.length - 1; while (b - j > 1) { const m = (j + b) >> 1; if (P2[m][0] <= v) j = m; else b = m; } const A = P2[j], B = P2[b], w = clamp((v - A[0]) / max(1e-6, B[0] - A[0]), 0, 1); x = lerp(A[1], B[1], w); y = lerp(A[2], B[2], w); } const air = v > 0 && v < o.T; if (air) up++; if (v >= o.T) land++; const z = lerp(zc - .02, fz, clamp(v / o.T, 0, 1)), px = X4 + .02 + x * kx, py = yT + .008 + y * ky, sp = air ? t * 11 + i : i * 1.3; const S = SM[P.k], hid = P.k === 'dan' && v <= 0, gw = v >= o.T && o.x > q.sh ? step(u, 6.4, 7.8) : 0; S.set(i, hid ? null : P.k === 'dan' ? mat(px, py + (air ? .05 : .02), z, air ? .12 * sin(t * 2 + i) : 1.2, sp * .1, 0, .085) : P.k === 'map' ? mat(px, py, z, air ? .3 : PI / 2, sp, 0, .062) : mat(px, py + .014, z, air ? sp * .3 : PI / 2, 0, i, .045)); for (const k in SM) if (k !== P.k) SM[k].set(i); SP.set(i, gw > .01 ? mat(px, yT, z, 0, i, 0, .16 * gw) : null); for (let j = 0; j < trail; j++) { const w = j / trail * o.T; if (v > w) { const m = min(P2.length - 1, floor(j / trail * P2.length)); PT.put(c++, X4 + .02 + P2[m][1] * kx, yT + .01 + P2[m][2] * ky + (P.k === 'dan' ? .05 : 0), lerp(zc - .02, fz, w / o.T), .0028); } } }); while (c < 700) PT.set(c++); PT.done(); SP.done(); for (const k in SM) SM[k].done(); r.up = up; r.land = land; r.time = clamp(u / FT, 0, 1) * Tm; r.avg = L.reduce((a, o) => a + o.x, 0) / NSd; r.far = max(...L.map(o => o.x)); r.free = L.filter(o => o.x > q.sh).length; r.T = q.h / q.vt;
      fan.rotation.y = t * 9; HG.position.y = .84 + (P.k === 'oak' ? 0 : .03 * sin(t * 1.7)); if (P.k === 'map') { HG.rotation.set(0, t * 13, .16); HERO.map.position.set(-.02, 0, 0); } else HG.rotation.set(.05 * sin(t * 1.9), t * (P.k === 'dan' ? .25 : .6), .06 * sin(t * 1.4)); const sv = P.k === 'dan' ? .5 : P.k === 'map' ? .9 : 3.2; for (let i = 0; i < 70; i++) { const a = i * 2.4, rr = (RR - .03) * sqrt(rn2(i)), y = (rn2(i + 5) + t * sv * .55) % 1; AIR.set(i, mat(TX + rr * cos(a), y0 + y * (y1 - y0), TZ + rr * sin(a), 0, 0, 0, .0025, .016 + .012 * sv, .0025)); } AIR.done(); A7(r, X, { p: [X4 + .02, yT + (P.k === 'dan' ? .37 : .66), zc], h: [TX, y1 + .08, TZ], s: u < 2 ? [X4 + .30, yT + .02, zc + .16] : no, f: u > 7 && r.free ? (() => { const b = L.reduce((a, o) => o.x > a.x ? o : a); return [X4 + .02 + b.x * kx, yT + .13, zc]; })() : no }); } } }); return r;
  };
  const F1 = v => v.toFixed(1);

  /* ---------- 5 a tank without and with young ---------- */
  const TM = LAB.TM = 36, CAP = LAB.CAP = 40, life = P => { const rn = K.rng(700 + 29 * fresh('f')), L = [], add = (b, sex) => L.push({ b, sex, end: b + 19 + 7 * rn(), p: rn(), q: rn(), w: rn(), v: rn() }); for (let i = 0; i < 8; i++) add(-4 - 2 * rn(), P.s === 'both' ? i % 2 : 1); let born = 0; const N = [8], B = [0]; for (let m = 1; m <= TM; m++) { const al = L.filter(o => o.b < m && o.end > m), mo = al.filter(o => o.sex && m - o.b >= 4), fa = al.some(o => !o.sex && m - o.b >= 2); let n = al.length; if (P.s === 'both' && (fa || m < 8)) mo.forEach(() => { if (rn() < .9) { const br = 20 + floor(20 * rn()); born += br; let k = br * (P.p === 'yes' ? .09 : .013) * max(0, 1 - n / CAP); k = floor(k) + (rn() < k % 1 ? 1 : 0); for (let i = 0; i < k && n < CAP; i++) { add(m - rn() * .9, rn() < .5 ? 1 : 0); n++; } } }); N.push(L.filter(o => o.b <= m && o.end > m).length); B.push(born); } return { L: L.slice(0, 160), N, B }; };
  const SWIM = 'float ph=0.;\n#ifdef USE_INSTANCING\nph=instanceMatrix[3].x*9.+instanceMatrix[3].y*17.;\n#endif\n{float k=smoothstep(.35,-1.1,position.x);transformed.z+=sin(position.x*5.5+uT*13.+ph)*.20*k;transformed.z+=.03*sin(uT*21.+position.y*30.)*step(abs(position.x-.12),.13)*step(.075,abs(position.z));}';
  R.tank = (s, X) => {
    const g = group(s, X), x0 = -1.18, x1 = .62, CX = (x0 + x1) / 2, W = x1 - x0, D0 = .62, y0 = .16, y1 = 1.16; slab(s, g, W + .06, .12, D0 + .06, CX, .06, 0, 'white'); slab(s, g, W + .035, .04, D0 + .035, CX, .14, 0, 'dark'); const gl = lamp(s, 0x12b5d6); slab(s, g, W + .064, .006, .004, CX, .118, D0 / 2 + .031, gl); slab(s, g, W + .035, .05, D0 + .035, CX, y1 + .045, 0, 'dark'); slab(s, g, W * .8, .012, D0 * .6, CX, y1 + .014, 0, lamp(s, 0xeafcff)); slab(s, g, W + .038, .006, .004, CX, y1 + .030, D0 / 2 + .018, gl); [[x0, -1], [x0, 1], [x1, -1], [x1, 1]].forEach(([x, z]) => slab(s, g, .014, y1 - y0 + .02, .014, x, (y0 + y1) / 2, z * D0 / 2, 'steel'));
    const wm = own(s, 'pond'); wm.color.setHex(0x5fbcd8); const bk = K.patch(new T.MeshBasicMaterial({ color: 0x2b86a8, transparent: true, opacity: .90, side: T.BackSide, depthWrite: false, toneMapped: false }), 'far0x2b86a8', { vh: 'varying float vHy;', v: 'vHy=position.y;', fh: 'varying float vHy;', f: 'diffuseColor.rgb*=1.+.9*vHy;' }); s.own.push(bk); const bg = lit(new T.BoxGeometry(W - .01, y1 - y0 - .06, D0 - .01)), w1 = K.mesh(bg, bk, [CX, (y0 + y1 - .06) / 2, 0], false), w2 = K.mesh(bg, wm, [CX, (y0 + y1 - .06) / 2, 0], false); w1.renderOrder = 0; w2.renderOrder = 9; g.add(w1, w2);
    const gv = own(s, 'chrm'), GR = many(s, g, lit(new T.IcosahedronGeometry(1, 1)), gv, 900, false), gc = [0xb99f78, 0x8c7354, 0xd8c7a4, 0x6d5c48, 0xa7937a].map(h => new T.Color(h)); const bed = x => .035 + .03 * (sin(x * 4 + 1) * .5 + .5); for (let i = 0; i < 900; i++) { const x = lerp(x0 + .02, x1 - .02, rn2(i)), z = lerp(-D0 / 2 + .02, D0 / 2 - .02, rn2(i + 2e3)); GR.o.setColorAt(i, gc[i % 5]); GR.set(i, mat(x, y0 + bed(x), z, i, i * 2, 0, .013 + .010 * rn2(i + 7), .010, .013 + .007 * rn2(i + 9))); } GR.done(); const base0 = own(s, 'sand'); const bp = new T.BoxGeometry(W - .02, .07, D0 - .02, 60, 1, 1), bq = bp.attributes.position; for (let i = 0; i < bq.count; i++) if (bq.getY(i) > 0) bq.setY(i, bed(bq.getX(i) + CX) - .035); bp.computeVertexNormals(); g.add(K.mesh(lit(bp), base0, [CX, y0 + .035, 0]));
    const rk = own(s, 'terra'); rk.color.setHex(0x6f7174); [[-.95, -.12, .13, .5], [-.80, -.20, .09, 2], [.40, -.14, .11, 1]].forEach(([x, z, k, a]) => { const q = new T.SphereGeometry(1, 48, 32), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], w = 1 + .10 * sin(v[0] * 4 + v[2] * 3 + a) + .07 * sin(v[1] * 7 + v[0] * 5 + a) + .035 * sin(v[2] * 13 + v[1] * 9); p.setXYZ(i, ...v.map(e => e * w)); } q.computeVertexNormals(); const o = K.mesh(lit(q), rk, [x, y0 + .06 + k * .4, z]); o.scale.set(k * 1.25, k, k); o.rotation.y = a; g.add(o); }); const wood = own(s, 'bark'); [[[-.62, .20, -.05], [-.45, .34, -.02], [-.20, .40, -.08], [.02, .60, -.10]], [[-.34, .37, -.04], [-.30, .52, .04], [-.18, .66, .06]], [[-.10, .47, -.09], [.10, .46, -.02], [.24, .54, .04]]].forEach((q, i) => { const c = curve(q).getPoints(40); g.add(K.mesh(taper(c, c.map((_, j) => (i ? .022 : .040) * (1 - .75 * j / 40)), 14), wood)); });
    const U = { uT: { value: 0 } }, pg = new T.PlaneGeometry(.024, 1, 2, 24).translate(0, .5, 0), pm = own(s, 'gleaf'); pm.color.setHex(0x3f8f35); K.patch(pm, 'sway', { u: U, vh: 'uniform float uT;', v: 'float pw=0.;\n#ifdef USE_INSTANCING\npw=instanceMatrix[3].x*7.+instanceMatrix[3].z*13.;\n#endif\ntransformed.x+=.10*position.y*position.y*sin(uT*.9+pw+position.y*3.);transformed.z+=.07*position.y*position.y*cos(uT*.7+pw*1.7+position.y*2.5);transformed.x*=mix(1.,.3,smoothstep(.7,1.,position.y));' }); const PL = many(s, g, lit(pg), pm, 260, true); PL.o.castShadow = false; const fm = own(s, 'gleaf'); fm.color.setHex(0x6fae3a); fm.userData.px = pm.userData.px; fm.onBeforeCompile = pm.onBeforeCompile; fm.customProgramCacheKey = pm.customProgramCacheKey; const FN = many(s, g, lit(new T.PlaneGeometry(.016, 1, 2, 24).translate(0, .5, 0)), fm, 420);
    const mk = part => { const sw = {}; ['vfish', 'vfin', 'fiseye', 'gblack'].forEach(n => { const m = own(s, n); K.patch(m, 'sw' + n, { u: U, vh: 'uniform float uT;', v: SWIM }); sw[n] = m; }); const c = copies(s, g, 'guppy', part, 60, sw); c.L.forEach(q => { q.o.castShadow = q.o.material === sw.vfish; }); return c; }, FI = [mk('male'), mk('female')], bub = many(s, g, sph(1, 12, 8), own(s, 'clear'), 60); K.mesh(cyl(.02, .02), K.material('steel'));
    const path = (o, t) => { const a = .22 + .16 * o.p, p1 = o.p * 40, p2 = o.q * 40, p3 = o.w * 40; return [CX + (W / 2 - .17) * (.72 * sin(t * a + p1) + .28 * sin(t * a * 2.3 + p2)), lerp(.36, .98, .5 + .5 * (.7 * sin(t * a * .8 + p2) + .3 * sin(t * a * 1.9 + p3))), (D0 / 2 - .08) * (.7 * sin(t * a * 1.3 + p3) + .3 * sin(t * a * .6 + p1))]; }; let S = null;
    const r = base({ g, at: { a: no, y: no, p: no, x: no }, own: { init(P) { S = life(P); r.S = S; }, end: () => T0 + 12, draw(t) { const P = r.P, m = r.m = TM * clamp((t - T0) / 12, 0, 1); U.uT.value = t; let c = [0, 0], n = 0, fry = 0, big = null, sml = null; S.L.forEach(o => { const age = m - o.b; if (age < 0 || o.end <= m) return; n++; if (c[o.sex] >= 60) return; const k = (o.sex ? .150 : .120) * lerp(.26, 1, smooth(age / 4)) * (1 - step(m, o.end - .4, o.end) * .9), tt = t * (P.s ? 1 : 1) + o.v * 90, A = path(o, tt), B = path(o, tt + .05), dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2]; if (age < 2.5) fry++; const y = min(A[1], 1.0); FI[o.sex].set(c[o.sex]++, mat(A[0], y, A[2], 0, Math.atan2(-dz, dx), clamp(Math.atan2(dy, hypot(dx, dz)), -.5, .5), k)); if (age > 5 && (!big || A[2] > big[2])) big = [A[0], y + .07, A[2]]; if (age < 2.2 && (!sml || A[2] > sml[2])) sml = [A[0], y + .03, A[2]]; }); FI.forEach((f, i) => { f.L.forEach(q => { q.o.count = min(60, c[i]); q.o.visible = c[i] > 0; }); f.done(); }); r.n = n; r.fry = fry; const lm = min(TM, floor(m + 1e-6)); r.born = S.B[lm]; r.N = S.N.slice(0, lm + 1);
      const dense = P.p === 'yes'; for (let i = 0; i < 260; i++) { const x = i % 5 ? lerp(x0 + .06, x0 + .52, rn2(i)) : lerp(.18, x1 - .06, rn2(i)), z = lerp(-D0 / 2 + .05, .06, rn2(i + 300)); PL.set(i, dense ? mat(x, y0 + .04, z, 0, i, 0, 1, .42 + .42 * rn2(i + 60), 1) : null); } PL.done(); for (let i = 0; i < 420; i++) { const x = lerp(.14, x1 - .05, rn2(i + 900)), z = lerp(-.05, D0 / 2 - .05, rn2(i + 1300)); FN.set(i, dense ? mat(x, y0 + .05, z, .5 * (rn2(i + 3) - .5), i, .5 * (rn2(i + 8) - .5), 1, .14 + .18 * rn2(i + 77), 1) : null); } FN.done(); for (let i = 0; i < 60; i++) { const y = (rn2(i) + t * .16 * (.8 + .4 * rn2(i + 3))) % 1; bub.put(i, -.98 + .02 * sin(t * 3 + i * 2) + .015 * (rn2(i + 5) - .5), y0 + .10 + y * .88, -.02 + .015 * cos(t * 2 + i), .004 + .005 * rn2(i + 9)); } bub.done(); A7(r, X, { a: big || no, y: sml || no, p: dense ? [.40, .42, .2] : no, x: n ? no : [CX, .70, 0] }); } } }); return r;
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
  const EP = P => T0 + (LAB.GEN(P) === 3 ? 8.8 : LAB.GEN(P) === 2 ? 6.4 : 4), PS1 = [['One cell feeds and grows', '1 cell'], ['Its nuclei divide', 'inside'], ['It pinches in the middle', 'outside'], ['Two offspring swim away', '2 cells']];
  LAB.tabs.push({
    nav: 'One parent', title: 'How can one living being become two?', startLabel: 'Start 24 hours', again: 'Start again', hold: 1.8, table: true, tableTitle: 'Your cells after 24 hours',
    explain: 'The idea: some living beings need only one parent. This Paramecium is a single cell from a pond. It has no egg and no partner. It simply divides, and one parent becomes two offspring.',
    params: [{ key: 'c', type: 'choice', label: 'Water temperature', def: 22, options: [opt(5, '5 °C'), opt(15, '15 °C'), opt(22, '22 °C')] }, { key: 'f', type: 'choice', label: 'Food (bacteria) in the water?', def: 'yes', options: [opt('yes', 'Yes'), opt('no', 'No')] }, time('Move through time', T0 + 8.8, () => 'hour ' + F(LAB.app.sim.hour(), 0))],
    reads: [{ k: 'h', label: 'Time', c: 'cyan' }, { k: 'n', label: 'Cells now', c: 'amber' }, { k: 'g', label: 'Divisions so far', c: 'net' }, { k: 'p', label: 'Parents needed', c: 'teal' }],
    steps: ['Start with 22 °C and food. Watch the small and the large nucleus. Which one divides first?', 'Count the cells after each division. What is the rule?', 'Try 15 °C and 5 °C. What does cold water do?', 'Take the food away. Can the cell still divide?', 'Where is the parent after the division?'],
    remember: ['Reproduction means that living beings produce new living beings of their own kind.', 'With one parent the offspring are copies of the parent. The parent cell itself becomes its two offspring.', 'Dividing needs energy and building material, so it needs food and a suitable temperature.'],
    auto: [{ set: { c: 22, f: 'yes' }, say: 'One parent cell divides into two, then four, then eight.' }, { set: { c: 15, f: 'yes' }, say: 'In cooler water the cell divides more slowly.' }, { set: { c: 22, f: 'no' }, say: 'Without food there is no division.' }],
    note: 'The cell is enlarged about 3,000 times; in life it is about 0.25 mm long and just visible to the eye. Three divisions a day at about 22 °C are measured for a close relative. The values for 15 °C and 5 °C are estimates. The picture zooms out as the number grows. Paramecium can also exchange genes with a partner, which is not shown.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.para(s, 0), mon = s.display(...D), got = {}, n = () => LAB.GEN(s.P);
      Object.assign(s, std(s, got, () => EP(s.P)), VIEW, { hour: () => r.h || 0, targets: () => [r.g], after() { if (manual()) { const k = s.P.c + s.P.f; delete got[k]; got[k] = [s.P.c + ' °C', s.P.f, String(1 << n())]; } },
        sync() { s.tmax = EP(s.P); r.draw(s.t); const k = n(), on = s.t > T0; if (k && r.gi === 0) story(mon, [s.P.c, r.ph, on].join(), 'How a Paramecium divides', PS1, on ? r.ph : 0, 'ONE PARENT'); else LAB.board(mon, [s.P.c, s.P.f, r.n, r.gi, s.done].join(), { title: `${s.P.c} °C, ${s.P.f === 'yes' ? 'with' : 'without'} food`, rows: k ? [['Start', '1 cell', C.P], ['Divisions', String(r.gi), C.T], ['Cells now', String(r.n), C.E, true]] : [['Divisions', '0', C.T], ['Cells now', '1', C.E, true]], foot: k ? 'EACH DIVISION DOUBLES THEM' : s.P.f === 'no' ? 'NO FOOD, NO DIVISION' : 'TOO COLD TO DIVIDE', px: 36, big: 48 }); },
        read() { const k = n(), on = s.t > T0; return { r: { h: F(r.h || 0, 0) + ' h', n: String(r.n), g: String(r.gi), p: 'one' }, table: { head: ['Water', 'Food', { t: 'Cells', c: 'amber' }], rows: LAST(got, 5, ['–', '–', '–']) }, verdict: !on ? ['equation', 'One single cell', 'What will it do in the next 24 hours?'] : !k ? [eq(s), 'Still one cell', s.P.f === 'no' ? 'Without food the cell has neither energy nor building material for a second cell.' : 'At 5 °C everything in the cell runs so slowly that it does not divide within a day.'] : s.done ? [eq(s), `1 parent became ${r.n} cells`, `${k} divisions: ${Array.from({ length: k + 1 }, (_, i) => 1 << i).join(', ')}. The first parent lives on in all of them.`] : r.gi ? ['equation', `${r.n} cells`, 'Each of them feeds, grows and divides again.'] : ['equation', PS1[r.ph][0], ['The cell takes in bacteria and grows to its full length.', 'First the small nucleus divides, then the large one stretches and splits.', 'The cell gets a waist across its middle, and the waist becomes thinner.', 'Each half has everything it needs to live.'][r.ph]] }; },
        labels: [{ cls: 'net', pr: 9, text: 'Large nucleus', at: vec(() => r.at.n), lift: -34 }, { cls: 'gold', pr: 8, text: 'Small nucleus', at: vec(() => r.at.m), lift: 58 }, { cls: 'cyan', pr: 6, text: 'Water pump', at: vec(() => r.at.v), lift: 34 }, { cls: 'teal', pr: 5, text: 'Hairs for swimming', at: vec(() => r.at.c), lift: -26 }, { cls: 'gold', pr: 9, text: 'The cell pinches here', at: vec(() => r.at.d), lift: 40 }, { cls: 'gold', pr: 9, text: () => r.n + ' cells', at: vec(() => r.at.e), lift: 16 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 2 ---------- */
  const E2 = T0 + 10.4, PS2 = [['The mother lays fertilised eggs', 'one night'], ['The sun warms the nest', ''], ['The young run to the sea', 'one night']];
  LAB.tabs.push({
    nav: 'Two parents', title: 'What happens in a sea turtle nest?', startLabel: 'Lay the eggs', again: 'Lay them again', hold: 2, table: true, tableTitle: 'Your nests',
    explain: 'The idea: many animals need two parents. In the sea, sperm cells of the father joined the egg cells of the mother. Now she lays the fertilised eggs in warm sand and leaves. Choose how warm the sand is.',
    params: [{ key: 'c', type: 'choice', label: 'Sand temperature', def: 29, options: [27, 29, 31, 33].map(v => opt(v, v + ' °C')) }, time('Move through time', E2, () => 'day ' + F(LAB.app.sim.day(), 0))],
    reads: [{ k: 'd', label: 'Day', c: 'cyan' }, { k: 'm', label: 'Sons', c: 'teal' }, { k: 'f', label: 'Daughters', c: 'net' }, { k: 'x', label: 'Not hatched', c: 'amber' }],
    steps: ['Take 29 °C and watch one egg in the large picture. What grows, and what gets smaller?', 'Compare 27 °C and 31 °C. In which nest do the young hatch earlier?', 'Look at the coloured rings. In which nest are most young male, and in which female?', 'Try 33 °C. What happens?', 'The climate is getting warmer. Why could that be a problem for sea turtles?'],
    remember: ['With two parents a sperm cell and an egg cell join. This is called fertilisation. The new being gets something from both parents.', 'A single egg holds all the food, the yolk, that the young needs until it hatches.', 'In sea turtles the warmth of the sand decides if the young become male or female. In humans it does not.'],
    auto: [{ set: { c: 29 }, say: 'At 29 °C about half of the young are female.' }, { set: { c: 27 }, say: 'In a cool nest most are male.' }, { set: { c: 31 }, say: 'In a warm nest nearly all are female.' }],
    note: 'Loggerhead sea turtle, numbers for 100 eggs. Days = 639.8 ÷ (temperature − 17.6), measured in Japanese nests. 29 °C gives half males and half females; the exact shares and the hatching success at 31 and 33 °C are estimates. Mother, eggs and young are drawn too large for the beach. The young are drawn four times too large, and only some of them are shown.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.nest(s, 0), mon = s.display(...D), rb = s.robot(-1.05, -.86), got = {}, Q = () => LAB.TUR(s.P.c), H = () => round(100 * Q().ok), FE = () => round(H() * Q().fem);
      Object.assign(s, std(s, got, () => E2), VIEW, { day: () => r.day || 0, targets: () => [r.g], after() { if (manual()) { delete got[s.P.c]; got[s.P.c] = [s.P.c + ' °C', F(Q().days, 0), String(H() - FE()), String(FE())]; } },
        sync() { r.draw(s.t); rb.aim(-.72, .60, .0, .34, .16); const p = PS2.map(x => x.slice()); p[1][1] = F(Q().days, 0) + ' days'; if (!s.done) story(mon, [s.P.c, r.ph].join(), `Nest at ${s.P.c} °C`, p, r.ph, 'TWO PARENTS'); else LAB.board(mon, 'e' + s.P.c, { title: `100 eggs at ${s.P.c} °C`, rows: [['Sons', String(H() - FE()), '#7db8ff'], ['Daughters', String(FE()), '#ff8fc8'], ['Not hatched', String(100 - H()), C.M]], foot: `HATCHED AFTER ${F(Q().days, 0)} DAYS`.replace(/^.*$/, x => H() < 10 ? 'TOO HOT FOR THE EGGS' : x), px: 36, big: 48 }); },
        read() { const fin = s.t > T0 + 9.3, h = H(), f = FE(); return { r: { d: F(r.day, 0) + ' of ' + F(Q().days, 0), m: fin ? String(h - f) : '?', f: fin ? String(f) : '?', x: fin ? String(100 - h) : '?' }, table: { head: ['Sand', { t: 'Days', c: 'cyan' }, { t: 'Sons', c: 'teal' }, { t: 'Daughters', c: 'net' }], rows: LAST(got, 4, ['–', '–', '–', '–']) }, verdict: r.ph < 0 ? ['equation', 'A mother turtle on the beach', 'She has dug a deep hole with her back flippers.'] : s.done ? [eq(s), h < 10 ? 'Almost no egg hatched' : `${h} young from 100 eggs`, h < 10 ? 'Above about 32 °C the young in the eggs die.' : s.P.c === 29 ? 'About as many sons as daughters. Their father and mother are far away in the sea.' : s.P.c < 29 ? 'Nearly all are sons, and the nest needed more time.' : 'Nearly all are daughters, and they hatched earlier.'] : ['equation', PS2[r.ph][0], r.ph === 0 ? 'About 100 soft white eggs drop into the nest. Then she covers it with sand and returns to the sea.' : r.ph === 1 ? 'The young grows and uses up the yellow yolk. Nobody guards the nest.' : 'They find the way alone. Many are eaten by crabs, birds and fish.'] }; },
        labels: [{ cls: 'gold', pr: 8, text: 'Mother', at: vec(() => r.at.mo), lift: 12 }, { cls: 'teal', pr: 7, text: 'Nest with eggs', at: vec(() => r.at.ne), lift: -26 }, { cls: 'cyan', pr: 6, text: () => r.ph < 1 ? 'One egg, enlarged' : r.ph < 2 ? 'One egg, day ' + F(r.day, 0) : 'One of the young', at: vec(() => r.at.em), lift: 8 }, { cls: 'net', pr: 9, text: 'Blue ring: son. Pink ring: daughter', at: vec(() => r.at.ho), lift: 26 }, { cls: 'teal', pr: 4, text: 'Sea', at: vec(() => r.at.se), lift: -22 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  const E3 = T0 + 7.5, EG = LAB.EGG, FT = P => P.p === 'feet', MIN = v => v < 90 ? F(v, 0) + ' min' : F(v / 60, 1) + ' h';
  LAB.tabs.push({
    nav: 'Caring for young', title: 'Why must an egg not lie on the ice?', startLabel: 'Start the clock', again: 'Start again', hold: 2, table: true, tableTitle: 'Your eggs',
    explain: 'The idea: having young is not enough, they must also survive. The emperor penguin lays one single egg in the Antarctic winter. The father holds it on his feet, under a warm fold of skin. What happens without him?',
    params: [{ key: 'p', type: 'choice', label: 'Where is the egg?', def: 'feet', options: [opt('feet', "On father's feet"), opt('ice', 'On the ice')] }, { key: 'a', type: 'choice', label: 'Air temperature', def: -25, options: [-10, -25, -40].map(v => opt(v, '−' + -v + ' °C')) }, { key: 'w', type: 'choice', label: 'Wind', def: 'calm', options: [opt('calm', 'Calm'), opt('storm', 'Snowstorm')] }, time('Move through time', E3, () => LAB.app.sim.clk())],
    reads: [{ k: 't', label: 'Egg temperature', c: 'amber' }, { k: 'c', label: 'Time passed', c: 'cyan' }, { k: 'd', label: 'Warmer than the air by', c: 'net' }, { k: 'z', label: 'Reaches 0 °C after', c: 'teal' }],
    steps: ["Leave the egg on father's feet. How warm is it all the time?", 'Put the egg on the ice. How long does it take until it freezes?', 'Turn on the snowstorm. Why does the egg cool faster in the wind?', 'Look at the curve. Does the egg cool faster at the beginning or at the end?', 'Compare with the sea turtle: about 100 eggs and no care, or one egg and a lot of care. Why can both work?'],
    remember: ['Some animals have many young and leave them alone. Others have few young and care for them. Both ways can keep the species alive.', 'A warm egg loses heat to cold air. The larger the difference in temperature and the stronger the wind, the faster it cools.', 'The father eats nothing for about four months and loses almost half of his weight. Care costs a lot of energy.'],
    auto: [{ set: { p: 'feet', a: -25, w: 'calm' }, say: 'On the feet the egg stays at 38 °C until the chick hatches.' }, { set: { p: 'ice', a: -25, w: 'calm' }, say: 'On the ice the egg cools down.' }, { set: { p: 'ice', a: -25, w: 'storm' }, say: 'Wind carries the heat away much faster.' }],
    note: 'Egg at about 38 °C, 65 to 75 days until it hatches: Australian Antarctic Program. The cooling is calculated: the difference to the air shrinks by the same share every minute (egg 450 g, estimated heat loss 10 W per m² and degree in calm air, 35 in a storm). The heat that flows into the ice itself is left out, so a real egg would freeze even sooner.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.egg(s, 0), mon = s.display(...D), rb = s.robot(-1.12, -.80), got = {}, tau = () => EG.tau(s.P.w), zero = () => EG.zero(s.P), frz = () => !FT(s.P) && zero() <= LAB.WATCH, deg = v => LAB.fmt(v, 0) + ' °C';
      Object.assign(s, std(s, got, () => E3), VIEW, { clk: () => FT(s.P) ? 'day ' + F(r.day || 0, 0) : MIN(r.min || 0), targets: () => [r.g], after() { if (manual()) { const k = s.P.p + s.P.a + s.P.w; delete got[k]; got[k] = [(FT(s.P) ? 'feet' : 'ice') + (s.P.w === 'storm' ? ', storm' : ''), deg(s.P.a), FT(s.P) ? 'chick' : MIN(zero())]; } },
        sync() { r.draw(s.t); rb.aim(-.20, 1.10, -.30, .10); const f = r.f, L = []; for (let i = 0; i <= 60 * f + 1e-6; i++) L.push([i / 60, FT(s.P) ? 38 : max(0, EG.at(s.P, i / 60 * LAB.WATCH))]); plot(mon, [s.P.p, s.P.a, s.P.w, round(f * 60)].join(), { title: 'Egg temperature in °C', min: -40, max: 40, mark: 0, ticks: [40, 20, 0, -20, -40], unit: FT(s.P) ? '65 days' : '3 hours', lines: [[[[0, s.P.a], [1, s.P.a]], '#4d8fd6'], [L, FT(s.P) ? '#ff8a3c' : '#ffc93c']], foot: r.ice ? 'THE EGG FREEZES' : f <= 0 ? 'BLUE LINE: AIR' : r.hatch ? 'A CHICK HAS HATCHED' : `EGG ${deg(r.T)}, AIR ${deg(s.P.a)}` }); },
        read() { const go = s.t > T0; return { r: { t: deg(r.T), c: s.clk(), d: F(r.T - s.P.a, 0) + ' °C', z: FT(s.P) ? 'never' : MIN(zero()) }, table: { head: ['Egg', { t: 'Air', c: 'cyan' }, { t: 'Freezes after', c: 'teal' }], rows: LAST(got, 5, ['–', '–', '–']) }, verdict: !go ? ['equation', FT(s.P) ? 'Safe on warm feet' : 'Alone on the ice', FT(s.P) ? 'The mother is far away in the sea and eats.' : `The egg is 38 °C warm, the air has ${deg(s.P.a)}.`] : FT(s.P) ? s.done ? [eq(s), 'The chick has hatched', 'For 65 days the father kept the egg at about 38 °C. Now the mother comes back with food.'] : ['equation', `Still 38 °C on day ${F(r.day, 0)}`, 'His body makes as much heat as the egg loses. Inside, the chick grows.'] : r.ice ? [eq(s), `Frozen after ${MIN(zero())}`, 'The chick in the egg cannot survive this. Without care there is no offspring.'] : s.done ? [eq(s), `Not yet frozen, but only ${deg(r.T)}`, 'The chick cannot grow at this temperature. It needs about 38 °C.'] : ['equation', `Down to ${deg(r.T)}`, 'Heat flows from the warm egg to the cold air.'] }; },
        labels: [{ cls: 'gold', pr: 7, text: 'Father', at: vec(() => r.at.f), lift: 8 }, { cls: 'teal', pr: 8, text: () => FT(s.P) ? 'Egg on his feet' : r.ice ? 'Frozen egg' : 'Egg on the ice', at: vec(() => r.at.e), lift: -30 }, { cls: 'net', pr: 9, text: () => 'Inside the egg: ' + deg(r.T), at: vec(() => r.at.h), lift: 6 }, { cls: 'gold', pr: 9, text: 'Chick', at: vec(() => r.at.k), lift: -52 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 4 ---------- */
  const E4 = T0 + 8, SD = LAB.SEEDS, KS4 = Object.keys(SD), mt = v => F(v, v < 10 ? 1 : 0) + ' m';
  LAB.tabs.push({
    nav: 'Seeds on the move', title: 'How do young plants get a place of their own?', startLabel: 'Let the seeds go', again: 'Once more', hold: 2, table: true, tableTitle: 'Your seeds',
    explain: 'The idea: a plant cannot walk, but its offspring can travel. Under the parent there is little light and water. So many plants give their seeds hairs or wings. The tall tube shows one seed enlarged, held up by a stream of air.',
    params: [{ key: 'k', type: 'choice', label: 'Parent plant', def: 'map', options: KS4.map(k => opt(k, SD[k].n)) }, { key: 'w', type: 'choice', label: 'Wind', def: 3, options: [opt(1, '1 m/s, light'), opt(3, '3 m/s, breeze')] }, time('Move through time', E4, () => { const r = LAB.app.sim.rig(); return F(r.time || 0, 1) + ' s'; })],
    reads: [{ k: 'v', label: 'Falling speed', c: 'net' }, { k: 'z', label: 'Time in the air, about', c: 'cyan' }, { k: 'd', label: 'Average distance', c: 'amber' }, { k: 'n', label: 'Outside the shade', c: 'teal' }],
    steps: ['Look at the seed in the tube. What could slow down its fall?', 'Let the maple seeds go at 1 m/s and at 3 m/s. How does the distance change?', 'Now take the acorn. Why does the wind hardly move it?', 'Take the dandelion. It starts only 30 cm above the ground. How far does it get?', 'How does an acorn get away from its tree? Think of birds and squirrels.'],
    remember: ['Plants also have parents and offspring. A new plant grows from a seed.', 'Distance = wind speed × time in the air. A slow fall gives the wind more time.', 'Hairs and wings make the air resistance larger. Then the seed falls slowly and evenly. Animals and water also carry seeds.'],
    auto: [{ set: { k: 'map', w: 3 }, say: 'Maple seeds spin like small helicopters.' }, { set: { k: 'dan', w: 3 }, say: 'Dandelion seeds hang on a parachute of hairs.' }, { set: { k: 'oak', w: 3 }, say: 'Acorns fall almost straight down.' }],
    note: 'Paths are calculated with gravity, air resistance and changing wind. Falling speeds: dandelion 0.39 m/s and maple about 1.1 m/s are measured, the acorn is estimated at 25 m/s; it lands before it gets that fast. Seeds start at 0.3 m (dandelion) and about 10 m (trees). Rising warm air can carry dandelion seeds much farther. Seeds are drawn enlarged, the dandelion path is squeezed, and germination takes weeks to months.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.fly(s, 0), mon = s.display(...D), got = {}, q = () => SD[s.P.k], end = () => s.t > T0 + 6.2;
      Object.assign(s, std(s, got, () => E4), VIEW, { rig: () => r, targets: () => [r.g], after() { if (manual()) { const k = s.P.k + s.P.w; delete got[k]; got[k] = [q().n, s.P.w + ' m/s', mt(r.avg), r.free + ' of 12']; } },
        sync() { r.draw(s.t); const e = end(); LAB.board(mon, [s.P.k, s.P.w, e, r.land].join(), { title: `${q().n}: ${q().d}`, rows: [['Falls with', (s.P.k === 'oak' ? 'up to ' : '') + F(q().vt, q().vt < 1 ? 2 : 1).replace('.0', '') + ' m/s', C.P], ['Landed', r.land + ' of 12', C.T], ['Average distance', e ? mt(r.avg) : '?', C.E, e]], foot: !e ? 'WHERE WILL THEY LAND?' : r.free > 8 ? 'OUT OF THE SHADE' : r.free ? 'SOME GET A PLACE IN THE LIGHT' : 'IN THE SHADE OF THE PARENT', px: 36, big: 46 }); },
        read() { const e = end(), L = r.L || []; const T = L.reduce((a, o) => a + o.T, 0) / 12; return { r: { v: s.P.k === 'oak' ? 'up to 25 m/s' : F(q().vt, q().vt < 1 ? 2 : 1) + ' m/s', z: F(T, 1) + ' s', d: e ? mt(r.avg) : '?', n: e ? r.free + ' of 12' : '?' }, table: { head: ['Plant', 'Wind', { t: 'Distance', c: 'amber' }, { t: 'Free', c: 'teal' }], rows: LAST(got, 6, ['–', '–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', `12 seeds of the ${q().n.toLowerCase()}`, 'The dark circle shows the shade of the parent plant.'] : s.done || e ? [eq(s), `${r.free} of 12 left the shade`, s.P.k === 'oak' ? 'An acorn is heavy for its size. It falls so fast that the wind has almost no time. Jays and squirrels carry it away and hide it.' : s.P.k === 'map' ? `The spinning wing slows the fall to about 1 m/s. In ${F(T, 0)} seconds the wind carries the seed ${mt(r.avg)} on average.` : `The hairs slow the fall to 0.39 m/s. From only 30 cm the seed gets ${mt(r.avg)} on average.`] : ['equation', `${r.up} seeds in the air`, s.P.k === 'oak' ? 'Gravity wins, the air hardly slows them.' : 'The wind pushes them sideways while they sink slowly.'] }; },
        labels: [{ cls: 'gold', pr: 8, text: () => 'Parent: ' + q().n.toLowerCase(), at: vec(() => r.at.p), lift: 6 }, { cls: 'cyan', pr: 7, text: () => s.P.k === 'oak' ? 'One acorn, enlarged' : 'One seed, enlarged', at: vec(() => r.at.h), lift: 6 }, { cls: 'teal', pr: 5, text: 'Shade of the parent', at: vec(() => r.at.s), lift: -34 }, { cls: 'gold', pr: 9, text: 'A young plant', at: vec(() => r.at.f), lift: 8 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  const E5 = T0 + 12, YR = m => m < 12 ? 'month ' + m : 'year ' + F(m / 12, 1).replace('.0', '');
  LAB.tabs.push({
    nav: 'Why reproduce?', title: 'What happens if nobody has young?', startLabel: 'Let 3 years pass', again: '3 years again', hold: 2, table: true, tableTitle: 'Your aquariums',
    explain: 'The idea: a single fish can live well without young, but its kind cannot. Guppies live for about two years. Eight of them start in this aquarium. Decide who they are, and look in again after three years.',
    params: [{ key: 's', type: 'choice', label: 'The first 8 guppies', def: 'both', options: [opt('both', '4 males, 4 females'), opt('fem', '8 females only')] }, { key: 'p', type: 'choice', label: 'Plants to hide in?', def: 'yes', options: [opt('yes', 'Many'), opt('no', 'None')] }, time('Move through time', E5, () => YR(floor(LAB.app.sim.mon() + 1e-6)))],
    reads: [{ k: 't', label: 'Time', c: 'cyan' }, { k: 'n', label: 'Guppies alive', c: 'amber' }, { k: 'b', label: 'Young born so far', c: 'teal' }, { k: 'x', label: 'First 8 still alive', c: 'net' }],
    steps: ['Start with males, females and plants. Find a male: it is small and colourful.', 'Watch the first 8 guppies in the readings. What happens to them after about two years?', 'Now take females only. They are healthy and well fed. What is left after three years?', 'Remove the plants. Many young are born, but few grow up. Why?', 'Is reproduction important for a single guppy or for the group?'],
    remember: ['Every living being dies one day. Its kind lives on only if there are offspring.', 'Reproduction is not needed to stay alive, but it is needed to keep the species alive.', 'It is not enough that young are born. Enough of them must grow up and have young themselves.'],
    auto: [{ set: { s: 'both', p: 'yes' }, say: 'The first fish die, but their offspring live on.' }, { set: { s: 'fem', p: 'yes' }, say: 'Without young the aquarium is empty after three years.' }, { set: { s: 'both', p: 'no' }, say: 'Without hiding places most young are eaten.' }],
    note: 'A simulation, newly calculated with chance on every start. Guppies give birth to live young, usually 30 to 60 at a time; here each female has 20 to 39 every month. Adults eat small young when it is crowded. The chances to survive are estimates, and the tank has food for about 40 fish. Females that never met a male are meant. The fish are drawn too large and swim much slower than the calendar runs.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.tank(s, 0), mon = s.display(...D), got = {}, m = () => r.m || 0, old = () => r.S.L.slice(0, 8).filter(o => o.end > m()).length, both = () => s.P.s === 'both';
      Object.assign(s, std(s, got, () => E5), VIEW, { mon: m, targets: () => [r.g], after() { if (manual()) { const k = s.P.s + s.P.p; delete got[k]; got[k] = [both() ? 'males, females' : 'females only', s.P.p === 'yes' ? 'many' : 'none', String(r.n)]; } },
        sync() { r.draw(s.t); const k = floor(m() + 1e-6); plot(mon, [s.P.s, s.P.p, k, r.S.N.length, r.S.L.length, r.S.N[k]].join(), { title: 'Guppies in the aquarium', min: 0, max: 40, ticks: [0, 10, 20, 30, 40], unit: '3 years', lines: [[r.N.map((v, i) => [i / LAB.TM, v]), '#ffc93c']], foot: r.n ? `${YR(k).toUpperCase()}: ${r.n} FISH` : 'NO FISH LEFT' }); },
        read() { const k = floor(m() + 1e-6), o = old(); return { r: { t: YR(k), n: String(r.n), b: String(r.born), x: o + ' of 8' }, table: { head: ['Start', 'Plants', { t: 'After 3 years', c: 'amber' }], rows: LAST(got, 4, ['–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', '8 young guppies', both() ? 'Males and females can have young together.' : 'They have never met a male, so they cannot have young.'] : s.done ? r.n ? [eq(s), `${r.n} guppies, but none of the first 8`, s.P.p === 'yes' ? 'All of them are children and grandchildren. The group lives on.' : 'Only a few young escaped the hungry adults, but they keep the group going for now.'] : [eq(s), 'The aquarium is empty', both() ? `${r.born} young were born, but too few of them grew up.` : 'Every single fish lived a normal life. But without offspring the group is gone.'] : ['equation', o === 0 ? r.n ? 'The first 8 are gone' : 'No fish left' : r.fry ? `${r.fry} young ones are growing up` : `${r.n} guppies`, o === 0 ? r.n ? 'Their offspring have taken their place.' : 'Nobody was there to replace the old ones.' : o < 8 ? 'The first old fish are dying.' : both() ? 'The females give birth to live young, not eggs.' : 'All are healthy, but there are no young.'] }; },
        labels: [{ cls: 'gold', pr: 6, text: 'Adult', at: vec(() => r.at.a), lift: 14 }, { cls: 'net', pr: 8, text: 'Young one', at: vec(() => r.at.y), lift: 16 }, { cls: 'teal', pr: 4, text: 'Hiding place', at: vec(() => r.at.p), lift: -20 }, { cls: 'gold', pr: 9, text: 'No offspring, no guppies', at: vec(() => r.at.x), lift: 0 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 challenge ---------- */
  const ABC = ['A', 'B', 'C'], KEYS = [1, 2, 3, 4, 5], won = new Set(), MIS = {
    1: { n: 'One parent', g: 'para', P: { c: 22, f: 'yes' }, q: 'A Paramecium divides 3 times. How many cells are there then?', o: ['3 cells', '6 cells', '8 cells'], ok: 2, why: 'The number doubles each time: 1, 2, 4, 8.', no: 'Play the scene and count after every division.' },
    2: { n: 'Two parents', g: 'nest', P: { c: 29 }, q: 'What must happen before a turtle egg can grow into a young turtle?', o: ['A sperm cell joins it', 'The mother warms it', 'It must be very hot'], ok: 0, why: 'Only a fertilised egg grows into a young turtle. The sun warms the nest, not the mother.', no: 'Think of the father. What did he add?' },
    3: { n: 'The egg on the ice', g: 'egg', P: { p: 'ice', a: -25, w: 'storm' }, q: 'When does a penguin egg cool fastest?', o: ["On father's feet", 'In calm cold air', 'In a cold storm'], ok: 2, why: 'Wind carries the warm air around the egg away, so heat is lost faster.', no: 'Compare the two curves for calm air and storm in tab 3.' },
    4: { n: 'A place in the light', g: 'fly', P: { k: 'map', w: 3 }, q: 'What does the wing of a maple seed do?', o: ['It makes the fall slower', 'It pulls the seed up', 'It feeds the seed'], ok: 0, why: 'The spinning wing slows the fall. So the wind has more time to carry the seed away.', no: 'Does the seed in the tube rise by itself, or does the air stream hold it?' },
    5: { n: 'The empty tank', g: 'tank', P: { s: 'fem', p: 'yes' }, q: '8 healthy female guppies lived alone for 3 years. Why is the tank empty?', o: ['They were ill', 'They had no offspring', 'They had no food'], ok: 1, why: 'Each fish lived a normal life of about two years, but nobody replaced them.', no: 'They were healthy and well fed. What was missing?' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'Do you know how new life begins?', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems about parents and offspring. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['Living beings come only from living beings of the same kind, from one parent or from two.', 'Reproduction keeps the species alive, not the single living being.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'How many cells after three divisions?', 'What starts a new turtle?', 'When does an egg cool fastest?', 'What is the wing good for?', 'Why is the tank empty?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5.',
    build() {
      const s = LAB.stage(), mon = s.display(...D), m = () => MIS[s.P.k], good = () => s.P.ans === m().ok, rig = {}, make = k => { const n = MIS[k].g; let r = rig[n]; if (!r) { r = rig[n] = LAB.rigs[n](s, 0); const st = r.start; r.start = () => st(Object.assign({}, MIS[s.P ? s.P.k : k].P)); r.start(); r.draw(0); } return r; }, cur = () => make(s.P ? s.P.k : 1), show = () => { const c = cur(); for (const k in rig) rig[k].g.visible = rig[k] === c; };
      const L = { 1: () => ['Large nucleus', 'n', 'All offspring', 'e'], 2: () => ['Mother', 'mo', 'Nest with eggs', 'ne'], 3: () => ['Egg on the ice', 'e', 'Inside the egg', 'h'], 4: () => ['Parent: maple', 'p', 'One seed, enlarged', 'h'], 5: () => ['Adult', 'a', '', 'q'] }, lab = i => ({ text: () => L[s.P.k]()[i], at: vec(() => cur().at[L[s.P.k]()[i + 1]] || no) });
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
  const PAGES = ['para', 'nest', 'egg', 'fly', 'tank', 'challenge'];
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
    if (!['deck', 'bank', 'arm', 'screen', 'turtle', 'penguin', 'guppy', 'seeds'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

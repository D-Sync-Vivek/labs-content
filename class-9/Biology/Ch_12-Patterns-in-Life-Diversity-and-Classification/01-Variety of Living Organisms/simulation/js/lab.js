/* Variety of Living Organisms. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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
/* Numbers, materials and the reader for the modelled parts in /assets. */
(function () {
  const LAB = window.LAB = window.LAB || {}, T = THREE, K = LAB.kit = {}, AS = window.LAB_ASSETS = window.LAB_ASSETS || {};
  LAB.life = {};
  const rawHex = T.Color.prototype.setHex; T.Color.prototype.setHex = function (h) { return rawHex.call(this, h).convertSRGBToLinear(); }; // colours are given in sRGB, light is computed in linear
  const clamp = K.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  K.lerp = (a, b, t) => a + (b - a) * t; K.smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }; K.step = (x, a, b) => K.smooth((x - a) / (b - a));
  K.rng = (a = 7) => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const memo = {}; K.once = (key, make) => memo[key] || (memo[key] = make());

  /* ---------- modelled parts ---------- */
  const bytes = s => { const b = atob(s), n = b.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = b.charCodeAt(i); return a.buffer; };
  const geoOf = d => {
    if (d._g) return d._g; const p = new Uint16Array(bytes(d.p)), n = p.length / 3, P = new Float32Array(n * 3), g = new T.BufferGeometry(), N0 = new Int16Array(bytes(d.n)), N = new Int16Array(n * 4);
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { P[3 * i + k] = d.lo[k] + p[3 * i + k] / 65535 * d.sp[k]; N[4 * i + k] = clamp(N0[3 * i + k] * 1.142, -32767, 32767); }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.InterleavedBufferAttribute(new T.InterleavedBuffer(N, 4), 3, 0, true)); g.setAttribute('a4', new T.BufferAttribute(new Uint8Array(bytes(d.a)), 4, true)); g.setAttribute('uv', d.u ? new T.BufferAttribute(new Uint16Array(bytes(d.u)), 2, true) : new T.BufferAttribute(new Uint8Array(n * 2), 2, true));
    g.setIndex(new T.BufferAttribute(d.b ? new Uint32Array(bytes(d.i)) : new Uint16Array(bytes(d.i)), 1)); g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.shared = true; d.p = d.n = d.a = d.i = d.u = null; return d._g = g;
  };
  /* pictures for the surfaces; everything waits until they are decoded */
  const texOf = (set, id, k) => K.once(set + id + k, () => { const im = new Image(), t = new T.Texture(im); if (k === 'c') t.encoding = T.sRGBEncoding; t.anisotropy = 8; t.wrapS = t.wrapT = T.RepeatWrapping; K.wait.push(new Promise(ok => { im.onload = () => { t.needsUpdate = true; if (LAB.engine) LAB.engine.dirty = true; ok(); }; im.onerror = ok; })); im.src = AS[set].tex[id][k]; return t; });
  K.wait = [];

  /* ---------- materials ----------
     patch(material, id, {u: uniforms, vh/v: vertex code, fh/f: colour code, nm: normal code, end: final code}) can be used several times on one material. */
  const patch = K.patch = (m, id, o) => {
    const L = m.userData.px = (m.userData.px || []).concat([[id, o]]);
    m.onBeforeCompile = sh => { for (const [, q] of L) { Object.assign(sh.uniforms, q.u || {}); const V = (a, b) => { sh.vertexShader = sh.vertexShader.replace(a, b); }, F = (a, b) => { sh.fragmentShader = sh.fragmentShader.replace(a, b); };
      if (q.vh) V('#include <common>', '#include <common>\n' + q.vh); if (q.vn) V('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + q.vn); if (q.v) V('#include <begin_vertex>', '#include <begin_vertex>\n' + q.v); if (q.fh) F('#include <common>', '#include <common>\n' + q.fh); if (q.cut) F('#include <logdepthbuf_fragment>', '#include <logdepthbuf_fragment>\n' + q.cut); if (q.f) F('#include <color_fragment>', '#include <color_fragment>\n' + q.f); if (q.nm) F('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + q.nm); if (q.pre) F('#include <tonemapping_fragment>', q.pre + '\n#include <tonemapping_fragment>'); if (q.end) F('#include <dithering_fragment>', '#include <dithering_fragment>\n' + q.end); } };
    m.customProgramCacheKey = () => L.map(q => q[0]).join('|'); return m;
  };
  const NOISE = '\n#ifndef NZ\n#define NZ\nfloat h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}\n#endif\n';
  K.NOISE = NOISE;
  /* clear bodies: nearly invisible face-on, stronger towards the edge, bright where they reflect a lamp */
  const glass = K.glass = (m, base, edge, pw = 2.2) => patch(m, 'glass' + base + edge + pw, { pre: `{float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),${pw.toFixed(2)});float sp=dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.333));float a=mix(${base.toFixed(3)},${edge.toFixed(3)},fr)*opacity;float w=clamp(sp*.42,0.,.75)*opacity;gl_FragColor=vec4(mix(mix(diffuseColor.rgb,diffuseColor.rgb*.45,fr),vec3(1.25),w/(w+a+1e-4)),clamp(a+w*(1.-a),0.,1.));}` });
  /* build a material from its short description; o.sel: highlight, o.win: cut-open window, o.pre: movement of the vertices */
  K.make = (set, name, o = {}) => {
    const d = Object.assign({}, AS[set].mats[name], o.mat || {}), q = { color: d.color === undefined ? 0xffffff : d.color, roughness: d.rough === undefined ? .5 : d.rough, metalness: d.metal || 0 }, phys = d.coat !== undefined;
    if (d.tex) { q.map = texOf(set, d.tex, 'c'); if (AS[set].tex[d.tex].n) { q.normalMap = texOf(set, d.tex, 'n'); q.normalScale = new T.Vector2(d.bump || 1, d.bump || 1); } } if (d.em) { q.emissive = new T.Color(1, 1, 1).multiplyScalar(d.em); if (d.tex) q.emissiveMap = q.map; else q.emissive = new T.Color(d.color || 0xffffff).multiplyScalar(d.em); }
    if (phys) { q.clearcoat = d.coat; q.clearcoatRoughness = d.coatr === undefined ? .2 : d.coatr; } if (d.two) q.side = T.DoubleSide; if (d.glass || d.op) { q.transparent = true; q.depthWrite = !!d.dw; if (d.op) q.opacity = d.op; }
    const m = new (phys ? T.MeshPhysicalMaterial : T.MeshStandardMaterial)(q);
    patch(m, d.flat ? 'a4f' : 'a4', { vh: 'attribute vec4 a4;varying vec4 vA4;varying vec3 vPw;', v: 'vA4=a4;vPw=position;', fh: 'varying vec4 vA4;varying vec3 vPw;' + NOISE, f: 'diffuseColor.rgb*=pow(vA4.yzw,vec3(2.2));', pre: d.flat ? '' : 'gl_FragColor.rgb*=mix(vec3(.10,.09,.10),vec3(1.),pow(vA4.x,.8));' });
    if (d.det) patch(m, 'det' + d.det, { f: `diffuseColor.rgb*=1.+${(+d.det[0]).toFixed(3)}*(n3(vPw*${(+d.det[1]).toFixed(1)})*2.-1.);` });
    if (d.code) patch(m, 'code' + name, { f: d.code }); if (d.ncode) patch(m, 'ncode' + name, { nm: d.ncode });
    if (d.glass) glass(m, ...d.glass);
    if (o.move) patch(m, 'mv' + o.move.id, { u: o.move.u, vh: Object.keys(o.move.u).map(k => `uniform ${o.move.u[k].value.isVector3 ? 'vec3' : 'float'} ${k};`).join('') + (o.move.vh || ''), v: o.move.v, vn: o.move.vn });
    if (o.win) patch(m, 'win' + o.win.id, { u: o.win.u, fh: Object.keys(o.win.u).map(k => `uniform ${o.win.u[k].value.isVector4 ? 'vec4' : 'float'} ${k};`).join(''), cut: o.win.f });
    if (o.sel) K.select(m, o.sel);
    m.name = name; return m;
  };
  K.select = (m, sel) => patch(m, 'sel', { u: { uSel: sel }, fh: 'uniform float uSel;', pre: '{float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),1.6);gl_FragColor.rgb+=uSel*vec3(.02,.55,.85)*(.10+.75*fr);}' });
  K.part = (set, part, o = {}) => { const g = new T.Group(); for (const [n, d] of Object.entries(AS[set].geo[part])) { const m = o.swap && o.swap[n] || K.make(set, n, o), x = new T.Mesh(geoOf(d), m), q = AS[set].mats[n] || {}; x.name = n; x.castShadow = !q.glass && !q.noshadow; x.receiveShadow = !q.glass; if (q.glass) x.renderOrder = q.order || 4; if (o.move || o.win) { x.frustumCulled = false; }
    if (o.move) { const dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); patch(dm, 'mvd' + o.move.id, { u: o.move.u, vh: 'attribute vec4 a4;' + Object.keys(o.move.u).map(k => `uniform ${o.move.u[k].value.isVector3 ? 'vec3' : 'float'} ${k};`).join('') + (o.move.vh || ''), v: o.move.v }); x.customDepthMaterial = dm; }
    x.userData.glass = !!q.glass; if (q.glass && q.two) { const b = m.clone(); b.userData.px = m.userData.px; b.onBeforeCompile = m.onBeforeCompile; b.customProgramCacheKey = m.customProgramCacheKey; b.side = T.BackSide; m.side = T.FrontSide; const y = new T.Mesh(x.geometry, b); y.renderOrder = (q.order || 4) - 2; y.name = n; g.add(y); }
    g.add(x); } return g; };
})();
/* ===== core/engine ===== */
/* One renderer for all tabs: plain white space, studio lighting, soft shadows, full 360 degree orbit. */
(function () {
  const T = THREE, K = LAB.kit, E = LAB.engine = { dirty: true, adaptive: true, stats: {} };
  let R, cam, ctl, canvas, box, overlay, sim = null, W = 1, H = 1, pr = 1, lvl = 0, zoomTo = null, flying = null, moved = false, env, svg;
  const v = new T.Vector3(), reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Photo studio: bright walls with large lamps, and dark panels that give metal and glass their contrast. */
  function studio() {
    const s = new T.Scene(), b = (c, i, w, h, d, x, y, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide, toneMapped: false })); m.position.set(x, y, z); s.add(m); };
    b(0xe9eef4, .50, 20, 12, 20, 0, 4, 0); b(0xf2f4f6, .55, 19.8, .1, 19.8, 0, -1.9, 0); b(0xffffff, 7, 6, .1, 5, -1, 9.6, 2); b(0xfff4e6, 8, .1, 5, 3.2, -9.6, 4.5, 3); b(0xeaf4ff, 5, .1, 6, 2.2, 9.6, 4, -2); b(0xffffff, 5, 3.4, 5, .1, 3.5, 4.5, 9.6); b(0xffffff, 4, 3, 5, .1, -4, 4, -9.6);
    for (const [x, z, w, d] of [[-9.4, -2.6, .1, 3.4], [9.4, 3.4, .1, 3.6], [-3.4, 9.4, 3.6, .1], [2.4, -9.4, 4.2, .1]]) b(0x1b2530, .8, w, 9, d, x, 3, z);
    const pm = new T.PMREMGenerator(R), t = pm.fromScene(s, .012).texture; pm.dispose(); s.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); return t;
  }
  E.init = (cv, stage, ov) => {
    canvas = cv; box = stage; overlay = ov; R = E.renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }); R.setClearColor(0xffffff, 1); R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = .82; R.outputEncoding = T.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.info.autoReset = false;
    pr = Math.min(2, Math.max(1, window.devicePixelRatio || 1)); if (pr < 1.5) pr = 1.5; /* also on ordinary screens, so that thin edges stay smooth; E.tune lowers it on slow devices */
    cam = E.camera = new T.PerspectiveCamera(28, 1, .1, 100); ctl = E.controls = new T.OrbitControls(cam, canvas); ctl.enableDamping = true; ctl.dampingFactor = .09; ctl.rotateSpeed = .6; ctl.panSpeed = .7; ctl.zoomSpeed = .8; ctl.addEventListener('start', () => { moved = true; zoomTo = null; flying = null; if (E.onGrab) E.onGrab(); }); ctl.addEventListener('change', () => { E.dirty = true; });
    env = studio();
    new ResizeObserver(() => E.resize()).observe(box); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); E.lost = true; }); canvas.addEventListener('webglcontextrestored', () => { E.lost = false; env = studio(); E.scenes.forEach(s => { s.environment = env; }); E.dirty = true; });
    let dn = null; canvas.addEventListener('pointerdown', e => { dn = [e.clientX, e.clientY, performance.now()]; }); window.addEventListener('pointerup', e => { if (!dn) return; const q = dn; dn = null; if (Math.hypot(e.clientX - q[0], e.clientY - q[1]) < 6 && performance.now() - q[2] < 500 && e.target === canvas) tap(e); }); E.resize();
  };
  /* A tap on a model: the open tab decides what happens. */
  const ray = new T.Raycaster(); ray.params.Line.threshold = .02;
  function tap(e) { if (!sim || !sim.tap) return; const r = canvas.getBoundingClientRect(); const x = e.clientX - r.left, y = e.clientY - r.top; sim.tap(E.pick(x, y), p => { v.copy(p).project(cam); return Math.hypot((v.x * .5 + .5) * W - x, (-v.y * .5 + .5) * H - y); }); }
  /* what lies under a point of the picture; places that are cut away are skipped */
  E.pick = (x, y) => { cam.updateMatrixWorld(); ray.setFromCamera({ x: x / W * 2 - 1, y: 1 - y / H * 2 }, cam); const shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; }; return ray.intersectObjects(sim.targets(), true).filter(h => shown(h.object) && !(h.object.userData.gone && h.object.userData.gone(h.object.worldToLocal(h.point.clone())))); };
  E.scenes = new Set();
  E.stage = () => {
    const s = new T.Scene(), root = new T.Group(); s.environment = env; E.scenes.add(s); s.add(root); const k = new T.DirectionalLight(0xfff6ea, 2.3); k.position.set(-1.7, 4.4, 2.6); k.target.position.set(0, .4, 0); s.add(k.target, k); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); const c = k.shadow.camera; c.left = -1.9; c.right = 1.9; c.top = 2.0; c.bottom = -1.7; c.near = 1.5; c.far = 9; k.shadow.bias = -.0005; k.shadow.normalBias = .006; k.shadow.radius = 4;
    const f = new T.DirectionalLight(0xe6f0ff, .5); f.position.set(3, 2.2, -3.2); s.add(f);
    /* floor: the page white, darker only where the plinth keeps light away */
    const fl = new T.Mesh(new T.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 p;void main(){vec2 q=p-vec2(.06,-.06);float d=length(q)-1.30;float a=.30*exp(-max(d,0.)*14.)+.055*exp(-max(d,0.)*3.2);a*=smoothstep(3.6,2.4,length(p));gl_FragColor=vec4(.16,.22,.30,a);}' })); fl.position.y = -.121; fl.renderOrder = -2; s.add(fl);
    return { scene: s, root };
  };
  E.setSim = s => { sim = s; overlay.textContent = ''; moved = false; if (s) { s.labels.forEach(l => { l.el = null; l.w = 0; l._sel = undefined; }); E.home(true); } E.dirty = true; };
  const insets = () => H < 420 ? [42, 44] : [40, 48];
  function homePose() { const c = sim.cam, [a, b] = insets(), asp = W / H, n = K.clamp((1.25 - asp) / .6, 0, 1); cam.fov = K.lerp(28, 40, n); const tv = Math.tan(cam.fov * Math.PI / 360), w = K.lerp(c.w, c.wNarrow || c.w, n), d = Math.max(w / 2 / (tv * asp), c.h / 2 / (tv * (H - a - b) / H)), t = new T.Vector3(...c.target); if (n > .5 && c.tNarrow) t.set(...c.tNarrow); return { t, p: new T.Vector3(...c.dir).normalize().multiplyScalar(d).add(t), d }; }
  E.home = now => { if (!sim) return; const q = homePose(); moved = false; zoomTo = null; ctl.minDistance = q.d * .07; ctl.maxDistance = q.d * 1.9; ctl.minPolarAngle = .03; ctl.maxPolarAngle = 2.3; if (now || reduced()) { ctl.target.copy(q.t); cam.position.copy(q.p); ctl.update(); flying = null; } else flying = { u: 0, p0: cam.position.clone(), t0: ctl.target.clone(), ...q }; E.dirty = true; };
  /* fly to one part: point, direction from which it is seen, width of the picture */
  E.focus = (t, dir, w) => { const asp = W / H, n = K.clamp((1.25 - asp) / .6, 0, 1); cam.fov = K.lerp(28, 40, n); const tv = Math.tan(cam.fov * Math.PI / 360), [a, b] = insets(), d = Math.max(w / 2 / (tv * asp), w * .30 / (tv * (H - a - b) / H)), q = { t: t.clone(), p: dir.clone().normalize().multiplyScalar(d).add(t), d }; if (q.p.y < .06) q.p.y = .06; moved = true; zoomTo = null; if (reduced()) { ctl.target.copy(q.t); cam.position.copy(q.p); flying = null; } else flying = { u: 0, p0: cam.position.clone(), t0: ctl.target.clone(), slow: 1, ...q }; E.dirty = true; };
  E.land = () => { if (flying) { flying.u = 1 - 1e-6; E.cameraTick(.01); } };
  E.zoom = k => { moved = true; flying = null; const d = cam.position.distanceTo(ctl.target); zoomTo = K.clamp((zoomTo || d) * k, ctl.minDistance, ctl.maxDistance); E.dirty = true; };
  E.orbit = (da, dp) => { moved = true; flying = null; const o = cam.position.clone().sub(ctl.target), s = new T.Spherical().setFromVector3(o); s.theta += da; s.phi = K.clamp(s.phi + dp, ctl.minPolarAngle, ctl.maxPolarAngle); cam.position.copy(ctl.target).add(o.setFromSpherical(s)); E.dirty = true; };
  E.resize = () => { if (!R) return; const r = box.getBoundingClientRect(); W = Math.max(2, Math.round(r.width)); H = Math.max(2, Math.round(r.height)); R.setPixelRatio(pr); R.setSize(W, H, false); if (sim && !moved) E.home(true); E.dirty = true; if (sim) E.render(); };
  E.cameraTick = dt => {
    if (flying) { flying.u = Math.min(1, flying.u + dt / (flying.slow ? 1.25 : .7)); const k = K.smooth(flying.u); /* swing round the model instead of flying through it */ const a = new T.Spherical().setFromVector3(flying.p0.clone().sub(flying.t0)), b = new T.Spherical().setFromVector3(flying.p.clone().sub(flying.t)); let d = b.theta - a.theta; d -= Math.round(d / 6.28318531) * 6.28318531; ctl.target.lerpVectors(flying.t0, flying.t, k); cam.position.setFromSpherical(new T.Spherical(K.lerp(a.radius, b.radius, k), K.lerp(a.phi, b.phi, k), a.theta + d * k)).add(ctl.target); if (flying.u >= 1) flying = null; E.dirty = true; }
    if (zoomTo) { const o = cam.position.clone().sub(ctl.target), d = o.length(), n = reduced() ? zoomTo : d + (zoomTo - d) * Math.min(1, dt * 9); cam.position.copy(ctl.target).add(o.setLength(n)); if (Math.abs(n - zoomTo) < zoomTo * .002) zoomTo = null; E.dirty = true; }
    if (sim) { const p = 1.35, c = sim.cam.target, t = ctl.target, ox = t.x, oy = t.y, oz = t.z; t.set(K.clamp(ox, c[0] - p, c[0] + p), K.clamp(oy, .05, 2.3), K.clamp(oz, c[2] - p, c[2] + p)); cam.position.x += t.x - ox; cam.position.y += t.y - oy; cam.position.z += t.z - oz; }
    ctl.enableDamping = !flying; ctl.update(); if (cam.position.y < .03) { cam.position.y = .03; cam.lookAt(ctl.target); }
  };
  E.render = () => {
    if (!sim || E.lost) return; R.info.reset(); cam.aspect = W / H; const [a, b] = insets(), d = cam.position.distanceTo(ctl.target); cam.setViewOffset(W, H, 0, (b - a) / 2, W, H); cam.near = Math.max(.012, d * .05); cam.far = d + 9; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); R.render(sim.scene, cam); { const p = cam.position, q = ctl.target, k = p.x * 3.1 + p.y * 5.7 + p.z * 7.3 + q.x * 11 + q.y * 13 + q.z * 17; if (sim.sight && Math.abs(k - (E._pose || 0)) < 1e-3) sim.sight(cam, E.settled); E._pose = k; } layoutLabels(); E.stats.calls = R.info.render.calls; E.stats.tris = R.info.render.triangles; E.dirty = false;
  };
  /* Labels in the manner of an anatomy chart: names stand in two columns, a thin line leads to a dot on the exact spot.
     On narrow screens the dots carry numbers and only the chosen part shows its name. */
  const NS = 'http://www.w3.org/2000/svg', nrm = new T.Vector3(), eye = new T.Vector3();
  function layoutLabels() {
    const narrow = W < 620, L = [], R_ = [], cap = document.querySelector('.caption'), top = Math.max(16, cap && cap.offsetHeight > 8 && cap.textContent.trim() ? cap.offsetTop + cap.offsetHeight + 10 : 16), bot = H - 62;
    if (!svg || svg.parentNode !== overlay) { svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'lines'); overlay.appendChild(svg); }
    for (const l of sim.labels) {
      if (!l.el) { const e = l.el = document.createElement('button'); e.type = 'button'; e.tabIndex = -1; e.className = 'lb'; e.textContent = l.text; e.onclick = () => l.pick && l.pick(); overlay.appendChild(e); l.pl = document.createElementNS(NS, 'path'); l.dot = document.createElementNS(NS, 'circle'); l.dot.setAttribute('r', 3.4); svg.append(l.pl, l.dot); l.num = document.createElement('button'); l.num.type = 'button'; l.num.tabIndex = -1; l.num.className = 'num'; l.num.textContent = l.n; l.num.onclick = e.onclick; overlay.appendChild(l.num); }
      let on = l.on() && (!l.behind || l.sel()); if (on) { l.at(v); if (l.normal) { l.normal(nrm); eye.copy(cam.position).sub(v).normalize(); if (nrm.dot(eye) < -.12) on = false; } v.project(cam); if (v.z > 1 || Math.abs(v.x) > .97 || Math.abs(v.y) > .93) on = false; }
      l.vis = on; const big = on && (!narrow || l.sel()); l.el.style.display = big ? '' : 'none'; l.pl.style.display = l.dot.style.display = big ? '' : 'none'; l.num.style.display = on && narrow && !l.sel() ? '' : 'none'; if (!on) continue;
      l.x = (v.x * .5 + .5) * W; l.y = (-v.y * .5 + .5) * H; if (narrow) l.num.style.transform = `translate(${(l.x - 11).toFixed(1)}px,${(l.y - 11).toFixed(1)}px)`; if (!big) continue;
      const sel = l.sel(); if (l._sel !== sel) { l._sel = sel; l.el.classList.toggle('on', sel); l.pl.classList.toggle('on', sel); l.dot.classList.toggle('on', sel); } if (!l.w) { l.w = l.el.offsetWidth; l.h = l.el.offsetHeight; } if (!narrow && !sel && (l.x < l.w + 26 && l.x < W / 2 || l.x > W - l.w - 26 && l.x > W / 2)) { l.el.style.display = l.pl.style.display = l.dot.style.display = 'none'; continue; }
      if (!l.side) l.side = l.x < W / 2 ? -1 : 1; else if (l.x < W / 2 - 40) l.side = -1; else if (l.x > W / 2 + 40) l.side = 1; (l.side < 0 ? L : R_).push(l);
    }
    const step = narrow ? 30 : 27, cnt = Math.max(1, Math.floor((bot - top) / step)); for (const [A, B, s] of [[L, R_, 1], [R_, L, -1]]) if (A.length > cnt || A.length > B.length + 5) { A.sort((a, b) => s * (b.x - a.x)); while (A.length > cnt || A.length > B.length + 5) B.push(A.shift()); }
    for (const [A, s] of [[L, -1], [R_, 1]]) {
      A.sort((a, b) => a.y - b.y); const n = A.length; if (!n) continue; const y = A.map(a => K.clamp(a.y, top + 12, bot - 12)); for (let k = 0; k < 30; k++) for (let i = 1; i < n; i++) { const o = step - (y[i] - y[i - 1]); if (o > 0) { y[i - 1] -= o / 2; y[i] += o / 2; } } y[0] = Math.max(y[0], top + 12); for (let i = 1; i < n; i++) y[i] = Math.max(y[i], y[i - 1] + step); y[n - 1] = Math.min(y[n - 1], bot - 12); for (let i = n - 2; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] - step);
      A.forEach((a, i) => { let x = s < 0 ? 14 : W - 14 - a.w; if (narrow) x = K.clamp(a.x + (a.x < W / 2 ? 26 : -26 - a.w), 6, W - a.w - 6); const yy = y[i], ex = s < 0 || narrow && a.x > W / 2 ? x + a.w : x, kx = ex + (ex < a.x ? 14 : -14); a.el.style.transform = `translate(${x.toFixed(1)}px,${(yy - a.h / 2).toFixed(1)}px)`; a.pl.setAttribute('d', `M${ex.toFixed(1)} ${yy.toFixed(1)}H${kx.toFixed(1)}L${a.x.toFixed(1)} ${a.y.toFixed(1)}`); a.dot.setAttribute('cx', a.x.toFixed(1)); a.dot.setAttribute('cy', a.y.toFixed(1)); });
    }
  }
  let acc = 0, cnt = 0; // step quality down on slow devices instead of dropping frames
  E.tune = ms => { if (!E.adaptive) return; acc += ms; if (++cnt < 45) return; const a = acc / cnt; acc = cnt = 0; if (a > 34 && lvl < 3) { lvl++; if (lvl === 2) { pr = 1; E.resize(); } if (lvl === 3) { pr = .75; E.scenes.forEach(s => s.traverse(o => { if (o.isDirectionalLight) o.castShadow = false; })); E.resize(); } E.dirty = true; } E.stats.level = lvl; };
  E.disposeSim = s => { E.scenes.delete(s.scene); s.scene.traverse(o => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; } }); (s.own || []).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); };
})();
/* ===== the organism viewer ===== */
/* One large model per tab. Every part of a model can be chosen by a click on it, on its label or on its button.
   An organism gives: make(c) builds the model and returns tick(dt) ; parts: the list of what can be chosen. */
(function () {
  const T = THREE, LAB = window.LAB, K = LAB.kit, E = LAB.engine, V = (x, y, z) => new T.Vector3(x, y, z), clamp = K.clamp, lerp = K.lerp; LAB.tabs = [];
  const PI2 = Math.PI * 2, wrap = a => Math.abs(((a + Math.PI) % PI2 + PI2) % PI2 - Math.PI);
  /* Ways to open a model. Each has the colour code that leaves the cut part out and the same rule for clicks. */
  const CUT = {
    wedgeX: (c, w, ok) => ({ id: 'wx', u: { uC: { value: c }, uW: w }, f: 'if(uW>.004){float q=atan(vPw.y,vPw.z)-uC;q=abs(mod(q+PI,PI2)-PI);if(q<uW)discard;}', gone: p => w.value > .004 && wrap(Math.atan2(p.y, p.z) - c) < w.value }),
    wedgeY: (c, w, lo = -9, hi = 9) => ({ id: 'wy', u: { uC: { value: c }, uW: w, uL: { value: lo }, uH: { value: hi } }, f: 'if(uW>.004&&vPw.y>uL&&vPw.y<uH){float q=atan(vPw.x,vPw.z)-uC;q=abs(mod(q+PI,PI2)-PI);if(q<uW)discard;}', gone: p => w.value > .004 && p.y > lo && p.y < hi && wrap(Math.atan2(p.x, p.z) - c) < w.value }),
    window: (o, e) => ({ id: 'wo', u: { uE: { value: new T.Vector4(...e) }, uO: o }, f: 'if(uO>.01&&vPw.z>0.){vec2 q=abs((vPw.xy-uE.xy)/(uE.zw*uO));q*=q;q*=q;if(q.x+q.y<1.)discard;}', gone: p => o.value > .01 && p.z > 0 && ((p.x - e[0]) / (e[2] * o.value)) ** 4 + ((p.y - e[1]) / (e[3] * o.value)) ** 4 < 1 })
  };
  /* a round tube along a moving line: at(t) gives the point, r(t) the radius */
  const bendy = (mat, n, k = 9) => { const g = new T.BufferGeometry(), P = new Float32Array(n * k * 3), N = new Float32Array(n * k * 3), I = [], c = [], a = V(), b = V(), t = V(), q = V(); for (let i = 0; i < n - 1; i++) for (let j = 0; j < k; j++) { const h = (j + 1) % k; I.push(i * k + j, i * k + h, (i + 1) * k + h, i * k + j, (i + 1) * k + h, (i + 1) * k + j); }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setIndex(I); const m = new T.Mesh(g, mat); m.frustumCulled = false; m.castShadow = true; for (let i = 0; i < n; i++) c.push(V());
    m.shape = (at, r) => { for (let i = 0; i < n; i++) at(i / (n - 1), c[i]); a.set(.31, .87, .39); for (let i = 0; i < n; i++) { t.copy(c[Math.min(i + 1, n - 1)]).sub(c[Math.max(i - 1, 0)]).normalize(); a.addScaledVector(t, -a.dot(t)).normalize(); b.crossVectors(t, a); const R = typeof r === 'function' ? r(i / (n - 1)) : r; for (let j = 0; j < k; j++) { const w = j / k * PI2; q.copy(a).multiplyScalar(Math.cos(w)).addScaledVector(b, Math.sin(w)); q.toArray(N, (i * k + j) * 3); q.multiplyScalar(R).add(c[i]).toArray(P, (i * k + j) * 3); } } g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.computeBoundingSphere(); }; m.pts = c; return m; };
  /* many small equal bodies */
  const swarm = (par, geo, mat, n) => { const o = new T.InstancedMesh(geo, mat, n), M = new T.Matrix4(), Q = new T.Quaternion(), S = V(), X = V(1, 0, 0); o.frustumCulled = false; o.raycast = () => { }; par.add(o); return { o, put(i, p, k = 1, dir) { if (dir) Q.setFromUnitVectors(X, dir); else Q.identity(); S.setScalar(Math.max(k, 1e-5)); M.compose(p, Q, S); o.setMatrixAt(i, M); }, done() { o.instanceMatrix.needsUpdate = true; } }; };
  const dye = (c, o = {}) => new T.MeshPhysicalMaterial(Object.assign({ color: new T.Color(c), roughness: .35, clearcoat: .6, clearcoatRoughness: .2 }, o));

  function build(def, P) {
    const { scene, root } = E.stage(), s = { scene, root, own: [], labels: [], cam: def.cam, P, open: 0, t: 0, sel: {}, el: 0 }, g = new T.Group(); s.g = g; root.add(g);
    const deck = K.part('stand', 'deck'); deck.children.forEach(m => { m.castShadow = false; }); scene.add(deck); const by = {}; def.parts.forEach(p => { by[p.id] = p; s.sel[p.id] = { value: 0 }; });
    const c = { g, root, s, sel: s.sel, CUT, bendy: (id, col, n, k, o) => { const m = dye(col, o); if (id) K.select(m, s.sel[id]); s.own.push(m); const b = bendy(m, n, k); b.userData.id = id; return b; }, swarm: (par, geo, col, n, o) => { const m = dye(col, o); s.own.push(m); return swarm(par, geo, m, n); }, faces: [],
      /* put a modelled part into the scene; id: which part of the list it belongs to */
      add(name, id, o = {}, par = g) { const x = K.part(def.key, name, Object.assign({ sel: id && s.sel[id] }, o)); x.traverse(m => { if (m.isMesh) { m.userData = { id, veil: o.veil, glass: m.userData.glass, gone: o.win && o.win.gone }; if (o.win && m.castShadow) c.shells.push(m); } }); par.add(x); return x; }, shells: [],
      rod(a, b, grip = true) { const r = K.part('stand', 'rod'), f = K.part('stand', 'foot'), d = V().subVectors(b, a), l = d.length(); r.scale.set(1, l, 1); r.position.copy(a); r.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); f.position.set(a.x, 0, a.z); root.add(r, f); if (grip) { const h = K.part('stand', 'grip'); h.position.copy(b); h.quaternion.copy(r.quaternion); root.add(h); } } };
    s.targets = () => [g]; const live = def.make(c); s.live = live; scene.updateMatrixWorld(true);
    /* every label point is moved to the nearest corner of the surface that it names */
    { const w = V(), b = V(), L = V(); for (const p of def.parts) { if (live.at && live.at[p.id] || p.fix) continue; const h = p.on ? live.spots[p.on] : g; h.updateMatrixWorld(true); w.set(...p.at); h.localToWorld(w); let d0 = .06; s.targets().forEach(r => r.traverse(m => { const u = m.userData; if (!m.isMesh || !m.visible || (u.sort ? 0 : u.id !== p.id) || !m.geometry.attributes.position) return; L.copy(w); m.worldToLocal(L); const A = m.geometry.attributes.position.array; for (let i = 0; i < A.length; i += 3) { const x = A[i] - L.x, y = A[i + 1] - L.y, z = A[i + 2] - L.z, q = x * x + y * y + z * z; if (q < d0 && (!u.sort || u.sort({ x: A[i], y: A[i + 1], z: A[i + 2] }) === p.id)) { d0 = q; b.set(A[i], A[i + 1], A[i + 2]); m.localToWorld(b); } } })); if (d0 < .06) p.at = h.worldToLocal(b).toArray(); } }
    const W = V(), Q = V(), holder = p => p.on ? live.spots[p.on] : g;
    s.point = (p, v) => { if (live.at && live.at[p.id]) live.at[p.id](v); else { v.set(...p.at); if (live.warp) live.warp(v); } return holder(p).localToWorld(v); };
    s.dir = (p, v) => { v.set(...(p.dir || p.n || [.2, .2, 1])); return p.free ? v.normalize() : v.transformDirection(holder(p).matrixWorld); };
    s.labels = def.parts.map((p, i) => ({ n: i + 1, text: p.name, at: v => s.point(p, v), normal: p.n && (v => v.set(...p.n).transformDirection(holder(p).matrixWorld)), sel: () => P.part === p.id, p, on: () => P.names === 'on' && !(live.busy && live.busy()) && !(live.off && live.off(p.id)) && (!p.inside || s.open > .55) && !(s.open > .12 && !p.inside && !p.on && live.cut && live.cut(p.at)) && !(p.hide && s.open > .3) && !(p.when && !p.when(P)), pick: () => s.choose(p.id) }));
    s.by = by; s.choose = () => { };
    /* a click close to the dot of a part counts for that part */
    s.tap = (h, far) => { const near = P.names === 'quiz' ? s.ask && by[s.ask] : (s.labels.filter(l => l.vis && far(s.point(l.p, W)) < 13)[0] || {}).p; if (near && far(s.point(near, W)) < 24 && !(P.names === 'quiz' && hidden({ p: near, at: v => s.point(near, v) }, E.camera))) { s.choose(near.id); return; } const id = x => { const u = x.object.userData; return u.sort ? u.sort(x.object.worldToLocal(x.point.clone())) : u.id; }, k = h.find(id); if (!k) return; const solid = id(k) !== 'oral' && h.find(x => id(x) && !x.object.userData.veil); s.choose(id(solid || k)); };
    s.look = id => { const p = by[id]; if (!p) { E.home(); return; } if (p.look) g.localToWorld(W.set(...p.look)); else s.point(p, W); s.dir(p, Q); E.focus(W, Q, p.w || .8); };
    s.openView = () => { const o = def.openView; if (o) { const q = V(...o.at); g.localToWorld(q); E.focus(q, V(...o.dir), o.w); } else E.home(); };
    s.tick = dt => { s.t += dt; s.open = Math.abs(P.open / 100 - s.open) < .002 ? P.open / 100 : s.open + (P.open / 100 - s.open) * Math.min(1, dt * 5); const lit = P.names === 'quiz' ? s.mark : P.part; s.el += dt; for (const k in s.sel) { const w = k === lit ? (s.el < 2.4 ? .45 + .35 * Math.sin(s.el * 5.2 - 1.2) : .16) : 0, u = s.sel[k]; u.value += (w - u.value) * Math.min(1, dt * 7); if (u.value < .002) u.value = 0; } const shut = s.open < .02; c.shells.forEach(m => { m.castShadow = shut; }); live.tick(dt, s.open, P.act, s.t); };
    /* names of parts that lie behind something else are left out; one part is tested in each picture once the camera rests */
    const eye = V(), ray = new T.Raycaster(), hidden = (l, cam) => { l.at(W); eye.copy(cam.position); const d = W.distanceTo(eye); Q.copy(W).sub(eye).normalize(); ray.set(eye, Q); ray.far = d - .05; const id = l.p.id; return ray.intersectObjects(s.targets(), true).some(h => { const u = h.object.userData; if (u.glass || u.veil || !u.id) return false; for (let o = h.object; o; o = o.parent) if (!o.visible) return false; if (u.gone && u.gone(h.object.worldToLocal(h.point.clone()))) return false; return (u.sort ? u.sort(h.object.worldToLocal(h.point.clone())) : u.id) !== id; }); }; let turn = 0;
    s.sight = (cam, all) => { for (let i = 0; i < (all ? s.labels.length : 1); i++) { const l = s.labels[turn++ % s.labels.length]; l.behind = l.on() && hidden(l, cam); } };
    s.start = act => { s.at0 = s.t; if (live.start) live.start(act); }; s.tick(0); return s;
  }
  LAB.life = def => LAB.tabs.push({ def, title: def.title, build: P => build(def, P) });
  LAB.tool = { V, CUT, swarm, dye, PI2, wrap };
})();
/* ===== the six organisms ===== */
/* Lengths are free units: about 2.4 for the longest side of each model. */
(function () {
  const T = THREE, LAB = window.LAB, K = LAB.kit, { V, PI2 } = LAB.tool, { sin, cos, PI, max, min, abs, sqrt } = Math, lerp = K.lerp, clamp = K.clamp, step = K.step;
  const drops = (r, a = 10, b = 7) => new T.SphereGeometry(r, a, b);

  /* ---------- 1 bacterium ---------- */
  LAB.life({
    key: 'bact', title: 'Bacterium', sci: 'Escherichia coli', explain: 'One single cell without a nucleus. Millions of them live in your intestine. Click any part to fly close to it.',
    facts: { size: '0.002 mm long', cells: 'one', nucleus: 'none', food: 'takes in dissolved food', group: 'Monera' }, cam: { target: [-.42, .80, 0], dir: [.12, .30, 1], w: 3.75, h: 1.75, wNarrow: 3.5 }, openView: { at: [0, .03, .1], dir: [.12, .42, 1], w: 2.75 },
    acts: [['rest', 'Rest'], ['swim', 'Swim'], ['turn', 'Tumble']], actText: { swim: 'The flagella turn together like one screw and push the cell forward. Real ones turn about 100 times a second; here you see them slowed down.', turn: 'Some motors turn the other way. The bundle flies apart, the cell tumbles, and then it swims off in a new direction.' },
    note: 'E. coli, about 500 000 times larger than life. Colours are added. The stand holds the cell still.',
    parts: [
      { id: 'caps', name: 'Capsule', at: [.35, .555, .05], n: [0, 1, .1], dir: [.1, .35, 1], w: 1.5, s: 'A soft slimy coat keeps the cell moist.', t: 'The capsule is a soft layer of slime outside the wall. It keeps the cell from drying out and helps it to stick to surfaces. Not every bacterium has one.' },
      { id: 'wall', name: 'Cell wall', at: [.74, .30, .33], n: [.2, .6, .7], w: .95, s: 'A firm wall gives the cell its rod shape.', t: 'The cell wall is firm and gives the cell its shape. Without it, the water that flows in would burst the cell. It is not made of cellulose as in plants.' },
      { id: 'memb', name: 'Cell membrane', at: [-.1, .395, -.14], inside: 1, dir: [.05, .25, 1], w: .55, s: 'A thin double layer decides what goes in and out.', t: 'The membrane lies just under the wall. It is a double layer of fat molecules, which you can see at the cut edge. The purple proteins in it let chosen substances in and out.' },
      { id: 'dna', name: 'DNA (nucleoid)', at: [-.05, .02, .22], inside: 1, dir: [.1, .4, 1], w: 1.0, s: 'One long loop of DNA lies free in the cell.', t: 'All instructions of the cell are on one long, folded loop of DNA. It lies free in the cell, with no membrane round it. A cell without a true nucleus is called prokaryotic.' },
      { id: 'plas', name: 'Plasmid', at: [.80, .10, .15], inside: 1, dir: [.2, .4, 1], w: .42, s: 'A small extra ring of DNA.', t: 'Plasmids are small extra rings of DNA. Bacteria can pass them on to each other, for example a ring that protects them from an antibiotic.' },
      { id: 'ribo', name: 'Ribosomes', at: [.42, -.12, .27], inside: 1, dir: [.1, .4, 1], w: .36, s: 'Thousands of tiny makers of protein.', t: 'Ribosomes build proteins. They are the only small organs of this cell: there are no mitochondria and no chloroplasts. A real cell has thousands of them, far more than are shown.' },
      { id: 'gran', name: 'Food store', at: [.62, -.15, .24], inside: 1, dir: [.1, .4, 1], w: .42, s: 'Grains of stored food.', t: 'Grains of stored food. The cell uses them when there is nothing to eat outside.' },
      { id: 'pili', name: 'Pili', at: [.98, .30, .20], n: [.7, .5, .4], w: .7, s: 'Short fine hairs that hold on to surfaces.', t: 'Pili are short, fine hairs. With them the cell holds on to a surface or to another cell. They do not move the cell.' },
      { id: 'flag', name: 'Flagella', at: [-1.75, 0, 0], dir: [.1, .25, 1], w: 1.7, s: 'Long threads that turn and push the cell.', t: 'Flagella are long, wavy threads. They do not beat like a whip. Each one turns at its base like the screw of a ship and pushes the cell through the water.' },
      { id: 'motor', name: 'Flagellum motor', at: [-.52, .46, -.05], inside: 1, look: [-.52, .40, 0], dir: [-.1, .5, 1], w: .40, s: 'Rings in the wall turn the thread.', t: 'At the base of each flagellum sits a motor made of protein rings. It stands in the wall and membrane and really turns round, like a wheel on an axle.' }],
    make(c) {
      const { g, sel, CUT, s } = c; g.position.y = .80; const C = .62, w = [0, 1, 2].map(() => ({ value: 0 })), W = i => CUT.wedgeX(C, w[i]);
      c.add('caps', 'caps', { win: W(0), veil: 1 }); c.add('wall', 'wall', { win: W(1) }); c.add('walli', 'wall', { win: W(1) }); c.add('pili', 'pili', { win: W(1) }); c.add('memb', 'memb', { win: W(2) }); c.add('membi', 'memb', { win: W(2) }); for (const [n, i] of [['dna', 'dna'], ['ribo', 'ribo'], ['plas', 'plas'], ['gran', 'gran']]) c.add(n, i);
      const F = []; [['fcaps', 'caps', 0], ['fwall', 'wall', 1], ['fmemb', 'memb', 2]].forEach(([n, id, i]) => [-1, 1].forEach(k => F.push([c.add(n, id), i, k])));
      c.rod(V(0, 0, 0), V(0, .80 - .52, 0));
      /* flagella: a wave runs from the base to the tip */
      const base = [[-.52, 1.70], [-.86, 2.35], [-.30, 2.75], [-.78, -1.75], [-.10, -2.6], [-.98, .1]], R = .47, L = base.map(([x, a], i) => { const e = max(0, abs(x) - .60), q = sqrt(R * R - e * e), p = V(x, q * sin(a), q * cos(a)), n = V(e * Math.sign(x), p.y, p.z).normalize(), m = c.add('motor', 'motor'), t = c.bendy('flag', '#8fd6c0', 130, 8, { roughness: .4 }); m.position.copy(p).addScaledVector(n, -.014); m.quaternion.setFromUnitVectors(V(0, 1, 0), n); g.add(t); return { p, n, m, t, i, q: new T.Quaternion().copy(m.quaternion), y: (i % 3 - 1) * .035, z: ((i * 2) % 5 - 2) * .025 }; });
      const specks = c.swarm(g, drops(.011), '#7aa7c4', 90, { transparent: true, opacity: .55 }), r = K.rng(5), S = Array.from({ length: 90 }, () => { const a = r() * PI2, q = .68 + r() * .45; return V(r() * 4 - 2.4, q * sin(a) * .8, q * cos(a)); }), p = V(), a = V(), b = V(); let ph = 0, bun = 1, sp = 0;
      return { spots: {}, cut: q => W(0).gone({ x: q[0], y: q[1], z: q[2] }), at: { flag: v => v.copy(L[0].t.pts[92]), motor: v => v.copy(L[0].p).addScaledVector(L[0].n, .02) },
        tick(dt, o, act) {
          w[0].value = o * 1.30; w[1].value = o * 1.16; w[2].value = o * 1.02; F.forEach(([m, i, k]) => { m.visible = o > .01; m.rotation.x = -(C + k * w[i].value); });
          const vS = act === 'swim' ? 1 : act === 'turn' ? .6 : 0; sp += (vS - sp) * min(1, dt * 2.5); bun += ((act === 'turn' ? 0 : 1) - bun) * min(1, dt * 1.6); ph += dt * sp * 13; const B = K.smooth(bun);
          for (const f of L) { f.m.quaternion.copy(f.q).multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), ph * (act === 'turn' && f.i % 2 ? -1 : 1))); f.t.shape((u, v) => { const l = u * 1.0, e = 1 - u; /* smooth line from the wall to the common bundle */ const x1 = f.p.x + f.n.x * .2, y1 = f.p.y + f.n.y * .16, z1 = f.p.z + f.n.z * .16, x2 = min(f.p.x - .35, -1.12), x3 = -2.30; a.set(e * e * e * f.p.x + 3 * e * e * u * x1 + 3 * e * u * u * x2 + u * u * u * x3, e * e * e * f.p.y + 3 * e * e * u * y1 * 1.25 + 3 * e * u * u * (y1 * .32) + u * u * u * f.y, e * e * e * f.p.z + 3 * e * e * u * z1 * 1.25 + 3 * e * u * u * (z1 * .32) + u * u * u * f.z); b.copy(f.p).addScaledVector(f.n, l * 1.05); b.x -= l * l * .75 + l * .2; v.copy(a).lerp(b, 1 - B); const h = .062 * step(u, .10, .42), k = u * 25 - ph + (1 - B) * f.i * 1.7; v.y += h * cos(k); v.z += h * sin(k); }, u => .0135 * (1 - .35 * u)); }
          S.forEach((q, i) => { q.x -= dt * sp * .75 * bun; if (q.x < -2.5) q.x += 4; specks.put(i, q, step(q.x, -2.5, -2.1) * (1 - step(q.x, 1.2, 1.5)) * min(1, sp * 3)); }); specks.done();
        } };
    }
  });

  /* ---------- 2 paramecium ---------- */
  LAB.life({
    key: 'para', title: 'Paramecium', sci: 'Paramecium caudatum', explain: 'One cell that does everything a body does: it swims, eats, digests and pumps out water. It lives in ponds.',
    facts: { size: '0.25 mm long', cells: 'one', nucleus: 'yes, two', food: 'eats bacteria', group: 'Protista' }, cam: { target: [0, .74, 0], dir: [.12, .16, 1], w: 2.95, h: 1.45, wNarrow: 2.75 }, openView: { at: [0, .02, 0], dir: [.05, .16, 1], w: 2.6 },
    acts: [['rest', 'Rest'], ['swim', 'Swim'], ['feed', 'Feed'], ['pump', 'Pump water']], actText: { swim: 'Waves of beating cilia run over the body and drive it forward, blunt end first.', feed: 'Cilia sweep bacteria along the groove into the mouth. At its end they are packed into a food vacuole, which travels through the cell.', pump: 'The canals collect water, the round vacuole fills, and then it squeezes the water out. The two pumps take turns.' },
    note: 'About 4000 times larger than life. The real cell is almost clear; colours are added.',
    parts: [
      { id: 'cilia', name: 'Cilia', at: [.45, .435, .02], n: [0, 1, 0], dir: [.1, .5, 1], w: .55, s: 'Thousands of tiny beating hairs.', t: 'Cilia are tiny hairs all over the cell. They beat one after the other, so waves run over the body. They move the cell and sweep in food.' },
      { id: 'pell', name: 'Pellicle', at: [-.55, .31, .08], n: [0, .9, .3], dir: [-.1, .35, 1], w: .7, s: 'A firm but bendable skin.', t: 'The pellicle is a firm but bendable skin. It keeps the slipper shape and still lets the cell squeeze through narrow gaps.' },
      { id: 'oral', name: 'Oral groove', at: [.62, .06, .22], n: [.1, 0, 1], dir: [.2, .05, 1], w: 1.0, s: 'A groove that leads food to the mouth.', t: 'The oral groove is a shallow channel. Its cilia make a current that carries bacteria towards the mouth.' },
      { id: 'gullet', name: 'Mouth and gullet', at: [-.12, -.08, .16], n: [.1, 0, 1], dir: [.35, -.02, 1], w: .55, s: 'Food goes in here.', t: 'The groove ends in the mouth. A short funnel, the gullet, leads into the cell. At its inner end food is packed into bubbles.' },
      { id: 'food', name: 'Food vacuole', at: [0, 0, 0], inside: 1, dir: [.1, .2, 1], w: .42, s: 'A bubble in which food is digested.', t: 'Each food vacuole is a small stomach. It holds the bacteria that were eaten and travels round the cell while they are digested. It gets smaller on the way.' },
      { id: 'macro', name: 'Large nucleus', at: [.24, .14, .10], inside: 1, dir: [.1, .2, 1], w: .7, s: 'Runs the daily life of the cell.', t: 'The large nucleus, the macronucleus, controls daily life: moving, feeding and growing. A cell with a true nucleus is called eukaryotic.' },
      { id: 'micro', name: 'Small nucleus', at: [.145, -.015, .09], inside: 1, dir: [.1, .1, 1], w: .34, s: 'Needed when genes are exchanged.', t: 'The small nucleus, the micronucleus, keeps a full copy of the genes. Two cells can lie side by side and exchange copies of it.' },
      { id: 'vac', name: 'Contractile vacuole', at: [-.70, .04, .06], inside: 1, dir: [-.1, .15, 1], w: .62, s: 'A pump that throws out extra water.', t: 'Pond water always flows into the cell. Star-shaped canals collect it, the round vacuole fills and squeezes it out. Without this pump the cell would burst.' },
      { id: 'pore', name: 'Anal pore', at: [-.62, -.165, .20], n: [0, -.5, .85], w: .42, s: 'Leftovers leave here.', t: 'What cannot be digested leaves the cell at this spot.' },
      { id: 'tric', name: 'Trichocysts', at: [.97, -.02, .14], inside: 1, dir: [.5, 0, 1], w: .5, s: 'Tiny threads that can be shot out.', t: 'Trichocysts lie just under the skin. When an enemy attacks, they shoot out as sticky threads.' }],
    make(c) {
      const { g, CUT, s } = c; g.position.y = .74; const o_ = { value: 0 }, W = CUT.window(o_, [.0, .02, .90, .275]), uT = { value: 0 }, uA = { value: .5 };
      const beat = { id: 'beat', u: { uT, uA }, v: 'float bh=a4.x,bp=uT-position.x*16.+position.y*3.;transformed.x+=bh*bh*uA*.075*sin(bp);transformed.y+=bh*bh*uA*.030*cos(bp)*sign(position.y);' };
      const gy = x => lerp(-.10, .20, step(x, -.2, 1.15)), part = p => p.z > 0 && p.x > -.1 && p.x < 1.05 && abs(p.y - gy(p.x)) < .10 ? 'oral' : 'pell'; c.add('pell', 'pell', { win: W, veil: 1 }).traverse(m => { m.userData.sort = part; }); c.add('ecto', null, { win: W }); c.add('cilia', 'cilia', { win: W, veil: 1, move: beat, mat: { flat: 1, code: 'diffuseColor.rgb*=mix(.42,1.05,vA4.x);' } }); c.add('tric', 'tric', { win: W }); c.add('grain', null); for (const q of ['macro', 'micro', 'gullet', 'pore']) c.add(q, q); c.add('oral', 'oral', { win: W });
      c.rod(V(-.05, 0, 0), V(-.05, .74 - .385, 0));
      const VC = [[-.70, .04, .03], [.74, .05, .02]].map((p, i) => { const q = new T.Group(); q.position.set(...p); g.add(q); const v = c.add('vac', 'vac', {}, q), k = c.add('canal', 'vac', {}, q); return { q, v, k, ph: i * .5 }; });
      const way = new T.CatmullRomCurve3([[-.36, -.085, -.02], [-.42, .02, 0], [-.34, .20, .02], [-.08, .24, .06], [.06, .12, .16], [.40, -.14, .13], [.70, -.08, .10], [.98, .05, .04], [.80, .20, .02], [.52, .20, -.04], [.30, .02, -.20], [.0, -.18, -.16], [-.42, -.20, -.04], [-.90, -.10, 0], [-.98, .02, 0], [-.80, -.10, .06], [-.62, -.145, .16]].map(p => V(...p))), N = 8, FV = Array.from({ length: N }, () => c.add('food', 'food')), p = V(), d = V();
      const rods = c.swarm(g, drops(.0085).scale(2, 1, 1), '#6f9a24', 46), inn = new T.CatmullRomCurve3([[1.55, .55, .42], [1.22, .26, .20], [.95, .15, .19], [.55, .03, .25], [.15, -.06, .24], [-.10, -.08, .16], [-.22, -.10, .03], [-.35, -.085, -.02]].map(q => V(...q))), r = K.rng(3), J = Array.from({ length: 46 }, (_, i) => ({ u: i / 46, y: r() - .5, z: r() - .5 }));
      const sp = c.swarm(g, drops(.010), '#7aa7c4', 80, { transparent: true, opacity: .5 }), S = Array.from({ length: 80 }, () => { const a = r() * PI2, q = .56 + r() * .4; return V(r() * 3.4 - 1.7, q * sin(a) * .8, q * cos(a)); }), jet = c.swarm(g, drops(.012), '#3aa7e8', 24, { transparent: true, opacity: .8 }); let vs = 0, fd = 0, tr = 0, pt = 0;
      return { spots: {}, cut: q => W.gone({ x: q[0], y: q[1], z: q[2] }), at: { food: v => v.copy(FV[1].position), vac: v => v.copy(VC[0].q.position).add(p.set(0, 0, .06)) },
        tick(dt, o, act) {
          o_.value = sqrt(max(0, o)); const k = min(1, dt * 3); vs += ((act === 'swim') - vs) * k; fd += ((act === 'feed') - fd) * k; uT.value += dt * (2.2 + 6 * vs + 3 * fd); uA.value = .55 + .5 * vs + .25 * fd; tr = (tr + dt * (.006 + .028 * fd)) % 1;
          FV.forEach((f, i) => { const u = (tr + i / N) % 1; way.getPointAt(u, f.position); f.scale.setScalar(max(.001, step(u, 0, .03) * lerp(1, .5, u) * (1 - step(u, .975, 1)))); f.rotation.z = u * 9; });
          J.forEach((q, i) => { q.u = (q.u + dt * .16) % 1; inn.getPointAt(q.u, p); inn.getTangentAt(q.u, d); const wd = lerp(.42, .03, step(q.u, 0, .62)); p.y += q.y * wd; p.z += q.z * wd * .5 + .01; rods.put(i, p, fd * step(q.u, 0, .08) * (1 - step(q.u, .95, 1)), d); }); rods.done();
          S.forEach((q, i) => { q.x -= dt * vs * .8; if (q.x < -1.7) q.x += 3.4; sp.put(i, q, vs * step(q.x, -1.7, -1.4) * (1 - step(q.x, 1.4, 1.7))); }); sp.done();
          pt += dt * (act === 'pump' ? .30 : .10); VC.forEach((v, i) => { const u = (pt + v.ph) % 1, fill = step(u, .10, .78), out = step(u, .80, .92), z = lerp(.25, 1.18, fill) * (1 - out * .86) + (out > .99 ? .11 : 0); v.v.scale.setScalar(max(.14, z)); const kc = lerp(1.18, .72, step(u, .3, .8)) * lerp(1, .8, out); v.k.scale.set(lerp(.94, 1, kc), lerp(.94, 1, kc), kc); for (let j = 0; j < 12; j++) { const w = clamp((u - .80) / .19, 0, 1), a = j * .52; p.set(v.q.position.x + sin(a) * (.02 + .10 * w), v.q.position.y + .26 + w * (.22 + .10 * sin(j * 7)), v.q.position.z + .1 + cos(a) * (.02 + .10 * w)); jet.put(i * 12 + j, p, act === 'pump' && w > 0 && w < 1 ? 1 - w * .7 : 0); } }); jet.done();
        } };
    }
  });

  /* ---------- 3 mushroom ---------- */
  LAB.life({
    key: 'mush', title: 'Mushroom', sci: 'Amanita muscaria, fly agaric', explain: 'Not a plant: it has no green colour and makes no food from light. What you see is only the part that spreads the spores.',
    facts: { size: '15 cm tall', cells: 'very many', nucleus: 'yes', food: 'absorbs food from outside', group: 'Fungi' }, cam: { target: [0, 1.03, 0], dir: [.18, .18, 1], w: 2.9, h: 2.08, wNarrow: 2.6 }, openView: { at: [.03, .55, .1], dir: [.30, .16, 1], w: 2.75 },
    acts: [['rest', 'Rest'], ['spores', 'Release spores'], ['grow', 'Open the cap']], actText: { spores: 'Spores drop from the gills, and the slightest wind carries them away. Real spores are only 0.01 mm long, so you would see them as white dust.', grow: 'The young cap is closed like a wet umbrella. Its cells take up water, and it spreads out within a day or two.' },
    note: 'Fly agaric is poisonous. Never eat it. Spores are drawn far too large.',
    parts: [
      { id: 'cap', name: 'Cap', at: [-.42, 1.36, .40], n: [-.4, .8, .5], dir: [-.2, .5, 1], w: 1.3, hideNo: 1, s: 'A roof that keeps the gills dry.', t: 'The cap is a roof. It keeps rain off the gills, where the spores ripen. The bright red skin is thin; the flesh under it is white.' },
      { id: 'warts', name: 'Warts', at: [-.30, 1.42, .33], n: [-.2, 1, .3], dir: [-.15, .8, 1], w: .55, s: 'Rests of the skin that wrapped the young mushroom.', t: 'The white warts are not part of the cap. They are rests of the veil, a skin that wrapped the whole young mushroom. Rain can wash them off.' },
      { id: 'gills', name: 'Gills', at: [-.30, 1.16, .42], n: [-.1, -1, .05], dir: [-.30, -.42, 1], w: .85, s: 'Thin plates that carry the spores.', t: 'The gills hang like the pages of a book. That gives a very large surface in a small space. Millions of spores ripen on it.' },
      { id: 'ring', name: 'Ring', at: [-.22, .88, .20], n: [-.7, .1, .7], dir: [-.2, .15, 1], w: .75, s: 'Rest of the skin that covered the gills.', t: 'The ring is what is left of a second skin. It covered the gills of the young mushroom until the cap opened.' },
      { id: 'stem', name: 'Stem', at: [-.09, .58, .05], n: [-.8, 0, .5], dir: [-.25, .1, 1], w: .8, s: 'Lifts the cap into the wind.', t: 'The stem lifts the cap above the ground, so the wind can catch the spores. It is built from threads that run upwards side by side.' },
      { id: 'volva', name: 'Swollen base', at: [-.17, .12, .13], n: [-.7, .1, .7], dir: [-.25, .2, 1], w: .62, s: 'A bulb with rings of warts.', t: 'The thick foot with rings of warts is a warning sign. It is typical of Amanita, a group with very poisonous mushrooms.' },
      { id: 'flesh', name: 'Flesh', at: [.0, 1.27, .36], inside: 1, on: 'face', dir: [1, .15, .5], w: 1.0, s: 'Tightly woven threads.', t: 'Cap and stem are a dense felt of fine threads called hyphae. Their walls contain chitin, the same stuff as in the skin of insects, and not cellulose as in plants.' },
      { id: 'hyph', name: 'Mycelium', at: [.13, -.20, .40], inside: 1, dir: [.25, .25, 1], w: 1.1, s: 'The real body of the fungus lies in the soil.', t: 'The white net in the soil is the real fungus. It lives for years. The threads give off juices, digest food outside the body and soak it up. This one also trades water for sugar with the roots of birches and pines.' },
      { id: 'young', name: 'Young mushroom', at: [-.70, .20, -.20], n: [-.3, .5, .8], dir: [-.4, .3, 1], w: .62, s: 'Still wrapped in its veil.', t: 'A young fly agaric looks like an egg. As it swells, the white skin tears into pieces and the red shows through.' }],
    make(c) {
      const { g, CUT, s } = c; g.position.y = .426; const C = .34, w = { value: 0 }, W = CUT.wedgeY(C, w), uK = { value: 0 };
      const fold = { id: 'fold', u: { uK }, v: 'if(uK>.002){float R=.8/uK,r=length(position.xz),h=position.y-1.30,th=r/R;vec2 d=r>1e-5?position.xz/r:vec2(0.);float q=(R+h)*sin(th);transformed.xz=d*q;transformed.y=1.30-R+(R+h)*cos(th);}', vn: 'if(uK>.002){float r=length(position.xz),th=r*uK/.8;if(r>1e-5){vec2 d=position.xz/r;float nr=dot(objectNormal.xz,d);vec2 tn=objectNormal.xz-d*nr;float a=nr*cos(th)+objectNormal.y*sin(th);objectNormal.y=objectNormal.y*cos(th)-nr*sin(th);objectNormal.xz=d*a+tn;}}' };
      for (const [n, i] of [['cap', 'cap'], ['warts', 'warts'], ['gills', 'gills'], ['under', 'gills']]) c.add(n, i, { win: W, move: fold }); for (const [n, i] of [['ring', 'ring'], ['soil', null], ['moss', null], ['litter', null]]) c.add(n, i, { win: W }); c.add('side', null, { win: CUT.wedgeY(C, w, -.408) }); c.add('stem', 'stem', { win: W }).traverse(m => { m.userData.sort = p => p.y < .27 ? 'volva' : 'stem'; }); c.add('hyph', 'hyph'); c.add('young', 'young');
      const F = [-1, 1].map(k => { const q = new T.Group(); q.k = k; g.add(q); c.add('fflesh', 'flesh', {}, q); c.add('fgill', 'gills', {}, q); c.add('fsoil', null, {}, q); return q; });
      const n = 420, dust = c.swarm(g, drops(.0062, 7, 5), '#c9b48c', n), r = K.rng(9), D = Array.from({ length: n }, () => ({ u: r(), q: .16 + .60 * sqrt(r()), a: r() * PI2, v: .7 + r() * .6 })), p = V(); let on = 0, grow = 1, stemTap = null;
      return { spots: { face: F[0] }, cut: q => W.gone({ x: q[0], y: q[1], z: q[2] }), start(a) { if (a === 'grow') grow = 0; }, busy: () => grow < .97,
        tick(dt, o, act, t) {
          w.value = o * .98; F.forEach(q => { q.visible = o > .01; q.rotation.y = C + q.k * w.value; }); if (act !== 'grow') grow = min(1, grow + dt * 1.2); else grow = min(1, grow + dt * .17); uK.value = 1.75 * (1 - K.smooth(grow));
          on += ((act === 'spores') - on) * min(1, dt * 2); D.forEach((d, i) => { d.u += dt * .13 * d.v; if (d.u > 1) d.u -= 1; const h = d.u, x = d.q * sin(d.a), z = d.q * cos(d.a), y = 1.09 - h * .95 + .05 * sin(h * 9 + i); p.set(x + h * h * 1.0 + .05 * sin(t * 1.3 + i), max(y, .02), z + .06 * sin(t + i * 2) * h); dust.put(i, p, on * step(h, 0, .05) * (1 - step(h, .85, 1))); }); dust.done();
        } };
    }
  });

  /* ---------- 4 hibiscus ---------- */
  LAB.life({
    key: 'hib', title: 'Hibiscus', sci: 'Hibiscus rosa-sinensis', explain: 'A flowering plant. Its leaves make food from light, and its flower brings pollen and egg cells together.',
    facts: { size: 'flower 12 cm wide', cells: 'very many', nucleus: 'yes', food: 'makes its own with light', group: 'Plantae' }, cam: { target: [0, 1.10, .1], dir: [.28, .16, 1], w: 2.9, h: 2.12, wNarrow: 2.45 }, openView: { at: [0, .30, 0], dir: [1, .16, .22], w: 2.2 },
    acts: [['rest', 'Rest'], ['bloom', 'Bloom'], ['wind', 'Breeze']], actText: { bloom: 'The petals unroll from the bud. They open because the cells on their inner side take up water and stretch. Most flowers of this plant last only one or two days.', wind: 'A light breeze. The petals are thin but the veins hold them in shape.' },
    note: 'Look inside takes away the front of the flower, as a botanist does with a sharp blade.',
    parts: [
      { id: 'petal', name: 'Petals', at: [-.40, .52, .30], n: [-.1, .9, .2], dir: [-.1, 1, .25], w: 1.5, s: 'Five bright leaves that call visitors.', t: 'Five red petals call birds and insects. The dark centre shows them the way to the nectar. The fine branching lines are veins that bring water.' },
      { id: 'stamen', name: 'Stamens', at: [.04, .74, .10], n: [.3, .3, .9], dir: [.75, .55, .8], w: .55, s: 'The male parts with yellow pollen.', t: 'Stamens are the male parts. Each has a thin stalk and a yellow anther full of pollen grains. In hibiscus the stalks grow together into one tube.' },
      { id: 'stigma', name: 'Stigmas', at: [.02, 1.14, .06], dir: [.7, .75, .7], w: .42, s: 'Sticky, velvety tips that catch pollen.', t: 'The five round red tips are the stigmas, the top of the female part. Their hairs hold the pollen grains fast.' },
      { id: 'column', name: 'Staminal tube', at: [.02, .41, 0], dir: [1, .25, .3], w: .6, inside: 1, s: 'A tube of joined stamen stalks.', t: 'This tube is made of the joined stalks of all the stamens. The style runs up inside it.' },
      { id: 'style', name: 'Style', at: [.01, .16, 0], inside: 1, dir: [1, .2, .1], w: .42, s: 'The way down to the ovary.', t: 'The style joins the stigmas to the ovary. A pollen grain on a stigma grows a tube down through it to reach an egg cell.' },
      { id: 'ovary', name: 'Ovary', at: [.03, -.13, .08], inside: 1, dir: [1, .12, .1], w: .52, s: 'Here seeds are formed.', t: 'The ovary sits at the bottom of the flower. After fertilisation it becomes the fruit.' },
      { id: 'ovule', name: 'Ovules', at: [.045, -.17, 0], inside: 1, dir: [1, .10, .05], w: .30, s: 'Each one can become a seed.', t: 'The pale beads are ovules. Each holds one egg cell and can become a seed.' },
      { id: 'calyx', name: 'Calyx', at: [-.10, .04, -.10], n: [-.3, -.9, -.2], dir: [-1, .1, -.1], w: .95, s: 'Green cup that guarded the bud.', t: 'The green sepals form a cup, the calyx. It protected the bud. The thin green leaves below it are a second, outer cup.' },
      { id: 'leaf', name: 'Leaf', at: [0, -.02, .32], on: 'leaf', n: [0, 1, 0], dir: [.1, 1, .5], w: .9, s: 'The food factory of the plant.', t: 'The leaf makes sugar from water and carbon dioxide with the energy of light. Its green colour is chlorophyll. The net of veins brings water and takes the sugar away.' },
      { id: 'bud', name: 'Bud', at: [.07, .20, .03], on: 'bud', n: [.6, .2, .6], w: .7, s: 'A flower that is still rolled up.', t: 'In the bud the petals are rolled round each other. The calyx still holds them together.' },
      { id: 'stalk', name: 'Stem', at: [0, 0, 0], dir: [1, .1, .3], free: 1, w: .8, s: 'Holds the plant up and carries water.', t: 'The stem holds leaves and flowers up to the light. Fine pipes inside carry water up and sugar to all parts.' }],
    make(c) {
      const { g, CUT, s } = c; g.position.set(0, 1.12, .10); g.rotation.x = 1.02; const w = { value: 0 }, wo = { value: 0 }, uB = { value: 0 }, uF = { value: 0 }, uT = { value: 0 }, C = PI / 2;
      const roll = { id: 'roll', u: { uB, uF, uT }, v: 'float pd=length(position),pr=length(position.xz);if(uB>.001){float el=atan(position.y,pr);float e2=mix(el,1.47,uB);float az=atan(position.x,position.z)*mix(1.,1.9,uB)+uB*pd*1.5;float q=max(pd*cos(e2),.030+.055*uB*smoothstep(0.,.45,pd)*(1.-.65*smoothstep(.6,1.05,pd)));transformed=vec3(q*sin(az),pd*sin(e2)*mix(1.,.86,uB),q*cos(az));}transformed.y+=uF*pd*pd*.055*sin(uT*2.1+position.x*4.+pd*3.);' };
      for (let i = 0; i < 5; i++) { const a = i * PI2 / 5 + .30, q = new T.Group(); q.rotation.y = a; g.add(q); c.add('petal', 'petal', { win: CUT.wedgeY(C - a, w), move: roll }, q); }
      const W = CUT.wedgeY(C, w), WC = CUT.wedgeY(C, w, -1, .37); c.add('column', 'column', { win: WC }); c.add('stamen', 'stamen'); c.add('stigma', 'stigma'); c.add('style', 'style'); c.add('calyx', 'calyx', { win: W }); c.add('epi', 'calyx', { win: W }); c.add('ovary', 'ovary', { win: CUT.wedgeY(C, wo) }); c.add('ovule', 'ovule'); c.add('recep', 'stalk'); const F = [-1, 1].map(k => { const q = c.add('fova', 'ovary'); q.k = k; return q; });
      /* the branch that carries the flower stands on the plinth */
      g.updateMatrixWorld(true); const e = g.localToWorld(V(.155, -1.05, -.10)), dn = g.localToWorld(V(.10, -.90, -.10)).sub(e).normalize(), h = new T.Group(); c.root.add(h); const cv = new T.CatmullRomCurve3([e.clone().addScaledVector(dn, .03), e.clone().addScaledVector(dn, -.10), V(.22, .36, -.94), V(.12, .16, -.72), V(.06, -.02, -.60)]), st = c.bendy('stalk', '#2c470c', 60, 14, { roughness: .6, clearcoat: .2 }); st.shape((u, v) => cv.getPoint(u, v), u => lerp(.034, .046, u)); h.add(st); const f = K.part('stand', 'foot'); f.position.set(.06, 0, -.60); c.root.add(f);
      const spots = {}, leaf = (u, dir, up, k, key) => { const p = cv.getPoint(u), q = new T.Group(), z = V(...dir).normalize(), x = V().crossVectors(V(...up), z).normalize(), y = V().crossVectors(z, x), b = p.clone().addScaledVector(z, .16); q.matrixAutoUpdate = false; q.matrix.makeBasis(x, y, z).scale(V(k, k, k)).setPosition(b); h.add(q); q.rest = q.matrix.clone(); c.add('leaf', 'leaf', {}, q); const t = c.bendy('leaf', '#345011', 10, 8, { roughness: .6 }); t.shape((a, v) => v.copy(p).lerp(b, a * 1.06), .011); h.add(t); if (key) spots[key] = q; return q; };
      const LV = [leaf(.42, [1, .30, .42], [-.25, 1, .15], 1.12, 'leaf'), leaf(.55, [-1, .22, .42], [.2, 1, .2], 1.18), leaf(.75, [.75, -.02, .95], [-.1, 1, -.1], .95), leaf(.80, [-.55, .02, 1], [.1, 1, -.1], .82)];
      const bp = cv.getPoint(.30), bd = new T.Group(), be = V(.62, .78, -.62), bc = new T.QuadraticBezierCurve3(bp, V(.50, .55, -.84), be), bt = c.bendy('stalk', '#345011', 24, 10, { roughness: .6 }); bt.shape((u, v) => bc.getPoint(u, v), .015); h.add(bt); bd.position.copy(be); bd.quaternion.setFromUnitVectors(V(0, 1, 0), bc.getTangent(1)); bd.scale.setScalar(1.15); h.add(bd); c.add('bud', 'bud', {}, bd); spots.bud = bd;
      const v0 = V(); let grow = 1; s.targets = () => [g, h];
      return { spots, cut: q => W.gone({ x: q[0], y: q[1], z: q[2] }), at: { stalk: v => g.worldToLocal(v.copy(cv.getPoint(.62)).add(v0.set(.03, .02, .02))) }, start(a) { if (a === 'bloom') grow = 0; }, busy: () => grow < .97,
        tick(dt, o, act, t) {
          w.value = o * 1.32; wo.value = o * 1.12; F.forEach(q => { q.visible = o > .01; q.rotation.y = C + q.k * wo.value; }); grow = min(1, grow + dt * (act === 'bloom' ? .16 : 1.2)); uB.value = 1 - K.smooth(grow); uF.value += ((act === 'wind' ? 1 : 0) - uF.value) * min(1, dt * 2); uT.value += dt; const q = uF.value * .05 * sin(uT.value * 1.7); LV.forEach((l, i) => { l.matrix.copy(l.rest).multiply(new T.Matrix4().makeRotationX(q * (1 + i * .3))); l.matrixWorldNeedsUpdate = true; }); 
        } };
    }
  });

  /* ---------- 5 butterfly ---------- */
  LAB.life({
    key: 'fly', title: 'Butterfly', sci: 'Danaus chrysippus, plain tiger', explain: 'An insect. Its hard skin is its skeleton, and its body has three sections. You can meet this one all over India.',
    facts: { size: '7 to 8 cm across', cells: 'very many', nucleus: 'yes', food: 'drinks nectar', group: 'Animalia' }, cam: { target: [0, 1.13, 0], dir: [.16, .12, 1], w: 3.1, h: 2.12, wNarrow: 2.75 }, openView: { at: [0, -.12, 0], dir: [.18, .10, 1], w: 1.7 },
    acts: [['rest', 'Rest'], ['flap', 'Flap'], ['drink', 'Drink']], actText: { flap: 'Muscles in the middle body move all four wings together. A real plain tiger beats them about ten times a second; here they are slowed down.', drink: 'The tongue is a hollow tube. It is rolled up like a watch spring and stretches out to reach nectar.' },
    note: 'Wing scales are drawn larger than life, so that you can see their rows.',
    parts: [
      { id: 'head', name: 'Head', at: [.0, .47, .062], n: [0, .4, .9], dir: [.25, .25, 1], w: .60, s: 'Carries eyes, feelers and mouth.', t: 'The head carries the eyes, the feelers and the mouth. It is the first of three body sections.' },
      { id: 'eye', name: 'Compound eye', at: [.095, .415, .025], n: [.9, .1, .3], dir: [.9, .2, .8], w: .26, s: 'Thousands of tiny eyes in one.', t: 'Each large eye is made of thousands of small eyes with six-sided lenses. Together they see movement and colours, even ultraviolet light that we cannot see.' },
      { id: 'ant', name: 'Antenna', at: [.27, .96, .06], n: [.3, .2, .9], dir: [.2, .1, 1], w: .75, s: 'Feelers that smell.', t: 'Butterflies smell with their antennae. The thick tips tell a butterfly from most moths, whose feelers are like threads or feathers.' },
      { id: 'tongue', name: 'Proboscis (tongue)', at: [0, .4, -.15], n: [0, 0, -1], dir: [1, .05, -.55], w: 1.05, look: [0, .20, -.32], free: 1, s: 'A rolled drinking tube.', t: 'The tongue is a hollow drinking tube, rolled up under the head. Choose Drink to see it stretch out.' },
      { id: 'thorax', name: 'Thorax', at: [-.06, .16, .115], n: [-.3, .1, .9], w: .65, hide: 1, s: 'Middle body with the wing muscles.', t: 'The middle section is full of flight muscles. All wings and legs are fixed to it. The hairs keep it warm, because the muscles work only when they are warm.' },
      { id: 'abdomen', name: 'Abdomen', at: [-.03, -.50, .068], n: [-.2, 0, 1], w: .75, hide: 1, s: 'Rear body with rings.', t: 'The rear section is built from rings that can move against each other. Gut, heart and the organs for making eggs or sperm lie in it.' },
      { id: 'fw', name: 'Forewing', at: [.74, .55, .02], on: 'fwR', n: [0, 0, 1], dir: [.1, 0, 1], w: .5, s: 'Covered with coloured scales.', t: 'Thousands of flat scales lie on the wing like tiles on a roof. They give the colour and come off as fine dust. The dark lines are veins that keep the wing stiff.' },
      { id: 'hw', name: 'Hindwing', at: [-.60, -.35, -.02], on: 'hwL', n: [0, 0, 1], dir: [-.1, 0, 1], w: .8, s: 'The second pair of wings.', t: 'Butterflies have four wings: two forewings and two hindwings. Orange and black warn birds. The caterpillar ate poisonous milkweed, and the butterfly still tastes bad.' },
      { id: 'legs', name: 'Legs', at: [.33, .12, -.36], n: [.2, 0, -1], dir: [.45, .05, -1], w: 1.2, s: 'Six legs, with joints.', t: 'Like all insects it has six jointed legs. In this family the front pair is tiny and folded under the head. Butterflies taste with their feet.' },
      { id: 'muscle', name: 'Flight muscles', at: [.05, .10, .055], inside: 1, w: .5, s: 'They move the wings.', t: 'These muscles pull on the walls of the thorax. Its shape changes a little, and the wings swing up and down.' },
      { id: 'heart', name: 'Heart tube', at: [0, -.30, .062], inside: 1, w: .6, s: 'A long tube along the back.', t: 'The heart is a long tube along the back. It pumps the pale green blood forward to the head. The blood then flows freely between the organs.' },
      { id: 'gut', name: 'Gut', at: [.03, -.22, .040], inside: 1, dir: [.7, .1, 1], w: .5, s: 'Digests the nectar.', t: 'Nectar flows from the tongue through a thin pipe into the gut. There the sugar is taken up into the blood.' },
      { id: 'trach', name: 'Breathing tubes', at: [-.060, -.38, -.012], inside: 1, dir: [-.8, .1, 1], w: .45, s: 'Air goes straight to every organ.', t: 'An insect has no lungs. Air enters through small holes in the sides and flows through fine white tubes straight to every organ.' },
      { id: 'nerve', name: 'Nerve cord', at: [.004, -.23, -.056], inside: 1, dir: [.12, .1, 1], w: .8, s: 'Runs along the belly.', t: 'Gut, heart and muscles are taken out here to show it. The yellow nerve cord with its knots runs along the belly side. In us, and in the fish, it runs along the back.' }],
    make(c) {
      const { g, CUT, s } = c; g.position.set(0, 1.04, 0); g.rotation.x = -.10; const w = { value: 0 }, W = CUT.wedgeY(0, w, -.665, .325); c.add('body', 'thorax', { win: W }).traverse(m => { if (m.isMesh) m.userData.sort = p => p.y > .335 ? 'head' : p.y > -.07 ? 'thorax' : 'abdomen'; }); c.add('bodi', null, { win: W }); c.add('fur', 'thorax', { win: W }).traverse(m => { if (m.isMesh) m.userData.sort = p => p.y > .335 ? 'head' : 'thorax'; });
      const IN = {}; c.add('eye', 'eye'); c.add('ant', 'ant'); c.add('palp', 'head'); c.add('legs', 'legs'); for (const q of ['muscle', 'heart', 'gut', 'nerve', 'trach']) IN[q] = c.add(q, q);
      const spots = {}, wing = (n, id, k) => { const q = new T.Group(); q.position.x = .05 * k; const i = new T.Group(); i.position.x = -.05 * k; q.add(i); g.add(q); c.add(n, id, {}, i); q.inn = i; return q; }; const fR = wing('fwR', 'fw', 1), fL = wing('fwL', 'fw', -1), hR = wing('hwR', 'hw', 1), hL = wing('hwL', 'hw', -1); spots.fwR = fR.inn; spots.hwL = hL.inn;
      c.rod(V(0, 0, -.42), V(0, 1.04 + .10, -.150)); const n = 120, tg = c.bendy('tongue', '#3a2416', n, 9, { roughness: .35 }); g.add(tg); let un = 0, ph = 0, fl = 0; const pts = Array.from({ length: n }, () => V());
      return { spots, off: id => s.P.part === 'nerve' && ['muscle', 'heart', 'gut'].includes(id), at: { tongue: v => v.copy(tg.pts[un > .5 ? 48 : 12]) },
        tick(dt, o, act, t) {
          w.value = o * 1.45; ['muscle', 'heart', 'gut'].forEach(q => { IN[q].visible = s.P.part !== 'nerve'; }); un += ((act === 'drink') - un) * min(1, dt * 1.3); fl += ((act === 'flap') - fl) * min(1, dt * 2.5); ph += dt * 5.2 * fl; const q = f => -(.10 + .045 * sin(t * .9)) * (1 - fl) - fl * (.32 + .80 * sin(f)); fR.rotation.y = q(ph); fL.rotation.y = -q(ph); hR.rotation.y = q(ph - .32) * .94; hL.rotation.y = -hR.rotation.y;
          /* rolled up: strongly bent; stretched: almost straight */
          const L = .82, ds = L / (n - 1), e = K.smooth(clamp(un * 1.05, 0, 1)); let a = -PI / 2 - .5, y = .435, z = -.075; for (let i = 0; i < n; i++) { const u = i / (n - 1); pts[i].set(0, y, z); const k = lerp(1 / lerp(.056, .017, sqrt(u)), 1.1 * sin(u * PI) - .1, step(e, (1 - u) * .45, .55 + (1 - u) * .45)); a -= k * ds; y += ds * cos(a) * -1 * -1; z += ds * sin(a); } tg.shape((u, v) => v.copy(pts[Math.round(u * (n - 1))]), u => .0095 * (1 - .45 * u) * (1 + (act === 'drink' && e > .8 ? .16 * sin(u * 40 + t * 9) : 0)));
        } };
    }
  });

  /* ---------- 6 rohu ---------- */
  LAB.life({
    key: 'fish', title: 'Rohu', sci: 'Labeo rohita', explain: 'A fish of Indian rivers and ponds. Like you, it has a backbone, a brain and red blood.',
    facts: { size: 'often 50 cm, up to 1 m', cells: 'very many', nucleus: 'yes', food: 'eats algae and water plants', group: 'Animalia' }, cam: { target: [-.03, .80, 0], dir: [.14, .13, 1], w: 2.8, h: 1.45, wNarrow: 2.7 }, openView: { at: [.12, 0, 0], dir: [.08, .12, 1], w: 2.2 },
    acts: [['rest', 'Rest'], ['swim', 'Swim'], ['breathe', 'Breathe']], actText: { swim: 'A wave runs through the body from head to tail. The tail pushes the water back and the fish forward.', breathe: 'Water goes in at the mouth, passes the gills and leaves under the gill covers. Bright drops still carry oxygen, dark ones have given it to the blood.' },
    note: 'The stand holds the fish. In a real rohu the ribs lie in the muscle.',
    parts: [
      { id: 'skin', name: 'Scales', at: [-.42, .10, .075], n: [0, .5, .8], dir: [0, .15, 1], w: .55, s: 'Overlapping plates protect the skin.', t: 'Scales lie over each other like tiles and point to the tail, so water glides past. Slime makes them even smoother. The fine rings show how the fish has grown.' },
      { id: 'lat', name: 'Lateral line', at: [-.58, -.02, .052], n: [0, 0, 1], w: .45, s: 'Feels movement in the water.', t: 'The row of small dark dashes is the lateral line. Its tiny openings feel every movement of the water. So a fish notices neighbours and enemies even in the dark.' },
      { id: 'eye', name: 'Eye', at: [.925, .055, .125], n: [.1, .2, 1], dir: [.35, .2, 1], w: .42, s: 'Has no eyelids.', t: 'The eye has no lids. It needs none, because the water keeps it wet. The round lens gives a sharp picture under water.' },
      { id: 'mouth', name: 'Mouth and barbels', at: [1.075, -.09, .05], n: [.4, -.2, .8], dir: [.8, -.12, 1], w: .42, s: 'Turned down to graze on the bottom.', t: 'The mouth points down, which is handy for grazing on algae and plants. The short threads beside it, the barbels, taste and feel.' },
      { id: 'oper', name: 'Gill cover', at: [.70, -.13, .145], n: [0, -.2, 1], w: .7, hide: 1, s: 'A lid over the gills.', t: 'This bony lid protects the soft gills. It opens and closes and helps to draw water through.' },
      { id: 'dorsal', name: 'Dorsal fin', at: [.02, .40, .005], n: [0, 0, 1], w: .8, both: 1, s: 'Keeps the fish upright.', t: 'The fin on the back works like the keel of a boat. It keeps the fish from rolling over.' },
      { id: 'tail', name: 'Tail fin', at: [-1.05, .14, .005], n: [0, 0, 1], w: .95, both: 1, s: 'Drives the fish forward.', t: 'The tail fin gives the push. It swings from side to side. In whales, which are not fish, it swings up and down.' },
      { id: 'fins', name: 'Paired fins', at: [.38, -.225, .185], n: [0, .1, 1], dir: [.1, -.05, 1], w: .8, s: 'For steering, braking and balance.', t: 'The two pairs of fins on the belly side steer, brake and balance. They match our arms and legs: animals with a backbone never have more than four limbs.' },
      { id: 'spine', name: 'Backbone', at: [.10, .125, .02], inside: 1, w: .8, s: 'A chain of small bones.', t: 'The backbone is a chain of small bones, the vertebrae. It is firm and still bends. Animals that have one are called vertebrates.' },
      { id: 'gills', name: 'Gills', at: [.68, -.03, .10], inside: 1, dir: [.25, .1, 1], w: .5, s: 'They take oxygen from the water.', t: 'Four arches with fine red threads on each side. Blood flows close to the water here, takes up oxygen and gives off carbon dioxide.' },
      { id: 'heart', name: 'Heart', at: [.585, -.17, .035], inside: 1, w: .4, s: 'Only two chambers.', t: 'The heart of a fish has only two chambers. It pumps blood to the gills, and from there the blood flows on to the body. Our heart has four.' },
      { id: 'liver', name: 'Liver', at: [.34, -.08, .10], inside: 1, w: .55, s: 'A chemical factory and food store.', t: 'The large dark liver stores food, makes bile for digesting fat and removes poisons.' },
      { id: 'gut', name: 'Gut', at: [.03, -.14, .085], inside: 1, w: .7, s: 'Very long, because plants are hard to digest.', t: 'The gut is many times longer than the fish. Food from plants needs a long time to be digested. Carp fishes like the rohu have no true stomach.' },
      { id: 'bladder', name: 'Swim bladder', at: [.02, .035, .055], inside: 1, w: .75, s: 'A bag of gas for floating.', t: 'This bag holds gas. The fish changes the amount and so stays at the depth it wants, without sinking or rising.' },
      { id: 'kidney', name: 'Kidney', at: [.40, .10, .04], inside: 1, w: .5, s: 'Cleans the blood.', t: 'The long dark red kidneys lie under the backbone. They clean the blood and remove the water that keeps flowing in from the river.' },
      { id: 'brain', name: 'Brain', at: [.825, .118, .02], inside: 1, dir: [.1, .02, 1], w: .46, s: 'Small, with large parts for sight and smell.', t: 'The brain lies safe in the skull. From it the nerve cord runs through the backbone to the tail.' }],
    make(c) {
      const { g, CUT, s } = c; g.position.y = .80; const o_ = { value: 0 }, W = CUT.window(o_, [.205, 0, .690, .206]), uT = { value: 0 }, uA = { value: 0 }, uG = { value: 0 };
      const swim = (push = 0) => ({ id: 'swim', u: { uT, uA, uG, uP: { value: push } }, v: 'float sk=clamp((.70-position.x)/1.7,0.,1.);transformed+=normal*uP;transformed.z+=sign(position.z)*uG*.020*smoothstep(.57,.61,position.x)*(1.-smoothstep(.62,.84,position.x))*smoothstep(.02,.08,abs(position.z));transformed.z+=uA*(.010+.150*sk*sk)*sin(uT+position.x*3.1);' }), M = swim();
      c.add('skin', 'skin', { win: W, move: M }).traverse(m => { if (m.isMesh) m.userData.sort = p => p.x > 1.0 ? 'mouth' : p.x > .57 && p.x < .84 && p.y < .12 ? 'oper' : Math.abs(p.y + .02) < .022 && p.x < .55 ? 'lat' : 'skin'; });
      const walls = [.006, .012, .018, .024, .0].map(p => c.add('wall', 'skin', { win: W, move: swim(p) })); for (const [n, i] of [['eye', 'eye'], ['barbel', 'mouth'], ['dorsal', 'dorsal'], ['tail', 'tail'], ['anal', 'fins'], ['pecR', 'fins'], ['pecL', 'fins'], ['pelR', 'fins'], ['pelL', 'fins'], ['spine', 'spine'], ['gills', 'gills'], ['heart', 'heart'], ['liver', 'liver'], ['gut', 'gut'], ['bladder', 'bladder'], ['kidney', 'kidney'], ['brain', 'brain']]) c.add(n, i, { move: M });
      c.rod(V(.22, 0, 0), V(.22, .80 - .285, 0)); const n = 70, wt = [0, 1].map(k => c.swarm(g, drops(.012), k ? '#33506b' : '#35b4ee', n, { transparent: true, opacity: .85 })), way = new T.CatmullRomCurve3([[1.75, -.06, 0], [1.40, -.06, 0], [1.13, -.055, 0], [.92, -.055, .03], [.74, -.055, .10], [.58, -.05, .20], [.35, -.06, .30], [0, -.06, .38]].map(q => V(...q))), r = K.rng(8), J = Array.from({ length: n }, (_, i) => ({ u: i / n, k: i % 2 ? 1 : -1, y: r() - .5, z: r() - .5 })), sp = c.swarm(g, drops(.010), '#7aa7c4', 70, { transparent: true, opacity: .5 }), S = Array.from({ length: 70 }, () => { const a = r() * PI2, q = .42 + r() * .35; return V(r() * 3.6 - 1.8, q * sin(a), q * cos(a)); }), p = V(); let vs = 0, br = 0;
      return { spots: {}, cut: q => W.gone({ x: q[0], y: q[1], z: q[2] }), warp: v => { const k = clamp((.70 - v.x) / 1.7, 0, 1); v.z += uA.value * (.010 + .150 * k * k) * sin(uT.value + v.x * 3.1); return v; }, tick(dt, o, act, t) {
          o_.value = sqrt(max(0, o)); walls.forEach(q => { q.visible = o > .01; }); const k = min(1, dt * 2.5); vs += ((act === 'swim') - vs) * k; br += ((act === 'breathe') - br) * k; uT.value += dt * (1.1 + 4.2 * vs); uA.value = .10 + .90 * vs; uG.value = (.35 + .65 * br) * (.5 + .5 * sin(t * 2.4));
          J.forEach((d, i) => { d.u = (d.u + dt * .15) % 1; way.getPointAt(d.u, p); const wd = lerp(.26, .07, step(d.u, 0, .38)) + .22 * step(d.u, .65, 1); p.y += d.y * wd; p.z = p.z * d.k + d.z * wd * .4; const z = br * step(d.u, 0, .1) * (1 - step(d.u, .88, 1)), used = d.u > .60; wt[0].put(i, p, used ? 0 : z); wt[1].put(i, p, used ? z : 0); }); wt.forEach(q => q.done());
          S.forEach((q, i) => { q.x -= dt * vs * .9; if (q.x < -1.8) q.x += 3.6; sp.put(i, q, vs * step(q.x, -1.8, -1.5) * (1 - step(q.x, 1.4, 1.8))); }); sp.done();
        } };
    }
  });
})();
/* ===== app ===== */
/* Interface, guided tour, free exploring, quiz and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), FILES = { bact: 'bacterium', para: 'paramecium', mush: 'mushroom', hib: 'hibiscus', fly: 'butterfly', fish: 'rohu' };
  const A = LAB.app = { i: -1, mode: 'tour', run: true, cache: [], ti: 0, tt: 0, quiz: null };
  let ui = {}, visible = true, last = 0, lastUi = 0;
  const set = (e, s) => { if (e && e._s !== s) { e.textContent = s; e._s = s; } };

  /* ---------- models are read only when their tab is opened ---------- */
  const load = key => K.once('file' + key, () => new Promise((ok, no) => { if (window.LAB_ASSETS[key]) return ok(); const s = document.createElement('script'); s.src = 'assets/' + FILES[key] + '.js'; s.onload = () => window.LAB_ASSETS[key] ? ok() : no(); s.onerror = no; document.head.append(s); }));

  /* ---------- panel ---------- */
  const card = (p, title, cls) => { const s = el('section', 'card' + (cls ? ' ' + cls : '')); s.append(el('h2', '', title)); p.append(s); return s; };
  const btn = (id, label, cls, fn) => { const b = el('button', 'btn' + (cls ? ' ' + cls : ''), label); b.type = 'button'; if (id) b.id = id; b.addEventListener('click', fn); return b; };
  function seg(c, key, label, opts, pick) { const r = el('div', 'control row'), h = el('div', 'control-head'), l = el('span', '', label), s = el('div', 'seg'); l.id = 'p-' + key; h.append(l); s.setAttribute('role', 'group'); s.setAttribute('aria-labelledby', l.id); const bs = opts.map(([v, t]) => { const b = btn('', t, '', () => pick(v)); b._v = v; s.append(b); return b; }); r.append(h, s); c.append(r); ui[key] = { r, bs }; }
  function panel() {
    const d = A.def, sec = $(d.key), p = sec.querySelector('.panel'); document.querySelectorAll('.lab').forEach(s => { s.hidden = s !== sec; }); sec.prepend($('stage')); document.querySelectorAll('.panel').forEach(x => { x.textContent = ''; x.removeAttribute('id'); }); p.id = 'panel'; ui = {};
    const c = card(p, d.title, 'ctl'); c.append(el('p', 'sci', d.sci), el('p', '', d.explain)); const ac = el('div', 'action'); ac.append(btn('mTour', 'Guided tour', '', () => A.setMode('tour')), btn('mFree', 'Explore', '', () => A.setMode('free')), btn('mQuiz', 'Quiz', '', () => A.setMode('quiz')), btn('play', 'Pause', '', A.pause)); c.append(ac);
    const v = card(p, 'Part in view', 'pick'); ui.vs = el('div', 'equation rest'); ui.vt = el('p', 'verdict-text'); ui.pips = el('div', 'pips'); ui.pips.setAttribute('role', 'img'); for (let i = 0; i < 5; i++) ui.pips.append(el('span')); ui.next = btn('next', 'New quiz', 'primary', () => A.setMode('quiz', true)); v.append(ui.vs, ui.vt, ui.pips, ui.next);
    const k = card(p, 'Try it'); const r = el('div', 'control row'), h = el('div', 'control-head'), l = el('label', '', 'Look inside'), o = el('output'), n = el('input'); l.htmlFor = o.htmlFor = 'p-open'; h.append(l, o); Object.assign(n, { type: 'range', id: 'p-open', min: 0, max: 100, step: 1 }); n.addEventListener('input', () => { take(); A.open(+n.value); }); r.append(h, n); k.append(r); ui.open = { r, n, o };
    seg(k, 'act', 'Watch it live', d.acts, a => { take(); A.act(a); }); seg(k, 'part', 'Go to a part', [['', 'Whole model'], ...d.parts.map(q => [q.id, q.name])], id => { take(); A.go(id); }); seg(k, 'names', 'Labels', [['on', 'Show'], ['off', 'Hide']], x => { A.P.names = x; sync(); });
    const f = card(p, 'Facts'), g = el('div', 'readings'); for (const [q, t] of [['size', 'Real size'], ['cells', 'Number of cells'], ['nucleus', 'Nucleus'], ['food', 'Food'], ['group', 'Kingdom']]) { const x = el('div', 'reading'); x.append(el('span', '', t), el('b', q === 'group' ? 'moving' : '', d.facts[q])); g.append(x); } f.append(g);
    const tb = el('table'), hr = el('tr'), th = el('thead'), b = el('tbody'); ['', 'Cells', 'Nucleus', 'Kingdom'].forEach(x => { const e = el('th', '', x); e.scope = 'col'; hr.append(e); }); th.append(hr); LAB.tabs.forEach(({ def: q }) => { const tr = el('tr', q === d ? 'here' : ''), z = el('th', '', q.title); z.scope = 'row'; tr.append(z, el('td', '', q.facts.cells), el('td', '', q.facts.nucleus), el('td', '', q.facts.group)); b.append(tr); }); tb.append(th, b); const w = el('div', 'table-wrap'); w.append(tb); card(p, 'All six side by side').append(w);
  }
  function sync() {
    const s = A.sim, P = A.P, d = A.def; if (!s) return; const q = A.quiz, p = s.by[P.part], a = d.acts.find(x => x[0] === P.act), stop = A.mode === 'tour' ? A.tour[A.ti] : null;
    let t1, t2, cls = 'equation rest'; if (A.mode === 'quiz') { if (q.over) { t1 = q.good + ' of 5 found at once'; t2 = q.good === 5 ? 'Excellent. You know this organism well.' : 'Take the guided tour and try again.'; } else { t1 = 'Find: ' + s.by[q.ask].name; t2 = q.msg || 'Click it on the model. You can turn the model and zoom.'; if (q.bad) cls = 'equation warn'; } } else if (p) { t1 = p.name; t2 = p.t; } else if (P.act !== 'rest') { t1 = a[1]; t2 = d.actText[P.act]; } else { t1 = d.title; t2 = 'Click any part of the model, a label or a button below.'; }
    ui.vs.className = cls; set(ui.vs, t1); set(ui.vt, t2); ui.pips.hidden = A.mode !== 'quiz'; ui.next.hidden = !(A.mode === 'quiz' && q.over); if (q) { [...ui.pips.children].forEach((e, i) => { e.className = q.res[i] === undefined ? '' : q.res[i] ? 'ok' : 'no'; }); ui.pips.setAttribute('aria-label', q.res.length + ' of 5 questions done, ' + q.good + ' found at once'); }
    const n = ui.open.n; if (+n.value !== P.open) n.value = P.open; n.style.setProperty('--f', P.open + '%'); set(ui.open.o, P.open + ' %'); n.setAttribute('aria-valuetext', P.open + ' percent open');
    for (const k of ['act', 'part', 'names']) ui[k].bs.forEach(b => { const v = String(b._v === (P[k] || '')); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v); }); ui.part.r.hidden = ui.names.r.hidden = A.mode === 'quiz';
    for (const [id, m] of [['mTour', 'tour'], ['mFree', 'free'], ['mQuiz', 'quiz']]) $(id).setAttribute('aria-pressed', String(A.mode === m)); set($('play'), A.run ? 'Pause' : 'Play');
    set($('stateText'), A.mode === 'tour' ? 'Tour ' + (A.ti + 1) + ' of ' + A.tour.length : A.mode === 'quiz' ? 'Quiz' : ''); set($('caption'), A.mode === 'tour' ? stop.say : A.mode === 'quiz' ? (q.over ? t1 : t1 + (q.msg ? '. ' + q.msg : '')) : ''); $('capBox').hidden = A.mode === 'free'; E.dirty = true;
  }

  /* ---------- what the visitor can do (nothing until the model has loaded: A.sim is null) ---------- */
  A.go = id => { const s = A.sim; if (!s) return; const P = A.P, p = s.by[id]; P.part = id || ''; s.el = 0; if (p) { if (p.inside && P.open < 60) P.open = 100; if (!p.inside && !p.on && P.open > 0 && (p.hide || s.live.cut && s.live.cut(p.at))) P.open = 0; if (id === 'tongue') P.act = 'drink'; else if (P.act === 'drink' || P.act === 'grow' || P.act === 'bloom') P.act = 'rest'; } s.look(id); sync(); };
  A.act = a => { const s = A.sim; if (!s) return; A.P.act = a; A.P.part = ''; if ((a === 'grow' || a === 'bloom' || A.def.key === 'fly') && a !== 'rest') A.P.open = 0; s.start(a); if (a === 'drink') s.look('tongue'); else E.home(); A.run = true; sync(); };
  A.open = v => { const s = A.sim, was = A.P.open; if (!s) return; A.P.open = v; if (A.P.act === 'grow' || A.P.act === 'bloom') A.P.act = 'rest'; const p = s.by[A.P.part]; if (p && (p.inside && v < 55 || p.hide && v > 30)) A.P.part = ''; if (was < 12 && v >= 12) s.openView(); sync(); };
  const take = () => { if (A.mode === 'tour') { A.mode = 'free'; } };
  A.pause = () => { A.run = !A.run; sync(); };
  const choose = id => { if (A.mode === 'quiz') { answer(id); return; } take(); A.go(id); };

  /* guided tour: overview, every part, then the moving scenes */
  const makeTour = d => [{ say: d.title + ', ' + d.sci + '. ' + d.facts.size[0].toUpperCase() + d.facts.size.slice(1) + '.', part: '', open: 0, act: 'rest' }, ...[...d.parts].sort((a, b) => (a.inside || 0) - (b.inside || 0)).map(p => ({ say: p.name + ': ' + p.s, part: p.id, open: p.inside ? 100 : 0, act: p.id === 'tongue' ? 'drink' : 'rest' })), ...d.acts.slice(1).map(a => ({ say: a[1] + '. ' + d.actText[a[0]].split('. ')[0].replace(/\.$/, '') + '.', part: '', open: 0, act: a[0], long: 1 }))];
  function stop(i) { const q = A.tour[A.ti = i % A.tour.length], P = A.P, s = A.sim; A.tt = 0; P.open = q.open; P.act = q.act; P.part = q.part; P.names = 'on'; s.el = 0; if (q.act !== 'rest') s.start(q.act); s.look(q.part); sync(); }
  /* quiz: five parts have to be found by a click */
  function newQuiz() { const d = A.def, r = d.parts.filter(p => p.id !== 'tric' && p.id !== 'nerve'); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } A.quiz = { list: r.slice(0, 5).sort((a, b) => (a.inside || 0) - (b.inside || 0)).map(p => p.id), k: 0, res: [], good: 0, wrong: 0 }; ask(); }
  function ask() { const q = A.quiz, s = A.sim; s.mark = s.ask = ''; if (q.k >= 5) { q.over = true; A.P.open = 0; E.home(); sync(); return; } q.ask = s.ask = q.list[q.k]; q.wrong = 0; q.msg = ''; q.bad = false; q.wait = 0; const p = s.by[q.ask], o = p.inside ? 100 : 0; if (q.k === 0 || A.P.open !== o) { A.P.open = o; if (o) s.openView(); else E.home(); } A.P.act = q.ask === 'tongue' ? 'drink' : 'rest'; sync(); }
  function answer(id) { const q = A.quiz, s = A.sim; if (!q || q.over || q.wait || !id) return; if (id === q.ask) { q.res.push(q.wrong === 0); if (!q.wrong) q.good++; q.msg = 'Right! ' + s.by[id].s; q.bad = false; s.mark = id; s.el = 0; q.wait = 3; } else { q.wrong++; q.bad = true; if (q.wrong >= 2) { q.res.push(false); q.msg = 'That is: ' + s.by[id].name + '. Look, here it is.'; s.mark = q.ask; s.el = 0; s.look(q.ask); q.moved = true; q.wait = 4.5; } else q.msg = 'That is: ' + s.by[id].name + '. Try again.'; } sync(); }
  A.answer = answer;
  A.setMode = (m, again) => { if (!A.sim || A.mode === m && !again) return; A.mode = m; A.run = true; const P = A.P; A.quiz = null; A.sim.mark = ''; if (m === 'tour') stop(0); else if (m === 'quiz') { P.part = ''; P.names = 'quiz'; newQuiz(); } else { P.names = 'on'; P.act = 'rest'; sync(); } sync(); };

  /* ---------- tabs ---------- */
  A.select = async i => {
    if (i === A.i) return; A.i = i; const t = LAB.tabs[i], d = A.def = t.def; [...$('tabs').children].forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; }); const tb = $('tab-' + i), nv = $('tabs'); nv.scrollLeft = tb.offsetLeft - (nv.clientWidth - tb.offsetWidth) / 2;
    A.sim = null; A.quiz = null; A.mode = 'tour'; A.P = { part: '', open: 0, act: 'rest', names: 'on' }; panel(); $('labels').textContent = ''; const m = $('msg'); m.hidden = false; m.textContent = 'Loading the model'; $('note').textContent = '';
    let c = A.cache.find(x => x.i === i); try { if (!c) { await new Promise(r => setTimeout(r, 30)); await load(d.key); if (A.i !== i) return; const sim = t.build(A.P); await Promise.all(K.wait); c = { i, sim }; A.cache.push(c); if (A.i !== i) return; } } catch (e) { console.warn(e); if (A.i === i) m.textContent = 'The model could not be loaded. Keep the assets folder next to index.html.'; return; }
    A.cache = A.cache.filter(x => x.i !== i); A.cache.push(c); while (A.cache.length > 2) E.disposeSim(A.cache.shift().sim); /* two scenes at most stay in memory */
    A.sim = c.sim; const s = A.sim; s.P = Object.assign(s.P, A.P); A.P = s.P; s.choose = choose; s.open = 0; A.tour = makeTour(d); A.mode = reduced.matches ? 'free' : 'tour'; A.run = !reduced.matches; E.setSim(s); set($('note'), d.note); s.tick(0); if (A.mode === 'tour') { stop(0); E.home(true); } sync(); E.render(); m.hidden = true; $('live').textContent = d.title; A.shown = i;
  };

  /* ---------- loop ---------- */
  A.tick = dt => {
    const s = A.sim; if (!s) return; const P = A.P;
    if (A.run) { s.tick(dt); if (A.mode === 'tour') { A.tt += dt; if (A.tt > (A.tour[A.ti].long ? 9 : 5.5 + A.tour[A.ti].say.length * .02)) stop(A.ti + 1); } E.dirty = true; } else if (Math.abs(s.open - P.open / 100) > .001 || s.el < 3) { const o = s.t; s.tick(Math.min(dt, .03)); s.t = o; E.dirty = true; }
    const q = A.quiz; if (q && q.wait) { q.wait -= dt; if (q.wait <= 0) { q.wait = 0; q.k++; if (q.moved) { q.moved = false; if (A.P.open) s.openView(); else E.home(); } ask(); } }
    E.cameraTick(dt);
  };
  E.onGrab = () => { if (A.mode === 'tour' && A.sim) { take(); sync(); } };
  function frame(ts) { requestAnimationFrame(frame); const ms = ts - last; last = ts; if (A.hands) return; /* hands: automated tests drive the clock */ if (document.hidden || !visible || !A.sim) return; A.tick(Math.min(.08, ms / 1000)); if (E.dirty) { E.render(); if (ms < 400) E.tune(ms); } }
  A.sync = sync;

  /* ---------- start ---------- */
  function start() {
    [...$('tabs').children].forEach((b, i) => b.addEventListener('click', () => A.select(i)));
    $('tabs').addEventListener('keydown', e => { const n = LAB.tabs.length, d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; const i = d ? (A.i + d + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1; if (i < 0) return; e.preventDefault(); A.select(i); $('tabs').children[i].focus(); });
    const fail = t => { const m = $('msg'); m.hidden = false; m.textContent = t; };
    try { E.init($('gl'), $('stage'), $('labels')); } catch (err) { console.warn(err); fail('This lab needs WebGL to draw in 3D. Turn on hardware acceleration in your browser settings, or open the lab in a recent version of Chrome, Edge, Firefox or Safari.'); return; }
    if (!(window.LAB_ASSETS && LAB_ASSETS.stand)) { fail('The laboratory could not be loaded. Keep the assets folder next to index.html.'); return; }
    const z = f => () => { E.onGrab(); f(); }; $('zin').onclick = z(() => E.zoom(.8)); $('zout').onclick = z(() => E.zoom(1.25)); $('home').onclick = z(() => { if (A.mode === 'free') A.go(''); else E.home(); });
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: z(() => E.orbit(-.12, 0)), ArrowRight: z(() => E.orbit(.12, 0)), ArrowUp: z(() => E.orbit(0, -.08)), ArrowDown: z(() => E.orbit(0, .08)), '+': z(() => E.zoom(.8)), '=': z(() => E.zoom(.8)), '-': z(() => E.zoom(1.25)), '0': () => E.home(), ' ': A.pause }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage')); document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); requestAnimationFrame(frame);
  }
  start();
})();

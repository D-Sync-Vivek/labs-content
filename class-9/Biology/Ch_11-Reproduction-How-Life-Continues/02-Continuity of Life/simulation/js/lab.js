/* Continuity of Life. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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

  /* ---------- 1 the relay of the monarch butterflies ---------- */
  const KZ = .0318, KX = KZ * .809, loc = ([lo, la], y = .03) => [(lo + 93.5) * KX, y, -(la - 35.5) * KZ], P5 = [[-100.3, 19.8], [-98.2, 31.2], [-94.5, 38.8], [-93, 45], [-83, 45.6]];
  const LEG = LAB.LEG = [{ a: 0, b: 2.0, p: [0, 1], c: 0xffffff }, { a: 2.5, b: 4.2, p: [1, 2], c: 0x35d6b0 }, { a: 4.7, b: 6.2, p: [2, 3], c: 0xffc93c }, { a: 6.7, b: 8.0, p: [3, 4], c: 0xff7ab8 }, { a: 8.5, b: 11.6, p: [4, 1, 0], c: 0xff7a1c }], hav = (a, b) => { const r = PI / 180, h = pow(sin((b[1] - a[1]) * r / 2), 2) + cos(a[1] * r) * cos(b[1] * r) * pow(sin((b[0] - a[0]) * r / 2), 2); return 12742 * Math.asin(sqrt(h)); };
  LEG.forEach(l => { l.km = l.p.slice(1).reduce((s, q, i) => s + hav(P5[l.p[i]], P5[q]), 0); }); LAB.RN = b => ({ all: 5, mid: 2, south: 1 }[b]); LAB.RE = b => ({ all: 13.2, mid: 5.6, south: 3.4 }[b]);
  const MO = [[0, 2], [2, 3.2], [2.5, 3.7], [4.2, 4.9], [4.7, 5.2], [6.2, 6.3], [6.7, 6.5], [8, 7.5], [8.5, 7.8], [11.6, 10.1], [13.2, 14]], MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  LAB.month = u => { let i = 0; while (i < MO.length - 2 && u > MO[i + 1][0]) i++; const [a, b] = [MO[i], MO[i + 1]]; return MN[floor(lerp(a[1], b[1], lin(u, a[0], b[0])) + 1e-6) % 12]; };
  /* butterflies: many small ones, or one large. Left and right wings hang in mirrored groups */
  const flock = (s, par, n) => { const S = [1, -1].map(sd => { const q = new T.Group(); q.scale.z = sd; par.add(q); return [copies(s, q, 'monarch', 'fwl', n), copies(s, q, 'monarch', 'hwl', n), sd]; }), B = copies(s, par, 'monarch', 'bodyl', n), Mb = new T.Matrix4(), Ml = new T.Matrix4(); return { set(i, x, y, z, ry, pit, k, a) { if (!(k > 0)) { B.set(i); S.forEach(v => { v[0].set(i); v[1].set(i); }); return; } B.set(i, mat(x, y, z, 0, ry, pit, k)); S.forEach(([f, h, sd]) => { Mb.copy(mat(x, y, z * sd, 0, ry * sd, pit, k)); Ml.copy(Mb).multiply(mat(.05, .02, .03, -a, 0, 0, 1)); f.set(i, Ml); Ml.copy(Mb).multiply(mat(-.02, .012, .03, -a * .94, 0, 0, 1)); h.set(i, Ml); }); }, done() { B.done(); S.forEach(v => { v[0].done(); v[1].done(); }); } }; };
  const hero = () => { const q = new T.Group(), W = []; q.add(K.part('monarch', 'body')); [1, -1].forEach(sd => { const w = new T.Group(); w.scale.z = sd; [['fw', .05, .02], ['hw', -.02, .012]].forEach(([n, x, y]) => { const o = K.part('monarch', n); o.position.set(x, y, .03); w.add(o); W.push(o); }); q.add(w); }); q.flap = a => W.forEach((o, i) => { o.rotation.x = -a * (i % 2 ? .94 : 1); }); return q; };
  R.relay = (s, X) => {
    const g = group(s, X), mg = new T.Group(), KM = .94; mg.position.set(-.42, .66, -.02); mg.rotation.x = .66; mg.scale.setScalar(KM); g.add(mg); slab(s, mg, 1.72, .06, 1.40, 0, -.058, 0, 'white'); slab(s, mg, 1.67, .03, 1.35, 0, -.028, 0, 'dark'); const sea = own(s, 'satin'); sea.color.setHex(0x14557a); sea.roughness = .3; slab(s, mg, 1.625, .012, 1.305, 0, -.0165, 0, sea); const gl = lamp(s, 0x12b5d6), gd = lamp(s, 0x7fd4ee, .35); [[1.63, .004, 0, -.655], [1.63, .004, 0, .655], [.004, 1.31, -.815, 0], [.004, 1.31, .815, 0]].forEach(([w, d, x, z]) => slab(s, mg, w, .008, d, x, -.010, z, gl)); [-120, -110, -100, -90, -80, -70].forEach(l => slab(s, mg, .0016, .001, 1.30, (l + 93.5) * KX, -.0098, 0, gd)); [20, 30, 40, 50].forEach(l => slab(s, mg, 1.62, .001, .0016, 0, -.0098, -(l - 35.5) * KZ, gd));
    mg.add(K.part('map', 'land'), K.part('map', 'lines')); g.add(K.mesh(cyl(.075, .54, 40), K.material('steel'), [-.42, .27, -.06]), K.mesh(cyl(.30, .05, 64), K.material('white'), [-.42, .025, -.06]), K.mesh(cyl(.10, .04, 40), K.material('dark'), [-.42, .53, -.06]));
    const TR = LEG.map((l, i) => { const p = []; l.p.forEach((q, j) => { const a = loc(P5[q]); if (j) { const b = loc(P5[l.p[j - 1]]); p.push([(a[0] + b[0]) / 2 + (i === 4 ? j === 1 ? .16 : .07 : 0), .13, (a[2] + b[2]) / 2]); } p.push([a[0], .05, a[2]]); }); return tubeOf(mg, p, .0075, lamp(s, l.c), 90); }), pins = P5.map(q => { const a = loc(q), m = lamp(s, 0xffffff), o = K.mesh(lit(new T.TorusGeometry(.045, .005, 10, 48).rotateX(PI / 2)), m, [a[0], .036, a[2]], false); mg.add(o); o.m = m; return o; });
    const WEED = P5.slice(1).map((q, i) => { const o = K.part('green', 'weed'), a = loc(q); o.position.set(a[0] - .055, .028, a[2] + .01); o.scale.setScalar(.13); mg.add(o); return o; }), FIR = [[-.03, .02], [.03, .035], [.055, -.01], [-.06, -.005]].map(([x, z], i) => { const o = K.part('green', 'fir'), a = loc(P5[0]); o.position.set(a[0] + x, .045, a[2] + z); o.scale.setScalar(.13 - .012 * i); mg.add(o); return o; });
    const NB = 12, FL = flock(s, mg, NB), HX = .34, HZ = .52, pl = plinth(s, g, HX, HZ, .20, .05), weed = K.part('green', 'weed'), fir = K.part('green', 'fir'), hb = hero(), CL = flock(s, g, 40); weed.position.set(HX, .05, HZ); weed.scale.setScalar(.46); fir.position.set(HX, .05, HZ); fir.scale.set(.74, .66, .74); g.add(weed, fir, hb); void pl;
    const r = base({ g, at: { m: no, s: no, h: no, e: no, w: no, x: no }, own: { end: () => T0 + LAB.RE(r.P.b), draw(t) { const P = r.P, u = max(0, t - T0), n = LAB.RN(P.b), E = LAB.RE(P.b); r.u = u; let gi = 0; while (gi < n - 1 && u >= LEG[gi + 1].a - .25) gi++; const l = LEG[gi], f = lin(u, l.a, l.b), last = gi === n - 1, dead = r.dead = n < 5 && u > l.b + .5; r.gi = gi; r.f = f; r.rest = f >= 1; r.km = LEG.reduce((a, q, i) => a + (i < n ? q.km * lin(u, q.a, q.b) : 0), 0); r.mon = LAB.month(u);
      TR.forEach((o, i) => o.show(i < n ? step(u, LEG[i].a, LEG[i].b) : 0)); const old = gi && u < l.a + .05 ? 1 : 0; void old; const c = TR[gi].c, v = new T.Vector3(), w = new T.Vector3(), e = smooth(f), win = gi === 4 && f >= 1; for (let i = 0; i < NB; i++) { const q = clamp(e - .10 * rn2(i) * (1 - e) - (f < 1 ? .05 * rn2(i + 7) : 0), 0, 1); c.getPoint(q, v); c.getPoint(min(1, q + .02), w); if (q > .97) { c.getPoint(.95, v); c.getPoint(1, w); const a = Math.atan2(-(w.z - v.z), w.x - v.x); c.getPoint(q, v); v.dir = a; } else v.dir = Math.atan2(-(w.z - v.z), w.x - v.x); const sp = .085 * (.35 + .65 * sin(PI * clamp(q, .12, .88))), ox = sp * (rn2(i + 20) - .5) * 2, oz = sp * (rn2(i + 40) - .5) * 2, ho = .035 + .05 * rn2(i + 60), al = dead ? 0 : gi && u < l.a ? step(u, l.a - .25, l.a) : win ? 0 : 1; FL.set(i, v.x + ox, v.y + ho + .008 * sin(t * 3 + i * 2), v.z + oz, v.dir + .25 * sin(i * 3 + t), .10, .060 * al, .25 + .75 * sin(t * 13 + i * 2.1)); } FL.done();
      pins.forEach((o, i) => { const act = i === l.p[l.p.length - 1] && u > l.b && u < l.b + .8 && !win; o.scale.setScalar(1 + (act ? .5 * sin((u - l.b) * PI / .8) : 0)); o.m.color.setHex(i <= gi || gi === 4 ? LEG[min(gi, 4)].c : 0xffffff); }); WEED.forEach((o, i) => { o.visible = !(P.b === 'south' && i === 0 || P.b === 'mid' && i === 1); }); const wi = win && u > 11.9; r.win = wi; const miss = dead || n < 5 && u > l.b - .2; weed.visible = !wi && !miss; fir.visible = wi; for (let i = 0; i < 40; i++) { const y = .26 + .60 * (i + .5) / 40, a = i * 2.4, rr = .175 * (1 - y / 1.0) + .026; CL.set(i, HX + rr * cos(a), .05 + y * .66, HZ + rr * sin(a), -a, 1.1, wi ? .05 : 0, 1.35 + .1 * sin(t + i)); } CL.done();
      const hv = !dead && !wi; hb.visible = hv || wi; const fl = f < 1 && u > 0; hb.position.set(HX + (wi ? .01 : .07), (wi ? .80 : .68) + (miss ? .0 : 0) + (fl ? .05 + .02 * sin(t * 5) : 0), HZ + .02); hb.scale.setScalar(.27); hb.rotation.set(.62, 2.75 + .12 * sin(t * .7), .28); hb.flap(fl ? .35 + .62 * sin(t * 9) : .55 + .5 * sin(t * 1.5)); const W2 = p => { v.set(...p); mg.updateMatrix(); v.applyMatrix4(mg.matrix); return [v.x, v.y, v.z]; }; const pt = c.getPoint(clamp(e, 0, 1), new T.Vector3()); A7(r, X, { m: W2(loc(P5[0], .08)), h: hb.visible ? [HX + .10, .93 + (wi ? .12 : 0), HZ] : no, s: dead || win ? no : W2([pt.x, pt.y + .12, pt.z]), e: gi < 4 && f >= 1 && !miss ? W2(loc(P5[l.p[1]], .06)) : no, w: wi ? [HX + .16, .22, HZ + .1] : hv && !miss ? [HX + .16, .25, HZ + .05] : no, x: miss ? W2(loc(P5[l.p[1]], .06)) : no }); } } }); return r;
  };

  /* ---------- 2 DNA from strawberries ---------- */
  const helix = (s, g, R0, H, n, tw) => { const q = new T.Group(), A = [], B = []; for (let i = 0; i <= 160; i++) { const v = i / 160, a = v * tw; A.push([R0 * cos(a), (v - .5) * H, R0 * sin(a)]); B.push([R0 * cos(a + 2.4), (v - .5) * H, R0 * sin(a + 2.4)]); } const m1 = own(s, 'chrm'), m2 = own(s, 'chrm'); m1.color.setHex(0x3f8fe0); m2.color.setHex(0xe8eef4); [[A, m1], [B, m2]].forEach(([p, m]) => q.add(K.mesh(taper(p.map(v => new T.Vector3(...v)), p.map(() => R0 * .15), 10), m))); const bm = own(s, 'chrm'); bm.color.setHex(0xffffff); const ro = rods(s, q, n * 2, bm, 10), C4 = [0xf2b632, 0x35b58a, 0xe5566d, 0x7a6be0].map(h => new T.Color(h)); for (let i = 0; i < n; i++) { const v = (i + .5) / n, a = v * tw, y = (v - .5) * H, p = [R0 * cos(a), y, R0 * sin(a)], z = [R0 * cos(a + 2.4), y, R0 * sin(a + 2.4)], c = p.map((e, j) => (e + z[j]) / 2), k = floor(rn2(i + 3) * 4); ro.put(2 * i, p, c, R0 * .085); ro.put(2 * i + 1, c, z, R0 * .085); ro.o.setColorAt(2 * i, C4[k]); ro.o.setColorAt(2 * i + 1, C4[[1, 0, 3, 2][k]]); } ro.done(); g.add(q); return q; };
  const DT = LAB.DT = [2, 3.4, 6, 7.8, 11];
  R.dna = (s, X) => {
    const g = group(s, X), PX = -.88, GX = -.20, HXX = .35, py = .10, PR = .235, GR = .225, st = K.material('steel'), dk = K.material('dark'), wh = K.material('white'); slab(s, g, 1.86, .06, .66, -.27, .03, 0, 'white'); slab(s, g, 1.83, .02, .63, -.27, .068, 0, 'dark'); const cy = lamp(s, 0x12b5d6); slab(s, g, 1.862, .006, .004, -.27, .052, .331, cy);
    const liq = (hex, x, R0, cl) => { const m = own(s, cl ? 'clear' : 'ovul'); m.color.setHex(hex); if (!cl) { m.transparent = true; m.opacity = .90; } const o = K.mesh(cyl(R0, 1, 72), m, null, false); o.renderOrder = 4; g.add(o); o.m = m; o.lv = (a, b) => { o.visible = b - a > .002; if (o.visible) { o.position.set(x, (a + b) / 2, 0); o.scale.y = b - a; } }; return o; }, vessel = (x, R0, h, lip = .012) => { const m = own(s, 'glass'), p = [[0, 0], [R0 - .02, 0], [R0, .02], [R0, h - .02], [R0 + lip, h], [R0 + lip * .4, h + .004], [R0 - .012, h - .02], [R0 - .012, .03], [R0 - .03, .016], [0, .016]].map(v => new T.Vector2(...v)), o = K.mesh(lit(new T.LatheGeometry(p, 96)), m, [x, py, 0], false); o.renderOrder = 8; g.add(o); const w = K.mesh(lit(new T.CylinderGeometry(R0 - .013, R0 - .013, h - .05, 72, 1, true)), far(s, 0x0c3046, .95), [x, py + h / 2, 0], false); w.renderOrder = 0; g.add(w); [.25, .5, .75].forEach(v => { const q = K.mesh(lit(new T.TorusGeometry(R0 + .001, .0016, 6, 40, .5).rotateX(PI / 2)), lamp(s, 0xffffff, .9), [x, py + h * v, 0], false); q.rotation.y = -PI / 2 - .9; q.renderOrder = 9; g.add(q); }); return o; };
    /* the press */
    vessel(PX, PR, .62); const mash = liq(0xd0182c, PX, PR - .016), pis = new T.Group(); pis.add(K.mesh(cyl(PR - .02, .035, 64), wh, [0, 0, 0]), K.mesh(cyl(.026, .60, 24), st, [0, .31, 0]), K.mesh(cyl(PR - .035, .012, 64), dk, [0, -.022, 0])); pis.position.set(PX, 1, 0); g.add(pis); [-1, 1].forEach(q => g.add(K.mesh(cyl(.018, 1.18, 20), st, [PX + q * (PR + .05), .66, -.06]))); slab(s, g, 2 * PR + .20, .07, .16, PX, 1.27, -.06, 'white'); slab(s, g, 2 * PR + .12, .012, .165, PX, 1.235, -.06, dk); const BE = [[-.10, .125, .05, .3], [.09, .125, .07, 2], [.01, .125, -.11, 4], [-.05, .30, .06, 1], [.07, .32, -.03, 5]].map(([x, y, z, a]) => { const o = K.part('berry', 'berry'); o.position.set(PX + x, py + y, z); o.rotation.set(.3 * sin(a * 3), a, .25 * cos(a * 5)); o.scale.setScalar(.225); g.add(o); return Object.assign(o, { y0: y, a }); });
    /* pipe with the filter between press and glass */
    const pm = own(s, 'glass'); tubeOf(g, [[PX + PR - .02, py + .06, 0], [PX + PR + .10, py + .10, 0], [-.52, .70, 0], [-.42, 1.10, 0], [GX - .10, 1.16, 0], [GX - .06, 1.10, 0]], .022, pm, 80).renderOrder = 8; const juiceP = tubeOf(g, [[PX + PR - .02, py + .06, 0], [PX + PR + .10, py + .10, 0], [-.52, .70, 0], [-.42, 1.10, 0], [GX - .10, 1.16, 0], [GX - .06, 1.10, 0]], .014, (() => { const m = own(s, 'chrm'); m.color.setHex(0xc41628); return m; })(), 80); const fb = K.mesh(cyl(.052, .11, 40), wh, [-.525, .69, 0]); fb.rotation.z = -.16; g.add(fb); const fr = K.mesh(cyl(.054, .02, 40), cy, [-.525, .69, 0], false); fr.rotation.z = -.16; g.add(fr);
    /* the tall glass */
    vessel(GX, GR, .92); const juice = liq(0xd02038, GX, GR - .014), alc = liq(0x9fd4ea, GX, GR - .014, true), noz = new T.Group(); alc.m.userData.px && 0; noz.add(K.mesh(cyl(.022, .15, 24), st, [0, .02, 0]), K.mesh(cyl(.014, .06, 20, .02), dk, [0, -.08, 0])); noz.position.set(GX + .11, 1.20, 0); g.add(noz); tubeOf(g, [[GX + .11, 1.27, 0], [GX + .11, 1.36, -.05], [GX + .10, 1.34, -.24], [GX + .06, .8, -.30], [GX + .06, .06, -.30]], .014, st, 60); const drip = many(s, g, sph(1, 10, 8), lamp(s, 0xd8243a), 24), dripA = many(s, g, sph(1, 10, 8), lamp(s, 0xbfe6f6), 24), foam = many(s, g, sph(1, 10, 8), own(s, 'clear'), 90);
    const tm = own(s, 'ovul'); tm.color.setHex(0xffffff); tm.emissive = new T.Color(0x9fb4c0); tm.emissiveIntensity = .55; const TH = [], Y0 = .50; for (let i = 0; i < 84; i++) { const p = [], a = i * 2.4, q = .175 * sqrt(rn2(i)), H = .10 + .27 * rn2(i + 50) * (1 - q * 2.5); for (let j = 0; j <= 9; j++) { const v = j / 9; p.push([GX + (q * (1 - .55 * v)) * cos(a + v * 1.4) + .022 * sin(j * 1.9 + i), Y0 - .005 + H * v + .012 * sin(j * 2.3 + i * 1.3), (q * (1 - .55 * v)) * sin(a + v * 1.4) + .022 * cos(j * 1.7 + i * 2)]); } const o = tubeOf(g, p, .0036 + .0030 * rn2(i + 9), tm, 60); o.castShadow = false; TH.push(o); } const mat0 = K.mesh(sph(1, 48, 24), (() => { const m = own(s, 'sac'); m.color.setHex(0xffffff); return m; })(), [GX, Y0 + .012, 0], false); mat0.renderOrder = 6; g.add(mat0); const bubs = many(s, g, sph(1, 8, 6), lamp(s, 0xffffff, .8), 40);
    /* the look inside: a cell, then its DNA */
    const HY = .84; emitter(s, g, HXX, .08, 0, .15)(HY - .10, .21); const ball = K.mesh(sph(.25, 56, 40), far(s, 0x0d3b52, .95), [HXX, HY, 0], false); ball.renderOrder = 0; const rim = K.mesh(lit(new T.TorusGeometry(.252, .006, 12, 100)), cy, [HXX, HY, 0], false); g.add(ball, rim); const ce = new T.Group(); ce.position.set(HXX, HY, 0); ce.scale.setScalar(.88); g.add(ce); const wm = own(s, 'cwallg'), wall = K.mesh(pillow(.55, 48, 32), wm, null, false); wm.color.setHex(0xe86a78); wall.scale.setScalar(.215); wall.renderOrder = 6; const nm = own(s, 'cwallg'), nuc = K.mesh(sph(.105, 40, 28), nm, null, false); nm.color.setHex(0xb48cf0); nuc.renderOrder = 5; ce.add(wall, nuc); const coil = [], dm = own(s, 'chrm'); dm.color.setHex(0x5fb4ff); for (let i = 0; i < 6; i++) { const p = []; for (let j = 0; j <= 14; j++) { const e = i * 9 + j; p.push([.075 * sin(e * 1.7 + i), .075 * sin(e * 2.3 + 1), .075 * cos(e * 1.9 + i * 2)]); } const o = tubeOf(ce, p, .0052, dm, 120); o.castShadow = false; coil.push(o); } const frag = many(s, ce, sph(1, 10, 8), (() => { const m = own(s, 'chrm'); m.color.setHex(0xe86a78); return m; })(), 70), soap = many(s, ce, sph(1, 12, 9), (() => { const m = own(s, 'chrm'); m.color.setHex(0xffd45a); return m; })(), 60), hx = helix(s, ce, .075, .50, 26, 12);
    const r = base({ g, at: { p: no, f: no, a: no, j: no, d: no, c: no, n: no, x: no }, own: { end: () => T0 + DT[4], draw(t) { const P = r.P, u = max(0, t - T0), so = P.s === 'yes', al = P.a === 'alc'; r.u = u; r.ph = u <= 0 ? -1 : u < DT[0] ? 0 : u < DT[1] ? 1 : u < DT[2] ? 2 : u < DT[3] ? 3 : 4; r.good = so && al; const pr = step(u, .2, 1.8), up = step(u, 1.85, 2.3), sol = lin(u, 2.2, 3.3), fl = lin(u, 3.7, 5.9), ad = lin(u, 6.2, 7.6), gr = step(u, 7.6, 10.4) * (al ? so ? 1 : .10 : 0); r.gr = gr;
      const top = lerp(.60, .115, pr); pis.position.y = py + (up > 0 ? lerp(top, .66, up) : top); BE.forEach(o => { const h = min(1, max(.06, (top - .02) / (o.y0 + .10))), k = .225 * (1 - step(u, 1.5, 2.1)); o.visible = k > .01; o.scale.set(k * (1 + .35 * (1 - h)), k * h, k * (1 + .35 * (1 - h))); o.position.y = py + min(o.y0, max(.03, o.y0 * h)); }); const ml = (.105 * step(u, .5, 1.8) + .13 * sol) * (1 - .93 * fl); mash.lv(py + .017, py + .017 + ml); mash.m.color.setHex(0xc81428).lerp(new T.Color(0xe04a58), sol); for (let i = 0; i < 90; i++) { const a = i * 2.4, q = (PR - .03) * sqrt(rn2(i)); foam.put(i, PX + q * cos(a), py + .02 + ml + .004 + .010 * rn2(i + 4), q * sin(a), so && sol > .1 && fl < .9 ? (.006 + .011 * rn2(i + 8)) * min(1, sol * 2) : 0); } foam.done();
      juiceP.visible = fl > 0 && fl < 1; const jl = .37 * fl, base0 = py + .017; const mixv = !al && ad > 0; juice.lv(base0, base0 + jl + (mixv ? .40 * ad : 0)); juice.m.color.setHex(0xd02038).lerp(new T.Color(0xf08a92), mixv ? ad * .8 : 0); alc.lv(base0 + .37, base0 + .37 + (al ? .40 * ad : 0)); const lev = base0 + jl; for (let i = 0; i < 24; i++) { const v = (i / 24 + t * 1.6) % 1, on = fl > 0 && fl < 1, y = 1.09 - (1.09 - lev) * v * v; drip.put(i, GX - .06, y, 0, on ? .010 : 0); const w = (i / 24 + t * 1.4) % 1, sl = base0 + .37 + .40 * ad, oa = ad > 0 && ad < 1; dripA.put(i, GX + .11 + (GR - .03 - .11) * min(1, w * 3), 1.10 - (1.10 - sl) * w * w, 0, oa ? .008 : 0); } drip.done(); dripA.done();
      TH.forEach((o, i) => { const f = clamp(gr * 1.5 - .5 * rn2(i + 70), 0, 1); o.show(so ? f : i < 5 ? f * 6 : 0); }); const mg2 = al ? (so ? 1 : .25) * step(u, 7.4, 9) : 0; mat0.visible = mg2 > .01; mat0.scale.set((GR - .03) * min(1, .5 + mg2 * .5), .020 * mg2 + .0001, (GR - .03) * min(1, .5 + mg2 * .5)); for (let i = 0; i < 40; i++) { const v = (rn2(i) + t * .10 * (1 + rn2(i + 5))) % 1, a = i * 2.4; bubs.put(i, GX + .13 * rn2(i + 2) * cos(a), Y0 + v * .34, .13 * rn2(i + 2) * sin(a), gr > .3 ? .0028 : 0); } bubs.done();
      const br = so ? step(u, 2.3, 4.2) : 0, sm = step(u, 0, 1), clp = al ? step(u, 7.4, 8.6) * (so ? 1 : 0) : 0; void sm; const show = clp < .98; wall.visible = nuc.visible = br < .55; wall.scale.setScalar(.215 * (1 + .12 * br)); nuc.scale.setScalar(1 + .3 * br); wm.color.setHex(0xe86a78); coil.forEach((o, i) => { o.visible = show; const k = 1 + 1.35 * br * (.6 + .4 * rn2(i)); o.scale.setScalar(k * (1 - clp)); o.rotation.set(.3 * sin(t * .5 + i) * br, t * .12 * (1 + br), .4 * br * sin(i)); }); for (let i = 0; i < 70; i++) { const y = 1 - 2 * (i + .5) / 70, q = sqrt(1 - y * y), a = i * 2.4, R1 = .19 + .05 * br; frag.put(i, R1 * q * cos(a) + .008 * sin(t * 2 + i), R1 * y, R1 * q * sin(a), br > .5 && clp < .7 ? .013 * rn2(i + 3) + .005 : 0); } frag.done(); for (let i = 0; i < 60; i++) { const y = 1 - 2 * (i + .5) / 60, q = sqrt(1 - y * y), a = i * 2.4 + 1, w = step(u, 2.0, 3.2), R1 = lerp(.36, .215, w) + .01 * sin(t * 3 + i); soap.put(i, R1 * q * cos(a), R1 * y, R1 * q * sin(a), so && w > .15 && w <= 1 && clp < .5 ? .010 : 0); } soap.done(); hx.visible = clp > .02; hx.scale.setScalar(max(.01, clp)); hx.rotation.set(0, t * .5, .18);
      A7(r, X, { p: u < 3.4 ? [PX, py + .30, PR] : no, f: u > 3.2 && u < 6.4 ? [-.525, .75, .05] : no, j: u > 4.4 ? [GX - .15, .34, GR] : no, a: u > 6.8 ? [GX + .12, .86, GR] : no, d: gr > .3 ? [GX - .03, .62, .12] : no, c: clp < .5 ? [HXX, HY + .255, 0] : no, n: clp > .6 ? [HXX, HY + .255, 0] : no, x: u > 9 && !r.good ? [GX, 1.0, 0] : no }); } } }); return r;
  };

  /* ---------- 3 a cell shares its chromosomes ---------- */
  const CHR = [[.150, .020], [.095, .090], [.112, .106], [.022, .020]], CC = [[0xb80a68, 0xf45cae], [0x1048c0, 0x46a4ff], [0xc06a00, 0xffbe28], [0x0c7a58, 0x3cdcaa]], CT = [1.2, 2.6, 4.4, 6.4, 8.8];
  const armG = L => { const p = [], r = []; for (let i = 0; i <= 16; i++) { const v = i / 16; p.push(new T.Vector3(.010 * sin(v * 5) * L * 6, L * v, 0)); const c = L < .05 ? sqrt(max(0, 1 - v * v)) : v > .84 ? sqrt(max(0, 1 - pow((v - .84) / .16, 2))) : 1; r.push(.0225 * min(1, .66 + v * 2.2) * max(.02, c)); } return taper(p, r.map(v => v * 1.18), 14); };
  LAB.share = P => { const n = fresh('sh'); let a = [], i = 0; do { a = Array.from({ length: 8 }, (_, j) => rn2(n * 31 + j * 7 + 400 * i) < .5 ? 0 : 1); i++; } while (a.reduce((x, y) => x + y) < 2 || a.reduce((x, y) => x + y) > 6 || a.reduce((x, y) => x + y) === 4); void P; return a; };
  R.cell = (s, X) => {
    const g = group(s, X), CX = -.30, CY = .70, RR = .80; chamber(s, g, CX, RR, .10, 1.30, 0x0d3b52); const q = new T.Group(); q.position.set(CX, CY, 0); g.add(q); const R0 = .465, sk = cel(s, q, 0x4aa6b8, R0, [.62, .95, 1], .05), nm = [0, 1, 2].map(() => { const m = own(s, 'cwallg'); m.color.setHex(0xb48cf0); const o = K.mesh(sph(1, 44, 30), m, null, false); o.renderOrder = 4; q.add(o); return o; });
    const TH = [], set = Array.from({ length: 8 }, (_, i) => { const ty = i >> 1, w = i % 2, m = own(s, 'chra'); m.color.setHex(CC[ty][w]); const mk = () => { const o = new T.Group(), a = K.mesh(armG(CHR[ty][0]), m), b = K.mesh(armG(CHR[ty][1]), m); o.add(a, b, K.mesh(sph(.0165, 14, 10), m)); q.add(o); return Object.assign(o, { a, b }); }; const p = [], p2 = []; for (let j = 0; j <= 12; j++) { const e = i * 13 + j, v = [.165 * sin(e * 1.3 + i), .165 * sin(e * 1.9 + 2), .165 * cos(e * 1.6 + i * 2)]; p.push(v); p2.push([v[0] + .013, v[1] + .013, v[2]]); } TH.push([tubeOf(q, p, .0058, m, 130), tubeOf(q, p2, .0058, m, 130)]); return [mk(), mk()]; });
    const PL = set.map((_, i) => { if (i > 5) { const a = i * PI; return [.07 * cos(a), .07 * sin(a), 0]; } const a = i / 6 * TAU + .4; return [.245 * cos(a), .245 * sin(a), a]; }), S0 = set.map((_, i) => { const y = 1 - 2 * (i + .5) / 8, h = sqrt(1 - y * y), a = i * 2.4; return [.15 * h * cos(a), .16 * y, .15 * h * sin(a)]; });
    const fm = own(s, 'chrm'); fm.color.setHex(0xbfe9f5); const FB = rods(s, q, 60, fm, 6), po = [-1, 1].map(() => { const o = K.mesh(sph(.020, 20, 14), (() => { const m = own(s, 'chrm'); m.color.setHex(0xffe08a); return m; })(), null, false); q.add(o); return o; }), mito = many(s, q, pillow(.75, 12, 8), (() => { const m = own(s, 'chrm'); m.color.setHex(0xd98a5a); return m; })(), 26);
    const r = base({ g, at: { n: no, c: no, f: no, l: no, r: no, w: no }, own: { init(P) { r.sp = LAB.share(P); r.div = P.f === 'yes'; }, end: () => T0 + 10, draw(t) { const P = r.P, u = max(0, t - T0), cp = P.c === 'yes', sp = P.f === 'yes', dv = r.div !== undefined ? r.div : true; r.u = u; const cop = step(u, .1, 1.1), con = step(u, 1.2, 2.4), al = sp ? step(u, 2.4, 3.9) : 0, fi = sp ? step(u, 2.2, 3.4) : 0, pu = sp ? step(u, 4.4, 6.2) : 0, pi = dv ? step(u, 6.2, 8.6) : 0, end = step(u, 7.6, 9); r.ph = u <= 0 ? -1 : u < CT[0] ? 0 : u < CT[1] ? 1 : u < CT[2] ? 2 : u < CT[3] ? 3 : 4; r.cop = cop; r.pu = pu; const yw = lerp(sp ? lerp(.42, .95, al) : .42, .22, pu); q.rotation.y = yw;
      const R1 = R0, el = sp ? step(u, 4.6, 6.4) : 0; sk.u.uR.value = R1; sk.u.uE.value = el; sk.u.uD.value = pi; sk.u.uC.value = .83; const cen = lerp(.36, .83 * R1, pi); [-1, 1].forEach((sd, i) => { po[i].position.set(sd * (.33 + .06 * el), 0, 0); po[i].visible = fi > .02 && end < .9; po[i].scale.setScalar(fi * (1 - end)); });
      TH.forEach(v => { v[0].show(1); v[0].visible = con < .98; v[1].show(cp ? cop : 0); v.forEach(o => { o.scale.setScalar(1 - .45 * con); if (con > .97) o.visible = false; }); });
      set.forEach((pr, i) => pr.forEach((o, w) => { const sd = w ? 1 : -1, one = !cp, go = one ? (r.sp[i] ? 1 : -1) : sd; o.visible = con > .02 && (cp || !w); if (!o.visible) return; const a = S0[i], b = PL[i], gap = one ? 0 : lerp(.017, sp ? .024 : .040, max(al, sp ? 0 : step(u, 5, 6.5))), sc = sp ? step(u, 4.4, 5) : 0; let x = lerp(a[0], 0, al) + (one ? 0 : sd * gap), y = lerp(a[1], b[0], al), z = lerp(a[2], b[1], al); const tx = go * cen, cl = .52; x = lerp(x, tx + (i % 3 - 1) * .035, pu); y = lerp(y, b[0] * cl + (i > 5 ? .0 : 0), pu); z = lerp(z, b[1] * cl, pu); if (sp) { const zz = z, e2 = end; z = lerp(z, .03 * (i % 2), e2); x = lerp(x, tx + zz * 1.05, e2); } const lag = sc * (1 - end); o.position.set(x, y + .003 * sin(t * 2 + i), z); o.scale.setScalar(con * lerp(1.1, 1, end)); const ang = b[2]; o.rotation.set(lerp(i * 1.1, i > 5 ? 0 : -(PI / 2 - ang) + PI / 2, al), 0, lerp(i * .8, 0, al)); const sl = one ? .12 : .16; const base1 = go * lag * .95 + (one ? 0 : -sd * sl * (1 - sc) * -1 * .6); o.a.rotation.z = base1; o.b.rotation.z = PI - base1; }));
      let k = 0; if (fi > .01 && end < .95) { const px = .33 + .06 * el, w = fi * (1 - end); set.forEach((pr, i) => pr.forEach((o, j) => { if (!o.visible) return; const go = cp ? (j ? 1 : -1) : pu > 0 || u > 4.2 ? (r.sp[i] ? 1 : -1) : 0, d = go || 1, a = [d * px, 0, 0], b = [o.position.x, o.position.y, o.position.z]; FB.put(k++, a, a.map((v, e) => lerp(v, b[e], fi)), .0032 * w); })); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .2, y = .27 * cos(a), z = .27 * sin(a); for (const d of [-1, 1]) { FB.put(k++, [d * px, 0, 0], [d * px * (1 - fi), y * fi, z * fi], .0022 * w * (1 - pi)); } } } while (k < 60) FB.put(k++); FB.done();
      const n0 = 1 - step(u, 1.3, 2.4); nm[0].visible = n0 > .02 || !dv && end > .02; nm[0].scale.setScalar(max(.01, !dv && end > .02 ? .255 * end : .215)); nm[0].material.color.setHex(0xb48cf0); if (n0 < 1 && n0 > .02) nm[0].scale.setScalar(.215 + .10 * (1 - n0)); nm[0].position.set(0, 0, 0); [1, 2].forEach(i => { nm[i].visible = dv && end > .02; nm[i].scale.setScalar(max(.01, .235 * end)); nm[i].position.set((i === 1 ? -1 : 1) * cen, 0, 0); });
      for (let i = 0; i < 26; i++) { const y0 = 1 - 2 * (i + .5) / 26, h = sqrt(1 - y0 * y0), a = i * 2.4, sd = i % 2 ? 1 : -1; let x = .35 * h * cos(a), y = .35 * y0, z = .35 * h * sin(a); const w = .28 / hypot(x, y, z) * .35; void w; x = lerp(x * (1 + .2 * el), sd * cen + .28 * h * cos(a), pi); y = lerp(y, .28 * y0, pi); z = lerp(z, .28 * h * sin(a), pi); mito.set(i, mat(x + .006 * sin(t + i), y, z, i, i * 2, 0, .026, .011, .011)); } mito.done();
      const lc = r.sp.filter(v => !v).length; r.L = !dv ? null : cp ? 8 : lc; r.Rr = !dv ? null : cp ? 8 : 8 - lc; const wv = (x, y, z) => [CX + x * cos(yw) + z * sin(yw), CY + y, -x * sin(yw) + z * cos(yw)]; A7(r, X, { n: u < 1.9 ? wv(-.12, .19, 0) : no, c: con > .9 && u < 4.4 ? wv(0, sp && al > .6 ? .40 : .2, 0) : no, f: fi > .8 && u < 6 ? wv(.22, -.09, .1) : no, w: pi > .15 && pi < .8 ? wv(0, .20, 0) : no, l: dv && u > 8.4 ? wv(-cen, .37, 0) : no, r: dv && u > 8.4 ? wv(cen, .37, 0) : !dv && u > 8 ? wv(0, .45, 0) : no }); } } }); return r;
  };

  /* ---------- 4 egg and sperm of a sea urchin ---------- */
  const TANK = (s, g, x0, x1, D0, y0, y1, hex) => { const CX = (x0 + x1) / 2, W = x1 - x0; slab(s, g, W + .06, .12, D0 + .06, CX, .06, 0, 'white'); slab(s, g, W + .035, .04, D0 + .035, CX, .14, 0, 'dark'); const gl = lamp(s, 0x12b5d6); slab(s, g, W + .064, .006, .004, CX, .118, D0 / 2 + .031, gl); slab(s, g, W + .035, .05, D0 + .035, CX, y1 + .045, 0, 'dark'); slab(s, g, W + .038, .006, .004, CX, y1 + .030, D0 / 2 + .018, gl); [[x0, -1], [x0, 1], [x1, -1], [x1, 1]].forEach(([x, z]) => slab(s, g, .014, y1 - y0 + .02, .014, x, (y0 + y1) / 2, z * D0 / 2, 'steel')); const wm = own(s, 'pond'); wm.color.setHex(0x5fbcd8); const bg = lit(new T.BoxGeometry(W - .01, y1 - y0 - .06, D0 - .01)), a = K.mesh(bg, far(s, hex, .94), [CX, (y0 + y1 - .06) / 2, 0], false), b = K.mesh(bg, wm, [CX, (y0 + y1 - .06) / 2, 0], false); a.renderOrder = 0; b.renderOrder = 9; g.add(a, b); };
  LAB.JOIN = P => P.k !== 'own' ? 0 : P.m === 'yes' ? 1 : 3; const JT = [2.6, 4.2, 6.4, 9.4];
  R.urchin = (s, X) => {
    const g = group(s, X), x0 = -1.20, x1 = .46, D0 = .66, y0 = .16, y1 = 1.20; TANK(s, g, x0, x1, D0, y0, y1, 0x0f4a63); const bed = own(s, 'sand'), bp = new T.BoxGeometry(1.64, .06, D0 - .02, 60, 1, 20), bq = bp.attributes.position; for (let i = 0; i < bq.count; i++) if (bq.getY(i) > 0) bq.setY(i, .03 + .012 * sin(bq.getX(i) * 9) + .008 * sin(bq.getZ(i) * 17 + bq.getX(i) * 5)); bp.computeVertexNormals(); g.add(K.mesh(lit(bp), bed, [-.37, y0 + .03, 0])); const rk = own(s, 'terra'); rk.color.setHex(0x6f7174); [[-1.0, -.17, .13, .5], [-.62, -.20, .11, 2], [.33, -.21, .09, 1], [.38, .05, .055, 3]].forEach(([x, z, k, a]) => { const q = new T.SphereGeometry(1, 48, 32), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], w = 1 + .10 * sin(v[0] * 4 + v[2] * 3 + a) + .07 * sin(v[1] * 7 + v[0] * 5 + a) + .035 * sin(v[2] * 13 + v[1] * 9); p.setXYZ(i, ...v.map(e => e * w)); } q.computeVertexNormals(); const o = K.mesh(lit(q), rk, [x, y0 + .06 + k * .3, z]); o.scale.set(k * 1.25, k, k); g.add(o); });
    const NS = 230, urch = (x, y, z, k) => { const o = K.part('urchin', 'test'); o.position.set(x, y, z); o.scale.setScalar(k); g.add(o); const sp = copies(s, g, 'urchin', 'spine', NS); return { o, x, y, z, k, set(t, on) { o.visible = on; const m = new T.Matrix4(), qa = new T.Quaternion(), d = new T.Vector3(), p = new T.Vector3(), c = new T.Vector3(); for (let i = 0; i < NS; i++) { const v = 1 - 1.86 * (i + .5) / NS, h = sqrt(1 - v * v), a = i * 2.39996; d.set(h * cos(a) + .07 * sin(t * .9 + i), v * 1.25 + .1, h * sin(a) + .07 * cos(t * .8 + i * 2)).normalize(); p.set(x + .42 * h * cos(a) * k, y + .23 * v * k, z + .42 * h * sin(a) * k); qa.setFromUnitVectors(UP, d); const l = k * (.46 + .16 * rn2(i)); c.set(k * .8, l, k * .8); sp.set(i, on ? m.compose(p, qa, c) : null); } sp.done(); } }; }, fem = urch(-.94, .43, -.02, .30), mal = urch(-.58, .37, -.10, .25);
    const star = new T.Group(), sm = own(s, 'terra'); sm.color.setHex(0xe07a2a); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3, p = [], rr = []; for (let j = 0; j <= 20; j++) { const v = j / 20; p.push(new T.Vector3(.23 * v * cos(a + .25 * v), .045 - .035 * v + .02 * sin(v * 6 + i), .23 * v * sin(a + .25 * v))); rr.push(.050 * (1 - .72 * v) * sqrt(max(.02, 1 - pow(v, 8)))); } star.add(K.mesh(taper(p, rr, 18), sm)); } star.add(K.mesh(sph(.058, 28, 18), sm, [0, .042, 0])); const wart = many(s, star, sph(1, 8, 6), (() => { const m = own(s, 'chrm'); m.color.setHex(0xffd9a0); return m; })(), 90); for (let i = 0; i < 90; i++) { const k = i % 5, v = floor(i / 5) / 18, a = k / 5 * TAU + .3 + .25 * v, side = (i % 3 - 1) * .5, rr = .050 * (1 - .72 * v), nx = -sin(a), nz = cos(a); wart.put(i, .23 * v * cos(a) + nx * rr * side, .045 - .035 * v + .02 * sin(v * 6 + k) + rr * sqrt(1 - side * side), .23 * v * sin(a) + nz * rr * side, .0065 * (1 - .5 * v)); } wart.done(); star.position.set(-.58, .30, -.03); star.rotation.set(.35, 0, 0); g.add(star);
    const EX = .02, EY = .71, ER = .262, EV = ER * 1.44, q = new T.Group(); q.position.set(EX, EY, 0); g.add(q); const egg = cel(s, q, 0xf2a03c, ER, [1, .88, .60], .66), jm = own(s, 'sac'), jel = K.mesh(sph(1, 48, 32), jm, null, false); jm.color.setHex(0x9fd8ee); jel.renderOrder = 8; q.add(jel); const env = cel(s, q, 0x8fdcf2, ER, [.80, 1, 1], .03, 8); const gran = many(s, q, sph(1, 8, 6), (() => { const m = own(s, 'chrm'); m.color.setHex(0xf6c06a); return m; })(), 150), odd = [[-.12, .09, .05, .150], [.13, .07, -.03, .128], [.02, -.13, .05, .142], [-.05, .02, -.14, .112]].map(v => { const m = own(s, 'cwallg'); m.color.setHex(0xb08a5a); const o = K.mesh(sph(1, 40, 28), m, null, false); o.renderOrder = 5; q.add(o); return Object.assign(o, { p: v }); });
    const NU = 5, nucs = Array.from({ length: NU }, () => { const m = own(s, 'cwallg'); m.color.setHex(0xc9b4ff); const o = K.mesh(sph(1, 32, 22), m, null, false); o.renderOrder = 6; q.add(o); return o; }), cm = own(s, 'chrm'); cm.color.setHex(0xffffff); const CH = many(s, q, pillow(.8, 10, 8), cm, 170); cm.transparent = true; CH.o.renderOrder = 7; const PK = new T.Color(0xff4f9e), BL = new T.Color(0x2f8bff); for (let i = 0; i < 170; i++) CH.o.setColorAt(i, i % 2 ? BL : PK);
    const NP = 84, hm = own(s, 'ovul'), tl = own(s, 'cilm'), U = { uT: { value: 0 } }; hm.color.setHex(0xf2f8ff); hm.emissive = new T.Color(0x5a7f96); tl.color.setHex(0xe6f6ff); K.patch(tl, 'sptail', { u: U, vh: 'uniform float uT;', v: 'float pw=0.;\n#ifdef USE_INSTANCING\npw=instanceMatrix[3].x*31.+instanceMatrix[3].z*23.;\n#endif\nfloat kk=-transformed.x;transformed.y+=.10*kk*sin(kk*9.-uT*24.+pw);' }); const hg = new T.ConeGeometry(.052, .20, 16, 3).rotateZ(-PI / 2).translate(.06, 0, 0), HD = many(s, g, lit(hg), hm, NP), tg = new T.CylinderGeometry(.013, .006, 1.05, 5, 26).rotateZ(PI / 2).translate(-.545, 0, 0), TL = many(s, g, lit(tg), tl, NP), Mx = new T.Matrix4(), qa = new T.Quaternion(), XV = new T.Vector3(1, 0, 0), dv = new T.Vector3(), pv = new T.Vector3(), sv = new T.Vector3(), CO = many(s, g, sph(1, 16, 12), (() => { const m = own(s, 'eggcell'); return m; })(), 26);
    const dirs = Array.from({ length: NP }, (_, i) => { if (i < 3) { const a = [2.75, .75, -1.0][i]; return new T.Vector3(cos(a) * .96, sin(a) * .96, .26).normalize(); } const y = 1 - 2 * (i + .5) / NP, h = sqrt(1 - y * y), a = i * 2.39996; return new T.Vector3(h * cos(a), y, h * sin(a)); });
    const r = base({ g, at: { f: no, m: no, e: no, j: no, v: no, a: no, b: no, z: no, x: no }, own: { end: () => T0 + (LAB.JOIN(r.P) ? 10.2 : 6), draw(t) { const P = r.P, u = max(0, t - T0), J = LAB.JOIN(P), mem = J === 1 ? step(u, 2.75, 4.2) : 0; r.u = u; U.uT.value = t; r.ph = u <= 0 ? -1 : !J ? 0 : u < JT[0] ? 0 : u < JT[1] ? 1 : u < JT[2] ? 2 : 3; fem.set(t, true); mal.set(t, P.k === 'own'); star.visible = P.k !== 'own'; const cl = J === 1 ? step(u, 7.2, 9.4) : 0, brk = J === 3 ? step(u, 7, 9) : 0; egg.u.uD.value = cl; egg.u.uC.value = .64; egg.u.uS.value = .74; egg.u.uE.value = J === 1 ? step(u, 6.6, 7.4) * .6 : 0; egg.visible = brk < .95; egg.u.uR.value = ER * (1 - .25 * brk); odd.forEach((o, i) => { const v = o.p; o.visible = brk > .03; o.scale.setScalar(max(.01, v[3] * brk)); o.position.set(v[0] * (.4 + .6 * brk), v[1] * (.4 + .6 * brk), v[2]); o.material.color.setHex(0xb08a5a); });
      env.visible = mem > .01; env.u.uR.value = lerp(ER, EV, mem); jel.scale.setScalar(ER * 1.62); jel.visible = mem < .9; for (let i = 0; i < 150; i++) { const w = pow(rn2(i), .4) * .88, y = 1 - 2 * rn2(i + 200), h = sqrt(1 - y * y), a = i * 2.4, sd = i % 2 ? 1 : -1; let x = ER * w * h * cos(a), yy = ER * w * y, z = ER * w * h * sin(a); x = lerp(x, sd * .64 * ER + .72 * x, cl); yy *= lerp(1, .72, cl); z *= lerp(1, .72, cl); gran.put(i, x, yy, z, brk > .4 ? 0 : .0032 + .002 * rn2(i + 5)); } gran.done();
      const ent = [], join = J ? step(u, 4.0, 5.9) : 0; for (let i = 0; i < NP; i++) { const d = dirs[i], inn = i < J, st = 1.0 + 1.6 * rn2(i + 11), arr = inn ? 2.5 + .12 * i : st + 1.0; const a = clamp((u - (inn ? .1 : .1 * rn2(i))) / arr, 0, 1), src = [-.58 + .10 * (rn2(i) - .5), .44 + .10 * rn2(i + 5), -.02 + .16 * (rn2(i + 9) - .5)]; const wall = J === 1 ? lerp(ER, EV, mem) : ER; let R1 = wall + (inn && !mem ? .012 : .020 + .075 * rn2(i + 17)); const lo = !J ? .05 + .05 * sin(t * 1.7 + i) + .02 : .004 * sin(t * 5 + i); R1 += inn ? 0 : max(0, lo); if (!J) { dv.copy(d); const w = t * .25 * (rn2(i + 2) - .5) * 2; dv.set(d.x * cos(w) - d.y * sin(w), d.x * sin(w) + d.y * cos(w), d.z); } else dv.copy(d); const e = smooth(a), wob = (1 - e) * e * .22; pv.set(lerp(src[0], EX + dv.x * R1, e) + wob * sin(i * 2 + t * 2), lerp(src[1], EY + dv.y * R1, e) + wob * cos(i * 3 + t * 1.6) + .12 * e * (1 - e), clamp(lerp(src[2], dv.z * R1, e), -.30, .30)); const inside = inn && u > arr + .15; if (inn) ent.push([u - arr, d]); const go = a > .02 && !inside; if (a < .75) sv.set(EX - pv.x + wob * cos(t * 2 + i), EY - pv.y + .3 * sin(i + t), -pv.z).normalize(); else sv.copy(dv).multiplyScalar(-1); qa.setFromUnitVectors(XV, sv); const k = .150 * min(1, a * 6); sv.set(k, k, k); Mx.compose(pv, qa, sv); HD.set(i, go ? Mx : null); TL.set(i, go ? Mx : null); } HD.done(); TL.done(); r.ent = ent;
      let c = 0, nz = 0; const nuc = (x, y, z, R1, m, f, vis = true) => { const o = nucs[nz++]; if (!o) return; o.visible = vis; o.position.set(x, y, z); o.scale.setScalar(max(.001, R1)); if (!vis) return; for (let i = 0; i < m + f; i++) { const v = 1 - 2 * (i + .5) / (m + f), h = sqrt(1 - v * v), a = i * 2.4, w = R1 * (.40 + .42 * rn2(i)); while (c < 170 && (c % 2 === 1) !== (i >= m)) { CH.set(c++); } if (c < 170) CH.set(c++, mat(x + w * h * cos(a), y + w * v, z + w * h * sin(a), i, i * 2, i * 3, .0165, .0066, .0066)); } }; const EN = [.035, .02, .05];
      if (!brk) { if (cl < .3) { const sp = J === 1 ? .0 : 0; void sp; nuc(EN[0], EN[1], EN[2], lerp(.098, .128, J ? step(u, 5.7, 6.4) : 0), 21, u > 5.9 ? J * 21 : 0); if (u <= 5.9) ent.forEach(([w, d], i) => { if (w > .2) { const f = step(w, .4, 3.2); nuc(lerp(d.x * ER * .88, EN[0] + d.x * .10, f), lerp(d.y * ER * .88, EN[1] + d.y * .10, f), lerp(d.z * ER * .88, EN[2] + d.z * .05, f), lerp(.045, .080, f), 0, 21); } }); } else [-1, 1].forEach(sd => nuc(sd * lerp(.05, .64 * ER, cl), 0, .02, .102, 21, 21)); } else odd.forEach((o, i) => { nuc(o.position.x, o.position.y, o.position.z,   .070 * brk, [12, 5, 16, 7][i], [19, 28, 9, 24][i]); }); while (nz < NU) nuc(0, 0, 0, 0, 0, 0, false); while (c < 170) CH.set(c++); CH.done(); CH.o.instanceColor.needsUpdate = true;
      for (let i = 0; i < 26; i++) { const v = (i / 26 + t * .035) % 1, a = i * 2.4; CO.put(i, -.94 + .05 * cos(a) * (1 + 2 * v) + .05 * v, .52 + .56 * v, -.02 + .06 * sin(a) * (1 + 2 * v), .0095 * min(1, v * 8) * min(1, (1 - v) * 8)); } CO.done(); A7(r, X, { f: [-.94, .63, 0], m: [-.58, .52, 0], e: u < 2.4 ? [EX, EY + ER, 0] : no, j: u < 2 ? [EX + ER * 1.3, EY - .22, 0] : no, v: mem > .7 && u < 7 ? [EX + EV * .7, EY + EV * .72, 0] : no, a: J === 1 && u > 4.3 && u < 5.6 ? [EX + EN[0], EY + .08, .05] : no, b: J === 1 && u > 6.1 && u < 7.2 ? [EX + .03, EY + .10, .05] : J === 3 && u > 5.9 && u < 7.2 ? [EX + .03, EY + .10, .05] : no, z: cl > .8 ? [EX, EY + EV, 0] : no, x: J === 3 && brk > .7 ? [EX, EY + .27, 0] : !J && u > 3.4 ? [EX, EY + .40, 0] : no }); } } }); return r;
  };

  /* ---------- 5 seeds that wait ---------- */
  const phi = x => { const q = 1 / (1 + .2316419 * abs(x)), d = .3989423 * Math.exp(-x * x / 2), p = d * q * (.3193815 + q * (-.3565638 + q * (1.781478 + q * (-1.821256 + q * 1.330274)))); return x > 0 ? 1 - p : p; };
  const V = LAB.VAULT = { sig: P => pow(10, 9.983 - 5.896 * Math.log10(P.m) - .040 * P.c - .000428 * P.c * P.c) / 365.25, live: (P, y) => phi(2.33 - y / V.sig(P)), half: P => 2.33 * V.sig(P), n: P => round(40 * V.live(P, P.y)) }, VT = [3.2, 4.4, 8.4];
  R.vault = (s, X) => {
    const g = group(s, X), CX = -.74, RR = .40, y0 = .12, y1 = 1.24, st = K.material('steel'), dk = K.material('dark'), wh = K.material('white'); [[RR + .06, .08, .05, wh], [RR + .035, .05, .10, dk], [RR + .035, .04, y1 + .01, dk], [RR + .05, .05, y1 + .05, wh]].forEach(([r, h, y, m]) => g.add(K.mesh(cyl(r, h, 96), m, [CX, y, 0]))); const lm = lamp(s, 0x35b8ff); [y0 + .012, y1 - .016].forEach(y => g.add(K.mesh(lit(new T.TorusGeometry(RR + .037, .007, 10, 120).rotateX(PI / 2)), lm, [CX, y, 0], false))); const wl = far(s, 0x0d3b52, .93), w = K.mesh(lit(new T.CylinderGeometry(RR, RR, y1 - y0, 96, 1, true)), wl, [CX, (y0 + y1) / 2, 0], false); w.renderOrder = 0; const gf = own(s, 'pond'); const f = K.mesh(w.geometry, gf, [CX, (y0 + y1) / 2, 0], false); f.renderOrder = 9; g.add(w, f); const car = new T.Group(); car.position.set(CX, 0, 0); g.add(car); const core = lamp(s, 0x9fe4ff); car.add(K.mesh(cyl(.05, y1 - y0 - .06, 40), st, [0, (y0 + y1) / 2, 0]), K.mesh(cyl(.056, .9, 40), core, [0, .68, 0], false));
    const LY = [.20, .55, .90], NT = 9, tg = own(s, 'glass'), TUB = many(s, car, lit(new T.LatheGeometry([[0, 0], [.040, .002], [.052, .018], [.052, .225], [.046, .24]].map(v => new T.Vector2(...v)), 32)), tg, 27), LID = many(s, car, cyl(.050, .030, 32), wh, 27, true), GRN = many(s, car, sph(1, 8, 6), (() => { const m = own(s, 'vbarl'); return m; })(), 27 * 34), TG = many(s, car, cyl(.0535, .035, 32), lamp(s, 0xffffff), 27); LY.forEach(y => { car.add(K.mesh(cyl(RR - .025, .018, 80), wh, [0, y - .012, 0]), K.mesh(lit(new T.TorusGeometry(RR - .025, .004, 8, 90).rotateX(PI / 2)), lm, [0, y - .012, 0], false)); }); const tc = [0xe0489a, 0x35b58a, 0xf2b632, 0x2f7fe0, 0x7a6be0].map(h => new T.Color(h)); GRN.o.geometry.setAttribute('pc', new T.BufferAttribute(new Float32Array(GRN.o.geometry.attributes.position.count * 3).map((_, i) => [.80, .60, .30][i % 3]), 3)); for (let i = 0; i < 27; i++) { const a = i % NT / NT * TAU, y = LY[floor(i / NT)], x = .265 * cos(a), z = .265 * sin(a); TUB.set(i, mat(x, y, z)); LID.set(i, mat(x, y + .252, z)); TG.set(i, mat(x, y + .17, z)); TG.o.setColorAt(i, tc[i * 7 % 5]); for (let j = 0; j < 34; j++) { const b = j * 2.4, q = .036 * sqrt(rn2(i * 40 + j)); GRN.set(i * 34 + j, mat(x + q * cos(b), y + .018 + .125 * j / 34, z + q * sin(b), j, j * 2, j * 1.3, .017, .0065, .0072)); } } [TUB, LID, GRN, TG].forEach(q => q.done()); TUB.o.renderOrder = 6;
    const fro = many(s, g, lit(new T.IcosahedronGeometry(1, 0)), lamp(s, 0xf2fbff, .95), 260), ice = many(s, g, lit(new T.ConeGeometry(1, 1, 6)), (() => { const m = own(s, 'chrm'); m.color.setHex(0xe6f6fd); return m; })(), 60);
    /* the tray for the test */
    const TX = .16, TY = .40, tw = .86, td = .62; g.add(K.mesh(cyl(.06, .34, 32), st, [TX, .19, 0]), K.mesh(cyl(.24, .04, 64), wh, [TX, .02, 0])); const tr = new T.Group(); tr.position.set(TX, TY, .04); tr.rotation.x = .30; g.add(tr); slab(s, tr, tw + .06, .05, td + .06, 0, -.030, 0, 'white'); const pap = own(s, 'ovul'); pap.color.setHex(0xb9cbd6); pap.roughness = .8; slab(s, tr, tw, .012, td, 0, .0, 0, pap); [[tw + .06, .03, 0, td / 2 + .015], [tw + .06, .03, 0, -td / 2 - .015]].forEach(([w2, d, x, z]) => slab(s, tr, w2, .05, d, x, .010, z, 'white')); [-1, 1].forEach(v => slab(s, tr, .03, .05, td + .06, v * (tw / 2 + .015), .010, 0, 'white')); slab(s, tr, tw + .062, .005, .004, 0, .012, td / 2 + .031, lm);
    const SE = copies(s, tr, 'barley', 'seed', 40), SH = copies(s, tr, 'barley', 'shoot', 40), RT = copies(s, tr, 'barley', 'root', 40), order = Array.from({ length: 40 }, (_, i) => i).sort((a, b) => rn2(a * 3 + 1) - rn2(b * 3 + 1)); const Mb = new T.Matrix4(), dead = SE.L[0].o; for (let i = 0; i < 40; i++) dead.setColorAt(i, new T.Color(1, 1, 1)); const Cg = new T.Color(1, 1, 1), Cd = new T.Color(.52, .46, .42), Ct = new T.Color();
    const r = base({ g, at: { v: no, t: no, g: no, d: no, c: no }, own: { end: () => T0 + VT[2], draw(t) { const P = r.P, u = max(0, t - T0), a = clamp(u / VT[0], 0, 1); r.u = u; r.yr = P.y * (P.y > 1 ? (pow(P.y + 1, smooth(a)) - 1) / P.y : a); if (a >= 1) r.yr = P.y; r.ph = u <= 0 ? -1 : u < VT[0] ? 0 : u < VT[1] ? 1 : 2; car.rotation.y = .12 * t + (a < 1 ? 5 * smooth(a) : 5); const cold = P.c < 0, hot = P.c > 20; lm.color.setHex(cold ? 0x35b8ff : hot ? 0xff7a2a : 0x35d6b0); core.color.setHex(cold ? 0xbfeaff : hot ? 0xffb070 : 0xc4f5e4); wl.color.setHex(cold ? 0x0d3b62 : hot ? 0x5a2a18 : 0x0f4a48); for (let i = 0; i < 260; i++) { const b = i * 2.4 + t * .1, q = (RR - .02) * sqrt(rn2(i)), y = y0 + .03 + (1 - (rn2(i + 5) + t * .06 * (1 + rn2(i))) % 1) * (y1 - y0 - .06); fro.put(i, CX + q * cos(b), y, q * sin(b), cold ? .0022 + .0035 * rn2(i + 8) : 0); } fro.done(); for (let i = 0; i < 60; i++) { const b = i * 2.4, l = .03 + .08 * rn2(i + 3); ice.set(i, cold ? mat(CX + (RR + .045) * cos(b), y1 - .012 - l / 2, (RR + .045) * sin(b), PI, 0, 0, .008, l, .008) : null); } ice.done();
      const n = r.n = V.n(P); let sp = 0; for (let i = 0; i < 40; i++) { const k = order.indexOf(i), ok = k < n, c = i % 8, rw = floor(i / 8), x = (c - 3.5) * .103, z = (rw - 2) * .116, dr = step(u, VT[0] + .02 * i, VT[0] + .35 + .02 * i), gr = ok ? step(u, VT[1] + 1.0 * rn2(i + 70), VT[1] + 2.4 + 1.2 * rn2(i + 70)) : 0; if (gr > .25) sp++; const ry = -.5 + 1.0 * rn2(i + 7); SE.set(i, dr > 0 ? mat(x, .024 + .35 * (1 - dr), z, 0, ry, 0, .088) : null); dead.setColorAt(i, Ct.copy(Cg).lerp(Cd, ok ? 0 : step(u, VT[1], VT[1] + 2))); SH.set(i, gr > .02 ? mat(x + .034, .020, z, -.30, rn2(i) * 6, .12 * (rn2(i + 4) - .5), .19 * gr) : null); RT.set(i, gr > .02 ? mat(x + .036, .024, z, 1.25, 0, 0, .10 * gr) : null); } dead.instanceColor.needsUpdate = true; SE.done(); SH.done(); RT.done(); r.sp = sp; A7(r, X, { v: [CX, y1 + .10, 0], c: [CX + .27, .62, .27], t: u > VT[0] + .3 && u < VT[1] + 1.2 ? [TX - .2, .56, .2] : no, g: sp > 3 ? [TX + .24, .74, -.1] : no, d: u > VT[1] + 2 && n < 36 ? [TX - .1, .42, .27] : no }); } } }); return r;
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
  const GN = ["Last year's", 'Generation 1', 'Generation 2', 'Generation 3', 'Generation 4'], GL = ['up to 8 months', '2 to 5 weeks', '2 to 5 weeks', '2 to 5 weeks', 'up to 8 months'], WH = ['to Texas', 'to the middle', 'to the north', 'to Canada', 'to Mexico'], GC = ['#ffffff', '#35d6b0', '#ffc93c', '#ff7ab8', '#ff7a1c'];
  LAB.tabs.push({
    nav: 'The relay', title: 'Who flies the whole way round?', startLabel: 'Start in March', again: 'Fly again', hold: 2, table: true, tableTitle: 'Your years',
    explain: 'The idea: single living beings die, but life goes on from parents to offspring. Monarch butterflies make a round trip through North America every year. No summer butterfly lives long enough for it. It is a relay, and the family is the team.',
    params: [{ key: 'b', type: 'choice', label: 'Where does milkweed grow?', def: 'all', options: [opt('all', 'Everywhere'), opt('mid', 'Not in the middle'), opt('south', 'Not in Texas')] }, time('Move through the year', T0 + 13.2, () => LAB.app.sim.mon())],
    reads: [{ k: 'm', label: 'Month', c: 'cyan' }, { k: 'g', label: 'Now flying', c: 'amber' }, { k: 'l', label: 'It lives', c: 'teal' }, { k: 'd', label: 'Flown by the family', c: 'net' }],
    steps: ['Start in March and follow the coloured lines. How often does the colour change?', 'Which generation flies the longest line? How long does it live?', 'Caterpillars of the monarch eat only milkweed. Take it away in the middle. What happens?', 'Does any butterfly that left Mexico in spring come back there?', 'How can the young find a place they have never seen? Think about what they get from their parents.'],
    remember: ['Continuity of life means that life is passed on without a break, from one generation to the next.', 'A chain breaks when one generation leaves no offspring. Nothing after it can exist.', 'Nobody shows the young the way. The ability to find it is inherited from the parents.'],
    auto: [{ set: { b: 'all' }, say: 'Four generations, one round trip.' }, { set: { b: 'mid' }, say: 'Without milkweed in the middle the chain breaks.' }],
    note: 'Eastern monarchs, land shape from Natural Earth. Lifetimes: 2 to 5 weeks in summer, up to 8 months for the fourth generation (U.S. Fish and Wildlife Service, NDSU). Real generations overlap, spread out much more, and their number differs between years. The route, the months and the size of the butterflies on the map are simplified; distances are straight lines. The mountains are drawn too high.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.relay(s, 0), mon = s.display(...D), got = {}, E = () => T0 + LAB.RE(s.P.b), all = () => s.P.b === 'all', km = v => num(round(v / 50) * 50) + ' km';
      Object.assign(s, std(s, got, E), VIEW, { mon: () => r.mon || 'March', targets: () => [r.g], after() { if (manual()) { delete got[s.P.b]; got[s.P.b] = [{ all: 'everywhere', mid: 'not in the middle', south: 'not in Texas' }[s.P.b], String(LAB.RN(s.P.b) - 1), all() ? 'yes' : 'no']; } },
        sync() { s.tmax = E(); r.draw(s.t); LAB.board(mon, [s.P.b, r.gi, r.dead, r.mon, r.win].join(), { title: 'The relay: ' + r.mon, rows: GN.map((n, i) => [n + ' ' + WH[i], r.dead && i >= LAB.RN(s.P.b) ? 'never born' : i > r.gi ? '' : i === r.gi && !r.dead ? 'flying' : 'done', i <= r.gi ? GC[i] : C.H, i === r.gi && !r.dead]).map((x, i) => (i === r.gi && r.rest && !r.dead && (x[1] = i === 4 ? 'resting' : 'eggs'), x)), foot: r.dead ? 'THE CHAIN IS BROKEN' : r.win ? 'BACK IN MEXICO' : 'EACH COLOUR: NEW BUTTERFLIES', px: 34 }); },
        read() { const i = r.gi; return { r: { m: r.mon, g: r.dead ? 'nobody' : GN[i].replace("Last year's", 'Last year’s'), l: r.dead ? '–' : GL[i], d: km(r.km) }, table: { head: ['Milkweed', { t: 'New generations', c: 'amber' }, { t: 'Round trip', c: 'teal' }], rows: LAST(got, 3, ['–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'March in the mountains of Mexico', 'The butterflies have waited here all winter. Now they fly north and look for milkweed.'] : r.dead ? [eq(s), 'The chain is broken', `No milkweed ${s.P.b === 'mid' ? 'in the middle' : 'in Texas'}, no food for the caterpillars, no next generation. Nobody will come back to Mexico.`] : s.done || r.win ? [eq(s), `One round trip, about ${km(r.km)}`, 'The butterflies in Mexico are the great-great-grandchildren of those that left in March.'] : r.rest && i < 4 ? ['equation', 'Eggs on the milkweed', 'The parents die soon. From egg to butterfly it takes about 4 weeks.'] : ['equation', `${GN[i]} flies ${WH[i]}`, i === 4 ? 'These butterflies save fat and do not have young yet. So they live long enough for the whole way south.' : i ? 'They hatched here and have never seen Mexico.' : 'They lay their eggs on the way.'] }; },
        labels: [{ cls: 'gold', pr: 6, text: 'Mexico', at: vec(() => r.at.m), lift: -30 }, { cls: 'net', pr: 9, text: () => GN[r.gi], at: vec(() => r.at.s), lift: 26 }, { cls: 'cyan', pr: 8, text: 'Monarch, enlarged', at: vec(() => r.at.h), lift: 14 }, { cls: 'teal', pr: 7, text: 'Eggs, then a new generation', at: vec(() => r.at.e), lift: -34 }, { cls: 'teal', pr: 5, text: () => r.win ? 'Winter rest on a fir' : 'Milkweed', at: vec(() => r.at.w), lift: -20 }, { cls: 'gold', pr: 9, text: 'No milkweed, no offspring', at: vec(() => r.at.x), lift: 50 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 2 ---------- */
  const E2 = T0 + LAB.DT[4], PS2 = P => [['Crush the strawberries', ''], ['Add salt water' + (P.s === 'yes' ? ' and soap' : ''), ''], ['Filter the juice', ''], [P.a === 'alc' ? 'Pour cold alcohol on top' : 'Pour cold water on top', ''], ['Wait and look', '']];
  LAB.tabs.push({
    nav: 'Find the DNA', title: 'Can you see the plan of life?', startLabel: 'Start the machine', again: 'Do it again', hold: 2.2, table: true, tableTitle: 'Your experiments',
    explain: 'The idea: parents pass on a plan. It is called DNA and lies in the nucleus of every cell. With kitchen things you can take it out of strawberries and see it with your own eyes. The round window shows what happens inside one cell.',
    params: [{ key: 's', type: 'choice', label: 'Dish soap in the salt water?', def: 'yes', options: [opt('yes', 'With soap'), opt('no', 'No soap')] }, { key: 'a', type: 'choice', label: 'Pour on top', def: 'alc', options: [opt('alc', 'Cold alcohol'), opt('wat', 'Cold water')] }, time('Move through the steps', E2, () => 'step ' + (max(0, LAB.app.sim.ph()) + 1))],
    reads: [{ k: 's', label: 'Step', c: 'cyan' }, { k: 'c', label: 'Cells', c: 'teal' }, { k: 'd', label: 'DNA is', c: 'net' }, { k: 'w', label: 'White threads', c: 'amber' }],
    steps: ['Run the experiment with soap and alcohol. Where do the white threads appear?', 'Watch the round window when the soap arrives. What happens to the cell?', 'Leave the soap out. Why are there almost no threads now?', 'Pour water on top instead of alcohol. Where is the DNA now?', 'Why does the alcohol stay on top of the juice?'],
    remember: ['DNA is the plan for building and running a living being. It lies in the nucleus of the cell.', 'Soap breaks the skins of the cell and of its nucleus. DNA dissolves in water, but not in alcohol, so it becomes visible there.', 'Alcohol is lighter than the juice for the same volume. So it floats when you pour it slowly.'],
    auto: [{ set: { s: 'yes', a: 'alc' }, say: 'With soap and cold alcohol white DNA threads appear.' }, { set: { s: 'no', a: 'alc' }, say: 'Without soap most of the DNA stays inside the cells.' }, { set: { s: 'yes', a: 'wat' }, say: 'In water the DNA stays dissolved and invisible.' }],
    note: 'Steps after the U.S. Agricultural Research Service. What you see in the glass are bundles of very many DNA threads; a single one is far too thin to see. The colours in the double thread are chosen to tell the parts apart. Cells, nucleus and DNA in the window are not to the same scale. If you try it: alcohol burns, so keep it away from flames, do not drink it, and work with an adult.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.dna(s, 0), mon = s.display(...D), got = {}, so = () => s.P.s === 'yes', al = () => s.P.a === 'alc', res = () => !al() ? 'none' : so() ? 'many' : 'almost none';
      Object.assign(s, std(s, got, () => E2), VIEW, { ph: () => r.ph || 0, targets: () => [r.g], after() { if (manual()) { const k = s.P.s + s.P.a; delete got[k]; got[k] = [so() ? 'yes' : 'no', al() ? 'alcohol' : 'water', res()]; } },
        sync() { r.draw(s.t); LAB.board(mon, [s.P.s, s.P.a, r.ph, s.done].join(), { title: 'From berry to DNA', rows: PS2(s.P).map(([a], i) => [(i + 1) + '  ' + a, i < r.ph || s.done ? 'done' : i === r.ph ? 'now' : '', i === r.ph && !s.done ? C.E : C.P, i === r.ph && !s.done]), foot: s.done ? { many: 'THIS IS DNA', none: 'NOTHING TO SEE', 'almost none': 'ONLY A TRACE OF DNA' }[res()] : 'STRAWBERRY CELLS CONTAIN DNA', px: 38 }); },
        read() { const p = r.ph, op = so() && r.u > 3.2; return { r: { s: max(0, p) + 1 + ' of 5', c: op ? 'open' : 'closed', d: r.good && r.u > 8 ? 'in white threads' : op ? 'free in the juice' : 'in the nucleus', w: r.gr > .3 ? 'many' : s.done ? res() : 'none yet' }, table: { head: ['Soap', 'On top', { t: 'White threads', c: 'amber' }], rows: LAST(got, 4, ['–', '–', '–']) }, verdict: p < 0 ? ['equation', 'Five strawberries', 'Each of their cells holds the complete plan for a strawberry plant.'] : s.done ? [eq(s), { many: 'White threads of DNA', none: 'No threads', 'almost none': 'Almost no threads' }[res()], { many: 'You see the plan that the parent plants passed on.', none: 'The juice only got thinner. DNA dissolves in water, so you cannot see it. It is still there.', 'almost none': 'Crushing opens only a few cells. In all others the DNA is still locked in.' }[res()]] : ['equation', PS2(s.P)[p][0], ['The press breaks the fruit into small pieces.', so() ? 'Soap breaks the fatty skins of the cell and the nucleus. Salt helps the DNA to clump.' : 'The skins of the cells stay whole.', 'Pieces stay in the filter. The juice runs into the glass.', al() ? 'The alcohol is lighter and forms a clear layer on top.' : 'The water mixes with the juice.', al() ? 'DNA does not dissolve in alcohol. It clumps where both liquids meet.' : 'Is there anything to see?'][p]] }; },
        labels: [{ cls: 'gold', pr: 6, text: 'Press', at: vec(() => r.at.p), lift: -40 }, { cls: 'cyan', pr: 7, text: 'Filter', at: vec(() => r.at.f), lift: 30 }, { cls: 'teal', pr: 5, text: 'Juice', at: vec(() => r.at.j), lift: -26 }, { cls: 'cyan', pr: 6, text: () => al() ? 'Cold alcohol' : 'Thinned juice', at: vec(() => r.at.a), lift: -8 }, { cls: 'net', pr: 9, text: 'DNA', at: vec(() => r.at.d), lift: 40 }, { cls: 'teal', pr: 8, text: () => r.u > 3.2 && so() ? 'The cell is open' : 'One cell, enlarged', at: vec(() => r.at.c), lift: 8 }, { cls: 'net', pr: 8, text: 'DNA, the plan', at: vec(() => r.at.n), lift: 8 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  const E3 = T0 + 10, PS3 = P => [[P.c === 'yes' ? 'Copy every chromosome' : 'No copying', ''], ['Pack them tightly', ''], [P.f === 'yes' ? 'Line up in the middle' : 'No threads to line up', ''], [P.f === 'yes' ? 'Pull to both ends' : 'Nothing pulls', ''], [P.f === 'yes' ? 'Divide the cell' : 'The cell stays one', '']];
  LAB.tabs.push({
    nav: 'Share the plan', title: 'How does each new cell get the whole plan?', startLabel: 'Divide the cell', again: 'Divide again', hold: 2, table: true, tableTitle: 'Your cells',
    explain: 'The idea: before a cell divides, it copies its whole plan. The plan is packed in chromosomes. A fruit fly has 8 of them. Fine threads then pull one copy of each to either side, so both new cells get everything.',
    params: [{ key: 'c', type: 'choice', label: 'Copy the chromosomes first?', def: 'yes', options: [opt('yes', 'Yes'), opt('no', 'No')] }, { key: 'f', type: 'choice', label: 'Pulling threads', def: 'yes', options: [opt('yes', 'Working'), opt('no', 'Blocked')] }, time('Move through the division', E3, () => 'step ' + (max(0, LAB.app.sim.ph()) + 1))],
    reads: [{ k: 'a', label: 'At the start', c: 'cyan' }, { k: 'l', label: 'Left cell', c: 'net' }, { k: 'r', label: 'Right cell', c: 'net' }, { k: 'o', label: 'Complete plan?', c: 'amber' }],
    steps: ['Count the chromosomes when they line up. There are four colours, each dark and light.', 'Follow one colour. Where do its two copies go?', 'Turn copying off. What does each new cell get? Run it more than once.', 'Block the threads. How many chromosomes are in the cell now?', 'Your body is made of trillions of cells. Why do nearly all of them hold the same plan?'],
    remember: ['Chromosomes are tightly packed DNA. Each kind of living being has its own number: fruit fly 8, human 46.', 'First copy, then share: 8 are doubled, the twins separate into 16, and each new cell gets 8.', 'This way of dividing is called mitosis. Growing, healing wounds and one-parent reproduction all use it.'],
    auto: [{ set: { c: 'yes', f: 'yes' }, say: 'First copied, then shared: 8 and 8.' }, { set: { c: 'no', f: 'yes' }, say: 'Without copying no cell gets the whole plan.' }, { set: { c: 'yes', f: 'no' }, say: 'Without threads the cell cannot share.' }],
    note: 'A cell of a female fruit fly. Dark colours come from its mother, light ones from its father. The chromosomes are drawn thicker and more colourful than they are. "No copying" is a thought experiment: healthy cells check their DNA and stop before they divide without copying. Some poisons really block the threads. Real division takes minutes to hours.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.cell(s, 0), mon = s.display(...D), got = {}, cp = () => s.P.c === 'yes', sp = () => s.P.f === 'yes', tot = () => cp() ? 16 : 8, res = () => sp() ? `${r.L} + ${r.Rr}` : String(tot());
      Object.assign(s, std(s, got, () => E3), VIEW, { ph: () => r.ph || 0, targets: () => [r.g], after() { if (manual()) { const k = s.P.c + s.P.f; delete got[k]; got[k] = [cp() ? 'yes' : 'no', sp() ? 'working' : 'blocked', res()]; } },
        sync() { r.draw(s.t); if (!s.done) LAB.board(mon, [s.P.c, s.P.f, r.ph].join(), { title: 'How a cell divides', rows: PS3(s.P).map(([a], i) => [(i + 1) + '  ' + a, i < r.ph ? 'done' : i === r.ph ? 'now' : '', i === r.ph ? C.E : C.P, i === r.ph]), foot: !cp() || r.u < 1 ? '8 CHROMOSOMES' : r.u < 4.6 ? '8 CHROMOSOMES, DOUBLED' : '16 CHROMOSOMES', px: 42 }); else LAB.board(mon, 'e' + s.P.c + s.P.f + r.L, { title: 'The result', rows: sp() ? [['Needed', '8', C.T], ['Left cell', String(r.L), cp() ? OK : C.H, true], ['Right cell', String(r.Rr), cp() ? OK : C.H, true]] : [['Needed', '8', C.T], ['The only cell', String(tot()), cp() ? C.H : OK, true]], foot: !sp() ? 'NO NEW CELL' : cp() ? 'BOTH PLANS ARE COMPLETE' : 'BOTH PLANS HAVE GAPS', px: 40, big: 56 }); },
        read() { const e = r.u > 8.6, p = r.ph; return { r: { a: '8', l: e && sp() ? String(r.L) : '?', r: e && sp() ? String(r.Rr) : e ? 'no cell' : '?', o: e ? sp() ? cp() ? 'yes, both' : 'no' : 'not shared' : '?', ...(e && !sp() ? { l: String(tot()) } : {}) }, table: { head: ['Copied', 'Threads', { t: 'Chromosomes', c: 'amber' }], rows: LAST(got, 4, ['–', '–', '–']) }, verdict: p < 0 ? ['equation', 'One cell with 8 chromosomes', 'They lie in the nucleus as long thin threads.'] : s.done ? [eq(s), sp() ? cp() ? '8 and 8: both cells have the whole plan' : `${r.L} and ${r.Rr}: both cells miss something` : `One cell, ${cp() ? 'now' : 'still'} with ${tot()} chromosomes`, sp() ? cp() ? 'The two new cells have the same plan as the first one.' : 'Missing chromosomes are missing instructions. Such cells usually die.' : cp() ? 'The copies were made but not shared. The cell has twice as many as it should.' : 'Nothing was copied and nothing was shared.'] : ['equation', PS3(s.P)[p][0], [cp() ? 'Each thread gets an exact twin.' : 'The cell goes on with single chromosomes.', cp() ? 'Now you can see them: every chromosome lies next to its twin.' : 'Now you can see 8 single chromosomes.', sp() ? 'Threads from both ends hold on to the chromosomes.' : 'The chromosomes stay where they are.', sp() ? cp() ? 'The copies separate. One goes left, its twin goes right.' : 'Each chromosome goes to one side only, by chance.' : 'Without threads nothing can move.', sp() ? 'The cell gets a waist and becomes two. New nuclei form.' : 'One nucleus forms again round all of them.'][p]] }; },
        labels: [{ cls: 'net', pr: 7, text: 'Nucleus', at: vec(() => r.at.n), lift: 40 }, { cls: 'gold', pr: 8, text: () => cp() ? '8 chromosomes, each doubled' : '8 single chromosomes', at: vec(() => r.at.c), lift: 40 }, { cls: 'cyan', pr: 6, text: 'Pulling threads', at: vec(() => r.at.f), lift: -60 }, { cls: 'teal', pr: 6, text: 'The cell pinches here', at: vec(() => r.at.w), lift: 60 }, { cls: 'gold', pr: 9, text: () => (r.L || 0) + ' chromosomes', at: vec(() => r.at.l), lift: 14 }, { cls: 'gold', pr: 9, text: () => (sp() ? r.Rr : tot()) + ' chromosomes', at: vec(() => r.at.r), lift: 14 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 4 ---------- */
  const E4 = P => T0 + (LAB.JOIN(P) ? 10.2 : 6), CK = u => u < 2.6 ? 'before' : u < 4.2 ? F((u - 2.6) / 1.6 * 60, 0) + ' s' : u < 6.4 ? F(1 + (u - 4.2) / 2.2 * 19, 0) + ' min' : F(20 + (min(u, 9.4) - 6.4) / 3 * 70, 0) + ' min';
  LAB.tabs.push({
    nav: 'Two halves join', title: 'Why does only one sperm get in?', startLabel: 'Release the sperm', again: 'Release again', hold: 2, table: true, tableTitle: 'Your eggs',
    explain: 'The idea: with two parents, each gives only half of the plan. Sea urchins release eggs and sperm into the sea. One sperm brings 21 chromosomes to the 21 in the egg. The egg makes sure of two things: the right kind, and only one.',
    params: [{ key: 'k', type: 'choice', label: 'Sperm from', def: 'own', options: [opt('own', 'a sea urchin'), opt('star', 'a sea star')] }, { key: 'm', type: 'choice', label: 'Protective cover of the egg', def: 'yes', options: [opt('yes', 'Rises'), opt('no', 'Blocked')] }, time('Move through time', T0 + 10.2, () => LAB.app.sim.ck())],
    reads: [{ k: 't', label: 'After the first contact', c: 'cyan' }, { k: 'i', label: 'Sperm inside', c: 'teal' }, { k: 'c', label: 'Chromosomes', c: 'amber' }, { k: 'z', label: 'Result', c: 'net' }],
    steps: ['Release sea urchin sperm. What does the egg do right after the first one is in?', 'Watch the pink and blue chromosomes. How many come from each parent?', 'Block the cover. How many sperm get in, and how many chromosomes are there?', 'Take sperm of a sea star. They swim around the egg. Why does none get in?', 'The young urchin has 42 chromosomes again. What would happen in each generation if egg and sperm had 42 each?'],
    remember: ['Egg and sperm carry half of the chromosomes. Together they make a full set again, so the number stays the same in every generation.', 'Life passes from cell to cell. The fertilised egg is a living cell made from two living cells.', 'Sperm and egg must fit together like key and lock. That keeps the kinds apart.'],
    auto: [{ set: { k: 'own', m: 'yes' }, say: 'One sperm enters. 21 and 21 make 42.' }, { set: { k: 'own', m: 'no' }, say: 'Three sperm enter. The plan is overfull.' }, { set: { k: 'star', m: 'yes' }, say: 'Sperm of another kind do not fit.' }],
    note: 'Purple sea urchin with 42 chromosomes (BioNumbers). Egg and sperm are hugely enlarged: the egg is about 0.08 mm wide, the animals 5 to 10 cm. A quick electric change of the egg skin stops further sperm first, then the cover rises; only the cover is shown. With the cover blocked, this scene lets exactly 3 sperm in. Times are typical values at about 15 °C, and the scene does not run evenly. Pink: from the mother. Blue: from the father.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.urchin(s, 0), mon = s.display(...D), got = {}, E = () => E4(s.P), J = () => LAB.JOIN(s.P), own = () => s.P.k === 'own';
      Object.assign(s, std(s, got, E), VIEW, { ck: () => J() ? CK(r.u || 0) : 'waiting', targets: () => [r.g], after() { if (manual()) { const k = own() ? s.P.m : 'star'; delete got[k]; got[k] = [own() ? 'sea urchin' : 'sea star', own() ? s.P.m === 'yes' ? 'rises' : 'blocked' : '–', String(21 + 21 * J())]; } },
        sync() { s.tmax = E(); r.draw(s.t); const u = r.u, jn = u > 5.9 && J(), j = J(); LAB.board(mon, [s.P.k, s.P.m, !!jn, r.ph, s.done].join(), { title: 'Counting chromosomes', rows: [['Egg (mother)', '21', '#ff8fc8'], ['Sperm (father)', !j ? s.done ? 'none' : '?' : u < 2.7 ? '?' : j === 1 ? '21' : '3 × 21', '#7db8ff'], ['Together', jn ? String(21 + 21 * j) : !j && s.done ? '21' : '?', jn && j === 1 ? OK : jn ? C.H : C.E, jn]], foot: jn ? j === 1 ? 'A FULL SET: 42' : 'TOO MANY: 84' : !j && s.done ? 'THEY DO NOT FIT' : 'HALF A PLAN EACH', px: 42, big: 52 }); },
        read() { const u = r.u, j = J(), jn = u > 5.9 && j, inn = j && u > 2.8 ? j : 0; return { r: { t: j ? CK(u) : 'no contact', i: String(inn), c: jn ? String(21 + 21 * j) : '21', z: !j ? s.done ? 'no young' : '?' : u < 9 ? '?' : j === 1 ? '2 cells, healthy' : 'dies' }, table: { head: ['Sperm', 'Cover', { t: 'Chromosomes', c: 'amber' }], rows: LAST(got, 3, ['–', '–', '–']) }, verdict: u <= 0 ? ['equation', 'An egg in the sea', 'It holds 21 chromosomes and is wrapped in clear jelly.'] : !j ? s.done ? [eq(s), 'No fertilisation', 'The proteins on this sperm do not fit the egg. So each kind stays its own kind.'] : ['equation', 'Sperm of another kind', 'They reach the egg but cannot hold on to it.'] : s.done ? [eq(s), j === 1 ? '21 + 21 = 42: a new sea urchin begins' : '21 + 63 = 84: far too many', j === 1 ? 'The first cell has divided into two. Both have all 42 chromosomes.' : 'The chromosomes cannot be shared evenly. The egg breaks up into unequal cells and dies.'] : ['equation', ['The sperm swim to the egg', j === 1 ? 'One is in, the door closes' : 'Three are in, the door is open', 'The nuclei come together', j === 1 ? 'The first division' : 'The division goes wrong'][r.ph], ['Each beats its long tail.', j === 1 ? 'Within about a minute a clear cover rises from the egg and keeps all others out.' : 'Nothing keeps further sperm out.', 'The chromosomes of both parents come together in one nucleus.', j === 1 ? 'After about 90 minutes one cell becomes two.' : 'Too many chromosomes are pulled in too many directions.'][r.ph]] }; },
        labels: [{ cls: 'net', pr: 6, text: 'Mother with eggs', at: vec(() => r.at.f), lift: -78 }, { cls: 'cyan', pr: 6, text: () => own() ? 'Father with sperm' : 'Sea star with sperm', at: vec(() => r.at.m), lift: -52 }, { cls: 'gold', pr: 8, text: 'Egg, enlarged', at: vec(() => r.at.e), lift: 30 }, { cls: 'teal', pr: 4, text: 'Jelly', at: vec(() => r.at.j), lift: -24 }, { cls: 'teal', pr: 9, text: 'Protective cover', at: vec(() => r.at.v), lift: 18 }, { cls: 'net', pr: 7, text: '21 from the mother', at: vec(() => r.at.a), lift: 70 }, { cls: 'gold', pr: 9, text: () => 21 + 21 * J() + ' chromosomes', at: vec(() => r.at.b), lift: 80 }, { cls: 'gold', pr: 9, text: 'Two cells, 42 each', at: vec(() => r.at.z), lift: 8 }, { cls: 'gold', pr: 9, text: () => own() ? 'Unequal cells' : 'They do not fit', at: vec(() => r.at.x), lift: 8 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  const E5 = T0 + 8.4, VA = LAB.VAULT, YRS = y => y < .2 ? F(y * 365.25, 0) + ' days' : y < 3 ? F(y * 12, 0) + ' months' : num(y < 100 ? round(y) : y < 1000 ? round(y / 10) * 10 : round(y / 100) * 100) + ' years', TC = c => String(c).replace('-', '−') + ' °C';
  LAB.tabs.push({
    nav: 'Seeds that wait', title: 'How long can life wait?', startLabel: 'Store the seeds', again: 'Store again', hold: 2, table: true, tableTitle: 'Your seed bank',
    explain: 'The idea: a seed is a young plant that rests. It is alive, but it hardly uses any energy. So it can carry life across bad times, sometimes across centuries. Store barley seeds, then plant 40 of them and count how many still live.',
    params: [{ key: 'c', type: 'choice', label: 'Temperature', def: 5, options: [30, 5, -18].map(v => opt(v, TC(v))) }, { key: 'm', type: 'choice', label: 'Water in the seeds', def: 10, options: [14, 10, 5].map(v => opt(v, v + ' %')) }, { key: 'y', type: 'choice', label: 'Years in store', def: 10, options: [1, 10, 100, 1000].map(v => opt(v, num(v))) }, time('Move through time', E5, () => LAB.app.sim.clk())],
    reads: [{ k: 'y', label: 'Time in store', c: 'cyan' }, { k: 'g', label: 'Seeds that sprout', c: 'amber' }, { k: 'h', label: 'Half are dead after', c: 'net' }, { k: 'w', label: 'Water in the seeds', c: 'teal' }],
    steps: ['Store seeds at 30 °C with 14 % water for 1 year. How many sprout?', 'Change only the temperature to −18 °C. What does the cold do?', 'Now dry the seeds to 5 %. Which helps more, cold or dry?', 'Find a way to keep the seeds alive for 1,000 years.', 'Why do countries store seeds of their crops deep inside a cold mountain?'],
    remember: ['A resting seed is alive. When it gets water, air and warmth, life goes on.', 'Cold and dryness slow the damage in the seed. Slower damage means a longer life.', 'Seeds of a date palm from ancient Israel sprouted after about 2,000 years. A dead seed never sprouts: life comes only from life.'],
    auto: [{ set: { c: 30, m: 14, y: 1 }, say: 'Warm and damp: after one year the seeds are dead.' }, { set: { c: 5, m: 10, y: 10 }, say: 'Cool and drier: most still sprout after 10 years.' }, { set: { c: -18, m: 5, y: 1000 }, say: 'Frozen and very dry: life can wait for centuries.' }],
    note: 'Calculated with the seed ageing equation of Ellis and Roberts for barley, 99 % alive at the start. Values below 0 °C go beyond the measured range and are estimates. The Global Crop Diversity Trust estimates about 2,000 years for barley at −20 °C and 5 % water. The Svalbard seed vault in Norway keeps seeds at −18 °C. The seeds on the tray are enlarged, and sprouting takes about a week.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.vault(s, 0), mon = s.display(...D), rb = s.robot(-.20, -.52), got = {}, n = () => VA.n(s.P), yr = () => r.yr < .95 ? F(r.yr * 12, 0) + ' months' : num(F(r.yr, 0).replace(/[, ]/g, '')) + (F(r.yr, 0) === '1' ? ' year' : ' years');
      Object.assign(s, std(s, got, () => E5), VIEW, { clk: () => r.ph === 2 ? 'test' : yr(), targets: () => [r.g], after() { if (manual()) { const k = s.P.c + '|' + s.P.m + '|' + s.P.y; delete got[k]; got[k] = [TC(s.P.c), s.P.m + ' %', num(s.P.y), n() + ' of 40']; } },
        sync() { r.draw(s.t); const u = r.u || 0, k = LAB.kit.smooth(min(1, max(0, (u - 2.9) / .6))) * (1 - LAB.kit.smooth(min(1, max(0, (u - 7.6) / .8)))); rb.aim(-.42 + .58 * k, 1.02 - .44 * k, .06 + .02 * k, .14 + .10 * k, k > .9 ? .22 : 0); const P = s.P, L = [], e = Math.log10(P.y * 365.25), f = r.ph > 0 ? 1 : r.ph < 0 ? 0 : min(1, Math.log10(max(1, r.yr * 365.25)) / e); for (let i = 0; i <= 60 * f + 1e-6; i++) { const x = i / 60 * e; L.push([x / Math.log10(365250), 40 * VA.live(P, Math.pow(10, x) / 365.25)]); } plot(mon, [P.c, P.m, P.y, round(f * 60), r.ph === 2 && s.done].join(), { title: `Living seeds of 40 at ${TC(P.c)}, ${P.m} %`, min: 0, max: 40, ticks: [0, 10, 20, 30, 40], unit: '1 day … 1 year … 1,000 years', lines: [[L.length > 1 ? L : [[0, 40], [.002, 40]], '#ffc93c']], foot: s.done ? n() > 2 ? `${n()} OF 40 SPROUT` : n() ? `ONLY ${n()} OF 40` : 'NO LIFE LEFT' : r.ph > 0 ? 'WHICH SEEDS STILL LIVE?' : yr().toUpperCase() }); },
        read() { const P = s.P, e = r.u > 7.9; return { r: { y: yr(), g: e ? n() + ' of 40' : r.ph === 2 ? r.sp + ' so far' : '?', h: VA.half(P) > 3000 ? 'over 3,000 years' : YRS(VA.half(P)), w: P.m + ' %' }, table: { head: ['Store', 'Water', { t: 'Years', c: 'cyan' }, { t: 'Sprout', c: 'amber' }], rows: LAST(got, 6, ['–', '–', '–', '–']) }, verdict: r.ph < 0 ? ['equation', 'Fresh barley seeds', `The store has ${TC(P.c)}. The seeds contain ${P.m} % water.`] : s.done ? [eq(s), n() ? `${n()} of 40 seeds are alive` : 'All seeds are dead', n() > 34 ? 'They were alive all the time and only waited.' : n() ? 'The others lost their life in the store. It cannot be started again.' : P.c > 20 && P.m > 5 ? 'Warmth and water let the damage in the cells grow fast.' : P.m > 5 ? 'The seeds were cool, but too damp. Drier seeds last much longer.' : 'Even here the damage slowly adds up. Colder or drier would help.'] : r.ph === 0 ? ['equation', 'Time passes in the store', 'Seeds rest, but slowly small damages collect in their cells.'] : r.ph === 1 ? ['equation', '40 seeds onto wet paper', 'Alive and dead seeds look the same.'] : ['equation', 'The test: a week with water and warmth', 'A living seed wakes up and sends out root and leaf.'] }; },
        labels: [{ cls: 'cyan', pr: 8, text: () => 'Seed store, ' + TC(s.P.c), at: vec(() => r.at.v), lift: 6 }, { cls: 'gold', pr: 5, text: 'Barley seeds', at: vec(() => r.at.c), lift: -30 }, { cls: 'teal', pr: 7, text: 'Wet paper', at: vec(() => r.at.t), lift: 20 }, { cls: 'teal', pr: 9, text: () => r.sp + ' sprout', at: vec(() => r.at.g), lift: 12 }, { cls: 'net', pr: 8, text: 'Dead seeds', at: vec(() => r.at.d), lift: -36 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 challenge ---------- */
  const ABC = ['A', 'B', 'C'], KEYS = [1, 2, 3, 4, 5], won = new Set(), MIS = {
    1: { n: 'The broken chain', g: 'relay', P: { b: 'mid' }, q: 'Generation 1 finds no milkweed. What happens to generation 4?', o: ['It is never born', 'It flies later', 'It flies alone'], ok: 0, why: 'Every generation comes from the one before. Without generation 2 there is no 3 and no 4.', no: 'Who are the parents of generation 4, and who are their parents?' },
    2: { n: 'The missing threads', g: 'dna', P: { s: 'no', a: 'alc' }, q: 'Almost no DNA threads appear in the glass. What was forgotten?', o: ['The strawberries', 'The soap', 'The alcohol'], ok: 1, why: 'Without soap most cells stay closed and keep their DNA inside.', no: 'Look into the round window. Does the cell open?' },
    3: { n: 'Fair shares', g: 'cell', P: { c: 'yes', f: 'yes' }, q: 'A human cell has 46 chromosomes. How many has each cell after mitosis?', o: ['23', '46', '92'], ok: 1, why: 'All 46 are doubled first. Then the twins separate, and each new cell gets 46.', no: 'In the fruit fly 8 chromosomes are doubled. How many does each new cell get?' },
    4: { n: 'Half and half', g: 'urchin', P: { k: 'own', m: 'yes' }, q: 'Why do egg and sperm have only 21 chromosomes and not 42?', o: ['They are ill', 'So that the sum stays 42', 'They are too small'], ok: 1, why: '21 + 21 = 42. So the number stays the same in every generation.', no: 'What would 42 + 42 be? And in the next generation?' },
    5: { n: 'A long rest', g: 'vault', P: { c: -18, m: 5, y: 1000 }, q: 'How should seeds be stored so that they live as long as possible?', o: ['Cold and dry', 'Warm and dry', 'Cold and wet'], ok: 0, why: 'Cold and dryness both slow the damage in the seed.', no: 'Try 5 % and 14 % water at the same temperature in tab 5.' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'How does life go on?', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems about the chain of life. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['Single living beings die, but the plan of life is copied and passed on from generation to generation.', 'Every living cell comes from a living cell. This chain has never been broken since life began.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'What happens to generation 4?', 'What was forgotten?', 'How many chromosomes after mitosis?', 'Why only half in egg and sperm?', 'How do seeds live longest?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5.',
    build() {
      const s = LAB.stage(), mon = s.display(...D), m = () => MIS[s.P.k], good = () => s.P.ans === m().ok, rig = {}, make = k => { const n = MIS[k].g; let r = rig[n]; if (!r) { r = rig[n] = LAB.rigs[n](s, 0); const st = r.start; r.start = () => st(Object.assign({}, MIS[s.P ? s.P.k : k].P)); r.start(); r.draw(0); } return r; }, cur = () => make(s.P ? s.P.k : 1), show = () => { const c = cur(); for (const k in rig) rig[k].g.visible = rig[k] === c; };
      const L = { 1: () => ['Mexico', 'm', 'No milkweed here', 'x'], 2: () => ['One cell, enlarged', 'c', 'Filter', 'f'], 3: () => ['Nucleus', 'n', 'Pulling threads', 'f'], 4: () => ['Egg, enlarged', 'e', 'Protective cover', 'v'], 5: () => ['Seed store, −18 °C', 'v', 'Barley seeds', 'c'] }, lab = i => ({ text: () => L[s.P.k]()[i], at: vec(() => cur().at[L[s.P.k]()[i + 1]] || no) });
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
  const PAGES = ['relay', 'dna', 'cell', 'urchin', 'vault', 'challenge'];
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
    if (!['deck', 'bank', 'arm', 'screen', 'monarch', 'map', 'green', 'berry', 'urchin', 'barley'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

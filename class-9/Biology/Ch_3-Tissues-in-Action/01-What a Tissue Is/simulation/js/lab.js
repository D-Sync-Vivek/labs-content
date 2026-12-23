/* What a Tissue Is. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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
    /* cells seen through a lens */
    cwall: () => tex(S({ color: 0xc48b52, roughness: .7 }), 'cw', 'diffuseColor.rgb*=.82+.34*n3(vPw*60.);'), cfloor: () => tex(S({ color: 0x86552c, roughness: .85 }), 'cf', 'diffuseColor.rgb*=.70+.55*n3(vPw*40.);'),
    pwall: () => P({ color: 0x5c9a1e, roughness: .4, clearcoat: .4 }), cyto: () => tex(P({ color: 0xa3cf4a, roughness: .3, clearcoat: .6 }), 'cy', 'diffuseColor.rgb*=.90+.14*n3(vPw*45.);'), smem: () => P({ color: 0xc65a48, roughness: .4, clearcoat: .5 }), scyto: () => tex(P({ color: 0xefa08c, roughness: .4, clearcoat: .5 }), 'sc', 'diffuseColor.rgb*=.86+.20*n3(vPw*60.);'),
    nucleus: () => tex(P({ color: 0x7347b8, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), 'nu', 'diffuseColor.rgb*=.72+.50*n3(vPw*52.);'), food: () => tex(P({ color: 0xc08a35, roughness: .5, clearcoat: .4 }), 'fo', 'diffuseColor.rgb*=.6+.7*n3(vPw*70.);'), gullet: () => P({ color: 0xd9925a, roughness: .4, clearcoat: .5 }), eyespot: () => P({ color: 0xe33a14, roughness: .3, clearcoat: .8 }),
    chloro: () => tex(P({ color: 0x1f7f2a, roughness: .4, clearcoat: .5, clearcoatRoughness: .25 }), 'ch', 'diffuseColor.rgb*=.70+.55*n3(vPw*46.);'), coli: () => tex(P({ color: 0x3f9c90, roughness: .42, clearcoat: .5 }), 'co', 'diffuseColor.rgb*=.80+.34*n3(vPw*26.);'), cilium: () => P({ color: 0x93b5ad, roughness: .4, clearcoat: .3 }), rbc: () => P({ color: 0xa80d1c, roughness: .36, clearcoat: .6, clearcoatRoughness: .25 }),
    cheek: () => tex(P({ color: 0xeda698, roughness: .42, clearcoat: .5, clearcoatRoughness: .3 }), 'ck', 'diffuseColor.rgb*=.84+.26*n3(vPw*28.);'), hairk: () => tex(P({ color: 0x6e4a30, roughness: .45, clearcoat: .4 }), 'hk', 'diffuseColor.rgb*=.8+.35*n3(vPw*vec3(14.,3.,14.));'), ooplasm: () => tex(P({ color: 0xf0bf7c, roughness: .45, clearcoat: .4 }), 'oo', 'diffuseColor.rgb*=.78+.36*n3(vPw*42.);'),
    leaf: () => { const m = tex(P({ color: 0x2d7d22, roughness: .42, clearcoat: .45, clearcoatRoughness: .35 }), 'lf', 'diffuseColor.rgb*=.80+.24*n3(vPw*22.)+.12*n3(vPw*130.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.62,.20),smoothstep(.016,.004,abs(vPw.z))*.7);'); m.side = D2; return m; }, stem: () => P({ color: 0x79ad48, roughness: .5, clearcoat: .3 }), root: () => S({ color: 0xe4cfa6, roughness: .75 }), petal: () => { const m = P({ color: 0xf5a000, roughness: .6, clearcoat: .1 }); m.side = D2; return m; }, disc: () => S({ color: 0x6a3b17, roughness: .7 }),
    heart: () => tex(P({ color: 0x9c1d1e, roughness: .34, clearcoat: .8, clearcoatRoughness: .2 }), 'hr', '{float f=n3(vPw*vec3(16.,7.,16.));diffuseColor.rgb*=.78+.34*n3(vPw*24.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.52,.22),smoothstep(.62,.80,f)*smoothstep(.30,.56,vPw.y)*.75);}'), artery: () => P({ color: 0xb8101c, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), vein: () => P({ color: 0x1c479f, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }),
    muscle: () => tex(P({ color: 0xb8403c, roughness: .38, clearcoat: .6, clearcoatRoughness: .25 }), 'mu', '{float x=vPw.x*30.;float k=smoothstep(.25,.75,.5+.5*sin(x*6.2832));k=mix(k,.5,smoothstep(.3,.9,fwidth(x)));diffuseColor.rgb*=mix(.62,1.12,k)*(.88+.2*n3(vPw*vec3(8.,70.,70.)));}'), band: () => P({ color: 0x7d2430, roughness: .5, clearcoat: .3 }),
    amem: () => glass(S({ color: 0x86b4c4, roughness: .10, transparent: true, depthWrite: false }), .26, .88, 1.5), pmem: () => glass(S({ color: 0xd8b48c, roughness: .12, transparent: true, depthWrite: false }), .22, .85, 1.6), chmem: () => glass(S({ color: 0x9fd6a4, roughness: .08, transparent: true, depthWrite: false }), .12, .80, 1.8), zona: () => glass(S({ color: 0xb4cde6, roughness: .08, transparent: true, depthWrite: false }), .10, .80, 1.7), cwallg: () => glass(S({ color: 0xb5cf8a, roughness: .12, transparent: true, depthWrite: false }), .07, .80, 1.8), bodyg: () => glass(S({ color: 0x7fa8cc, roughness: .22, transparent: true, depthWrite: false }), .30, .92, 1.3), vac: () => glass(S({ color: 0x74c0f0, roughness: .05, transparent: true, depthWrite: false }), .30, .85, 1.5),
    broth: () => glass(S({ color: 0xe59412, roughness: .04, transparent: true, depthWrite: false }), .60, .85, 1.5),
    glass: () => glass(S({ color: 0xa9cdd3, roughness: .03, transparent: true, depthWrite: false, side: D2 }), .035, .62), clear: () => glass(S({ color: 0x8fb9d6, roughness: .06, transparent: true, depthWrite: false }), .07, .72, 1.7), water: () => glass(S({ color: 0x58b4dc, roughness: .03, transparent: true, depthWrite: false }), .34, .72, 1.6)
  }, CLEAR = ['wbcg', 'waxy', 'lampg', 'glowg', 'cornea', 'liqw', 'liqi', 'sol', 'wallg', 'acell', 'pcellg', 'lysog', 'glass', 'clear', 'glow', 'water', 'amem', 'pmem', 'chmem', 'zona', 'cwallg', 'bodyg', 'vac', 'broth'], SHADED = n => !CLEAR.includes(n), MC = {};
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
  const LAB = window.LAB, K = LAB.kit, T = THREE, { base, group, post, many, lit, copies } = LAB.tool, T0 = LAB.T0, R = LAB.rigs, { sin, cos, abs, PI, min, max, floor, ceil, round, sqrt, hypot, pow, exp } = Math, TAU = 2 * PI, { clamp, smooth, lerp } = K, no = [0, -9, 0], CX = -.14;
  const M = new T.Matrix4(), Q = new T.Quaternion(), Eu = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3(), mat = (x, y, z, a = 0, b = 0, c = 0, k = 1, ky = k, kz = k) => { Eu.set(a, b, c); Q.setFromEuler(Eu); V1.set(x, y, z); V2.set(k, ky, kz); return M.compose(V1, Q, V2); };
  const own = (s, n) => { const m = K.fresh(n); s.own.push(m); return m; }, sph = (r, a = 14, b = 10) => lit(new T.SphereGeometry(r, a, b)), world = (g, x, y, z) => { g.updateWorldMatrix(true, false); V1.set(x, y, z).applyMatrix4(g.matrixWorld); return [V1.x, V1.y, V1.z]; };
  const block = (a, b, c, n, p = 60, q = 40) => { const g = new T.SphereGeometry(1, p, q), A = g.attributes.position; lit(g); for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i), l = pow(pow(abs(x), n) + pow(abs(y), n) + pow(abs(z), n), -1 / n); A.setXYZ(i, x * l * a, y * l * b, z * l * c); } g.computeVertexNormals(); return g; };
  const water = s => { const m = new T.MeshStandardMaterial({ color: 0x1668e8, roughness: .2, emissive: 0x0a3a9a, emissiveIntensity: .4 }); s.own.push(m); return m; };

  /* ---------- six tissues. draw(t, e): e = 0 whole tissue, 1 pulled apart ---------- */
  const cells = (set, tilt, far, one) => (s, par) => {
    const g = new T.Group(), at = LAB_ASSETS[set].at; g.position.set(CX, .74, .04); g.rotation.set(...tilt); par.add(g); const C = at.map((p, i) => { const o = K.part(set, 'c' + i); g.add(o); return o; }), rnd = K.rng(3), J = at.map(() => [rnd() - .5, rnd() - .5, rnd() - .5]);
    let i1 = 0, best = 9; at.forEach((p, i) => { const d = hypot(p[0] - one[0], p[1] - one[1]) + (p[2] < 0 ? 1 : 0); if (d < best) { best = d; i1 = i; } });
    return { g, draw(t, e) { C.forEach((o, i) => { const p = at[i], j = J[i], f = i === i1 ? 1 : 0; o.position.set(p[0] * (1 + far * e), p[1] * (1 + far * e), p[2] * (1 + 2.2 * e) + e * (j[2] * .16 + f * .26)); o.rotation.set(j[0] * .5 * e, j[1] * .7 * e + f * e * .35 * sin(t * 1.3), j[2] * .25 * e); }); const o = C[i1].position; this.one = world(g, o.x, o.y + .05, o.z + .06); this.all = world(g, .46 * (1 + far * e), .30 * (1 + far * e), .05); } };
  };
  const pipes = (s, par) => {
    const g = new T.Group(); g.position.set(CX, .74, .04); par.add(g); const XZ = [[-.30, .05], [-.10, .09], [.10, .09], [.30, .05], [-.20, -.12], [0, -.09], [.20, -.12]], S = []; XZ.forEach(([x, z], i) => { for (let k = 0; k < 3; k++) { const o = K.part('pipes', i === 1 || i === 2 && k > 0 ? 'cut' : 'seg'); o.rotation.y = i === 1 || i === 2 ? .35 : i * 1.3 + k; g.add(o); S.push([o, x, (k - 1) * .262, z, i]); } });
    const W = many(s, g, sph(.0125, 12, 9), water(s), 84);
    return { g, draw(t, e) { S.forEach(([o, x, y, z, i]) => { o.position.set(x * (1 + .55 * e), y * (1 + .42 * e), z * (1 + .9 * e)); }); for (let i = 0; i < 84; i++) { const q = i % 7, u = (t * .16 + (i / 7 | 0) / 12 + q * .013) % 1, a = i * 2.4, k = min(1, min(u, 1 - u) * 12) * (1 - smooth(e * 6)), [x, z] = XZ[q]; W.put(i, x + .030 * cos(a), -.45 + .90 * u, z + .030 * sin(a), k); } W.done(); this.one = world(g, -.10 * (1 + .55 * e), .10 * e + .06, .18 + .08 * e); this.all = world(g, .30 * (1 + .55 * e), .40 * (1 + .4 * e), .05); this.in = world(g, .10, -.36, .14); } };
  };
  const muscle = (s, par) => {
    const g = new T.Group(); g.position.set(CX - .02, .74, .04); g.rotation.set(0, -.50, 0); par.add(g); const YZ = []; for (const [n, y] of [[3, .19], [4, 0], [3, -.19]]) for (let i = 0; i < n; i++) YZ.push([y, (i - (n - 1) / 2) * .222]); const F = YZ.map(([y, z], i) => { const f = new T.Group(); f.add(K.part('muscle', 'fib'), K.part('muscle', 'threads')); const n = K.part('muscle', 'mnuc'); n.rotation.x = i * .7 - .6; f.add(n); g.add(f); return [f, y, z, (i * .37 % 1 - .5) * .10]; });
    return { g, draw(t, e) { const c = e < .02 ? pow(max(0, sin(t * 2.2)), 2) : 0, L = 1 - .16 * c, w = 1 / sqrt(L); F.forEach(([f, y, z, x], i) => { f.scale.set(1.08 * L, w * .95, w * .95); f.position.set(x * L + e * (i % 2 ? .10 : -.10), y * (w + .55 * e), z * (w + .55 * e)); }); this.one = world(g, .30, .30 * (1 + .55 * e), .20 * (1 + .55 * e)); this.all = world(g, -.35, .30 * (1 + .55 * e), 0); } };
  };
  const blood = (s, par) => {
    const g = new T.Group(), RR = .29; g.position.set(CX, .74, .04); par.add(g); const tg = lit(new T.CylinderGeometry(RR + .02, RR + .02, 1.5, 72, 1, true).rotateZ(PI / 2)), tm = own(s, 'glass'), tb = new T.Mesh(tg, tm); tm.side = T.FrontSide; tb.renderOrder = 7; const pm = own(s, 'water'); pm.color.setHex(0xf0c860); const pl = new T.Mesh(lit(new T.CylinderGeometry(RR, RR, 1.49, 64, 1).rotateZ(PI / 2)), pm); pl.renderOrder = 6; const hold = new T.Group(); hold.add(tb, pl); for (const x of [-.75, .75]) hold.add(K.mesh(lit(new T.TorusGeometry(RR + .02, .012, 12, 64).rotateY(PI / 2)), K.material('steel'), [x, 0, 0])); g.add(hold);
    const NR = 76, NW = 3, NP = 16, N = NR + NW + NP, rb = copies(s, g, 'blood', 'rbc', NR), wb = copies(s, g, 'blood', 'wbc', NW), wn = copies(s, g, 'blood', 'wnuc', NW), pt = copies(s, g, 'blood', 'plate', NP), rnd = K.rng(11), P = [];
    const rad = i => i < NR ? .066 : i < NR + NW ? .10 : .026; for (let i = 0; i < N; i++) { const k = i < NW ? NR + i : i < NW + NR ? i - NW : i; let b = null, bd = -9; for (let n = 0; n < 60; n++) { const a = rnd() * TAU, r = sqrt(rnd()) * (RR - rad(k) * 1.05), x = rnd() * 1.44 - .72, y = r * cos(a), z = r * sin(a); let d = 9; for (const p of P) if (p) d = min(d, hypot(min(abs(p.x - x), 1.44 - abs(p.x - x)), p.y - y, p.z - z) - rad(p.k) * .85 - rad(k) * .85); if (d > bd) { bd = d; b = { x, y, z, k }; } if (d > .01) break; } b.a = rnd() * 6; b.b = rnd() * 6; P[i] = b; }
    P.forEach(p => { const k = p.k; if (k < NR) { p.s = [-.86 + (k % 13) * .093, .33 - floor(k / 13) * .125, .05]; } else if (k < NR + NW) p.s = [.46, .28 - (k - NR) * .23, .05]; else { const j = k - NR - NW; p.s = [.62 + (j % 3) * .07, .30 - floor(j / 3) * .105, .05]; } });
    return { g, draw(t, e) { hold.visible = e < .25; const v = 1 - e; P.forEach(p => { const k = p.k, x0 = ((p.x + .74 + t * .10 * v) % 1.48 + 1.48) % 1.48 - .74, x = lerp(x0, p.s[0], e), y = lerp(p.y, p.s[1], e), z = lerp(p.z, p.s[2], e), f = lerp(min(1, (.74 - abs(x0)) * 14), 1, e); if (k < NR) rb.set(k, mat(x, y, z, lerp(p.a + t * .25, 1.0, e), lerp(p.b, 0, e), lerp(t * .2 + p.a, .2, e), .130 * f)); else if (k < NR + NW) { const m = mat(x, y, z, p.a, p.b + t * .15, 0, .200 * f); wb.set(k - NR, m); wn.set(k - NR, m); } else pt.set(k - NR - NW, mat(x, y, z, p.a, p.b, 0, .052 * f)); }); [rb, wb, wn, pt].forEach(q => q.done()); const q = P.find(p => p.k === 5), w = P.find(p => p.k === NR), l = P.find(p => p.k === NR + NW); this.one = world(g, lerp(-.35, q.s[0], e), lerp(RR, .40, e), lerp(.12, .06, e)); this.wh = e > .5 ? world(g, w.s[0], w.s[1] + .10, w.s[2]) : no; this.pt = e > .5 ? world(g, l.s[0] + .07, l.s[1] + .03, l.s[2]) : no; this.all = world(g, .45, RR + .02, 0); } };
  };
  const TISS = LAB.TISS = [cells('onion', [-.62, .12, 0], .40, [.05, -.12]), cells('pali', [-.10, -.30, 0], .42, [-.1, 0]), pipes, cells('lining', [-.08, -.32, 0], .42, [.12, -.18]), muscle, blood];
  const stands = (g, k) => { if (k === 0) { post(g, CX - .42, .56, -.12, .9); post(g, CX + .42, .56, -.12, .9); } else if (k === 2) { post(g, CX, .32, .04, 1.1); } else if (k === 5) for (const x of [-.5, .5]) post(g, CX + x, .43, .04, .9); else for (const x of [-.34, .34]) post(g, CX + x, k === 4 ? .46 : .42, k === 4 ? (x < 0 ? -.13 : .20) : (x < 0 ? -.08 : .14), .9); };

  R.meet = (s, X) => {
    const g = group(s, X), O = TISS.map(() => { const q = new T.Group(); g.add(q); return q; }), S = [], St = O.map((q, k) => { const h = new T.Group(); stands(h, k); q.add(h); return h; });
    const r = base({ g, at: { one: no, all: no, x1: no, x2: no }, own: { init() { r.man = false; }, end: () => T0 + 7.5, draw(t) { r.t = t; const k = r.P.k, u = max(0, t - T0); if (!S[k]) S[k] = TISS[k](s, O[k]); O.forEach((q, i) => { q.visible = i === k; }); const e = r.man ? r.P.e / 100 : smooth((u - 1.6) / 1.5) * (1 - smooth((u - 5.2) / 1.5)); if (!r.man) r.P.e = round(e * 20) * 5; r.e = e; St[k].visible = e < .04; S[k].draw(t, e); r.at.one = S[k].one; r.at.all = S[k].all; r.at.x1 = k === 5 ? S[k].wh : k === 2 && e < .1 ? S[k].in : no; r.at.x2 = k === 5 ? S[k].pt : no; } } }); return r;
  };

  /* ---------- the tissue test ---------- */
  const amoeba = (s, par, k) => { const q = new T.Group(); const am = K.glass(new T.MeshStandardMaterial({ color: 0x2f8fae, roughness: .12, transparent: true, depthWrite: false }), .58, .96, 1.3); s.own.push(am); q.add(K.part('life', 'amoeba', { amem: am }), K.part('life', 'ainner'), K.part('life', 'avac')); q.scale.setScalar(k); par.add(q); return q; }, dishG = (s, par, k, liquid) => { const d = new T.Group(); d.add(K.part('lab', 'dish')); if (liquid) { const w = new T.Mesh(lit(new T.CylinderGeometry(.597, .597, .060, 80)), K.material('sol')); w.position.y = .047; w.renderOrder = 5; d.add(w); } d.scale.setScalar(k); par.add(d); return d; };
  const pond = (s, par) => { const g = new T.Group(); g.position.set(CX, .62, .04); par.add(g); dishG(s, g, .92, true); const A = [[-.33, .06, .4], [.10, .30, 2.0], [-.02, -.30, 3.6], [.36, -.04, 5.2], [-.02, .02, 1.2]].map(([x, z, a], i) => [amoeba(s, g, .33), x, z, a, i]); return { g, draw(t, e) { A.forEach(([o, x, z, a, i]) => { const b = a + .5 * sin(t * .4 + i * 2), d = .025 * sin(t * .5 + i) + e * .05; o.position.set(x + d * cos(b), .016, z - d * sin(b)); o.rotation.y = b; const q = .05 * sin(t * 1.4 + i * 1.7); o.scale.set(.33 * (1 + q), .33, .33 * (1 - q)); }); this.one = world(g, .10, .11, .30); this.all = world(g, -.40, .10, .1); } }; };
  const mixed = (s, par) => {
    const g = new T.Group(); g.position.set(CX, .62, .04); par.add(g); dishG(s, g, .92, false); const L = [], add = (o, x, z, k, y, rx = 0, ry = 0, rz = 0) => { const q = new T.Group(); o.forEach(p => q.add(p)); x *= 1.25; z *= 1.25; q.scale.setScalar(k * 1.25); q.position.set(x, y * 1.15, z); q.rotation.set(rx, ry, rz, 'YXZ'); g.add(q); L.push([q, x, z, y * 1.15]); };
    add([K.part('muscle', 'fib'), K.part('muscle', 'threads'), K.part('muscle', 'mnuc')], -.06, -.24, .36, .055, 0, .25); add([K.part('sizes', 'cheek')], .22, .19, .22, .025, 0, 1); add([K.part('sizes', 'cheek')], -.27, .02, .20, .025, 0, 2.6); add([K.part('blood', 'rbc')], .02, .27, .10, .030); add([K.part('blood', 'rbc')], .30, -.02, .10, .030, .1); add([K.part('blood', 'rbc')], -.14, -.08, .10, .030); add([K.part('onion', 'c4')], -.13, .19, .52, .040, -PI / 2, .7); add([K.part('pali', 'c3')], .08, .03, .40, .040, -PI / 2, -.5); add([K.part('blood', 'wbc'), K.part('blood', 'wnuc')], .20, -.17, .15, .085); add([K.part('pali', 'c5')], .28, .08, .30, .034, -PI / 2, .9);
    return { g, draw(t, e) { L.forEach(([q, x, z, y], i) => { q.position.set(x * (1 + .12 * e), y, z * (1 + .12 * e) + e * .012 * sin(t * 22 + i)); }); this.one = world(g, .10, .10, .06); this.all = world(g, -.40, .10, .1); } };
  };
  const leaf = (s, par) => { const g = new T.Group(); g.position.set(CX, .74, .04); g.rotation.set(0, -.35, 0); g.add(K.part('leafblk', 'blk')); par.add(g); return { g, draw() { this.one = world(g, -.30, .35, .22); this.pal = world(g, -.45, .12, .27); this.sp = world(g, -.30, -.14, .27); this.vein = world(g, .10, -.10, .26); this.all = this.one; } }; };
  const SAMP = [TISS[0], pond, mixed, leaf, TISS[5]], STD = [0, -1, -1, 3, 5];
  LAB.TESTS = [[true, true, true], [true, false, false], [false, false, false], [false, true, true], [true, true, true]];
  R.test = (s, X) => {
    const g = group(s, X), O = SAMP.map((f, i) => { const q = new T.Group(); g.add(q); if (STD[i] >= 0) stands(q, STD[i]); else post(q, CX, .62, .04, 1.3); return q; }), S = [], ring = K.part('lab', 'scan'); ring.rotation.z = PI / 2; g.add(ring); const bar = K.mesh(block(.62, .018, .085, 9, 48, 20), K.material('white'), [CX, .155, .62]); g.add(bar); for (const x of [-.45, .45]) post(g, CX + x, .14, .62, .8); const L = [0, 1, 2].map(i => { const q = new T.Group(), m = own(s, 'bulbm'), x = CX + (i - 1) * .40; q.add(K.part('lab', 'lamp'), K.part('lab', 'bulb', { bulbm: m })); q.position.set(x, .172, .62); q.scale.setScalar(1.1); g.add(q); return { m, x }; }), COL = [new T.Color(0xd9e0e6), new T.Color(0x22b455), new T.Color(0xe02430), new T.Color(0xffb400)], D = 1.9;
    const r = base({ g, D, at: { one: no, pal: no, sp: no, vein: no, l0: [L[0].x + X, .27, .62], l1: [L[1].x + X, .27, .62], l2: [L[2].x + X, .27, .62] }, known: {}, own: { seq: () => r.P.q === 3 ? [0, 1, 2] : [r.P.q], end: () => T0 + D * r.seq().length + .3, draw(t) { r.t = t; const k = r.P.k, u = max(0, t - T0), Z = r.seq(), n = floor(u / D), now = u > 0 && n < Z.length ? Z[n] : -1, f = u / D - n; if (!S[k]) S[k] = SAMP[k](s, O[k]); O.forEach((q, i) => { q.visible = i === k; }); const kn = r.known[k] = r.known[k] || [null, null, null]; Z.forEach((q, i) => { if (u >= D * (i + 1)) kn[q] = LAB.TESTS[k][q]; }); r.now = now; r.kn = kn;
      const sh = now === 1 ? sin(PI * f) : 0; O[k].position.x = sh * .018 * sin(t * 26); const loose = !LAB.TESTS[k][1]; S[k].draw(t, loose ? r.away = max(sh, 0) : 0); ring.visible = now === 0 || now === 2; const a = now === 2 ? 1 - f : f; ring.position.set(CX + lerp(-.80, .80, smooth(a)), STD[k] >= 0 ? .74 : .66, .04); ring.scale.set(STD[k] >= 0 ? 1 : 1.35, 1, STD[k] >= 0 ? 1 : 1.35); L.forEach((l, i) => { const v = kn[i], c = i === now ? COL[3] : v === null ? COL[0] : v ? COL[1] : COL[2]; l.m.color.copy(c).multiplyScalar(v === null && i !== now ? 1 : .55); l.m.emissive.copy(c).multiplyScalar(i === now ? .5 + .4 * sin(t * 12) : v === null ? 0 : .5); }); const q = S[k]; r.at.one = q.one; r.at.pal = q.pal || no; r.at.sp = q.sp || no; r.at.vein = q.vein || no; } } }); return r;
  };

  /* ---------- hanging muscle that lifts a load ---------- */
  const F1F = .5e-3, G = 9.81, LOAD = LAB.LOAD = { rice: ['Grain of rice', .000025], grape: ['Grape', .004], apple: ['Apple', .18], dumb: ['Dumbbell', 2] }; LAB.musc = P => { const F = F1F * P.n, W = LOAD[P.w][1] * G; return { F, W, need: ceil(W / F1F), lifts: F > W }; };
  R.strong = (s, X) => {
    const g = group(s, X), H = new T.Group(); H.position.x = CX; g.add(H); H.add(K.part('load', 'gantry'), K.part('load', 'table')); s.contact('load', 0, 0, 0, H); const NS = 100, NV = 26, NA = 9, YT = 1.235, L0 = .535, m = own(s, 'strand'), geo = new T.BufferGeometry(), nv = NS * NV * (NA + 1), pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), ao = new Float32Array(nv), ix = []; for (let q = 0; q < NS; q++) for (let i = 0; i < NV - 1; i++) for (let j = 0; j < NA; j++) { const a = (q * NV + i) * (NA + 1) + j, b = a + NA + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } geo.setIndex(ix); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('ao', new T.BufferAttribute(ao, 1)); const me = new T.Mesh(geo, m); me.castShadow = me.receiveShadow = true; me.frustumCulled = false; H.add(me);
    const tp = [[1, 0], [.94, .16], [.62, .40], [.34, .62], [.24, .86], [.24, 1]].map(p => new T.Vector2(...p)), tg = lit(new T.LatheGeometry(new T.SplineCurve(tp).getPoints(26), 40)), tdm = own(s, 'tendon'); tdm.side = T.DoubleSide; const ta = new T.Mesh(tg, tdm), tb = new T.Mesh(tg, tdm); [ta, tb].forEach(q => { q.castShadow = true; H.add(q); }); const pan = new T.Group(), LD = {}; pan.add(K.part('load', 'pan')); for (const k in LOAD) { LD[k] = K.part('load', k); pan.add(LD[k]); } LD.rice.scale.setScalar(1.5); const hook = K.part('load', 'hook'); H.add(pan, hook);
    let key = ''; const shape = (N, L) => { const k = N + '|' + L.toFixed(4); if (k === key) return; key = k; const n = min(N, NS), w = 1 / sqrt(L), r0 = n < 11 ? .015 : .0092 + .0012 * max(0, Math.log10(N) - 2), RB = n === 1 ? 0 : sqrt(n / .80) * r0, rt = n === 1 ? r0 * .8 : max(.026, RB * .26), len = L0 * L; geo.setDrawRange(0, n * (NV - 1) * NA * 6); let v = 0; for (let q = 0; q < n; q++) { const rr = n === 1 ? 0 : RB * .95 * sqrt((q + .5) / n), an = q * 2.399963, cx = rr * cos(an), cz = rr * sin(an), out = n === 1 ? 1 : rr / RB; for (let i = 0; i < NV; i++) { const u = i / (NV - 1), b = pow(max(0, sin(PI * lerp(.04, .96, u))), .95), f = n === 1 ? lerp(.8, 1, b) : lerp(rt / max(RB, .001), 1, b), fw = lerp(f, f * w, b), y = YT - u * len; for (let j = 0; j <= NA; j++) { const a = an + j / NA * TAU, c = cos(a), z = sin(a), rs = r0 * fw * 1.08; pos[v * 3] = cx * fw + rs * c; pos[v * 3 + 1] = y; pos[v * 3 + 2] = cz * fw + rs * z; nor[v * 3] = c; nor[v * 3 + 1] = 0; nor[v * 3 + 2] = z; ao[v] = n === 1 ? 1 : clamp(.30 + .55 * out * out * (.5 + .5 * cos(a - an)) + .25 * out, .2, 1); v++; } } } ['position', 'normal', 'ao'].forEach(q => { geo.attributes[q].needsUpdate = true; }); const te = n === 1 ? .016 : lerp(rt, RB, pow(sin(PI * .04), .95)) * 1.04; ta.scale.set(te, 1.335 - YT, te); ta.position.y = YT - .004; tb.scale.set(te, -.088, te); tb.position.y = YT - len + .004; r.R = RB * w; };
    const r = base({ g, at: { m: no, load: no, top: [X + CX, 1.30, .05] }, own: { end: () => T0 + 7, draw(t) { r.t = t; const u = max(0, t - T0), q = LAB.musc(r.P), a = 1 - exp(-u / .15), rel = q.W / q.F; r.q = q; r.act = q.lifts ? min(q.F * a, q.W) : q.F * a; let up = 0; if (q.lifts) { const t1 = -.15 * Math.log(1 - min(.999, rel)), v = 1.0 * (1 - rel) / (1 + rel / .25); up = .22 * (1 - exp(-max(0, u - t1) * v / .22 * 1.15)); if (up > .2195) up = .22; } r.up = up; const L = 1 - up, tr = q.lifts ? 0 : .0012 * sin(t * 45) * a; for (const k in LD) LD[k].visible = k === r.P.w; shape(r.P.n, L); const yb = YT - L0 * L - .087; hook.position.set(tr, yb, 0); pan.position.set(tr, yb - .375, 0); r.at.m = [X + CX + (r.R || 0) + .24, YT - L0 * L * .5, .05]; r.at.load = [X + CX + .10, yb - .33, .10]; r.at.table = [X + CX + .17, .22, .05]; } } }); return r;
  };

  /* ---------- a sheet of joined cells ---------- */
  const hexGeo = (rad, h) => { const g = new T.SphereGeometry(1, 60, 26), A = g.attributes.position; lit(g); for (let i = 0; i < A.count; i++) { const x = A.getX(i), y = A.getY(i), z = A.getZ(i), rh = hypot(x, z), l = pow(pow(rh, 7) + pow(abs(y), 7), -1 / 7), a = Math.atan2(z, x), b = ((a % (PI / 3)) + PI / 3) % (PI / 3) - PI / 6, hx = min(1 / cos(b), 1.10); A.setXYZ(i, rh * l * hx * rad * cos(a), y * l * h * (1 - .18 * pow(rh * l, 4)), rh * l * hx * rad * sin(a)); } g.computeVertexNormals(); return g; };
  const PT = .160, UM = 30, NC = 7, NZ = 4; LAB.gap = P => { const S = P.s / 100; return P.j === 'all' ? 0 : P.j === 'none' ? 2 + UM * S : UM * NC * S / 2; };
  R.joined = (s, X) => {
    const g = group(s, X), H = new T.Group(), Y = .82; H.position.set(CX, 0, .04); g.add(H); const bm = own(s, 'scyto'); bm.color.setHex(0xe8846e); const N = NC * NZ, C = [], body = many(s, H, hexGeo(PT / 2 * .985, .046).rotateY(PI / 6), bm, N, true), nu = many(s, H, sph(1, 22, 16), K.material('nucleus'), N); body.o.receiveShadow = true; for (let j = 0; j < NZ; j++) for (let i = 0; i < NC; i++) { const x = (i - (NC - 1) / 2 + (j % 2 ? .25 : -.25)) * PT, z = (j - (NZ - 1) / 2) * PT * .866; C.push({ i, j, x, z, g: i < 2 + (j % 2 ? 0 : 1) ? 0 : i < 4 + (j % 2 ? 0 : 1) ? 1 : 2 }); }
    const E = []; C.forEach((a, p) => C.forEach((b, q) => { if (q > p && hypot(a.x - b.x, a.z - b.z) < PT * 1.05) E.push([a, b]); })); const jo = many(s, H, sph(1, 14, 10), K.material('jointm'), E.length * 2); const cl = [-1, 1].map(k => { const q = K.part('lab', 'clamp'); H.add(q); const p = post(H, 0, Y - .04, 0, 1); return { k, q, p }; });
    const im = own(s, 'scyto'); im.color.setHex(0xc9553f); const inn = new T.Mesh(block(.60, .055, .30, 9, 72, 30), im); inn.position.y = .33; inn.castShadow = inn.receiveShadow = true; H.add(inn); for (const [m, z, k] of [['artery', .10, 1], ['vein', -.08, -1]]) { const c = new T.CatmullRomCurve3([[-.58, .372, z], [-.3, .380, z + .05 * k], [0, .380, z - .03 * k], [.3, .380, z + .04 * k], [.58, .372, z]].map(p => new T.Vector3(...p))); H.add(K.mesh(lit(new T.TubeGeometry(c, 60, .020, 14)), K.material(m))); } for (const x of [-.4, .4]) post(H, x, .28, 0, 1);
    const NG = 26, gm = copies(s, H, 'lab', 'germ', NG), rnd = K.rng(21), P0 = Array.from({ length: NG }, () => ({ x: (rnd() - .5) * .86, z: (rnd() - .5) * .38, a: rnd() * TAU, d: rnd() * 2.2, w: rnd() }));
    const r = base({ g, NG, at: { cell: no, joint: no, gap: no, germ: [X + CX - .25, 1.36, .05], body: [X + CX + .36, .37, .34], hit: no }, own: { init() { r.pass = 0; }, end: () => T0 + 9, draw(t) { r.t = t; const u = max(0, t - T0), j = r.P.j, S = r.P.s / 100 * smooth(u / 1.4), um = LAB.gap({ j, s: r.P.s * smooth(u / 1.4) }), gp = um / UM * PT, W = NC * PT; r.um = um; const px = c => j === 'all' ? c.x * (1 + S) : j === 'none' ? c.x * (1 + S + 2 / UM) : c.x + (c.g - 1) * gp, kx = j === 'all' ? 1 + S : 1, ky = 1 / kx; C.forEach((c, i) => { M.makeScale(kx, ky, 1); const x = c.X = px(c), dy = j === 'none' ? .006 * sin(t * 1.3 + i * 2) : 0; M.setPosition(x, Y + dy, c.z); body.set(i, M); M.makeScale(.030 * kx, .016 * ky, .026); M.setPosition(x, Y + dy + .040 * ky, c.z); nu.set(i, M); }); body.done(); nu.done();
      E.forEach(([a, b], i) => { const on = j === 'all' || j === 'some' && a.g === b.g; for (let k = 0; k < 2; k++) { if (!on) { jo.set(i * 2 + k); continue; } const an = Math.atan2(b.z - a.z, b.X - a.X), n = (k - .5) * .040; M.compose(V1.set((a.X + b.X) / 2 - sin(an) * n, Y + .036 * ky, (a.z + b.z) / 2 + cos(an) * n), Q.setFromAxisAngle(V2.set(0, 1, 0), -an), new T.Vector3(.017, .0095, .0085)); jo.set(i * 2 + k, M); } }); jo.done(); const ex = W * S / 2 + (j === 'none' ? .035 : 0) + W / 2 + .045; cl.forEach(({ k, q, p }) => { q.position.set(k * ex, Y, 0); p.forEach(o => { o.position.x = k * ex; }); });
      /* germs sink slowly, creep over the sheet and slip through gaps that are wider than they are */
      const seams = []; if (um > 1) for (let q = 0; q < NZ; q++) { const row = C.filter(c => c.j === q); for (let i = 0; i < NC - 1; i++) if (j === 'none' || row[i].g !== row[i + 1].g) seams.push([(row[i].X + row[i + 1].X) / 2, row[i].z]); } const top = Y + .048 * ky + .020; let n = 0; P0.forEach((p, i) => { const x0 = p.x * (1 + S * .8), t1 = 1.0 + p.d, y0 = 1.34 + .05 * p.w, vs = .28, tl = t1 + (y0 - top) / vs, b = .012 * sin(t * 2 + p.a * 3); if (u < tl) { const y = min(y0, y0 - (u - t1) * vs); gm.set(i, mat(x0 + b, y, p.z + b * .7, .4 * sin(t + p.a), p.a + t * .2, .3 * sin(t * 1.3 + p.a), 1)); return; } let sm = null, d = 9; for (const q of seams) { const e = hypot(q[0] - x0, q[1] - p.z); if (e < d) { d = e; sm = q; } } const td = d / .085, w = u - tl; if (!sm) { const c = .018; gm.set(i, mat(x0 + c * sin(w * .9 + p.a), top, p.z + c * cos(w * .7 + p.a) - c * cos(p.a), 0, p.a + .4 * sin(w), 0, 1)); return; } const f = min(1, w / td), x = lerp(x0, sm[0], f), z = lerp(p.z, sm[1], f); if (f < 1) { gm.set(i, mat(x, top, z, 0, p.a, 0, 1)); return; } const v = w - td, y = max(.405, top - v * .24), tip = smooth(v / .25) * (1 - smooth((v - 1.4) / .3)); if (y < Y - .06) n++; const sl = max(0, v - (top - .405) / .24); gm.set(i, mat(x + .03 * min(1, sl) * cos(p.a * 5), y, z + .03 * min(1, sl) * sin(p.a * 3), 0, lerp(p.a, PI / 2, tip), tip * PI / 2, 1)); }); gm.done(); r.pass = n;
      const c = C[NC + 1], sm = seams.find(q => abs(q[0]) < .35 && q[1] > .15) || seams[0]; r.at.cell = [X + CX + C[NC * 3 + 1].X, Y + .05, .04 + C[NC * 3 + 1].z]; r.at.joint = j === 'none' ? no : [X + CX + (C[NC * 3 + 5].X + C[NC * 3 + 6].X) / 2, Y + .04, .04 + C[NC * 3].z]; r.at.gap = sm && um > 1 ? [X + CX + sm[0], Y + .02, .04 + sm[1]] : no; } } }); return r;
  };

  /* ---------- heart muscle cells in a dish ---------- */
  const TW = a => a < 0 ? 0 : a < .12 ? smooth(a / .12) : 1 - smooth((a - .12) / .30);
  R.beat = (s, X) => {
    const g = group(s, X), H = new T.Group(), Y = .40; const HS = 1.25; H.position.set(CX, Y, .04); H.scale.setScalar(HS); g.add(H); H.add(K.part('lab', 'dish'), K.part('lab', 'gel')); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + PI / 2; post(g, CX + .56 * cos(a), Y, .04 + .56 * sin(a), .9); } const rnd = K.rng(17), C = [], SC = .62; for (let q = -5; q <= 5; q++) for (let i = -3; i <= 3; i++) { const x = (i + (abs(q) % 2) * .5) * .213, z = q * .077; if (hypot(x, z) < .37) C.push({ q, i, x, z, rate: 38 + 34 * rnd(), j: [rnd() - .5, rnd() - .5, rnd() - .5], ph: rnd() }); } const N = C.length; C[floor(N * .30)].rate = 75; const cc = copies(s, H, 'heartc', 'cell', N), cn = copies(s, H, 'heartc', 'nuc', N); cc.L.forEach(q => { q.o.castShadow = q.o.receiveShadow = true; });
    const E = []; C.forEach((a, p) => C.forEach((b, q) => { if (q > p && (a.q === b.q && abs(a.x - b.x) < .22 || abs(a.q - b.q) === 1 && abs(a.x - b.x) < .12)) E.push([p, q, rnd()]); })); const ge = many(s, H, sph(1, 14, 10), K.material('jointm'), E.length), sm = new T.MeshBasicMaterial({ color: 0xffd23c, transparent: true, opacity: .85, toneMapped: false }), sg = many(s, H, sph(.030, 16, 12), sm, N); s.own.push(sm);
    const nd = new T.Group(); nd.add(K.mesh(lit(new T.CylinderGeometry(.006, .0012, .34, 14).translate(0, .17, 0)), K.material('steel')), K.mesh(lit(new T.CylinderGeometry(.018, .018, .16, 20).translate(0, .42, 0)), K.material('white'))); nd.rotation.z = .35; H.add(nd); const DT = .01; let last = 0, sp = 1; const PK = C.reduce((b, c, i) => c.x < C[b].x ? i : b, 0), linkOn = e => r.P.j === 'all' || r.P.j === 'few' && e[2] < .17;
    const r = base({ g, N, at: { one: no, joint: no, needle: no }, own: { init() { last = 0; r.time = 0; r.trace = []; r.fires = C.map(() => []); r.mean = 0; C.forEach(c => { c.p = c.ph; c.f = -9; c.due = 9e9; }); r.nb = C.map(() => []); E.forEach(e => { if (linkOn(e)) { r.nb[e[0]].push(e[1]); r.nb[e[1]].push(e[0]); } }); r.poke = -9; r.adj = 0; }, end: () => T0 + 14, tap() { r.poke = r.time; C[PK].due = r.time + .25; }, sim(to) { while (r.time < to - 1e-6) { r.time += DT; const t = r.time; const go = []; C.forEach((c, i) => { c.p += c.rate / 60 * DT; if (c.p >= 1 || t >= c.due && t - c.f > .36) go.push(i); if (t >= c.due) c.due = 9e9; }); go.forEach(i => { C[i].p = 0; C[i].f = t; C[i].due = 9e9; r.fires[i].push(t); r.nb[i].forEach(k => { if (t - C[k].f > .36) C[k].due = min(C[k].due, t + .03); }); }); let m = 0; C.forEach(c => { c.c = TW(t - c.f); m += c.c; }); r.mean = m / N; if (round(t / DT) % 8 === 0) r.trace.push(round(100 * r.mean)); } },
      stats() { const t = r.time, w = r.trace.slice(-22), pk = w.length ? max(...w) : 0, rt = r.fires.map(f => f.length > 1 ? 60 / ((f[f.length - 1] - f[max(0, f.length - 3)]) / min(2, f.length - 1)) : 0).filter(x => x > 0); return { peak: pk, lo: rt.length ? min(...rt) : 0, hi: rt.length ? max(...rt) : 0, ok: t > 3.4 && rt.length > N * .9 }; },
      draw(t) { r.t = t; const u = max(0, t - T0); if (u > r.time) r.sim(u); const to = r.P.j === 'none' ? 1.33 : r.P.j === 'few' ? 1.06 : 1; sp = r.adj++ === 0 && !r.seen ? to : lerp(sp, to, t < .1 ? 1 : .12); r.seen = true; const lo = clamp((sp - 1.06) / .27, 0, 1), sq = lo > .1 ? 1 : 1 - .09 * r.mean, kk = lerp(1, .92, lo); C.forEach((c, i) => { const k = c.c || 0, x = c.X = (c.x * sp + c.j[0] * .04 * lo) * sq, z = c.Zz = (c.z * sp + c.j[1] * .02 * lo) * sq, a = c.j[2] * .9 * lo, m = mat(x, .044 + .040 * SC, z, -PI / 2, 0, a, SC * (1 - .15 * k), SC * kk * (1 + .08 * k), SC * (1 + .10 * k)); cc.set(i, m); cn.set(i, m); const f = r.time - c.f, l = f >= 0 && f < .22 ? sin(PI * min(1, f / .22 + .15)) : 0; sg.put(i, x + .03, .044 + .070 * SC, z, max(0, l)); }); cc.done(); cn.done(); sg.done(); E.forEach((e, i) => { const a = C[e[0]], b = C[e[1]]; if (!linkOn(e) || lo > .2) { ge.set(i); return; } const same = a.q === b.q; M.makeScale(same ? .007 : .014, .012, same ? .018 : .007); M.setPosition((a.X + b.X) / 2, .078, (a.Zz + b.Zz) / 2 + (same ? 0 : .010)); ge.set(i, M); }); ge.done();
        const p = C[PK], v = r.time - r.poke, dn = r.poke < 0 ? 0 : smooth(v / .22) * (1 - smooth((v - .45) / .4)); nd.position.set(p.X - .02, lerp(.34, .090, dn), p.Zz); nd.visible = r.poke >= 0 && v < .95; r.at.needle = nd.visible ? [X + CX + (p.X - .1) * HS, Y + lerp(.60, .36, dn) * HS, .04 + p.Zz * HS] : no; const o = C[floor(N * .72)]; r.at.one = [X + CX + o.X * HS, Y + .09 * HS, .04 + o.Zz * HS]; const w = E.find(e => linkOn(e) && C[e[0]].q === C[e[1]].q && C[e[0]].z > .05 && C[e[0]].x > .02); r.at.joint = w && lo < .2 ? [X + CX + (C[w[0]].X + C[w[1]].X) / 2 * HS, Y + .085 * HS, .04 + C[w[0]].Zz * HS] : no; } } }); return r;
  };
})();
/* ===== tabs ===== */
(function () {
  const LAB = window.LAB, F = LAB.fmt, vec = f => v => v.set(...f()), T0 = LAB.T0, C = LAB.C, { min, max, round, floor } = Math, OK = '#7fe0a0', D = [1.20, -.98, -.36], no = [0, -9, 0];
  const manual = () => LAB.app.mode === 'manual', opt = (v, label) => ({ v, label }), wipe = o => { for (const k in o) delete o[k]; }, last = (got, n, none) => { const q = Object.values(got).slice(-n); return q.length ? q : [none]; }, eq = s => s.done ? 'equation rest' : 'equation';

  /* ---------- 1 ---------- */
  const TI = [
    ['Onion skin', 'plant', 'long boxes, one layer', 'their walls are glued', 'covers and protects', 'All cells look like long boxes. They fit together without gaps, like bricks in a wall.', 'One onion skin cell', ''],
    ['Leaf food layer', 'plant', 'tall columns, green', 'their walls are glued', 'makes food with light', 'All cells are tall and full of green chloroplasts. Side by side they catch a lot of light.', 'One leaf cell', ''],
    ['Water pipes', 'plant', 'empty tubes, thick wall', 'joined end to end', 'carry water upwards', 'These cells died and lost their content. Only strong tubes are left. Joined end to end they form long pipes.', 'One pipe cell', 'Water goes up'],
    ['Cheek lining', 'animal', 'tall below, flat on top', 'small joints', 'protects the mouth', 'New cells form at the bottom, move up and become flat. Many layers protect the softer parts below.', 'One lining cell', ''],
    ['Leg muscle', 'animal', 'long fibres with stripes', 'thin sheets of fibres', 'pulls and moves us', 'All fibres lie side by side in the same direction, so they pull together.', 'One muscle fibre', ''],
    ['Blood', 'animal', 'discs, balls and bits', 'they float in one liquid', 'carries and defends', 'The cells do not touch, and they are of several kinds. But they have one origin, share one liquid and work as a team.', 'Red blood cell', 'White blood cell']];
  LAB.tabs.push({
    nav: 'Meet the tissues', title: 'What do you get when cells team up?', startLabel: 'Take it apart', again: 'Take it apart again', hold: 1.0,
    explain: 'A tissue is a group of cells that work together to do a job. The cells are often alike. Choose a tissue, pull its cells apart and put them together again.',
    params: [{ key: 'k', type: 'choice', label: 'Tissue', def: 0, options: TI.map((q, i) => opt(i, q[0])) }, { key: 'e', type: 'range', label: 'Pull the cells apart', min: 0, max: 100, step: 5, fmt: v => v === 0 ? 'together' : v + ' %', def: 0 }],
    reads: [{ k: 's', label: 'Its cells', c: 'cyan' }, { k: 'h', label: 'What keeps them together', c: 'net' }, { k: 'j', label: 'Shared job', c: 'teal' }, { k: 'o', label: 'Found in', c: 'amber' }],
    steps: ['Choose a tissue and turn it around. Can you see single cells?', 'Pull the cells apart with the slider. Compare them: are they alike?', 'Find out what keeps the cells together in each tissue.', 'One tissue is a liquid. Which one? Why is it still a tissue?', 'Predict: could one single cell do the job of the whole tissue?'],
    remember: ['A tissue is a group of cells that work together to do a certain job.', 'The cells of a tissue are usually alike and have the same origin.', 'Plants and animals both have tissues.'],
    auto: TI.map((q, i) => ({ set: { k: i, e: 0 }, say: `${q[0]}: ${q[2]}.` })),
    note: 'Every tissue has its own scale, and only a small piece is shown. A real cell is far too small to see with the bare eye; a leg muscle fibre is as thin as a hair but can be many centimetres long. Colours help to see the parts. Real tissues do not come apart this easily. Blood is shown with fewer cells than in life.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.meet(s, 0), mon = s.display(...D), q = () => TI[s.P.k];
      Object.assign(s, { cam: { target: [.08, .70, 0], dir: [.03, .26, 1], w: 3.0, h: 1.62, wNarrow: 2.0, tNarrow: [-.12, .70, 0] }, manual() { s.P.e = 0; s.reset(); }, targets: () => [r.g], onParam(k) { if (k === 'e') { r.man = true; return ''; } return 'play'; },
        sync() { r.draw(s.t); LAB.board(mon, 'k' + s.P.k, { title: q()[0], rows: [['Cells', q()[2], C.K], ['Held by', q()[3], C.E], ['Job', q()[4], C.P]], foot: 'many cells, one job', big: 32, px: 38 }); },
        read: () => ({ r: { s: q()[2], h: q()[3], j: q()[4], o: q()[1] + 's' }, verdict: [eq(s), q()[0] + ': ' + q()[4], q()[5]] }),
        labels: [{ cls: 'gold', pr: 9, text: () => r.e > .5 || s.P.k === 4 ? q()[6] : '', at: vec(() => r.at.one), lift: 20 }, { cls: 'teal', pr: 8, text: () => r.e < .15 && s.P.k !== 4 ? 'Tissue: ' + q()[0].toLowerCase() : '', at: vec(() => r.at.all), lift: 18 }, { cls: 'cyan', pr: 7, text: () => q()[7], at: vec(() => r.at.x1), lift: 14 }, { cls: 'net', pr: 6, text: () => s.P.k === 5 ? 'Platelets' : '', at: vec(() => r.at.x2), lift: 14 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 2 ---------- */
  const SA = [['Onion skin', true], ['Pond drop', false], ['Mixed cells', false], ['Piece of leaf', false], ['Blood', true]], TE = ['Same family', 'Stay together', 'One shared job'];
  const WHY = [['All cells look alike.', 'The walls are glued. Shaking does not move the cells apart.', 'All of them cover and protect the onion.'], ['All five are the same kind: Amoeba.', 'They drift apart. Nothing joins them.', 'Each one feeds, moves and lives on its own.'], ['Plant cells, muscle, blood and cheek cells: many families.', 'They lie loose in the dish.', 'They have no common job here.'], ['Columns, round cells, pipes and skin: several families.', 'All parts are firmly joined.', 'Together they make food for the plant.'], ['Several kinds, but all come from the same mother cells in the bone marrow.', 'They float, but stay in one common liquid.', 'Together they carry and defend.']];
  const FIN = ['It is a tissue: alike, joined and with one shared job.', 'Not a tissue. Each Amoeba is a complete living thing and needs no team.', 'Not a tissue. Cells that lie side by side are not yet a team.', 'It is more than a tissue. Several tissues work together here, and that is called an organ.', 'It is a tissue, although it is liquid. One origin, one liquid, one team.'];
  const mk = v => v === null ? 'not tested' : v ? 'yes' : 'no', right = new Set();
  LAB.tabs.push({
    nav: 'Is it a tissue?', title: 'Which of these is a tissue?', startLabel: 'Run the test', again: 'Test again', hold: 2.0, pips: 5, table: true, tableTitle: 'Your decisions',
    explain: 'Not every group of cells is a tissue. Test five samples in the scanner. Then decide.',
    params: [{ key: 'k', type: 'choice', label: 'Sample', def: 0, options: SA.map((q, i) => opt(i, q[0])) }, { key: 'q', type: 'choice', label: 'Test', def: 3, options: [opt(0, '1 Same family?'), opt(1, '2 Stay together?'), opt(2, '3 One shared job?'), opt(3, 'All three')] }, { key: 'dec', type: 'pad', label: 'Your decision', options: [opt(true, 'One tissue'), opt(false, 'Not one tissue')] }],
    reads: [{ k: 'a', label: '1 Same family', c: 'cyan' }, { k: 'b', label: '2 Stay together', c: 'net' }, { k: 'c', label: '3 One shared job', c: 'teal' }, { k: 'd', label: 'Your decision', c: 'amber' }],
    steps: ['Look at a sample first. What do you expect?', 'Run the three tests and watch the lamps.', 'Decide: one tissue or not? Do this for all five samples.', 'The cells in the pond drop are all alike. Why is that not enough?', 'The piece of leaf passes two tests. What makes it special?'],
    remember: ['Alike is not enough. The cells must also belong together and share a job.', 'An Amoeba does every job itself. In a tissue the cells share the work of a larger body.', 'Several tissues that work together form an organ, for example a leaf.'],
    auto: SA.map((q, i) => ({ set: { k: i, q: 3 }, say: `${q[0]}: ${['three times yes', 'alike, but each lives alone', 'three times no', 'several tissues in one piece', 'different cells, one team'][i]}.` })),
    note: 'The scanner is an invented machine; in a real laboratory you would use a microscope. “Same family” means that the cells look alike or come from the same mother cells. The samples have different scales. In the leaf, the skin, the green columns, the round cells and the vein are different tissues.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.test(s, 0), mon = s.display(...D), got = {}, i = () => s.P.k, kn = () => r.kn || [null, null, null], all = () => kn().every(v => v !== null), dec = () => s.dec && s.dec.k === i() ? s.dec.v : null, good = () => dec() === SA[i()][1];
      Object.assign(s, { cam: { target: [.08, .66, .08], dir: [.04, .34, 1], w: 3.0, h: 1.74, wNarrow: 2.0, tNarrow: [-.12, .62, .1] }, passed: () => right, clear() { wipe(got); right.clear(); r.known = {}; s.dec = null; }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: k => { if (k === 'k') { s.dec = null; s.P.q = 3; s.reset(); return ''; } return 'play'; },
        action(k, v) { s.dec = { k: i(), v }; got['k' + i()] = [SA[i()][0], v ? 'one tissue' : 'not one', good() ? 'right' : 'look again']; if (good()) right.add(i() + 1); else right.delete(i() + 1); return ''; },
        sync() { if (LAB.app.mode === 'auto' && s.t < .05) r.known = {}; r.draw(s.t); const k = kn(); LAB.board(mon, [i(), k, dec(), r.now].join('|'), { title: 'Sample: ' + SA[i()][0], rows: TE.map((q, n) => [(n + 1) + ' ' + q, r.now === n ? 'testing' : k[n] === null ? '–' : k[n] ? 'YES' : 'NO', r.now === n ? C.E : k[n] === null ? C.M : k[n] ? OK : C.H]), foot: all() ? LAB.app.mode === 'auto' ? (SA[i()][1] ? 'ONE TISSUE' : i() === 3 ? 'SEVERAL TISSUES' : 'NOT A TISSUE') : dec() === null ? 'What do you decide?' : good() ? 'RIGHT' : 'LOOK AGAIN' : 'scanner', px: 40 }); },
        read() { const k = kn(), au = LAB.app.mode === 'auto', n = r.now >= 0 ? r.now : -1; return { r: { a: mk(k[0]), b: mk(k[1]), c: mk(k[2]), d: dec() === null ? 'open' : dec() ? 'one tissue' : 'not one tissue' }, table: { head: ['Sample', { t: 'You said', c: 'amber' }, { t: 'Result', c: 'teal' }], rows: last(got, 5, ['–', '–', '–']) },
          verdict: dec() !== null ? good() ? ['equation rest', 'Right', FIN[i()]] : ['equation', 'Look again', i() === 3 ? 'Look at the lamp of test 1. How many kinds of cells work here?' : 'Compare your answer with the lamps. Do the cells belong together and share a job?'] : n >= 0 ? ['equation', `Test ${n + 1}: ${TE[n]}?`, ['The scanner compares the cells.', 'The sample is shaken gently.', 'The scanner looks for a common task.'][n]] : au && all() ? ['equation rest', SA[i()][0], FIN[i()]] : all() ? ['equation rest', 'All tests done', WHY[i()].join(' ')] : k.some(v => v !== null) ? ['equation', SA[i()][0], WHY[i()].filter((_, m) => k[m] !== null).join(' ')] : ['equation', SA[i()][0] + ': what do you expect?', 'Run the tests, then decide.'] }; },
        labels: [0, 1, 2].map(n => ({ cls: ['cyan', 'gold', 'teal'][n], pr: 7, text: () => TE[n] + (kn()[n] === null ? '' : kn()[n] ? ': yes' : ': no'), at: vec(() => r.at['l' + n]), lift: 8 })).concat([{ cls: 'amber', pr: 9, text: () => ['Onion skin cells', 'Amoeba', 'Mixed cells', '', 'Blood cells'][i()], at: vec(() => r.at.one), lift: 26 }, { cls: 'net', pr: 8, text: () => i() === 3 ? 'Leaf skin' : '', at: vec(() => r.at.one), lift: 14 }, { cls: 'teal', pr: 8, text: () => i() === 3 ? 'Green columns' : '', at: vec(() => r.at.pal), lift: 6 }, { cls: 'cyan', pr: 6, text: () => i() === 3 ? 'Round cells' : '', at: vec(() => r.at.sp), lift: 6 }, { cls: 'amber', pr: 7, text: () => i() === 3 ? 'Vein' : '', at: vec(() => r.at.vein), lift: 6 }]) });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  const big = n => n >= 10000 ? (n / 1000) + ' 000' : n >= 1000 ? floor(n / 1000) + ' ' + String(n % 1000).padStart(3, '0') : String(n), nw = f => f >= 1 ? F(f, 1) + ' N' : f >= .01 ? F(f * 1000, 0) + ' mN' : F(f * 1000, 2) + ' mN', wt = w => LAB.LOAD[w][1] >= 1 ? LAB.LOAD[w][1] + ' kg' : +(LAB.LOAD[w][1] * 1000).toFixed(3) + ' g', of = s => LAB.musc(s.P);
  LAB.tabs.push({
    nav: 'Stronger together', title: 'Why does a muscle need so many cells?', startLabel: 'Pull', again: 'Pull again', hold: 1.4, table: true, tableTitle: 'Your measurements',
    explain: 'One muscle fibre is one long cell. It can pull, but only a little. Hang a load on the muscle and choose how many fibres pull side by side.',
    params: [{ key: 'n', type: 'choice', label: 'Number of fibres', def: 1, options: [1, 10, 100, 1000, 10000, 100000].map(n => opt(n, big(n))) }, { key: 'w', type: 'choice', label: 'Load', def: 'rice', options: Object.keys(LAB.LOAD).map(k => opt(k, LAB.LOAD[k][0])) }],
    reads: [{ k: 'f', label: 'Largest pull of the muscle', c: 'amber' }, { k: 'w', label: 'Weight of the load', c: 'cyan' }, { k: 'p', label: 'Pull right now', c: 'net' }, { k: 'r', label: 'Result', c: 'teal' }],
    steps: ['Let one fibre pull the grain of rice. Does it move?', 'Give the same fibre a grape. What happens?', 'Find the smallest muscle that lifts each load.', 'Use ten times more fibres. How does the largest pull change?', 'Why would one giant cell be a bad idea? Think of how food and oxygen reach its middle.'],
    remember: ['Fibres side by side add their pulls: ten times more fibres, ten times more pull.', 'A load rises only if the pull is larger than its weight.', 'Alike cells that work together can do what no single cell can do. That is the idea of a tissue.'],
    auto: [{ set: { n: 1, w: 'rice' }, say: 'One single fibre can lift a grain of rice.' }, { set: { n: 1, w: 'grape' }, say: 'A grape is too heavy for one fibre.' }, { set: { n: 100, w: 'grape' }, say: 'One hundred fibres together lift the grape.' }, { set: { n: 1000, w: 'apple' }, say: 'One thousand fibres pull, but the apple stays.' }, { set: { n: 100000, w: 'dumb' }, say: 'One hundred thousand fibres lift 2 kilograms.' }],
    note: 'Calculated with 0.5 thousandths of a newton for each fibre, a value measured on human fibres. Fibres differ, and strong ones pull almost twice as much. Up to 100, every fibre is drawn; above that, 100 drawn fibres stand for all. Fibres and loads have different scales. The pan and hook count as weightless. In the body, bones work as levers, so muscles must pull with more force than this.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.strong(s, 0), mon = s.display(1.24, -.98, -.36), got = {}, res = q => q.lifts ? r.up > .015 ? 'it rises' : 'starting' : 'too heavy', now = () => s.t > T0 ? r.act || 0 : 0;
      Object.assign(s, { cam: { target: [.08, .72, 0], dir: [.05, .19, 1], w: 2.9, h: 1.78, wNarrow: 1.9, tNarrow: [-.14, .76, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) { const k = s.P.n + s.P.w; delete got[k]; got[k] = [big(s.P.n), LAB.LOAD[s.P.w][0], of(s).lifts ? 'lifted' : 'too heavy']; } },
        sync() { r.draw(s.t); const q = of(s); LAB.board(mon, [s.P.n, s.P.w, nw(now()), res(q)].join('|'), { title: big(s.P.n) + (s.P.n > 1 ? ' fibres' : ' fibre'), rows: [['Pull right now', nw(now()), C.H], ['Weight', nw(q.W), C.K], ['Load', s.t <= T0 ? 'ready' : res(q).toUpperCase(), s.t <= T0 ? C.M : q.lifts ? OK : C.H]], foot: 'largest pull ' + nw(q.F), px: 40 }); },
        read() { const q = of(s), L = LAB.LOAD[s.P.w]; return { r: { f: nw(q.F), w: `${nw(q.W)} (${wt(s.P.w)})`, p: nw(now()), r: s.t <= T0 ? 'ready' : res(q) }, table: { head: ['Fibres', { t: 'Load', c: 'cyan' }, { t: 'Result', c: 'teal' }], rows: last(got, 6, ['–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'Will it move?', `${big(s.P.n)} × 0.50 mN = ${nw(q.F)}. Compare this with the weight.`] : q.lifts ? [eq(s), `${nw(q.F)} is more than ${nw(q.W)}`, `The load rises. At least ${big(q.need)} ${q.need > 1 ? 'fibres are' : 'fibre is'} needed for it. While it hangs still, the pull equals the weight.`] : [eq(s), `${nw(q.F)} is less than ${nw(q.W)}`, `The fibres pull as hard as they can, but the load stays on the table. It needs about ${big(q.need)} fibres.`] }; },
        labels: [{ cls: 'amber', pr: 9, text: () => s.P.n === 1 ? 'One muscle fibre' : big(s.P.n) + ' fibres', at: vec(() => r.at.m), lift: 0 }, { cls: 'cyan', pr: 8, text: () => LAB.LOAD[s.P.w][0] + ', ' + wt(s.P.w), at: vec(() => r.at.load), lift: -34 }, { cls: 'gold', pr: 5, text: 'Tendon', at: vec(() => r.at.top), lift: 6 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 4 ---------- */
  const JN = { all: 'all joints', some: 'two torn lines', none: 'no joints' }, gp = s => LAB.gap(s.P), um = v => F(v, 1) + ' µm';
  LAB.tabs.push({
    nav: 'Joined cells', title: 'How does a tissue keep germs out?', startLabel: 'Pull and add germs', again: 'Repeat it', hold: 1.6, table: true, tableTitle: 'Your results',
    explain: 'This thin sheet of cells covers the inside of the body. Tiny joints hold the cells together. Pull on the sheet, take joints away and see whether germs get through.',
    params: [{ key: 'j', type: 'choice', label: 'Joints between the cells', def: 'all', options: Object.keys(JN).map(k => opt(k, JN[k][0].toUpperCase() + JN[k].slice(1))) }, { key: 's', type: 'range', label: 'Pull on the sheet', min: 0, max: 20, step: 5, fmt: v => v ? v + ' % longer' : 'no pull', def: 10 }],
    reads: [{ k: 'g', label: 'Widest gap', c: 'amber' }, { k: 'b', label: 'Width of a germ', c: 'teal' }, { k: 'p', label: 'Germs that got in', c: 'net' }, { k: 'c', label: 'Shape of the cells', c: 'cyan' }],
    steps: ['Keep all joints and pull. What happens to the cells?', 'Now choose “No joints” and pull again. Watch the germs.', 'Tear the joints along two lines. How large must the pull be to let germs in?', 'Compare the gap with the width of a germ. Find the rule.', 'You scrape your knee. Which tissue is damaged, and why should you clean the wound?'],
    remember: ['Cells of a covering tissue lie close together and are fastened by joints.', 'When the sheet is pulled, joined cells stretch together and no gap opens.', 'Germs get in where the gap is wider than they are. One cell alone could never close off a body.'],
    auto: [{ set: { j: 'all', s: 10 }, say: 'All joints: the cells stretch together, no germ gets in.' }, { set: { j: 'none', s: 10 }, say: 'No joints: gaps open and the germs slip through.' }, { set: { j: 'some', s: 0 }, say: 'Torn lines, but no pull: the edges still touch.' }, { set: { j: 'some', s: 10 }, say: 'Now pull: the torn lines open wide.' }],
    note: 'Calculated for cells 30 µm wide and germs 1 µm wide (1 µm is a thousandth of a millimetre). The germs are drawn about ten times too large and the joints too large as well. Real joints are far more numerous, and a hard pull can tear them. Real covering tissues often have many layers, and white blood cells wait below.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.joined(s, 0), mon = s.display(...D), got = {}, n = () => r.pass || 0, open = () => gp(s) > 1, sh = () => s.P.j === 'all' && s.P.s ? `${s.P.s} % longer, thinner` : 'not stretched';
      Object.assign(s, { cam: { target: [.08, .80, 0], dir: [.05, .36, 1], w: 3.0, h: 1.66, wNarrow: 2.0, tNarrow: [-.13, .78, 0] }, clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) { const k = s.P.j + s.P.s; delete got[k]; got[k] = [JN[s.P.j], s.P.s + ' %', um(gp(s)), n() + ' of ' + r.NG]; } },
        sync() { r.draw(s.t); LAB.board(mon, [s.P.j, s.P.s, um(r.um), n()].join('|'), { title: 'Sheet of cells: ' + JN[s.P.j], rows: [['Widest gap', um(r.um), C.E], ['Germ', '1.0 µm', C.P], ['Germs inside', n() + ' of ' + r.NG, n() ? C.H : OK]], foot: open() ? n() ? 'GERMS GET IN' : 'a gap is open' : 'no way through', px: 40 }); },
        read: () => ({ r: { g: um(r.um), b: '1.0 µm', p: n() + ' of ' + r.NG, c: sh() }, table: { head: ['Joints', { t: 'Pull', c: 'cyan' }, { t: 'Gap', c: 'amber' }, { t: 'Germs in', c: 'net' }], rows: last(got, 6, ['–', '–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'Will the germs get in?', 'Think about the joints and the pull, then start.'] : !open() ? [eq(s), 'Closed', s.P.j === 'all' ? s.P.s ? 'The joints pass the pull from cell to cell. The cells get longer and thinner, but stay joined.' : 'The cells lie close together. There is no way through.' : 'The torn edges still touch, because nobody pulls. A germ does not fit in between.'] : [eq(s), `A gap of ${um(gp(s))}`, 'This is wider than a germ, so germs slip through into the body.'] }),
        labels: [{ cls: 'amber', pr: 8, text: 'Cell', at: vec(() => r.at.cell), lift: -34 }, { cls: 'gold', pr: 8, text: 'Joint', at: vec(() => r.at.joint), lift: -44 }, { cls: 'net', pr: 9, text: () => open() ? 'Gap' : '', at: vec(() => r.at.gap), lift: 26 }, { cls: 'teal', pr: 6, text: () => s.t < 3 ? 'Germs' : '', at: vec(() => r.at.germ), lift: 8 }, { cls: 'cyan', pr: 5, text: 'Inside of the body', at: vec(() => r.at.body), lift: -14 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  const BJ = { none: 'Apart', few: 'A few joints', all: 'All joined' }, rd = x => x ? round(x) : 0, rng = q => q.hi ? rd(q.lo) === rd(q.hi) ? rd(q.hi) + ' per minute' : rd(q.lo) + ' to ' + rd(q.hi) + ' per min' : 'counting';
  LAB.tabs.push({
    nav: 'Beat in step', title: 'How do heart cells find one beat?', startLabel: 'Let them beat', again: 'Watch again', hold: 1.6,
    explain: 'Heart muscle cells beat on their own, even in a glass dish. Each cell has its own speed. See what changes when the cells touch and joints connect them.',
    params: [{ key: 'j', type: 'choice', label: 'The cells are', def: 'none', options: Object.keys(BJ).map(k => opt(k, BJ[k])) }, { key: 'tap', type: 'pad', label: 'Tap the cell at the left edge', options: [opt('tap', 'Tap one cell')] }],
    reads: [{ k: 'n', label: 'Cells in the dish' }, { k: 'b', label: 'Beats of the cells', c: 'amber' }, { k: 'p', label: 'Largest common pull', c: 'cyan' }, { k: 's', label: 'In step?', c: 'teal' }],
    steps: ['Watch the cells that lie apart. Do they beat at the same time?', 'Join all cells. What happens to the beat and to the pull?', 'Compare the speed of the joined cells with the slowest and the fastest single cell.', 'Tap one cell: first in the dish with single cells, then in the joined sheet.', 'Why must the cells of a heart beat together to pump blood?'],
    remember: ['Heart muscle cells can beat on their own.', 'Joints pass the signal from cell to cell. The fastest cell sets the beat for all.', 'Only in step do many small pulls add up to one strong pull. The tissue can do more than loose cells.'],
    auto: [{ set: { j: 'none' }, say: 'Apart: every cell beats at its own speed.' }, { set: { j: 'few' }, say: 'A few joints: small groups find a common beat.' }, { set: { j: 'all' }, say: 'All joined: one beat runs through the whole sheet.' }],
    note: 'Seen in real dishes: heart cells that do not touch beat independently, and joined cells follow the fastest one. The lab uses a simple model: each cell has its own fixed speed, and a signal jumps to a joined neighbour in 0.03 seconds, much slower than in a real heart, so that you can see the wave. “Pull” is the share of cells that pull at the same time. The yellow light stands for the electrical signal.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.beat(s, 0), mon = s.display(...D), st = () => r.stats(), step = q => !q.ok ? 'watching' : s.P.j === 'all' ? 'yes, all' : s.P.j === 'few' ? 'only in groups' : 'no';
      Object.assign(s, { cam: { target: [.10, .64, .02], dir: [.03, .48, 1], w: 2.85, h: 1.84, wNarrow: 1.65, tNarrow: [-.14, .52, .02] }, manual() { r.seen = false; s.reset(); }, targets: () => [r.g], onParam: () => 'play', action() { if (s.done || s.t <= T0) { s.reset(); s.t = T0; } s.sync(); r.tap(); return 'play'; },
        sync() { r.draw(s.t); const L = (r.trace || []).slice(-75); LAB.curves(mon, s.P.j + '|' + r.trace.length, { title: 'Cells that pull at the same time, in %', max: 100, n: 74, lines: [[L.length ? L : [0], s.P.j === 'all' ? OK : C.H, 'now']], foot: s.P.j === 'all' ? 'one strong common beat' : s.P.j === 'few' ? 'groups beat together' : 'every cell for itself' }); },
        read() { const q = st(); return { r: { n: String(r.N), b: rng(q), p: q.peak + ' %', s: step(q) }, verdict: !q.ok ? ['equation', 'Watch the beat', 'Count the beats of two different cells.'] : s.P.j === 'all' ? [eq(s), 'One beat for all', `The fastest cell beats ${rd(q.hi)} times per minute, and all others follow. Up to ${q.peak} % of the cells pull at the same time.`] : s.P.j === 'few' ? [eq(s), 'Groups find a beat', 'Joined neighbours beat together. But the groups do not know of each other.'] : [eq(s), 'No common beat', 'Every cell follows its own speed. The small pulls come at different times and add up badly.'] }; },
        labels: [{ cls: 'amber', pr: 8, text: 'Heart muscle cell', at: vec(() => r.at.one), lift: 26 }, { cls: 'gold', pr: 7, text: 'Joint', at: vec(() => r.at.joint), lift: -34 }, { cls: 'cyan', pr: 9, text: 'Tap', at: vec(() => r.at.needle), lift: 10 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 ---------- */
  const won = new Set(), KEYS = [1, 2, 3, 4, 5], ABC = ['A', 'B', 'C'], MIS = {
    1: { n: 'Pond drop', g: 'test', P: { k: 1, q: 1 }, q: 'All cells in this drop are alike. Why are they not a tissue?', o: ['They are too small', 'Each lives on its own', 'They have no nucleus'], ok: 1, why: 'Each Amoeba is a complete living thing. The cells are not joined and share no job.', no: 'Watch what happens when the drop is shaken. Do the cells belong together?' },
    2: { n: 'Lazy apple', g: 'strong', P: { n: 1000, w: 'apple' }, q: 'This muscle pulls as hard as it can. What would help it to lift the apple?', o: ['More fibres side by side', 'Fibres of another colour', 'A longer rest'], ok: 0, why: 'Fibres side by side add their pulls. About 3 500 fibres are enough for this apple.', no: 'Each fibre gives 0.5 mN. How can the sum become larger?' },
    3: { n: 'Leaky skin', g: 'joined', P: { j: 'none', s: 15 }, q: 'Germs slip into the body. What is missing in this tissue?', o: ['A second nucleus', 'A brighter colour', 'Joints between the cells'], ok: 2, why: 'Without joints a pull opens gaps, and the gaps are wider than a germ.', no: 'Look at the places where the germs get through. What should be there?' },
    4: { n: 'Lost beat', g: 'beat', P: { j: 'none' }, q: 'How can these heart cells find one common beat?', o: ['By growing larger', 'By touching and joining', 'By beating more slowly'], ok: 1, why: 'Through the joints the signal runs from cell to cell, and the fastest cell sets the beat.', no: 'Each cell beats for itself. How could one cell learn what its neighbour does?' },
    5: { n: 'Green block', g: 'test', P: { k: 3, q: 0 }, q: 'Is this piece of a leaf one single tissue?', o: ['No, several tissues', 'Yes, one tissue', 'No, just loose cells'], ok: 0, why: 'Skin, green columns, round cells and a vein are different tissues. Together they form an organ, the leaf.', no: 'Count the different kinds of cells. Are they loose or joined?' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'Are you a tissue expert?', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems about tissues. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['Tissue: cells that belong together and share a job.', 'Joined cells can close, pull and beat as one.', 'Several tissues that work together form an organ.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'Alike, but not a tissue. Why?', 'What would help this muscle?', 'Why do germs get in?', 'How can they beat together?', 'One tissue or several?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5.',
    build() {
      const s = LAB.stage(), mon = s.display(...D), m = () => MIS[s.P.k], good = () => s.P.ans === m().ok, rig = {}, make = k => { const n = MIS[k].g; let r = rig[n]; if (!r) { r = rig[n] = LAB.rigs[n](s, 0); const st = r.start; r.start = () => { if (r.known) r.known = {}; st(Object.assign({}, MIS[s.P ? s.P.k : k].P)); }; r.start(); r.draw(0); } return r; }, cur = () => make(s.P ? s.P.k : 1), show = () => { const c = cur(); for (const k in rig) rig[k].g.visible = rig[k] === c; };
      const L = { 1: () => ['Amoeba', 'one', 'Shake test', 'l1'], 2: () => ['1 000 fibres', 'm', 'Apple, 180 g', 'load'], 3: () => [good() ? 'Joints are missing' : 'Gap', 'gap', 'Inside of the body', 'body'], 4: () => ['Heart muscle cell', 'one', '', 'one'], 5: () => ['Piece of a leaf', 'one', good() ? 'Vein' : '', 'vein'] }, lab = i => ({ text: () => L[s.P.k]()[i], at: vec(() => cur().at[L[s.P.k]()[i + 1]] || no) });
      Object.assign(s, { cam: { target: [.08, .74, .04], dir: [.04, .34, 1], w: 3.0, h: 1.74, wNarrow: 2.0, tNarrow: [-.12, .72, .04] }, passed: () => won, manual() { s.P.ans = -1; s.reset(); }, targets: () => [cur().g],
        onParam(k) { if (k === 'k') { s.P.ans = -1; s.reset(); return ''; } if (good()) won.add(s.P.k); return 'play'; }, action(k, a) { if (a === 'next') { s.P.k = s.P.k % 5 + 1; s.P.ans = -1; s.reset(); return 'stop'; } },
        sync() { const q = m(), g = good(); show(); cur().draw(s.t); LAB.board(mon, s.P.k + '|' + s.P.ans, { title: `Problem ${s.P.k}: ${q.n}`, rows: q.o.map((o, i) => [ABC[i], o, s.P.ans === i ? g ? OK : C.H : C.T]), foot: s.P.ans < 0 ? 'A, B or C?' : g ? 'CORRECT' : 'NOT YET', big: 34 }); },
        read() { const q = m(); return { r: { a: q.o[0], b: q.o[1], c: q.o[2], y: s.P.ans < 0 ? 'Not yet' : ABC[s.P.ans] }, verdict: s.P.ans < 0 ? ['equation', `Problem ${s.P.k}: ${q.n}`, q.q] : good() ? ['equation rest', 'Correct', q.why] : ['equation', 'Not yet', q.no] }; },
        labels: [{ cls: 'gold', pr: 8, lift: 24, ...lab(0) }, { cls: 'teal', pr: 7, lift: 14, ...lab(2) }] });
      return LAB.source(s, cur);
    }
  });
})();
/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const PAGES = ['meet', 'test', 'strong', 'joined', 'beat', 'challenge'];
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
    if (!['dais', 'kit', 'tools', 'onion', 'pali', 'lining', 'pipes', 'muscle', 'blood', 'leafblk', 'heartc', 'load', 'lab', 'life', 'sizes'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

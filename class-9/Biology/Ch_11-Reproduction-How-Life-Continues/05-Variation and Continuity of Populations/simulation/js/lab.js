/* Variation and Continuity of Populations. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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
    /* maize, finch, car */
    vkern: () => painted(P({ color: 0xffffff, roughness: .20, clearcoat: .9, clearcoatRoughness: .12 }), 'vkn', 'diffuseColor.rgb*=1.55;'), vbeak: () => { const m = painted(P({ color: 0xffffff, roughness: .32, clearcoat: .6 }), 'vbk', 'diffuseColor.rgb*=1.4*(.9+.2*n3(vPw*vec3(40.,20.,60.)));'); m.side = D2; return m; }, vcar: () => painted(P({ color: 0xffffff, roughness: .25, clearcoat: 1, clearcoatRoughness: .05 }), 'vcr', 'diffuseColor.rgb*=1.5;'),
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

  const gn = i => { const u = clamp(rn2(i), .002, .998); return 4.91 * (pow(u, .14) - pow(1 - u, .14)); }, hue = h => new T.Color(h), ringL = (s, r, hex) => K.mesh(lit(new T.TorusGeometry(r, .0055, 10, 72).rotateX(PI / 2)), lamp(s, hex), null, false);
  const nz = (x, y, z) => (sin(x * 11 + y * 7 + 1) * sin(y * 13 - z * 9 + 2) + .6 * sin(z * 23 + x * 17) * sin(y * 27 + x * 5 + 4)) * .7;

  /* ---------- 1 a hundred beans, sorted by weight ----------
     Five pure lines. Inside a line all genes are the same; only the surroundings differ from bean to bean. */
  const BL = [[350, 0xfff6e2], [425, 0xf0c070], [500, 0xd89a62], [575, 0xc06048], [650, 0x7a5a78]], BN = 100, BDT = .115;
  LAB.BEANS = P => { const inv = p => 4.91 * (pow(p, .14) - pow(1 - p, .14)), k = P.o === 'poor' ? .76 : 1, L = Array.from({ length: BN }, (_, i) => { const j = i * 37 % BN, l = P.a === 'mix' ? j % 5 : 2, q = P.a === 'mix' ? (floor(j / 5) + .5) / 20 : (j + .5) / BN; return { l, w: round(clamp(BL[l][0] * k + inv(q) * 42, 205, 795)) }; }), n = Array(12).fill(0); L.forEach((b, i) => { b.b = floor((b.w - 200) / 50); b.t = T0 + (i + 1 + b.b - .4) * BDT; }); [...L].sort((a, b) => a.t - b.t).forEach(b => { b.i = n[b.b]++; }); return { L, n, mean: L.reduce((a, b) => a + b.w, 0) / BN, end: T0 + (BN + 12) * BDT + 1.6 }; };
  R.beans = (s, X) => {
    const g = group(s, X), PI1 = .1267, x0 = -1.04, xb = b => x0 + (b + .5) * PI1, Y0 = .29, YT = .99, YB = 1.09, ZT = -.12, CX = x0 + 6 * PI1, W = 12 * PI1, LH = .0315, BL0 = .076; slab(s, g, W + .10, .24, .30, CX, .12, ZT, 'white'); slab(s, g, W + .07, .03, .27, CX, .252, ZT, 'dark'); const gl = lamp(s, 0x12b5d6); slab(s, g, W + .102, .007, .302, CX, .232, ZT, gl); slab(s, g, W + .05, .022, .16, CX, YT + .004, ZT - .10, 'white');
    const tg = lit(new T.CylinderGeometry(.056, .056, YT - Y0 + .02, 40, 1, true)), gm = own(s, 'pond'); gm.color.setHex(0xbfe6f2); for (let b = 0; b < 12; b++) { const o = K.mesh(tg, gm, [xb(b), (Y0 + YT) / 2 - .01, ZT], false); o.renderOrder = 9; g.add(o, K.mesh(cyl(.060, .030, 40), K.material('steel'), [xb(b), .278, ZT]), K.mesh(lit(new T.TorusGeometry(.0575, .005, 10, 48).rotateX(PI / 2)), K.material('white'), [xb(b), YT, ZT])); }
    strip(s, g, W + .06, .085, CX, .135, ZT + .1515, 0, 1900).set('w', (c, W1, H) => { c.fillStyle = '#0d2434'; c.fillRect(0, 0, W1, H); const k = W1 / (W + .06), a = .03 * k; for (let i = 0; i <= 12; i++) { const x = a + i * PI1 * k; c.fillStyle = '#5fc9e6'; c.fillRect(x - 2, 0, 4, H * .26); LAB.txt(c, String(200 + 50 * i), clamp(x, 42, W1 - 42), H * .64, 44, '#ffffff', 760); } });
    /* belt with cups: it moves on by one tube, then waits */
    [-1, 1].forEach(q => { const o = K.mesh(cyl(.007, W + .30, 16).rotateZ(PI / 2), K.material('steel'), [CX - .05, YB - .024, ZT + q * .050]); g.add(o); }); [CX - W / 2 - .19, CX + W / 2 + .08].forEach(x => { g.add(K.mesh(cyl(.030, .15, 32).rotateX(PI / 2), K.material('dark'), [x, YB, ZT]), K.mesh(cyl(.014, YB, 24), K.material('steel'), [x, YB / 2, ZT - .10]), K.mesh(cyl(.06, .02, 32), K.material('dark'), [x, .01, ZT - .10])); });
    const cups = many(s, g, lit(new T.CylinderGeometry(.047, .041, .040, 28, 1, true)), (() => { const m = own(s, 'steel'); m.side = T.DoubleSide; return m; })(), 15, true), HX = xb(-1); const hm = own(s, 'pond'); hm.color.setHex(0xbfe6f2); const hp = K.mesh(lit(new T.CylinderGeometry(.115, .040, .20, 48, 1, true)), hm, [HX, YB + .175, ZT], false); hp.renderOrder = 9; g.add(hp, K.mesh(lit(new T.TorusGeometry(.115, .008, 12, 60).rotateX(PI / 2)), K.material('white'), [HX, YB + .275, ZT]), K.mesh(lit(new T.TorusGeometry(.043, .008, 12, 48).rotateX(PI / 2)), K.material('dark'), [HX, YB + .078, ZT])); slab(s, g, .02, .32, .02, HX, YB + .14, ZT - .125, 'steel');
    const scan = ringL(s, .056, 0xffb400); scan.position.set(HX, YB + .028, ZT); g.add(scan);
    const BS = copies(s, g, 'bean', 'beanl', BN), PILE = copies(s, g, 'bean', 'beanl', 60), col = BL.map(v => hue(v[1])); const cg = flex(90, 10), cv = free(cg, lamp(s, 0xffb400), null, false); g.add(cv);
    const HP = [-.86, -.10].map(x => { plinth(s, g, x, .42, .185, .05); const q = K.part('bean', 'bean', { vbean: own(s, 'vbean') }), m = q.children[0].material; q.rotation.set(1.0, 0, 0); g.add(q); return { q, m, x }; });
    const r = base({ g, at: { s: no, b: no, c: no, h: no, m: no }, own: { init(P) { r.S = LAB.BEANS(P); r.S.L.forEach((b, i) => BS.L.forEach(l => l.o.setColorAt(i, col[b.l]))); for (let i = 0; i < 60; i++) PILE.L.forEach(l => l.o.setColorAt(i, col[P.a === 'mix' ? i % 5 : 2])); [BS, PILE].forEach(q => q.L.forEach(l => { l.o.instanceColor.needsUpdate = true; })); const mx = max(...r.S.n); cg.set((i, u) => { const w = 200 + 600 * u; let y = 0; const sd = 45; r.S.L.forEach(b => { y += Math.exp(-((w - b.w) ** 2) / (2 * sd * sd)); }); y *= 50 / (sd * sqrt(TAU)); return [x0 + u * W, Y0 + .012 + (y + .6) * LH / 2, ZT + .064, .0065]; }); void mx; r.end1 = r.S.end; }, end: () => r.S ? r.S.end : 9, draw(t) {
      const S = r.S, u = max(0, (t - T0) / BDT), st = floor(u) + smooth(min(1, (u - floor(u)) / .6)), fr = st - floor(st); for (let k = 0; k < 15; k++) { const x = HX + (k - 1 + fr) * PI1; cups.set(k, x > HX - .03 && x < xb(11) + .09 ? mat(x, YB, ZT) : null); } cups.done(); let n = 0, lo = null, hi = null, sum = 0; const c = r.c = Array(12).fill(0);
      S.L.forEach((b, i) => { const k = BL0 * Math.cbrt(b.w / 500), x = HX + (st - i) * PI1; if (t < b.t) { BS.set(i, st - i >= -.02 && t > T0 ? mat(x, YB - .004, ZT, 0, i, 0, k) : t <= T0 && i === 0 ? mat(HX, YB - .004, ZT, 0, 0, 0, k) : null); return; } const la = floor(b.i / 2), sd = b.i % 2 ? 1 : -1, y1 = Y0 + .016 + la * LH, dt = t - b.t, y = max(y1, YB - .004 - 4.9 * dt * dt), f = lin(y, YB, y1), a = la % 2 ? PI / 2 : 0, ox = la % 2 ? sd * .021 : .004 * sin(i * 3), oz = la % 2 ? .004 * sin(i * 5) : sd * .021; BS.set(i, mat(xb(b.b) + ox * f, y, ZT + oz * f, sin(f * PI) * 1.4 + .16 * sin(i * 7) * f, a + .22 * sin(i * 11), .16 * sin(i * 13) * f, k)); if (f >= 1) { n++; c[b.b]++; sum += b.w; if (!lo || b.w < lo.w) lo = b; if (!hi || b.w > hi.w) hi = b; } }); BS.done(); r.n = n; r.mean = n ? sum / n : 0; r.lo = lo; r.hi = hi;
      const left = clamp(60 * (1 - st / BN), 0, 60); for (let i = 0; i < 60; i++) { const h = i / 60, q = lerp(.030, .085, h) * sqrt(rn2(i + 5)), a = i * 2.4; PILE.set(i, i < left ? mat(HX + q * cos(a), YB + .095 + h * .16, ZT + q * sin(a), i, i * 2, i * 3, BL0 * .8) : null); } PILE.done();
      const f = step(t, S.end - 1.3, S.end - .2); cg.setDrawRange(0, floor(f * 89) * 60); cv.visible = f > .01; HP.forEach((h, j) => { const b = j ? hi : lo; h.q.visible = !!b && (j === 0 || n > 1); if (!b) return; h.m.color.copy(col[b.l]); const k = .31 * Math.cbrt(b.w / 500); h.q.scale.setScalar(k); h.q.position.set(h.x, .155 + .01 * sin(t * 1.4 + j), .42); h.q.rotation.y = .3 * sin(t * .6 + j); }); const pk = c.indexOf(max(...c)); A7(r, X, { s: lo ? [-.86, .25, .42] : no, b: hi && n > 1 ? [-.10, .25, .42] : no, c: f > .9 ? [xb(pk), Y0 + .05 + c[pk] / 2 * LH, ZT + .07] : no, h: t < T0 + 3 ? [HX, YB + .28, ZT] : no, m: no }); } } }); return r;
  };

  /* ---------- 2 maize: people choose the parents ---------- */
  LAB.MAIZE = P => { const G = [], N = 8; let g = Array.from({ length: N }, (_, i) => ({ g: P.f === 'copy' ? 10 : 10 + 2.0 * [-1.3, .4, -.5, 1.1, -.1, .8, -.9, .5][i], c: P.f === 'copy' ? 0 : [0, 1, 2, 0, 3, 0, 1, 2][i] })); for (let y = 0; y <= 12; y++) { const E = g.map((o, i) => ({ ...o, l: clamp(o.g + .9 * [.6, -.8, 1, -.3, -1, .2, .9, -.6][(i * 3 + y * 5) % 8], 2.8, 25) })), ix = E.map((_, i) => i).sort((a, b) => E[b].l - E[a].l), p = P.w === 'big' ? ix.slice(0, 2) : P.w === 'small' ? ix.slice(-2) : [(y * 3 + 1) % 8, (y * 5 + 4) % 8].map((v, i, L) => i && v === L[0] ? (v + 3) % 8 : v); G.push({ E, p, mean: E.reduce((a, o) => a + o.l, 0) / N }); const [a, b] = p.map(i => E[i]); g = g.map((_, i) => ({ g: P.f === 'copy' ? 10 : clamp((a.g + b.g) / 2 + 1.35 * [-1.3, .4, -.5, 1.2, -.1, .8, -.9, .4][(i * 5 + y * 3) % 8], 3, 24.5), c: rn2(y * 8 + i) < .5 ? a.c : b.c })); } return G; };
  const KC = [[0xffc22a, 0xffd86a], [0xfff0cc, 0xffe2a0], [0x9a1f1c, 0xc8442c], [0x3a2a6a, 0xf0c860]].map(v => v.map(hue)), GT = 1.15;
  R.maize = (s, X) => {
    const g = group(s, X), U = .042, YP = .17, x = i => -1.00 + i * .205, RX = -1.19; slab(s, g, 1.72, .10, .44, -.31, .05, -.10, 'white'); slab(s, g, 1.69, .03, .41, -.31, .112, -.10, 'dark'); slab(s, g, 1.722, .007, .442, -.31, .092, -.10, lamp(s, 0x12b5d6));
    slab(s, g, .075, 25.6 * U, .02, RX, YP + 12.8 * U, -.16, 'white'); const rm = K.screen(120, 1900); s.own.push(rm); g.add(K.mesh(new T.PlaneGeometry(.062, 25.4 * U), rm, [RX, YP + 12.7 * U, -.149], false)); rm.set('r', (c, W, H) => { c.fillStyle = '#0d2434'; c.fillRect(0, 0, W, H); const k = H / 25.4; for (let i = 0; i <= 25; i++) { c.fillStyle = i % 5 ? '#5fc9e6' : '#ffffff'; c.fillRect(0, H - i * k - 3, W * (i % 5 ? .22 : .38), 6); if (i % 5 === 0 && i) LAB.txt(c, String(i), W * .68, H - i * k, 50, '#ffffff', 760); } });
    const KG = K.part('maize', 'kernel').children[0], EAR = Array.from({ length: 8 }, (_, i) => { const e = new T.Group(), ks = new T.Group(), q = many(s, ks, KG.geometry, KG.material, 900), cb = flex(24, 14), hs = new T.Group(), sk = K.part('maize', 'silk'); { const cc = free(cb, plain(s, 0xe6cf94)); cc.castShadow = true; ks.add(cc); } for (let j = 0; j < 4; j++) { const h = K.part('maize', 'husk'); h.rotation.y = j * PI / 2 + .5 + i; hs.add(h); } e.add(ks, hs, sk, K.mesh(cyl(.020, .06, 20, .026), K.material('gstem'), [0, -.03, 0])); e.position.set(x(i), YP, -.10); g.add(e, K.mesh(cyl(.072, .022, 40), K.material('steel'), [x(i), .134, -.10])); const rg = ringL(s, .082, 0xffb400); rg.position.set(x(i), .148, -.10); g.add(rg); return { e, ks, q, cb, hs, sk, rg, key: '' }; });
    const shape = (E, o) => { const L = o.l * U, Rr = (.95 + .062 * o.l) * U, rows = 2 * round(3.2 + o.l * .2), n = max(5, round(o.l / .46)), h = L / n, pr = v => v < .12 ? .80 + v * 1.7 : pow(1 - pow((v - .12) / .92, 2.6), .62), C1 = KC[o.c]; let k = 0; for (let a = 0; a < rows; a++) for (let j = 0; j < n; j++) { const v = (j + .5 + (a % 2) * .12) / n, R1 = Rr * pr(min(v, 1)), w = a / rows * TAU, d = .50 * U * (.45 + .55 * pr(min(v, 1))), wd = TAU * R1 / rows * .99, rr = R1 - d; if (k >= 900) break; E.q.set(k, mat(rr * cos(w), v * L, rr * sin(w), 0, -w, -PI / 2, h * 1.05, d, wd)); E.q.o.setColorAt(k, C1[rn2(a * 31 + j * 7 + o.c) < (o.c === 3 ? .35 : .22) ? 1 : 0]); k++; } E.q.o.count = k; E.q.done(); E.q.o.instanceColor.needsUpdate = true; E.cb.set((i, u) => [0, L * u * 1.01, 0, max(.0008, Rr * pr(min(1, u)) - .42 * U * pr(min(1, u)))]); const hk = .16 + .008 * o.l; E.hs.scale.set(hk * 1.1, hk * 1.35, hk * 1.1); E.hs.position.y = -.012; E.sk.scale.setScalar(.10 + .0035 * o.l); E.sk.position.y = L - .008; E.rad = Rr; };
    plinth(s, g, -.28, .40, .20, .05); const te = K.part('maize', 'teo'); te.scale.setScalar(5.5 * U * 1.02); te.rotation.set(-.35, 0, 1.25); te.position.set(-.17, .095, .40); g.add(te);
    const beams = Array.from({ length: 2 }, () => { const m = lamp(s, 0xffc93c, .16); m.side = T.DoubleSide; const o = K.mesh(lit(new T.CylinderGeometry(.088, .076, 1, 40, 1, true).translate(0, .5, 0)), m, null, false); o.renderOrder = 8; g.add(o); return o; });
    const r = base({ g, at: { p: no, q: no, t: no, k: no }, own: { init(P) { r.S = LAB.MAIZE(P); }, end: () => T0 + 12 * GT + .9, draw(t) { const u = max(0, (t - T0) / GT), y = r.y = min(12, floor(u + 1e-6)), f = u - y, G = r.G = r.S[y], key = r.P.w + r.P.f + y, show = y === 12 ? step(f, 0, .28) : (y ? step(f, 0, .30) : 1), pick = y === 12 ? 0 : (step(f, .34, .46)), go = y === 12 ? 0 : step(f, .68, .94); r.pick = pick; EAR.forEach((E, i) => { if (E.key !== key) { shape(E, G.E[i]); E.key = key; } const sel = G.p.includes(i), k = max(.001, show * (1 - go)); E.ks.scale.set(.35 + .65 * k, k, .35 + .65 * k); E.sk.position.y = G.E[i].l * U * k - .008; E.sk.visible = k > .4; E.rg.visible = sel && pick > .3; const b = beams[G.p.indexOf(i)]; if (b) { b.position.set(x(i), .15, -.10); b.scale.y = G.E[i].l * U + .12; b.visible = pick > .3 && go < .6; } E.e.position.y = YP + (sel ? .02 * pick : 0); E.e.rotation.y = .25 * sin(t * .5 + i); }); if (!pick) beams.forEach(b => { b.visible = false; }); const big = G.E.reduce((a, o, i) => o.l > G.E[a].l ? i : a, 0); A7(r, X, { p: pick > .5 && go < .5 ? [x(G.p[0]), YP + G.E[G.p[0]].l * U + .06, -.05] : no, q: pick > .5 && go < .5 ? [x(G.p[1]), YP + G.E[G.p[1]].l * U + .06, -.05] : no, t: [-.28, .17, .42], k: y === 12 && show > .9 ? [x(big), YP + G.E[big].l * U + .05, -.05] : no }); } } }); return r;
  };

  /* ---------- 3 finches in a dry year ---------- */
  const FN = 48;
  LAB.FINCH = P => { const inv = p => 4.91 * (pow(p, .14) - pow(1 - p, .14)), al = P.b === 'same', dry = P.r === 'dry', B = Array.from({ length: FN }, (_, i) => { const p = ((i * 19) % FN + .5) / FN, m = al ? 8.7 + .10 * inv(p) : 9.3 + .62 * inv(p); return { m, i, b: -1, d: 99 }; }); B.forEach((o, i) => { const need = 9.85 + .42 * gn(i * 7 + 3); if (dry) { if (o.m < need) o.d = 3.2 + 4.2 * lin(o.m, 8.2, 10.1) + .5 * rn2(i + 4); } else if (i % 6 === 2) o.d = 3.4 + 4 * rn2(i); }); const al2 = B.filter(o => o.d > 90), fr = B.filter(o => o.d < 90).map(o => o.i), kids = al2.length < 2 ? 0 : dry ? min(fr.length, round(al2.length * 1.6)) : fr.length, mu = al2.reduce((a, o) => a + o.m, 0) / max(1, al2.length); for (let j = 0; j < kids; j++) B.push({ m: (al ? 8.7 : dry ? mu * .5 + 4.65 : 9.3) + (al ? .10 : dry ? .42 : .60) * inv((j + .5) / kids), i: fr[j], b: 9 + 2.2 * rn2(j + 40), d: 99 }); return { B, surv: al2.length, mu }; };
  R.finch = (s, X) => {
    const g = group(s, X), CX = -.36, CZ = -.30, AX = .80, AZ = .38, Y0 = .52, dome = (x, z) => { const q = 1 - (x / AX) ** 2 - (z / AZ) ** 2; return Y0 + .20 * sqrt(max(0, q)) + (q > 0 ? .012 * nz(x * 2.2, 1, z * 3) * min(1, q * 3) : 0); }, HC = [[-.42, -.10, .33], [.44, -.12, .30], [.10, -.20, .38], [-.12, -.16, .24]];
    const pd = (r, h, y, m) => { const o = K.mesh(cyl(r, h, 96), typeof m === 'string' ? K.material(m) : m, [CX, y, CZ]); o.scale.z = AZ / AX; g.add(o); return o; }; pd(AX * .80, .44, .22, 'dark'); pd(AX + .03, .06, .47, 'white'); pd(AX + .032, .008, .487, lamp(s, 0x12b5d6)); pd(AX + .01, .03, .505, 'dark'); pd(AX * .82, .03, .015, 'white');
    const dg = new T.CircleGeometry(1, 72), nr = 26, na = 96, p = [], ix = []; void dg; for (let i = 0; i <= nr; i++) for (let j = 0; j <= na; j++) { const q = sin(i / nr * PI / 2), a = j / na * TAU, x = AX * q * cos(a), z = AZ * q * sin(a); p.push(CX + x, dome(x, z), CZ + z); } for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j; ix.push(a, a + 1, a + na + 1, a + 1, a + na + 2, a + na + 1); } const ig = new T.BufferGeometry(); ig.setAttribute('position', new T.Float32BufferAttribute(p, 3)); ig.setIndex(ix); ig.computeVertexNormals(); const gm = own(s, 'moss'); g.add(K.mesh(lit(ig), gm));
    HC.forEach(([x, z, k], i) => { const c = K.part('finch', 'cactus'); c.scale.setScalar(k); c.position.set(CX + x, dome(x, z) - .01, CZ + z); c.rotation.y = i * 1.3 - .3; g.add(c); }); const st = own(s, 'terra'); st.color.setHex(0x6a6a68); const RK = many(s, g, lit(new T.IcosahedronGeometry(1, 1)), st, 34, true); for (let i = 0; i < 34; i++) { const a = i * 2.4, q = .97 - .5 * (i % 4 === 0 ? rn2(i) : 0), xx = AX * q * cos(a), z = AZ * q * sin(a), k = .014 + .020 * rn2(i + 3); RK.set(i, mat(CX + xx, dome(xx, z), CZ + z, i, i * 2, 0, k * 1.3, k, k)); } RK.done();
    const grm = own(s, 'gleaf'), GR = many(s, g, lit(new T.PlaneGeometry(.005, 1, 1, 3).translate(0, .5, 0)), grm, 700); grm.color.setHex(0x5a9a34); const GP = Array.from({ length: 700 }, (_, i) => { const a = i * 2.39996, q = .96 * sqrt((i + .5) / 700), xx = AX * q * cos(a), z = AZ * q * sin(a); return [CX + xx, dome(xx, z) - .003, CZ + z, .02 + .022 * rn2(i + 8)]; }), SM = many(s, g, sph(1, 8, 6), plain(s, 0xf2e2b0), 200), BG = many(s, g, lit(new T.IcosahedronGeometry(1, 0)), plain(s, 0x5a3a1c), 70), SP = Array.from({ length: 200 }, (_, i) => { const a = i * 2.39996 + 1, q = .93 * sqrt((i + .5) / 200), xx = AX * q * cos(a), z = AZ * q * sin(a); return [CX + xx, dome(xx, z) + .004, CZ + z]; }); for (let i = 0; i < 70; i++) { const v = SP[i * 2 + 5]; BG.put(i, v[0] + .02, v[1] + .003, v[2], .0095); } BG.done();
    const NB = FN * 2, BO = copies(s, g, 'finch', 'low', NB), BK = copies(s, g, 'finch', 'beakl', NB), DK = many(s, g, cyl(1, 1, 24), (() => { const m = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); s.own.push(m); return m; })(), NB), PO = Array.from({ length: FN }, (_, i) => { let a = i * 2.39996 + .4, q = .90 * sqrt((i + .8) / FN), xx = AX * q * cos(a), z = AZ * q * sin(a); HC.forEach(([hx, hz, k]) => { if (hypot(xx - hx, z - hz) < .16 * k + .03) z += .09; }); return [CX + xx, dome(xx, z), CZ + z, i * 1.9]; }), cS = hue(0x35c6ee), cL = hue(0xffb400), cc = new T.Color(); BO.L.forEach(l => { l.o.castShadow = true; });
    /* climate ring */
    const wr = K.mesh(lit(new T.TorusGeometry(1, .022, 14, 120).rotateX(PI / 2)), K.material('white'), [CX, 1.34, CZ]); wr.scale.set(.62, 1, .26); const wl = lamp(s, 0x8fd0ff), wi = K.mesh(lit(new T.TorusGeometry(1, .010, 10, 120).rotateX(PI / 2)), wl, [CX, 1.318, CZ], false); wi.scale.set(.62, 1, .26); g.add(wr, wi); [-1, 1].forEach(q => g.add(K.mesh(cyl(.012, 1.34, 20), K.material('steel'), [CX + q * .50, .67, CZ - .40]), K.mesh(cyl(.05, .02, 32), K.material('dark'), [CX + q * .50, .01, CZ - .40]), slab(s, g, .02, .02, .26, CX + q * .50, 1.34, CZ - .28, 'steel'))); const RN = many(s, g, lit(new T.BoxGeometry(.0022, .034, .0022)), lamp(s, 0x4aa8e0, .8), 110);
    /* two birds, enlarged */
    const HK = .74, bird = (x, sg, dep) => { const h = new T.Group(), b = K.part('finch', 'body'), k = K.part('finch', 'beak'), tray = K.mesh(cyl(.060, .235, 40), K.material('white'), [x + sg * .62 * HK, .1175, .36]); plinth(s, g, x, .36, .17, .03); b.add(k); k.position.set(.292, .598, 0); k.rotation.z = -.10; k.scale.set(.62 + dep * .9, dep, .50 + dep * 4.6); h.add(b); h.scale.setScalar(HK); h.position.set(x, .03, .36); h.rotation.y = sg < 0 ? PI : 0; g.add(h, tray, (() => { const o = ringL(s, .060, sg > 0 ? 0x35c6ee : 0xffb400); o.position.set(x + sg * .62 * HK, .230, .36); return o; })()); return { h, b, k, sg, x, tx: x + sg * .62 * HK }; }, H1 = bird(-.89, 1, .064), H2 = bird(.17, -1, .168), sdB = [H1, H2].map(h => { const o = K.part('finch', 'seedbig'); g.add(o); return o; }), CR = [0, 1].map(() => K.mesh(sph(.017, 18, 12), plain(s, 0xf2e2b0))), SS = many(s, g, sph(1, 12, 8), plain(s, 0xf2e2b0), 9); g.add(...CR);
    const r = base({ g, at: { a: no, b: no, i: no, h: no, c: no }, own: { init(P) { r.S = LAB.FINCH(P); }, end: () => T0 + 13, draw(t) { const P = r.P, w = max(0, t - T0), dry = P.r === 'dry', D = r.D = dry ? step(w, 1.8, 3.6) * (1 - step(w, 8.2, 9.4)) : 0; tint([gm, grm], D * .85, 0xc9a560); GP.forEach((q, i) => { GR.set(i, mat(q[0], q[1], q[2], .3 * (rn2(i) - .5), i, .4 * (rn2(i + 3) - .5), 1, q[3] * (1 - .6 * D), 1)); }); GR.done(); const nS = 200 * (1 - step(D, .3, 1)); for (let i = 0; i < 200; i++) SM.put(i, SP[i][0], SP[i][1], SP[i][2], (i * 37) % 200 < nS ? .0052 : 0); SM.done(); wl.color.setHex(D > .5 ? 0xffb400 : 0x5fc0f0); for (let i = 0; i < 110; i++) { const v = (rn2(i) + t * 1.7) % 1, a = i * 2.4, q = sqrt(rn2(i + 5)); if (D < .4) RN.set(i, mat(CX + .60 * q * cos(a), lerp(1.31, .70, v), CZ + .25 * q * sin(a))); else RN.set(i); } RN.done();
      let n = 0, sum = 0, kb = 0; const L = r.L = []; for (let i = 0; i < NB; i++) { const b = r.S.B[i]; const k = b ? step(w, b.b, b.b + .5) * (1 - step(w, b.d, b.d + .5)) : 0; if (k < .01) { DK.set(i); continue; } if (w >= b.b && w < b.d + .1) { n++; sum += b.m; L.push(b.m); } const q = PO[b.i], hop = abs(sin(t * 3 + b.i * 1.7)) > .93 ? .008 : 0, dn = max(0, sin(t * 2.1 + b.i * 2.3)) * .5, sz = .150 * k, a = q[3] + .3 * sin(t * .4 + b.i); BO.set(kb, mat(q[0], q[1] + hop, q[2], 0, a, -dn * .6, sz)); M.multiply(new T.Matrix4().makeTranslation(.292, .598, 0)).multiply(new T.Matrix4().makeScale(.80, .052 + .05 * lin(b.m, 8.2, 10.8), .8 + .4 * lin(b.m, 8.2, 10.8))); BK.set(kb++, M); cc.copy(cS).lerp(cL, step(b.m, 9.35, 9.85)); DK.o.setColorAt(i, cc); DK.set(i, mat(q[0], q[1] + .002, q[2], 0, 0, 0, .030 * k, .004, .030 * k)); } [BO, BK].forEach(v => v.L.forEach(l => { l.o.count = kb; l.o.visible = kb > 0; })); BO.done(); BK.done(); DK.done(); if (DK.o.instanceColor) DK.o.instanceColor.needsUpdate = true; r.n = n; r.mean = n ? sum / n : 0; r.w = w;
      const c = (t * .75) % 1, dn = step(c, .10, .28) * (1 - step(c, .62, .85)), same = P.b === 'same'; [H1, H2].forEach((h, j) => { const d = j && same ? 0 : dn; h.b.rotation.z = -.43 * d; h.k.rotation.z = -.10; h.h.visible = !(j && same); }); [H1, H2].forEach((h, j) => { const lack = D > .55, big = j === 1 || lack, ck = j === 1 && !same ? step(c, .42, .46) * (1 - step(c, .92, .98)) : 0, y = .235, o = sdB[j]; const slip = j === 0 && lack ? .035 * sin(clamp((c - .30) / .30, 0, 1) * PI) : 0, kk = big && !(j && same) ? .062 * (1 - .35 * ck) : 0; put(o, h.tx + h.sg * slip, y + .032, .36, kk * HK * 1.35, j * 2 + slip * 12); CR[j].visible = ck > .5; CR[j].position.set(h.tx - h.sg * .035, y + .018, .395); }); for (let i = 0; i < 9; i++) SS.put(i, H1.tx + .035 * cos(i * 2.4) * sqrt(i / 9), .243, .36 + .035 * sin(i * 2.4) * sqrt(i / 9), D <= .55 ? .010 : 0); SS.done(); A7(r, X, { a: [H1.x + .14, .52, .36], b: same ? no : [H2.x - .14, .52, .36], i: [CX, 1.36, CZ], h: D > .55 && !same ? [H2.tx, .32, .40] : no, c: [H1.tx, .32, .40] }); } } }); return r;
  };

  /* ---------- 4 cod: how much can we catch? ---------- */
  LAB.COD = P => { const Q = P.c / 100, fine = P.n === 'fine', F1 = [], Y = 12, out = []; let id = 0, tot = 0; for (let i = 0; i < 100; i++) F1.push({ id: id++, b: -1 - (i < 62 ? 3 + i % 6 : i % 2), c: 99, d: 99 }); const live = y => F1.filter(f => f.b < y && f.c >= y && f.d >= y), pick = (L, n, y, e) => [...L].sort((a, b) => rn2(a.id * 3 + y * 17 + e) - rn2(b.id * 3 + y * 17 + e)).slice(0, n); let cr = 0; for (let y = 0; y < Y; y++) { const L = live(y), ad = L.filter(f => y - f.b >= 3), yg = L.filter(f => y - f.b < 3), n0 = L.length, x = pick(ad, round(ad.length * Q), y, 1).concat(pick(yg, round(yg.length * (fine ? Q : Q * .08)), y, 2)); x.forEach(f => { f.c = y; }); const t = x.reduce((a, f) => a + (y - f.b >= 3 ? 5 : 1), 0); tot += t; const re = L.filter(f => f.c > y), a2 = re.filter(f => y - f.b >= 3); pick(a2, round(a2.length * .10), y, 3).forEach(f => { f.d = y; }); cr += a2.length < 2 ? 0 : a2.length * .75 * max(0, 1 - re.length / 118); const kb = floor(cr); cr -= kb; for (let k = 0; k < kb; k++) F1.push({ id: id++, b: y, c: 99, d: 99 }); out.push({ n0, t, tot, ad: ad.length, yg: yg.length }); } out.push({ n0: live(Y).length, t: 0, tot }); const used = []; F1.forEach(f => { let k = 0; while (used[k] > f.b + .5) k++; used[k] = min(f.c, f.d) + 1; f.s = k; }); return { F1, out, tot, n: used.length }; };
  R.cod = (s, X) => {
    const g = group(s, X), x0 = -1.20, x1 = .46, D0 = .74, CX = (x0 + x1) / 2, W = x1 - x0, y0 = .16, YW = .92, YT = 1.0; slab(s, g, W + .06, .12, D0 + .06, CX, .06, 0, 'white'); slab(s, g, W + .035, .04, D0 + .035, CX, .14, 0, 'dark'); slab(s, g, W + .064, .006, D0 + .064, CX, .118, 0, lamp(s, 0x12b5d6)); [[x0, -1], [x0, 1], [x1, -1], [x1, 1]].forEach(([x, z]) => slab(s, g, .014, YT - y0, .014, x, (y0 + YT) / 2, z * D0 / 2, 'steel')); [-1, 1].forEach(q => { slab(s, g, W + .02, .014, .014, CX, YT, q * D0 / 2, 'steel'); slab(s, g, .014, .014, D0, q < 0 ? x0 : x1, YT, 0, 'steel'); });
    const vol = K.mesh(lit(new T.BoxGeometry(W - .01, YW - y0, D0 - .01)), far(s, 0x0f5674, .96), [CX, (y0 + YW) / 2, 0], false); vol.renderOrder = 0; g.add(vol); const wm = own(s, 'pond'); wm.color.setHex(0x5fbcd8); const wb = K.mesh(vol.geometry, wm, [CX, (y0 + YW) / 2, 0], false); wb.renderOrder = 9; g.add(wb); const U = { uT: { value: 0 } }, sm = lamp(s, 0x9fdcf0, .42); sm.side = T.DoubleSide; K.patch(sm, 'wav', { u: U, vh: 'uniform float uT;varying float vW;', v: 'vW=sin(position.x*17.+uT*2.1)*.5+sin(position.z*23.-uT*1.7+position.x*8.)*.5;transformed.y+=.008*vW;', fh: 'varying float vW;', f: 'diffuseColor.rgb*=.86+.22*vW;' }); const sf = K.mesh(lit(new T.PlaneGeometry(W - .012, D0 - .012, 90, 40).rotateX(-PI / 2)), sm, [CX, YW, 0], false); sf.renderOrder = 8; g.add(sf);
    const fl = new T.PlaneGeometry(W - .012, D0 - .012, 70, 30).rotateX(-PI / 2), fp = fl.attributes.position; for (let i = 0; i < fp.count; i++) fp.setY(i, .014 + .014 * nz(fp.getX(i) * .5, .4, fp.getZ(i) * .6)); fl.computeVertexNormals(); g.add(K.mesh(lit(fl), own(s, 'sand'), [CX, y0 + .012, 0])); const st = own(s, 'terra'); st.color.setHex(0x7c8686); const SR = many(s, g, lit(new T.IcosahedronGeometry(1, 2)), st, 26); for (let i = 0; i < 26; i++) { const k = .02 + .045 * pow(rn2(i + 3), 3); SR.set(i, mat(lerp(x0 + .06, x1 - .06, rn2(i)), y0 + .02, lerp(-.30, .30, rn2(i + 50)), i, i * 2, 0, k * 1.4, k, k)); } SR.done(); const km = own(s, 'gleaf'); km.color.setHex(0x6a7a28); K.patch(km, 'sway', { u: U, vh: 'uniform float uT;', v: 'float pw=0.;\n#ifdef USE_INSTANCING\npw=instanceMatrix[3].x*7.+instanceMatrix[3].z*13.;\n#endif\ntransformed.x+=.10*position.y*position.y*sin(uT*.9+pw+position.y*3.);' }); const KE = many(s, g, lit(new T.PlaneGeometry(.022, 1, 2, 14).translate(0, .5, 0)), km, 60); for (let i = 0; i < 60; i++) KE.set(i, mat(lerp(x0 + .05, x1 - .05, rn2(i % 9 + 71)) + .05 * (rn2(i) - .5), y0 + .02, -.31 + .07 * rn2(i + 4), 0, i, 0, 1, .10 + .22 * rn2(i + 60), 1)); KE.done();
    const sw = {}; ['vfish', 'gblack', 'fiseye', 'vfin', 'vgen'].forEach(n => { const m = own(s, n); if (n === 'vfin') m.side = T.DoubleSide; K.patch(m, 'swim', { u: U, vh: 'uniform float uT;', v: 'float pw=0.;\n#ifdef USE_INSTANCING\npw=instanceMatrix[3].y*41.;\n#endif\nfloat kk=max(0.,.42-transformed.x);transformed.z+=.13*kk*kk*sin(uT*8.-kk*4.+pw);' }); sw[n] = m; }); const MX = 170, FI = copies(s, g, 'cod', 'fish', MX, sw);
    const bt = new T.Group(), hull = K.part('cod', 'boat'); hull.scale.setScalar(.40); bt.add(hull); g.add(bt); const NL = .42, nets = [[12, 9, .0016], [24, 20, .0010]].map(([a, m, rr]) => { const q = new T.Group(), rd = rods(s, q, a * m * 2 + a, plain(s, a === 12 ? 0xffd070 : 0xffe9b0), 5), P = (i, j) => { const u = i / m, R1 = lerp(.170, .050, pow(u, .8)), w = (j + (i % 2) * .5) / a * TAU; return [-u * NL, R1 * .85 * sin(w), R1 * 1.15 * cos(w)]; }; let k = 0; for (let i = 0; i < m; i++) for (let j = 0; j < a; j++) { rd.put(k++, P(i, j), P(i + 1, j), rr); rd.put(k++, P(i, j), P(i + 1, j + (i % 2 ? 1 : -1)), rr); } for (let j = 0; j < a; j++) rd.put(k++, P(0, j), P(0, j + 1), .0035); rd.done(); bt.add(q); return q; }), cab = rods(s, bt, 2, K.material('steel'), 8);
    const loc = (f, t) => { const a = f.id * 2.39996 + t * (.42 + .06 * rn2(f.id + 9)), ax = .26 + .46 * rn2(f.id + 2), az = .10 + .17 * rn2(f.id + 5), y = lerp(.27, .80, rn2(f.id + 7)) + .012 * sin(t * 1.3 + f.id); return [CX + ax * cos(a), y, az * sin(a), -ax * sin(a), az * cos(a)]; }, hd = [], YT1 = 1.05;
    const r = base({ g, at: { b: no, n: no, y: no, a: no }, own: { init(P) { r.S = LAB.COD(P); }, end: () => T0 + 12 * YT1, draw(t) { const S = r.S, u = max(0, (t - T0) / YT1), y = r.y = min(12, floor(u + 1e-6)), f = y === 12 ? 0 : u - y, on = t > T0 && y < 12; U.uT.value = t; r.f = f; const dir = y % 2 ? -1 : 1, tr = lin(f, .02, .62), turn = step(f, .74, 1), bx = CX + dir * lerp(lerp(-.34, .56, tr), .34, turn), out = on ? step(f, 0, .10) * (1 - step(f, .60, .74)) : 0, by = YW - .030 + .006 * sin(t * 2.2); bt.position.set(bx, by, 0); bt.rotation.set(0, (dir > 0 ? 0 : PI) + turn * PI, .02 * sin(t * 1.9)); nets.forEach((q, j) => { q.visible = (r.P.n === 'fine') === (j === 1) && out > .03; q.scale.set(max(.02, out), max(.1, out), max(.1, out)); q.position.set(-.06, -.40 * out, 0); }); [-1, 1].forEach((q, i) => cab.put(i, out > .03 ? [-.15, .10, q * .045] : null, [-.06, -.40 * out + .06, q * .18 * out], .0028)); cab.done(); for (let i = 0; i < MX; i++) FI.set(i); let n = 0; S.F1.forEach(o => { if (o.s >= MX) return; const e = min(o.c, o.d), born = o.b < 0 ? 1 : step(u, o.b + .80, o.b + 1.05); if (born <= 0 || u >= e + 1 || (y === 12 && e < 12)) return; const age = max(0, u - o.b), k0 = (.085 + .125 * smooth(age / 3.4)) * (.92 + .16 * rn2(o.id + 21)), v = loc(o, t); let [x, yy, z, dx, dz] = v, k = k0 * born; if (o.c === y) { const uc = .10 + .46 * clamp(((x - CX) * dir + .7) / 1.4, 0, 1), q = step(f, uc, uc + .10), tx = bx - dir * (.06 + NL * (.62 + .30 * rn2(o.id + 1)) * out), ty = by - .40 * out + .05 * (rn2(o.id + 2) - .5), tz = .07 * (rn2(o.id + 3) - .5); x = lerp(x, tx, q); yy = lerp(yy, ty, q); z = lerp(z, tz, q); if (q > .5) { dx = dir; dz = .2 * (rn2(o.id) - .5); } k *= 1 - step(f, .62, .74); } else if (o.d === y) k *= 1 - step(f, .70, .95); if (k > .004) { if (!(o.c === y && f > .6)) n++; FI.set(o.s, mat(x, yy, z, 0, -Math.atan2(dz, dx), 0, k)); } }); FI.done(); r.n = y === 12 ? S.out[12].n0 : n; r.tot = y === 12 ? S.tot : (y ? S.out[y - 1].tot : 0) + (f > .66 ? S.out[y].t : 0); r.yr = y === 12 ? S.out[11].t : f > .66 ? S.out[y].t : y ? S.out[y - 1].t : 0; void hd; A7(r, X, { b: [bx, YW + .20, 0], n: out > .8 ? [bx - dir * .25, by - .27, .12] : no, y: no, a: no }); } } }); return r;
  };

  /* ---------- 5 a bridge for deer ---------- */
  LAB.DEER = P => { const br = P.b === 'yes', A = [], Y = 12, N = [[], []], out = []; let id = 0; const add = (sd, o, b) => { let k = 0; while (N[sd].some(d => d.k === k)) k++; const d = { id: id++, sd, o, b, d: 99, k, m: [], s0: sd, k0: k }; A.push(d); N[sd].push(d); return d; }; for (let i = 0; i < 20; i++) add(i % 2, i % 2, -1); const pk = (L, y, e) => [...L].sort((a, b) => rn2(a.id * 5 + y * 13 + e) - rn2(b.id * 5 + y * 13 + e)); for (let y = 0; y < Y; y++) { out.push([N[0].length, N[1].length, A.filter(d => d.d > 90 && d.o > .1 && d.o < .9).length]); if (br) { const go = [0, 1].map(sd => pk(N[sd], y, 1).slice(0, N[sd].length > 5 ? (N[1 - sd].length ? 2 : 3) : N[sd].length > 3 && N[1 - sd].length ? 1 : 0)); go.forEach((L, sd) => L.forEach(d => { N[sd].splice(N[sd].indexOf(d), 1); d.mv = 1 - sd; })); go.forEach((L, sd) => L.forEach((d, j) => { let k = 0; while (N[1 - sd].some(e => e.k === k)) k++; d.m.push({ y, to: 1 - sd, k, j }); d.sd = 1 - sd; d.k = k; N[1 - sd].push(d); })); } if (P.w === 'hard' && y === 3) { N[0].forEach(d => { d.d = y; }); N[0].length = 0; } else for (let sd = 0; sd < 2; sd++) { const L = N[sd]; if (L.length > 7) pk(L, y, 2).slice(0, 2).forEach(d => { d.d = y; L.splice(L.indexOf(d), 1); }); } for (let sd = 0; sd < 2; sd++) { const L = N[sd], n = L.length < 2 ? 0 : min(11 - L.length, max(1, floor(L.length * .42))), p = pk(L, y, 3); for (let j = 0; j < n; j++) { const a = p[j % p.length], b = p[(j + 1 + y % 2) % p.length]; add(sd, (a.o + b.o) / 2, y); } } } out.push([N[0].length, N[1].length, A.filter(d => d.d > 90 && d.o > .1 && d.o < .9).length]); return { A, out }; };
  R.bridge = (s, X) => {
    const g = group(s, X), GY = .22, ZD = .58, L0 = -1.22, L1 = -.60, R0 = -.12, R1 = .50, MX = -.36, hump = x => .225 * smooth(clamp((.56 - abs(x - MX)) / .34, 0, 1)); slab(s, g, 1.78, .10, 2 * ZD + .06, MX, .05, 0, 'white'); slab(s, g, 1.784, .007, 2 * ZD + .064, MX, .092, 0, lamp(s, 0x12b5d6)); slab(s, g, 1.72, .06, 2 * ZD, MX, .13, 0, 'dark'); const sl = own(s, 'soil'), gA = own(s, 'moss'), gB = own(s, 'moss'); [[L0, L1, gA], [R0, R1, gB]].forEach(([a, b, m]) => { slab(s, g, b - a, GY - .172, 2 * ZD, (a + b) / 2, (GY + .138) / 2, 0, sl); const p = new T.PlaneGeometry(b - a, 2 * ZD, 40, 60).rotateX(-PI / 2), q = p.attributes.position; for (let i = 0; i < q.count; i++) { const e = min((b - a) / 2 - abs(q.getX(i)), ZD - abs(q.getZ(i))); q.setY(i, .012 * nz(q.getX(i) * .8, .3, q.getZ(i) * .8) * lin(e, 0, .06) - .011 * (1 - step(e, -.001, .02))); } p.computeVertexNormals(); g.add(K.mesh(lit(p), m, [(a + b) / 2, GY, 0])); });
    const rdM = plain(s, 0x3a4046); rdM.roughness = .9; slab(s, g, R0 - L1, .04, 2 * ZD, MX, .165, 0, rdM); const wl = plain(s, 0xf4f6f6); [L1 + .03, R0 - .03].forEach(x => slab(s, g, .007, .002, 2 * ZD, x, .186, 0, wl)); for (let i = 0; i < 9; i++) [-.12, .12].forEach(q => slab(s, g, .006, .002, .06, MX + q, .186, -ZD + .08 + i * .125, wl)); slab(s, g, .030, .030, 2 * ZD, MX, .20, 0, 'steel');
    /* fences keep the deer off the road */
    const FE = rods(s, g, 200, K.material('steel'), 6); let fk = 0; [L1 - .02, R0 + .02].forEach(x => { for (let i = 0; i <= 18; i++) { const z = -ZD + .02 + i * (2 * ZD - .04) / 18; FE.put(fk++, [x, GY - .01, z], [x, GY + .10, z], .0032); } [.03, .06, .09].forEach(h => FE.put(fk++, [x, GY + h, -ZD + .02], [x, GY + h, ZD - .02], .0014)); }); FE.done();
    const BG = new T.Group(), BW = .34, sh = new T.Shape(), gm = own(s, 'moss'), con = K.material('white'); g.add(BG); sh.moveTo(MX - .56, GY - .02); for (let i = 0; i <= 50; i++) { const x = MX - .56 + 1.12 * i / 50; sh.lineTo(x, GY + hump(x)); } sh.lineTo(MX + .56, GY - .02); sh.lineTo(MX + .225, GY - .035); for (let i = 0; i <= 30; i++) { const a = i / 30 * PI; sh.lineTo(MX + .225 * cos(a), GY - .035 + .215 * pow(sin(a), .55)); } sh.lineTo(MX - .56, GY - .02); BG.add(K.mesh(lit(new T.ExtrudeGeometry(sh, { depth: BW, bevelEnabled: false, curveSegments: 1 }).translate(0, 0, -BW / 2)), con)); const tp = new T.PlaneGeometry(1.12, BW - .02, 70, 8).rotateX(-PI / 2), tq = tp.attributes.position; for (let i = 0; i < tq.count; i++) tq.setY(i, GY + hump(tq.getX(i) + MX) + .008); tp.computeVertexNormals(); BG.add(K.mesh(lit(tp), gm, [MX, 0, 0])); const bu = own(s, 'gleaf'); bu.color.setHex(0x4f8a34); const BU = many(s, BG, lit(new T.IcosahedronGeometry(1, 1)), bu, 90, true); for (let i = 0; i < 90; i++) { const x = MX + .50 * (2 * rn2(i) - 1), q = i % 2 ? 1 : -1, k = .010 + .012 * rn2(i + 5); BU.set(i, mat(x, GY + hump(x) + .012, q * (BW / 2 - .022 - .012 * rn2(i + 9)), i, i, 0, k, k * 1.2, k)); } BU.done();
    const TR = [], tr = (x, z, h) => TR.push([x, z, h]); [[-1.14, -.50, .56], [-.98, -.52, .66], [-.82, -.50, .54], [-.69, -.52, .46], [-1.15, -.33, .50], [-1.00, -.36, .58], [-.86, -.34, .46], [-1.16, -.15, .44], [-1.03, -.19, .48], [-1.17, .03, .38]].forEach(([x, z, h]) => { tr(x, z, h); tr(2 * MX - x, z, h * .97); }); const fm = own(s, 'vgen'), FT = copies(s, g, 'deer', 'fir', TR.length, { vgen: fm }); fm.side = T.DoubleSide; TR.forEach(([x, z, h], i) => { FT.L.forEach(l => { l.o.setColorAt(i, hue(i % 3 ? 0xffffff : 0xd8e8c8)); l.o.castShadow = true; }); FT.set(i, mat(x, GY - .01, z, 0, i * 1.7, 0, h)); }); FT.done(); const bl = own(s, 'gleaf'); bl.color.setHex(0x5a9a34); const GS = many(s, g, lit(new T.PlaneGeometry(.005, 1, 1, 3).translate(0, .5, 0)), bl, 900); for (let i = 0; i < 900; i++) { const q = i % 2; GS.set(i, mat(lerp(q ? R0 + .04 : L0 + .01, q ? R1 - .01 : L1 - .04, rn2(i)), GY, lerp(-ZD + .02, ZD - .02, rn2(i + 3000)), .3 * (rn2(i + 1) - .5), i, .4 * (rn2(i + 3) - .5), 1, .014 + .020 * rn2(i + 8), 1)); } GS.done();
    const NC = 10, CA = copies(s, g, 'deer', 'car', NC), cc = [0xd8342c, 0xf4f4f0, 0x2a5fa8, 0x2c3238, 0xf0b428, 0x8a9298, 0x3a8a5a].map(hue); CA.L.forEach(l => { if (l.o.material === K.material('vcar')) for (let i = 0; i < NC; i++) l.o.setColorAt(i, cc[i % 7]); l.o.castShadow = true; });
    const ND = 40, DS = copies(s, g, 'deer', 'deer', ND), DW = copies(s, g, 'deer', 'walk', ND), CO = many(s, g, lit(new T.TorusGeometry(1, .34, 10, 24)), (() => { const m = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }); s.own.push(m); return m; })(), ND), PLT = many(s, g, cyl(1, 1, 28), CO.o.material, ND); [DS, DW].forEach(q => q.L.forEach(l => { l.o.castShadow = true; })); const SN = many(s, g, sph(.005, 6, 5), lamp(s, 0xffffff), 160);
    const cY = hue(0xffb400), cB = hue(0x2a8cf0), cM = hue(0x34c46a), c1 = new T.Color(), home = (sd, k) => { const c = k % 4, rw = floor(k / 4), x = -.70 - .135 * c - .03 * (rw % 2), z = .50 - .135 * rw + .02 * sin(k * 3); return [sd ? 2 * MX - x : x, z]; }, TY = 1.10, DH = .165;
    const r = base({ g, at: { l: no, r: no, b: no, m: no, w: no }, own: { init(P) { r.S = LAB.DEER(P); }, end: () => T0 + 12 * TY, draw(t) { const P = r.P, u = max(0, (t - T0) / TY), y = r.y = min(12, floor(u + 1e-6)), f = r.f = u - y; BG.visible = P.b === 'yes'; const sn = r.sn = P.w === 'hard' ? step(u, 3.1, 3.6) * (1 - step(u, 4.4, 5.2)) : 0; tint([gA], sn * 1, 0xffffff); gA.emissive && (gA.emissive.setHex(0xdfe9ee), gA.emissiveIntensity = .75 * sn); for (let i = 0; i < 160; i++) { const v = (rn2(i) + t * .35) % 1; SN.put(i, lerp(L0, L1, rn2(i + 3)) + .02 * sin(t * 2 + i), lerp(.95, GY, v), lerp(-ZD, ZD, rn2(i + 9)), sn > .05 && i < 160 * sn ? 1 : 0); } SN.done(); for (let i = 0; i < NC; i++) { const q = i % 2 ? 1 : -1, ln = floor(i / 2) % 2, v = ((i * .23 + t * (.55 + .10 * ln)) % 1), z = q * lerp(-ZD + .08, ZD - .08, v), e = min(1, min(v, 1 - v) * 14); CA.set(i, mat(MX + q * (ln ? .165 : .075), .186, z, 0, q > 0 ? -PI / 2 : PI / 2, 0, .40 * max(.001, e))); } CA.done();
      for (let i = 0; i < ND; i++) { DS.set(i); DW.set(i); CO.set(i); PLT.set(i); } let k = 0, ks = 0, kw = 0; const n = [0, 0, 0]; r.S.A.forEach(d => { const bo = d.b < 0 ? 1 : step(u, d.b + .75, d.b + 1.0), al = 1 - step(u, d.d + .45, d.d + .75); if (bo * al < .01 || k >= ND) return; let sd = d.s0, kk = d.k0, mv = null; d.m.forEach(m => { if (u >= m.y + .92) { sd = m.to; kk = m.k; } else if (u >= m.y) mv = m; }); let [x, z] = home(sd, kk), a = d.id * 1.7 + .3 * sin(t * .3 + d.id), hy = 0, go = false; if (mv) { const b = home(mv.to, mv.k), q = lin(u - mv.y, .02 + .10 * mv.j, .72 + .10 * mv.j), dr = mv.to ? 1 : -1, zz = dr * .055, pts = [[x, z], [MX - dr * .50, zz], [MX + dr * .50, zz], b], ds = [0, 0, 0].map((_, i) => hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1])); let e = q * (ds[0] + ds[1] + ds[2]), i = 0; while (i < 2 && e > ds[i]) { e -= ds[i]; i++; } const w = min(1, e / ds[i]); if (q > 0 && q < 1) { a = -Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]); go = true; } x = lerp(pts[i][0], pts[i + 1][0], w); z = lerp(pts[i][1], pts[i + 1][1], w); if (abs(z) < BW / 2) hy = hump(x) + .008; } const age = d.b < 0 ? 1 : .55 + .45 * smooth((u - d.b - .8) / 1.5), h = DH * bo * al * age, yy = GY + .003 + hy; if (go && floor(t * 9 + d.id) % 2) DW.set(kw++, mat(x, yy, z, 0, a, 0, h)); else DS.set(ks++, mat(x, yy, z, 0, a, 0, h)); if (d.o < .5) c1.copy(cY).lerp(cM, min(1, d.o * 3)); else c1.copy(cB).lerp(cM, min(1, (1 - d.o) * 3)); CO.o.setColorAt(k, c1); PLT.o.setColorAt(k, c1); CO.set(k, mat(x + .315 * h * cos(a), yy + .735 * h, z - .315 * h * sin(a), 0, a + PI / 2, 0, .075 * h)); M.compose(V1.set(x + .315 * h * cos(a), yy + .735 * h, z - .315 * h * sin(a)), Q.setFromEuler(Eu.set(0, a, .95, 'YXZ')).multiply(new T.Quaternion().setFromAxisAngle(UP, PI / 2)), V2.setScalar(.082 * h)); Eu.order = 'XYZ'; CO.set(k, M); PLT.set(k, mat(x, yy + .001, z, 0, 0, 0, .30 * h, .003, .30 * h)); if (bo * al > .5) { n[x < MX ? 0 : 1]++; if (d.o > .1 && d.o < .9) n[2]++; } k++; }); DS.L.forEach(l => { l.o.count = ks; l.o.visible = ks > 0; }); DW.L.forEach(l => { l.o.count = kw; l.o.visible = kw > 0; }); [DS, DW, CO, PLT].forEach(q => q.done()); [CO, PLT].forEach(q => { if (q.o.instanceColor) q.o.instanceColor.needsUpdate = true; }); r.n = n; A7(r, X, { l: [-.95, GY + .66, -.42], r: [.25, GY + .66, -.42], b: P.b === 'yes' ? [MX, GY + .28, .10] : no, m: P.b === 'yes' ? no : [MX, GY + .02, .45], w: sn > .3 ? [-.92, GY + .12, .45] : no }); } } }); return r;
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
  const E1 = T0 + 14.48, SO = { good: 'good', poor: 'poor' };
  LAB.tabs.push({
    nav: 'Sort 100 beans', title: 'Why is no bean like the other?', startLabel: 'Sort 100 beans', again: 'Sort again', hold: 2.4, table: true, tableTitle: 'Your harvests',
    explain: 'The idea: living things of one kind differ, and there are two reasons: their genes and their surroundings. The machine weighs each bean and drops it into the right tube. In front you see the lightest and the heaviest bean, enlarged. Colours show the line, that is, the genes.',
    params: [{ key: 'a', type: 'choice', label: 'The parents', def: 'mix', options: [opt('mix', 'Five different lines'), opt('pure', 'One pure line')] }, { key: 'o', type: 'choice', label: 'The soil', def: 'good', options: [opt('good', 'Good'), opt('poor', 'Poor and dry')] }, time('Move through time', E1, () => F(LAB.app.sim.n(), 0) + ' beans')],
    reads: [{ k: 'n', label: 'Beans sorted', c: 'cyan' }, { k: 'm', label: 'Average', c: 'amber' }, { k: 'l', label: 'Lightest', c: 'teal' }, { k: 'h', label: 'Heaviest', c: 'net' }],
    steps: ['Which tubes fill up most: those at the ends or in the middle?', 'Look at the colours. Which line has the heaviest beans?', 'Choose one pure line. All these beans have the same genes. Are they all equal?', 'Compare the two hills. Which one is wider, and why?', 'Choose poor soil. What happens to the hill? Have the genes changed?'],
    remember: ['Variation: the living things of one kind differ from each other.', 'One cause is the genes, which are inherited. The other is the surroundings: soil, water, light, food.', 'Most are near the average. Very small and very large ones are rare.'],
    auto: [{ set: { a: 'mix', o: 'good' }, say: 'Five lines together: a wide hill.' }, { set: { a: 'pure', o: 'good' }, say: 'The same genes: a narrow hill, but still not all equal.' }, { set: { a: 'pure', o: 'poor' }, say: 'The same genes in poor soil: the whole hill moves to the left.' }],
    note: 'After the experiments of Wilhelm Johannsen with pure lines of beans (about 1903). The weights here are assumed values that fit common beans; the effect of poor soil is an estimate. The beans in the machine are enlarged about six times, and their fall is calculated with 9.8 m/s² for this size. The colours are only marks for the lines.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.beans(s, 0), mon = s.display(...D), got = {}, mix = () => s.P.a === 'mix', mg = v => F(v, 0) + ' mg';
      Object.assign(s, std(s, got, () => r.end()), VIEW, { n: () => r.n || 0, targets: () => [r.g], after() { if (manual()) { r.draw(s.t); const k = s.P.a + s.P.o; delete got[k]; got[k] = [mix() ? 'five lines' : 'pure line', SO[s.P.o], mg(r.mean), mg(r.hi.w - r.lo.w)]; } },
        sync() { r.draw(s.t); const c = r.c; mon.set([s.P.a, s.P.o, r.n].join(), (g, W, H) => { const x = 60, y = 92, w = W - 120, h = 300, mx = mix() ? 20 : 48; LAB.txt(g, 'Beans in each tube', 48, 46, 44, C.T, 760, 'left'); g.fillStyle = '#0d2434'; g.fillRect(x, y, w, h); c.forEach((n, i) => { const q = w / 12, k = h * .86 * n / mx; g.fillStyle = '#35c6ee'; g.fillRect(x + i * q + 5, y + h - k, q - 10, k); if (n) LAB.txt(g, String(n), x + (i + .5) * q, y + h - k - 20, 32, '#ffffff', 760); }); LAB.txt(g, '200 mg', x, y + h + 28, 34, C.M, 650, 'left'); LAB.txt(g, '800 mg', x + w, y + h + 28, 34, C.M, 650, 'right'); if (r.n) { const a = x + w * (r.mean - 200) / 600; g.fillStyle = '#ffc93c'; g.fillRect(a - 3, y, 6, h); } LAB.txt(g, r.n ? 'AVERAGE ' + mg(r.mean).toUpperCase() : 'READY', W / 2, H - 54, 54, C.E, 800); }); },
        read() { const o = r.lo, q = r.hi, poor = s.P.o === 'poor'; return { r: { n: r.n + ' of 100', m: r.n ? mg(r.mean) : '–', l: o ? mg(o.w) : '–', h: q ? mg(q.w) : '–' }, table: { head: ['Parents', 'Soil', 'Average', { t: 'Spread', c: 'amber' }], rows: LAST(got, 4, ['–', '–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'A hundred beans from one harvest', mix() ? 'They come from five lines with different genes.' : 'They come from one pure line. All have the same genes.'] : s.done ? [eq(s), mix() ? 'A wide hill: genes and surroundings' : 'A narrow hill: only the surroundings', poor ? `In poor soil the average is only ${mg(r.mean)}. The genes are the same as in good soil.` : mix() ? `From ${mg(o.w)} to ${mg(q.w)}. The lines differ in their genes, and every bean had its own place in the sun.` : `From ${mg(o.w)} to ${mg(q.w)}, although all genes are the same. Each pod got a little more or less light, water and food.`] : r.n < 30 ? ['equation', 'The machine weighs every bean', 'Each one falls into the tube for its weight.'] : ['equation', 'A hill is growing', 'Most beans are near the average.'] }; },
        labels: [{ cls: 'teal', pr: 8, text: () => 'Lightest: ' + (r.lo ? mg(r.lo.w) : ''), at: vec(() => r.at.s), lift: 14 }, { cls: 'net', pr: 8, text: () => 'Heaviest: ' + (r.hi ? mg(r.hi.w) : ''), at: vec(() => r.at.b), lift: 14 }, { cls: 'gold', pr: 9, text: 'Most weigh about this much', at: vec(() => r.at.c), lift: 16 }, { cls: 'cyan', pr: 6, text: 'Each bean is weighed here', at: vec(() => r.at.h), lift: 6 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 2 ---------- */
  const E2 = T0 + 12 * 1.15 + .9, WN = { big: 'biggest', rand: 'any', small: 'smallest' };
  LAB.tabs.push({
    nav: 'Breed maize', title: 'How did a wild grass become maize?', startLabel: 'Breed 12 generations', again: 'Breed again', hold: 2.4, table: true, tableTitle: 'Your fields',
    explain: 'The idea: people can change a plant by choosing the parents. In every generation two of the eight ears light up. Only their seeds are sown. The next ears are their children. This works only if the ears differ in their genes.',
    params: [{ key: 'w', type: 'choice', label: 'Sow the seeds of', def: 'big', options: [opt('big', 'The biggest ears'), opt('rand', 'Any ears'), opt('small', 'The smallest')] }, { key: 'f', type: 'choice', label: 'The plants in the field', def: 'var', options: [opt('var', 'Have different genes'), opt('copy', 'Are all copies')] }, time('Move through the generations', E2, () => 'generation ' + LAB.app.sim.y())],
    reads: [{ k: 'y', label: 'Generation', c: 'cyan' }, { k: 'm', label: 'Average ear', c: 'amber' }, { k: 'b', label: 'Biggest ear', c: 'net' }, { k: 'd', label: 'Change so far', c: 'teal' }],
    steps: ['Look at the wild ancestor in front. How many rows of grains does it have?', 'Always sow the biggest. How long are the ears after 12 generations?', 'Now sow any ears. Is there a clear direction?', 'Sow the smallest. What do you get?', 'Choose copies and sow the biggest. Why does nothing change now?'],
    remember: ['Breeding means: people choose which plants or animals become parents.', 'Selection needs variation. It works on differences in the genes.', 'If all plants are copies, there is nothing to choose from. That is why old and wild kinds are worth keeping.'],
    auto: [{ set: { w: 'big', f: 'var' }, say: 'Always the biggest: longer ears in every generation.' }, { set: { w: 'rand', f: 'var' }, say: 'Without a choice there is no clear direction.' }, { set: { w: 'big', f: 'copy' }, say: 'Copies: choosing does not help.' }],
    note: 'Maize comes from teosinte, a wild grass in the Balsas valley in Mexico; people began to breed it about 9,000 years ago. Its ear has two rows of grains in hard cases, modern maize has 8 to 22 rows. Cobs from about 6,250 years ago were still at most 2.5 cm long. In reality this took thousands of years; here every step is made much larger. Lengths and changes per generation are a simple model. The husks are cut short so that you can see the grains.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.maize(s, 0), mon = s.display(...D), got = {}, cm = v => F(v, 1) + ' cm', copy = () => s.P.f === 'copy', mean = y => r.S[y].mean;
      Object.assign(s, std(s, got, () => E2), VIEW, { y: () => r.y || 0, targets: () => [r.g], after() { if (manual()) { r.draw(s.t); const k = s.P.w + s.P.f; delete got[k]; got[k] = [WN[s.P.w], copy() ? 'copies' : 'different', cm(mean(0)), cm(mean(12))]; } },
        sync() { r.draw(s.t); const L = []; for (let i = 0; i <= r.y; i++) L.push([i / 12, mean(i)]); if (!r.y) L.push([.012, mean(0)]); plot(mon, [s.P.w, s.P.f, r.y].join(), { title: 'Average length of the ears in cm', min: 0, max: 25, ticks: [0, 5, 10, 15, 20, 25], unit: '12 generations', lines: [[L, '#ffc93c']], foot: `GENERATION ${r.y}: ${cm(mean(r.y)).toUpperCase()}` }); },
        read() { const y = r.y, d = mean(y) - mean(0), w = s.P.w; return { r: { y: String(y), m: cm(mean(y)), b: cm(max(...r.G.E.map(e => e.l))), d: (d > .05 ? '+' : d < -.05 ? '−' : '') + cm(Math.abs(d)) }, table: { head: ['Sown', 'Genes', 'Before', { t: 'After', c: 'amber' }], rows: LAST(got, 5, ['–', '–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'An early field of maize', 'The ears are only about 10 cm long.'] : s.done ? [eq(s), copy() ? 'No change at all' : w === 'big' ? 'Much longer ears' : w === 'small' ? 'Tiny ears' : 'No clear direction', copy() ? 'All plants have the same genes. A big ear had better soil, and its children do not inherit that.' : w === 'rand' ? 'Nobody chose. The average went up and down a little by chance.' : `Twelve times only the ${WN[w]} became parents. Small steps have added up.`] : r.pick > .5 ? ['equation', 'These two become the parents', 'Only their seeds are sown.'] : ['equation', 'Generation ' + y, copy() ? 'The ears differ a little, but only because of the soil.' : 'The children are like their parents, but not all the same.'] }; },
        labels: [{ cls: 'gold', pr: 9, text: 'Parent', at: vec(() => r.at.p), lift: 16 }, { cls: 'gold', pr: 9, text: 'Parent', at: vec(() => r.at.q), lift: 16 }, { cls: 'teal', pr: 7, text: 'Wild ancestor: teosinte, same scale', at: vec(() => r.at.t), lift: -46 }, { cls: 'net', pr: 8, text: () => 'Biggest: ' + cm(max(...r.G.E.map(e => e.l))), at: vec(() => r.at.k), lift: 14 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  const E3 = T0 + 13;
  LAB.tabs.push({
    nav: 'Finches in a drought', title: 'Who survives when only hard seeds are left?', startLabel: 'Start the year', again: 'Try again', hold: 2.4, table: true, tableTitle: 'Your islands',
    explain: 'The idea: nature chooses too. On this island the finches have beaks of different depth. In a drought the small soft seeds are soon gone. Only birds with a deep beak can crack the big hard ones. Their young inherit the deep beak.',
    params: [{ key: 'r', type: 'choice', label: 'The weather', def: 'dry', options: [opt('dry', 'A long drought'), opt('wet', 'Rain as usual')] }, { key: 'b', type: 'choice', label: 'The finches', def: 'var', options: [opt('var', 'Have different beaks'), opt('same', 'All have small beaks')] }, time('Move through time', E3, () => F(LAB.app.sim.n(), 0) + ' finches')],
    reads: [{ k: 'p', label: 'Season', c: 'cyan' }, { k: 'n', label: 'Finches', c: 'net' }, { k: 'm', label: 'Average beak depth', c: 'amber' }, { k: 's', label: 'Food', c: 'teal' }],
    steps: ['Compare the two enlarged birds. What can the right one eat that the left one cannot?', 'Watch the coloured discs on the island. Which birds disappear first?', 'Compare the average beak before and after the drought. Did any single beak grow?', 'Let it rain. Does the average change?', 'Choose only small beaks. What happens to the whole population?'],
    remember: ['Natural selection: those who fit their surroundings better survive more often and have more young.', 'A single bird does not change its beak. The population changes, because others become parents.', 'Variation helps a population to survive when the surroundings change.'],
    auto: [{ set: { r: 'dry', b: 'var' }, say: 'A drought: deep beaks have an advantage.' }, { set: { r: 'wet', b: 'var' }, say: 'With rain there is food for all, and the average stays.' }, { set: { r: 'dry', b: 'same' }, say: 'All alike: nobody can open the hard seeds.' }],
    note: 'After the study of Peter and Rosemary Grant on the island Daphne Major, Galápagos. In the drought of 1977 the finches fell from about 1,400 to a few hundred. The average beak depth was 9.2 mm before, 9.9 mm in the survivors that bred, and 9.7 mm in their young. Here 48 birds stand for all of them, and the survival of each bird follows a simple rule with some chance. The difference between the two beaks is drawn larger than it is. Blue discs: small beaks. Yellow discs: deep beaks.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.finch(s, 0), mon = s.display(...D), got = {}, dry = () => s.P.r === 'dry', same = () => s.P.b === 'same', mm = v => v ? F(v, 1) + ' mm' : '–', B0 = () => r.S.B.slice(0, 48), m0 = () => B0().reduce((a, o) => a + o.m, 0) / 48, ses = () => r.w < 1.8 ? 'before' : r.w < 8.4 ? dry() ? 'drought' : 'normal year' : 'a year later';
      Object.assign(s, std(s, got, () => E3), VIEW, { n: () => r.n || 0, targets: () => [r.g], after() { if (manual()) { r.draw(s.t); const k = s.P.r + s.P.b; delete got[k]; got[k] = [dry() ? 'drought' : 'rain', same() ? 'all small' : 'different', r.S.surv + ' of 48', mm(r.mean)]; } },
        sync() { r.draw(s.t); mon.set([s.P.r, s.P.b, r.n, F(r.mean, 2), ses()].join(), (g, W, H) => { const x = 60, y = 92, w = W - 120, h = 300, N = 9, a = Array(N).fill(0), c = a.slice(), bi = m => max(0, min(N - 1, floor((m - 7.6) / .4))), mx = same() ? 50 : 16; B0().forEach(o => a[bi(o.m)]++); r.L.forEach(m => c[bi(m)]++); LAB.txt(g, 'Birds by beak depth · line: before', 48, 46, 42, C.T, 760, 'left'); g.fillStyle = '#0d2434'; g.fillRect(x, y, w, h); for (let i = 0; i < N; i++) { const q = w / N, k = h * .92 * c[i] / mx, k0 = h * .92 * a[i] / mx; g.fillStyle = i < 4 ? '#35c6ee' : i < 5 ? '#9cc48a' : '#ffb400'; g.fillRect(x + i * q + 5, y + h - k, q - 10, k); g.strokeStyle = '#ffffff'; g.lineWidth = 4; if (k0) g.strokeRect(x + i * q + 5, y + h - k0, q - 10, k0); } LAB.txt(g, '8 mm', x + w / 9, y + h + 28, 34, C.M, 650); LAB.txt(g, '11 mm', x + w * .945, y + h + 28, 34, C.M, 650); LAB.txt(g, r.n ? `${r.n} BIRDS · AVERAGE ${mm(r.mean).toUpperCase()}` : 'NO BIRDS LEFT', W / 2, H - 54, 50, C.E, 800); }); },
        read() { const D = r.D > .5; return { r: { p: ses(), n: String(r.n), m: mm(r.mean), s: D ? 'only hard seeds' : 'many seeds' }, table: { head: ['Weather', 'Beaks', 'Survived', { t: 'Average after', c: 'amber' }], rows: LAST(got, 4, ['–', '–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', '48 finches on an island', same() ? 'All have small beaks for small seeds.' : 'Some have small beaks, some have deep ones.'] : s.done ? [eq(s), !dry() ? 'No clear change' : same() ? r.n ? 'Hardly any are left' : 'The population has died out' : 'The next finches have deeper beaks', !dry() ? 'There was food for all. A few birds died, whatever their beak was like.' : same() ? 'No bird was able to open the hard seeds. Without variation there was nothing to choose from.' : `Only ${r.S.surv} of 48 survived, most of them with deep beaks. Average before: ${mm(m0())}. Now: ${mm(r.mean)}.`] : r.w < 1.8 ? ['equation', 'A good year', 'There are small seeds everywhere.'] : dry() ? r.w < 8.4 ? ['equation', 'No rain for months', 'The small seeds are eaten. Only big, hard seeds are left.'] : ['equation', 'The rain is back', r.S.surv > 1 ? 'The survivors have young. These are like their parents.' : 'It comes too late.'] : ['equation', 'Rain as usual', 'All beaks find enough food.'] }; },
        labels: [{ cls: 'cyan', pr: 9, text: 'Small beak', at: vec(() => r.at.a), lift: 24 }, { cls: 'gold', pr: 9, text: 'Deep beak', at: vec(() => r.at.b), lift: 24 }, { cls: 'gold', pr: 8, text: 'It cracks the hard seed', at: vec(() => r.at.h), lift: -52 }, { cls: 'teal', pr: 6, text: () => r.D > .55 ? 'Drought' : 'Rain', at: vec(() => r.at.i), lift: 14 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 4 ---------- */
  const E4 = T0 + 12 * 1.05;
  LAB.tabs.push({
    nav: 'Fish for ever', title: 'How many fish can we catch without emptying the sea?', startLabel: 'Fish for 12 years', again: 'Fish again', hold: 2.4, table: true, tableTitle: 'Your fisheries',
    explain: 'The idea: a population goes on only if enough animals live long enough to have young. The boat goes out once a year. You decide how much it takes and how wide the holes in the net are. Cod need about three years to grow up.',
    params: [{ key: 'c', type: 'choice', label: 'Caught every year', def: 20, options: [opt(10, '10 %'), opt(20, '20 %'), opt(60, '60 %')] }, { key: 'n', type: 'choice', label: 'The net', def: 'wide', options: [opt('wide', 'Wide holes'), opt('fine', 'Fine holes')] }, time('Move through the years', E4, () => 'year ' + LAB.app.sim.y())],
    reads: [{ k: 'y', label: 'Year', c: 'cyan' }, { k: 'n', label: 'Fish in the sea', c: 'teal' }, { k: 'k', label: 'Last catch', c: 'net' }, { k: 't', label: 'Catch in all', c: 'amber' }],
    steps: ['Start with 20 %. Does the number of fish settle?', 'Choose 60 %. Look at the catch in year 1 and in year 12.', 'Compare the catch in all of 20 % and 60 %. Was it worth it?', 'Now use the net with fine holes. Which fish are caught too?', 'Make a rule for fishers: how much, and with which net?'],
    remember: ['Continuity: a population lasts if births make up for all losses.', 'Sustainable means: take only as much as grows again.', 'Wide holes let the young escape. They can have young themselves later.'],
    auto: [{ set: { c: 20, n: 'wide' }, say: '20 % with wide holes: the catch goes on year after year.' }, { set: { c: 60, n: 'wide' }, say: '60 %: a big catch at first, then nearly nothing.' }, { set: { c: 60, n: 'fine' }, say: 'With fine holes even the young are gone.' }],
    note: 'A simple model: 100 drawn fish stand for a whole population. One adult counts as 5 tonnes and one young fish as 1 tonne. The numbers are assumed, but the pattern is real. Off Newfoundland the mass of adult cod fell from 1.6 million tonnes in 1962 to about 100,000 tonnes in 1992. Fishing was stopped, and about 30,000 people lost their work. Fish, boat and net are not drawn to the same scale.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.cod(s, 0), mon = s.display(...D), got = {}, fine = () => s.P.n === 'fine', tn = v => num(v) + ' t';
      Object.assign(s, std(s, got, () => E4), VIEW, { y: () => min(12, (r.y || 0) + 1), targets: () => [r.g], after() { if (manual()) { r.draw(s.t); const k = s.P.c + s.P.n; delete got[k]; got[k] = [s.P.c + ' %', s.P.n, String(r.n), tn(r.tot)]; } },
        sync() { r.draw(s.t); const L = [], B = [], O = r.S.out; for (let i = 0; i <= r.y; i++) { L.push([i / 12, O[i].n0]); if (i < r.y || (r.y < 12 && r.f > .66)) B.push([i / 12 + .04, O[i].t]); } if (L.length < 2) L.push([.012, O[0].n0]); if (B.length === 1) B.push([.055, O[0].t]); plot(mon, [s.P.c, s.P.n, r.y, B.length].join(), { title: 'Blue: fish · Yellow: catch in tonnes', min: 0, max: 210, ticks: [0, 50, 100, 150, 200], unit: '12 years', lines: [[L, '#5fd0f0'], [B, '#ffc93c']], foot: `CATCH IN ALL: ${tn(r.tot).toUpperCase()}` }); },
        read() { const c = s.P.c, n = r.n, y = min(12, r.y + 1); return { r: { y: String(y), n: String(n), k: r.tot ? tn(r.yr) : '–', t: tn(r.tot) }, table: { head: ['Caught', 'Holes', 'Fish left', { t: 'Catch in all', c: 'amber' }], rows: LAST(got, 6, ['–', '–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'A sea full of cod', '100 fish, old and young.'] : s.done ? [eq(s), c === 60 ? n < 2 ? 'The sea is empty' : 'Almost nothing is left' : fine() && c === 20 ? 'It gets less and less' : 'The population goes on', c === 60 ? `The first catch was huge: ${tn(r.S.out[0].t)}. The last one was ${r.S.out[11].t ? 'only ' + tn(r.S.out[11].t) : 'zero'}.` + (fine() ? ' The young were caught before they could have young.' : '') : fine() && c === 20 ? `The fine net takes the young as well. Only ${n} fish are left.` : `${n} fish are left, and next year there is a good catch again.`] : r.f > .12 && r.f < .62 ? ['equation', 'The net is out', fine() ? 'Young and old fish are caught.' : 'The young slip through the wide holes.'] : r.f >= .7 ? ['equation', 'Young fish hatch', 'The fewer adults there are, the fewer young there will be.'] : ['equation', 'The catch comes on board', 'What is left in the sea must be enough to go on.'] }; },
        labels: [{ cls: 'cyan', pr: 7, text: () => 'Year ' + min(12, r.y + 1), at: vec(() => r.at.b), lift: 20 }, { cls: 'gold', pr: 8, text: () => fine() ? 'Net with fine holes' : 'Net with wide holes', at: vec(() => r.at.n), lift: -44 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  const E5 = T0 + 12 * 1.10;
  LAB.tabs.push({
    nav: 'A bridge for deer', title: 'What can a green bridge save?', startLabel: 'Start 12 years', again: 'Start again', hold: 2.4, table: true, tableTitle: 'Your landscapes',
    explain: 'The idea: populations last better if they are connected. A motorway cuts a wood in two. The deer on the left wear yellow collars, those on the right blue ones. Young with parents from both sides get a green collar: new mixes of genes.',
    params: [{ key: 'b', type: 'choice', label: 'Over the motorway', def: 'yes', options: [opt('yes', 'A green bridge'), opt('no', 'Nothing')] }, { key: 'w', type: 'choice', label: 'Winter in year 4', def: 'hard', options: [opt('hard', 'Very hard on the left'), opt('mild', 'Mild')] }, time('Move through the years', E5, () => 'year ' + LAB.app.sim.y())],
    reads: [{ k: 'y', label: 'Year', c: 'cyan' }, { k: 'l', label: 'Deer on the left', c: 'amber' }, { k: 'r', label: 'Deer on the right', c: 'teal' }, { k: 'm', label: 'From both sides', c: 'net' }],
    steps: ['Let the deer use the bridge. When do you see the first green collars?', 'Watch the hard winter in the left wood. What happens afterwards?', 'Take the bridge away and try the same winter again.', 'Choose a mild winter without a bridge. Do the colours ever mix?', 'Where in your area are animals cut off by a road or a town?'],
    remember: ['Roads, towns and fields can cut a population into small pieces.', 'A small piece can die out by one hard winter or one illness. Animals from outside can settle there again.', 'Movement also brings new gene mixes. That keeps the variation high.'],
    auto: [{ set: { b: 'yes', w: 'hard' }, say: 'With a bridge the empty wood is settled again.' }, { set: { b: 'no', w: 'hard' }, say: 'Without a bridge it stays empty.' }, { set: { b: 'no', w: 'mild' }, say: 'Two separate herds: the colours never mix.' }],
    note: 'Banff and two neighbouring national parks in Canada have 49 crossings for wild animals. With fences, collisions with animals fell by more than 80 %, for deer and elk by over 96 %. The numbers of deer, births and crossings here are a simple model. The deer are drawn larger than the cars and trees would allow. It takes real animals some years to get used to a new bridge.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.bridge(s, 0), mon = s.display(...D), got = {}, br = () => s.P.b === 'yes', hard = () => s.P.w === 'hard';
      Object.assign(s, std(s, got, () => E5), VIEW, { y: () => min(12, (r.y || 0) + 1), targets: () => [r.g], after() { if (manual()) { r.draw(s.t); const k = s.P.b + s.P.w; delete got[k]; got[k] = [br() ? 'yes' : 'no', s.P.w, String(r.n[0]), String(r.n[2])]; } },
        sync() { r.draw(s.t); const O = r.S.out, L = [], Q = [], G = []; for (let i = 0; i <= r.y; i++) { L.push([i / 12, O[i][0]]); Q.push([i / 12, O[i][1] + .45]); G.push([i / 12, O[i][2]]); } if (!r.y) [L, Q, G].forEach(q => q.push([.012, q[0][1]])); plot(mon, [s.P.b, s.P.w, r.y, ...r.n].join(), { title: 'Yellow: left · Blue: right · Green: both', min: 0, max: 20, ticks: [0, 5, 10, 15, 20], unit: '12 years', lines: [[Q, '#5fb0ff'], [L, '#ffc93c'], [G, '#5fe08a']], foot: `YEAR ${min(12, r.y + 1)}: ${r.n[0]} LEFT, ${r.n[1]} RIGHT` }); },
        read() { const [a, b, c] = r.n, u = r.y + r.f; return { r: { y: String(min(12, r.y + 1)), l: String(a), r: String(b), m: String(c) }, table: { head: ['Bridge', 'Winter', 'Left', { t: 'From both sides', c: 'amber' }], rows: LAST(got, 4, ['–', '–', '–', '–']) }, verdict: s.t <= T0 ? ['equation', 'One wood, cut by a motorway', br() ? 'A bridge with grass and bushes joins the two sides.' : 'Fences keep the deer off the road. Nobody can cross.'] : s.done ? [eq(s), hard() ? br() ? 'The left wood is alive again' : 'The left wood is still empty' : br() ? 'One population with many mixes' : 'Two populations that never meet', hard() ? br() ? 'After the winter some deer came over the bridge and had young there.' : 'All deer there died in year 4, and no others can get there.' : br() ? `${c} of ${a + b} deer have ancestors from both sides.` : 'Both herds are small. In small herds relatives mate more often, and variation gets lost over time.'] : r.sn > .3 ? ['equation', 'A very hard winter on the left', 'Deep snow, no food. The herd there dies.'] : hard() && u > 4.4 && !br() ? ['equation', 'The snow is gone, the wood is empty', 'There is food again, but nobody comes.'] : hard() && u > 4.4 && u < 8 ? ['equation', 'Settlers from the other side', 'They cross the bridge and find plenty of food.'] : br() ? ['equation', 'Deer cross the bridge', 'Some have young on the other side.'] : ['equation', 'Each herd stays on its own side', 'Look at the collars: yellow left, blue right.'] }; },
        labels: [{ cls: 'gold', pr: 6, text: () => 'Left wood: ' + r.n[0], at: vec(() => r.at.l), lift: 10 }, { cls: 'cyan', pr: 6, text: () => 'Right wood: ' + r.n[1], at: vec(() => r.at.r), lift: 10 }, { cls: 'teal', pr: 8, text: 'Green bridge', at: vec(() => r.at.b), lift: 34 }, { cls: 'net', pr: 7, text: 'Motorway with fences', at: vec(() => r.at.m), lift: 20 }, { cls: 'net', pr: 9, text: 'Hard winter', at: vec(() => r.at.w), lift: -34 }] });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 ---------- */
  const ABC = ['A', 'B', 'C'], KEYS = [1, 2, 3, 4, 5], won = new Set(), MIS = {
    1: { n: 'Same genes', g: 'beans', P: { a: 'pure', o: 'good' }, q: 'All these beans have the same genes. Why do they not weigh the same?', o: ['Different surroundings', 'Different parents', 'The machine is wrong'], ok: 0, why: 'One pod had more light, another more water. The surroundings make living things differ, too.', no: 'They come from one pure line. What else can differ?' },
    2: { n: 'The copied field', g: 'maize', P: { w: 'big', f: 'copy' }, q: 'A farmer always sows the biggest ears, but nothing changes. Why?', o: ['The ears are too big', 'All plants are copies', 'It is the wrong soil'], ok: 1, why: 'Selection needs differences in the genes. Copies have none.', no: 'Compare the children with their parents.' },
    3: { n: 'The new beaks', g: 'finch', P: { r: 'dry', b: 'var' }, q: 'After the drought the average beak is deeper. What happened?', o: ['The beaks grew by use', 'New birds flew in', 'Deep beaks survived more'], ok: 2, why: 'No single beak changed. Birds with deep beaks survived and passed them on.', no: 'Watch which birds disappear.' },
    4: { n: 'The empty net', g: 'cod', P: { c: 60, n: 'fine' }, q: 'The fishers take 60 % with a fine net. What would help the fish most?', o: ['A faster boat', 'Take less, wide holes', 'Fish in the evening'], ok: 1, why: 'Then enough fish grow up and have young. The population can go on.', no: 'Who is missing in the sea after some years?' },
    5: { n: 'The empty wood', g: 'bridge', P: { b: 'no', w: 'hard' }, q: 'The left wood stays empty although there is food again. What is missing?', o: ['A way across', 'More snow', 'More cars'], ok: 0, why: 'A connection lets animals settle there again and brings new genes.', no: 'What keeps the other deer away?' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'Will they go on?', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems about differences and about populations that last. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['Genes and surroundings make living things differ. Selection needs differences in the genes.', 'A population lasts if enough young grow up and if it is connected with others.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'Why do they differ?', 'Why does nothing change?', 'What happened to the beaks?', 'What would help?', 'What is missing?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5.',
    build() {
      const s = LAB.stage(), mon = s.display(...D), m = () => MIS[s.P.k], good = () => s.P.ans === m().ok, rig = {}, make = k => { const n = MIS[k].g; let r = rig[n]; if (!r) { r = rig[n] = LAB.rigs[n](s, 0); const st = r.start; r.start = () => st(Object.assign({}, MIS[s.P ? s.P.k : k].P)); r.start(); r.draw(0); } return r; }, cur = () => make(s.P ? s.P.k : 1), show = () => { const c = cur(); for (const k in rig) rig[k].g.visible = rig[k] === c; };
      const L = { 1: () => ['Lightest', 's', 'Heaviest', 'b'], 2: () => ['Parent', 'p', 'Parent', 'q'], 3: () => ['Deep beak', 'b', 'Small beak', 'a'], 4: () => ['Fine net', 'n', 'Boat', 'b'], 5: () => ['Left wood', 'l', 'Right wood', 'r'] }, lab = i => ({ text: () => L[s.P.k]()[i], at: vec(() => cur().at[L[s.P.k]()[i + 1]] || no) });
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
  const PAGES = ['beans', 'maize', 'finch', 'cod', 'bridge', 'challenge'];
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
    if (!['deck', 'bank', 'arm', 'screen', 'bean', 'maize', 'finch', 'cod', 'deer'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

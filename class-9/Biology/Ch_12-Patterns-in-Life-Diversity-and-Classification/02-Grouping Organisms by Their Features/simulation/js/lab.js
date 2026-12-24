/* Grouping Organisms by Their Features. Needs three.js r128 (three.min.js). Includes the three.js r128 OrbitControls add-on (MIT). */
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
    if (d.c) g.setAttribute('col', new T.BufferAttribute(new Uint8Array(bytes(d.c)), 3, true)); g.setIndex(new T.BufferAttribute(d.b ? new Uint32Array(bytes(d.i)) : new Uint16Array(bytes(d.i)), 1)); g.computeBoundingSphere(); g.userData.shared = true; d.p = d.n = d.a = d.i = d.c = null; return d._g = g;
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
  const NOISE = 'float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}';
  const wood = (m, a, b, ring, amt, streak) => { const A = new T.Color(a), B = new T.Color(b), v = c => `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`; return patch(m, 'wood' + a + ring, { vh: 'varying vec3 vPw;', v: 'vPw=position;', fh: 'varying vec3 vPw;' + NOISE, f: `{vec3 q=vPw*vec3(1.3,1.,1.);float w=n3(q*vec3(1.6,5.,5.))*${streak.toFixed(2)};float x=(q.y+q.z*.35)*${ring.toFixed(1)}+w*6.;float k=.5+.5*sin(x*6.2832);float fw=fwidth(x);k=mix(k,.5,smoothstep(.35,.9,fw));float fi=n3(vPw*vec3(9.,240.,240.));fi=mix(fi,.5,smoothstep(.3,1.,fwidth(vPw.y*240.)+fwidth(vPw.z*240.)));float s=n3(q*vec3(1.1,16.,16.)+7.);diffuseColor.rgb=mix(${v(A)},${v(B)},clamp(pow(k,2.)*${amt.toFixed(2)}+(fi-.5)*.35+(s-.4)*.55,0.,1.));}` }); };
  /* grain and colour changes calculated from the position on the model */
  const tex = (m, id, f) => patch(m, id, { vh: 'varying vec3 vPw;', v: 'vPw=position;', fh: 'varying vec3 vPw;' + NOISE, f });
  /* clear glass on white: nearly invisible face-on, darker towards its edges, bright where it reflects a lamp */
  const glass = K.glass = (m, base, edge, pw = 2.2) => patch(m, 'glass' + base + edge + pw, { pre: `{float fr=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),${pw.toFixed(2)});float sp=dot(reflectedLight.directSpecular+reflectedLight.indirectSpecular,vec3(.333));vec3 tint=mix(diffuse,diffuse*.30,fr);float a=mix(${base.toFixed(3)},${edge.toFixed(3)},fr);float w=clamp(sp*.42,0.,.75);gl_FragColor=vec4(mix(tint,vec3(1.25),w/(w+a+1e-4)),clamp(a+w*(1.-a),0.,1.));}` });
  const P = o => new T.MeshPhysicalMaterial(o), S = o => new T.MeshStandardMaterial(o), D2 = T.DoubleSide;
  /* colours painted on the corners of the model, fine grain and small bumps calculated from the position */
  const BUMP = 'varying vec3 vPw;' + NOISE + 'vec3 bumpN(vec3 n,float h){vec3 p=-vViewPosition,sx=dFdx(p),sy=dFdy(p),r1=cross(sy,n),r2=cross(n,sx);float d=dot(sx,r1)*(float(gl_FrontFacing)*2.-1.);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*n-g);}';
  const vc = (m, id, grain = '', bump = '') => patch(m, 'vc' + id, { vh: 'attribute vec3 col;varying vec3 vCol;varying vec3 vPw;', v: 'vCol=col;vPw=position;', fh: 'varying vec3 vCol;' + BUMP, f: 'diffuseColor.rgb=pow(vCol,vec3(2.2));' + grain, nm: bump && `{float h=0.;float px=length(fwidth(vPw));${bump}normal=bumpN(normal,h);}` });
  K.vc = vc; const two = m => { m.side = T.DoubleSide; return m; };
  const MAT = {
    vmat: () => vc(S({ roughness: .86 }), 'mat', 'diffuseColor.rgb*=.86+.26*n3(vPw*120.);'), vsat: () => vc(P({ roughness: .46, clearcoat: .25, clearcoatRoughness: .3 }), 'sat', 'diffuseColor.rgb*=.92+.15*n3(vPw*90.);'), vwet: () => vc(P({ roughness: .26, clearcoat: .8, clearcoatRoughness: .12 }), 'wet', 'diffuseColor.rgb*=.93+.13*n3(vPw*70.);'),
    vleaf: () => two(vc(P({ roughness: .52, clearcoat: .16, clearcoatRoughness: .4 }), 'leaf', 'diffuseColor.rgb*=.88+.22*n3(vPw*110.);if(!gl_FrontFacing)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.62,.36),.16);')), vtwo: () => two(vc(S({ roughness: .72 }), 'two', 'diffuseColor.rgb*=.90+.18*n3(vPw*90.);')), wingm: () => two(vc(S({ roughness: .62 }), 'wing', 'diffuseColor.rgb*=.84+.30*n3(vPw*vec3(420.,420.,420.));')), finm: () => two(vc(P({ roughness: .34, clearcoat: .5, transparent: true, opacity: .93 }), 'fin')), feath: () => two(vc(P({ roughness: .55, clearcoat: .12, clearcoatRoughness: .4 }), 'feath', 'diffuseColor.rgb*=.90+.18*n3(vPw*260.);')),
    feath2: () => vc(P({ roughness: .50, clearcoat: .2, clearcoatRoughness: .4 }), 'feath2', 'diffuseColor.rgb*=.86+.28*n3(vPw*vec3(200.,70.,200.));', 'h=.0022*n3(vPw*vec3(170.,60.,170.))*smoothstep(.012,.003,px);'),
    fishm: () => vc(P({ roughness: .30, metalness: .25, clearcoat: .8, clearcoatRoughness: .12 }), 'fish', '{float on=smoothstep(.27,.24,vPw.x)*smoothstep(-.33,-.29,vPw.x);vec2 q=vec2(vPw.x*46.,vPw.y*46.+vPw.x*3.);float r=floor(q.y);q.x+=mod(r,2.)*.5;vec2 c=fract(q)-vec2(.62,.5);float d=length(c*vec2(1.,.95));float e=smoothstep(.42,.62,d);diffuseColor.rgb*=mix(1.,mix(1.10,.62,e),on);}', '{float on=smoothstep(.27,.24,vPw.x)*smoothstep(-.33,-.29,vPw.x);vec2 q=vec2(vPw.x*46.,vPw.y*46.+vPw.x*3.);float r=floor(q.y);q.x+=mod(r,2.)*.5;vec2 c=fract(q)-vec2(.62,.5);h=on*.0024*(1.-smoothstep(.1,.62,length(c)))*smoothstep(.02,.006,px);}'),
    frogm: () => vc(P({ roughness: .32, clearcoat: .75, clearcoatRoughness: .18 }), 'frog', 'diffuseColor.rgb*=.86+.26*n3(vPw*60.);', 'h=.010*n3(vPw*42.)*smoothstep(.03,.008,px)+.004*n3(vPw*110.)*smoothstep(.012,.004,px);'),
    elem: () => vc(S({ roughness: .84 }), 'ele', '{float w=n3(vPw*vec3(16.,64.,16.));float f=n3(vPw*90.);diffuseColor.rgb*=.74+.34*w*f+.22*n3(vPw*7.);}', '{float k=smoothstep(.02,.004,px);h=k*(.0065*abs(n3(vPw*vec3(11.,40.,11.))-.5)+.0035*abs(n3(vPw*vec3(60.,38.,60.)+4.)-.5)+.0014*n3(vPw*120.));}'),
    wormm: () => vc(P({ roughness: .28, clearcoat: .9, clearcoatRoughness: .15 }), 'worm', 'diffuseColor.rgb*=.90+.18*n3(vPw*200.);'), whalem: () => vc(P({ roughness: .36, clearcoat: .5, clearcoatRoughness: .2 }), 'whale', 'diffuseColor.rgb*=.80+.42*n3(vPw*vec3(38.,55.,55.))*n3(vPw*14.)+.12*n3(vPw*120.);'),
    yeag: () => glass(S({ color: 0xe3b36a, roughness: .06, transparent: true, depthWrite: false }), .08, .72, 1.7), blug: () => glass(S({ color: 0x3fae9a, roughness: .06, transparent: true, depthWrite: false }), .08, .72, 1.7), bluh: () => glass(S({ color: 0xd8d890, roughness: .06, transparent: true, depthWrite: false }), .08, .72, 1.7),
    scalem: () => vc(P({ roughness: .50, clearcoat: .3, clearcoatRoughness: .35 }), 'scale', '{vec2 q=vec2(vPw.x*92.,(vPw.y+abs(vPw.z))*80.);q.x+=mod(floor(q.y),2.)*.5;vec2 c=fract(q)-.5;float e=smoothstep(.28,.55,length(c))*smoothstep(.5,.2,fwidth(q.x));diffuseColor.rgb*=1.08-.42*e;}diffuseColor.rgb*=.90+.18*n3(vPw*60.);'),
    fram: () => S({ color: 0xe9eef2, roughness: .28, metalness: .55 }),
    sandm: () => vc(S({ roughness: .95 }), 'sand', 'diffuseColor.rgb*=.90+.20*n3(vPw*330.);'), snowm: () => vc(P({ roughness: .55, clearcoat: .3, clearcoatRoughness: .4 }), 'snow', 'diffuseColor.rgb*=.96+.07*n3(vPw*200.);'),
    cilm: () => S({ color: 0x9cc3d2, roughness: .5 }), flgm: () => S({ color: 0x7cba84, roughness: .5 }), bactg: () => glass(S({ color: 0x5fb59c, roughness: .10, transparent: true, depthWrite: false }), .10, .78, 1.5), parag: () => glass(S({ color: 0x86b9c8, roughness: .10, transparent: true, depthWrite: false }), .16, .85, 1.5), algag: () => glass(S({ color: 0x9ccf8a, roughness: .06, transparent: true, depthWrite: false }), .08, .72, 1.7), jelg: () => glass(S({ color: 0x8fb0e6, roughness: .08, transparent: true, depthWrite: false }), .14, .66, 1.5), wat: () => glass(S({ color: 0x3f9cc8, roughness: .04, transparent: true, depthWrite: false }), .20, .52, 1.6), iceg: () => glass(S({ color: 0x9fd2ea, roughness: .10, transparent: true, depthWrite: false }), .30, .80, 1.5), caps: () => glass(S({ color: 0x7fc4e8, roughness: .03, transparent: true, depthWrite: false }), .05, .60, 2.0),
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
    /* plant tissues, coloured like a stained slice */
    wepi: () => tex(P({ color: 0x7fae3c, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: .25 }), 'wepi', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), fepi: () => tex(P({ color: 0xc9e08c, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: .25 }), 'fepi', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), wcol: () => tex(P({ color: 0x1f7a34, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: .25 }), 'wcol', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), fcol: () => tex(P({ color: 0x86c873, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: .25 }), 'fcol', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), wpar: () => tex(P({ color: 0x8fbb58, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: .25 }), 'wpar', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), fpar: () => tex(P({ color: 0xd5e6a2, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: .25 }), 'fpar', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), wscl: () => tex(P({ color: 0x9c6236, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: .25 }), 'wscl', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), fscl: () => tex(P({ color: 0x2a140a, roughness: 0.9, clearcoat: 0, clearcoatRoughness: .25 }), 'fscl', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), wphl: () => tex(P({ color: 0xc4820c, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: .25 }), 'wphl', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), fphl: () => tex(P({ color: 0xf0c040, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: .25 }), 'fphl', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), wcam: () => tex(P({ color: 0xb8326e, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: .25 }), 'wcam', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), fcam: () => tex(P({ color: 0xee86ac, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: .25 }), 'fcam', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), wxyl: () => tex(P({ color: 0xa32a24, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: .25 }), 'wxyl', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), fxyl: () => tex(P({ color: 0x360b0a, roughness: 0.9, clearcoat: 0, clearcoatRoughness: .25 }), 'fxyl', 'diffuseColor.rgb*=0.82+0.3*n3(vPw*60.);'), oskin2: () => tex(P({ color: 0x96305c, roughness: .34, clearcoat: .6, clearcoatRoughness: .25 }), 'o2', '{float a=atan(vPw.z,vPw.x);float s=n3(vec3(cos(a)*22.,vPw.y*3.,sin(a)*22.));diffuseColor.rgb*=.60+.70*s;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.42,.24),smoothstep(.24,.33,vPw.y)*.8);}'),
    barkm: () => tex(S({ color: 0x6e543f, roughness: .92 }), 'bk', '{float a=atan(vPw.z,vPw.x);float s=n3(vec3(cos(a)*16.,vPw.y*5.,sin(a)*16.));float r=length(vPw.xz);diffuseColor.rgb*=.42+.95*s;diffuseColor.rgb*=mix(1.25,1.,smoothstep(.96,1.,r));}'),
    grassm: () => { const m = tex(P({ color: 0x3f9a24, roughness: .45, clearcoat: .3 }), 'gs', 'diffuseColor.rgb*=.70+.45*vPw.y;'); m.side = D2; return m; }, twig: () => tex(S({ color: 0x73573f, roughness: .85 }), 'tw', 'diffuseColor.rgb*=.55+.8*n3(vPw*vec3(60.,14.,60.));'), rootm: () => tex(S({ color: 0xc7a06c, roughness: .8 }), 'rt', 'diffuseColor.rgb*=.65+.6*n3(vPw*50.);'),
    rootw: () => P({ color: 0xd9cba4, roughness: .4, clearcoat: .4 }), gtip: () => P({ color: 0xc81f66, roughness: .5, clearcoat: .6, emissive: 0x7a0a3a, emissiveIntensity: .35 }), ink: () => S({ color: 0x15171c, roughness: .6 }), pick: () => S({ color: 0xd9b27a, roughness: .7 }), bamb: () => tex(P({ color: 0x86a63a, roughness: .36, clearcoat: .6 }), 'bb', 'diffuseColor.rgb*=.78+.35*n3(vPw*vec3(40.,3.,40.));'), bambin: () => S({ color: 0xe6d8a4, roughness: .7 }),
    phm: () => tex(P({ color: 0xe0a21c, roughness: .4, clearcoat: .5 }), 'ph', 'diffuseColor.rgb*=.72+.5*n3(vPw*vec3(120.,9.,120.));'), woodv: () => tex(P({ color: 0xd8ac74, roughness: .5, clearcoat: .3 }), 'wv', 'diffuseColor.rgb*=.62+.62*n3(vPw*vec3(150.,7.,150.));'), brk: () => tex(S({ color: 0x5c4634, roughness: .92 }), 'b2', '{float s=n3(vPw*vec3(60.,14.,60.));diffuseColor.rgb*=.45+.95*s;}'),
    dye: () => glass(S({ color: 0x1f5fe0, roughness: .03, transparent: true, depthWrite: false }), .50, .80, 1.6), soilg: () => glass(S({ color: 0x6b4426, roughness: .3, transparent: true, depthWrite: false }), .22, .46, 1.4), stemg: () => glass(S({ color: 0x86c440, roughness: .10, transparent: true, depthWrite: false }), .26, .90, 1.3),
    /* animal tissues */
    skinm: () => tex(P({ color: 0xa8674c, roughness: 0.52, clearcoat: 0.2, clearcoatRoughness: .22 }), 'skinm', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*70.);'),
    fatk: () => tex(P({ color: 0xd49a1c, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: .22 }), 'fatk', 'diffuseColor.rgb*=0.74+0.42*n3(vPw*60.);'),
    boneo: () => tex(P({ color: 0xcbb684, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: .22 }), 'boneo', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*60.);'),
    cartk: () => tex(P({ color: 0x4f92bd, roughness: 0.2, clearcoat: 0.9, clearcoatRoughness: .22 }), 'cartk', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*30.);'),
    amus: () => tex(P({ color: 0x8a1713, roughness: 0.36, clearcoat: .6, clearcoatRoughness: .2 }), 'amus', 'diffuseColor.rgb*=.66+.55*n3(vPw*vec3(60.,9.,60.));'),
    tendk: () => tex(P({ color: 0xcfc3a4, roughness: 0.36, clearcoat: .6, clearcoatRoughness: .2 }), 'tendk', 'diffuseColor.rgb*=.66+.55*n3(vPw*vec3(90.,12.,90.));'),
    nervk: () => tex(P({ color: 0xf0c21e, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: .22 }), 'nervk', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    artk: () => tex(P({ color: 0xb80f18, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: .22 }), 'artk', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*30.);'),
    epa: () => tex(P({ color: 0xf2a78e, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: .22 }), 'epa', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    epb: () => tex(P({ color: 0xea8f7c, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: .22 }), 'epb', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    epc: () => tex(P({ color: 0xe88572, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: .22 }), 'epc', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    epd: () => tex(P({ color: 0xd8705f, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: .22 }), 'epd', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    epe: () => tex(P({ color: 0xe6917a, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: .22 }), 'epe', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    epf: () => tex(P({ color: 0xe8bf9c, roughness: 0.5, clearcoat: 0.2, clearcoatRoughness: .22 }), 'epf', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    epg: () => tex(P({ color: 0xc08a68, roughness: 0.55, clearcoat: 0.1, clearcoatRoughness: .22 }), 'epg', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    slimek: () => tex(P({ color: 0x9fcf6a, roughness: 0.2, clearcoat: 0.9, clearcoatRoughness: .22 }), 'slimek', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    chon: () => tex(P({ color: 0xd9706a, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: .22 }), 'chon', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    colm: () => tex(P({ color: 0xdccfae, roughness: 0.36, clearcoat: .6, clearcoatRoughness: .2 }), 'colm', 'diffuseColor.rgb*=.66+.55*n3(vPw*vec3(7.,90.,90.));'),
    fibc: () => tex(P({ color: 0xe08a9c, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: .22 }), 'fibc', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    fatw: () => tex(P({ color: 0xd9982c, roughness: 0.38, clearcoat: 0.55, clearcoatRoughness: .22 }), 'fatw', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    fatm: () => tex(P({ color: 0xf0bc2c, roughness: 0.22, clearcoat: 0.9, clearcoatRoughness: .22 }), 'fatm', 'diffuseColor.rgb*=0.88+0.2*n3(vPw*14.);'),
    osteo: () => tex(P({ color: 0x4a2a18, roughness: 0.7, clearcoat: 0.1, clearcoatRoughness: .22 }), 'osteo', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    nailm: () => tex(P({ color: 0xe8a890, roughness: 0.2, clearcoat: 0.9, clearcoatRoughness: .22 }), 'nailm', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    whitem: () => tex(P({ color: 0xd9cbb0, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: .22 }), 'whitem', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    greym: () => tex(P({ color: 0x9a5f6a, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: .22 }), 'greym', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    brainm: () => tex(P({ color: 0xc87c74, roughness: 0.36, clearcoat: 0.65, clearcoatRoughness: .22 }), 'brainm', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*26.);'),
    cereb: () => tex(P({ color: 0xc98078, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: .22 }), 'cereb', 'diffuseColor.rgb*=0.8+0.32*n3(vPw*50.);'),
    bonec: () => tex(P({ color: 0xe4d3aa, roughness: 0.6, clearcoat: 0.2, clearcoatRoughness: .22 }), 'bonec', 'diffuseColor.rgb*=0.72+0.42*n3(vPw*80.);'),
    skm: () => tex(P({ color: 0xb23a34, roughness: .36, clearcoat: .6, clearcoatRoughness: .2 }), 'skm', '{float x=vPw.x*46.;float k=smoothstep(.30,.70,.5+.5*sin(x*6.2832));k=mix(k,.5,smoothstep(.3,.9,fwidth(x)));diffuseColor.rgb*=mix(.58,1.12,k)*(.86+.24*n3(vPw*vec3(7.,80.,80.)));}'), smm: () => tex(P({ color: 0xd2705a, roughness: .36, clearcoat: .6, clearcoatRoughness: .2 }), 'smm', 'diffuseColor.rgb*=.78+.36*n3(vPw*vec3(9.,70.,70.));'),
    bonem: () => tex(P({ color: 0xcdb27c, roughness: .55, clearcoat: .2 }), 'bnm', '{float d=9.;vec2 p=vPw.xy;float e=length(p);d=e;for(int i=0;i<6;i++){float a=float(i)*1.04720+.3;d=min(d,length(p-.30*vec2(cos(a),sin(a))));}float k=.5+.5*cos((d-.041)/.028*6.2832);k=mix(k,.5,smoothstep(.4,1.,fwidth(d)/.028));float edge=smoothstep(.140,.152,d);diffuseColor.rgb*=mix(1.06-.62*pow(k,4.),.62+.2*n3(vPw*40.),edge)*(.90+.16*n3(vPw*60.));}'),
    hotm: () => new T.MeshBasicMaterial({ color: 0xff5a12, toneMapped: false }), hotc: () => S({ color: 0x3a3f45, roughness: .5 }), cartg: () => glass(S({ color: 0x5fa3cc, roughness: .08, transparent: true, depthWrite: false }), .34, .86, 1.5), slime: () => glass(S({ color: 0xa8cf5a, roughness: .04, transparent: true, depthWrite: false }), .30, .70, 1.5),
    /* tissues at work */
    skmr: () => tex(P({ color: 0xb4483c, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: .22 }), 'skmr', 'diffuseColor.rgb*=.72+.45*n3(vPw*vec3(70.,9.,9.));'),
    lymph: () => tex(P({ color: 0x5f9e6a, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: .22 }), 'lymph', 'diffuseColor.rgb*=.8+.32*n3(vPw*40.);'),
    veink: () => tex(P({ color: 0x2f4f9e, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: .22 }), 'veink', 'diffuseColor.rgb*=.8+.32*n3(vPw*30.);'),
    capk: () => tex(P({ color: 0xc4252a, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: .22 }), 'capk', 'diffuseColor.rgb*=.84+.26*n3(vPw*40.);'),
    artw: () => tex(P({ color: 0xc9665a, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: .22 }), 'artw', 'diffuseColor.rgb*=.74+.45*n3(vPw*vec3(12.,60.,60.));'),
    dermm: () => tex(P({ color: 0xd98e82, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: .22 }), 'dermm', 'diffuseColor.rgb*=.74+.45*n3(vPw*vec3(26.,60.,26.));'),
    hairm: () => tex(P({ color: 0x2a1a12, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: .22 }), 'hairm', 'diffuseColor.rgb*=.8+.3*n3(vPw*90.);'),
    sweatk: () => tex(P({ color: 0x2f9fc4, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: .22 }), 'sweatk', 'diffuseColor.rgb*=.84+.26*n3(vPw*60.);'),
    clotm: () => tex(P({ color: 0x7d0f14, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: .22 }), 'clotm', 'diffuseColor.rgb*=.6+.7*n3(vPw*46.);'),
    granm: () => tex(P({ color: 0xcf5f5c, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: .22 }), 'granm', 'diffuseColor.rgb*=.7+.5*n3(vPw*40.);'),
    scabm: () => tex(P({ color: 0x3f1410, roughness: 0.6, clearcoat: 0.25, clearcoatRoughness: .22 }), 'scabm', 'diffuseColor.rgb*=.55+.8*n3(vPw*50.);'),
    fibr: () => tex(P({ color: 0xe8d2a0, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: .22 }), 'fibr', 'diffuseColor.rgb*=.85+.2*n3(vPw*50.);'),
    drop: () => glass(S({ color: 0x5fb6e6, roughness: .03, transparent: true, depthWrite: false }), .30, .85, 1.4),
    /* organs */
    stom: () => tex(P({ color: 0xc9705c, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: .2 }), 'stom', 'diffuseColor.rgb*=.76+.40*n3(vPw*vec3(16.,46.,30.));'),
    rugm: () => tex(P({ color: 0xd98478, roughness: 0.26, clearcoat: 0.9, clearcoatRoughness: .2 }), 'rugm', 'diffuseColor.rgb*=.76+.40*n3(vPw*34.);'),
    pitm: () => tex(P({ color: 0xc0604e, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: .2 }), 'pitm', 'diffuseColor.rgb*=.85+.25*n3(vPw*60.);'),
    heartm: () => tex(P({ color: 0x9c2a24, roughness: 0.32, clearcoat: 0.75, clearcoatRoughness: .2 }), 'heartm', 'diffuseColor.rgb*=.66+.55*n3(vPw*vec3(34.,12.,30.));'),
    atrm: () => tex(P({ color: 0x8a3a3c, roughness: 0.36, clearcoat: 0.7, clearcoatRoughness: .2 }), 'atrm', 'diffuseColor.rgb*=.7+.5*n3(vPw*30.);'),
    gulm: () => tex(P({ color: 0xc98a72, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: .2 }), 'gulm', 'diffuseColor.rgb*=.8+.3*n3(vPw*vec3(300.,60.,300.));'),
    livm: () => tex(P({ color: 0x7a2a1e, roughness: 0.28, clearcoat: 0.85, clearcoatRoughness: .2 }), 'livm', 'diffuseColor.rgb*=.78+.36*n3(vPw*120.);'),
    gallm: () => tex(P({ color: 0x4f8a2c, roughness: 0.28, clearcoat: 0.9, clearcoatRoughness: .2 }), 'gallm', 'diffuseColor.rgb*=.8+.3*n3(vPw*200.);'),
    colm2: () => tex(P({ color: 0xb9705c, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: .2 }), 'colm2', 'diffuseColor.rgb*=.78+.36*n3(vPw*200.);'),
    sintm: () => tex(P({ color: 0xd9907c, roughness: 0.32, clearcoat: 0.75, clearcoatRoughness: .2 }), 'sintm', 'diffuseColor.rgb*=.8+.32*n3(vPw*220.);'),
    pancm: () => tex(P({ color: 0xd9b06a, roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: .2 }), 'pancm', 'diffuseColor.rgb*=.7+.5*n3(vPw*400.);'),
    kidm: () => tex(P({ color: 0x8c2f28, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: .2 }), 'kidm', 'diffuseColor.rgb*=.8+.32*n3(vPw*200.);'),
    uretm: () => tex(P({ color: 0xe0c050, roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: .2 }), 'uretm', 'diffuseColor.rgb*=.85+.25*n3(vPw*200.);'),
    bladm: () => tex(P({ color: 0xe2b04a, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: .2 }), 'bladm', 'diffuseColor.rgb*=.82+.3*n3(vPw*150.);'),
    trach: () => tex(P({ color: 0x9fc3d6, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: .2 }), 'trach', 'diffuseColor.rgb*=.84+.26*n3(vPw*250.);'),
    pitd: () => S({ color: 0x3a1210, roughness: .9 }), lungg: () => glass(S({ color: 0xe88a94, roughness: .10, transparent: true, depthWrite: false }), .30, .85, 1.3),
    /* cells seen through a lens */
    cwall: () => tex(S({ color: 0xc48b52, roughness: .7 }), 'cw', 'diffuseColor.rgb*=.82+.34*n3(vPw*60.);'), cfloor: () => tex(S({ color: 0x86552c, roughness: .85 }), 'cf', 'diffuseColor.rgb*=.70+.55*n3(vPw*40.);'),
    pwall: () => P({ color: 0x5c9a1e, roughness: .4, clearcoat: .4 }), cyto: () => tex(P({ color: 0xa3cf4a, roughness: .3, clearcoat: .6 }), 'cy', 'diffuseColor.rgb*=.90+.14*n3(vPw*45.);'), smem: () => P({ color: 0xc65a48, roughness: .4, clearcoat: .5 }), scyto: () => tex(P({ color: 0xefa08c, roughness: .4, clearcoat: .5 }), 'sc', 'diffuseColor.rgb*=.86+.20*n3(vPw*60.);'),
    nucleus: () => tex(P({ color: 0x7347b8, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), 'nu', 'diffuseColor.rgb*=.72+.50*n3(vPw*52.);'), food: () => tex(P({ color: 0xc08a35, roughness: .5, clearcoat: .4 }), 'fo', 'diffuseColor.rgb*=.6+.7*n3(vPw*70.);'), gullet: () => P({ color: 0xd9925a, roughness: .4, clearcoat: .5 }), eyespot: () => P({ color: 0xe33a14, roughness: .3, clearcoat: .8 }),
    chloro: () => tex(P({ color: 0x1f7f2a, roughness: .4, clearcoat: .5, clearcoatRoughness: .25 }), 'ch', 'diffuseColor.rgb*=.70+.55*n3(vPw*46.);'), coli: () => tex(P({ color: 0x3f9c90, roughness: .42, clearcoat: .5 }), 'co', 'diffuseColor.rgb*=.80+.34*n3(vPw*26.);'), cilium: () => P({ color: 0x93b5ad, roughness: .4, clearcoat: .3 }), rbc: () => P({ color: 0xa80d1c, roughness: .36, clearcoat: .6, clearcoatRoughness: .25 }),
    cheek: () => tex(P({ color: 0xeda698, roughness: .42, clearcoat: .5, clearcoatRoughness: .3 }), 'ck', 'diffuseColor.rgb*=.84+.26*n3(vPw*28.);'), hairk: () => tex(P({ color: 0x6e4a30, roughness: .45, clearcoat: .4 }), 'hk', 'diffuseColor.rgb*=.8+.35*n3(vPw*vec3(14.,3.,14.));'), ooplasm: () => tex(P({ color: 0xf0bf7c, roughness: .45, clearcoat: .4 }), 'oo', 'diffuseColor.rgb*=.78+.36*n3(vPw*42.);'),
    leaf: () => { const m = tex(P({ color: 0x2d7d22, roughness: .42, clearcoat: .45, clearcoatRoughness: .35 }), 'lf', 'diffuseColor.rgb*=.80+.24*n3(vPw*22.)+.12*n3(vPw*130.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.62,.20),smoothstep(.016,.004,abs(vPw.z))*.7);'); m.side = D2; return m; }, stem: () => P({ color: 0x79ad48, roughness: .5, clearcoat: .3 }), root: () => S({ color: 0xe4cfa6, roughness: .75 }), petal: () => { const m = P({ color: 0xf5a000, roughness: .6, clearcoat: .1 }); m.side = D2; return m; }, disc: () => S({ color: 0x6a3b17, roughness: .7 }),
    heart: () => tex(P({ color: 0x9c1d1e, roughness: .34, clearcoat: .8, clearcoatRoughness: .2 }), 'hr', '{float f=n3(vPw*vec3(16.,7.,16.));diffuseColor.rgb*=.78+.34*n3(vPw*24.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.52,.22),smoothstep(.62,.80,f)*smoothstep(.30,.56,vPw.y)*.75);}'), artery: () => P({ color: 0xb8101c, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }), vein: () => P({ color: 0x1c479f, roughness: .34, clearcoat: .7, clearcoatRoughness: .2 }),
    muscle: () => tex(P({ color: 0xb8403c, roughness: .38, clearcoat: .6, clearcoatRoughness: .25 }), 'mu', '{float x=vPw.x*30.;float k=smoothstep(.25,.75,.5+.5*sin(x*6.2832));k=mix(k,.5,smoothstep(.3,.9,fwidth(x)));diffuseColor.rgb*=mix(.62,1.12,k)*(.88+.2*n3(vPw*vec3(8.,70.,70.)));}'), band: () => P({ color: 0x7d2430, roughness: .5, clearcoat: .3 }),
    amem: () => glass(S({ color: 0x86b4c4, roughness: .10, transparent: true, depthWrite: false }), .26, .88, 1.5), pmem: () => glass(S({ color: 0xd8b48c, roughness: .12, transparent: true, depthWrite: false }), .22, .85, 1.6), chmem: () => glass(S({ color: 0x9fd6a4, roughness: .08, transparent: true, depthWrite: false }), .12, .80, 1.8), zona: () => glass(S({ color: 0xb4cde6, roughness: .08, transparent: true, depthWrite: false }), .10, .80, 1.7), cwallg: () => glass(S({ color: 0xb5cf8a, roughness: .12, transparent: true, depthWrite: false }), .07, .80, 1.8), bodyg: () => glass(S({ color: 0x6fa6d0, roughness: .16, transparent: true, depthWrite: false }), .10, .62, 1.7), vac: () => glass(S({ color: 0x74c0f0, roughness: .05, transparent: true, depthWrite: false }), .30, .85, 1.5),
    broth: () => glass(S({ color: 0xe59412, roughness: .04, transparent: true, depthWrite: false }), .60, .85, 1.5),
    glass: () => glass(S({ color: 0xa9cdd3, roughness: .03, transparent: true, depthWrite: false, side: D2 }), .035, .62), clear: () => glass(S({ color: 0x8fb9d6, roughness: .06, transparent: true, depthWrite: false }), .07, .72, 1.7), water: () => glass(S({ color: 0x58b4dc, roughness: .03, transparent: true, depthWrite: false }), .34, .72, 1.6)
  }, CLEAR = ['cilm', 'flgm', 'bactg', 'parag', 'algag', 'jelg', 'wat', 'iceg', 'caps', 'lungg', 'drop', 'hotm', 'cartg', 'slime', 'dye', 'soilg', 'stemg', 'wbcg', 'waxy', 'lampg', 'glowg', 'cornea', 'liqw', 'liqi', 'sol', 'wallg', 'acell', 'pcellg', 'lysog', 'glass', 'clear', 'glow', 'water', 'amem', 'pmem', 'chmem', 'zona', 'cwallg', 'bodyg', 'vac', 'broth'], SHADED = n => !CLEAR.includes(n), MC = {};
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
      put.push({ cx, w: a.w, h: a.h, ty }); a.e.style.transform = `translate(${(cx - a.w / 2).toFixed(1)}px,${ty.toFixed(1)}px)`; const L = a.y - ty - a.h, i = a.e.lastChild, below = Math.max(0, ty - a.y); /* the line runs down to the point, or up when the label stands below it */ i.style.top = below ? -below.toFixed(0) + 'px' : ''; i.style.height = Math.max(below, L, 0).toFixed(0) + 'px'; i.style.left = K.clamp(a.x - cx + a.w / 2, 4, a.w - 4).toFixed(0) + 'px';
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
    s.display = (x, z, ry, k = 1) => { const m = K.screen(944, 556), g = new T.Group(); s.own.push(m); g.add(K.part('kit', 'display'), K.part('kit', 'screen', { screen: m })); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(k); root.add(g); s.contact('kit', x, z, ry, root, k); return m; };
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
/* The living things and the exhibits. Random places use fixed starting numbers, so every run can be repeated. */
(function () {
  const LAB = window.LAB, K = LAB.kit, T = THREE, { base, group, post, many, lit, copies } = LAB.tool, T0 = LAB.T0, R = LAB.rigs, { sin, cos, abs, PI, min, max, floor, round, sqrt, hypot, pow, exp, log10 } = Math, TAU = 2 * PI, { clamp, smooth, lerp } = K, no = [0, -9, 0];
  const M = new T.Matrix4(), Q = new T.Quaternion(), Eu = new T.Euler(), V1 = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3(), UP = new T.Vector3(0, 1, 0), mat = (x, y, z, a = 0, b = 0, c = 0, k = 1) => { Eu.set(a, b, c); Q.setFromEuler(Eu); V1.set(x, y, z); V2.set(k, k, k); return M.compose(V1, Q, V2); };
  const own = (s, n) => { const m = K.fresh(n); s.own.push(m); return m; }, sph = (r, a = 24, b = 16) => lit(new T.SphereGeometry(r, a, b)), cyl = (r, h, n = 48, r2 = r) => lit(new T.CylinderGeometry(r2, r, h, n)), block = (w, h, d, m) => K.mesh(lit(new T.BoxGeometry(w, h, d)), m), torus = (r, q) => lit(new T.TorusGeometry(r, q, 12, 96).rotateX(PI / 2)), lamp = (s, hex, o = 1) => { const m = new T.MeshBasicMaterial({ color: hex, toneMapped: false, transparent: o < 1, opacity: o, depthWrite: o === 1 }); s.own.push(m); return m; };
  const at = (g, x, y, z) => { g.updateWorldMatrix(true, false); V3.set(x, y, z).applyMatrix4(g.matrixWorld); return [V3.x, V3.y, V3.z]; };
  /* a modelled part whose materials are bent by one piece of vertex code; opt.dis: can dissolve */
  const HASH = 'uniform float uDis;', DIS = 'if(uDis>.001&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)<uDis)discard;';
  const bent = (s, set, part, id, u, v, vn, dis) => { const sw = {}; for (const n in window.LAB_ASSETS[set].geo[part]) { let m = own(s, n); if (v || vn) K.patch(m, id, { u, vh: (n === 'cilm' || n === 'flgm' ? 'attribute float ao;' : '') + Object.keys(u).map(k => `uniform float ${k};`).join(''), v, vn }); if (dis) K.patch(m, 'dis', { u: { uDis: dis }, fh: HASH, f: DIS }); sw[n] = m; } const o = K.part(set, part, sw); o.children.forEach(c => { c.frustumCulled = false; }); return o; };

  /* ---------- the living things: being(s, name) gives a group in the units of the model and draw(t) ----------
     real: metres for one model unit; box: [x0, x1, y0, y1] */
  const B = LAB.beings = {
    bacterium: { real: 2e-6, box: [-1.68, .5, -.22, .22], make(s, g, P) { const f = P('flag'); g.add(P('pili'), P('in'), P('mem'), P('cell'), f); return t => { f.rotation.x = -t * 9; g.userData.roll = t * 1.2; }; } },
    alga: { real: 2.2e-5, box: [-.45, .7, -.68, .68], make(s, g, P) { const u = { uT: { value: 0 } }; g.add(P('in'), P('cell'), P('flag', 'alg', u, '{float k=ao;float e=sin(uT-k*1.4);transformed.x-=k*k*.30*(1.+e);transformed.y+=sign(position.y)*k*.10*e;}')); return t => { u.uT.value = t * 5; }; } },
    paramecium: { real: 2.5e-4, box: [-.55, .55, -.2, .2], make(s, g, P) { const u = { uT: { value: 0 } }; const v = P('vacs'), st = P('star'); g.add(P('in'), P('gul'), v, st, P('cil', 'cil', u, '{float w=uT*1.0+position.x*46.+atan(position.z,position.y)*2.;transformed.x+=ao*ao*(.020*sin(w)-.004);transformed.y+=ao*.006*cos(w);}'), P('cell')); return t => { u.uT.value = -t * 11; v.scale.setScalar(1); const e = (t * .22) % 1; v.children.forEach(c => { c.visible = e < .86; }); }; } },
    mushroom: { real: .15, box: [-.72, .72, 0, 1], make(s, g, P) { g.add(P('all')); return () => { }; } },
    fern: { real: .9, box: [-.95, .95, 0, .85], make(s, g, P) { const u = { uT: { value: 0 } }; g.add(P('all', 'sway', u, 'transformed.x+=.018*position.y*position.y*sin(uT+position.x*3.);transformed.z+=.014*position.y*position.y*sin(uT*.8+position.z*3.);')); return t => { u.uT.value = t * 1.1; }; } },
    sunflower: { real: 2, box: [-.3, .3, 0, 1.1], make(s, g, P) { const u = { uB: { value: 0 } }, h = P('head'); g.add(P('plant', 'grow', u, '{float y=max(0.,position.y-.12);transformed.x+=uB*y*y*1.15;transformed.y-=uB*uB*y*y*y*.75;}'), h); g.userData.bend = b => { u.uB.value = b; const y = .845; h.position.set(b * y * y * 1.15, .965 - b * b * y * y * y * .75, .03); h.rotation.set(-.12, b * 1.9, -b * .5); }; g.userData.bend(0); return t => { if (!g.userData.still) g.userData.bend(.03 * sin(t * .9)); }; } },
    jelly: { real: .30, box: [-.5, .5, -.63, .3], make(s, g, P) { const u = { uT: { value: 0 } }, C = '{float r=length(position.xz);float e=.5+.5*sin(uT);float k=smoothstep(.12,.5,r)*.22*e*smoothstep(-.7,-.0,position.y+.0);transformed.xz*=1.-k;transformed.y+=.045*e*(1.-smoothstep(.1,.5,r))*step(-.02,position.y);float d=max(0.,-position.y);transformed.x+=d*.09*sin(uT*.5-d*7.);transformed.z+=d*.07*cos(uT*.5-d*6.);}'; g.add(P('in', 'jel', u, C), P('arms', 'jel', u, C), P('tent', 'jel', u, C), P('bell', 'jel', u, C)); return t => { u.uT.value = t * 2.6; }; } },
    worm: { real: .15, box: [-.5, .5, 0, .05], make(s, g, P) { const u = { uT: { value: 0 }, uA: { value: .12 }, uP: { value: 1 } }; g.add(P('all', 'worm', u, '{float w=sin(position.x*15.+uT);float r=1.+uP*.22*w;transformed.y=.0215+(position.y-.0215)*r;transformed.z*=r;transformed.x-=uP*.012*cos(position.x*15.+uT);float a=uA*sin(position.x*8.);float b=atan(uA*8.*cos(position.x*8.));transformed.x-=transformed.z*sin(b);transformed.z=transformed.z*cos(b)+a;transformed.x*=1.-uA*uA*5.;}')); g.userData.u = u; return t => { u.uT.value = t * 2.2; }; } },
    butterfly: { real: .08, box: [-.25, .24, -.08, .3], show: [-.5, .5, -.25, .26], make(s, g, P) { const a = P('wr'), b = P('wl'); g.add(P('body'), a, b); g.userData.rate = 3.2; return t => { const p = t * g.userData.rate, e = .32 + .78 * sin(p); a.rotation.x = -e; b.rotation.x = e; a.rotation.y = -.10 * cos(p); b.rotation.y = .10 * cos(p); g.userData.lift = -.05 * sin(p); }; } },
    fish: { real: .45, box: [-.5, .5, -.18, .27], make(s, g, P) { const u = { uT: { value: 0 }, uS: { value: 1 } }; g.add(P('body', 'swim', u, '{float q=.32-position.x;float A=uS*(.010+.085*q*q*step(0.,q)+.012*max(0.,-q));float w=q*7.6-uT;float z=A*sin(w);float dz=A*7.6*cos(w)+uS*.17*max(0.,q)*sin(w);transformed.x+=transformed.z*dz*.8;transformed.z+=z;}')); g.userData.u = u; return t => { u.uT.value = t * 5.2; }; } },
    frog: { real: .05, box: [-.55, .55, 0, .62], make: frogRig },
    parakeet: { real: .42, box: [-.45, .5, -.66, .5], make(s, g, P) { g.add(P('all')); return () => { }; } },
    penguin: { real: 1.15, box: [-.23, .23, 0, 1], make(s, g, P) { g.add(P('all')); return t => { g.rotation.z = .02 * sin(t * 1.4); }; } },
    elephant: { real: 2.7, box: [-.77, 1.05, 0, 1.08], make(s, g, P) { const u = { uW: { value: 0 }, uG: { value: 0 }, uT: { value: 0 } }, C = '{float s=step(0.,position.z);float f=step(0.,position.x);float ph=fract(uG+(f>.5?(s>.5?.25:.75):(s>.5?0.:.5)));float st=ph<.75?1.-ph/.75*2.:-1.+2.*smoothstep(0.,1.,(ph-.75)/.25);float hh=.62;float lg=smoothstep(hh,.04,position.y)*(1.-step(.52,position.x))*step(.045,abs(position.z));float kx=clamp((hh-position.y)/hh,0.,1.)*lg*step(-.62,position.x);transformed.x+=uW*.29*st*kx;float up=ph<.75?0.:sin((ph-.75)/.25*3.14159);transformed.y+=uW*up*(.10*lg*(1.-smoothstep(.1,.5,position.y)));transformed.x-=uW*up*.07*lg*(1.-smoothstep(.0,.35,position.y));float tr=smoothstep(.62,.0,position.y)*step(.70,position.x)*smoothstep(.70,.80,position.x);transformed.z+=tr*.13*sin(uT)*(1.-uW*.4);transformed.x+=tr*.04*sin(uT*.7);float ta=smoothstep(.68,.2,position.y)*step(position.x,-.665);transformed.z+=ta*.10*sin(uT*1.3);}'; g.add(P('body', 'ele', u, C)); const E2 = [-1, 1].map(z => { const h = new T.Group(), e = P('ear'); h.position.set(.555, .845, z * .165); if (z < 0) { e.scale.z = -1; e.traverse(o => { if (o.isMesh) o.material.side = T.DoubleSide; }); } e.scale.multiplyScalar(1.12); h.add(e); g.add(h); return [h, z]; }); g.userData.u = u; return t => { u.uT.value = t * 1.1; E2.forEach(([h, z]) => { h.rotation.y = z * (.34 + .24 * pow(.5 + .5 * sin(t * 1.5), 2)); }); }; } },
    amoeba: { real: 4e-4, box: [-.60, .74, -.26, .32], make(s, g, P) { const u = { uT: { value: 0 } }, C = 'transformed*=1.+.10*sin(uT+atan(position.z,position.x)*3.)*smoothstep(.2,.6,length(position));', st = P('star'); g.add(P('in', 'amo', u, C), P('nuc'), P('food'), st, P('cell', 'amo', u, C)); return t => { u.uT.value = t * 1.1; }; } },
    yeast: { real: 1e-5, box: [-.50, .34, -.34, .29], make(s, g, P) { g.add(P('in'), P('ring'), P('cell')); return () => { }; } },
    blue: { real: 6e-5, box: [-.59, .59, -.38, .38], make(s, g, P) { g.add(P('in'), P('cell')); return () => { }; } },
    moss: { real: .06, box: [-.42, .42, 0, .46], make(s, g, P) { g.add(P('all')); return () => { }; } },
    snail: { real: .06, box: [-.52, .58, 0, .70], make(s, g, P) { const u = { uT: { value: 0 } }; g.add(P('all', 'sna', u, 'transformed.x+=.012*sin(uT-position.x*9.)*(1.-smoothstep(.05,.12,position.y));transformed.z+=.03*sin(uT*.6)*smoothstep(.42,.55,position.x)*smoothstep(.18,.38,position.y);')); return t => { u.uT.value = t * 2; }; } },
    spider: { real: .03, box: [-.58, .72, 0, .47], make(s, g, P) { g.add(P('all')); return t => { g.position.y = (g.userData.y0 || 0) + .006 * sin(t * 1.6); }; } },
    lizard: { real: .35, box: [-1.05, .46, 0, .29], make(s, g, P) { const u = { uT: { value: 0 } }; g.add(P('all', 'liz', u, '{float q=max(0.,-.28-position.x);transformed.z+=.16*q*sin(uT-q*5.);}')); return t => { u.uT.value = t * 1.6; }; } },
    bat: { real: .9, box: [-.68, .68, -.12, .12], make(s, g, P) { const u = { uE: { value: 0 } }, C = d => `{float z=abs(position.z)-.055;float a=uE*smoothstep(0.,.5,z)*.9;transformed.y+=z*sin(a);transformed.z-=${d}*z*(1.-cos(a));}`; g.add(P('body'), P('wr', 'bw', u, C('1.')), P('wl', 'bw2', u, C('-1.'))); return t => { u.uE.value = .15 + .75 * sin(t * 3.4); g.userData.lift = -.05 * sin(t * 3.4); }; } },
    whale: { real: 27, box: [-.49, .5, -.08, .06], make(s, g, P) { const u = { uT: { value: 0 } }; g.add(P('all', 'wha', u, '{float q=max(0.,.15-position.x);transformed.y+=.13*q*q*sin(uT-q*3.);}')); return t => { u.uT.value = t * 1.3; }; } }
  };
  LAB.being = (s, n, dis) => { const g = new T.Group(); if (dis) g.userData.dis = dis; const P = (p, id, u, v, vn) => id || dis ? bent(s, n, p, id || 'x', u || {}, v, vn, dis) : K.part(n, p), draw = B[n].make(s, g, P); return { g, draw, d: B[n], n }; };

  /* frog: a body and jointed legs. pose 0: sitting, 1: stretched in the leap; pitch: angle of the body in the air */
  function frogRig(s, g, P) {
    const body = new T.Group(); body.add(P('body')); g.add(body); const dir = (h, d) => { V1.copy(d).normalize(); V2.set(0, 1, 0); V3.crossVectors(V1, V2).normalize(); V2.crossVectors(V3, V1); M.makeBasis(V1, V2, V3); h.quaternion.setFromRotationMatrix(M); };
    const L = [-1, 1].map(z => { const p = {}; for (const n of ['thigh', 'shank', 'tarsus', 'foot', 'arm', 'fore', 'hand']) { p[n] = P(n); g.add(p[n]); } return { z, p }; });
    const LEG = [['thigh', .45, [.74, .16, .66], [-.80, -.16, .46]], ['shank', .46, [-.93, -.13, .20], [-.98, -.10, -.06]], ['tarsus', .22, [.80, -.42, .34], [-1, -.10, -.04]], ['foot', 0, [.90, -.02, .42], [-1, -.16, .12]]], ARM = [['arm', .17, [-.30, -.78, .50], [-.86, -.36, .36]], ['fore', .20, [.40, -.80, .02], [-.95, -.20, -.05]], ['hand', 0, [.92, 0, -.30], [-1, -.1, .1]]];
    const pose = g.userData.pose = (e, pitch) => {
      const a = lerp(.42, pitch, e), y0 = lerp(.262, .20, e), rx = (x, y) => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a) + y0]; body.rotation.z = a; body.position.y = y0;
      for (const { z, p } of L) for (const [C, j] of [[LEG, [-.33, .0, .095]], [ARM, [.17, -.015, .165]]]) { const q = rx(j[0], j[1]); let x = q[0], y = q[1], w = j[2] * z; for (const [n, l, d0, d1] of C) { const c = d1[0] * cos(pitch) - d1[1] * sin(pitch), d = d1[0] * sin(pitch) + d1[1] * cos(pitch), D = new T.Vector3(lerp(d0[0], c, e), lerp(d0[1], d, e), lerp(d0[2], d1[2], e) * z).normalize(); if (e > .02 && e < .98) D.y -= .001; p[n].position.set(x, max(y, n === 'foot' || n === 'hand' ? .02 : .03), w); dir(p[n], D); x += D.x * l; y += D.y * l; w += D.z * l; } }
    }; pose(0, 0); return t => { if (!g.userData.auto) { body.scale.y = 1 + .012 * sin(t * 5); } };
  }

  /* pedestal with a light ring */
  const pedestal = (s, g, x, r = .40, z = .02) => { const p = K.mesh(cyl(r, .030, 96), K.material('white'), [x, .015, z]), m = lamp(s, 0x12b5d6), q = K.mesh(torus(r - .015, .0055), m, [x, .031, z], false); g.add(p, q); return { m, q }; };

  /* ---------- one living being on its own carrier: a small disc that floats on a magnetic field ---------- */
  /* r: turn, tilt, hov: floats free above the disc, f: size factor */
  const IT = LAB.IT = {
    bacterium: { n: 'Bacterium', hov: 1, r: .3, dx: .28 }, blue: { n: 'Blue-green bacterium', hov: 1, r: .2 }, paramecium: { n: 'Paramecium', hov: 1, r: -.3 }, amoeba: { n: 'Amoeba', hov: 1, r: .3, tilt: .5 }, alga: { n: 'Green alga', hov: 1, r: 0 }, yeast: { n: 'Yeast', hov: 1, r: .2 }, mushroom: { n: 'Mushroom', r: 0 }, moss: { n: 'Moss', r: 0 }, fern: { n: 'Fern', r: .3 }, sunflower: { n: 'Sunflower', r: 0, f: 1.12 },
    jelly: { n: 'Jellyfish', hov: 1, r: 0 }, worm: { n: 'Earthworm', r: -.5, f: 1.1 }, snail: { n: 'Snail', r: -.35 }, butterfly: { n: 'Butterfly', hov: 1, r: .6, tilt: .7, f: .62 }, spider: { n: 'Spider', r: -.6 }, fish: { n: 'Rohu fish', hov: 1, r: -.3 }, frog: { n: 'Frog', r: -.5 }, lizard: { n: 'Lizard', r: -.4, f: 1.25 }, penguin: { n: 'Penguin', r: -.75, f: 1.1 }, parakeet: { n: 'Parakeet', hov: .3, r: -.4, f: 1.1 }, bat: { n: 'Bat', hov: 1, r: -.75, tilt: 0, pitch: .45, f: 1.15 }, elephant: { n: 'Elephant', r: -.45, f: 1.1 }, whale: { n: 'Whale', hov: 1, r: -.35, f: 1.2 }
  };
  const GEO = { disc: null };
  const item = LAB.item = (s, par, n, size) => { const q = IT[n], b = LAB.being(s, n), bx = b.d.box, k = size * (q.f || 1) / max(bx[1] - bx[0], (bx[3] - bx[2]) * 1.0), w = new T.Group(), h = new T.Group(), rr = size * .46, dm = lamp(s, 0x12b5d6); b.g.scale.setScalar(k); b.g.position.x = (q.dx || 0) * k - (bx[0] + bx[1]) / 2 * k * (n === 'bat' ? 0 : 1); if (n === 'spider') b.g.userData.y0 = 0; h.add(b.g); w.add(h);
    const disc = K.mesh(cyl(rr, .016, 56, rr * .93), K.material('dark')), ring = K.mesh(torus(rr * .95, .0045), dm, null, false); disc.position.y = .012; ring.position.y = .020; w.add(disc, ring); par.add(w); const base0 = .020 + (q.hov ? size * .16 * q.hov : 0) - (n === 'bat' ? -.32 * size : bx[2] * k); h.position.y = base0;
    return { n, w, h, b, q, k, size, dm, rr, top: base0 + bx[3] * k, draw(t, ph = 0) { b.draw(t + ph); h.rotation.y = q.r; b.g.rotation.x = q.tilt || 0; if (q.pitch) b.g.rotation.z = q.pitch; h.position.y = base0 + (q.hov ? .010 * sin(t * 1.5 + ph) + (b.g.userData.lift || 0) * k * .4 : 0); if (n === 'frog') { b.g.userData.auto = false; } if (n === 'bacterium') b.g.rotation.x = (b.g.userData.roll || 0) * .5; } }; };
  /* places inside a round group for n carriers, first one in the middle */
  const seats = (n, gap) => Array.from({ length: n }, (_, i) => { if (n === 1) return [0, 0]; if (n <= 4) { const a = i * TAU / n + (n === 2 ? 0 : -PI / 2), r = gap * (n === 2 ? .5 : n === 3 ? .58 : .71); return [cos(a) * r, sin(a) * r]; } const r = gap * .58 * sqrt(i + .35), a = i * 2.39996; return [cos(a) * r, sin(a) * r]; });

  /* ---------- 1 and 2: carriers leave the mixed crowd and gather in groups ---------- */
  /* opt.cast: names; opt.groups(P): list of rounds, each { g: name -> group number, m: number of groups }; opt.links(P): share of common features for a pair */
  R.sort = (s, X, opt) => {
    const g = group(s, X), cx = opt.cx || -.27, z0 = .02, SZ = opt.size || .33, I = opt.cast.map(n => item(s, g, n, SZ)), N = I.length, RG = Array.from({ length: 6 }, () => { const m = lamp(s, 0x12b5d6), q = K.mesh(torus(1, .010), m, null, false), fm = lamp(s, 0x12b5d6, .13), f = K.mesh(cyl(1, .006, 72), fm, null, false); g.add(q, f); return { m, fm, q, f }; }), LK = opt.links ? Array.from({ length: 26 }, () => { const m = lamp(s, 0x1fae5f), o = K.mesh(cyl(.006, 1, 10).rotateZ(PI / 2).translate(.5, 0, 0), m, null, false); g.add(o); return { m, o }; }) : [];
    const CT = { 2: [[-.66, 0], [.44, 0]], 3: [[-.84, .0], [-.03, .0], [.78, .0]], 4: [[-.62, -.40], [.52, -.40], [-.62, .46], [.52, .46]], 5: [[-.84, -.36], [.0, -.40], [.82, -.36], [-.46, .40], [.42, .40]] };
    const mixed = I.map((_, i) => { const row = floor(i / (N / 2)), c = i % (N / 2); return [(c - (N / 2 - 1) / 2) * SZ * 1.06 + (row ? .04 : -.04), row ? .30 : -.20]; }), rn = K.rng(4), ord = I.map((_, i) => i).sort(() => rn() - .5), slot = []; ord.forEach((v, i) => { slot[v] = i; });
    const layout = (rd, gap) => { const cnt = Array(rd.m).fill(0), mem = Array.from({ length: rd.m }, () => []); I.forEach((o, i) => mem[rd.g(o.n)].push(i)); const pos = [], R0 = []; mem.forEach((L, k) => { const c = CT[rd.m][k], S = seats(L.length, gap); L.forEach((i, j) => { pos[i] = [c[0] + S[j][0], c[1] + S[j][1]]; }); R0[k] = L.length ? max(...S.map(q => hypot(q[0], q[1]))) + SZ * .54 : SZ * .5; }); return { pos, mem, R0, c: CT[rd.m] }; };
    const r = base({ g, at: Object.fromEntries([...I.map((_, i) => ['i' + i, no]), ...RG.map((_, i) => ['g' + i, no])]), cast: opt.cast, own: { init(P) { const L = opt.groups(P); r.L = L.map(q => layout(q, SZ * (q.m > 3 ? .80 : opt.gap || .90))); r.rd = L; r.sig = null; }, end: () => T0 + (r.L.length) * 5.4 + (opt.links ? 1.6 : .4), draw(t) {
      const sig = JSON.stringify([r.P.f1, r.P.f2, r.P.f]); if (r.sig !== sig) { r.init(r.P); r.sig = sig; } const u = max(0, t - T0), RD = r.L.length, ph = min(RD - 1, floor(u / 5.4)), v = u - ph * 5.4, L = r.L[ph], pr = ph ? r.L[ph - 1] : null; r.ph = ph; r.gone = 0;
      I.forEach((o, i) => { const st = slot[i] * (3.3 / N), e = smooth((v - .25 - st) / 1.15), a = pr ? pr.pos[i] : mixed[slot[i]], b = L.pos[i], far = hypot(b[0] - a[0], b[1] - a[1]); if (e > .6) r.gone++; const y = .010 + .20 * sin(PI * e) * smooth(far / .4); o.w.position.set(cx + lerp(a[0], b[0], e), y, z0 + lerp(a[1], b[1], e)); o.draw(t, i * 1.7); const p = o.w.position; r.at['i' + i] = [X + p.x, p.y + o.top + .012, p.z]; o.dm.color.setHex(e > .6 || pr ? [0x12b5d6, 0xf08a1a, 0x1fae5f, 0x8a5fd0, 0xe0244a][r.rd[ph].g(o.n)] : 0xb9c4ce); });
      RG.forEach((q, k) => { const has = k < L.mem.length, e = has ? smooth((v - .1) / .8) * (pr ? 1 : 1) : 0, R1 = has ? L.R0[k] : .1, c = has ? L.c[k] : [0, 0]; q.q.visible = q.f.visible = e > .01; q.q.position.set(cx + c[0], .010, z0 + c[1]); q.q.scale.set(max(.001, R1 * e), 1, max(.001, R1 * e)); q.f.position.set(cx + c[0], .004, z0 + c[1]); q.f.scale.set(max(.001, R1 * e), 1, max(.001, R1 * e)); q.m.color.setHex([0x12b5d6, 0xf08a1a, 0x1fae5f, 0x8a5fd0, 0xe0244a, 0x12b5d6][k]); q.fm.color.copy(q.m.color); r.at['g' + k] = has && e > .5 ? [X + cx + c[0] - (r.rd[ph].m > 3 ? 0 : 0), .012, z0 + c[1] + R1] : no; });
      r.settled = v > 4.7 && ph === RD - 1; if (opt.links) { let j = 0; const e = smooth((v - 4.8) / .9); if (e > 0) L.mem.forEach(M1 => M1.forEach((a, x) => M1.slice(x + 1).forEach(b => { const l = LK[j++]; if (!l) return; const A = I[a].w.position, B1 = I[b].w.position, dx = B1.x - A.x, dz = B1.z - A.z, sh = opt.links(r.P, I[a].n, I[b].n); l.o.visible = true; l.o.position.set(A.x, .040, A.z); l.o.rotation.y = -Math.atan2(dz, dx); l.o.scale.set(hypot(dx, dz) * e, .5 + sh * 1.4, .5 + sh * 1.4); l.m.color.setHex(sh > .7 ? 0x1fae5f : sh > .4 ? 0xf0a020 : 0xe0244a); }))); for (; j < LK.length; j++) LK[j].o.visible = false; } } } }); return r;
  };

  /* ---------- 3 the key: one question after the other ---------- */
  const KQ = LAB.KQ = [['Backbone?', 'Does it have a backbone?', 'no', 'No backbone'], ['Hair and milk?', 'Does it have hair and feed its young with milk?', 'yes', 'Mammals'], ['Feathers?', 'Does it have feathers?', 'yes', 'Birds'], ['Dry scales?', 'Does it have dry scales and breathe with lungs?', 'yes', 'Reptiles'], ['Gills?', 'Does it breathe with gills when grown?', 'yes', 'Fish']];
  const KA = LAB.KA = { elephant: ['yes', 'yes'], bat: ['yes', 'yes'], whale: ['yes', 'yes'], penguin: ['yes', 'no', 'yes'], parakeet: ['yes', 'no', 'yes'], lizard: ['yes', 'no', 'no', 'yes'], frog: ['yes', 'no', 'no', 'no', 'no'], fish: ['yes', 'no', 'no', 'no', 'yes'], butterfly: ['no'], snail: ['no'] };
  LAB.keyEnd = n => { const A = KA[n], i = A.length - 1; return A[i] === KQ[i][2] ? i : 5; }; LAB.KE = [...KQ.map(q => q[3]), 'Amphibians'];
  R.key = (s, X) => {
    const g = group(s, X), x0 = -1.34, gx = i => -1.02 + .37 * i, zm = -.14, zs = .42, S = {}, get = n => S[n] || (S[n] = item(s, g, n, .35)); const rail = (x1, z1, x2, z2) => { const l = hypot(x2 - x1, z2 - z1), a = -Math.atan2(z2 - z1, x2 - x1), o = new T.Group(); for (const d of [-.045, .045]) o.add(K.mesh(lit(new T.BoxGeometry(l, .010, .012)), K.material('steel'), [0, .012, d])); o.add(K.mesh(lit(new T.BoxGeometry(l, .006, .13)), K.material('dark'), [0, .003, 0])); const m = lamp(s, 0xb9c4ce), c = K.mesh(lit(new T.BoxGeometry(l, .004, .016)), m, [0, .008, 0], false); o.add(c); o.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2); o.rotation.y = a; g.add(o); return m; };
    const main = [rail(x0, zm, gx(0), zm)]; for (let i = 0; i < 5; i++) main.push(rail(gx(i), zm, i < 4 ? gx(i + 1) : .84, zm)); const side = KQ.map((_, i) => rail(gx(i), zm, gx(i), zs)); const end = i => i < 5 ? [gx(i), zs] : [.84, zm];
    const ST = [0, 1, 2, 3, 4, 5].map(i => { const [x, z] = end(i), m = lamp(s, 0xb9c4ce); g.add(K.mesh(cyl(.185, .016, 64), K.material('dark'), [x, .008, z]), K.mesh(torus(.178, .007), m, [x, .018, z], false)); return m; }), GT = KQ.map((_, i) => { const x = gx(i) - .0, m = lamp(s, 0x12b5d6), o = new T.Group(); for (const z of [-.20, .20]) o.add(K.mesh(cyl(.011, .52, 20), K.material('steel'), [0, .26, z]), K.mesh(cyl(.026, .012, 28), K.material('dark'), [0, .006, z])); o.add(K.mesh(lit(new T.BoxGeometry(.034, .034, .45)), K.material('dark'), [0, .53, 0]), K.mesh(lit(new T.BoxGeometry(.012, .010, .40)), m, [0, .511, 0], false)); o.position.set(x, 0, zm); g.add(o); return m; });
    const bm = lamp(s, 0x12b5d6, .22), beam = K.mesh(lit(new T.BoxGeometry(.004, .48, .36)), bm, null, false); g.add(beam); const W1 = 1.15, MV = .75;
    const r = base({ g, at: Object.fromEntries([['who', no], ['q', no], ...[0, 1, 2, 3, 4, 5].map(i => ['e' + i, no])]), own: { init() { r.miss = 0; }, hold: () => 0, gateT: i => T0 + .6 + i * (W1 + MV), end: () => T0 + .6 + KA[r.P.k].length * (W1 + MV) + .7, draw(t) {
      const P = r.P, n = P.k, A = KA[n], o = get(n), stop = P.stop === undefined ? 9 : P.stop; for (const k in S) S[k].w.visible = S[k] === o; let u = max(0, t - T0), x = x0, z = zm, G0 = -1, done = 0, scan = 0; if (stop < A.length) u = min(u, .6 + stop * (W1 + MV) + W1 * .9);
      if (u < .6) x = lerp(x0, gx(0), smooth(u / .6)); else { const v = u - .6, i = min(A.length - 1, floor(v / (W1 + MV))), w = v - i * (W1 + MV); G0 = i; const last = i === A.length - 1, e = smooth((w - W1) / MV), leave = last ? end(LAB.keyEnd(n)) : [gx(i + 1), zm]; x = lerp(gx(i), leave[0], e); z = lerp(zm, leave[1], e); scan = w < W1 ? 1 : 0; r.ans = w > W1 * .82; done = last && e >= 1 ? 1 : 0; r.w = w; } r.gate = G0; r.scan = scan; r.fin = done; o.w.position.set(x, .012, z); o.draw(t);
      beam.visible = scan > 0 && !r.ans; if (beam.visible) beam.position.set(gx(G0) + .14 * sin(u * 7), .27, zm); GT.forEach((m, i) => { const h = i < G0 || i === G0 && r.ans && stop !== i; m.color.setHex(h ? A[i] === 'yes' ? 0x1fae5f : 0xe0244a : i === G0 ? 0xf0a020 : 0x12b5d6); }); const E1 = LAB.keyEnd(n); ST.forEach((m, i) => m.color.setHex(done && i === E1 ? 0x1fae5f : 0xb9c4ce)); main.forEach((m, i) => m.color.setHex(i <= G0 + (G0 === A.length - 1 && !(E1 === 5 && r.ans) ? 0 : r.ans ? 1 : 0) ? 0x12b5d6 : 0xb9c4ce)); side.forEach((m, i) => m.color.setHex(i === E1 && G0 === i && r.ans && stop > 8 ? 0x12b5d6 : 0xb9c4ce));
      r.at.who = [X + x, .012 + o.top + .01, z]; r.at.q = G0 >= 0 && !done ? [X + gx(G0), .55, zm] : no; for (let i = 0; i < 6; i++) { const q = end(i); r.at['e' + i] = [X + q[0], .02, q[1] + .19]; } } } }); return r;
  };

  /* ---------- 4 five kingdoms ---------- */
  /* nucleus, cells, wall, food */
  const KT = LAB.KT = { bacterium: [0, 0, 'other', 0], blue: [0, 0, 'other', 1], paramecium: [1, 0, '', 0], amoeba: [1, 0, '', 0], alga: [1, 0, 'other', 1], yeast: [1, 0, 'chitin', 0], mushroom: [1, 1, 'chitin', 0], moss: [1, 1, 'cellulose', 1], fern: [1, 1, 'cellulose', 1], sunflower: [1, 1, 'cellulose', 1], jelly: [1, 1, '', 0], worm: [1, 1, '', 0], snail: [1, 1, '', 0], spider: [1, 1, '', 0], frog: [1, 1, '', 0] }, KN = LAB.KN = ['Monera', 'Protista', 'Fungi', 'Plantae', 'Animalia'];
  LAB.kingdom = n => { const [nu, ce, wa, fo] = KT[n]; return !nu ? 0 : wa === 'chitin' ? 2 : !ce ? 1 : fo ? 3 : 4; };
  R.kings = (s, X) => {
    const g = group(s, X), cx = -.30, S = {}, RS = {}, get = n => S[n] || (S[n] = item(s, g, n, .50)), res = n => RS[n] || (RS[n] = item(s, g, n, .20)), PC = KN.map((_, i) => [cx + (i - 2) * .50, -.42 + abs(i - 2) * .10]), KC = [0x2fa08c, 0x3d7fd0, 0xd08a2a, 0x3f9f35, 0xd2503c], PD = PC.map(([x, z], i) => { const m = lamp(s, KC[i]); g.add(K.mesh(cyl(.235, .20, 72), K.material('white'), [x, .10, z]), K.mesh(cyl(.236, .020, 72), K.material('dark'), [x, .205, z]), K.mesh(torus(.228, .007), m, [x, .216, z], false), K.mesh(cyl(.2365, .030, 72), m, [x, .150, z], false)); return m; });
    const ZF = .40, ped = pedestal(s, g, cx, .27, ZF), sr = lamp(s, 0x12b5d6), scan = K.mesh(torus(.33, .008), sr, null, false), s2 = K.mesh(cyl(.33, .10, 64), lamp(s, 0x12b5d6, .10), null, false); g.add(scan, s2); for (const a of [-1, 1]) g.add(K.mesh(cyl(.010, .74, 20), K.material('steel'), [cx + a * .345, .37, ZF]), K.mesh(cyl(.028, .014, 28), K.material('dark'), [cx + a * .345, .007, ZF]));
    const LM = [0, 1, 2, 3].map(i => { const x = .30 + i * .165, z = .46, m = lamp(s, 0xb9c4ce); g.add(K.mesh(cyl(.050, .03, 40), K.material('dark'), [x, .015, z]), K.mesh(cyl(.011, .10, 20), K.material('steel'), [x, .075, z]), K.mesh(sph(.034), m, [x, .150, z], false)); return { m, x, z }; }), keep = new Set();
    const r = base({ g, keep, at: Object.fromEntries([['who', no], ...[0, 1, 2, 3].map(i => ['l' + i, no]), ...KN.map((_, i) => ['k' + i, no])]), own: { init() { }, end: () => T0 + (r.P.stop ? 4.2 : 6.6), draw(t) {
      const P = r.P, n = P.k, o = get(n), q = KT[n], kd = LAB.kingdom(n), u = max(0, t - T0); for (const k in S) S[k].w.visible = S[k] === o; r.kd = kd; const go = P.stop ? 0 : smooth((u - 4.2) / 1.7), sm = lerp(1, .20 / .50, go), mem = [...keep].filter(k => k !== n && LAB.kingdom(k) === kd), SE = k => { const L = Object.keys(KT).filter(a => LAB.kingdom(a) === LAB.kingdom(k)), S1 = seats(L.length, L.length > 3 ? .185 : .20)[L.indexOf(k)], c = PC[LAB.kingdom(k)]; return [c[0] + S1[0], .212, c[1] + S1[1]]; }, e1 = SE(n);
      o.w.scale.setScalar(sm); o.w.position.set(lerp(cx, e1[0], go), lerp(.034, e1[1], go) + .42 * sin(PI * go), lerp(ZF, e1[2], go)); o.draw(t); Object.keys(KT).forEach(k => { const on = keep.has(k) && k !== n; if (on || RS[k]) { const a = res(k); a.w.visible = on; if (on) { const e = SE(k); a.w.position.set(...e); a.draw(t, 2); } } });
      const sc = u > .1 && u < 3.7; scan.visible = s2.visible = sc; const yy = .10 + .28 * (1 - cos(u * 3.4)); scan.position.set(cx, yy, ZF); s2.position.set(cx, yy, ZF); r.n = u < .9 ? 0 : min(4, 1 + floor((u - .9) / .75)); LM.forEach((l, i) => { const on = r.n > i, v = q[i]; l.m.color.setHex(!on ? 0xb9c4ce : v ? 0x1fae5f : 0xe0244a); r.at['l' + i] = [X + l.x, .186, l.z]; }); PD.forEach((m, i) => { m.color.setHex(KC[i]); const hit = !P.stop && r.n > 3 && i === kd; m.color.multiplyScalar(hit ? 1.1 + .25 * sin(u * 7) : 1); r.at['k' + i] = [X + PC[i][0], .43, PC[i][1]]; }); r.go = go; const p = o.w.position; r.at.who = [X + p.x, p.y + o.top * sm + .015, p.z]; } } }); return r;
  };

  /* ---------- 5 open cells ---------- */
  const CL = LAB.CL = { cbac: { n: 'Bacterium', x: .20, k: .43, p: { wall: [.2, .24], dna: [-.02, .02], mem: [-.28, -.17], cyt: [.24, -.10] } }, cprot: { n: 'Amoeba', x: 0, k: .42, p: { nuc: [-.06, .10], food: [.20, .05], mem: [-.44, .22], vac: [-.17, -.17] } }, cfungus: { n: 'Mushroom', x: 0, k: .44, p: { wall: [-.30, .12], nuc: [-.12, -.08], vac: [.285, .20], mit: [-.22, -.21] } }, cplant: { n: 'Leaf', x: 0, k: .42, p: { wall: [.45, -.42], nuc: [-.20, .34], chl: [.315, .27], vac: [.05, -.12] } }, canimal: { n: 'Animal', x: 0, k: .45, p: { nuc: [-.03, .08], mem: [-.42, .30], mit: [.10, -.33], gol: [.20, -.22] } } };
  LAB.has = (c, f) => !!window.LAB_ASSETS[c].geo[f]; const CK = Object.keys(CL);
  R.cells = (s, X) => {
    const g = group(s, X), cx = -.29, C = CK.map((c, i) => { const w = new T.Group(), h = new T.Group(), parts = {}, dm = lamp(s, 0xb9c4ce); for (const p in window.LAB_ASSETS[c].geo) { const m = own(s, 'vwet'); m.emissive = new T.Color(0x000000); const o = K.part(c, p, { vwet: m }); parts[p] = { o, m }; h.add(o); } h.position.x = CL[c].x; w.add(h); const po = post(g, 0, .4, 0, .8), d = K.mesh(cyl(.15, .018, 64), K.material('dark')), rg = K.mesh(torus(.145, .005), dm, null, false); g.add(w, d, rg); return { c, w, h, parts, po, d, rg, dm, i }; });
    const r = base({ g, at: Object.fromEntries([...CK.map(c => [c, no]), ...['wall', 'mem', 'cyt', 'nuc', 'dna', 'chl', 'vac', 'mit', 'food', 'gol'].map(p => ['p_' + p, no])]), own: { init() { if (r.f0 === undefined) r.f0 = 'none'; }, end: () => T0 + 5, draw(t) {
      const P = r.P, u = max(0, t - T0), e = smooth(u / 1.1), f = P.f, one = P.c !== 'all'; for (const k in r.at) if (k.startsWith('p_')) r.at[k] = no;
      C.forEach(q => { const i = q.i, me = P.c === q.c, has = f === 'none' ? false : LAB.has(q.c, f), k0 = CL[q.c].k * 1.08, up = has && !one ? .17 * e : 0, x = one ? me ? lerp(cx + (i - 2) * .49, cx, e) : cx + (i - 2) * .49 : cx + (i - 2) * .49, z = one ? me ? lerp(-.05, .25, e) : lerp(-.05, -.45, e) : -.05 + (i === 0 || i === 4 ? .10 : i === 2 ? -.06 : 0), y = (one ? me ? lerp(.52, .66, e) : .52 : .50) + up, k = one ? me ? lerp(k0, q.c === 'cplant' ? .86 : .98, e) : lerp(k0, k0 * .55, e) : k0; q.w.visible = !(one && !me && e > .98 && false); q.w.position.set(x, y + .008 * sin(t * 1.3 + i), z); q.w.scale.setScalar(k); q.w.rotation.y = one && me ? .22 * sin(u * .6) : .10 * sin(t * .7 + i * .8) - (i - 2) * .06; const bot = y - k * { cbac: .30, cprot: .54, cfungus: .37, cplant: .63, canimal: .53 }[q.c] - .02; q.po[0].scale.set(.8, max(.02, bot), .8); q.po[0].position.set(x, 0, z); q.po[1].position.set(x, 0, z); q.d.position.set(x, bot, z); q.rg.position.set(x, bot + .010, z); q.dm.color.setHex(f === 'none' ? 0x12b5d6 : has ? 0x1fae5f : 0xb9c4ce);
        for (const p in q.parts) { const on = has && p === f && (!one || me), w = on ? e * (.5 + .5 * sin(u * 4)) : 0; q.parts[p].m.emissive.setHex(f === 'wall' ? 0x8a5a00 : f === 'chl' ? 0x0f7a10 : 0x5a2ad0).multiplyScalar(w * .75); q.parts[p].o.position.z = on ? .10 * e : 0; } if (q.parts.flag) q.parts.flag.o.position.y = .012 * sin(t * 9);
        r.at[q.c] = one && !me ? no : at(q.w, CL[q.c].x * (one ? 0 : 0), .5 * (q.c === 'cbac' ? .56 : q.c === 'cfungus' ? .72 : q.c === 'cplant' ? 1.22 : 1.02), 0); if (one && me && e > .9) for (const p in CL[q.c].p) r.at['p_' + p] = at(q.h, CL[q.c].p[p][0], CL[q.c].p[p][1], .05); }); r.e = e; } } }); return r;
  };
})();
/* ===== tabs ===== */
(function () {
  const LAB = window.LAB, F = LAB.fmt, vec = f => v => v.set(...f()), T0 = LAB.T0, C = LAB.C, { min, max, round } = Math, OK = '#7fe0a0', D = [1.18, -.98, -.36, .80], no = [0, -9, 0];
  const manual = () => LAB.app.mode === 'manual', opt = (v, label) => ({ v, label }), wipe = o => { for (const k in o) delete o[k]; }, last = (got, n, none) => { const q = Object.values(got).slice(-n); return q.length ? q : [none]; }, eq = s => s.done ? 'equation rest' : 'equation', cap = q => q[0].toUpperCase() + q.slice(1), low = q => q[0].toLowerCase() + q.slice(1);
  const std = (s, got) => ({ clear() { wipe(got); }, manual() { s.clear(); s.reset(); }, onParam: () => 'play' }), NM = k => LAB.IT[k].n, list = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];

  /* ---------- 1 ---------- */
  /* 1 or 0 for every feature: [many cells, nucleus, makes its own food, cell wall, moves from place to place, backbone] */
  const TR = LAB.TR = { bacterium: [0, 0, 0, 1, 1, 0], paramecium: [0, 1, 0, 0, 1, 0], amoeba: [0, 1, 0, 0, 1, 0], mushroom: [1, 1, 0, 1, 0, 0], moss: [1, 1, 1, 1, 0, 0], fern: [1, 1, 1, 1, 0, 0], sunflower: [1, 1, 1, 1, 0, 0], jelly: [1, 1, 0, 0, 1, 0], worm: [1, 1, 0, 0, 1, 0], butterfly: [1, 1, 0, 0, 1, 0], frog: [1, 1, 0, 0, 1, 1], elephant: [1, 1, 0, 0, 1, 1] };
  const FE = LAB.FE = { cells: ['Number of cells', 'One cell', 'Many cells', 'Only a microscope shows it, but it divides life clearly.'], nuc: ['Nucleus', 'No nucleus', 'Nucleus', 'The hereditary material lies free in a bacterium. In all others here a nucleus holds it.'], food: ['Own food', 'Takes in food', 'Makes its own food', 'Green plants make food in light. All others here live on food that is already made.'], wall: ['Cell wall', 'No cell wall', 'Cell wall', 'The wall is a firm coat around the cell. Its material differs from group to group.'], move: ['Moving about', 'Stays in place', 'Moves about', 'Useful to look at, but it mixes very different beings: a bacterium and an elephant.'], back: ['Backbone', 'No backbone', 'Backbone', 'Most kinds of animals have no backbone.'] }, FK = Object.keys(FE), val = (n, f) => TR[n][FK.indexOf(f)];
  LAB.rounds = P => { const a = P.f1, b = P.f2, L = [{ m: 2, g: n => val(n, a) }]; if (b && b !== 'none' && b !== a) L.push({ m: 4, g: n => val(n, a) + 2 * val(n, b) }); return L; };
  const two = P => P.f2 !== 'none' && P.f2 !== P.f1, gname = (P, k, ph) => ph ? FE[P.f1][1 + k % 2] + ', ' + low(FE[P.f2][1 + (k >> 1)]) : FE[P.f1][1 + k], mem = (P, k, ph) => { const g = LAB.rounds(P)[ph].g; return Object.keys(TR).filter(n => g(n) === k); };
  LAB.tabs.push({
    nav: 'Sort by a feature', title: 'How can we sort living beings?', startLabel: 'Sort them', again: 'Sort again', hold: 2.0, table: true, tableTitle: 'Your sortings',
    explain: 'Twelve living beings stand mixed up. Choose a feature, and every carrier glides to its group. Add a second feature to split the groups again.',
    params: [{ key: 'f1', type: 'choice', label: 'First feature', def: 'cells', options: FK.map(k => opt(k, FE[k][0])) }, { key: 'f2', type: 'choice', label: 'Then sort by', def: 'none', options: [opt('none', 'Nothing more')].concat(FK.map(k => opt(k, FE[k][0]))) }, { key: 'l', type: 'choice', label: 'Names', def: 'yes', options: [opt('yes', 'Show'), opt('no', 'Hide')] }],
    reads: [{ k: 'a', label: 'Groups with members', c: 'amber' }, { k: 'b', label: 'Largest group', c: 'cyan' }, { k: 'c', label: 'Smallest group', c: 'teal' }, { k: 'd', label: 'Empty groups', c: 'net' }],
    steps: ['Before you start, say who will go to which side.', 'Sort by the number of cells. Which three have only one?', 'Which feature separates the bacterium from all others?', 'Sort by own food, then by cell wall. One group stays empty. Which one?', 'Find two features that put the mushroom alone in a group.'],
    remember: ['To group means to put together what shares a feature.', 'The same living beings form different groups when the feature changes.', 'Each further feature makes the groups smaller and more alike.'],
    auto: [['cells', 'none'], ['nuc', 'none'], ['food', 'none'], ['wall', 'food'], ['back', 'none'], ['cells', 'move']].map(([f1, f2]) => ({ set: { f1, f2, l: 'yes' }, say: f2 === 'none' ? `Sorted by one feature: ${low(FE[f1][0])}.` : `Sorted by two features: ${low(FE[f1][0])}, then ${low(FE[f2][0])}.` })),
    note: 'Not to scale: each body is enlarged or made smaller to fit its carrier. Colours of single cells are not natural.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.sort(s, 0, { cast: Object.keys(TR), groups: LAB.rounds }), mon = s.display(...D), got = {}, st = () => { const ph = r.ph || 0, m = r.rd ? r.rd[ph].m : 2; return Array.from({ length: m }, (_, k) => ({ k, n: gname(s.P, k, ph), L: mem(s.P, k, ph) })); };
      Object.assign(s, std(s, got), { cam: { target: [.0, .37, .0], dir: [.02, .48, 1], w: 3.32, h: 1.72, wNarrow: 2.3, tNarrow: [-.30, .42, .02] }, targets: () => [r.g], onParam: k => k === 'l' ? '' : 'play', after() { if (manual()) { const q = st(), k = s.P.f1 + s.P.f2; delete got[k]; got[k] = [FE[s.P.f1][0] + (two(s.P) ? ', ' + low(FE[s.P.f2][0]) : ''), q.map(x => x.L.length).join(' + ')]; } },
        sync() { r.draw(s.t); const q = st(), on = s.t > T0 + .3; LAB.board(mon, [s.P.f1, s.P.f2, r.ph, on, r.gone === 12].join('|'), { title: two(s.P) && r.ph ? 'Two features' : FE[s.P.f1][0], rows: q.map(x => [x.n, r.gone === 12 ? String(x.L.length) : '...', x.L.length ? C.E : C.M]), foot: r.gone === 12 ? '12 living beings in ' + q.filter(x => x.L.length).length + ' groups' : on ? 'sorting' : 'mixed up', px: 36, big: 44 }); },
        read() { const q = st(), f = q.filter(x => x.L.length).sort((a, b) => b.L.length - a.L.length), go = r.gone === 12 || s.done, z = q.filter(x => !x.L.length), t = x => x.L.length + ': ' + low(x.n); return { r: { a: go ? String(f.length) : '...', b: go ? t(f[0]) : '...', c: go ? t(f[f.length - 1]) : '...', d: go ? z.length ? z.map(x => low(x.n)).join('; ') : 'none' : '...' }, table: { head: ['Feature', { t: 'Members of the groups', c: 'amber' }], rows: last(got, 8, ['–', '–']) }, verdict: s.t <= T0 ? ['equation', 'Mixed up', 'Who belongs together? Decide first, then sort.'] : !go ? ['equation', 'Sorting by: ' + low(FE[r.ph ? s.P.f2 : s.P.f1][0]), 'Every carrier asks one question only.'] : [eq(s), two(s.P) && r.ph ? f.length + ' groups from two features' : FE[s.P.f1][1] + ' or ' + low(FE[s.P.f1][2]), two(s.P) && r.ph ? 'Members of one group now share two features. ' + (z.length ? 'No being here is in the group: ' + low(z[0].n) + '.' : '') : FE[s.P.f1][3]] }; },
        labels: [0, 1, 2, 3].map(k => ({ cls: ['cyan', 'gold', 'teal', 'viol'][k], pr: 20 - k, text: () => { const ph = r.ph || 0; return r.rd && k < r.rd[ph].m ? gname(s.P, k, ph) : ''; }, at: vec(() => r.at['g' + k]), lift: -8 })).concat(Object.keys(TR).map((n, i) => ({ cls: 'nm', pr: 5, text: () => s.P.l === 'yes' ? NM(n) : '', at: vec(() => r.at['i' + i]), lift: 3 }))) });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 2 ---------- */
  /* features that can be compared: backbone, steady warm body, milk, eggs, breathing, cover, heart chambers, walking legs */
  const AN = LAB.AN = {
    fish: { w: 'water', c: 'dark', z: 'mid', t: ['yes', 'no', 'no', 'yes', 'gills', 'scales', '2', '0'] }, whale: { w: 'water', c: 'dark', z: 'big', t: ['yes', 'yes', 'yes', 'no', 'lungs', 'hair', '4', '0'] }, penguin: { w: 'water', c: 'dark', z: 'mid', t: ['yes', 'yes', 'no', 'yes', 'lungs', 'feathers', '4', '2'] },
    parakeet: { w: 'air', c: 'green', z: 'mid', t: ['yes', 'yes', 'no', 'yes', 'lungs', 'feathers', '4', '2'] }, bat: { w: 'air', c: 'light', z: 'mid', t: ['yes', 'yes', 'yes', 'no', 'lungs', 'hair', '4', '2'] }, butterfly: { w: 'air', c: 'light', z: 'small', t: ['no', 'no', 'no', 'yes', 'air tubes', 'hard coat', 'tube', '6'] },
    frog: { w: 'land', c: 'green', z: 'small', t: ['yes', 'no', 'no', 'yes', 'lungs', 'moist skin', '3', '4'] }, lizard: { w: 'land', c: 'light', z: 'mid', t: ['yes', 'no', 'no', 'yes', 'lungs', 'scales', '3', '4'] }, elephant: { w: 'land', c: 'dark', z: 'big', t: ['yes', 'yes', 'yes', 'no', 'lungs', 'hair', '4', '4'] }, spider: { w: 'land', c: 'light', z: 'small', t: ['no', 'no', 'no', 'yes', 'book lungs', 'hard coat', 'tube', '8'] }
  };
  const UF = LAB.UF = { home: ['Where it is active', ['Water', 'Air', 'Land'], n => ['water', 'air', 'land'].indexOf(AN[n].w), 'The members are no more alike than animals of different groups. They share a way of life, not a body plan.'], colour: ['Colour', ['Green', 'Grey or black', 'Brown or orange'], n => ['green', 'dark', 'light'].indexOf(AN[n].c), 'Members are no more alike than animals of different groups. Colour says little about the rest.'], size: ['Size', ['Below 10 cm', '10 cm to 2 m', 'Above 2 m'], n => ['small', 'mid', 'big'].indexOf(AN[n].z), 'It helps a little here, but size also changes while one and the same animal grows.'], back: ['Backbone', ['No backbone', 'Backbone'], n => AN[n].t[0] === 'yes' ? 1 : 0, 'It makes a clear first cut. But the group with a backbone is still large and mixed, so more features must follow.'], cover: ['Body cover', ['Hair', 'Feathers', 'Scales', 'Moist skin', 'Hard coat'], n => ['hair', 'feathers', 'scales', 'moist skin', 'hard coat'].indexOf(AN[n].t[5]), 'Who shares the body cover mostly shares warm or cold body, eggs or milk and heart too.'] }, UK = Object.keys(UF), SKIP = { back: 0, cover: 5 };
  /* part of the other features that two animals share, from 0 to 1 */
  LAB.share = (P, a, b) => { const sk = SKIP[P.f]; let n = 0, k = 0; AN[a].t.forEach((v, i) => { if (i === sk) return; n++; if (v === AN[b].t[i]) k++; }); return k / n; };
  LAB.score = f => { const G = {}; Object.keys(AN).forEach(n => (G[UF[f][2](n)] = G[UF[f][2](n)] || []).push(n)); let q = 0, c = 0, bt = 0, bn = 0; const L = Object.keys(AN); L.forEach((x, i) => L.slice(i + 1).forEach(y => { if (UF[f][2](x) !== UF[f][2](y)) { bt += LAB.share({ f }, x, y); bn++; } })); const per = {}; for (const k in G) { let a = 0, m = 0; G[k].forEach((x, i) => G[k].slice(i + 1).forEach(y => { a += LAB.share({ f }, x, y); m++; })); per[k] = m ? a / m : null; q += a; c += m; } return { all: q / c, out: bt / bn, gain: q / c - bt / bn, per, G }; };
  const pc = v => round(v * 100) + ' %';
  LAB.tabs.push({
    nav: 'Good or poor feature', title: 'Which feature makes good groups?', startLabel: 'Group and compare', again: 'Compare again', hold: 2.2, table: true, tableTitle: 'Your comparison',
    explain: 'Ten animals are grouped by one feature. Then lines compare the members of each group in other features of the body. In a good group the members share much more with each other than with outsiders.',
    params: [{ key: 'f', type: 'choice', label: 'Group by', def: 'home', options: UK.map(k => opt(k, UF[k][0])) }, { key: 'l', type: 'choice', label: 'Names', def: 'yes', options: [opt('yes', 'Show'), opt('no', 'Hide')] }],
    reads: [{ k: 'a', label: 'Shared inside a group', c: 'teal' }, { k: 'b', label: 'Shared with other groups', c: 'amber' }, { k: 'c', label: 'Most alike group', c: 'cyan' }, { k: 'd', label: 'Least alike group', c: 'net' }],
    steps: ['Group by where the animals are active. Look at the lines between fish, whale and penguin.', 'Green lines mean much in common, red lines little. Which group is the worst?', 'Group by body cover. What happens to the lines?', 'For all five features, compare “inside a group” with “with other groups”. Which gap is the largest?', 'Where did the bat go each time? Which group suits it best?'],
    remember: ['A good feature tells you many other things about a living being at once.', 'Home and colour can be alike by way of life, not by body plan.', 'So biologists prefer features of body structure, cells and development.'],
    auto: UK.map(f => ({ set: { f, l: 'yes' }, say: `Grouped by ${low(UF[f][0])}: ${pc(LAB.score(f).all)} shared inside a group, ${pc(LAB.score(f).out)} with other groups.` })),
    note: 'Compared: backbone, steady warm body, milk, eggs, breathing, cover, heart, walking legs (not the grouping feature itself). Ten animals only, not to scale.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.sort(s, 0, { cast: Object.keys(AN), size: .37, groups: P => [{ m: UF[P.f][1].length, g: UF[P.f][2] }], links: LAB.share }), mon = s.display(...D), got = {}, q = () => LAB.score(s.P.f), ends = z => { const L = Object.keys(z.per).filter(k => z.per[k] !== null).sort((a, b) => z.per[b] - z.per[a]); return [L[0], L[L.length - 1]]; };
      Object.assign(s, std(s, got), { cam: { target: [.0, .37, .0], dir: [.02, .48, 1], w: 3.32, h: 1.72, wNarrow: 2.3, tNarrow: [-.30, .42, .02] }, targets: () => [r.g], onParam: k => k === 'l' ? '' : 'play', after() { if (manual()) { delete got[s.P.f]; got[s.P.f] = [UF[s.P.f][0], pc(q().all), pc(q().out)]; } },
        sync() { r.draw(s.t); const z = q(), on = r.settled || s.done; LAB.board(mon, s.P.f + on, { title: UF[s.P.f][0], rows: UF[s.P.f][1].map((n, k) => [n, !on ? '...' : z.per[k] === null || z.per[k] === undefined ? 'one member' : pc(z.per[k]), !on || z.per[k] === null ? C.M : z.per[k] > .7 ? OK : z.per[k] > .4 ? C.E : C.H]), foot: on ? 'inside ' + pc(z.all) + ', outside ' + pc(z.out) : 'grouping', px: 38, big: 34 }); },
        read() { const z = q(), on = r.settled || s.done, [a, b] = ends(z), t = k => UF[s.P.f][1][k] + ', ' + pc(z.per[k]); return { r: { a: on ? pc(z.all) : '...', b: on ? pc(z.out) : '...', c: on ? t(a) : '...', d: on ? a === b ? '–' : t(b) : '...' }, table: { head: ['Grouped by', { t: 'Inside', c: 'teal' }, { t: 'With others', c: 'amber' }], rows: last(got, 5, ['–', '–', '–']) }, verdict: !on ? ['equation', 'Grouping by: ' + low(UF[s.P.f][0]), 'Are the members alike in other ways too?'] : [z.gain > .3 ? 'equation rest' : 'equation', z.gain > .3 ? 'A good feature' : z.gain > .1 ? 'A fair feature' : 'A poor feature', UF[s.P.f][3]] }; },
        labels: [0, 1, 2, 3, 4].map(k => ({ cls: ['cyan', 'gold', 'teal', 'viol', 'amber'][k], pr: 20 - k, text: () => UF[s.P.f][1][k] || '', at: vec(() => r.at['g' + k]), lift: -8 })).concat(Object.keys(AN).map((n, i) => ({ cls: 'nm', pr: 5, text: () => s.P.l === 'yes' ? NM(n) : '', at: vec(() => r.at['i' + i]), lift: 3 }))) });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 3 ---------- */
  const KA = LAB.KA, KQ = LAB.KQ, KE = LAB.KE, KW = { elephant: 'It has hair and a backbone, and the calf drinks milk.', bat: 'It flies, but it has hair and feeds its young with milk. Its wings are skin, not feathers.', whale: 'It looks like a fish, but it breathes with lungs, has a few hairs and feeds its calf with milk.', penguin: 'It cannot fly, but it has feathers and lays eggs. So it is a bird.', parakeet: 'Feathers settle it: every bird has them, and no other animal of today.', lizard: 'Dry scales keep the water in, and it breathes with lungs all its life.', frog: 'Its skin is moist and bare. The young tadpole has gills, the grown frog has lungs.', fish: 'It has gills all its life, and fins and scales.', butterfly: 'A hard coat carries the body from outside. There is no bone in it.', snail: 'The body is soft, and the shell is not a skeleton of bones.' };
  LAB.tabs.push({
    nav: 'Yes or no key', title: 'How does a key find the group?', startLabel: 'Send it through', again: 'Send it again', hold: 1.8, table: true, tableTitle: 'Your results',
    explain: 'A key asks one question at every gate. Yes and no lead to different tracks. Let the scanner answer, or answer yourself.',
    params: [{ key: 'k', type: 'choice', label: 'Animal', def: 'elephant', options: Object.keys(KA).map(k => opt(k, NM(k))) }, { key: 'w', type: 'choice', label: 'Who answers?', def: 'scan', options: [opt('scan', 'The scanner'), opt('me', 'I answer')] }, { key: 'ans', type: 'pad', label: 'Your answer at this gate', options: [opt('yes', 'Yes'), opt('no', 'No')], show: s => s.P.w === 'me' }],
    reads: [{ k: 'q', label: 'Question', c: 'amber' }, { k: 'n', label: 'Gate', c: 'cyan' }, { k: 'a', label: 'Answers so far', c: 'net' }, { k: 'g', label: 'Group', c: 'teal' }],
    steps: ['Send the elephant through. How many questions does it need?', 'Which two animals need all five questions? Why?', 'Choose the bat or the whale. Guess the group first.', 'Switch to “I answer” and guide three animals yourself.', 'Write a key with yes and no questions for five things in your school bag.'],
    remember: ['A key is a chain of questions with only two answers each.', 'Animals with a backbone form five large groups: fish, amphibians, reptiles, birds and mammals.', 'Flying does not make a bird, and swimming does not make a fish.'],
    auto: ['elephant', 'butterfly', 'bat', 'penguin', 'lizard', 'whale', 'frog', 'fish', 'snail', 'parakeet'].map(k => ({ set: { k, w: 'scan' }, say: `${NM(k)}: ${low(KE[LAB.keyEnd(k)])}.` })),
    note: 'Not to scale. A key like this works for typical animals; some rare kinds are exceptions, for example mammals that lay eggs.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.key(s, 0), mon = s.display(...D), got = {}; let open = 0, bad = ''; const n = () => s.P.k, me = () => s.P.w === 'me', gate = () => max(0, r.gate === undefined ? 0 : r.gate), wait = () => me() && r.gate >= 0 && open <= r.gate, A = () => KA[n()].slice(0, r.gate < 0 ? 0 : gate() + (r.ans && !wait() ? 1 : 0)), fin = () => r.fin || s.done;
      Object.assign(s, std(s, got), { cam: { target: [-.03, .43, .02], dir: [.02, .44, 1], w: 3.05, h: 1.62, wNarrow: 2.5, tNarrow: [-.24, .42, .04] }, targets: () => [r.g], onParam: () => 'play', after() { if (manual()) { delete got[n()]; got[n()] = [NM(n()), KE[LAB.keyEnd(n())], String(KA[n()].length)]; } }, live: false,
        action(k, a) { if (!wait()) return; if (a === KA[n()][r.gate]) { open = r.gate + 1; bad = ''; return 'play'; } bad = a; return 'play'; },
        sync() { r.draw(s.t); const g = gate(); LAB.board(mon, [n(), A().length, fin(), wait(), bad].join('|'), { title: 'Key: ' + NM(n()).toLowerCase(), rows: KQ.map((q, i) => [q[0], i < A().length ? A()[i] : i === g && r.gate >= 0 && !fin() ? '?' : '', i < A().length ? A()[i] === 'yes' ? OK : C.H : C.E, i === g && !fin()]), foot: fin() ? KE[LAB.keyEnd(n())].toUpperCase() : wait() ? bad ? 'look again' : 'YES OR NO?' : 'question ' + (g + 1), px: 40 }); },
        read() { const g = gate(), f = fin(); return { r: { q: f ? 'finished' : r.gate < 0 ? 'on the way' : KQ[g][0], n: f ? KA[n()].length + ' used' : (g + 1) + ' of 5', a: A().join(', ') || '–', g: f ? KE[LAB.keyEnd(n())] : '?' }, table: { head: ['Animal', { t: 'Group', c: 'teal' }, { t: 'Questions', c: 'cyan' }], rows: last(got, 10, ['–', '–', '–']) }, verdict: f ? ['equation rest', NM(n()) + ': ' + low(KE[LAB.keyEnd(n())]), KW[n()]] : bad ? ['equation', 'Not quite: look again', KQ[g][1] + ' ' + KW[n()]] : ['equation', KQ[g][1], wait() ? 'Answer with Yes or No.' : 'The scanner looks at the ' + NM(n()).toLowerCase() + '.'] }; },
        labels: [{ cls: 'gold', pr: 20, text: () => NM(n()), at: vec(() => r.at.who), lift: 6 }, { cls: 'amber', pr: 18, text: () => KQ[gate()][0], at: vec(() => r.at.q), lift: 12 }].concat(KE.map((x, i) => ({ cls: 'teal', pr: 9 - i, text: x, at: vec(() => r.at['e' + i]), lift: -6 }))) });
      LAB.source(s, () => r); const step = s.step, reset = s.reset; s.step = dt => { if (me()) { const lim = r.gateT(open) + .8; if (s.t < lim || open >= KA[n()].length) { const d = open >= KA[n()].length ? dt : min(dt, max(0, lim - s.t)); if (d > 0) step(d); } } else step(dt); }; s.reset = () => { open = 0; bad = ''; reset(); }; return s;
    }
  });

  /* ---------- 4 ---------- */
  const KT = LAB.KT, KN = LAB.KN, KX = ['bacteria', 'mostly single cells with a nucleus', 'mushrooms, moulds and yeasts', 'plants', 'animals'], WT = { '': 'none', other: 'yes', chitin: 'yes, of chitin', cellulose: 'yes, of cellulose' }, KY = {
    bacterium: 'No nucleus. That alone is enough for Monera.', blue: 'It makes its own food like a plant, but it has no nucleus. So it belongs to Monera.', paramecium: 'One cell with a nucleus and no wall: Protista.', amoeba: 'One cell with a nucleus. It flows around its food.', alga: 'It is green and makes food, but it is only one cell with a nucleus. So it counts as Protista here.', yeast: 'Only one cell, but its wall is made of chitin and it takes in food. Yeast is a fungus.', mushroom: 'It stands still like a plant, but it takes in food, and its walls are made of chitin.', moss: 'Many cells with walls of cellulose, and it makes its own food. It has no real roots.', fern: 'Many cells with walls of cellulose, and it makes its own food.', sunflower: 'Many cells with walls of cellulose, and it makes its own food.', jelly: 'Many cells without walls. It catches its food, so it is an animal.', worm: 'Many cells without walls, and it eats: an animal.', snail: 'Many cells without walls, and it eats: an animal. The shell is no cell wall.', spider: 'Many cells without walls, and it eats: an animal.', frog: 'Many cells without walls, and it eats: an animal.' };
  LAB.tabs.push({
    nav: 'Five kingdoms', title: 'Which four features make five kingdoms?', startLabel: 'Scan it', again: 'Scan again', hold: 1.4, table: true, tableTitle: 'Your kingdoms',
    explain: 'The scanner reads four features: nucleus, number of cells, cell wall and food. Together they lead to one of five kingdoms. Fill all five stands.',
    params: [{ key: 'k', type: 'choice', label: 'Living being', def: 'bacterium', options: Object.keys(KT).map(k => opt(k, NM(k))) }],
    reads: [{ k: 'a', label: 'Nucleus', c: 'net' }, { k: 'b', label: 'Cells', c: 'cyan' }, { k: 'c', label: 'Cell wall', c: 'amber' }, { k: 'd', label: 'Food', c: 'teal' }],
    steps: ['Scan the bacterium. Which lamp settles its kingdom?', 'Compare the green alga with the moss. Why do they part?', 'Compare the mushroom with the fern. Two features differ. Which ones?', 'Find the fungus with only one cell.', 'Sort all fifteen. Which kingdom is the fullest here?'],
    remember: ['Monera: one cell, no nucleus. Protista: mostly one cell, with a nucleus.', 'Fungi: walls of chitin, take in food. Plantae: walls of cellulose, make food.', 'Animalia: many cells, no cell walls, eat other living beings.'],
    auto: ['bacterium', 'blue', 'amoeba', 'alga', 'mushroom', 'yeast', 'moss', 'sunflower', 'jelly', 'spider', 'frog'].map(k => ({ set: { k }, say: `${NM(k)}: ${KN[LAB.kingdom(k)]}.` })),
    note: 'Not to scale. Five kingdoms after Robert Whittaker, 1969. Newer systems use genes and draw some borders in another way.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.kings(s, 0), mon = s.display(...D), got = {}, n = () => s.P.k, q = () => KT[n()], V = () => [q()[0] ? 'yes' : 'no', q()[1] ? 'many' : 'one', WT[q()[2]], q()[3] ? 'makes its own' : 'takes it in'];
      Object.assign(s, std(s, got), { clear() { wipe(got); r.keep.clear(); }, cam: { target: [.0, .44, .02], dir: [.02, .42, 1], w: 3.05, h: 1.5, wNarrow: 2.45, tNarrow: [-.32, .56, .02] }, targets: () => [r.g], after() { r.keep.add(n()); if (manual()) { delete got[n()]; got[n()] = [NM(n()), KN[LAB.kingdom(n())]]; } },
        sync() { if (!manual() && s.t < .05 && LAB.app.sc === 0) r.keep.clear(); r.draw(s.t); const v = V(); LAB.board(mon, n() + r.n, { title: NM(n()), rows: ['Nucleus', 'Cells', 'Cell wall', 'Food'].map((x, i) => [x, r.n > i ? v[i] : '...', r.n > i ? [q()[0], q()[1], q()[2], q()[3]][i] ? OK : C.H : C.M]), foot: r.n > 3 ? KN[LAB.kingdom(n())].toUpperCase() : 'scanning', px: 42, big: 34 }); },
        read() { const v = V(), g = i => r.n > i ? v[i] : '...', k = LAB.kingdom(n()); return { r: { a: g(0), b: g(1), c: g(2), d: g(3) }, table: { head: ['Living being', { t: 'Kingdom', c: 'teal' }], rows: last(got, 15, ['–', '–']) }, verdict: r.n < 4 ? ['equation', 'Scanning: ' + NM(n()).toLowerCase(), 'Which kingdom do you expect?'] : [eq(s), KN[k] + ', ' + KX[k], KY[n()]] }; },
        labels: [{ cls: 'gold', pr: 20, text: () => NM(n()), at: vec(() => r.at.who), lift: 8 }].concat(KN.map((x, i) => ({ cls: 'cyan', pr: 15 - i, text: x, at: vec(() => r.at['k' + i]), lift: 4 })), ['Nucleus', 'Many cells', 'Cell wall', 'Own food'].map((x, i) => ({ cls: 'teal', pr: 6, text: x, at: vec(() => r.at['l' + i]), lift: 8 + (i % 2) * 24 }))) });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 5 ---------- */
  const CL = LAB.CL, CK = Object.keys(CL), PN = { wall: ['Cell wall', 'gold'], mem: ['Cell membrane', 'amber'], cyt: ['Cytoplasm', 'teal'], nuc: ['Nucleus', 'cyan'], dna: ['Free hereditary material', 'amber'], chl: ['Chloroplast', 'teal'], vac: ['Vacuole', 'cyan'], mit: ['Mitochondrion', 'amber'], food: ['Food vacuole', 'teal'], gol: ['Golgi body', 'gold'] }, CF = { none: 'Nothing', wall: 'Cell wall', nuc: 'Nucleus', chl: 'Chloroplasts' }, KG = { cbac: 'Monera', cprot: 'Protista', cfungus: 'Fungi', cplant: 'Plantae', canimal: 'Animalia' };
  const CW = { cbac: 'The hereditary material lies free in the cytoplasm. A firm wall surrounds the cell.', cprot: 'An amoeba is one cell with a nucleus. It has no wall, so its shape can flow.', cfungus: 'Part of a thread of the mushroom. The wall is made of chitin, and there are no chloroplasts.', cplant: 'A wall of cellulose, chloroplasts that make food and one large vacuole.', canimal: 'Only a thin membrane and no wall. Food must come from outside.' };
  LAB.tabs.push({
    nav: 'Look inside cells', title: 'What do cells tell us about the group?', startLabel: 'Compare', again: 'Compare again', hold: 1.6, table: true, tableTitle: 'What you compared',
    explain: 'One open cell from each kingdom. Choose a feature: cells that have it rise and the part glows. Or bring one cell to the front and turn it.',
    params: [{ key: 'f', type: 'choice', label: 'Feature to look for', def: 'nuc', options: Object.keys(CF).map(k => opt(k, CF[k])) }, { key: 'c', type: 'choice', label: 'Bring to the front', def: 'all', options: [opt('all', 'All five')].concat(CK.map(k => opt(k, CL[k].n))) }],
    reads: [{ k: 'a', label: 'Cell wall', c: 'amber' }, { k: 'b', label: 'Nucleus', c: 'cyan' }, { k: 'c', label: 'Chloroplasts', c: 'teal' }, { k: 'd', label: 'Kingdom', c: 'net' }],
    steps: ['Look for the nucleus. Which cell stays down?', 'Look for the cell wall. Which three rise?', 'Which single cell can make food in light?', 'Bring the bacterium to the front. Where is its hereditary material?', 'Describe one cell in three words. Can a friend name the kingdom?'],
    remember: ['Cells without a nucleus are called prokaryotic, cells with a nucleus eukaryotic.', 'Bacteria, fungi and plants have cell walls, but of different materials.', 'Features inside the cell cannot be seen from outside, yet they divide life most clearly.'],
    auto: [['nuc', 'all'], ['wall', 'all'], ['chl', 'all'], ['none', 'cbac'], ['none', 'cprot'], ['none', 'cfungus'], ['none', 'cplant'], ['none', 'canimal']].map(([f, c]) => ({ set: { f, c }, say: c === 'all' ? `${CF[f]}: ${CK.filter(k => LAB.has(k, f)).length} of the 5 cells.` : `${CL[c].n}: ${KG[c]}.` })),
    note: 'Models of typical cells, cut open; colours are not natural, sizes differ (a bacterium is about ten times shorter than an animal cell). Some Protista also have walls or chloroplasts.',
    build() {
      const s = LAB.stage(), r = LAB.rigs.cells(s, 0), mon = s.display(1.38, -.90, -.36, .80), got = {}, one = () => s.P.c !== 'all', yn = (c, p) => LAB.has(c, p) ? 'yes' : 'no', cnt = p => CK.filter(c => LAB.has(c, p)).length + ' of 5';
      Object.assign(s, std(s, got), { cam: { target: [.03, .55, .02], dir: [.02, .14, 1], w: 3.25, h: 1.5, wNarrow: 2.5, tNarrow: [-.28, .62, .02] }, targets: () => [r.g], after() { if (manual()) { const id = s.P.c + s.P.f; delete got[id]; got[id] = one() ? [CL[s.P.c].n, KG[s.P.c]] : [CF[s.P.f], CK.filter(c => LAB.has(c, s.P.f)).map(c => CL[c].n.toLowerCase()).join(', ') || '–']; } },
        sync() { r.draw(s.t); const f = s.P.f; LAB.board(mon, s.P.c + f, one() ? { title: CL[s.P.c].n + ' cell', rows: [['Nucleus', yn(s.P.c, 'nuc'), LAB.has(s.P.c, 'nuc') ? OK : C.H], ['Cell wall', yn(s.P.c, 'wall'), LAB.has(s.P.c, 'wall') ? OK : C.H], ['Chloroplasts', yn(s.P.c, 'chl'), LAB.has(s.P.c, 'chl') ? OK : C.H]], foot: KG[s.P.c].toUpperCase() } : { title: f === 'none' ? 'Five kingdoms' : CF[f], rows: CK.map(c => [CL[c].n, f === 'none' ? KG[c] : yn(c, f), f === 'none' ? C.P : LAB.has(c, f) ? OK : C.H]), foot: f === 'none' ? 'one cell of each' : cnt(f) + ' cells', px: 40 }); },
        read() { const c = s.P.c, f = s.P.f; return { r: one() ? { a: yn(c, 'wall'), b: yn(c, 'nuc'), c: yn(c, 'chl'), d: KG[c] } : { a: cnt('wall'), b: cnt('nuc'), c: cnt('chl'), d: 'all five' }, table: { head: ['Looked at', { t: 'Result', c: 'teal' }], rows: last(got, 8, ['–', '–']) }, verdict: one() ? [eq(s), CL[c].n + ' cell: ' + KG[c], CW[c]] : [eq(s), f === 'none' ? 'Five open cells' : CF[f] + ' in ' + cnt(f) + ' cells', { none: 'Choose a feature and watch which cells rise.', nuc: 'Only the bacterium has none. This splits life into two large parts.', wall: 'Bacterium, mushroom and leaf have a wall. Amoeba and animal cell do not.', chl: 'Only the leaf cell can catch light and make food here.' }[f]] }; },
        labels: CK.map((c, i) => ({ cls: 'gold', pr: 20 - i, text: () => CL[c].n, at: vec(() => r.at[c]), lift: 8 })).concat(Object.keys(PN).map(p => ({ cls: PN[p][1], pr: 8, text: PN[p][0], at: vec(() => r.at['p_' + p]), lift: ['vac', 'mit', 'gol', 'cyt', 'nuc'].includes(p) ? -26 : 28 }))) });
      return LAB.source(s, () => r);
    }
  });

  /* ---------- 6 ---------- */
  const won = new Set(), KEYS = [1, 2, 3, 4, 5], ABC = ['A', 'B', 'C'], MIS = {
    1: { n: 'The bat', g: 'key', P: { k: 'bat', stop: 1 }, W: { k: 'bat' }, q: 'It flies through the night like a bird. To which group does the bat belong?', o: ['Birds', 'Mammals', 'Reptiles'], ok: 1, why: 'It has hair and feeds its young with milk. Its wings are skin between long fingers.', no: 'Look at the body, not at the flying. Is it covered with feathers?' },
    2: { n: 'Water animals', g: 'useful', P: { f: 'home', l: 'yes' }, q: 'Fish, whale and penguin all swim. Why is “lives in water” a poor feature for a group?', o: ['Water animals are rare', 'They share few other features', 'They have different colours'], ok: 1, why: 'Breathing, heart and body cover differ. They only share a way of life.', no: 'Look at the colour of the lines inside the water group.' },
    3: { n: 'Unknown cell', g: 'cells', P: { f: 'wall', c: 'all' }, q: 'A cell has a wall and a nucleus, but no chloroplasts. The being takes in food. What is it?', o: ['A plant', 'An animal', 'A fungus'], ok: 2, why: 'Wall and nucleus, but no way to make food: that fits the fungi.', no: 'Animals have no wall. A plant cell that makes food needs chloroplasts.' },
    4: { n: 'Yeast', g: 'kings', P: { k: 'yeast', stop: 1 }, W: { k: 'yeast' }, q: 'One cell, with a nucleus, a wall of chitin, and it takes in food. Which kingdom?', o: ['Fungi', 'Monera', 'Plantae'], ok: 0, why: 'Chitin in the wall is the sign of the fungi, even with only one cell.', no: 'It has a nucleus, so it is not Monera. Does it make its own food?' },
    5: { n: 'Two features', g: 'sort', P: { f1: 'cells', f2: 'food', l: 'yes' }, q: 'You sort by two yes or no features. How many groups can you get at most?', o: ['2', '3', '4'], ok: 2, why: '2 × 2 = 4. Here one group is empty: no single cell in this set makes its own food.', no: 'The first feature gives two groups. The second can split each of them again.' }
  };
  LAB.tabs.push({
    nav: 'Challenge', title: 'Can you find the right group?', startLabel: 'Play the scene', again: 'Play it again', pips: 5, hold: 1.4, explain: 'Five short problems about features, keys, cells and kingdoms. Think first, then choose A, B or C. Play the scene as often as you like.',
    params: [{ key: 'k', type: 'choice', label: 'Problem', def: 1, physical: true, options: KEYS.map(v => opt(v, v + ' ' + MIS[v].n)) }, { key: 'ans', type: 'choice', label: 'Your answer', def: -1, options: ABC.map((q, i) => opt(i, q)) }, { key: 'go', type: 'pad', label: 'Continue', options: [opt('next', 'Next problem')] }],
    reads: [{ k: 'a', label: 'A' }, { k: 'b', label: 'B' }, { k: 'c', label: 'C' }, { k: 'y', label: 'Your answer', c: 'net' }],
    steps: ['Read the problem in the box below.', 'Play the scene and look for a clue.', 'Remember what you found in tabs 1 to 5.', 'Choose A, B or C. Can you solve all five?'],
    remember: ['Groups should rest on features of the body and the cell, not on home, colour or size.', 'Several features together place a living being more safely than one.'],
    auto: KEYS.map(k => ({ set: { k, ans: -1 }, say: ['', 'To which group does the bat belong?', 'Why is water a poor feature?', 'Whose cell is it?', 'Which kingdom is yeast in?', 'How many groups at most?'][k] })),
    note: 'Every scene has its own scale and simplifications, as in tabs 1 to 5.',
    build() {
      const s = LAB.stage(), mon = s.display(...D), m = () => MIS[s.P.k], good = () => !!s.P && s.P.ans === m().ok, rig = {}, make = k => { const n = MIS[k].g; let r = rig[n]; if (!r) { r = rig[n] = n === 'sort' ? LAB.rigs.sort(s, 0, { cast: Object.keys(TR), groups: LAB.rounds }) : n === 'useful' ? LAB.rigs.sort(s, 0, { cast: Object.keys(AN), size: .37, groups: P => [{ m: 3, g: UF.home[2] }], links: LAB.share }) : LAB.rigs[n](s, 0); const st = r.start; r.start = () => st(Object.assign({}, good() && MIS[k].W || MIS[k].P)); r.start(); r.draw(0); } return r; }, cur = () => make(s.P ? s.P.k : 1), show = () => { const c = cur(); for (const k in rig) rig[k].g.visible = rig[k] === c; };
      const row = (cls, text, at, lift, pr) => ({ cls, lift, pr, text, at: vec(at) }), is = n => m().g === n, A = k => cur().at[k] || no;
      const labs = [row('gold', () => is('key') ? 'Bat' : is('kings') ? 'Yeast' : '', () => A('who'), 8, 20), row('amber', () => is('key') ? good() ? '' : 'Hair and milk?' : '', () => A('q'), 12, 18)].concat(KE.map((x, i) => row('teal', () => is('key') ? x : '', () => A('e' + i), -6, 9)), KN.map((x, i) => row('cyan', () => is('kings') ? x : '', () => A('k' + i), 4, 9)), [0, 1, 2, 3].map(i => row(['cyan', 'gold', 'teal', 'viol'][i], () => is('useful') ? UF.home[1][i] || '' : is('sort') ? gname(MIS[5].P, i, cur().ph || 0) || '' : '', () => A('g' + i), -8, 20)), CK.map(c => row('gold', () => is('cells') ? CL[c].n : '', () => A(c), 8, 15)), Array.from({ length: 12 }, (_, i) => row('nm', () => { const L = is('useful') ? Object.keys(AN) : is('sort') ? Object.keys(TR) : []; return L[i] ? NM(L[i]) : ''; }, () => A('i' + i), 3, 4)));
      Object.assign(s, { cam: { target: [.0, .36, .02], dir: [.02, .44, 1], w: 3.08, h: 1.62, wNarrow: 2.4, tNarrow: [-.28, .50, .02] }, passed: () => won, manual() { s.P.ans = -1; s.reset(); }, targets: () => [cur().g],
        onParam(k) { if (k === 'k') { s.P.ans = -1; s.reset(); return ''; } if (good()) won.add(s.P.k); return 'play'; }, action(k, a) { if (a === 'next') { s.P.k = s.P.k % 5 + 1; s.P.ans = -1; s.reset(); return 'stop'; } },
        sync() { const q = m(), g = good(); show(); cur().draw(s.t); LAB.board(mon, s.P.k + '|' + s.P.ans, { title: `Problem ${s.P.k}: ${q.n}`, rows: q.o.map((o, i) => [ABC[i], o, s.P.ans === i ? g ? OK : C.H : C.T]), foot: s.P.ans < 0 ? 'A, B or C?' : g ? 'CORRECT' : 'NOT YET', big: 32 }); },
        read() { const q = m(); return { r: { a: q.o[0], b: q.o[1], c: q.o[2], y: s.P.ans < 0 ? 'Not yet' : ABC[s.P.ans] }, verdict: s.P.ans < 0 ? ['equation', `Problem ${s.P.k}: ${q.n}`, q.q] : good() ? ['equation rest', 'Correct', q.why] : ['equation', 'Not yet', q.no] }; },
        labels: labs });
      return LAB.source(s, cur);
    }
  });
})();
/* ===== app ===== */
/* Interface, Auto/Manual control and the main loop. */
(function () {
  const E = LAB.engine, K = LAB.kit, $ = id => document.getElementById(id), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.textContent = h; return e; };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const PAGES = ['sort', 'useful', 'key', 'kingdoms', 'cells', 'challenge'];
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
    if (!['dais', 'kit', 'tools', 'bacterium', 'blue', 'paramecium', 'amoeba', 'alga', 'yeast', 'mushroom', 'moss', 'fern', 'sunflower', 'jelly', 'worm', 'snail', 'butterfly', 'spider', 'fish', 'frog', 'lizard', 'parakeet', 'bat', 'penguin', 'elephant', 'whale', 'cbac', 'cprot', 'cfungus', 'cplant', 'canimal'].every(k => window.LAB_ASSETS && LAB_ASSETS[k])) { const m = $('msg'); m.hidden = false; m.textContent = 'The laboratory could not be loaded. Keep the assets folder next to index.html.'; return; }
    $('zin').onclick = () => E.zoom(.8); $('zout').onclick = () => E.zoom(1.25); $('home').onclick = () => E.home();
    $('gl').addEventListener('keydown', e => { const f = { ArrowLeft: () => E.orbit(-.12, 0), ArrowRight: () => E.orbit(.12, 0), ArrowUp: () => E.orbit(0, -.08), ArrowDown: () => E.orbit(0, .08), '+': () => E.zoom(.8), '=': () => E.zoom(.8), '-': () => E.zoom(1.25), '0': () => E.home(), ' ': A.play }[e.key]; if (f) { e.preventDefault(); f(); } });
    new IntersectionObserver(x => { visible = x[x.length - 1].isIntersecting; E.dirty = true; }).observe($('stage'));
    document.addEventListener('visibilitychange', () => { E.dirty = true; });
    A.select(0); A.ready = true; requestAnimationFrame(frame);
  }
  start();
})();

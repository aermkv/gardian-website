/**
 * Settings of the interactive IBC scene, copied from the Gardian Tech Hub viewer
 * (https://www.gardiantechhub.com/?p=applications&option_id=ibc — response of /config?option_id=ibc
 * and ModelViewerConfig of the interactive_website_2.0 project, read 2026-10-27). Values are kept
 * verbatim; the only intended differences are the white background and no layer panel (all layers
 * of the option are shown together), as requested for the homepage.
 */
export const TY_GARD_SCENE = {
  /** Root of the copied files in /public (folder structure mirrors models/MODELS of the Tech Hub). */
  base: '/models/ty-gard-ibc/',
  dracoDecoderPath: '/vendor/draco/',

  // Option "IBC": models in their layer order. All are visible at once (no layer UI on the homepage).
  models: [
    { name: 'Truck', file: 'MODELS/0001/truck.gltf' },
    { name: 'Trailer', file: 'MODELS/0021/trailer_for_container.gltf' },
    { name: 'Container bottom', file: 'MODELS/0022/container_bottom.gltf' },
    { name: 'Cargo', file: 'MODELS/0061/cargo_ibc.gltf' },
    { name: 'Ty-Gard', file: 'MODELS/0062/ty_gard_ibc.gltf' },
    { name: 'Ty-Patch', file: 'MODELS/0063/ty_patch_ibc.gltf' },
    // "mipmaps": 9729 (LINEAR, no mipmaps) for the container walls, as in the Tech Hub config.
    { name: 'Container walls', file: 'MODELS/0023/container_top.gltf', mipmaps: 9729 },
  ],

  // Camera: the option's camera_position / camera_target are the start view.
  fov: 50,
  near: 0.01,
  far: 1000,
  startCameraPosition: [5.98, 5.21, 7.09] as [number, number, number],
  startCameraTarget: [1.77, 2.05, -0.13] as [number, number, number],
  /**
   * Tech Hub: viewports up to 992px move the camera 1.8x further away (mobile_camera_zoom_out), because
   * its mobile viewer is a full-screen portrait canvas. The homepage stage is a landscape card, so the
   * camera only backs off as much as needed to keep the desktop horizontal framing (stage aspect
   * 830:714), capped at the same 1.8.
   */
  referenceAspect: 830 / 714,
  mobileCameraZoomOut: 1.8,

  // Controls (OrbitControls + uniform zoom step of the Tech Hub viewer).
  orbitDampingFactor: 0.08,
  rotateSpeed: 1.0,
  panSpeed: 0.8,
  zoomStepDistance: 0.35,
  /**
   * Smooth zoom buttons (homepage addition — the Tech Hub buttons jump 0.35 per click / per 60 ms).
   * A click is one step; a hold (longer than 250 ms, products-3d.ts) zooms continuously.
   * The camera eases towards the requested distance with a critically damped spring, so every move
   * accelerates and decelerates smoothly; holding a button ramps the speed up to the Tech Hub hold
   * rate (0.35 per 60 ms) and releasing it lets the camera glide to a stop.
   */
  zoomSmoothTime: 0.18,
  zoomHoldSpeed: 0.35 / 0.06,
  zoomHoldRamp: 0.5,
  pinchStepThreshold: 30,
  pinchZoomSpeedScale: 0.1,
  touchPinchSpeedScale: 1.0,

  // Environment and lights.
  hdriPath: 'hdr/rostock_laage_airport_4k_2.hdr',
  hdriIntensity: 0.5,
  /** Homepage requirement: white background (Tech Hub uses #D3D3D3). */
  backgroundColor: '#FFFFFF',
  sunBrightness: 1.2,
  sunColor: '#ffffff',
  sunAngle: [50.0, 50.0] as [number, number],
  toneMapping: 'Linear' as const,
  toneMappingExposure: 0.6,

  // Shadows on the ground disc.
  planeVisible: true,
  shadowMapSize: 4096,
  shadowOpacity: 0.2,
  shadowOpacityFar: 0.02,
  shadowFadeDistance: 8.0,
  shadowBias: -0.0001,
  shadowNormalBias: 0.01,
  shadowFloorRadius: 15,

  // Render quality.
  maxDevicePixelRatio: 1.5,
  lowQualityPixelRatio: 0.9,
  powerPreference: 'low-power' as WebGLPowerPreference,
} as const;

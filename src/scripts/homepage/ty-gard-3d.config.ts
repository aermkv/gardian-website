/**
 * Settings of the interactive IBC scene, copied from the Gardian Tech Hub viewer
 * (https://www.gardiantechhub.com/?p=applications&option_id=ibc — response of /config?option_id=ibc
 * and ModelViewerConfig of the interactive_website_2.0 project, read 2026-10-27). Values are kept
 * verbatim; the only intended difference is the white background. Instead of the Tech Hub layer panel the
 * homepage has four toggle buttons from Anton's Figma (Interactive Area 1138:1514, components 1141:229): Container,
 * Ty-Patch, Ty-Gard and Cargo (2026-11-02).
 */
/*
 * Tech Hub white "studio" floor (we224.com, read 2026-12-08; files in Claude outputs/we224-2026-12-08):
 *  - the truck sits closer to the container: container trailer `trailer_for_container_close_cab.gltf` (kingpin plate
 *    moved +0.862 m, same .bin) and every model of the container scenes moved by `offset` [0, 0, -0.862];
 *  - a baked shadow under each vehicle (container_20.webp / dry_van_trailer.webp) instead of the sun shadow;
 *  - a very light grey disc under the model (floor_tint #e3e3e3, inner 0.35 / outer 2.6 half-diagonals);
 *  - the camera 25% further out (camera_distance_scale 1.25).
 */
export const CONTAINER_OFFSET = [0, 0, -0.862] as const;
export const STUDIO_CAMERA_DISTANCE_SCALE = 1.25;
export const BAKED_SHADOW_CONTAINER_20: BakedShadow = {
  url: '/models/ty-gard-ibc/shadows/container_20.webp',
  center: [1.2283, -4.3429],
  size: [8.0493, 12.5564],
  opacity: 1,
};
export const BAKED_SHADOW_DRY_VAN: BakedShadow = {
  url: '/models/ty-gard-ibc/shadows/dry_van_trailer.webp',
  center: [1.2283, -1.6798],
  size: [8.0493, 17.8825],
  opacity: 1,
};
export const FLOOR_TINT = { color: '#e3e3e3', inner: 0.35, outer: 2.6 } as const;
/**
 * Tech Hub dark theme (viewerTheme.js, we224.com 2026-12-08): dark grey background, light floor grid, no grey disc.
 * The products card opens in it (Anton 2026-12-17); the sun / moon button switches back to the white studio.
 */
export const DARK_VIEWER = { background: '#2b2b30', gridColor: '#ffffff', gridOpacity: 0.16 } as const;
/** Tech Hub railcar baked shadows (we224.com config, read 2026-12-10): TTX (auto parts etc.) and the shortened TTX
 * of the multi-layer roll paper option. */
export const BAKED_SHADOW_RAILCAR_TTX: BakedShadow = {
  url: '/models/shock-gard-auto-parts/shadows/railcar_ttx.webp',
  center: [-0.0002, -0.0185],
  size: [4.6567, 17.3984],
  opacity: 1,
};
export const BAKED_SHADOW_RAILCAR_TTX_SHORT: BakedShadow = {
  url: '/models/shock-gard-auto-parts/shadows/railcar_ttx_short.webp',
  center: [-0.0002, 0.01],
  size: [4.6567, 15.0348],
  opacity: 1,
};

export const TY_GARD_SCENE = {
  /** Root of the copied files in /public (folder structure mirrors models/MODELS of the Tech Hub). */
  base: '/models/ty-gard-ibc/',
  dracoDecoderPath: '/vendor/draco/',

  // Option "IBC": models in their layer order. Models with a `layer` can be hidden with the layer buttons.
  // Anton 02.11: Container = the container walls and roof only (Tech Hub layer 6); truck, trailer and the container
  // floor always stay. Ty-Gard and Ty-Patch are Tech Hub layers 4 and 5; the Cargo toggle is a homepage addition.
  models: [
    { name: 'Truck', file: 'MODELS/0001/truck.gltf' },
    { name: 'Trailer', file: 'MODELS/0021/trailer_for_container_close_cab.gltf', offset: CONTAINER_OFFSET },
    { name: 'Container bottom', file: 'MODELS/0022/container_bottom.gltf', offset: CONTAINER_OFFSET },
    { name: 'Cargo', file: 'MODELS/0061/cargo_ibc.gltf', layer: 'cargo', offset: CONTAINER_OFFSET },
    { name: 'Ty-Gard', file: 'MODELS/0062/ty_gard_ibc.gltf', layer: 'ty-gard', offset: CONTAINER_OFFSET },
    { name: 'Ty-Patch', file: 'MODELS/0063/ty_patch_ibc.gltf', layer: 'ty-patch', offset: CONTAINER_OFFSET },
    // "mipmaps": 9729 (LINEAR, no mipmaps) for the container walls, as in the Tech Hub config.
    { name: 'Container walls', file: 'MODELS/0023/container_top.gltf', mipmaps: 9729, layer: 'container', offset: CONTAINER_OFFSET },
  ],
  /**
   * Layer toggles (homepage addition, Anton 30.10: "layer functionality with gradual animation"): a layer fades
   * out / in over layerFadeMs with an ease-in-out curve instead of disappearing at once. All layers start visible,
   * as on the Figma screen.
   */
  layerFadeMs: 600,

  /** Model scale of the option (Tech Hub `scale`; the IBC option has none). */
  scale: 1,

  // Camera: the option's camera_position / camera_target are the start view.
  fov: 50,
  near: 0.01,
  far: 1000,
  startCameraPosition: [5.98, 5.21, 7.09] as [number, number, number],
  startCameraTarget: [1.77, 2.05, -0.13] as [number, number, number],
  cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE,
  bakedShadow: BAKED_SHADOW_CONTAINER_20,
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

  /**
   * Light floor grid (Anton 04.11: "a light floor grid … that fades out towards the horizon. I would make the grid even
   * lighter than in my example"). His cabinet demo: #888888 lines at 50 % opacity fading into white fog 10–40 units
   * away. Here the grid itself fades (fog would also grey the truck): lines of floorGridColor at floorGridOpacity
   * (≈ #dbdbdb on white, lighter than his ≈ #c3c3c3), one cell = floorGridCell metres, full strength up to
   * floorGridFadeStart from the middle of the scene and gone at floorGridFadeEnd.
   */
  floorGrid: true,
  floorGridColor: '#888888',
  floorGridOpacity: 0.3,
  floorGridCell: 1,
  floorGridLineWidth: 1.0,
  floorGridFadeStart: 6,
  floorGridFadeEnd: 32,
  /**
   * Colour overrides applied after loading (the glTF files stay byte copies of the Tech Hub). The white cab merged
   * with the white page background, so it is a touch greyer — still white, but its silhouette reads.
   * Keys are glTF material names; values are sRGB hex colours.
   */
  materialColors: {
    cabin_white_paint_ID_4_Physical: '#d4d4d4',
  } as Record<string, string>,
  /** Anton 04.11: "limit the camera from going below the floor" — the orbit stops just above the horizon. */
  maxPolarAngle: Math.PI / 2 - 0.02,

  /**
   * "Soft" look, only on /homepage-b-shadows/ (answer to Anton 04.11: "baking in more diffuse shadows/reflections for
   * a higher quality rendered look"): soft-edged sun shadows (VSM) and real-time ambient occlusion (N8AO), so it
   * still follows the layer toggles — baked shadows would stay when walls or cargo are hidden.
   */
  soft: {
    shadowRadius: 12,
    shadowBlurSamples: 24,
    shadowBias: -0.0005,
    aoRadius: 1.2,
    aoDistanceFalloff: 0.4,
    aoIntensity: 4,
  },

  // Render quality.
  maxDevicePixelRatio: 1.5,
  lowQualityPixelRatio: 0.9,
  powerPreference: 'low-power' as WebGLPowerPreference,
} as const;

/** What differs between the product scenes; lights, controls and quality settings are shared (TY_GARD_SCENE). */
export interface ProductScene {
  base: string;
  /** offset: where the model sits in the scene (Tech Hub `offset`, set as its position). */
  models: readonly { name: string; file: string; layer?: string; mipmaps?: number; offset?: readonly [number, number, number] }[];
  scale: number;
  startCameraPosition: readonly [number, number, number];
  startCameraTarget: readonly [number, number, number];
  /** Tech Hub camera_distance_scale: the start camera sits this many times further from its target. */
  cameraDistanceScale?: number;
  /** Tech Hub baked_shadow: a shadow rendered in Blender, laid on the floor instead of the real-time sun shadow. */
  bakedShadow?: BakedShadow;
  /** What changes in the white studio (version D and the brand pages); other pages load the scene without it. */
  studio?: Partial<Pick<ProductScene, 'models' | 'startCameraPosition' | 'startCameraTarget' | 'cameraDistanceScale' | 'bakedShadow'>>;
}

/** config.baked_shadow of the Tech Hub: the texture's alpha is the shadow; centre [x, z] and size [w, d] in metres. */
export interface BakedShadow {
  url: string;
  center: readonly [number, number];
  size: readonly [number, number];
  opacity: number;
}


/**
 * Shock-Gard scene (Anton 30.10: "add the Shock-Gard preview (let's use the train car carrying transmissions)"):
 * Tech Hub option "Auto Parts" (https://www.gardiantechhub.com/?p=applications&option_id=auto_parts, response of
 * /config?option_id=auto_parts read 2026-11-01). Lights, tone mapping and shadows of that option are the same as
 * IBC; it differs in its models, the 0.7 model scale and the start camera. Three layer toggles as in the Figma frame
 * 1177:1848: Railcar = the wagon walls only (Tech Hub layer 4, Anton 02.11; the floor and bogies stay), Shock-Gard
 * panel (layer 3) and Cargo (layer 2).
 */
/**
 * Tech Hub option "Multi-layer roll paper" (we224.com/?p=applications&option_id=multi_layer_roll_paper, config read
 * 2026-12-10; Anton: "use the up-to-date Shock-Gard styling from the tech hub"): the shortened TTX railcar, stacked
 * paper rolls and the new blue Shock-Gard panels (Tech Hub layer "Securement"), with its baked shadow and camera.
 */
export const SHOCK_GARD_ROLL_PAPER_MODELS: ProductScene['models'] = [
  { name: 'TTX Railcar', file: 'MODELS/0158/railcar_shorted_ttx_bottom.gltf' },
  { name: 'Cargo', file: 'MODELS/0162/cargo_multi_layer_roll_paper.gltf', layer: 'cargo' },
  { name: 'Shock-Gard', file: 'MODELS/0163/securement_multi_layer_roll_paper.gltf', layer: 'shock-gard' },
  { name: 'TTX Railcar Walls', file: 'MODELS/0159/railcar_shorted_ttx_top.gltf', layer: 'railcar' },
];
// Start view: the card's three-quarter railcar camera (the Tech Hub's [12.32, 5.48, 1.4] is side-on and far in the
// card), as in Anton's Tech Hub screenshot of 2026-12-10.
const SHOCK_GARD_STUDIO = {
  models: SHOCK_GARD_ROLL_PAPER_MODELS,
  startCameraPosition: [14.23, 7.22, 8.3],
  startCameraTarget: [0.4, 1.4, 0.31],
  bakedShadow: BAKED_SHADOW_RAILCAR_TTX_SHORT,
} as const;

export const SHOCK_GARD_SCENE: ProductScene = {
  base: '/models/shock-gard-auto-parts/',
  models: [
    { name: 'TTX Railcar', file: 'MODELS/0048/railcar_ttx_bottom.gltf' },
    { name: 'Cargo', file: 'MODELS/0055/cargo_auto_parts.gltf', layer: 'cargo' },
    { name: 'Shock-Gard', file: 'MODELS/0056/shock_auto_parts.gltf', layer: 'shock-gard' },
    { name: 'TTX Railcar Walls', file: 'MODELS/0049/railcar_ttx_top.gltf', layer: 'railcar' },
  ],
  scale: 0.7,
  startCameraPosition: [14.23, 7.22, 8.3],
  startCameraTarget: [0.4, 1.4, 0.31],
  // white studio: the Tech Hub's current Shock-Gard scene (roll paper, blue panels) instead of Auto Parts
  studio: SHOCK_GARD_STUDIO,
};

/**
 * Ty-Gard Tools & Accessories (/products/ty-gard/tools-accessories/, Anton 2026-12-11): the Tech Hub "Ty-Gard products"
 * options ty_gard_ds_tensioning_tools, mobile_dispenser and installation_cart (we224.com config, read 2026-12-11).
 * Models unchanged from the Tech Hub, each option's model scale and start camera; the dispenser and cart have a
 * "Details" layer (Tech Hub layer 1) that the card toggles. No baked shadow there; the white studio backs the camera
 * off 1.25x as on the Tech Hub.
 */
const TOOLS_BASE = '/models/ty-gard-tools/';
export const TY_GARD_TOOL_SCENES: Record<string, ProductScene> = {
  'ty-tool': {
    base: TOOLS_BASE,
    models: [{ name: 'Ty-Gard DS Tensioning Tools', file: 'ty_gard_ds_tensioning_tools/ty_gard_ds_tensioning_tools_20260924_r2.gltf' }],
    scale: 9,
    startCameraPosition: [0.98, 10.1, 8.45],
    startCameraTarget: [-0.3, 3.5, 0.8],
    studio: { cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE },
  },
  'mobile-dispenser': {
    base: TOOLS_BASE,
    models: [
      { name: 'Mobile Dispenser', file: 'mobile_dispenser/mobile_dispenser_001.gltf' },
      { name: 'Details', file: 'mobile_dispenser/mobile_dispenser_002.gltf', layer: 'details' },
    ],
    scale: 4,
    startCameraPosition: [10.47, 16.28, 15.34],
    startCameraTarget: [-0.74, 3.55, -3.72],
    studio: { cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE },
  },
  'installation-cart': {
    base: TOOLS_BASE,
    models: [
      { name: 'Installation Cart', file: 'installation_cart/installation_cart_001.gltf' },
      { name: 'Details', file: 'installation_cart/installation_cart_002.gltf', layer: 'details' },
    ],
    scale: 2,
    startCameraPosition: [1.92, 9.93, 11.89],
    startCameraTarget: [-1.21, 1.89, -1.82],
    studio: { cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE },
  },
};

/** Scene of each product id in homepage.json (products.items[].id), plus the Ty-Gard tools. */
export const PRODUCT_SCENES: Record<string, ProductScene> = {
  'ty-gard': TY_GARD_SCENE,
  'shock-gard': SHOCK_GARD_SCENE,
  ...TY_GARD_TOOL_SCENES,
};

/** A Ty-Gard application scene: a Tech Hub option with its own cargo, Ty-Gard and Ty-Patch models. */
export interface ApplicationScene extends ProductScene {
  /** Tech Hub option_id (https://www.gardiantechhub.com/?p=applications&option_id=…). */
  id: string;
  /** Text of the application button in the Ty-Gard card. */
  label: string;
}

/**
 * Ty-Gard application buttons (Figma Interactive Area 1138:1514 + FIBCs, Anton 04.11: "Let's make the default
 * application the FIBCs … we'll need to add that button also" and "link up the various application buttons under
 * Ty-Gard to load up relevant models"). Every scene is the Tech Hub option of the same name, models copied unchanged
 * from interactive_website_2.0/models (settings/services.py, read 2026-11-05) — all models of the new
 * site come from the Tech Hub. Layers map onto the four homepage toggles: Cargo, Ty-Gard, Ty-Patch and the walls
 * (Tech Hub "Container Walls" or, on trailer scenes, "Trailer Walls" → the Container walls toggle).
 * "Boxes" = option boxes_with_pallets (20' container; the 40' option is the same load in a longer box).
 */
export const TY_GARD_APPLICATIONS: readonly ApplicationScene[] = [
  {
    id: 'boxes_with_pallets',
    label: 'Boxes',
    base: '/models/ty-gard-ibc/',
    models: [
      { name: 'Truck', file: 'MODELS/0001/truck.gltf' },
      { name: 'Trailer', file: 'MODELS/0021/trailer_for_container_close_cab.gltf', offset: CONTAINER_OFFSET },
      { name: 'Container bottom', file: 'MODELS/0022/container_bottom.gltf', offset: CONTAINER_OFFSET },
      { name: 'Cargo', file: 'MODELS/0030/cargo_boxes_with_pallets.gltf', layer: 'cargo', offset: CONTAINER_OFFSET },
      { name: 'Ty-Gard', file: 'MODELS/0031/ty_gard_boxes_with_pallets.gltf', layer: 'ty-gard', offset: CONTAINER_OFFSET },
      { name: 'Ty-Patch', file: 'MODELS/0032/ty_patch_boxes_with_pallets.gltf', layer: 'ty-patch', offset: CONTAINER_OFFSET },
      { name: 'Container Walls', file: 'MODELS/0023/container_top.gltf', layer: 'container', mipmaps: 9729, offset: CONTAINER_OFFSET },
    ],
    scale: 1,
    startCameraPosition: [5.98, 5.21, 7.09],
    startCameraTarget: [1.77, 2.05, -0.13],
    cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE,
    bakedShadow: BAKED_SHADOW_CONTAINER_20,
  },
  {
    id: 'totes_double_stacked',
    label: 'Totes',
    base: '/models/ty-gard-ibc/',
    models: [
      { name: 'Truck', file: 'MODELS/0001/truck.gltf' },
      { name: 'Trailer', file: 'MODELS/0002/trailer.gltf' },
      { name: 'Cargo', file: 'MODELS/0011/cargo_totes_double_stacked.gltf', layer: 'cargo' },
      { name: 'Ty-Gard', file: 'MODELS/0012/ty_gard_totes_double_stacked.gltf', layer: 'ty-gard' },
      { name: 'Ty-Patch', file: 'MODELS/0013/ty_patch_totes_double_stacked.gltf', layer: 'ty-patch' },
      { name: 'Trailer Walls', file: 'MODELS/0003/trailer_top.gltf', layer: 'container', mipmaps: 9729 },
    ],
    scale: 1,
    startCameraPosition: [4.88, 4.33, 11.79],
    startCameraTarget: [1.68, 2.17, 4.92],
    cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE,
    bakedShadow: BAKED_SHADOW_DRY_VAN,
  },
  {
    id: 'ibc',
    label: 'IBCs',
    base: '/models/ty-gard-ibc/',
    models: [
      { name: 'Truck', file: 'MODELS/0001/truck.gltf' },
      { name: 'Trailer', file: 'MODELS/0021/trailer_for_container_close_cab.gltf', offset: CONTAINER_OFFSET },
      { name: 'Container bottom', file: 'MODELS/0022/container_bottom.gltf', offset: CONTAINER_OFFSET },
      { name: 'Cargo', file: 'MODELS/0061/cargo_ibc.gltf', layer: 'cargo', offset: CONTAINER_OFFSET },
      { name: 'Ty-Gard', file: 'MODELS/0062/ty_gard_ibc.gltf', layer: 'ty-gard', offset: CONTAINER_OFFSET },
      { name: 'Ty-Patch', file: 'MODELS/0063/ty_patch_ibc.gltf', layer: 'ty-patch', offset: CONTAINER_OFFSET },
      { name: 'Container Walls', file: 'MODELS/0023/container_top.gltf', layer: 'container', mipmaps: 9729, offset: CONTAINER_OFFSET },
    ],
    scale: 1,
    startCameraPosition: [5.98, 5.21, 7.09],
    startCameraTarget: [1.77, 2.05, -0.13],
    cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE,
    bakedShadow: BAKED_SHADOW_CONTAINER_20,
  },
  {
    id: 'fibc',
    label: 'FIBCs',
    base: '/models/ty-gard-ibc/',
    models: [
      { name: 'Truck', file: 'MODELS/0001/truck.gltf' },
      { name: 'Trailer', file: 'MODELS/0021/trailer_for_container_close_cab.gltf', offset: CONTAINER_OFFSET },
      { name: 'Container bottom', file: 'MODELS/0022/container_bottom.gltf', offset: CONTAINER_OFFSET },
      { name: 'Cargo', file: 'MODELS/0033/cargo_fibc.gltf', layer: 'cargo', offset: CONTAINER_OFFSET },
      { name: 'Ty-Gard', file: 'MODELS/0034/ty_gard_fibc.gltf', layer: 'ty-gard', offset: CONTAINER_OFFSET },
      { name: 'Ty-Patch', file: 'MODELS/0035/ty_patch_fibc.gltf', layer: 'ty-patch', offset: CONTAINER_OFFSET },
      { name: 'Container Walls', file: 'MODELS/0023/container_top.gltf', layer: 'container', mipmaps: 9729, offset: CONTAINER_OFFSET },
    ],
    scale: 1,
    startCameraPosition: [5.98, 5.21, 7.09],
    startCameraTarget: [1.77, 2.05, -0.13],
    cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE,
    bakedShadow: BAKED_SHADOW_CONTAINER_20,
  },
  {
    id: 'mobile_carts',
    label: 'Mobile Carts',
    base: '/models/ty-gard-ibc/',
    models: [
      { name: 'Truck', file: 'MODELS/0001/truck.gltf' },
      { name: 'Trailer', file: 'MODELS/0002/trailer.gltf' },
      { name: 'Cargo', file: 'MODELS/0077/cargo_amazon_carts.gltf', layer: 'cargo' },
      { name: 'Ty-Gard', file: 'MODELS/0079/ty-gard_03.gltf', layer: 'ty-gard' },
      { name: 'Ty-Patch', file: 'MODELS/0080/ty_patch_03.gltf', layer: 'ty-patch' },
      { name: 'Trailer Walls', file: 'MODELS/0003/trailer_top.gltf', layer: 'container', mipmaps: 9729 },
    ],
    scale: 1,
    startCameraPosition: [4.88, 4.33, 11.79],
    startCameraTarget: [1.68, 2.17, 4.92],
    cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE,
    bakedShadow: BAKED_SHADOW_DRY_VAN,
  },
  {
    id: 'loose_drums',
    label: 'Loose Drums',
    base: '/models/ty-gard-ibc/',
    models: [
      { name: 'Truck', file: 'MODELS/0001/truck.gltf' },
      { name: 'Trailer', file: 'MODELS/0021/trailer_for_container_close_cab.gltf', offset: CONTAINER_OFFSET },
      { name: 'Container bottom', file: 'MODELS/0022/container_bottom.gltf', offset: CONTAINER_OFFSET },
      { name: 'Cargo', file: 'MODELS/0027/cargo_loose_drums.gltf', layer: 'cargo', offset: CONTAINER_OFFSET },
      { name: 'Ty-Gard', file: 'MODELS/0028/ty_gard_loose_drums.gltf', layer: 'ty-gard', offset: CONTAINER_OFFSET },
      { name: 'Ty-Patch', file: 'MODELS/0029/ty_patch_loose_drums.gltf', layer: 'ty-patch', offset: CONTAINER_OFFSET },
      { name: 'Container Walls', file: 'MODELS/0023/container_top.gltf', layer: 'container', mipmaps: 9729, offset: CONTAINER_OFFSET },
    ],
    scale: 1,
    startCameraPosition: [5.98, 5.21, 7.09],
    startCameraTarget: [1.77, 2.05, -0.13],
    cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE,
    bakedShadow: BAKED_SHADOW_CONTAINER_20,
  },
  {
    id: 'palletized_drums',
    label: 'Palletized Drums',
    base: '/models/ty-gard-ibc/',
    models: [
      { name: 'Truck', file: 'MODELS/0001/truck.gltf' },
      { name: 'Trailer', file: 'MODELS/0021/trailer_for_container_close_cab.gltf', offset: CONTAINER_OFFSET },
      { name: 'Container bottom', file: 'MODELS/0022/container_bottom.gltf', offset: CONTAINER_OFFSET },
      { name: 'Cargo', file: 'MODELS/0024/cargo_palletized_drums.gltf', layer: 'cargo', offset: CONTAINER_OFFSET },
      { name: 'Ty-Gard', file: 'MODELS/0025/ty_gard_palletized_drums.gltf', layer: 'ty-gard', offset: CONTAINER_OFFSET },
      { name: 'Ty-Patch', file: 'MODELS/0026/ty_patch_palletized_drums.gltf', layer: 'ty-patch', offset: CONTAINER_OFFSET },
      { name: 'Container Walls', file: 'MODELS/0023/container_top.gltf', layer: 'container', mipmaps: 9729, offset: CONTAINER_OFFSET },
    ],
    scale: 1,
    startCameraPosition: [5.98, 5.21, 7.09],
    startCameraTarget: [1.77, 2.05, -0.13],
    cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE,
    bakedShadow: BAKED_SHADOW_CONTAINER_20,
  },
  {
    id: 'shuttles',
    label: 'Shuttles',
    base: '/models/ty-gard-ibc/',
    models: [
      { name: 'Truck', file: 'MODELS/0001/truck.gltf' },
      { name: 'Trailer', file: 'MODELS/0002/trailer.gltf' },
      { name: 'Cargo', file: 'MODELS/0014/cargo_shuttles.gltf', layer: 'cargo' },
      { name: 'Ty-Gard', file: 'MODELS/0015/ty_gard_shuttles.gltf', layer: 'ty-gard' },
      { name: 'Ty-Patch', file: 'MODELS/0016/ty_patch_shuttles.gltf', layer: 'ty-patch' },
      { name: 'Trailer Walls', file: 'MODELS/0003/trailer_top.gltf', layer: 'container', mipmaps: 9729 },
    ],
    scale: 1,
    startCameraPosition: [4.88, 4.33, 11.79],
    startCameraTarget: [1.68, 2.17, 4.92],
    cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE,
    bakedShadow: BAKED_SHADOW_DRY_VAN,
  },
];

/** The application shown first in the variant C card (Anton 04.11). */
export const DEFAULT_APPLICATION = 'fibc';

/**
 * Shock-Gard application buttons (our addition, 05.11 — not in Anton's brief): five Tech Hub railcar options with
 * the same three layers as the Auto Parts scene (Railcar walls, Shock-Gard panel, Cargo). Models copied unchanged
 * from the Tech Hub; scale 0.7 as there. The start view is the homepage Shock-Gard camera (the Tech Hub one crops
 * the railcar in the card). Palletized Cases is a reefer railcar; its walls use the same Railcar walls toggle.
 */
export const SHOCK_GARD_APPLICATIONS: readonly ApplicationScene[] = [
  {
    id: 'multi_layer_roll_paper',
    label: 'Roll Paper',
    base: '/models/shock-gard-auto-parts/',
    models: SHOCK_GARD_ROLL_PAPER_MODELS,
    scale: 0.7,
    startCameraPosition: SHOCK_GARD_STUDIO.startCameraPosition,
    startCameraTarget: SHOCK_GARD_STUDIO.startCameraTarget,
    bakedShadow: BAKED_SHADOW_RAILCAR_TTX_SHORT,
  },
  {
    id: 'auto_parts',
    label: 'Auto Parts',
    base: '/models/shock-gard-auto-parts/',
    models: [
      { name: 'TTX Railcar', file: 'MODELS/0048/railcar_ttx_bottom.gltf' },
      { name: 'Cargo', file: 'MODELS/0055/cargo_auto_parts.gltf', layer: 'cargo' },
      { name: 'Shock-Gard', file: 'MODELS/0056/shock_auto_parts.gltf', layer: 'shock-gard' },
      { name: 'TTX Railcar Walls', file: 'MODELS/0049/railcar_ttx_top.gltf', layer: 'railcar' },
    ],
    scale: 0.7,
    startCameraPosition: SHOCK_GARD_SCENE.startCameraPosition,
    startCameraTarget: SHOCK_GARD_SCENE.startCameraTarget,
    bakedShadow: BAKED_SHADOW_RAILCAR_TTX,
  },
  {
    id: '50_lbs_bags',
    label: '50 lbs Bags',
    base: '/models/shock-gard-auto-parts/',
    models: [
      { name: 'TTX Railcar', file: 'MODELS/0048/railcar_ttx_bottom.gltf' },
      { name: 'Cargo', file: 'MODELS/0050/cargo_50_lbs_bags.gltf', layer: 'cargo' },
      { name: 'Shock-Gard', file: 'MODELS/0051/shock_gard_50_lbs_bags.gltf', layer: 'shock-gard' },
      { name: 'TTX Railcar Walls', file: 'MODELS/0049/railcar_ttx_top.gltf', layer: 'railcar' },
    ],
    scale: 0.7,
    startCameraPosition: SHOCK_GARD_SCENE.startCameraPosition,
    startCameraTarget: SHOCK_GARD_SCENE.startCameraTarget,
    bakedShadow: BAKED_SHADOW_RAILCAR_TTX,
  },
  {
    id: 'palletized_cans',
    label: 'Palletized Cans',
    base: '/models/shock-gard-auto-parts/',
    models: [
      { name: 'TTX Railcar', file: 'MODELS/0048/railcar_ttx_bottom.gltf' },
      { name: 'Cargo', file: 'MODELS/0052/cargo_palletized_cans.gltf', layer: 'cargo' },
      { name: 'Shock-Gard', file: 'MODELS/0053/shock_gard_palletized_cans.gltf', layer: 'shock-gard' },
      { name: 'TTX Railcar Walls', file: 'MODELS/0049/railcar_ttx_top.gltf', layer: 'railcar' },
    ],
    scale: 0.7,
    startCameraPosition: SHOCK_GARD_SCENE.startCameraPosition,
    startCameraTarget: SHOCK_GARD_SCENE.startCameraTarget,
    bakedShadow: BAKED_SHADOW_RAILCAR_TTX,
  },
  {
    id: 'bins',
    label: 'Bins',
    base: '/models/shock-gard-auto-parts/',
    models: [
      { name: 'TTX Railcar', file: 'MODELS/0048/railcar_ttx_bottom.gltf' },
      { name: 'Cargo', file: 'MODELS/0054/cargo_bins.gltf', layer: 'cargo' },
      { name: 'Shock-Gard', file: 'MODELS/0053/shock_gard_palletized_cans.gltf', layer: 'shock-gard' },
      { name: 'TTX Railcar Walls', file: 'MODELS/0049/railcar_ttx_top.gltf', layer: 'railcar' },
    ],
    scale: 0.7,
    startCameraPosition: SHOCK_GARD_SCENE.startCameraPosition,
    startCameraTarget: SHOCK_GARD_SCENE.startCameraTarget,
    bakedShadow: BAKED_SHADOW_RAILCAR_TTX,
  },
  {
    id: 'palletized_cases',
    label: 'Palletized Cases',
    base: '/models/shock-gard-auto-parts/',
    models: [
      { name: 'Reefer Railcar', file: 'MODELS/0057/railcar_reefer_bottom.gltf' },
      { name: 'Cargo', file: 'MODELS/0059/cargo_palletized_cases.gltf', layer: 'cargo' },
      { name: 'Shock-Gard', file: 'MODELS/0053/shock_gard_palletized_cans.gltf', layer: 'shock-gard' },
      { name: 'Reefer Railcar Walls', file: 'MODELS/0058/railcar_reefer_top.gltf', layer: 'railcar' },
    ],
    scale: 0.7,
    startCameraPosition: SHOCK_GARD_SCENE.startCameraPosition,
    startCameraTarget: SHOCK_GARD_SCENE.startCameraTarget,
  },
];

/** Application buttons of each product card in variant C, and the one shown first. */
export const PRODUCT_APPLICATIONS: Record<string, { scenes: readonly ApplicationScene[]; default: string; studioDefault?: string; allUrl?: string }> = {
  'ty-gard': { scenes: TY_GARD_APPLICATIONS, default: DEFAULT_APPLICATION, allUrl: 'https://www.gardiantechhub.com/?p=applications' },
  // studioDefault: version D (white studio) opens on the Tech Hub's current Shock-Gard scene
  'shock-gard': { scenes: SHOCK_GARD_APPLICATIONS, default: 'auto_parts', studioDefault: 'multi_layer_roll_paper' },
};

/**
 * More Tech Hub options, only for the transport units and cargo of the two hub pages (the homepage buttons stay as they are);
 * models copied unchanged from gardiantechhub.com, 2026-12-22. Pulp shows both tiers of the option.
 */
const UNIT_APPLICATIONS: Record<UnitProduct, readonly ApplicationScene[]> = {
  'ty-gard': [
    {
      id: 'boxes_with_pallets_40',
      label: 'Palletized Boxes',
      base: '/models/ty-gard-ibc/',
      models: [
        { name: 'Truck', file: 'MODELS/0001/truck.gltf' },
        { name: 'Trailer', file: 'MODELS/0036/trailer_for_container_40.gltf' },
        { name: 'Container bottom', file: 'MODELS/0037/container_40_bottom.gltf' },
        { name: 'Cargo', file: 'MODELS/0039/cargo_40_boxes_with_pallets.gltf', layer: 'cargo' },
        { name: 'Ty-Gard', file: 'MODELS/0040/ty_gard_40_boxes_with_pallets.gltf', layer: 'ty-gard' },
        { name: 'Ty-Patch', file: 'MODELS/0041/ty_patch_40_boxes_with_pallets.gltf', layer: 'ty-patch' },
        { name: 'Container Walls', file: 'MODELS/0038/container_40_top.gltf', layer: 'container', mipmaps: 9729 },
      ],
      scale: 1,
      startCameraPosition: [4.88, 4.33, 11.79],
      startCameraTarget: [1.68, 2.17, 4.92],
      cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE,
      bakedShadow: { url: '/models/ty-gard-ibc/shadows/container_40.webp', center: [1.2283, -1.491], size: [8.0493, 18.2602], opacity: 1 },
    },
    {
      id: 'reefer',
      label: 'Bulk Bins',
      base: '/models/ty-gard-ibc/',
      models: [
        { name: 'Truck', file: 'MODELS/0001/truck.gltf' },
        { name: 'Trailer', file: 'MODELS/0021/trailer_for_container_close_cab.gltf', offset: CONTAINER_OFFSET },
        { name: 'Reefer bottom', file: 'MODELS/0042/reffer_bottom.gltf', offset: CONTAINER_OFFSET },
        { name: 'Cargo', file: 'MODELS/0044/cargo_reefer.gltf', layer: 'cargo', offset: CONTAINER_OFFSET },
        { name: 'Ty-Gard', file: 'MODELS/0046/ty_gard_reefer_02.gltf', layer: 'ty-gard', offset: CONTAINER_OFFSET },
        { name: 'Ty-Patch', file: 'MODELS/0047/ty_patch_reefer_02.gltf', layer: 'ty-patch', offset: CONTAINER_OFFSET },
        { name: 'Trailer Walls', file: 'MODELS/0043/reffer_top.gltf', layer: 'container', mipmaps: 9729, offset: CONTAINER_OFFSET },
      ],
      scale: 1,
      startCameraPosition: [5.98, 5.21, 7.09],
      startCameraTarget: [1.77, 2.05, -0.13],
      cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE,
      bakedShadow: { url: '/models/ty-gard-ibc/shadows/reefer_container.webp', center: [1.2283, -4.3429], size: [8.0493, 12.5564], opacity: 1 },
    },
    {
      id: 'palletized_fibc_centered_load',
      label: 'Palletized Bulk Bags',
      base: '/models/ty-gard-ibc/',
      models: [
        { name: 'Truck', file: 'MODELS/0001/truck.gltf' },
        { name: 'Trailer', file: 'MODELS/0002/trailer.gltf' },
        { name: 'Cargo', file: 'MODELS/0141/cargo_long_fibc.gltf', layer: 'cargo' },
        { name: 'Ty-Gard', file: 'MODELS/0142/ty_gard_long_fibc_02.gltf', layer: 'ty-gard' },
        { name: 'Ty-Patch', file: 'MODELS/0143/ty_patch_long_fibc_02.gltf', layer: 'ty-patch' },
        { name: 'Wood blockers', file: 'MODELS/0144/wood_blockers_long_fibc.gltf', layer: 'cargo' },
        { name: 'Reverse bulkhead panel', file: 'MODELS/0145/ty_block_panels_long_fibc.gltf', layer: 'ty-gard' },
        { name: 'Trailer Walls', file: 'MODELS/0003/trailer_top.gltf', layer: 'container', mipmaps: 9729 },
      ],
      scale: 1,
      startCameraPosition: [4.88, 4.33, 11.79],
      startCameraTarget: [1.68, 2.17, 4.92],
      cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE,
      bakedShadow: BAKED_SHADOW_DRY_VAN,
    },
    {
      id: 'palletized_cans_trailer',
      label: 'Cans',
      base: '/models/ty-gard-ibc/',
      models: [
        { name: 'Truck', file: 'MODELS/0001/truck.gltf' },
        { name: 'Trailer', file: 'MODELS/0002/trailer.gltf' },
        { name: 'Cargo', file: 'MODELS/0130/cargo_palletized_cans.gltf', layer: 'cargo' },
        { name: 'Ty-Gard', file: 'MODELS/0131/ty_gard_palletized_cans.gltf', layer: 'ty-gard' },
        { name: 'Ty-Patch', file: 'MODELS/0132/ty_patch_palletized_cans.gltf', layer: 'ty-patch' },
        { name: 'Trailer Walls', file: 'MODELS/0003/trailer_top.gltf', layer: 'container', mipmaps: 9729 },
      ],
      scale: 1,
      startCameraPosition: [4.88, 4.33, 11.79],
      startCameraTarget: [1.68, 2.17, 4.92],
      cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE,
      bakedShadow: BAKED_SHADOW_DRY_VAN,
    },
    {
      id: 'pet_food',
      label: 'Pet Food',
      base: '/models/ty-gard-ibc/',
      models: [
        { name: 'Truck', file: 'MODELS/0001/truck.gltf' },
        { name: 'Trailer', file: 'MODELS/0002/trailer.gltf' },
        { name: 'Cargo', file: 'MODELS/0125/cargo_pet_food.gltf', layer: 'cargo' },
        { name: 'Ty-Gard', file: 'MODELS/0126/ty_gard_pet_food.gltf', layer: 'ty-gard' },
        { name: 'Ty-Patch', file: 'MODELS/0127/ty_patch_pet_food.gltf', layer: 'ty-patch' },
        { name: 'Trailer Walls', file: 'MODELS/0003/trailer_top.gltf', layer: 'container', mipmaps: 9729 },
      ],
      scale: 1,
      startCameraPosition: [4.88, 4.33, 11.79],
      startCameraTarget: [1.68, 2.17, 4.92],
      cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE,
      bakedShadow: BAKED_SHADOW_DRY_VAN,
    },
    // Industries page, copied unchanged 2026-12-30. The Tech Hub's cereal options carry real brands, so they are not used.
    {
      id: 'palletized_double_stacked',
      label: 'Double-Stacked Pallets',
      base: '/models/ty-gard-ibc/',
      models: [
        { name: 'Truck', file: 'MODELS/0001/truck.gltf' },
        { name: 'Trailer', file: 'MODELS/0002/trailer.gltf' },
        { name: 'Cargo', file: 'MODELS/0008/cargo_palletized_boxes.gltf', layer: 'cargo' },
        { name: 'Ty-Gard', file: 'MODELS/0009/ty_gard_palletized_boxes.gltf', layer: 'ty-gard' },
        { name: 'Ty-Patch', file: 'MODELS/0010/ty_patch_palletized_boxes.gltf', layer: 'ty-patch' },
        { name: 'Trailer Walls', file: 'MODELS/0003/trailer_top.gltf', layer: 'container', mipmaps: 9729 },
      ],
      scale: 1,
      startCameraPosition: [4.88, 4.33, 11.79],
      startCameraTarget: [1.68, 2.17, 4.92],
      cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE,
      bakedShadow: BAKED_SHADOW_DRY_VAN,
    },
    {
      id: 'loose_cases_intermodal_trailer',
      label: 'Floor-Loaded Cases',
      base: '/models/ty-gard-ibc/',
      models: [
        { name: 'Truck', file: 'MODELS/0001/truck.gltf' },
        { name: 'Trailer', file: 'MODELS/0002/trailer.gltf' },
        { name: 'Cargo', file: 'MODELS/0004/cargo_boxes.gltf', layer: 'cargo' },
        { name: 'Shock-Gard Air', file: 'MODELS/0006/shock_gard_air.gltf', layer: 'ty-gard', mipmaps: 9729 },
        { name: 'Ty-Gard', file: 'MODELS/0005/ty-gard.gltf', layer: 'ty-gard' },
        { name: 'Ty-Patch', file: 'MODELS/0007/ty_patch.gltf', layer: 'ty-patch' },
        { name: 'Trailer Walls', file: 'MODELS/0003/trailer_top.gltf', layer: 'container', mipmaps: 9729 },
      ],
      scale: 1,
      startCameraPosition: [4.88, 4.33, 11.79],
      startCameraTarget: [1.68, 2.17, 4.92],
      cameraDistanceScale: STUDIO_CAMERA_DISTANCE_SCALE,
      bakedShadow: BAKED_SHADOW_DRY_VAN,
    },
  ],
  'shock-gard': [
    {
      id: 'pulp',
      label: 'Pulp Bales',
      base: '/models/shock-gard-auto-parts/',
      models: [
        { name: 'TTX Railcar', file: 'MODELS/0048/railcar_ttx_bottom.gltf' },
        { name: 'Cargo, lower tier', file: 'MODELS/0067/cargo_pulp_single_stack.gltf', layer: 'cargo' },
        { name: 'Shock-Gard, lower tier', file: 'MODELS/0068/shock_gard_pulp_single_stack.gltf', layer: 'shock-gard' },
        { name: 'Cargo, upper tier', file: 'MODELS/0069/cargo_pulp_double_stack.gltf', layer: 'cargo' },
        { name: 'Shock-Gard, upper tier', file: 'MODELS/0070/shock_gard_pulp_double_stack.gltf', layer: 'shock-gard' },
        { name: 'TTX Railcar Walls', file: 'MODELS/0049/railcar_ttx_top.gltf', layer: 'railcar' },
      ],
      scale: 0.7,
      startCameraPosition: SHOCK_GARD_SCENE.startCameraPosition,
      startCameraTarget: SHOCK_GARD_SCENE.startCameraTarget,
      bakedShadow: BAKED_SHADOW_RAILCAR_TTX,
    },
    {
      id: 'kegs',
      label: 'Beverage Kegs',
      base: '/models/shock-gard-auto-parts/',
      models: [
        { name: 'Reefer Railcar', file: 'MODELS/0057/railcar_reefer_bottom.gltf' },
        { name: 'Cargo', file: 'MODELS/0060/cargo_kegs.gltf', layer: 'cargo' },
        { name: 'Shock-Gard', file: 'MODELS/0053/shock_gard_palletized_cans.gltf', layer: 'shock-gard' },
        { name: 'Reefer Railcar Walls', file: 'MODELS/0058/railcar_reefer_top.gltf', layer: 'railcar' },
      ],
      scale: 0.7,
      startCameraPosition: SHOCK_GARD_SCENE.startCameraPosition,
      startCameraTarget: SHOCK_GARD_SCENE.startCameraTarget,
      bakedShadow: { url: '/models/shock-gard-auto-parts/shadows/railcar_reefer.webp', center: [-0.0179, -0.0742], size: [5.0465, 17.5097], opacity: 1 },
    },
  ],
};
/** Every application scene a product's viewer can load: the homepage buttons' and the transport units'. */
export const applicationScenes = (product: string): readonly ApplicationScene[] => [
  ...(PRODUCT_APPLICATIONS[product]?.scenes ?? []),
  ...(UNIT_APPLICATIONS[product as UnitProduct] ?? []),
];

type UnitProduct = 'ty-gard' | 'shock-gard';
/** A row of the 3D panel's list on the hub pages and the Tech Hub scenes it loads (application ids, first = opened). */
export interface TransportUnit {
  id: string;
  scenes: readonly string[];
}
/**
 * Modes of Transportation page (Anton 2026-12-22: "show 6 or 7 transport unit types in the left panel … and load the
 * corresponding models"): the scenes grouped by the vehicle. Titles and texts: pages/modes-of-transportation/index.astro.
 */
export const TRANSPORT_UNITS: readonly TransportUnit[] = [
  { id: 'container-20', scenes: ['ibc', 'fibc', 'boxes_with_pallets', 'loose_drums', 'palletized_drums'] },
  { id: 'container-40', scenes: ['boxes_with_pallets_40'] },
  { id: 'dry-van', scenes: ['totes_double_stacked', 'mobile_carts', 'shuttles'] },
  { id: 'reefer-trailer', scenes: ['reefer'] },
  { id: 'boxcar', scenes: ['auto_parts', 'multi_layer_roll_paper', 'pulp', '50_lbs_bags', 'palletized_cans', 'bins'] },
  { id: 'reefer-railcar', scenes: ['palletized_cases', 'kegs'] },
];
/** Applications page: the same scenes grouped by cargo, the sitemap's five applications. Copy: pages/applications/index.astro. */
export const CARGO_UNITS: readonly TransportUnit[] = [
  { id: 'drums', scenes: ['loose_drums', 'palletized_drums'] },
  { id: 'ibc-totes', scenes: ['ibc', 'totes_double_stacked'] },
  { id: 'fibc-bulk-bags', scenes: ['fibc', 'palletized_fibc_centered_load'] },
  { id: 'cargo-pulp-paper', scenes: ['multi_layer_roll_paper', 'pulp'] },
  { id: 'palletized', scenes: ['boxes_with_pallets', 'pet_food', 'palletized_cans_trailer', 'palletized_cases', '50_lbs_bags'] },
];
/**
 * Industries page (Anton 2026-12-30: the same canvas, by industry). The Tech Hub has no load made for defense or
 * pharmaceuticals, so those show the closest ones. Copy: pages/industries/index.astro.
 */
export const INDUSTRY_UNITS: readonly TransportUnit[] = [
  { id: 'food-beverage', scenes: ['palletized_cans_trailer', 'reefer', 'palletized_cases', 'kegs'] },
  { id: 'chemicals-haz-mat', scenes: ['loose_drums', 'palletized_drums', 'ibc'] },
  { id: 'automotive', scenes: ['auto_parts', 'shuttles'] },
  { id: 'defense', scenes: ['bins', 'boxes_with_pallets_40'] },
  { id: 'pharmaceuticals', scenes: ['boxes_with_pallets', 'totes_double_stacked'] },
  { id: 'consumer-goods', scenes: ['loose_cases_intermodal_trailer', 'palletized_double_stacked', 'pet_food'] },
  { id: 'construction-materials', scenes: ['50_lbs_bags', 'palletized_fibc_centered_load'] },
  { id: 'agriculture', scenes: ['reefer', 'fibc', '50_lbs_bags'] },
  { id: 'pulp-paper', scenes: ['multi_layer_roll_paper', 'pulp'] },
];
/** A row's loads, each with the product card (viewer and layer buttons) that shows it. */
export const unitLoads = (unitId: string): (ApplicationScene & { product: UnitProduct })[] =>
  [...TRANSPORT_UNITS, ...CARGO_UNITS, ...INDUSTRY_UNITS]
    .find((unit) => unit.id === unitId)!
    .scenes.map((id) => {
      const product = (['ty-gard', 'shock-gard'] as const).find((p) => applicationScenes(p).some((app) => app.id === id))!;
      return { ...applicationScenes(product).find((app) => app.id === id)!, product };
    });

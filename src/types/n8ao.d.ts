/** Minimal typing of the N8AO post-processing pass used on the soft-look page (the package ships no types). */
declare module 'n8ao' {
  import type { Camera, Scene } from 'three';
  import type { Pass } from 'three/examples/jsm/postprocessing/Pass.js';
  export class N8AOPass extends Pass {
    constructor(scene: Scene, camera: Camera, width?: number, height?: number);
    configuration: Record<string, number | boolean | string | object>;
  }
}

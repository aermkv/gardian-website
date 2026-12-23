/**
 * Shrinks the Tech Hub's Ty-Gard® roll (ty-gard_17-5.gltf) for the web (Anton 2026-12-23: it loaded too slowly).
 *
 * - The unroll is stored as one full shape key per frame (126). Frames that a straight blend of their neighbours
 *   reproduces within TOLERANCE are dropped; the blend happens in the browser, so the motion stays the same.
 * - Vertex data is rounded to a step too small to see and packed with meshopt.
 * - Textures become WebP, at most 2048 px (3072 for the printed face).
 *
 * The tools aren't dependencies of the site; install them somewhere else and run from there:
 *   npm i @gltf-transform/core@4 @gltf-transform/extensions@4 @gltf-transform/functions@4 meshoptimizer sharp draco3dgltf
 *   node optimize-band-model.mjs <in.gltf> <out.glb>
 */
import fs from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { dedup, prune, textureCompress } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import sharp from 'sharp';

const TOLERANCE = Number(process.env.TOLERANCE ?? 0.0006); // model units; the roll is about 0.4 across
const POSITION_STEP = 2 ** -14;
const NORMAL_STEP = 2 ** -8;
const [, , src, out] = process.argv;

await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'meshopt.encoder': MeshoptEncoder,
  'meshopt.decoder': MeshoptDecoder,
});
const doc = await io.read(src);
for (const ext of doc.getRoot().listExtensionsUsed()) if (ext.extensionName === 'KHR_draco_mesh_compression') ext.dispose();

/** The largest distance between frame f and the blend of frames a and b. */
function blendError(shapes, a, b, f) {
  const k = (f - a) / (b - a);
  let worst = 0;
  for (let i = 0; i < shapes[f].length; i += 3) {
    let d = 0;
    for (let c = i; c < i + 3; c++) d += (shapes[f][c] - shapes[a][c] * (1 - k) - shapes[b][c] * k) ** 2;
    worst = Math.max(worst, d);
  }
  return Math.sqrt(worst);
}

for (const channel of doc.getRoot().listAnimations().flatMap((a) => a.listChannels())) {
  if (channel.getTargetPath() !== 'weights') continue;
  const mesh = channel.getTargetNode().getMesh();
  const sampler = channel.getSampler();
  const times = sampler.getInput().getArray();
  const weights = sampler.getOutput().getArray();
  const count = weights.length / times.length;
  // every frame must show exactly one shape key (or none: the rest shape)
  const keyOf = Array.from(times, (_, f) => {
    const live = [];
    for (let k = 0; k < count; k++) if (Math.abs(weights[f * count + k]) > 1e-4) live.push(k);
    if (live.length !== 1 || Math.abs(weights[f * count + live[0]] - 1) > 1e-4) throw new Error(`${mesh.getName()}: frame ${f} blends keys ${live}`);
    return live[0];
  });
  for (let f = 2; f < times.length; f++) if (Math.abs(times[f] - times[f - 1] - (times[1] - times[0])) > 1e-3) throw new Error('uneven frames');
  const prims = mesh.listPrimitives();
  const shapes = keyOf.map((k) => {
    const parts = prims.map((p) => p.listTargets()[k].getAttribute('POSITION').getArray());
    return Float32Array.from(parts.flatMap((p) => Array.from(p)));
  });
  const keep = [0];
  while (keep[keep.length - 1] < times.length - 1) {
    const a = keep[keep.length - 1];
    let b = a + 1;
    while (b + 1 < times.length) {
      let ok = true;
      for (let f = a + 1; f <= b && ok; f++) ok = blendError(shapes, a, b + 1, f) <= TOLERANCE;
      if (!ok) break;
      b++;
    }
    keep.push(b);
  }
  for (const prim of prims) {
    const targets = prim.listTargets();
    const chosen = keep.map((f) => targets[keyOf[f]]);
    targets.forEach((t) => prim.removeTarget(t));
    chosen.forEach((t) => prim.addTarget(t));
  }
  mesh.setWeights(keep.map(() => 0));
  mesh.setExtras({ ...mesh.getExtras(), targetNames: undefined });
  const one = new Float32Array(keep.length * keep.length);
  keep.forEach((_, i) => (one[i * keep.length + i] = 1));
  const buffer = doc.getRoot().listBuffers()[0];
  sampler.setInput(doc.createAccessor().setType('SCALAR').setArray(Float32Array.from(keep, (f) => times[f])).setBuffer(buffer));
  sampler.setOutput(doc.createAccessor().setType('SCALAR').setArray(one).setBuffer(buffer));
  console.log(`${mesh.getName()}: ${times.length} shapes → ${keep.length}`);
}

const round = (accessor, step) => {
  if (!accessor) return;
  accessor.setArray(accessor.getArray().map((v) => Math.round(v / step) * step || 0));
};
for (const prim of doc.getRoot().listMeshes().flatMap((m) => m.listPrimitives())) {
  for (const set of [prim, ...prim.listTargets()]) {
    round(set.getAttribute('POSITION'), POSITION_STEP);
    round(set.getAttribute('NORMAL'), NORMAL_STEP);
  }
}

await doc.transform(
  prune({ keepAttributes: true, keepLeaves: true }),
  dedup(),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [3072, 3072], quality: 86, pattern: /^ty-gard_17-5_000/ }),
  textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [2048, 2048], quality: 86, pattern: /^(?!ty-gard_17-5_000)/ }),
);
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
const glb = await io.writeBinary(doc);
fs.writeFileSync(out, glb);
for (const t of doc.getRoot().listTextures()) console.log(t.getName(), t.getSize().join('×'), t.getImage().length);
console.log(`${out}: ${(glb.length / 1e6).toFixed(2)} MB`);

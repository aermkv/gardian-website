# Ty-Gard / IBC 3D scene (copied from Gardian Tech Hub)

Source: project `interactive_website_2.0` (live at https://www.gardiantechhub.com/?p=applications&option_id=ibc),
copied **unchanged** on 2026-10-27. The folder structure mirrors `models/MODELS` of that project, so the
`../MAPS/…` texture paths inside the glTF files resolve without edits. Nothing in the source project was modified.

| Part | File |
|---|---|
| Truck | `MODELS/0001/truck.gltf` + `.bin` |
| Trailer for container | `MODELS/0021/trailer_for_container.gltf` + `.bin` |
| Container bottom | `MODELS/0022/container_bottom.gltf` + `.bin` |
| Cargo (IBC) | `MODELS/0061/cargo_ibc.gltf` + `.bin` |
| Ty-Gard | `MODELS/0062/ty_gard_ibc.gltf` + `.bin` |
| Ty-Patch | `MODELS/0063/ty_patch_ibc.gltf` + `.bin` |
| Container walls | `MODELS/0023/container_top.gltf` + `.bin` |
| Textures | `MODELS/MAPS/*.jpg` (only the 12 maps these models reference) |
| Lighting | `hdr/rostock_laage_airport_4k_2.hdr` (from `static/hdr/`) |

Viewer settings: `src/scripts/homepage/ty-gard-3d.config.ts`.

**Changed here on 2026-11-01 (request: "a grey truck with purple logo and a purple cab")** —
the scene differs from the Tech Hub since then:

- `MODELS/0001/truck.gltf`: materials `cabin_white_paint_ID_4` and `side parts of the bumper_white_paint_ID_11` —
  base colour purple #462F84 (linear 0.0619, 0.0289, 0.2271), matched to the lit cab of the colour example render.
- `MODELS/0022/container_bottom.gltf`, `MODELS/0023/container_top.gltf`: container maps replaced —
  `container_gardian_grey_002.jpg` (sides: the grey Gardian container texture, 4096 → 2048, with the letter G of both
  purple logos mirrored left-right in place so it faces the right way; the bars and all other marks are unchanged)
  and `container_gardian_grey_001.jpg` (end wall: the old purple wordmark map recoloured — grey background, purple
  wordmark). The purple `container_top_gardian_00x.jpg` maps were removed.

When refreshing the scene from the Tech Hub, repeat these edits (or the truck goes back to white with a purple
container).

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

Viewer settings: `src/scripts/homepage/ty-gard-3d.config.ts`. To refresh the scene, copy the same files again
from the Tech Hub project; do not edit them here.

**2026-11-05 — Ty-Gard application scenes (variant C).** The folder now also holds the Tech Hub options behind the
application buttons — `boxes_with_pallets`, `totes_double_stacked`, `fibc`, `mobile_carts`, `loose_drums`,
`palletized_drums`, `shuttles` (plus `ibc` above): every glTF, its .bin and the maps it references, copied unchanged
from `interactive_website_2.0/models`. Scene lists and cameras: `TY_GARD_APPLICATIONS` in
`src/scripts/homepage/ty-gard-3d.config.ts`.

**2026-12-22 — transport units (Modes of Transportation page).** Tech Hub options `boxes_with_pallets_40` (0036-0041) and `reefer` (0042-0047), with their maps and baked shadows,
copied unchanged from www.gardiantechhub.com. Scene lists: `UNIT_APPLICATIONS` in `src/scripts/homepage/ty-gard-3d.config.ts`.

**2026-12-22 — cargo (Applications page).** Tech Hub options `pet_food` (0125-0127), `palletized_cans_trailer` (0130-0132) and
`palletized_fibc_centered_load` (0141-0145), with their maps, copied unchanged from www.gardiantechhub.com. Grouping: `CARGO_UNITS`.

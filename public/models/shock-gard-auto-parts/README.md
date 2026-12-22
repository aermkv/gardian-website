# Shock-Gard / Auto Parts 3D scene (copied from Gardian Tech Hub)

Source: project `interactive_website_2.0` (live at https://www.gardiantechhub.com/?p=applications&option_id=auto_parts),
copied **unchanged** on 2026-11-01 (md5 checked; live file sizes checked). Same folder structure as `models/MODELS`
of that project, so the `../MAPS/…` texture paths inside the glTF files resolve without edits. Nothing in the source
project was modified.

| Part | File | Layer button |
|---|---|---|
| Railcar floor and frame | `MODELS/0048/railcar_ttx_bottom.gltf` + `.bin` | Railcar |
| Cargo (transmissions in racks) | `MODELS/0055/cargo_auto_parts.gltf` + `.bin` | Cargo |
| Shock-Gard | `MODELS/0056/shock_auto_parts.gltf` + `.bin` | Shock-Gard |
| Railcar walls and roof | `MODELS/0049/railcar_ttx_top.gltf` + `.bin` | Railcar |
| Textures | `MODELS/MAPS/*.jpg` (only the 5 maps these models reference) | |

The HDRI is shared with the Ty-Gard scene (`../ty-gard-ibc/hdr/`). Viewer settings: `SHOCK_GARD_SCENE` in
`src/scripts/homepage/ty-gard-3d.config.ts`. To refresh the scene, copy the same files again from the Tech Hub project.

**2026-12-22 — transport units (Modes of Transportation page).** Tech Hub options `pulp` (0067-0070) and `kegs` (0060), with their maps and baked shadows,
copied unchanged from www.gardiantechhub.com. Scene lists: `UNIT_APPLICATIONS` in `src/scripts/homepage/ty-gard-3d.config.ts`.

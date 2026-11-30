# Next Gen progress

## Phase 1: character import foundation — implemented, asset integration incomplete

- The match can load local GLB/GLTF full-body models through Three.js GLTFLoader, keyed by an existing player/base ID in `src/match/three/playerAppearances.js`.
- SkeletonUtils clones rigs, and AnimationMixer blends supplied clips. Source assets are cached for the life of a match; instances own their geometry, materials and textures and are disposed when removed.
- Optional separate head GLBs can be attached to the configured named head bone of a headless body. Models can specify height and animation names.
- Missing, invalid or failed models retain the existing procedural fallback. No real player models, scanned heads, kits or animations are included, and fallback likeness is not verified.
- Automated tests cover ID lookup, path validation, cache/retry, independent resources and skeletons. In-memory test models are not professional footballer assets.
- Live rendering of an imported model, real-device performance and mobile multi-touch remain unverified until suitable assets and devices are available.

## Model preparation and installation

1. Place an original or appropriately licensed GLB under `public/match-assets/players/`. Use a full-body footballer with a humanoid skin, one common skeleton, kit and boots included. Use metres, Y-up, feet at ground level, and forward along +Z. A `.gltf` with local companion files is accepted, though self-contained GLB is preferred.
2. Include clips named `idle`, `walk`, `run`, `sprint`, `pass`, `shoot`, `tackle`, `slide`, `dive`, `catch`, and `celebrate` where available. Configure alternative names in the `animations` mapping. Clips are optional; missing states fall back to `idle`.
3. Add an entry keyed by the existing base player ID to `src/match/three/playerAppearances.js`: `{modelUrl:'/match-assets/players/example.glb', height:1.82, animations:{run:'Run'}}`. This file is empty until actual models are installed.
4. Optional separate head: use a headless body with a bone named `Head` (or specify `headBone`); put a head GLB with matching units, axis, scale and origin at `public/match-assets/heads/`, then add `headUrl`. A head is attached at the bone origin; no automatic retargeting or head removal is performed.
5. Use UV-mapped textures embedded in GLB. Recommended mobile textures: 1024 x 1024 body/kit and 512–1024 x 1024 head, with appropriately licensed PBR base-color, normal and roughness maps. These are recommendations, not validated minimums. Texture compression, separate LODs, automatic kit recolouring and player numbers for imported models are not yet implemented.

## Later phases

Three selectable premium stadiums, full professional animation library and foot-contact events, improved touch controls, physical dribbling, replay, practice modes, training changes, four complete graphics tiers and persistent comprehensive settings are not completed. No Winter Glory content is activated.

Verified: 60 character, 3D match, face and rules tests passed; production Vite build passed. The main simulator bundle remains large (about 11.3 MB before compression).

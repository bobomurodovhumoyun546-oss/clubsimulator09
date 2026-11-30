# Next Gen match assets and remaining work

The current match uses procedural Three.js footballers, generated stadium geometry and a fixed-step match simulation. These are functional placeholders, not professional scanned player models. Winter Glory content and PlayStyles are not activated by this update.

## Assets needed for the requested visual upgrade

- Original or licensed GLB/GLTF footballer bodies with a compatible humanoid rig, football kits, boots and separate low/high detail levels.
- Authorized, individually modelled and textured heads and hair for Lewandowski, Palmer, Henry, Ronaldo, Messi, Ibrahimovic and Mbappe; a configurable fallback is needed for all other players.
- Licensed skeletal animation clips for locomotion, passes, shots, tackles, goalkeeper saves and celebrations, including contact timing metadata.
- Three original stadium models (Grand, Royal and Night) with seating, pitch, roof, floodlights, tunnel and efficient crowd assets.
- Grass, kit and skin textures including normal/roughness maps; compressed versions suitable for mobile.
- Original or licensed crowd, whistle, ball, tackle and stadium ambience audio.

## Not yet implemented

The current engine now has a basic local GLB/GLTF body and optional head import foundation, but no professional player assets or complete production asset pipeline; it also lacks three distinct premium stadiums, full animation library, contact-synchronised kicks, realistic free-ball dribbling, replay recording, training modes, complete keyboard remapping, four complete graphics presets or the full settings menu. The current player faces use photographs over procedural heads and cannot be represented as accurate 3D likenesses.

The current implementation improves the fixed-step input schedule, online command queuing and swept ball/player contacts. It does not guarantee continuous collision against animated limbs or a full professional football physics engine. Test performance and multi-touch on physical devices before claiming a 30/60 FPS target or mobile compatibility.

See `NEXT_GEN_PROGRESS.md` for the import configuration, constraints and verified progress.

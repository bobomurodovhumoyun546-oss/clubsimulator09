// Configure entries by the existing base player ID. No speculative player likenesses are shipped.
// Example: 'player-id': {modelUrl:'/match-assets/players/player.glb', height:1.82,
// animations:{idle:'Idle',run:'Run',sprint:'Sprint',shoot:'Shot'}, headUrl:'/match-assets/heads/player.glb', headBone:'Head'}
export const playerAppearances=Object.freeze({});
export function appearanceFor(player,manifest=playerAppearances){return manifest[player.baseId]||manifest[player.id]||null;}

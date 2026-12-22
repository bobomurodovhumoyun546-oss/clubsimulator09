// Configure entries by the existing base player ID. No speculative player likenesses are shipped.
// Example: 'player-id': {modelUrl:'/match-assets/players/player.glb', height:1.82,
// animations:{idle:'Idle',run:'Run',sprint:'Sprint',shoot:'Shot'}}
// See docs/modular-head-workflow.md for the explicit modularHead contract.
// Generic licensed footballer; this is not a scan or likeness of Pedri.
export const playerAppearances=Object.freeze({
 'barcelona-11':Object.freeze({modelUrl:'/match-assets/players/gameplayfootball-player.glb',height:1.74,kitPalette:'gameplayfootball-v1',
  animations:{idle:'templates/idleD000',walk:'templates/walkD000',run:'templates/dribbleD000',sprint:'templates/sprintD000',pass:'pass/idle/000',shoot:'shot/idle/020',slide:'highpass/sprint/090_slide',celebrate:'celebration/happy_normal/000'}}),
});
export const experimentalFootballer=Object.freeze({modelUrl:'/match-assets/players/athletic-footballer.glb',height:1.74,kitPalette:'athletic-experimental',
 animations:{idle:'experimental_idle',walk:'experimental_walk',run:'experimental_run',sprint:'experimental_sprint',pass:'experimental_pass',shoot:'experimental_shoot'}});
// Unreviewed 2019 pilot; only the explicit development flag may select it.
export const experimentalLewandowski=Object.freeze({...experimentalFootballer,modelUrl:'/match-assets/players/lewandowski-2019.glb',height:1.85});
// Era-aware profiles are explicitly authored: never infer identity from a name
// or apply an era to a different card without its base ID.
export function appearanceFor(player,manifest=playerAppearances,{experimental=false,pilot=false,era}={}){
 const id=player.baseId||player.basePlayerId||player.id;
 if(experimental&&pilot&&id==='legend-365-robert-lewandowski'){
  const selected=era??player.appearanceEra;
  return selected==null||String(selected)==='2019'?experimentalLewandowski:null;
 }
 if(experimental&&id==='barcelona-11')return experimentalFootballer;
 const entry=manifest[id]||null;
 if(!entry)return null;
 if(!entry.eras)return entry;
 const selected=era??player.appearanceEra??entry.defaultEra;
 return selected!=null?entry.eras[String(selected)]||null:null;
}

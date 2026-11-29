// Short synthesized cues avoid external audio downloads and start only after a gesture.
export function createWalkoutSound(Audio=globalThis.AudioContext||globalThis.webkitAudioContext){
 if(!Audio)return null;
 let context;try{context=new Audio();}catch{return null;}
 let muted=false;
 const unlock=()=>{try{if(context.state==='suspended')void Promise.resolve(context.resume()).catch(()=>{});}catch{/* Audio is optional. */}};
 const play=step=>{
  if(muted||context.state==='closed')return;
  try{
  const notes=step===3?[392,494,587,784]:step===2?[262,392]:step===1?[294,440]:[220,330];
  const now=context.currentTime;
  notes.forEach((frequency,index)=>{
   const start=now+index*(step===3?.13:.09),duration=step===3?.36:.22;
   const oscillator=context.createOscillator(),gain=context.createGain();
   oscillator.type=step===3?'triangle':'sine';oscillator.frequency.setValueAtTime(frequency,start);
   gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(step===3?.085:.06,start+.025);gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
   oscillator.connect(gain);gain.connect(context.destination);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};oscillator.start(start);oscillator.stop(start+duration+.01);
  });
  }catch{/* An audio error must not interrupt the pack reveal. */}
 };
 return {unlock,play,setMuted:value=>{muted=value;},close:()=>{try{if(context.state!=='closed')void Promise.resolve(context.close()).catch(()=>{});}catch{/* Audio is optional. */}}};
}

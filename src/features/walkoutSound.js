// Original instrumental accompaniment and reveal cues; playback starts after a user gesture.
export function createWalkoutSound(Audio=globalThis.AudioContext||globalThis.webkitAudioContext){
 if(!Audio)return null;
 let context;try{context=new Audio();}catch{return null;}
 let muted=false,timer=null,master;
 try{master=context.createGain();master.gain.setValueAtTime(.12,context.currentTime);master.connect(context.destination);}catch{try{void context.close();}catch{/* Audio is optional. */}return null;}
 const tone=(frequency,start,duration,volume,type='triangle')=>{
  const oscillator=context.createOscillator(),gain=context.createGain();
  oscillator.type=type;oscillator.frequency.setValueAtTime(frequency,start);
  gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(volume,start+.04);gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
  oscillator.connect(gain);gain.connect(master);oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};oscillator.start(start);oscillator.stop(start+duration+.01);
 };
 const melody=[330,392,494,392,294,370,440,370,262,330,392,330,294,370,494,440];
 let phrase=0;
 const schedule=()=>{if(context.state==='closed')return;try{
  const now=context.currentTime+.05,offset=(phrase++%4)*4;
  for(let i=0;i<4;i++)tone(melody[offset+i],now+i*.5,.46,.35);
  const bass=[165,147,131,147][(phrase-1)%4];tone(bass,now,1.9,.28,'sine');tone(bass*1.5,now,1.9,.13,'sine');
 }catch{/* Audio is optional. */}};
 const unlock=()=>{try{if(context.state==='suspended')void Promise.resolve(context.resume()).catch(()=>{});if(timer===null){schedule();timer=setInterval(schedule,2000);}}catch{/* Audio is optional. */}};
 const play=step=>{
  if(muted||context.state==='closed')return;
  try{
   const notes=step===3?[392,494,587,784]:step===2?[262,392]:step===1?[294,440]:[220,330],now=context.currentTime;
   notes.forEach((frequency,index)=>tone(frequency,now+index*(step===3?.13:.09),step===3?.36:.22,step===3?.65:.45,step===3?'triangle':'sine'));
  }catch{/* An audio error must not interrupt the pack reveal. */}
 };
 return {unlock,play,setMuted:value=>{muted=Boolean(value);try{master.gain.setValueAtTime(muted?.0001:.12,context.currentTime);}catch{/* Audio is optional. */}},close:()=>{if(timer!==null){clearInterval(timer);timer=null;}try{if(context.state!=='closed')void Promise.resolve(context.close()).catch(()=>{});}catch{/* Audio is optional. */}}};
}

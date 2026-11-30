import {useEffect,useRef,useState} from 'react';
import {playFeatures} from '../data/playFeaturesCopy';
import {joystickVector,swipeAction} from './touchInput';
export default function MatchTouchControls({onInput,host,language,defending=false,disabled=false,charge=0}){
 const w=playFeatures(language),pointer=useRef(null),pressed=useRef(new Map()),sprintActive=useRef(false),[thumb,setThumb]=useState({x:0,y:0}),[sprinting,setSprinting]=useState(false);
 useEffect(()=>{
  const reset=()=>{pointer.current=null;pressed.current.clear();sprintActive.current=false;onInput({joystick:null,sprint:false,shoot:false,release:false,gk:false});setThumb({x:0,y:0});setSprinting(false);};
  const visibility=()=>{if(document.hidden)reset();};
  window.addEventListener('blur',reset);document.addEventListener('visibilitychange',visibility);
  return()=>{window.removeEventListener('blur',reset);document.removeEventListener('visibilitychange',visibility);onInput({joystick:null,sprint:false,shoot:false,release:false,gk:false});};
 },[onInput]);
 useEffect(()=>{if(disabled){sprintActive.current=false;onInput({joystick:null,shoot:false,release:false,sprint:false,gk:false});}},[disabled,onInput]);
 function move(e){if(pointer.current!==e.pointerId||disabled)return;e.preventDefault();const box=e.currentTarget.getBoundingClientRect(),radius=box.width*.32,v=joystickVector(e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2,radius);onInput({joystick:v});setThumb({x:v.x*radius,y:v.y*radius});}
 function releaseStick(e){if(pointer.current!==e.pointerId)return;pointer.current=null;onInput({joystick:null});setThumb({x:0,y:0});}
 function release(e,key,cancel=false){const press=pressed.current.get(key);if(!press||press.id!==e.pointerId)return;pressed.current.delete(key);const dx=e.clientX-press.x,dy=e.clientY-press.y;
  if(key==='gk'){onInput({gk:false});return;}
  if(key==='sprint'){sprintActive.current=false;setSprinting(false);const skill=swipeAction(key,dx,dy,defending);onInput({sprint:false,...(!cancel&&skill!==key?{[skill]:true}:{})});return;}
  if(key==='shoot'){onInput({shoot:false,release:!cancel,...(!cancel&&!defending&&Math.abs(dy)>=24&&Math.abs(dy)>Math.abs(dx)?{swipeAim:dy<0?-1:1}:{})});return;}
  if(!cancel)onInput({[swipeAction(key,dx,dy,defending)]:true});
 }
 function action(key,label,main=false){return <button type="button" className={'pm-touch-action pm-touch-action--'+key+(main?' is-primary':'')} disabled={disabled} key={key} aria-pressed={key==='sprint'?!disabled&&sprinting:undefined} onPointerDown={e=>{if(disabled)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);host.current?.focus();pressed.current.set(key,{id:e.pointerId,x:e.clientX,y:e.clientY});if(key==='sprint'){sprintActive.current=true;setSprinting(true);}if(['sprint','shoot','gk'].includes(key))onInput({[key]:true});}} onPointerUp={e=>release(e,key)} onPointerCancel={e=>release(e,key,true)} onLostPointerCapture={e=>release(e,key,true)}>{label}{key==='shoot'&&<span className="pm-touch-power" style={{width:Math.max(0,Math.min(1,charge))*100+'%'}}/>}</button>;}

 return <div className="pm-mobile-controls" data-disabled={disabled}>
  <div className="pm-joystick" role="group" aria-label={w.joystick} onPointerDown={e=>{if(disabled||pointer.current!==null)return;e.preventDefault();pointer.current=e.pointerId;e.currentTarget.setPointerCapture(e.pointerId);host.current?.focus();move(e);}} onPointerMove={move} onPointerUp={releaseStick} onPointerCancel={releaseStick} onLostPointerCapture={releaseStick}><span className="pm-joystick-ring"/><span className="pm-joystick-thumb" style={{transform:`translate(${disabled?0:thumb.x}px,${disabled?0:thumb.y}px)`}}/></div>
  <div className="pm-mobile-actions"><div className="pm-mobile-primary">{action('sprint',<>{w.sprint}<br/> &amp; SKILL</>)}{action('shoot',defending?(language==='uz'?'Olib qo\u2018yish':language==='ru'?'\u041e\u0442\u0431\u043e\u0440':'Tackle'):w.shoot,true)}{action('pass',defending?(language==='uz'?'Bosim':language==='ru'?'\u041f\u0440\u0435\u0441\u0441\u0438\u043d\u0433':'Press'):w.pass)}{action('through',defending?(language==='uz'?'Sirpanish':language==='ru'?'\u041f\u043e\u0434\u043a\u0430\u0442':'Slide'):w.through)}</div><div className="pm-mobile-secondary">{action('long',w.long)}{action('switch',w.switch)}{action('gk',w.keeper)}</div></div>
 </div>;
}

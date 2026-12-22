import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createPlayerAssetManager} from '../match/three/playerAssets';
import {experimentalFootballer,appearanceFor} from '../match/three/playerAppearances';
import {matchKit} from '../match/three/kit';
import {inspectionCameraPreset} from './playerInspectionCamera';
import './PlayerInspection.css';

const actions=['idle','walk','run','sprint','pass','shoot'];

export default function PlayerInspection({player,club,onClose}){
 const host=useRef(null),viewer=useRef(null),settings=useRef({action:'idle',playing:true,pitch:false});
 const [action,setAction]=useState('idle'),[playing,setPlaying]=useState(true),[pitch,setPitch]=useState(false),[error,setError]=useState(''),[loading,setLoading]=useState(true),[isPilot,setIsPilot]=useState(false);
 useEffect(()=>{settings.current={action,playing,pitch};},[action,playing,pitch]);
 useEffect(()=>{
  const el=host.current,scene=new THREE.Scene(),manager=createPlayerAssetManager();let renderer,frame=0,model=null,closed=false,observer;
  try{renderer=new THREE.WebGLRenderer({antialias:true});}catch{queueMicrotask(()=>{if(!closed){setLoading(false);setError('3D ko‘rinishni ochib bo‘lmadi.');}});return()=>{closed=true;manager.dispose();};}
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;el.appendChild(renderer.domElement);
  const camera=new THREE.PerspectiveCamera(34,1,.01,50),controls=new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=true;controls.enablePan=false;controls.minDistance=.35;controls.maxDistance=7;controls.target.set(0,1.08,0);camera.position.set(0,1.35,3.7);controls.update();
  const ambient=new THREE.HemisphereLight(0xffffff,0x66737e,1.65),key=new THREE.DirectionalLight(0xfff2e5,1.9),fill=new THREE.DirectionalLight(0xdce8ff,.8),rim=new THREE.DirectionalLight(0xe4edff,.6);key.position.set(3,5,4);fill.position.set(-3,2,3);rim.position.set(-2,3,-4);scene.add(ambient,key,fill,rim);
  const ground=new THREE.Mesh(new THREE.CircleGeometry(3,64),new THREE.MeshStandardMaterial({color:0x263237,roughness:1}));ground.rotation.x=-Math.PI/2;scene.add(ground);
  const resize=()=>{const w=el.clientWidth||1,h=el.clientHeight||1;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();};
  observer=new ResizeObserver(resize);observer.observe(el);resize();
  const fallback=experimentalFootballer,profile=appearanceFor({id:player.id,baseId:player.basePlayerId||player.id,appearanceEra:player.appearanceEra},undefined,{experimental:true,pilot:import.meta.env.VITE_EXPERIMENTAL_FOOTBALLER==='1'})||fallback;
  // Honor configured shared-body and individual models. Unconfigured players
  // retain the generic inspection fallback.
  const appearance=profile;
  const kit=matchKit(club,0);
  manager.create(appearance,kit).catch(()=>null).then(async instance=>{if(instance)return {instance,pilot:appearance.modelUrl.endsWith('/lewandowski-2019.glb')};if(!closed&&appearance!==fallback)return {instance:await manager.create(fallback,kit),pilot:false};return {instance:null,pilot:false};}).then(({instance,pilot})=>{if(!instance){if(!closed){setLoading(false);setError('Futbolchi modeli yuklanmadi.');}return;}if(closed){instance.dispose();return;}model=instance;setIsPilot(pilot);model.root.scale.setScalar(1.35);scene.add(model.root);setLoading(false);}).catch(()=>{if(!closed){setLoading(false);setError('Futbolchi modeli yuklanmadi.');}});
  let last=performance.now();function tick(now){if(closed)return;const dt=Math.min((now-last)/1000,.1);last=now;scene.background=new THREE.Color(settings.current.pitch?0x285b40:0x101d29);ground.material.color.set(settings.current.pitch?0x337a4a:0x263237);if(model)model.updateState(settings.current.action,settings.current.playing?dt:0,{repeatActions:true});controls.update();renderer.render(scene,camera);frame=requestAnimationFrame(tick);}frame=requestAnimationFrame(tick);
  viewer.current={camera,controls,el,height:appearance.height||1.74};
  return()=>{closed=true;cancelAnimationFrame(frame);observer.disconnect();viewer.current=null;controls.dispose();model?.dispose();manager.dispose();ground.geometry.dispose();ground.material.dispose();renderer.dispose();renderer.domElement.remove();};
 },[player,club]);
 function view(preset='full'){const v=viewer.current;if(!v)return;const frame=inspectionCameraPreset(v.height,v.camera.aspect,v.camera.fov,preset);v.controls.target.fromArray(frame.target);v.camera.position.fromArray(frame.position);v.controls.update();}
 function fullscreen(){const el=viewer.current?.el;if(!el)return;if(document.fullscreenElement===el)document.exitFullscreen?.();else el.requestFullscreen?.();}
 return <div className="player-inspect-overlay" onClick={onClose}><section className="player-inspect" role="dialog" aria-modal="true" aria-label="3D Player View" onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();onClose();}}}>
  <header><div><small>3D PLAYER VIEW · EXPERIMENTAL</small><h2>{player.fullName}</h2><p>{isPilot?'Eksperimental taxminiy qiyofa; tasdiqlanmagan.':'Umumiy model - futbolchining haqiqiy yuzi emas.'}</p></div><button type="button" onClick={onClose} aria-label="Close">×</button></header>
  <div className="player-inspect-stage" ref={host} aria-label="3D player preview" data-model-status={loading?'loading':error?'error':'ready'}>{loading&&<p role="status">3D model yuklanmoqda…</p>}{error&&<p role="alert">{error}</p>}</div>
  <div className="player-inspect-controls"><label>Animatsiya <select value={action} onChange={e=>setAction(e.target.value)}>{actions.map(a=><option key={a} value={a}>{a}</option>)}</select></label><button type="button" onClick={()=>setPlaying(!playing)}>{playing?'Pauza':'Davom etish'}</button><button type="button" onClick={()=>view('full')}>To‘liq ko‘rinish</button><button type="button" onClick={()=>view('front')}>Yuz</button><button type="button" onClick={()=>view('side')}>Yon</button><button type="button" onClick={()=>view('three-quarter')}>Uch chorak</button><button type="button" onClick={()=>view('full')}>Kamerani tiklash</button><button type="button" onClick={()=>setPitch(!pitch)}>{pitch?'Studiya':'Maydon foni'}</button><button type="button" onClick={fullscreen}>To‘liq ekran</button></div>
  <p className="player-inspect-hint">Sichqoncha yoki barmoq bilan aylantiring; g‘ildirak yoki ikki barmoq bilan yaqinlashtiring.</p>
 </section></div>;
}

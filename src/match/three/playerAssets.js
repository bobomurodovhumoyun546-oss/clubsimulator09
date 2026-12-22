import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import {actionState,disposeScene} from './world.js';
import {attachModularHead} from './modularHead.js';

// This source asset uses a tiny, exact-colour atlas. Keep the operation
// opt-in: applying it to arbitrary kit textures would corrupt their artwork.
export function recolorGameplayKitPixels(data,primary,shorts){
 const shirt=new THREE.Color(primary).getHex(),pants=new THREE.Color(shorts).getHex();let changed=0;
 for(let i=0;i<data.length;i+=4){let color=null;
  if(data[i]===235&&data[i+1]===235&&data[i+2]===240)color=shirt;
  else if(data[i]===33&&data[i+1]===43&&data[i+2]===97)color=pants;
  if(color!==null){data[i]=color>>16&255;data[i+1]=color>>8&255;data[i+2]=color&255;changed++;}
 }
 return changed;
}
function applyGameplayKit(root,kit){
 if(typeof document==='undefined'||!kit?.primary||!kit?.shorts)return;
 const maps=new Map(),oldMaps=new Set();
 root.traverse(node=>{for(const material of node.material?(Array.isArray(node.material)?node.material:[node.material]):[]){
  const old=material.map;if(material.name!=='kit'||!old?.image)continue;
  if(!maps.has(old)){const image=old.image,canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
   const ctx=canvas.getContext('2d');if(!ctx||!canvas.width||!canvas.height)return;ctx.drawImage(image,0,0);
   const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
   if(!recolorGameplayKitPixels(pixels.data,kit.primary,kit.shorts))return;ctx.putImageData(pixels,0,0);
   const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=old.colorSpace;texture.flipY=old.flipY;texture.wrapS=old.wrapS;texture.wrapT=old.wrapT;texture.magFilter=old.magFilter;texture.minFilter=old.minFilter;maps.set(old,texture);
  }
  if(maps.has(old)){material.map=maps.get(old);material.needsUpdate=true;oldMaps.add(old);}
 }});
 oldMaps.forEach(map=>map.dispose());
}

// Only published local assets are supported: no untrusted arbitrary network URLs.
export function validModelUrl(url){return typeof url==='string'&&/^\/match-assets\/(?:players|heads)\/[a-zA-Z0-9_./-]+\.gl(?:b|tf)$/.test(url)&&!url.includes('..');}
function cloneOwned(source){
 const root=cloneSkeleton(source),textures=new Map();
 const copyMaterial=material=>{const copy=material.clone();for(const [key,value] of Object.entries(copy)){if(value?.isTexture){if(!textures.has(value))textures.set(value,value.clone());copy[key]=textures.get(value);}}return copy;};
 root.traverse(node=>{if(node.geometry)node.geometry=node.geometry.clone();if(node.material)node.material=Array.isArray(node.material)?node.material.map(copyMaterial):copyMaterial(node.material);if(node.isMesh){node.castShadow=true;node.receiveShadow=true;}});
 return root;
}
// Morphs are opt-in per appearance and applied only when the asset actually
// supplies the named target. Never infer a person's likeness from an ID.
export function applyAppearanceMorphs(root,morphs){
 if(!morphs||typeof morphs!=='object')return 0;
 let applied=0;
 root.traverse(node=>{
  if(!node.morphTargetDictionary||!node.morphTargetInfluences)return;
  for(const [name,value] of Object.entries(morphs)){
   const index=node.morphTargetDictionary[name];
   if(!Number.isInteger(index)||!Number.isFinite(value))continue;
   node.morphTargetInfluences[index]=THREE.MathUtils.clamp(value,-1,1);applied++;
  }
 });
 return applied;
}
export function applyExperimentalKit(root,kit){
 if(!kit)return;
 const colours={FCSIM_JERSEY:kit.primary,FCSIM_SHORTS:kit.shorts,FCSIM_SOCKS:kit.socks};
 root.traverse(node=>{for(const mat of node.material?(Array.isArray(node.material)?node.material:[node.material]):[]){
  if(colours[mat.name]&&mat.color)mat.color.set(colours[mat.name]);
 }});
}
export function createPlayerAssetManager(loader=new GLTFLoader()){
 const cache=new Map();let closed=false;
 function load(url){if(!validModelUrl(url))return Promise.reject(new Error('Invalid local model path'));if(!cache.has(url)){const promise=loader.loadAsync(url).catch(error=>{cache.delete(url);throw error;});cache.set(url,promise);}return cache.get(url);}
 async function create(appearance,kit){
  if(!appearance?.modelUrl||closed)return null;
  const started=performance.now();
  const asset=await load(appearance.modelUrl);const loadTimeMs=performance.now()-started;if(closed)return null;
  const root=cloneOwned(asset.scene),container=new THREE.Group();container.add(root);
  applyAppearanceMorphs(root,appearance.morphs);
  if(appearance.kitPalette==='gameplayfootball-v1')applyGameplayKit(root,kit);
  if(appearance.kitPalette==='athletic-experimental')applyExperimentalKit(root,kit);
  // SkinnedMesh bounds depend on the bones' world matrices. Box3's lazy
  // traversal can visit a mesh before its sibling armature has updated,
  // producing a flat, wrongly oriented box and greatly overscaling the model.
  root.updateMatrixWorld(true);
  root.traverse(node=>{if(node.isSkinnedMesh)node.computeBoundingBox();});
  const box=new THREE.Box3().setFromObject(root),height=box.max.y-box.min.y;
  if(!Number.isFinite(height)||height<=.01){disposeScene(root);throw new Error('Character model has no visible geometry');}
  const requested=Number(appearance.height),target=Number.isFinite(requested)?THREE.MathUtils.clamp(requested,1.45,2.15):1.78;
  const scale=target/(height*1.35);root.scale.multiplyScalar(scale);root.position.y-=box.min.y*scale;
  let modularHead=null,headError=null;
  if(appearance.modularHead){let head=null,low=null;try{
   const cfg=appearance.modularHead;
   if(!cfg.url?.startsWith('/match-assets/heads/')||(cfg.lowUrl&&!cfg.lowUrl.startsWith('/match-assets/heads/')))throw new Error('Head must use a local heads asset');
   const asset=await load(cfg.url);if(closed){disposeScene(root);return null;}head=cloneOwned(asset.scene);
   if(cfg.lowUrl){const lodAsset=await load(cfg.lowUrl);if(closed){disposeScene(head);disposeScene(root);return null;}low=cloneOwned(lodAsset.scene);}
   modularHead=attachModularHead(root,head,cfg,low);
  }catch(error){headError=String(error?.message||error);if(head)disposeScene(head);if(low)disposeScene(low);}}
  if(closed){disposeScene(root);return null;}

  const mixer=new THREE.AnimationMixer(root),clips=new Map((asset.animations||[]).map(clip=>[clip.name.toLowerCase(),clip]));let current=null;
  function updateState(state,dt,{repeatActions=false}={}){const name=appearance.animations?.[state]||state,clip=clips.get(String(name).toLowerCase());if(!clip)return false;const next=mixer.clipAction(clip);if(next!==current){const once=!repeatActions&&['shoot','pass','tackle','slide','dive','catch','celebrate'].includes(state);next.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,once?1:Infinity);next.clampWhenFinished=once;next.reset().fadeIn(.18).play();if(current)current.fadeOut(.18);current=next;}mixer.update(Math.max(0,Math.min(dt,.1)));return true;}
  function update(player,time,dt){return updateState(actionState(player,time),dt);}
  return {root:container,update,updateState,setHeadDistance(distance){modularHead?.setDistance(distance);},diagnostics(){return {headAttached:Boolean(modularHead),headError,asset:appearance.modelUrl,loadTimeMs,animation:current?.getClip().name||null,animationTime:current?.time||0,height:height*scale,groundOffset:root.position.y};},dispose(){mixer.stopAllAction();container.removeFromParent();disposeScene(container);}};
 }
 function dispose(){closed=true;for(const promise of cache.values())promise.then(asset=>disposeScene(asset.scene)).catch(()=>{});cache.clear();}
 return {create,dispose};
}

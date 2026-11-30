import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone as cloneSkeleton} from 'three/addons/utils/SkeletonUtils.js';
import {actionState,disposeScene} from './world.js';

// Only published local assets are supported: no untrusted arbitrary network URLs.
export function validModelUrl(url){return typeof url==='string'&&/^\/match-assets\/(?:players|heads)\/[a-zA-Z0-9_./-]+\.gl(?:b|tf)$/.test(url)&&!url.includes('..');}
function cloneOwned(source){
 const root=cloneSkeleton(source),textures=new Map();
 const copyMaterial=material=>{const copy=material.clone();for(const [key,value] of Object.entries(copy)){if(value?.isTexture){if(!textures.has(value))textures.set(value,value.clone());copy[key]=textures.get(value);}}return copy;};
 root.traverse(node=>{if(node.geometry)node.geometry=node.geometry.clone();if(node.material)node.material=Array.isArray(node.material)?node.material.map(copyMaterial):copyMaterial(node.material);if(node.isMesh){node.castShadow=true;node.receiveShadow=true;}});
 return root;
}
export function createPlayerAssetManager(loader=new GLTFLoader()){
 const cache=new Map();let closed=false;
 function load(url){if(!validModelUrl(url))return Promise.reject(new Error('Invalid local model path'));if(!cache.has(url)){const promise=loader.loadAsync(url).catch(error=>{cache.delete(url);throw error;});cache.set(url,promise);}return cache.get(url);}
 async function create(appearance){
  if(!appearance?.modelUrl||closed)return null;
  const asset=await load(appearance.modelUrl);if(closed)return null;
  const root=cloneOwned(asset.scene),container=new THREE.Group();container.add(root);
  const box=new THREE.Box3().setFromObject(root),height=box.max.y-box.min.y;
  if(!Number.isFinite(height)||height<=.01){disposeScene(root);throw new Error('Character model has no visible geometry');}
  const requested=Number(appearance.height),target=Number.isFinite(requested)?THREE.MathUtils.clamp(requested,1.45,2.15):1.78;
  const scale=target/(height*1.35);root.scale.multiplyScalar(scale);root.position.y-=box.min.y*scale;
  if(appearance.headUrl){try{const headAsset=await load(appearance.headUrl);if(closed){disposeScene(root);return null;}const bone=root.getObjectByName(appearance.headBone||'Head');if(bone)bone.add(cloneOwned(headAsset.scene));}catch{/* The body remains usable when a head asset is missing. */}}
  const mixer=new THREE.AnimationMixer(root),clips=new Map((asset.animations||[]).map(clip=>[clip.name.toLowerCase(),clip]));let current=null;
  function update(player,time,dt){const state=actionState(player,time),name=appearance.animations?.[state]||state,clip=clips.get(String(name).toLowerCase())||clips.get('idle');if(clip){const next=mixer.clipAction(clip);if(next!==current){const once=['shoot','pass','tackle','slide','dive','catch','celebrate'].includes(state);next.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,once?1:Infinity);next.clampWhenFinished=once;next.reset().fadeIn(.18).play();if(current)current.fadeOut(.18);current=next;}}mixer.update(Math.max(0,Math.min(dt,.1)));}
  return {root:container,update,dispose(){mixer.stopAllAction();container.removeFromParent();disposeScene(container);}};
 }
 function dispose(){closed=true;for(const promise of cache.values())promise.then(asset=>disposeScene(asset.scene)).catch(()=>{});cache.clear();}
 return {create,dispose};
}

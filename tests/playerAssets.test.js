import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createPlayerAssetManager,validModelUrl} from '../src/match/three/playerAssets.js';
import {appearanceFor} from '../src/match/three/playerAppearances.js';

test('appearance uses the real base player ID and rejects untrusted asset locations',()=>{
 const appearance={modelUrl:'/match-assets/players/player.glb'};
 assert.equal(appearanceFor({id:'edition-1',baseId:'player-1'},{'player-1':appearance}),appearance);
 assert.equal(appearanceFor({id:'unknown'},{}),null);
 assert.ok(validModelUrl(appearance.modelUrl));
 for(const url of ['https://example.com/model.glb','/match-assets/players/../../secret.glb','/match-assets/players/a.png'])assert.equal(validModelUrl(url),false);
});
test('character models are cached but instances have independent disposable resources',async()=>{
 const scene=new THREE.Group(),mesh=new THREE.Mesh(new THREE.BoxGeometry(1,2,1),new THREE.MeshStandardMaterial());scene.add(mesh);let loads=0;
 const manager=createPlayerAssetManager({async loadAsync(){loads++;return {scene,animations:[new THREE.AnimationClip('Idle',1,[])]};}});
 const config={modelUrl:'/match-assets/players/test.glb',height:1.8},one=await manager.create(config),two=await manager.create(config);
 assert.equal(loads,1);assert.notEqual(one.root,two.root);const a=one.root.children[0].children[0],b=two.root.children[0].children[0];assert.notEqual(a.geometry,b.geometry);assert.notEqual(a.material,b.material);
 one.update({vx:0,vy:0},1,1/60);one.dispose();assert.equal(two.root.children.length,1);two.dispose();manager.dispose();
});
test('a failed load can be retried and a closed manager does not create models',async()=>{
 let calls=0;const manager=createPlayerAssetManager({async loadAsync(){calls++;if(calls===1)throw new Error('unavailable');const scene=new THREE.Group();scene.add(new THREE.Mesh(new THREE.BoxGeometry(1,2,1),new THREE.MeshBasicMaterial()));return {scene,animations:[]};}}),config={modelUrl:'/match-assets/players/retry.glb'};
 await assert.rejects(manager.create(config));const model=await manager.create(config);assert.ok(model);assert.equal(calls,2);model.dispose();manager.dispose();assert.equal(await manager.create(config),null);
});

test('rigged footballer instances have separate animated skeletons',async()=>{
 const geometry=new THREE.BoxGeometry(1,2,1),count=geometry.attributes.position.count;geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(new Uint16Array(count*4),4));const weights=new Float32Array(count*4);for(let i=0;i<count;i++)weights[i*4]=1;geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
 const root=new THREE.Group(),mesh=new THREE.SkinnedMesh(geometry,new THREE.MeshStandardMaterial()),bone=new THREE.Bone();bone.name='Head';mesh.add(bone);mesh.bind(new THREE.Skeleton([bone]));root.add(mesh);
 const manager=createPlayerAssetManager({async loadAsync(){return {scene:root,animations:[]};}}),config={modelUrl:'/match-assets/players/rig.glb'};const one=await manager.create(config),two=await manager.create(config);
 const a=one.root.children[0].children[0],b=two.root.children[0].children[0];assert.ok(a.isSkinnedMesh);assert.notEqual(a.skeleton,b.skeleton);assert.notEqual(a.skeleton.bones[0],b.skeleton.bones[0]);
 one.dispose();two.dispose();manager.dispose();
});

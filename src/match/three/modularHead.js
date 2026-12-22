import * as THREE from 'three';

// Head files in this first contract are rigid assemblies authored in the
// target head bone's local coordinates. Skinned imports require offline rigging.
export function attachModularHead(body,head,options,lowHead=null){
 const {bone,replaceMeshes,offset=[0,0,0],rotation=[0,0,0],scale=1,lodDistance=20}=options||{};
 if(typeof bone!=='string'||!Array.isArray(replaceMeshes)||!replaceMeshes.length||new Set(replaceMeshes).size!==replaceMeshes.length)throw new Error('Head requires a bone and explicit replacement meshes');
 if(![offset,rotation].every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite))||!Number.isFinite(scale)||scale<=0||!Number.isFinite(lodDistance)||lodDistance<=0)throw new Error('Invalid head alignment or LOD');
 const unique=(root,name)=>{const found=[];root.traverse(n=>{if(n.name===name)found.push(n);});return found.length===1?found[0]:null;};
 const target=unique(body,bone);if(!target?.isBone)throw new Error('Head bone is missing or ambiguous');
 const hidden=replaceMeshes.map(name=>unique(body,name));
 if(hidden.some(node=>!node?.isMesh||node===target||node.getObjectById(target.id)))throw new Error('Replacement mesh is missing, ambiguous or contains the head bone');
 function validate(root){let count=0,bad=false;root.traverse(node=>{if(node.isSkinnedMesh||node.isBone)bad=true;if(node.isMesh)count++;});if(bad||!count)throw new Error('Head must be a rigid mesh assembly without a separate skeleton');}
 validate(head);if(lowHead)validate(lowHead);
 const mount=new THREE.Group();mount.name='FCSIM_modular_head';mount.position.fromArray(offset);mount.rotation.set(...rotation);mount.scale.setScalar(scale);mount.add(head);if(lowHead)mount.add(lowHead);
 // Only hide the old head after every part of the contract passed.
 target.add(mount);const visible=hidden.map(node=>node.visible);hidden.forEach(node=>{node.visible=false;});
 function setDistance(distance){if(!lowHead)return;const far=Number.isFinite(distance)&&distance>=lodDistance;head.visible=!far;lowHead.visible=far;}
 setDistance(0);
 return {mount,setDistance,restore(){hidden.forEach((node,i)=>{node.visible=visible[i];});mount.removeFromParent();}};
}

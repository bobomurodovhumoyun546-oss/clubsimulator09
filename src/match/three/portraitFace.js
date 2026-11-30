import * as THREE from 'three';
import profiles from '../../data/portraitFaces.json' with {type:'json'};
export const portraitFaceProfile=url=>profiles[url];

// A photographic front-face layer, not a scanned or likeness-certified 3D head.
// Original image files remain untouched. Curvature avoids a floating name-card plane.
// Crop existing local photographs and fade their edges into the underlying 3D head.
export function makeFaceTexture(image,profile,headshot=false){
 const width=image?.naturalWidth||image?.width,height=image?.naturalHeight||image?.height;
 if(!width||!height||typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=256;
 const ctx=canvas.getContext('2d');if(!ctx?.drawImage||!ctx.createRadialGradient)return null;
 const repeat=profile?.repeat||(headshot?[.9,.94]:[.46,.43]),offset=profile?.offset||(headshot?[.05,.03]:[.27,.51]);
 const x=offset[0]*width,y=(1-offset[1]-repeat[1])*height;
 ctx.drawImage(image,x,y,repeat[0]*width,repeat[1]*height,0,0,256,256);
 ctx.save();ctx.globalCompositeOperation='destination-in';ctx.translate(128,128);ctx.scale(1,.98);
 const gradient=ctx.createRadialGradient(0,0,76,0,0,125);gradient.addColorStop(0,'rgba(255,255,255,1)');gradient.addColorStop(1,'rgba(255,255,255,0)');
 ctx.fillStyle=gradient;ctx.fillRect(-128,-131,256,262);ctx.restore();
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;return texture;
}
export function attachPortraitFace(head,player,dimensions={},fallbackFace=null){
 const geometry=new THREE.SphereGeometry(1,24,20,0,Math.PI,0,Math.PI);
 const material=new THREE.MeshStandardMaterial({roughness:.95,metalness:0,transparent:true,side:THREE.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const face=new THREE.Mesh(geometry,material);face.userData.portraitFace=true;face.scale.set((dimensions.width||.107)*1.035,(dimensions.height||.145)*1.035,(dimensions.depth||.112)*1.04);head.add(face);face.visible=false;
 let disposed=false;material.addEventListener('dispose',()=>{disposed=true;});
 new THREE.TextureLoader().load(player.portrait,texture=>{
  if(disposed){texture.dispose();return;}
  texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  // Headshots use a tight source crop. Full photos retain more of their source.
  const headshot=player.portraitStyle==='headshot';
  const profile=portraitFaceProfile(player.portrait);
  // Local images can be safely cropped in canvas; external images retain their original texture.
  const softened=player.portrait.startsWith('/')?makeFaceTexture(texture.image,profile,headshot):null;
  if(softened){texture.dispose();material.map=softened;}
  else{texture.repeat.fromArray(profile?.repeat||[headshot?.9:.46,headshot?.94:.43]);texture.offset.fromArray(profile?.offset||[headshot?.05:.27,headshot?.03:.51]);material.map=texture;}
  material.needsUpdate=true;face.visible=true;if(fallbackFace)fallbackFace.visible=false;
 },undefined,()=>{face.visible=false;});
 return face;
}

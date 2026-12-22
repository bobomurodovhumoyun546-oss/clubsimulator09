// Frame a head-sized region at the selected character's normalized height.
// Distances account for both vertical and horizontal field of view so a narrow
// viewport does not clip the hair or ears.
export function inspectionCameraPreset(height, aspect, fovDegrees, view='front') {
 const h=Number.isFinite(height)&&height>0?height:1.74;
 const ratio=Number.isFinite(aspect)&&aspect>0?aspect:1;
 const fov=Number.isFinite(fovDegrees)&&fovDegrees>0?fovDegrees:34;
 if(view==='full')return {target:[0,h*.62,0],position:[0,h*.78,h*2.13]};
 const halfVertical=h*.14,halfHorizontal=h*.15;
 const tangent=Math.tan(fov*Math.PI/360);
 const distance=Math.max(halfVertical/tangent,halfHorizontal/(tangent*ratio))+h*.12;
 const angle=view==='side'?Math.PI/2:view==='three-quarter'?Math.PI/4:0;
 const target=[0,h*.905,0];
 return {target,position:[Math.sin(angle)*distance,target[1],Math.cos(angle)*distance]};
}

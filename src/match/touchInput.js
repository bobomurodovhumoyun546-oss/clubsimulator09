export function joystickVector(dx,dy,radius=48){
 const distance=Math.hypot(dx,dy);
 if(!Number.isFinite(distance)||!Number.isFinite(radius)||radius<=0||distance<radius*.12)return {x:0,y:0};
 const scale=Math.min(1,distance/radius)/distance;
 return {x:dx*scale,y:dy*scale};
}

// Release gestures are resolved once, so a swipe never also fires the tap.
export function swipeAction(key,dx,dy,defending=false){
 const horizontal=Math.abs(dx)>Math.abs(dy);
 if(Math.max(Math.abs(dx),Math.abs(dy))<24)return key;
 if(key==='sprint')return horizontal?(dx<0?'elastico':'laneChange'):(dy<0?'rainbow':'fakeShot');
 if(!defending&&!horizontal&&(key==='pass'||key==='through'))return dy<0?'long':(key==='pass'?'through':'pass');
 return key;
}

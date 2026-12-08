import {BALL_RADIUS,GOAL_HALF_WIDTH} from './rules.js';

// z is the ball's clearance above its normal resting centre, in metres.
const MAX_STEP=1/240, GRAVITY=9.8, POST_RADIUS=.06, BAR_CENTRE=2.44-BALL_RADIUS;
const frameRadius=BALL_RADIUS+POST_RADIUS;
function collideCircle(ball,axisA,axisB,velocityA,velocityB,centreA,centreB){
 const a=ball[axisA]-centreA,b=ball[axisB]-centreB,d=Math.hypot(a,b);
 if(d>=frameRadius)return false;
 const length=d||1,na=d?a/length:-Math.sign(ball[velocityA]||1),nb=d?b/length:0;
 const speed=ball[velocityA]*na+ball[velocityB]*nb;
 if(speed>=0)return false;
 ball[axisA]=centreA+na*frameRadius;ball[axisB]=centreB+nb*frameRadius;
 ball[velocityA]-=1.65*speed*na;ball[velocityB]-=1.65*speed*nb;
 return true;
}
export function advanceFreeBall(ball,dt,{weather='clear',time=0}={}){
 if(!Number.isFinite(dt)||dt<=0)return {frameHits:0};
 const steps=Math.ceil(dt/MAX_STEP),h=dt/steps;let frameHits=0;
 for(let i=0;i<steps;i++){
  // Existing set pieces use curve as a lateral acceleration. Optional spin
  // adds a perpendicular velocity-dependent force; it is not yet set by shots.
  const spin=Number.isFinite(ball.spin)?ball.spin:0,vx=ball.vx,vy=ball.vy;
  ball.vx+=-vy*spin*.002*h;ball.vy+=((ball.curve||0)+vx*spin*.002+(weather==='wind'?Math.sin((time+i*h)*.5)*.25:0))*h;
  const airborne=ball.z>0||ball.vz>0;
  const drag=airborne?.015:weather==='snow'?.48:weather==='rain'?.39:.42;
  const damping=Math.exp(-drag*h);ball.vx*=damping;ball.vy*=damping;
  ball.x+=ball.vx*h;ball.y+=ball.vy*h;
  if(airborne){ball.vz-=GRAVITY*h;ball.z+=ball.vz*h;if(ball.z<=0){ball.z=0;ball.vz=ball.vz<-.8?-ball.vz*.3:0;}}
  else {ball.z=0;ball.vz=0;}
  for(const x of [0,105]){
   for(const y of [34-GOAL_HALF_WIDTH,34+GOAL_HALF_WIDTH])if(ball.z<=BAR_CENTRE+frameRadius&&collideCircle(ball,'x','y','vx','vy',x,y))frameHits++;
   if(ball.y>=34-GOAL_HALF_WIDTH&&ball.y<=34+GOAL_HALF_WIDTH&&collideCircle(ball,'x','z','vx','vz',x,BAR_CENTRE))frameHits++;
  }
  if(spin)ball.spin*=Math.exp(-.18*h);
 }
 return {frameHits};
}

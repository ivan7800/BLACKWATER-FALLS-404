
import {cameraPosition,blocked,roomBlocked,move} from './world.js';
const clampN=(x,a,b,d)=>Number.isFinite(x)?Math.max(a,Math.min(b,x)):d;
export const CAMERA_DEFAULTS={perspective:'first',fov:90,sensitivity:1,invertY:false,bob:true,minimal:false,lock:true};
export function normalizeCamera(raw){return {perspective:raw?.perspective==='third'?'third':'first',fov:clampN(raw?.fov,70,110,90),sensitivity:clampN(raw?.sensitivity,.25,3,1),invertY:raw?.invertY===true,bob:raw?.bob!==false,minimal:raw?.minimal===true,lock:raw?.lock!==false};}
export const wrapAngle=x=>Math.atan2(Math.sin(x),Math.cos(x));
export const clampPitch=x=>clampN(x,-Math.PI*5/12,Math.PI*5/12,0);
export const viewDirection=(yaw,pitch=0)=>[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];
export function lookDelta(view,p,dx,dy,prefs,driving=false,invertX=false){
 const sx=Number.isFinite(dx)?dx:0,sy=Number.isFinite(dy)?dy:0;
 if(driving)view.orbit=clampN(view.orbit+sx*(invertX?-1:1),-1.6,1.6,0);else p.heading=wrapAngle(p.heading+sx*(invertX?-1:1));
 view.pitch=clampPitch(view.pitch+sy*(prefs.invertY?-1:1));return view;
}
export function cameraFrame(s,t,active,aspect=16/9){
 const p=s.driving?s.car:s.player,c=normalizeCamera(s.camera),v=s.view||{},yaw=p.heading+(s.driving?(v.orbit||0):0),pitch=clampPitch(v.pitch||0);
 const first=active&&c.perspective==='first',dir=viewDirection(yaw,pitch);
 if(!active)return {first:false,eye:[-4,9,48],target:[0,3,-14],fov:Math.PI/3,dir:viewDirection(p.heading),yaw:p.heading};
 if(first){
 const weight=s.locomotion?.weight||0,phase=s.locomotion?.phase||0,bob=c.bob?(s.driving?Math.sin(t*9)*.004*Math.min(1,Math.abs(s.driveSpeed||0)/6):Math.cos(phase*Math.PI*4)*.022*weight):0;
 const eye=[p.x,(s.driving?1.46:1.62)+bob,p.z];return {first,eye,target:eye.map((n,i)=>n+dir[i]*4),fov:2*Math.atan(Math.tan(c.fov*Math.PI/360)/Math.max(.5,aspect)),dir,yaw};
 }
 const eye=cameraPosition({...p,heading:yaw},s.driving,s.interior);return {first,eye,target:[p.x+dir[0]*3,1.5+dir[1]*3,p.z+dir[2]*3],fov:Math.PI/3,dir,yaw};
}
export function lightAmount(center,origin,dir,range=22,focus=0){
 const d=center.map((x,i)=>x-origin[i]),len=Math.hypot(...d),dot=d.reduce((a,x,i)=>a+x*dir[i],0)/Math.max(.001,len),edge=.60+focus*.20;
 const a=Math.max(0,Math.min(1,(dot-edge)/(.95-edge)));
 return Math.max(0,1-len/range)*a*a*(3-2*a);
}
export const newDrive=()=>({speed:0,steer:0,collision:false});
export function driveStep(d,p,throttle,brake,steer,handbrake,dt,fuel){
 dt=clampN(dt,0,.05,0);throttle=clampN(throttle,0,1,0);brake=clampN(brake,0,1,0);steer=clampN(steer,-1,1,0);
 if(fuel<=0)throttle=0;
 const approach=(x,y,n)=>x<y?Math.min(y,x+n):Math.max(y,x-n);
 const target=handbrake?0:brake>.03?(d.speed>.25?0:(fuel>0?-7*brake:0)):16*throttle;
 d.speed=approach(d.speed,target,(handbrake?35:brake>.03?18:throttle>.03?9:5)*dt);
 d.steer=approach(d.steer,steer,dt*5);
 p.heading=wrapAngle(p.heading+d.steer*dt*1.6*Math.min(1,Math.abs(d.speed)/3)*Math.sign(d.speed));
 const x=p.x,z=p.z,dx=Math.sin(p.heading)*d.speed*dt,dz=-Math.cos(p.heading)*d.speed*dt;
 move(p,dx,dz,1.5);const distance=Math.hypot(p.x-x,p.z-z);
 d.collision=Math.hypot(dx,dz)>.02&&distance<Math.hypot(dx,dz)*.35;
 if(d.collision)d.speed=0;
 return distance;
}

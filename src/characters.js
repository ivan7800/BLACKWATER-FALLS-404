
/* Original modular low-poly character art and distance-driven locomotion. */
const cap=(x,a,b)=>Math.max(a,Math.min(b,x));
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const shade=(c,k)=>c.map(x=>cap(x*k,0,1));
const hash=id=>Array.from(id).reduce((a,c)=>(Math.imul(a,31)+c.charCodeAt(0))>>>0,404);
export const archetypes={
 investigator:{coat:[.25,.34,.34],pants:[.19,.23,.25],trim:[.54,.38,.26],hair:[.13,.11,.10],skin:[.69,.51,.39],accessory:'satchel',height:1.82,width:1,coatLength:.45},
 service:{coat:[.49,.24,.20],pants:[.20,.24,.27],trim:[.77,.68,.51],hair:[.31,.19,.12],skin:[.72,.55,.44],accessory:'apron',height:1.69,width:.88,coatLength:.22},
 law:{coat:[.19,.29,.39],pants:[.17,.23,.30],trim:[.78,.65,.34],hair:[.18,.16,.13],skin:[.68,.51,.39],accessory:'badge',height:1.86,width:1.08,coatLength:.28},
 worker:{coat:[.47,.36,.19],pants:[.23,.25,.24],trim:[.66,.47,.25],hair:[.26,.20,.14],skin:[.63,.47,.35],accessory:'beanie',height:1.80,width:1.12,coatLength:.24},
 elder:{coat:[.33,.30,.40],pants:[.25,.25,.29],trim:[.60,.55,.48],hair:[.67,.67,.64],skin:[.69,.55,.46],accessory:'scarf',height:1.62,width:.96,coatLength:.40},
 professional:{coat:[.34,.40,.47],pants:[.25,.28,.32],trim:[.66,.70,.65],hair:[.20,.16,.13],skin:[.66,.50,.40],accessory:'glasses',height:1.73,width:.91,coatLength:.34},
 outdoor:{coat:[.26,.39,.27],pants:[.22,.28,.23],trim:[.57,.51,.31],hair:[.27,.20,.16],skin:[.66,.49,.35],accessory:'hood',height:1.82,width:1.06,coatLength:.30},
 artist:{coat:[.37,.25,.37],pants:[.21,.21,.27],trim:[.65,.42,.29],hair:[.19,.13,.12],skin:[.72,.53,.42],accessory:'scarf',height:1.76,width:.93,coatLength:.38},
 evelyn:{coat:[.56,.66,.59],pants:[.32,.37,.37],trim:[.70,.57,.37],hair:[.32,.20,.14],skin:[.73,.56,.45],accessory:'scarf',height:1.70,width:.86,coatLength:.47}
};
const assignments={mara:'service',sheriff:'law',owen:'worker',lena:'service',eli:'elder',deputy:'law',foreman:'worker',pastor:'elder',iris:'service',walt:'worker',ruth:'service',caleb:'outdoor',june:'professional',nora:'professional',edgar:'outdoor',lynn:'professional',miles:'professional',vera:'worker',clara:'professional',sam:'worker',beth:'artist',arthur:'outdoor',diane:'professional',joseph:'outdoor',olive:'elder',hector:'worker',tess:'artist',victor:'outdoor',agnes:'elder',louis:'worker',peter:'worker',helena:'professional',noel:'artist',faye:'professional',isaac:'outdoor'};
export function characterProfile(id){
 const type=id==='daniel'?'investigator':id==='evelyn'?'evelyn':assignments[id]||'outdoor',p=archetypes[type],seed=hash(id),special=id==='daniel'||id==='evelyn',variation=special?0:((seed%13)-6)/100;
 return {...p,id,type,height:p.height+variation,width:p.width+variation,coat:shade(p.coat,1+variation*2.7),skin:shade(p.skin,1+((seed%7)-3)*.035),hair:shade(p.hair,1+variation),hairStyle:special?(id==='evelyn'?'long':'short'):['short','long','cap'][seed%3]};
}
// Local character front is -Z; positive world heading points toward +X.
export function characterLocal(x,z,heading,a,b,c,k=1,w=1){return [x+(a*w*Math.cos(heading)-c*Math.sin(heading))*k,b*k,z+(a*w*Math.sin(heading)+c*Math.cos(heading))*k];}
export const newMotion=(heading=0)=>({speed:0,turn:0,heading,phase:0,weight:0,mode:'idle',vx:0,vz:0});
export function motionInput(m,p,forward,side,turn,dt,{indoors=false,run=false}={}){
 const max=indoors?4.5:run?8.2:5.7,mag=Math.max(1,Math.hypot(forward,side)),f=cap(forward,-1,1)/mag,s=cap(side,-1,1)/mag;
 m.turn+=(cap(turn,-1,1)*2.1-m.turn)*(1-Math.exp(-dt*18));
 p.heading=wrap(p.heading+m.turn*dt);
 const targetX=(Math.sin(p.heading)*f+Math.cos(p.heading)*s)*max*(f<0?.72:1),targetZ=(-Math.cos(p.heading)*f+Math.sin(p.heading)*s)*max*(f<0?.72:1);
 const alpha=1-Math.exp(-dt*(Math.hypot(f,s)>.01?15:24));
 m.vx+=(targetX-m.vx)*alpha;m.vz+=(targetZ-m.vz)*alpha;
 if(Math.abs(m.vx)<.025)m.vx=0;if(Math.abs(m.vz)<.025)m.vz=0;
 return {dx:m.vx*dt,dz:m.vz*dt};
}
export function motionAdvance(m,p,dx,dz,dt,run=false){
 const distance=Math.hypot(dx,dz),speed=distance/Math.max(.0001,dt);
 m.speed=speed;m.weight+=(Math.min(1,speed/1.1)-m.weight)*(1-Math.exp(-dt*14));
 if(speed>.05){m.heading=Math.atan2(dx,-dz);m.phase=(m.phase+distance/(run?2.45:1.9))%1;}else if(Math.abs(m.turn)>.12){m.heading=wrap(m.heading+wrap(p.heading-m.heading)*(1-Math.exp(-dt*13)));}
 m.mode=speed>.12?(run&&speed>5.9?'run':'walk'):Math.abs(m.turn)>.12?'turn':'idle';
 return m;
}
export function gaitPose(phase,weight=1,stride=1.9){
 const legs=[0,.5].map(off=>{const q=((phase+off)%1+1)%1,stance=q<.60,u=stance?q/.60:(q-.60)/.40;
 const z=(stance?(-.5+u):(.5-Math.min(1,u)*1))*stride*.60*weight;
 const y=stance?0:Math.sin(u*Math.PI)*.17*weight;
 return {z,y,stance};});
 return {legs,bob:(1-Math.cos(phase*Math.PI*4))*.018*weight,sway:Math.sin(phase*Math.PI*2)*.025*weight};
}
function segment(m,a,b,r1,r2,c,mat=1,n=6){
 const d=b.map((x,i)=>x-a[i]),len=Math.hypot(...d);if(len<.00001)return;
 const u=d.map(x=>x/len),v0=Math.abs(u[1])>.9?[1,0,0]:[0,1,0],cross=(x,y)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],v=cross(u,v0),l=Math.hypot(...v),v1=v.map(x=>x/l),v2=cross(u,v1);
 const point=(p,r,i)=>p.map((x,j)=>x+r*(v1[j]*Math.cos(i*2*Math.PI/n)+v2[j]*Math.sin(i*2*Math.PI/n)));
 for(let i=0;i<n;i++){const A=point(a,r1,i),B=point(a,r1,i+1),C=point(b,r2,i+1),D=point(b,r2,i);m.quad(A,B,C,D,c,mat);m.tri(a,B,A,c,mat);m.tri(b,D,C,c,mat);}
}
function ellipsoid(m,center,rx,ry,rz,c,mat=1,n=8){
 const point=(i,j)=>{const a=-Math.PI/2+i*Math.PI/4,b=j*Math.PI*2/n;return [center[0]+rx*Math.cos(a)*Math.cos(b),center[1]+ry*Math.sin(a),center[2]+rz*Math.cos(a)*Math.sin(b)];};
 for(let i=0;i<4;i++)for(let j=0;j<n;j++)m.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),c,mat);
}
export function drawCharacter(m,x,z,heading,profile,pose={},t=0,detail=true){
 const p=profile,k=p.height/1.8,w=p.width,weight=cap(pose.weight||0,0,1),phase=pose.phase||0,run=pose.mode==='run',g=gaitPose(phase,weight,run?2.45:1.9),fear=cap((50-(pose.sanity??100))/50,0,1),breath=Math.sin(t*1.65+hash(p.id)%7)*.006*(1-weight),bob=g.bob+breath;
 const local=(a,b,c)=>characterLocal(x,z,heading,a,b,c,k,w);
 const box=(a,b,c,W,H,D,color,mat=1)=>{const q=local(a,b,c);m.box(q[0],q[1],q[2],W*w*k,H*k,D*k,color,mat,-heading);};
 const limb=(a,b,r1,r2,c)=>segment(m,local(...a),local(...b),r1*k*w,r2*k*w,c);
 const activity=pose.activity||'idle',gesture=Math.sin(t*2.15+hash(p.id)%9),rest=activity==='rest',uneasy=activity==='uneasy',pelvis=.91+bob,shoulder=1.43+bob-(rest?.025:0),lean=weight*(run?.105:.045)+fear*.035+(uneasy?.045:0),headZ=-lean;
 box(0,.009,0,.68,.008,.48,[.27,.30,.31],3);
 limb([g.sway,pelvis,.015],[g.sway,shoulder,-lean],.225,.285,p.coat);
 limb([0,shoulder-.035,-lean],[0,1.56+bob,headZ],.145,.105,p.trim);
 // Split lower coat to preserve readable leg motion.
 for(const side of [-1,1]){
 const leg=g.legs[side===-1?0:1],hip=[side*.132,pelvis,0],foot=[side*.15,.105+leg.y,leg.z],knee=[side*.15,.49+leg.y*.4,leg.z*.45-.055-Math.max(0,leg.y)*.45];
 limb(hip,knee,.119,.091,p.pants);limb(knee,foot,.092,.073,shade(p.pants,.83));box(side*.15,leg.y+.025,leg.z-.055,.20,.16,.32,[.095,.12,.13],1);
 const hem=pelvis-p.coatLength*.55;limb([side*.112,pelvis+.10,0],[side*.15,hem,leg.z*.15],.145,.15,shade(p.coat,.91));
 const swing=-leg.z*.40,working=['paper','tools','service'].includes(activity)&&weight<.05,speaking=activity==='talk'&&side===1&&weight<.05,arm=[side*.30,shoulder,-lean],elbow=working?[side*.30,1.16+bob,-.14]:speaking?[.36,1.23+bob,-.14]:[side*.35,1.13+bob,swing*.65-lean],hand=working?[side*.17,1.15+bob+gesture*.025,-.36]:speaking?[.39,1.28+bob+gesture*.12,-.32+gesture*.05]:uneasy&&side===1?[.15,1.35+bob,-.26]:[side*.36,.90+bob,swing-.035];
 limb(arm,elbow,.106,.085,p.coat);limb(elbow,hand,.084,.063,shade(p.coat,.89));limb(hand,[hand[0],hand[1]-.08,hand[2]],.063,.055,shade(p.trim,.66));
 }
 if(activity==='paper'&&weight<.05)box(0,1.12+bob,-.35,.35,.035,.23,[.77,.72,.57],1);
 if(activity==='tools'&&weight<.05)box(.13,1.15+bob,-.35,.07,.07,.29,[.45,.49,.50],6);
 ellipsoid(m,local(0,1.66+bob,headZ),.135*w*k,.176*k,.132*k,p.skin,1,detail?8:6);
 ellipsoid(m,local(0,1.735+bob,headZ+.022),.143*w*k,.12*k,.141*k,p.hair,1,detail?8:6);
 if(p.hairStyle==='long')box(0,1.44+bob,headZ+.085,.245,.31,.14,p.hair);
 if(detail){
 for(const i of [-1,1]){box(i*.052,1.665+bob,headZ-.128,.037,.023,.016,[.11,.12,.13],0);box(i*.135,1.60+bob,headZ,.036,.067,.042,p.skin);}
 box(0,1.60+bob,headZ-.14,.035,.055,.046,shade(p.skin,.93));box(0,1.55+bob,headZ-.124,.055,.014,.013,shade(p.skin,.55),0);
 box(0,pelvis+.035,-.223,.022,.47,.018,p.trim,6);for(const i of [-1,1])box(i*.145,pelvis+.06,-.21,.13,.13,.03,shade(p.coat,.65));
 }
 if(p.accessory==='satchel'){box(.25,pelvis-.12,.10,.26,.30,.19,[.36,.25,.16]);box(-.12,pelvis+.05,-.225,.045,.36,.035,[.43,.30,.19]);}
 if(p.accessory==='apron'){box(0,pelvis-.15,-.225,.38,.42,.035,p.trim);}
 if(p.accessory==='badge'){box(-.12,1.27+bob,-.25,.075,.09,.024,p.trim,4);box(0,1.78+bob,headZ,.33,.09,.31,p.coat);box(0,1.76+bob,headZ-.13,.31,.035,.16,p.coat);}
 if(p.accessory==='beanie'||p.hairStyle==='cap'){ellipsoid(m,local(0,1.76+bob,headZ),.15*w*k,.095*k,.145*k,p.trim,1,6);}
 if(p.accessory==='scarf'){box(0,1.45+bob,-lean,.34,.115,.32,p.trim);box(.10,1.16+bob,-.24,.105,.30,.045,p.trim);}
 if(p.accessory==='glasses'&&detail){for(const i of [-1,1])box(i*.055,1.65+bob,headZ-.141,.10,.057,.022,[.24,.30,.31],5);}
 if(p.accessory==='hood'){ellipsoid(m,local(0,1.65+bob,headZ+.06),.16*w*k,.20*k,.13*k,p.coat,1,6);}
}

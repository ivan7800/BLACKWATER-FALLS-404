import {phenomenonFrame,visibleIncident} from './phenomena.js';
import {interiorPlan,roomLightAt} from './interiors.js';
import {cameraFrame,lightAmount,viewDirection} from './camera.js';
import {characterProfile,drawCharacter} from './characters.js';
import {places,entry,npcs,npcPosition,blocked,residentPresence,indoorResidents,availableClues,chapterFiles,activeAnomalies,roomLayouts,roomEvidence,cameraPosition} from './world.js';
const rnd=(seed)=>{let x=seed|0;return()=>{x=(Math.imul(x,1664525)+1013904223)|0;return (x>>>0)/4294967296;}};
const mix=(c,f)=>c.map(x=>Math.max(0,Math.min(1,x*f)));
class Mesh{constructor(){this.v=[];} tri(a,b,c,col,mat=0){const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];const l=Math.hypot(...n)||1;n=n.map(x=>x/l);for(const p of [a,b,c])this.v.push(...p,...n,...col,mat);} quad(a,b,c,d,col,mat=0){this.tri(a,b,c,col,mat);this.tri(a,c,d,col,mat);} box(x,y,z,w,h,d,c,mat=0,rot=0){const q=(a,b,e)=>[x+a*Math.cos(rot)+e*Math.sin(rot),y+b,z-a*Math.sin(rot)+e*Math.cos(rot)];const a=q(-w/2,0,-d/2),b=q(w/2,0,-d/2),cc=q(w/2,0,d/2),dd=q(-w/2,0,d/2),e=q(-w/2,h,-d/2),f=q(w/2,h,-d/2),g=q(w/2,h,d/2),hh=q(-w/2,h,d/2);this.quad(a,e,f,b,c,mat);this.quad(b,f,g,cc,c,mat);this.quad(cc,g,hh,dd,c,mat);this.quad(dd,hh,e,a,c,mat);this.quad(e,hh,g,f,mix(c,1.12),mat);this.quad(a,b,cc,dd,c,mat);} roof(x,y,z,w,d,h,c){const a=[x-w/2,y,z-d/2],b=[x+w/2,y,z-d/2],cc=[x+w/2,y,z+d/2],dd=[x-w/2,y,z+d/2],e=[x-w/2,y+h,z],f=[x+w/2,y+h,z];this.quad(a,e,f,b,c,2);this.quad(dd,cc,f,e,mix(c,.86),2);this.tri(a,dd,e,mix(c,.75),1);this.tri(b,f,cc,mix(c,.75),1);} cone(x,y,z,r,h,c,mat=0,n=7){for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;this.tri([x+r*Math.cos(a),y,z+r*Math.sin(a)],[x,y+h,z],[x+r*Math.cos(b),y,z+r*Math.sin(b)],c,mat);}}}
function road(m,x,z,w,d){m.box(x,.018,z,w,.03,d,[.14,.18,.20],3);if(w>d){for(let i=x-w/2+3;i<x+w/2-2;i+=8)m.box(i,.052,z,3,.008,.13,[.57,.52,.33],0);}else{for(let i=z-d/2+3;i<z+d/2-2;i+=8)m.box(x,.052,i,.13,.008,3,[.57,.52,.33],0);}}
function tree(m,x,z,h,r){m.box(x,0,z,h*.09,h*.82,h*.09,[.19,.15,.13],1);for(let i=0;i<3;i++){let y=h*(.20+i*.23),rr=h*(.29-i*.055);m.cone(x,y,z,rr,h*.45,[.095,.20,.18],1,7);m.cone(x,y+h*.09,z,rr*.83,h*.37,[.57,.68,.68],2,7);}}
const LETTERS={0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],6:[14,16,16,30,17,17,14],8:[14,17,17,14,17,17,14],P:[30,17,17,30,16,16,16],J:[7,2,2,2,18,18,12],A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],M:[17,27,21,21,17,17,17],N:[17,25,21,19,17,17,17],O:[14,17,17,17,17,17,14],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],9:[14,17,17,15,1,1,14],7:[31,1,2,4,8,8,8]};
function sign(m,text,x,y,z){const u=Math.min(.09,7.2/(text.length*6)),start=x-text.length*6*u/2;for(let i=0;i<text.length;i++){let rows=LETTERS[text[i]];if(!rows)continue;for(let j=0;j<7;j++)for(let k=0;k<5;k++)if(rows[j]&(1<<(4-k))){let a=start+(i*6+k)*u,b=y+(6-j)*u;m.quad([a,b,z],[a+u*.88,b,z],[a+u*.88,b+u*.88,z],[a,b+u*.88,z],[.94,.76,.44],4);}}}

const architecture={
 motel:{trim:[.54,.22,.16],type:'motel',floor:[.29,.19,.16]},
 diner:{trim:[.25,.55,.49],type:'diner',floor:[.43,.44,.40]},
 sheriff:{trim:[.25,.32,.38],type:'civic',floor:[.33,.37,.38]},
 station:{trim:[.63,.37,.18],type:'station',floor:[.36,.34,.29]},
 church:{trim:[.50,.41,.30],type:'church',floor:[.28,.19,.13]},
 mill:{trim:[.29,.23,.18],type:'industrial',floor:[.30,.30,.27]},
 radio:{trim:[.27,.41,.44],type:'industrial',floor:[.26,.32,.33]},
 cabin:{trim:[.39,.27,.15],type:'cabin',floor:[.29,.20,.14]},
 observatory:{trim:[.37,.47,.51],type:'observatory',floor:[.38,.41,.43]},
 store:{trim:[.43,.27,.18],type:'shop',floor:[.35,.27,.19]},
 house1:{trim:[.43,.36,.25],type:'house',floor:[.35,.26,.18]},
 house2:{trim:[.25,.40,.45],type:'house',floor:[.32,.30,.28]}
};
function dome(m,x,y,z,r,h,c){
 const rings=4,segments=12;
 const point=(k,l)=>{const a=k*Math.PI/(2*rings),b=l*2*Math.PI/segments;return [x+r*Math.cos(a)*Math.cos(b),y+h*Math.sin(a),z+r*Math.cos(a)*Math.sin(b)];};
 for(let j=0;j<rings;j++)for(let i=0;i<segments;i++)m.quad(point(j,i),point(j+1,i),point(j+1,i+1),point(j,i+1),mix(c,.86+j*.07),6);
}
function facadeArt(m,p,front){
 const {x,z,w,d,h}=p,a=architecture[p.id],c=a.trim;
 m.box(x,h-.16,front+.10,w,.24,.14,c,6);m.box(x,.45,front+.08,w,.17,.10,c,6);
 if(a.type==='motel'){for(let i of [-1,1]){m.box(x+i*(w*.32),.15,front+.18,1.3,2.4,.15,c,1);m.box(x+i*(w*.32),2.18,front+.28,.5,.16,.12,[.96,.73,.36],4);}m.box(x,3.8,front+.40,w-.6,.20,.75,c,6);}
 if(a.type==='diner'){m.box(x,3.25,front+.34,w+.15,.25,.68,c,6);m.box(x,3.5,front+.39,w,.065,.09,[.97,.70,.40],4);for(let i=-w/2+1;i<w/2;i+=1.3)m.box(x+i,.65,front+.12,.035,.68,.045,[.77,.76,.66],6);}
 if(a.type==='station'){m.box(x,h-.45,front+.38,w,.35,.7,c,6);m.box(x,h-.15,front+.4,w,.08,.08,[.96,.77,.45],4);}
 if(a.type==='civic'){for(let i of [-1,1])m.box(x+i*1.65,.35,front+.22,.31,3.5,.34,[.61,.63,.59],6);}
 if(a.type==='industrial'){for(let i=-w/2+1;i<w/2;i+=2.5)m.box(x+i,3.8,front+.13,.16,h-4,.18,c,6);m.box(x+w*.33,h,z+d*.1,.6,3,.6,[.24,.26,.27],6);}
 if(a.type==='church'){m.box(x,3.7,front+.16,2.2,3.3,.14,[.18,.27,.32],6);for(let i of [-1,1])m.box(x+i*.55,4,front+.27,.11,2.6,.035,[.82,.58,.35],4);}
 if(['cabin','house'].includes(a.type)){m.box(x+w*.28,h,z-d*.22,.8,2.5,.9,[.38,.31,.26],6);m.box(x+w*.28,h+2.42,z-d*.22,1.0,.13,1.08,[.65,.71,.72],2);}
 if(a.type==='shop'){for(let i=-w/2+.5;i<w/2;i+=1.0)m.box(x+i,3.18,front+.42,.94,.18,.64,Math.floor(i+w/2)%2?c:[.60,.55,.44],6);}
 if(a.type==='observatory'){m.box(x,h,z,w*.63,.65,d*.75,c,6);dome(m,x,h+.65,z,Math.min(w,d)*.38,4.2,[.57,.65,.68]);m.box(x,h+2.1,z+.02,1.0,2.5,.18,[.23,.32,.37],6);}
}
function roomArt(m,id){
 const a=architecture[id],c=a.trim;
 for(let z of [-8.82,8.82])m.box(0,1.13,z,13.4,.11,.08,c,6);
 for(let x of [-6.83,6.83]){if(Math.sign(x)===interiorPlan(id).side)m.box(x,1.13,-2.7,.08,.11,12.5,c,6);else m.box(x,1.13,0,.08,.11,17.4,c,6);}
 if(['diner','station','sheriff','observatory'].includes(id)){
 for(let x=-6;x<7;x+=1.2)for(let z=-8;z<9;z+=1.2)if((Math.round(x/1.2)+Math.round(z/1.2))%2===0)m.box(x,.007,z,1.17,.01,1.17,mix(a.floor,.65),6);
 }else{m.box(0,.015,0,2.25,.012,8.5,mix(c,.63),1);m.box(0,.029,0,1.92,.008,8.15,mix(c,1.05),1);}
 for(const [x,z,w,d,type] of roomLayouts[id]){
 if(type==='bed'){m.box(x,.95,z+d*.12,w*.90,.045,d*.47,c,1);}
 if(type==='desk'||type==='counter'){m.box(x-.28,1.24,z-.12,.33,.32,.32,[.22,.30,.31],6);m.box(x-.28,1.47,z-.12,.54,.11,.43,[.88,.68,.39],4);m.box(x+.54,1.2,z,.36,.06,.24,[.72,.69,.57],1);}
 if(type==='booth'){m.box(x,1.0,z-d*.38,w,.55,.28,c,1);}
 if(type==='machine'){m.box(x,1.49,z+.05,w*.75,.13,d*.70,[.12,.21,.23],6);m.box(x,1.64,z+.1,w*.54,.06,d*.3,[.22,.54,.46],4);}
 }
 for(let i=0;i<3;i++){m.box(-6.75,2.1,-3+i*2.7,.09,.78,.62,c,6);m.box(-6.69,2.18,-3+i*2.7,.03,.60,.46,[.57,.53,.42],1);}
}
function beamFactor(center,p,fx,fz,driving){
 const dx=center[0]-p.x,dz=center[2]-p.z,len=Math.hypot(dx,dz),range=driving?38:22,angle=(dx*fx+dz*fz)/Math.max(.001,len);
 return Math.max(0,1-len/range)*Math.max(0,Math.min(1,(angle-.62)/.30));
}
export function visualAudit(){
 const world=makeWorld(),rooms=places.map(p=>({id:p.id,mesh:makeRoom(p.id)})),valid=m=>m.v.length>0&&m.v.length%30===0&&m.v.every(Number.isFinite);
 return {worldTriangles:world.v.length/30,valid:valid(world)&&rooms.every(r=>valid(r.mesh)),rooms:rooms.map(r=>({id:r.id,triangles:r.mesh.v.length/30})),profiles:Object.keys(architecture),beam:[beamFactor([0,0,-8],{x:0,z:0},0,-1,false),beamFactor([0,0,8],{x:0,z:0},0,-1,false)]};
}

function building(m,p){const {x,z,w,d,h,color}=p; m.box(x,0,z,w,h,d,color,1);m.box(x,0,z,w+.15,.35,d+.15,[.25,.27,.27],3);if(['diner','station','observatory','radio','sheriff'].includes(p.id)){m.box(x,h,z,w+.6,.3,d+.6,[.52,.62,.65],2);m.box(x,h+.3,z,w-.3,.14,d-.3,[.70,.77,.77],2);}else m.roof(x,h,z,w+1,d+1,Math.min(p.id==='church'?6:3,d*.28),[.67,.75,.75]);const front=z+d/2+.055;for(let i=-w/2+2;i<w/2-1;i+=3.8){if(Math.abs(i)<1.9)continue;m.box(x+i,1.7,front,2.1,1.9,.13,[.13,.14,.15],0);m.box(x+i,1.85,front+.075,1.8,1.6,.035,p.id==='mill'?[.12,.17,.19]:[.86,.57,.29],4);m.box(x+i,1.85,front+.11,.12,1.6,.06,[.23,.20,.17]);m.box(x+i,2.58,front+.11,1.8,.10,.06,[.23,.20,.17]);m.box(x+i,1.58,front+.16,2.3,.14,.44,[.61,.68,.68],2);m.box(x+i,3.62,front+.13,2.3,.12,.33,[.24,.22,.20],1);}m.box(x,.15,front,1.8,2.7,.15,[.12,.19,.22],1);m.box(x+.55,1.35,front+.12,.12,.12,.08,[.87,.69,.32],4);m.box(x,.02,front+.7,3,.2,1.9,[.38,.43,.43],3);m.box(x,2.86,front+.56,3.2,.16,1.25,[.24,.29,.30],1);m.box(x,3.02,front+.56,3.25,.12,1.28,[.72,.78,.77],2);for(let side of [-1,1]){m.box(x+side*1.1,.24,front+.1,.12,2.7,.12,[.45,.37,.27],1);m.box(x+side*(w/2-.16),0,front+.08,.28,h,.22,mix(color,.75),1);}for(let j=-w/2+.6;j<w/2-.4;j+=1.2)m.box(x+j,h-.12,front+.18,.13,.09,.19,[.76,.81,.80],2);m.box(x,h-.9,front+.13,Math.min(w-1,8),.9,.2,[.13,.19,.21],0);sign(m,p.label,x,h-.79,front+.25);for(let side of [-1,1])for(let q=-d/2+2;q<d/2-1;q+=3.8){m.box(x+side*(w/2+.065),1.85,z+q,.13,1.7,1.65,[.14,.18,.20],0);m.box(x+side*(w/2+.145),2.02,z+q,.045,1.35,1.35,p.id==='mill'?[.15,.20,.22]:[.67,.43,.24],4);}for(let i=0;i<Math.floor(w/2);i++){m.box(x-w/2+.35+i*2,0,front+.05,.10,h,.08,mix(color,.75),1);}facadeArt(m,p,front);if(p.id==='radio'){m.box(x+9,h,z, .35,27,.35,[.4,.42,.42]);for(let y=h+2;y<h+27;y+=4){m.box(x+9,y,z,4,.15,.15,[.36,.40,.41]);m.box(x+9,y,z,.15,.15,4,[.36,.40,.41]);}m.box(x+9,h+27,z,.5,.5,.5,[1,.12,.09],4);}if(p.id==='church'){m.box(x,h,z-6,5,7,5,color,1);m.cone(x,h+7,z-6,4,6,[.54,.63,.64],2,4);m.box(x,h+13,z-6,.18,2,.18,[.27,.31,.32]);m.box(x,h+14,z-6,1.4,.18,.18,[.27,.31,.32]);}}
function makeWorld(){let m=new Mesh(),r=rnd(404);m.box(0,-.3,0,320,.29,320,[.68,.76,.76],2);road(m,0,0,302,9);road(m,0,0,9,302);road(m,83,70,7,140);road(m,40,70,86,7);road(m,-100,-50,7,100);road(m,-50,-100,100,7);for(const p of places)building(m,p);m.box(112,.025,100,45,.03,45,[.23,.38,.43],5);for(let j=0;j<620;j++){let x=r()*306-153,z=r()*306-153;if(Math.abs(x)<8||Math.abs(z)<8||Math.abs(x-83)<6&&z>0||Math.abs(z-70)<6&&x>0||Math.abs(x+100)<6&&z<0||Math.abs(z+100)<6&&x<0||places.some(p=>Math.abs(x-p.x)<p.w/2+6&&Math.abs(z-p.z)<p.d/2+6)||Math.hypot(x-112,z-100)<32||Math.abs(x)<58&&Math.abs(z)<32)continue;tree(m,x,z,4+r()*8,r);}for(let i=0;i<90;i++){let x=r()*290-145,z=(r()>.5?1:-1)*(5.5+r()*1.7);if(!places.some(p=>Math.abs(x-p.x)<p.w/2+2&&Math.abs(z-p.z)<p.d/2+2))m.box(x,.02,z,1.2+r()*2,.10+r()*.13,.5+r()*.7,[.67,.75,.75],2);}for(let i=0;i<48;i++){let a=i*Math.PI*2/48,rad=183+r()*55,x=Math.cos(a)*rad,z=Math.sin(a)*rad; m.cone(x,-2,z,32+r()*45,30+r()*65,[.28,.39,.45],2,5);m.cone(x,21,z,22+r()*12,24+r()*42,[.61,.71,.75],2,5);}for(let i=-130;i<=130;i+=22){for(const [x,z] of [[i,5],[5,i]]){if(Math.abs(i)<12)continue;m.box(x,0,z,.23,5.3,.23,[.16,.22,.24]);m.box(x,5.1,z,.8,.18,.65,[.98,.70,.34],4);m.box(x,5.3,z,1.05,.14,.85,[.17,.23,.26]);}}for(let x of [-34,-30,-26]){m.box(x,0,-10,.9,1.65,.65,[.55,.24,.18],1);m.box(x,1.2,-9.6,.55,.3,.06,[.70,.80,.77],4);}return m;}


function annexArt(m,id){
 const p=interiorPlan(id),{cx,cz,annex:a,side}=p,base=architecture[id].floor,wood=[.32,.23,.17],metal=[.22,.28,.30],ink=p.tint;
 m.box(cx,-.18,cz,p.width,.18,p.depth,base,p.material);
 // Actual floor, wall and ceiling share the collision plan.
 for(let z=a.minZ+.5;z<a.maxZ-.2;z+=.75)m.box(cx,.004,z,p.width-.22,.012,.025,mix(base,.55),0);
 m.box(cx,4.2,cz,p.width,.12,p.depth,[.34,.34,.31],6);
 m.box(cx,3.98,cz,1.2,.12,.65,[.25,.25,.23],6);
 m.box(side*7,3.0,5.5,.24,1.2,3.7,wood,1);
 for(const z of p.door)m.box(side*7,0,z,.24,3.0,.13,wood,1);
 m.box(side*(7+.40),1.25,6.7,.11,.21,.18,[.78,.74,.62],6);
 m.box(side*(7+.47),1.31,6.7,.05,.08,.08,[.21,.23,.21],0);
 for(const [x,z,w,d,kind] of p.props){
  if(kind==='bed'){m.box(x,0,z,w,.55,d,wood,1);m.box(x,.55,z,w*.94,.22,d*.94,[.68,.64,.54],1);m.box(x-w*.32,.77,z,.48,.12,d*.65,[.84,.80,.69],1);m.box(x+w*.16,.78,z,w*.55,.08,d*.9,[.38,.29,.26],1);}
  else if(kind==='stove'){m.box(x,0,z,w,1.04,d,metal,6);for(let i=-1;i<=1;i++)m.box(x+i*.65,1.04,z,.52,.06,.52,[.11,.12,.13],6);m.box(x,.30,z+d/2+.01,w*.76,.43,.04,[.11,.14,.15],5);for(let i=0;i<4;i++)m.box(x-w*.32+i*.22,.90,z+d/2+.03,.09,.09,.06,[.75,.65,.47],6);}
  else if(kind==='files'||kind==='stock'||kind==='wardrobe'||kind==='cabinet'){const h=kind==='cabinet'?1.5:2.55;m.box(x,0,z,w,h,d,mix(wood,.9),1);for(let y=.30;y<h-.1;y+=.52){m.box(x,y,z+d/2+.015,w*.86,.40,.04,kind==='files'?metal:mix(wood,1.3),6);for(let j=0;j<3;j++)m.box(x-w*.27+j*w*.27,y+.15,z+d/2+.055,.20,.075,.05,ink,6);}}
  else if(kind==='scope'){m.box(x,0,z,w*.8,.30,d*.8,metal,6);m.box(x,.30,z,.46,1.50,.46,metal,6);m.box(x,1.50,z,w*.90,.64,.61,[.57,.62,.65],6);m.box(x+w*.37,1.58,z,.22,.46,.54,[.09,.16,.22],5);m.box(x-w*.36,1.57,z,.21,.47,.56,[.16,.19,.20],6);}
  else if(kind==='console'){m.box(x,0,z,w,1.0,d,metal,6);m.box(x,1.0,z,w,.42,d*.72,[.10,.17,.19],6);for(let i=0;i<8;i++){const a=x-w*.40+i*w*.11;m.box(a,1.44,z,.10,.045,.30,[.35,.43,.41],6);m.box(a,1.49,z+.1,.11,.055,.07,i%3===0?ink:[.65,.36,.19],4);}m.box(x,1.42,z-.40,w*.72,.35,.12,[.08,.12,.14],5);}
  else if(kind==='saw'||kind==='tools'){m.box(x,0,z,w,.9,d,metal,6);m.box(x,.90,z,w,.15,d,mix(wood,1.1),1);for(let i=0;i<6;i++)m.box(x-w*.38+i*w*.14,1.05,z,.08,.08,.47,[.57,.59,.55],6);if(kind==='saw'){m.box(x,1.03,z,.11,.52,.68,[.68,.69,.65],6);}}
  else if(kind==='altar'){m.box(x,0,z,w,.96,d,wood,1);m.box(x,.96,z,w,.10,d,[.60,.53,.42],1);m.box(x,1.06,z,.46,.06,.36,[.22,.16,.12],1);for(let j of [-1,1]){m.box(x+j*w*.35,1.06,z,.10,.32,.10,[.78,.73,.60],6);m.box(x+j*w*.35,1.38,z,.08,.12,.08,[.95,.68,.26],4);}}
  else if(kind==='safe'||kind==='chest'){m.box(x,0,z,w,.85,d,kind==='safe'?metal:wood,6);m.box(x,.17,z+d/2+.03,w*.82,.56,.06,mix(metal,.8),6);m.box(x,.40,z+d/2+.10,.14,.14,.11,ink,6);}
 }
 // Wall-mounted original evidence graphics, entirely inside wall thickness.
 const bx=cx,bz=a.minZ+.14;
 m.box(bx,1.95,bz,2.5,1.45,.07,wood,1);m.box(bx,2.05,bz+.045,2.28,1.25,.025,mix(ink,.55),1);
 for(let i=0;i<6;i++){m.box(bx-.90+i*.36,2.15+(i%2)*.13,bz+.065,.26,.54,.017,mix(ink,.8+(i%3)*.10),6);}
 m.box(cx,3.45,a.minZ+.13,Math.min(p.width-.3,6.8),.64,.08,[.13,.19,.21],6);sign(m,p.sign,cx,3.50,a.minZ+.19);
}

function makeRoom(id){
 const m=new Mesh(),p=places.find(q=>q.id===id),plan=interiorPlan(id),wood=[.32,.23,.17],wall=mix(p.color,1.35);
 m.box(0,-.18,0,14,.18,18,architecture[id].floor,1);
 for(let x=-6.7;x<7;x+=.55)m.box(x,.005,0,.025,.012,17.8,[.12,.10,.08]);
 for(const q of plan.walls){m.box(q.x,0,q.z,q.w,4.2,q.d,wall,plan.material);m.box(q.x,.08,q.z,q.w+.03,.20,q.d+.03,wood,1);}
 m.box(0,4.2,0,14,.12,18,[.36,.34,.30],6);
 m.box(0,0,8.85,1.8,2.8,.12,[.16,.22,.24],1);
 m.box(.63,1.35,8.76,.12,.12,.1,[.86,.68,.37],4);
 for(const z of (plan.side===-1?[-5,1]:[-5,1,6])){m.box(-6.86,1.7,z,.10,1.55,2.2,[.10,.14,.16]);m.box(-6.79,1.84,z,.06,1.25,1.9,[.30,.43,.48],4);m.box(-6.72,2.36,z,.08,.08,1.9,wood);}
 for(const [x,z,w,d,type] of roomLayouts[id]){
 const c=type==='machine'?[.24,.32,.34]:type==='booth'?[.48,.20,.16]:wood;
 const h=type==='shelf'?2.8:type==='bed'?.65:type==='chair'?.5:type==='machine'?1.5:1.05;
 m.box(x,0,z,w,h,d,c,1);
 if(type==='bed'){m.box(x,h,z,w*.94,.25,d*.96,[.48,.52,.52],1);m.box(x,h+.25,z-d*.32,w*.7,.19,d*.21,[.72,.72,.65],1);}
 if(type==='desk'||type==='counter'){m.box(x,h,z,w+.14,.12,d+.12,mix(c,1.25),1);m.box(x+.3,h+.12,z,.48,.12,.36,[.21,.24,.22],1);}
 if(type==='shelf'){for(let y=.4;y<h;y+=.55){m.box(x,y,z,w+.05,.08,d+.05,wood);for(let j=0;j<4;j++)m.box(x-w*.35+j*w*.22,y+.09,z,.2,.29,.45,[.32+j*.055,.28,.19],1);}}
 if(type==='machine'){for(let i=0;i<5;i++)m.box(x-w*.35+i*w*.17,.95,z+d/2+.025,.1,.1,.06,[.8,.32+i*.08,.14],4);}
 }
 m.box(0,0,-6.8,2.6,.9,1.1,wood,1);m.box(0,.9,-6.8,2.8,.12,1.3,[.45,.32,.21],1);
 m.box(0,1.02,-6.8,.65,.065,.44,[.85,.78,.62],4);
 for(const z of [-5,3]){m.box(0,3.8,z,1.2,.16,.55,[.25,.25,.23],6);}roomArt(m,id);annexArt(m,id);
 return m;
}
function interiorMesh(s,t,walking,first=false){let m=new Mesh(),p=s.player;const plan=interiorPlan(s.interior),lit=s.roomLit!==false;for(const [x,y,z] of [[0,3.74,-5],[0,3.74,3],[plan.cx,3.92,plan.cz]]){m.box(x,y,z,.97,.055,.42,lit?plan.tint:[.12,.13,.14],lit?4:6);}if(s.guided)m.cone(plan.exhibit.x,.02,plan.exhibit.z,.16,.48,plan.tint,4);if(!first)person(m,p.x,p.z,1.8,[.34,.40,.39],walking,t,p.heading,'daniel',s.locomotion,s.sanity);for(const {n,pose} of indoorResidents(s.interior,s.minute,s.day)){const d=Math.hypot(pose.x-p.x,pose.z-p.z);if(d>.65)person(m,pose.x,pose.z,1.8,n.color,false,t,pose.heading,n.id,{heading:pose.heading,activity:pose.activity},100,d<14);}m.cone(roomEvidence.x,1.65+Math.sin(t*3)*.10,roomEvidence.z,.18,.35,[1,.65,.23],4,4);return m;}

const matmul=(a,b)=>{let o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)o[i*4+j]+=a[k*4+j]*b[i*4+k];return o;};
function perspective(fov,aspect,n,f){let s=1/Math.tan(fov/2);return new Float32Array([s/aspect,0,0,0,0,s,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);}
const unit=a=>{let l=Math.hypot(...a)||1;return a.map(x=>x/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function look(eye,target){let z=unit(eye.map((x,i)=>x-target[i])),x=unit(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1]);}
const characterCache=new Map();
function person(m,x,z,h,col,walking,t,heading=0,id='daniel',motion=null,sanity=100,detail=true,travel=0){
 if(!characterCache.has(id))characterCache.set(id,characterProfile(id));const p=characterCache.get(id);
 const pose=motion?{...motion,sanity}:{phase:travel/1.9,weight:walking?1:0,mode:walking?'walk':'idle',sanity};
 drawCharacter(m,x,z,motion?.heading??heading,p,pose,t,detail);
}

function phantom(m,x,z){m.cone(x,.1,z,.64,2.4,[.065,.085,.095],1,6);m.box(x,1.94,z,.38,.55,.35,[.38,.43,.43],1);for(const q of [-1,1])m.box(x+q*.48,.75,z,.16,1.2,.18,[.08,.1,.11],1);}
function horrorMesh(m,s,t){
 for(const a of activeAnomalies(s)){
 const p=s.driving?s.car:s.player;if(Math.hypot(p.x-a.x,p.z-a.z)>75)continue;
 const f=phenomenonFrame(a,s.phenomena,t,s.effects!==false,blocked),{x,z}=f;
 if(a.id==='shadow'){phantom(m,x,z);for(let i=0;i<5;i++)m.box(a.x+(x-a.x)*i/5+.15*(i%2?1:-1),.064,a.z+(z-a.z)*i/5-.26,.17,.018,.32,[.37,.46,.49],2);}
 else if(a.id==='echo'){phantom(m,x,z);if(!blocked(x+f.echo,z+2.6,.65))phantom(m,x+f.echo,z+2.6);}
 else if(a.id==='borrowed'){if(f.borrowed)drawCharacter(m,x,z,Math.atan2(p.x-x,-(p.z-z)),characterProfile('evelyn'),{phase:0,weight:0,sanity:50},s.effects===false?0:t*.18,true);else phantom(m,x,z);}
 else if(a.id==='lake'){for(let i=0;i<7;i++){const ang=i*2.399,y=.2+((i*.67+f.phase*.7)%4.8);m.box(x+Math.cos(ang)*1.8,y,z+Math.sin(ang)*1.8,.10,.26,.10,[.62,.76,.81],4);}phantom(m,x,z);m.box(x,.06,z,3.4,.025,2.6,[.20,.33,.41],5);}
 else if(a.id==='clock'){for(let i=0;i<12;i++){const q=i*Math.PI/6;m.box(x+Math.sin(q)*2.7,.06,z-Math.cos(q)*2.7,.18,i%3===0?.34:.14,.18,[.54,.66,.68],4);}m.box(x,.09,z,.08,.04,3.2,[.57,.66,.67],4,-Math.PI*2*17/60);m.box(x,.13,z,.13,.04,2,[.78,.53,.26],4,-Math.PI*2*(11+17/60)/12);}
 else if(a.id==='loop'){for(const dz of [-3,3]){m.box(x-3.1,.04,z+dz,.26,3.4,.26,[.27,.31,.32],6);m.box(x-3.1,2.6,z+dz,.96,.58,.18,[.25,.36,.38],6);sign(m,'17',x-3.1,2.72,z+dz+.11);}for(let i=0;i<12;i++){const q=i*Math.PI/6;m.box(x+Math.cos(q)*2.7,.06,z+Math.sin(q)*2.7,.17,.35,.17,[.38,.55,.60],4);}}
 else{for(let i=0;i<6;i++)m.cone(x,.18+i*.9,z,1.1+i*.12,1.4,[.055,.075,.09],1,7);for(let i=0;i<3;i++){const q=f.phase*.6+i*2.094;m.box(x+Math.cos(q)*2.5,1.4+i*.9,z+Math.sin(q)*2.5,.20,.2+f.pulse*.23,.20,[.57,.70,.73],4);}}
 }
 const e=visibleIncident(s.phenomena,false,null);
 if(e&&s.effects!==false){if(e.type==='tracks')for(let i=0;i<6;i++)m.box(e.x+.20*(i%2?1:-1),.07,e.z+i*.65,.18,.018,.35,[.31,.42,.46],2);if(e.type==='reflection')phantom(m,e.x+1.6,e.z+2.4);if(e.type==='post'){m.box(e.x+2,0,e.z,.18,2.7,.18,[.22,.28,.30],6);m.box(e.x+2,2.4,e.z,.62,.34,.15,[.55,.65,.68],4);}if(e.type==='pulse')for(let i=0;i<3;i++)m.box(e.x+i*.65,1.5,e.z,.09,.13,.09,[.75,.42,.25],4);}
}
function horrorFog(s,fog){const d=(s.day||1)-1,stress=(100-(s.sanity??100))/100;return fog.map((x,i)=>x*(1-d*.035-stress*.12)+(i===2?d*.009:0));}

function car(m,c,lights){const {x,z,heading:h}=c;m.box(x,.065,z,2.6,.012,4.8,[.16,.19,.20],3,-h);const f=(a,b)=>[x+a*Math.cos(h)-b*Math.sin(h),z+a*Math.sin(h)+b*Math.cos(h)];m.box(x,.45,z,2.7,.65,5.3,[.36,.17,.12],1,-h);let [a,b]=f(0,.35);m.box(a,1.1,b,2.35,.8,2.65,[.16,.25,.29],5,-h);m.box(a,1.87,b,2.45,.12,2.75,[.38,.19,.14],1,-h);for(let i of [-1,1]){let [u,v]=f(i*1.28,-.85);m.box(u,1.16,v,.24,.16,.30,[.35,.18,.14],6,-h);[u,v]=f(i*1.12,.35);m.box(u,1.16,v,.07,.70,.085,[.23,.24,.23],6,-h);}let [gx,gz]=f(0,-2.70);m.box(gx,.64,gz,1.25,.24,.08,[.18,.19,.20],6,-h);for(let i=-.5;i<.6;i+=.2){let [u,v]=f(i,-2.75);m.box(u,.65,v,.05,.22,.03,[.55,.57,.56],6,-h);}for(const j of [-1,1]){[a,b]=f(0,j*2.69);m.box(a,.48,b,2.55,.18,.14,[.36,.40,.40],3,-h);[a,b]=f(j*1.25,.35);m.box(a,1.16,b,.08,.08,2.65,[.52,.53,.50],0,-h);}for(let i of [-1,1]){for(let j of [-1,1]){[a,b]=f(i*1.35,j*1.55);m.box(a,.12,b,.45,.77,.85,[.065,.08,.09],1,-h);} [a,b]=f(i*.87,-2.68);m.box(a,.72,b,.62,.27,.10,lights?[1,.86,.54]:[.52,.52,.43],lights?4:0,-h);[a,b]=f(i*.87,2.68);m.box(a,.7,b,.6,.23,.10,[.95,.15,.10],4,-h);} }

export function firstPersonMesh(s,t){
 const m=new Mesh(),phase=s.locomotion?.phase||0,weight=s.locomotion?.weight||0,bob=s.camera?.bob===false?0:Math.sin(phase*Math.PI*2)*.025*weight,raised=s.using?.06:0;
 const coat=[.24,.32,.32],skin=[.66,.47,.35],dark=[.12,.16,.17],metal=[.36,.40,.39];
 if(s.driving){
  m.box(0,-.66,-1.12,3,.34,.65,[.17,.23,.24],6);m.box(0,-.48,-1.46,2.8,.07,.45,[.29,.21,.15],1);
  m.box(0,-.45,-1.05,.68,.19,.15,[.10,.14,.15],6);
  for(let i=-1;i<=1;i++){m.box(i*.19,-.40,-.963,.145,.12,.02,[.41,.63,.40],4);}
  m.box(.49,-.41,-.94,.34,.16,.12,dark,6);m.box(.49,-.385,-.865,.24,.055,.01,[.78,.52,.24],4);
  const a=(s.steer||0)*.8,cx=-.37,cy=-.31,z=-.80,R=.23;
  for(let i=0;i<20;i++){const p=i*Math.PI/10,q=(i+1)*Math.PI/10,point=(r,b)=>[cx+r*Math.cos(b+a),cy+r*Math.sin(b+a),z];m.quad(point(R,p),point(R,q),point(R-.043,q),point(R-.043,p),dark,6);}
  for(let i=0;i<3;i++){const q=a+i*Math.PI*2/3;const x=cx+Math.cos(q)*.11,y=cy+Math.sin(q)*.11;m.box(x,y-.025,z-.012,.07,.07,.04,metal,6);}
  m.box(cx,-.36,z+.015,.13,.11,.08,dark,6);
  for(const side of [-1,1]){const angle=a+(side===1?.4:2.7),x=cx+Math.cos(angle)*R,y=cy+Math.sin(angle)*R;m.box(x,y-.055,z+.02,.11,.11,.12,skin,1);m.box(x+side*.055,y-.30,z+.05,.14,.24,.19,coat,1);}
  for(const side of [-1,1])m.box(side*1.02,-.40,-1.30,.10,1.22,.13,[.22,.28,.29],6);
  return m;
 }
 const y=-.34+bob+raised,x=.33,depth=-.68;
 m.box(x+.08,y-.30,depth+.13,.22,.37,.31,coat,1,-.12);
 m.box(x+.045,y-.10,depth,.16,.21,.20,skin,1);
 if(s.equipped==='radio'){m.box(x,y-.04,depth-.07,.19,.25,.13,dark,6);m.box(x,y+.10,depth-.10,.025,.25,.027,metal,6);m.box(x,y+.08,depth+.001,.13,.06,.02,[.75,.57,.30],4);for(let i=0;i<3;i++)m.box(x-.055+i*.055,y-.007,depth+.002,.034,.035,.02,metal,6);}
 else if(s.equipped==='notebook'||s.equipped==='document'){m.box(x-.05,y-.04,depth-.07,.32,.28,.065,[.46,.32,.19],1);m.box(x-.05,y-.02,depth-.025,.29,.25,.035,[.82,.77,.62],1);for(let i=0;i<5;i++)m.box(x-.06,y+.02+i*.036,depth-.004,.19,.008,.008,[.30,.29,.24],0);}
 else if(s.equipped==='cassette'){m.box(x,y,depth-.08,.25,.16,.055,dark,6);m.box(x,y+.075,depth-.046,.21,.062,.015,[.76,.66,.48],1);for(const j of [-1,1])m.box(x+j*.052,y+.024,depth-.045,.06,.06,.02,metal,6);}
 else if(s.equipped==='keys'){for(const j of [-1,1]){m.box(x+j*.04,y,depth-.06,.04,.16,.025,metal,6);m.box(x+j*.04,y-.045,depth-.06,.067,.06,.06,dark,6);}}
 else{m.box(x,y+.045,depth-.14,.13,.13,.38,dark,6);m.box(x,y+.027,depth-.34,.18,.17,.10,metal,6);m.box(x,y+.048,depth-.396,.13,.13,.012,s.lights?[.93,.84,.59]:[.34,.37,.37],s.lights?4:6);m.box(x,y+.18,depth-.10,.06,.015,.07,metal,6);}
 return m;
}

export function createRenderer(canvas){const gl=canvas.getContext('webgl',{antialias:false,alpha:false,preserveDrawingBuffer:false});if(!gl)throw Error('WebGL no disponible. Activa la aceleración gráfica del navegador.');const vs=`attribute vec3 aPos,aNormal,aColor;attribute float aMat;uniform mat4 uVP;uniform vec3 uEye;varying vec3 vPos,vNormal,vColor;varying float vMat,vDist;void main(){vPos=aPos;vNormal=aNormal;vColor=aColor;vMat=aMat;vDist=distance(uEye,aPos);gl_Position=uVP*vec4(aPos,1.);}`;const fs=`precision mediump float;varying vec3 vPos,vNormal,vColor;varying float vMat,vDist;uniform vec3 uFog;uniform float uTime,uNight;uniform vec3 uLamp;uniform vec3 uDir;uniform float uLight,uRange,uFocus;uniform vec3 uRoomTint;uniform vec2 uRoomCenter;uniform float uRoomMode,uRoomLit;float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}void main(){vec3 n=normalize(vNormal);float l=.43+.42*max(dot(n,normalize(vec3(-.4,.85,.25))),0.);float noise=hash(floor(vPos*18.));float coarse=hash(floor(vPos*2.));vec3 c=vColor*(l*(1.-uNight*.28));if(vMat>.5&&vMat<1.5){float boards=step(.88,fract(vPos.y*3.));float grain=hash(floor(vPos*vec3(3.,28.,3.)));c*=.79+noise*.22+grain*.16-boards*.26;}else if(vMat>1.5&&vMat<2.5){c*=.77+noise*.16+coarse*.18;}else if(vMat>2.5&&vMat<3.5){c*=.63+noise*.29+coarse*.19;}else if(vMat>3.5&&vMat<4.5){c=vColor*(.90+noise*.10);}else if(vMat>6.5){float mortar=step(.93,fract(vPos.y*3.))*max(.4,step(.02,fract(vPos.x*1.6+floor(vPos.y*3.)*.5)));c*=.73+noise*.19+coarse*.15-mortar*.28;}else if(vMat>5.5){c*=.74+coarse*.12+noise*.18;}else if(vMat>4.5){c*=.85+noise*.22;}if(uRoomMode>.5&&!(vMat>3.5&&vMat<4.5)){float dist=min(length(vPos.xz-vec2(0.,-3.5)),length(vPos.xz-uRoomCenter));float ambient=mix(.28,.82,uRoomLit)+max(0.,1.-dist/8.)*mix(.06,.45,uRoomLit);c*=ambient*(.80+uRoomTint*.32);}vec3 delta=vPos-uLamp;float len=length(delta);float facing=dot(delta/max(len,.001),uDir);float lamp=max(0.,1.-len/uRange)*smoothstep(.60+uFocus*.20,.95,facing)*uLight;c+=vColor*vec3(1.,.88,.67)*lamp*.8;float fog=1.-exp(-vDist*(.010+uNight*.004));gl_FragColor=vec4(mix(c,uFog,clamp(fog,0.,.97)),1.);}`;function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}let pr=gl.createProgram();gl.attachShader(pr,shader(gl.VERTEX_SHADER,vs));gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);let at=['aPos','aNormal','aColor','aMat'].map(x=>gl.getAttribLocation(pr,x));let un=Object.fromEntries(['uVP','uEye','uFog','uNight','uLamp','uLight','uDir','uRange','uFocus','uRoomTint','uRoomCenter','uRoomMode','uRoomLit'].map(x=>[x,gl.getUniformLocation(pr,x)]));const stat=gl.createBuffer(),dyn=gl.createBuffer(),world=makeWorld(),rooms=new Map(),roomBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,stat);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(world.v),gl.STATIC_DRAW);gl.enable(gl.DEPTH_TEST);function draw(buf,count){gl.bindBuffer(gl.ARRAY_BUFFER,buf);let off=0;[3,3,3,1].forEach((size,i)=>{gl.enableVertexAttribArray(at[i]);gl.vertexAttribPointer(at[i],size,gl.FLOAT,false,40,off);off+=size*4;});gl.drawArrays(gl.TRIANGLES,0,count);}let eye=null,uploadedRoom=null;return {render(s,t,active,quality='classic',walking=false){let scale=quality==='cinematic'?1.25:quality==='sharp'?1:quality==='classic'?.60:.40,w=Math.max(1,Math.floor(canvas.clientWidth*scale)),h=Math.max(1,Math.floor(canvas.clientHeight*scale));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);let p=s.driving?s.car:s.player,head=p.heading,fx=Math.sin(head),fz=-Math.cos(head),cam=cameraFrame(s,t,active,w/h),target=cam.target;eye=cam.eye;let fog=[.31,.42,.49],night=Math.min(1,Math.max(0,(s.minute-1120)/250));fog=s.interior?[.16,.15,.13]:horrorFog(s,fog.map(x=>x*(1-night*.46)));gl.clearColor(...fog,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(un.uVP,false,matmul(perspective(cam.fov,w/h,cam.first?.08:.2,420),look(eye,target)));gl.uniform3fv(un.uEye,eye);gl.uniform3fv(un.uFog,fog);gl.uniform1f(un.uNight,night);gl.uniform3fv(un.uLamp,[p.x,s.driving?1:1.62,p.z]);gl.uniform1f(un.uLight,s.lights?1:0);gl.uniform3fv(un.uDir,s.driving?viewDirection(head):cam.dir);gl.uniform1f(un.uRange,s.driving?38:22+(s.focusAmount||0)*9);gl.uniform1f(un.uFocus,s.focusAmount||0);const rp=s.interior?interiorPlan(s.interior):null;gl.uniform1f(un.uRoomMode,rp?1:0);gl.uniform1f(un.uRoomLit,s.roomLit===false?0:1);gl.uniform3fv(un.uRoomTint,rp?.tint||[1,1,1]);gl.uniform2f(un.uRoomCenter,rp?.cx||0,rp?.cz||0);const drawHands=()=>{if(!cam.first)return;const q=firstPersonMesh(s,t);gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(un.uVP,false,matmul(perspective(Math.PI/3,w/h,.05,10),look([0,0,0],[0,0,-1])));gl.uniform3fv(un.uEye,[0,0,0]);gl.uniform1f(un.uNight,0);gl.uniform1f(un.uLight,0);gl.uniform1f(un.uRoomMode,0);gl.bindBuffer(gl.ARRAY_BUFFER,dyn);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(q.v),gl.DYNAMIC_DRAW);draw(dyn,q.v.length/10);};if(s.interior){if(!rooms.has(s.interior))rooms.set(s.interior,new Float32Array(makeRoom(s.interior).v));const data=rooms.get(s.interior);if(uploadedRoom!==s.interior){gl.bindBuffer(gl.ARRAY_BUFFER,roomBuffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);uploadedRoom=s.interior;}draw(roomBuffer,data.length/10);const q=interiorMesh(s,t,walking,cam.first);gl.bindBuffer(gl.ARRAY_BUFFER,dyn);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(q.v),gl.DYNAMIC_DRAW);draw(dyn,q.v.length/10);drawHands();return;}draw(stat,world.v.length/10);let m=new Mesh();if(!(cam.first&&s.driving))car(m,s.car,s.lights);if(!s.driving&&!cam.first)person(m,s.player.x,s.player.z,1.8,[.34,.40,.39],walking,t,head,'daniel',s.locomotion,s.sanity);for(const n of npcs){let q=residentPresence(n,s.minute,s.day);if(!q.visible||Math.hypot(q.x-p.x,q.z-p.z)>90)continue;person(m,q.x,q.z,1.8,n.color,q.walking,t,q.heading,n.id,q.walking?null:{heading:q.heading,activity:q.activity},100,Math.hypot(q.x-p.x,q.z-p.z)<24,q.travel||0);}if(active&&s.guided)for(const c of (s.day>1?chapterFiles(s).map(f=>({place:f[1]})):availableClues(s))){let e=entry(places.find(p=>p.id===c.place));m.cone(e.x,2.5+Math.sin(t*3)*.22,e.z,.45,.95,[1,.65,.23],4,4);m.box(e.x,.03,e.z,1.8,.045,1.8,[.9,.65,.3],4);}if(active)horrorMesh(m,s,t);let rand=rnd(843);for(let i=0;i<(quality==='low'?32:quality==='classic'?64:120);i++){let x=p.x+(rand()-.5)*38,z=p.z+(rand()-.5)*38,y=((rand()*15+(s.day===3?1:-1)*t*(.8+rand()))%15+15)%15;let q=.035+rand()*.05;m.box(x+Math.sin(t+i)*.25,y,z,q,q,q,[.87,.92,.94],4);}gl.bindBuffer(gl.ARRAY_BUFFER,dyn);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.v),gl.DYNAMIC_DRAW);draw(dyn,m.v.length/10);drawHands();},dispose(){gl.deleteBuffer(stat);gl.deleteBuffer(roomBuffer);gl.deleteBuffer(dyn);gl.deleteProgram(pr);}};}

// CPU fallback: same geometry and perspective, near clipping and painter ordering.
export function createSoftwareRenderer(canvas){const g=canvas.getContext('2d');if(!g)throw Error('El navegador no admite Canvas.');const world=makeWorld();function faces(mesh){let result=[];for(let i=0;i<mesh.v.length;i+=30){const v=mesh.v;let a=v.slice(i,i+3),b=v.slice(i+10,i+13),c=v.slice(i+20,i+23);let center=a.map((x,j)=>(x+b[j]+c[j])/3);result.push({a,b,c,center,n:v.slice(i+3,i+6),col:v.slice(i+6,i+9),mat:v[i+9]});}return result;}const fixed=faces(world),rooms=new Map();let frame=0;return {render(s,t,active,quality='classic',walking=false){const scale=quality==='cinematic'?1:quality==='sharp'?.8:quality==='low'?.4:.58,w=Math.max(1,Math.floor(canvas.clientWidth*scale)),h=Math.max(1,Math.floor(canvas.clientHeight*scale));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}const p=s.driving?s.car:s.player,head=p.heading,fx=Math.sin(head),fz=-Math.cos(head);let cam=cameraFrame(s,t,active,w/h),eye=cam.eye,target=cam.target;let forward=unit(target.map((x,i)=>x-eye[i])),right=unit(cross(forward,[0,1,0])),up=cross(right,forward),focal=h/(2*Math.tan(cam.fov/2)),night=Math.min(1,Math.max(0,(s.minute-1120)/250)),fog=s.interior?[.16,.15,.13]:horrorFog(s,[.31,.42,.49].map(x=>x*(1-night*.46)));let rgb=c=>`rgb(${c.map(x=>Math.round(Math.max(0,Math.min(1,x))*255)).join(',')})`;g.fillStyle=rgb(fog);g.fillRect(0,0,w,h);const view=v=>{let q=v.map((x,i)=>x-eye[i]);return [dot(q,right),dot(q,up),dot(q,forward)];};let objects=[];function add(face){let {a,b,c,center,n,col,mat}=face;let rel=center.map((x,i)=>x-eye[i]);let z=dot(rel,forward);if(z<-25||z>225)return;if(dot(n,rel)>0&&mat!==4)return;let poly=[view(a),view(b),view(c)],clipped=[];for(let i=0;i<poly.length;i++){let u=poly[i],v=poly[(i+1)%poly.length],inside=u[2]>=.24,other=v[2]>=.24;if(inside)clipped.push(u);if(inside!==other){let k=(.24-u[2])/(v[2]-u[2]);clipped.push(u.map((x,j)=>x+(v[j]-x)*k));}}if(clipped.length<3)return;let points=clipped.map(q=>[w/2+q[0]/q[2]*focal,h/2-q[1]/q[2]*focal]);if(points.every(q=>q[0]<0)||points.every(q=>q[0]>w)||points.every(q=>q[1]<0)||points.every(q=>q[1]>h))return;let l=mat===4?1:(.43+.42*Math.max(0,dot(n,[-.4,.85,.25])))*(1-night*.28),d=Math.hypot(...rel),f=1-Math.exp(-d*.012);const beam=s.lights?lightAmount(center,[p.x,s.driving?1:1.62,p.z],s.driving?viewDirection(head):cam.dir,s.driving?38:22+(s.focusAmount||0)*9,s.focusAmount||0):0;const tint=s.interior&&mat!==4?roomLightAt(s.interior,center[0],center[2],s.roomLit!==false):[1,1,1];let color=col.map((x,i)=>(x*l*tint[i]+x*beam*.8*[1,.88,.67][i])*(1-f)+fog[i]*f);objects.push({z:clipped.reduce((a,b)=>a+b[2],0)/clipped.length,points,color:rgb(color)});}
// A large flat ground plane must be drawn before elevated geometry.
let ground=[.48,.55,.57].map((x,i)=>x*(1-night*.3));g.fillStyle=rgb(ground);let horizon=h/2+forward[1]*focal;g.fillRect(0,Math.max(0,horizon),w,h);if(s.interior&&!rooms.has(s.interior))rooms.set(s.interior,faces(makeRoom(s.interior)));for(const face of (s.interior?rooms.get(s.interior):fixed)){if(!s.interior&&face.center[1]<0&&face.mat===2)continue;let dx=face.center[0]-eye[0],dz=face.center[2]-eye[2];if(dx*dx+dz*dz>205**2&&face.center[1]<15)continue;add(face);}let m=s.interior?interiorMesh(s,t,walking,cam.first):new Mesh();if(!s.interior){if(!(cam.first&&s.driving))car(m,s.car,s.lights);if(!s.driving&&!cam.first)person(m,s.player.x,s.player.z,1.8,[.34,.40,.39],walking,t,head,'daniel',s.locomotion,s.sanity);for(const n of npcs){let q=residentPresence(n,s.minute,s.day);if(!q.visible||Math.hypot(q.x-p.x,q.z-p.z)>90)continue;person(m,q.x,q.z,1.8,n.color,q.walking,t,q.heading,n.id,q.walking?null:{heading:q.heading,activity:q.activity},100,Math.hypot(q.x-p.x,q.z-p.z)<24,q.travel||0);}if(active&&s.guided)for(const c of (s.day>1?chapterFiles(s).map(f=>({place:f[1]})):availableClues(s))){let e=entry(places.find(p=>p.id===c.place));m.cone(e.x,2.5+Math.sin(t*3)*.22,e.z,.45,.95,[1,.65,.23],4,4);}if(active)horrorMesh(m,s,t);}for(const face of faces(m))add(face);objects.sort((a,b)=>b.z-a.z);for(const o of objects){g.fillStyle=o.color;g.beginPath();for(let i=0;i<o.points.length;i++){let q=o.points[i];if(i===0)g.moveTo(...q);else g.lineTo(...q);}g.closePath();g.fill();}let r=rnd(404);g.fillStyle='#d3e2e8a6';for(let i=0;i<(s.interior?0:85);i++){let x=r()*w,y=((r()*h+(s.day===3?-1:1)*t*(12+r()*16))%h+h)%h;g.fillRect((x+Math.sin(t+i)*4)%w,y,1+r(),1+r());}if(cam.first){const f=h*.866,art=faces(firstPersonMesh(s,t)).filter(q=>[q.a,q.b,q.c].every(v=>v[2]<-.05)).sort((a,b)=>a.center[2]-b.center[2]);for(const q of art){g.fillStyle=rgb(q.col.map(c=>c*(q.mat===4?1:.8)));g.beginPath();for(const [i,p] of [q.a,q.b,q.c].entries()){const xx=w/2+p[0]/-p[2]*f,yy=h/2-p[1]/-p[2]*f;if(i===0)g.moveTo(xx,yy);else g.lineTo(xx,yy);}g.closePath();g.fill();}}frame++;},dispose(){}};}

export const VERSION='1.0.0-rc.2';
export const BOUNDS=155;
export const places=[
{id:'motel',name:'Motel Pine Rest',x:-18,z:18,w:20,d:9,h:6,color:[.35,.27,.22],clue:'tape',label:'MOTEL'},
{id:'diner',name:'Diner Aurora',x:18,z:18,w:18,d:10,h:5,color:[.35,.38,.34],clue:'receipt',label:'AURORA'},
{id:'sheriff',name:'Comisaría',x:18,z:-19,w:20,d:11,h:7,color:[.36,.41,.42],clue:'report',label:'SHERIFF'},
{id:'station',name:'Gasolinera',x:-23,z:-18,w:17,d:10,h:4,color:[.31,.32,.30],label:'GAS'},
{id:'church',name:'Iglesia de San Elías',x:75,z:-16,w:15,d:22,h:9,color:[.37,.35,.32],label:'ST ELIAS'},
{id:'mill',name:'Aserradero',x:-83,z:4,w:26,d:17,h:9,color:[.28,.25,.23],clue:'photo',label:'MILL'},
{id:'radio',name:'Emisora KBF-97',x:8,z:-108,w:20,d:12,h:6,color:[.30,.35,.38],clue:'signal',label:'KBF 97'},
{id:'cabin',name:'Cabaña del lago',x:90,z:82,w:12,d:10,h:5,color:[.26,.23,.20],label:'CABIN'},
{id:'observatory',name:'Observatorio',x:-100,z:-93,w:20,d:15,h:7,color:[.35,.39,.42],label:'OBS'},
{id:'store',name:'Tienda general',x:-49,z:20,w:15,d:10,h:5,color:[.35,.28,.25],label:'STORE'},
{id:'house1',name:'Casa de los Hale',x:47,z:21,w:13,d:12,h:6,color:[.34,.31,.26],label:'HALE'},
{id:'house2',name:'Casa Voss',x:48,z:-22,w:14,d:12,h:6,color:[.30,.36,.38],label:'VOSS'},
];
export const clues=[
{id:'tape',place:'motel',title:'Casete de Evelyn',detail:'La etiqueta dice «25 DIC, 23:17». Evelyn te pide que busques un recibo en el Aurora. Al fondo se oyen tres pulsos y tu propia voz.',goal:'Busca el casete en el motel Pine Rest.',hint:'La entrada del motel está señalizada. Acércate a la puerta y pulsa F.'},
{id:'receipt',place:'diner',title:'Recibo de las 23:17',detail:'Dos cafés, una fecha de mañana y una anotación: «El sheriff conserva la lista». La camarera recuerda a Evelyn, pero no su rostro.',goal:'Investiga el diner Aurora.',hint:'Cruza la calle y habla con la camarera o examina la entrada.'},
{id:'report',place:'sheriff',title:'Informe 97-04',detail:'Cinco expedientes fueron cerrados sin localizar a nadie. Todos contienen el mismo sello del aserradero y una frecuencia: 97.4 MHz.',goal:'Consulta el informe de la comisaría.',hint:'La comisaría queda al norte de la plaza.'},
{id:'photo',place:'mill',title:'Fotografía imposible',detail:'En la fotografía del aserradero estás tú, junto a Evelyn, aunque fue tomada veinte años antes. Un cable conduce hacia KBF-97.',goal:'Examina el aserradero abandonado.',hint:'Sigue la carretera hacia el oeste. El coche es útil para las distancias largas.'},
{id:'signal',place:'radio',title:'Transmisión KBF-97',detail:'La voz enumera los nombres borrados y después el tuyo. La cinta responde con tres pulsos. Evelyn susurra: «No apagues la luz».',goal:'Localiza la emisora KBF-97.',hint:'Toma la carretera hacia el norte y examina la entrada.'}
];
export const npcs=[{id:'mara',name:'Mara Hale',a:[22,8],b:[49,12],color:[.65,.32,.24],line:'Evelyn estuvo aquí. Pagó por dos cafés, pero la silla de enfrente estaba vacía.'},{id:'sheriff',name:'Sheriff Voss',a:[22,-9],b:[48,-12],color:[.24,.35,.43],line:'Los informes están archivados. No confíes en la hora de los relojes.'},{id:'owen',name:'Owen Pike',a:[-77,16],b:[-48,9],color:[.54,.41,.25],line:'Las luces de la emisora volvieron anoche. Nadie subió a encenderlas.'},{id:'lena',name:'Lena Ward',a:[-16,8],b:[-47,9],color:[.43,.30,.42],line:'La habitación 6 sigue pagada. No sé quién la reservó.'},{id:'eli',name:'Eli Cross',a:[75,-2],b:[65,3],color:[.38,.36,.29],line:'A las 23:17 las campanas suenan sin que nadie tire de la cuerda.'}];
export const entry=p=>({x:p.x,z:p.z+p.d/2+2});
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export function npcPosition(n,minute){const t=(Math.sin((minute-1120)/32+n.a[0]*.03)+1)/2;return {x:n.a[0]+(n.b[0]-n.a[0])*t,z:n.a[1]+(n.b[1]-n.a[1])*t};}
export function fresh(){return {version:1,player:{x:-7,z:32,heading:-.97},car:{x:-6,z:27,heading:0},driving:false,minute:1120,fuel:100,clues:[],talked:[],lights:true,ending:null};}
export function nextClue(s){return clues.find(c=>!s.clues.includes(c.id))||null;}
export function collect(s,id){const c=nextClue(s);if(!c||c.id!==id)return false;s.clues.push(id);return true;}
export function blocked(x,z,r=.55){return Math.abs(x)>BOUNDS-r||Math.abs(z)>BOUNDS-r||places.some(p=>Math.abs(x-p.x)<p.w/2+r&&Math.abs(z-p.z)<p.d/2+r)||((x-112)**2+(z-100)**2<23**2);}
export function move(o,dx,dz,r=.55){if(!blocked(o.x+dx,o.z,r))o.x+=dx;if(!blocked(o.x,o.z+dz,r))o.z+=dz;}
export function loadState(raw){try{const s=JSON.parse(raw);if(!s||s.version!==1||!Array.isArray(s.clues)||!Array.isArray(s.talked))return null;const f=fresh();for(const k of ['player','car']){const p=s[k];if(!p||![p.x,p.z,p.heading].every(Number.isFinite)||blocked(p.x,p.z,k==='car'?1.5:.55))return null;f[k]={x:p.x,z:p.z,heading:p.heading};}f.minute=Number.isFinite(s.minute)?clamp(s.minute,1120,1439):1120;f.fuel=Number.isFinite(s.fuel)?clamp(s.fuel,0,100):100;f.driving=s.driving===true;f.lights=s.lights!==false;f.clues=clues.slice(0,clues.findIndex(c=>!s.clues.includes(c.id))===-1?clues.length:clues.findIndex(c=>!s.clues.includes(c.id))).map(c=>c.id);f.talked=npcs.filter(n=>s.talked.includes(n.id)).map(n=>n.id);f.ending=f.clues.length===clues.length&&['broadcast','silence'].includes(s.ending)?s.ending:null;return f;}catch{return null;}}
export function formatTime(m){const t=Math.floor(m);return `${String(Math.floor(t/60)).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`;}

 // RC2 rooms use a separate coordinate space; the exterior save schema remains v1.
export const roomLayouts = {
 motel:[[-4,-3,3,5,'bed'],[4,-5,2.5,1.4,'desk'],[4,2,2,2,'chair']],
 diner:[[-4,-3,2,7,'counter'],[3,-4,3,2,'booth'],[3,1,3,2,'booth']],
 sheriff:[[-4,-4,2,5,'shelf'],[3,-4,3,2,'desk'],[3,2,2,2,'chair']],
 station:[[-4,-3,2,6,'shelf'],[4,-4,2.5,2,'counter']],
 church:[[-4,-4,3,1.4,'pew'],[4,-4,3,1.4,'pew'],[-4,0,3,1.4,'pew'],[4,0,3,1.4,'pew']],
 mill:[[-4,-3,3,5,'crate'],[4,-4,3,3,'machine']],
 radio:[[-4,-4,2,5,'machine'],[4,-5,3,2,'desk'],[4,1,2,2,'shelf']],
 cabin:[[-4,-3,3,4,'bed'],[4,-4,2.5,2,'desk']],
 observatory:[[-4,-3,3,4,'machine'],[4,-4,3,2,'desk']],
 store:[[-4,-3,2,6,'shelf'],[4,-3,2,6,'shelf']],
 house1:[[-4,-3,3,4,'bed'],[4,-4,3,2,'desk']],
 house2:[[-4,-3,3,4,'bed'],[4,-4,3,2,'desk']]
};
export const roomSpawn=()=>({x:0,z:6.5,heading:0});
export const roomEvidence={x:0,z:-5.5};
export const roomExit={x:0,z:7.7};
export function roomBlocked(id,x,z,r=.55){
 const props=roomLayouts[id];
 return !props||!Number.isFinite(x)||!Number.isFinite(z)||Math.abs(x)>7-r||Math.abs(z)>9-r||
 [...props,[0,-6.8,2.8,1.3]].some(([a,b,w,d])=>Math.abs(x-a)<w/2+r&&Math.abs(z-b)<d/2+r);
}
export function moveRoom(id,p,dx,dz,r=.55){
 if(!roomBlocked(id,p.x+dx,p.z,r))p.x+=dx;
 if(!roomBlocked(id,p.x,p.z+dz,r))p.z+=dz;
}
export function cameraPosition(p,driving=false,room=null){
 const distance=driving?8:5.8, fx=Math.sin(p.heading),fz=-Math.cos(p.heading);
 let x=p.x,z=p.z;
 for(let d=.25;d<=distance;d+=.25){
 const a=p.x-fx*d,b=p.z-fz*d;
 if(room?roomBlocked(room,a,b,.22):blocked(a,b,.22))break;
 x=a;z=b;
 }
 return [x,room?3.15:driving?4.7:3.7,z];
}

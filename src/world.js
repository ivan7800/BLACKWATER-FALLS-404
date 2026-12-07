import {investigationRequired,validateInvestigation,investigationSolved} from './investigation.js';
import {interiorPlan,inInterior} from './interiors.js';
export const VERSION='1.0.0-rc.17';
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
const originalNpcs=[{id:'mara',name:'Mara Hale',a:[22,8],b:[49,12],color:[.65,.32,.24],line:'Evelyn estuvo aquí. Pagó por dos cafés, pero la silla de enfrente estaba vacía.'},{id:'sheriff',name:'Sheriff Voss',a:[22,-9],b:[48,-12],color:[.24,.35,.43],line:'Los informes están archivados. No confíes en la hora de los relojes.'},{id:'owen',name:'Owen Pike',a:[-77,16],b:[-48,9],color:[.54,.41,.25],line:'Las luces de la emisora volvieron anoche. Nadie subió a encenderlas.'},{id:'lena',name:'Lena Ward',a:[-16,8],b:[-47,9],color:[.43,.30,.42],line:'La habitación 6 sigue pagada. No sé quién la reservó.'},{id:'eli',name:'Eli Cross',a:[75,-2],b:[65,3],color:[.38,.36,.29],line:'A las 23:17 las campanas suenan sin que nadie tire de la cuerda.'}];

// The first five retain their stable RC1 IDs and primary lines.
const people = [
 ['mara','Camarera','diner','house1','store','lena','radio','apagada','A las nueve sintonicé KBF-97 en el Aurora y no había señal.'],
 ['sheriff','Sheriff','sheriff','house2','station','deputy','radio','apagada','La emisora no ha emitido desde hace veinte años.'],
 ['owen','Operario','mill','cabin','station','foreman','radio','activa','A las nueve escuché KBF-97 en la radio del aserradero.'],
 ['lena','Recepcionista','motel','house1','diner','mara','motel','dos','Había dos huéspedes registrados en la habitación seis.'],
 ['eli','Sacristán','church','cabin','diner','pastor','bell','sola','La campana sonó sin nadie en el campanario.'],
 ['deputy','Nora Bell · ayudante del sheriff','sheriff','house2','diner','sheriff','radio','activa','A las nueve escuché KBF-97 en la radio de la patrulla.'],
 ['foreman','Amos Reed · capataz','mill','cabin','station','owen','mill','cerrado','A las nueve el aserradero estaba cerrado y vacío.'],
 ['pastor','Gideon Marsh · pastor','church','house2','store','eli','bell','manual','Yo mismo hice sonar la campana a las nueve.'],
 ['iris','Iris Cole · cocinera','diner','house1','motel','mara','motel','uno','Vi el registro de la habitación seis: solo figuraba una huésped.'],
 ['walt','Walter Finch · mecánico','station','house2','mill','owen','mill','abierto','A las nueve vi el aserradero abierto y a un operario dentro.'],
 ['ruth','Ruth Vale · comerciante','store','house1','church','iris','parcel','entregado','El paquete de Evelyn se entregó esta tarde.'],
 ['caleb','Caleb Moss · cartero','store','house2','motel','ruth','parcel','pendiente','No entregué ese paquete; sigue en mi furgoneta.'],
 ['june','June Adler · enfermera','sheriff','house1','diner','nora','clinic','vacia','La enfermería estaba vacía cuando cerré.'],
 ['nora','Nora Wynn · enfermera','sheriff','house2','store','june','clinic','ocupada','Alguien seguía llamando desde la enfermería.'],
 ['edgar','Edgar Shaw · vigilante','observatory','cabin','radio','lynn','sky','claro','A las ocho el cielo del observatorio estaba despejado.'],
 ['lynn','Lynn Fox · astrónoma','observatory','house1','store','edgar','sky','niebla','La cúpula quedó envuelta en niebla a las ocho.'],
 ['miles','Miles Kent · técnico','radio','motel','station','vera','radio','activa','A las nueve el receptor de KBF-97 marcaba una portadora estable.'],
 ['vera','Vera Knox · electricista','station','house2','radio','miles','power','cortada','Corté el suministro eléctrico de la torre.'],
 ['clara','Clara Beck · profesora','store','house1','church','ruth','school','cerrada','Los alumnos se marcharon antes del anochecer.'],
 ['sam','Sam Porter · conductor','station','motel','diner','walt','road','libre','La carretera norte estaba despejada.'],
 ['beth','Beth Crane · fotógrafa','motel','cabin','observatory','edgar','sky','niebla','A las ocho fotografié una niebla densa sobre el observatorio.'],
 ['arthur','Arthur Frost · leñador','mill','cabin','store','foreman','mill','abierto','A las nueve seguíamos trabajando dentro del aserradero.'],
 ['diane','Diane Rose · contable','store','house2','diner','ruth','parcel','pendiente','El albarán de Evelyn no está firmado.'],
 ['joseph','Joseph Dale · pescador','cabin','motel','station','sam','road','cortada','Una barrera cerraba el camino norte.'],
 ['olive','Olive Grey · bibliotecaria','church','house1','store','clara','school','abierta','Vi encendida el aula al pasar por delante.'],
 ['hector','Hector Lane · conserje','motel','house2','station','lena','motel','dos','Comprobé el registro de la habitación seis: figuraban dos huéspedes.'],
 ['tess','Tess Quinn · periodista','diner','motel','sheriff','beth','clinic','ocupada','Una ambulancia salió del edificio después de las nueve.'],
 ['victor','Victor Snow · guardabosques','cabin','house2','observatory','joseph','road','cortada','La carretera estaba cerrada por orden del condado.'],
 ['agnes','Agnes Hill · jubilada','church','house1','diner','pastor','bell','sola','Estaba sentada frente a la iglesia. Nadie subió a la torre.'],
 ['louis','Louis Banks · repartidor','store','motel','station','caleb','parcel','entregado','Dejé un paquete sin destinatario en recepción.'],
 ['peter','Peter Young · aprendiz','mill','house2','diner','arthur','mill','cerrado','A las nueve el aserradero estaba cerrado y vacío.'],
 ['helena','Helena Brooks · médica','sheriff','house1','church','june','clinic','vacia','No había pacientes registrados al cierre.'],
 ['noel','Noel Grant · músico','diner','motel','radio','miles','radio','activa','A las nueve la señal de KBF-97 entró por el amplificador.'],
 ['faye','Faye North · archivista','observatory','house1','store','lynn','power','activa','El contador de la torre seguía girando.'],
 ['isaac','Isaac Birch · vigilante','radio','cabin','station','vera','power','cortada','El interruptor principal estaba desconectado.']
];
export const npcs=people.map(([id,description,work,home,leisure,relation,topic,claim,statement],i)=>{
 const original=originalNpcs.find(n=>n.id===id);
 const parts=description.split(' · ');
 return {...original,id,name:original?.name||parts[0],job:original?description:parts[1]||'Ayudante del sheriff',work,home,leisure,relation,topic,claim,statement,
 color:original?.color||[.21+(i%5)*.09,.24+((i*3)%5)*.07,.23+((i*7)%6)*.065],
 line:original?.line||statement,a:original?.a||[0,0],b:original?.b||[0,0],offset:i%10};
});

export const townEvents=[
 {id:'noel',minute:1397,title:'El músico ausente',detail:'El nombre de Noel Grant desaparece del censo a las 23:17.'},
 {id:'isaac',minute:1410,title:'La torre vacía',detail:'Isaac Birch deja de responder a las 23:30.'}
];
export const absent=(n,minute,day=1)=>townEvents.some(e=>e.id===n.id&&(day>1||minute>=e.minute));
export const occurredEvents=(minute,day=1)=>townEvents.filter(e=>day>1||minute>=e.minute);
const topicNames={radio:'Emisión de KBF-97',motel:'Habitación seis',bell:'Campana',mill:'Turno del aserradero',parcel:'Paquete de Evelyn',clinic:'Enfermería',sky:'Cielo del observatorio',power:'Suministro de la torre',school:'Aula',road:'Carretera norte'};
export const topicName=id=>topicNames[id]||id;
export function townPhase(n,minute,day=1){
 const shift=day===1?0:((day*7+n.offset*3)%23)-11,a=1140+n.offset+shift,b=1200+n.offset+shift,c=1300+n.offset+shift,d=1370+n.offset+shift;
 const leisure=day===1?n.leisure:day===2&&n.offset%3===0?'church':day===3&&['road','sky'].includes(n.topic)?'observatory':day===4&&n.offset%3===1?'sheriff':day===5&&n.offset%2===0?'diner':day===6&&n.offset%3===2?'station':day===7&&n.offset%2===0?'church':n.leisure;
 if(absent(n,minute,day))return {kind:'missing',place:null};
 if(minute<a)return {kind:'work',place:n.work};
 if(minute<b)return {kind:'travel',from:n.work,place:leisure,start:a,end:b};
 if(minute<c)return {kind:'leisure',place:leisure};
 if(minute<d)return {kind:'travel',from:leisure,place:n.home,start:c,end:d};
 return {kind:'home',place:n.home};
}
export function residentAnchor(n,id){
 const p=places.find(p=>p.id===id),q=entry(p),i=npcs.indexOf(n),offset=((i%7)-3)*1.25;
 const candidate={x:q.x+offset,z:q.z+Math.floor(i/7)*.8};
 return blocked(candidate.x,candidate.z,.55)?q:candidate;
}
// Bounded, deterministic grid routes. Segment checks also protect off-grid endpoints.
const step=5,limit=145,side=59,gridCache=new Map(),routeCache=new Map();
const gridPoint=k=>({x:(k%side)*step-limit,z:Math.floor(k/side)*step-limit});
const free=k=>{if(!gridCache.has(k)){const p=gridPoint(k);gridCache.set(k,!blocked(p.x,p.z,.8));}return gridCache.get(k);};
function clearSegment(a,b){const length=dist(a,b),count=Math.max(1,Math.ceil(length/.5));for(let i=0;i<=count;i++){const t=i/count;if(blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,.65))return false;}return true;}
function nearestGrid(p){const x=Math.round((p.x+limit)/step),z=Math.round((p.z+limit)/step);let best=null,bestDist=Infinity;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const a=x+i,b=z+j;if(a<0||b<0||a>=side||b>=side)continue;const k=b*side+a,q=gridPoint(k),d=dist(q,p);if(d<bestDist&&free(k)&&clearSegment(p,q)){best=k;bestDist=d;}}return best;}
export function townRoute(a,b){
 if(clearSegment(a,b))return [a,b];
 const start=nearestGrid(a),goal=nearestGrid(b);
 if(start===null||goal===null)return [a];
 const open=new Set([start]),g=new Map([[start,0]]),parent=new Map(),target=gridPoint(goal);
 let found=false;
 while(open.size){
 let k=null,best=Infinity;for(const j of open){const f=g.get(j)+dist(gridPoint(j),target);if(f<best){best=f;k=j;}}
 if(k===goal){found=true;break;}open.delete(k);
 const x=k%side,z=Math.floor(k/side),p=gridPoint(k);
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
 const xx=x+dx,zz=z+dz;if(xx<0||zz<0||xx>=side||zz>=side)continue;const next=zz*side+xx,q=gridPoint(next);
 if(!free(next)||!clearSegment(p,q))continue;const score=g.get(k)+dist(p,q);
 if(score<(g.get(next)??Infinity)){parent.set(next,k);g.set(next,score);open.add(next);}
 }
 }
 if(!found)return [a];const points=[b];for(let k=goal;;k=parent.get(k)){points.push(gridPoint(k));if(k===start)break;}points.push(a);return points.reverse();
}
function routeFor(n,from,to){const key=n.id+':'+from+':'+to;if(!routeCache.has(key)){const points=townRoute(residentAnchor(n,from),residentAnchor(n,to)),segments=[];let total=0;for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],length=dist(a,b);if(length>0){segments.push({a,b,length,start:total});total+=length;}}routeCache.set(key,{points,segments,total});}return routeCache.get(key);}
export function npcPosition(n,minute,day=1){
 const phase=townPhase(n,minute,day);if(phase.kind==='missing'){const p=residentAnchor(n,n.home);return {...p,visible:false,walking:false,heading:0};}
 if(phase.kind!=='travel'){const p=residentAnchor(n,phase.place);return {...p,visible:true,walking:false,heading:0};}
 const route=routeFor(n,phase.from,phase.place),at=clamp((minute-phase.start)/(phase.end-phase.start),0,1)*route.total;
 const seg=route.segments.find(q=>at<=q.start+q.length)||route.segments.at(-1);
 if(!seg)return {...route.points[0],visible:true,walking:false,heading:0};
 const t=clamp((at-seg.start)/seg.length,0,1);
 return {x:seg.a.x+(seg.b.x-seg.a.x)*t,z:seg.a.z+(seg.b.z-seg.a.z)*t,visible:true,walking:true,travel:at,heading:Math.atan2(seg.b.x-seg.a.x,-(seg.b.z-seg.a.z))};
}
// Stationary residents may occupy the connected interiors, with stable, reachable
// slots. Travel remains the original collision-checked exterior route. No new save fields.
const residentSlotCache=new Map();
function residentSlots(id){
 if(residentSlotCache.has(id))return residentSlotCache.get(id);
 const plan=interiorPlan(id),out=[];
 const candidates=[];
 for(const z of [-3,-1,1,3])for(const x of [-2.5,2.5,-4.5,4.5])candidates.push({x,z});
 for(const z of [plan.annex.minZ+3.3,plan.cz,plan.annex.maxZ-2.6])for(const x of [plan.cx,plan.cx+plan.side*1.6])candidates.push({x,z});
 for(const q of candidates){
 if(roomBlocked(id,q.x,q.z,.65)||Math.abs(q.x)<1.5||dist(q,roomEvidence)<3.1||dist(q,roomExit)<3.1||dist(q,plan.exhibit)<2.6||dist(q,plan.switchAt)<2.1||out.some(p=>dist(p,q)<1.65))continue;
 // Ensure an open adjacent standing point, never a trapped decorative model.
 if(![[1,0],[-1,0],[0,1],[0,-1]].some(([x,z])=>!roomBlocked(id,q.x+x,q.z+z,.65)))continue;
 out.push({...q,heading:Math.atan2(-q.x,q.z)});
 }
 residentSlotCache.set(id,out.slice(0,4));return residentSlotCache.get(id);
}
let presenceKey='',presenceCache=new Map();
function indoorAssignments(minute,day){
 const key=day+':'+Math.floor(minute);
 if(key===presenceKey)return presenceCache;
 presenceKey=key;presenceCache=new Map();
 for(const site of places){
 const candidates=npcs.filter(n=>{const p=townPhase(n,minute,day);return p.kind!=='travel'&&p.kind!=='missing'&&p.place===site.id;});
 const slots=residentSlots(site.id);
 // Keep at least one exterior resident at each occupied location with multiple inhabitants.
 const count=Math.min(slots.length,Math.max(1,candidates.length-1),3);
 const ordered=candidates.slice().sort((a,b)=>((npcs.indexOf(a)+day)%npcs.length)-((npcs.indexOf(b)+day)%npcs.length));
 ordered.slice(0,count).forEach((n,i)=>presenceCache.set(n.id,{...slots[i],interior:site.id}));
 }
 return presenceCache;
}
export function residentActivity(n,minute,day=1){
 const phase=townPhase(n,minute,day);
 if(phase.kind==='missing')return 'missing';
 if(phase.kind==='travel')return 'walk';
 if(day>=5&&n.offset%3===0)return 'uneasy';
 if(phase.kind==='work'){if(['diner','motel','store'].includes(n.work))return 'service';if(['mill','station','radio'].includes(n.work))return 'tools';if(['sheriff','observatory'].includes(n.work))return 'paper';return 'watch';}
 if(phase.kind==='home')return 'rest';
 return n.offset%2?'talk':'rest';
}
export const activityName=a=>({missing:'Desaparecido',walk:'Caminando',service:'Atendiendo',paper:'Revisando documentos',tools:'Trabajando',watch:'Vigilando',uneasy:'Inquieto',rest:'Descansando',talk:'Conversando'})[a]||'Esperando';
export function residentPresence(n,minute,day=1){
 const q=npcPosition(n,minute,day),indoor=indoorAssignments(minute,day).get(n.id);
 return indoor?{...q,...indoor,worldX:q.x,worldZ:q.z,visible:false,walking:false,activity:residentActivity(n,minute,day)}:{...q,interior:null,worldX:q.x,worldZ:q.z,activity:residentActivity(n,minute,day)};
}
export function indoorResidents(id,minute,day=1){
 const assigned=indoorAssignments(minute,day);return npcs.filter(n=>assigned.get(n.id)?.interior===id).map(n=>({n,pose:residentPresence(n,minute,day)}));
}
export function nearbyResident(id,p,minute,day=1){
 return indoorResidents(id,minute,day).map(q=>({...q,d:dist(p,q.pose)})).filter(q=>q.d<2.1).sort((a,b)=>a.d-b.d)[0]||null;
}
const nightRemarks=[
 'Esta noche hay demasiadas luces encendidas para un pueblo tan pequeño.',
 'Desde que Noel e Isaac faltan, nadie quiere cerrar los edificios a solas.',
 'El lago parece más tranquilo que ayer. Eso es lo que más me preocupa.',
 'Hoy he tenido que comprobar la fecha dos veces.',
 'Hay voces familiares en la radio. Prefiero no contestar.',
 'He visto el mismo coche pasar por el cruce más de una vez.',
 'Al amanecer quiero que alguien compruebe que seguimos aquí.'
];
export function residentRemark(s,n){
 const a=s.social[n.id],phase=townPhase(n,s.minute,s.day),other=npcs.find(p=>p.id===n.relation);
 const memory=a?.topics.includes('press')?'No he olvidado que cuestionaste mi declaración.':a?.topics.includes('alibi')?'Ya hablamos de aquella noche.':a?.topics.includes('intro')?'Me alegra verte de nuevo.':'No te había visto por aquí.';
 const loss=absent(other,s.minute,s.day)?' No consigo localizar a '+other.name+'.':s.day===1&&s.minute>=1397?' ¿Has oído lo de Noel?':'';
 const trust=(a?.trust||0)>=2?' Si necesitas contrastar mi versión, volveré a escucharte.':'';
 return memory+' '+nightRemarks[Math.max(0,Math.min(6,s.day-1))]+loss+trust;
}
export function residentExchange(n,minute,day=1){
 const p=townPhase(n,minute,day);if(p.kind==='missing'||p.kind==='travel')return null;
 const a=residentPresence(n,minute,day),other=npcs.find(b=>b!==n&&!absent(b,minute,day)&&townPhase(b,minute,day).place===p.place&&townPhase(b,minute,day).kind!=='travel'&&residentPresence(b,minute,day).interior===a.interior);
 return other?{other,lines:[n.name+': '+nightRemarks[day-1],other.name+': '+(day===1?'No demos nada por supuesto.':'Habla más bajo. No quiero que se borre otro nombre.')]}:null;
}
export function residentStatus(n,minute,day=1){
 const p=townPhase(n,minute,day);if(p.kind==='missing')return 'Desaparecido';
 const name=places.find(q=>q.id===p.place)?.name||'Desconocido';
 const q=residentPresence(n,minute,day);return p.kind==='travel'?'En camino a '+name:activityName(q.activity)+' · '+(q.interior?'Dentro de ':'En las inmediaciones de ')+name;
}
export function socialRecord(s,n,kind){
 if(!npcs.includes(n)||absent(n,s.minute,s.day)||!['intro','alibi','press'].includes(kind))return false;
 const a=s.social[n.id]||{trust:0,topics:[]};if(a.topics.includes(kind))return false;
 if(kind==='press'&&!a.topics.includes('alibi'))return false;
 a.topics.push(kind);a.trust=clamp(a.trust+(kind==='press'?-1:1),-2,2);s.social[n.id]=a;
 if(!s.talked.includes(n.id))s.talked.push(n.id);return true;
}
export function contradictions(s){
 const out=[];for(let i=0;i<npcs.length;i++){const a=npcs[i];if(!s.social[a.id]?.topics.includes('alibi'))continue;for(let j=i+1;j<npcs.length;j++){const b=npcs[j];if(a.topic===b.topic&&a.claim!==b.claim&&s.social[b.id]?.topics.includes('alibi'))out.push({a:a.id,b:b.id,topic:a.topic});}}return out;
}
export function advanceTown(s,minutes){if(!Number.isFinite(minutes)||minutes<0)return [];const before=s.minute;s.minute=clamp(before+minutes,1120,1439);return s.day>1?[]:townEvents.filter(e=>e.minute>before&&e.minute<=s.minute);}

export const entry=p=>({x:p.x,z:p.z+p.d/2+2});
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));

export function fresh(deep=false){return {...(deep?{investigationDepth:true,chapterSolutions:{}}:{}),version:1,player:{x:-7,z:32,heading:-.97},car:{x:-6,z:27,heading:0},driving:false,minute:1120,fuel:100,clues:[],investigationVersion:2,extras:[],deductions:[],guided:false,talked:[],social:{},tracked:null,lights:true,ending:null,day:1,caseFiles:[],choices:[],campaignEnding:null,sanity:100,anomalyLog:[],roadLoops:0,secrets:[],sideCases:[]};}

export const extraClues=[
 {id:'ledger',place:'store',title:'Libro de entregas',kind:'DOCUMENTO',detail:'25 DIC · Evelyn Mercer · paquete 97. La casilla de entrega está en blanco. La firma de recepción fue tachada.',hint:'La tienda general conserva el libro de entregas.'},
 {id:'bellnote',place:'church',title:'Registro de campanas',kind:'DOCUMENTO',detail:'23:17 aparece escrito en siete páginas consecutivas. Las anotaciones más antiguas tienen veinte años.',hint:'Consulta la mesa de la sacristía.'},
 {id:'skylog',place:'observatory',title:'Registro del cielo',kind:'DOCUMENTO',detail:'En la placa de observación falta una región circular de estrellas. La anotación indica una perturbación a 97.4 MHz.',hint:'Revisa los registros del observatorio.'},
 {id:'mapnote',place:'cabin',title:'Mapa de líneas enterradas',kind:'MAPA',detail:'Una línea de cable conecta el aserradero con la torre KBF-97. Junto al lago se lee: NO RESPONDER DOS VECES.',hint:'La cabaña del lago guarda un mapa.'},
 {id:'powerlog',place:'house2',title:'Parte eléctrico',kind:'DOCUMENTO',detail:'El circuito de KBF-97 figura desconectado, pero un contador aislado registra consumo. No identifica la fuente.',hint:'Busca el parte eléctrico en casa de los Voss.'}
];
export const deductionRules=[
 {id:'time',title:'La hora imposible',question:'¿Qué relaciona las dos fechas?',pair:['tape','receipt'],options:['La señal anticipa sucesos','El motel cobra dos veces','La cinta pertenece al sheriff'],correct:0,result:'El casete y el recibo comparten las 23:17, pero uno contiene una fecha futura. La hipótesis es una transmisión fuera del orden temporal.'},
 {id:'source',title:'Origen de la frecuencia',question:'¿Dónde se concentra la conexión física?',pair:['report','photo'],options:['La iglesia','KBF-97 y el aserradero','El motel'],correct:1,result:'El informe contiene 97.4 MHz y la fotografía conduce desde el aserradero a KBF-97. La torre es el siguiente punto de investigación.'},
 {id:'power',title:'Una emisión sin suministro',question:'¿Qué hipótesis permiten estos registros?',pair:['powerlog','skylog'],options:['La radio está necesariamente averiada','La fuente eléctrica está identificada','Existe una perturbación asociada a la frecuencia pese al corte'],correct:2,result:'El parte eléctrico y el registro astronómico sostienen una anomalía, pero no identifican su causa.'},
 {id:'pattern',title:'Un patrón recurrente',question:'¿Qué relación sugieren estos documentos?',pair:['bellnote','tape'],options:['Las 23:17 se repiten en distintas fuentes','Las campanas nunca sonaron','La cinta fue grabada en la iglesia'],correct:0,result:'El registro de campanas y el casete repiten la misma hora. Todavía no prueban quién controla la señal.'}
];
export const hasEvidence=(s,id)=>s.clues.includes(id)||s.extras.includes(id);
export function canCollect(s,id){
 if(!clues.some(c=>c.id===id)||s.clues.includes(id))return false;
 if(id==='photo')return s.clues.includes('report')||s.clues.includes('receipt');
 if(id==='signal')return ['tape','receipt','report','photo'].every(k=>s.clues.includes(k))&&['time','source'].every(k=>s.deductions.includes(k));
 return true;
}
export const availableClues=s=>clues.filter(c=>canCollect(s,c.id));
export function nextClue(s){return availableClues(s)[0]||null;}
export const chapterReady=s=>clues.every(c=>s.clues.includes(c.id))&&['time','source'].every(k=>s.deductions.includes(k));
export function collect(s,id){if(!canCollect(s,id))return false;s.clues.push(id);s.clues.sort((a,b)=>clues.findIndex(c=>c.id===a)-clues.findIndex(c=>c.id===b));return true;}
export function collectExtra(s,id,place){if(!extraClues.some(c=>c.id===id&&c.place===place)||s.extras.includes(id))return false;s.extras.push(id);s.extras.sort((a,b)=>extraClues.findIndex(c=>c.id===a)-extraClues.findIndex(c=>c.id===b));return true;}
export function solveDeduction(s,id,a,b,answer){
 const rule=deductionRules.find(d=>d.id===id);
 if(!rule||s.deductions.includes(id)||a===b||!hasEvidence(s,a)||!hasEvidence(s,b)||!rule.pair.every(k=>k===a||k===b)||answer!==rule.correct)return false;
 s.deductions.push(id);s.deductions.sort((a,b)=>deductionRules.findIndex(d=>d.id===a)-deductionRules.findIndex(d=>d.id===b));return true;
}
export function normalizeInvestigation(f,s){
 if(s.investigationVersion!==2){
  // Old saves had a fixed prefix, and a collected signal already implied completion.
  for(const c of clues){if(!s.clues.includes(c.id))break;if(c.id==='signal'){f.deductions=['time','source'];}collect(f,c.id);}
  return;
 }
 for(const c of extraClues)if(Array.isArray(s.extras)&&s.extras.includes(c.id))collectExtra(f,c.id,c.place);
 for(const id of ['tape','receipt','report','photo'])if(s.clues.includes(id))collect(f,id);
 for(const d of deductionRules)if(Array.isArray(s.deductions)&&s.deductions.includes(d.id))solveDeduction(f,d.id,...d.pair,d.correct);
 if(s.clues.includes('signal'))collect(f,'signal');
 f.guided=s.guided===true;
}

export function blocked(x,z,r=.55){return Math.abs(x)>BOUNDS-r||Math.abs(z)>BOUNDS-r||places.some(p=>Math.abs(x-p.x)<p.w/2+r&&Math.abs(z-p.z)<p.d/2+r)||((x-112)**2+(z-100)**2<23**2);}
export function move(o,dx,dz,r=.55){if(!blocked(o.x+dx,o.z,r))o.x+=dx;if(!blocked(o.x,o.z+dz,r))o.z+=dz;}
export function loadState(raw){try{const s=JSON.parse(raw);if(!s||s.version!==1||!Array.isArray(s.clues)||!Array.isArray(s.talked))return null;const f=fresh(s.investigationDepth===true);for(const k of ['player','car']){const p=s[k];if(!p||![p.x,p.z,p.heading].every(Number.isFinite)||blocked(p.x,p.z,k==='car'?1.5:.55))return null;f[k]={x:p.x,z:p.z,heading:p.heading};}f.minute=Number.isFinite(s.minute)?clamp(s.minute,1120,1439):1120;f.fuel=Number.isFinite(s.fuel)?clamp(s.fuel,0,100):100;f.driving=s.driving===true;f.lights=s.lights!==false;normalizeInvestigation(f,s);f.talked=npcs.filter(n=>s.talked.includes(n.id)).map(n=>n.id);for(const n of npcs){const a=s.social?.[n.id];if(!a||!Array.isArray(a.topics))continue;const topics=['intro','alibi','press'].filter(k=>a.topics.includes(k));if(!topics.includes('alibi')&&topics.includes('press'))topics.splice(topics.indexOf('press'),1);if(topics.length){f.social[n.id]={topics,trust:clamp(topics.reduce((v,k)=>v+(k==='press'?-1:1),0),-2,2)};if(!f.talked.includes(n.id))f.talked.push(n.id);}}f.tracked=f.talked.includes(s.tracked)&&!absent(npcs.find(n=>n.id===s.tracked),f.minute)?s.tracked:null;f.ending=chapterReady(f)&&['broadcast','silence'].includes(s.ending)?s.ending:null;f.driving=false;normalizeCampaign(f,s);f.minute=Number.isFinite(s.minute)?clamp(s.minute,1120,1439):1120;f.driving=s.driving===true;f.tracked=f.talked.includes(s.tracked)&&!absent(npcs.find(n=>n.id===s.tracked),f.minute,f.day)?s.tracked:null;normalizeHorror(f,s);if(f.day===1)normalizeSecrets(f,s);return f;}catch{return null;}}

export const chapters=[
 {day:2,title:'Los nombres que faltan',intro:'En la recepción del motel hay una llave sin habitación. Mara recuerda a Noel, pero su nombre ha desaparecido de todas las listas.',files:[
 ['register','motel','Registro sin habitación','El registro conserva la presión de una firma borrada: Noel Grant. La tinta visible identifica a Evelyn como huésped de una habitación inexistente.'],
 ['census','sheriff','Censo corregido','La lista de habitantes baja de 35 a 33. Al trasluz aparecen dos números de expediente, ambos fechados el 31 de diciembre.'],
 ['song','diner','Partitura de Noel','La última estrofa contiene la secuencia 97-04 y un dibujo del campanario. Al margen, Noel escribió: si me olvidan, preguntad a mi hermana.']],
 decision:'¿Qué haces con los nombres recuperados?',options:[['share','Compartirlos con los habitantes','Mara copia los nombres en servilletas y los reparte.'],['hide','Guardar el original en secreto','Proteges el registro, pero el pueblo sigue sin saber a quién ha perdido.']]},
 {day:3,title:'La nieve bajo el agua',intro:'La nieve del lago cae hacia arriba. Una corriente de aire recorre los cables enterrados aunque la torre permanece aislada.',files:[
 ['depth','cabin','Cuaderno de profundidad','La sonda registra una profundidad imposible: la señal tarda exactamente diecisiete segundos en regresar.'],
 ['wire','mill','Bobina de cobre','El cable de la torre se divide bajo el aserradero. Un ramal llega al lago y otro al observatorio.'],
 ['plate','observatory','Placa invertida','La placa muestra el pueblo reflejado donde deberían estar las estrellas. Un punto coincide con la habitación seis.']],
 decision:'¿Qué ruta de investigación priorizas?',options:[['lake','Examinar la anomalía del lago','La conexión con Evelyn parece más intensa junto al agua.'],['tower','Documentar la red de la torre','La ruta del cobre permite aislar mejor el origen de la señal.']]},
 {day:4,title:'El día que no ocurrió',intro:'Todos aseguran que ayer fue martes. El calendario de la iglesia tiene una página en blanco; tu reloj conserva veinticuatro horas que nadie recuerda.',files:[
 ['calendar','church','Calendario sin fecha','La hoja arrancada conserva una anotación: ensayo de evacuación, 23:17. El mismo aviso se repite desde 1979.'],
 ['dispatch','store','Orden de suministro','Treinta y cinco mantas se enviaron a un refugio que no existe en el plano oficial. El recibo lleva la firma de Voss.'],
 ['letter','house2','Carta de Voss','Voss admite que ocultó los primeros casos. Cree que recordar a los desaparecidos alimenta la señal, pero no presenta pruebas.']],
 decision:'¿Cómo respondes a la confesión?',options:[['confront','Exigir que Voss reconozca lo ocurrido','Voss acepta entregar sus documentos, aunque teme la reacción del pueblo.'],['protect','Preservar su confidencialidad','Voss coopera en privado; los habitantes no conocen aún su papel.']]},
 {day:5,title:'La voz prestada',intro:'Una voz idéntica a Evelyn llama desde una radio desconectada. Pronuncia nombres que solo tu hermana podía conocer, pero confunde un recuerdo de infancia.',files:[
 ['memory','house1','Recuerdo de infancia','Una postal de Mara confirma que Evelyn nunca estuvo en el lugar descrito por la voz.'],
 ['reel','radio','Bobina de voces','La bobina mezcla voces de personas ausentes. Entre los cortes aparece una frase que Evelyn grabó antes de desaparecer.'],
 ['receipt2','station','Registro del generador','El generador estuvo parado durante la transmisión. La energía de la señal sigue sin explicación.']],
 decision:'¿Cómo respondes a la voz?',options:[['listen','Escuchar sin responder','Anotas las contradicciones y conservas una distancia prudente.'],['answer','Responder con un recuerdo verdadero','La voz repite tu recuerdo, pero una segunda voz pronuncia tu nombre.']]},
 {day:6,title:'La frontera del valle',intro:'El camino norte vuelve al mismo cruce. Una silueta se dibuja en el horizonte, donde las luces de la carretera deberían terminar.',files:[
 ['roadlog','station','Diario de la carretera','Tres conductores regresaron por el mismo camino sin dar la vuelta. Todos oyeron los tres pulsos.'],
 ['evac','sheriff','Plan del refugio','El refugio de emergencia es la antigua sala del aserradero. El plan permite reunir a los vecinos antes de la transmisión.'],
 ['anchor','church','Lista de anclaje','Los nombres leídos en voz alta mantienen su forma en el papel mientras la señal aumenta.']],
 decision:'¿Qué proteges primero?',options:[['rescue','Reunir a los vecinos','Los habitantes preparan el refugio con una lista de nombres.'],['isolate','Aislar la red de transmisión','Preparas el corte de la red, pero el refugio queda sin supervisión.']]},
 {day:7,title:'La última víspera',intro:'Es 31 de diciembre de 1999. El valle parece suspendido entre dos inviernos. El nombre de Daniel ya figura en la cinta.',files:[
 ['origin','observatory','Cuaderno de 1979','La primera transmisión no creó la anomalía: intentó medirla. Los registros advierten que una respuesta puede prolongar el contacto.'],
 ['evelyn','cabin','Última nota de Evelyn','No confundas mi voz con mi presencia. Si puedes conservar nuestros nombres, hazlo. Si no, sal del valle.'],
 ['switch','radio','Esquema de desconexión','El esquema ofrece dos procedimientos: transmitir la lista de nombres una sola vez o desconectar los ramales simultáneamente.']],
 decision:'La última frecuencia exige una elección.',options:[['remember','Transmitir los nombres','Intentas conservar la memoria de los ausentes.'],['cut','Cortar definitivamente la red','Intentas cerrar el contacto con lo que hay al otro lado.']]}
];
export const currentChapter=s=>chapters.find(c=>c.day===s.day)||null;
export const chapterFiles=s=>{const c=currentChapter(s);return c?c.files.filter(f=>!s.caseFiles.includes(f[0])):[];};
export const dailyReady=s=>!!currentChapter(s)&&chapterFiles(s).length===0;
export function collectCase(s,id,place){const f=chapterFiles(s).find(f=>f[0]===id&&f[1]===place);if(!f||s.campaignEnding)return false;s.caseFiles.push(id);s.caseFiles.sort((a,b)=>chapters.flatMap(c=>c.files).findIndex(f=>f[0]===a)-chapters.flatMap(c=>c.files).findIndex(f=>f[0]===b));return true;}
export function campaignResult(s){if(s.day!==7||!dailyReady(s)||s.choices.length!==6)return null;const p=new Map(s.choices.map(c=>[c.day,c.choice]));if(p.get(7)==='reconcile')return 'reconcile';if(p.get(7)==='release')return 'release';if(p.get(7)==='remember')return p.get(2)==='share'&&p.get(6)==='rescue'?'memory':'echo';return p.get(3)==='tower'&&p.get(6)==='isolate'?'escape':'silence';}
export function submitInvestigation(s,values){if(s.day<2||!dailyReady(s)||s.campaignEnding||s.choices.some(c=>c.day===s.day)||!validateInvestigation(s.day,values).ok)return false;if(!s.chapterSolutions)s.chapterSolutions={};s.chapterSolutions[s.day]=values.slice();return true;}
export function chooseDay(s,id){const c=currentChapter(s);if(!c||!dailyReady(s)||investigationRequired(s)||s.campaignEnding||s.choices.some(x=>x.day===s.day)||![...c.options,...secretEndingOptions(s)].some(o=>o[0]===id))return false;s.choices.push({day:s.day,choice:id});if(s.day===7)s.campaignEnding=campaignResult(s);return true;}
export function nextDay(s){if(s.day===1?!s.ending:!s.choices.some(c=>c.day===s.day))return false;if(s.day>=7||s.campaignEnding)return false;if(s.driving&&!exitVehicle(s))return false;s.day++;recoverSanity(s);s.minute=1120;s.driving=false;s.tracked=null;return true;}
export const campaignEndings={
 memory:['Los nombres permanecen','La lista circula entre los vecinos. Al amanecer, la habitación seis vuelve a tener puerta. Evelyn no regresa, pero nadie vuelve a negar que existió.'],
 echo:['La voz del invierno','La frecuencia conserva los nombres, pero nadie puede distinguir los recuerdos propios de los prestados. El valle sigue emitiendo.'],
 escape:['La carretera abierta','La red queda aislada. Por primera vez la carretera conduce fuera del valle. Daniel conserva el expediente y la última nota de Evelyn.'],
 silence:['La nieve sin memoria','La torre enmudece, pero los nombres que nadie protegió se borran lentamente. Daniel se marcha sin saber a quién ha dejado atrás.'],
 reconcile:['El recuerdo verdadero','Daniel pronuncia los nombres una última vez fuera del transmisor. La cinta queda en silencio. La historia de Evelyn permanece en manos de quienes la conocieron.'],
 release:['El valle liberado','Los ramales se separan. Los vecinos salen juntos por la vía de mantenimiento. El archivo conserva cada nombre y ninguna voz responde desde la nieve.']
};
export function normalizeCampaign(f,s){
 if(!f.ending)return;
 const target=Number.isInteger(s.day)?clamp(s.day,1,7):1;
 const ids=Array.isArray(s.caseFiles)?s.caseFiles:[],choices=Array.isArray(s.choices)?s.choices:[];
 while(f.day<target){
 if(!nextDay(f))break;
 const c=currentChapter(f);
 for(const file of c.files)if(ids.includes(file[0]))collectCase(f,file[0],file[1]);
 normalizeSecrets(f,s);
 if(dailyReady(f)&&validateInvestigation(f.day,s.chapterSolutions?.[f.day]).ok){if(!f.chapterSolutions)f.chapterSolutions={};f.chapterSolutions[f.day]=s.chapterSolutions[f.day].slice();}
 const choice=choices.find(x=>x&&x.day===f.day);
 if(choice)chooseDay(f,choice.choice);
 }
}
export const residentMinute=s=>s.minute;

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
 return !props||!inInterior(id,x,z,r)||
 [...props,...interiorPlan(id).props,[0,-6.8,2.8,1.3]].some(([a,b,w,d])=>Math.abs(x-a)<w/2+r&&Math.abs(z-b)<d/2+r);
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

export const anomalies=[
 {id:'shadow',day:1,x:-12,z:30,radius:12,title:'El huésped sin rostro',kind:'figure',detail:'Una figura permanece inmóvil bajo la nieve. Su sombra apunta hacia una luz que no existe.',cost:8},
 {id:'echo',day:2,x:30,z:8,radius:15,title:'La voz sin boca',kind:'figure',detail:'La figura mueve la cabeza antes de que su voz llegue. Pronuncia el nombre de Noel, pero su cara permanece vacía.',cost:10},
 {id:'lake',day:3,x:85,z:100,radius:15,title:'Nieve invertida',kind:'column',detail:'Los copos ascienden desde la orilla. Un reflejo permanece en el aire cuando apartas la mirada del lago.',cost:12},
 {id:'clock',day:4,x:75,z:-1,radius:13,title:'El reloj inmóvil',kind:'ring',detail:'Durante un instante las agujas de todos los relojes coinciden en las 23:17.',cost:12},
 {id:'borrowed',day:5,x:12,z:-93,radius:17,title:'La silueta prestada',kind:'figure',detail:'La silueta se parece a Evelyn, pero se deshace antes de que puedas distinguir su rostro.',cost:15},
 {id:'loop',day:6,x:0,z:-135,radius:16,title:'El camino repetido',kind:'ring',detail:'El mismo poste aparece dos veces. Si cruzas voluntariamente la distorsión regresarás al cruce del pueblo.',cost:14},
 {id:'threshold',day:7,x:8,z:-96,radius:18,title:'El umbral de KBF-97',kind:'column',detail:'Una columna de oscuridad atraviesa la nieve. Los tres pulsos parecen llegar desde todas las direcciones.',cost:18}
];
export const horrorWeather=['NIEVE · −4 °C','BRUMA · −5 °C','NIEVE INVERSA · −6 °C','NIEBLA · −7 °C','VENTISCA · −8 °C','NIEBLA DENSA · −9 °C','NOCHE INMÓVIL · −10 °C'];
export function activeAnomalies(s){return anomalies.filter(a=>a.day===s.day&&!s.campaignEnding);}
export function nearbyAnomaly(s,p){return activeAnomalies(s).find(a=>dist(a,p)<=a.radius)||null;}
export function observeAnomaly(s,id,p){const a=activeAnomalies(s).find(a=>a.id===id);if(!a||s.anomalyLog.includes(id)||s.driving||dist(a,p)>a.radius)return false;s.anomalyLog.push(id);s.sanity=clamp(s.sanity-a.cost,15,100);return true;}
export function safeHorror(s,p,indoors=false){return indoors||(!nearbyAnomaly(s,p)&&s.lights&&!s.driving&&places.some(q=>['motel','diner','church'].includes(q.id)&&dist(p,entry(q))<8));}
export function horrorTick(s,dt,p,indoors=false){
 if(!Number.isFinite(dt)||dt<=0||s.campaignEnding)return;
 const a=indoors?null:nearbyAnomaly(s,p),delta=a?-(s.lights?.38:1.1)*(1+s.day*.12):safeHorror(s,p,indoors)?1.8:0;
 s.sanity=clamp(s.sanity+delta*Math.min(dt,.25),15,100);
}
export function recoverSanity(s){s.sanity=clamp(s.sanity+25,15,100);}
export function crossLoop(s){const a=activeAnomalies(s).find(q=>q.id==='loop'),p=s.driving?s.car:s.player;if(!a||dist(a,p)>a.radius||s.roadLoops>=1)return false;const target={x:0,z:-10,heading:Math.PI};if(blocked(target.x,target.z,s.driving?1.5:.55))return false;Object.assign(p,target);s.roadLoops++;s.sanity=clamp(s.sanity-10,15,100);return true;}
export function normalizeHorror(f,s){f.sanity=Number.isFinite(s.sanity)?clamp(s.sanity,15,100):100;f.anomalyLog=anomalies.filter(a=>a.day<=f.day&&Array.isArray(s.anomalyLog)&&s.anomalyLog.includes(a.id)).map(a=>a.id);f.roadLoops=f.day>=6&&s.roadLoops===1?1:0;}

export const secretFiles=[
 {id:'key',place:'motel',day:2,title:'Llave sin número',detail:'Detrás del registro hay una llave con las iniciales E.M. El metal está tibio. Pertenecía a la habitación seis.'},
 {id:'noel',place:'diner',day:2,title:'La segunda estrofa',detail:'La hoja de Noel conserva una dedicatoria a su hermana y una coordenada de la orilla del lago.'},
 {id:'glass',place:'cabin',day:3,title:'Cristal de la orilla',detail:'El cristal conserva un reflejo de dos personas aunque estés solo. El marco lleva la inscripción E.M.'},
 {id:'negative',place:'observatory',day:3,title:'Negativo de 1979',detail:'La imagen contiene la torre antes de su construcción. Un punto oscuro coincide con la frecuencia de calibración.'},
 {id:'ledger2',place:'house2',day:4,title:'Cuaderno de los Voss',detail:'Una nota marginal separa los nombres de las voces. La lista nunca debe transmitirse dos veces.'},
 {id:'coil',place:'mill',day:4,title:'Bobina de calibración',detail:'Un componente aislado lleva tres marcas de fábrica. Coinciden con el patrón del casete.'},
 {id:'postcard',place:'house1',day:5,title:'Postal sin remitente',detail:'Evelyn escribió una frase que nunca dijo en la grabación. Es una forma de reconocer una memoria auténtica.'},
 {id:'relay',place:'station',day:5,title:'Relé de aislamiento',detail:'El componente permite separar la red de la torre de la red de suministro del valle.'},
 {id:'rollcall',place:'church',day:6,title:'Lista de los ausentes',detail:'Los nombres de Noel e Isaac siguen escritos en el reverso de una página del himnario.'},
 {id:'route',place:'sheriff',day:6,title:'Ruta de evacuación alternativa',detail:'El plano señala una vía de mantenimiento que no atraviesa el cruce repetido.'},
 {id:'letter7',place:'cabin',day:7,title:'Carta que no fue enviada',detail:'Evelyn pide que Daniel conserve su historia sin intentar devolverla a una forma que ya no reconoce.'},
 {id:'phase',place:'radio',day:7,title:'Diagrama de fase',detail:'El diagrama permite distinguir el pulso de calibración de la repetición de las voces.'}
];
export const sideMissions=[
 {id:'evelyn-memory',title:'La memoria de Evelyn',need:['key','glass','postcard','letter7'],place:'cabin',day:7,reward:'Una forma de conservar la memoria de Evelyn sin repetir la llamada.'},
 {id:'noel-song',title:'La canción que nadie recuerda',need:['noel','ledger2','rollcall'],place:'diner',day:6,reward:'Los nombres de Noel e Isaac quedan documentados.'},
 {id:'quiet-network',title:'La red silenciosa',need:['negative','coil','relay','route','phase'],place:'radio',day:7,reward:'Un procedimiento alternativo de desconexión de la red.'}
];
export const availableSecrets=(s,place)=>secretFiles.filter(q=>q.day<=s.day&&q.place===place&&!s.secrets.includes(q.id)&&!s.campaignEnding);
export function collectSecret(s,id,place){if(!availableSecrets(s,place).some(q=>q.id===id))return false;s.secrets.push(id);s.secrets.sort((a,b)=>secretFiles.findIndex(q=>q.id===a)-secretFiles.findIndex(q=>q.id===b));return true;}
export function completeSideCase(s,id,place){const q=sideMissions.find(x=>x.id===id);if(!q||s.campaignEnding||q.place!==place||s.day<q.day||s.sideCases.includes(id)||!q.need.every(k=>s.secrets.includes(k)))return false;s.sideCases.push(id);s.sideCases.sort((a,b)=>sideMissions.findIndex(q=>q.id===a)-sideMissions.findIndex(q=>q.id===b));return true;}
export function secretEndingOptions(s){if(s.day!==7||!dailyReady(s)||s.campaignEnding)return [];const out=[];if(s.sideCases.includes('evelyn-memory')&&s.sideCases.includes('noel-song')&&s.ending==='broadcast')out.push(['reconcile','Conservar los recuerdos sin volver a llamar','Los recuerdos quedan en el valle sin que la voz pueda apropiarse de ellos.']);if(s.sideCases.includes('quiet-network')&&s.sideCases.includes('noel-song')&&s.ending==='silence')out.push(['release','Desacoplar la red y liberar los nombres','La red se apaga sin borrar el registro de los ausentes.']);return out;}
export function normalizeSecrets(f,s){const ids=Array.isArray(s.secrets)?s.secrets:[],cases=Array.isArray(s.sideCases)?s.sideCases:[];for(const q of secretFiles)if(q.day<=f.day&&ids.includes(q.id))collectSecret(f,q.id,q.place);for(const q of sideMissions)if(cases.includes(q.id))completeSideCase(f,q.id,q.place);}

export function exitVehicle(s){
 if(!s.driving)return true;
 const h=s.car.heading;
 for(const d of [2.1,3.2,4.4,6]){
  const choices=[{x:s.car.x+Math.cos(h)*d,z:s.car.z-Math.sin(h)*d},{x:s.car.x-Math.cos(h)*d,z:s.car.z+Math.sin(h)*d},{x:s.car.x+Math.sin(h)*(d+1.2),z:s.car.z-Math.cos(h)*(d+1.2)},{x:s.car.x-Math.sin(h)*(d+1.2),z:s.car.z+Math.cos(h)*(d+1.2)}];
  const p=choices.find(q=>!blocked(q.x,q.z));if(p){s.player={...p,heading:h};s.driving=false;return true;}
 }
 return false;
}
export function normalizeDisplay(raw){return {quality:['classic','sharp','cinematic','low'].includes(raw?.quality)?raw.quality:'classic',effects:raw?.effects!==false,mouse:raw?.mouse!==false};}
export function gamepadEdges(previous,buttons){const current=Array.from(buttons||[],b=>!!b?.pressed);return {current,pressed:current.flatMap((on,i)=>on&&!previous[i]?[i]:[])};}
export function simulationSteps(elapsed){if(!Number.isFinite(elapsed)||elapsed<=0)return [];const total=Math.min(.2,elapsed),n=Math.ceil(total/.05);return Array(n).fill(total/n);}

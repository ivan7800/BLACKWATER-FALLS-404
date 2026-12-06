export const VERSION='1.0.0-rc.4';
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
export const absent=(n,minute)=>townEvents.some(e=>e.id===n.id&&minute>=e.minute);
export const occurredEvents=minute=>townEvents.filter(e=>minute>=e.minute);
const topicNames={radio:'Emisión de KBF-97',motel:'Habitación seis',bell:'Campana',mill:'Turno del aserradero',parcel:'Paquete de Evelyn',clinic:'Enfermería',sky:'Cielo del observatorio',power:'Suministro de la torre',school:'Aula',road:'Carretera norte'};
export const topicName=id=>topicNames[id]||id;
export function townPhase(n,minute){
 const a=1140+n.offset,b=1200+n.offset,c=1300+n.offset,d=1370+n.offset;
 if(absent(n,minute))return {kind:'missing',place:null};
 if(minute<a)return {kind:'work',place:n.work};
 if(minute<b)return {kind:'travel',from:n.work,place:n.leisure,start:a,end:b};
 if(minute<c)return {kind:'leisure',place:n.leisure};
 if(minute<d)return {kind:'travel',from:n.leisure,place:n.home,start:c,end:d};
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
export function npcPosition(n,minute){
 const phase=townPhase(n,minute);if(phase.kind==='missing'){const p=residentAnchor(n,n.home);return {...p,visible:false,walking:false,heading:0};}
 if(phase.kind!=='travel'){const p=residentAnchor(n,phase.place);return {...p,visible:true,walking:false,heading:0};}
 const route=routeFor(n,phase.from,phase.place),at=clamp((minute-phase.start)/(phase.end-phase.start),0,1)*route.total;
 const seg=route.segments.find(q=>at<=q.start+q.length)||route.segments.at(-1);
 if(!seg)return {...route.points[0],visible:true,walking:false,heading:0};
 const t=clamp((at-seg.start)/seg.length,0,1);
 return {x:seg.a.x+(seg.b.x-seg.a.x)*t,z:seg.a.z+(seg.b.z-seg.a.z)*t,visible:true,walking:true,heading:Math.atan2(seg.b.x-seg.a.x,-(seg.b.z-seg.a.z))};
}
export function residentStatus(n,minute){
 const p=townPhase(n,minute);if(p.kind==='missing')return 'Desaparecido';
 const name=places.find(q=>q.id===p.place)?.name||'Desconocido';
 return ({work:'Trabajando cerca de ',travel:'En camino a ',leisure:'Descanso cerca de ',home:'En las inmediaciones de su alojamiento: '})[p.kind]+name;
}
export function socialRecord(s,n,kind){
 if(!npcs.includes(n)||absent(n,s.minute)||!['intro','alibi','press'].includes(kind))return false;
 const a=s.social[n.id]||{trust:0,topics:[]};if(a.topics.includes(kind))return false;
 if(kind==='press'&&!a.topics.includes('alibi'))return false;
 a.topics.push(kind);a.trust=clamp(a.trust+(kind==='press'?-1:1),-2,2);s.social[n.id]=a;
 if(!s.talked.includes(n.id))s.talked.push(n.id);return true;
}
export function contradictions(s){
 const out=[];for(let i=0;i<npcs.length;i++){const a=npcs[i];if(!s.social[a.id]?.topics.includes('alibi'))continue;for(let j=i+1;j<npcs.length;j++){const b=npcs[j];if(a.topic===b.topic&&a.claim!==b.claim&&s.social[b.id]?.topics.includes('alibi'))out.push({a:a.id,b:b.id,topic:a.topic});}}return out;
}
export function advanceTown(s,minutes){if(!Number.isFinite(minutes)||minutes<0)return [];const before=s.minute;s.minute=clamp(before+minutes,1120,1439);return townEvents.filter(e=>e.minute>before&&e.minute<=s.minute);}

export const entry=p=>({x:p.x,z:p.z+p.d/2+2});
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));

export function fresh(){return {version:1,player:{x:-7,z:32,heading:-.97},car:{x:-6,z:27,heading:0},driving:false,minute:1120,fuel:100,clues:[],investigationVersion:2,extras:[],deductions:[],guided:false,talked:[],social:{},tracked:null,lights:true,ending:null};}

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
export function loadState(raw){try{const s=JSON.parse(raw);if(!s||s.version!==1||!Array.isArray(s.clues)||!Array.isArray(s.talked))return null;const f=fresh();for(const k of ['player','car']){const p=s[k];if(!p||![p.x,p.z,p.heading].every(Number.isFinite)||blocked(p.x,p.z,k==='car'?1.5:.55))return null;f[k]={x:p.x,z:p.z,heading:p.heading};}f.minute=Number.isFinite(s.minute)?clamp(s.minute,1120,1439):1120;f.fuel=Number.isFinite(s.fuel)?clamp(s.fuel,0,100):100;f.driving=s.driving===true;f.lights=s.lights!==false;normalizeInvestigation(f,s);f.talked=npcs.filter(n=>s.talked.includes(n.id)).map(n=>n.id);for(const n of npcs){const a=s.social?.[n.id];if(!a||!Array.isArray(a.topics))continue;const topics=['intro','alibi','press'].filter(k=>a.topics.includes(k));if(!topics.includes('alibi')&&topics.includes('press'))topics.splice(topics.indexOf('press'),1);if(topics.length){f.social[n.id]={topics,trust:clamp(topics.reduce((v,k)=>v+(k==='press'?-1:1),0),-2,2)};if(!f.talked.includes(n.id))f.talked.push(n.id);}}f.tracked=f.talked.includes(s.tracked)&&!absent(npcs.find(n=>n.id===s.tracked),f.minute)?s.tracked:null;f.ending=chapterReady(f)&&['broadcast','silence'].includes(s.ending)?s.ending:null;return f;}catch{return null;}}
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

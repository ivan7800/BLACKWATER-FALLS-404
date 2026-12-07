
/* RC15: deterministic, optional atmospheric events; no persistent schema change. */
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const point=(a,i)=>({x:a.x+Math.cos((i-1)*Math.PI/4)*3.8,z:a.z+Math.sin((i-1)*Math.PI/4)*3.8});
export const encounterText={shadow:'Las huellas se interrumpen cuando apartas la mirada.',echo:'El eco responde desde otra posición.',lake:'Los copos ascienden alrededor de una figura suspendida.',clock:'El círculo marca las 23:17.',borrowed:'La silueta de Evelyn alterna con una presencia sin rostro.',loop:'Dos postes muestran la misma marca.',threshold:'Tres pulsos recorren una abertura negra.'};
const entries=[
 ['motel','tracks','Huellas sin dueño','Un segundo par de huellas acaba detrás de ti.'],
 ['diner','phone','El teléfono vacío','Suena un teléfono. Nadie responde al otro lado.'],
 ['cabin','reflection','Reflejo adelantado','En el hielo aparece una sombra que aún no ha pasado.'],
 ['sheriff','clock','La fecha borrada','El calendario parece perder su día.'],
 ['house2','voice','La voz del otro lado','Una voz conocida parece venir de una habitación vacía.'],
 ['station','post','El poste repetido','La misma marca aparece dos veces en la carretera.'],
 ['radio','pulse','Tres pulsos','Tres golpes secos atraviesan la nieve inmóvil.']
];
export function incidentForDay(day){const e=entries[day-1];return e?{day,place:e[0],type:e[1],title:e[2],detail:e[3]}:null;}
export function newPhenomena(day=0){return {day,age:0,away:0,slot:0,encounter:null,event:null,fired:false,cooldown:0};}
export function lookingAt(p,heading,q){const dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz);return len<.1||(Math.sin(heading)*dx-Math.cos(heading)*dz)/len>.5;}
export function visualPosition(a,m,blocked){if(!m||m.encounter!==a.id||!m.slot)return {x:a.x,z:a.z};const q=point(a,m.slot);return blocked(q.x,q.z,.65)?{x:a.x,z:a.z}:q;}
export function tickPhenomena(m,{day,ended=false,active=true,indoors=false,driving=false,player,heading=0,anomaly=null,site=null,effects=true},dt,blocked){
 if(m.day!==day)Object.assign(m,newPhenomena(day));
 if(!active||ended||!player||!Number.isFinite(dt)||dt<=0)return null;
 dt=Math.min(.1,dt);m.age+=dt;m.cooldown=Math.max(0,m.cooldown-dt);
 if(m.event){m.event.remaining=Math.max(0,m.event.remaining-dt);if(!m.event.remaining)m.event=null;}
 if(!indoors&&!driving&&anomaly&&dist(player,anomaly)<=anomaly.radius){
  if(m.encounter!==anomaly.id){m.encounter=anomaly.id;m.slot=0;m.away=0;}
  if(effects&&['shadow','borrowed'].includes(anomaly.id)&&!lookingAt(player,heading,visualPosition(anomaly,m,blocked))&&dist(player,anomaly)>3){
   m.away+=dt;
   if(m.away>=1.15&&m.cooldown===0){for(let i=1;i<=8;i++){const slot=(m.slot+i-1)%8+1,q=point(anomaly,slot);if(!blocked(q.x,q.z,.65)&&!lookingAt(player,heading,q)&&dist(player,q)>2.5){m.slot=slot;m.cooldown=3;break;}}m.away=0;}
  }else m.away=0;
 }else m.away=0;
 const e=incidentForDay(day);
 if(!m.fired&&e&&site&&site.id===e.place&&!driving&&dist(player,site)<(indoors?4:9)&&m.age>6){m.fired=true;m.event={...e,x:site.x,z:site.z,indoors,remaining:9};return m.event;}
 return null;
}
export function phenomenonFrame(a,m,t,effects,blocked){
 const pos=effects?visualPosition(a,m,blocked):{x:a.x,z:a.z},phase=effects?(m?.age??t):0;
 return {...pos,phase,echo:Math.sin(phase*.72)*2.1,borrowed:!effects||Math.floor(phase/4)%2===0,pulse:Math.pow(Math.max(0,Math.sin(phase*2.4)),8)};
}
export function visibleIncident(m,indoors,site){return m?.event&&m.event.remaining>0&&m.event.indoors===indoors&&(!indoors||m.event.place===site)?m.event:null;}

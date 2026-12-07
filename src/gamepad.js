
const bounded=(x,a,b,d)=>typeof x==='number'&&Number.isFinite(x)?Math.max(a,Math.min(b,x)):d;
export const PAD_MAP={interact:0,back:1,examine:2,vehicle:3,radio:4,lights:5,focus:6,use:7,research:8,pause:9,run:10,perspective:11,map:12,campaign:13,journal:14,inventory:15};
export const PAD_LABELS={interact:'Interactuar / confirmar',back:'Volver / edificio',examine:'Examinar / freno de mano',vehicle:'Vehículo',radio:'Radio',lights:'Luces',focus:'Concentrar luz / frenar',use:'Usar / acelerar',research:'Investigación',pause:'Pausa',run:'Correr',perspective:'Perspectiva',map:'Mapa',campaign:'Campaña',journal:'Expediente',inventory:'Inventario'};
export const PAD_DEFAULTS={sensX:1,sensY:1,deadMove:.17,deadLook:.18,curve:1.35,invertX:false,invertY:false,vibration:true,strength:.6,runToggle:false,profile:'auto',mapping:PAD_MAP};
export function normalizePad(raw){
 const map={...PAD_MAP};if(raw?.mapping&&Object.keys(PAD_MAP).every(k=>Number.isInteger(raw.mapping[k])&&raw.mapping[k]>=0&&raw.mapping[k]<16)&&new Set(Object.keys(PAD_MAP).map(k=>raw.mapping[k])).size===16)for(const k of Object.keys(map))map[k]=raw.mapping[k];
 return {sensX:bounded(raw?.sensX,.25,3,1),sensY:bounded(raw?.sensY,.25,3,1),deadMove:bounded(raw?.deadMove,0,.45,.17),deadLook:bounded(raw?.deadLook,0,.45,.18),curve:bounded(raw?.curve,.65,2.5,1.35),invertX:raw?.invertX===true,invertY:raw?.invertY===true,vibration:raw?.vibration!==false,strength:bounded(raw?.strength,0,1,.6),runToggle:raw?.runToggle===true,profile:['auto','xbox','playstation','generic','nintendo'].includes(raw?.profile)?raw.profile:'auto',mapping:map};
}
export function remap(prefs,action,index){const p=normalizePad(prefs);if(!Object.hasOwn(p.mapping,action)||!Number.isInteger(index)||index<0||index>=16)return p;const other=Object.keys(p.mapping).find(k=>p.mapping[k]===index),old=p.mapping[action];p.mapping[action]=index;if(other)p.mapping[other]=old;return p;}
export function padFamily(id='',profile='auto'){if(profile!=='auto')return profile;id=String(id).toLowerCase();if(/dualsense|dualshock|playstation|054c|wireless controller/.test(id)&&!/xbox/.test(id))return 'playstation';if(/xbox|xinput|045e/.test(id))return 'xbox';if(/nintendo|switch|057e/.test(id))return 'nintendo';return 'generic';}
const names={xbox:['A','B','X','Y','LB','RB','LT','RT','View','Menu','L3','R3','↑','↓','←','→'],playstation:['✕','○','□','△','L1','R1','L2','R2','Share','Options','L3','R3','↑','↓','←','→'],nintendo:['B','A','Y','X','L','R','ZL','ZR','−','+','L3','R3','↑','↓','←','→'],generic:['1','2','3','4','L1','R1','L2','R2','Select','Start','L3','R3','↑','↓','←','→']};
export const padButton=(family,i)=>names[family]?.[i]||'B'+(i+1);
export function radial(x,y,dead,curve=1){x=bounded(x,-1,1,0);y=bounded(y,-1,1,0);const len=Math.hypot(x,y);if(len<=dead)return [0,0];const a=Math.pow(Math.min(1,(len-dead)/(1-dead)),curve);return [x/len*a,y/len*a];}
export function readPad(gp,prefs){const p=normalizePad(prefs),a=gp?.axes||[],buttons=gp?.buttons||[],val=k=>{const b=buttons[p.mapping[k]];return bounded(typeof b==='number'?b:b?.value??(b?.pressed?1:0),0,1,0);};
 const move=radial(a[0],a[1],p.deadMove,p.curve),look=radial(a[2],a[3],p.deadLook,p.curve),values=Object.fromEntries(Object.keys(PAD_MAP).map(k=>[k,val(k)])),pressed=Object.fromEntries(Object.entries(values).map(([k,v])=>[k,v>=.55]));
 return {move,look,values,pressed,family:padFamily(gp?.id,p.profile),standard:gp?.mapping==='standard',id:gp?.id||'',index:gp?.index??-1};
}
export const newPadSession=()=>({index:null,id:'',armed:false,previous:{},run:false});
export function padFrame(session,gp,prefs){
 if(!gp){const disconnected=session.index!==null;Object.assign(session,newPadSession());return {pad:null,edges:[],disconnected};}
 const pad=readPad(gp,prefs),changed=session.index!==pad.index||session.id!==pad.id,replaced=changed&&session.index!==null;
 if(changed)Object.assign(session,newPadSession(),{index:pad.index,id:pad.id});
 const neutral=Math.hypot(...pad.move)<.03&&Math.hypot(...pad.look)<.03&&Object.values(pad.values).every(v=>v<.10);
 if(!session.armed){session.previous=pad.pressed;if(neutral)session.armed=true;return {pad:null,edges:[],disconnected:false,connected:changed,replaced};}
 const edges=Object.keys(PAD_MAP).filter(k=>pad.pressed[k]&&!session.previous[k]);session.previous=pad.pressed;
 if(edges.includes('run'))session.run=!session.run;
 pad.running=prefs.runToggle?session.run:pad.pressed.run;
 return {pad,edges,disconnected:false,connected:changed,replaced};
}
export function vibratePad(gp,prefs,kind){
 if(!gp||!prefs.vibration)return false;
 const settings={engine:[180,.3,.45],collision:[160,.75,.9],rough:[90,.15,.25],anomaly:[350,.55,.3],radio:[95,.15,.3],interaction:[65,.2,.3],stress:[160,.22,.35]}[kind];if(!settings)return false;
 try{const a=gp.vibrationActuator||gp.hapticActuators?.[0];if(!a)return false;const [duration,weak,strong]=settings;let result;if(typeof a.playEffect==='function')result=a.playEffect('dual-rumble',{duration,startDelay:0,weakMagnitude:weak*prefs.strength,strongMagnitude:strong*prefs.strength});else if(typeof a.pulse==='function')result=a.pulse(Math.max(weak,strong)*prefs.strength,duration);else return false;Promise.resolve(result).catch(()=>{});return true;}catch{return false;}
}

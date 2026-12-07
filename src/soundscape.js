
/* Original musical arrangements and acoustic profiles, independent of Web Audio. */
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const finite=(v,d=0)=>Number.isFinite(v)?v:d;
const profiles={
 motel:['Radiador y madera',.45,180,.12,'wood'],diner:['Nevera y ventilación',.33,105,.17,'tile'],
 sheriff:['Fluorescentes y archivo',.38,240,.12,'tile'],station:['Taller y compresor',.50,86,.18,'concrete'],
 church:['Viento en las vigas',.82,320,.09,'wood'],mill:['Estructura y maquinaria',.67,65,.19,'concrete'],
 radio:['Transformador y cinta',.35,97,.18,'concrete'],cabin:['Viento y madera',.30,140,.12,'wood'],
 observatory:['Motor de la cúpula',.72,74,.12,'tile'],store:['Estanterías y refrigerador',.42,112,.14,'wood'],
 house1:['Radiador doméstico',.26,155,.08,'wood'],house2:['Reloj y ventilación',.32,210,.08,'wood']
};
export const acousticProfiles=Object.freeze(profiles);
export const radioTracks=[
 {name:'Welcome to Blackwater',root:45,bpm:72,chords:[0,5,7,3],melody:[0,3,7,10,7,5,3,2,0,7,10,12,10,7,3,0]},
 {name:'Aurora After Midnight',root:43,bpm:84,chords:[0,3,5,7],melody:[7,10,12,10,5,3,0,2,3,7,5,3,10,7,3,0]},
 {name:'The Frozen Lake',root:40,bpm:56,chords:[0,1,5,3],melody:[0,7,8,7,3,1,0,3,5,8,12,8,7,3,1,0]},
 {name:'December 31st',root:46,bpm:64,chords:[0,5,3,7],melody:[0,3,5,7,10,7,5,3,0,7,12,10,7,5,3,0]}
];
export function radioProgram(day=1,minute=1120){return radioTracks[(clamp(Math.floor(finite(day,1)),1,7)-1+Math.floor(Math.max(0,finite(minute,1120)-1120)/45))%radioTracks.length];}
export function acousticFrame({interior=null,driving=false,speed=0,player=null,active=true,paused=false,sanity=100,anomaly=false,profile='cinematic'}={}){
 const room=Object.hasOwn(profiles,interior)?profiles[interior]:null,velocity=clamp(Math.abs(finite(speed))/22,0,1);
 const road=player&&Number.isFinite(player.x)&&Number.isFinite(player.z)&&(Math.abs(player.x)<4.5||Math.abs(player.z)<4.5||(player.z>0&&Math.abs(player.x-83)<3.5)||(player.x>0&&Math.abs(player.z-70)<3.5)||(player.z<0&&Math.abs(player.x+100)<3.5)||(player.x<0&&Math.abs(player.z+100)<3.5));
 const surface=room?room[4]:road?'asphalt':'snow',fear=clamp((100-finite(sanity,100))/100+(anomaly?.36:0),0,1);
 const enabled=active&&!paused,night=profile==='night',dry=profile==='dry';
 return {surface,roomName:room?.[0]||'Viento exterior',wet:enabled&&!dry?(room?room[1]*.24:.025):0,roomFrequency:room?.[2]||120,roomGain:enabled&&room?room[3]*(night?.5:1):0,engineHz:38+velocity*94,engineGain:enabled&&driving?(.035+velocity*.075)*(night?.6:1):0,roadGain:enabled&&driving?velocity*(road?.065:.105)*(night?.5:1):0,roadHz:road?550:1100,stepHz:{wood:460,tile:1500,concrete:850,asphalt:1000,snow:650}[surface],stepGain:({wood:.075,tile:.045,concrete:.055,asphalt:.06,snow:.09}[surface])*(night?.55:1),fear,scoreGain:enabled?(night?.75:1)*(anomaly?.45:1):paused&&active?.22:0};
}
// Longer phrases, bass and restrained upper harmony. No samples or existing songs.
export function scoreEvents(theme,beat,tension=0){
 const b=Math.max(0,Math.floor(finite(beat))),phrase=Math.floor(b/8)%4,root=theme.root+[0,0,5,3][phrase],offset=theme.notes[b%8],events=[];
 if(!(tension>.65&&b%4===2))events.push({note:root+offset,duration:1.55,gain:.032,type:'triangle'});
 if(b%4===0)events.push({note:root-12,duration:3.7,gain:.035,type:'sine'});
 if(b%8===0)for(const n of [0,3,7])events.push({note:root+n+12,duration:6.5,gain:.011,type:'sine'});
 if(tension>.4&&b%3===0)events.push({note:root+13,duration:1.6,gain:.009*tension,type:'sine'});
 return events;
}
export function radioEvents(track,beat){const b=Math.max(0,Math.floor(finite(beat))),root=track.root+track.chords[Math.floor(b/8)%4],events=[{note:track.root+track.melody[b%16]+12,duration:.72,gain:.035,type:'triangle'}];if(b%2===0)events.push({note:root-12,duration:1.2,gain:.032,type:'sine'});if(b%4===0)for(const n of [0,3,7,10])events.push({note:root+n,duration:2.4,gain:.008,type:'sine'});return events;}
export function impulseSamples(rate,seconds=.85,seed=404){const length=Math.max(1,Math.floor(clamp(finite(rate,48000),8000,96000)*clamp(finite(seconds,.85),.1,2))),a=new Float32Array(length);let x=seed>>>0;for(let i=0;i<length;i++){x=(Math.imul(x,1664525)+1013904223)>>>0;a[i]=(x/2147483648-1)*Math.pow(1-i/length,3)*.65;}return a;}

import {acousticFrame,scoreEvents,radioEvents,radioProgram,impulseSamples} from './soundscape.js';

/* Original procedural score and soundscape; no media downloads or microphone. */
export const AUDIO_DEFAULTS=Object.freeze({enabled:true,master:65,music:35,ambient:45,effects:55,radio:35,station:0,profile:'cinematic'});
export const stations=[{name:'APAGADA',frequency:0},{name:'KBF-97 · señal local',frequency:97.4},{name:'KBF-101 · música nocturna',frequency:101.2},{name:'BANDA VACÍA · interferencia',frequency:88.3}];
export const themes=[
 {name:'La habitación seis',root:45,notes:[0,7,3,10,7,3,0,2],bpm:54},
 {name:'Los nombres borrados',root:43,notes:[0,3,7,6,3,10,7,0],bpm:48},
 {name:'La nieve bajo el agua',root:40,notes:[0,7,1,8,7,1,3,0],bpm:42},
 {name:'Un día sin fecha',root:46,notes:[0,6,3,9,6,3,1,0],bpm:51},
 {name:'La voz prestada',root:41,notes:[0,2,7,8,2,7,1,0],bpm:47},
 {name:'La carretera repetida',root:38,notes:[0,7,6,1,7,6,3,0],bpm:58},
 {name:'La última víspera',root:45,notes:[0,3,7,12,10,7,3,0],bpm:44}
];
export const transmissions=[
 'KBF-97. Boletín de las 23:17. Si alguien responde desde la habitación seis, no confirme su nombre.',
 'El censo se ha corregido. Dos oyentes ya no figuran en nuestros registros.',
 'Aviso del condado: el reflejo del lago no constituye una indicación meteorológica.',
 'Se informa de que ayer no se produjo ninguna interrupción. Ayer no consta en el calendario.',
 'Si reconoce una voz familiar, compruebe primero lo que recuerda de ella.',
 'Los conductores que regresen al mismo cruce deben detenerse y consultar el mapa.',
 'Último boletín del año. Conservaremos los nombres mientras permanezcan escritos.'
];
const bound=(n,min,max)=>Math.min(max,Math.max(min,n));
export function normalizeAudio(raw){const result={...AUDIO_DEFAULTS};if(!raw||typeof raw!=='object')return result;for(const k of ['master','music','ambient','effects','radio'])if(Number.isFinite(raw[k]))result[k]=Math.round(bound(raw[k],0,100));if(['cinematic','night','dry'].includes(raw.profile))result.profile=raw.profile;if(typeof raw.enabled==='boolean')result.enabled=raw.enabled;if(Number.isInteger(raw.station)&&raw.station>=0&&raw.station<stations.length)result.station=raw.station;return result;}
export const midi=n=>440*2**((n-69)/12);
export function audioFrame({day=1,sanity=100,anomaly=false,indoors=false,driving=false,moving=false,paused=false,active=true,distance=200,pan=0,station=0}={}){
 const tension=bound((100-sanity)/100+(anomaly?.5:0),0,1);
 return {theme:themes[bound(Math.floor(day)-1,0,6)],tension,wind:active?(indoors?.08:.3+day*.035):0,engine:active&&!paused&&driving?(moving?.65:.25):0,steps:active&&!paused&&!driving&&moving,
 radio:active&&station!==0?(driving?1:.25+.75*bound(1-distance/120,0,1)):0,pan:bound(pan,-1,1),score:active?(paused?.25:1)*(1-tension*.25):0};
}
export function createAudioEngine(settings=AUDIO_DEFAULTS,Context=globalThis.AudioContext||globalThis.webkitAudioContext){
 let cfg=normalizeAudio(settings),ctx=null,buses={},wind=null,engine=null,radioNoise=null,radioTone=null,radioPan=null,anomalyNoise=null,anomalyPan=null,noise=null,nextBeat=0,beat=0,nextStep=0,currentDay=0,available=true,hidden=false,roomHum=null,roadNoise=null,wet=null,fxInput=null,nextRadio=0,radioBeat=0,currentTrack='',lastStation=0;
 const smooth=(p,v,t=.09)=>p.setTargetAtTime(v,ctx.currentTime,t);
 function noiseBuffer(){const b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=b.getChannelData(0);let seed=404;for(let i=0;i<d.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;d[i]=seed/2147483648-1;}return b;}
 function bus(name,parent){let n=ctx.createGain();n.gain.value=0;n.connect(parent);buses[name]=n;return n;}
 function noiseLayer(parent,type,hz){let n=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();n.buffer=noise;n.loop=true;filter.type=type;filter.frequency.value=hz;gain.gain.value=0;n.connect(filter);filter.connect(gain);gain.connect(parent);n.start();return {gain,filter,source:n};}
 function drone(parent,type,hz){let o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=hz;g.gain.value=0;o.connect(g);g.connect(parent);o.start();return {o,g};}
 function apply(){if(!ctx)return;for(const k of ['music','ambient','effects','radio'])smooth(buses[k].gain,cfg[k]/100);smooth(buses.master.gain,cfg.enabled&&!hidden?cfg.master/100:0);}
 function setupReverb(){fxInput=ctx.createGain();fxInput.connect(buses.effects);if(!ctx.createConvolver)return;const conv=ctx.createConvolver(),length=Math.floor(ctx.sampleRate*.85),buffer=ctx.createBuffer(2,length,ctx.sampleRate);for(let i=0;i<2;i++)buffer.getChannelData(i).set(impulseSamples(ctx.sampleRate,.85,404+i).subarray(0,length));conv.buffer=buffer;wet=ctx.createGain();wet.gain.value=0;fxInput.connect(conv);conv.connect(wet);wet.connect(buses.effects);}
 function unlock(){if(!available)return false;try{
 if(!ctx){if(!Context){available=false;return false;}ctx=new Context();const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-16;limiter.ratio.value=8;limiter.connect(ctx.destination);const master=bus('master',limiter);for(const k of ['music','ambient','effects','radio'])bus(k,master);noise=noiseBuffer();setupReverb();roomHum=drone(buses.ambient,'sine',120);roadNoise=noiseLayer(buses.effects,'lowpass',550);wind=noiseLayer(buses.ambient,'lowpass',700);engine=drone(buses.effects,'triangle',43);radioPan=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();radioPan.connect(buses.radio);radioNoise=noiseLayer(radioPan,'bandpass',1350);radioTone=drone(radioPan,'sine',147);anomalyPan=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();anomalyPan.connect(buses.ambient);anomalyNoise=noiseLayer(anomalyPan,'bandpass',380);nextBeat=ctx.currentTime+.08;apply();}
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});return true;
 }catch{available=false;return false;}}
 function note(hz,when,duration,volume,parent,type='sine'){if(!ctx||!cfg.enabled)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(.0001,when);g.gain.linearRampToValueAtTime(volume,when+Math.min(.18,duration*.3));g.gain.exponentialRampToValueAtTime(.0001,when+duration);o.connect(g);g.connect(parent);o.start(when);o.stop(when+duration+.01);o.onended=()=>{o.disconnect();g.disconnect();};}
 function burst(duration=.16,volume=.07,hz=750){if(!ctx||!cfg.enabled)return;const n=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter(),t=ctx.currentTime;n.buffer=noise;filter.type='lowpass';filter.frequency.value=hz;g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);n.connect(filter);filter.connect(g);g.connect(fxInput||buses.effects);n.start(t);n.stop(t+duration+.01);n.onended=()=>{n.disconnect();filter.disconnect();g.disconnect();};}
 function tick(state){if(!ctx||ctx.state!=='running')return;const a=audioFrame({...state,station:cfg.station}),space=acousticFrame({...state,profile:cfg.profile}),t=ctx.currentTime,track=radioProgram(state.day,state.minute);
 if(wet)smooth(wet.gain,space.wet);smooth(roomHum.g.gain,space.roomGain*.13);smooth(roomHum.o.frequency,space.roomFrequency);smooth(roadNoise.gain.gain,space.roadGain);smooth(roadNoise.filter.frequency,space.roadHz);
 smooth(wind.gain.gain,a.wind*.16);smooth(wind.filter.frequency,state.indoors?280:500+state.day*105);smooth(engine.g.gain,space.engineGain);smooth(engine.o.frequency,space.engineHz);if(anomalyNoise){const proximity=state.active&&!state.paused&&state.anomaly?Math.max(0,1-(state.anomalyDistance||0)/30):0;smooth(anomalyNoise.gain.gain,proximity*.09);if(anomalyPan.pan)smooth(anomalyPan.pan,bound(state.anomalyPan||0,-1,1));}smooth(radioNoise.gain.gain,a.radio*(cfg.station===3?.19:.075)*(1+a.tension*.5));smooth(radioTone.g.gain,cfg.station===1?a.radio*.033:0);smooth(radioTone.o.frequency,147+a.tension*23);if(radioPan.pan)smooth(radioPan.pan,a.pan);
 if(currentDay!==state.day){currentDay=state.day;beat=0;nextBeat=t+.06;}
 if(nextBeat<t-.2)nextBeat=t+.06;
 if(nextBeat<=t+.12){const tempo=60/a.theme.bpm,offset=a.theme.notes[beat%a.theme.notes.length];
 if(a.score>0&&cfg.enabled)for(const e of scoreEvents(a.theme,beat,a.tension))note(midi(e.note),nextBeat,tempo*e.duration,e.gain*a.score*space.scoreGain*(cfg.station===2?.35:1),buses.music,e.type);
 beat++;nextBeat+=tempo;}
 if(currentTrack!==track.name||lastStation!==cfg.station){currentTrack=track.name;lastStation=cfg.station;radioBeat=0;nextRadio=t+.06;}
 if(nextRadio<t-.2)nextRadio=t+.06;
 if(cfg.station===2&&nextRadio<=t+.12){const tempo=60/track.bpm;if(a.radio>0&&cfg.enabled)for(const e of radioEvents(track,radioBeat))note(midi(e.note),nextRadio,tempo*e.duration,e.gain*a.radio,buses.radio,e.type);radioBeat++;nextRadio+=tempo;}
 if(a.steps&&t>=nextStep){burst(.12,space.stepGain,space.stepHz);nextStep=t+(state.stepInterval||.36);}else if(!a.steps)nextStep=t;
 }
 return {unlock,tick,phenomenon(kind){if(!ctx||ctx.state!=='running'||!cfg.enabled)return;const t=ctx.currentTime;if(kind==='phone'){for(let i=0;i<2;i++)note(420,t+i*.7,.35,.055,buses.effects,'sine');}else if(kind==='pulse'){for(let i=0;i<3;i++)note(74,t+i*.42,.16,.06,buses.effects,'triangle');}else if(kind==='tracks'||kind==='post')burst(.2,.07,480);else note(92,t,.8,.035,buses.effects,'sine');},setHidden(value){hidden=!!value;apply();},settings:()=>({...cfg}),configure(next){cfg=normalizeAudio(next);apply();},tone(hz=220){if(ctx)note(hz,ctx.currentTime,.3,.065,buses.effects,'triangle');},door(){burst(.28,.11,480);},pulses(){if(!unlock()||!cfg.enabled)return false;[180,220,180].forEach((hz,i)=>note(hz,ctx.currentTime+i*.38,.26,.08,buses.radio,'triangle'));return true;},status:()=>!available?'unavailable':ctx?.state||'locked',dispose(){if(ctx){ctx.close().catch(()=>{});ctx=null;}}};
}

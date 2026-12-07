
/* Original procedural score and soundscape; no media downloads or microphone. */
export const AUDIO_DEFAULTS=Object.freeze({enabled:true,master:65,music:35,ambient:45,effects:55,radio:35,station:0});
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
export function normalizeAudio(raw){const result={...AUDIO_DEFAULTS};if(!raw||typeof raw!=='object')return result;for(const k of ['master','music','ambient','effects','radio'])if(Number.isFinite(raw[k]))result[k]=Math.round(bound(raw[k],0,100));if(typeof raw.enabled==='boolean')result.enabled=raw.enabled;if(Number.isInteger(raw.station)&&raw.station>=0&&raw.station<stations.length)result.station=raw.station;return result;}
export const midi=n=>440*2**((n-69)/12);
export function audioFrame({day=1,sanity=100,anomaly=false,indoors=false,driving=false,moving=false,paused=false,active=true,distance=200,pan=0,station=0}={}){
 const tension=bound((100-sanity)/100+(anomaly?.5:0),0,1);
 return {theme:themes[bound(Math.floor(day)-1,0,6)],tension,wind:active?(indoors?.08:.3+day*.035):0,engine:active&&!paused&&driving?(moving?.65:.25):0,steps:active&&!paused&&!driving&&moving,
 radio:active&&station!==0?(driving?1:.25+.75*bound(1-distance/120,0,1)):0,pan:bound(pan,-1,1),score:active?(paused?.25:1)*(1-tension*.25):0};
}
export function createAudioEngine(settings=AUDIO_DEFAULTS,Context=globalThis.AudioContext||globalThis.webkitAudioContext){
 let cfg=normalizeAudio(settings),ctx=null,buses={},wind=null,engine=null,radioNoise=null,radioTone=null,radioPan=null,anomalyNoise=null,anomalyPan=null,breath=null,noise=null,nextBeat=0,beat=0,nextStep=0,currentDay=0,available=true,hidden=false;
 const smooth=(p,v,t=.09)=>p.setTargetAtTime(v,ctx.currentTime,t);
 function noiseBuffer(){const b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=b.getChannelData(0);let seed=404;for(let i=0;i<d.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;d[i]=seed/2147483648-1;}return b;}
 function bus(name,parent){let n=ctx.createGain();n.gain.value=0;n.connect(parent);buses[name]=n;return n;}
 function noiseLayer(parent,type,hz){let n=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();n.buffer=noise;n.loop=true;filter.type=type;filter.frequency.value=hz;gain.gain.value=0;n.connect(filter);filter.connect(gain);gain.connect(parent);n.start();return {gain,filter,source:n};}
 function drone(parent,type,hz){let o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=hz;g.gain.value=0;o.connect(g);g.connect(parent);o.start();return {o,g};}
 function apply(){if(!ctx)return;for(const k of ['music','ambient','effects','radio'])smooth(buses[k].gain,cfg[k]/100);smooth(buses.master.gain,cfg.enabled&&!hidden?cfg.master/100:0);}
 function unlock(){if(!available)return false;try{
 if(!ctx){if(!Context){available=false;return false;}ctx=new Context();const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-16;limiter.ratio.value=8;limiter.connect(ctx.destination);const master=bus('master',limiter);for(const k of ['music','ambient','effects','radio'])bus(k,master);noise=noiseBuffer();wind=noiseLayer(buses.ambient,'lowpass',700);engine=drone(buses.effects,'triangle',43);radioPan=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();radioPan.connect(buses.radio);radioNoise=noiseLayer(radioPan,'bandpass',1350);radioTone=drone(radioPan,'sine',147);anomalyPan=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();anomalyPan.connect(buses.ambient);anomalyNoise=noiseLayer(anomalyPan,'bandpass',380);breath=noiseLayer(buses.effects,'bandpass',670);nextBeat=ctx.currentTime+.08;apply();}
 if(ctx.state==='suspended')ctx.resume().catch(()=>{});return true;
 }catch{available=false;return false;}}
 function note(hz,when,duration,volume,parent,type='sine'){if(!ctx||!cfg.enabled)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(.0001,when);g.gain.linearRampToValueAtTime(volume,when+Math.min(.18,duration*.3));g.gain.exponentialRampToValueAtTime(.0001,when+duration);o.connect(g);g.connect(parent);o.start(when);o.stop(when+duration+.01);}
 function burst(duration=.16,volume=.07,hz=750){if(!ctx||!cfg.enabled)return;const n=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter(),t=ctx.currentTime;n.buffer=noise;filter.type='lowpass';filter.frequency.value=hz;g.gain.setValueAtTime(volume,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);n.connect(filter);filter.connect(g);g.connect(buses.effects);n.start(t);n.stop(t+duration+.01);}
 function tick(state){if(!ctx||ctx.state!=='running')return;const a=audioFrame({...state,station:cfg.station}),t=ctx.currentTime;
 smooth(wind.gain.gain,a.wind*.16);smooth(wind.filter.frequency,state.indoors?280:500+state.day*105);smooth(engine.g.gain,a.engine*.11);smooth(engine.o.frequency,43+Math.min(75,(state.driveSpeed||0)*4.5));const proximity=state.active&&!state.paused&&state.anomaly?Math.max(0,1-(state.anomalyDistance||0)/30):0;if(anomalyNoise){smooth(anomalyNoise.gain.gain,proximity*.11);smooth(anomalyNoise.filter.frequency,280+proximity*380);if(anomalyPan.pan)smooth(anomalyPan.pan,state.anomalyPan||0);}if(breath){const level=state.active&&!state.paused&&!state.driving?Math.max(0,(55-state.sanity)/55)*.018+(state.moving&&state.stepInterval<.2?.012:0):0;smooth(breath.gain.gain,level*(.3+.7*Math.pow(Math.sin(t*2.1),2)));}smooth(radioNoise.gain.gain,a.radio*(cfg.station===3?.19:.075)*(1+a.tension*.5));smooth(radioTone.g.gain,cfg.station===1?a.radio*.033:0);smooth(radioTone.o.frequency,147+a.tension*23);if(radioPan.pan)smooth(radioPan.pan,a.pan);
 if(currentDay!==state.day){currentDay=state.day;beat=0;nextBeat=t+.06;}
 if(nextBeat<t-.2)nextBeat=t+.06;
 if(nextBeat<=t+.12){const tempo=60/a.theme.bpm,offset=a.theme.notes[beat%a.theme.notes.length];
 if(a.score>0&&cfg.enabled){note(midi(a.theme.root+offset),nextBeat,tempo*1.6,.035*a.score,buses.music,'triangle');if(beat%4===0)note(midi(a.theme.root-12),nextBeat,tempo*3.5,.045*a.score,buses.music);if(a.tension>.4&&beat%3===0)note(midi(a.theme.root+13),nextBeat,tempo*1.7,.014*a.tension,buses.music);}
 if(cfg.station===2&&a.radio>0&&cfg.enabled)note(midi(48+[0,3,7,10,7,3,5,0][beat%8]),nextBeat,tempo*.8,.055*a.radio,buses.radio,'triangle');
 beat++;nextBeat+=tempo;}
 if(a.steps&&t>=nextStep){burst(state.surface==='snow'?.17:.11,state.indoors?.055:.085,state.surface==='wood'?420:state.surface==='road'?680:1200);nextStep=t+(state.stepInterval||.36);}else if(!a.steps)nextStep=t;
 }
 return {unlock,tick,setHidden(value){hidden=!!value;apply();},settings:()=>({...cfg}),configure(next){cfg=normalizeAudio(next);apply();},tone(hz=220){if(ctx)note(hz,ctx.currentTime,.3,.065,buses.effects,'triangle');},door(){burst(.28,.11,480);},pulses(){if(!unlock()||!cfg.enabled)return false;[180,220,180].forEach((hz,i)=>note(hz,ctx.currentTime+i*.38,.26,.08,buses.radio,'triangle'));return true;},status:()=>!available?'unavailable':ctx?.state||'locked',dispose(){if(ctx){ctx.close().catch(()=>{});ctx=null;}}};
}

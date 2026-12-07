
/* RC18: presentation only. All displayed progress derives from the existing save. */
export const equipment=[
 {id:'flashlight',title:'Linterna',code:'01 / ILUMINACIÓN',description:'Ilumina habitaciones y caminos. RT / R2 alterna la luz.'},
 {id:'radio',title:'Radio portátil',code:'02 / COMUNICACIÓN',description:'Sintoniza las frecuencias del condado. RT / R2 abre la radio.'},
 {id:'notebook',title:'Cuaderno de investigación',code:'03 / ARCHIVO',description:'Consulta las evidencias del expediente.'},
 {id:'keys',title:'Llaves del coche',code:'04 / TRANSPORTE',description:'Entra o sal del vehículo cuando estés cerca.'},
 {id:'cassette',title:'Casete de Evelyn',code:'05 / EVIDENCIA',description:'Reproduce los tres pulsos de la grabación.',requires:'tape'},
 {id:'document',title:'Documento del expediente',code:'06 / EVIDENCIA',description:'Abre el expediente para consultar las pruebas.',requires:'evidence'}
];
export function availableEquipment(s){return equipment.filter(e=>!e.requires||(e.requires==='tape'?s.clues.includes('tape'):s.clues.length+s.caseFiles.length>0));}
export function archiveSummary(s){return {day:s.day,clues:s.clues.length,documents:s.caseFiles.length,extras:s.extras.length,secrets:s.secrets.length,deductions:s.deductions.length,solutions:Object.keys(s.chapterSolutions||{}).length,witnesses:s.talked.length,anomalies:s.anomalyLog.length,sideCases:s.sideCases.length,finished:!!s.campaignEnding};}
export function dayTimeline(s){return Array.from({length:7},(_,i)=>{const day=i+1,done=day===1?!!s.ending:s.choices.some(c=>c.day===day);return {day,date:24+day,state:done?'done':day===s.day?'current':'locked'};});}
const art={
 flashlight:'M28 34 H60 L70 27 H103 V63 H70 L60 56 H28Z M38 38 V52 M48 38 V52 M97 30 V60',
 radio:'M43 20 V5 M28 20 H89 V79 H28Z M38 30 H79 V43 H38Z M39 51 H78 M39 57 H78 M39 63 H78 M39 69 H78',
 notebook:'M32 13 H87 V79 H32Z M40 13 V79 M49 27 H78 M49 37 H78 M49 47 H78 M49 57 H72 M27 21 H36 M27 35 H36 M27 49 H36 M27 63 H36',
 keys:'M51 34 A16 16 0 1 1 34 18 A16 16 0 0 1 51 34 M48 30 L92 67 L85 74 L76 66 L69 71 L60 63 L65 58 L42 39 M31 23 A5 5 0 1 0 31 33 A5 5 0 1 0 31 23',
 cassette:'M16 23 H104 V71 H16Z M28 31 H92 V50 H28Z M43 35 A5 5 0 1 0 43 45 A5 5 0 1 0 43 35 M77 35 A5 5 0 1 0 77 45 A5 5 0 1 0 77 35 M35 65 L42 56 H78 L85 65Z',
 document:'M36 10 H77 L91 24 V80 H36Z M77 10 V24 H91 M46 36 H80 M46 46 H80 M46 56 H73 M46 66 H64',
 photo:'M19 18 H101 V72 H19Z M23 57 L45 31 L61 49 L75 33 L97 57 M49 66 V52 M67 66 V52',
 receipt:'M40 11 H82 V80 L75 75 L68 80 L61 75 L54 80 L47 75 L40 80Z M49 26 H73 M49 37 H73 M49 48 H68 M49 64 H74'
};
export function evidenceType(id){return id==='tape'||id==='signal'||id==='reel'?'cassette':id==='photo'||id==='plate'||id==='negative'?'photo':id==='receipt'||id==='receipt2'||id==='dispatch'?'receipt':'document';}
export function evidenceCode(id){return 'BW / '+String(id||'archivo').toUpperCase().replace(/[^A-Z0-9-]/g,'').slice(0,20);}
export function equipmentIcon(document,id){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 120 90');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');const p=document.createElementNS(ns,'path');p.setAttribute('d',art[id]||art.document);p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','2.3');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');svg.append(p);return svg;}
export function connectionState(s,rule,known){return {id:rule.id,title:rule.title,solved:s.deductions.includes(rule.id),available:known.length>=2};}

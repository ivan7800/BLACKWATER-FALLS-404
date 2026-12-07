
/* RC16: original dossier puzzles, entirely deterministic and replayable.
   Pure validation is shared between the UI, campaign gate and save restoration. */
const field=(label,options,answer)=>({label,options,answer});
export const investigations=[
 {day:2,kind:'Reconstrucción de identidades',title:'El registro de los ausentes',intro:'Daniel extiende el registro, el censo y la partitura. Una lista incompleta no demuestra que sus nombres nunca existieran.',fields:[
 field('Firma borrada',['Isaac Birch','Noel Grant','Evelyn Mercer'],'Noel Grant'),
 field('Habitantes que faltan',['Uno','Dos','Cinco'],'Dos'),
 field('Número que conecta la partitura con el expediente',['97-04','23-17','79-31'],'97-04')],hint:'Compara la presión de la firma con la diferencia entre ambos censos. La partitura aporta el identificador.',result:'El registro conserva a Noel. Dos ausencias y un identificador común vinculan la corrección del censo con el expediente de la señal. No sabemos aún quién alteró los documentos.'},
 {day:3,kind:'Trazado de circuito',title:'Los ramales bajo el valle',intro:'Dibuja el recorrido del cobre antes de decidir dónde buscar. La medida del eco y la placa no son pruebas de que la torre originara el fenómeno.',fields:[
 field('Punto de bifurcación',['Emisora','Aserradero','Iglesia'],'Aserradero'),
 field('Destino del primer ramal',['Lago','Motel','Comisaría'],'Lago'),
 field('Destino del segundo ramal',['Gasolinera','Observatorio','Diner'],'Observatorio'),
 field('Retardo medido por la sonda',['7 segundos','17 segundos','23 segundos'],'17 segundos')],hint:'La bobina identifica dos extremos físicos; el cuaderno registra el retardo, no la hora del incidente.',result:'El circuito explica cómo se distribuye la señal sin demostrar su origen. La sonda y la placa sitúan una anomalía en el lago y una correspondencia imposible en el observatorio.'},
 {day:4,kind:'Reconstrucción cronológica',title:'El día que falta en el calendario',intro:'Ordena la información del calendario, la orden de suministro y la carta. No confundas una confesión con una explicación científica.',fields:[
 field('Año del primer ensayo documentado',['1999','1979','1987'],'1979'),
 field('Hora que se repite',['23:17','18:40','00:00'],'23:17'),
 field('Firmante de la orden de suministro',['Noel','Evelyn','Voss'],'Voss'),
 field('Alcance de la confesión',['Admite ocultar casos','Demuestra que recordar causa la señal','Demuestra que Evelyn murió'],'Admite ocultar casos')],hint:'La fecha más antigua figura en el calendario. La carta admite el encubrimiento, pero no aporta pruebas de causalidad.',result:'La evacuación se ensayó durante veinte años. Voss conocía los casos y ocultó información; su hipótesis sobre la memoria no está demostrada.'},
 {day:5,kind:'Contraste de autenticidad',title:'Una voz no es una persona',intro:'El parecido de una voz no basta para identificar a alguien. Contrasta el recuerdo, la cinta y la alimentación del generador.',fields:[
 field('Documento que contradice el recuerdo',['Postal de Mara','Esquema de desconexión','Partitura de Noel'],'Postal de Mara'),
 field('Contenido de la bobina',['Una única voz original','Voces mezcladas de ausentes','Solo ruido del motor'],'Voces mezcladas de ausentes'),
 field('Estado del generador durante la emisión',['En marcha','Parado','Sin registro'],'Parado'),
 field('Conclusión prudente',['La voz demuestra que Evelyn está presente','La voz puede reproducir recuerdos sin acreditar presencia','El generador explica toda la señal'],'La voz puede reproducir recuerdos sin acreditar presencia')],hint:'Separa tres cuestiones: el recuerdo biográfico, el contenido de la grabación y la fuente de energía.',result:'La voz utiliza fragmentos auténticos y falsos. No puede aceptarse como prueba de que Evelyn esté viva o presente al otro lado.'},
 {day:6,kind:'Planificación de evacuación',title:'El refugio y el anclaje',intro:'El pueblo necesita una alternativa al cruce imposible. Prepara un plan basado exclusivamente en los documentos recuperados.',fields:[
 field('Lugar del refugio',['Antigua sala del aserradero','Habitación seis','Cúpula del observatorio'],'Antigua sala del aserradero'),
 field('Señal que precede al regreso al cruce',['Una campana','Tres pulsos','Una sirena'],'Tres pulsos'),
 field('Procedimiento para conservar los nombres',['Leerlos en voz alta','Borrar las listas','Transmitirlos continuamente'],'Leerlos en voz alta')],hint:'El plan del refugio identifica un lugar; los conductores describen un aviso común. La lista indica un método distinto de una emisión repetida.',result:'Puedes reunir a los vecinos fuera de la carretera repetida y mantener un registro de sus nombres. Aislar la red sigue siendo una alternativa, con un coste distinto.'},
 {day:7,kind:'Protocolo final de transmisión',title:'La última frecuencia',intro:'La decisión final requiere comprender qué intentó hacer el primer experimento y qué permite el esquema. Preparar ambos procedimientos no te obliga a elegir uno todavía.',fields:[
 field('Propósito original de la transmisión',['Crear la anomalía','Medir la anomalía','Borrar el pueblo'],'Medir la anomalía'),
 field('Advertencia de Evelyn',['Confundir su voz con su presencia','Conservar los nombres sin confundir voz y presencia','Responder siempre a las llamadas'],'Conservar los nombres sin confundir voz y presencia'),
 field('Protocolo de memoria',['Transmitir una sola vez','Emitir hasta el amanecer','Repetir cada minuto'],'Transmitir una sola vez'),
 field('Protocolo de corte',['Desconectar un ramal y esperar','Desconectar los ramales simultáneamente','Apagar solo el generador'],'Desconectar los ramales simultáneamente')],hint:'El cuaderno de 1979 describe una medición. La nota de Evelyn distingue memoria de presencia; el esquema enumera dos procedimientos.',result:'Ambos procedimientos quedan preparados. La elección pertenece a Daniel. Las investigaciones secundarias aún pueden revelar otras formas de resolver la frecuencia.'}
];
export const investigationFor=day=>investigations.find(q=>q.day===day)||null;
export function validateInvestigation(day,values){const q=investigationFor(day);if(!q||!Array.isArray(values)||values.length!==q.fields.length||!values.every((v,i)=>typeof v==='string'&&q.fields[i].options.includes(v)))return {ok:false,complete:false};return {ok:values.every((v,i)=>v===q.fields[i].answer),complete:true};}
export function investigationSolved(s,day=s.day){return validateInvestigation(day,s.chapterSolutions?.[day]).ok;}
export function investigationRequired(s){return s.investigationDepth===true&&s.day>1&&!investigationSolved(s);}
export const chapterScenes={
 2:'Mara deja dos tazas sobre la mesa. «No sé por qué he puesto la segunda». Al salir, Daniel escribe Noel Grant en el margen de su cuaderno. La tinta tarda en secarse.',
 3:'La orilla no devuelve el sonido de las pisadas. Daniel sigue el cobre hasta que desaparece bajo la nieve. En el reflejo del lago, la torre parece estar mucho más cerca.',
 4:'Voss abre un cajón que lleva veinte años cerrado. No pide perdón: pide tiempo. Daniel comprende que el silencio del pueblo también fue una decisión humana.',
 5:'La voz pronuncia el nombre de Daniel con la entonación exacta de su hermana. Él recuerda la postal. Lo que siente es real; lo que oye no necesariamente lo es.',
 6:'En el cruce hay marcas de neumáticos orientadas en las dos direcciones. Una lista espera junto a la puerta del refugio. El problema ya no es únicamente encontrar a Evelyn.',
 7:'Daniel coloca la última nota junto a la cinta. Afuera, el pueblo permanece bajo la nieve. Por primera vez no intenta adivinar qué desea la voz: decide qué desea conservar.'
};
export function epilogueThreads(s){
 const p=new Map(s.choices.map(c=>[c.day,c.choice]));const out=[];
 out.push(p.get(2)==='share'?'Mara conserva las copias de los nombres que repartió.':'El original del registro permanece oculto entre las pertenencias de Daniel.');
 out.push(p.get(3)==='tower'?'El plano de la red permite reconstruir la ruta de la señal.':'Las observaciones de la orilla quedan junto al cuaderno de profundidad.');
 out.push(p.get(4)==='confront'?'La declaración de Voss queda en el expediente público: alguien tendrá que responder por los años de silencio.':'La carta de Voss permanece en el archivo privado. Daniel conserva el compromiso de no destruirla.');
 out.push(p.get(5)==='listen'?'Daniel conserva la grabación como una prueba, no como una conversación con Evelyn.':'El recuerdo que Daniel pronunció queda en la cinta. No vuelve a reproducirlo.');
 out.push(p.get(6)==='rescue'?'En el refugio, los vecinos cuentan las mantas y vuelven a escribir los nombres.':'El plan de aislamiento queda anotado junto a la lista del refugio.');
 if(s.sideCases?.length)out.push('Investigaciones secundarias cerradas: '+s.sideCases.length+' de 3.');
 return out;
}


/* RC13 original site-specific annexes. Shared layout data for collision, rendering and maps.
   Main rooms retain their legacy evidence desk, spawn and exit coordinates. */
const spec={
 motel:['HABITACION 6','Habitación seis',1,7,9,'bed','Casillero de llaves','La llave número seis está aquí, aunque la habitación figura como ocupada desde 1987.',[.72,.47,.29],1],
 diner:['COCINA','Cocina y despensa',-1,8,7,'stove','Reloj de cocina','El reloj se detuvo a las 23:17. Hay dos tazas limpias y una tercera todavía caliente.',[.73,.63,.40],3],
 sheriff:['ARCHIVO','Archivo policial',1,9,10,'files','Archivador 97','La numeración salta del expediente 97-03 al 97-05. El hueco tiene marcas de polvo recientes.',[.49,.65,.76],6],
 station:['TALLER','Taller mecánico',1,8,8,'tools','Banco de trabajo','Una factura de reparación lleva la matrícula del coche de Daniel. La fecha es anterior a su llegada.',[.81,.59,.32],6],
 church:['SACRISTIA','Sacristía',-1,6,9,'altar','Libro de vigilias','Las anotaciones de Navidad terminan con una lista de nombres sin apellidos.',[.83,.57,.30],1],
 mill:['ALMACEN','Almacén industrial',1,10,11,'saw','Registro de turnos','Hay una marca de entrada a las 23:17, pero ninguna salida. El serrín no tiene huellas.',[.65,.63,.47],7],
 radio:['ESTUDIO','Estudio de emisión',1,8,9,'console','Consola KBF-97','La cinta de continuidad sigue girando. El contador tiene una pista más de las previstas.',[.46,.75,.66],6],
 cabin:['DESPENSA','Cuarto de recuerdos',-1,6,7,'chest','Caja de fotografías','En una foto familiar, la nieve ocupa el lugar donde debería aparecer un rostro.',[.81,.61,.41],1],
 observatory:['TELESCOPIO','Sala del telescopio',1,10,11,'scope','Carta estelar','Una constelación está dibujada fuera del margen. El observador anotó: no mirar directamente.',[.48,.65,.85],6],
 store:['RESERVA','Almacén de mercancías',-1,7,8,'stock','Pedido de Navidad','El último pedido contiene treinta y cinco paquetes y treinta y seis etiquetas.',[.76,.58,.35],1],
 house1:['DORMITORIO','Dormitorio de los Hale',1,6,8,'wardrobe','Álbum de familia','Una página conserva las esquinas de una fotografía que ya no está.',[.74,.56,.40],1],
 house2:['DESPACHO','Despacho privado de Voss',-1,7,9,'safe','Caja de archivo','Una nota recuerda que una ausencia no equivale a una muerte. Está firmada con una inicial.',[.53,.66,.69],6]
};
export const CORE={minX:-7,maxX:7,minZ:-9,maxZ:9};
const rect=(x,z,w,d)=>({x,z,w,d});
const plans=new Map();
export function interiorPlan(id){
 if(plans.has(id))return plans.get(id);
 const q=Object.hasOwn(spec,id)?spec[id]:null;if(!q)return null;const [sign,name,side,width,depth,kind,title,detail,tint,material]=q;
 const edge=7+width,front=8.65,back=front-depth,door=[3.65,7.35],cx=side*(7+width/2),cz=(front+back)/2;
 const annex={minX:side>0?7:-edge,maxX:side>0?edge:-7,minZ:back,maxZ:front};
 const walls=[rect(-side*7,0,.22,18),rect(0,-9,14,.22),rect(0,9,14,.22),
 rect(side*7,(-9+door[0])/2,.22,door[0]+9),rect(side*7,(door[1]+9)/2,.22,9-door[1]),
 rect(side*edge,cz,.22,depth),rect(cx,back,width,.22),rect(cx,front,width,.22)];
 const propX=side*(7+width*.62),propZ=back+1.3,propW=Math.min(3.2,width*.46);
 const props=[[propX,propZ,propW,1.65,kind],[side*(7+width-.85),front-1.6,1.15,1.4,'cabinet']];
 const exhibit={x:propX,z:propZ+1.85,title,detail};
 const switchAt={x:side*(7+.65),z:6.7};
 const plan={id,sign,name,side,width,depth,annex,door,walls,props,exhibit,switchAt,tint,material,cx,cz};plans.set(id,plan);return plan;
}
export function inInterior(id,x,z,r=.55){
 const p=interiorPlan(id);if(!p||!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(r)||r<0)return false;
 const inside=(a,b)=>a>=CORE.minX&&a<=CORE.maxX&&b>=CORE.minZ&&b<=CORE.maxZ||a>=p.annex.minX&&a<=p.annex.maxX&&b>=p.annex.minZ&&b<=p.annex.maxZ;
 if(![-r,r].every(dx=>[-r,r].every(dz=>inside(x+dx,z+dz))))return false;
 return !p.walls.some(w=>Math.abs(x-w.x)<w.w/2+r&&Math.abs(z-w.z)<w.d/2+r);
}
export function interiorTarget(id,p){
 const q=interiorPlan(id);if(!q)return null;
 if(Math.hypot(p.x-q.exhibit.x,p.z-q.exhibit.z)<1.9)return {kind:'exhibit',...q.exhibit};
 if(Math.hypot(p.x-q.switchAt.x,p.z-q.switchAt.z)<1.35)return {kind:'switch',title:'Interruptor'};
 return null;
}
export function roomLightAt(id,x,z,enabled=true){
 const p=interiorPlan(id);if(!p)return [1,1,1];
 const distance=Math.min(Math.hypot(x,z+3.5),Math.hypot(x-p.cx,z-p.cz));
 const amount=(enabled?.82:.28)+Math.max(0,1-distance/8)*(enabled?.45:.06);
 return p.tint.map(c=>amount*(.80+c*.32));
}

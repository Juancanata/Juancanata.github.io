/* ---------- Figuras de la guía del supervisor de campo ---------- */
(function(){
const {AG,NA,GR,VE,RO,AR,S,T,L,R,D,C,ARW,WAR,NAR,DSH,FILL,COTA,ROT}=window.FC;
const F={};
/* 1. Línea del turno */
F.gs_turno=()=>{const P=[['Relevo','leer y preguntar'],['Charla e IPERC','antes de tocar nada'],['Recorrido','fondo, nivel, casing'],['Trabajo','corridas, ensayos, fotos'],['Corte de datos','1 h antes de terminar'],['Reporte','Word y mensaje'],['Entrega','pendientes claros']];
 return S(360,266,L(44,24,44,246,' stroke="'+GR+'" stroke-width="2"')+P.map((p,i)=>{const y=24+i*37;return C(44,y,11,' fill="'+(i===3?NA:'var(--card,#fff)')+'" stroke="'+NA+'" stroke-width="2"')+T(44,y+3.5,i+1,'middle',{b:1,c:i===3?'#fff':null})+T(66,y-1,p[0],null,{b:1,s:11})+T(66,y+11,p[1],null,{c:GR});}).join('')+
 R(232,120,116,50,' rx="5" stroke="'+NA+'"'+DSH)+T(290,138,'Cada 2 horas:','middle',{b:1})+T(290,150,'anotar avance, retorno','middle',{s:8.5})+T(290,161,'y cualquier cambio','middle',{s:8.5})+L(230,142,196,136,ARW));};
/* 2. Foto de caja */
F.gs_caja=()=>S(360,220,
 T(180,14,'Foto de caja correcta','middle',{b:1})+R(40,24,280,158,' stroke="'+GR+'"'+DSH)+
 R(58,34,244,24,' fill="'+GR+'" fill-opacity=".15"')+T(66,50,'SH-01 · Caja 12 · 34.20 – 37.05 m',null,{b:1})+
 R(58,64,244,96,' fill="'+GR+'" fill-opacity=".1"')+[0,1,2,3].map(i=>R(64,69+i*23,232,17,' fill="'+AR+'" fill-opacity=".35" stroke-width=".9"')+[90,130,176,220,262].map(x=>L(x+i*6,69+i*23,x+i*6-3,86+i*23,' stroke-width=".8"')).join('')).join('')+
 R(150,92,10,17,FILL(NA))+R(236,115,10,17,FILL(NA))+R(58,166,244,8,' fill="'+AR+'"')+[...Array(12)].map((_,i)=>L(58+i*20.3,166,58+i*20.3,174,' stroke-width=".8"')).join('')+
 T(180,196,'Pizarra arriba · tacos legibles · flexómetro abajo · testigo húmedo','middle',{s:8.5})+T(180,210,'Desde arriba, toda la caja dentro, sin sombra','middle',{s:8.5}));
/* 3. Jerarquía de controles */
F.gs_controles=()=>{const N=['Eliminar','Sustituir','Ingeniería','Administrativo','EPP'],E=['no hacer la tarea así','usar algo menos peligroso','guardas, bermas, bloqueo','PETS, permisos, señales','última barrera'];
 return S(360,196,N.map((n,i)=>{const w=190-i*32,y=14+i*32;return R(20+i*16,y,w,26,' rx="4" fill="'+NA+'" fill-opacity="'+(.6-i*.1)+'"')+T(115,y+17,n,'middle',{b:1})+T(222,y+17,E[i]);}).join('')+T(20,190,'Más arriba, más efectivo. No empieces por el EPP.',null,{b:1}));};
/* 4. Decidir */
F.gs_decidir=()=>{const B=(x,y,w,a,b,c)=>R(x,y,w,34,' rx="5"'+(c?' fill="'+c+'" fill-opacity=".2" stroke="'+c+'"':''))+T(x+w/2,y+(b?14:21),a,'middle',{b:1})+(b?T(x+w/2,y+26,b,'middle',{s:8.5}):'');
 return S(360,250,B(90,8,180,'Pasa algo no previsto','')+L(180,42,180,58,ARW)+B(90,60,180,'¿Hay riesgo para la gente?','')+L(270,77,292,77,ARW)+T(281,70,'sí','middle')+B(294,60,60,'Parar','y avisar',RO)+
 L(180,94,180,110,ARW)+T(188,105,'no')+B(90,112,180,'¿Cambia el objetivo o el costo?','')+L(270,129,292,129,ARW)+T(281,122,'sí','middle')+B(294,112,60,'Consultar','',AR)+
 L(180,146,180,162,ARW)+T(188,157,'no')+B(90,164,180,'Decidir en campo','con el dato en la mano',VE)+L(180,198,180,212,ARW)+B(90,214,180,'Escribirlo','qué, quién, hora y por qué'));};
/* 5. Relevo */
F.gs_relevo=()=>S(360,150,
 C(50,40,16)+D('M24 100 C24 66 76 66 76 100')+T(50,118,'Sale','middle',{b:1})+C(310,40,16)+D('M284 100 C284 66 336 66 336 100')+T(310,118,'Entra','middle',{b:1})+
 R(108,16,144,92,' rx="5" fill="'+NA+'" fill-opacity=".1" stroke="'+NA+'"')+['Fondo y casing ahora','Qué quedó a medias','Qué falta y cuándo','Riesgos de hoy','Dónde está cada archivo'].map((t,i)=>T(118,34+i*16,'• '+t)).join('')+
 L(82,62,104,62,ARW)+L(256,62,278,62,ARW)+T(180,140,'Quien entra repite lo principal con sus palabras','middle',{b:1}));
window.FIG=Object.assign(window.FIG||{},F);
})();

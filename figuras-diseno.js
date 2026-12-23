/* Figuras del manual de diseño de piezómetros */
(function(){
const {AG,NA,GR,VE,AR,RO,BE,S,T,L,R,D,C,ARW,WAR,NAR,DSH,FILL,COTA,SUELO,HUECO,AGUA,NIVEL,GRAVA,BENT,GROUT,ROT,TAB}=window.FC;
const F={},cd=' fill="var(--card,#fff)"';
const VW=(x,y,t,l)=>C(x,y,4.5,FILL(NA))+(t?T(x+(l?-8:8),y+3.5,t,l?'end':null,{b:1,s:9}):'');
const CG=(x,y,h,t,l)=>R(x-3,y-(h||14),6,h||14,' fill="url(#fcG)" stroke="'+VE+'" stroke-width="1.2"')+(t?T(x+(l?-8:8),y-(h||14)/2+3.5,t,l?'end':null,{b:1,s:9}):'');
const POZO=(x1,y1,x2,y2)=>L(x1,y1,x2,y2,' stroke-width="1.6"');
const FREA=(d)=>D(d,' stroke="'+AG+'" stroke-width="1.6"'+DSH),FALLA=(d)=>D(d,' stroke="'+RO+'" stroke-width="1.8" stroke-dasharray="7 4"');
const LEY=(y)=>VW(18,y,'Cuerda vibrante')+CG(121,y+7,14,'Casagrande')+L(196,y,216,y,' stroke="'+AG+'" stroke-width="1.6"'+DSH)+T(220,y+3.5,'Agua',null,{s:9})+L(256,y,278,y,' stroke="'+RO+'" stroke-width="1.8" stroke-dasharray="7 4"')+T(282,y+3.5,'Falla probable',null,{s:9});
/* 1 pasos */
F.dz_pasos=()=>{const p=[['1','¿Qué pregunta responde?','Estabilidad, filtración, drenaje, presión en arcilla'],['2','¿Cómo es el terreno?','Unidades, fallas, permeabilidad y agua, en una sección'],['3','¿Dónde va el pozo?','En la sección crítica y cruzando la zona que importa'],['4','¿A qué profundidad mide?','Una zona de medida por cada unidad o superficie clave'],['5','¿Qué tipo?','Casagrande, cuerda vibrante o mixto'],['6','¿Entra y aguanta?','Diámetros, rango del sensor, sellos y materiales'],['7','¿Cómo se usa el dato?','Frecuencia, valores de alerta y responsable']];
 return S(360,286,p.map((a,i)=>{const y=6+i*40;return R(34,y,318,32,' rx="6" stroke="'+GR+'"'+cd)+C(20,y+16,11,FILL(NA))+T(20,y+19.5,a[0],'middle',{c:'#fff',b:1,s:11})+T(44,y+14,a[1],null,{b:1,s:10})+T(44,y+25.5,a[2],null,{s:8.8,c:GR})+(i<6?L(20,y+28,20,y+43,ARW):'');}).join(''));};
/* 2 sección modelo: bien y mal */
F.dz_modelo=()=>S(360,262,D('M10 40 H120 L270 170 H350 V224 H10 Z',' fill="url(#fcT)" stroke="none"')+D('M10 40 H120 L270 170 H350',' stroke-width="1.8"')+
 D('M10 122 L214 122 M10 144 L240 144',' stroke="'+AR+'" stroke-width="1.4"')+R(10,122,204,22,FILL(AR,.28))+T(14,137,'Capa de arcilla',null,{s:9,b:1})+
 FREA('M10 78 C90 80 160 110 262 166')+FALLA('M84 40 C86 150 160 200 270 170')+
 POZO(142,59,142,206)+VW(142,104)+VW(142,133)+VW(142,161)+VW(142,70)+VW(142,200)+
 [['1',104],['2',133],['3',161],['4',70],['5',200]].map(a=>T(a[0]==='4'?133:151,a[1]+3.5,a[0],a[0]==='4'?'end':null,{b:1})).join('')+
 T(200,34,'1  Sobre la arcilla: ¿agua colgada?',null,{s:9})+T(200,47,'2  En la arcilla: responde lento',null,{s:9})+T(200,60,'3  En la falla probable: la clave',null,{s:9,b:1})+T(200,73,'4  Sobre el agua: hoy lee cero',null,{s:9,c:GR})+T(200,86,'5  Muy abajo: poco útil aquí',null,{s:9,c:GR})+LEY(246));
/* 3 tajo */
F.dz_tajo=()=>S(360,262,D('M10 34 H128 L146 74 H162 L180 114 H196 L214 154 H230 L248 194 H350 V226 H10 Z',' fill="url(#fcT)" stroke="none"')+D('M10 34 H128 L146 74 H162 L180 114 H196 L214 154 H230 L248 194 H350',' stroke-width="1.8"')+
 FREA('M10 66 C90 76 170 140 248 192')+FALLA('M84 34 C92 120 150 196 250 194')+D('M10 100 L148 226',' stroke="'+BE+'" stroke-width="3" stroke-opacity=".7"')+T(12,152,'Falla con',null,{s:8.8,b:1})+T(12,163,'arcilla',null,{s:8.8,b:1})+
 POZO(56,34,56,200)+VW(56,100)+VW(56,128)+VW(56,186)+POZO(154,74,122,206)+VW(135.5,150)+VW(127,185)+POZO(222,154,206,218)+CG(208,212,18)+
 T(56,26,'A','middle',{b:1})+T(156,68,'B','middle',{b:1})+T(224,148,'C','middle',{b:1})+
 T(212,42,'A  Detrás de la cresta: agua que',null,{s:9})+T(222,53,'viene y ambos lados de la falla',null,{s:9})+T(212,70,'B  Banco medio: superficie crítica',null,{s:9})+T(212,87,'C  Pie: presión que levanta',null,{s:9})+L(246,192,300,206,' stroke="'+AG+'" stroke-width="0"')+LEY(246));
/* 4 presa */
F.dz_presa=()=>S(360,250,D('M10 74 H128 L98 150 H10 Z',FILL(GR,.28))+T(30,112,'Relave',null,{b:1})+D('M98 150 L140 62 H164 L282 150 Z',' fill="'+AR+'" fill-opacity=".22" stroke-width="1.6"')+
 R(10,150,340,60,' fill="url(#fcT)" stroke="none"')+L(10,150,350,150,' stroke-width="1.6"')+R(176,143,110,7,' fill="url(#fcG)" stroke="'+VE+'"')+
 FREA('M10 78 H128 C140 104 160 134 184 145')+FALLA('M150 62 C156 150 210 186 292 152')+R(10,166,340,12,FILL(AR,.35))+T(14,175.5,'Capa débil',null,{s:8.8,b:1})+
 POZO(76,74,76,184)+VW(76,104,'1')+VW(76,136,'2')+POZO(152,62,152,204)+VW(152,122,'3')+VW(152,172,'4')+POZO(226,108,226,204)+VW(226,146,'5')+VW(226,172,'6')+POZO(312,150,312,204)+CG(312,200,16,'7')+
 T(186,30,'1–2  Presión en el relave',null,{s:9})+T(186,42,'3  Agua dentro de la presa',null,{s:9})+T(186,54,'4 y 6  Capa débil de la cimentación',null,{s:9})+T(214,66,'5  ¿Trabaja el dren?',null,{s:9})+T(238,78,'7  Aguas abajo del pie',null,{s:9})+LEY(234));
/* 5 botadero */
F.dz_botadero=()=>S(360,230,D('M30 150 L104 46 H222 L250 86 H270 L322 178 L30 150 Z',' fill="'+GR+'" fill-opacity=".22" stroke-width="1.6"')+D('M10 148 L350 181 V206 H10 Z',' fill="url(#fcT)" stroke="none"')+D('M10 148 L350 181',' stroke-width="1.6"')+D('M30 150 L322 178 L322 188 L30 160 Z',FILL(AR,.4))+T(92,170,'Suelo blando',null,{s:8.8,b:1})+
 FREA('M60 146 C140 140 230 156 322 176')+FALLA('M196 46 C196 150 240 182 324 184')+
 POZO(150,46,150,198)+VW(150,148,'1',1)+VW(150,166.5)+POZO(262,86,262,202)+VW(262,164,'2')+VW(262,177.5,'3')+
 T(150,38,'Desde arriba: largo y se deforma','middle',{s:8.8,c:GR})+T(272,60,'1–2  ¿Se junta agua',null,{s:9})+T(290,71,'en la base?',null,{s:9})+T(282,90,'3  Presión en',null,{s:9})+T(282,101,'el suelo blando',null,{s:9})+LEY(218));
/* 6 zona de medida */
F.dz_zona=()=>{const p=(x,t,ok,b)=>R(x,34,150,72,FILL(GR,.12))+R(x,106,150,30,FILL(AR,.35))+R(x,136,150,64,FILL(GR,.22))+T(x+4,48,'Roca fracturada',null,{s:8.8})+T(x+4,125,'Arcilla',null,{s:8.8})+T(x+4,194,'Roca maciza',null,{s:8.8})+HUECO(x+82,x+112,34,186)+b+T(x+75,20,t,'middle',{b:1,c:ok?VE:RO});
 return S(360,230,p(14,'Bien: una sola unidad',1,GROUT(97,34,28,60)+BENT(97,94,28,50)+GRAVA(97,144,28,41))+p(196,'Mal: el filtro cruza',0,GROUT(279,34,28,30)+BENT(279,64,28,14)+GRAVA(279,78,28,107))+
 T(89,216,'El dato es de la roca maciza','middle',{s:9})+T(271,216,'Mezcla: no es de ninguna','middle',{s:9}));};
/* 7 árbol de decisión */
F.dz_arbol=()=>{const q=(x,y,w,t,t2)=>R(x,y,w,34,' rx="6"'+cd)+T(x+w/2,y+(t2?14:20.5),t,'middle',{b:1,s:9.3})+(t2?T(x+w/2,y+26,t2,'middle',{s:8.8}):''),r=(y,t,t2,c)=>R(236,y,118,34,' rx="6" fill="'+c+'" fill-opacity=".22" stroke="'+c+'"')+T(295,y+14,t,'middle',{b:1,s:9.5})+T(295,y+26,t2,'middle',{s:8.5});
 const st=(y)=>L(178,y+17,234,y+17,ARW)+T(204,y+13,'Sí','middle',{s:9,b:1})+L(92,y+34,92,y+58,ARW)+T(98,y+50,'No',null,{s:9,b:1});
 return S(360,336,q(6,6,172,'¿Muestras de agua o prueba','de permeabilidad a futuro?')+st(6)+r(6,'Casagrande','o mixto si pide más',VE)+
 q(6,66,172,'¿Terreno menor que 10⁻⁶ cm/s','o cambios rápidos de presión?')+st(66)+r(66,'Cuerda vibrante','el tubo llega tarde',NA)+
 q(6,126,172,'¿Tres o más profundidades','en el mismo pozo?')+st(126)+r(126,'Cuerda vibrante','varios sensores',NA)+
 q(6,186,172,'¿Lectura automática o sitio','de difícil acceso?')+st(186)+r(186,'Cuerda vibrante','con registrador',NA)+
 q(6,246,172,'¿Punto crítico que conviene','comprobar a mano?')+st(246)+r(246,'Mixto','los dos se controlan',AG)+
 R(6,306,172,26,' rx="6" fill="'+VE+'" fill-opacity=".22" stroke="'+VE+'"')+T(92,322.5,'Casagrande: simple y durable','middle',{b:1,s:9.3}));};
/* 8 mixto */
F.dz_mixto=()=>S(360,330,SUELO(10,40,340,284)+HUECO(110,178,40,312)+GROUT(111,40,66,176)+BENT(111,216,66,28)+GRAVA(111,244,66,67)+
 R(138,18,14,284,cd)+R(138,18,14,284)+[262,268,274,280,286,292].map(y=>L(138,y,152,y,' stroke="'+AG+'"')).join('')+
 D('M160 18 V104',' stroke="'+NA+'" stroke-width="1.8"')+R(155,104,10,20,' rx="2" fill="'+NA+'"')+D('M130 18 V164',' stroke="'+NA+'" stroke-width="1.8"')+R(125,164,10,20,' rx="2" fill="'+NA+'"')+
 ROT(204,24,153,28,'PVC del Casagrande','sirve de tubo guía')+ROT(204,80,161,76,'Cable con holgura','amarrado por fuera del PVC')+ROT(204,116,167,114,'S-02 cuerda vibrante','unidad de arriba')+ROT(100,176,124,174,'S-01','unidad media','i')+ROT(204,156,179,154,'Grout','sella y rodea los sensores')+ROT(204,232,179,230,'Sello de bentonita','protege el filtro del grout')+ROT(204,280,153,278,'Ranurado y filtro','Casagrande: solo el más profundo'));
/* 9 gradiente */
F.dz_gradiente=()=>{const p=(x,t,a,b,dn,t2)=>SUELO(x,40,160,150)+R(x+42,24,10,96,cd)+R(x+42,24,10,96)+R(x+102,24,10,146,cd)+R(x+102,24,10,146)+AGUA(x+43,a,8,120-a)+AGUA(x+103,b,8,170-b)+L(x+32,a,x+62,a,' stroke="'+AG+'"')+L(x+92,b,x+122,b,' stroke="'+AG+'"')+R(x+39,112,16,10,' fill="url(#fcG)" stroke="'+VE+'"')+R(x+99,162,16,10,' fill="url(#fcG)" stroke="'+VE+'"')+(dn?L(x+77,124,x+77,164,WAR):L(x+77,164,x+77,124,WAR))+T(x+80,14,t,'middle',{b:1})+T(x+80,206,t2,'middle',{s:9});
 return S(360,214,p(12,'El agua baja',62,88,1,'El profundo marca más abajo')+p(188,'El agua sube',84,54,0,'El profundo marca más arriba'));};
/* 10 diámetros */
F.dz_diametro=()=>{const k=1.0,p=(x,D0,t,its,t2,ok)=>C(x,82,D0/2*k,' stroke-width="2.2"'+cd)+its.map(i=>C(x+i[0]*k,82+i[1]*k,i[2]/2*k,i[3]?' fill="'+i[3]+'" fill-opacity=".55"':'')).join('')+T(x,18,t,'middle',{b:1})+T(x,146,t2,'middle',{s:9})+T(x,160,ok===2?'Entra':ok?'Entra, justo':'No entra','middle',{b:1,c:ok?VE:RO});
 return S(360,196,p(62,85,'Broca PQ: 85 mm',[[-18.3,0,48.3],[25.7,0,33.4,BE],[8,-32,19,NA]],'PVC 1½" + tremie 1"',1)+p(180,85,'Broca PQ: 85 mm',[[-12.3,0,60.3],[34.6,0,33.4,BE]],'PVC 2" + tremie 1"',0)+p(298,63.5,'Broca HQ: 63.5 mm',[[-14.8,0,33.4],[11.6,0,19,NA]],'PVC 1" + sensor',2)+
 C(66,182,5,'')+T(75,185.5,'PVC',null,{s:9})+C(136,182,5,' fill="'+BE+'" fill-opacity=".55"')+T(145,185.5,'Tremie',null,{s:9})+C(216,182,5,' fill="'+NA+'" fill-opacity=".55"')+T(225,185.5,'Sensor 19 mm',null,{s:9}));};
/* 11 ejemplo */
F.dz_ejemplo=()=>{const y=d=>30+d*4,u=(a,b,t,k,c,o)=>R(44,y(a),96,(b-a)*4,FILL(c,o))+L(44,y(b),226,y(b),' stroke="'+GR+'" stroke-width=".7"')+T(48,y(b-a>30?20:(a+b)/2)+(b-a<8?3:-1),t,null,{b:1,s:9})+(b-a<8?T(136,y((a+b)/2)+3,k,'end',{s:8.5}):T(48,y(b-a>30?20:(a+b)/2)+10,k,null,{s:8.5}));
 return S(360,332,T(92,12,'Lo que hay','middle',{b:1})+T(183,12,'Diseño','middle',{b:1})+u(0,12,'Suelo','K 10⁻³ cm/s',AR,.25)+u(12,45,'Roca fracturada','K 10⁻⁴ cm/s',GR,.15)+u(45,52,'Falla','10⁻⁷ cm/s',RO,.25)+u(52,70,'Roca maciza','K 10⁻⁶ cm/s',GR,.32)+
 [0,10,20,30,40,50,60,70].map(d=>L(40,y(d),44,y(d))+T(37,y(d)+3,d,'end',{s:8.5})).join('')+L(44,y(0),226,y(0),' stroke-width="1.6"')+
 HUECO(160,206,y(0),y(70))+GROUT(161,y(0),44,240)+BENT(161,y(60),44,8)+GRAVA(161,y(62),44,32)+R(178,22,9,y(68)-22,cd)+R(178,22,9,y(68)-22)+[65,66,67,68].map(d=>L(178,y(d),187,y(d),' stroke="'+AG+'"')).join('')+
 D('M194 24 V'+y(39),' stroke="'+NA+'" stroke-width="1.6"')+R(190,y(39),8,14,' rx="2" fill="'+NA+'"')+D('M171 24 V'+y(47.5),' stroke="'+NA+'" stroke-width="1.6"')+R(167,y(47.5),8,14,' rx="2" fill="'+NA+'"')+NIVEL(46,158,y(30))+
 ROT(232,y(16),207,y(16),'Grout 60–0 m')+ROT(232,y(39),199,y(40),'S-02 a 40.0 m','sobre la falla')+ROT(232,y(48),176,y(48.7),'S-01 a 48.5 m','dentro de la falla')+ROT(232,y(58.5),207,y(61),'Sello 62–60 m')+ROT(232,y(64),188,y(66),'Ranurado 65–68 m','filtro 62–69, cama 69–70'));};
window.FIG=Object.assign(window.FIG||{},F);
})();

/* ---------- Figuras del manual de instalación de piezómetros ---------- */
(function(){
const {AG,NA,GR,VE,RO,S,T,L,R,D,C,ARW,WAR,NAR,DSH,FILL,COTA,SUELO,HUECO,AGUA,NIVEL,GRAVA,BENT,GROUT,TUBO,ROT}=window.FC;
const F={};
const RAN=(x,w,y1,y2)=>{let s='';for(let y=y1;y<y2;y+=5)s+=L(x+2,y,x+w-2,y,' stroke-width=".9"');return s;};

/* 1. Zonas del Casagrande */
F.pz_zonas=()=>S(360,400,
 SUELO(10,62,340,332)+HUECO(130,186,62,380)+
 GROUT(131,74,54,146)+BENT(131,220,54,46)+GRAVA(131,266,54,113)+
 R(122,52,72,14,' fill="'+GR+'" fill-opacity=".7"')+
 R(140,20,36,40,' fill="var(--card,#fff)" stroke-width="2"')+R(138,15,40,6,FILL('currentColor'))+
 R(151,30,14,320,' fill="var(--card,#fff)"')+R(149,26,18,5,FILL('currentColor'))+
 AGUA(152,170,12,180)+RAN(151,14,306,346)+R(150,350,16,5,FILL('currentColor'))+
 NIVEL(90,150,170)+T(88,173,'Nivel de agua','end',{c:AG})+
 ROT(118,24,139,30,'Protector con candado','','i')+
 ROT(118,50,149,40,'PVC con tapa','','i')+
 ROT(206,58,194,58,'Dado de concreto')+
 ROT(206,140,184,140,'Relleno','grout o grava, según diseño')+
 ROT(206,240,184,240,'Sello de bentonita','aísla del agua de arriba')+
 ROT(206,284,184,284,'Grava filtro','3–5 m sobre el ranurado')+
 ROT(206,326,166,326,'Tubo ranurado','por aquí entra el agua')+
 ROT(206,356,167,353,'Tapón de fondo')+
 ROT(206,374,184,370,'Cama de grava','')+
 COTA(116,221,116,265,'',0,0)+T(112,240,'1.5–2 m','end',{b:1})+T(112,251,'o el diseño','end',{s:8.5,c:GR})
);

/* 2. Tally del PVC */
F.pz_tally=()=>S(360,215,
 SUELO(10,55,340,153)+
 ['Tubo 5','Tubo 4','Tubo 3','Tubo 2'].map((t,i)=>R(150,24+i*32,22,30,' fill="var(--card,#fff)"')+T(178,42+i*32,t)).join('')+
 R(150,152,22,34,' fill="var(--card,#fff)"')+RAN(150,22,157,184)+R(149,186,24,6,FILL('currentColor'))+T(178,168,'Tubo 1 (ranurado)')+T(178,194,'Tapón')+
 COTA(130,24,130,54,'',0,0)+T(124,36,'Altura sobre','end')+T(124,47,'el terreno','end')+
 COTA(130,57,130,191,'',0,0)+T(124,126,'Fondo del','end')+T(124,137,'piezómetro','end')+
 T(270,92,'Fondo =',null,{b:1})+T(270,104,'suma de tubos')+T(270,116,'+ tapón')+T(270,128,'− altura sobre')+T(270,140,'el terreno')
);

/* 3. Tremie */
F.pz_tremie=()=>S(360,330,
 SUELO(10,60,340,262)+HUECO(110,200,60,312)+
 AGUA(111,130,88,102)+GRAVA(111,232,88,80)+
 R(176,14,13,298,' fill="var(--card,#fff)"')+RAN(176,13,262,300)+
 R(132,30,14,172,' fill="var(--card,#fff)"')+D('M124 18 L154 18 L146 32 L132 32Z',' fill="var(--card,#fff)"')+
 [44,70,98,126,154,184].map((y,i)=>C(139+(i%2?2:-2),y,2,FILL(NA))).join('')+C(136,214,2,FILL(NA))+C(143,222,2,FILL(NA))+
 L(122,10,122,226,' stroke="'+AG+'" stroke-width="1"')+R(119,222,6,9,FILL(AG))+
 ROT(212,24,154,24,'Embudo del tremie','echar despacio, en chorro fino')+
 ROT(212,82,189,82,'PVC del piezómetro')+
 ROT(212,134,146,134,'Tremie','Ø interior ≥ 3–4 veces el pellet')+
 ROT(100,100,121,100,'Cinta lastrada','mide el techo','i')+
 COTA(158,203,158,231,'',0,0)+ROT(212,204,161,215,'Punta 1–2 m','sobre el techo')+
 ROT(212,250,198,250,'Techo del material','se mide después de cada tanda')+
 T(100,226,'Techo','end',{b:1})+L(103,232,176,232,' stroke="'+NA+'" stroke-width="1.6"')
);

/* 4. Puente */
F.pz_puente=()=>S(360,235,
 SUELO(10,40,340,190)+
 HUECO(50,120,40,220)+R(78,22,14,190,' fill="var(--card,#fff)"')+GRAVA(51,150,27,62)+GRAVA(92,150,27,62)+T(85,14,'Bien','middle',{b:1,c:VE})+
 HUECO(215,285,40,220)+R(243,22,14,190,' fill="var(--card,#fff)"')+GRAVA(216,96,27,18)+GRAVA(257,96,27,18)+GRAVA(216,186,27,26)+GRAVA(257,186,27,26)+T(250,14,'Puente','middle',{b:1,c:RO})+
 ROT(136,146,120,150,'Techo parejo')+T(136,157,'y continuo',null,{s:8.5,c:GR})+
 ROT(298,92,285,100,'Material')+T(298,103,'trabado')+
 ROT(298,146,270,150,'Hueco')+T(298,157,'sin llenar')
);

/* 5. Levantar el casing por tramos */
F.pz_casing=()=>{const P=(x,zap,techo,t)=>HUECO(x,x+56,46,210)+R(x+22,24,12,176,' fill="var(--card,#fff)"')+GRAVA(x+1,techo,54,210-techo)+R(x+22,techo,12,200-techo,' fill="var(--card,#fff)"')+R(x+3,28,4,zap-28,FILL('currentColor'))+R(x+49,28,4,zap-28,FILL('currentColor'))+T(x+28,14,t,'middle',{b:1});
 return S(360,240,SUELO(10,46,340,190)+P(34,170,150,'1. Echar')+P(152,136,158,'2. Levantar')+P(270,136,118,'3. Echar')+
 L(66,150,30,150,' stroke="'+NA+'"')+COTA(98,151,98,169,'',0,0)+T(102,158,'0.5–1 m',null,{b:1})+T(102,168,'dentro',null,{s:8.5})+
 L(218,100,218,72,NAR)+T(224,90,'subir')+
 T(212,150,'el techo',null,{s:8.5})+T(212,160,'baja',null,{s:8.5}));};

/* 6. Fully grouted */
F.pz_grout=()=>S(360,330,
 SUELO(10,60,340,262)+HUECO(120,196,60,312)+GROUT(121,150,74,161)+
 R(150,18,13,286,' fill="var(--card,#fff)"')+L(150,304,163,304)+
 L(156,24,156,296,WAR)+D('M156 300 L140 306',WAR)+D('M157 300 L173 306',WAR)+
 D('M176 26 C176 90 174 150 174 196',' stroke="'+NA+'" stroke-width="1.8"')+R(169,196,10,26,' rx="2" fill="'+NA+'"')+R(171,222,6,6,FILL(GR))+
 [90,130,170].map(y=>L(163,y,174,y,' stroke="'+NA+'"')).join('')+
 ROT(212,24,177,34,'Cable con holgura','amarrado cada pocos metros')+
 ROT(212,96,164,100,'Tremie o tubo perdido','baja junto con el sensor')+
 ROT(212,152,195,152,'Grout subiendo','de abajo hacia arriba')+
 ROT(212,206,179,208,'Sensor de cuerda','vibrante, a la cota del diseño')+
 ROT(212,296,166,302,'Salida del grout','punta siempre sumergida')+
 ROT(108,120,126,120,'Agua del pozo:','sale desplazada','i')
);

/* 7. Sensor de cuerda vibrante */
F.pz_sensor=()=>S(360,170,
 R(70,60,190,44,' rx="6" fill="'+GR+'" fill-opacity=".18"')+R(48,64,22,36,' rx="3" fill="'+AR()+'" fill-opacity=".5"')+
 L(82,64,82,100,' stroke-width="2.4"')+L(84,82,218,82,' stroke="'+NA+'" stroke-width="1.6"')+R(218,72,10,20,FILL('currentColor'))+
 R(140,66,24,9,' fill="'+AG+'" fill-opacity=".5"')+D('M152 75 q-4 4 0 7',' stroke="'+AG+'"')+R(190,90,12,8,' fill="'+RO+'" fill-opacity=".6"')+
 D('M260 82 C290 82 300 70 350 70',' stroke-width="4"')+
 L(8,74,44,78,WAR)+L(8,90,44,86,WAR)+T(6,62,'Agua')+
 T(59,24,'Filtro','middle')+T(59,34,'(saturado)','middle',{s:8.5,c:GR})+L(59,38,59,62,ARW)+
 T(96,132,'Diafragma','middle')+T(96,142,'se dobla con la presión','middle',{s:8.5,c:GR})+L(90,122,83,102,ARW)+
 T(152,24,'Bobina','middle')+T(152,34,'hace vibrar y lee','middle',{s:8.5,c:GR})+L(152,38,152,64,ARW)+
 T(232,34,'Cuerda tensada','middle')+L(226,38,200,80,ARW)+
 T(214,132,'Termistor','middle')+T(214,142,'mide la temperatura','middle',{s:8.5,c:GR})+L(208,122,198,100,ARW)+
 T(322,56,'Cable','middle')+
 T(180,164,'Más presión: la cuerda se afloja y vibra a menor frecuencia','middle',{b:1})
);
function AR(){return '#C9A227';}

/* 8. Dos piezómetros en el mismo pozo */
F.pz_doble=()=>S(360,350,
 SUELO(10,46,340,298)+HUECO(120,200,46,336)+
 GROUT(121,46,78,40)+BENT(121,86,78,24)+GRAVA(121,110,78,60)+BENT(121,170,78,60)+GRAVA(121,230,78,105)+
 R(134,24,13,298,' fill="var(--card,#fff)"')+RAN(134,13,276,316)+R(133,322,15,4,FILL('currentColor'))+
 R(172,24,13,132,' fill="var(--card,#fff)"')+RAN(172,13,126,152)+R(171,156,15,4,FILL('currentColor'))+
 T(140,16,'I','middle',{b:1})+T(179,16,'II','middle',{b:1})+
 AGUA(135,200,11,122)+AGUA(173,96,11,60)+
 ROT(214,66,199,66,'Relleno')+ROT(214,98,199,98,'Sello superior')+
 ROT(214,138,186,138,'Filtro del Piez II','mide el agua de arriba')+
 ROT(214,196,199,196,'Sello intermedio','separa los dos niveles')+
 ROT(214,296,148,296,'Filtro del Piez I','mide el agua de abajo')+
 T(108,206,'Nivel I','end',{c:AG})+L(111,203,133,203,' stroke="'+AG+'"'+DSH)+
 T(108,100,'Nivel II','end',{c:AG})+L(111,97,171,97,' stroke="'+AG+'"'+DSH)
);

/* 9. Punto de referencia de la lectura */
F.pz_lectura=()=>S(360,250,
 SUELO(10,90,340,154)+R(150,40,26,196,' fill="var(--card,#fff)"')+AGUA(151,176,24,60)+
 L(163,14,163,172,' stroke="'+NA+'" stroke-width="1.4"')+R(159,166,8,12,FILL(NA))+
 NIVEL(100,150,176)+
 COTA(134,41,134,89,'',0,0)+T(128,62,'Altura del tubo','end')+T(128,73,'(stick up)','end',{s:8.5,c:GR})+
 COTA(194,40,194,176,'',0,0)+T(200,112,'Lectura de la sonda',null,{b:1})+T(200,123,'desde el tope del PVC',null,{s:8.5,c:GR})+
 COTA(134,91,134,175,'',0,0)+T(128,132,'Nivel desde','end')+T(128,143,'el terreno (mbnt)','end')+
 ROT(200,36,177,40,'Punto de lectura','marca fija en el tubo')+
 T(200,214,'Nivel (mbnt) =',null,{b:1})+T(200,226,'lectura − altura del tubo')
);
window.FIG=Object.assign(window.FIG||{},F);
})();

/* ---------- Figuras del manual de muestreo y ensayos en suelo ---------- */
(function(){
const {AG,NA,GR,VE,RO,AR,S,T,L,R,D,C,ARW,WAR,NAR,DSH,FILL,COTA,SUELO,HUECO,AGUA,NIVEL,GRAVA,BENT,TUBO,ROT}=window.FC;
const F={};
/* 1. SPT */
F.ms_spt=()=>S(360,340,
 SUELO(10,150,340,184)+HUECO(130,180,150,250)+TUBO(124,140,62,96,4)+
 L(155,20,155,262,' stroke-width="4"')+R(138,36,34,30,' rx="3" fill="'+NA+'"')+T(155,55,'63.5','middle',{b:1,c:'#fff'})+
 R(143,104,24,9,FILL('currentColor'))+R(138,76,34,22,' rx="3" stroke-dasharray="3 3" stroke="'+NA+'"')+
 R(147,250,16,66,' fill="var(--card,#fff)" stroke-width="1.6"')+L(155,254,155,312,' stroke-width=".8"')+D('M147 316 L151 322 L159 322 L163 316',' fill="'+GR+'"')+
 COTA(120,66,120,103,'',0,0)+T(114,82,'Caída','end')+T(114,93,'76 cm','end',{b:1})+
 [0,1,2].map(i=>L(128,252+i*22,182,252+i*22,' stroke="'+GR+'" stroke-width=".8"')).join('')+L(128,318,182,318,' stroke="'+GR+'" stroke-width=".8"')+
 T(122,267,'15 cm: asentar','end')+T(122,289,'15 cm: contar','end',{b:1,c:NA})+T(122,311,'15 cm: contar','end',{b:1,c:NA})+
 ROT(214,48,173,50,'Martillo de 63.5 kg')+ROT(214,108,168,108,'Yunque','recibe el golpe')+
 ROT(214,176,187,176,'Casing')+ROT(214,216,158,216,'Barra de perforación')+
 ROT(214,248,181,249,'Fondo limpio','medir antes de hincar')+ROT(214,290,164,290,'Cuchara partida')+
 T(214,316,'N = golpes de los')+T(214,327,'últimos 30 cm',null,{b:1})
);
/* 2. Cuchara abierta */
F.ms_cuchara=()=>S(360,150,
 R(40,34,52,34,' fill="'+GR+'" fill-opacity=".35"')+R(92,34,190,34,' fill="'+GR+'" fill-opacity=".15"')+D('M282 34 L320 42 L320 60 L282 68Z',' fill="'+GR+'" fill-opacity=".35"')+
 R(100,41,182,20,FILL(AR,.45))+L(92,51,282,51,DSH+' stroke-width=".8"')+
 T(66,14,'Cabezal','middle')+T(66,25,'con válvula','middle')+T(187,25,'Tubo que se abre en dos','middle')+T(304,25,'Zapata','middle')+
 COTA(282,84,100,84,'',0,0)+T(191,98,'recuperado: se mide con regla','middle',{b:1})+
 T(334,46,'abajo','middle',{s:8.5,c:GR})+T(22,54,'arriba','middle',{s:8.5,c:GR})+
 T(180,122,'Exterior 51 mm (2") · interior de la zapata 35 mm (1⅜")','middle')+T(180,136,'El derrumbe de arriba no es muestra: se bota','middle',{s:8.5,c:GR})
);
/* 3. Shelby */
F.ms_shelby=()=>S(360,240,
 T(78,14,'Al hincar','middle',{b:1})+R(10,60,150,160,' fill="url(#fcT)" stroke="none"')+HUECO(50,106,34,110)+R(62,30,32,150,' fill="var(--card,#fff)" stroke-width="1.8"')+R(63,110,30,69,FILL(AR,.5))+L(78,19,78,46,NAR)+
 T(116,92,'empujar')+T(116,103,'sin girar')+T(116,114,'ni golpear')+
 T(256,14,'Tubo sellado','middle',{b:1})+R(236,28,40,186,' fill="var(--card,#fff)" stroke-width="1.8"')+
 R(238,30,36,8,FILL(GR,.6))+R(238,38,36,24,' fill="url(#fcT)" stroke="none"')+R(238,62,36,12,FILL(NA,.7))+R(238,74,36,112,FILL(AR,.5))+R(238,186,36,12,FILL(NA,.7))+R(238,198,36,14,FILL(GR,.6))+
 ROT(292,36,275,34,'Tapa y cinta')+ROT(292,54,270,52,'Relleno')+ROT(292,74,272,69,'Parafina')+ROT(292,130,272,130,'Muestra')+ROT(292,194,272,192,'Parafina')+
 T(228,44,'ARRIBA','end',{b:1,c:RO})+T(228,208,'abajo','end')+T(228,122,'siempre','end',{s:8.5})+T(228,132,'parado','end',{s:8.5})
);
/* 4. Calicata */
F.ms_calicata=()=>S(360,255,
 R(10,60,340,30,FILL('#6B4F2A',.35))+R(10,90,340,60,FILL(AR,.28))+R(10,150,340,98,' fill="url(#fcG)" fill-opacity=".5" stroke="none"')+
 D('M110 60 L110 90 L122 90 L122 150 L134 150 L134 210 L236 210 L236 150 L248 150 L248 90 L260 90 L260 60Z',FILL('var(--card,#fff)'))+
 D('M10 60 L110 60 L110 90 L122 90 L122 150 L134 150 L134 210 L236 210 L236 150 L248 150 L248 90 L260 90 L260 60 L350 60',' stroke-width="1.6"')+
 D('M22 60 Q44 20 72 60Z',FILL('#6B4F2A',.5))+COTA(74,52,110,52,'',0,0)+T(92,42,'≥ 1 m','middle',{b:1})+
 L(248,62,248,208,' stroke="'+NA+'" stroke-width="2.4"')+T(240,128,'wincha','middle',{s:8.5,r:-90})+
 R(150,110,24,16,' fill="'+AR+'"')+T(162,104,'M-1','middle',{b:1})+R(180,176,24,16,' fill="'+GR+'"')+T(192,170,'M-2','middle',{b:1})+
 L(122,120,146,118,ARW)+L(236,186,208,184,ARW)+
 T(268,78,'Suelo orgánico')+T(268,118,'Arena limosa')+T(268,186,'Grava arenosa')+
 T(16,122,'Una muestra')+T(16,133,'por cada')+T(16,144,'estrato',null,{b:1})+
 T(185,234,'Banquetas o talud: nadie entra sin evaluación','middle',{b:1,c:RO})
);
/* 5. Etiqueta */
F.ms_etiqueta=()=>S(360,150,
 D('M40 36 Q70 20 100 36 L112 132 Q70 144 28 132Z',FILL(AR,.35)+'')+D('M40 36 Q70 20 100 36 L112 132 Q70 144 28 132Z')+D('M52 30 Q70 14 88 30',' stroke-width="2.4"')+R(44,72,52,34,' fill="var(--card,#fff)"')+
 L(98,88,140,60,ARW)+R(146,18,200,116,' rx="4" fill="var(--card,#fff)"')+
 [['Sondaje o calicata','SH-01'],['Muestra','SPT-05'],['Desde – hasta','5.00 – 5.45 m'],['Golpes','6 / 8 / 10'],['Recuperado','40 cm'],['Fecha y turno','21/12/2026 TD'],['Responsable','iniciales']].map((r,i)=>T(154,34+i*15,r[0],null,{c:GR})+T(248,34+i*15,r[1],null,{b:1})).join('')
);
/* 6. Cuarteo */
F.ms_cuarteo=()=>{const Q=(x,f)=>C(x,64,36,' stroke-width="1.4"')+(f||'');
 return S(360,150,T(56,16,'1. Mezclar','middle',{b:1})+Q(56,C(56,64,35,' fill="url(#fcG)" stroke="none"'))+
 T(180,16,'2. Partir en cuatro','middle',{b:1})+Q(180,C(180,64,35,' fill="url(#fcG)" stroke="none"'))+L(144,64,216,64)+L(180,28,180,100)+
 T(304,16,'3. Tomar dos opuestos','middle',{b:1})+Q(304,D('M304 64 L304 28 A36 36 0 0 1 340 64Z',' fill="url(#fcG)"')+D('M304 64 L304 100 A36 36 0 0 1 268 64Z',' fill="url(#fcG)"'))+L(268,64,340,64)+L(304,28,304,100)+
 L(102,64,134,64,ARW)+L(226,64,258,64,ARW)+T(180,128,'Así una muestra grande se reduce sin perder la mezcla de tamaños','middle'));};
window.FIG=Object.assign(window.FIG||{},F);
})();

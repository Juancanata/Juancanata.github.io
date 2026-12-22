/* ---------- Figuras del manual de testigo orientado y desviación ---------- */
(function(){
const {AG,NA,GR,VE,RO,AR,S,T,L,R,D,C,ARW,WAR,NAR,DSH,FILL,COTA,SUELO,HUECO,ROT}=window.FC;
const F={};
/* 1. Lado bajo del pozo */
F.or_lado=()=>S(360,230,
 SUELO(10,46,210,178)+L(50,24,160,215,' stroke-width="26" stroke="var(--card,#fff)"')+L(39,30,149,221)+L(61,18,171,209)+
 L(41.5,33,150,219,' stroke="'+NA+'" stroke-width="3"')+L(126,152,126,186,ARW)+T(156,150,'gravedad',null,{s:8.5})+L(154,148,130,158,ARW)+
 L(64,150,108,152,ARW)+T(16,149,'Lado bajo')+T(16,160,'(BOH)',null,{b:1,c:NA})+
 T(290,24,'Corte del testigo','middle',{b:1})+C(290,90,46,' fill="'+AR+'" fill-opacity=".25"')+C(290,136,4,FILL(NA))+L(290,90,290,130,DSH)+
 T(290,152,'Línea BOH: 0°','middle',{b:1,c:NA})+T(290,38,'180°','middle')+T(238,93,'90°','end')+T(341,93,'270°')+
 D('M282 122 A33 33 0 0 1 257 88',' stroke-width="1.4" marker-end="url(#fcA)"')+
 T(290,176,'Mirando hacia el fondo,','middle',{s:8.5})+T(290,187,'los grados crecen','middle',{s:8.5})+T(290,198,'en sentido horario','middle',{s:8.5})
);
/* 2. Alfa */
F.or_alfa=()=>{const P=(x,ang,t,t2)=>{const cy=98,h=22/Math.tan(ang*Math.PI/180);return R(x-22,36,44,124,' fill="'+AR+'" fill-opacity=".22"')+L(x,30,x,166,DSH)+(ang<2?L(x+8,40,x+8,156,' stroke="'+NA+'" stroke-width="2.4"'):L(x-22,cy+h,x+22,cy-h,' stroke="'+NA+'" stroke-width="2.4"'))+T(x,20,t,'middle',{b:1,c:NA})+T(x,182,t2,'middle')};
 return S(360,206,P(56,90,'α = 90°','perpendicular')+P(140,60,'α = 60°','')+P(224,30,'α = 30°','')+P(308,1,'α = 0°','paralelo')+
 D('M224 76 A22 22 0 0 1 235 79',' stroke-width="1.4"')+T(232,70,'α',null,{b:1})+T(182,182,'cortes inclinados','middle')+T(180,200,'α se mide desde el eje del testigo (línea punteada)','middle',{b:1}));};
/* 3. Beta: visto de frente; en horario mirando al fondo, del frente se gira hacia la izquierda */
F.or_beta=()=>S(360,250,
 D('M130 40 L130 200 M220 40 L220 200')+D('M130 40 A45 13 0 0 1 220 40 A45 13 0 0 1 130 40',' fill="'+AR+'" fill-opacity=".3"')+D('M130 200 A45 13 0 0 0 220 200')+
 D('M220 96 C216 74 150 128 130 156 C138 176 206 122 220 96Z',' fill="'+NA+'" fill-opacity=".3" stroke="'+NA+'" stroke-width="1.6"')+
 L(188,53,188,212,' stroke="'+AG+'" stroke-width="2"')+C(131,156,4,FILL(NA))+
 ROT(238,62,189,76,'Línea BOH (β = 0°)')+
 ROT(120,148,127,155,'Punto bajo de la elipse','hacia el fondo del pozo','i')+
 D('M187 213 A45 13 0 0 1 132 206',' stroke-width="1.6" marker-end="url(#fcA)"')+T(156,232,'β','middle',{b:1})+
 L(345,70,345,180,ARW)+T(339,125,'al fondo','middle',{r:-90})+
 T(232,192,'β: giro desde la línea')+T(232,203,'BOH hasta el punto bajo,')+T(232,214,'en horario, mirando')+T(232,225,'hacia el fondo')
);
/* 4. Armar la línea */
F.or_linea=()=>S(360,190,
 T(14,18,'Bien',null,{b:1,c:VE})+[[14,96],[112,80],[194,130]].map(p=>R(p[0],26,p[1],34,' fill="'+AR+'" fill-opacity=".25"')).join('')+L(14,43,324,43,' stroke="'+NA+'" stroke-width="2.2"')+T(14,76,'Los trozos calzan y la línea es continua')+
 T(14,104,'Mal',null,{b:1,c:RO})+[[14,96],[112,80],[204,120]].map(p=>R(p[0],112,p[1],34,' fill="'+AR+'" fill-opacity=".25"')).join('')+L(14,129,110,129,' stroke="'+NA+'" stroke-width="2.2"')+L(112,122,192,122,' stroke="'+NA+'" stroke-width="2.2"')+L(204,139,324,139,' stroke="'+NA+'" stroke-width="2.2"')+
 T(14,162,'Salto: un trozo está girado. Hueco: falta testigo.')+T(14,174,'Después del hueco la línea empieza de nuevo, con otra marca.')
);
/* 5. Alfa alto = beta incierto */
F.or_elipse=()=>S(360,150,
 T(90,16,'α = 30°','middle',{b:1})+R(68,26,44,92,' fill="'+AR+'" fill-opacity=".2"')+'<ellipse cx="90" cy="72" rx="22" ry="38" fill="'+NA+'" fill-opacity=".3" stroke="'+NA+'"/>'+C(90,110,3.5,FILL(NA))+T(90,134,'punto bajo claro','middle')+T(90,145,'β confiable','middle',{b:1,c:VE})+
 T(260,16,'α = 80°','middle',{b:1})+R(238,26,44,92,' fill="'+AR+'" fill-opacity=".2"')+'<ellipse cx="260" cy="72" rx="22" ry="4" fill="'+NA+'" fill-opacity=".3" stroke="'+NA+'"/>'+T(260,96,'¿?','middle',{b:1,c:RO})+T(260,134,'casi un círculo','middle')+T(260,145,'β dudoso','middle',{b:1,c:RO})
);
/* 6. Desviación */
F.or_desvio=()=>S(360,260,
 SUELO(10,40,340,212)+L(60,40,182,250,DSH+' stroke-width="1.6"')+D('M60 40 C104 116 132 176 146 250',' stroke="'+NA+'" stroke-width="2.6"')+
 [[81,77],[104,122],[123,168],[138,214]].map((p,i)=>C(p[0],p[1],4,FILL(NA))).join('')+
 ROT(210,96,96,104,'Pozo real')+ROT(210,140,120,142,'Pozo programado','línea recta')+
 COTA(147,248,180,248,'',0,0)+ROT(210,232,166,245,'Separación al fondo')+
 T(74,92,'survey 1','end',{s:8.5})+T(97,132,'survey 2','end',{s:8.5})+T(116,176,'survey 3','end',{s:8.5})+T(130,222,'survey 4','end',{s:8.5})
);
/* 7. Buzamiento y dirección */
F.or_plano=()=>S(360,190,
 D('M60 60 L190 40 L280 96 L150 120Z',' fill="'+NA+'" fill-opacity=".25" stroke="'+NA+'"')+D('M60 60 L190 40 L190 40 L60 60')+
 D('M150 120 L280 96 L280 30 L190 40',' stroke-dasharray="3 3" stroke-width=".8"')+
 L(125,50,215,108,NAR)+L(125,50,240,32,' stroke="none"')+L(125,50,222,50,ARW)+D('M170 50 A45 45 0 0 1 163 74')+T(176,68,'Buzamiento',null,{b:1})+
 T(232,53,'horizontal',null,{s:8.5,c:GR})+T(60,146,'Buzamiento: cuánto se inclina el plano (0–90°)')+T(60,160,'Dirección: hacia dónde baja, desde el norte (0–360°)')+T(60,176,'Se escribe 52/018',null,{b:1})
);
window.FIG=Object.assign(window.FIG||{},F);
})();

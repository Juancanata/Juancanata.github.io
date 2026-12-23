/* ---------- Figuras del manual de soplado, recuperación y desarrollo ---------- */
(function(){
const {AG,NA,GR,VE,RO,S,T,L,R,D,C,ARW,WAR,NAR,DSH,FILL,COTA,SUELO,HUECO,AGUA,NIVEL,GRAVA,BENT,TUBO,ROT}=window.FC;
const F={};
const burb=(x,w,y1,y2)=>{let s='',k=0;for(let y=y1;y<y2;y+=11,k++)s+=C(x+3+((k*7)%Math.max(1,w-6)),y,1.8,' stroke="'+AG+'" fill="var(--card,#fff)" stroke-width=".9"');return s;};

/* 1. Airlift: idea y sumergencia */
F.sp_airlift=()=>S(360,350,
 SUELO(10,70,340,272)+HUECO(120,190,70,330)+AGUA(121,166,68,164)+
 TUBO(134,40,42,270,4)+R(138,40,34,270,' fill="'+AG+'" fill-opacity=".18" stroke="none"')+burb(138,34,60,292)+
 R(152,12,6,284,' fill="var(--card,#fff)"')+L(155,16,155,290,NAR)+
 L(176,50,206,50,' stroke-width="8" stroke="'+GR+'"')+L(206,54,214,66,WAR)+
 NIVEL(84,133,166)+T(80,169,'Nivel de agua','end',{c:AG})+
 COTA(108,166,108,295,'',0,0)+T(102,228,'Largo','end')+T(102,239,'sumergido','end')+T(102,251,'(Ls)','end',{b:1})+
 COTA(14,50,14,295,'',0,0)+T(19,112,'Largo',null)+T(19,123,'total (H)',null,{b:1})+L(10,50,130,50,DSH+' stroke-width=".8"')+L(10,295,150,295,DSH+' stroke-width=".8"')+
 ROT(212,20,160,20,'Entra el aire','manguera o barra de soplado',null)+
 T(218,56,'Descarga',null,{b:1})+
 ROT(212,130,170,130,'Sube agua con aire','pesa menos que el agua sola')+
 ROT(212,296,158,296,'Punta de la manguera','aquí sale el aire')+
 ROT(212,322,186,322,'Esta agua no sale','queda debajo de la punta')
);

/* Nivel de agua durante la perforación, soplado y recuperación */
F.sp_dos=()=>{const P=(x,t,b,a,c)=>HUECO(x,x+46,64,228)+T(x+23,16,t,'middle',{b:1})+T(x+23,29,b,'middle',{s:8.5,c:GR})+T(x+23,246,a,'middle',{s:8.5})+T(x+23,257,c,'middle',{s:8.5});
 return S(360,268,SUELO(10,64,340,172)+
 P(38,'Nivel de agua','durante la perforación','tiene agua','de perforación')+AGUA(39,104,44,123)+L(61,42,61,216,' stroke-width="4" stroke="'+GR+'"')+L(50,40,50,96,WAR)+NIVEL(16,38,104)+
 P(157,'Soplado','vaciado del pozo','se saca el agua','hasta dejarlo seco')+AGUA(158,218,44,9)+R(173,42,14,168,' fill="var(--card,#fff)"')+L(180,206,180,46,WAR)+
 P(276,'Recuperación','el agua vuelve','cuando ya no cambia,','ese es el nivel real')+AGUA(277,152,44,75)+L(299,218,299,164,WAR)+NIVEL(254,276,152)+T(341,150,'nivel','middle',{s:8.5,c:AG,b:1})+T(341,161,'real','middle',{s:8.5,c:AG,b:1})+
 L(104,130,136,130,ARW)+L(222,130,254,130,ARW));};

/* 2. Dos caminos del agua */
F.sp_caminos=()=>{const P=(x,t)=>HUECO(x,x+74,50,230)+T(x+37,16,t,'middle',{b:1});
 return S(360,262,SUELO(10,50,340,206)+P(40,'Con manguera')+
 TUBO(52,30,50,186,4)+AGUA(41,130,72,100)+R(74,24,6,186,' fill="var(--card,#fff)"')+L(77,28,77,204,NAR)+L(64,206,64,60,WAR)+L(90,206,90,60,WAR)+
 P(210,'Aire por la tubería')+
 AGUA(211,130,72,100)+TUBO(230,24,34,186,4)+L(247,28,247,216,NAR)+L(219,222,219,60,WAR)+L(275,222,275,60,WAR)+
 T(77,248,'el agua sube por la tubería','middle',{s:8.5})+T(247,248,'el agua sube por el anular','middle',{s:8.5})+
 L(130,90,130,110,NAR)+T(136,100,'aire')+L(130,130,130,112,' stroke="none"')+L(130,142,130,122,WAR)+T(136,136,'agua')
);};

/* 3. Soplado por etapas */
F.sp_etapas=()=>{const P=(x,na,p,t,ab)=>HUECO(x,x+44,46,226)+AGUA(x+1,na,42,225-na)+R(x+19,26,6,p-26,' fill="var(--card,#fff)"')+L(x+22,28,x+22,p-3,NAR)+L(x-8,na,x,na,' stroke="'+AG+'"')+T(x+22,16,t,'middle',{b:1})+T(x+22,240,ab,'middle',{s:8.5});
 return S(360,250,SUELO(10,46,340,188)+P(40,80,130,'Etapa 1','punta a media altura')+P(158,130,180,'Etapa 2','baja la manguera')+P(276,180,220,'Etapa 3','cerca del fondo')+
 COTA(92,81,92,129,'',0,0)+T(97,103,'columna',null,{s:8.5})+T(97,113,'que vence',null,{s:8.5})+T(97,123,'el aire',null,{s:8.5}));};

/* 4. Curva de recuperación */
F.sp_curva=()=>{let p='M58 190';for(let i=1;i<=240;i+=4)p+=' L'+(58+i)+' '+(190-128*(1-Math.exp(-i/62))).toFixed(1);let s='';[2,6,12,20,32,48,70,100,140,190,230].forEach(i=>s+=C(58+i,190-128*(1-Math.exp(-i/62)),2.6,FILL(AG)));
 return S(360,235,L(58,30,58,200)+L(58,200,330,200)+D(p,' stroke="'+AG+'" stroke-width="1.6"')+s+
 L(58,62,326,62,' stroke="'+NA+'"'+DSH)+T(326,54,'Nivel estable','end',{c:NA,b:1})+
 T(14,120,'Nivel',null,{b:1})+T(14,131,'de agua',null)+T(195,218,'Tiempo desde que se cortó el aire','middle',{b:1})+
 T(66,186,'',null)+ROT(150,176,82,154,'Al inicio sube rápido:','leer cada 2–5 min')+ROT(210,112,226,72,'Después sube lento:','leer cada 30–60 min')+
 R(258,58,50,14,' stroke="'+VE+'"')+T(283,86,'3 lecturas','middle',{c:VE,s:8.5})+T(283,96,'con menos de 2 cm','middle',{c:VE,s:8.5}));};

/* 5. Desarrollo con pistón */
F.sp_desarrollo=()=>S(360,300,
 SUELO(10,50,340,244)+HUECO(110,196,50,282)+R(111,51,84,50,FILL(GR,.3))+BENT(111,101,84,30)+GRAVA(111,131,84,150)+
 R(140,28,26,240,' fill="var(--card,#fff)"')+AGUA(141,112,24,155)+
 (()=>{let s='';for(let y=190;y<258;y+=5)s+=L(142,y,164,y,' stroke-width=".9"');return s;})()+R(139,264,28,5,FILL('currentColor'))+
 L(153,8,153,150,' stroke-width="1.6"')+R(143,148,20,16,' rx="3" fill="'+NA+'"')+
 L(182,140,182,116,NAR)+L(182,150,182,174,NAR)+
 L(118,206,138,206,WAR)+L(138,222,118,222,WAR)+L(188,206,168,206,WAR)+L(168,222,188,222,WAR)+
 ROT(212,30,155,30,'Cuerda o varilla')+
 ROT(212,146,165,154,'Pistón o cuchara','carreras cortas y suaves')+
 ROT(212,206,190,212,'El agua entra y sale','y saca los finos del filtro')+
 ROT(100,196,139,210,'Ranurado','','i')+
 ROT(100,118,110,116,'Sello','no golpear aquí','i')
);

/* 6. Medidor multiparámetro */
F.sp_multi=()=>S(360,215,
 D('M60 60 L72 190 L168 190 L180 60',' fill="none"')+D('M64.1 104 L72 190 L168 190 L175.9 104Z',FILL(AG,.28))+L(64.1,104,175.9,104,' stroke="'+AG+'"')+
 R(104,10,32,78,' rx="6" fill="var(--card,#fff)"')+R(109,18,22,18,' fill="'+GR+'" fill-opacity=".3"')+T(120,30,'7.4','middle',{b:1})+C(120,48,4)+
 R(108,88,24,60,' rx="3" fill="'+GR+'" fill-opacity=".25"')+C(115,150,4,' fill="'+AG+'" fill-opacity=".6"')+R(122,146,7,7,FILL(NA))+
 L(108,104,132,104,' stroke="'+NA+'" stroke-width="2.4"')+
 ROT(196,26,132,26,'Lectura','esperar a que deje de variar')+
 ROT(196,84,133,104,'Marca de inmersión','el agua llega hasta aquí')+
 ROT(196,130,131,149,'Electrodos','sin tocar fondo ni paredes')+
 T(196,166,'Agitar suave para')+T(196,177,'sacar las burbujas')+
 T(120,206,'Muestra recién sacada del pozo','middle',{b:1})
);

/* 7. Cable de seguridad de la manguera */
F.sp_whip=()=>S(360,140,
 L(10,70,150,70,' stroke-width="14" stroke="'+GR+'"')+L(210,70,350,70,' stroke-width="14" stroke="'+GR+'"')+
 R(146,58,30,24,' rx="4" fill="'+NA+'" fill-opacity=".7"')+R(184,58,30,24,' rx="4" fill="'+NA+'" fill-opacity=".7"')+L(176,70,184,70,' stroke-width="6"')+
 C(98,70,10,' stroke-width="2.4"')+C(262,70,10,' stroke-width="2.4"')+D('M98 60 C130 30 230 30 262 60',' stroke-width="2.4"')+
 T(180,22,'Cable de seguridad (whip check)','middle',{b:1})+T(180,104,'Unión con seguros puestos','middle')+L(180,95,180,84,ARW)+
 T(40,104,'Manguera de aire','middle')+T(180,126,'Si la unión falla, el cable no deja que la manguera golpee','middle',{s:8.5,c:GR})
);
window.FIG=Object.assign(window.FIG||{},F);
})();

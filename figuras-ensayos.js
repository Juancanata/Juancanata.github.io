/* ---------- Figuras de los manuales de ensayos de campo: SPT, LPT, Shelby, CPTu, calicatas y geofísica ---------- */
(function(){
const {AG,NA,GR,VE,AR,RO,BE,S,T,L,R,D,C,ARW,WAR,NAR,DSH,FILL,COTA,SUELO,HUECO,AGUA,NIVEL,GRAVA,BENT,TUBO,ROT,TAB}=window.FC;
const F={};
const CARD=' fill="var(--card,#fff)"';

/* ===== SPT ===== */
// Cuchara partida con medidas
F.spt_cuchara=()=>S(360,156,
 R(30,52,30,26,' rx="3" fill="'+GR+'" fill-opacity=".35"')+T(45,44,'Cabezal','middle')+
 R(60,55,190,20,CARD+' stroke-width="1.6"')+L(60,65,250,65,DSH+' stroke="'+GR+'"')+
 D('M250 55 L278 58 L278 72 L250 75Z',' fill="'+GR+'" fill-opacity=".5"')+T(264,92,'Zapata','middle')+
 T(155,48,'Tubo partido en dos mitades','middle',{b:1})+
 COTA(60,104,278,104,'457 a 610 mm de largo',169,98,'middle')+
 L(292,55,292,75,' stroke-width="1"')+L(288,55,296,55)+L(288,75,296,75)+T(300,62,'Ø ext.')+T(300,73,'50.8 mm',null,{b:1})+
 T(20,124,'Ø interior 38.1 mm (34.9 mm en la zapata). Bola o válvula en el',null,{s:8.5})+T(20,135,'cabezal para que la muestra no se salga.',null,{s:8.5})+
 T(20,147,'Revisa: zapata sin mellas, mitades que cierran bien, válvula limpia',null,{s:8.5,c:GR}));
// Conteo por tramos y cálculo de N
F.spt_tramos=()=>{const y0=24,h=34;let b='';
 [['0–15 cm','6','No cuenta',GR],['15–30 cm','8','Cuenta',NA],['30–45 cm','10','Cuenta',NA]].forEach((t,i)=>{const y=y0+i*h;
  b+=R(40,y,110,h,' fill="'+(i?NA:GR)+'" fill-opacity="'+(i?'.18':'.15')+'" stroke="'+GR+'"')+T(95,y+21,t[0],'middle',{b:1})+
   T(180,y+15,t[1]+' golpes',null,{b:1,s:11})+T(180,y+28,t[2],null,{c:t[3]});});
 b+=L(30,y0,30,y0+3*h,' stroke-width="2"')+T(24,y0+8,'Barra','end',{s:8})+
  R(250,y0+20,98,58,' rx="6" fill="'+NA+'" fill-opacity=".12" stroke="'+NA+'"')+T(299,y0+40,'N = 8 + 10','middle',{b:1,s:11})+T(299,y0+58,'N = 18','middle',{b:1,s:14,c:NA})+
  T(20,y0+3*h+22,'Se anota: 6 / 8 / 10   N = 18   recuperación en cm',null,{b:1});
 return S(360,150,b);};
// Tres tipos de martillo
F.spt_martillos=()=>{const M=(x,t,t2,body)=>body+T(x,132,t,'middle',{b:1})+T(x,144,t2,'middle',{s:8.5,c:GR});
 return S(360,152,
  M(60,'Dona (donut)','energía 45–60 %',L(60,14,60,118,' stroke-width="3"')+R(40,42,40,26,' rx="4" fill="'+NA+'"')+R(50,96,20,8,FILL('currentColor'))+D('M60 30 q-14 -14 -24 0',' stroke="'+GR+'"')+T(34,40,'cuerda','end',{s:8}))+
  M(180,'Seguridad','energía 55–70 %',L(180,14,180,118,' stroke-width="3"')+R(164,30,32,70,' rx="5" fill="'+NA+'" fill-opacity=".85"')+R(170,92,20,10,FILL('currentColor')))+
  M(300,'Automático','energía 70–95 %',L(300,14,300,118,' stroke-width="3"')+R(280,22,40,82,' rx="4" fill="'+GR+'" fill-opacity=".3"')+R(286,40,28,30,' rx="3" fill="'+NA+'"')+D('M314 28 v58',' stroke="'+GR+'"')+T(326,52,'cadena',null,{s:8}))+
  T(180,8,'Mismo peso y caída, distinta energía: pide el certificado','middle',{s:8.5}));};
// Gráfico N vs profundidad
F.spt_perfil=()=>{const X=v=>60+v*4.4,Y=z=>24+z*12;let b=R(60,24,264,180,' stroke="'+GR+'" stroke-width=".8"');
 [0,10,20,30,40,50,60].forEach(v=>{b+=L(X(v),24,X(v),204,' stroke="'+GR+'" stroke-width=".4"')+T(X(v),18,v,'middle',{s:8});});
 [0,3,6,9,12,15].forEach(z=>{b+=L(60,Y(z),324,Y(z),' stroke="'+GR+'" stroke-width=".4"')+T(54,Y(z)+3,z,'end',{s:8});});
 const P=[[1.5,4],[3,7],[4.5,6],[6,15],[7.5,22],[9,26],[10.5,34],[12,50],[13.5,55]];
 b+=D('M'+P.map(p=>X(p[1])+' '+Y(p[0])).join(' L'),' stroke="'+NA+'" stroke-width="1.8"')+P.map(p=>C(X(p[1]),Y(p[0]),3,' fill="'+NA+'" stroke="none"')).join('');
 b+=R(60,Y(0),264,Y(5)-Y(0),' fill="'+AR+'" fill-opacity=".08" stroke="none"')+T(320,Y(2.3),'Arena suelta','end',{s:8.5})+T(320,Y(8),'Arena media a densa','end',{s:8.5})+T(310,Y(12.6),'Rechazo','end',{s:8.5,b:1,c:RO})+
  T(192,222,'N (golpes / 30 cm)','middle')+T(22,114,'Profundidad (m)','middle',{r:-90});
 return S(360,230,b);};
// Errores
F.spt_errores=()=>S(360,170,
 T(90,14,'Fondo con derrumbe','middle',{b:1})+HUECO(60,120,24,140)+R(60,112,60,28,' fill="'+GR+'" fill-opacity=".45" stroke="none"')+R(84,70,12,42,CARD+' stroke-width="1.4"')+T(90,158,'El N sale falso','middle',{c:RO})+
 T(270,14,'Agua del pozo bajo el freático','middle',{b:1})+SUELO(200,40,140,110)+HUECO(240,300,40,150)+AGUA(240,104,60,46)+NIVEL(200,236,80)+T(198,76,'freático',null,{s:8})+
 L(270,148,270,122,NAR)+T(270,164,'La arena sube y el N sale bajo','middle',{c:RO}));

/* ===== LPT ===== */
F.lpt_compara=()=>{const SP=(x,w,h,lab,dat)=>R(x-w/2,150-h,w,h,CARD+' stroke-width="1.6"')+D('M'+(x-w/2)+' 150 L'+(x-w/2+3)+' 160 L'+(x+w/2-3)+' 160 L'+(x+w/2)+' 150',' fill="'+GR+'"')+T(x,176,lab,'middle',{b:1})+T(x,188,dat,'middle',{s:8.5,c:GR});
 return S(360,196,
  R(70,22,40,30,' rx="4" fill="'+NA+'"')+T(90,41,'63.5 kg','middle',{b:1,c:'#fff',s:9})+COTA(54,52,54,82,'',0,0)+T(50,70,'76 cm','end',{s:8.5})+L(90,52,90,92,' stroke-width="2.5"')+SP(90,26,58,'SPT','Ø ext. 50.8 · int. 38.1 mm')+
  R(230,6,68,40,' rx="4" fill="'+NA+'"')+T(264,30,'100 kg','middle',{b:1,c:'#fff',s:10})+COTA(214,46,214,92,'',0,0)+T(210,72,'150 cm','end',{s:8.5})+L(264,46,264,90,' stroke-width="3.5"')+SP(264,38,60,'LPT japonés','Ø ext. 73 · int. 50 mm')+
  T(180,14,'','middle'));};
F.lpt_grava=()=>S(360,150,
 T(90,14,'Cuchara SPT en grava','middle',{b:1})+R(72,24,36,90,CARD+' stroke-width="1.6"')+C(90,124,13,' fill="'+AR+'" stroke="currentColor"')+T(90,146,'La piedra tapa la boca','middle',{c:RO,s:8.5})+
 T(270,14,'Cuchara LPT','middle',{b:1})+R(246,24,48,90,CARD+' stroke-width="1.6"')+GRAVA(250,60,40,54)+C(262,96,7,' fill="'+AR+'"')+C(280,82,6,' fill="'+AR+'"')+T(270,146,'Entra más grava, menos sesgo','middle',{c:VE,s:8.5})+
 T(180,70,'La boca debe ser','middle',{s:8.5})+T(180,82,'bastante mayor','middle',{s:8.5})+T(180,94,'que la grava','middle',{s:8.5}));

/* ===== Shelby ===== */
F.sh_tubo=()=>S(360,170,
 R(40,40,240,34,CARD+' stroke-width="1.6"')+L(40,44,280,44,' stroke="'+GR+'" stroke-width=".6"')+L(40,70,280,70,' stroke="'+GR+'" stroke-width=".6"')+
 D('M280 40 L292 46 L292 68 L280 74',' stroke-width="1.6"')+T(292,34,'Filo afilado','middle',{s:8.5})+
 C(60,57,4,' stroke="'+GR+'"')+C(74,57,4,' stroke="'+GR+'"')+T(67,30,'Pernos al cabezal','middle',{s:8.5})+
 COTA(40,92,292,92,'914 mm (3 pies)',166,86,'middle')+
 L(310,40,310,74,' stroke-width="1"')+L(306,40,314,40)+L(306,74,314,74)+T(318,54,'Ø ext.')+T(318,66,'76.2 mm',null,{b:1})+
 TAB(30,110,[150,90,60],18,[['Tubo (Ø ext.)','Pared','Largo'],['50.8 mm (2")','1.24 mm','914 mm'],['76.2 mm (3") · el más usado','1.65 mm','914 mm']],{s:8.5}));
F.sh_pasos=()=>{const P=(x,n,t,body)=>body+T(x,16,n+'. '+t,'middle',{b:1,s:9});let b='';
 b+=P(48,1,'Limpiar',SUELO(8,40,80,120)+HUECO(30,66,40,160)+L(48,60,48,150,WAR)+T(48,174,'sin chorro abajo','middle',{s:8}));
 b+=P(136,2,'Apoyar',SUELO(96,40,80,120)+HUECO(118,154,40,160)+L(136,24,136,112,' stroke-width="2"')+R(128,112,16,46,CARD+' stroke-width="1.6"')+T(136,174,'sin golpe','middle',{s:8}));
 b+=P(224,3,'Empujar',SUELO(184,40,80,120)+HUECO(206,242,40,120)+R(216,96,16,60,CARD+' stroke-width="1.6"')+R(218,120,12,36,' fill="'+AR+'" fill-opacity=".6" stroke="none"')+L(224,30,224,90,NAR)+T(224,174,'de un tirón, sin girar','middle',{s:8}));
 b+=P(312,4,'Esperar y sacar',SUELO(272,40,80,120)+HUECO(294,330,40,124)+R(304,66,16,58,CARD+' stroke-width="1.6"')+R(306,70,12,52,' fill="'+AR+'" fill-opacity=".6" stroke="none"')+L(312,62,312,28,WAR)+D('M300 140 a12 6 0 1 0 24 0',ARW)+T(312,174,'5–15 min, girar y subir','middle',{s:8}));
 return S(360,182,b);};
F.sh_sellado=()=>S(360,150,
 R(40,50,240,34,CARD+' stroke-width="1.6"')+R(62,53,196,28,' fill="'+AR+'" fill-opacity=".55" stroke="none"')+
 R(44,53,18,28,' fill="'+GR+'" fill-opacity=".35" stroke="none"')+R(258,53,18,28,' fill="'+GR+'" fill-opacity=".35" stroke="none"')+
 R(30,46,10,42,' rx="2" fill="currentColor"')+R(280,46,10,42,' rx="2" fill="currentColor"')+
 ROT(60,30,52,56,'Parafina 2 cm','en capas, tibia')+ROT(214,30,200,56,'Muestra')+ROT(320,112,285,84,'Tapa + cinta',null,'i')+
 L(120,104,200,104,NAR)+T(160,122,'ARRIBA','middle',{b:1,c:NA,s:11})+T(160,138,'Rótulo en el tubo, no solo en la tapa','middle',{s:8.5}));
F.sh_caja=()=>S(360,170,
 R(80,30,200,120,' rx="4" stroke-width="1.6"')+[0,1,2,3].map(i=>R(100+i*44,40,24,100,' rx="3"'+CARD+' stroke-width="1.4"')+R(103+i*44,52,18,80,' fill="'+AR+'" fill-opacity=".5" stroke="none"')).join('')+
 GRAVA(84,140,192,8)+T(180,164,'Parados, acolchados y sin golpes ni sol','middle',{b:1})+
 L(56,130,56,50,NAR)+T(50,90,'Arriba','end',{c:NA,b:1})+T(180,22,'Caja con espuma o aserrín','middle',{s:8.5}));

/* ===== CPTu ===== */
F.cp_cono=()=>S(360,220,
 R(150,14,40,70,CARD+' stroke-width="1.4"')+T(170,10,'Barras','middle',{s:8.5})+
 R(150,84,40,70,' fill="'+NA+'" fill-opacity=".2" stroke-width="1.6"')+
 R(150,154,40,8,' fill="'+AG+'"')+D('M150 162 L170 204 L190 162Z',' fill="'+GR+'" fill-opacity=".4" stroke-width="1.6"')+
 ROT(232,56,191,50,'Inclinómetro y electrónica')+ROT(232,118,191,118,'Manguito de fricción','fs · 150 cm²')+ROT(232,160,191,158,'Filtro u₂','presión de poros')+ROT(232,192,182,186,'Cono 60°','qc · 10 cm²')+
 ROT(110,120,150,120,'Empuje constante',null,'i')+T(110,131,'20 mm/s','end',{b:1,c:NA})+L(118,60,118,96,NAR));
F.cp_perfil=()=>{const Z=z=>26+z*9;let b='';const col=(x,w,tit,un,pts,c)=>{let s=R(x,26,w,180,' stroke="'+GR+'" stroke-width=".7"')+T(x+w/2,12,tit,'middle',{b:1})+T(x+w/2,22,un,'middle',{s:7.5,c:GR});s+=D('M'+pts.map(p=>(x+p[1]*w)+' '+Z(p[0])).join(' L'),' stroke="'+c+'" stroke-width="1.5"');return s;};
 const qt=[[0,.15],[2,.2],[3,.12],[5,.1],[7,.12],[8,.55],[10,.7],[12,.6],[13,.15],[16,.18],[18,.75],[20,.8]],fs=[[0,.3],[3,.35],[5,.4],[7,.42],[8,.25],[10,.2],[12,.22],[13,.5],[16,.55],[18,.25],[20,.22]],u=[[0,0],[2,.05],[3,.3],[5,.4],[7,.5],[8,.12],[10,.14],[12,.16],[13,.7],[16,.8],[18,.25],[20,.27]];
 b+=col(40,90,'qt','MPa',qt,NA)+col(140,90,'fs','kPa',fs,VE)+col(240,90,'u₂','kPa',u,AG);
 b+=D('M240 '+Z(0)+' L'+(240+90*0.6)+' '+Z(20),' stroke="'+AG+'" stroke-dasharray="3 3"')+T(334,Z(17),'u₀','end',{s:8,c:AG});
 [0,5,10,15,20].forEach(z=>b+=T(34,Z(z)+3,z,'end',{s:8}));
 b+=T(14,116,'Profundidad (m)','middle',{r:-90,s:8.5})+T(84,Z(9)+3,'arena','middle',{s:8})+T(84,Z(4.5)+3,'arcilla','middle',{s:8})+T(84,Z(19)+3,'arena','middle',{s:8});
 return S(360,214,b);};
F.cp_disipacion=()=>{const X=t=>50+Math.log10(t)/Math.log10(3000)*270,Y=u=>30+(1-u)*120;let b=R(50,30,270,120,' stroke="'+GR+'" stroke-width=".7"');
 [1,10,100,1000].forEach(t=>b+=L(X(t),30,X(t),150,' stroke="'+GR+'" stroke-width=".4"')+T(X(t),164,t+' s','middle',{s:8}));
 const P=[];for(let k=0;k<=60;k++){const t=Math.pow(10,k/60*Math.log10(3000)),uu=1/(1+Math.pow(t/90,0.9))*0.85+0.15;P.push([X(t),Y(uu)]);}
 b+=D('M'+P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L'),' stroke="'+AG+'" stroke-width="1.8"')+L(50,Y(.15),320,Y(.15),' stroke="'+GR+'"'+DSH)+T(316,Y(.15)-4,'u₀ (equilibrio)','end',{s:8});
 const t50=Math.pow(10,Math.log10(90*Math.pow(0.85/0.425-1,1/0.9)));b+=L(50,Y(.575),X(t50),Y(.575),' stroke="'+NA+'"'+DSH)+L(X(t50),Y(.575),X(t50),150,' stroke="'+NA+'"'+DSH)+T(X(t50)+4,140,'t₅₀',null,{b:1,c:NA})+T(56,Y(.575)-4,'50 % disipado',null,{s:8,c:NA});
 b+=T(185,178,'Tiempo (escala logarítmica)','middle',{s:8.5})+T(20,90,'u₂','middle',{r:-90});
 return S(360,184,b);};
F.cp_ic=()=>{const Z=[[1,1.31,'Arena gravosa a densa',AR],[1.31,2.05,'Arenas',AR],[2.05,2.6,'Mezclas de arena',VE],[2.6,2.95,'Mezclas de limo',BE],[2.95,3.6,'Arcillas',AG],[3.6,4,'Orgánicos',GR]];let b='';const X=v=>20+(v-1)/3*320;
 Z.forEach((z,i)=>{b+=R(X(z[0]),30,X(z[1])-X(z[0]),26,' fill="'+z[3]+'" fill-opacity="'+(.18+i*.08)+'" stroke="'+GR+'" stroke-width=".6"')+T(i?(X(z[0])+X(z[1]))/2:X(z[0]),72+(i%2)*12,z[2],i?'middle':null,{s:8});});
 [1,1.31,2.05,2.6,2.95,3.6,4].forEach(v=>b+=T(X(v),24,v,'middle',{s:7.5}));
 b+=L(X(2.6),20,X(2.6),62,' stroke="'+NA+'" stroke-width="2"')+T(X(2.6),104,'Ic ≈ 2.6: frontera entre comportamiento drenado y no drenado','middle',{s:8.5,b:1,c:NA});
 return S(360,112,b);};

/* ===== Calicatas ===== */
F.ca_corte=()=>S(360,200,
 SUELO(10,50,340,140)+D('M70 50 L100 80 L100 100 L130 100 L130 170 L230 170 L230 100 L260 100 L260 80 L290 50Z',' fill="var(--card,#fff)" stroke="'+GR+'" stroke-width="1.4"')+
 D('M300 50 l16 -18 l18 18Z',' fill="'+GR+'" fill-opacity=".5" stroke="'+GR+'"')+T(318,26,'Acopio','middle',{s:8.5})+COTA(290,58,300,58,'',0,0)+T(296,72,'≥ 1 m','middle',{s:8,b:1})+
 ROT(40,124,100,92,'Banqueta','o talud',)+ROT(190,140,180,160,'Fondo','')+
 L(140,104,140,166,' stroke="'+NA+'" stroke-width="2"')+[0,1,2,3].map(i=>L(136,110+i*15,144,110+i*15,' stroke="'+NA+'"')).join('')+T(146,112,'wincha',null,{s:8})+
 T(180,190,'Nadie entra sin talud, banqueta o entibado evaluado · ≥ 1.50 m = PETAR','middle',{b:1,s:8.5})+
 L(10,40,60,40,' stroke="'+GR+'"')+T(14,34,'terreno natural',null,{s:8}));
F.ca_perfil=()=>{const E=[[0,.3,'Material orgánico','OL',GR],[.3,1.4,'Grava arcillosa con arena','GC',AR],[1.4,2.2,'Arena limosa','SM',VE],[2.2,3,'Arcilla de baja plasticidad','CL',AG]];const Y=z=>24+z*50;let b='';
 E.forEach(e=>{b+=R(60,Y(e[0]),50,Y(e[1])-Y(e[0]),' fill="'+e[4]+'" fill-opacity=".28" stroke="'+GR+'"')+T(120,(Y(e[0])+Y(e[1]))/2+3,e[3]+' · '+e[2],null,{s:9})+T(54,Y(e[1])+3,e[1].toFixed(1),'end',{s:8});});
 b+=T(54,Y(0)+3,'0.0','end',{s:8})+NIVEL(30,58,Y(2.6))+T(26,Y(2.6)-4,'agua',null,{s:7.5,c:AG})+
  [[0.9,'M-1'],[1.8,'M-2'],[2.6,'M-3']].map(m=>C(85,Y(m[0]),5,' fill="'+NA+'" stroke="none"')+T(300,Y(m[0])+3,m[1]+' bolsa','start',{s:8,c:NA})).join('')+
  R(250,Y(1.0),40,14,' rx="2" stroke="'+NA+'"')+T(270,Y(1.0)+10,'DC','middle',{s:8,c:NA})+T(296,Y(1.0)+10,'densidad in situ',null,{s:8})+
  T(180,14,'Registro de calicata: estratos medidos desde el terreno natural','middle',{b:1,s:9});
 return S(360,186,b);};
F.ca_cono=()=>S(360,222,
 R(140,14,60,70,' rx="5"'+CARD+' stroke-width="1.6"')+GRAVA(144,40,52,40)+T(170,30,'Frasco','middle',{s:8.5})+T(170,8,'arena calibrada','middle',{s:8,c:GR})+
 R(162,84,16,12,' fill="'+GR+'"')+T(208,93,'Válvula',null,{s:8.5})+
 D('M130 96 L210 96 L184 128 L156 128Z',CARD+' stroke-width="1.6"')+T(220,114,'Cono',null,{s:8.5})+
 R(110,128,120,8,' fill="currentColor" fill-opacity=".7" stroke="none"')+T(240,135,'Placa base',null,{s:8.5})+
 SUELO(20,136,300,64)+D('M150 136 L150 176 Q170 190 190 176 L190 136',' fill="'+AR+'" fill-opacity=".5" stroke-width="1.4"')+T(110,170,'Hoyo excavado','end',{s:8.5})+T(110,181,'(suelo pesado y guardado)','end',{s:7.5,c:GR})+
 T(180,214,'Volumen del hoyo = arena que entró ÷ densidad de la arena','middle',{s:8.5,b:1}));
F.ca_bloque=()=>S(360,198,
 D('M120 50 L220 50 L250 30 L150 30Z',' fill="'+AR+'" fill-opacity=".35"')+R(120,50,100,100,' fill="'+AR+'" fill-opacity=".55"')+D('M220 50 L250 30 L250 130 L220 150Z',' fill="'+AR+'" fill-opacity=".4"')+
 R(112,44,116,112,' fill="none" stroke="'+GR+'" stroke-dasharray="2 2"')+
 ROT(80,64,118,64,'Parafina + gasa','varias capas','i')+ROT(80,122,118,122,'Marca ARRIBA','y la orientación','i')+COTA(120,160,220,160,'≈ 30 cm',170,172,'middle')+
 L(170,24,170,6,NAR)+T(176,12,'ARRIBA',null,{b:1,c:NA})+T(180,190,'Se talla a mano, se cubre y viaja en caja con aserrín','middle',{s:8.5}));
F.ca_dpl=()=>S(360,210,
 L(120,10,120,186,' stroke-width="2.5"')+R(108,30,24,30,' rx="3" fill="'+NA+'"')+T(120,49,'10 kg','middle',{s:8,c:'#fff',b:1})+R(112,82,16,8,FILL('currentColor'))+COTA(96,60,96,82,'',0,0)+T(92,74,'50 cm','end',{s:8.5,b:1})+
 SUELO(20,140,180,60)+D('M114 186 L120 198 L126 186Z',' fill="'+GR+'"')+
 [0,1,2].map(i=>L(112,150+i*12,128,150+i*12,' stroke="'+NA+'"')).join('')+T(132,156,'cada 10 cm',null,{s:8,c:NA})+
 TAB(220,24,[60,70],18,[['Prof. (m)','Golpes'],['0.0–0.1','3'],['0.1–0.2','4'],['0.2–0.3','6'],['0.3–0.4','9'],['…','…']],{s:8.5})+
 T(250,150,'Cono de 60°',null,{s:8.5})+T(250,162,'hasta ~8 m',null,{s:8.5,c:GR}));
F.ca_anillos=()=>S(360,170,
 SUELO(20,100,320,60)+R(100,60,160,54,' stroke-width="1.8"'+CARD)+R(150,72,60,42,' stroke-width="1.8"')+AGUA(102,80,46,30)+AGUA(152,80,56,30)+AGUA(212,80,46,30)+
 ROT(80,50,104,62,'Anillo exterior',null,'i')+ROT(290,50,206,72,'Anillo interior','aquí se mide')+
 D('M180 114 q-4 18 0 34 M170 114 q-4 18 0 30 M190 114 q4 18 0 30',' stroke="'+AG+'"'+DSH)+T(180,166,'El anillo exterior evita que el agua del interior se vaya de lado','middle',{s:8.5}));

/* ===== Geofísica ===== */
F.gf_refraccion=()=>{let b=R(10,40,340,60,' fill="'+AR+'" fill-opacity=".18" stroke="none"')+R(10,100,340,70,' fill="'+GR+'" fill-opacity=".3" stroke="none"')+L(10,100,350,100,' stroke-width="1.4"')+L(10,40,350,40,' stroke-width="1.6"')+
  T(180,74,'Capa 1 · Vp lenta (suelo)','middle',{s:8.5})+T(345,150,'Capa 2 · Vp rápida (roca)','end',{s:8.5});
 b+=D('M30 34 l6 -10 l6 10Z',' fill="'+NA+'" stroke="none"')+T(36,18,'Fuente','middle',{s:8});
 for(let i=0;i<8;i++){const x=80+i*36;b+=D('M'+(x-4)+' 40 l4 -8 l4 8',' stroke="'+AG+'" stroke-width="1.6"');}
 b+=T(206,26,'Geófonos','middle',{s:8,c:AG})+D('M36 40 L80 40',' stroke="'+NA+'"')+D('M36 40 L100 100 L260 100 L296 40',' stroke="'+NA+'" stroke-width="1.6"')+D('M36 40 L60 100',' stroke="'+NA+'"'+DSH)+
  T(150,116,'onda que viaja por la roca (refractada)','middle',{s:8,c:NA});
 return S(360,176,b);};
F.gf_masw=()=>{let b=SUELO(10,60,340,40);b+=D('M24 56 l6 -10 l6 10Z',' fill="'+NA+'" stroke="none"')+T(30,40,'Golpe','middle',{s:8});
 for(let i=0;i<12;i++){const x=70+i*22;b+=D('M'+(x-4)+' 60 l4 -8 l4 8',' stroke="'+AG+'" stroke-width="1.6"');}
 b+=D('M40 70 q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0',' stroke="'+NA+'"')+T(200,92,'Ondas superficiales (Rayleigh)','middle',{s:8,c:NA});
 b+=R(40,112,120,80,' stroke="'+GR+'" stroke-width=".8"')+D('M50 126 Q80 150 110 168 T150 182',' stroke="'+AG+'" stroke-width="1.6"')+T(100,206,'Curva de dispersión','middle',{s:8});
 b+=L(170,152,196,152,ARW)+R(210,112,120,80,' stroke="'+GR+'" stroke-width=".8"')+D('M240 112 V130 H270 V156 H300 V192',' stroke="'+NA+'" stroke-width="1.8"')+T(270,206,'Perfil de Vs vs profundidad','middle',{s:8});
 return S(360,214,b);};
F.gf_ert=()=>{let b=SUELO(10,40,340,120);
 for(let i=0;i<16;i++){const x=24+i*21;b+=L(x,32,x,46,' stroke-width="2"')+C(x,30,2.2,' fill="'+NA+'" stroke="none"');}
 b+=T(180,20,'Electrodos a igual distancia, unidos por un cable','middle',{s:8.5});
 b+=D('M60 150 Q110 70 180 96 T320 150',' fill="'+AG+'" fill-opacity=".25" stroke="'+AG+'"')+T(180,124,'Zona de baja resistividad','middle',{s:8.5,b:1,c:AG})+T(180,136,'(agua, arcilla, relave húmedo)','middle',{s:8,c:AG});
 b+=R(220,54,60,24,' rx="4" fill="'+RO+'" fill-opacity=".2" stroke="'+RO+'"')+T(250,70,'alta','middle',{s:8,c:RO})+T(180,176,'Pseudosección de resistividad (ohm·m)','middle',{s:8.5});
 return S(360,184,b);};
F.gf_downhole=()=>S(360,210,
 SUELO(10,40,340,160)+HUECO(170,190,40,196)+GROUT0(170,40,20,156)+
 D('M100 36 l8 -12 l8 12Z',' fill="'+NA+'" stroke="none"')+T(108,18,'Golpe en superficie','middle',{s:8})+
 [80,120,160].map(y=>R(174,y,12,10,' fill="'+AG+'"')).join('')+ROT(260,124,187,125,'Geófono en el pozo','a cada profundidad')+
 L(116,40,176,85,' stroke="'+NA+'"'+DSH)+L(116,40,176,125,' stroke="'+NA+'"'+DSH)+L(116,40,176,165,' stroke="'+NA+'"'+DSH)+
 T(180,206,'Downhole: tiempo de llegada a cada profundidad → Vp y Vs por tramo','middle',{s:8.5}));
function GROUT0(x,y,w,h){return R(x,y,w,h,' fill="url(#fcC)" stroke="none"');}
F.gf_vs30=()=>S(360,128,
 T(180,14,'Clasificación por Vs₃₀ (versión 2018 de la E.030; revisa la versión vigente)','middle',{b:1,s:8.5})+
 TAB(20,24,[60,110,150],18,[['Perfil','Vs₃₀','Descripción'],['S0','> 1500 m/s','Roca dura'],['S1','500 – 1500 m/s','Roca o suelo muy rígido'],['S2','180 – 500 m/s','Suelo intermedio'],['S3','< 180 m/s','Suelo blando'],['S4','—','Condición excepcional (estudio)']],{s:8.5}));

F.gf_tendido=()=>{let b=L(20,60,340,60,' stroke="'+GR+'"');for(let i=0;i<12;i++){const x=34+i*26;b+=D('M'+(x-4)+' 60 l4 -10 l4 10',' stroke="'+AG+'" stroke-width="1.6"')+(i<11?'':'');}
 b+=COTA(34,74,60,74,'',0,0)+T(47,88,'igual distancia','middle',{s:8})+D('M14 56 l6 -10 l6 10Z',' fill="'+NA+'" stroke="none"')+T(20,40,'Disparo','middle',{s:8})+D('M330 56 l6 -10 l6 10Z',' fill="'+NA+'" stroke="none"')+T(336,40,'Disparo','middle',{s:8})+
  D('M180 56 l6 -10 l6 10Z',' fill="'+NA+'" stroke="none"')+T(186,40,'Disparo al medio','middle',{s:8})+R(150,96,60,26,' rx="4"')+T(180,113,'Sismógrafo','middle',{s:8.5})+L(180,96,180,62,' stroke="'+GR+'"'+DSH)+
  T(180,140,'Geófonos verticales y bien clavados · coordenadas de los extremos','middle',{s:8.5});
 return S(360,148,b);};
window.FIG=Object.assign(window.FIG||{},F);
})();

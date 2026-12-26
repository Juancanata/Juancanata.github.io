/* ---------- Figuras de calicatas: qué ensayo elegir, densidad (cono y agua), infiltración y veleta ---------- */
(function(){
const {AG,NA,GR,VE,AR,RO,BE,S,T,L,R,D,C,ARW,WAR,NAR,DSH,FILL,COTA,SUELO,HUECO,AGUA,NIVEL,GRAVA,BENT,TUBO,ROT,TAB}=window.FC;
const F={},CARD=' fill="var(--card,#fff)"',c9={s:9.5},g9={s:9.5,c:GR};
const caja=(x,y,w,h,t,t2,c)=>R(x,y,w,h,' rx="7" fill="'+c+'" fill-opacity=".14" stroke="'+c+'"')+T(x+w/2,y+(t2?h/2-2:h/2+4),t,'middle',{b:1,s:10})+(t2?T(x+w/2,y+h/2+11,t2,'middle',{s:9}):'');
const bola=(x,y,n)=>C(x,y,9,FILL(NA))+T(x,y+3.8,n,'middle',{b:1,s:11,c:'#000'});

/* qué ensayo según el material */
F.cl_elegir=()=>S(360,300,
 caja(110,6,140,30,'¿Qué suelo es?',null,GR)+L(150,36,70,58,ARW)+L(210,36,290,58,ARW)+
 caja(8,60,126,36,'Finos ≥ 50 %','limos y arcillas',AG)+caja(226,60,126,36,'Arenas y gravas','finos < 50 %',AR)+
 L(40,96,40,120,ARW)+L(104,96,104,120,ARW)+T(36,112,'blando','end',{s:9})+T(108,112,'firme',null,{s:9})+
 caja(4,122,70,44,'Veleta','+ Shelby',AG)+caja(80,122,70,44,'Cono','o bloque',AG)+
 T(289,112,'tamaño máximo','middle',{s:9.5,b:1})+L(250,96,212,120,ARW)+L(289,116,289,120)+L(328,96,334,120,ARW)+
 caja(166,122,58,44,'hasta 2"','Cono',AR)+caja(230,122,58,44,'2" a 3"','Agua',AR)+caja(294,122,62,44,'más de 3"','Agua',AR)+
 R(8,182,344,50,' rx="8" fill="'+VE+'" fill-opacity=".12" stroke="'+VE+'"')+T(180,200,'Infiltración','middle',{b:1,s:11})+T(180,217,'En casi todos, siempre sobre el nivel de agua','middle',c9)+
 R(8,242,344,50,' rx="8" fill="'+RO+'" fill-opacity=".1" stroke="'+RO+'"')+T(180,260,'Sin ensayo','middle',{b:1,s:11})+T(180,277,'Orgánico, paredes que se caen, agua en el hueco o solo bloques','middle',c9));

/* cono: los cuatro pesos */
F.ds_pesos=()=>{const fr=(x,h)=>R(x,18,52,64,' rx="6"'+CARD+' stroke-width="1.6"')+GRAVA(x+3,82-h,46,h-3)+D('M'+(x+14)+' 82 L'+(x+38)+' 82 L'+(x+46)+' 98 L'+(x+6)+' 98Z',CARD);
 return S(360,214,
 fr(16,56)+T(42,114,'1 · Antes','middle',{b:1,s:10})+T(42,127,'10 500 g','middle',c9)+
 T(90,60,'−','middle',{s:18,b:1})+D('M106 52 L144 52 L156 82 L94 82Z',' fill="'+AR+'" fill-opacity=".5"')+T(125,114,'2 · Llena el cono','middle',{b:1,s:10})+T(125,127,'1 910 g','middle',c9)+
 T(170,60,'−','middle',{s:18,b:1})+fr(186,22)+T(212,114,'3 · Lo que queda','middle',{b:1,s:10})+T(212,127,'4 200 g','middle',c9)+
 T(258,60,'=','middle',{s:18,b:1})+D('M276 40 L344 40 L344 66 Q310 104 276 66Z',' fill="'+AR+'" fill-opacity=".5"')+T(310,114,'Arena en el hueco','middle',{b:1,s:10})+T(310,127,'4 390 g','middle',c9)+
 R(10,144,340,28,' rx="8" fill="'+NA+'" fill-opacity=".14" stroke="'+NA+'"')+T(180,162,'Volumen = 4 390 g ÷ 1.534 g/cm³ = 2 862 cm³','middle',{b:1,s:11})+
 R(10,180,340,28,' rx="8" fill="'+VE+'" fill-opacity=".14" stroke="'+VE+'"')+T(180,198,'Densidad húmeda = 5 600 g ÷ 2 862 cm³ = 1.96 g/cm³','middle',{b:1,s:11}));};
/* cono: pasos */
F.ds_pasos=()=>{let b='';const P=[['Nivela','y asienta la placa'],['Excava el hueco','y guarda todo'],['Abre la válvula','sin vibrar'],['Cierra y pesa','frasco y suelo']];
 P.forEach((p,i)=>{const x=6+i*88,m=x+42;b+=R(x,6,84,104,' rx="8" stroke="'+GR+'" fill="var(--card,#fff)"')+SUELO(x+2,70,80,38)+bola(x+14,20,i+1)+T(m,126,p[0],'middle',{b:1,s:9.5})+T(m,139,p[1],'middle',{s:9});
  if(i<3)b+=R(m-26,66,52,5,FILL('currentColor',.7));
  if(i>0&&i<3)b+=D('M'+(m-12)+' 71 V88 Q'+m+' 104 '+(m+12)+' 88 V71Z',(i===2?' fill="'+AR+'" fill-opacity=".7"':CARD));
  if(i===1)b+=D('M'+(m+18)+' 60 l12 -14 l8 0 l-10 16Z',' fill="'+GR+'"');
  if(i===2)b+=D('M'+(m-14)+' 66 L'+(m-5)+' 52 H'+(m+5)+' L'+(m+14)+' 66Z',CARD)+R(m-12,24,24,28,' rx="4"'+CARD)+GRAVA(m-10,36,20,15);
  if(i===3)b+=R(m-26,56,52,8,FILL(GR))+R(m-12,64,24,8,FILL(GR))+R(m-20,28,18,28,' rx="4"'+CARD)+GRAVA(m-18,44,14,11)+D('M'+(m+4)+' 56 Q'+(m+2)+' 36 '+(m+12)+' 34 Q'+(m+24)+' 38 '+(m+22)+' 56Z',' fill="'+AR+'" fill-opacity=".45"');});
 return S(360,146,b);};
/* no pararse cerca ni vibrar */
F.ds_vibra=()=>S(360,150,SUELO(10,96,340,46)+
 R(100,90,56,6,FILL('currentColor'))+D('M112 96 V116 Q128 134 144 116 V96Z',' fill="'+AR+'" fill-opacity=".6"')+R(116,40,24,34,' rx="4"'+CARD)+GRAVA(118,54,20,19)+D('M112 90 L122 74 H134 L144 90Z',CARD)+
 C(196,40,8)+L(196,48,196,74,' stroke-width="2"')+L(196,74,188,96,' stroke-width="2"')+L(196,74,206,96,' stroke-width="2"')+D('M166 104 q6 -4 0 -9 M174 106 q8 -6 0 -14',' stroke="'+RO+'" stroke-width="1.6"')+
 L(180,28,214,62,' stroke="'+RO+'" stroke-width="3"')+L(214,28,180,62,' stroke="'+RO+'" stroke-width="3"')+T(196,16,'Muy cerca','middle',{b:1,s:10,c:RO})+
 C(310,40,8)+L(310,48,310,74,' stroke-width="2"')+L(310,74,302,96,' stroke-width="2"')+L(310,74,320,96,' stroke-width="2"')+T(310,16,'Aléjate','middle',{b:1,s:10,c:VE})+
 COTA(150,120,302,120,'sin máquinas ni pasos',232,114,'middle')+T(56,60,'El peso y la','middle',c9)+T(56,73,'vibración cierran','middle',c9)+T(56,86,'el hueco','middle',c9));

/* agua: cuatro pasos */
F.ds_agua=()=>{let b='';const P=[['Marco lleno','peso del agua: 35 kg'],['Excava','pesa todo: 336.8 kg'],['Llena otra vez','agua: 182.5 kg'],['Resta','182.5 − 35 = 147.5 kg']];
 P.forEach((p,i)=>{const x=(i%2)*180+4,y=Math.floor(i/2)*118+4,m=x+86;b+=R(x,y,172,110,' rx="8" stroke="'+GR+'" fill="var(--card,#fff)"')+bola(x+16,y+16,i+1)+T(x+32,y+20,p[0],null,{b:1,s:10.5});
  if(i<3){b+=SUELO(x+2,y+56,168,28)+R(m-54,y+44,10,14,FILL(GR))+R(m+44,y+44,10,14,FILL(GR));
   if(i===0)b+=AGUA(m-44,y+47,88,9)+L(m-60,y+56,m+60,y+56,' stroke="'+AG+'" stroke-width="2"');
   if(i>0)b+=D('M'+(m-42)+' '+(y+56)+' Q'+(m-36)+' '+(y+82)+' '+m+' '+(y+83)+' Q'+(m+36)+' '+(y+82)+' '+(m+42)+' '+(y+56)+'Z',(i===2?' fill="'+AG+'" fill-opacity=".4" stroke="'+AG+'"':CARD));
   if(i===2)b+=AGUA(m-44,y+47,88,9);}
  else b+=T(m,y+48,'Agua del hueco','middle',{s:10})+T(m,y+64,'147.5 kg ÷ 0.9994','middle',{s:10})+T(m,y+80,'= 147 584 cm³','middle',{b:1,s:11.5,c:NA});
  b+=T(m,y+102,p[1],'middle',{b:i===3,s:9.5});});
 return S(360,240,b);};
F.ds_forro=()=>S(360,160,SUELO(10,60,340,92)+
 D('M40 60 Q44 112 90 116 Q136 112 140 60Z',CARD)+D('M24 56 Q40 54 44 60 Q50 108 90 112 Q130 108 136 60 Q142 54 158 56',' stroke="'+AG+'" stroke-width="2.4"')+AGUA(44,66,92,30)+T(90,136,'Pegado al suelo','middle',{b:1,s:10,c:VE})+T(90,30,'Bien','middle',{b:1,s:11,c:VE})+T(90,44,'plástico flojo, sobra 1 m','middle',c9)+
 D('M220 60 Q224 112 270 116 Q316 112 320 60Z',CARD)+D('M204 56 L222 60 L252 100 L290 100 L318 60 L336 56',' stroke="'+RO+'" stroke-width="2.4"')+AGUA(228,66,84,24)+T(270,136,'Quedan vacíos','middle',{b:1,s:10,c:RO})+T(270,30,'Mal','middle',{b:1,s:11,c:RO})+T(270,44,'plástico tirante','middle',c9));

/* infiltración */
F.if_montaje=()=>S(360,226,SUELO(10,50,340,168)+
 R(110,50,120,120,CARD+' stroke-width="1.6"')+GRAVA(112,154,116,14)+AGUA(111,50,118,104)+NIVEL(114,206,50)+
 R(214,30,8,124,' fill="'+AR+'" fill-opacity=".7"')+[0,1,2,3,4,5].map(i=>L(214,50+i*20,i%2?218:222,50+i*20)).join('')+
 COTA(110,24,230,24,'30 cm de diámetro',170,18,'middle')+COTA(96,50,96,154,'30 cm',90,106,'end')+ROT(270,150,226,160,'5 cm de grava','no se socava')+ROT(262,84,223,90,'Wincha fija','cero arriba')+
 [130,154,178,202].map(x=>L(x,174,x,196,WAR)).join('')+L(106,100,84,122,WAR)+L(234,110,256,128,WAR)+T(170,212,'El agua sale por el fondo y las paredes','middle',{b:1,s:10}));
F.if_tiempo=()=>{const X=t=>40+t*300/700,b=[0,172,391,677];return S(360,190,
 L(40,60,346,60,' stroke-width="1.6"')+b.map((t,i)=>L(X(t),52,X(t),68,' stroke-width="1.6"')+T(X(t),44,t+' s','middle',{b:1,s:10.5,c:VE})+T(X(t),84,(30-i*2)+' cm','middle',c9)).join('')+T(40,20,'Bien: tiempo acumulado, desde el inicio',null,{b:1,s:11,c:VE})+
 T(40,114,'Mal: tiempo entre una lectura y otra',null,{b:1,s:11,c:RO})+L(40,140,346,140,' stroke-width="1.6"')+b.map((t,i)=>L(X(t),132,X(t),148)).join('')+[[0,1,'172 s'],[1,2,'219 s'],[2,3,'286 s']].map(q=>T((X(b[q[0]])+X(b[q[1]]))/2,132,q[2],'middle',{b:1,s:10.5,c:RO})).join('')+
 T(180,166,'172 + 219 + 286 = 677: si anotaste parciales, súmalos','middle',{b:1,s:10})+T(180,181,'La primera lectura es igual en los dos casos','middle',g9));};
F.if_curva=()=>{const x=i=>54+i*26,y=k=>150-(k-1)*20,A=[3.44,3.14,2.82,2.75,2.71,2.66,2.60,2.59,2.49,2.45,2.48],B=[3.44,5.60,6.68,7.1];return S(360,192,
 L(48,16,48,152)+L(48,152,346,152)+[2,4,6].map(v=>L(45,y(v),48,y(v))+T(42,y(v)+3,v,'end',c9)).join('')+T(14,90,'K × 10⁻³ cm/s','middle',{s:9.5,r:-90})+T(200,186,'Lectura','middle',c9)+A.map((v,i)=>T(x(i),165,i+2,'middle',{s:9})).join('')+
 D('M'+A.map((v,i)=>x(i)+' '+y(v)).join(' L'),' stroke="'+VE+'" stroke-width="2.4"')+A.map((v,i)=>C(x(i),y(v),3.2,FILL(VE))).join('')+D('M'+B.map((v,i)=>x(i)+' '+y(v)).join(' L'),' stroke="'+RO+'" stroke-width="2.4"'+DSH)+
 T(154,38,'Sube y sube: tiempos parciales',null,{b:1,s:10,c:RO})+T(170,104,'Baja un poco y se queda: bien',null,{b:1,s:10,c:VE}));};

/* veleta */
F.ve_partes=()=>S(360,220,
 L(90,10,90,64,' stroke-width="5"')+D('M90 64 L122 90 V156 L90 182 L58 156 V90Z',' fill="'+NA+'" fill-opacity=".55"')+L(90,64,90,182,' stroke-width="2.4"')+T(90,214,'Cónica (45°)','middle',{b:1,s:10.5})+
 COTA(58,196,122,196,'',0,0)+T(130,200,'D',null,{b:1,s:11})+COTA(136,90,136,156,'',0,0)+T(142,127,'H',null,{b:1,s:11})+D('M58 90 h20 M66 90 a10 10 0 0 0 -3 -6',' stroke="'+GR+'"')+T(40,84,'i','middle',{b:1,s:11})+
 L(260,10,260,64,' stroke-width="5"')+R(228,64,64,118,' fill="'+NA+'" fill-opacity=".55"')+L(260,64,260,182,' stroke-width="2.4"')+T(260,214,'Rectangular','middle',{b:1,s:10.5})+COTA(228,196,292,196,'',0,0)+COTA(306,64,306,182,'',0,0)+T(312,127,'H',null,{b:1,s:11})+
 T(180,24,'D: 35 a 100 mm','middle',{s:10,b:1})+T(180,38,'H: 1 a 2.5 veces D','middle',{s:10,b:1})+T(180,52,'aletas ≤ 3 mm','middle',g9));
F.ve_pasos=()=>{let b='';const P=[['Hinca','5 × el diámetro'],['Espera','máx. 5 min'],['Gira 0.1°/s','anota el máximo'],['Remoldea','5 a 10 vueltas']];
 P.forEach((p,i)=>{const x=6+i*88,m=x+42;b+=R(x,6,84,112,' rx="8" stroke="'+GR+'" fill="var(--card,#fff)"')+R(x+2,52,80,64,' fill="'+AR+'" fill-opacity=".22" stroke="none"')+L(x+2,52,x+82,52,' stroke-width="1.6"')+bola(x+14,20,i+1)+R(m-9,52,18,16,CARD+' stroke="'+GR+'"')+L(m,28,m,84,' stroke-width="2.4"')+D('M'+m+' 80 l9 7 v14 l-9 7 l-9 -7 v-14Z',' fill="'+NA+'" fill-opacity=".7"');
  if(i===0)b+=L(m+18,34,m+18,52,NAR)+COTA(m+20,68,m+20,82,'',0,0);
  if(i===1)b+=C(m+22,32,10)+L(m+22,32,m+22,25)+L(m+22,32,m+28,34);
  if(i===2)b+=D('M'+(m-16)+' 40 a16 5 0 0 0 32 0',NAR);
  if(i===3)b+=D('M'+(m-16)+' 36 a16 5 0 0 0 32 0',NAR)+D('M'+(m-16)+' 46 a16 5 0 0 0 32 0',NAR);
  b+=T(m,134,p[0],'middle',{b:1,s:10})+T(m,147,p[1],'middle',{s:9.5});});
 return S(360,154,b);};
F.ve_curva=()=>S(360,190,L(48,14,48,150)+L(48,150,346,150)+T(18,86,'Torque (N·m)','middle',{s:9.5,r:-90})+T(196,184,'Giro (0.1° por segundo)','middle',c9)+
 D('M48 150 C70 80 90 40 120 34 C150 34 170 60 214 70',' stroke="'+NA+'" stroke-width="2.6"')+D('M214 70 L240 70',' stroke="'+GR+'"'+DSH)+D('M252 150 C262 124 276 112 300 111 L340 111',' stroke="'+AG+'" stroke-width="2.6"')+
 L(48,34,120,34,DSH+' stroke="'+NA+'"')+C(120,34,4,FILL(NA))+T(128,28,'Pico: 145 → Su = 123 kPa',null,{b:1,s:10,c:NA})+T(346,102,'Remoldeado: 40 → 34 kPa','end',{b:1,s:10,c:AG})+
 T(230,60,'5 a 10 vueltas',null,{s:9.5,c:GR})+T(120,166,'2 a 5 min','middle',{b:1,s:10})+T(300,166,'antes de 1 min','middle',{b:1,s:10}));
F.cl_acopio=()=>S(360,170,SUELO(10,60,340,102)+D('M170 60 L186 150 L270 150 L286 60Z',CARD+' stroke="'+GR+'"')+D('M36 60 Q60 22 92 60Z',' fill="'+AR+'" fill-opacity=".5"')+T(64,18,'Material','middle',{b:1,s:10})+
 COTA(92,48,170,48,'',0,0)+T(131,42,'≥ H ÷ 2','middle',{b:1,s:11,c:NA})+COTA(300,60,300,150,'H = 2 m',306,109)+T(228,110,'Calicata','middle',{s:10})+T(131,78,'1 m o más','middle',c9)+
 T(90,120,'Si el suelo se','middle',c9)+T(90,133,'desmorona: ≥ H','middle',{b:1,s:10,c:RO}));
/* a mano: vigía, escalera y acopio. La calicata del dibujo tiene 2 m (55 por metro) */
F.cl_manual=()=>{const Q=window.CalDib;return S(360,232,
 SUELO(6,92,124,130)+SUELO(236,92,118,130)+R(130,92,106,110,FILL(GR,.16))+D('M130 92V202H236V92',' stroke="'+GR+'"')+R(6,202,348,20,' fill="url(#fcT)" stroke="none"')+
 (Q?'<g stroke="none">'+Q.escalera(200,37,202)+Q.persona('pico',160,202,.72,0)+Q.persona('vigia',84,92,.72,0)+Q.pila(320,92,.9,0)+'</g>':'')+
 COTA(18,92,18,202,'2.00 m',24,150)+COTA(250,37,250,92,'1 m',255,68)+L(214,37,254,37,DSH+' stroke-width=".8"')+
 COTA(237,106,288,106,'',0,0)+T(244,120,'1 m o más',null,{b:1})+T(244,132,'la mitad de la profundidad',null,{s:9})+
 T(56,30,'Vigía','end',{b:1})+T(208,30,'Escalera amarrada','middle',{b:1})+T(320,60,'Acopio','middle',{b:1}));};
window.FIG=Object.assign(window.FIG||{},F);
})();

/* ---------- Figuras de refuerzo: secuencias paso a paso y ejemplos resueltos ---------- */
(function(){
const {AG,NA,GR,VE,AR,RO,BE,S,T,L,R,D,C,ARW,WAR,NAR,DSH,FILL,COTA,SUELO,HUECO,AGUA,NIVEL,GRAVA,BENT,GROUT,TUBO,ROT}=window.FC;
const F={};
const CARD=' fill="var(--card,#fff)"';
const G=(x,y,b)=>'<g transform="translate('+x+' '+y+')">'+b+'</g>';
const TX=(x,y,ls,o,a)=>ls.map((t,i)=>T(x,y+i*11,t,a||null,Object.assign({s:8.8},o||{}))).join('');
const sub=(a,b)=>a+'<tspan font-size="7" dy="2">'+b+'</tspan>';
/* viñetas numeradas, dos por fila */
const VIN=(ph,P)=>{const w=177,g=6,n=Math.ceil(P.length/2);let b='';P.forEach((p,i)=>{b+=G((i%2)*(w+g),Math.floor(i/2)*(ph+g),
  R(.5,.5,w-1,ph-1,' rx="7" stroke="'+GR+'" stroke-opacity=".55" stroke-width="1"')+C(12,12,7.5,FILL(NA))+T(12,15.4,i+1,'middle',{b:1,c:'#000',s:9.5})+T(24,15.4,p[0],null,{b:1,s:9.4})+p[1]);});
  return S(360,n*(ph+g)-g,b);};
const MANO=(x,y,r,ang,o)=>C(x,y,r,CARD+' stroke-width="1.5"')+[-120,-60,0,60,120].map(a=>{const q=(a-90)*Math.PI/180;return L(x+Math.cos(q)*(r-1),y+Math.sin(q)*(r-1),x+Math.cos(q)*(r-4),y+Math.sin(q)*(r-4),' stroke-width=".9"');}).join('')+
  L(x,y,x+Math.cos((ang-90)*Math.PI/180)*(r-5),y+Math.sin((ang-90)*Math.PI/180)*(r-5),' stroke="'+((o&&o.c)||NA)+'" stroke-width="2"')+C(x,y,1.8,FILL('currentColor'));

/* ===== LUGEON: ejecución en ocho viñetas ===== */
// pozo chico: x 36–58; Y(m) con el terreno en gy
const WL=(gy,o)=>{const Y=m=>gy+m*(120-gy)/20,q=o||{};let b=SUELO(8,gy,78,124-gy)+HUECO(35,59,gy,120);
  if(q.ag!=null)b+=AGUA(36,Y(q.ag),22,120-Y(q.ag));
  const by=Y(q.bit),top=gy-(q.sob||11);b+=R(40,top,2.6,by-top,FILL('currentColor'))+R(51.4,top,2.6,by-top,FILL('currentColor'))+R(39,by-3,16,3.5,FILL('currentColor'));
  if(q.pk)b+=R(43,by-9,8,8,' rx="2"'+FILL(NA))+R(36,by+1,22,4.6,' rx="2"'+FILL(NA));
  if(q.flojo)b+=R(44,by-9,6,16,' rx="2"'+FILL(NA,.55));
  return{b,Y};};
F.lg_pasos=()=>VIN(130,[
 ['Perforar el tramo y lavar',(()=>{const w=WL(38,{bit:20});return w.b+L(47,30,47,108,WAR)+L(37.5,112,37.5,46,WAR)+L(57,112,57,46,WAR)+TX(94,46,['Fondo a 20 m.','Circular agua limpia','hasta que el retorno','salga claro.'])+T(94,100,'Claro = sin lama',null,{s:8.8,b:1,c:VE});})()],
 ['Levantar la broca',(()=>{const w=WL(38,{bit:14}),Y=w.Y;return w.b+L(60,Y(14),70,Y(14),' stroke-width=".8"')+L(60,Y(15),70,Y(15),' stroke-width=".8"')+R(62,Y(15),10,120-Y(15),FILL(AG,.35))+L(47,37,47,22,NAR)+T(94,Y(14)-1,'Broca: 14 m',null,{b:1,s:9})+T(94,Y(15)+12,'Tramo: 15–20 m',null,{b:1,s:9,c:AG})+TX(94,48,['Queda 1 m sobre','el techo del tramo.']);})()],
 ['Medir GW, hm y a',(()=>{const w=WL(58,{bit:14,ag:7,sob:22}),Y=w.Y;return w.b+MANO(47,30,8,-40)+NIVEL(24,72,Y(7))+
   COTA(68,58,68,Y(7),'',0,0)+COTA(76,30,76,58,'',0,0)+COTA(26,37,26,58,'',0,0)+T(16,50,'a',null,{b:1})+T(80,48,'hm',null,{b:1})+T(73,Y(7)-6,'GW',null,{b:1,c:AG})+
   TX(100,44,['hm: del terreno','al manómetro'])+TX(100,76,['GW: del terreno','al agua'])+TX(100,108,['a: tubo que','sobresale']);})()],
 ['Inflar el packer a Pp',(()=>{const w=WL(38,{bit:14,pk:1});return w.b+MANO(122,58,20,70)+T(122,92,'presión de inflado','middle',{s:8.5})+TX(94,108,['Esperar: la aguja','no debe bajar.'],{b:1});})()],
 ['Llenar la línea y sacar el aire',(()=>{const w=WL(38,{bit:14,pk:1});return w.b+AGUA(42.6,29,8.8,94)+R(41,22,12,6,FILL(NA))+[[45,60],[49,50],[46,42],[48,34]].map(p=>C(p[0],p[1],1.5,' stroke="'+AG+'"'+CARD+' stroke-width=".9"')).join('')+L(54,24,76,24,' stroke="'+GR+'" stroke-dasharray="2 2" marker-end="url(#fcA)"')+T(80,29,'aire',null,{s:8.8})+TX(94,56,['Purgar hasta que','salga solo agua.','','Anotar la lectura','inicial del','caudalímetro.']);})()],
 ['Cinco etapas de 10 minutos',(()=>{const h=[20,40,60,40,20];let b=L(16,100,164,100);h.forEach((v,i)=>{b+=R(20+i*28,100-v,24,v,' fill="'+NA+'" fill-opacity=".8" stroke="none"')+T(32+i*28,111,'E'+(i+1),'middle',{s:8.5,b:1});});return b+T(90,33,'presión','middle',{s:8.5})+T(90,124,'Leer el caudalímetro cada minuto','middle',{s:8.8});})()],
 ['Vigilar todo el ensayo',(()=>{const w=WL(38,{bit:14,pk:1});return w.b+AGUA(42.6,29,8.8,94)+[104,110,116].map(y=>L(36,y,22,y,WAR)+L(58,y,72,y,WAR)).join('')+L(37.6,84,37.6,30,' stroke="'+RO+'" stroke-width="1.8" stroke-dasharray="3 2"')+L(30,25,45,37,' stroke="'+RO+'" stroke-width="2.4"')+L(45,25,30,37,' stroke="'+RO+'" stroke-width="2.4"')+TX(94,46,['Sin agua por el','anular.'],{b:1})+TX(94,76,['Inflado estable.'],{b:1})+TX(94,95,['Si algo falla:','parar y anotar.']);})()],
 ['Cerrar en este orden',(()=>{const w=WL(38,{bit:14,flojo:1});return w.b+TX(94,50,['1.º bajar presión'],{b:1})+TX(94,72,['2.º desinflar todo'],{b:1})+TX(94,94,['3.º recién mover'],{b:1})+TX(94,112,['Con goma inflada','se rompe.'],{c:RO});})()]
]);

/* ===== LEFRANC: antes del ensayo, seis viñetas ===== */
const WF=(gy,o)=>{const q=o,Y=m=>gy+m*(122-gy)/20;let b=SUELO(8,gy,78,126-gy)+HUECO(35,59,gy,122);
  if(q.ag!=null)b+=AGUA(36,Y(q.ag),22,122-Y(q.ag));
  if(q.cas)b+=R(34,gy-(q.sob||10),3,Y(q.cas)-gy+(q.sob||10),FILL('currentColor'))+R(57,gy-(q.sob||10),3,Y(q.cas)-gy+(q.sob||10),FILL('currentColor'));
  if(q.barra)b+=R(42,gy-12,2.4,Y(q.barra)-gy+12,FILL(GR))+R(49.6,gy-12,2.4,Y(q.barra)-gy+12,FILL(GR))+R(41,Y(q.barra)-2,12,3,FILL('currentColor'));
  return{b,Y};};
F.lf_pasos=()=>VIN(132,[
 ['Perforar y lavar',(()=>{const w=WF(38,{cas:8,barra:19.4});return w.b+L(47,28,47,112,WAR)+L(39.4,114,39.4,46,WAR)+L(54.6,114,54.6,46,WAR)+TX(94,48,['Llegar a «Hasta».','Circular agua limpia','hasta que el retorno','salga claro.'])+TX(94,106,['Sin bentonita: tapa','el terreno.'],{b:1});})()],
 ['Tocar el fondo con la sonda',(()=>{const w=WF(38,{cas:8}),Y=w.Y;return w.b+R(36,Y(17),22,122-Y(17),' fill="url(#fcG)" stroke="none"')+L(47,24,47,Y(17)-7,' stroke="'+AG+'"')+R(45,Y(17)-8,4,7,FILL(AG))+L(92,Y(17)+4,60,Y(17)+2,ARW)+T(94,Y(17)+7,'derrumbe',null,{b:1,c:RO,s:9})+TX(94,46,['Si toca antes de','«Hasta», hay','material caído:','limpiar otra vez.']);})()],
 ['Casing en «Desde»',(()=>{const w=WF(38,{cas:13}),Y=w.Y;return w.b+R(62,Y(13),10,122-Y(13),FILL(AG,.35))+T(94,Y(13)+3,'Desde',null,{b:1})+L(92,Y(13),61,Y(13),ARW)+T(94,121,'Hasta',null,{b:1})+L(92,118,74,121,ARW)+TX(94,44,['La zapata en firme.','Abajo queda libre','la cámara.']);})()],
 ['Medir GW y «a»',(()=>{const w=WF(54,{cas:13,ag:6,sob:20}),Y=w.Y;return w.b+L(47,28,47,Y(6)-2,' stroke="'+AG+'"')+R(45,Y(6)-5,4,7,FILL(AG))+NIVEL(24,74,Y(6))+COTA(70,54,70,Y(6),'',0,0)+COTA(26,34,26,54,'',0,0)+T(15,48,'a',null,{b:1})+T(76,Y(6)-6,'GW',null,{b:1,c:AG})+TX(100,46,['Antes de echar','agua.'],{b:1})+TX(100,76,['Si no hay agua:','ensayo «seco».'])+TX(100,106,['Todo en cm.']);})()],
 ['Anotar D y d',(()=>C(52,76,34,CARD+' stroke="'+GR+'" stroke-width="1.6"')+C(52,76,25,CARD+' stroke-width="5"')+COTA(18,120,86,120,'',0,0)+T(52,117,'D','middle',{b:1})+COTA(30,76,74,76,'',0,0)+T(52,72,'d','middle',{b:1})+TX(98,50,['D: pozo (broca).'],{b:1})+TX(98,68,['d: por dentro del','tubo donde lees.'],{b:1})+TX(98,98,['Ej.: pozo HQ, 9.61;','barra HQ, 7.78 cm.']))()],
 ['Echar agua y mirar',(()=>{const w=WF(38,{cas:13,ag:2});return w.b+L(47,22,47,44,WAR)+[104,112].map(y=>L(36,y,22,y,WAR)+L(58,y,72,y,WAR)).join('')+R(92,28,80,42,' rx="5" fill="'+NA+'" fill-opacity=".14" stroke="'+NA+'"')+TX(97,41,['Se va muy rápido:'])+T(97,60,'CHT, nivel fijo',null,{b:1,s:9.4})+R(92,78,80,44,' rx="5" fill="'+AG+'" fill-opacity=".14" stroke="'+AG+'"')+TX(97,91,['Baja y se mide:'])+T(97,110,'FHT, variable',null,{b:1,s:9.4});})()]
]);

/* ===== LPT ===== */
const CUCH=(x,y1,y2,w)=>R(x-w/2,y1,w,y2-y1,CARD+' stroke-width="1.5"')+D('M'+(x-w/2)+' '+y2+' l3 6 h'+(w-6)+' l3 -6',' fill="'+GR+'" fill-opacity=".6"');
F.lpt_pasos=()=>VIN(126,[
 ['Limpiar y medir el fondo',SUELO(8,34,86,88)+HUECO(34,68,34,108)+AGUA(35,36,32,71)+L(51,22,51,100,' stroke="'+AG+'"')+R(48.5,98,5,8,FILL(AG))+TX(100,44,['Pozo con agua.','Casing encima','del tramo.'])+TX(100,92,['En grava siempre','cae material.'],{b:1})],
 ['Bajar sin soltar',SUELO(8,34,86,88)+HUECO(34,68,34,108)+R(49,23,4,51,FILL('currentColor'))+CUCH(51,72,101,16)+L(78,46,78,84,NAR)+TX(100,44,['Apoyar despacio.'],{b:1})+TX(100,64,['¿Se hunde sola?','Anotar los cm','que bajó.'])],
 ['Marcar tres tramos de 15 cm',R(44,26,12,92,CARD+' stroke-width="1.5"')+[[36,'3.º'],[60,'2.º'],[84,'1.º']].map((q,i)=>L(38,q[0],62,q[0],' stroke="'+NA+'" stroke-width="2"')+T(70,q[0]+15,q[1],null,{b:1,c:i<2?NA:GR})).join('')+L(38,108,62,108,' stroke="'+NA+'" stroke-width="2"')+T(34,111,'0','end',{b:1})+TX(98,48,['1.º: asienta la','cuchara, no cuenta.'])+TX(98,84,['2.º y 3.º: cuentan.'],{b:1})],
 ['Golpear con caída completa',R(48,54,6,66,FILL('currentColor'))+R(30,24,42,18,' rx="3"'+FILL(NA))+T(51,36.5,'100 kg','middle',{b:1,c:'#000',s:9})+R(42,68,18,7,FILL('currentColor'))+COTA(82,42,82,68,'',0,0)+T(87,58,'150 cm',null,{b:1})+TX(98,82,['Libre, vertical y a','ritmo parejo.','Oídos protegidos.'])],
 ['Contar cada tramo aparte',['5','9','11'].map((n,i)=>R(16,32+i*24,56,21,' fill="'+(i?NA:GR)+'" fill-opacity="'+(i?'.2':'.16')+'" stroke="'+GR+'" stroke-width=".8"')+T(44,46+i*24,n+' golpes','middle',{b:1})).join('')+TX(82,48,['5 / 9 / 11'],{b:1,s:11})+TX(82,72,['N<tspan font-size="7" dy="2">LPT</tspan><tspan dy="-2"> = 9 + 11 = 20</tspan>'],{b:1,s:10})+T(16,118,'En su propia columna, no con el SPT.',null,{s:8.8})],
 ['Abrir, medir y describir',R(14,52,92,18,CARD+' stroke-width="1.5"')+R(15,53,64,16,' fill="url(#fcG)" stroke="none"')+C(40,61,5,FILL(AR))+C(58,62,6,FILL(AR))+COTA(14,80,79,80,'',0,0)+T(46,92,'32 cm','middle',{b:1})+TX(114,40,['Recuperación','32 cm'],{b:1})+TX(114,72,['Grava: tamaño','máximo, forma','y porcentaje.'])+T(14,114,'¿Piedra en la zapata? Anotarlo.',null,{s:8.8,c:RO})]
]);
F.lpt_pares=()=>{const X=v=>48+v*9.4,Y=v=>176-v*3.5;let b=L(48,176,335,176)+L(48,176,48,14);
 [0,10,20,30].forEach(v=>b+=L(X(v),176,X(v),180)+T(X(v),190,v,'middle',{s:8.5}));[0,10,20,30,40].forEach(v=>b+=L(44,Y(v),48,Y(v))+T(40,Y(v)+3,v,'end',{s:8.5})+(v?L(48,Y(v),335,Y(v),' stroke="'+GR+'" stroke-opacity=".3" stroke-width=".7"'):''));
 b+=L(X(0),Y(0),X(29),Y(29*1.49),' stroke="'+NA+'" stroke-width="2"');
 [[8,12],[12,18],[15,23],[20,29],[26,39]].forEach(p=>b+=C(X(p[0]),Y(p[1]),3.6,FILL(AG)));
 b+=D('M'+X(23.3)+' 176 L'+X(23.3)+' '+Y(34.8)+' L48 '+Y(34.8),' stroke="'+VE+'" stroke-width="1.6" stroke-dasharray="4 3"')+T(X(23.3)+4,168,'23',null,{b:1,c:VE})+T(53,Y(34.8)-4,'35',null,{b:1,c:VE});
 return S(360,206,b+T(192,203,sub('N','LPT')+'<tspan dy="-2"> (energía al 60 %)</tspan>','middle',{s:9})+T(14,95,'N₆₀ del SPT','middle',{r:-90,s:9})+T(X(29)+6,Y(31),'C = 1.49','end',{b:1,c:NA,s:11})+C(62,22,3.6,FILL(AG))+T(70,25,'pares de sondajes vecinos',null,{s:8.8}));};

/* ===== SPT ===== */
F.spt_rechazo=()=>{const x=[4,124,244],D3=[
  ['50 golpes en un tramo',[[22,1],[50,8/15],null],'22 – 50/8 cm'],
  ['100 golpes en total',[[30,1],[45,1],[25,9/15]],'30 – 45 – 25/9 cm'],
  ['10 golpes sin avanzar',[[35,1],[20,5/15],null],'35 – 20/5 cm']];let b='';
 D3.forEach((c,i)=>{const X=x[i];b+=T(X+56,12,c[0],'middle',{b:1,s:9.4})+R(X+18,22,36,108,CARD+' stroke="'+GR+'"');
  [0,1,2].forEach(k=>{const y=22+k*36;if(k)b+=L(X+18,y,X+54,y,' stroke="'+GR+'"'+DSH);const t=c[1][k];if(t){const h=36*t[1];b+=R(X+19,y+.5,34,h-1,FILL(t[1]<1?RO:NA,.35))+T(X+60,y+(t[1]<1?Math.max(11,h/2+3):21),t[0]+' golpes',null,{b:1,s:9});if(t[1]<1)b+=T(X+60,y+Math.max(11,h/2+3)+11,Math.round(t[1]*15)+' cm',null,{s:8.8,c:RO})+L(X+14,y+h,X+58,y+h,' stroke="'+RO+'" stroke-width="2.2"');}
   else b+=T(X+36,y+21,'—','middle',{c:GR});});
  b+=R(X+2,138,108,30,' rx="5" fill="'+VE+'" fill-opacity=".14" stroke="'+VE+'" stroke-width=".9"')+T(X+56,149,'Se anota','middle',{s:8.5})+T(X+56,162,c[2],'middle',{b:1,s:9.6});});
 return S(360,172,b);};
F.spt_n160=()=>{const caja=(x,w,t,v,c)=>R(x,8,w,40,' rx="6" fill="'+c+'" fill-opacity=".16" stroke="'+c+'"')+T(x+w/2,22,t,'middle',{b:1,s:9.6})+T(x+w/2,41,v,'middle',{b:1,s:14,c:c==GR?'currentColor':c});
 const fac=(x,t,s,v,d)=>T(x,18,'× '+sub(t,s),'middle',{b:1,s:9.4})+T(x,33,v,'middle',{b:1,s:10.5})+T(x,46,d,'middle',{s:7.8});
 let b=caja(2,38,'N','18',GR)+fac(62,'C','E','1.30','energía')+fac(100,'C','B','1.00','pozo')+fac(136,'C','R','0.95','barras')+fac(173,'C','S','1.00','cuchara')+caja(196,44,'N₆₀','22',NA)+fac(269,'C','N','1.21','terreno')+caja(298,60,'(N₁)₆₀','27',AG);
 const X=s=>46+s*.74,Y=c=>186-c*62;b+=L(46,186,345,186)+L(46,186,46,70);
 [0,100,200,300,400].forEach(v=>b+=L(X(v),186,X(v),190)+T(X(v),200,v,'middle',{s:8.5}));[0.5,1,1.5].forEach(v=>b+=L(42,Y(v),46,Y(v))+T(39,Y(v)+3,v.toFixed(1),'end',{s:8.5})+L(46,Y(v),345,Y(v),' stroke="'+GR+'" stroke-opacity=".3" stroke-width=".7"'));
 let p='M46 '+Y(1.7)+' L'+X(34.6)+' '+Y(1.7);for(let s=36;s<=400;s+=6)p+=' L'+X(s).toFixed(1)+' '+Y(Math.sqrt(100/s)).toFixed(1);
 b+=D(p,' stroke="'+AG+'" stroke-width="2"')+D('M'+X(68.8)+' 186 V'+Y(1.206)+' H46',' stroke="'+NA+'" stroke-width="1.4"'+DSH)+C(X(68.8),Y(1.206),3.6,FILL(NA))+T(X(68.8)+7,Y(1.206)-3,'68.8 kPa → 1.21',null,{b:1,s:9.4})+T(52,Y(1.7)-5,'tope 1.7',null,{s:8.8})+
  T(200,Y(1)-4,'a 100 kPa no cambia: 1.0',null,{s:8.8})+T(195,213,'σ′v, esfuerzo vertical efectivo (kPa)','middle',{s:9})+T(12,130,sub('C','N'),'middle',{b:1,s:10});
 return S(360,217,b);};

/* ===== CPTu: perfil completo ===== */
const CPT=[ // z1,z2,qt MPa,fs kPa,u2(z),Ic
 [0,2,4.0,40,()=>0,2.0],[2,6,.54,12,z=>40+35*(z),3.0],[6,11,11,70,z=>(z-2)*9.81+2,1.7],[11,15,1.7,55,z=>400+60*(z-11),3.0],[15,18,20,130,z=>(z-2)*9.81+8,1.6]];
F.cp_completo=()=>{const Z=z=>34+z*11.4,W=68,col=[28,104,180,256],lim=[25,160,700,[1,4]];let b='';
 CPT.forEach((c,i)=>{const cl=i===1||i===3;b+=R(28,Z(c[0]),296,Z(c[1])-Z(c[0]),FILL(cl?BE:AR,cl?.22:.16))+C(340,(Z(c[0])+Z(c[1]))/2,9,FILL(NA))+T(340,(Z(c[0])+Z(c[1]))/2+3.6,i+1,'middle',{b:1,c:'#000',s:10.5});});
 [['qt','MPa · 0 a 25'],['fs','kPa · 0 a 160'],['u₂','kPa · 0 a 700'],['Ic','1 a 4']].forEach((t,k)=>{b+=R(col[k],Z(0),W,Z(18)-Z(0),' stroke="'+GR+'" stroke-width=".8"')+T(col[k]+W/2,14,t[0],'middle',{b:1,s:11})+T(col[k]+W/2,26,t[1],'middle',{s:8});});
 [0,3,6,9,12,15,18].forEach(z=>b+=T(24,Z(z)+3,z,'end',{s:8.5})+L(25,Z(z),28,Z(z)));
 const P=[[],[],[],[]],suav=(z,k)=>{let a=null;for(let j=0;j<CPT.length;j++){const c=CPT[j];if(z>=c[0]&&z<=c[1]){a=k===2?c[4](z):c[k===3?5:k+2];const n=CPT[j+1];if(n&&c[1]-z<.25){const f=(.25-(c[1]-z))/.5,v=k===2?n[4](z):n[k===3?5:k+2];a=a*(1-f)+v*f;}const p=CPT[j-1];if(p&&z-c[0]<.25){const f=(.25-(z-c[0]))/.5,v=k===2?p[4](z):p[k===3?5:k+2];a=a*(1-f)+v*f;}break;}}return a;};
 for(let z=0;z<=18.001;z+=.12){const zz=Math.min(z,18),r=.09*Math.sin(zz*9.7)+.07*Math.sin(zz*23.1+1)+.05*Math.sin(zz*41);for(let k=0;k<4;k++){let v=suav(zz,k);v*=1+(k===3?r*.18:k===2?r*.25:r);const f=k===3?(v-1)/3:v/lim[k];P[k].push((col[k]+Math.max(0,Math.min(1,f))*W).toFixed(1)+' '+Z(zz).toFixed(1));}}
 [NA,VE,AG,'currentColor'].forEach((c,k)=>b+=D('M'+P[k].join(' L'),' stroke="'+c+'" stroke-width="1.5"'));
 b+=D('M'+col[2]+' '+Z(2)+' L'+(col[2]+157/700*W)+' '+Z(18),' stroke="currentColor" stroke-width="1.2"'+DSH)+T(col[2]+42,Z(17.3),'u₀',null,{b:1,s:9})+L(col[2]+40,Z(17.1),col[2]+16,Z(17),ARW)+
  L(28,Z(2),324,Z(2),' stroke="'+AG+'" stroke-width="1.2"'+DSH)+T(col[0]+41,Z(2)-3,'freático: 2 m','middle',{s:8.5,c:AG,b:1})+L(col[3]+(2.6-1)/3*W,Z(0),col[3]+(2.6-1)/3*W,Z(18),' stroke="'+RO+'" stroke-width="1"'+DSH)+T(col[3]+(2.6-1)/3*W+3,Z(18)+11,'2.6','middle',{s:8.5,c:RO,b:1})+
  T(6,Z(9),'Profundidad (m)','middle',{r:-90,s:9});
 return S(360,254,b);};

/* ===== Geofísica ===== */
F.gf_tiempos=()=>{const X=x=>46+x*4.9,Y=t=>186-t*2.5;let b=L(46,186,345,186)+L(46,186,46,20);
 [0,10,20,30,40,50,60].forEach(v=>b+=L(X(v),186,X(v),190)+T(X(v),200,v,'middle',{s:8.5}));[0,20,40,60].forEach(v=>b+=L(42,Y(v),46,Y(v))+T(39,Y(v)+3,v,'end',{s:8.5})+(v?L(46,Y(v),345,Y(v),' stroke="'+GR+'" stroke-opacity=".3" stroke-width=".7"'):''));
 const ti=31.35,xc=19.6;b+=L(X(0),Y(0),X(xc),Y(xc/.5),' stroke="'+NA+'" stroke-width="2"')+L(X(xc),Y(xc/.5),X(32),Y(64),' stroke="'+NA+'" stroke-width="1"'+DSH)+
  L(X(0),Y(ti),X(xc),Y(ti+xc/2.5),' stroke="'+AG+'" stroke-width="1"'+DSH)+L(X(xc),Y(ti+xc/2.5),X(58),Y(ti+58/2.5),' stroke="'+AG+'" stroke-width="2"');
 for(let x=5;x<=55;x+=5)b+=C(X(x),Y(Math.min(x/.5,ti+x/2.5)),3.2,FILL('currentColor'));
 b+=L(X(xc),186,X(xc),Y(xc/.5),' stroke="'+VE+'" stroke-width="1.4"'+DSH)+T(X(xc)+4,180,'xc = 19.6 m',null,{b:1,c:VE})+T(X(0)+4,Y(ti)+12,'ti = 31.4 ms',null,{b:1,c:AG,s:9})+
  T(X(22),Y(20),'onda directa, por el suelo:',null,{s:9,c:NA,b:1})+T(X(22),Y(20)+12,'V₁ = 10 m ÷ 20 ms = 500 m/s',null,{s:9,b:1,c:NA})+T(X(59),Y(66),'onda por la roca: V₂ = 25 m ÷ 10 ms = 2 500 m/s','end',{s:9,b:1,c:AG});
 return S(360,214,b+T(195,212,'Distancia al golpe (m)','middle',{s:9})+T(12,103,'Tiempo de llegada (ms)','middle',{r:-90,s:9}));};
F.gf_seccion=()=>{const X=x=>34+x*2.9,Y=z=>34+z*7;let b='';
 const cont=[[0,6.4],[15,7],[35,8],[55,9.6],[70,9.8],[80,9],[95,7.6],[110,7]];
 b+=D('M'+X(0)+' '+Y(0)+' H'+X(110)+' V'+Y(7)+' L'+cont.slice().reverse().map(p=>X(p[0])+' '+Y(p[1])).join(' L')+'Z',FILL(AR,.28))+D('M'+cont.map(p=>X(p[0])+' '+Y(p[1])).join(' L')+' L'+X(110)+' '+Y(20)+' H'+X(0)+'Z',FILL(GR,.34))+
  D('M'+cont.map(p=>X(p[0])+' '+Y(p[1])).join(' L'),' stroke="'+NA+'" stroke-width="2.2"')+L(X(0),Y(0),X(110),Y(0),' stroke-width="1.6"');
 [0,5,10,15,20].forEach(z=>b+=T(29,Y(z)+3,z,'end',{s:8.5}));for(let i=0;i<12;i++)b+=D('M'+(X(5+i*9.1)-3)+' '+(Y(0)-1)+' l3 6 l3 -6',FILL(AG));
 const SON=(x,t,tr)=>tr.map(r=>R(X(x)-7,Y(r[0]),14,(r[1]-r[0])*7,' fill="'+r[2]+'" stroke="currentColor" stroke-width="1"')).join('')+T(X(x),22,t,'middle',{b:1});
 b+=SON(35,'S-1',[[0,7.4,AR],[7.4,18,GR]])+SON(80,'S-2',[[0,8.8,AR],[8.8,12,GR],[12,14,RO],[14,18,GR]]);
 b+=T(X(3),Y(3.5),'500 m/s',null,{b:1})+T(X(3),Y(16),'2 500 m/s',null,{b:1})+T(X(57),Y(4.6),'suelo','middle',{s:9})+T(X(57),Y(16),'roca','middle',{s:9})+
  ROT(X(43),Y(7.6)-8,X(35)+8,Y(7.4),'7.4 m')+ROT(X(88),Y(13.4),X(80)+8,Y(13),'falla, 12–14 m')+TX(X(88),Y(13.4)+11,['la geofísica','no la vio'],{s:8.8,b:1});
 return S(360,196,b+T(10,Y(10),'Profundidad (m)','middle',{r:-90,s:9})+L(40,190,58,190,' stroke="'+NA+'" stroke-width="2.2"')+T(62,193,'contacto según la geofísica',null,{s:8.8})+R(206,185,9,9,' fill="'+AR+'" stroke="currentColor" stroke-width=".8"')+T(219,193,'suelo',null,{s:8.8})+R(250,185,9,9,' fill="'+GR+'" stroke="currentColor" stroke-width=".8"')+T(263,193,'roca en el testigo',null,{s:8.8}));};

/* ===== Piezómetros ===== */
const CHIP=(x,y,r,k,c)=>{const n=5+k%2;let p='';for(let i=0;i<n;i++){const a=i/n*6.283+k*.7,q=r*(.72+.28*Math.abs(Math.sin(k*3.1+i*2.3)));p+=(i?' L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1);}return D(p+'Z',' fill="'+c+'" stroke="currentColor" stroke-width=".7"');};
F.pz_materiales=()=>VIN(116,[
 ['Tubo ranurado',R(14,38,96,26,CARD+' stroke-width="1.6"')+[0,1,2,3,4,5,6,7].map(i=>L(24+i*11,42,24+i*11,60,' stroke-width="1.6"')).join('')+ROT(118,44,101,48,'ranura')+T(118,55,'0.5–1 mm',null,{b:1,s:9})+TX(14,82,['Rosca con junta, sin pegamento.','Debe retener el 90 % de la grava','o más.'])],
 ['Grava filtro',[[20,44,5],[31,41,6],[43,46,5],[25,55,6],[38,57,5.5],[51,55,6]].map(p=>C(p[0],p[1],p[2],FILL(AR))).join('')+T(36,74,'2–4 mm','middle',{b:1,s:9})+T(36,85,'suelo con finos','middle',{s:8.3})+[[82,45,8],[98,42,9],[115,48,8],[88,58,8],[106,60,9]].map(p=>C(p[0],p[1],p[2],FILL(AR))).join('')+T(108,79,'3–5 mm','middle',{b:1,s:9})+T(108,90,'roca fracturada','middle',{s:8.3})+T(14,109,'Lavada, redondeada, sin polvo.',null,{s:8.8,b:1})],
 ['Pellets de bentonita',[[18,38],[34,42],[50,38],[24,54],[42,56],[60,53]].map(p=>R(p[0],p[1],13,11,' rx="2" fill="'+BE+'" stroke="'+NA+'" stroke-width="1.8"')).join('')+TX(86,44,['Con cubierta:','pozo con agua.'],{b:1})+TX(14,82,['Bajan enteros y se hinchan','después de unos 30 min. Siempre','por tremie y en tandas chicas.'])],
 ['Chips de bentonita',[[24,46,9,1],[42,42,8,2],[58,48,9,3],[34,60,8,4],[52,63,9,5]].map(p=>CHIP(p[0],p[1],p[2],p[3],BE)).join('')+[[18,66],[70,60],[44,72],[28,72],[64,71]].map(p=>C(p[0],p[1],1,FILL(BE))).join('')+TX(86,44,['Sello corto y','con poca agua.'],{b:1})+TX(14,90,['El polvo que traen forma puentes:','pasarlos antes por una malla.'])],
 ['Granular y polvo',D('M14 66 Q34 34 54 66Z',FILL(BE))+T(34,77,'granular','middle',{b:1,s:9})+D('M78 66 Q98 46 118 66Z',FILL(GR,.6))+T(98,77,'polvo','middle',{b:1,s:9})+TX(14,94,['Granular: pozo seco o superficie.'])+T(14,107,'Polvo: solo dentro del grout.',null,{s:8.8,b:1,c:RO})],
 ['Tremie: 3 a 4 veces el pellet',C(38,56,27,CARD+' stroke-width="3"')+R(31,49,14,14,' rx="2"'+FILL(BE))+COTA(12,56,29,56,'',0,0)+T(38,96,'1¼" = 35 mm','middle',{s:8.8,b:1})+T(38,108,'3.7 veces: bien','middle',{s:8.8,c:VE,b:1})+C(124,56,21,CARD+' stroke-width="3"')+R(117,49,14,14,' rx="2"'+FILL(BE))+T(124,96,'1" = 27 mm','middle',{s:8.8,b:1})+T(124,108,'2.8 veces: justo','middle',{s:8.8,c:RO,b:1})]
]);
F.pz_cantidades=()=>{const f=(y1,y2,z1,t,c1,c2,c3,fn)=>fn(41,y1,46,y2-y1)+L(88,(y1+y2)/2,102,(y1+y2)/2,' stroke-width=".8"')+T(106,(y1+y2)/2-9,t,null,{b:1,s:9.8})+T(106,(y1+y2)/2+3,c1,null,{s:9})+T(106,(y1+y2)/2+15,c2,null,{s:9})+T(352,(y1+y2)/2+6,c3,'end',{b:1,s:11,c:NA});
 let b=SUELO(6,26,94,274)+HUECO(40,88,26,296);
 b+=f(27,120,0,'Grout · 34 a 0 m','34 m × 8.95 = 304 L','+ 15 % = 350 L','3 bolsas',GROUT)+f(120,164,0,'Sello de bentonita · 36 a 34 m','2 m × 8.95 = 17.9 L','+ 10 % = 19.7 L','2 baldes',BENT)+f(164,254,0,'Grava del filtro · 43 a 36 m','7 m × 8.95 = 62.6 L','filtro + cama = 74.5 L','',GRAVA)+f(254,295,0,'Cama de grava · 44 a 43 m','1 m × 11.8 = 11.8 L (sin tubo)','+ 10 % del total = 82 L','3 sacos',GRAVA);
 b+=R(56,12,16,242,CARD+' stroke-width="1.4"');for(let y=218;y<250;y+=5)b+=L(58,y,70,y,' stroke-width="1.2"');
 [[26,'0'],[120,'34'],[164,'36'],[254,'43'],[296,'44 m']].forEach(q=>b+=T(35,q[0]+(q[0]<30?-4:3),q[1],'end',{s:8.8,b:1})+L(37,q[0],41,q[0]));
 [120,164,254].forEach(y=>b+=L(40,y,55,y,' stroke-width="1.2"')+L(73,y,88,y,' stroke-width="1.2"'));
 return S(360,304,b+R(1,212,37,22,CARD+' stroke="none"')+T(2,221,'ranurado',null,{s:8.4})+T(2,231,'40–43 m',null,{s:8.4,b:1})+L(20,238,55,238,ARW));};
window.FIG=Object.assign(window.FIG||{},F);
})();

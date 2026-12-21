/* ---------- Figuras del manual de ensayos Lugeon (líneas simples) ---------- */
(function(){
const AG='#2F7DC2', NA='#ED6631', GR='#8C8C8C';
const S=(w,h,b)=>'<svg viewBox="0 0 '+w+' '+h+'" width="100%" style="display:block;margin:6px 0;color:var(--fg)" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" font-family="Roboto,Arial,sans-serif" font-size="9.5">'+
  '<defs><marker id="lgA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor" stroke="none"/></marker>'+
  '<marker id="lgW" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="'+AG+'" stroke="none"/></marker>'+
  '<pattern id="lgT" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="'+GR+'" stroke-width="0.8"/></pattern></defs>'+b+'</svg>';
const T=(x,y,t,a,o)=>'<text x="'+x+'" y="'+y+'" fill="'+((o&&o.c)||'currentColor')+'" stroke="none"'+(a?' text-anchor="'+a+'"':'')+(o&&o.s?' font-size="'+o.s+'"':'')+(o&&o.b?' font-weight="700"':'')+'>'+t+'</text>';
const L=(x1,y1,x2,y2,o)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"'+(o||'')+'/>';
const R=(x,y,w,h,o)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'+(o||'')+'/>';
const ARW=' marker-end="url(#lgA)"', WAR=' stroke="'+AG+'" stroke-width="1.6" marker-end="url(#lgW)"';
const DSH=' stroke-dasharray="4 3"';
// cota con flechas en los dos extremos
const COTA=(x1,y1,x2,y2,t,tx,ty,a)=>L(x1,y1,x2,y2,' marker-start="url(#lgA)" marker-end="url(#lgA)" stroke-width="1"')+T(tx,ty,t,a,{b:1});
// terreno con achurado
const SUELO=(x,y,w,h)=>R(x,y,w,h,' fill="url(#lgT)" stroke="none"')+L(x,y,x+w,y,' stroke-width="1.6"');
// flechas de agua saliendo al terreno
function radial(xi,xd,y1,y2,n){let s='';for(let k=0;k<n;k++){const y=y1+(y2-y1)*(k+.5)/n;s+=L(xi-2,y,xi-16,y,WAR)+L(xd+2,y,xd+16,y,WAR);}return s;}
// pared de pozo abierto (ondulada)
function pared(x,y1,y2){let d='M'+x+' '+y1;for(let y=y1;y<y2;y+=6)d+=' q'+(((y/6)%2)?2.5:-2.5)+' 3 0 6';return '<path d="'+d+'" stroke="'+GR+'"/>';}
function hueco(xi,xd,y1,y2){return R(xi,y1,xd-xi,y2-y1,' fill="var(--card,#fff)" stroke="none"')+pared(xi,y1,y2)+pared(xd,y1,y2);}
const AGUA=(x,y,w,h)=>R(x,y,w,h,' fill="'+AG+'" fill-opacity=".28" stroke="none"');
const NIVEL=(x1,x2,y)=>L(x1,y,x2,y,' stroke="'+AG+'" stroke-width="1.3"'+DSH)+'<path d="M'+(x2-8)+' '+(y-7)+' l8 0 l-4 6z" fill="'+AG+'" stroke="none"/>';
const PACKER=(x,y,w,h)=>R(x,y,w,h,' rx="5" fill="'+NA+'" fill-opacity=".85" stroke="'+NA+'"');

const F={};
const IMG='<image href="img/maq_frontal.webp" x="125" y="0" width="110" height="224"/>';
const CAJA=(x,y,w,h,t,o)=>{const ls=t.split('|');let s=R(x,y,w,h,' rx="7"'+(o||''));ls.forEach((l,i)=>{s+=T(x+w/2,y+h/2+4+(i-(ls.length-1)/2)*11,l,'middle',{s:9});});return s;};
const VER=' fill="#4CAF50" fill-opacity=".14"', NAR=' fill="'+NA+'" fill-opacity=".14"', AZU=' fill="'+AG+'" fill-opacity=".14"';

/* 1. Vista general */
F.lg_general=()=>S(360,350,
  IMG+SUELO(10,222,340,128)+
  hueco(171,189,222,340)+
  R(164,206,5,50,' fill="currentColor" stroke="none"')+R(191,206,5,50,' fill="currentColor" stroke="none"')+
  R(174,200,3,88,' fill="'+GR+'" stroke="none"')+R(183,200,3,88,' fill="'+GR+'" stroke="none"')+
  AGUA(177,215,6,80)+PACKER(172,286,16,16)+AGUA(172,302,16,38)+radial(171,189,306,336,3)+
  L(180,222,180,300,WAR)+
  L(250,200,186,212,ARW)+T(253,197,'Agua a presión por')+T(253,208,'dentro de las barras HQ',null,{s:8.5})+
  L(250,252,197,240,ARW)+T(253,255,'Casing')+
  L(250,293,190,293,ARW)+T(253,296,'Packer en la broca')+
  L(250,322,206,322,ARW)+T(253,325,'Tramo de ensayo:')+T(253,336,'el agua entra a las fracturas',null,{s:8.5,c:AG})
);

/* 2. Montaje en superficie */
F.lg_montaje=()=>S(360,215,
  SUELO(10,180,340,35)+
  R(12,96,52,44,' rx="4"')+AGUA(14,104,48,34)+T(38,154,'Cisterna','middle')+
  L(64,120,80,120)+'<circle cx="92" cy="120" r="12"/>'+T(92,124,'B','middle',{b:1})+T(92,150,'Bomba','middle')+
  L(104,120,120,120)+R(120,104,40,34,' rx="3"')+AGUA(122,114,36,22)+T(140,98,'Chancha','end')+T(140,150,'quita los','middle',{s:8})+T(140,160,'golpes de la','middle',{s:8})+T(140,170,'bomba','middle',{s:8})+
  '<path d="M140 104 L140 70 L38 70 L38 96" stroke-dasharray="3 3"/>'+T(89,66,'retorno / alivio','middle',{s:8})+
  L(160,120,176,120)+'<circle cx="188" cy="120" r="12"/>'+T(188,123,'m³','middle',{b:1,s:8.5})+T(188,148,'Caudalímetro','middle')+
  L(200,120,214,120)+'<path d="M214 113 l10 14 l0 -14 l-10 14z"/>'+T(219,162,'Válvula','middle',{s:8.5})+
  L(224,120,256,120)+'<circle cx="244" cy="104" r="11"/>'+L(244,104,250,98)+L(244,115,244,120)+T(244,86,'Manómetro (PM)','middle')+
  '<path d="M256 120 L276 120 L276 132"/>'+R(270,132,12,10)+T(300,138,'Cabezal')+
  R(272,142,3,38,' fill="'+GR+'" stroke="none"')+R(277,142,3,38,' fill="'+GR+'" stroke="none"')+L(276,145,276,212,WAR)+
  L(276,150,262,150,' stroke-width=".8"')+COTA(262,150,262,180,'',0,0)+T(258,170,'hm','end',{b:1})
);

/* 3. Packer en la broca */
F.lg_packer=()=>S(350,290,
  SUELO(10,30,330,260)+hueco(118,182,60,270)+L(118,270,182,270,' stroke="'+GR+'"')+
  R(104,10,7,50,' fill="currentColor" stroke="none"')+R(189,10,7,50,' fill="currentColor" stroke="none"')+
  R(132,4,6,136,' fill="'+GR+'" stroke="none"')+R(162,4,6,136,' fill="'+GR+'" stroke="none"')+
  R(130,140,40,8,' fill="currentColor" stroke="none"')+
  AGUA(138,20,24,80)+PACKER(139,100,22,40)+PACKER(120,148,60,38)+R(146,100,8,86,' fill="'+AG+'" fill-opacity=".6" stroke="none"')+
  AGUA(119,186,62,84)+L(150,24,150,196,WAR)+radial(118,182,196,264,5)+
  L(86,140,128,144,ARW)+T(84,143,'Broca (D)','end')+
  L(86,186,118,186,' stroke-width=".8"'+DSH)+T(84,189,'D + 1 m','end',{b:1})+
  L(86,270,118,270,' stroke-width=".8"'+DSH)+T(84,273,'Fondo','end')+
  L(230,118,164,118,ARW)+T(233,115,'1 m dentro de la HQ:')+T(233,126,'sella la barra',null,{s:8.5})+
  L(230,166,182,166,ARW)+T(233,163,'1 m bajo la broca:')+T(233,174,'sella contra la roca',null,{s:8.5})+
  L(230,226,184,226,ARW)+T(233,223,'Tramo de ensayo:')+T(233,234,'de D + 1 m al fondo',null,{s:8.5,b:1})+
  L(230,60,170,60,ARW)+T(233,57,'El agua baja por el')+T(233,68,'centro hueco del packer',null,{s:8.5})+
  T(84,40,'Casing','end')
);

/* 4. Etapas descendentes y doble packer */
function panelDesc(x0,fondo,top,lbl){const y0=24,px=8.2,Y=m=>y0+m*px;
  let s=SUELO(x0,y0,84,Y(32)-y0)+hueco(x0+30,x0+54,Y(3),Y(fondo))+L(x0+30,Y(fondo),x0+54,Y(fondo),' stroke="'+GR+'"')+
  R(x0+36,y0-8,4,Y(top-1)-y0+8,' fill="'+GR+'" stroke="none"')+R(x0+44,y0-8,4,Y(top-1)-y0+8,' fill="'+GR+'" stroke="none"')+
  PACKER(x0+31,Y(top-1),22,px)+AGUA(x0+31,Y(top),22,Y(fondo)-Y(top))+radial(x0+30,x0+54,Y(top+0.6),Y(fondo-0.6),3);
  s+=T(x0+42,Y(32)+14,lbl,'middle',{b:1,s:9})+T(x0+42,Y(32)+26,top+'–'+fondo+' m','middle',{s:8.5});return s;}
F.lg_descendente=()=>{const y0=24,px=8.2,Y=m=>y0+m*px;let e='';[0,10,15,20,25,30].forEach(m=>{e+=L(6,Y(m),12,Y(m),' stroke-width=".8"')+T(16,Y(m)+3,m,null,{s:8});});
  return S(370,320,e+panelDesc(28,20,15,'Ensayo 1')+panelDesc(118,25,20,'Ensayo 2')+panelDesc(208,30,25,'Ensayo 3')+
    T(340,60,'Se perfora','middle',{s:8.5})+T(340,71,'5 m, se ensaya,','middle',{s:8.5})+T(340,82,'y se sigue','middle',{s:8.5})+T(340,93,'perforando.','middle',{s:8.5})+
    T(340,120,'No quedan','middle',{s:8.5})+T(340,131,'tramos sin','middle',{s:8.5})+T(340,142,'ensayar.','middle',{s:8.5}));};
F.lg_doble=()=>{const y0=20,px=12,Y=m=>y0+m*px;
  return S(330,300,SUELO(60,y0,140,Y(21)-y0)+hueco(112,148,Y(4),Y(21))+
    R(106,y0-8,6,Y(4)-y0+8,' fill="currentColor" stroke="none"')+R(148,y0-8,6,Y(4)-y0+8,' fill="currentColor" stroke="none"')+
    R(126,y0-12,4,Y(9)-y0+12,' fill="'+GR+'" stroke="none"')+R(130,y0-12,4,Y(9)-y0+12,' fill="'+GR+'" stroke="none"')+
    PACKER(113,Y(9),34,px)+R(124,Y(10),12,Y(15)-Y(10),' stroke="'+GR+'"'+DSH)+AGUA(113,Y(10),34,Y(15)-Y(10))+PACKER(113,Y(15),34,px)+
    radial(112,148,Y(10.5),Y(14.6),4)+[0,9,10,15,16].map(m=>L(52,Y(m),58,Y(m),' stroke-width=".8"')+T(48,Y(m)+3,m+' m','end',{s:8.5})).join('')+
    L(220,Y(9.5),150,Y(9.5),ARW)+T(223,Y(9.5)+3,'Packer superior')+
    L(220,Y(12.5),137,Y(12.5),ARW)+T(223,Y(12.5),'Quena (tubo')+T(223,Y(12.5)+11,'ranurado): tramo',null,{s:8.5})+
    L(220,Y(15.5),150,Y(15.5),ARW)+T(223,Y(15.5)+3,'Packer inferior')+
    T(223,Y(19),'Sirve para ensayar un',null,{s:8.5})+T(223,Y(19)+11,'tramo con el pozo ya',null,{s:8.5})+T(223,Y(19)+22,'perforado más abajo.',null,{s:8.5}));};

/* 5. Escalera de presiones */
F.lg_etapas=()=>{const f=[.25,.5,.75,.5,.25],x=i=>40+i*60,y=p=>170-p*180;let s=ejes(40,170,320,155,'t (min)','PM (psi)');
  f.forEach((p,i)=>{s+=R(x(i),y(p),60,170-y(p),' fill="'+AG+'" fill-opacity="'+(.15+p*.5)+'" stroke="'+AG+'"')+T(x(i)+30,y(p)-6,'E'+(i+1),'middle',{b:1})+T(x(i)+30,y(p)+14,Math.round(p*100)+' %','middle',{s:8.5});
    s+=T(x(i),184,i*10,'middle',{s:8});});
  s+=T(x(5),184,50,'middle',{s:8})+T(200,200,'Cada etapa: 10 min, 1 lectura del caudalímetro por minuto','middle',{s:8.5})+
    T(352,60,'% de Pmax','end',{s:8.5})+T(352,72,'(RQD > 75 %)','end',{s:8.5});
  return S(370,210,s);};
function ejes(x0,y0,w,h,tx,ty){return L(x0,y0,x0,y0-h,ARW)+L(x0,y0,x0+w,y0,ARW)+T(x0+w,y0-6,tx,'end',{s:8.5})+T(x0-4,y0-h-4,ty,null,{s:8.5});}

/* 6. Presión total en el tramo */
F.lg_presion=()=>S(360,300,
  SUELO(10,80,340,220)+hueco(162,188,200,290)+
  R(154,70,6,130,' fill="currentColor" stroke="none"')+R(190,70,6,130,' fill="currentColor" stroke="none"')+
  R(168,30,4,180,' fill="'+GR+'" stroke="none"')+R(178,30,4,180,' fill="'+GR+'" stroke="none"')+
  AGUA(172,32,6,178)+PACKER(163,200,24,12)+AGUA(163,212,24,78)+
  '<circle cx="200" cy="34" r="10"/>'+L(200,34,206,28)+L(182,34,190,34)+T(200,16,'PM (manómetro)','middle',{b:1})+
  COTA(140,34,140,80,'hm',136,60,'end')+L(140,34,166,34,' stroke-width=".8"'+DSH)+
  NIVEL(20,340,140)+T(24,134,'Nivel de agua (GW)',null,{c:AG,s:8.5})+
  COTA(120,80,120,140,'GW',116,114,'end')+
  L(155,251,195,251,' stroke-width=".8"'+DSH)+T(200,254,'centro del tramo',null,{s:8.5})+
  COTA(250,34,250,140,'',0,0)+L(212,34,250,34,' stroke-width=".8"'+DSH)+T(256,98,'Columna de agua',null,{b:1})+T(256,109,'= hm + GW',null,{s:8.5})+T(256,120,'(si GW está bajo',null,{s:8})+T(256,130,'el centro: hm + centro)',null,{s:8})+
  R(206,266,148,30,' rx="5" fill="var(--card,#fff)" stroke="none"')+T(212,279,'Presión total =',null,{b:1})+T(212,291,'PM + columna (m) × 1.42',null,{b:1})
);

/* 7. Presión máxima: peso del terreno */
F.lg_pmax=()=>S(360,290,
  R(40,40,90,50,' fill="url(#lgT)" stroke="none"')+R(40,90,90,140,' fill="'+GR+'" fill-opacity=".25" stroke="none"')+L(40,40,130,40,' stroke-width="1.6"')+L(40,90,130,90,' stroke-width=".8"'+DSH)+
  T(85,68,'Suelo (hs)','middle')+T(85,160,'Roca (hr)','middle')+
  NIVEL(30,140,120)+T(28,124,'GW','end',{c:AG,b:1,s:8.5})+
  L(40,230,130,230,' stroke-width="1.6"')+T(85,246,'Techo del tramo','middle',{b:1})+
  L(146,40,146,226,' stroke-width="2" marker-end="url(#lgA)"')+T(172,100,'σt: peso del suelo y la roca',null,{b:1})+L(170,97,148,97,' stroke-width=".8"')+
  L(160,226,160,124,' stroke="'+AG+'" stroke-width="2" marker-end="url(#lgW)"')+
  T(172,160,'u: empuje del agua del terreno',null,{c:AG,b:1})+
  T(172,196,'σ′ = σt − u',null,{b:1})+
  T(172,212,'Pmax = σ′ − carga de agua (Hg)',null,{b:1})+
  T(20,272,'Si la presión pasa este límite, el agua levanta o abre la roca (fracturamiento hidráulico).',null,{s:8.5})
);

/* 8. Gráficos tipo de Houlsby */
function barras(x0,y0,v,sel,tit,rep){const w=16,g=6,mx=5,h=70;let s=L(x0,y0,x0+5*(w+g)+4,y0,' stroke-width=".8"');
  v.forEach((u,i)=>{const bh=u/mx*h;s+=R(x0+4+i*(w+g),y0-bh,w,bh,' fill="'+(sel.indexOf(i)>=0?NA:AG)+'" fill-opacity="'+(sel.indexOf(i)>=0?.85:.45)+'" stroke="none"')+T(x0+4+i*(w+g)+w/2,y0+10,'L'+(i+1),'middle',{s:7.5});});
  return s+T(x0+57,y0-h-12,tit,'middle',{b:1,s:9.5})+T(x0+57,y0+24,rep,'middle',{s:8});}
F.lg_houlsby=()=>S(370,330,
  barras(8,100,[3,3,3,3,3],[0,1,2,3,4],'Laminar','Media geom. L1–L5')+
  barras(130,100,[4.2,3.3,2.4,3.3,4.1],[2],'Turbulento','La menor (L3)')+
  barras(252,100,[2,2.1,4.6,2.1,2],[0,1,3,4],'Dilatación','Media geom. sin L3')+
  barras(8,250,[1.4,2,2.8,3.5,4.4],[4],'Lavado','L5')+
  barras(130,250,[4.4,3.5,2.7,2,1.4],[4],'Relleno','L5')+
  barras(252,250,[.5,.6,.55,.6,.45],[0,1,2,3,4],'Muy baja (< 1 UL)','Se reporta «< 1 UL»')+
  L(256,250-14,366,250-14,' stroke="#B3261E" stroke-width="1"'+DSH)+T(366,250-17,'1 UL','end',{s:7.5,c:'#B3261E'})+
  T(185,318,'Naranja: valores que se usan para el resultado','middle',{s:8.5})
);

/* 9. Decisión en dos pasos */
F.lg_decision=()=>S(360,330,
  CAJA(90,6,180,30,'¿Las 5 UL son menores a 1?')+L(270,21,300,21,ARW)+T(304,18,'Sí: «< 1 UL»',null,{b:1,s:8.5})+
  L(180,36,180,52,ARW)+T(186,48,'No',null,{s:8.5})+
  CAJA(60,52,240,34,'Paso 1: compara L1 con L5 y L2 con L4|(misma presión, distinto momento)')+
  L(100,86,50,112,ARW)+L(180,86,180,112,ARW)+L(260,86,310,112,ARW)+
  CAJA(6,112,100,40,'Suben con el|tiempo',NAR)+CAJA(130,112,100,40,'Iguales|(reversible)',AZU)+CAJA(254,112,100,40,'Bajan con el|tiempo',NAR)+
  T(56,166,'Lavado → L5','middle',{b:1})+T(304,166,'Relleno → L5','middle',{b:1})+
  L(180,152,180,182,ARW)+
  CAJA(60,182,240,30,'Paso 2: mira L3 (presión máxima)')+
  L(100,212,56,240,ARW)+L(180,212,180,240,ARW)+L(260,212,304,240,ARW)+
  CAJA(6,240,100,36,'Las 5 parecidas',VER)+CAJA(130,240,100,36,'L3 la menor',VER)+CAJA(254,240,100,36,'L3 la mayor',VER)+
  T(56,292,'Laminar','middle',{b:1})+T(56,304,'media geom. L1–L5','middle',{s:8})+
  T(180,292,'Turbulento','middle',{b:1})+T(180,304,'L3','middle',{s:8})+
  T(304,292,'Dilatación','middle',{b:1})+T(304,304,'media geom. L1, L2, L4, L5','middle',{s:8})+
  T(180,324,'Dos UL son «iguales» si difieren menos de 20 %.','middle',{s:8})
);

/* 10. Ejemplo: misma prueba, dos presiones */
F.lg_comparacion=()=>{const a=[3.06,3.06,3.07,3.0,2.97],b=[6.53,4.75,4.2,4.66,6.35],x0=40,y0=180,h=150,mx=7,y=v=>y0-v/mx*h;
  let s=ejes(x0,y0,315,165,'Etapa','UL');[0,2,4,6].forEach(v=>{s+=T(x0-4,y(v)+3,v,'end',{s:8})+L(x0,y(v),x0+305,y(v),' stroke-width=".4" stroke-dasharray="2 3"');});
  a.forEach((v,i)=>{const xb=x0+14+i*60;s+=R(xb,y(v),20,y0-y(v),' fill="'+AG+'" fill-opacity=".7" stroke="none"')+R(xb+22,y(b[i]),20,y0-y(b[i]),' fill="'+GR+'" fill-opacity=".6" stroke="none"')+T(xb+21,y0+12,'L'+(i+1),'middle',{s:8});});
  s+=R(60,202,10,10,' fill="'+AG+'" fill-opacity=".7" stroke="none"')+T(74,211,'Presión total: 3.0 UL en todas → laminar',null,{s:8.5})+
    R(60,218,10,10,' fill="'+GR+'" fill-opacity=".6" stroke="none"')+T(74,227,'Solo manómetro: 6.5 – 4.2 – 6.4 → parece turbulento',null,{s:8.5});
  return S(370,236,s);};

/* 11. Fuga por el anular */
F.lg_fuga=()=>S(345,260,
  SUELO(10,50,325,210)+hueco(118,182,60,245)+
  R(104,30,7,30,' fill="currentColor" stroke="none"')+R(189,30,7,30,' fill="currentColor" stroke="none"')+
  R(132,18,6,122,' fill="'+GR+'" stroke="none"')+R(162,18,6,122,' fill="'+GR+'" stroke="none"')+R(130,140,40,8,' fill="currentColor" stroke="none"')+
  AGUA(138,24,24,116)+PACKER(126,148,48,30)+AGUA(119,178,62,67)+AGUA(119,60,13,88)+
  L(150,28,150,190,WAR)+
  L(123,200,123,20,' stroke="#B3261E" stroke-width="2" marker-end="url(#lgA)"')+
  T(150,12,'el agua sale por el anular','middle',{c:'#B3261E',b:1})+
  L(240,163,176,163,ARW)+T(243,160,'Packer en roca rota')+T(243,171,'o mal inflado',null,{s:8.5})+
  T(243,205,'Resultado: Q muy alto,')+T(243,216,'UL falsa.',null,{s:8.5})+T(243,227,'Se detiene el ensayo.',null,{b:1,s:8.5})
);

/* 13. Levantar la sarta */
F.lg_levantar=()=>{const y0=24,px=9,Y=m=>y0+m*px;
  const pn=(x,b,pk,t1,t2)=>{let s=SUELO(x,y0,96,Y(22)-y0)+hueco(x+34,x+62,Y(3),Y(20))+L(x+34,Y(20),x+62,Y(20),' stroke="'+GR+'"')+
    R(x+38,y0-8,5,Y(b)-y0+4,' fill="'+GR+'" stroke="none"')+R(x+53,y0-8,5,Y(b)-y0+4,' fill="'+GR+'" stroke="none"')+R(x+36,Y(b)-5,24,5,' fill="currentColor" stroke="none"');
    if(pk)s+=AGUA(x+35,Y(15),26,Y(20)-Y(15))+PACKER(x+44,Y(b-1),8,px-5)+PACKER(x+35,Y(b),26,px)+radial(x+34,x+62,Y(15.6),Y(19.6),3);
    return s+T(x+48,Y(22)+14,t1,'middle',{b:1,s:9})+T(x+48,Y(22)+26,t2,'middle',{s:8.5});};
  return S(360,262,[0,14,15,20].map((m,i)=>L(24,Y(m),29,Y(m),' stroke-width=".8"')+T(21,Y(m)+(i==1?1:i==2?6:3),m+' m','end',{s:8})).join('')+
    pn(32,20,false,'1. Perforar','broca en 20 m')+pn(142,14,false,'2. Levantar','broca en 14 m')+pn(252,14,true,'3. Inflar','tramo 15–20 m')+
    L(226,Y(19),226,Y(14.4),ARW));};

if(typeof window!=='undefined'){window.FIG=Object.assign(window.FIG||{},F);}
})();

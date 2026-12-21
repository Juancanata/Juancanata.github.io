/* ---------- Figuras del manual de ensayos Lefranc (líneas simples) ---------- */
(function(){
const AG='#2F7DC2', NA='#ED6631', GR='#8C8C8C';
const S=(w,h,b)=>'<svg viewBox="0 0 '+w+' '+h+'" width="100%" style="display:block;margin:6px 0;color:var(--fg)" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" font-family="Roboto,Arial,sans-serif" font-size="9.5">'+
  '<defs><marker id="lfA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor" stroke="none"/></marker>'+
  '<marker id="lfW" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="'+AG+'" stroke="none"/></marker>'+
  '<pattern id="lfT" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="'+GR+'" stroke-width="0.8"/></pattern></defs>'+b+'</svg>';
const T=(x,y,t,a,o)=>'<text x="'+x+'" y="'+y+'" fill="'+((o&&o.c)||'currentColor')+'" stroke="none"'+(a?' text-anchor="'+a+'"':'')+(o&&o.s?' font-size="'+o.s+'"':'')+(o&&o.b?' font-weight="700"':'')+'>'+t+'</text>';
const L=(x1,y1,x2,y2,o)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"'+(o||'')+'/>';
const R=(x,y,w,h,o)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"'+(o||'')+'/>';
const ARW=' marker-end="url(#lfA)"', WAR=' stroke="'+AG+'" stroke-width="1.6" marker-end="url(#lfW)"';
const DSH=' stroke-dasharray="4 3"';
// cota con flechas en los dos extremos
const COTA=(x1,y1,x2,y2,t,tx,ty,a)=>L(x1,y1,x2,y2,' marker-start="url(#lfA)" marker-end="url(#lfA)" stroke-width="1"')+T(tx,ty,t,a,{b:1});
// terreno con achurado
const SUELO=(x,y,w,h)=>R(x,y,w,h,' fill="url(#lfT)" stroke="none"')+L(x,y,x+w,y,' stroke-width="1.6"');
// flechas de agua saliendo al terreno
function radial(xi,xd,y1,y2,n){let s='';for(let k=0;k<n;k++){const y=y1+(y2-y1)*(k+.5)/n;s+=L(xi-2,y,xi-16,y,WAR)+L(xd+2,y,xd+16,y,WAR);}return s;}
// pared de pozo abierto (ondulada)
function pared(x,y1,y2){let d='M'+x+' '+y1;for(let y=y1;y<y2;y+=6)d+=' q'+(((y/6)%2)?2.5:-2.5)+' 3 0 6';return '<path d="'+d+'" stroke="'+GR+'"/>';}
function hueco(xi,xd,y1,y2){return R(xi,y1,xd-xi,y2-y1,' fill="var(--card,#fff)" stroke="none"')+pared(xi,y1,y2)+pared(xd,y1,y2);}
const AGUA=(x,y,w,h)=>R(x,y,w,h,' fill="'+AG+'" fill-opacity=".28" stroke="none"');
const NIVEL=(x1,x2,y)=>L(x1,y,x2,y,' stroke="'+AG+'" stroke-width="1.3"'+DSH)+'<path d="M'+(x2-8)+' '+(y-7)+' l8 0 l-4 6z" fill="'+AG+'" stroke="none"/>';
const PACKER=(x,y,w,h)=>R(x,y,w,h,' rx="5" fill="'+NA+'" fill-opacity=".85" stroke="'+NA+'"');

const F={};

/* 1. Vista general: perforadora + pozo */
F.lf_general=()=>S(360,345,
  '<image href="img/maq_frontal.webp" x="125" y="0" width="110" height="224"/>'+
  SUELO(10,222,340,123)+
  hueco(171,189,222,335)+
  R(166,206,6,84,' fill="currentColor" stroke="none"')+R(188,206,6,84,' fill="currentColor" stroke="none"')+
  AGUA(172,232,16,58)+AGUA(171,290,18,45)+
  NIVEL(110,250,258)+T(108,256,'Nivel de agua (GW)','end',{c:AG})+
  radial(171,189,294,332,4)+
  L(250,214,198,214,ARW)+T(253,217,'a: tubo sobre el suelo')+
  L(250,280,197,280,ARW)+T(253,283,'Casing hasta «Desde»')+
  L(250,312,208,312,ARW)+T(253,315,'Tramo de ensayo (L)')+
  T(253,326,'el agua sale al terreno',null,{c:AG,s:8.5})+
  L(110,226,110,335,' stroke-width="1"')+L(105,335,115,335)+T(103,338,'Hasta','end')+L(105,290,115,290)+T(103,293,'Desde','end')
);

/* 2. Configuración con casing (sin barras HQ) */
F.lf_casing=()=>S(345,260,
  SUELO(10,40,300,220)+
  hueco(135,165,150,240)+
  R(126,22,8,128,' fill="currentColor" stroke="none"')+R(166,22,8,128,' fill="currentColor" stroke="none"')+
  AGUA(134,48,32,102)+AGUA(135,150,30,90)+
  L(150,6,150,40,WAR)+T(156,12,'agua limpia',null,{c:AG})+
  radial(135,165,160,234,5)+
  L(230,70,178,70,ARW)+T(233,73,'Casing (HW)')+T(233,84,'sin barras HQ adentro',null,{s:8.5})+
  L(230,148,177,148,ARW)+T(233,151,'Zapata del casing:')+T(233,162,'aquí se sella el tramo',null,{s:8.5})+
  L(230,200,180,200,ARW)+T(233,203,'Cámara = tramo abierto')+T(233,214,'bajo el casing',null,{s:8.5})+
  T(92,70,'Se lee el nivel','end')+T(92,81,'dentro del casing','end')+L(95,74,124,60,ARW)
);

/* 3. Packer simple */
F.lf_packer=()=>S(330,290,
  SUELO(10,40,310,250)+
  hueco(122,178,120,265)+
  R(106,20,7,100,' fill="currentColor" stroke="none"')+R(187,20,7,100,' fill="currentColor" stroke="none"')+
  R(138,8,4,160,' fill="'+GR+'" stroke="none"')+R(158,8,4,160,' fill="'+GR+'" stroke="none"')+
  AGUA(142,30,16,138)+AGUA(123,182,54,83)+
  PACKER(123,150,54,30)+R(142,150,16,30,' fill="'+AG+'" fill-opacity=".5" stroke="none"')+
  L(118,8,118,150,' stroke="'+NA+'" stroke-width="1.2"'+DSH)+T(115,14,'N₂','end',{c:NA,b:1})+
  L(150,36,150,190,WAR)+
  radial(122,178,192,258,5)+
  L(240,70,162,70,ARW)+T(243,67,'Barras HQ: el agua')+T(243,78,'baja y se lee aquí',null,{s:8.5})+
  L(240,108,190,108,ARW)+T(243,105,'Anular casing–HQ:')+T(243,116,'debe quedar SECO',null,{b:1,s:8.5})+
  L(240,165,180,165,ARW)+T(243,162,'Packer inflado')+T(243,173,'con nitrógeno',null,{s:8.5})+
  L(240,225,182,225,ARW)+T(243,222,'Cámara: del packer')+T(243,233,'al fondo del pozo',null,{s:8.5})+
  T(92,135,'Casing','end')+L(95,132,105,100,ARW)
);

/* 4. La cañita en la dona (vista en planta) */
F.lf_dona=()=>S(320,190,
  '<circle cx="95" cy="95" r="78" fill="url(#lfT)" stroke="none"/>'+
  '<circle cx="95" cy="95" r="62" fill="var(--card,#fff)" stroke="'+GR+'" stroke-width="1.6"/>'+
  '<circle cx="95" cy="95" r="61" fill="'+NA+'" fill-opacity=".8" stroke="none"/>'+
  '<circle cx="95" cy="95" r="22" fill="'+GR+'" stroke="none"/>'+
  '<circle cx="95" cy="95" r="16" fill="'+AG+'" fill-opacity=".55" stroke="none"/>'+
  T(95,99,'agua','middle',{s:8.5,b:1,c:'#fff'})+
  L(200,40,152,60,ARW)+T(203,38,'Pared del pozo')+
  L(200,80,138,82,ARW)+T(203,78,'Goma del packer')+T(203,89,'(la «dona»): tapa',null,{s:8.5})+T(203,99,'el espacio de afuera',null,{s:8.5})+
  L(200,130,113,103,ARW)+T(203,128,'Centro hueco')+T(203,139,'(la «cañita»): el agua',null,{s:8.5})+T(203,149,'pasa libre hacia abajo',null,{s:8.5})
);

/* 5. Medidas del formato */
F.lf_medidas=()=>S(360,300,
  SUELO(10,60,340,240)+
  hueco(156,184,170,262)+L(156,262,184,262,' stroke="'+GR+'"')+
  R(148,20,7,150,' fill="currentColor" stroke="none"')+R(185,20,7,150,' fill="currentColor" stroke="none"')+
  AGUA(155,36,30,134)+AGUA(156,170,28,92)+
  NIVEL(60,300,112)+
  COTA(130,20,130,60,'a',126,44,'end')+
  COTA(205,20,205,36,'Z',210,31)+L(192,20,210,20,' stroke-width=".8"')+
  COTA(110,60,110,112,'GW',106,90,'end')+
  COTA(86,60,86,170,'DC',82,120,'end')+L(86,170,148,170,' stroke-width=".8"'+DSH)+
  COTA(220,170,220,262,'L',225,220)+L(184,262,224,262,' stroke-width=".8"'+DSH)+
  COTA(60,60,60,262,'FD',56,240,'end')+
  COTA(157,248,183,248,'',0,0)+T(170,280,'D','middle',{b:1})+L(170,251,170,272,' stroke-width=".8"')+
  COTA(156,150,184,150,'',0,0)+T(238,153,'d: diámetro interior',null,{b:1})+L(186,150,236,150,' stroke-width=".8"')
);

/* 6. Saturado o seco: cómo se mide Hg */
function panelHg(x0,sat){
  let s=SUELO(x0,60,165,210)+hueco(x0+70,x0+96,175,255)+
    R(x0+62,22,7,153,' fill="currentColor" stroke="none"')+R(x0+97,22,7,153,' fill="currentColor" stroke="none"')+
    AGUA(x0+69,34,28,141)+AGUA(x0+70,175,26,80);
  const yc=215;
  s+=L(x0+66,yc,x0+100,yc,' stroke-width=".8"'+DSH)+T(x0+104,yc+3,'centro',null,{s:8});
  if(sat){s+=NIVEL(x0+5,x0+160,110)+COTA(x0+40,34,x0+40,110,'Hg',x0+36,75,'end');}
  else{s+=NIVEL(x0+5,x0+160,262)+COTA(x0+40,34,x0+40,yc,'Hg',x0+36,130,'end');}
  s+=L(x0+40,34,x0+68,34,' stroke-width=".8"'+DSH);
  return s;}
F.lf_hg=()=>S(360,300,
  panelHg(5,true)+panelHg(190,false)+
  T(87,14,'SATURADO','middle',{b:1})+T(272,14,'SECO','middle',{b:1})+
  T(87,286,'GW sobre el centro del tramo','middle',{s:8.5})+T(272,286,'Sin agua, o GW bajo el centro','middle',{s:8.5})+
  T(87,297,'Hg = GW + a − Z','middle',{b:1,s:9})+T(272,297,'Hg = L/2 + DC + a − Z','middle',{b:1,s:9})
);

/* 7. Montaje de carga constante */
F.lf_cht=()=>S(360,215,'<g transform="translate(0,-60)">'+
  SUELO(10,150,340,125)+
  R(20,90,70,60,' rx="4"')+AGUA(22,100,66,48)+T(55,85,'Cisterna','middle')+
  '<path d="M90 120 L130 120"/>'+
  '<circle cx="145" cy="120" r="15"/>'+T(145,123,'m³','middle',{b:1})+T(145,98,'Caudalímetro','middle')+
  '<path d="M160 120 L190 120"/>'+'<path d="M190 112 l12 16 l0 -16 l-12 16z"/>'+T(196,145,'Válvula','middle')+
  '<path d="M202 120 L232 120 L232 128"/>'+
  R(226,128,5,100,' fill="currentColor" stroke="none"')+R(256,128,5,100,' fill="currentColor" stroke="none"')+
  AGUA(231,134,25,94)+hueco(232,255,228,272)+AGUA(232,228,23,44)+radial(232,255,236,268,3)+
  L(262,132,280,132,WAR)+T(284,135,'rebose: el nivel',null,{c:AG})+T(284,146,'no cambia (Z fijo)',null,{c:AG})+
  L(243,138,243,215,WAR)+
  R(16,170,190,96,' rx="6" fill="var(--card,#fff)" stroke="none"')+
  T(22,186,'Lee el caudalímetro cada',null,{b:1})+T(22,198,'minuto, de 0 a 15 min',null,{b:1})+T(22,213,'Q = diferencia × 1000 (L/min)',null,{s:8.5})+
  T(22,232,'No lleva tanque rompe-presión',null,{s:8.5})+T(22,244,'(«chancha»): la carga es solo',null,{s:8.5})+T(22,256,'por gravedad.',null,{s:8.5})+'</g>'
);

/* gráficos */
function ejes(x0,y0,w,h,tx,ty){return L(x0,y0,x0,y0-h,ARW)+L(x0,y0,x0+w,y0,ARW)+T(x0+w,y0-6,tx,'end',{s:8.5})+T(x0-4,y0-h-4,ty,null,{s:8.5});}
/* 8. Caudal que se estabiliza */
F.lf_cht_graf=()=>{const Q=[31,28.5,27,26.2,25.8,25.5,25.4,25.3,25.3,25.2,25.3,25.2,25.3,25.3,25.2];
  const x=i=>40+(i)*20,y=q=>190-(q-20)*14;let p='',pts='';Q.forEach((q,i)=>{pts+=(i?' L':'M')+x(i+1)+' '+y(q);p+='<circle cx="'+x(i+1)+'" cy="'+y(q)+'" r="2.6" fill="'+AG+'" stroke="none"/>';});
  return S(360,220,ejes(40,190,315,170,'t (min)','Q (L/min)')+
    R(x(10)-8,y(27.8),x(15)-x(10)+16,y(22.8)-y(27.8),' fill="#4CAF50" fill-opacity=".15" stroke="none"')+
    '<path d="'+pts+'" stroke="'+AG+'"/>'+p+
    [1,5,10,15].map(i=>T(x(i),204,i,'middle',{s:8.5})).join('')+[20,25,30].map(q=>T(34,y(q)+3,q,'end',{s:8.5})).join('')+
    T(x(12),y(27.8)-6,'estable: varía menos de 10 %','middle',{s:8.5,b:1})+
    T(x(3)+6,y(30.5),'al inicio baja: se llena','start',{s:8.5})+T(x(3)+6,y(30.5)+11,'la cámara y el terreno','start',{s:8.5}));};
/* 9. Carga variable: H y ln H en el tiempo */
F.lf_fht_graf=()=>{const t=[0,1,3,5,7,9,12,15,20,25,30,40,50,60,90,120],k=0.0182,H0=397.5;
  const H=t.map(v=>H0*Math.exp(-k*v));
  const xa=v=>30+v*1.18,ya=h=>170-h*0.36, xb=v=>210+v*1.18,yb=h=>170-(Math.log(h)-3.5)*60;
  let a='',b='';H.forEach((h,i)=>{a+='<circle cx="'+xa(t[i]).toFixed(1)+'" cy="'+ya(h).toFixed(1)+'" r="2.4" fill="'+AG+'" stroke="none"/>';b+='<circle cx="'+xb(t[i]).toFixed(1)+'" cy="'+yb(h).toFixed(1)+'" r="2.4" fill="'+AG+'" stroke="none"/>';});
  const ca='M'+t.map(v=>xa(v).toFixed(1)+' '+ya(H0*Math.exp(-k*v)).toFixed(1)).join(' L');
  return S(360,210,ejes(30,170,155,155,'t (min)','H (cm)')+ejes(210,170,150,155,'t (min)','ln H')+
    '<path d="'+ca+'" stroke="'+AG+'"/>'+a+L(xb(0),yb(H0),xb(120),yb(H[15]),' stroke="'+AG+'"')+b+
    [0,60,120].map(v=>T(xa(v),184,v,'middle',{s:8.5})+T(xb(v),184,v,'middle',{s:8.5})).join('')+
    T(100,200,'La carga baja rápido al inicio y luego lento','middle',{s:8.5})+T(285,200,'En logaritmo es casi una recta','middle',{s:8.5}));};

/* 10. Ejemplo 10–15 m: packer simple y doble */
function escala(x,y0,px,ms){let s='';ms.forEach(m=>{const y=y0+m*px;s+=L(x-4,y,x+4,y,' stroke-width=".8"')+T(x-7,y+3,m+' m','end',{s:8.5});});return s;}
F.lf_posicion=()=>{const y0=20,px=13; const Y=m=>y0+m*px;
  const A=SUELO(60,y0,120,Y(18)-y0)+hueco(102,138,Y(4),Y(15))+L(102,Y(15),138,Y(15),' stroke="'+GR+'"')+
    R(96,y0-8,6,Y(4)-y0+8,' fill="currentColor" stroke="none"')+R(138,y0-8,6,Y(4)-y0+8,' fill="currentColor" stroke="none"')+
    R(117,y0-12,6,Y(9)-y0+12,' fill="'+GR+'" stroke="none"')+R(125,y0-12,6,Y(9)-y0+12,' fill="'+GR+'" stroke="none"')+
    PACKER(103,Y(9),34,px)+AGUA(103,Y(10),34,Y(15)-Y(10))+radial(102,138,Y(10.5),Y(14.6),4)+escala(56,y0,px,[0,9,10,15]);
  const B=SUELO(240,y0,120,Y(18)-y0)+hueco(282,318,Y(4),Y(18))+
    R(276,y0-8,6,Y(4)-y0+8,' fill="currentColor" stroke="none"')+R(318,y0-8,6,Y(4)-y0+8,' fill="currentColor" stroke="none"')+
    R(297,y0-12,6,Y(9)-y0+12,' fill="'+GR+'" stroke="none"')+R(305,y0-12,6,Y(9)-y0+12,' fill="'+GR+'" stroke="none"')+
    PACKER(283,Y(9),34,px)+R(297,Y(10),14,Y(15)-Y(10),' stroke="'+GR+'"'+DSH)+AGUA(283,Y(10),34,Y(15)-Y(10))+PACKER(283,Y(15),34,px)+
    radial(282,318,Y(10.5),Y(14.6),4)+escala(236,y0,px,[0,9,10,15,16]);
  return S(370,290,A+B+T(120,Y(18)+16,'Packer simple','middle',{b:1})+T(120,Y(18)+28,'solo si el pozo paró en 15 m','middle',{s:8.5})+
    T(300,Y(18)+16,'Doble packer con quena','middle',{b:1})+T(300,Y(18)+28,'si el pozo sigue más abajo','middle',{s:8.5}));};

/* 11. Fuga por el anular */
F.lf_fuga=()=>S(345,250,
  SUELO(10,50,325,200)+hueco(122,178,130,235)+
  R(106,30,7,100,' fill="currentColor" stroke="none"')+R(187,30,7,100,' fill="currentColor" stroke="none"')+
  R(138,18,4,130,' fill="'+GR+'" stroke="none"')+R(158,18,4,130,' fill="'+GR+'" stroke="none"')+
  AGUA(142,40,16,108)+PACKER(130,148,48,22)+AGUA(123,170,54,65)+AGUA(113,40,25,130)+
  L(150,50,150,190,WAR)+
  L(126,200,126,20,' stroke="#B3261E" stroke-width="2" marker-end="url(#lfA)"')+
  T(150,12,'el agua sube por el anular','middle',{c:'#B3261E',b:1})+
  L(240,158,180,158,ARW)+T(243,155,'Packer o zapata')+T(243,166,'que no sella',null,{s:8.5})+
  L(240,95,132,95,ARW)+T(243,92,'Anular con agua')+T(243,103,'(debía estar seco)',null,{s:8.5})+
  T(243,200,'Resultado: la K sale')+T(243,211,'más alta de lo real.',null,{s:8.5})+T(243,222,'El ensayo no vale.',null,{b:1,s:8.5})
);

/* 12. Cómo decidir */
function caja(x,y,w,h,t,o){const ls=t.split('|');let s=R(x,y,w,h,' rx="7"'+(o||''));ls.forEach((l,i)=>{s+=T(x+w/2,y+h/2+4+(i-(ls.length-1)/2)*11,l,'middle',{s:9});});return s;}
const VER=' fill="#4CAF50" fill-opacity=".14"', NAR=' fill="'+NA+'" fill-opacity=".14"', AZU=' fill="'+AG+'" fill-opacity=".14"';
F.lf_decision=()=>S(360,315,
  caja(95,8,170,34,'¿Qué hay en el tramo?')+
  L(140,42,70,66,ARW)+L(220,42,290,66,ARW)+
  caja(10,66,130,36,'Suelo o roca muy|fracturada / alterada',VER)+caja(220,66,130,36,'Roca competente|(se puede sentar packer)',NAR)+
  T(285,118,'→ Lugeon','middle',{b:1})+
  L(75,102,75,124,ARW)+
  caja(10,124,170,36,'Llena el tubo y observa|el nivel 10 a 15 min')+
  L(95,160,95,176,ARW)+
  caja(10,176,170,30,'¿Baja el nivel?')+
  L(30,206,30,232,ARW)+L(95,206,95,232,ARW)+L(160,206,230,232,ARW)+
  caja(4,232,64,46,'Cae tan|rápido que no|se puede leer',AZU)+caja(72,232,64,46,'Baja de|forma|medible',AZU)+caja(184,232,170,46,'No baja (o K ≤ 10⁻⁵ cm/s)|→ pasar a Lugeon|si hay roca para el packer',NAR)+
  T(36,296,'Carga constante','middle',{b:1,s:8.5})+T(36,307,'(CHT)','middle',{b:1,s:8.5})+
  T(104,296,'Carga variable','middle',{b:1,s:8.5})+T(104,307,'(FHT)','middle',{b:1,s:8.5})
);

/* 13. Carga máxima de 10 m */
F.lf_diez=()=>S(360,300,
  SUELO(10,40,340,250)+hueco(135,165,200,270)+
  R(127,20,7,180,' fill="currentColor" stroke="none"')+R(166,20,7,180,' fill="currentColor" stroke="none"')+
  AGUA(134,112,32,88)+AGUA(135,200,30,70)+NIVEL(120,185,112)+radial(135,165,206,266,4)+
  L(105,235,196,235,' stroke-width=".8"'+DSH)+T(200,238,'centro del tramo',null,{s:8.5})+
  COTA(108,112,108,235,'10 m',103,178,'end')+T(103,189,'máximo','end',{s:8.5})+
  COTA(108,20,108,112,'Z',103,70,'end')+L(108,20,127,20,' stroke-width=".8"'+DSH)+
  L(225,60,172,60,ARW)+T(228,57,'Tubo vacío: no se')+T(228,68,'llena hasta el tope',null,{s:8.5})+
  L(225,118,172,118,ARW)+T(228,121,'Nivel de inicio',null,{c:AG,b:1})+
  T(200,280,'Pozo seco: carga desde el centro',null,{s:8.5})
);
/* 14. Recuperación */
F.lf_recup=()=>{const H=t=>110*Math.exp(-t/28);let d='M225 175';for(let t=0;t<=100;t+=5)d+=(t?' L':' M')+(225+t*1.15).toFixed(1)+' '+(65+H(t)).toFixed(1);
  return S(360,240,SUELO(10,40,160,190)+hueco(77,103,160,222)+
  R(69,22,7,138,' fill="currentColor" stroke="none"')+R(104,22,7,138,' fill="currentColor" stroke="none"')+
  AGUA(76,135,28,25)+AGUA(77,160,26,62)+NIVEL(12,168,65)+T(14,60,'Nivel estático',null,{c:AG,s:8.5})+
  L(90,130,90,80,WAR)+
  L(62,205,75,205,WAR)+L(62,185,75,185,WAR)+L(118,205,105,205,WAR)+L(118,185,105,185,WAR)+
  COTA(125,65,125,135,'H',131,103)+L(104,135,125,135,' stroke-width=".8"'+DSH)+
  L(225,190,225,40,ARW)+L(225,190,350,190,ARW)+T(350,204,'tiempo','end',{s:8.5})+T(221,34,'nivel',null,{s:8.5})+
  L(225,65,345,65,' stroke="'+AG+'"'+DSH)+T(345,60,'nivel estático','end',{s:8.5,c:AG})+'<path d="'+d+'" stroke="'+AG+'" stroke-width="1.8"/>'+
  T(262,150,'sube rápido y',null,{s:8.5})+T(262,161,'luego más lento',null,{s:8.5}));};

if(typeof window!=='undefined'){window.FIG=Object.assign(window.FIG||{},F);}
})();

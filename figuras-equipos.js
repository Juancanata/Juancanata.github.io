/* ---------- Figuras del manual de equipos (dibujos propios, rótulos ES arriba / EN abajo) ---------- */
(function(){
const AG='#2F7DC2',NA='#ED6631',GR='#8C8C8C',AM='#F2B632',RO='#C62828';
const S=(w,h,b)=>'<svg viewBox="0 0 '+w+' '+h+'" width="100%" style="display:block;margin:6px 0;color:var(--fg)" fill="none" stroke="currentColor" stroke-width="1" stroke-linejoin="round" stroke-linecap="round" font-family="Roboto,Arial,sans-serif" font-size="9"><defs>'+
 '<linearGradient id="eqS"><stop offset="0" stop-color="#6d747b"/><stop offset=".28" stop-color="#e9edf0"/><stop offset=".55" stop-color="#b3bac0"/><stop offset="1" stop-color="#575d63"/></linearGradient>'+
 '<linearGradient id="eqH" x2="0" y2="1"><stop offset="0" stop-color="#6d747b"/><stop offset=".28" stop-color="#e9edf0"/><stop offset=".55" stop-color="#b3bac0"/><stop offset="1" stop-color="#575d63"/></linearGradient>'+
 '<linearGradient id="eqO"><stop offset="0" stop-color="#a93f14"/><stop offset=".3" stop-color="#ff9a6b"/><stop offset=".6" stop-color="#ED6631"/><stop offset="1" stop-color="#983510"/></linearGradient>'+
 '<linearGradient id="eqD"><stop offset="0" stop-color="#17191b"/><stop offset=".3" stop-color="#6a7076"/><stop offset=".6" stop-color="#3a3f44"/><stop offset="1" stop-color="#121314"/></linearGradient>'+
 '<linearGradient id="eqR"><stop offset="0" stop-color="#6b5b4a"/><stop offset=".3" stop-color="#d8c7b0"/><stop offset=".6" stop-color="#b29d82"/><stop offset="1" stop-color="#67573f"/></linearGradient>'+
 '<pattern id="eqG" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#8b7f6a"/><circle cx="1.3" cy="1.3" r=".8" fill="#fff"/><circle cx="3.8" cy="3.6" r=".7" fill="#ffe9a8"/></pattern>'+
 '<pattern id="eqT" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line y2="8" stroke="'+GR+'" stroke-width=".8"/></pattern>'+
 '<pattern id="eqM" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0H6M0 0V6" stroke="#b98500" stroke-width="1"/></pattern>'+
 '<marker id="eqW" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="'+AG+'" stroke="none"/></marker>'+
 '<marker id="eqA" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="currentColor" stroke="none"/></marker></defs>'+b+'</svg>';
const T=(x,y,t,a,o)=>'<text x="'+x+'" y="'+y+'" fill="'+((o&&o.c)||'currentColor')+'" stroke="none"'+(a?' text-anchor="'+a+'"':'')+(o&&o.s?' font-size="'+o.s+'"':'')+(o&&o.b?' font-weight="700"':'')+(o&&o.i?' font-style="italic"':'')+'>'+t+'</text>';
const L=(a,b,c,d,o)=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'"'+(o||'')+'/>';
const R=(x,y,w,h,f,o)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+(f||'none')+'"'+(o||'')+'/>';
const C=(x,y,r,f,o)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(f||'none')+'"'+(o||'')+'/>';
const D=(d,f,o)=>'<path d="'+d+'" fill="'+(f||'none')+'"'+(o||'')+'/>';
const st='url(#eqS)',sh='url(#eqH)',or='url(#eqO)',dk='url(#eqD)',rk='url(#eqR)',gm='url(#eqG)';
const W=' stroke="'+AG+'" stroke-width="1.8" marker-end="url(#eqW)"',DS=' stroke-dasharray="4 3"',N=' stroke="none"';
// rótulo: español en negrita arriba, inglés en cursiva abajo, línea hasta la pieza
const B=(x,y,es,en,a,px,py)=>{const s=a==='end'?1:a==='middle'?0:-1;
  const lx=x+s*3,ly=a==='middle'?(py>y?y+13:y-10):y+1;
  return (px==null?'':L(lx,ly,px,py,' stroke-width=".8"')+C(px,py,1.9,NA,' stroke="#fff" stroke-width=".6"'))+T(x,y,es,a==='start'?null:a,{b:1})+T(x,y+9.5,en,a==='start'?null:a,{i:1,s:8.2,c:GR});};
const E=(y,es,en,px,py)=>B(100,y,es,en,'end',px,py), I=(y,es,en,px,py)=>B(260,y,es,en,'start',px,py);
const M=(x,y,es,en,px,py)=>B(x,y,es,en,'middle',px,py);
const F={};

/* ===== MÁQUINA ===== */
F.eq_frontal=()=>S(360,350,'<image href="img/maq_frontal.webp" x="99" y="8" width="162" height="330"/>'+
 E(60,'Mástil','Mast',170,72)+E(140,'Mangueras hidráulicas','Hydraulic hoses',163,148)+E(200,'Panel de control','Control panel',122,222)+E(245,'Parada de emergencia','Emergency stop',140,231)+E(312,'Gata hidráulica','Levelling jack',114,316)+
 I(22,'Polea corona','Crown sheave',181,24)+I(105,'Cable del winche','Hoist cable',181,112)+I(150,'Cabezal de rotación','Rotation head',188,165)+I(180,'Barra de perforación','Drill rod',182,194)+I(207,'Cilindro del mástil','Mast cylinder',210,208)+I(236,'Guarda de rotación','Rotation guard',196,240)+I(276,'Mordaza','Foot clamp',192,277)+I(326,'Boca del casing','Casing collar',187,331));
F.eq_lateral=()=>S(360,232,'<image href="img/maq_camion.webp" x="17" y="52" width="326" height="127"/>'+
 M(110,16,'Motor y bomba hidráulica','Engine and hydraulic pump',166,104)+M(225,16,'Winche principal','Main winch',224,110)+M(315,16,'Panel de control','Control panel',296,100)+
 M(50,206,'Camión','Carrier truck',60,150)+M(130,206,'Tanque','Fuel tank',139,150)+M(205,206,'Caja de herramientas','Tool box',180,146)+M(300,206,'Gata hidráulica','Levelling jack',268,165));
const mast=(x,y,h)=>R(x,y,9,h,or)+D('M'+x+' '+(y+h)+(()=>{let s='';for(let k=0;k<h/10;k++)s+='L'+(x+(k%2?0:9))+' '+(y+h-(k+1)*10);return s;})(),'none',' stroke="#7a2c0c" stroke-width=".7"')+R(x-5,y+h*.45,19,13,or)+R(x+3,y+h*.45+13,3,h*.55+4,st,' stroke-width=".4"')+C(x+4.5,y-2,4,'#444');
F.eq_tipos=()=>S(360,300,
 // camión
 R(20,100,34,28,'#eceff1')+D('M54 128V96H40L26 100','none')+R(28,104,12,10,'#9cc3dd')+R(54,118,84,10,dk)+R(64,96,36,22,AM,' fill-opacity=".85"')+C(38,132,9,'#333')+C(110,132,9,'#333')+C(38,132,3.5,'#ccc')+C(110,132,3.5,'#ccc')+mast(128,20,112)+R(146,124,3,18,st)+L(10,142,165,142)+
 T(82,158,'Sobre camión','middle',{b:1})+T(82,168,'Truck-mounted','middle',{i:1,s:8.2,c:GR})+
 // orugas
 R(205,122,92,18,'#2b2e31',' rx="9"')+[216,232,248,264,280].map(x=>C(x,131,5.5,'#777')).join('')+R(212,104,78,16,dk)+R(216,82,38,22,AM,' fill-opacity=".85"')+mast(298,20,112)+L(195,142,345,142)+
 T(265,158,'Sobre orugas','middle',{b:1})+T(265,168,'Crawler-mounted','middle',{i:1,s:8.2,c:GR})+
 // skid
 R(18,262,120,6,dk)+D('M18 262l-6 -5M138 262l6 -5')+R(26,240,30,22,AM,' fill-opacity=".85"')+R(62,246,22,16,'#4e6a80')+C(98,253,8,or)+mast(118,176,78)+L(8,269,165,269)+D('M40 240L62 196L84 246','none',' stroke-width=".7"'+DS)+C(62,194,2.5)+
 T(82,284,'Modular / helitransportable','middle',{b:1})+T(82,294,'Skid / heli-portable','middle',{i:1,s:8.2,c:GR})+
 // interior mina
 D('M195 269V210Q195 182 265 182Q345 182 345 210V269Z','url(#eqT)')+D('M205 269V214Q205 192 265 192Q335 192 335 214V269Z','var(--card,#fff)')+R(222,258,40,8,dk)+R(226,240,24,18,AM,' fill-opacity=".85"')+'<g transform="rotate(-62 296 238)">'+R(266,233,58,8,sh)+R(284,229,16,16,or)+'</g>'+L(296,268,296,242,' stroke-width="3"')+
 T(268,284,'Interior mina','middle',{b:1})+T(268,294,'Underground','middle',{i:1,s:8.2,c:GR}));
F.eq_capacidad=()=>{const d=[['Boart LF70 *',895],['Boart LF90D',1064],['Sandvik DE710',1126],['Epiroc CS14',1200],['Epiroc C140',1211],['Boart LF160 *',1800],['Epiroc CT20',2450],['Boart LF300 *',3000]];
 let s='';d.forEach((r,i)=>{const y=34+i*22,w=r[1]/3000*205;s+=T(98,y+11,r[0],'end',{b:1})+R(104,y,w,15,NA,N+' fill-opacity=".85" rx="2"')+T(104+w+5,y+11,r[1].toLocaleString('es-PE').replace(/\./g,' ').replace(/,/g,' ')+' m',null,{s:8.5});});
 return S(360,232,T(8,12,'Profundidad máxima de guía en diámetro N (NQ)',null,{b:1})+T(8,22,'Guideline maximum depth in N size (NQ)',null,{i:1,s:8.2,c:GR})+s+T(8,224,'* Con barras NRQ de pared aligerada · With lightweight-wall NRQ rods',null,{s:8,c:GR}));};
F.eq_cabezal=()=>S(360,262,
 R(174,14,12,24,st)+R(166,38,28,12,dk)+R(150,50,60,26,or)+R(122,56,28,16,dk)+R(210,56,28,16,dk)+
 D('M140 76H220V120H140Z',or)+R(170,76,20,120,'#22262a')+R(173,38,14,214,st)+
 D('M140 120H220V176L206 188H154L140 176Z','#c9ced2')+D('M152 128h18v44l-10 8h-8zM208 128h-18v44l10 8h8z','#59626a')+[134,142,150,158,166].map(y=>L(166,y,171,y,' stroke-width="1.6"')+L(189,y,194,y,' stroke-width="1.6"')).join('')+
 D('M120 214q60 14 120 0','none',' marker-end="url(#eqA)"')+L(180,20,180,34,W)+
 E(22,'Entrada de agua','Water inlet',176,24)+E(62,'Motor hidráulico','Hydraulic motor',132,64)+E(100,'Caja de engranajes','Gearbox',148,100)+E(160,'Mordazas del mandril','Chuck jaws',158,152)+E(222,'Giro (RPM)','Rotation (RPM)',122,215)+
 I(44,'Tornamesa (swivel)','Water swivel',192,44)+I(100,'Eje hueco','Hollow spindle',188,98)+I(142,'Mandril hidráulico','Hydraulic chuck',217,142)+I(232,'Barra de perforación','Drill rod',185,234));
F.eq_mordaza=()=>S(360,170,
 R(173,8,16,150,st)+R(96,62,60,40,or,' rx="4"')+R(206,62,60,40,or,' rx="4"')+R(156,70,16,24,'#59626a')+R(190,70,16,24,'#59626a')+[74,80,86,92].map(y=>L(169,y,173,y,' stroke-width="1.8"')+L(189,y,193,y,' stroke-width="1.8"')).join('')+R(84,102,194,12,dk)+
 L(112,48,142,48,' stroke-width="1.6" marker-end="url(#eqA)"')+L(250,48,220,48,' stroke-width="1.6" marker-end="url(#eqA)"')+
 M(60,22,'Cilindro de cierre','Clamp cylinder',116,70)+M(300,22,'Barra de perforación','Drill rod',186,34)+M(66,140,'Base de la mordaza','Clamp base',110,109)+M(300,140,'Mordaza (inserto)','Clamp jaw (insert)',199,88));
F.eq_winches=()=>S(360,215,
 // principal
 R(40,70,90,46,or)+R(32,58,8,70,dk)+R(130,58,8,70,dk)+[50,60,70,80,90,100,110,120].map(x=>L(x,70,x,116,' stroke="#5b2008" stroke-width="2.4"')).join('')+R(138,80,20,24,dk)+D('M85 70V22','none',' stroke-width="2.4"')+R(24,128,124,8,dk)+
 T(85,184,'Winche principal','middle',{b:1})+T(85,194,'Main winch','middle',{i:1,s:8.2,c:GR})+
 // wireline
 R(236,66,56,54,'#9aa1a7')+R(228,48,8,90,dk)+R(292,48,8,90,dk)+[...Array(13)].map((_,i)=>L(239+i*4.2,66,239+i*4.2,120,' stroke="#4a4f54" stroke-width="1"')).join('')+R(300,82,18,22,or)+D('M264 66V22','none',' stroke-width="1.1"')+R(220,138,92,8,dk)+R(248,40,32,8,AM)+
 T(266,184,'Winche wireline','middle',{b:1})+T(266,194,'Wireline winch','middle',{i:1,s:8.2,c:GR})+
 B(14,20,'Cable grueso','Hoist rope','start')+L(66,24,84,30,' stroke-width=".8"')+C(85,31,1.9,NA)+B(184,20,'Cable delgado','Wireline cable','start')+L(246,24,263,30,' stroke-width=".8"')+C(264,31,1.9,NA)+
 B(150,60,'Motor y freno','Motor and brake','start',150,90)+B(300,34,'Guiador','Level wind','start',279,44)+B(180,160,'Tambor','Drum','middle',250,110));
F.eq_bomba=()=>S(360,205,
 R(26,60,66,64,or,' rx="4"')+C(59,92,20,dk)+R(92,72,76,42,'#c9ced2')+[80,92,104].map(y=>R(120,y-4,60,7,sh)).join('')+R(180,56,62,74,st)+[196,211,226].map(x=>C(x,56,7,dk)+C(x,130,7,dk)).join('')+
 D('M211 137V160H300','none',' stroke="#3f464c" stroke-width="7"')+D('M242 74H318','none',' stroke="#3f464c" stroke-width="6"')+R(254,48,12,22,or)+D('M260 48V38H276','none',' stroke-width="3"')+C(300,54,13,'#fff')+L(300,54,307,47,' stroke="'+RO+'" stroke-width="1.6"')+L(300,67,300,72)+R(20,130,226,7,dk)+
 L(310,160,290,160,W)+L(300,82,322,82,W)+
 M(52,30,'Motor','Motor',56,64)+M(136,30,'Pistones (3)','Pistons (3)',140,78)+M(205,30,'Válvulas','Valves',211,54)+M(262,18,'Válvula de alivio','Relief valve',260,52)+M(326,18,'Manómetro','Pressure gauge',304,45)+
 M(70,166,'Cárter','Crankcase',62,112)+M(160,186,'Lado de fluido','Fluid end',206,118)+M(316,180,'Succión','Suction',300,162)+M(330,108,'Descarga','Discharge',306,77));

/* ===== SARTA ===== */
F.eq_barra=()=>S(360,250,
 R(158,10,44,74,st)+D('M158 92H165L171 150H189L195 92H202V236H158Z',st)+D('M168 84H192L187 142H173Z','#d8dde1')+[94,102,110,118,126,134].map((y,i)=>L(169+i*.7,y,191-i*.7,y-3,' stroke="#444" stroke-width="1.3"')).join('')+
 L(150,88,167,88,' stroke="'+RO+'" stroke-width="1.8"')+L(193,88,210,88,' stroke="'+RO+'" stroke-width="1.8"')+L(158,226,202,226,' marker-start="url(#eqA)" marker-end="url(#eqA)" stroke="#111"')+
 E(40,'Barra superior','Upper rod',164,42)+E(80,'Hombro','Shoulder',161,81)+E(124,'Caja (rosca hembra)','Box (female thread)',163,122)+E(190,'Barra inferior','Lower rod',164,192)+
 I(66,'Luz a revisar','Stand-off gap',206,88)+I(116,'Espiga (rosca macho)','Pin (male thread)',182,116)+I(226,'Diámetro exterior','Outside diameter',200,226));
F.eq_medidas=()=>{const k=1.05,cx=[42,122,222],n=['NQ','HQ','PQ'],h=[75.7,96.1,122.6],o=[69.9,89,117.5],i=[60.3,77.8,103.2],c=[47.6,63.5,85];let s='';
 cx.forEach((x,j)=>{const X=[46,143,267][j],y=92;s+=C(X,y,h[j]*k/2*0.98+3,'url(#eqT)',N)+C(X,y,h[j]*k/2,'#cfe3f3')+C(X,y,o[j]*k/2,'#8d949a')+C(X,y,i[j]*k/2,'#cfe3f3')+C(X,y,c[j]*k/2,rk)+T(X,y+4,n[j],'middle',{b:1,s:12,c:'#2b2117'})+T(X,176,'Pozo '+h[j]+' mm','middle',{b:1,s:8.5})+T(X,186,'Hole','middle',{i:1,s:8,c:GR})+T(X,200,'Testigo '+c[j]+' mm','middle',{b:1,s:8.5})+T(X,210,'Core','middle',{i:1,s:8,c:GR});});
 return S(360,220,s+M(100,12,'Barra','Rod',114,60)+M(200,12,'Testigo','Core',160,80)+M(325,12,'Espacio anular','Annulus',327,83));};
F.eq_casing=()=>S(360,280,
 R(10,44,340,226,'url(#eqT)',N)+L(10,44,350,44)+
 R(130,44,100,226,'var(--card,#fff)',N)+
 R(130,30,9,74,dk)+R(221,30,9,74,dk)+R(146,22,8,150,'#8d949a')+R(206,22,8,150,'#8d949a')+R(163,12,6,222,st)+R(191,12,6,222,st)+R(160,234,40,12,gm)+
 D('M128 104h13v8h-13zM219 104h13v8h-13z',gm)+D('M144 172h12v8h-12zM204 172h12v8h-12z',gm)+
 L(180,20,180,226,W)+L(158,228,158,60,W)+L(202,228,202,60,W)+
 E(66,'Casing PWT','PWT casing',134,70)+E(112,'Zapata del casing','Casing shoe',134,108)+E(150,'Casing HWT','HWT casing',150,148)+E(210,'Barra HQ','HQ rod',166,206)+E(244,'Corona','Core bit',166,240)+
 I(24,'Agua de perforación','Drilling water',181,30)+I(80,'Retorno','Water return',202,86)+I(220,'Pared del pozo','Borehole wall',230,215)+L(130,112,130,172,DS)+L(230,112,230,172,DS));
F.eq_swivel=()=>S(360,220,
 // swivel
 D('M70 14q14 -10 28 0v14h-28z','none',' stroke-width="4"')+R(66,28,36,22,or)+R(58,50,52,34,st)+D('M58 66H20','none',' stroke="#3f464c" stroke-width="8"')+R(68,84,32,20,dk)+D('M72 104H96L92 134H76Z','#d8dde1')+[110,117,124,131].map(y=>L(75,y,93,y-2,' stroke="#444"')).join('')+L(24,66,46,66,W)+
 T(84,166,'Tornamesa de agua','middle',{b:1})+T(84,176,'Water swivel','middle',{i:1,s:8.2,c:GR})+
 // hoisting plug
 D('M262 10q16 -12 32 0v18h-32z','none',' stroke-width="5"')+R(258,28,40,18,dk)+R(262,46,32,34,or)+D('M264 80H292L287 116H269Z','#d8dde1')+[87,94,101,108].map(y=>L(267,y,289,y-2,' stroke="#444"')).join('')+R(252,120,52,30,st,' fill-opacity=".9"')+
 T(278,166,'Elevador','middle',{b:1})+T(278,176,'Hoisting plug','middle',{i:1,s:8.2,c:GR})+
 B(122,46,'Rodamiento','Bearing','start',107,60)+B(24,94,'Entrada','Inlet','middle',28,70)+B(122,122,'Rosca a la barra','Rod thread','start',95,118)+B(246,76,'Cuerpo giratorio','Swivel body','end',263,66)+M(180,198,'El swivel deja pasar el agua mientras la barra gira. El elevador sirve para izar.','The swivel lets water in while the rod turns. The plug is for hoisting.'));
F.eq_llaves=()=>S(360,170,
 D('M30 70a26 26 0 1 1 34 26','none',' stroke="#6d747b" stroke-width="8"')+D('M58 94L126 112','none',' stroke="#ED6631" stroke-width="8"')+C(40,72,16,'none',DS)+
 D('M190 60h26v10h-16v16h16v10h-26z','#8d949a')+R(214,68,120,18,or,' rx="5"')+R(218,72,14,10,dk)+
 M(74,136,'Llave circular','Full-grip rod wrench',60,96)+M(270,136,'Llave Stillson','Pipe wrench (Stillson)',270,80)+M(46,24,'Barra','Rod',42,58));

/* ===== FONDO DE POZO ===== */
F.eq_barril=()=>{const x=121,X=210;return S(360,560,
 T(134,12,'TUBO INTERIOR','middle',{b:1,s:8.5})+T(134,21,'Inner tube assembly','middle',{i:1,s:7.8,c:GR})+T(230,12,'TUBO EXTERIOR','middle',{b:1,s:8.5})+T(230,21,'Outer tube assembly','middle',{i:1,s:7.8,c:GR})+
 // interior
 D('M134 28l7 12h-4v10h-6v-10h-4z',st)+R(125,50,18,62,'#aab1b7')+D('M125 66l-9 6v18l9 4zM143 66l9 6v18l-9 4z',or)+D('M119 118h30v10h-30z',AM)+R(127,112,14,6,st)+R(126,128,16,16,st)+R(121,144,26,7,'#1f2225')+R(121,153,26,7,'#1f2225')+R(129,160,10,20,st)+R(122,180,24,14,'#d8dde1')+[126,132,138,143].map(a=>C(a,187,2.3,'#666')).join('')+R(123,194,22,18,dk)+C(147,203,2.6,AM)+
 R(x,212,26,238,st,' fill-opacity=".55"')+R(125,300,18,148,rk)+L(125,340,143,334,' stroke="#5a4833"')+L(125,392,143,398,' stroke="#5a4833"')+
 R(119,450,30,44,st)+R(124,456,20,4,'#333')+D('M124 466H144L141 486H127Z',AM)+D('M131 466l-1 20M137 466l1 20')+
 // exterior
 R(X,54,40,34,dk)+D('M218 54v10h6v-10M236 54v10h6v-10','var(--card,#fff)')+R(X,88,40,42,'#9aa1a7')+R(X+3,120,34,6,AM)+R(X,130,40,314,st)+R(X+4,408,32,7,'#c77b30')+R(X-2,444,44,40,'#9aa1a7')+[214,224,234,244].map(a=>R(a-3,450,5,28,gm)).join('')+R(X,484,40,18,'#8d949a')+D('M210 502h40v18h-6v-6h-5v6h-7v-6h-5v6h-7v-6h-5v6h-5z',gm)+
 E(40,'Punta de lanza','Spearhead',131,42)+E(78,'Trabas (latches)','Latches',118,80)+E(118,'Hombro de asiento','Landing shoulder',122,123)+E(148,'Gomas de válvula','Shut-off valves',122,150)+E(180,'Rodamiento','Bearing',124,187)+E(210,'Tapa del tubo interior','Inner tube cap',125,206)+E(250,'Tubo interior','Inner tube',123,252)+E(350,'Testigo','Core',128,352)+E(434,'Anillo de tope','Stop ring',126,458)+E(466,'Resorte','Core lifter',127,474)+E(500,'Portarresorte','Core lifter case',122,490)+
 I(66,'Acople de traba','Locking coupling',246,70)+I(98,'Acople adaptador','Adapter coupling',246,102)+I(128,'Anillo de asiento','Landing ring',244,123)+I(250,'Tubo exterior','Outer tube',246,252)+I(404,'Estabilizador','Inner tube stabilizer',243,411)+I(456,'Rimador','Reaming shell',248,464)+I(504,'Corona diamantada','Diamond core bit',246,508)+
 M(180,538,'El tubo interior viaja dentro del exterior y se apoya en el anillo de asiento.','The inner tube runs inside the outer tube and sits on the landing ring.'));};
F.eq_corona=()=>{let v='';[-58,-34,-10,14,38].forEach((d,i)=>{v+=D('M'+(180+d)+' 150h9v42q-4 5 -9 3z','#23282c',N);});
 return S(360,240,R(122,28,116,70,st)+[36,44,52,60,68,76].map(y=>L(122,y,238,y-3,' stroke="#555" stroke-width="1.1"')).join('')+D('M116 98H244V150H116Z','#b9a27c')+D('M114 150H246V186Q180 214 114 186Z',gm)+v+D('M114 186Q180 214 246 186Q180 170 114 186Z','#5b5140',' fill-opacity=".55"')+D('M146 188Q180 199 214 188Q180 180 146 188Z','#15181a')+L(150,40,150,58,W)+
 E(52,'Rosca','Thread',126,56)+E(118,'Cuerpo de acero','Steel blank',120,122)+E(166,'Matriz con diamante','Diamond matrix',122,166)+E(206,'Diámetro interior','Inside gauge',152,190)+
 I(122,'Diámetro exterior','Outside gauge',244,140)+I(166,'Canal de agua','Waterway',226,172)+I(206,'Cara de corte','Cutting face',228,194));};
F.eq_desgaste=()=>{const b=(x,y,d,es,en,ex)=>D(d,gm,' transform="translate('+x+' '+y+')"')+R(x-26,y-30,52,18,'#8d949a')+(ex||'')+T(x,y+38,es,'middle',{b:1,s:8.5})+T(x,y+47,en,'middle',{i:1,s:7.8,c:GR});
 return S(360,210,
 b(60,46,'M-26 -12H-10V20H-26ZM10 -12H26V20H10Z','Normal','Normal wear')+
 b(180,46,'M-26 -12H-10V20H-18Q-24 12 -26 -12ZM10 -12H26Q24 12 18 20H10Z','Pierde diámetro exterior','OD gauge loss')+
 b(300,46,'M-26 -12H-10Q-12 10 -18 20H-26ZM10 -12H26V20H18Q12 10 10 -12Z','Pierde diámetro interior','ID gauge loss')+
 b(60,146,'M-26 -12H-10V20H-26ZM10 -12H26V20H10Z','Pulida (vidriada)','Polished / glazed',D('M34 163h16v3h-16zM70 163h16v3h-16z','#fff',' stroke="#fff"')+R(34,134,16,32,'#e8e2d2',' fill-opacity=".75"')+R(70,134,16,32,'#e8e2d2',' fill-opacity=".75"'))+
 b(180,146,'M-26 -12H-10V20H-26ZM10 -12H26V20H10Z','Quemada','Burnt',R(154,146,16,20,'#1b1512',' fill-opacity=".85"')+R(190,146,16,20,'#1b1512',' fill-opacity=".85"'))+
 b(300,146,'M-26 -12H-10V20H-26ZM10 -12H26V20H10Z','Rajada','Cracked',D('M276 136l6 8l-4 8l6 14M318 134l-4 12l6 8l-3 12','none',' stroke="'+RO+'" stroke-width="1.8"')));};
F.eq_rimador=()=>S(360,175,R(140,10,80,26,st)+[16,23,30].map(y=>L(140,y,220,y-3,' stroke="#555"')).join('')+R(134,36,92,96,'#9aa1a7')+[138,154,170,186,202,218].map(x=>D('M'+x+' 56l8 0l-6 56l-8 0z',gm)).join('')+R(140,132,80,24,st)+
 E(26,'Rosca al tubo exterior','Outer tube thread',144,24)+E(80,'Aletas con diamante','Diamond pads',140,84)+E(146,'Rosca a la corona','Bit thread',144,146)+I(62,'Canal de agua','Waterway',214,66)+I(112,'Diámetro a medir','Gauge diameter',225,112));
F.eq_resorte=()=>S(360,175,
 D('M30 44H86L80 104H36Z',st)+[42,50,58,66,74].map(x=>L(x,46,x+(58-x)*.12,102,' stroke="#444" stroke-width="2"')).join('')+D('M56 44h5v60h-5z','var(--card,#fff)')+T(58,130,'Resorte','middle',{b:1})+T(58,140,'Core lifter','middle',{i:1,s:8.2,c:GR})+
 R(116,34,52,78,'#aab1b7')+D('M122 42H162L154 112H130Z','#5d656c')+T(142,130,'Portarresorte','middle',{b:1})+T(142,140,'Core lifter case','middle',{i:1,s:8.2,c:GR})+
 D('M202 66a22 9 0 1 0 44 0a22 9 0 1 0 -44 0','#8d949a')+D('M209 65a15 5.5 0 1 0 30 0a15 5.5 0 1 0 -30 0','var(--card,#fff)')+T(224,130,'Anillo de tope','middle',{b:1})+T(224,140,'Stop ring','middle',{i:1,s:8.2,c:GR})+
 R(284,40,52,14,'#8d949a')+[286,296,306,316,326].map((x,i)=>D('M'+x+' 54h8Q'+(x+4+(310-x)*.2)+' 84 '+(310+(x-306)*.15)+' 96Z',AM)).join('')+T(310,130,'Canastilla','middle',{b:1})+T(310,140,'Basket retainer','middle',{i:1,s:8.2,c:GR})+
 M(180,160,'El resorte aprieta el testigo cuando la sarta se levanta.','The lifter grips the core when the string is lifted.'));
F.eq_triple=()=>{const q=(X,tri)=>C(X,86,62,'#9aa1a7')+C(X,86,54,'#cfe3f3')+C(X,86,47,'#c2c8cd')+C(X,86,42,tri?'#e8edf0':'#cfe3f3')+(tri?C(X,86,40,AM)+C(X,86,36,'#fff')+L(X-41,86,X-35,86,' stroke-width="2.4"')+L(X+35,86,X+41,86,' stroke-width="2.4"'):'')+C(X,86,tri?34:37,rk);
 return S(360,215,q(74,false)+q(286,true)+T(74,166,'Doble tubo','middle',{b:1})+T(74,176,'Double tube','middle',{i:1,s:8.2,c:GR})+T(286,166,'Triple tubo','middle',{b:1})+T(286,176,'Triple tube','middle',{i:1,s:8.2,c:GR})+
 M(180,16,'Tubo exterior','Outer tube',129,64)+B(180,62,'Tubo interior','Inner tube','middle')+L(212,60,242,72,' stroke-width=".8"')+C(242,72,1.9,NA)+B(180,92,'Tubo partido','Split tube','middle')+L(212,90,248,90,' stroke-width=".8"')+C(248,90,1.9,NA)+B(180,124,'Testigo','Core','middle')+L(160,120,100,104,' stroke-width=".8"')+C(100,104,1.9,NA)+M(180,200,'El tubo partido se abre en dos: el testigo roto sale sin golpearlo.','The split tube opens in half: broken core comes out undisturbed.'));};
F.eq_overshot=()=>S(360,300,D('M180 6V34','none',' stroke-width="1.8"')+R(173,34,14,20,dk)+C(180,62,8,st)+R(174,70,12,54,st)+R(170,124,20,14,dk)+R(166,138,28,60,'#aab1b7')+D('M170 198l-5 24l7 14l4 -6l-2 -10l2 -22zM190 198l5 24l-7 14l-4 -6l2 -10l-2 -22z',or)+D('M180 226l7 13h-4v12h-6v-12h-4z',st)+R(168,252,24,40,'#8d949a')+
 E(16,'Cable wireline','Wireline cable',179,18)+E(58,'Giratorio','Cable swivel',174,62)+E(100,'Martillo (jar)','Jar',176,98)+E(168,'Cuerpo','Body',168,166)+I(210,'Uñas de pesca','Lifting dogs',193,214)+I(242,'Punta de lanza','Spearhead',185,238)+I(280,'Cabeza del tubo interior','Head assembly',190,278)+I(130,'Seguro de liberación','Release mechanism',189,131));
F.eq_pesca=()=>S(360,185,R(60,10,32,34,st)+D('M60 44H92L82 128H70Z','#aab1b7')+[54,64,74,84,94,104,114].map((y,i)=>L(62+i*1.3,y,90-i*1.3,y-3,' stroke="#444" stroke-width="1.5"')).join('')+T(76,150,'Macho de pesca','middle',{b:1})+T(76,160,'Recovery tap','middle',{i:1,s:8.2,c:GR})+
 R(168,10,28,56,st)+R(162,66,40,30,'#8d949a')+D('M202 74l12 4v10l-12 4z',or)+D('M162 74l-12 4v10l12 4z',or)+T(182,150,'Cortatubos','middle',{b:1})+T(182,160,'Rod / casing cutter','middle',{i:1,s:8.2,c:GR})+
 R(274,10,30,30,st)+D('M264 40H314V74H264Z','#8d949a')+C(274,88,14,'#59626a')+C(304,88,14,'#59626a')+C(289,96,14,'#6d747b')+[268,278,298,308,284,294].map((x,i)=>C(x,i>3?102:94,2,'#ddd')).join('')+T(289,150,'Tricono','middle',{b:1})+T(289,160,'Tricone bit','middle',{i:1,s:8.2,c:GR})+B(140,122,'Cuchilla','Cutter blade','middle',156,84));

/* ===== AGUA ===== */
F.eq_circuito=()=>S(360,270,R(10,120,340,142,'url(#eqT)',N)+L(10,120,350,120)+
 R(14,84,60,36,'#5b8db3',' rx="6"')+R(108,90,34,30,or)+C(125,105,8,dk)+D('M74 106H108M142 100H168V40H226','none',' stroke="'+AG+'" stroke-width="3"')+L(196,40,222,40,W)+
 R(222,14,16,20,or)+R(214,34,32,14,st)+R(204,120,52,136,'var(--card,#fff)',N)+R(210,106,6,60,dk)+R(244,106,6,60,dk)+R(224,48,12,190,st)+R(220,238,20,10,gm)+L(230,56,230,232,W)+L(217,244,217,176,W)+L(243,244,243,176,W)+
 D('M250 112H278','none',' stroke="'+AG+'" stroke-width="3"')+D('M276 96H346V120H276Z','#8a7a5c')+D('M300 96v16M324 96v16','none',' stroke-width="2"')+D('M340 94Q340 66 180 74Q100 78 122 90','none',' stroke="'+AG+'"'+DS+' marker-end="url(#eqW)"')+
 M(44,66,'Cisterna','Water tank',44,90)+M(110,148,'Bomba de lodos','Mud pump',124,116)+M(140,24,'Manguera de presión','Pressure hose',168,50)+M(286,22,'Tornamesa','Water swivel',244,40)+M(312,142,'Tina de sedimentación','Settling tub',312,114)+B(190,200,'Retorno por el anular','Return in the annulus','end',217,205)+B(266,236,'Corona','Core bit','start',238,243)+B(266,176,'Casing','Casing','start',248,158));
F.eq_marsh=()=>S(360,190,D('M46 24H134L98 92V120H82V92Z','#c9ced2')+D('M52 34H128L112 64H68Z','#b08a4a',' fill-opacity=".8"')+R(68,132,44,36,'#e8edf0')+R(68,150,44,18,'#b08a4a',' fill-opacity=".8"')+L(90,122,90,146,' stroke="#8a6a2c" stroke-width="2"')+
 D('M206 104H338','none',' stroke-width="4"')+R(196,86,30,32,st)+D('M262 104l-10 26h20z',dk)+R(282,96,14,16,or)+R(214,130,100,8,dk)+[240,256,272,288,304,320].map(x=>L(x,100,x,104)).join('')+
 M(160,20,'Malla','Screen',128,28)+B(66,96,'Embudo Marsh','Marsh funnel','end',82,80)+B(120,152,'Jarra graduada','Measuring cup','start',108,158)+M(212,56,'Copa de lodo','Mud cup',210,90)+M(294,56,'Pesa corrediza','Sliding weight',289,98)+M(276,160,'Balanza de lodos','Mud balance',264,134));

/* ===== ENSAYOS ===== */
const pk=(x,y,w,h)=>R(x,y,w,h,or,' rx="7"');
F.eq_packer=()=>S(360,400,R(10,150,340,242,'url(#eqT)',N)+R(144,150,72,240,'var(--card,#fff)',N)+L(144,150,144,384,DS)+L(216,150,216,384,DS)+L(144,384,216,384)+
 R(152,8,9,166,st)+R(199,8,9,166,st)+R(150,174,12,14,gm)+R(198,174,12,14,gm)+
 D('M180 4V22','none',' stroke-width="1.6"')+R(173,20,14,22,dk)+D('M168 8V120','none',' stroke="'+AM+'" stroke-width="2"')+R(175,42,10,226,'#d8dde1')+R(168,60,24,22,'#8d949a')+pk(163,104,34,52)+R(164,162,32,20,dk)+pk(147,196,66,66)+R(176,42,8,226,AG,' fill-opacity=".45" stroke="none"')+R(170,262,20,16,'#8d949a')+[266,272].map(y=>L(170,y,152,y+4,W)+L(190,y,208,y+4,W)).join('')+L(180,48,180,256,W)+R(145,284,70,100,AG,N+' fill-opacity=".18"')+
 E(20,'Línea de inflado (N₂)','Inflation line (N₂)',167,24)+E(62,'Barra HQ','HQ rod',156,64)+E(120,'Packer interior','Core-barrel element',166,126)+E(184,'Corona','Core bit',155,182)+E(230,'Packer en la roca','Open-hole element',150,230)+E(300,'Tramo de ensayo','Test interval',152,318)+
 I(16,'Cable wireline','Wireline cable',181,14)+I(36,'Conexión de pesca','Overshot connection',186,32)+I(74,'Cabeza de inyección','Injection head',191,72)+I(110,'Tubo central','Centre tube',184,94)+I(170,'Adaptador de broca','Bit sub',195,172)+I(270,'Salida de agua','Injection port',188,271)+I(388,'Fondo del pozo','Bottom of hole',214,384));
F.eq_doble=()=>S(360,330,R(10,10,340,312,'url(#eqT)',N)+R(142,10,76,312,'var(--card,#fff)',N)+L(142,10,142,322,DS)+L(218,10,218,322,DS)+R(172,10,16,66,st)+pk(146,72,68,58)+R(172,130,16,86,'#d8dde1')+[138,150,162,174,186,198].map(y=>L(176,y,184,y,' stroke-width="2.6" stroke="#222"')).join('')+pk(146,216,68,58)+R(172,274,16,14,dk)+R(143,130,30,86,AG,N+' fill-opacity=".2"')+R(187,130,30,86,AG,N+' fill-opacity=".2"')+[146,172,198].map(y=>L(172,y,130,y,W)+L(188,y,230,y,W)).join('')+D('M194 10V72M194 130V216','none',' stroke="'+AM+'" stroke-width="2"')+
 E(40,'Tubería de inyección','Injection pipe',174,44)+E(100,'Packer superior','Upper packer',150,102)+E(176,'Tramo de ensayo','Test interval',150,184)+E(244,'Packer inferior','Lower packer',150,246)+
 I(30,'Línea de inflado','Inflation line',195,36)+I(160,'Quena','Perforated pipe',186,163)+I(284,'Tapón de fondo','Bottom plug',186,281));
F.eq_nitrogeno=()=>S(360,270,D('M70 250V82Q70 60 92 56V46H112V56Q134 60 134 82V250Z','#4b5157')+R(66,120,72,6,AM)+R(66,196,72,6,AM)+R(96,34,12,14,st)+C(102,28,8,'#8d949a')+R(108,36,52,9,st)+R(160,28,30,26,or)+C(164,14,12,'#fff')+L(164,14,170,8,' stroke="'+RO+'" stroke-width="1.5"')+C(192,14,12,'#fff')+L(192,14,186,8,' stroke="'+RO+'" stroke-width="1.5"')+D('M175 54v16','none',' stroke-width="4"')+R(167,70,16,6,dk)+D('M190 42H226V130q0 40 40 40h40','none',' stroke="'+AM+'" stroke-width="3"')+R(218,74,16,14,'#8d949a')+R(218,104,16,12,RO)+C(270,142,14,'#fff')+L(270,142,277,135,' stroke="'+RO+'" stroke-width="1.5"')+L(270,156,270,170)+
 B(84,26,'Válvula','Cylinder valve','end',98,28)+B(60,120,'Correa','Safety strap','end',68,123)+B(60,164,'Cilindro','Cylinder','end',76,166)+
 B(280,20,'Presión de salida','Outlet gauge','start',202,14)+B(142,96,'Regulador','Regulator','start',172,50)+B(260,60,'Válvula de corte','Shut-off valve','start',232,80)+B(260,96,'Válvula de alivio','Vent / bleed valve','start',232,110)+B(250,122,'Presión de inflado','Inflation gauge','end',260,136)+B(300,192,'Al packer','To the packer','middle',296,170)+B(150,224,'El manómetro junto al cilindro marca','The gauge next to the cylinder shows','start')+B(150,245,'cuánto gas queda.','how much gas is left.','start'));
F.eq_linea=()=>S(360,220,R(16,84,74,58,'#5b8db3',' rx="5"')+D('M52 84V62H70','none',' stroke-width="3"')+D('M90 116H126','none',' stroke="#3f464c" stroke-width="6"')+C(146,116,20,st)+R(134,104,24,14,'#fff')+T(146,114,'012.345','middle',{s:6.4,c:'#111'})+T(146,126,'m³','middle',{b:1,s:7,c:'#111'})+D('M166 116H206M230 116H262M262 116H300V150','none',' stroke="#3f464c" stroke-width="6"')+D('M206 104l24 24v-24l-24 24z','#8d949a')+L(218,116,218,98,' stroke-width="3"')+L(208,98,228,98,' stroke-width="3"')+R(238,110,14,12,or)+C(276,84,18,'#fff')+[0,45,90,135,180].map(a=>{const r=(a+180)*Math.PI/180;return L(276+14*Math.cos(r),84+14*Math.sin(r),276+17*Math.cos(r),84+17*Math.sin(r));}).join('')+L(276,84,286,74,' stroke="'+RO+'" stroke-width="1.8"')+T(276,96,'psi','middle',{s:6.5,c:'#111'})+L(276,102,276,113,' stroke-width="3"')+R(290,150,20,14,dk)+R(294,164,12,44,st)+L(300,168,300,200,W)+L(20,104,50,104,W)+
 M(52,34,'Alivio de aire','Air relief',62,60)+M(52,162,'Chancha','Surge / damping tank',52,134)+M(146,60,'Caudalímetro','Flow meter',146,96)+M(146,162,'Lectura en m³','Reading in m³',148,126)+M(218,60,'Válvula','Control valve',218,96)+M(224,162,'Válvula check','Check valve',245,120)+M(300,34,'Manómetro (PM)','Pressure gauge',280,67)+B(284,180,'Cabezal','Injection head','end',294,158));
F.eq_sonda=()=>S(360,190,C(92,78,52,'none',' stroke="'+AM+'" stroke-width="9"')+C(92,78,34,'#2f3438')+C(92,78,8,'#8d949a')+D('M52 130L34 160M132 130L150 160M26 160H158','none',' stroke-width="4"')+C(110,58,4,RO)+R(76,92,18,6,'#111')+R(128,58,8,24,dk)+D('M144 78H256V112','none',' stroke="'+AM+'" stroke-width="2.4"')+[160,176,192,208,224,240].map((x,i)=>T(x,72,(12.1+i/10).toFixed(1),'middle',{s:6.4})).join('')+R(250,112,12,38,st,' rx="4"')+D('M253 150l3 8l3 -8z',dk)+R(232,162,48,16,AG,N+' fill-opacity=".35"')+L(232,162,280,162,' stroke="'+AG+'"')+
 M(34,18,'Carrete','Reel',62,38)+M(150,18,'Luz','Light',113,56)+M(48,176,'','')+B(170,112,'Zumbador','Buzzer','start',92,95)+M(226,36,'Cinta en metros','Tape in metres',214,76)+B(284,122,'Sonda','Probe','start',262,130)+B(290,166,'Nivel de agua','Water level','start',278,163));

/* ===== TESTIGO ===== */
F.eq_caja=()=>S(360,230,'<g transform="translate(60 44)">'+R(0,0,240,120,'#c89b62')+[0,1,2].map(i=>R(6,8+i*37,228,30,'#7d5b33')).join('')+
 [[6,96],[112,60],[180,54]].map(a=>R(a[0]+2,11,a[1]-6,24,'url(#eqC)')).join('')+[[6,70],[78,90],[176,56]].map(a=>R(a[0]+2,48,a[1]-6,24,'url(#eqC)')).join('')+[[6,110],[118,40]].map(a=>R(a[0]+2,85,a[1]-6,24,'url(#eqC)')).join('')+
 R(100,9,10,28,'#fff')+R(168,46,8,28,'#fff')+R(158,83,10,28,'#fff')+D('M176 88l8 6l-6 8l10 6M196 88l-6 10l12 8M212 90l6 8l-8 8','#b8a88f')+'</g>'+D('M66 176H296','none',' stroke="'+AM+'" stroke-width="7"')+[...Array(12)].map((_,i)=>L(70+i*20,173,70+i*20,179,' stroke="#111"')).join('')+
 '<linearGradient id="eqC" x2="0" y2="1"><stop offset="0" stop-color="#7b6f60"/><stop offset=".35" stop-color="#d9cfc0"/><stop offset="1" stop-color="#6f6353"/></linearGradient>'+
 M(60,16,'Inicio de la caja','Start of box',68,60)+M(180,16,'Taco (corrida)','Core block (run)',165,58)+M(300,16,'Testigo','Core',270,66)+B(308,138,'Zona rota','Broken zone','start',266,144)+M(180,202,'Flexómetro','Measuring tape',180,178)+B(4,104,'Etiqueta','Label','start')+L(44,100,64,98,' stroke-width=".8"')+C(64,98,1.9,NA));
F.eq_orientador=()=>S(360,185,R(30,60,46,20,st)+R(76,56,92,28,or,' rx="4"')+R(168,60,140,20,st)+R(308,58,24,24,'#aab1b7')+D('M112 62a10 10 0 1 1 -1 14','none',' stroke="#fff" stroke-width="1.6"')+R(196,62,108,16,rk)+L(200,76,300,76,' stroke="'+RO+'" stroke-width="2"')+R(60,112,56,44,'#2f3438',' rx="5"')+R(66,118,44,16,'#bfe3c8')+T(88,129,'OK','middle',{b:1,s:8,c:'#111'})+C(78,146,4,'#aaa')+C(98,146,4,NA)+
 M(52,30,'Cabeza','Head assembly',52,60)+M(130,20,'Orientador','Orientation tool',124,56)+M(226,30,'Tubo interior','Inner tube',224,60)+M(322,30,'Portarresorte','Lifter case',320,60)+B(134,128,'Control','Controller','start',114,130)+M(258,110,'Línea de orientación (abajo)','Bottom-of-hole line',250,77));
F.eq_plataforma=()=>S(360,270,R(12,12,336,216,'none',' rx="8" stroke-dasharray="7 4"')+C(208,116,62,RO,N+' fill-opacity=".13"')+C(208,116,62,'none',' stroke="'+RO+'"'+DS)+R(30,92,150,48,'#dfe3e6')+R(30,98,34,36,'#fff')+R(84,98,40,36,AM)+R(140,98,30,36,or)+C(208,116,9,dk)+C(208,116,4,'#fff')+R(178,146,28,18,'#4e565d')+R(236,156,92,14,'#8d949a')+R(236,172,92,14,'#8d949a')+R(34,26,60,30,'#5b8db3')+R(112,26,54,26,'#8a7a5c')+R(262,26,70,34,'#c89b62')+R(34,184,20,34,'#4b5157')+R(66,190,30,26,RO)+T(81,207,'EXT','middle',{b:1,s:8,c:'#fff'})+R(112,190,34,26,'#2e7d32')+D('M129 195v16M121 203h16','none',' stroke="#fff" stroke-width="3"')+
 M(64,68,'Cisterna','Water tank',null)+M(139,64,'Tina de lodos','Mud tub',null)+M(297,72,'Cajas de testigo','Core boxes',null)+M(105,152,'Perforadora','Drill rig',null)+B(309,104,'Zona de rotación:','Rotation zone:','middle')+T(309,126,'no entrar','middle',{b:1,c:RO})+T(309,135,'keep out','middle',{i:1,s:8.2,c:RO})+M(192,176,'Panel','Control panel',null)+M(282,200,'Rack de barras','Rod rack',null)+T(38,240,'N₂','middle',{b:1})+T(86,240,'Extintor','middle',{b:1})+T(86,249,'Extinguisher','middle',{i:1,s:8,c:GR})+T(140,240,'Botiquín','middle',{b:1})+T(140,249,'First-aid kit','middle',{i:1,s:8,c:GR})+T(38,249,'Nitrogen','middle',{i:1,s:8,c:GR})+T(260,240,'Límite de la plataforma','middle',{b:1})+T(260,249,'Platform boundary','middle',{i:1,s:8,c:GR}));
if(typeof window!=='undefined'){window.FIG=Object.assign(window.FIG||{},F);}
})();

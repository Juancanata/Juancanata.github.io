/* ---------- Animaciones de los manuales: se dibujan en el equipo, sin internet ----------
   Cada <figure class="anim" data-ani="clave"> recibe el dibujo y sus botones con ANIMAR(figure). */
(function(){
const {AG,NA,GR,VE,AR,RO,BE,S,T,L,R,D,C,ARW,WAR,NAR,DSH,FILL,COTA,SUELO,HUECO,AGUA,NIVEL,GRAVA,BENT,GROUT}=window.FC;
const CARD=' fill="var(--card,#fff)"';
const mix=(a,b,p)=>a+(b-a)*p, tr=(p,a,b)=>Math.max(0,Math.min(1,(p-a)/(b-a))), n1=v=>v.toFixed(1), n2=v=>v.toFixed(2);
const suave=p=>p*p*(3-2*p);
const quieto=()=>document.documentElement.dataset.anim==='no'||(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);

/* ===== 1. LUGEON ===== */
const FLU={
 lam:{n:'Laminar',q:[3.6,5.4,7.1,5.3,3.5],u:[3.1,3.1,3.1,3.0,3.0],r:'3.0 UL',d:'Las cinco UL son casi iguales: el agua pasa sin cambiar las fracturas. Se reporta la media de las cinco: 3.0 UL.'},
 tur:{n:'Turbulento',q:[9.4,11.6,12.5,11.5,9.3],u:[8.0,6.6,5.4,6.5,7.9],r:'5.4 UL',d:'L3 es la menor y todo vuelve: con más presión el agua se frena. Se reporta L3: 5.4 UL.'},
 dil:{n:'Dilatación',q:[4.7,7.2,20.8,7.4,4.8],u:[4.0,4.1,9.0,4.2,4.1],r:'4.1 UL',d:'Solo L3 salta y después vuelve: la presión abrió las fracturas un momento. Se reporta la media sin L3: 4.1 UL.'},
 lav:{n:'Lavado',q:[2.4,5.3,9.7,10.0,8.5],u:[2.0,3.0,4.2,5.7,7.2],r:'7.2 UL',d:'Sube y ya no vuelve: el agua se llevó el relleno. Se reporta L5: 7.2 UL.'},
 rel:{n:'Relleno',q:[9.4,11.3,11.6,6.0,2.9],u:[8.0,6.4,5.0,3.4,2.5],r:'2.5 UL',d:'Baja y ya no vuelve: las fracturas se taparon. Se reporta L5: 2.5 UL.'}};
const PM=[16,33,49,33,16];
const lugeon={h:306,ops:{k:'flu',t:'Tipo de flujo',v:Object.keys(FLU).map(k=>[k,FLU[k].n])},ini:{flu:'lam'},
 pasos:[
  ['Perforar el tramo','La broca avanza de 15 a 20 m. Luego se circula agua hasta que el retorno salga claro.',3200],
  ['Levantar la broca','Sube a 14 m: 1 m por encima del techo del tramo.',2400],
  ['Bajar el packer','Baja por dentro de la barra, desinflado, y queda enganchado en la broca.',2600],
  ['Inflar el packer','Sella dentro de la barra y también contra la roca. La presión de inflado no debe bajar.',2200],
  ['Llenar y sacar el aire','Se llena la barra hasta que salga solo agua. Se anota la lectura inicial.',2600],
  ['Etapa 1 · presión baja','10 minutos. Una lectura del caudalímetro por minuto.',2400],
  ['Etapa 2 · presión media','Sube la presión. Mira la segunda barra.',2400],
  ['Etapa 3 · presión máxima','Es la mayor del ensayo. Nunca pasa de lo calculado.',2400],
  ['Etapa 4 · otra vez media','Misma presión que la etapa 2. Se compara con ella.',2400],
  ['Etapa 5 · otra vez baja','Misma presión que la etapa 1. Se compara con ella.',2400],
  ['Leer el resultado',o=>FLU[o.flu].n+'. '+FLU[o.flu].d,1800],
  ['Cerrar','Primero baja la presión, después se desinfla y recién ahí se mueve el packer.',3000]],
 dib(k,p,o){const F=FLU[o.flu],Y=m=>62+m*11,s=suave(p),xi=74,xd=114;
  const bit=k===0?mix(15,20,p):k===1?mix(20,14,s):14,fondo=k===0?bit:20;
  const inf=k<3?0:k===3?s:k===11?1-tr(p,.35,.6):1, pky=k<2?null:k===2?mix(-3,14,s):k===11?mix(14,1,suave(tr(p,.65,1))):14;
  const e=k>=5&&k<=9?k-5:-1, pres=e>=0?PM[e]*(p<.15?p/.15:1):k===11?PM[4]*(1-tr(p,0,.3)):0;
  let b=SUELO(8,62,172,230)+HUECO(xi,xd,62,Y(fondo));
  b+=R(xi-1,54,4,44,FILL('currentColor'))+R(xd-3,54,4,44,FILL('currentColor'));
  const nivel=k<4?6:k===4?mix(6,-1.6,s):k===11?mix(-1.6,6,tr(p,.6,1)):-1.6;
  b+=AGUA(xi+1,Y(6),xd-xi-2,Math.max(0,Y(fondo)-Y(6)));
  b+=R(84,34,20,Y(bit)-34,CARD+' stroke="none"')+(Y(nivel)<Y(bit)?AGUA(87,Y(nivel),14,Y(bit)-Y(nivel)):'')+R(84,34,3,Y(bit)-34,FILL('currentColor'))+R(101,34,3,Y(bit)-34,FILL('currentColor'))+R(81,Y(bit)-4,26,5,FILL('currentColor'));
  if(k===0){const m=(p*6)%1;[0,1,2].forEach(i=>{const q=(m+i/3)%1;b+=C(79,mix(Y(fondo)-4,66,q),2,FILL(AG))+C(109,mix(Y(fondo)-4,66,(q+.15)%1),2,FILL(AG));});b+=L(94,40,94,Y(bit)-12,WAR)+T(120,58,'retorno',null,{s:9,c:AG});}
  if(k===1)b+=L(94,44,94,22,NAR);
  if(pky!=null){const w1=mix(8,14,inf),w2=mix(9,36,inf),y=Y(pky);b+=R(94-w1/2,y-14,w1,11,' rx="3"'+FILL(NA))+R(94-w2/2,y+2,w2,9,' rx="4"'+FILL(NA))+R(92.5,y-16,3,29,FILL('#fff',.75))+(k===2||k===11?L(94,30,94,y-14,' stroke="'+GR+'"'):'');}
  if(k>=3&&k<=10)b+=T(120,Y(14)-6,'sella en la barra',null,{s:8.8})+T(120,Y(15)+1,'y en la roca',null,{s:8.8});
  if(k===4){const m=(p*5)%1;[0,.33,.66].forEach(i=>{const q=(m+i)%1;b+=C(91+i*8,mix(Y(12),40,q),1.8,CARD+' stroke="'+AG+'"');});b+=T(110,38,p<.85?'sale aire':'solo agua',null,{s:9,b:1,c:p<.85?GR:AG});}
  if(e>=0){const f=F.q[e],len=5+f*1.15,m=(p*8)%1;for(let i=0;i<4;i++){const y=Y(15.8+i*1.1);b+=L(xi-2,y,xi-2-len,y,WAR)+L(xd+2,y,xd+2+len,y,WAR);}[0,.25,.5,.75].forEach(i=>b+=C(94,mix(36,Y(19),(m+i)%1),1.8,FILL(AG)));}
  b+=[5,10,15,20].map(m=>L(20,Y(m),25,Y(m))+T(17,Y(m)+3,m,'end',{s:8.8})).join('')+T(8,56,'terreno',null,{s:8.8});
  if(k>=1)b+=R(147,Y(15)+6,4,49,FILL(AG,.7))+T(154,Y(17.7)+3,'tramo',null,{s:9,b:1,c:AG});
  // manómetro
  const ang=-120+240*pres/60,qa=(ang-90)*Math.PI/180;b+=C(222,58,26,CARD+' stroke-width="1.6"')+[0,15,30,45,60].map(v=>{const a=(-120+4*v-90)*Math.PI/180;return L(222+Math.cos(a)*25,58+Math.sin(a)*25,222+Math.cos(a)*20,58+Math.sin(a)*20);}).join('')+L(222,58,222+Math.cos(qa)*18,58+Math.sin(qa)*18,' stroke="'+NA+'" stroke-width="2.4"')+C(222,58,2.5,FILL('currentColor'))+
   T(222,98,Math.round(pres)+' psi','middle',{b:1,s:11})+T(222,20,'Manómetro','middle',{s:9})+T(312,20,'Caudal','middle',{s:9})+T(312,58,e>=0?n1(F.q[e]*Math.min(1,p/.15)):'0','middle',{b:1,s:20,c:AG})+T(312,74,'L/min','middle',{s:9.5});
  // barras UL
  const X=i=>206+i*30,H=v=>v*13;b+=L(200,270,354,270)+T(277,120,'UL de cada etapa','middle',{b:1});
  const cl=k===10||k===11;F.u.forEach((u,i)=>{const f=e===i?Math.min(1,p/.8):(e>i||k>9)?1:0;if(f>0){b+=R(X(i),270-H(u)*f,24,H(u)*f,FILL(i===0||i===4?NA:i===2?AG:AR,.85));if(f>=1)b+=T(X(i)+12,270-H(u)-4,n1(u),'middle',{b:1,s:9.6});}b+=T(X(i)+12,282,'L'+(i+1),'middle',{b:e===i,s:9.6});});
  if(cl)b+=T(277,299,F.n+': se reporta '+F.r,'middle',{b:1,s:11,c:VE});else b+=T(277,298,'L1 con L5 · L2 con L4 · después L3','middle',{s:8.8});
  return S(360,306,b);}};

/* ===== 2. TREMIE ===== */
const tremie={h:330,pasos:[
  ['Cama y tubo','La cama de grava ya está en el fondo. Baja el PVC hasta su cota.',2600],
  ['Echar la primera tanda','Chorro fino por el tremie. El tremie sube junto con el techo, siempre 1 a 2 m por encima.',3600],
  ['Levantar el casing','Con 0.5 a 1 m de material dentro, se levanta un tramo. El techo baja un poco: se mide otra vez.',2400],
  ['Repetir hasta la cota','Echar, medir, levantar. Nunca más de 1.5 m de material dentro del casing.',8000],
  ['Medir el techo','Con cinta lastrada. La grava termina en la cota del diseño, encima del ranurado.',2200],
  ['Echar el sello','Bentonita en pellets, por tremie y en tandas chicas.',3600],
  ['Esperar la hidratación','Los pellets se hinchan y cierran el espacio. Mínimo 30 a 60 minutos: manda la ficha del producto.',3400],
  ['Echar el grout','De abajo hacia arriba, con la punta dentro del grout, hasta que salga por la boca.',3800],
  ['El error que se debe evitar','Si no se levanta el tremie, la punta queda enterrada y se atasca. Y el casing puede arrastrar el PVC.',2600]],
 dib(k,p){const xi=118,xd=204,s=suave(p),fon=312;let tp=300,cz=300,tip=null,pv=298;const m=(p*(k===3?14:7))%1;
  if(k===0)pv=mix(60,298,s);
  if(k===1)tp=mix(300,266,p);
  if(k===2){tp=mix(266,270,s);cz=mix(300,284,s);}
  if(k===3){const f=p*8,i=Math.min(7,Math.floor(f)),q=f-i;const T0=[[270,248,284,284],[248,252,284,264],[252,230,264,264],[230,234,264,248],[234,212,248,248],[212,216,248,230],[216,200,230,230],[200,204,230,216]][i];tp=mix(T0[0],T0[1],q);cz=mix(T0[2],T0[3],suave(q));}
  if(k===4){tp=204;cz=216;}
  let sel=null,gr=null;
  if(k>=5){tp=204;cz=k===5?mix(216,172,suave(tr(p,.35,1))):k===6?mix(172,146,suave(tr(p,0,.2))):k===7?Math.min(146,mix(154,42,p)+12):216;if(k===7&&p>.97)cz=40;sel=k===5?mix(204,160,p):k===6?mix(160,154,p):154;}
  if(k===7)gr=mix(154,42,p);
  if(k===8){tp=236;cz=268;sel=null;}
  const tope=k===7?gr:k===5||k===6?sel:tp;
  if([1,3,5].includes(k))tip=tope-34;if(k===7)tip=Math.max(40,tope+16);if(k===2||k===4||k===6)tip=null;if(k===8)tip=268;
  let b=SUELO(8,42,344,284)+HUECO(xi,xd,42,fon)+AGUA(xi+1,112,xd-xi-2,fon-112);
  b+=R(xi+1,300,xd-xi-2,12,' fill="var(--card,#fff)" stroke="none"')+GRAVA(xi+1,300,xd-xi-2,12);
  const capa=(y1,y2,fn)=>y2>y1?R(xi+1,y1,xd-xi-2,y2-y1,' fill="var(--card,#fff)" stroke="none"')+fn(xi+1,y1,xd-xi-2,y2-y1):'';
  b+=capa(tp,300,GRAVA);if(sel!=null)b+=capa(sel,204,BENT);if(gr!=null)b+=capa(gr,154,GROUT);
  // PVC
  b+=R(131,Math.max(12,pv-286),15,pv-Math.max(12,pv-286),CARD+' stroke-width="1.5"');for(let y=pv-44;y<pv-4;y+=5)if(y>42)b+=L(133,y,144,y,' stroke-width="1.2"');
  // casing
  if(cz>44){const top=k===7?26:26;b+=R(xi+2,top,3.4,cz-top,FILL('currentColor'))+R(xd-5.4,top,3.4,cz-top,FILL('currentColor'));}
  // tremie
  if(tip!=null){b+=R(166,28,13,tip-28,CARD+' stroke="'+NA+'" stroke-width="1.6"')+D('M158 14 L187 14 L179 28 L166 28Z',CARD+' stroke="'+NA+'" stroke-width="1.6"');
   const col=k===5?BE:k===7?GR:AR;if(k!==8)for(let i=0;i<9;i++){const q=(m+i/9)%1,y=mix(18,k===7?tip:tope-2,q);b+=C(172.5+Math.sin(i*2.4)*3,y,k===7?1.4:2.2,FILL(col));}else for(let y=60;y<266;y+=9)b+=C(170+((y/9)%2)*4,y,2.2,FILL(AR));}
  // rótulos
  const RT=(y,t,t2,c)=>L(212,y,205,y,' stroke-width="1.2"')+T(216,y+3,t,null,{b:1,s:10,c:c})+(t2?T(216,y+15,t2,null,{s:9}):'');
  b+=T(4,38,'terreno',null,{s:8.8});
  if(k===0)b+=RT(306,'Cama de grava')+T(112,Math.min(290,pv-20),'PVC ranurado','end',{b:1,s:9.6});
  if([1,3,5].includes(k))b+=COTA(190,tip,190,tope,'',0,0)+RT(tope,'Techo','sube con cada tanda',NA)+RT(tip,'Punta del tremie','1 a 2 m sobre el techo');
  if(k===2)b+=L(228,250,228,206,NAR)+T(236,232,'casing sube',null,{b:1,s:10})+RT(tp,'Techo','baja un poco',NA);
  if(k===2||k===3||k===5)b+=L(xi+2,cz,104,cz,' stroke-width="1"')+T(101,cz+3,'casing','end',{b:1,s:9.6});
  if(k===4){const y=mix(20,200,s);b+=L(186,8,186,y,' stroke="'+AG+'" stroke-width="1.4"')+R(182.5,y,7,9,FILL(AG))+RT(204,'Techo de la grava','cota del diseño',NA)+T(108,276,'ranurado','end',{b:1,s:9.6});}
  if(k===6){const a=p*Math.PI*2-Math.PI/2;b+=C(270,96,24,CARD+' stroke-width="1.8"')+L(270,96,270+Math.cos(a)*18,96+Math.sin(a)*18,' stroke="'+NA+'" stroke-width="2.4"')+L(270,96,270,82,' stroke-width="1.6"')+T(270,136,Math.round(60*p)+' min','middle',{b:1,s:12})+RT(sel,'Sello','se hincha y sella',NA);}
  if(k===7)b+=RT(Math.max(52,tope),'Grout','sube desde el sello')+(p>.96?T(214,34,'sale por la boca',null,{b:1,s:10,c:VE}):'')+RT(180,'Sello');
  if(k===8)b+=D('M160 236 l24 26 M184 236 l-24 26',' stroke="'+RO+'" stroke-width="3.4"')+RT(236,'Techo','ya tapó la punta',RO)+RT(268,'Punta enterrada','no baja más material',RO);
  return S(360,330,b);}};

/* ===== 3. SOPLADO ===== */
const soplado={h:300,pasos:[
  ['Medir antes','La sonda marca 45.20 m. Es el nivel durante la perforación: tiene agua de la máquina.',2200],
  ['Bajar la manguera','Cerca del fondo, sin apoyarla en el lodo, y con cable de seguridad.',2400],
  ['Soplar','Se abre el aire de a poco. El agua sale, se cuentan los baldes y el nivel baja.',5200],
  ['Cortar el aire','Se mide el nivel de inmediato: esa es la hora cero.',2200],
  ['Seguir la recuperación','El agua del terreno vuelve a entrar. Al inicio rápido, después cada vez más lento.',5600],
  ['Nivel real','Tres lecturas seguidas cambian menos de 2 cm: 52.42, 52.41 y 52.40 m. Ese es el nivel real.',2400]],
 dib(k,p){const Y=m=>50+m*2.15,s=suave(p),xi=62,xd=106,RE=t=>52.4+45.6*Math.exp(-t/1.05);
  const niv=k<2?45.2:k===2?mix(45.2,98,p):k===3?98:k===4?RE(p*6):52.4;let b=SUELO(8,50,150,240)+HUECO(xi,xd,50,265)+AGUA(xi+1,Y(niv),xd-xi-2,265-Y(niv));
  b+=NIVEL(40,128,Y(niv))+T(132,Y(niv)+(niv>88?-3:3),n1(niv)+' m',null,{b:1,s:10,c:AG});
  [25,50,75,100].forEach(m=>b+=L(26,Y(m),31,Y(m))+T(23,Y(m)+3,m,'end',{s:8.8}));
  const man=k===0?null:k===1?mix(0,98,s):k<=3?98:null;
  if(man!=null)b+=R(80,18,7,Y(man)-18,CARD+' stroke-width="1.4"')+L(83.5,18,40,18,' stroke-width="3"')+T(36,14,'aire','end',{s:9});
  if(k===0){const y=mix(20,Y(45.2)-3,s);b+=L(94,10,94,y,' stroke="'+NA+'" stroke-width="1.4"')+R(91,y-3,6,9,FILL(NA));}
  if(k===2){const m=(p*9)%1;for(let i=0;i<14;i++){const q=(m+i/14)%1;b+=C((i%2?70:97)+Math.sin(i*3+p*30)*4,mix(Y(97),48,q),i%3?2.4:3.4,i%3?' stroke="'+AG+'"'+CARD:FILL(AG));}b+=D('M104 44 q24 -14 36 6',' stroke="'+AG+'" stroke-width="4"')+R(130,54,24,20,CARD+' stroke-width="1.6"')+AGUA(131,74-((p*19)%1)*18,22,((p*19)%1)*18);}
  // panel derecho
  if(k<2)b+=TXT(178,84,k===0?['Nivel de agua','durante la perforación','45.20 m']:['Punta de la manguera','cerca del fondo','98 m']);
  if(k===2){const l=Math.round(p*19)*20;b+=T(268,90,'Agua sacada','middle',{s:10.5})+T(268,124,l+' L','middle',{b:1,s:26,c:AG})+T(268,144,Math.round(p*19)+' baldes de 20 L','middle',{s:10})+T(268,182,'Calculado: 52.8 m × 7.25','middle',{s:10})+T(268,196,'= 383 L (pozo HQ)','middle',{s:10})+T(268,216,l>=370?'Cuadra: entra poca agua nueva':'','middle',{s:10,b:1,c:VE});}
  if(k>=3){const X=t=>196+t*25,YY=m=>60+(m-45)*3.1;b+=L(196,60,196,226)+L(196,226,352,226);[50,60,70,80,90].forEach(v=>b+=T(192,YY(v)+3,v,'end',{s:8.8})+L(196,YY(v),352,YY(v),' stroke="'+GR+'" stroke-opacity=".25" stroke-width=".7"'));[0,1,2,3,4,5,6].forEach(t=>b+=T(X(t),238,t,'middle',{s:8.8}));
   b+=T(274,252,'horas desde el corte','middle',{s:9.4})+T(274,46,'Profundidad del agua (m)','middle',{b:1,s:9.8});
   const h=k===3?0:k===4?p*6:6;if(k>3){let d='';for(let t=0;t<=h+.001;t+=.05)d+=(d?' L':'M')+X(t).toFixed(1)+' '+YY(RE(t)).toFixed(1);if(d)b+=D(d,' stroke="'+AG+'" stroke-width="2.2"');}
   [0,.1,.25,.5,.8,1.2,1.7,2.3,3,3.8,4.6,5.3,6].filter(t=>t<=h).forEach(t=>b+=C(X(t),YY(RE(t)),2.8,FILL(NA)));
   if(k===3)b+=T(X(0)+9,YY(98)+2,'hora cero: 98.00 m',null,{b:1,s:10,c:NA});
   if(k===5)b+=L(196,YY(52.4),352,YY(52.4),' stroke="'+VE+'" stroke-width="1.6"'+DSH)+T(350,YY(52.4)+34,'nivel real: 52.40 m','end',{b:1,s:10.5,c:VE})+L(196,YY(45.2),240,YY(45.2),' stroke="'+GR+'" stroke-width="1.4"'+DSH)+T(244,YY(45.2)+4,'antes: 45.20 m',null,{s:9.4});}
  return S(360,300,b);}};
function TXT(x,y,t){return T(x+88,y,t[0],'middle',{s:10.5})+T(x+88,y+15,t[1],'middle',{s:10.5})+T(x+88,y+46,t[2],'middle',{b:1,s:24,c:AG});}

/* ===== 4. ALFA Y BETA (con controles) ===== */
const G2R=Math.PI/180,crz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
/* plano real (buzamiento / dirección) desde alfa, beta y el pozo; x=este, y=norte, z=arriba */
function PLANO(al,be,az,inc){const A=az*G2R,I=inc*G2R,ax=[Math.sin(A)*Math.cos(I),Math.cos(A)*Math.cos(I),-Math.sin(I)],boh=[-Math.sin(A)*Math.sin(I),-Math.cos(A)*Math.sin(I),-Math.cos(I)],c=crz(ax,boh);
 const e=[0,1,2].map(i=>Math.cos(be*G2R)*boh[i]+Math.sin(be*G2R)*c[i]);let n=[0,1,2].map(i=>Math.sin(al*G2R)*ax[i]-Math.cos(al*G2R)*e[i]);if(n[2]<0)n=n.map(v=>-v);
 return{dip:Math.acos(Math.min(1,n[2]))/G2R,dir:(Math.atan2(n[0],n[1])/G2R+360)%360};}
window.PLANO=PLANO;
function dibAB(al,be){const cx=96,r=46,sy=.3,zc=160,top=24,bot=300,B0=150,xy=(th,z)=>{const a=(B0+th)*G2R;return[cx+r*Math.sin(a),z-r*Math.cos(a)*sy];},fr=th=>Math.cos((B0+th)*G2R)<=0.001;
 const ct=1/Math.tan(Math.max(al,1)*G2R),z=th=>zc+r*ct*Math.cos((th-be)*G2R);let f='',t='',pol='';
 const arc=(a,b,zz,o)=>{let d='';for(let q=a;q<=b+.01;q+=3){const p=xy(q,zz);d+=(d?' L':'M')+n1(p[0])+' '+n1(p[1]);}return D(d,o);};
 for(let q=0;q<=360;q+=4){const p=xy(q,z(q));pol+=(pol?' L':'M')+n1(p[0])+' '+n1(p[1]);}
 let seg='',vis=null,b='';for(let q=0;q<=360;q+=2){const p=xy(q,z(q)),v=fr(q);if(vis!==null&&v!==vis){b+=D(seg,' stroke="'+NA+'" stroke-width="'+(vis?2.6:1.3)+'"'+(vis?'':DSH));seg='M'+seg.slice(seg.lastIndexOf('L')+1);}seg+=(seg?' L':'M')+n1(p[0])+' '+n1(p[1]);vis=v;}
 b+=D(seg,' stroke="'+NA+'" stroke-width="'+(vis?2.6:1.3)+'"'+(vis?'':DSH));
 let s=L(cx-r,top,cx-r,bot,' stroke-width="1.6"')+L(cx+r,top,cx+r,bot,' stroke-width="1.6"')+'<ellipse cx="'+cx+'" cy="'+top+'" rx="'+r+'" ry="'+(r*sy)+'"'+CARD+' stroke-width="1.6"/>'+D(pol+'Z',FILL(NA,.2))+b;
 const b1=xy(0,top),b2=xy(0,bot);s+=L(b1[0],b1[1],b2[0],b2[1],' stroke="'+AG+'" stroke-width="2.6"')+T(cx+r+5,b1[1]+8,'BOH',null,{b:1,c:AG,s:10});
 const lp=xy(be,z(be)),lb=xy(be,bot),v=fr(be);s+=arc(0,360,bot,' stroke="'+GR+'" stroke-width="1"');if(al<88&&be>1)s+=arc(0,be,bot,' stroke="'+VE+'" stroke-width="4"');
 if(al<88)s+=L(lp[0],lp[1],lb[0],lb[1],' stroke="'+NA+'" stroke-width="1"'+DSH)+C(lp[0],lp[1],5.5,v?FILL(NA):CARD+' stroke="'+NA+'" stroke-width="2"');
 s+=L(14,60,14,130,ARW)+T(9,96,'al fondo','middle',{r:-90,s:9.6});
 // vista mirando al fondo
 const X=262,YY=92,rr=42,pt=q=>{const a=(180+q)*G2R;return[X+rr*Math.sin(a),YY-rr*Math.cos(a)];};s+=T(X,28,'β · mirando hacia el fondo','middle',{b:1,s:9.8})+C(X,YY,rr,CARD+' stroke-width="1.6"')+C(...pt(0),5,FILL(AG))+T(X,YY+rr+17,'BOH (0°)','middle',{s:9.4,c:AG,b:1});
 if(al<88){let d='';for(let q=0;q<=be;q+=3){const a=(180+q)*G2R;d+=(d?' L':'M')+n1(X+30*Math.sin(a))+' '+n1(YY-30*Math.cos(a));}if(be>4)s+=D(d,' stroke="'+VE+'" stroke-width="3"');const q=pt(be);s+=L(X,YY,q[0],q[1],' stroke="'+NA+'" stroke-width="1.4"')+C(q[0],q[1],5.5,FILL(NA));}
 s+=C(X,YY,16,CARD+' stroke="none"')+T(X,YY+5,al<88?Math.round(be)+'°':'—','middle',{b:1,s:14});
 // corte para alfa
 const cy=226;s+=T(X,176,'α · corte por la elipse','middle',{b:1,s:9.8})+R(X-22,186,44,84,CARD+' stroke-width="1.6"')+L(X,186,X,270,' stroke="'+GR+'"'+DSH);const dy=Math.min(42,22*ct),dx=dy/ct;const xx=al>=89.5?22:Math.min(22,dx||22);
 s+=L(X-xx,cy-(al>=89.5?0:dy),X+xx,cy+(al>=89.5?0:dy),' stroke="'+NA+'" stroke-width="2.6"');const ra=17,a2=al*G2R;s+=D('M'+X+' '+(cy+ra)+' A'+ra+' '+ra+' 0 0 0 '+n1(X+ra*Math.sin(a2))+' '+n1(cy+ra*Math.cos(a2)),' stroke="'+VE+'" stroke-width="3"')+T(X+30,cy+22,Math.round(al)+'°',null,{b:1,s:14});
 return S(360,322,s);}
function alfabeta(f){const v=document.createElement('div');v.className='aniC';v.innerHTML='<div class="aniV"></div><div class="aniS"><label>α <output></output><input type="range" min="20" max="90" value="45" aria-label="Ángulo alfa"></label><label>β <output></output><input type="range" min="0" max="355" step="5" value="90" aria-label="Ángulo beta"></label></div><div class="aniT" aria-live="polite"></div>';f.prepend(v);
 const [ia,ib]=v.querySelectorAll('input'),[oa,ob]=v.querySelectorAll('output'),q=()=>{const a=+ia.value,b=+ib.value,P=PLANO(a,b,135,60);oa.textContent=a+'°';ob.textContent=b+'°';v.querySelector('.aniV').innerHTML=dibAB(a,b);
  v.querySelector('.aniT').innerHTML='<b>Plano real: '+Math.round(P.dip)+' / '+String(Math.round(P.dir)%360).padStart(3,'0')+'</b><span>'+(a>=88?'Con α de 90° β no se puede medir: anota solo α.':a>75?'α mayor a 75°: anota β con confianza baja.':'Buzamiento / dirección, para un pozo a 135° y 60° de inclinación.')+'</span>';};
 ia.oninput=ib.oninput=q;q();}

/* ===== motor: botones, pasos y tiempo ===== */
const ANI={lugeon,tremie,soplado};window.ANI=ANI;
window.ANIMAR=f=>{if(f.dataset.listo)return;f.dataset.listo='1';if(f.dataset.ani==='alfabeta')return alfabeta(f);const A=ANI[f.dataset.ani];if(!A)return;
 const o=Object.assign({},A.ini),n=A.pasos.length;let k=0,p=quieto()?1:0,cor=false,solo=false,ant=0,esp=0,raf=0;
 const v=document.createElement('div');v.className='aniC';v.innerHTML=(A.ops?'<div class="aniO" role="group" aria-label="'+A.ops.t+'">'+A.ops.v.map(q=>'<button type="button" data-op="'+q[0]+'">'+q[1]+'</button>').join('')+'</div>':'')+
  '<div class="aniV"></div><div class="aniP" aria-hidden="true">'+A.pasos.map(()=>'<i></i>').join('')+'</div><div class="aniT" aria-live="polite"></div><div class="aniB"><button type="button" data-a="-1" aria-label="Paso anterior">‹</button><button type="button" data-a="0" class="pri"></button><button type="button" data-a="1" aria-label="Paso siguiente">›</button></div>';f.prepend(v);
 const V=v.querySelector('.aniV'),X=v.querySelector('.aniT'),I=[...v.querySelectorAll('.aniP i')],BP=v.querySelector('[data-a="0"]');let kt=-1,ot='';
 const pinta=()=>{V.innerHTML=A.dib(k,p,o);if(kt!==k||ot!==JSON.stringify(o)){kt=k;ot=JSON.stringify(o);const P=A.pasos[k];X.innerHTML='<b>'+(k+1)+' de '+n+' · '+P[0]+'</b><span>'+(typeof P[1]==='function'?P[1](o):P[1])+'</span>';I.forEach((e,i)=>e.className=i<k?'h':i===k?'a':'');}
  const fin=k===n-1&&p>=1;const bt=cor&&!solo?Ic('pausa',18)+' Pausa':fin?Ic('otra',18)+' Otra vez':Ic('iniciar',18)+' Ver';if(bt!==BP._t){BP._t=bt;BP.innerHTML=bt;};};
 const para=()=>{cor=false;solo=false;cancelAnimationFrame(raf);pinta();};
 const paso=t=>{if(!cor)return;if(!f.isConnected)return;const dt=Math.min(60,t-(ant||t));ant=t;
  if(p<1){p=quieto()?1:Math.min(1,p+dt/A.pasos[k][2]);esp=0;}else{esp+=dt;if(solo){return para();}if(esp>(quieto()?2600:1300)){if(k<n-1){k++;p=0;esp=0;}else return para();}}
  pinta();raf=requestAnimationFrame(paso);};
 const anda=s=>{cor=true;solo=s;ant=0;esp=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(paso);pinta();};
 v.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.op){o[A.ops.k]=b.dataset.op;marca();if(!cor&&k<5){k=5;p=0;anda(false);}else pinta();return;}
  const a=+b.dataset.a;if(a===0){if(cor&&!solo)return para();if(k===n-1&&p>=1){k=0;p=0;}return anda(false);}
  k=Math.max(0,Math.min(n-1,k+a));p=0;anda(true);});
 const marca=()=>v.querySelectorAll('[data-op]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.op===o[A.ops.k]));if(A.ops)marca();
 if(window.IntersectionObserver)new IntersectionObserver(es=>{if(!es[0].isIntersecting&&cor)para();},{threshold:.05}).observe(v);
 f._ani={ir:(a,b,q)=>{cor=false;k=a;p=b;if(q)Object.assign(o,q);kt=-1;pinta();}};pinta();};
})();

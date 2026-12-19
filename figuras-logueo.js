/* ---------- Dibujos de ayuda (líneas simples) ---------- */
const SV=(w,h,b)=>'<svg viewBox="0 0 '+w+' '+h+'" width="100%" style="display:block;margin:8px 0;color:var(--fg)" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" font-family="Roboto,Arial,sans-serif" font-size="9">'+b+'</svg>';
const TX=(x,y,t,a,s)=>'<text x="'+x+'" y="'+y+'" fill="currentColor" stroke="none"'+(a?' text-anchor="'+a+'"':'')+(s?' font-size="'+s+'"':'')+'>'+t+'</text>';
function nz(i,s){const v=Math.sin(i*12.9898+s*78.233)*43758.5453;return v-Math.floor(v)-.5;}
// perfil de una junta: forma pl|wa|st|ir, superficie r rugosa|l lisa|p pulida
function perfil(f,sup,x0,y0,w,amp,ru,seed){const n=70,P=[];let prev=null;const r=ru!=null?ru:(sup==='r'?2.2:sup==='l'?0.5:0);
  for(let k=0;k<=n;k++){const t=k/n,x=x0+t*w;let y=0;
    if(f==='wa')y=Math.sin(t*2*Math.PI)*amp;else if(f==='ir')y=(Math.sin(t*8.3)*.55+Math.sin(t*21)*.35+Math.sin(t*3.1)*.4)*amp;
    else if(f==='st'){const s=Math.min(2,Math.floor(t*3));y=(1-s)*amp*.9;if(prev!==null&&s!==prev)P.push([x,y0+(1-prev)*amp*.9]);prev=s;}
    y+=nz(k,(seed||1)+f.length)*r;P.push([x,y0+y]);}
  let d='M'+P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L');
  if(sup==='p'){for(let k=1;k<6;k++){const x=x0+w*k/6;d+=' M'+(x-6)+' '+(y0-5-amp*(f==='st'?0:0))+' l9 0';}}
  return'<path d="'+d+'"/>';}
// testigo dividido en trozos: [{l:cm,k:'ok'|'no'|'lrf',m:1 (rotura mecánica dentro)}]
function testigo(segs,esc,yy,lbl){let x=10,b='<defs><pattern id="ht" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4" stroke="currentColor" stroke-width="1"/></pattern></defs>';
  segs.forEach((s,i)=>{const w=s.l*esc;
    if(s.k==='lrf'){b+='<rect x="'+x+'" y="'+yy+'" width="'+w+'" height="18" fill="url(#ht)" stroke="currentColor" stroke-dasharray="2 2"/>';}
    else b+='<rect x="'+x+'" y="'+yy+'" width="'+(w-2)+'" height="18" rx="1.5" fill="'+(s.k==='ok'?'var(--okbg,#E6F4EA)':'var(--soft,#eee)')+'"/>';
    if(s.m)b+='<path d="M'+(x+w/2-2)+' '+yy+' l3 4 -3 4 3 4 -3 3 3 3" stroke-width="1"/>';
    if(lbl!==false)b+=TX(x+w/2,yy+30,s.l+(s.k==='ok'?' ✓':''),'middle',8.5);x+=w;});
  return b;}
const RQD_EJ=[{l:32,k:'ok'},{l:6,k:'no'},{l:24,k:'ok',m:1},{l:8,k:'no'},{l:20,k:'lrf'},{l:45,k:'ok'},{l:15,k:'ok'}];
const svgRqd=()=>SV(320,78,TX(10,12,'Corrida de 150 cm (cm por trozo):')+testigo(RQD_EJ,2,20)+TX(10,70,'✓ trozo > 10 cm   ▨ LRF   ⌇ rotura mecánica (se reconstruye)',null,8));
const svgAlfa=()=>SV(320,118,
  '<rect x="10" y="30" width="150" height="44" rx="4"/><line x1="4" y1="52" x2="168" y2="52" stroke-dasharray="4 3"/>'+TX(10,22,'Vista lateral')+TX(140,66,'eje','middle',8)+
  '<line x1="62" y1="74" x2="104" y2="30" stroke-width="2"/><path d="M118 52 A 34 34 0 0 0 107 27"/>'+TX(122,40,'α')+TX(85,92,'α: del eje a la junta, 0–90°','middle',8)+
  '<circle cx="250" cy="58" r="28"/>'+TX(250,14,'Vista desde arriba','middle',8)+'<line x1="250" y1="26" x2="250" y2="34" stroke-width="2.5"/>'+TX(250,24,'0° (línea de orientación)','middle',7)+
  '<path d="M250 38 A 20 20 0 1 1 232 67"/><path d="M232 67 l1 -6 M232 67 l6 -2"/><circle cx="227" cy="73" r="2.5" fill="currentColor"/>'+TX(250,64,'β','middle')+TX(250,104,'β: horario, 0–360°','middle',8)+TX(250,114,'● máx. pendiente','middle',7));
const svgJr=()=>{let b='';const F=[['st','Escalonada'],['wa','Ondulada'],['pl','Planar']],S=[['r','Rugosa'],['l','Lisa'],['p','Pulida']],J={st:[4,3,2],wa:[3,2,1.5],pl:[1.5,1,0.5]};
  S.forEach((s,j)=>b+=TX(95+j*78,12,s[1],'middle',8.5));
  F.forEach((f,i)=>{b+=TX(4,34+i*34,f[1],null,8.5);S.forEach((s,j)=>{b+=perfil(f[0],s[0],60+j*78,30+i*34,66,6,null,i*3+j)+TX(95+j*78,44+i*34,'Jr '+J[f[0]][j],'middle',8);});});
  return SV(300,128,b);};
const svgForma=()=>SV(320,50,[['pl','Pl planar'],['wa','Wa ondulado'],['st','St escalonado'],['ir','Ir irregular']].map((f,i)=>perfil(f[0],'l',8+i*78,20,66,6,null,i)+TX(41+i*78,44,f[1],'middle',8)).join(''));
const svgRug=()=>SV(320,52,[['pl',0,0.0,'0 suave'],['wa',0.5,5,'1 ondulada'],['ir',1.1,3,'3 lig. rugosa'],['ir',2.4,4,'4 rugosa'],['ir',3.8,5,'5 muy rugosa']].map((r,i)=>perfil(r[0],'l',6+i*63,22,54,r[2],r[1],i+4)+TX(33+i*63,46,r[3],'middle',7.5)).join(''));
const svgCant=()=>SV(320,54,['No','Su','Sp','Pa','Fi'].map((c,i)=>{const x=8+i*63,w=52;let f='';
  if(c==='Su')f='<line x1="'+x+'" y1="20" x2="'+(x+w)+'" y2="20" stroke-width="2"/>';if(c==='Sp')f=[8,22,36,46].map(d=>'<circle cx="'+(x+d)+'" cy="20" r="2.4" fill="currentColor"/>').join('');
  if(c==='Pa')f='<rect x="'+(x+6)+'" y="16" width="22" height="8" fill="currentColor" opacity=".55" stroke="none"/>';if(c==='Fi')f='<rect x="'+x+'" y="16" width="'+w+'" height="8" fill="currentColor" opacity=".55" stroke="none"/>';
  return'<line x1="'+x+'" y1="15" x2="'+(x+w)+'" y2="15"/><line x1="'+x+'" y1="25" x2="'+(x+w)+'" y2="25"/>'+f+TX(x+w/2,42,c,'middle',9);}).join(''));
const svgAp=()=>SV(320,56,[[0,'5 · 0 mm'],[0.6,'4 · < 0.1'],[2,'3 · 0.1–1'],[5,'1 · 1–5'],[10,'0 · > 5 mm']].map((a,i)=>{const x=8+i*63,y=18;return'<path d="M'+x+' '+(y-a[0]/2)+' h52 M'+x+' '+(y+a[0]/2+(a[0]?0:0))+' h52"/>'+(a[0]?'':'<path d="M'+x+' '+(y+1.5)+' h52"/>')+TX(x+26,44,a[1],'middle',8);}).join(''));
const svgRot=()=>{const C=[['A (1–3)',[1,1.5,1,2,1,1.5,2,1,1.5,1]],['B (4–6)',[3,4,2.5,4.5,3.5,4,3]],['C (7–9)',[7,8,6,9,8]],['D (10–12)',[12,15,18,14]],['E (13–15)',[25,40,30]]];let b='';
  C.forEach((c,i)=>{let x=70;const y=8+i*20;b+=TX(4,y+11,c[0],null,8.5);c[1].forEach(l=>{const w=l*2;b+='<rect x="'+x+'" y="'+y+'" width="'+Math.max(1.5,w-1.6)+'" height="13" rx="1" fill="var(--soft,#eee)"/>';x+=w;});});
  return SV(320,118,b+TX(70,114,'Trozos dibujados a escala (cm)',null,8));};
const svgJn=()=>SV(320,72,[['1 set',['h']],['2 sets',['h','v']],['3 sets',['h','v','d']],['4+ sets',['h','v','d','e']],['triturado',['x']]].map((s,i)=>{const x=6+i*63,y=6,w=50;let b='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+w+'"/>';
  s[1].forEach(k=>{for(let q=1;q<4;q++){const o=q*w/4;if(k==='h')b+='<line x1="'+x+'" y1="'+(y+o)+'" x2="'+(x+w)+'" y2="'+(y+o)+'"/>';if(k==='v')b+='<line x1="'+(x+o)+'" y1="'+y+'" x2="'+(x+o)+'" y2="'+(y+w)+'"/>';if(k==='d')b+='<line x1="'+x+'" y1="'+(y+o)+'" x2="'+(x+o)+'" y2="'+y+'" stroke-dasharray="3 2"/>';if(k==='e')b+='<line x1="'+(x+o)+'" y1="'+(y+w)+'" x2="'+(x+w)+'" y2="'+(y+o)+'" stroke-dasharray="1 2"/>';}
    if(k==='x')for(let q=0;q<26;q++)b+='<circle cx="'+(x+4+((q*37)%42))+'" cy="'+(y+4+((q*23)%42))+'" r="'+(1+q%3*.6)+'"/>';});
  return b+TX(x+w/2,y+w+11,s[0],'middle',8.5);}).join(''));
const svgEsf=()=>SV(320,50,'<circle cx="35" cy="20" r="13"/><ellipse cx="110" cy="20" rx="18" ry="12"/><rect x="168" y="14" width="46" height="12" rx="5"/><rect x="238" y="15" width="70" height="10" rx="5"/>'+[['E esférico',35],['O ovalado',110],['T tabular',191],['A alargado',273]].map(t=>TX(t[1],45,t[0],'middle',8)).join(''));
const svgTipo=()=>{const cell=(x,lab,inner)=>'<rect x="'+x+'" y="6" width="56" height="30" rx="3"/>'+inner+TX(x+28,48,lab,'middle',8);
  return SV(320,54,cell(4,'SJ simple','<line x1="22" y1="36" x2="40" y2="6"/>')+cell(68,'JS juego','<line x1="76" y1="36" x2="90" y2="6"/><line x1="90" y1="36" x2="104" y2="6"/><line x1="104" y1="36" x2="118" y2="6"/>')+
    cell(132,'CT contacto','<rect x="132" y="6" width="28" height="30" fill="currentColor" opacity=".25" stroke="none"/><line x1="160" y1="6" x2="160" y2="36"/>')+
    cell(196,'FT falla','<line x1="212" y1="36" x2="226" y2="21"/><line x1="230" y1="21" x2="244" y2="6"/><line x1="226" y1="21" x2="230" y2="21" stroke-dasharray="1 1"/><path d="M214 30 l4 -1 M238 12 l4 -1" />')+
    cell(260,'SZ cizalla','<path d="M262 30 q14 -6 26 -2 t26 -4 M262 22 q14 -6 26 -2 t26 -4 M262 14 q14 -6 26 -2 t26 -4"/>'));};
const svgEsp=()=>SV(320,40,[['EX',2],['VC',6],['C',21],['M',61],['W',201]].reduce((a,c,i,A)=>{const x=10+i*60;return a+'<line x1="'+x+'" y1="8" x2="'+x+'" y2="22"/>'+TX(x+30,18,c[0],'middle',9)+TX(x,34,(i?A[i-1][1]:0)+'','middle',7.5);},'')+'<line x1="310" y1="8" x2="310" y2="22"/>'+TX(300,34,'201+ cm (EW)','middle',7.5)+'<line x1="10" y1="15" x2="310" y2="15" stroke-dasharray="2 3"/>');
const svgPct=()=>{let b='';[5,10,20,25,30,40,50].forEach((pc,i)=>{const cx=30+(i%4)*76,cy=34+Math.floor(i/4)*68,r=25,n=Math.round(pc/100*Math.PI*r*r/6);b+='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'"/>'+TX(cx-r,cy-r-3,pc+'%',null,8);
  for(let k=0;k<n;k++){const a=k*2.39996+nz(k,pc)*.8,d=(r-3.5)*Math.sqrt((k+.5)/n)+nz(k+500,pc)*2,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d,t=nz(k+900,pc)*6;b+='<path d="M'+(x-1.8).toFixed(1)+' '+(y+1.3).toFixed(1)+' l3.6 '+(-.4+t*.1).toFixed(1)+' -1.6 -3.2z" fill="currentColor" stroke="none"/>';}});return SV(320,140,b);};
const IMG=(src,alt)=>'<img src="'+src+'" alt="'+alt+'" style="width:100%;background:#fff;border-radius:8px;margin:6px 0">';

/* ---------- Figuras extra para el manual ---------- */
const BOX=(x,y,w,h,t,sz)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="5"/>'+t.split('|').map((l,i,A)=>TX(x+w/2,y+h/2+4+(i-(A.length-1)/2)*11,l,'middle',sz||8.5)).join('');
const FLE=(x1,y1,x2,y2)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'"/><path d="M'+x2+' '+y2+' l-5 -3 M'+x2+' '+y2+' l-5 3" transform="rotate('+(Math.atan2(y2-y1,x2-x1)*180/Math.PI)+' '+x2+' '+y2+')"/>';
const svgFlujo=()=>{const P=['Recibir y|ordenar cajas','Limpiar y|reconstruir','Fotografiar','Medir|recuperación'],Q=['Loguear|la roca','Loguear|estructuras','Revisar|(QA/QC)','Llenar|el formato'];let b='';
  P.forEach((t,i)=>{b+=BOX(6+i*79,8,68,34,t);if(i<3)b+=FLE(74+i*79,25,85+i*79,25);});b+=FLE(277,42,277,58);
  Q.slice().reverse().forEach((t,i)=>{b+=BOX(6+i*79,58,68,34,t);if(i<3)b+=FLE(85+i*79,75,74+i*79,75);});return SV(320,100,b);};
const svgCaja=()=>{let b='<rect x="8" y="8" width="304" height="104" rx="4" stroke-width="2"/>'+TX(160,124,'Caja vista desde arriba: se lee de izquierda a derecha y de arriba hacia abajo','middle',8);
  for(let f=0;f<4;f++){const y=16+f*24;b+='<line x1="12" y1="'+(y+20)+'" x2="308" y2="'+(y+20)+'" stroke-dasharray="1 2"/>';
    let x=16;[38,22,55,14,60,30,42,20].forEach((l,i)=>{const w=l*(f%2?0.95:1);if(x+w>300)return;b+='<rect x="'+x+'" y="'+(y+3)+'" width="'+(w-2)+'" height="13" rx="2" fill="var(--soft,#eee)"/>';x+=w;});
    b+=FLE(30,y+10,58,y+10);}
  b+='<rect x="118" y="17" width="7" height="15" fill="var(--naranja,#ED6631)" stroke="none"/>'+TX(121,14,'taco 12.40','middle',7.5)+'<rect x="200" y="65" width="7" height="15" fill="var(--naranja,#ED6631)" stroke="none"/>'+TX(204,62,'taco 15.10','middle',7.5);
  return SV(320,130,b);};
const svgFract=()=>SV(320,96,
  '<rect x="10" y="20" width="130" height="34" rx="4"/><path d="M58 54 L84 20 L89 20 L63 54 Z" fill="currentColor" opacity=".35" stroke="none"/><line x1="58" y1="54" x2="84" y2="20"/><line x1="63" y1="54" x2="89" y2="20"/>'+TX(75,12,'Fractura natural','middle',9)+TX(75,70,'plano continuo, liso, con relleno','middle',8)+TX(75,82,'u oxidación; no encaja perfecto','middle',8)+
  '<rect x="180" y="20" width="130" height="34" rx="4"/><path d="M243 20 l3 5 -4 4 5 3 -3 5 4 4 -2 5 3 4 -2 4" stroke-width="1.6"/>'+TX(245,12,'Rotura mecánica','middle',9)+TX(245,70,'irregular y fresca, sin relleno,','middle',8)+TX(245,82,'encaja perfecto; suele ser perpendicular al eje','middle',8));
const svgParalela=()=>SV(320,64,'<rect x="60" y="14" width="200" height="30" rx="4"/><line x1="70" y1="27" x2="250" y2="31" stroke-width="2"/>'+TX(160,58,'Fractura casi paralela al eje: ese tramo no cuenta en el RQD','middle',8.5));
const svgOrient=()=>SV(320,78,'<rect x="8" y="20" width="148" height="30" rx="4"/><rect x="164" y="20" width="148" height="30" rx="4"/><line x1="8" y1="46" x2="156" y2="46" stroke-width="2.5" stroke="var(--naranja,#ED6631)"/><line x1="164" y1="43" x2="312" y2="43" stroke-width="2.5" stroke="var(--naranja,#ED6631)"/>'+
  TX(82,14,'Corrida 1','middle',8.5)+TX(238,14,'Corrida 2','middle',8.5)+'<path d="M156 46 Q160 44 164 43" />'+TX(160,64,'diferencia entre marcas de corridas seguidas:','middle',8)+TX(160,74,'< 10° bueno · 10–30° regular · > 30° malo','middle',8));
const svgRqdClases=()=>{const C=[[0,25,'Muy mala'],[25,50,'Mala'],[50,75,'Regular'],[75,90,'Buena'],[90,100,'Excelente']];let b='';C.forEach((c,i)=>{const x=10+c[0]*3,w=(c[1]-c[0])*3;b+='<rect x="'+x+'" y="14" width="'+w+'" height="18" fill="currentColor" opacity="'+(0.1+i*0.15)+'"/>'+TX(x+w/2,46,c[2],'middle',8)+TX(x,10,c[0]+'',null,7.5);});return SV(320,54,b+TX(306,10,'100 %','middle',7.5));};
const svgPeine=()=>{let b=perfil('ir','r',20,52,280,7,2,9),p='';for(let k=0;k<=56;k++){const x=20+k*5;p+='<line x1="'+x+'" y1="14" x2="'+x+'" y2="'+(46+Math.sin(k/56*8.3)*0.55*7+Math.sin(k/56*21)*0.35*7+Math.sin(k/56*3.1)*.4*7)+'" stroke-width=".7"/>';}
  return SV(320,72,'<rect x="16" y="8" width="288" height="7" fill="currentColor" opacity=".2"/>'+p+b+TX(160,68,'El peine copia el perfil de la junta; luego se compara con los perfiles JRC','middle',8));};
const svgCorrida=()=>SV(320,70,'<rect x="20" y="16" width="230" height="26" rx="3"/>'+TX(135,10,'Corrida: lo que avanzó el barril en una maniobra (máx. 3 m)','middle',8)+
  '<rect x="22" y="18" width="190" height="22" rx="2" fill="var(--soft,#eee)"/>'+TX(117,33,'testigo recuperado','middle',8)+TX(232,33,'pérdida','middle',7.5)+
  '<rect x="250" y="16" width="7" height="26" fill="var(--naranja,#ED6631)" stroke="none"/><rect x="13" y="16" width="7" height="26" fill="var(--naranja,#ED6631)" stroke="none"/>'+TX(16,56,'taco desde','middle',7.5)+TX(254,56,'taco hasta','middle',7.5)+TX(160,66,'Recuperación = testigo / (hasta − desde)','middle',8));
const FIG={flujo:svgFlujo,caja:svgCaja,corrida:svgCorrida,fract:svgFract,paralela:svgParalela,rqd:svgRqd,rqdclases:svgRqdClases,rotura:svgRot,jn:svgJn,tipo:svgTipo,alfa:svgAlfa,orient:svgOrient,esp:svgEsp,rug:svgRug,forma:svgForma,peine:svgPeine,jr:svgJr,cant:svgCant,ap:svgAp,esfer:svgEsf,pct:svgPct};
if(typeof window!=='undefined')window.FIG=FIG;

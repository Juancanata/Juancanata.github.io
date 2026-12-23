/* ---------- Figuras del manual de muestreo geotécnico de testigos ---------- */
(function(){
const {AG,NA,GR,VE,AR,RO,BE,S,T,L,R,D,C,ARW,WAR,NAR,DSH,FILL,COTA,ROT}=window.FC;
const F={},s8={s:8.5},g8={s:8.5,c:GR},ROCA=(o)=>' fill="'+AR+'" fill-opacity="'+(o||.28)+'"';

/* 1. Qué se puede muestrear */
F.mt_mapa=()=>{const X=22,W=46,H=44,fil=[
 ['Roca sana','UCS, triaxial, brasileño, PLT','A',(y)=>R(X,y,W,H,ROCA(.28))],
 ['Con vetillas o foliación','UCS y PLT, anotando el ángulo','A',(y)=>R(X,y,W,H,ROCA(.28))+[6,18,30].map(k=>L(X,y+k+10,X+W,y+k,' stroke="'+GR+'"')).join('')],
 ['Fractura natural','Corte directo, JRC, JCS, fricción','C',(y)=>R(X,y,W,H,ROCA(.28))+L(X,y+32,X+W,y+12,' stroke="'+NA+'" stroke-width="2.6"')],
 ['Falla o panizo','Humedad, límites, granulometría, corte','D',(y)=>R(X,y,W,H,' fill="url(#fcB)"')],
 ['Roca débil o arcillosa','Durabilidad, hinchamiento, UCS','E',(y)=>R(X,y,W,H,' fill="'+BE+'" fill-opacity=".3"')+[10,22,34].map(k=>L(X+4,y+k,X+W-8,y+k,' stroke="'+GR+'"'+DSH)).join('')],
 ['Roca descompuesta o suelo','Clasificación SUCS y corte','F',(y)=>R(X,y,W,H,' fill="url(#fcG)"')]];
 return S(360,300,T(X+W/2,14,'testigo','middle',{b:1})+T(334,14,'set','middle',{b:1})+fil.map((f,i)=>{const y=22+i*H;return f[3](y)+L(X+W+4,y+H/2,X+W+16,y+H/2)+T(X+W+22,y+19,f[0],null,{b:1})+T(X+W+22,y+32,f[1],null,g8)+C(334,y+H/2,11,' fill="'+NA+'" stroke="none"')+T(334,y+H/2+3.5,f[2],'middle',{b:1,c:'#fff'});}).join(''));};

/* 2. Leer la caja */
F.mt_caja=()=>{const c=(y)=>R(12,y,336,30,' stroke="'+GR+'"'),p=(x,y,w,o)=>R(x,y+3,w,24,ROCA(.28)+(o||'')),ok=(x,y,w,t)=>R(x,y+3,w,24,' fill="'+VE+'" fill-opacity=".25" stroke="'+VE+'" stroke-width="2.2"')+T(x+w/2,y+18.5,t,'middle',{b:1}),no=(x,y,w)=>R(x,y+3,w,24,' fill="'+RO+'" fill-opacity=".15" stroke="'+RO+'" stroke-width="2.2"')+L(x+4,y+7,x+w-4,y+23,' stroke="'+RO+'"')+L(x+4,y+23,x+w-4,y+7,' stroke="'+RO+'"'),tac=(x,y)=>R(x,y+2,7,26,FILL('currentColor',.75)),n=(x,y,t)=>C(x,y,8,' fill="'+NA+'" stroke="none"')+T(x,y+3,t,'middle',{b:1,c:'#fff',s:8.5});
 return S(360,262,c(10)+c(44)+c(78)+c(112)+
 p(16,10,60)+ok(78,10,92,'UCS')+p(172,10,38)+no(212,10,34)+tac(248,10)+no(257,10,34)+p(293,10,50)+
 p(16,44,30)+ok(48,44,150,'PLT (trozos)')+p(200,44,20)+p(222,44,18)+p(242,44,24)+p(268,44,76)+
 p(16,78,70)+ok(88,78,110,'')+L(134,105,152,81,' stroke="'+NA+'" stroke-width="2.6"')+T(106,96,'corte','middle',{b:1})+p(200,78,60)+no(262,78,60)+p(324,78,20)+
 p(16,112,80)+ok(98,112,120,'')+R(116,115,60,24,' fill="url(#fcB)" stroke="none"')+T(196,130,'falla','middle',{b:1})+p(220,112,124)+
 n(251,46,'1')+n(292,84,'2')+
 R(14,154,14,10,' fill="'+VE+'" fill-opacity=".25" stroke="'+VE+'" stroke-width="2"')+T(34,163,'Sirve: un trozo entero, de una sola corrida y de una sola roca')+
 R(14,172,14,10,' fill="'+RO+'" fill-opacity=".15" stroke="'+RO+'" stroke-width="2"')+T(34,181,'No sirve para resistencia')+
 n(24,202,'1')+T(38,205,'Cruza el taco: son dos corridas, y puede faltar roca en medio')+
 n(24,224,'2')+T(38,227,'Golpeado o rajado al sacarlo del barril')+
 T(14,252,'El taco negro separa una corrida de la siguiente',null,g8));};

/* 3. Plan de corte en HQ */
F.mt_corte=()=>{const k=3.3,x0=15,col={u:[NA,.35],t:[AG,.3],b:[VE,.3],p:[AR,.4],g:[GR,.35]};
 const fila=(y,ps)=>{let x=x0;return ps.map(([w,t,c])=>{const r=R(x,y,w*k,30,' fill="'+col[c][0]+'" fill-opacity="'+col[c][1]+'"')+(t?T(x+w*k/2,y+18.5,t,'middle',{b:1,s:w<12?8:9.5}):'');x+=w*k;return r;}).join('');};
 const le=(x,y,c,t)=>R(x,y-8,11,10,' fill="'+col[c][0]+'" fill-opacity="'+col[c][1]+'"')+T(x+16,y,t);
 return S(360,214,COTA(x0,16,x0+100*k,16,'','','')+T(180,10,'1 metro','middle',{b:1})+
 fila(23,[[20,'UCS','u'],[20,'UCS','u'],[20,'TX','t'],[20,'TX','t'],[20,'TX','t']])+
 fila(62,[[20,'TX','t'],[20,'TX','t'],[40,'Brasileño','b'],[5,'','g'],[15,'PLT','p']])+
 fila(104,[[65,'PLT, 10 trozos en total','p']])+
 le(15,158,'u','2 UCS: 40 cm')+le(190,158,'t','5 triaxial: 100 cm')+le(15,176,'b','10 discos: 40 cm')+le(190,176,'p','10 PLT: 80 cm')+le(15,194,'g','Lámina delgada: 5 cm')+T(190,194,'Total: 2.65 m',null,{b:1})+
 T(272,123,'misma roca','middle',g8));};

/* 4. Sesgo */
F.mt_sesgo=()=>{const X=u=>40+u*2.05,g=(u,m,s)=>Math.exp(-((u-m)**2)/(2*s*s)),Y=v=>150-v*104;let p='',q='M'+X(75)+' 150';for(let u=0;u<=145;u+=3)p+=(p?' L':'M')+X(u)+' '+Y(g(u,60,25)).toFixed(1);for(let u=75;u<=145;u+=3)q+=' L'+X(u)+' '+Y(g(u,60,25)).toFixed(1);q+=' L'+X(145)+' 150Z';
 return S(360,206,L(40,150,346,150,ARW)+L(40,150,40,30,ARW)+D(q,FILL(RO,.25))+D(p,' stroke="'+AG+'" stroke-width="2"')+
 L(X(60),150,X(60),40,' stroke="'+AG+'"'+DSH)+T(X(60),22,'promedio','middle',{b:1,c:AG})+T(X(60),33,'de la unidad','middle',{c:AG,s:8.5})+
 L(X(93),150,X(93),64,' stroke="'+RO+'"'+DSH)+T(X(93)+5,64,'promedio si solo mandas',null,{b:1,c:RO})+T(X(93)+5,76,'los trozos más bonitos',null,{b:1,c:RO})+
 T(X(17),164,'roca mala','middle',g8)+T(X(125),164,'roca buena','middle',g8)+T(193,180,'resistencia (UCS)','middle')+T(36,24,'cantidad',null)+
 T(180,200,'La roca mala es la que decide el diseño','middle',{b:1}));};

/* 5. Ángulo de la foliación */
F.mt_alfa=()=>{const X=a=>50+a*3,Y=u=>158-u*1.15,c=10,f=Math.tan(Math.PI/6);let p='';for(let a=0;a<=90;a+=1){const b=(90-a)*Math.PI/180;let v=100;const d=(1-f/Math.tan(b))*Math.sin(2*b);if(a>0&&a<90&&d>0)v=Math.min(100,2*c/d);p+=(p?' L':'M')+X(a)+' '+Y(v).toFixed(1);}
 const N=(x,a)=>{const w=20,h=36,y=182;const r=a*Math.PI/180;let s=R(x-w/2,y,w,h,ROCA(.28));for(let k=-3;k<=6;k++){if(a===0){if(k>=0&&k<4)s+=L(x-w/2+2.5+k*5,y,x-w/2+2.5+k*5,y+h,' stroke="'+GR+'"');}else if(a===90){if(k>=0&&k<6)s+=L(x-w/2,y+3+k*6,x+w/2,y+3+k*6,' stroke="'+GR+'"');}else{const dy=w/Math.tan(r),y1=y+k*11,y2=y1+dy;const cl=(yy)=>Math.max(y,Math.min(y+h,yy)),xa=x-w/2+(cl(y1)-y1)/dy*w,xb=x-w/2+(cl(y2)-y1)/dy*w;if(y2>y&&y1<y+h)s+=L(xa,cl(y1),xb,cl(y2),' stroke="'+GR+'"');}}return s+T(x,y+h+12,a+'°','middle',{b:1});};
 return S(360,246,L(50,158,340,158,ARW)+L(50,158,50,28,ARW)+D(p,' stroke="'+NA+'" stroke-width="2.4"')+T(46,20,'UCS',null,{b:1})+T(X(30),110,'mínimo','middle',{b:1,c:NA})+T(X(70),34,'rompe la roca','middle',g8)+T(X(52),134,'rompe por la foliación',null,g8)+
 T(195,173,'ángulo entre la foliación y el eje del testigo','middle',s8)+N(X(2),0)+N(X(30),30)+N(X(60),60)+N(X(88),90));};

/* 6. Fractura para corte directo */
F.mt_fractura=()=>S(360,214,
 T(14,14,'Lo que se manda',null,{b:1})+R(30,40,300,44,ROCA(.28))+L(167,84,193,40,' stroke="'+NA+'" stroke-width="3"')+
 [[92,14],[142,12],[206,12],[254,14]].map(q=>R(q[0],37,q[1],50,' fill="'+GR+'" fill-opacity=".35" stroke="none"')).join('')+
 COTA(31,98,166,98,'8 cm o más',98,111,'middle')+COTA(194,98,329,98,'8 cm o más',262,111,'middle')+
 L(222,28,300,28,NAR)+T(216,31,'hacia el fondo','end')+T(180,112,'','middle')+
 T(14,134,'La cara que se corta',null,{b:1})+D('M52 172 a38 24 0 1 0 76 0 a38 24 0 1 0 -76 0',ROCA(.28))+COTA(53,204,127,204,'',0,0)+T(90,176,'elipse','middle')+T(132,207,'largo = D ÷ sen α',null,{b:1})+
 T(150,152,'HQ a 60°: 7.3 cm')+T(150,166,'HQ a 45°: 9.0 cm')+T(150,180,'HQ a 30°: 12.7 cm, puede no entrar en la caja'));

/* 7. Zona de falla */
F.mt_falla=()=>{const y=26,h=42,P=(x,w,o)=>R(x,y,w,h,o),fr=(x,w)=>{let s='';for(let i=0;i<w/9;i++)s+=L(x+4+i*9,y,x+(i%2?10:-1)+i*9,y+h,' stroke="'+GR+'"');return s;};
 const K=(x1,x2,yy)=>D('M'+x1+' '+(y+h+5)+' v6 H'+x2+' v-6')+L((x1+x2)/2,y+h+11,(x1+x2)/2,yy,ARW);
 return S(360,206,P(12,86,ROCA(.28))+P(98,60,ROCA(.14))+fr(98,58)+P(158,58,' fill="url(#fcB)"')+P(216,60,ROCA(.14))+fr(216,58)+P(276,72,ROCA(.28))+
 T(55,18,'roca de caja','middle',{b:1})+T(187,18,'panizo','middle',{b:1})+T(312,18,'roca de caja','middle',{b:1})+T(128,18,'daño','middle',{b:1})+T(246,18,'daño','middle',{b:1})+
 K(14,96,96)+K(160,214,96)+K(218,274,96)+
 T(55,108,'UCS y PLT','middle')+T(55,120,'si hay trozo','middle',g8)+
 T(187,108,'Todo el material','middle',{b:1,c:NA})+T(187,120,'humedad, límites,','middle')+T(187,132,'granulometría,','middle')+T(187,144,'arcillas (DRX),','middle')+T(187,156,'corte residual','middle')+
 T(276,108,'PLT en fragmentos','middle')+T(276,120,'20 trozos','middle',g8)+
 T(180,180,'No mezcles las tres zonas en una sola bolsa','middle',{b:1})+T(180,194,'El panizo se sella apenas sale: su humedad también es un dato','middle',g8));};

/* 8. Niveles de protección */
F.mt_cuidado=()=>{const n=[['1. Normal','Roca dura que no cambia','Caja, sin golpes ni sol',VE],['2. Especial','La que va a ensayo o pierde humedad','Film bien pegado, aluminio y cinta',AR],['3. Crítico','Frágil, o sensible al agua o al frío','Lo anterior, más tubo partido y espuma',NA],['4. Como suelo','Se deshace al tocarla','Como Shelby: sellada, parada y al laboratorio',RO]];
 return S(360,214,n.map((f,i)=>{const y=10+i*50;return R(12,y,336,42,' rx="6" stroke="'+f[3]+'" fill="'+f[3]+'" fill-opacity=".1"')+R(12,y,7,42,' fill="'+f[3]+'" stroke="none"')+T(28,y+16,f[0],null,{b:1})+T(118,y+16,f[1])+T(118,y+31,f[2],null,g8);}).join(''));};

/* 9. Tiempo */
F.mt_tiempo=()=>{const h=[[34,'0','sale del','barril'],[108,'2 min','paño','húmedo'],[186,'15 min','film y','aluminio'],[258,'el mismo','parafina','y rótulo'],[326,'lo antes','posible','al lab.']];
 return S(360,122,L(20,48,350,48,' stroke="'+NA+'" stroke-width="3" marker-end="url(#fcN)"')+h.map((q,i)=>C(q[0],48,6,' fill="'+NA+'" stroke="none"')+T(q[0],i===3?22:33,q[1],'middle',{b:1})+(i===3?T(q[0],33,'día','middle',{b:1}):'')+T(q[0],68,q[2],'middle')+T(q[0],80,q[3],'middle')).join('')+T(180,108,'Para roca débil, arcillosa o panizo. La roca dura puede esperar al final del turno.','middle',g8));};

/* 10. Rótulo y taco */
F.mt_rotulo=()=>S(360,212,
 R(12,12,210,136,' rx="6" fill="var(--card,#fff)" stroke-width="1.6"')+C(26,26,4)+T(118,30,'SH-01 · M-05','middle',{b:1,s:12})+
 [['Desde – hasta','45.22 – 45.48 m'],['Unidad','UG-2, caliza'],['Material','Fractura J1, α 55°'],['Ensayo','Corte directo, 3 esfuerzos'],['Fecha y turno','12/12, día'],['Tomó','J. R.']].map((q,i)=>T(22,50+i*15,q[0],null,g8)+T(94,50+i*15,q[1],null,{b:1})).join('')+
 L(236,40,236,120,NAR)+T(246,62,'La flecha va')+T(246,74,'sobre la muestra')+T(246,86,'y apunta al')+T(246,98,'fondo del pozo',null,{b:1})+
 R(12,164,336,34,' stroke="'+GR+'"')+R(16,167,96,28,ROCA(.28))+R(114,167,132,28,' fill="'+NA+'" fill-opacity=".2" stroke="'+NA+'" stroke-width="1.8"')+T(180,178,'M-05 · 45.22–45.48','middle',{b:1,s:8.5})+T(180,190,'corte directo · 12/12','middle',s8)+R(248,167,96,28,ROCA(.28))+T(180,209,'Taco del mismo largo en el hueco de la caja','middle',g8));

/* 11. Cuántos ensayos */
F.mt_cuantos=()=>{const d=[[10,5],[15,7],[20,10],[25,14],[30,18],[40,30]],y=n=>158-n*4;
 return S(360,206,L(44,158,346,158)+d.map((q,i)=>{const x=60+i*48;return R(x,y(q[1]),30,q[1]*4,' fill="'+AG+'" fill-opacity=".45"')+T(x+15,y(q[1])-5,q[1],'middle',{b:1})+T(x+15,171,q[0]+' %','middle');}).join('')+
 L(44,y(5),346,y(5),' stroke="'+NA+'"'+DSH)+T(44,16,'ensayos UCS por unidad',null,{b:1})+L(44,31,62,31,' stroke="'+NA+'"'+DSH)+T(68,34,'mínimo sugerido por ISRM: 5',null,{c:NA})+T(195,186,'dispersión de la unidad (coeficiente de variación)','middle')+T(195,200,'roca pareja a la izquierda, roca muy variable a la derecha','middle',g8));};

/* 12. Sondaje de ejemplo */
F.mt_sondaje=()=>{const Y=m=>26+m*2.2,u=[[0,18,'url(#fcG)','UG-1','descompuesta R0–R1'],[18,70,AR,'UG-2','caliza R3–R4'],[70,74,'url(#fcB)','',''],[74,120,GR,'UG-3','intrusivo R5']];
 const m=[[6.2,'M-01','clasificación y corte',40],[24.4,'M-02 y M-03','UCS y PLT vecino',78],[38.1,'M-04','triaxial, 5 probetas',108],[45.2,'M-05 a M-07','corte directo J1',132],[71.3,'M-08','panizo: set completo',182],[88.4,'M-09','UCS con módulo',222],[88.7,'M-10','brasileño, 10 discos',246]];
 return S(360,304,T(70,14,'SH-01, HQ','middle',{b:1})+u.map(q=>R(50,Y(q[0]),40,(q[1]-q[0])*2.2,q[2][0]==='u'?' fill="'+q[2]+'"':' fill="'+q[2]+'" fill-opacity=".28"')+T(44,Y(q[0])+4,q[0]+' m','end',s8)).join('')+T(44,Y(120)+4,'120 m','end',s8)+
 [[6,'UG-1'],[40,'UG-2'],[98,'UG-3']].map(q=>R(56,Y(q[0])-2,28,13,' fill="var(--card,#fff)" stroke="none" rx="2"')+T(70,Y(q[0])+8,q[1],'middle',{b:1})).join('')+
 m.map(q=>C(90,Y(q[0]),3.4,FILL(NA))+D('M94 '+Y(q[0])+' L130 '+q[3]+' H150',' stroke="'+NA+'"')+T(156,q[3]+3.5,q[1],null,{b:1})+T(232,q[3]+3.5,q[2],null,s8)).join('')+
 T(100,Y(72)-7,'',null)+T(156,276,'Falla de 70 a 74 m: poca, y la más importante',null,{s:8.5,c:NA,b:1}));};
window.FIG=Object.assign(window.FIG||{},F);
})();

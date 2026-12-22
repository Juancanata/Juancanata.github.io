/* ---------- Figuras del manual de muestras y ensayos de laboratorio ---------- */
(function(){
const {AG,NA,GR,VE,RO,AR,S,T,L,R,D,C,ARW,WAR,NAR,DSH,FILL,COTA,ROT}=window.FC;
const F={};
/* 1. Elegir el trozo */
F.lb_elegir=()=>S(360,190,
 T(14,16,'En la caja',null,{b:1})+R(14,24,332,34,' fill="'+AR+'" fill-opacity=".22"')+[70,96,120].map(x=>L(x,24,x-4,58)).join('')+L(262,24,268,58)+L(300,24,296,58)+
 R(128,24,134,34,' stroke="'+NA+'" stroke-width="2.4"')+T(195,45,'trozo sano','middle',{b:1})+T(43,72,'fracturado','middle',{s:8.5})+
 L(195,60,195,86,ARW)+
 R(72,94,216,40,' fill="'+AR+'" fill-opacity=".3"')+L(106,90,106,138,DSH+' stroke="'+RO+'"')+L(254,90,254,138,DSH+' stroke="'+RO+'"')+T(180,117,'probeta','middle',{b:1})+T(89,117,'corte','middle',{s:8.5})+T(271,117,'corte','middle',{s:8.5})+
 COTA(107,146,253,146,'L = 2 a 2.5 × D',180,159,'middle')+COTA(300,95,300,133,'D',306,118)+
 T(180,180,'HQ (D = 63.5 mm): probeta de 13–16 cm; mandar 20 cm o más','middle')
);
/* 2. Embalar */
F.lb_embalar=()=>S(360,200,
 C(100,98,84,' fill="'+GR+'" fill-opacity=".12"')+C(100,98,66,' fill="'+AR+'" fill-opacity=".15"')+C(100,98,54,' fill="var(--card,#fff)" stroke="'+NA+'" stroke-width="3"')+C(100,98,46,' stroke="'+AG+'" stroke-width="3"')+C(100,98,40,' fill="'+AR+'" fill-opacity=".45"')+T(100,101,'testigo','middle',{b:1})+
 ROT(208,40,146,103,'1. Film plástico','guarda la humedad')+ROT(208,76,153,112,'2. Parafina o aluminio','si se degrada')+ROT(208,112,164,122,'3. Espuma o burbuja','contra golpes')+ROT(208,148,177,132,'4. Tubo PVC o caja','rígido y rotulado')+
 T(100,196,'corte del paquete','middle',{s:8.5,c:GR})
);
/* 3. Cadena */
F.lb_cadena=()=>{const B=(x,y,a,b,n)=>R(x,y,96,40,' rx="5"')+C(x+10,y+2,8,' fill="'+NA+'" stroke="none"')+T(x+10,y+5,n,'middle',{b:1,c:'#fff',s:8.5})+T(x+48,y+19,a,'middle',{b:1})+T(x+48,y+31,b,'middle',{s:8.5});
 return S(360,140,B(14,12,'Elegir','foto y rótulo','1')+L(110,32,130,32,ARW)+B(132,12,'Embalar','el mismo día','2')+L(228,32,248,32,ARW)+B(250,12,'Entregar','lista firmada','3')+
 L(298,52,298,78,ARW)+B(250,80,'Ensayar','ficha del lab.','4')+L(250,100,230,100,ARW)+B(132,80,'Revisar','QA/QC','5')+L(132,100,112,100,ARW)+B(14,80,'Guardar','resto y datos','6'));};
/* 4. Roturas UCS */
F.lb_roturas=()=>{const P=(x,l,t,c,ok)=>R(x-20,30,40,86,' fill="'+AR+'" fill-opacity=".25"')+D(l,' stroke="'+NA+'" stroke-width="2"')+L(x,8,x,27,ARW)+T(x,134,t,'middle')+T(x,146,c,'middle')+T(x,160,ok,'middle',{b:1,c:ok==='válida'?VE:RO});
 return S(360,170,P(50,'M44 30 L42 116 M56 30 L58 116 M50 50 L49 116','Fisuras','verticales','válida')+P(136,'M118 104 L154 44','Corte','inclinado','válida')+P(222,'M202 30 L222 70 L242 30 M202 116 L222 76 L242 116','Conos','','válida')+P(308,'M288 58 L328 82','Por una','fractura previa','no es matriz')+L(288,58,328,82,' stroke-width="4" stroke="'+GR+'" stroke-opacity=".5"'));};
/* 5. PLT */
F.lb_plt=()=>{const K=(x,y,a)=>a==='d'?D('M'+(x-9)+' '+(y-20)+' L'+(x+9)+' '+(y-20)+' L'+x+' '+y+'Z',FILL('currentColor')):D('M'+(x-9)+' '+(y+20)+' L'+(x+9)+' '+(y+20)+' L'+x+' '+y+'Z',FILL('currentColor'));
 return S(360,200,T(90,14,'Diametral','middle',{b:1})+R(30,60,120,44,' fill="'+AR+'" fill-opacity=".3"')+K(90,59,'d')+K(90,105,'u')+COTA(160,61,160,103,'D',166,86)+COTA(31,136,89,136,'L > 0.5 D',60,150,'middle')+
 T(268,14,'Axial','middle',{b:1})+R(238,56,60,50,' fill="'+AR+'" fill-opacity=".3"')+K(268,55,'d')+K(268,107,'u')+COTA(308,57,308,105,'D',314,85)+COTA(239,140,297,140,'W',268,153,'middle')+T(268,168,'0.3 W &lt; D &lt; W','middle',{b:1})+
 T(180,192,'La rotura debe pasar por las dos puntas','middle',{b:1,c:NA}));};
/* 6. Triaxial: círculos de Mohr */
F.lb_mohr=()=>{const k=1.32,x0=46,y0=190,c=18.79,ph=44.44*Math.PI/180;const cir=[[5,118],[10,146],[20,203]].map(p=>{const a=x0+p[0]*k,b=x0+p[1]*k,r=(b-a)/2;return D('M'+a+' '+y0+' A'+r+' '+r+' 0 0 1 '+b+' '+y0,' stroke="'+AG+'" stroke-width="1.5"');}).join('');
 const yy=s=>y0-(c+s*Math.tan(ph))*k;return S(360,225,L(x0,y0,344,y0,ARW)+L(x0,y0,x0,28,ARW)+cir+L(x0,yy(0),x0+112*k,yy(112),' stroke="'+NA+'" stroke-width="2"')+
 T(344,206,'esfuerzo normal (MPa)','end')+T(40,22,'corte (MPa)')+COTA(34,y0,34,yy(0),'c',28,182,'end')+
 T(210,52,'φ = 44°',null,{b:1,c:NA})+T(210,64,'c = 18.8 MPa',null,{b:1,c:NA})+T(116,219,'La recta debe tocar casi todos los círculos')+T(x0+118*k,186,'118','middle',{s:8})+T(x0+146*k,186,'146','middle',{s:8})+T(x0+203*k,186,'203','middle',{s:8}));};
/* 7. Corte directo */
F.lb_corte=()=>{let p='M40 170';for(let i=0;i<=120;i+=3){const t=i/120;const v=t<.25?t/.25*(2-t/.25)*100:70+30*Math.exp(-(t-.25)*7);p+=' L'+(40+i)+' '+(170-v).toFixed(1);}
 const X=s=>216+s*.3,Y=t=>170-t*.45;return S(360,212,L(40,170,172,170,ARW)+L(40,170,40,44,ARW)+D(p,' stroke="'+NA+'" stroke-width="2"')+T(74,62,'pico',null,{b:1})+T(126,88,'residual',null,{b:1})+T(106,186,'desplazamiento','middle')+T(34,36,'corte')+
 L(216,170,350,170,ARW)+L(216,170,216,44,ARW)+L(X(0),Y(23),X(400),Y(257.8),' stroke="'+NA+'" stroke-width="2"')+L(X(0),Y(8),X(400),Y(216),' stroke="'+AG+'" stroke-width="2"')+
 [[100,82],[200,140],[400,258]].map(q=>C(X(q[0]),Y(q[1]),3,FILL(NA))).join('')+[[100,60],[200,112],[400,216]].map(q=>C(X(q[0]),Y(q[1]),3,FILL(AG))).join('')+
 T(262,84,'pico',null,{c:NA,b:1})+T(300,132,'residual',null,{c:AG,b:1})+T(282,186,'esfuerzo normal','middle')+T(210,36,'corte')+T(180,206,'Mínimo 3 puntos, con esfuerzos normales parecidos a los del diseño','middle',{s:8.5}));};
window.FIG=Object.assign(window.FIG||{},F);
})();

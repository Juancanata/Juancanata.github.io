/* Figuras del manual de piezómetros de cuerda vibrante */
(function(){
const {AG,NA,GR,VE,AR,RO,BE,S,T,L,R,D,C,ARW,WAR,NAR,DSH,FILL,COTA,SUELO,HUECO,AGUA,NIVEL,GRAVA,BENT,GROUT,ROT,TAB}=window.FC;
const F={},cd=' fill="var(--card,#fff)"';
const SEN=(x,y,arr)=>R(x,y,10,24,' rx="2" fill="'+NA+'"')+R(x+2,arr?y-6:y+24,6,6,FILL(GR));      // sensor: arr = filtro hacia arriba
const CAB=(d)=>D(d,' stroke="'+NA+'" stroke-width="1.8"');
/* 1. principio: presión y frecuencia */
F.cv_principio=()=>{const on=(x,y,w,n,a)=>{let d='M'+x+' '+y;const p=w/n;for(let i=0;i<n;i++)d+=' q'+p/4+' '+(-a)+' '+p/2+' 0 q'+p/4+' '+a+' '+p/2+' 0';return D(d,' stroke="'+NA+'" stroke-width="1.6"');};
 const c=(x,t,n,h,r)=>R(x,34,150,96,' rx="8" stroke="'+GR+'"')+T(x+75,26,t,'middle',{b:1})+AGUA(x+10,122-h,16,h)+R(x+10,44,16,78)+on(x+40,82,98,n,12)+T(x+89,60,r,'middle',{s:8.5,c:GR})+T(x+89,116,n>6?'Dígitos altos':'Dígitos bajos','middle',{b:1});
 return S(360,164,c(16,'Poca agua',10,18,'cuerda tensa: vibra rápido')+c(194,'Mucha agua',5,68,'cuerda floja: vibra lento')+T(180,150,'Dígitos = frecuencia² ÷ 1000. Si la presión sube, los dígitos bajan','middle',{b:1,s:9}));};
/* 2. tres formas de instalar */
F.cv_metodos=()=>{const p=(x,t,b)=>HUECO(x,x+44,44,206)+b+T(x+22,16,t,'middle',{b:1});
 return S(360,262,SUELO(10,44,340,176)+
 p(40,'A. Todo grout',GROUT(41,44,42,161)+CAB('M62 30 V150')+SEN(57,150))+
 p(158,'B. Con arena',GROUT(159,44,42,62)+BENT(159,106,42,26)+R(159,132,42,60,' fill="url(#fcG)" stroke="none"')+BENT(159,192,42,13)+CAB('M180 30 V150')+SEN(175,150))+
 p(276,'C. Dentro de PVC',R(290,28,16,166,cd)+AGUA(291,96,14,98)+CAB('M298 22 V150')+SEN(293,150)+GROUT(277,44,12,60)+GROUT(307,44,12,60)+BENT(277,104,12,24)+BENT(307,104,12,24)+GRAVA(277,128,12,77)+GRAVA(307,128,12,77)+R(290,28,16,166))+
 T(62,236,'El grout sella y','middle',{s:8.5})+T(62,247,'transmite la presión','middle',{s:8.5})+T(180,236,'Arena, sello arriba','middle',{s:8.5})+T(180,247,'y abajo, y grout','middle',{s:8.5})+T(298,236,'Sensor colgado:','middle',{s:8.5})+T(298,247,'se puede sacar','middle',{s:8.5}));};
/* 3. colores y resistencia */
F.cv_cables=()=>{const w=(y,c,t,b)=>L(96,y,150,y,' stroke="'+c+'" stroke-width="5"'+(b?'':''))+(b?L(96,y,150,y,' stroke="'+GR+'" stroke-width="6"')+L(96,y,150,y,' stroke="'+c+'" stroke-width="4"'):'')+T(156,y+3,t,null,{b:1});
 return S(360,158,R(10,44,86,72,' rx="10" fill="'+GR+'" fill-opacity=".25"')+T(53,83,'Cable','middle')+
 w(50,'#C0392B','Rojo')+w(68,'#222','Negro',2)+w(92,'#fff','Blanco',1)+w(110,'#3E8E5A','Verde')+
 D('M204 47 h10 v24 h-10',' stroke-width="1"')+T(222,57,'Bobina: cerca de 180 Ω',null,{b:1})+T(222,68,'+ el cable (0.1 Ω por metro)',null,{s:8.5,c:GR})+
 D('M204 89 h10 v24 h-10',' stroke-width="1"')+T(222,99,'Termistor: 3000 Ω a 25 °C',null,{b:1})+T(222,110,'cerca de 6000 Ω a 10 °C',null,{s:8.5,c:GR})+
 L(96,128,150,128,' stroke="'+GR+'" stroke-width="1.6"')+T(156,131,'Malla: a tierra, no se lee')+T(180,152,'Entre pares distintos o contra la malla: resistencia infinita','middle',{b:1,s:9})+T(180,20,'Colores usuales. Confirma con el certificado del sensor','middle',{s:9,c:GR}));};
/* 4. lectura cero */
F.cv_cero=()=>S(360,214,SUELO(10,50,340,158)+HUECO(70,130,50,200)+AGUA(71,140,58,60)+NIVEL(71,129,140)+CAB('M100 20 V98')+SEN(95,98)+CAB('M100 20 C130 6 200 6 226 26')+R(226,18,86,40,' rx="6"'+cd)+T(269,34,'9 310','middle',{b:1,s:12})+T(269,48,'9.8 °C','middle',{s:9})+
 ROT(160,96,107,108,'Sensor justo encima del agua')+T(160,107,'solo lo aprieta el aire',null,{s:8.5,c:GR})+ROT(160,134,130,140,'Agua del pozo')+
 T(160,166,'1. Espera 15–20 min',null,{b:1})+T(160,178,'2. Anota dígitos y temperatura')+T(160,190,'3. Anota la presión del aire'));
/* 5. amarre */
F.cv_amarre=()=>S(360,262,R(120,14,30,236,cd)+R(120,14,30,236)+[40,92,200,236].map(y=>R(116,y,46,7,FILL(BE))).join('')+
 CAB('M156 14 V100 C156 116 190 112 190 130 C190 150 160 150 160 166')+R(153,128,14,38,' rx="3" fill="'+NA+'"')+R(156,119,8,9,FILL(GR))+R(116,138,56,6,FILL(BE))+R(116,156,56,6,FILL(BE))+
 ROT(212,34,162,44,'Cinta o precinto','cada 1.5 a 3 m, sin apretar el cable')+ROT(212,86,159,80,'Marca de profundidad','cada metro en el cable')+ROT(212,122,166,122,'Filtro','hacia arriba si lo pide la ficha')+ROT(212,152,168,150,'Sensor','no aprietes sobre el filtro')+ROT(212,186,186,142,'Holgura del cable','para que no jale el sensor')+
 ROT(108,60,120,64,'Tubo guía de PVC','queda en el pozo','i')+ROT(108,224,120,226,'El grout baja','por dentro','i')+D('M135 180 V246',WAR));
/* 6. secuencia */
F.cv_pasos=()=>{const p=(x,n,t,t2,b)=>HUECO(x,x+42,40,196)+b+T(x+21,214,n+'. '+t,'middle',{b:1,s:9})+T(x+21,225,t2,'middle',{s:8.5,c:GR})+(1?'':'');
 const g=(x,s)=>R(x+15,24,8,158,cd)+R(x+15,24,8,158)+CAB('M'+(x+30)+' 24 V136')+R(x+26,136,8,20,' rx="2" fill="'+NA+'"');
 const cas=(x,h)=>R(x+2,30,3,h,FILL('currentColor'))+R(x+37,30,3,h,FILL('currentColor'));
 return S(360,234,SUELO(6,40,348,162)+
 p(20,1,'Bajar','tubo + sensor',cas(20,160)+AGUA(26,92,31,103)+g(20)+L(66,60,66,96,NAR))+
 p(112,2,'Leer','¿coincide el agua?',cas(112,160)+AGUA(118,92,31,103)+g(112)+T(162,120,'✓',null,{c:VE,b:1,s:15}))+
 p(204,3,'Bombear','de abajo a arriba',cas(204,160)+AGUA(210,92,31,50)+GROUT(210,140,31,55)+g(204)+L(223,60,223,176,WAR))+
 p(296,4,'Sacar casing','sin girar, rellenar',cas(296,70)+GROUT(297,48,40,147)+g(296)+L(348,90,348,54,NAR)));};
/* 7. presión del grout */
F.cv_rango=()=>S(360,206,SUELO(10,40,340,160)+HUECO(60,104,40,192)+GROUT(61,40,42,151)+CAB('M82 24 V150')+SEN(77,150)+COTA(46,42,46,162,'',0,0)+T(40,104,'H','end',{b:1,s:12})+T(40,116,'vertical','end',{s:8.5,c:GR})+
 L(130,162,96,162,NAR)+T(134,165,'P = 9.81 × densidad × H',null,{b:1})+
 TAB(134,52,[90,110],16,[['Rango del sensor','H máxima de grout'],['350 kPa','27 m'],['700 kPa','55 m'],['1 000 kPa','79 m'],['2 000 kPa','158 m']])+T(134,146,'con grout de 1.29 g/cm³',null,{s:8.5,c:GR}));
/* 8. pozo inclinado */
F.cv_inclinado=()=>{const x0=80,y0=44,a=65*Math.PI/180,u=[Math.cos(a),Math.sin(a)],p=(s,o)=>[x0+u[0]*s-u[1]*(o||0),y0+u[1]*s+u[0]*(o||0)],A=p(0,0),B=p(170,0),N=p(102,0);
 return S(360,232,SUELO(10,44,340,182)+L(A[0],A[1],p(184)[0],p(184)[1],' stroke="var(--card,#fff)" stroke-width="16" stroke-linecap="butt"')+L(A[0],A[1],p(184)[0],p(184)[1],' stroke="'+GR+'" stroke-width="16" stroke-opacity=".25" stroke-linecap="butt"')+L(A[0],A[1],B[0],B[1],' stroke="'+NA+'" stroke-width="1.8"')+C(B[0],B[1],6,FILL(NA))+
 L(x0,y0,x0,B[1],DSH)+L(x0,B[1],B[0],B[1],DSH)+COTA(56,46,56,B[1],'',0,0)+T(50,124,'56.19 m','end',{b:1})+T(50,135,'vertical','end',{s:8.5,c:GR})+
 T(p(70,-26)[0]+4,p(70,-26)[1],'62 m por el pozo',null,{b:1})+NIVEL(N[0]-10,N[0]+64,N[1])+T(N[0]+70,N[1]+3,'Nivel equivalente',null,{c:AG,b:1})+COTA(B[0]+24,N[1]+2,B[0]+24,B[1],'',0,0)+T(B[0]+31,(N[1]+B[1])/2+4,'columna de agua = P ÷ 9.81')+
 D('M'+(x0+30)+' 44 A30 30 0 0 1 '+p(30)[0]+' '+p(30)[1])+T(x0+34,60,'65°')+T(204,72,'Vertical = largo × sen(65°)',null,{b:1})+T(204,84,'62 × 0.906 = 56.19 m'));};
/* 9. curva típica */
F.cv_curva=()=>S(360,196,L(44,20,44,160,'')+L(44,160,344,160,ARW)+L(44,20,44,14,ARW)+T(38,24,'Presión','end',{s:9})+T(338,174,'Tiempo','end',{s:9})+
 L(44,122,340,122,' stroke="'+AG+'"'+DSH)+T(340,108,'presión real del agua','end',{c:AG,s:9})+
 D('M44 158 L70 122 L96 122 L128 46 C150 46 160 60 178 86 C200 112 230 121 336 122',' stroke="'+NA+'" stroke-width="2.4"')+
 T(72,114,'1',null,{b:1})+T(110,72,'2','end',{b:1})+T(132,40,'3',null,{b:1})+T(196,96,'4',null,{b:1})+T(262,136,'5',null,{b:1})+
 T(44,188,'1 baja al agua · 2 bombeo · 3 grout líquido · 4 fragua · 5 estable',null,{s:9}));
/* 10. varios sensores */
F.cv_varios=()=>S(360,262,SUELO(10,40,340,216)+HUECO(120,184,40,246)+GROUT(121,40,62,205)+R(146,18,12,222,cd)+R(146,18,12,222)+
 [[100,166],[160,134],[214,166]].map(([y,x],i)=>CAB('M'+x+' 18 V'+y)+R(x-5,y,10,20,' rx="2" fill="'+NA+'"')).join('')+
 [70,130,190].map(y=>D('M126 '+y+' q8 -8 20 0 M158 '+y+' q12 -8 20 0',' stroke="'+BE+'" stroke-width="2"')).join('')+
 ROT(214,20,167,28,'Cables repartidos','alrededor del tubo')+ROT(214,76,178,70,'Centrador','separa los cables de la pared')+ROT(214,112,172,110,'S-03 · el de arriba')+ROT(112,172,128,170,'S-02','','i')+ROT(214,226,172,224,'S-01 · el más profundo')+ROT(214,152,184,152,'Grout entre sensores','es el sello: sin huecos'));
/* 11. superficie */
F.cv_superficie=()=>S(360,196,SUELO(10,120,340,70)+HUECO(60,96,120,188)+GROUT(61,120,34,67)+R(46,104,64,16,' fill="'+GR+'" fill-opacity=".4"')+R(56,62,44,42,' rx="3"'+cd)+T(78,86,'Protector','middle',{s:8.5})+CAB('M78 176 V104 M100 96 C120 96 112 138 130 138 H232 V108')+R(204,36,86,72,' rx="5"'+cd)+T(247,54,'Caja con','middle')+T(247,66,'registrador','middle')+R(214,78,66,20,' rx="3" fill="'+VE+'" fill-opacity=".25"')+T(247,91,'S-01  S-02','middle',{s:8.5})+
 L(276,108,276,166,' stroke="'+VE+'" stroke-width="2"')+L(266,166,286,166,' stroke="'+VE+'" stroke-width="2"')+L(270,171,282,171,' stroke="'+VE+'" stroke-width="2"')+T(292,160,'Puesta a tierra',null,{b:1})+T(292,171,'contra rayos',null,{s:8.5,c:GR})+
 L(160,154,160,141,ARW)+T(130,164,'Cable en zanja')+T(130,174.5,'dentro de tubo corrugado',null,{s:8.5,c:GR})+ROT(120,30,86,60,'Código a la vista','','')+T(14,60,'Etiqueta en',null,{s:8.5})+T(14,70,'cada cable',null,{s:8.5}));
window.FIG=Object.assign(window.FIG||{},F);
})();

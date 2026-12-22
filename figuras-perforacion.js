/* ---------- Figuras del manual de supervisión de la perforación ---------- */
(function(){
const {AG,NA,GR,VE,RO,AR,S,T,L,R,D,C,ARW,WAR,NAR,DSH,FILL,COTA,SUELO,HUECO,AGUA,NIVEL,GRAVA,BENT,GROUT,TUBO,ROT}=window.FC;
const F={};

/* 1. Plataforma en planta */
F.pf_plataforma=()=>S(360,240,
 R(14,14,250,212,' rx="8" stroke-dasharray="7 4"')+
 R(104,72,64,84,' rx="4" fill="'+NA+'" fill-opacity=".25" stroke="'+NA+'"')+T(136,112,'Perforadora','middle',{b:1})+C(136,62,6,FILL('currentColor'))+
 R(30,28,52,34,' rx="3"')+T(56,43,'Tubería','middle')+T(56,54,'en caballete','middle',{s:8.5})+
 R(188,28,62,46,' fill="'+AG+'" fill-opacity=".25"')+T(219,48,'Poza de','middle')+T(219,59,'lodos','middle')+
 D('M142 62 C160 48 172 48 187 48',WAR)+
 R(30,84,46,40,' rx="3"')+T(53,101,'Logueo','middle')+T(53,112,'y cajas','middle')+
 R(188,96,62,34,' rx="3"')+T(219,111,'Bomba y','middle')+T(219,122,'mezclador','middle')+
 R(30,176,60,36,' rx="3"')+T(60,191,'Extintor y','middle')+T(60,202,'botiquín','middle')+
 R(188,176,62,36,' rx="3"')+T(219,191,'Combustible','middle')+T(219,202,'con bandeja','middle')+
 C(136,62,26,' stroke="'+RO+'"'+DSH)+
 T(136,172,'Círculo rojo:','middle',{c:RO,b:1})+T(136,183,'zona de rotación,','middle',{s:8.5})+T(136,193,'nadie con ropa','middle',{s:8.5})+T(136,203,'suelta','middle',{s:8.5})+
 T(276,100,'Borde con berma')+T(276,111,'o malla')+L(273,102,265,104,ARW)+
 T(276,160,'Salida libre')+T(276,171,'para evacuar')+L(266,186,300,186,' stroke="'+VE+'" stroke-width="3"')+D('M298 179 L312 186 L298 193Z',FILL(VE))
);

/* 2. Casing telescópico */
F.pf_casing=()=>S(360,330,
 R(10,50,340,90,FILL(AR,.22))+R(10,140,340,60,FILL(GR,.22))+R(10,200,340,124,' fill="url(#fcT)" stroke="none"')+L(10,50,350,50,' stroke-width="1.6"')+
 R(100,50,90,98,FILL('var(--card,#fff)'))+R(110,148,70,62,FILL('var(--card,#fff)'))+R(122,210,46,108,FILL('var(--card,#fff)'))+
 L(122,318,168,318,' stroke="'+GR+'"')+
 TUBO(100,34,90,114,5)+TUBO(110,28,70,184,4)+TUBO(124,20,42,286,3)+R(122,306,46,6,FILL(NA))+
 T(18,66,'Relleno o')+T(18,77,'suelo suelto')+T(18,156,'Roca alterada')+T(18,216,'Roca sana')+
 ROT(212,82,191,82,'Casing PW')+ROT(212,128,181,128,'Casing HW')+ROT(212,176,167,176,'Tubería HQ')+
 ROT(212,214,181,211,'Zapata empotrada','en roca firme')+
 ROT(212,262,169,262,'Pozo abierto HQ')+ROT(212,310,169,309,'Corona')
);

/* 3. Cuenta de profundidad */
F.pf_fondo=()=>S(360,270,
 SUELO(10,70,340,194)+HUECO(118,152,70,250)+TUBO(124,30,22,206,3)+R(121,222,28,24,' fill="'+NA+'" fill-opacity=".8"')+
 COTA(100,30,100,69,'',0,0)+T(94,46,'Sobrante','end',{b:1})+T(94,57,'(se mide)','end',{s:8.5,c:GR})+
 COTA(100,71,100,246,'',0,0)+T(94,156,'Profundidad','end',{b:1})+T(94,167,'del fondo','end')+
 COTA(172,30,172,221,'',0,0)+T(178,120,'Tubos')+T(178,131,'(cantidad × 3.00 m')+T(178,142,'o medida real)')+
 COTA(172,223,172,246,'',0,0)+T(178,237,'Barril con corona',null)+
 T(178,30,'Fondo =',null,{b:1})+T(178,42,'tubos + barril − sobrante')
);

/* 4. Retorno */
F.pf_retorno=()=>{const P=(x,t,per)=>HUECO(x,x+54,60,230)+TUBO(x+14,22,26,196,3)+R(x+11,214,32,8,FILL(NA))+L(x+27,26,x+27,206,WAR)+
 (per?L(x+48,226,x+48,154,WAR)+L(x+5,226,x+5,154,WAR)+L(x+54,150,x+86,140,WAR)+L(x+54,158,x+86,162,WAR)+D('M'+(x+56)+' 128 L'+(x+92)+' 172',' stroke="'+RO+'"')+D('M'+(x+58)+' 146 L'+(x+94)+' 186',' stroke="'+RO+'"')
 :L(x+48,226,x+48,46,WAR)+L(x+5,226,x+5,46,WAR))+T(x+27,14,t,'middle',{b:1});
 return S(360,262,SUELO(10,60,340,176)+P(50,'Retorno 100 %',false)+P(210,'Pérdida de retorno',true)+
 T(120,50,'sale lo mismo')+T(120,94,'El agua sube')+T(120,105,'por el anular')+T(286,52,'no sale agua')+T(77,252,'terreno cerrado','middle',{s:8.5})+T(250,252,'fractura abierta: anotar profundidad','middle',{s:8.5}));};

/* 5. Recuperación de una corrida */
F.pf_corrida=()=>S(360,170,
 R(20,34,300,26,' rx="3" fill="'+GR+'" fill-opacity=".12"')+T(20,26,'Avance perforado: 1.50 m',null,{b:1})+
 R(20,90,252,26,' rx="3" fill="'+AR+'" fill-opacity=".35"')+[80,124,150,214].map(x=>L(x,90,x+6,116,'')).join('')+T(20,82,'Testigo recuperado: 1.26 m',null,{b:1})+
 R(272,90,48,26,' stroke="'+RO+'"'+DSH)+T(296,107,'falta','middle',{c:RO})+
 T(20,140,'Recuperación = 1.26 ÷ 1.50 = 84 %',null,{b:1})+T(20,154,'Perdido: 0.24 m. Escribir dónde se cree que falta y por qué.')
);

/* 6. Tubería atrapada */
F.pf_atrapada=()=>{const P=(x,t)=>HUECO(x,x+50,44,196)+TUBO(x+13,24,24,150,3)+R(x+10,170,30,7,FILL(NA))+T(x+25,14,t,'middle',{b:1});
 return S(360,232,SUELO(10,44,340,158)+P(34,'Derrumbe')+P(155,'Finos asentados')+P(276,'Desviación')+
 [[38,128],[43,136],[37,144],[76,126],[80,134],[75,142],[79,150],[40,152]].map(p=>D('M'+p[0]+' '+p[1]+' l5 -3 l4 4 l-3 5 l-6 -1z',FILL(GR))).join('')+
 GRAVA(156,130,12,64)+GRAVA(192,130,12,64)+GRAVA(156,178,48,17)+
 D('M326 90 q10 14 0 30',' stroke="'+RO+'" stroke-width="2.4"')+D('M276 130 q-6 14 0 28',' stroke="'+RO+'" stroke-width="2.4"')+
 T(59,216,'cae la pared','middle',{s:8.5})+T(180,216,'sin circulación','middle',{s:8.5})+T(301,216,'roce y torque alto','middle',{s:8.5}));};

/* 7. Collar: azimut e inclinación */
F.pf_collar=()=>S(360,205,
 T(80,14,'En planta: azimut','middle',{b:1})+C(80,105,62,' stroke="'+GR+'"')+L(80,105,80,38,ARW)+T(80,32,'N','middle',{b:1})+
 L(80,105,124,149,NAR)+D('M80 77 A28 28 0 0 1 99.8 124.8',' stroke="'+NA+'"')+T(112,92,'135°',null,{b:1,c:NA})+T(80,186,'se mide desde el norte, en horario','middle',{s:8.5})+
 T(262,14,'De lado: inclinación','middle',{b:1})+L(180,60,350,60,' stroke-width="1.6"')+R(180,60,170,115,' fill="url(#fcT)" stroke="none"')+
 L(220,60,280,164,' stroke-width="5"')+L(220,60,206,36,' stroke-width="5"')+D('M256 60 A36 36 0 0 1 238 91.2',' stroke="'+NA+'"')+T(260,82,'60°',null,{b:1,c:NA})+
 T(262,188,'se escribe −60° o 60°: seguir el formato','middle',{s:8.5})
);

/* 8. Cierre del pozo */
F.pf_cierre=()=>S(360,270,
 SUELO(10,40,340,224)+HUECO(120,170,40,250)+GROUT(121,62,48,187)+R(112,34,66,28,' fill="'+GR+'" fill-opacity=".75"')+
 R(140,16,10,18,' fill="var(--card,#fff)"')+
 ROT(196,24,151,24,'Tubo con el código')+ROT(196,52,179,50,'Dado de concreto','collar visible')+
 ROT(196,130,169,130,'Grout de abajo','hacia arriba, por tremie')+
 ROT(196,226,169,236,'Fondo medido','antes de empezar')+
 T(108,130,'Sin tubería','end')+T(108,141,'abandonada, o','end')+T(108,152,'anotada','end')
);
window.FIG=Object.assign(window.FIG||{},F);
})();

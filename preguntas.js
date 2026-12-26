/* ---------- Preguntas de práctica de los manuales ----------
   clave del manual: [pregunta, [respuesta correcta, incorrecta, incorrecta], explicación, capítulo]
   La correcta siempre se escribe primero; en pantalla salen mezcladas. */
window.PREG={
logueo:[
 ['Una corrida de 150 cm tiene trozos entre fracturas naturales de 32, 6, 24, 8, 45 y 15 cm. ¿Cuál es el RQD?',['77 %','87 %','67 %'],'Solo suman los de más de 10 cm: 32 + 24 + 45 + 15 = 116 cm. 116 ÷ 150 = 77 %.','c4-7'],
 ['Un trozo se partió al sacarlo del barril y encaja perfecto. ¿Cómo cuenta para el RQD?',['Como un solo trozo','Como dos trozos','No se cuenta en el RQD'],'Es una rotura mecánica. Si se puede reconstruir, cuenta entero.','c4-7'],
 ['El formato muestra RQD de 120 cm y recuperación de 110 cm. ¿Qué pasa?',['Hay un error: el RQD no puede pasar la recuperación','Está bien si la roca es de muy buena calidad','Se corrige subiendo la recuperación a 120 cm'],'El RQD es una parte del testigo recuperado. Nunca puede ser mayor.','c9-1'],
 ['En una corrida ves dos familias de fracturas y algunas sueltas sin orden. ¿Qué Jn corresponde?',['6','4','9'],'Dos sets más fracturas aleatorias es la letra E: Jn = 6.','c4-16'],
 ['¿Los tramos con resistencia R0 o R1 suman al RQD?',['No, nunca','Sí, si miden más de 10 cm','Solo si están secos'],'Aunque el trozo sea largo, esa resistencia es tan baja que no cuenta.','c4-7']],
lefranc:[
 ['Echas agua y se va muy rápido, no alcanzas a medir el nivel. ¿Qué ensayo haces?',['Carga constante (CHT)','Carga variable (FHT)','Lugeon'],'Con carga constante mantienes el nivel fijo y mides el caudal que entra.','c4'],
 ['En carga constante tú mantienes el nivel fijo. ¿Qué dato debe estabilizarse?',['El caudal que entra','La presión del packer','El agua de la cisterna'],'Lo que se estabiliza es Q: 3 lecturas con menos de 10 % de variación.','c5'],
 ['Sale agua por el anular en superficie durante el ensayo. ¿Qué significa?',['El sello falla y la K no vale','La roca es muy permeable','El tramo ya está saturado'],'Se está midiendo la fuga y no el terreno. Sin buen sello, el ensayo se repite.','c9-2'],
 ['¿Hasta qué carga de agua se recomienda llegar?',['10 m como máximo','20 m como máximo','No hay límite'],'Con más carga el agua puede abrir fisuras y la K sale más alta que la real.','c5-1'],
 ['Usaron bentonita en el tramo para liberar la tubería. ¿Puedes ensayarlo?',['No: hay que ensayar más abajo, en terreno limpio','Sí, si antes se lava el tramo durante una hora','Sí, pero solo con carga variable y poca agua'],'La bentonita tapa poros y fracturas. El tramo ya no representa al terreno.','c1-5']],
lugeon:[
 ['Las UL salieron 2.0, 3.0, 4.2, 5.7 y 7.2. ¿Qué flujo es?',['Lavado','Dilatación','Turbulento'],'Sube y no vuelve al bajar la presión: el agua se llevó el relleno. Se reporta L5.','c7-4'],
 ['El tramo de ensayo va de 15 a 20 m con packer en la broca. ¿Dónde queda la broca?',['A 14 m','A 15 m','A 20 m'],'La broca va 1 m sobre el techo: ese metro lo ocupa el packer contra la roca.','c3-1'],
 ['¿Qué se compara primero para decidir el tipo de flujo?',['L1 con L5 y L2 con L4','L3 con las otras cuatro','L1 con L2 y L4 con L5'],'Son las mismas presiones en distinto momento. Si no vuelve, algo cambió en la roca.','c7-1'],
 ['El RQD del tramo es 60 %. ¿Qué porcentajes de Pmax usas?',['20 – 40 – 60 – 40 – 20','25 – 50 – 75 – 50 – 25','50 – 75 – 100 – 75 – 50'],'Con RQD de 75 % o menos, la roca está más fracturada y se usa menos presión.','c4-2'],
 ['Durante la etapa 3 baja la presión de inflado. ¿Qué haces?',['Parar: el packer está perdiendo','Seguir y anotarlo al final','Subir la presión de la bomba'],'Si el packer pierde, el agua lo rodea y la UL sale falsa.','c8-1']],
equipos:[
 ['La corona está quemada. ¿Cuál es la causa más probable?',['Se perforó sin agua suficiente','Le faltó peso sobre la corona','La serie era muy alta para esa roca'],'Sin agua no se enfría. Se cambia y se revisan bomba y mangueras.','p-corona'],
 ['¿Para qué sirve la chancha en un Lugeon?',['Quitar los golpes de la bomba','Medir el caudal de cada etapa','Dar presión para inflar el packer'],'Es un tanque rompe-presión: deja la presión y el caudal estables.','p-chancha'],
 ['¿Con qué gas se infla el packer?',['Nitrógeno','Oxígeno','Hidrógeno'],'Es inerte, no arde. Nunca oxígeno ni hidrógeno.','p-nitrogeno'],
 ['Con agua limpia, ¿cuánto debe dar el embudo Marsh?',['Cerca de 26 segundos','Cerca de 10 segundos','Cerca de 60 segundos'],'Si no da ese valor con agua, se limpia o se calibra.','p-marsh'],
 ['El testigo se quedó en el fondo dos veces seguidas. ¿Qué pieza revisas primero?',['El resorte','La gata hidráulica','La bomba de lodos'],'El resorte aprieta el testigo al levantar. Si está gastado, se resbala.','p-resorte']],
diseno_pz:[
 ['Vas a medir en arcilla con K de 10⁻⁸ cm/s. ¿Qué piezómetro conviene?',['Cuerda vibrante','Casagrande de 2"','Cualquiera de los dos'],'Un tubo tardaría semanas en mostrar el cambio.','c5-1'],
 ['¿Qué va primero al diseñar un piezómetro?',['La pregunta que debe responder','El diámetro del pozo y la máquina','El tipo de sensor y su cable'],'Sin pregunta, nadie usa los datos.','c1'],
 ['El rango del sensor se elige por…',['La mayor entre el grout líquido y el agua futura','La presión de agua que hay hoy en ese punto','La profundidad del pozo más un 10 % de reserva'],'El grout pesa más que el agua y puede malograr el sensor el mismo día.','c7-2'],
 ['La falla salió 3 m más abajo que en el diseño. ¿Qué propones?',['Mover el punto junto con la falla','Mantener la cota que dice el diseño','No instalar y cerrar el pozo'],'Lo que interesa es la unidad. El cambio lo aprueba el responsable, por escrito.','c10'],
 ['¿Cuánto debe medir el ranurado de un Casagrande, como guía?',['1.5 a 3 m','6 a 10 m','Todo el pozo'],'Más largo no es mejor: mezcla presiones de varias capas.','c4']],
piezometros:[
 ['¿A qué distancia del techo va la punta del tremie?',['1 a 2 m por encima','Tocando el techo','Enterrada 1 m en el material'],'Si se entierra, se atasca. Se levanta a medida que sube el material.','c6-1'],
 ['Echaste 10 L y el techo subió 2.00 m. Esperabas 8.95 L/m. ¿Qué pasa?',['Puede haber un puente: parar y medir','Está bien: rindió más de lo esperado','Hay una cavidad: echar más material'],'10 ÷ 2 = 5 L/m. Sube demasiado para lo que se echó: puede haber un hueco debajo.','c6-2'],
 ['¿Cuánto esperas, como mínimo, antes de echar grout sobre el sello?',['30 a 60 minutos','5 minutos','Nada: se echa todo seguido'],'Los pellets tienen que hincharse. Muchas especificaciones piden de 1 a 4 horas.','c6-4'],
 ['¿Cuánto material puede quedar dentro del casing antes de levantarlo?',['No más de 1.5 m','Hasta 5 m, si es grava','Lo que entre en la tubería'],'Con más, el casing se traba o arrastra el PVC.','c6-3'],
 ['Terminado el piezómetro, echas agua y el nivel no baja nada. ¿Qué puede ser?',['El ranurado está tapado','Funciona bien: está lleno','El terreno es muy permeable'],'Si nada baja, el tubo no está conectado con el terreno.','c10']],
cuerda:[
 ['¿Dónde se toma la lectura cero?',['Colgado justo encima del agua del pozo','En la oficina, antes de salir a campo','Ya instalado, a su cota final'],'Debe tener solo la presión del aire y la temperatura del pozo. Después ya no se puede repetir.','c5'],
 ['El multímetro marca infinito entre rojo y negro. ¿Qué significa?',['Cable cortado o mal conectado','El sensor está en buen estado','Hay agua dentro del cable'],'Lo normal es cerca de 180 Ω más el cable.','c3-3'],
 ['Un sensor a 60 m con grout de 1.29 hasta la boca. ¿Qué presión recibe?',['759 kPa','589 kPa','77 kPa'],'9.81 × 1.29 × 60 = 759 kPa. Uno de 700 kPa queda corto.','c3-1'],
 ['¿Cómo se echa el grout?',['Por tubería, desde el fondo hacia arriba','Desde la boca del pozo, en chorro continuo','Por tubería, desde arriba hacia el fondo'],'Desde la boca se separa, deja huecos y puede dañar el sensor.','c7-4'],
 ['Hace frío y el sensor ya está saturado. ¿Qué cuidas?',['Que no se congele','Que se seque un poco','Que no toque el agua'],'El hielo daña la membrana y cambia la lectura cero.','c4']],
lecturas_pz:[
 ['Dos pozos tienen bocas a distinta altura. ¿Cómo comparas sus niveles?',['En cota (msnm)','En metros desde la boca','En dígitos'],'La profundidad cambia de un pozo a otro. La cota se puede comparar.','c1'],
 ['La sonda llega al fondo y no hay agua. ¿Qué escribes?',['«Seco hasta X m»','«Nivel 0.00 m»','«Sin agua, pozo malo»'],'El agua puede estar más abajo, o el tubo tapado.','c4-1'],
 ['Un piezómetro marca exactamente lo mismo hace un mes. ¿Qué sospechas?',['Tubo tapado o registrador que repite el dato','Que el terreno está seguro y sin cambios','Que llovió menos que el mes anterior'],'Una línea plana perfecta casi nunca es natural. Se hace una prueba de respuesta.','c4'],
 ['De 40 a 60 m la presión sube menos que con agua quieta. ¿Hacia dónde va el agua?',['Hacia abajo','Hacia arriba','No se mueve'],'Menos presión que la hidrostática significa que baja. Suele haber drenaje debajo.','c6'],
 ['Una lectura sale rara. ¿Qué haces primero?',['Repetirla','Borrarla','Esperar al reporte del mes'],'Toma minutos. Si se confirma, se avisa el mismo día.','c9']],
instrumentacion:[
 ['¿Qué instrumento dice a qué profundidad y hacia dónde se mueve?',['Inclinómetro','Cable TDR','Placa de asentamiento'],'El TDR ubica el corte, pero no dice la dirección.','c0'],
 ['¿Hasta dónde debe llegar el tubo del inclinómetro?',['3 a 5 m dentro de terreno firme','Justo hasta la zona que se mueve','Hasta el nivel de agua'],'El fondo es el punto cero. Si se mueve, todo sale mal.','c3'],
 ['La suma de control varía entre 5 y 60. ¿Qué haces?',['Repetir la pasada','Usar el promedio','Reportar movimiento'],'La suma debe ser parecida en todas las marcas. Si no, la lectura no sirve.','c4-1'],
 ['Tres lecturas dan 2, 4 y 8 mm por día. ¿Qué haces?',['Avisar ya y alejar a la gente','Seguir con la lectura mensual','Esperar una cuarta lectura'],'Se duplica cada vez: está acelerando.','c10'],
 ['¿Qué gráfico ubica mejor la profundidad del corte?',['El de movimiento por tramo','El acumulado desde el fondo','El de la suma de control'],'El incremental muestra un pico justo donde se corta.','c5']],
soplado:[
 ['¿Qué diferencia hay entre nivel de agua y soplado?',['El nivel se mide al perforar; el soplado saca el agua para ver cómo vuelve','Ninguna: los dos dan el nivel real del agua del terreno en ese momento','El soplado se hace en cada corrida y el nivel de agua solo al terminar'],'El nivel real se conoce después del soplado, cuando se estabiliza.','c1'],
 ['¿Cuándo el nivel se considera estable?',['3 lecturas seguidas con menos de 2 cm de cambio','A los 10 minutos de cortar el aire','Cuando deja de salir agua por la manguera'],'Si no se llega a eso, se reporta «en recuperación».','c6'],
 ['Hay 50 m verticales de agua sobre la punta. ¿Qué presión hace falta para arrancar, sin pérdidas?',['71 psi','50 psi','142 psi'],'50 × 1.42 = 71 psi.','c2-2'],
 ['Salió mucha más agua que la calculada. ¿Qué indica?',['El terreno aporta agua mientras soplas','La sonda de nivel está descalibrada','Quedó mucha agua en el fondo'],'Es un dato valioso: se anota con el caudal.','c4'],
 ['¿Por qué no se desarrolla un piezómetro con aire dentro del ranurado?',['Puede dañar el sello y el PVC','Es más lento que con bomba','Ensucia la sonda de nivel'],'El aire a presión también puede entrar al terreno.','c8-2']],
perforacion:[
 ['32 tubos de 3.00 m, barril de 3.55 m y sobrante de 1.35 m. ¿A qué profundidad está el fondo?',['98.20 m','100.90 m','96.00 m'],'96.00 + 3.55 − 1.35 = 98.20 m.','c4'],
 ['La recuperación baja. ¿Qué se corrige primero?',['Bajar la RPM','Subir el torque','Agregar bentonita al agua'],'Una RPM alta muele la roca rota.','c5-2'],
 ['Entran 40 L/min y salen 24 L/min. ¿Cuál es el retorno?',['60 %','40 %','24 %'],'24 ÷ 40 = 60 %.','c6-1'],
 ['Se perdió todo el retorno a 62.40 m. ¿Qué haces?',['Anotar la profundidad exacta y pensar en un ensayo','Echar bentonita de inmediato para recuperarlo','Seguir perforando y anotarlo al final del turno'],'Es la mejor pista de un tramo permeable.','c6-1'],
 ['¿Dónde debe quedar la zapata del casing?',['Empotrada en roca firme','En el contacto suelo–roca','Al final del material suelto'],'Si queda en el contacto, el agua pasa por debajo y arruina los ensayos.','c3-2']],
muestreo:[
 ['¿Con qué sacas una muestra de arcilla para medir su asentamiento?',['Tubo Shelby','SPT','Bolsa de calicata'],'Hace falta una muestra inalterada.','c0'],
 ['Grava con piedras de hasta 50 mm. ¿Cuánto conviene llevar para la granulometría?',['Unos 40 kg','Unos 5 kg','Unos 2 kg'],'El ensayo pide 25 kg como mínimo y se lleva reserva.','c6'],
 ['¿Dónde se escribe el rótulo de una muestra húmeda?',['En doble bolsa, con plumón indeleble','En un papel suelto dentro de la muestra','Solo en la libreta, con su código'],'El papel suelto se borra con la humedad.','c7'],
 ['¿Cómo se guarda un tubo Shelby?',['Parado, con espuma, sin sol ni helada','Echado y amarrado, para que no se caiga','Al sol, para que seque la parafina'],'Los golpes y la helada rompen la muestra.','c7'],
 ['¿Qué ensayo usas para saber qué tan densa es una arena con mucha grava?',['LPT','SPT','Shelby'],'La boca del SPT es más chica que muchas piedras.','c0']],
orientado:[
 ['α = 90° significa que la fractura es…',['Perpendicular al testigo','Paralela al testigo','Vertical en el terreno'],'Con 0° es paralela. Si la mayoría sale cerca de 0°, puede que lo hayan medido al revés.','c4'],
 ['¿Cómo se mide β?',['En horario, mirando hacia el fondo, desde BOH','En antihorario, mirando hacia la boca, desde BOH','En horario, desde el punto alto de la elipse'],'Hasta el punto bajo de la elipse, el más cercano al fondo.','c5'],
 ['Las líneas de dos corridas HQ están separadas 9 mm. ¿Qué confianza tienen?',['Media','Alta','Baja'],'9 × 1.8 = 16°. Entre 10 y 30° es media.','c3-1'],
 ['α es 80°. ¿Qué haces con β?',['Marcarlo con confianza baja','Medirlo como cualquier otro','Escribir 0° en el formato'],'La elipse es casi un círculo y el punto bajo no se distingue.','c5-1'],
 ['¿Se puede orientar con herramienta de gravedad en un pozo vertical?',['No: no hay lado bajo','Sí, en cualquier pozo','Solo con triple tubo'],'El pozo debe apartarse al menos 5 a 10° de la vertical.','c1']],
descarga:[
 ['Un tanque de 200 L se llena en 80 s. ¿Cuál es el caudal?',['2.5 L/s','0.4 L/s','25 L/s'],'200 ÷ 80 = 2.5 L/s.','c4'],
 ['¿Qué parte del ensayo da la mejor información?',['La recuperación','Los primeros 5 minutos de descarga','La limpieza'],'Sube sin los golpes del aire o de la bomba.','c0'],
 ['¿Por qué puntos se traza la recta de Theis?',['Los tardíos, con t ÷ t′ pequeño','Los primeros, con t ÷ t′ grande','Todos por igual, sin elegir'],'Los primeros miden el agua guardada en el tubo.','c6'],
 ['Para sacar K divides T entre…',['El tramo abierto con agua','Toda la profundidad del pozo','El diámetro del pozo'],'Con toda la profundidad, la K sale menor que la real.','c12'],
 ['El nivel todavía se mueve antes de empezar. ¿Qué haces?',['Esperar a que esté estable','Empezar igual y anotarlo','Empezar y restarlo después'],'Si empiezas así, la T sale mal desde el inicio.','c0']],
parametros:[
 ['c′ = 20 kPa, φ′ = 32°, esfuerzo total 300 kPa y presión de agua 100 kPa. ¿Cuánto resiste?',['145 kPa','207 kPa','320 kPa'],'20 + (300 − 100) × 0.625 = 145 kPa. Sin agua serían 207.','c2'],
 ['Vas a poner relleno rápido sobre arcilla. ¿Qué resistencia usas?',['No drenada (Su)','c′ y φ′ con el talud seco','La residual'],'El agua no tiene tiempo de salir.','c2-2'],
 ['La falla puede ser por una fractura con panizo. ¿Qué ensayo la representa?',['Corte directo en la fractura','UCS de la roca de al lado','Triaxial en roca intacta'],'El UCS mide la roca, no la superficie por donde desliza.','c0'],
 ['Tienes solo 3 ensayos de una unidad. ¿Qué haces?',['Usarlos, escribir la limitación y proponer más','Tomar el promedio como valor definitivo','Completar con valores de otro proyecto'],'Con 3 datos casi no se conoce la dispersión.','c4'],
 ['El FS sale 1.237. ¿Cómo lo reportas?',['1.2','1.237','1.3'],'Más decimales dan una precisión que no existe.','c12']],
testigos:[
 ['¿Qué va antes de sacar una muestra de la caja?',['Foto y logueo','El sellado','La orden al laboratorio'],'Si se saca antes, se pierden el RQD y las fracturas de ese tramo.','c0'],
 ['¿Cuánto testigo HQ mandas para un UCS?',['20 cm','13 cm','10 cm'],'La probeta necesita de 13 a 16 cm y al cortar los extremos se pierde.','c4-1'],
 ['Hay poco panizo: unos 200 g. ¿Qué pides primero?',['Humedad y arcillas por DRX','Corte directo residual','Triaxial CU con 3 probetas'],'Con tan poco no alcanza para corte. Los límites y las arcillas ya ayudan.','c7-1'],
 ['Quieres ver el relleno de una fractura que irá a corte directo. ¿Qué haces?',['Describirla por el borde, sin abrirla','Abrirla con cuidado y volver a pegarla','Lavarla para ver mejor el color'],'Si se abre, las caras ya no encajan igual.','c6-3'],
 ['Sacaste una muestra. ¿Qué queda en el hueco de la caja?',['Un taco con el código','Nada, se junta el testigo','Otro trozo de la misma roca'],'Sin taco parece testigo perdido.','c0']],
laboratorio:[
 ['En un UCS la foto muestra que rompió por una vetilla. ¿Qué haces?',['Separarlo del promedio de roca intacta','Borrarlo de la base de datos','Promediarlo con todos los demás'],'El valor sirve como resistencia de la vetilla.','c11'],
 ['¿Qué relación L/D debe tener la probeta de UCS?',['Entre 2 y 2.5','1','Entre 3 y 4'],'Fuera de ese rango se observa el ensayo.','c5-2'],
 ['En un triaxial, σ₁ baja cuando sube σ₃. ¿Qué sospechas?',['Una probeta distinta o cruzada','Que la roca es muy resistente','Nada: es lo normal en roca'],'La resistencia debe subir con el confinamiento.','c7'],
 ['P = 12 kN y D = 63.5 mm en un PLT diametral. ¿Cuánto es Is, sin corregir?',['2.98 MPa','0.19 MPa','189 MPa'],'12 000 ÷ 63.5² = 2.98 MPa. Luego se corrige por tamaño: 3.31 MPa.','c6-2'],
 ['¿Qué debe tener una observación al laboratorio?',['Qué, dónde, cuánto y qué se pide','Solo «revisar el ensayo, por favor»','El nombre del técnico y su cargo'],'Así se puede contestar sin volver a preguntar.','c11']],
spt:[
 ['Golpes 6 / 8 / 10. ¿Cuánto es N?',['18','24','14'],'El primer tramo no cuenta: 8 + 10 = 18.','c4'],
 ['Primer tramo 22 golpes; en el segundo, 50 golpes y entró 8 cm. ¿Cómo se anota?',['22 – 50/8 cm (rechazo)','N = 72, muy denso','N = 94 (50 × 15 ÷ 8)'],'Se anotan golpes y centímetros. Nunca se inventa un N.','c5-1'],
 ['El martillo cae de 65 cm y no de 76. ¿Cómo sale el N?',['Más alto que el real','Más bajo que el real','Igual'],'Cada golpe tiene menos energía y hacen falta más.','c9'],
 ['N = 18 y el martillo tiene ER de 78 %. Solo por energía, ¿cuánto es N₆₀?',['23','14','18'],'18 × 78 ÷ 60 = 23. Después se corrige por barras, pozo y cuchara.','c7'],
 ['El nivel del pozo queda por debajo del freático. ¿Qué pasa?',['El fondo se afloja y el N sale bajo','El fondo se aprieta y el N sale alto','No influye si el casing está bien'],'El agua entra por el fondo y remueve la arena.','c9']],
lpt:[
 ['¿Por qué existe el LPT?',['La boca del SPT es muy chica para la grava','El SPT no se puede hacer bajo el agua','Es más rápido y más barato que el SPT'],'Una piedra tapa la zapata y da golpes de más.','c1'],
 ['Golpes 5 / 9 / 11 en un LPT japonés. ¿Cuánto es N_LPT?',['20','25','14'],'Se cuentan los 30 cm finales: 9 + 11.','c4'],
 ['¿Se puede usar la cuchara grande con el martillo del SPT?',['No, la energía no alcanza','Sí, porque la caída es igual','Sí, si se golpea el doble'],'El resultado no se podría comparar con nada.','c1'],
 ['¿Dónde se escribe el N_LPT?',['En una columna propia','Junto con los N del SPT','Solo en los comentarios'],'Mezclarlos lleva a un diseño equivocado.','c5'],
 ['N_LPT = 20 con ER de 70 %. ¿Cuánto es al 60 %?',['23','17','14'],'20 × 70 ÷ 60 = 23. Después se aplica la correlación.','c6-1']],
shelby:[
 ['¿Cómo entra el tubo Shelby?',['A presión, de un solo tirón','A golpes, como en el SPT','Girando, como un barril'],'Golpear o girar rompe la estructura del suelo.','c4'],
 ['Empujaste 65 cm y salieron 61 cm. ¿Cuál es la recuperación?',['94 %','107 %','61 %'],'61 ÷ 65 = 94 %.','c4'],
 ['¿Cuánto esperas antes de sacar el tubo?',['5 a 15 minutos','Nada','2 horas'],'El suelo se adhiere al tubo y no se cae.','c4'],
 ['¿Sirve en grava?',['No, el tubo se dobla o no entra','Sí, empujando con más presión','Sí, si la grava está húmeda'],'En grava se usa calicata o perforación sónica.','c2'],
 ['¿Cómo debe estar la parafina?',['Tibia','Hirviendo','Fría y dura'],'Hirviendo seca la muestra.','c5']],
cptu:[
 ['¿A qué velocidad se empuja el cono?',['20 mm/s','2 mm/s','200 mm/s'],'Constante. Si cambia, qt y u₂ no se pueden comparar.','c0'],
 ['qt baja, Rf alta y u₂ muy por encima de u₀. ¿Qué suelo es?',['Arcilla','Arena densa','Grava'],'No drena mientras se empuja, por eso sube la presión de poros.','c6-1'],
 ['u₂ inicial 400 kPa y equilibrio 120 kPa. ¿Qué valor marca t₅₀?',['260 kPa','200 kPa','280 kPa'],'120 + (400 − 120) ÷ 2 = 260 kPa.','c5'],
 ['u₂ responde lento y casi plano en toda la prueba. ¿Qué sospechas?',['Filtro mal saturado','Suelo muy duro','Empuje demasiado lento'],'El aire en el filtro retrasa la lectura.','c7'],
 ['¿Qué se compara para conocer la deriva?',['Los ceros de antes y de después','Los datos de dos sondeos vecinos','La qt con la fricción del manguito'],'Si la diferencia es grande, puede haber que repetir.','c4']],
calicatas:[
 ['¿Desde qué profundidad hace falta PETAR?',['1.50 m','3.00 m','0.50 m'],'Y nadie entra sin talud, banqueta o entibado evaluado.','c0'],
 ['Se excava a mano y ya van 1.30 m. ¿Qué hace falta?',['Escalera que sobresalga 1 m y un vigía arriba','Nada, hasta llegar a 1.50 m','Solo casco y guantes'],'La escalera va desde 1.20 m. A mano siempre hay una persona dentro.','c4-1'],
 ['¿Desde dónde se miden los estratos?',['Desde el terreno natural','Desde el borde del acopio','Desde el fondo'],'Medir desde el acopio corre todas las profundidades.','c5'],
 ['Densidad húmeda 1.95 g/cm³ y humedad 12 %. ¿Cuál es la densidad seca?',['1.74 g/cm³','2.18 g/cm³','1.83 g/cm³'],'1.95 ÷ 1.12 = 1.74.','c7-1'],
 ['Hay bolones que no caben en la bolsa. ¿Qué haces?',['Anotar su porcentaje y tamaño máximo','Dejarlos fuera, porque no se ensayan','Romperlos y mandarlos en la bolsa'],'El laboratorio no los ve. Si no se anotan, el diseño los ignora.','c5'],
 ['Aparece una grieta en el borde y hay alguien adentro. ¿Qué haces?',['Sacar a todos de inmediato','Terminar la muestra rápido','Medir la grieta y tomar una foto'],'Una pared puede caer sin avisar.','c3']],
densidad:[
 ['Morrena con bolones de 6". ¿Qué ensayo haces?',['Reemplazo por agua','Cono de arena','Veleta'],'El cono no da para partículas de más de 2 a 3 pulgadas.','c2'],
 ['Partículas de 1½" y el hueco salió de 2 405 cm³. ¿Vale?',['No: pide 2 830 cm³','Sí: pide 1 415 cm³','Sí, si la arena está calibrada'],'Se hace otro hueco más grande al costado.','c2'],
 ['Pasa un camión mientras cae la arena. ¿Qué efecto tiene?',['Entra más arena y la densidad sale menor','Entra menos arena y sale mayor','Ninguno'],'La arena se acomoda con la vibración: el volumen sale mayor.','c8'],
 ['En el reemplazo por agua, ¿para qué se llena el marco antes de excavar?',['Para restar el agua del marco','Para mojar el suelo','Para calibrar la balanza'],'El hueco es la segunda llenada menos la primera.','c4-2'],
 ['No tienes la humedad del laboratorio. ¿Qué pones en densidad seca?',['Pendiente','La densidad húmeda','La calculo con 10 %'],'La humedad no se inventa.','c5']],
infiltracion:[
 ['El agua bajó de 28 a 26 cm. ¿Qué tiempo anotas?',['El que marca el cronómetro desde el inicio','El que pasó desde los 28 cm','El promedio'],'El formato pide tiempo acumulado.','c4'],
 ['El hueco tiene 30 cm de diámetro. ¿Cuánto es R en Porchet?',['15 cm','30 cm','60 cm'],'R es el radio.','c5-2'],
 ['En la hoja la K sube en cada lectura. ¿Qué sospechas?',['Que los tiempos son parciales','Que el suelo es muy fino','Que llovió'],'En un suelo parejo la K baja un poco y se queda.','c6'],
 ['¿Por qué se satura antes?',['Porque en seco la K sale alta al inicio','Para lavar los finos','Para medir el diámetro'],'El suelo seco chupa agua además de dejarla pasar.','c3'],
 ['Bajó 0.6 cm en una hora. ¿Qué haces?',['Anotar «sin lectura»','Calcular la K igual','Agrandar el hueco'],'Menos de 10 mm en una hora no se puede medir así.','c4']],
veleta:[
 ['¿A qué velocidad se gira?',['0.1° por segundo','1° por segundo','10° por segundo'],'Son 6° por minuto. Más rápido, Su sale alto.','c3'],
 ['¿En cuál de estos suelos sirve?',['Arcilla saturada','Arena limosa','Grava arcillosa'],'La veleta mide resistencia sin drenaje en suelos finos.','c0'],
 ['Pico 123 kPa y remoldeado 34 kPa. ¿Cuánto es la sensitividad?',['3.6','0.28','89'],'123 ÷ 34.','c4'],
 ['Falló en 10 segundos. ¿Qué pasó?',['Se giró muy rápido','El suelo es muy blando','La veleta es chica'],'Lo normal es de 2 a 5 minutos.','c5'],
 ['¿Cuánto esperas como máximo entre hincar y girar?',['5 minutos','30 minutos','1 hora'],'Si esperas más, el suelo se consolida.','c3']],
geofisica:[
 ['En refracción, ¿qué capa puede quedar escondida?',['Una lenta debajo de una rápida','Una rápida debajo de una lenta','La primera'],'La onda no se refracta hacia arriba desde una capa más lenta.','c2'],
 ['5 m a 180 m/s, 10 m a 300 y 15 m a 600. ¿Cuánto es Vs₃₀?',['348 m/s','430 m/s','360 m/s'],'30 ÷ (5/180 + 10/300 + 15/600). Se suman tiempos, no se promedian velocidades.','c3-1'],
 ['Una zona de 8 ohm·m, ¿es una filtración?',['No se sabe: puede ser arcilla','Sí: agua siempre da menos de 10','No: ese valor es de roca sana'],'Un mismo valor puede ser cosas distintas. Hay que comprobarlo.','c8-2'],
 ['¿Qué método mide Vs para la clasificación sísmica?',['MASW','Georradar','ERT'],'MASW da el perfil de Vs y con él se calcula Vs₃₀.','c0'],
 ['La sección no coincide con el sondaje. ¿Qué haces?',['Preguntar por qué antes de usarla','Creerle a la geofísica, que cubre más','Mover el sondaje en el plano'],'La geofísica es un modelo. Se calibra con los sondajes.','c8']],
seguridad:[
 ['¿Cuál es el control más fuerte para una tubería que gira?',['Guarda con corte automático','Casco, lentes y guantes','Cartel de aviso y charla'],'El EPP es lo último, no lo primero.','c3-2'],
 ['¿Qué es verificar un control crítico?',['Verlo y probarlo','Preguntar si todo está bien','Firmar el formato completo'],'Si no está o no funciona, no se empieza.','c5'],
 ['La tarea no es rutinaria y no tiene PETS. ¿Qué haces?',['Un ATS','Usar el PETS más parecido','Empezar con cuidado'],'El PETAR es para trabajos de alto riesgo y se suma cuando corresponde.','c4'],
 ['Suena la orden de evacuar por tormenta a mitad de un Lugeon. ¿Qué haces?',['Dejar todo y evacuar','Terminar la etapa y salir','Esperar junto a la máquina'],'También se deja un ensayo a medias.','c9-1'],
 ['¿Cuándo se hace otra vez el IPERC continuo?',['Cuando cambia el clima, la tarea o la gente','Solo cuando lo pide seguridad','Nunca: basta con el de la mañana'],'También al volver de una parada larga o si pasó algo raro.','c3-4']],
supervisor:[
 ['¿Qué comentario sirve más?',['«Parada 10:20–13:05 h por falla de la bomba. Se cambió el sello.»','«Hubo problemas con la máquina, pero se solucionó y se siguió.»','«Demora larga en la mañana por la bomba. Ya quedó arreglada.»'],'Dice qué, cuándo, cuánto y qué se hizo.','c4-1'],
 ['No pudiste medir el nivel. ¿Qué escribes?',['«No medido» y el motivo','El valor del turno anterior','Nada: se deja en blanco'],'Copiar o dejar vacío hace que otro decida con un dato falso.','c0'],
 ['¿Qué se pregunta siempre en el relevo?',['Si hay un packer inflado o un ensayo a medias','Cuántos metros se perforaron en todo el mes','Quién fue el supervisor de la guardia anterior'],'También el último pellet, el tremie, la sonda prestada y los pedidos.','c5'],
 ['¿Qué decides tú, sin consultar?',['Repetir una lectura dudosa','Eliminar un ensayo programado','Abandonar tubería en el pozo'],'Lo que cambia el programa o el diseño se consulta antes.','c8'],
 ['¿Qué debe verse en la foto de una caja?',['Pizarra, tacos y flexómetro','La cuadrilla y la máquina','Solo el tramo de mejor testigo'],'Se revisa antes de mover la caja.','c6']]
};

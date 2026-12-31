# Catálogo de frases del presentador: (id, grupo, texto)
FRASES = """
bien1|bienvenida|¡Bienvenidos a Las doce uvas!
bien2|bienvenida|¡Buenas noches y bienvenidos al concurso de las campanadas!
bien3|bienvenida|¡Empieza el espectáculo! Esto es Las doce uvas.
conf1|config|Decidme quién juega esta noche.
conf2|config|Preparad los nombres, que esto empieza ya.
emp1|empezar|¡Comenzamos!
emp2|empezar|¡Que empiece el juego!
sor1|sorteo|Vamos a sortear quién empieza.
sor2|sorteo|Que la suerte decida quién abre la noche.
sorf1|sorteo_fin|¡Ya tenemos quién empieza!
sorf2|sorteo_fin|¡La suerte ha hablado!
giro1|giro|¡Que gire la ruleta!
giro2|giro|A ver qué nos trae la ruleta.
giro3|giro|¡Suerte!
giro4|giro|¡Vamos allá!
dado1|dado|¡Dado al aire!
dado2|dado|A ver qué sale.
dado3|dado|¡Tira ese dado!
cat_his|cat_his|¡Historia de España!
cat_dep|cat_dep|¡Deportes!
cat_cin|cat_cin|¡Cine y series!
cat_act|cat_act|¡Actualidad y sucesos!
cat_cie|cat_cie|¡Ciencia y tecnología!
cat_geo|cat_geo|¡Geografía!
ok1|acierto|¡Correcto!
ok2|acierto|¡Respuesta correcta!
ok3|acierto|¡Sí, señor!
ok4|acierto|¡Eso es!
ok5|acierto|¡Muy bien!
ok6|acierto|¡Exacto!
ok7|acierto|¡Perfecto!
uva1|uva|¡Uva para el racimo!
uva2|uva|¡Una uva más!
uva3|uva|¡Otra que cae en el racimo!
uva4|uva|¡Esa uva ya es tuya!
ko1|fallo|No es correcto.
ko2|fallo|¡Uy! Por poco.
ko3|fallo|Esta vez, no.
ko4|fallo|¡Qué lástima!
ko5|fallo|No, no era esa.
ko6|fallo|Se escapó.
tmp1|tiempo|¡Se acabó el tiempo!
tmp2|tiempo|El reloj no perdona.
tmp3|tiempo|¡Tiempo!
pri1|prisa|¡Que se acaba el tiempo!
pri2|prisa|¡Últimos segundos!
racha2|racha2|¡Está en racha!
racha3|racha3|¡Imparable!
racha5|racha5|¡Menudo fenómeno!
racha8|racha8|¡Leyenda de Nochevieja!
lid1|lider|¡Tenemos nuevo líder!
lid2|lider|¡Cambio en cabeza!
casi1|casi|¡A una sola uva de ganar!
casi2|casi|¡Solo le falta una uva!
catc1|cat_completa|¡Categoría completa!
rac1|racimo|¡Racimo completo! Ahora, al centro.
com1|comodin|¡Comodín! Tú eliges la categoría.
com2|comodin|Casilla comodín: elige la que quieras.
tira1|tira|¡Tira otra vez!
dec1|decisiva|Atención: esta pregunta vale la partida.
dec2|decisiva|Silencio, por favor. Pregunta decisiva.
dec3|decisiva|Si acierta, gana la partida.
fin_eli|final_eligen|Los rivales eligen la categoría.
vic1|victoria|¡Tenemos ganador!
vic2|victoria|¡Enhorabuena! ¡La partida es tuya!
vic3|victoria|¡Y se ha comido todas las uvas!
camp1|campanadas|¡Atentos, que llegan las campanadas!
feliz|feliz|¡Feliz año nuevo!
feliz2027|feliz2027|¡Feliz dos mil veintisiete!
feliz2028|feliz2028|¡Feliz dos mil veintiocho!
tur1|turno|Siguiente turno.
tur2|turno|Cambio de turno.
tur3|turno|Turno nuevo.
kodec1|fallo_decisiva|¡Ay! La partida sigue viva.
disp1|disputa|El jurado ha hablado.
otra1|otra|¿Otra partida? ¡Vamos allá!
prem1|premios|Y ahora, los premios de la noche.
""".strip().splitlines()
FRASES = [tuple(l.split('|')) for l in FRASES]

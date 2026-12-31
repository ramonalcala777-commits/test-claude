# Las 12 uvas · cambios de la versión 5

Copia independiente de la V4 (`las-12-uvas-v5/`). Las versiones 1 a 4 no se han tocado. Preguntas, reglas, variantes de turno,
partidas de 6 y 12 uvas, nombres, fotos, recortes, palmarés, postal y ajustes se conservan. La primera vez copia los datos de la V4.

## Fallos de la V4 corregidos
- **El marcador desvelaba el resultado.** Elegir y revelar son ahora dos pasos. Al elegir se bloquea la respuesta y se para el tiempo; marcador,
  leyenda, atriles, racimos, rachas, corona, avisos y texto accesible no cambian hasta la revelación. El resultado se aplica una sola vez
  (marca `q.apl`); si se recarga en pleno suspense, se aplica al volver. Corregir a mano restaura racha, uvas y final de partida.
- **Dos mensajes a la vez.** El panel del comodín se retira antes del aviso de pregunta decisiva; queda una sola capa. La cara del jugador
  se ve arriba y el aviso abajo. Se puede saltar tocando: se cancelan voz y temporizadores.
- **Reloj de 20 a 7.** Era un avance programado en el guion de grabación de la demo, no en el juego. No existe en las partidas reales.
- Dos llamadas del plató se habían quedado dentro de un comentario (plano de cambio de turno y atenuado de los focos). Recuperadas.

## Plano A · Plató
Plataforma de tres escalones con luz en cada labio, metal champán cepillado, atriles de cristal ahumado con montantes, micrófono y retrato
grande, sombras de contacto, dos cerchas circulares con aparatos, haces de luz con bordes suaves, costillas de metal que abrazan la pantalla y
gradas con unas 165 personas de altura, ropa, pelo, postura y ritmo distintos, que aplauden y se levantan. Dos filas en silueta delante.
Los retratos grandes van en una lámina propia que se dibuja después de los haces: ninguna cara queda velada.
La cámara abre baja, bordea la plataforma, sube y retrocede hasta encuadrar a los seis.

## Plano B · Ruleta y tablero
- Ruleta con seis sectores lacados y biselados, separadores finos y 36 bombillas sueltas. Al pararse, una onda del color ganador recorre el aro
  y un camino de luz llega al atril.
- Tablero: recorrido un 60 % más ancho y centro más pequeño, con esfera de laca verde. Cada casilla lleva impreso su símbolo. Las de premio tienen
  borde propio y tres uvas de cristal encendidas; las blancas dicen «Tira otra vez» y el centro, «Comodín y final». Fichas más grandes, repartidas
  para que se vean todas. Rótulo grande «Pregunta normal» o «Para ganar uva» dentro del reloj, sin tapar casillas.
- Cabeceras de pregunta con contraste comprobado (texto oscuro en amarillo, naranja y turquesa; blanco en morado, rosa y azul).
- Vistazo de un segundo al atril en cada cambio de turno; si se pulsa «Girar», se corta al momento.

## Plano C · Final
- La cámara atraviesa la pantalla y entra en una **Puerta del Sol en 3D**: Casa de Correos con relieve, balcones y ventanas cálidas, torre,
  esfera grande, campana, bola que baja, abeto de luces, gente y fuegos artificiales. La misma escena es la que se ve en la pantalla del plató.
- Doce golpes de una campana grave nueva. «¡Feliz 2027!» sobre cielo limpio, regreso al plató con el nombre en luces.
- Premios de uno en uno con locución antes del resumen. Criterio de desempate escrito cuando hay igualdad de uvas:
  mejor porcentaje de acierto, mejor racha, respuesta media más rápida.
- **Repetición** opcional de la última jugada (5 s, se puede saltar). Es una copia dibujada: no ejecuta reglas ni cambia el marcador.
- Las partículas no pasan por delante de las caras del podio.

## Sonido
- Dos suites originales con la misma sintonía, tono (re) y pulso (124): apertura, presentación, ruleta, tablero, preguntas, últimos segundos y
  victoria. La pregunta alterna cuatro bases. Se conserva la música orquestal de tensión de la V4 en la decisiva.
- La presentación tiene base continua que crece hasta el último nombre; seis reacciones distintas del público y ovación al final.
- Frases nuevas: «¡Juanjo lleva tres seguidas!», «¡Virginia se pone en cabeza!» (con cada nombre) y las de los premios.

## Rendimiento
Perfiles **Automático**, **Alto** y **Ligero**. Automático baja primero la resolución interna del 3D, después los reflejos, haces y público.
Los textos y retratos de la interfaz son HTML y no pierden nitidez.

## Sonido al cerrar y volver a entrar
En algunos aparatos el sistema deja parado el motor de sonido cuando se cierra o se minimiza la aplicación. El juego lo vigila: comprueba que
el reloj de audio avanza y, si no, muestra «Toca aquí para recuperar el sonido» y rehace el motor con el primer toque. Si en otra partida se
dejó el sonido apagado, el telón lo avisa y permite activarlo.

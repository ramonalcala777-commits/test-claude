# Informe de pruebas de la V3 (31-12-2026)

Dos entornos: (A) Google Chrome sin ventana manejado por programa en un servidor Linux, con WebGL por software (dibuja el plató a unas 3 imágenes por segundo: sirve para comprobar que funciona, no para juzgar fluidez), y (B) el Chrome real del portátil de Ramón (Windows, gráfica integrada Intel Iris Xe, ventana de 1920 × 945) sobre la dirección pública.

## Superadas

**1. Secuencia de doce preguntas de la grabación** (modo de prueba: categorías de la ruleta forzadas, comentario de giro forzado en cada tirada y pulsación inmediata en los comodines). Registro del juego: **12 de 12** colores y categorías anunciados, una vez cada uno, sin duplicados. La decisiva suena como «Atención: Laura se juega la partida» + «¡Turquesa! Geografía». De pulsar Girar a poder contestar: 4,9–5,7 s (12,5 s la decisiva, que incluye la explicación del comodín único).

**2. Las seis categorías por cada vía.** Tablero: casilla ordinaria de las seis categorías, casilla de uva, comodín con varias opciones, comodín con una sola (elección automática), final elegida por los rivales (decisiva) y comodín del centro: 12 de 12 anunciadas una sola vez. También con fallo y con tiempo agotado. Con el presentador desactivado no hay espera (4,9 s) y queda apuntado como «omitida». Con el archivo de una categoría bloqueado: aparece el rótulo «Turquesa · Geografía», la partida sigue y el registro apunta el fallo y su motivo.

**3. Partidas completas y reglas** (sin plató, para probar la lógica): ruleta con 8 jugadores y 12 uvas (51 preguntas) y tablero con 8 jugadores (83 preguntas, pregunta final fallada y acertada), sin errores. Casos límite heredados: recargas a mitad (mismo turno y misma pregunta), corrección del marcador, quitar una uva con la final abierta, reloj parado con el menú, toque inmediato ignorado, menú bloqueado durante el giro, etiquetas con nombres repetidos, «dar por buena» y «anular acierto», partida guardada. Victoria con corrección antes de confirmar: al anular se retiran uva, racha y estado de victoria; al darla por buena vuelven. Revancha: marcador a cero, sin capas ni fuegos de la gala anterior, música de juego, cada foto con su dueño.

**4. Tamaños** (medidos en la página):

| Ventana | Ruleta | Tablero | Pregunta más larga | Respuestas | Nombres |
|---|---|---|---|---|---|
| 910 × 512 | 466 px (91 % del alto) | — | 20 px | 18 px | 16 px |
| 1366 × 768 | 699 px (91 %) | 662 px (86 %) | 29 px | 27 px | 17 px |
| 1920 × 1080 | 982 px (91 %) | 931 px (86 %) | 41 px (52 px las normales) | 37 px | 30 px |

Con 8 jugadores de nombre largo, marcador «3 seguidas» y la pregunta más larga del banco no hay textos tapados ni botones fuera de pantalla en horizontal. En vertical (820 × 1180 y 390 × 844) los paneles se reordenan y la tarjeta admite desplazamiento.

**5. Producción.** Dirección pública en subcarpeta, caché vacía → 249 archivos guardados → sin red: recarga, plató activo y partida completa sin fallos de sonido (7 de 7 locuciones). Con «menos animaciones». Sin WebGL: versión 2D con las mismas reglas, locuciones y leyenda. Pérdida del contexto 3D a mitad de partida: pasa a 2D conservando turno y marcador y termina la partida. Calidad baja: sin reflejos ni haces.

**6. En el portátil de Ramón (Chrome real):** el plató carga, la cabecera, el sorteo, la ruleta y una pregunta se ven bien y van a 57–60 imágenes por segundo con reflejos. Esa prueba se lanzó por programa y en silencio, así que el navegador no activó el audio: el registro lo apuntó como fallo «el audio no está activo» y mostró el rótulo (comportamiento correcto; con un toque real el audio se activa).

**7. Fotos.** Dos jugadores de nombre parecido («Laura» y «Laura M.»), un retrato vertical, otro horizontal con ampliación y una persona sin foto: cada foto queda unida a su jugador (identificadores distintos), aparece en marcador, atriles, presentación, sorteo, podio y postal (con y sin fotos), sigue con su dueño tras la revancha y se borra con «Borrar fotos» (también del almacenamiento). El paquete familiar se importa de una vez. El repositorio y la web no contienen ninguna foto.

**8. Demostración grabada** en el portátil de Ramón con Edge oculto (gráfica Intel Iris Xe, 1600 × 900), con el sonido interno del juego: entrada, concursantes con foto, ruleta (Ciencia y tecnología, comodín de Historia, fallo y tiempo agotado), tablero (dado, casilla, acierto y fallo), decisiva de Geografía, campanadas y podio. 3 min 56 s. Las 7 locuciones de categoría de la grabación constan como reproducidas en el registro. La captura salió a unas 19 imágenes por segundo (el juego en directo va a 57–60).

## No probadas o pendientes (no se dan por superadas)
- **Escucha.** Nadie ha oído todavía las locuciones nuevas ni la mezcla con música; están verificadas por transcripción y por el registro.
- **Tele por HDMI, mando a distancia, iPad/Safari y móviles reales.**
- **Calidad automática:** programada (resolución interna y reflejos), pero en el portátil no ha hecho falta que actúe y no se ha visto bajar.
- **Lectores de pantalla y sesiones de más de una hora.**

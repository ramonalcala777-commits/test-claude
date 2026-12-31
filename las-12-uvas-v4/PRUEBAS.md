# Las 12 uvas V4 · pruebas realizadas (31-12-2026)

Automáticas, con Chrome dirigido por guion sobre una copia local. El plató 3D se probó con WebGL por software (lento pero fiel);
las reglas, en modo `?2d` (misma lógica). Todas terminaron sin errores de consola ni de red.

| Qué | Resultado |
|---|---|
| Seis jugadores con fotos: presentación completa | 7 locuciones (`recibamos` + seis nombres), 3,1 s entre nombres, 28 s hasta poder jugar; ningún panel visible antes de anunciarse el turno |
| Sin fotos, con nombre no grabado («Pepe») y nombres largos | Iniciales en atril, pantalla y podio; con «Pepe» el presentador calla y el nombre sale en pantalla |
| Saltar la presentación a mitad | No suena ningún nombre después del salto |
| Revancha | Presentación breve (12 s con sorteo), sin desvelar el turno; uvas a cero y fotos con su dueño |
| Ruleta a 6 y a 12 uvas, tablero a 6 y a 12 uvas (partidas completas automáticas) | 19, 51, 73 y 130 preguntas; todas llegan al final |
| Acierto, fallo, tiempo agotado, corrección en los dos sentidos, partida guardada, recarga a mitad | Correcto (casos B1–B6 y prueba de disputa) |
| Comodín con cinco opciones («Ciencia y tecnología» ya ganada) y con una sola pendiente | Panel sin solapes; con una sola, va directa y la anuncia |
| Final ganada con corrección antes de guardar (anular y volver a dar por buena) | El palmarés solo se escribe al confirmar; una sola victoria |
| Seis locuciones de categoría, por todas las vías de ruleta (12) y de tablero (12) | 24 de 24 anunciadas una sola vez |
| Lectura desactivada | El reloj arranca al aparecer las opciones |
| Lectura activada (voz simulada) | Reloj parado mientras lee; arranca al acabar o con «Saltar lectura»; si la voz no arranca, arranca solo a los 2 s |
| Doble pulsación en una respuesta | Una sola uva |
| Pausa con el menú y reanudación | El reloj no avanza y no suenan voces atrasadas |
| Pregunta decisiva | Dos latidos y 2,0 s de suspense |
| Frases ligadas a hechos | «¡Tres aciertos seguidos!» al tercero; «¡A Juanjo solo le falta una uva!» con su aviso |
| Partida real sin atajos (4 jugadores, 16 preguntas, 2 correcciones manuales) | Preguntas contadas = historial (16); aciertos del historial = suma por jugador = uvas (12); palmarés +1; premios coherentes; postal con «Especial Nochevieja 2026» y opción de fotos |
| Modo demostración (`?demo`) | Palmarés, partida guardada y preguntas usadas del dispositivo, intactos |
| 1280×720 y 1920×1080 en 3D | Presentación, pregunta larga (no desborda), comodín, reloj, felicitación y podio sin solapes |
| Sin conexión | 270 archivos guardados; partida completa sin red, con plató y locuciones |
| Sin WebGL y con pérdida de contexto a mitad | Sigue en 2D hasta el final, conservando el marcador |

No probado: ver `PENDIENTE.md`.

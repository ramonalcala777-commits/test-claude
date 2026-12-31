# Las 12 uvas V5 · pruebas realizadas (31-12-2026)

Tres entornos: **(R)** reglas con Chrome dirigido por guion en modo `?2d`; **(3D)** Chrome con WebGL por software, 1280×720;
**(P)** portátil real con Windows, Chrome y gráfica Intel Iris Xe, ventana de 1920×945, versión publicada.

| Qué | Dónde | Resultado |
|---|---|---|
| Misma pregunta, mismo jugador, una vez acertada y otra fallada; fotograma a mitad del suspense | R y 3D | Marcador, leyenda, turno, avisos, texto accesible, uvas y racha idénticos antes y durante. Mismos sonidos en el mismo orden. En 2D la imagen solo cambia en la zona de respuestas; en 3D, además, el confeti y las bombillas, que van con el tiempo y no con el resultado |
| Triple pulsación en la respuesta | R y 3D | Se aplica una vez |
| Recarga a mitad del suspense | R | La uva se aplica al volver, una sola vez |
| Corrección manual de la decisiva: anular y reponer | R y 3D | Uvas y racha vuelven a su valor exacto; doble pulsación al confirmar: una victoria en el palmarés |
| Comodín seguido de pregunta decisiva | R | El panel del comodín ya no está cuando sale el aviso |
| Reloj de 20 s, 30 s y sin límite | R | Al verse las cuatro opciones quedan 20 y 30; tras 3 s de menú abierto el reloj no avanza; sin límite no hay reloj |
| Lectura activada (voz simulada) | R | El tiempo arranca al terminar o al saltarla |
| Color y categoría por cuatro vías (ruleta, tablero, comodín, decisiva) | R | 24 de 24 parejas: locución, rótulo y pregunta coinciden, incluida Rosa · Cine y series forzada |
| Ruleta y tablero, 6 y 12 uvas, partidas completas | R | Todas llegan al final sin errores |
| 2, 5 y 8 jugadores; saltar la presentación | R | Turno oculto hasta el sorteo; ninguna voz pendiente después de saltar |
| Repetición: ver entera y dejarla acabar | R | Datos y palmarés idénticos antes y después |
| Saltar campanadas | R | Llega al resumen sin voces atrasadas |
| Revancha | R | Uvas a cero, turno oculto, palmarés sin duplicar |
| Texto más largo del juego (267 caracteres) a 1920×1080 | R | Sin recortes ni desplazamiento |
| Movimiento reducido | R | Va directa al resumen y a la partida; sin errores |
| Partida real con correcciones: historial, estadísticas y palmarés | R | Cuadran |
| Sin conexión | R | Partida completa sin red, con plató y voces |
| Sin WebGL y con pérdida de contexto | R | Sigue en 2D conservando el marcador |
| El sistema deja mudo el motor de sonido al cerrar y volver (simulado) | R | Lo detecta, lo rehace y la música continúa |
| Rendimiento | P | Apertura 53, presentación 52, tablero 55, ruleta 60, ruleta girando 45, pregunta 38, suspense 51, apagón 58, campanadas y felicitación 60, nombre en luces 41, podio 32 imágenes por segundo. Perfil Automático, una medición de 1,5 a 6 s por escena, 6 fotos cargadas |

No probado: ver `PENDIENTE.md`.

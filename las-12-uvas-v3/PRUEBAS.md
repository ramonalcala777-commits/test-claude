# Informe de pruebas (31-12-2026, tras rehacer el sonido)

Hechas con Google Chrome sin ventana, manejado por programa, sirviendo el juego por http.

**Superadas**
- Partida completa en ruleta, 8 jugadores, 12 uvas (51 preguntas): termina con ganador, sin errores.
- Partida completa en tablero, 8 jugadores, 6 uvas (69 preguntas, con pregunta final fallada y acertada): sin errores.
- Casos límite: recargar tras un fallo (no repite turno), recargar con la pregunta abierta (misma pregunta), recargar tras el acierto ganador (va al final), cerrar el menú de corregir tocando fuera, quitar una uva con la pregunta final abierta, reloj parado con el menú abierto (19 → 19 tras 3 s), toque inmediato ignorado, menú bloqueado durante el giro.
- Etiquetas de fichas con nombres repetidos, «dar por buena» y «anular acierto», aviso de partida guardada.
- Partida animada completa jugada solo con el teclado: telón, sorteo, giro, comodín, rachas, pregunta decisiva, campanadas, «¡Feliz 2027!» y resultados. Sin errores.
- Partida animada con ratón: tiempo agotado (el reloj pasa por ámbar, rojo y latido), pausa con el menú abierto (reloj 17 → 17 y la música se para y sigue), modo tele, tecla M, respuesta fallada, partida sin límite de tiempo y perfiles Ágil y Tranquilo. Sin errores.
- Tablero animado: dado con física, casillas iluminadas, pregunta final, entrada de pregunta decisiva y resultados.
- Dado: 12.000 tiradas simuladas dan 2027, 1986, 1934, 1991, 2036 y 2026 veces cada cara (reparto compatible con un dado sin trucar). Una tirada dura unos 2 s.
- La música cambia cuando debe (leído del motor de sonido): tema en la portada, música tranquila en los ajustes, ruleta o tablero en juego, suspense en la pregunta, pieza decisiva en la pregunta decisiva, victoria en el final.
- Los 203 archivos de sonido (13 de música, 60 efectos, 130 de voz) se descargan y descodifican sin fallos; todas las frases del catálogo tienen su audio.
- Voz: las 88 frases generales y las 42 con nombre se han pasado por un programa de reconocimiento de voz y lo que se entiende coincide con el texto.
- Nombres: el presentador reconoce Virginia, Laura, Paco, Adela, Ramón y Juanjo (también «LAURA» o «Laura M.») y se calla con cualquier otro («Pepe»).
- Sin conexión: tras guardarse los 228 archivos, con la red cortada el juego recarga y se juega una partida completa sin ningún fallo de sonido.
- Palmarés: la partida terminada queda apuntada y aparece en la portada.
- Medidas de los audios: duraciones, comienzo, picos y niveles; bucles de música cortados a compás.

**No se ha podido probar desde aquí (no se dan por superadas)**
- Escucha real: la música, los efectos y la voz están medidos y transcritos, pero no escuchados por una persona.
- iPad y Safari reales: desbloqueo del sonido con el primer toque, interruptor de silencio, pantalla completa, guardado sin conexión y rendimiento.
- Calidad automática: está programada, pero no se ha podido provocar una tableta lenta de verdad para verla actuar.
- Tele con mando o teclado físico.
- Sesiones largas (más de una hora) para vigilar la memoria.
- Lectores de pantalla.

# Informe de pruebas (31-12-2026)

Hechas con Google Chrome sin ventana, manejado por programa, sirviendo el juego por http.

**Superadas**
- Partida completa en ruleta, 8 jugadores, 12 uvas (51 preguntas): termina con ganador, sin errores.
- Partida completa en tablero, 8 jugadores, 6 uvas (70 preguntas, con pregunta final fallada y acertada): sin errores.
- Casos límite: recargar tras un fallo (no repite turno), recargar con la pregunta abierta (misma pregunta), recargar tras el acierto ganador (va al final), cerrar el menú de corregir tocando fuera, quitar una uva con la pregunta final abierta, reloj parado con el menú abierto (19 → 19 tras 3 s), toque inmediato ignorado, menú bloqueado durante el giro.
- Etiquetas de fichas con nombres repetidos, «dar por buena» y «anular acierto», aviso de partida guardada.
- Partida animada completa jugada solo con el teclado (Intro, Espacio, A–D, 1): telón, menú de sonido, sorteo, giro, comodín, rachas, pregunta decisiva, campanadas, «¡Feliz 2027!» y resultados. Sin errores.
- Partida animada con ratón: tiempo agotado (el reloj pasa por ámbar, rojo y latido), pausa con el menú abierto (reloj 17 → 17 y la música de suspense se para y sigue donde iba), modo tele, tecla M, respuesta fallada, partida sin límite de tiempo y perfiles Ágil y Tranquilo. Sin errores.
- En Chrome real de escritorio, desde la dirección pública: la página carga, el sonido se desbloquea con el primer clic y arranca el tema principal.
- Tablero animado a 1024×700: dado, casillas iluminadas, pregunta final elegida por los rivales, entrada de pregunta decisiva, resultados; y vista vertical 820×1180.
- La música cambia cuando debe (comprobado leyendo el estado del motor): tema en la portada, versión tranquila en los ajustes, ruleta o tablero en juego, suspense en la pregunta, pieza decisiva en la pregunta decisiva, victoria en el final.
- Los 146 archivos de sonido se descargan y descodifican sin fallos; ninguna petición devuelve error.
- Medidas de los audios: duraciones, sonoridad (objetivo de −14 a −21 LUFS según la pieza) y picos por debajo de −1 dB.

**No se ha podido probar desde aquí (no se dan por superadas)**
- Escucha real: nadie ha oído todavía la música, los efectos ni la voz. Están medidos, no escuchados.
- iPad y Safari reales: desbloqueo del sonido con el primer toque, interruptor de silencio, pantalla completa y rendimiento.
- Tele con mando o teclado físico.
- Sesiones largas (más de una hora) para vigilar la memoria.
- Lectores de pantalla.

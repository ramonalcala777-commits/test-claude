# Qué hay de nuevo en la versión 2

**Sonido**
- Banda sonora original por fases: tema principal (1 min 43 s en bucle), versión tranquila para preparar la partida, sorteo, ruleta, tablero, suspense de pregunta (20 y 30 s, y un bucle para «sin límite»), pregunta decisiva y pieza de victoria.
- La música de suspense va clavada al reloj: sube a falta de 10 segundos, marca el tictac a falta de 5 y da un golpe en cada uno de los 3 últimos.
- Motor de sonido con cuatro canales (música, efectos, público y presentador), volumen general, fundidos entre piezas, bajada automática de la música cuando habla el presentador y limitador final. Se para al salir de la pestaña y se guarda el volumen.
- 59 efectos: interfaz, giro, clavos de la ruleta, dado, fichas, aparición de la pregunta, acierto, fallo, tiempo agotado, uva, rachas, sintonía de cada categoría, campanadas, cohetes y aplausos.
- Presentador con voz masculina en castellano: 77 frases en 30 situaciones, con probabilidades y descansos para que no se repita. Se puede apagar.

**Espectáculo**
- Telón de entrada y portada con focos.
- Sorteo de quién empieza sincronizado con la música (3,4 s).
- Ruleta con física (3,6 s): frena por rozamiento, y cada clavo dobla el puntero y suena. El botón de girar tiene aro de foco circular.
- Presentación de cada categoría con su color, su dibujo animado y su sintonía (1,3 s).
- Pregunta: el enunciado y las respuestas van apareciendo; el reloj no corre hasta que están las cuatro. La carta no cambia de tamaño al resolverse.
- Reloj nuevo: ámbar a falta de 10 s, rojo a falta de 5 y latido con viñeta roja en los 3 últimos.
- Suspense al responder: la respuesta queda marcada 0,8 s con redoble antes de saberse (1,8 s si es decisiva).
- La uva ganada vuela con estela hasta su hueco, y el marcador no la cuenta hasta que llega.
- Rachas que cuentan entre turnos: 2 «¡Está en racha!», 3 «¡Imparable!», 5 «¡Menudo fenómeno!», 8 «¡Leyenda de Nochevieja!». También «¡Nuevo líder!», «¡Categoría completa!» y «¡A una uva de ganar!».
- Corona para quien va en cabeza, aviso «Turno de …» en cada cambio.
- Pregunta decisiva: cuando alguien se juega la partida (la uva que le falta en la ruleta, o la pregunta final del tablero) hay entrada propia, música épica y suspense largo.
- Tablero: sonido en los botes del dado y en cada paso de la ficha, aviso de «tira otra vez».
- Final de Nochevieja (unos 25 s, se puede saltar): ciudad de noche con torre del reloj, doce campanadas con una uva por campanada, «¡Feliz 2027!» (el año se calcula solo), fuegos con estela, trofeo, podio con medallas y clasificación.
- Estadísticas y premios: Puntería fina, El rayo, Racha de la noche, Especialista, Respuesta relámpago y Sin prisa ninguna.

**Ajustes y accesibilidad**
- Menú «Sonido y espectáculo»: perfiles Espectáculo, Ágil y Tranquilo; cinco volúmenes; presentador, público, menos animaciones, modo tele, silenciar; ritmo; calidad de efectos; pantalla completa.
- Modo tele (letra grande) y teclado completo.
- Se respeta «reducir movimiento» del sistema: sin secuencias, con el juego intacto.

**Orden interno**
- El código pasa de un solo archivo a módulos (`js/`), con el sonido y la voz en carpetas propias.
- La partida guardada de la V2 es independiente de la de la V1.

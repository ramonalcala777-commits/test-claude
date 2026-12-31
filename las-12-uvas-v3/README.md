# Las 12 uvas · versión 2

Concurso de preguntas de Nochevieja para jugar en grupo (2 a 8 jugadores) en una tableta, un ordenador o una tele.
Es una web estática: no necesita servidor propio, claves ni conexión a servicios externos durante la partida.
La versión 1 sigue intacta en la carpeta `las-12-uvas/`.

## Cómo abrirlo
Tiene que servirse por http(s) (GitHub Pages, o en local `python3 -m http.server` dentro de esta carpeta).
Abierto como archivo suelto (`file://`) el juego funciona, pero el navegador no deja cargar el sonido.

## Estructura
```
index.html              página (solo el marcado)
css/fuentes.css         tipografías incrustadas (Bitter y Fira Sans)
css/juego.css           estilos de base
css/v2.css              telón, portada, avisos, categorías, suspense, reloj, final y menú de sonido
js/datos/               las 600 preguntas, un archivo por categoría
js/audio-manifiesto.js  puntos de bucle y duraciones de la música
js/voz-catalogo.js      frases del presentador (grupo -> frases) y frases con nombre (VOZ_NOMBRES)
js/precache-lista.js    lista de archivos que se guardan para jugar sin conexión (generada)
js/ajustes.js           ajustes (X), perfiles, calidad automática, palmarés y guardado sin conexión
js/audio.js             motor de sonido (Son): buses música/efectos/ambiente/voz, fundidos, limitador
js/voz.js               presentador (Voz): probabilidades y descansos por tipo de frase
js/estadisticas.js      estadísticas por jugador y premios del final
js/juego.js             núcleo: estado, reglas, ruleta, tablero, preguntas, efectos y menú
js/final.js             final de Nochevieja: campanadas, fuegos, podio y premios
js/arranque.js          teclado (modo tele), arranque y registro del servicio sin conexión
sw.js                   servicio que sirve lo guardado cuando no hay red
manifest.webmanifest    datos para «Añadir a pantalla de inicio»
iconos/                 icono de la app
audio/musica/           banda sonora (MP3; cada pieza tiene dos versiones, _1 y _2, que se alternan)
audio/sfx/              efectos (MP3)
audio/voz/              frases del presentador (MP3, una por id; las de nombre son n_<nombre>_<tipo>)
herramientas/audio/elevenlabs/  programas que cortan, nivelan y montan los audios generados con ElevenLabs
herramientas/audio/     (resto) programas de los pocos sonidos de interfaz hechos a mano
herramientas/lista-precache.py  regenera js/precache-lista.js
```

## Añadir o cambiar una frase del presentador
1. Graba el MP3 y déjalo en `audio/voz/<id>.mp3`.
2. Añade `{id, t: texto, d: segundos}` al grupo que toque en `js/voz-catalogo.js`.
Cuándo y con qué frecuencia habla cada grupo está en la tabla `REGLAS` de `js/voz.js`.

## Nombres que dice el presentador
Solo dice los nombres grabados: Virginia, Laura, Paco, Adela, Ramón y Juanjo (mira la primera palabra del nombre, sin importar mayúsculas ni tildes).
Con cualquier otro nombre usa las frases generales, sin nombrar a nadie.
Para añadir uno: grabar las siete frases (`turno, toca, empieza, gana, bien, decide, racha`) como `audio/voz/n_<nombre>_<tipo>.mp3` y apuntarlo en `VOZ_NOMBRES`.

## Sin conexión
La primera vez que se abre con internet, el juego guarda todo (unos 15 MB) en el dispositivo; el menú «Sonido y espectáculo» dice cuándo ha terminado.
Después funciona sin red. Tras cambiar archivos hay que ejecutar `python3 herramientas/lista-precache.py`; si cambia un sonido sin cambiar de nombre, subir además el número de `uvas12v2-c1` en `sw.js` y `js/ajustes.js`.

## Teclado
A B C D (o 1 2 3 4) responden · Espacio o Intro: girar, tirar, continuar, saltar · 1 a 6 eligen categoría en los comodines ·
Esc abre o cierra el menú · M silencia · F pantalla completa.

Más información: `CAMBIOS-V2.md` (qué hay de nuevo), `PRUEBAS.md` (qué se ha probado y qué no), `PENDIENTE.md` (limitaciones) y `LICENCIAS.md`.

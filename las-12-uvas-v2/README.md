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
js/voz-catalogo.js      frases del presentador (grupo -> frases)
js/ajustes.js           ajustes de sonido y espectáculo (X), perfiles y su menú
js/audio.js             motor de sonido (Son): buses música/efectos/ambiente/voz, fundidos, limitador
js/voz.js               presentador (Voz): probabilidades y descansos por tipo de frase
js/estadisticas.js      estadísticas por jugador y premios del final
js/juego.js             núcleo: estado, reglas, ruleta, tablero, preguntas, efectos y menú
js/final.js             final de Nochevieja: campanadas, fuegos, podio y premios
js/arranque.js          teclado (modo tele) y arranque
audio/musica/           banda sonora (MP3)
audio/sfx/              efectos (MP3)
audio/voz/              frases del presentador (MP3, una por id del catálogo)
herramientas/audio/     programas con los que se compuso la música, los efectos y la voz
```

## Añadir o cambiar una frase del presentador
1. Graba el MP3 y déjalo en `audio/voz/<id>.mp3`.
2. Añade `{id, t: texto, d: segundos}` al grupo que toque en `js/voz-catalogo.js`.
Cuándo y con qué frecuencia habla cada grupo está en la tabla `REGLAS` de `js/voz.js`.

## Teclado
A B C D (o 1 2 3 4) responden · Espacio o Intro: girar, tirar, continuar, saltar · 1 a 6 eligen categoría en los comodines ·
Esc abre o cierra el menú · M silencia · F pantalla completa.

Más información: `CAMBIOS-V2.md` (qué hay de nuevo), `PRUEBAS.md` (qué se ha probado y qué no), `PENDIENTE.md` (limitaciones) y `LICENCIAS.md`.

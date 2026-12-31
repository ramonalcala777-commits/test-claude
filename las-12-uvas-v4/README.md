# Las 12 uvas · versión 4

Concurso de preguntas de Nochevieja para jugar en familia (2 a 8 jugadores o equipos) en una tele, un ordenador o una tableta,
ahora en un plató de televisión en tres dimensiones. Es una web estática: no necesita servidor propio, cuentas ni claves,
y durante la partida no consulta ningún servicio externo. Las versiones 1, 2 y 3 siguen intactas en sus carpetas.

## Cómo abrirlo
Tiene que servirse por http(s): GitHub Pages (subcarpeta `las-12-uvas-v4/`) o, en local, `python3 -m http.server` dentro de esta carpeta.
Con `?demo` se juega en modo demostración: nada de lo que pase se guarda (palmarés, preguntas usadas, partida). Añadiendo `?2d` a la dirección se juega sin el plató 3D (misma lógica, locuciones y leyenda). Con `?dev` se escribe en la consola el registro de locuciones.

## Estructura
```
index.html              página (solo el marcado)
css/juego.css, v2.css   estilos de base heredados
css/v3.css              diseño para tele, leyenda, avisos, fotos y capa HTML sobre el plató
js/datos/               las 600 preguntas, un archivo por categoría (sin cambios)
js/ajustes.js           ajustes, perfiles, palmarés, guardado sin conexión, «Probar las seis categorías» y «Conocer las categorías»
js/audio.js             motor de sonido (Son): buses música/efectos/público/voz, bajada automática al hablar, limitador
js/voz.js               presentador (Voz): comentarios de ambiente y locuciones OBLIGATORIAS con registro
js/voz-catalogo.js      frases del presentador y frases con nombre
js/fotos.js             fotos de los concursantes: editor de encuadre, paquete familiar, todo en el dispositivo
js/juego.js             núcleo: estado único de la partida, reglas, ruleta, tablero, preguntas, comodines, avisos y menú
js/final.js             campanadas, podio, premios y postal de recuerdo
js/arranque.js          teclado y mando (flechas, Intro, A–D), arranque y registro del servicio sin conexión
js/plato.js             plató 3D (Three.js): decorado, luces, cámaras, ruleta, tablero, dado, fichas y atriles
js/plato-led.js         texturas dibujadas por programa: pantalla con la Puerta del Sol, reloj, logotipo, atriles
lib/                    Three.js r170 (MIT) y dos complementos suyos (Reflector, RoomEnvironment)
audio/                  música, efectos y voz (MP3)
sw.js, manifest…        funcionamiento sin conexión e instalación como app
herramientas/           programas auxiliares (lista de precarga y tratamiento de los audios)
```

## Cómo se relacionan las piezas
Un único estado (`S` en `js/juego.js`) gobierna todo. El sonido, la voz, la interfaz y el plató solo lo leen.
El azar (ruleta, dado, preguntas) se decide en la lógica y nunca depende de los fotogramas: si una animación se salta
o el plató falla, el resultado y el marcador son los mismos. Si WebGL no está o se pierde, se quita la clase `p3d` y sigue el 2D.

## Categorías
Hay un solo catálogo (`CATS` en `js/juego.js`): identificador, nombre, color, nombre del color, símbolo, locución y efecto.
Toda pregunta entra por `preguntar()` → `presentar()` → `anunciar()`, que dice «¡Color! Categoría» exactamente una vez
(`Voz.obligatoria`). Los comentarios de ambiente nunca pueden silenciarla; si el audio falla hay rótulo y voz del dispositivo.
`Voz.registro` guarda pregunta, origen, categoría, archivo, inicio, fin y motivo de fallo o cancelación.

## Fotos
Se cargan en el juego (círculo junto a cada nombre) o importando un «paquete familiar» (.json). Se guardan solo en el
dispositivo (clave `uvas12v3_familia`), se pueden borrar y no forman parte de esta web. Sin fotos, se usan las iniciales.

## Datos guardados
La V3 escribe solo en claves `uvas12v3_*` y en la caché `uvas12v3-c1`. La primera vez copia (sin borrar) ajustes, palmarés
y preguntas ya usadas de la V2.

## Teclado y mando
Flechas para moverse entre respuestas, categorías y casillas · Intro o Espacio: acción principal · A–D o 1–4 responden
· 1–6 eligen categoría · Esc: menú · M: silencio · F: pantalla completa.

Más información: `CAMBIOS-V3.md`, `PRUEBAS.md`, `PENDIENTE.md` y `LICENCIAS.md`.

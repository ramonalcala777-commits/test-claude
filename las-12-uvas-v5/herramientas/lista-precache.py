"""Genera js/precache-lista.js: la lista de archivos que el juego guarda para funcionar sin conexión. Ejecutar tras añadir o quitar archivos."""
import os, json
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); l = ['./', 'index.html', 'manifest.webmanifest']
for carpeta in ('css', 'js', 'lib', 'iconos', 'audio'):
    for d, _, fs in sorted(os.walk(os.path.join(raiz, carpeta))):
        for f in sorted(fs):
            if f.endswith(('.css', '.js', '.png', '.mp3')) and f != 'precache-lista.js': l.append(os.path.relpath(os.path.join(d, f), raiz).replace(os.sep, '/'))
l.append('js/precache-lista.js')
open(os.path.join(raiz, 'js', 'precache-lista.js'), 'w', encoding='utf-8').write('/* Archivos que se guardan para jugar sin conexión. Lo genera herramientas/lista-precache.py */\nself.PRECACHE=' + json.dumps(l) + ';\n')
print(len(l), 'archivos')

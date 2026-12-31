import sys, os, json, glob, numpy as np, subprocess, wave
sys.path.insert(0, '/home/claude/el')
from cortar import cortes, parecido, SR
from oir import cargar, oir
from frases import FRASES
D = '/mnt/user-data/uploads/Downloads/'
TANDAS = [('13_47_55', FRASES[:13]), ('13_50_42', FRASES[13:52]), ('13_52_09', FRASES[52:])]
OUT = '/home/claude/el/voz/'; os.makedirs(OUT, exist_ok=True)
def a16(c): return np.interp(np.arange(0, len(c), SR / 16000), np.arange(len(c)), c).astype(np.float32)
elegidas = {}; informe = []
for marca, fr in TANDAS:
    for ruta in sorted(glob.glob(D + f'*{marca}*.mp3')):
        x = cargar(ruta, SR); sg = cortes(x); ver = '2' if '(1)' in ruta else '1'
        clips = [(x[max(0, a - int(.03 * SR)): b + int(.15 * SR)]) for a, b in sg]
        textos = [oir(a16(c)) for c in clips]
        print(marca, ver, 'cortes', len(clips), 'esperados', len(fr), flush=True)
        # alineación: si el número cuadra, uno a uno; si no, por parecido en orden
        j = 0
        for (i, g, t) in fr:
            mejor = None
            for k in range(j, min(len(clips), j + 3)):
                p = parecido(textos[k], t)
                if mejor is None or p > mejor[0]: mejor = (p, k)
            if mejor is None: continue
            p, k = mejor
            if p >= .55: j = k + 1
            informe.append((i, ver, round(p, 2), textos[k], t))
            if p > elegidas.get(i, (0,))[0] + (.03 if ver == '2' else 0): elegidas[i] = (p, clips[k], textos[k], ver)
man = {}; malas = []
for (i, g, t) in FRASES:
    if i not in elegidas or elegidas[i][0] < .75: malas.append((i, t, elegidas.get(i, (0, None, ''))[2])); 
    if i not in elegidas: continue
    p, c, tx, ver = elegidas[i]
    c = c / (np.abs(c).max() or 1) * .9; n = len(c); f = int(.006 * SR); c[:f] *= np.linspace(0, 1, f); f2 = int(.1 * SR); c[-f2:] *= np.linspace(1, 0, f2)
    tmp = OUT + i + '.wav'
    with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((c * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af', 'highpass=f=70,acompressor=threshold=-18dB:ratio=3:attack=5:release=120:makeup=3,alimiter=limit=0.84:level=false', '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', '96k', OUT + i + '.mp3'], check=True); os.remove(tmp)
    man.setdefault(g, []).append(dict(id=i, t=t, d=round(n / SR, 2)))
    print(f'{i:10s} v{ver} {p:.2f} {n/SR:4.1f}s «{tx}»', flush=True)
json.dump(man, open('/home/claude/el/voz-catalogo.json', 'w'), ensure_ascii=False, indent=1)
print('DUDOSAS:', [(i, t, tx) for i, t, tx in malas])

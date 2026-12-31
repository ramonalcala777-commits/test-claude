import sys, os, json, glob, numpy as np, subprocess, wave
sys.path.insert(0, '/home/claude/el')
from cortar import cortes, parecido, SR
from oir import cargar, oir
D = '/mnt/user-data/uploads/Downloads/'
FR = [('cc_his','¡Morado! Historia de España.'),('cc_dep','¡Naranja! Deportes.'),('cc_cin','¡Rosa! Cine y series.'),('cc_act','¡Azul! Actualidad y sucesos.'),('cc_cie','¡Amarillo! Ciencia y tecnología.'),('cc_geo','¡Turquesa! Geografía.'),
 ('com_elige','Ya tienes esa uva. Elige otra.'),('com_unica','Ya tienes esa uva. Vamos a por la que te falta.'),('ultima','¡Y cae la última uva!'),('dec_at','Atención. Si aciertas, ganas la partida.'),
 ('seis_cat','Estas son las seis categorías.'),('bien_esp','¡Bienvenidos al especial de Nochevieja de Las doce uvas!'),('concurs','¡Presentamos a los concursantes de esta noche!'),('lider_racha','¡Tenemos nuevo líder, y además en racha!')]
OUT = '/home/claude/v3/audio/voz/'
def a16(c): return np.interp(np.arange(0, len(c), SR / 16000), np.arange(len(c)), c).astype(np.float32)
el = {}
for ruta in sorted(glob.glob(D + '*16_24_34*.mp3')):
    x = cargar(ruta, SR); sg = cortes(x, pausa=1.05); ver = '2' if '(1)' in ruta else '1'
    clips = [(x[max(0, a - int(.03 * SR)): b + int(.15 * SR)]) for a, b in sg]; textos = [oir(a16(c)) for c in clips]
    print(ver, 'cortes', len(clips), 'esperados', len(FR)); j = 0
    for (i, t) in FR:
        mejor = None
        for k in range(j, min(len(clips), j + 3)):
            p = parecido(textos[k], t)
            if mejor is None or p > mejor[0]: mejor = (p, k)
        if mejor is None: continue
        p, k = mejor
        if p >= .55: j = k + 1
        print(f'  {i:11s} v{ver} {p:.2f} {len(clips[k])/SR:4.1f}s «{textos[k]}»')
        if p > el.get(i, (0,))[0] + (.03 if ver == '2' else 0): el[i] = (p, clips[k], ver)
man = {}
for (i, t) in FR:
    if i not in el: print('FALTA', i); continue
    p, c, ver = el[i]; c = c / (np.abs(c).max() or 1) * .9; n = len(c); f = int(.006 * SR); c[:f] *= np.linspace(0, 1, f); f2 = int(.1 * SR); c[-f2:] *= np.linspace(1, 0, f2)
    tmp = '/tmp/' + i + '.wav'
    with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((c * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af', 'highpass=f=70,acompressor=threshold=-18dB:ratio=3:attack=5:release=120:makeup=3,alimiter=limit=0.84:level=false', '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', '96k', OUT + i + '.mp3'], check=True)
    man[i] = dict(t=t, d=round(n / SR, 2), p=round(p, 2), v=ver)
json.dump(man, open('/home/claude/el/v3-frases.json', 'w'), ensure_ascii=False, indent=1); print(json.dumps(man, ensure_ascii=False))

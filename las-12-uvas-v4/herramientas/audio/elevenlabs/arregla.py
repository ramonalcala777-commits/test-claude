import sys, glob, numpy as np, subprocess, wave, os, json
sys.path.insert(0, '/home/claude/el')
from cortar import cortes, SR
from oir import cargar, oir
from frases import FRASES
OUT = '/home/claude/el/voz/'
def guarda(c, i):
    c = c / (np.abs(c).max() or 1) * .9; f = int(.006 * SR); c[:f] *= np.linspace(0, 1, f); f2 = int(.1 * SR); c[-f2:] *= np.linspace(1, 0, f2)
    tmp = OUT + i + '.wav'
    with wave.open(tmp, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((c * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af', 'highpass=f=70,acompressor=threshold=-18dB:ratio=3:attack=5:release=120:makeup=3,alimiter=limit=0.84:level=false', '-ac', '1', '-codec:a', 'libmp3lame', '-b:a', '96k', OUT + i + '.mp3'], check=True); os.remove(tmp)
    return len(c) / SR
if __name__ == '__main__':
    ruta = [r for r in glob.glob('/mnt/user-data/uploads/Downloads/*13_52_09*.mp3') if '(1)' not in r][0]
    x = cargar(ruta, SR); sg = cortes(x); fr = FRASES[52:]; assert len(sg) == len(fr)
    man = json.load(open('/home/claude/el/voz-catalogo.json'))
    for n, (i, g, t) in enumerate(fr):
        if i in ('feliz2027', 'feliz2028'):
            a, b = sg[n]; c = x[max(0, a - int(.03 * SR)): b + int(.15 * SR)].copy(); d = guarda(c, i)
            print(i, round(d, 2), oir(OUT + i + '.mp3')); man[g] = [dict(id=i, t=t, d=round(d, 2))]
    json.dump(man, open('/home/claude/el/voz-catalogo.json', 'w'), ensure_ascii=False, indent=1)
    print(sum(len(v) for v in man.values()), 'frases;', len(man), 'grupos')

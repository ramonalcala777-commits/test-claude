import sys, wave, json, io, numpy as np
sys.path.insert(0, '/home/claude/audio'); sys.path.insert(0, '/home/claude/voz')
from lib import *
from catalogo import FRASES
from piper import PiperVoice, SynthesisConfig
from scipy.signal import resample_poly
v = PiperVoice.load('/home/claude/voz/modelos/es_ES-davefx-medium.onnx')
cfg = SynthesisConfig(length_scale=0.93, noise_scale=0.6, noise_w_scale=0.7)
OUT = '/home/claude/v2/audio/voz/'; man = {}
def rev(x, ir, mezcla):
    x = np.vstack([x, np.zeros((int(.35 * SR), 2), np.float32)])
    h = np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1); return (x + h * mezcla).astype(np.float32)
for (i, g, t) in FRASES:
    b = io.BytesIO(); w = wave.open(b, 'wb'); v.synthesize_wav(t, w, syn_config=cfg); w.close(); b.seek(0)
    r = wave.open(b); m = np.frombuffer(r.readframes(r.getnframes()), np.int16).astype(np.float32) / 32768; sr = r.getframerate()
    nz = np.where(np.abs(m) > 0.01)[0]; m = m[max(0, nz[0] - int(.02 * sr)): nz[-1] + int(.08 * sr)]
    m = resample_poly(m, 2, 1).astype(np.float32) if sr == 22050 else m
    m = filtro(m, 'high', 85); x = np.stack([m, m], 1); x = rev(x, ESTUDIO, .10)
    d = guardar(fundidos(x / (np.abs(x).max() or 1) * .8, .004, .12), OUT + i + '.mp3', lufs=-17, kbps=96, pico=-1.5, comp=True)  # después se pasan a mono (ffmpeg -ac 1 -b:a 64k) para gastar la mitad de memoria
    man.setdefault(g, []).append(dict(id=i, t=t, d=round(d, 2))); print(i, round(d, 2), flush=True)
open('/home/claude/v2/js/voz-catalogo.js', 'w', encoding='utf-8').write('/* Catálogo de frases del presentador (generado por herramientas/voz). grupo -> [{id, t: texto, d: segundos}] */\nwindow.VOZ_CATALOGO=' + json.dumps(man, ensure_ascii=False, indent=1) + ';\n')

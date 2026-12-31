"""Corta una tanda de frases (separadas por pausas largas) y comprueba con Whisper que cada corte dice lo que toca."""
import sys, re, unicodedata, numpy as np, subprocess, os
sys.path.insert(0, '/home/claude/el')
from oir import cargar, oir
from frases import trozos
SR = 44100
def norm(s):
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9 ]', '', s).split()
def parecido(a, b):
    a, b = norm(a), norm(b)
    if not a or not b: return 0
    import difflib; return difflib.SequenceMatcher(None, ' '.join(a), ' '.join(b)).ratio()
def cortes(x, umbral=0.012, pausa=0.9):
    e = np.abs(x); v = 441; n = len(e) // v; env = e[:n * v].reshape(n, v).max(1) > umbral
    segs = []; i = 0
    while i < n:
        if env[i]:
            j = i; ult = i
            while j < n and (j - ult) * v / SR < pausa:
                if env[j]: ult = j
                j += 1
            segs.append((i * v, (ult + 1) * v)); i = j
        else: i += 1
    return segs
def procesa(ruta, k, salida):
    x = cargar(ruta, SR); fr = trozos()[k]; sg = cortes(x)
    res = []
    for n, (a, b) in enumerate(sg):
        c = x[max(0, a - int(.03 * SR)): b + int(.12 * SR)]; t = oir(np.interp(np.arange(0, len(c), SR / 16000), np.arange(len(c)), c).astype(np.float32))
        res.append((a / SR, (b - a) / SR, t, c))
    ok = len(res) == len(fr); out = []
    for n, (t0, d, t, c) in enumerate(res):
        esp = fr[n] if n < len(fr) else ('?', '?', '?'); p = parecido(t, esp[2]); out.append((esp[0], p, d, t, c))
        print(f"{'OK ' if p > .8 else '?? '}{esp[0]:10s} {d:4.1f}s  {p:.2f}  «{t}»  ← «{esp[2]}»")
    print('cortes', len(res), 'esperados', len(fr))
    return ok, out
if __name__ == '__main__':
    procesa(sys.argv[1], int(sys.argv[2]), None)

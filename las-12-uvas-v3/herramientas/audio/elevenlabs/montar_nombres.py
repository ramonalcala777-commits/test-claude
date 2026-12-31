import sys, json, glob, numpy as np
sys.path.insert(0, '/home/claude/el')
from cortar import cortes, parecido, SR
from oir import cargar, oir
from arregla import guarda
L = json.load(open('nombres.json')); man = {}
def a16(c): return np.interp(np.arange(0, len(c), SR / 16000), np.arange(len(c)), c).astype(np.float32)
mejor = {}
for ruta in sorted(glob.glob('/mnt/user-data/uploads/Downloads/*14_20_31*.mp3')):
    x = cargar(ruta, SR); sg = cortes(x); ver = '2' if '(1)' in ruta else '1'
    print(ver, 'cortes', len(sg), 'esperados', len(L), flush=True)
    if len(sg) != len(L): continue
    for (i, k, t), (a, b) in zip(L, sg):
        c = x[max(0, a - int(.03 * SR)): b + int(.15 * SR)].copy(); tx = oir(a16(c)); p = parecido(tx, t)
        if p > mejor.get(i, (0,))[0] + (.03 if ver == '2' else 0): mejor[i] = (p, c, tx)
for (i, k, t) in L:
    if i not in mejor: print('FALTA', i); continue
    p, c, tx = mejor[i]; d = guarda(c, i); man[i] = dict(t=t, d=round(d, 2))
    print(f"{'OK' if p > .8 else '??'} {i:22s} {p:.2f} {d:.1f}s «{tx}»", flush=True)
json.dump(man, open('nombres-catalogo.json', 'w'), ensure_ascii=False)

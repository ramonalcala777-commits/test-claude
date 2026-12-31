"""Efectos de sonido de «Las 12 uvas»: golpes musicales con instrumentos muestreados y sonidos físicos sintetizados."""
import sys
from lib import *
OUT = '/home/claude/v2/audio/sfx/'
rng = np.random.default_rng(7)

def norm(x, pico=.8):
    m = float(np.abs(x).max()) or 1; return (x / m * pico).astype(np.float32)
def sal(nombre, x, pico=.8, ent=.002, fuera=.05, kbps=112):
    x = fundidos(norm(np.asarray(x, np.float32), pico), ent, fuera)
    d = guardar(x, OUT + nombre + '.mp3', lufs=None, kbps=kbps, pico=-1.0, comp=False); print(f'{nombre}: {d:.2f} s', flush=True)
def estereo(m, ancho=0.0):
    m = np.asarray(m, np.float32)
    if ancho <= 0: return np.stack([m, m], 1)
    d = int(ancho * SR); return np.stack([m, np.concatenate([np.zeros(d, np.float32), m[:-d]])], 1)
def ruido(n): return rng.standard_normal(n).astype(np.float32)
def env(n, at=.003, dec=.2, curva=4.0):
    t = np.arange(n) / SR; e = np.exp(-t * curva / dec); a = int(at * SR)
    if a: e[:a] *= np.linspace(0, 1, a)
    return e.astype(np.float32)
def seno(f, n, fase=0): return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f, (n,))) / SR + fase).astype(np.float32)
def rev(x, ir=SALA, mezcla=.3):
    cola = np.zeros((len(ir), 2), np.float32); x = np.vstack([x, cola])
    h = np.stack([fftconvolve(x[:, c], ir[:, c])[:len(x)] for c in (0, 1)], 1); return (x + h * mezcla).astype(np.float32)
def pieza(bpm=120): return Pieza(bpm)
def corta(x, seg): return x[: int(seg * SR)]

# ---------- interfaz ----------
def interfaz():
    for i, (k, v) in enumerate(((77, 70), (76, 64))):
        P = pieza(); P.pista('w', 115, vol=.7, rev=.15, humano=0); P.n('w', 0, .1, k, v); sal(f'clic{i+1}', corta(P.render(.2, .25, ESTUDIO), .22), .5)
    P = pieza(); P.pista('m', 12, vol=.8, rev=.3, humano=0); P.n('m', 0, .3, 'C5', 80); P.n('m', .2, .4, 'G5', 84); sal('selec', corta(P.render(1, .5, ESTUDIO), .6), .6)
    P = pieza(); P.pista('m', 12, vol=.8, rev=.3, humano=0); P.n('m', 0, .3, 'G5', 76); P.n('m', .2, .4, 'C5', 72); sal('atras', corta(P.render(1, .5, ESTUDIO), .6), .55)
    # entrar: platillo que crece, acorde y destello
    P = pieza(); P.pista('inv', 119, vol=.7, rev=.4, humano=0); P.pista('met', 61, vol=.9, rev=.4, humano=0); P.pista('gl', 9, vol=.6, pan=.3, rev=.5, humano=0); P.pista('bat', 0, 128, vol=.8, rev=.3, humano=0)
    P.pista('arpa', 46, vol=.7, pan=-.3, rev=.5, humano=0)
    P.n('inv', 0, 1.6, 'C5', 100); P.acorde('met', 1.6, 2.2, voces('F', 60) + [nota('F5')], 108); P.n('bat', 1.6, 2, 49, 104); P.n('bat', 1.6, .3, 36, 110)
    for i, k in enumerate(('F5', 'A5', 'C6', 'F6', 'A6')): P.n('gl', 1.7 + i * .12, 1, k, 92)
    for i, k in enumerate(('F3', 'A3', 'C4', 'F4', 'A4', 'C5', 'F5', 'A5')): P.n('arpa', .9 + i * .09, 1.2, k, 80)
    sal('entrar', P.render(4, 1.6), .85, fuera=.5)
    # barrido de aire
    for nombre, f0, f1, d in (('barrido', 300, 3200, .45), ('barrido_baja', 2600, 350, .5)):
        n = int(d * SR); r = ruido(n); fc = np.geomspace(f0, f1, n); y = np.zeros(n, np.float32); bl = 2048
        for i in range(0, n, bl):
            y[i:i + bl] = filtro(r[max(0, i - 4096):i + bl], 'bandpass', [fc[i] * .7, fc[i] * 1.4])[-min(bl, n - i):]
        y *= np.sin(np.linspace(0, np.pi, n)) ** 1.5; sal(nombre, rev(estereo(y, .004), ESTUDIO, .25), .5)

# ---------- ruleta ----------
def ruleta():
    for i, (k, v) in enumerate(((37, 96), (37, 84), (76, 80))):   # paso del puntero por un separador
        P = pieza(); P.pista('b', 0, 128, vol=.9, rev=.08, humano=0); P.pista('w', 115, vol=.4, rev=.08, humano=0)
        if k == 37: P.n('b', 0, .1, 37, v)
        else: P.n('w', 0, .1, 79, v); P.n('b', 0, .1, 37, 70)
        sal(f'tic{i+1}', corta(P.render(.2, .2, ESTUDIO), .12), .62, fuera=.03)
    # giro: 3,6 s de tensión que sube y un golpe de resolución
    P = pieza(120); G = 7.2
    P.pista('caja', 0, 128, vol=.7, rev=.25, humano=0); P.pista('trem', 44, vol=.6, rev=.5, humano=0); P.pista('inv', 119, vol=.5, rev=.4, humano=0)
    P.pista('orq', 55, vol=.8, rev=.4, humano=0); P.pista('bat', 0, 128, vol=.9, rev=.3, humano=0); P.pista('tim', 47, vol=.8, rev=.4, humano=0)
    n = 44
    for i in range(n): P.n('caja', G * (i / n) ** .8, .1, 38, 28 + int(70 * (i / n) ** 1.6))
    for i, k in enumerate(('D4', 'E4', 'F4', 'G4', 'A4', 'Bb4')): P.n('trem', i * G / 6, G / 6 + .1, k, 56 + i * 9); P.n('trem', i * G / 6, G / 6 + .1, nota(k) - 12, 50 + i * 9)
    P.n('inv', G - 3, 3, 'C5', 96); P.acorde('orq', G, 1.5, [nota('D4'), nota('A4'), nota('D5')], 112); P.n('bat', G, 2, 49, 108); P.n('bat', G, .3, 36, 116); P.n('tim', G, 2, 'D2', 112)
    sal('giro', P.render(G + 3, 1.5), .85, fuera=.5)

# ---------- dado y fichas ----------
def dado():
    for i, (f, d, k) in enumerate(((150, .09, 76), (190, .07, 77), (120, .11, 76))):
        n = int(.3 * SR); golpe = seno(np.linspace(f * 1.6, f, n), n) * env(n, .001, d) + filtro(ruido(n), 'low', 1800) * env(n, .001, d * .5) * .7
        P = pieza(); P.pista('w', 115, vol=.6, rev=.1, humano=0); P.n('w', 0, .1, k - 12, 100)
        w = P.render(.3, .2, ESTUDIO)[:n]; sal(f'dado{i+1}', rev(estereo(golpe) * .9 + w, ESTUDIO, .2), .75)
    # agitar: repiqueteo irregular
    n = int(.55 * SR); y = np.zeros(n, np.float32)
    for t in np.sort(rng.uniform(0, .5, 14)):
        i = int(t * SR); m = min(n - i, int(.05 * SR)); y[i:i + m] += filtro(ruido(m), 'bandpass', [900, 4200]) * env(m, .0005, .02) * rng.uniform(.4, 1)
    sal('dado_agita', rev(estereo(y, .003), ESTUDIO, .2), .55)
    for i, k in enumerate(('C4', 'D4', 'E4')):   # paso de ficha
        P = pieza(); P.pista('m', 12, vol=.9, rev=.2, humano=0); P.pista('b', 0, 128, vol=.5, rev=.1, humano=0); P.n('m', 0, .2, k, 96); P.n('b', 0, .1, 37, 60)
        sal(f'paso{i+1}', corta(P.render(.4, .4, ESTUDIO), .32), .6)
    P = pieza(); P.pista('m', 12, vol=.9, rev=.3, humano=0); P.pista('g', 9, vol=.6, rev=.4, humano=0); P.acorde('m', 0, .5, [nota('C4'), nota('G4')], 96); P.n('g', .1, .6, 'C6', 80)
    sal('llegar', corta(P.render(1, .8, ESTUDIO), .9), .65)
    P = pieza(); P.pista('g', 9, vol=.8, rev=.4, humano=0); P.pista('w', 115, vol=.5, rev=.2, humano=0)
    for i in range(6): P.n('w', i * .12, .1, 76 + (i % 2), 70 + i * 5)
    P.n('g', .8, 1, 'G6', 100); P.n('g', .95, 1, 'C7', 100); sal('tira_otra', corta(P.render(2, 1, ESTUDIO), 1.3), .7)

# ---------- preguntas y resultados ----------
def preguntas():
    P = pieza(); P.pista('arpa', 46, vol=.8, rev=.45, humano=0); P.pista('inv', 119, vol=.4, rev=.3, humano=0)
    for i, k in enumerate(('D4', 'F4', 'A4', 'D5', 'F5', 'A5')): P.n('arpa', .3 + i * .1, 1.2, k, 76 + i * 4)
    P.n('inv', 0, .9, 'C5', 70); sal('aparece', corta(P.render(3, 1.2), 1.6), .6, fuera=.4)
    for i, k in enumerate(('A5', 'C6', 'D6', 'F6')):
        P = pieza(); P.pista('m', 12, vol=.8, rev=.25, humano=0); P.n('m', 0, .2, k, 78); sal(f'resp{i+1}', corta(P.render(.4, .3, ESTUDIO), .3), .45)
    P = pieza(); P.pista('m', 12, vol=.9, rev=.2, humano=0); P.pista('b', 0, 128, vol=.7, rev=.15, humano=0); P.acorde('m', 0, .3, [nota('D4'), nota('A4')], 100); P.n('b', 0, .2, 36, 96)
    sal('elegir', corta(P.render(.5, .4, ESTUDIO), .45), .7)
    for nombre, dur in (('suspense', 0.8), ('suspense_largo', 1.8)):
        P = pieza(120); T = dur * 2
        P.pista('caja', 0, 128, vol=.7, rev=.25, humano=0); P.pista('trem', 44, vol=.7, rev=.5, humano=0); P.pista('tim', 47, vol=.7, rev=.4, humano=0); P.pista('gr', 43, vol=.6, rev=.4, humano=0)
        n = int(dur * 26)
        for i in range(n): P.n('caja', T * i / n, .08, 38, 30 + int(72 * (i / n) ** 1.4))
        P.acorde('trem', 0, T, [nota('D4'), nota('A4')], 70); P.n('gr', 0, T, 'D2', 80)
        if dur > 1:
            for i in range(int(dur * 8)): P.n('tim', i * .25, .3, 'D2', 50 + i * 4)
            P.acorde('trem', T / 2, T / 2, [nota('E4'), nota('Bb4')], 88)
        sal(nombre, corta(P.render(T, .1), dur), .7, fuera=.03)
    # acierto / acierto con uva
    P = pieza(); P.pista('gl', 9, vol=.7, pan=.3, rev=.5, humano=0); P.pista('met', 61, vol=.85, rev=.35, humano=0); P.pista('vib', 11, vol=.6, pan=-.3, rev=.4, humano=0); P.pista('bat', 0, 128, vol=.6, rev=.3, humano=0)
    for i, k in enumerate(('F5', 'A5', 'C6', 'F6')): P.n('gl', i * .16, .8, k, 96); P.n('vib', i * .16, .8, nota(k) - 12, 84)
    P.acorde('met', .5, 1.0, voces('F', 60) + [nota('F5')], 104); P.n('bat', .5, 1, 49, 84)
    sal('acierto', corta(P.render(3, 1.4), 1.7), .8, fuera=.5)
    P = pieza(); P.pista('gl', 9, vol=.7, pan=.3, rev=.5, humano=0); P.pista('met', 61, vol=.9, rev=.35, humano=0); P.pista('arpa', 46, vol=.8, pan=-.3, rev=.5, humano=0)
    P.pista('cu', 48, vol=.6, rev=.5, humano=0); P.pista('camp', 14, vol=.7, rev=.6, humano=0); P.pista('bat', 0, 128, vol=.7, rev=.3, humano=0); P.pista('tim', 47, vol=.7, rev=.4, humano=0)
    for i, k in enumerate(('C4', 'F4', 'A4', 'C5', 'F5', 'A5', 'C6', 'F6')): P.n('arpa', i * .07, 1.4, k, 80 + i * 3)
    for i, k in enumerate(('F5', 'A5', 'C6', 'F6', 'A6')): P.n('gl', .1 + i * .14, 1, k, 98)
    for (b, d, a) in ((.8, .4, 'Bb'), (1.2, .4, 'C'), (1.6, 2.2, 'F')): P.acorde('met', b, d, voces(a, 62), 110); P.n('tim', b, d, bajo(a, 2), 104)
    P.acorde('cu', 1.6, 2.4, voces('F', 65), 96); P.n('camp', 1.6, 3, 'F5', 100); P.n('bat', 1.6, 2, 49, 100)
    sal('acierto_uva', corta(P.render(5, 2), 2.9), .85, fuera=.7)
    # fallo: sordina que cae, con gracia
    P = pieza(); P.pista('s', 59, vol=.9, rev=.3, humano=0); P.pista('p', 45, vol=.7, rev=.3, humano=0); P.pista('tb', 57, vol=.6, pan=-.2, rev=.3, humano=0)
    P.n('s', 0, .55, 'Eb4', 100); P.n('s', .6, .55, 'D4', 96); P.n('s', 1.2, 1.6, 'Db4', 100); P.n('tb', 1.2, 1.6, 'Db3', 90)
    for i in range(12): P.bend('s', 1.5 + i * .1, 8192 - i * 280); P.bend('tb', 1.5 + i * .1, 8192 - i * 280)
    P.n('p', 0, .3, 'Eb3', 90); P.n('p', .6, .3, 'D3', 88); P.n('p', 1.2, .3, 'Db3', 90)
    sal('fallo', corta(P.render(4, 1), 1.9), .75, fuera=.4)
    # tiempo agotado: metal grave y timbal que se hunde
    P = pieza(); P.pista('met', 57, vol=.8, rev=.4, humano=0); P.pista('tu', 58, vol=.8, rev=.4, humano=0); P.pista('tim', 47, vol=.9, rev=.4, humano=0); P.pista('camp', 14, vol=.6, rev=.7, humano=0)
    P.acorde('met', 0, 2.4, [nota('D3'), nota('Ab3')], 104); P.n('tu', 0, 2.4, 'D2', 104); P.n('tim', 0, 2.4, 'D2', 110); P.n('camp', 0, 4, 'D3', 96)
    for i in range(14): P.bend('tim', .2 + i * .12, 8192 - i * 330)
    sal('tiempo', corta(P.render(5, 2.2, CATEDRAL), 2.6), .8, fuera=.8)
    # uva: vuelo y llegada cristalina
    P = pieza(); P.pista('c', 98, vol=.5, rev=.5, humano=0); P.pista('gl', 9, vol=.6, pan=.3, rev=.5, humano=0)
    for i, k in enumerate(('C6', 'E6', 'G6', 'C7', 'E7')): P.n('gl', i * .13, .5, k, 70 + i * 5)
    sal('uva_vuela', corta(P.render(2, 1), 1.0), .5, fuera=.3)
    for i, (a, b) in enumerate((('C6', 'G6'), ('D6', 'A6'))):
        P = pieza(); P.pista('c', 98, vol=.5, rev=.5, humano=0); P.pista('gl', 9, vol=.9, rev=.55, humano=0); P.pista('t', 112, vol=.5, pan=.3, rev=.5, humano=0); P.pista('camp', 14, vol=.5, rev=.6, humano=0)
        P.n('gl', 0, 1.5, a, 108); P.n('gl', .06, 1.5, b, 100); P.n('t', 0, 1, nota(b) + 12, 80); P.n('camp', 0, 2, nota(a) - 12, 84); P.n('c', 0, 1.5, nota(a) - 12, 70)
        sal(f'uva_llega{i+1}', corta(P.render(4, 1.8), 1.8), .78, fuera=.6)

# ---------- rachas, turno y avisos ----------
def avisos():
    def fan(nombre, notas, ac, dur, extra=0):
        P = pieza(132); P.pista('tr', 56, vol=.8, pan=.15, rev=.35, humano=0); P.pista('met', 61, vol=.85, pan=-.1, rev=.35, humano=0); P.pista('bat', 0, 128, vol=.8, rev=.3, humano=0)
        P.pista('gl', 9, vol=.6, pan=.35, rev=.5, humano=0); P.pista('tim', 47, vol=.8, rev=.4, humano=0); P.pista('camp', 14, vol=.6, rev=.6, humano=0); P.pista('cu', 48, vol=.5, rev=.5, humano=0)
        t = 0
        for i, (k, d) in enumerate(notas):
            P.n('tr', t, d, k, 104 + i * 2); P.n('met', t, d, nota(k) - 12, 96)
            if extra > 1: P.n('gl', t, d, nota(k) + 12, 90)
            t += d
        P.acorde('met', t, 3, voces(ac, 60), 112); P.n('tr', t, 3, voces(ac, 72)[-1] + (12 if extra > 2 else 0), 112); P.n('bat', t, 2, 49, 100); P.n('bat', t, .3, 36, 110)
        if extra > 0: P.n('tim', t, 2, bajo(ac, 2), 108)
        if extra > 1: P.acorde('cu', t, 3, voces(ac, 67), 96)
        if extra > 2:
            for i in range(5): P.n('camp', t + i * .5, 2, voces(ac, 60)[i % 3] + 12, 100)
            for i in range(12): P.n('tim', t + i * .25, .3, bajo(ac, 2), 80)
        sal(nombre, corta(P.render(t + 3, 2), P.seg(t) + dur), .85, fuera=.6)
    fan('racha2', (('C5', .25), ('E5', .25), ('G5', .25)), 'C', 1.1, 0)
    fan('racha3', (('C5', .25), ('E5', .25), ('G5', .25), ('C6', .25)), 'F', 1.3, 1)
    fan('racha5', (('F5', .25), ('F5', .25), ('A5', .25), ('C6', .5), ('A5', .25), ('C6', .25)), 'F', 1.6, 2)
    fan('racha8', (('F5', .25), ('F5', .125), ('F5', .125), ('A5', .25), ('C6', .25), ('F6', .5), ('E6', .25), ('F6', .25)), 'F', 2.6, 3)
    fan('lider', (('G5', .25), ('C6', .25)), 'C', 1.0, 1)
    P = pieza(); P.pista('p', 45, vol=.9, rev=.35, humano=0); P.pista('gl', 9, vol=.6, pan=.3, rev=.5, humano=0); P.n('p', 0, .3, 'C5', 92); P.n('p', .35, .4, 'F5', 100); P.n('gl', .35, .8, 'F6', 84)
    sal('turno', corta(P.render(2, 1), .9), .6, fuera=.35)
    P = pieza(); P.pista('arpa', 46, vol=.9, rev=.5, humano=0); P.pista('c', 98, vol=.5, rev=.5, humano=0); P.pista('gl', 9, vol=.6, pan=.3, rev=.5, humano=0)
    esc = [nota('F3') + x for x in (0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36)]
    for i, k in enumerate(esc): P.n('arpa', i * .06, 1.5, k, 70 + i * 3)
    P.acorde('c', 1.0, 2, [nota('F5'), nota('A5'), nota('C6')], 80); P.n('gl', 1.0, 1.5, 'F6', 96)
    sal('comodin', corta(P.render(4, 1.6), 2.0), .7, fuera=.6)
    P = pieza(); P.pista('gl', 9, vol=.8, pan=.2, rev=.55, humano=0); P.pista('c', 98, vol=.5, rev=.5, humano=0)
    for i, k in enumerate(('G5', 'C6', 'E6', 'G6')): P.n('gl', i * .1, 1.2, k, 92)
    P.acorde('c', .3, 1.5, [nota('C5'), nota('E5'), nota('G5')], 70); sal('destello', corta(P.render(3, 1.5), 1.6), .6, fuera=.5)
    # entrada a la pregunta decisiva: platillo al revés y gran golpe
    P = pieza(120); P.pista('inv', 119, vol=.7, rev=.5, humano=0); P.pista('tk', 116, vol=1, rev=.5, humano=0); P.pista('met', 57, vol=.8, rev=.5, humano=0); P.pista('tu', 58, vol=.8, rev=.4, humano=0)
    P.pista('coro', 52, vol=.6, rev=.6, humano=0); P.pista('tim', 47, vol=.9, rev=.5, humano=0); P.pista('camp', 14, vol=.6, rev=.8, humano=0); P.pista('cu', 48, vol=.6, rev=.5, humano=0)
    P.n('inv', 0, 2.4, 'C5', 104); P.n('tk', 2.4, 3, 'D2', 120); P.n('tk', 2.4, 3, 'D3', 110); P.acorde('met', 2.4, 4, [nota('D3'), nota('A3'), nota('D4'), nota('F4')], 108); P.n('tu', 2.4, 4, 'D2', 108)
    P.acorde('coro', 2.4, 4, voces('Dm', 57), 90); P.n('tim', 2.4, 3, 'D2', 118); P.n('camp', 2.4, 6, 'D3', 100); P.acorde('cu', 2.4, 4, voces('Dm', 62), 96)
    sal('decisiva_intro', corta(P.render(8, 3, CATEDRAL), 4.6), .88, fuera=1.2)
    # golpe de cine (para congelar la acción)
    n = int(1.6 * SR); sub = seno(np.linspace(95, 38, n), n) * env(n, .002, .7) + filtro(ruido(n), 'low', 240) * env(n, .001, .35) * .8
    P = pieza(); P.pista('tk', 116, vol=1, rev=.5, humano=0); P.pista('bat', 0, 128, vol=.6, rev=.5, humano=0); P.n('tk', 0, 2, 'C2', 124); P.n('bat', 0, 2, 49, 90)
    w = P.render(3, .2, CATEDRAL); m = min(len(w), n); sal('golpe_cine', rev(estereo(sub[:m]) * .9, CATEDRAL, .3)[:m] + w[:m], .88, fuera=.5)

# ---------- sintonías de categoría (≈1,2 s) ----------
def categorias():
    def base(bpm=132): return pieza(bpm)
    # Historia: trompetas en quintas, timbal y clave
    P = base(); P.pista('t1', 56, vol=.85, pan=-.2, rev=.4, humano=0); P.pista('t2', 56, vol=.8, pan=.2, rev=.4, humano=0); P.pista('tim', 47, vol=.8, rev=.4, humano=0); P.pista('cl', 6, vol=.5, pan=.3, rev=.3, humano=0); P.pista('bat', 0, 128, vol=.5, rev=.3, humano=0)
    for (b, d, k) in ((0, .5, 'D5'), (.5, .25, 'D5'), (.75, .25, 'D5'), (1, .5, 'A5'), (1.5, .5, 'F#5'), (2, 2, 'A5')): P.n('t1', b, d, k, 108); P.n('t2', b, d, nota(k) - 7 if k != 'F#5' else 'D5', 100)
    P.n('tim', 0, 1, 'D2', 104); P.n('tim', 2, 2, 'D2', 112); P.n('bat', 2, 2, 54, 90)
    for i, k in enumerate(('D4', 'F#4', 'A4', 'D5', 'F#5', 'A5')): P.n('cl', 2 + i * .1, .6, k, 84)
    sal('cat_his', corta(P.render(5, 1.6), 2.0), .85, fuera=.5)
    # Deportes: órgano de estadio, bombo y silbato
    P = base(138); P.pista('o', 16, vol=.8, rev=.3, humano=0); P.pista('bat', 0, 128, vol=.9, rev=.25, humano=0); P.pista('met', 61, vol=.7, rev=.3, humano=0)
    for (b, d, a) in ((0, .4, 'C'), (.5, .4, 'D'), (1, .4, 'E'), (1.5, 1.6, 'F')): P.acorde('o', b, d, voces(a, 60), 104); P.n('bat', b, .3, 36, 110)
    P.acorde('met', 1.5, 1.6, voces('F', 60), 108); P.n('bat', 1.5, 2, 49, 104); P.n('bat', 1, .2, 38, 100); P.n('bat', 1.25, .2, 38, 104)
    x = P.render(4, 1.4); n = int(.32 * SR); silb = seno(2900 + 180 * np.sign(seno(42, n)), n) * env(n, .005, .5, 1.5) * .22
    i = int(P.seg(1.6) * SR); x[i:i + n] += estereo(silb, .002)
    sal('cat_dep', corta(x, 1.9), .85, fuera=.5)
    # Cine: golpe orquestal y cuerda que se abre
    P = base(120); P.pista('tk', 116, vol=1, rev=.5, humano=0); P.pista('cu', 48, vol=.7, rev=.5, humano=0); P.pista('met', 60, vol=.7, rev=.5, humano=0); P.pista('bat', 0, 128, vol=.7, rev=.4, humano=0); P.pista('p', 0, vol=.6, pan=.3, rev=.5, humano=0)
    P.n('tk', 0, 2, 'E2', 118); P.acorde('cu', 0, 3.4, [nota(k) for k in ('E3', 'B3', 'E4', 'G#4', 'B4', 'E5')], 104); P.acorde('met', 0, 3.4, [nota('E3'), nota('B3'), nota('G#4')], 100); P.n('bat', 0, 3, 49, 100)
    for i, k in enumerate(('B5', 'E6', 'G#6', 'B6')): P.n('p', .3 + i * .15, 1.5, k, 80)
    sal('cat_cin', corta(P.render(5, 1.6, CATEDRAL), 2.1), .85, fuera=.6)
    # Actualidad: cuerda en semicorcheas, timbal y metal seco (sintonía de informativo propia)
    P = base(138); P.pista('cu', 48, vol=.8, rev=.35, humano=0); P.pista('tim', 47, vol=.85, rev=.35, humano=0); P.pista('met', 61, vol=.85, rev=.35, humano=0); P.pista('bat', 0, 128, vol=.6, rev=.3, humano=0)
    for i in range(8): P.acorde('cu', i * .25, .2, [nota('G4'), nota('D5')] if i % 4 != 3 else [nota('A4'), nota('E5')], 100)
    for (b, d, a) in ((2, .25, 'G'), (2.5, .25, 'G'), (3, 1.6, 'C')): P.acorde('met', b, d, voces(a, 62), 110); P.n('tim', b, d, bajo(a, 2), 110)
    P.n('bat', 3, 2, 49, 96); P.acorde('cu', 3, 1.6, voces('C', 67), 100)
    sal('cat_act', corta(P.render(6, 1.4), 2.1), .85, fuera=.5)
    # Ciencia: arpegio sintético, barrido y cristal
    P = base(150); P.pista('s', 80, vol=.35, pan=-.2, rev=.3, humano=0); P.pista('c', 98, vol=.6, pan=.2, rev=.5, humano=0); P.pista('b', 38, vol=.6, rev=.1, humano=0)
    for i, k in enumerate(('A4', 'C#5', 'E5', 'A5', 'C#6', 'E6', 'A6', 'E6', 'C#6', 'A6')): P.n('s', i * .2, .18, k, 96)
    P.acorde('c', 2, 2, [nota('A5'), nota('C#6'), nota('E6')], 92); P.n('b', 0, .4, 'A1', 100); P.n('b', 2, 1.5, 'A1', 104)
    x = P.render(5, 1.4); n = int(.5 * SR); zap = seno(np.geomspace(300, 5200, n), n) * np.sin(np.linspace(0, np.pi, n)) ** 2 * .16; x[:n] += estereo(zap, .003)
    sal('cat_cie', corta(x, 1.9), .8, fuera=.5)
    # Geografía: flauta de pan, marimba y sonajas
    P = base(126); P.pista('f', 75, vol=.9, pan=.15, rev=.5, humano=0); P.pista('m', 12, vol=.7, pan=-.25, rev=.35, humano=0); P.pista('bat', 0, 128, vol=.5, rev=.3, humano=0); P.pista('a', 46, vol=.6, pan=.3, rev=.5, humano=0)
    for (b, d, k) in ((0, .5, 'G5'), (.5, .25, 'A5'), (.75, .25, 'C6'), (1, .5, 'D6'), (1.5, .5, 'C6'), (2, 2, 'E6')): P.n('f', b, d, k, 100)
    for i in range(8): P.n('bat', i * .25, .1, 70, 70 if i % 2 == 0 else 50); P.n('m', i * .25, .2, ('C4', 'G4', 'E4', 'G4')[i % 4], 84)
    for i, k in enumerate(('C4', 'E4', 'G4', 'C5', 'E5', 'G5')): P.n('a', 2 + i * .08, 1.5, k, 80)
    sal('cat_geo', corta(P.render(5, 1.6), 2.2), .82, fuera=.6)

# ---------- campana, fuegos y público ----------
def campana_grave(f=110.0, dur=7.0):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n, np.float32)
    for (r, a, d) in ((.5, .5, 7), (1, 1, 6), (1.183, .7, 5), (1.506, .5, 4.2), (2, .65, 3.6), (2.514, .35, 2.8), (2.662, .3, 2.4), (3.011, .28, 2), (4.166, .2, 1.4), (5.433, .14, 1), (6.796, .1, .7), (8.215, .06, .5)):
        y += a * np.sin(2 * np.pi * f * 2 * r * t + rng.uniform(0, 6.28)) * np.exp(-t * 4.6 / d) * (1 + .15 * np.sin(2 * np.pi * rng.uniform(.6, 1.8) * t))
    golpe = filtro(ruido(n), 'bandpass', [700, 3800]) * np.exp(-t * 90) * 1.2
    return (y / 3 + golpe * .3).astype(np.float32)
def final():
    b = estereo(campana_grave(), .006)
    P = pieza(); P.pista('camp', 14, vol=.5, rev=.7, humano=0); P.n('camp', 0, 10, 'A2', 112); P.n('camp', 0, 10, 'A3', 96)
    w = P.render(12, 2, CATEDRAL); x = rev(b, CATEDRAL, .55); m = min(len(x), len(w)); sal('campana', (x[:m] * .9 + w[:m] * .5)[: int(6.5 * SR)], .88, fuera=2.5, kbps=128)
    # cohete que sube
    n = int(1.0 * SR); t = np.arange(n) / SR
    y = seno(np.linspace(700, 2600, n) + 60 * np.sin(2 * np.pi * 23 * t), n) * .18 * np.sin(np.linspace(0, np.pi, n)) ** .7 + filtro(ruido(n), 'high', 2500) * .1 * np.linspace(.2, 1, n)
    sal('cohete_sube', rev(estereo(y, .004), SALA, .3), .5, fuera=.2)
    for i, (f0, dc, nch) in enumerate(((70, .9, 260), (55, 1.2, 420), (85, .7, 180))):
        n = int(2.6 * SR); t = np.arange(n) / SR
        boom = seno(np.linspace(f0 * 1.5, f0 * .6, n), n) * np.exp(-t * 5 / dc) + filtro(ruido(n), 'low', 900) * np.exp(-t * 14) * 1.3
        chis = np.zeros(n, np.float32)
        for tt in rng.uniform(.08, 1.9, nch):
            j = int(tt * SR); m = min(n - j, 300); chis[j:j + m] += ruido(m) * np.exp(-np.arange(m) / 40) * np.exp(-tt * 1.6) * rng.uniform(.2, 1)
        chis = filtro(chis, 'high', 2800) * .5
        sal(f'cohete{i+1}', rev(estereo(boom * .9, .0) + estereo(chis, .011), SALA, .45), .85, fuera=.8)
def aplausos(n_gente, dur, silbidos=0, semilla=1):
    r = np.random.default_rng(semilla); n = int(dur * SR); y = np.zeros((n, 2), np.float32)
    ent, salida = .35, min(1.8, dur * .45)
    for g in range(n_gente):
        ritmo = r.uniform(3.2, 5.6); t = r.uniform(0, .5); pan = r.uniform(.15, .85); fc = r.uniform(900, 2600); fuerza = r.uniform(.4, 1)
        fin = dur - r.uniform(0, salida)
        while t < fin:
            i = int(t * SR); m = min(n - i, int(.045 * SR))
            if m > 20:
                c = r.standard_normal(m).astype(np.float32) * np.exp(-np.arange(m) / (SR * .008)) * fuerza
                c = filtro(c, 'bandpass', [fc * .6, fc * 1.7]); y[i:i + m, 0] += c * (1 - pan); y[i:i + m, 1] += c * pan
            t += 1 / ritmo * r.uniform(.85, 1.15)
    t = np.arange(n) / SR; e = np.clip(t / ent, 0, 1) * np.clip((dur - t) / salida, 0, 1) ** 1.3; y *= e[:, None].astype(np.float32)
    for s in range(silbidos):
        t0 = r.uniform(.3, dur - 1.6); m = int(r.uniform(.35, .7) * SR); f = np.concatenate([np.geomspace(1500, r.uniform(2600, 3400), m // 2), np.geomspace(3000, 2000, m - m // 2)])
        w = seno(f + 30 * np.sin(2 * np.pi * 11 * np.arange(m) / SR), m) * np.sin(np.linspace(0, np.pi, m)) * .05; i = int(t0 * SR); pan = r.uniform(.2, .8)
        y[i:i + m, 0] += w * (1 - pan); y[i:i + m, 1] += w * pan
    return rev(filtro(y, 'high', 300), SALA, .5)
def publico():
    sal('aplauso_corto', aplausos(26, 2.4, 0, 1), .6, fuera=.6, kbps=128)
    sal('aplauso', aplausos(44, 4.6, 1, 2), .7, fuera=.9, kbps=128)
    sal('ovacion', aplausos(90, 10.5, 6, 3), .8, fuera=1.5, kbps=128)

TODO = dict(interfaz=interfaz, ruleta=ruleta, dado=dado, preguntas=preguntas, avisos=avisos, categorias=categorias, final=final, publico=publico)
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(TODO)): TODO[k]()

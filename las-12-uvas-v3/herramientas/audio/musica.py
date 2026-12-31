"""Banda sonora original de «Las 12 uvas». Cada pieza se compone aquí nota a nota y se renderiza con instrumentos muestreados."""
import sys, json
from lib import *
OUT = '/home/claude/v2/audio/musica/'
MAN = {}

# ---------------- material temático (original) ----------------
AC_A = ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb|C', 'F']
AC_B = ['Bb', 'C', 'Am', 'Dm', 'Bb', 'C', 'Csus4', 'C']
MEL_A = [(0, 0, .5, 'A4'), (0, .5, .5, 'C5'), (0, 1, 1, 'F5'), (0, 2, .5, 'F5'), (0, 2.5, .5, 'E5'), (0, 3, 1, 'F5'),
         (1, 0, 1.5, 'A5'), (1, 1.5, .5, 'G5'), (1, 2, 1, 'F5'), (1, 3, 1, 'D5'),
         (2, 0, .5, 'Bb4'), (2, .5, .5, 'D5'), (2, 1, 1, 'F5'), (2, 2, .5, 'F5'), (2, 2.5, .5, 'E5'), (2, 3, 1, 'F5'),
         (3, 0, 1.5, 'G5'), (3, 1.5, .5, 'E5'), (3, 2, 2, 'C5'),
         (4, 0, .5, 'A4'), (4, .5, .5, 'C5'), (4, 1, 1, 'F5'), (4, 2, .5, 'F5'), (4, 2.5, .5, 'G5'), (4, 3, 1, 'A5'),
         (5, 0, 1.5, 'C6'), (5, 1.5, .5, 'A5'), (5, 2, 1, 'G5'), (5, 3, 1, 'E5'),
         (6, 0, .5, 'D5'), (6, .5, .5, 'F5'), (6, 1, 1, 'Bb5'), (6, 2, .5, 'C5'), (6, 2.5, .5, 'E5'), (6, 3, 1, 'G5'),
         (7, 0, 3, 'F5')]
MEL_B = [(0, 0, 2, 'D5'), (0, 2, 2, 'F5'), (1, 0, 2, 'E5'), (1, 2, 2, 'G5'), (2, 0, 1, 'E5'), (2, 1, 1, 'C5'), (2, 2, 2, 'A4'),
         (3, 0, 2, 'F5'), (3, 2, 2, 'D5'), (4, 0, 1, 'D5'), (4, 1, 1, 'F5'), (4, 2, 2, 'Bb5'), (5, 0, 1, 'G5'), (5, 1, 1, 'E5'), (5, 2, 2, 'C6'),
         (6, 0, 1, 'C6'), (6, 1, 1, 'Bb5'), (6, 2, 1, 'A5'), (6, 3, 1, 'G5'), (7, 0, 4, 'G5')]
K, SN, CH, OH, CR, RD, TB, SH, T1, T2, T3, CL, SS, CB = 36, 38, 42, 46, 49, 51, 54, 70, 50, 47, 43, 39, 37, 56

def rb(a):
    """Fundamental para el bajo, entre sol#1 y sol2."""
    r = 36 + acorde(a)[0]
    return r - 12 if r > 43 else r
def trozos(ac):
    """'Bb|C' -> [(inicio en tiempos, duración, acorde)] dentro del compás."""
    p = ac.split('|'); d = 4 / len(p)
    return [(i * d, d, c) for i, c in enumerate(p)]
def mel(P, pista, t0, notas, vel=96, tr=0, largo=1.0):
    for (c, b, d, k) in notas: P.n(pista, t0 + c * 4 + b, d * largo, nota(k) + tr, vel + (6 if b == 0 else 0))

def bateria(P, t0, compases, estilo='show', relleno=True, plato=True, pista='bat'):
    for c in range(compases):
        t = t0 + c * 4; ultimo = c == compases - 1
        if plato and c == 0: P.n(pista, t, 2, CR, 100)
        if estilo == 'show':
            for b in (0, 2, 2.5): P.n(pista, t + b, .25, K, 108 if b != 2.5 else 92)
            if c % 2: P.n(pista, t + 3.5, .25, K, 88)
            for b in (1, 3): P.n(pista, t + b, .25, SN, 104)
            fin = 2 if (ultimo and relleno) else 4
            for i in range(int(fin * 2)): P.n(pista, t + i * .5, .2, CH, 78 if i % 2 == 0 else 58)
            if c % 2 and not (ultimo and relleno): P.n(pista, t + 3.5, .4, OH, 70)
            for i in range(int(fin * 4)): P.n(pista, t + i * .25, .1, TB, 34 if i % 4 else 50)
        elif estilo == 'ligero':
            for b in (0, 2.5): P.n(pista, t + b, .25, K, 84)
            for b in (1, 3): P.n(pista, t + b, .25, SS, 76)
            for i in range(8): P.n(pista, t + i * .5, .2, SH, 54 if i % 2 == 0 else 40)
        elif estilo == 'plato':
            for b in (0, 2): P.n(pista, t + b, .25, K, 92)
            for b in (1, 3): P.n(pista, t + b, .25, SS, 80)
            for i in range(8): P.n(pista, t + i * .5, .3, RD, 70 if i % 2 == 0 else 52)
        elif estilo == 'disco':
            for b in range(4): P.n(pista, t + b, .25, K, 110)
            for b in (1, 3): P.n(pista, t + b, .25, CL, 96); P.n(pista, t + b, .25, SN, 80)
            for i in range(8): P.n(pista, t + i * .5 + (0 if i % 2 == 0 else 0), .2, CH if i % 2 == 0 else OH, 60 if i % 2 == 0 else 76)
            if c % 4 == 3: P.n(pista, t + 3.5, .2, CB, 70)
        if ultimo and relleno:
            for i in range(8): P.n(pista, t + 2 + i * .25, .2, SN if i < 4 else (T1, T1, T2, T3)[i - 4], 70 + i * 6)

def bajo_linea(P, t0, acordes, pista='bajo', vel=96, estilo='sinc'):
    for c, ac in enumerate(acordes):
        for (b, d, a) in trozos(ac):
            t = t0 + c * 4 + b; r = rb(a); q = r + 7; o = r + 12
            if estilo == 'sinc':
                pat = [(0, 1, r), (1.5, .5, r), (2, .5, o), (2.5, .5, r), (3, .5, q), (3.5, .5, o)] if d == 4 else [(0, 1, r), (1, .5, q), (1.5, .5, r)]
            elif estilo == 'dos':
                pat = [(0, 1.5, r), (2, 1.5, q)] if d == 4 else [(0, 1.5, r)]
            elif estilo == 'largo':
                pat = [(0, d, r)]
            for (bb, dd, k) in pat: P.n(pista, t + bb, dd * .92, k, vel if bb == 0 else vel - 12)

def piano_comp(P, t0, acordes, pista='piano', vel=76, patron=((0, 1), (1.5, .75), (2.5, .5), (3.5, .5)), base=57):
    for c, ac in enumerate(acordes):
        for (b, d, a) in trozos(ac):
            v = voces(a, base)
            for (bb, dd) in patron:
                if bb < d: P.acorde(pista, t0 + c * 4 + b + bb, dd, v, vel if bb == 0 else vel - 10)
def colchon(P, t0, acordes, pista='cuerdas', vel=62, base=60):
    for c, ac in enumerate(acordes):
        for (b, d, a) in trozos(ac): P.acorde(pista, t0 + c * 4 + b, d * 1.01, voces(a, base), vel)
def golpes(P, t0, acordes, pista='metales', vel=92, donde=(2.5, 3.0), base=60):
    for c, ac in enumerate(acordes):
        tz = trozos(ac)
        for bb in donde:
            a = [x for x in tz if x[0] <= bb][-1][2]; P.acorde(pista, t0 + c * 4 + bb, .3, voces(a, base), vel)
def arpegio(P, t0, acordes, pista, vel=64, paso=.5, base=72, largo=.45):
    for c, ac in enumerate(acordes):
        for (b, d, a) in trozos(ac):
            v = voces(a, base); v = v + [v[0] + 12]
            for i in range(int(d / paso)): P.n(pista, t0 + c * 4 + b + i * paso, largo, v[(i * 3) % len(v)] if paso < .5 else v[i % len(v)], vel - (0 if i % 4 == 0 else 8))

# ---------------- 1. tema principal ----------------
def tema():
    P = Pieza(122)
    P.pista('bat', 0, 128, vol=.95, rev=.12, humano=.003); P.pista('bajo', 33, vol=1.0, rev=.05)
    P.pista('piano', 0, vol=.62, pan=-.25, rev=.2); P.pista('cuerdas', 48, vol=.5, pan=.25, rev=.45)
    P.pista('violines', 48, vol=.62, pan=.3, rev=.45); P.pista('metales', 61, vol=.8, pan=-.1, rev=.3)
    P.pista('trompeta', 56, vol=.72, pan=.1, rev=.3); P.pista('trompas', 60, vol=.55, pan=-.35, rev=.4)
    P.pista('glock', 9, vol=.42, pan=.4, rev=.5); P.pista('campana', 14, vol=.5, rev=.6)
    P.pista('timbal', 47, vol=.7, rev=.35); P.pista('sinte', 81, vol=.16, pan=-.4, rev=.3); P.pista('reloj', 115, vol=.3, pan=.5, rev=.3)
    VUELTA = 52 * 4
    for rep in (0, 1):
        o = rep * VUELTA
        # Introducción (4 compases): fanfarria, timbales, campana y tictac
        intro = ['F', 'F', 'Bb|C', 'C']
        for (b, d) in ((0, .5), (.75, .25), (1, 1), (2.5, .5), (3, 1), (4, .5), (4.75, .25), (5, 1.5)):
            P.acorde('metales', o + b, d, voces('F', 60), 104); P.n('timbal', o + b, d, 'F2', 100)
        for (b, d, a) in ((8, 1.5, 'Bb'), (10, 1.5, 'C'), (12, 1, 'C'), (13.5, .5, 'C'), (14, 2, 'C')):
            P.acorde('metales', o + b, d, voces(a, 60), 106); P.n('timbal', o + b, d, bajo(a, 2), 100)
        colchon(P, o, intro, vel=70); P.n('bat', o, 2, CR, 104); P.n('campana', o, 4, 'F4', 96); P.n('campana', o + 8, 4, 'C4', 90)
        for i in range(16): P.n('reloj', o + i, .2, 76 if i % 2 == 0 else 72, 80 if i % 2 == 0 else 60)
        for i in range(16): P.n('bat', o + 12 + i * .25, .2, SN if i < 12 else (T1, T2, T3, T3)[i - 12], 52 + i * 4)
        for b in (0, 4, 8, 10): P.n('bat', o + b, .3, K, 108)
        t = o + 16
        # A1: la melodía en los metales
        bateria(P, t, 8); bajo_linea(P, t, AC_A); piano_comp(P, t, AC_A); colchon(P, t, AC_A, vel=54)
        mel(P, 'trompeta', t, MEL_A, 104); mel(P, 'metales', t, MEL_A, 92, tr=-12)
        t += 32
        # A2: responde la cuerda, con golpes de metal y campanillas
        bateria(P, t, 8); bajo_linea(P, t, AC_A); piano_comp(P, t, AC_A); golpes(P, t, AC_A, donde=(1.5, 3.5))
        mel(P, 'violines', t, MEL_A, 100, tr=12); mel(P, 'violines', t, MEL_A, 90); mel(P, 'glock', t, MEL_A, 84, tr=12)
        arpegio(P, t, AC_A, 'sinte', 60, paso=.25, base=72, largo=.2)
        t += 32
        # B: puente más abierto, creciendo hacia la vuelta
        bateria(P, t, 8, 'plato'); bajo_linea(P, t, AC_B, estilo='dos'); arpegio(P, t, AC_B, 'piano', 74, paso=.5, base=60)
        mel(P, 'violines', t, MEL_B, 98); mel(P, 'trompas', t, MEL_B, 86, tr=-12); colchon(P, t, AC_B, vel=56, base=55)
        for i in range(16): P.n('bat', t + 28 + i * .25, .2, SN, 44 + i * 5)
        P.acorde('metales', t + 28, 4, voces('C7', 60), 80); P.n('timbal', t + 28, 4, 'C2', 90)
        t += 32
        # A3: todos a una
        bateria(P, t, 8); bajo_linea(P, t, AC_A, vel=102); piano_comp(P, t, AC_A, vel=82); colchon(P, t, AC_A, vel=62, base=64)
        mel(P, 'trompeta', t, MEL_A, 110); mel(P, 'metales', t, MEL_A, 100, tr=-12); mel(P, 'violines', t, MEL_A, 96, tr=12); mel(P, 'glock', t, MEL_A, 80, tr=12)
        golpes(P, t, AC_A, 'trompas', 84, donde=(1.5, 3.5), base=53); P.n('campana', t, 4, 'F4', 92); P.n('campana', t + 16, 4, 'F4', 88)
        for c in (0, 4): P.n('bat', t + c * 4, 2, CR, 104)
        t += 32
        # B2: el piano toma el puente, con pizzicatos y arpegio electrónico
        bateria(P, t, 8, 'ligero'); bajo_linea(P, t, AC_B, estilo='dos', vel=88)
        mel(P, 'piano', t, MEL_B, 100, tr=12); mel(P, 'piano', t, MEL_B, 88); arpegio(P, t, AC_B, 'sinte', 64, paso=.25, base=72, largo=.2)
        golpes(P, t, AC_B, 'glock', 70, donde=(1, 3), base=84); colchon(P, t, AC_B, vel=46, base=55)
        for i in range(8): P.n('bat', t + 30 + i * .25, .2, (SN, SN, SN, SN, T1, T1, T2, T3)[i], 70 + i * 6)
        t += 32
        # A4: remate final que devuelve a la introducción
        bateria(P, t, 8); bajo_linea(P, t, AC_A, vel=102); piano_comp(P, t, AC_A, vel=82); colchon(P, t, AC_A, vel=62, base=64)
        mel(P, 'trompeta', t, MEL_A, 110); mel(P, 'metales', t, MEL_A, 100, tr=-12); mel(P, 'violines', t, MEL_A, 96, tr=12); mel(P, 'glock', t, MEL_A, 80, tr=12)
        golpes(P, t, AC_A, 'trompas', 84, donde=(1.5, 3.5), base=53); P.n('campana', t, 4, 'F4', 92)
    x = P.render(VUELTA * 2, cola=3)
    y, L, m = bucle(x, VUELTA, P); MAN['tema'] = dict(bucle=[m, m + L]); return guardar(y, OUT + 'tema.mp3', -15)

# ---------------- 2. configuración: versión relajada ----------------
def config():
    P = Pieza(100)
    P.pista('bat', 0, 128, vol=.6, rev=.2, humano=.004); P.pista('bajo', 32, vol=.9, rev=.08)
    P.pista('epiano', 4, vol=.55, pan=-.2, rev=.3); P.pista('pizz', 45, vol=.6, pan=.3, rev=.4)
    P.pista('vibra', 11, vol=.5, pan=.15, rev=.45); P.pista('piano', 0, vol=.5, pan=-.3, rev=.3)
    V = 24 * 4
    for rep in (0, 1):
        o = rep * V
        for s, (ac, me) in enumerate(((AC_A, MEL_A), (AC_B, MEL_B), (AC_A, MEL_A))):
            t = o + s * 32
            bateria(P, t, 8, 'ligero', plato=False); bajo_linea(P, t, ac, estilo='dos', vel=84)
            piano_comp(P, t, ac, 'epiano', 62, patron=((0, 1.75), (2.5, 1.25)))
            if s == 0: mel(P, 'vibra', t, me, 82)
            elif s == 1: mel(P, 'piano', t, me, 80, tr=12); arpegio(P, t, ac, 'pizz', 62, paso=.5, base=60, largo=.3)
            else: mel(P, 'pizz', t, me, 88); mel(P, 'vibra', t, me, 64, tr=12); golpes(P, t, ac, 'piano', 60, donde=(1.5, 3.5), base=72)
    x = P.render(V * 2, cola=3, reverb=ESTUDIO)
    y, L, m = bucle(x, V, P); MAN['config'] = dict(bucle=[m, m + L]); return guardar(y, OUT + 'config.mp3', -19)

# ---------------- 3. sorteo: redoble, subida y resolución en 3,4 s ----------------
def sorteo():
    P = Pieza(120)  # 1 tiempo = 0,5 s
    P.pista('bat', 0, 128, vol=.9, rev=.3, humano=0); P.pista('caja', 0, 128, vol=.8, rev=.3, humano=0)
    P.pista('cuerdas', 48, vol=.6, rev=.5); P.pista('metales', 61, vol=.9, rev=.4); P.pista('timbal', 47, vol=.8, rev=.4)
    P.pista('glock', 9, vol=.5, pan=.3, rev=.5); P.pista('trompeta', 56, vol=.7, rev=.4)
    G = 6.8  # el golpe cae en 3,4 s
    n = 54
    for i in range(n): P.n('caja', i * G / n, .1, SN, 30 + int(80 * (i / n) ** 1.5))
    for i, k in enumerate(['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'Bb4', 'C5', 'D5', 'E5']):
        P.n('cuerdas', i * G / 10, G / 10 + .1, k, 56 + i * 5); P.n('cuerdas', i * G / 10, G / 10 + .1, nota(k) + 12, 50 + i * 5)
    for i in range(12): P.n('timbal', 3.8 + i * .25, .3, 'C2', 50 + i * 5)
    P.acorde('metales', G, 5, voces('F', 60) + [nota('F5')], 118); P.n('trompeta', G, 5, 'C6', 110); P.n('timbal', G, 3, 'F2', 120)
    P.n('bat', G, 3, K, 118); P.n('caja', G, 3, CR, 112); P.acorde('cuerdas', G, 5, voces('F', 65), 96)
    for i, k in enumerate(['F5', 'A5', 'C6', 'F6', 'A6', 'C7']): P.n('glock', G + .1 + i * .12, 1, k, 96)
    x = P.render(G + 4, cola=2.2); MAN['sorteo'] = dict(golpe=3.4); return guardar(fundidos(x, .002, .4), OUT + 'sorteo.mp3', -14)

# ---------------- 4. ruleta: ritmo de concurso ----------------
def ruleta():
    P = Pieza(124)
    P.pista('bat', 0, 128, vol=.9, rev=.1, humano=.002); P.pista('bajo', 36, vol=.85, rev=.04)
    P.pista('clavi', 7, vol=.42, pan=-.3, rev=.15); P.pista('metales', 61, vol=.72, pan=.15, rev=.3)
    P.pista('epiano', 4, vol=.45, pan=.3, rev=.25); P.pista('sinte', 80, vol=.16, pan=-.15, rev=.25); P.pista('cuerdas', 48, vol=.4, rev=.4)
    P.pista('vibra', 11, vol=.42, pan=.35, rev=.4)
    AC1 = ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'Dm', 'Gm', 'A7']; AC2 = ['Bb', 'C', 'Am', 'Dm', 'Bb', 'C', 'A7', 'A7']
    RIFF = [(0, .5, 0), (.75, .25, 0), (1.5, .5, 12), (2, .25, 10), (2.5, .5, 7), (3, .25, 0), (3.5, .5, 3)]  # sobre la fundamental (menor)
    GANCHO = [(0, 0, .5, 'D5'), (0, .5, .5, 'F5'), (0, 1, .5, 'A5'), (0, 1.5, 1, 'G5'), (0, 3, .5, 'F5'), (0, 3.5, .5, 'E5'),
              (1, 0, 1, 'D5'), (1, 1.5, .5, 'A4'), (1, 2, 1.5, 'D5'),
              (2, 0, .5, 'D5'), (2, .5, .5, 'F5'), (2, 1, .5, 'Bb5'), (2, 1.5, 1, 'A5'), (2, 3, .5, 'G5'), (2, 3.5, .5, 'F5'),
              (3, 0, 1, 'E5'), (3, 1.5, .5, 'G5'), (3, 2, 1.5, 'C6')]
    V = 32 * 4
    for rep in (0, 1):
        o = rep * V
        for s in range(4):
            t = o + s * 32; ac = AC1 if s % 2 == 0 else AC2
            bateria(P, t, 8, 'disco', relleno=(s % 2 == 1))
            for c, a in enumerate(ac):
                r = rb(a); men = acorde(a)[1][1] == 3
                for (b, d, iv) in RIFF: P.n('bajo', t + c * 4 + b, d * .9, r + (iv if men or iv not in (3, 10) else iv + (1 if iv == 3 else 0)), 100 if b == 0 else 86)
                v = voces(a, 60)
                for b in (.5, 1.25, 2.5, 3.25): P.acorde('clavi', t + c * 4 + b, .2, v, 78)
            if s == 0:
                golpes(P, t, ac, donde=(1.5, 3.0, 3.5), vel=88)
            elif s == 1:
                colchon(P, t, ac, vel=58); mel(P, 'vibra', t, MEL_B[:15] + [(6, 0, 1, 'A5'), (6, 1, 1, 'G5'), (6, 2, 1, 'E5'), (6, 3, 1, 'C#5'), (7, 0, 4, 'A5')], 84)
                golpes(P, t, ac, donde=(3.5,), vel=84)
            elif s == 2:
                mel(P, 'metales', t, GANCHO, 100); mel(P, 'metales', t + 16, GANCHO[:9], 100); P.acorde('metales', t + 24, .4, voces('Gm', 62), 100); P.acorde('metales', t + 28, 2, voces('A7', 61), 96)
                arpegio(P, t, ac, 'sinte', 60, paso=.25, base=74, largo=.18)
            else:
                colchon(P, t, ac, vel=56); piano_comp(P, t, ac, 'epiano', 70, patron=((0, .5), (1.5, .5), (2.5, .5)))
                arpegio(P, t, ac, 'sinte', 58, paso=.25, base=74, largo=.18); golpes(P, t, ac, donde=(1.5, 3.5), vel=86)
    x = P.render(V * 2, cola=3, reverb=ESTUDIO)
    y, L, m = bucle(x, V, P); MAN['ruleta'] = dict(bucle=[m, m + L]); return guardar(y, OUT + 'ruleta.mp3', -17)

# ---------------- 5. tablero: elegante y para rato ----------------
def tablero():
    P = Pieza(112)
    P.pista('bat', 0, 128, vol=.6, rev=.18, humano=.004); P.pista('bajo', 32, vol=.95, rev=.06)
    P.pista('piano', 0, vol=.7, pan=-.2, rev=.25); P.pista('pizz', 45, vol=.6, pan=.3, rev=.4)
    P.pista('sordina', 59, vol=.5, pan=.15, rev=.35); P.pista('vibra', 11, vol=.45, pan=-.35, rev=.4); P.pista('sinte', 88, vol=.22, rev=.5)
    P.pista('metales', 61, vol=.5, pan=.1, rev=.3)
    AC_C = ['F', 'A7', 'Dm', 'Bb', 'Gm', 'C', 'F', 'C7']
    MEL_C = [(0, 0, 1, 'C5'), (0, 1.5, .5, 'A4'), (0, 2, 1, 'C5'), (0, 3, 1, 'F5'), (1, 0, 1.5, 'E5'), (1, 2, 1, 'C#5'), (1, 3, 1, 'E5'),
             (2, 0, 1, 'F5'), (2, 1.5, .5, 'D5'), (2, 2, 2, 'A4'), (3, 0, 1, 'Bb4'), (3, 1, 1, 'D5'), (3, 2, 2, 'F5'),
             (4, 0, 1, 'G5'), (4, 1.5, .5, 'D5'), (4, 2, 1, 'Bb4'), (4, 3, 1, 'D5'), (5, 0, 1.5, 'E5'), (5, 2, 1, 'C5'), (5, 3, 1, 'G5'),
             (6, 0, 2, 'F5'), (6, 2, 1, 'A5'), (6, 3, 1, 'F5'), (7, 0, 3, 'E5')]
    V = 32 * 4
    for rep in (0, 1):
        o = rep * V
        for s, (ac, me) in enumerate(((AC_C, MEL_C), (AC_A, MEL_A), (AC_C, MEL_C), (AC_B, MEL_B))):
            t = o + s * 32
            bateria(P, t, 8, 'ligero' if s != 1 else 'plato', relleno=False, plato=False)
            for c, a in enumerate(ac):   # bajo a dos, con nota de paso
                for (b, d, aa) in trozos(a):
                    r = rb(aa); P.n('bajo', t + c * 4 + b, 1.4, r, 92)
                    if d == 4: P.n('bajo', t + c * 4 + 2, 1, r + 7, 84); P.n('bajo', t + c * 4 + 3.5, .5, r + (2 if acorde(aa)[1][1] == 4 else 3), 72)
            piano_comp(P, t, ac, 'piano', 70, patron=((0, .5), (1, .4), (1.5, .4), (2.5, .5), (3, .4)), base=55)
            if s == 0: mel(P, 'sordina', t, me, 86)
            elif s == 1: mel(P, 'pizz', t, me, 90); mel(P, 'vibra', t, me, 62, tr=12)
            elif s == 2: mel(P, 'vibra', t, me, 84); arpegio(P, t, ac, 'pizz', 60, paso=.5, base=60, largo=.3); colchon(P, t, ac, 'sinte', 50, base=60)
            else: mel(P, 'piano', t, me, 92, tr=12); golpes(P, t, ac, 'metales', 70, donde=(1.5, 3.5), base=60); arpegio(P, t, ac, 'pizz', 58, paso=.5, base=60, largo=.3)
    x = P.render(V * 2, cola=3, reverb=ESTUDIO)
    y, L, m = bucle(x, V, P); MAN['tablero'] = dict(bucle=[m, m + L]); return guardar(y, OUT + 'tablero.mp3', -18)

# ---------------- 6. pregunta: suspense por capas, sincronizado con los segundos ----------------
def pregunta(N):
    """N segundos exactos. 120 pulsaciones por minuto: dos tiempos por segundo. La tensión sube a falta de 10, 5 y 3."""
    P = Pieza(120)
    P.pista('pulso', 38, vol=.55, rev=.1, humano=0); P.pista('pad', 89, vol=.4, rev=.5, humano=0); P.pista('chelo', 42, vol=.5, pan=-.2, rev=.45, humano=0)
    P.pista('reloj', 115, vol=.34, pan=.3, rev=.3, humano=0); P.pista('bat', 0, 128, vol=.6, rev=.2, humano=0); P.pista('orq', 48, 128, vol=.7, rev=.4, humano=0)
    P.pista('tremolo', 44, vol=.5, pan=.2, rev=.5, humano=0); P.pista('piano', 0, vol=.4, pan=.25, rev=.5, humano=0); P.pista('metales', 61, vol=.7, rev=.35, humano=0)
    P.pista('timbal', 47, vol=.8, rev=.35, humano=0); P.pista('arpa', 46, vol=.4, pan=-.3, rev=.5, humano=0)
    T = N * 2; t10 = T - 20; t5 = T - 10; t3 = T - 6
    for s in range(N):   # s = segundo
        b = s * 2; falta = N - s
        P.n('pulso', b, .9, 'D2', 84 if falta > 10 else 96)
        if falta <= 10: P.n('pulso', b + 1, .5, 'D2', 80)
        if falta > 5: P.n('reloj', b, .15, 77, 52); P.n('reloj', b + 1, .15, 76, 34)
        if s % 4 == 0 and falta > 10: P.n('piano', b + 1, 2, ('A5', 'F5', 'E5', 'D5')[(s // 4) % 4], 60); P.n('arpa', b, 3, ('D4', 'A3', 'Bb3', 'A3')[(s // 4) % 4], 56)
    ac1 = [nota(k) for k in ('D3', 'A3', 'E4')]
    for i in range(0, max(1, t10), 8): P.acorde('pad', i, min(8, t10 - i) + .2, ac1, 60); P.n('chelo', i, min(8, t10 - i), 'D3' if (i // 8) % 2 == 0 else 'C3', 62)
    # a falta de 10: percusión, armonía más tensa, pulso doble
    P.acorde('pad', t10, 10.2, [nota(k) for k in ('D3', 'A3', 'Eb4', 'G4')], 70); P.n('chelo', t10, 5, 'Bb2', 72); P.n('chelo', t10 + 5, 5, 'A2', 76)
    for i in range(20): P.n('bat', t10 + i * .5, .2, SH, 60 if i % 2 == 0 else 42)
    for i in range(10): P.n('bat', t10 + i, .3, T3, 62 + i * 2)
    # a falta de 5: tictac claro, trémolo que sube, caja
    for i in range(10): P.n('reloj', t5 + i, .2, 76 if i % 2 == 0 else 77, 104 if i % 2 == 0 else 92)
    for i, k in enumerate(('D4', 'E4', 'F4', 'G4', 'A4')): P.n('tremolo', t5 + i * 2, 2.1, k, 66 + i * 8); P.n('tremolo', t5 + i * 2, 2.1, nota(k) + 7, 60 + i * 8)
    P.acorde('pad', t5, 10.1, [nota(k) for k in ('D3', 'Bb3', 'E4', 'A4')], 78)
    for i in range(40): P.n('bat', t5 + i * .25, .1, SN, 24 + int(i * 1.7))
    # a falta de 3: un golpe por segundo, cada vez más alto
    for i, (k, v) in enumerate((('D', 100), ('E', 108), ('F', 118))):
        b = t3 + i * 2; P.n('timbal', b, 1, k + '2', v); P.acorde('metales', b, .5, [nota(k + '3'), nota(k + '4'), nota(k + '4') + 7], v); P.n('orq', b, 1, 35, v)
    x = P.render(T, cola=0.0)
    x = fundidos(x[: int(N * SR)], .02, .06)
    MAN[f'pregunta{N}'] = dict(dur=N); return guardar(x, OUT + f'pregunta{N}.mp3', -19)

def pregunta_bucle():
    P = Pieza(120)
    P.pista('pulso', 38, vol=.5, rev=.1, humano=0); P.pista('pad', 89, vol=.4, rev=.5, humano=0); P.pista('chelo', 42, vol=.45, pan=-.2, rev=.45, humano=0)
    P.pista('reloj', 115, vol=.3, pan=.3, rev=.3, humano=0); P.pista('piano', 0, vol=.4, pan=.25, rev=.5, humano=0); P.pista('arpa', 46, vol=.4, pan=-.3, rev=.5, humano=0)
    V = 64
    for rep in (0, 1):
        o = rep * V
        for s in range(32):
            b = o + s * 2; P.n('pulso', b, .9, 'D2' if (s // 8) % 2 == 0 else 'Bb1', 80); P.n('reloj', b, .15, 77, 48); P.n('reloj', b + 1, .15, 76, 30)
            if s % 4 == 0: P.n('piano', b + 1, 2, ('A5', 'F5', 'E5', 'D5', 'F5', 'D5', 'C5', 'A4')[(s // 4) % 8], 58); P.n('arpa', b, 3, ('D4', 'A3', 'Bb3', 'A3', 'Bb3', 'F3', 'G3', 'A3')[(s // 4) % 8], 54)
        for i in range(0, 64, 16):
            P.acorde('pad', o + i, 16.2, [nota(k) for k in (('D3', 'A3', 'E4'), ('Bb2', 'F3', 'D4'), ('G2', 'D3', 'Bb3'), ('A2', 'E3', 'C#4'))[i // 16]], 58)
            P.n('chelo', o + i, 16, ('D3', 'Bb2', 'G2', 'A2')[i // 16], 58)
    x = P.render(V * 2, cola=3)
    y, L, m = bucle(x, V, P); MAN['pregunta_bucle'] = dict(bucle=[m, m + L]); return guardar(y, OUT + 'pregunta_bucle.mp3', -21)

# ---------------- 7. pregunta decisiva: versión épica y oscura del tema ----------------
def decisiva():
    P = Pieza(84)
    P.pista('chelos', 48, vol=.7, pan=-.2, rev=.4, humano=.003); P.pista('graves', 43, vol=.75, rev=.35); P.pista('timbal', 47, vol=.85, rev=.4)
    P.pista('taiko', 116, vol=.8, rev=.45); P.pista('trompas', 60, vol=.7, pan=-.25, rev=.5); P.pista('coro', 52, vol=.42, rev=.6)
    P.pista('campana', 14, vol=.42, pan=.3, rev=.8); P.pista('latido', 0, 128, vol=.8, rev=.1, humano=0); P.pista('violines', 48, vol=.55, pan=.3, rev=.5)
    P.pista('metales', 61, vol=.55, rev=.45); P.pista('tremolo', 44, vol=.4, pan=.2, rev=.5)
    AC = ['Dm', 'Dm', 'Bb', 'Gm', 'Dm', 'Dm', 'Bb', 'A', 'Dm', 'C', 'Bb', 'Gm', 'Dm', 'Bb', 'A', 'A']
    MOT = [(0, 0, .5, 'A4'), (0, .5, .5, 'D5'), (0, 1, 1, 'F5'), (0, 2, .5, 'F5'), (0, 2.5, .5, 'E5'), (0, 3, 1, 'F5'),
           (1, 0, 1.5, 'A5'), (1, 1.5, .5, 'G5'), (1, 2, 1, 'F5'), (1, 3, 1, 'D5'),
           (2, 0, .5, 'Bb4'), (2, .5, .5, 'D5'), (2, 1, 1, 'F5'), (2, 2, .5, 'F5'), (2, 2.5, .5, 'E5'), (2, 3, 1, 'F5'),
           (3, 0, 1.5, 'G5'), (3, 1.5, .5, 'F5'), (3, 2, 2, 'D5')]
    V = 16 * 4
    for rep in (0, 1):
        o = rep * V
        for c, a in enumerate(AC):
            t = o + c * 4; r = bajo(a, 2); v = voces(a, 50)
            for i in range(8): P.n('chelos', t + i * .5, .42, (r, r, v[1], r, v[2], r, v[1], r)[i], 86 if i % 4 == 0 else 70)
            P.n('graves', t, 3.9, r - 12, 84); P.n('timbal', t, 1.5, r, 96 if c % 2 == 0 else 74)
            P.n('latido', t, .3, K, 104); P.n('latido', t + .5, .3, K, 82); P.n('latido', t + 2, .3, K, 98); P.n('latido', t + 2.5, .3, K, 76)
            if c % 4 == 0: P.n('taiko', t, 2, 'D2', 108); P.n('campana', t, 6, 'D3', 70)
            if c >= 8: P.acorde('coro', t, 4.05, voces(a, 57), 64); P.acorde('tremolo', t, 4.05, voces(a, 69), 58)
        mel(P, 'trompas', o, MOT, 92, tr=-12); mel(P, 'trompas', o + 16, MOT[:10], 90, tr=-12)
        P.n('trompas', o + 24, 2, 'Bb3', 90); P.n('trompas', o + 26, 2, 'D4', 94); P.n('trompas', o + 28, 4, 'C#4', 98)
        mel(P, 'violines', o + 32, MOT, 98); mel(P, 'metales', o + 32, MOT, 88, tr=-12); mel(P, 'violines', o + 48, MOT[:10], 100)
        P.n('violines', o + 56, 2, 'E5', 100); P.n('violines', o + 58, 2, 'G5', 104); P.n('violines', o + 60, 4, 'A5', 110); P.acorde('metales', o + 56, 8, voces('A', 57), 92)
        for i in range(16): P.n('timbal', o + 60 + i * .25, .3, 'A2', 50 + i * 4)
    x = P.render(V * 2, cola=4, reverb=CATEDRAL, rev_mezcla=.8)
    y, L, m = bucle(x, V, P, margen=.8); MAN['decisiva'] = dict(bucle=[m, m + L]); return guardar(y, OUT + 'decisiva.mp3', -17)

# ---------------- 8. victoria ----------------
def victoria():
    P = Pieza(126)
    P.pista('bat', 0, 128, vol=.95, rev=.14, humano=.003); P.pista('bajo', 33, vol=1.0, rev=.05); P.pista('piano', 0, vol=.6, pan=-.25, rev=.2)
    P.pista('cuerdas', 48, vol=.55, pan=.25, rev=.45); P.pista('violines', 48, vol=.66, pan=.3, rev=.45); P.pista('metales', 61, vol=.85, pan=-.1, rev=.3)
    P.pista('trompeta', 56, vol=.78, pan=.1, rev=.3); P.pista('trompas', 60, vol=.6, pan=-.35, rev=.4); P.pista('glock', 9, vol=.45, pan=.4, rev=.5)
    P.pista('campana', 14, vol=.6, rev=.6); P.pista('timbal', 47, vol=.8, rev=.35); P.pista('coro', 52, vol=.4, rev=.6)
    # fanfarria (2 compases)
    for (b, d) in ((0, .5), (.5, .25), (.75, .25), (1, 1), (2, .5), (2.5, .5), (3, 1)): P.acorde('metales', b, d, voces('F', 60), 112); P.n('timbal', b, d, 'F2', 104)
    for (b, d, a) in ((4, 1, 'Bb'), (5, 1, 'C'), (6, 2, 'C')): P.acorde('metales', b, d, voces(a, 62), 114); P.n('timbal', b, d, bajo(a, 2), 108)
    P.n('bat', 0, 2, CR, 112); P.n('campana', 0, 4, 'F4', 104); P.n('campana', 4, 4, 'C5', 100)
    for i in range(8): P.n('bat', 6 + i * .25, .2, SN, 60 + i * 7)
    def tutti(t, ac, me, tr=0, v=0):
        bateria(P, t, 8); AC = ac
        if tr:
            sub = {'F': 'G', 'Dm': 'Em', 'Bb': 'C', 'C': 'D', 'Am': 'Bm', 'Bb|C': 'C|D', 'Csus4': 'Dsus4'}; AC = [sub[a] for a in ac]
        bajo_linea(P, t, AC, vel=104); piano_comp(P, t, AC, vel=84); colchon(P, t, AC, vel=64, base=64); colchon(P, t, AC, 'coro', 60, base=60)
        mel(P, 'trompeta', t, me, 112, tr=tr); mel(P, 'metales', t, me, 102, tr=tr - 12); mel(P, 'violines', t, me, 100, tr=tr + 12); mel(P, 'glock', t, me, 84, tr=tr + 12)
        golpes(P, t, AC, 'trompas', 88, donde=(1.5, 3.5), base=53)
        for c in (0, 4): P.n('bat', t + c * 4, 2, CR, 108); P.n('campana', t + c * 4, 4, nota('F4') + tr, 96)
    tutti(8, AC_A, MEL_A); tutti(40, AC_B, MEL_B)
    for i in range(16): P.n('bat', 68 + i * .25, .2, SN, 50 + i * 5)
    tutti(72, AC_A, MEL_A, tr=2)
    # final: acorde largo en sol mayor con redoble y campanas
    t = 104
    for (b, d, a) in ((0, 1.5, 'C'), (1.5, 1.5, 'D'), (3, 1, 'D'), (4, 8, 'G')):
        P.acorde('metales', t + b, d, voces(a, 62), 118); P.acorde('cuerdas', t + b, d, voces(a, 67), 100); P.n('timbal', t + b, d, bajo(a, 2), 112); P.n('bajo', t + b, d, rb(a), 108)
    P.n('trompeta', t + 4, 8, 'D6', 116); P.n('bat', t + 4, 4, CR, 118); P.n('bat', t, 2, CR, 110)
    for i in range(24): P.n('timbal', t + 4 + i * .25, .3, 'G2', 70 + (i % 4) * 4)
    for i, k in enumerate(('G4', 'B4', 'D5', 'G5', 'B5', 'D6', 'G6')): P.n('glock', t + 4 + i * .2, 2, k, 100); P.n('campana', t + 4 + i * .9, 3, ('G4', 'D5', 'B4', 'G4', 'D5', 'G5', 'G4')[i], 100)
    x = P.render(116, cola=4.5); MAN['victoria'] = dict(dur=len(x) / SR); return guardar(fundidos(x, .002, 1.2), OUT + 'victoria.mp3', -14)

PIEZAS = dict(tema=tema, config=config, sorteo=sorteo, ruleta=ruleta, tablero=tablero, pregunta20=lambda: pregunta(20), pregunta30=lambda: pregunta(30),
              pregunta_bucle=pregunta_bucle, decisiva=decisiva, victoria=victoria)
if __name__ == '__main__':
    cuales = sys.argv[1:] or list(PIEZAS)
    for k in cuales:
        d = PIEZAS[k](); print(f'{k}: {d:.1f} s', flush=True)
    ruta = OUT + 'musica.json'
    prev = json.load(open(ruta)) if os.path.exists(ruta) else {}
    prev.update(MAN); json.dump(prev, open(ruta, 'w'), indent=1)

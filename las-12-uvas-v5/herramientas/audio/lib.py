"""Pequeño estudio de producción: instrumentos muestreados (GeneralUser GS) + reverberación + mezcla.
Todo se compone por código; no se usa ninguna melodía ajena."""
import numpy as np, tinysoundfont, random, subprocess, os
from scipy.signal import fftconvolve, butter, sosfilt

SR = 44100
SF = '/home/claude/mrbumpy409/generaluser-gs/GeneralUser-GS.sf2'
_synth = tinysoundfont.Synth(samplerate=SR, gain=0)
_sf = _synth.sfload(SF)
random.seed(12); np.random.seed(12)

NOTAS = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
def nota(n):
    """'F#4' -> número MIDI (C4 = 60)."""
    if isinstance(n, int): return n
    pc = NOTAS[n[0]]; i = 1
    while i < len(n) and n[i] in '#b': pc += 1 if n[i] == '#' else -1; i += 1
    return 12 * (int(n[i:]) + 1) + pc

CAL = {'': [0, 4, 7], 'm': [0, 3, 7], '7': [0, 4, 7, 10], 'm7': [0, 3, 7, 10], 'maj7': [0, 4, 7, 11], 'sus4': [0, 5, 7],
       'sus2': [0, 2, 7], 'dim': [0, 3, 6], '6': [0, 4, 7, 9], 'm6': [0, 3, 7, 9], 'add9': [0, 4, 7, 14], '5': [0, 7], 'aug': [0, 4, 8], 'mmaj7': [0, 3, 7, 11]}
def acorde(s):
    """'Bbmaj7' -> (clase de la fundamental, intervalos)."""
    i = 2 if len(s) > 1 and s[1] in '#b' else 1
    r = NOTAS[s[0]] + (1 if s[1:i] == '#' else -1 if s[1:i] == 'b' else 0)
    return r % 12, CAL[s[i:]]
def voces(s, base=60, n=None):
    """Notas del acorde colocadas a partir de 'base' hacia arriba (posición cerrada)."""
    r, iv = acorde(s); out = []
    for k in iv:
        p = base - (base % 12) + (r + k) % 12
        while p < base: p += 12
        out.append(p)
    out.sort()
    return out if n is None else (out * 3)[:n]
def bajo(s, octava=2):
    return 12 * (octava + 1) + acorde(s)[0]

class Pieza:
    def __init__(self, bpm, compas=4):
        self.bpm = bpm; self.compas = compas; self.pistas = {}
    def seg(self, tiempos): return tiempos * 60.0 / self.bpm
    def pista(self, nombre, preset, banco=0, vol=1.0, pan=0.0, rev=0.25, humano=0.006):
        self.pistas[nombre] = dict(preset=preset, banco=banco, vol=vol, pan=pan, rev=rev, humano=humano, ev=[], bend=[])
    def n(self, pista, t, dur, key, vel=90):
        """Nota: t y dur en tiempos (negras)."""
        p = self.pistas[pista]; j = random.uniform(-p['humano'], p['humano']) if p['humano'] else 0
        v = int(max(1, min(127, vel + random.uniform(-4, 4))))
        ini = max(0, self.seg(t) + j)
        p['ev'].append((ini, 1, nota(key), v)); p['ev'].append((max(ini + 0.02, self.seg(t + dur) - 0.01), 0, nota(key), 0))
    def acorde(self, pista, t, dur, notas, vel=80, rasgueo=0.0):
        for i, k in enumerate(notas): self.n(pista, t + i * rasgueo, dur - i * rasgueo, k, vel)
    def bend(self, pista, t, valor): self.pistas[pista]['bend'].append((self.seg(t), valor))

    def render(self, tiempos, cola=3.0, reverb=None, rev_mezcla=1.0):
        total = int((self.seg(tiempos) + cola) * SR)
        seco = np.zeros((total, 2), np.float32); envio = np.zeros((total, 2), np.float32)
        for nombre, p in self.pistas.items():
            if not p['ev']: continue
            s = _synth; s.sounds_off(0); s.program_select(0, _sf, p['banco'], p['preset']); s.pitchbend(0, 8192)
            ev = [(int(t * SR), 1 - tipo, tipo, k, v) for (t, tipo, k, v) in p['ev']] + [(int(t * SR), 2, 2, val, 0) for (t, val) in p['bend']]
            ev.sort(); trozos = []; pos = 0
            for (m, _, tipo, k, v) in ev:
                m = min(m, total)
                if m > pos: trozos.append(np.frombuffer(bytes(s.generate(m - pos)), np.float32).copy()); pos = m
                if tipo == 1: s.noteon(0, k, v)
                elif tipo == 0: s.noteoff(0, k)
                else: s.pitchbend(0, k)
            if total > pos: trozos.append(np.frombuffer(bytes(s.generate(total - pos)), np.float32).copy())
            s.notes_off(0); s.sounds_off(0)
            a = np.concatenate(trozos).reshape(-1, 2)[:total]
            if len(a) < total: a = np.vstack([a, np.zeros((total - len(a), 2), np.float32)])
            ang = (p['pan'] + 1) * np.pi / 4; g = np.array([np.cos(ang), np.sin(ang)], np.float32) * 1.4142
            mono_ish = a * g * p['vol']
            seco += mono_ish; envio += mono_ish * p['rev']
        if reverb is None: reverb = SALA
        humedo = np.stack([fftconvolve(envio[:, c], reverb[:, c])[:total] for c in (0, 1)], axis=1).astype(np.float32)
        return seco + humedo * rev_mezcla

def impulso(dur=2.2, brillo=5000, predelay=0.018, semilla=3):
    """Respuesta al impulso de una sala: ruido estéreo que decae, con reflexiones tempranas."""
    rng = np.random.default_rng(semilla); n = int(dur * SR); t = np.arange(n) / SR
    ir = rng.standard_normal((n, 2)) * np.exp(-t * 6.9 / dur)[:, None]
    sos = butter(2, brillo, 'low', fs=SR, output='sos'); ir = sosfilt(sos, ir, axis=0)
    sos = butter(1, 180, 'high', fs=SR, output='sos'); ir = sosfilt(sos, ir, axis=0)
    for d, g in ((0.011, .5), (0.019, .4), (0.027, .32), (0.041, .25)):
        ir[int(d * SR), rng.integers(0, 2)] += g * 14
    ir = np.vstack([np.zeros((int(predelay * SR), 2)), ir])
    return (ir / np.sqrt((ir ** 2).sum(axis=0)).max() * 0.33).astype(np.float32)
SALA = impulso(2.2, 5200)
ESTUDIO = impulso(0.9, 6500, 0.008, 5)
CATEDRAL = impulso(4.5, 3600, 0.03, 9)

def filtro(x, tipo, f, orden=2):
    return sosfilt(butter(orden, f, tipo, fs=SR, output='sos'), x, axis=0).astype(np.float32)
def fundidos(x, ent=0.005, sal=0.05):
    x = x.copy(); a = int(ent * SR); b = int(sal * SR)
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    return x
def bucle(x, tiempos, pieza, margen=0.6):
    """Devuelve [final de la vuelta anterior][vuelta][principio de la siguiente], para repetir sin corte.
    x debe contener DOS vueltas seguidas: se toma la segunda, que ya lleva la cola de la primera."""
    L = int(round(pieza.seg(tiempos) * SR)); m = int(margen * SR)
    return x[L - m: 2 * L + m], pieza.seg(tiempos), margen

def guardar(x, ruta, lufs=-16, kbps=128, pico=-1.2, comp=True):
    """Masteriza (compresor suave + limitador + sonoridad) y codifica a MP3."""
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    x = np.asarray(x, np.float32); mx = float(np.abs(x).max()) or 1.0; x = x / mx * 0.89
    tmp = ruta + '.wav'
    import wave
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    f = []
    if comp: f.append('acompressor=threshold=-20dB:ratio=2.5:attack=12:release=220:makeup=2')
    if lufs is not None: f.append(f'loudnorm=I={lufs}:TP={pico}:LRA=11')
    f.append(f'alimiter=limit={10 ** (pico / 20):.3f}:level=false')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af', ','.join(f), '-ar', '44100', '-codec:a', 'libmp3lame', '-b:a', f'{kbps}k', ruta], check=True)
    os.remove(tmp)
    return len(x) / SR

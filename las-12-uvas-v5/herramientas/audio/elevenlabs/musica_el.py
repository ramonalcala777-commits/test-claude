"""Convierte las piezas de ElevenLabs en bucles limpios: busca el pulso, corta en compases enteros y funde el final con el principio."""
import sys, subprocess, numpy as np, json, os, warnings
warnings.filterwarnings('ignore')
import librosa
sys.path.insert(0, '/home/claude/audio')
from lib import guardar, SR
D = '/mnt/user-data/uploads/Downloads/'; OUT = '/home/claude/v2/audio/musica/'
PIEZAS = {  # nombre: (archivo, lufs, bpm pedido)
 'tema_1': ('Countdown_Celebration_2026-12-31T142223.mp3', -15, 122), 'tema_2': ('Countdown_Celebration_2026-12-31T142223 (1).mp3', -15, 122),
 'config_1': ('Waiting_Room_Smile_2026-12-31T143129.mp3', -19, 100), 'config_2': ('Ready_When_You_Are_2026-12-31T143129.mp3', -19, 100),
 'ruleta_1': ('Lucky_Spin_Groove_2026-12-31T142404.mp3', -17, 124), 'ruleta_2': ('Prize_Spin_Groove_2026-12-31T142404.mp3', -17, 124),
 'tablero_1': ('Card_Table_Stroll_2026-12-31T142538.mp3', -18, 112), 'tablero_2': ('Tabletop_Swing_2026-12-31T142538.mp3', -18, 112),
 'pregunta_1': ('Think_Fast_2026-12-31T142714.mp3', -19, 120), 'pregunta_2': ('Clockwork_Quiz_2026-12-31T142714.mp3', -19, 120),
 'decisiva_1': ('Final_Question_2026-12-31T142830.mp3', -16, 84), 'decisiva_2': ('Final_Answer_2026-12-31T142830.mp3', -16, 84),
 'victoria_1': ('Winners_Crown_2026-12-31T143000.mp3', -14, 126), 'victoria_2': ('Winners_Encore_2026-12-31T143000.mp3', -14, 126)}
def lee(f):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', D + f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
man = {}
for nombre, (f, lufs, bpm0) in PIEZAS.items():
    x = lee(f); dur = len(x) / SR; m = x.mean(1)
    tempo, beats = librosa.beat.beat_track(y=librosa.resample(m, orig_sr=SR, target_sr=22050), sr=22050, start_bpm=bpm0, units='time')
    tempo = float(np.atleast_1d(tempo)[0]); iv = np.diff(beats); reg = float(np.std(iv) / np.mean(iv)) if len(iv) > 4 else 9
    env = np.abs(m); v = SR // 2; e = env[:len(env) // v * v].reshape(-1, v).mean(1); e = e / e.max()
    perfil = ''.join(' .:-=+*#%@'[min(9, int(a * 9.99))] for a in e)
    info = f'{nombre:11s} {dur:5.1f}s tempo {tempo:6.1f} (pedido {bpm0}) pulsos {len(beats):3d} irregularidad {reg:.3f} |{perfil}|'
    if nombre.startswith('victoria'):
        fin = np.where(env > .02 * env.max())[0][-1] / SR; y = x[: int(min(dur, fin + .4) * SR)]; n = int(1.2 * SR); y[-n:] *= np.linspace(1, 0, n)[:, None]
        d = guardar(y, OUT + nombre + '.mp3', lufs, comp=False); man[nombre] = dict(dur=round(d, 2)); print(info, '-> entera'); continue
    F = int(.22 * SR); ok = len(beats) > 40 and reg < .12
    if ok:
        i0 = int(np.argmax(beats >= 1.0)); quedan = np.sum(beats <= dur - 1.2) - i0 - 1; nb = int(quedan // 16 * 16)
        if nb < 32: nb = int(quedan // 8 * 8)
        s0, s1 = beats[i0], beats[i0 + nb]
    else: s0, s1, nb = 1.5, dur - 2.5, 0; F = int(1.2 * SR)
    a, b = int(s0 * SR), int(s1 * SR); y = x[a:b].copy(); c = np.linspace(0, np.pi / 2, F)
    y[-F:] = y[-F:] * np.cos(c)[:, None] + x[a - F:a] * np.sin(c)[:, None]     # el final desemboca en lo que había justo antes del principio
    mg = int(.6 * SR); z = np.vstack([y[-mg:], y, y[:mg]]); L = len(y) / SR
    guardar(z, OUT + nombre + '.mp3', lufs, comp=False); man[nombre] = dict(bucle=[.6, round(.6 + L, 4)])
    print(info, f'-> bucle {s0:.2f}-{s1:.2f} ({nb} pulsos, {L:.1f} s){"" if ok else " SIN PULSO FIABLE"}', flush=True)
json.dump(man, open('/home/claude/el/musica_el.json', 'w'), indent=1)

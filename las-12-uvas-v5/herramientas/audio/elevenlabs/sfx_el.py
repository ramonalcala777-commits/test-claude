"""Prepara los efectos generados con ElevenLabs: recorta, iguala niveles y los deja con el nombre que usa el juego."""
import glob, os, subprocess, numpy as np, wave, sys
D = '/mnt/user-data/uploads/Downloads/'; OUT = '/home/claude/v2/audio/sfx/'; SR = 44100
def lee(pref, var=1):
    f = sorted(glob.glob(D + pref + f'*#{var}-*.mp3'))[0]
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
def rms_max(x, v=.4):
    m = x.mean(1); n = int(v * SR)
    if len(m) <= n: return float(np.sqrt((m ** 2).mean()) + 1e-9)
    c = np.cumsum(np.concatenate([[0], m ** 2])); return float(np.sqrt(((c[n:] - c[:-n]) / n).max()) + 1e-9)
def escribe(nombre, x, rms=None, pico=.85, ent=.004, sal=.08, kbps=128):
    x = x.astype(np.float32).copy()
    if rms: x *= 10 ** (rms / 20) / rms_max(x)
    p = np.abs(x).max()
    if p > pico or not rms: x *= pico / p
    a = int(ent * SR); b = min(int(sal * SR), len(x) // 2)
    if a: x[:a] *= np.linspace(0, 1, a)[:, None]
    if b: x[-b:] *= np.linspace(1, 0, b)[:, None]
    tmp = OUT + nombre + '.wav'
    with wave.open(tmp, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-codec:a', 'libmp3lame', '-b:a', f'{kbps}k', OUT + nombre + '.mp3'], check=True); os.remove(tmp)
    print(f'{nombre:16s} {len(x)/SR:5.2f}s  rms {20*np.log10(rms_max(x)):6.1f} dB  pico {np.abs(x).max():.2f}')
def t(x, a, b=None): return x[int(a * SR): (int(b * SR) if b else None)]
def tono(x, r):   # cambia tono y velocidad a la vez (como una cinta)
    n = int(len(x) / r); i = np.arange(n) * r; return np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1).astype(np.float32)
def sil(s): return np.zeros((int(s * SR), 2), np.float32)
def mezcla(*partes):  # (desfase_s, audio, ganancia)
    n = max(int(o * SR) + len(a) for o, a, g in partes); y = np.zeros((n, 2), np.float32)
    for o, a, g in partes: i = int(o * SR); y[i:i + len(a)] += a * g
    return y

# público (canal de ambiente)
ap1, ap2 = lee('TV_game_show', 1), lee('TV_game_show', 2)
escribe('aplauso_corto', t(ap2, .2, 3.1), rms=-17, sal=.9); escribe('aplauso', t(ap1, 0, 5.8), rms=-16, sal=1.4)
escribe('ovacion', lee('Huge_crowd'), rms=-15, sal=1.8)
escribe('ohh', t(lee('Disappointed', 1), 0, 2.2), rms=-17, sal=.5); escribe('ohh2', t(lee('Disappointed', 2), .08, 2.4), rms=-17, sal=.5)
escribe('expectacion', t(lee('Excited_audience', 1), .25, 3.2), rms=-18, ent=.1, sal=.6)
# aciertos, fallos y rachas
escribe('acierto', t(lee('Bright_positive', 1), 0, 1.1), rms=-15, sal=.2)
escribe('rueda_para', t(lee('Bright_positive', 2), 0, 1.1), rms=-17, sal=.2)
escribe('acierto_uva', t(lee('Short_triumphant', 2), 0, 1.6), rms=-14, sal=.3)
escribe('lider', t(lee('Short_triumphant', 1), 0, 1.3), rms=-15, sal=.3)
escribe('fallo', t(lee('Game_show_wrong', 1), 0, .7), rms=-17, sal=.1)
escribe('tiempo', t(lee('Time_is_up', 1), 0, 1.3), rms=-16, sal=.2)
escribe('racha2', t(lee('Punchy_brass', 1), 0, 1.1), rms=-15, sal=.2); escribe('racha3', t(lee('Punchy_brass', 2), 0, 1.1), rms=-14, sal=.2)
ep1, ep2 = lee('Epic_orchestral', 1), lee('Epic_orchestral', 2)
escribe('racha5', t(ep2, 0, 2.9), rms=-14, sal=.5); escribe('racha8', t(ep1, 0, 2.9), rms=-13, sal=.5)
# suspense: el redoble termina en un acento; se corta para que el acento caiga justo al descubrir la respuesta
red = lee('Snare_drum_roll', 2); ac = np.argmax(np.abs(red).mean(1)) / SR
escribe('suspense', t(red, ac - .76, ac + .3), rms=-17, ent=.05, sal=.1); escribe('suspense_largo', t(red, ac - 1.76, ac + .3), rms=-16, ent=.15, sal=.1)
escribe('redoble', t(red, ac - 2.1, ac + .3), rms=-16, ent=.2, sal=.1)
# pregunta decisiva: subida (el propio golpe, al revés), golpe a 1,2 s y público expectante
bo = lee('Dramatic_cinematic', 1); sub = t(bo, .05, 1.25)[::-1].copy(); sub *= np.linspace(0, 1, len(sub))[:, None] ** 1.5
escribe('decisiva_intro', mezcla((0, sub, .7), (1.2, t(bo, 0, 2.9), 1), (1.5, t(lee('Excited_audience', 2), .3, 3.1), .35)), rms=-13, sal=.6)
escribe('golpe_cine', t(lee('Dramatic_cinematic', 2), 0, 2.8), rms=-14, sal=.6)
# ruleta, dado, fichas
escribe('tic1', t(lee('Plastic_click', 1), .085, .17), pico=.7, ent=.001, sal=.02); escribe('tic2', tono(t(lee('Plastic_click', 1), .085, .17), 1.18), pico=.6, ent=.001, sal=.02)
escribe('tic3', t(lee('Loud_mechanical'), 0, .16), pico=.8, ent=.001, sal=.03)
d1, d2 = t(lee('Single_wooden_die', 1), 0, .14), t(lee('Single_wooden_die', 2), 0, .17)
escribe('dado1', d1, pico=.85, ent=.001, sal=.03); escribe('dado2', d2, pico=.8, ent=.001, sal=.03); escribe('dado3', tono(d1, 1.25), pico=.7, ent=.001, sal=.03)
escribe('dado_agita', t(lee('Dice_shaken', 1), .8, 1.75), rms=-20, sal=.12)
p1, p2 = t(lee('Wooden_game_piece', 1), 0, .3), t(lee('Wooden_game_piece', 2), 0, .22)
escribe('paso1', p2, pico=.6, ent=.001, sal=.04); escribe('paso2', tono(p2, 1.12), pico=.6, ent=.001, sal=.04); escribe('paso3', tono(p2, 1.26), pico=.6, ent=.001, sal=.04); escribe('llegar', p1, pico=.8, ent=.001, sal=.05)
escribe('barrido', t(lee('Fast_airy'), .1, .75), rms=-20, sal=.1)
sp = t(lee('Magical_sparkle'), .05, 1.25); escribe('uva_llega1', sp, rms=-17, sal=.25); escribe('uva_llega2', tono(sp, 1.122), rms=-17, sal=.25); escribe('destello', tono(sp, .89), rms=-18, sal=.25)
escribe('comodin', t(lee('Harp_glissando'), 0, 1.6), rms=-17, sal=.3); escribe('turno', t(lee('Friendly_two_note'), 0, .85), rms=-20, sal=.2)
escribe('entrar', t(lee('Theater_curtain', 1), .28, 4.8), rms=-14, ent=.05, sal=1.2)
# campanadas y fuegos
escribe('campana', t(lee('Single_deep_strike', 1), 0, 4.8), rms=-13, sal=1.6)
f1, f2 = t(lee('Single_big_firework', 1), .15, 1.7), t(lee('Single_big_firework', 2), .28, 1.3)
escribe('cohete1', f1, rms=-14, sal=.4); escribe('cohete2', f2, rms=-15, sal=.3); escribe('cohete3', tono(f1, .8), rms=-14, sal=.4)
escribe('cohete_sube', t(lee('Firework_rocket', 1), .45, 1.72), rms=-22, ent=.05, sal=.12)
# sintonías de categoría
for k, pref, a, b in (('his', 'Medieval_royal', 0, 1.2), ('dep', 'Referee_whistle', 0, 2.0), ('cin', 'Film_clapperboard', 0, 1.5), ('act', 'Breaking_news', 0, 1.6), ('cie', 'Futuristic_science', 0, 1.6), ('geo', 'Jet_airplane', 0, 1.7)):
    escribe('cat_' + k, t(lee(pref), a, b), rms=-15, sal=.35)

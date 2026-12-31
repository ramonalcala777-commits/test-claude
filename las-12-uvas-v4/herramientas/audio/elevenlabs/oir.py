"""Transcribe audios con Whisper (para comprobar qué dice cada corte)."""
import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
_m = None
def cargar(ruta, sr=16000):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', ruta, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)
def oir(x):
    global _m
    _m = _m or WhisperModel('small', device='cpu', compute_type='int8')
    if isinstance(x, str): x = cargar(x)
    segs, _ = _m.transcribe(x, language='es', beam_size=3, condition_on_previous_text=False)
    return ' '.join(s.text.strip() for s in segs)
if __name__ == '__main__':
    for f in sys.argv[1:]: print(f, '->', oir(f))

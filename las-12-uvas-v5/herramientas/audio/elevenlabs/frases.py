import sys; sys.path.insert(0, '/home/claude/voz')
from catalogo import FRASES
EXTRA = """
ohh1|fallo|¡Ohhh! Qué pena.
ko7|fallo|¡Ay, ay, ay! No era esa.
ok8|acierto|¡Bien jugado!
ok9|acierto|¡Sí! ¡Correctísimo!
uva5|uva|¡Otra uva al racimo!
giro5|giro|¡Gira, gira, gira!
tmp4|tiempo|¡Tiempo agotado!
vic4|victoria|¡Señoras y señores, tenemos ganador!
dec4|decisiva|Máxima tensión. Esta pregunta puede decidirlo todo.
prem2|premios|Vamos con los premios de la noche.
rac2|racimo|¡Racimo completo! Solo falta la pregunta final.
""".strip().splitlines()
FRASES = FRASES + [tuple(l.split('|')) for l in EXTRA]
def trozos(n=13):
    return [FRASES[i:i + n] for i in range(0, len(FRASES), n)]
def texto(tr, pausa='1.6s'):
    return f' <break time="{pausa}" /> '.join(t for (_, _, t) in tr)
if __name__ == '__main__':
    T = trozos(); print(len(FRASES), len(T), [len(texto(t)) for t in T])
    if len(sys.argv) > 1: print(texto(T[int(sys.argv[1])]))

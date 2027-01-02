"""Antes de subir cambios de la app de gastos: python3 gastos/publicar.py
Cambia la versión de sw.js según el contenido, para que los teléfonos vean la actualización."""
import os, re, json, hashlib
D = os.path.dirname(os.path.abspath(__file__))
FUERA = {'sw.js', 'publicar.py', 'LEEME.md'}
F = sorted(os.path.relpath(os.path.join(a, f), D).replace(os.sep, '/') for a, _, fs in os.walk(D) for f in fs)
F = [f for f in F if f not in FUERA and not f.startswith('fuente/')]
v = hashlib.sha256(b''.join(open(os.path.join(D, f), 'rb').read() for f in F)).hexdigest()[:10]
p = os.path.join(D, 'sw.js'); s = open(p, encoding='utf-8').read()
s = re.sub(r"VERSION='[^']*'", "VERSION='%s'" % v, s)
s = re.sub(r"FILES=\[[^\]]*\]", lambda m: 'FILES=' + json.dumps(['./'] + [f for f in F if f != 'index.html']), s)
open(p, 'w', encoding='utf-8').write(s); print('Versión', v, '·', len(F), 'archivos')

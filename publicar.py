"""Antes de subir cambios: python3 publicar.py
Cambia la versión de sw.js (fecha + letras) y la fecha y hora de publicación (hora de Lima)."""
import re, datetime, random, string
ahora = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=-5)))
ver = ahora.strftime('%Y%m%d') + ''.join(random.choice(string.ascii_lowercase) for _ in range(2))
s = open('sw.js', encoding='utf-8').read()
s = re.sub(r"const VERSION = '[^']*'", "const VERSION = '%s'" % ver, s)
s = re.sub(r"const PUBLICADA = '[^']*'", "const PUBLICADA = '%s'" % ahora.strftime('%Y-%m-%dT%H:%M:%S-05:00'), s)
open('sw.js', 'w', encoding='utf-8').write(s)
print('Versión', ver, '· publicada', ahora.strftime('%d/%m/%Y %H:%M'))

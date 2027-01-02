# Gastos de los dos

App de gastos para una pareja, instalable en el teléfono y usable sin señal. Página: https://juancanata.github.io/gastos/

- Todo está en `index.html` (se edita directo). Al cambiar algo visible, subir también `VER` y `NOV`.
- `config.js`: datos del proyecto de Firebase. Con `null` la app funciona solo con datos inventados.
- `nube.js` es el resultado de empaquetar `fuente/nube.js` (firebase 13) con esbuild: `esbuild fuente/nube.js --bundle --minify --format=iife --target=es2021 --outfile=nube.js`.
- `fuente/firestore.rules`: reglas para pegar en Firebase. Los correos reales se escriben solo en la consola, no aquí.
- No usar `localStorage`: la app de campo vive en la misma página y sube a su nube todo lo que encuentra ahí.
- Antes de subir cambios: `python3 gastos/publicar.py`.
- En `manifest.webmanifest`, `id` debe ser `/gastos/`. Con `./` queda igual al de la app de campo y el navegador las toma como una sola.

Datos: `gastos/` y `config/` son de los dos; `usuarios/{uid}/datos/` es de cada uno (pagos por anotar, gastos privados, reglas recordadas, color).

## Lector de correos

`lector.txt` (programa) y `lector-permisos.txt` (manifiesto) se copian desde Ajustes > Leer mis correos y se pegan en script.google.com. La app llena los `@@…@@` con la cuenta y una llave propia. La llave solo permite crear avisos `g…` y actualizar `estado-…` en `usuarios/{uid}/datos/` (ver `fuente/firestore.rules`); no permite leer. Cada aviso reconocido está en `TIPOS`; los demás correos no se abren. La app clasifica sola lo que tenga una regla recordada. Un pago deshecho lleva `man` para que no se vuelva a clasificar solo.

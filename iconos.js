/* Íconos de línea de las apps: Ic('basura', 20) → <svg>. Se usan en lugar de emojis, que en cada teléfono salen distintos. */
(function () {
  'use strict';
  var D = {
    basura: 'M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5', copiar: 'M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1zM16 9V4a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3',
    lapiz: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', alerta: 'M12 4L2.5 20h19zM12 10v4.5M12 17.3v.2', camara: 'M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM8.5 13a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0',
    nube: 'M7 19a5 5 0 0 1-.6-9.96A6 6 0 0 1 18 8.5 5.3 5.3 0 0 1 17.5 19zM9.5 13.5l2 2 3.5-4', pendiente: 'M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9', archivo: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M12 18v-6M9.5 14.5L12 12l2.5 2.5',
    iniciar: 'M8 5l11 7-11 7z', pausa: 'M8 5v14M16 5v14', otra: 'M4.5 12a7.5 7.5 0 1 0 2.3-5.4L4 9M4 4v5h5', ok: 'M4 12.5l5.5 5.5L20 7', no: 'M6 6l12 12M18 6L6 18', mas: 'M12 5v14M5 12h14', cerrar: 'M6 6l12 12M18 6L6 18', campana: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', silencio: 'M6 16V11a6 6 0 0 1 9.5-4.9M18 11v5l2 2H8M10 21h4M4 4l16 16' };
  window.Ic = function (n, t) { t = t || 20; return '<svg class="ic" width="' + t + '" height="' + t + '" viewBox="0 0 24 24" fill="' + (n === 'iniciar' ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="' + (n === 'pausa' ? 4 : 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none;vertical-align:-.2em"><path d="' + D[n] + '"/></svg>'; };
})();

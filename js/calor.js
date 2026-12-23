/*
 * Cores de câmera térmica. 0 = fervendo (cai na hora), 1 = gelada (o Sol apaga antes).
 * O brilho só diminui de uma ponta à outra, então a ordem se lê até em preto e branco.
 */
(function (raiz, fabrica) {
  if (typeof module !== 'undefined' && module.exports) module.exports = fabrica();
  else raiz.Calor = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const PARADAS = ['#fff1b8', '#ffcb3d', '#ff9440', '#fb6a6a', '#d65bd0', '#8f6bff'];
  const rgb = PARADAS.map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
  const PASSOS = 96;

  function misturar(t) {
    const posicao = Math.min(1, Math.max(0, t)) * (rgb.length - 1);
    const i = Math.min(rgb.length - 2, Math.floor(posicao));
    const resto = posicao - i;
    return rgb[i].map((canal, k) => Math.round(canal + (rgb[i + 1][k] - canal) * resto));
  }

  const tabela = Array.from({ length: PASSOS + 1 }, (_, i) => `rgb(${misturar(i / PASSOS).join(' ')})`);
  const cor = (t) => tabela[Math.round(Math.min(1, Math.max(0, t)) * PASSOS)];

  return { PARADAS, cor, misturar };
});

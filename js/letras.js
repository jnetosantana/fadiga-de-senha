/*
 * Fonte de pontinhos 5x7, desenhada em código (sem baixar fonte nenhuma).
 * Cada letra tem 5 colunas; cada coluna é um número cujos bits são os pontos de cima para baixo.
 * Acentos ficam em linhas extras, acima da letra, e a cedilha abaixo.
 */
(function (raiz, fabrica) {
  if (typeof module !== 'undefined' && module.exports) module.exports = fabrica();
  else raiz.Letras = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Do espaço (32) ao til (126), na ordem da tabela ASCII.
  const COLUNAS = (
    '0000000000 00005F0000 0007000700 147F147F14 242A7F2A12 2313086462 3649552250 0005030000 001C224100 0041221C00 ' +
    '14083E0814 08083E0808 0050300000 0808080808 0060600000 2010080402 3E5149453E 00427F4000 4261514946 2141454B31 ' +
    '1814127F10 2745454539 3C4A494930 0171090503 3649494936 064949291E 0036360000 0056360000 0814224100 1414141414 ' +
    '0041221408 0201510906 324979413E 7E1111117E 7F49494936 3E41414122 7F4141221C 7F49494941 7F09090901 3E4149497A ' +
    '7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F020C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E ' +
    '7F09192946 4649494931 01017F0101 3F4040403F 1F2040201F 3F4038403F 6314081463 0708700807 6151494543 007F414100 ' +
    '0204081020 0041417F00 0402010204 4040404040 0001020400 2054545478 7F48444438 3844444420 384444487F 3854545418 ' +
    '087E090102 0C5252523E 7F08040478 00447D4000 2040443D00 7F10284400 00417F4000 7C04180478 7C08040478 3844444438 ' +
    '7C14141408 081414187C 7C08040408 4854545420 043F444020 3C4040207C 1C2040201C 3C4030403C 4428102844 0C5050503C ' +
    '4464544C44 0008364100 00007F0000 0041360800 1008081008'
  ).split(' ');

  // Pontos [coluna, linha] de cada acento, com a linha 0 sendo a mais alta do acento.
  const ACENTOS = {
    '\u0301': [[3, 0], [2, 1]],
    '\u0300': [[1, 0], [2, 1]],
    '\u0302': [[2, 0], [1, 1], [3, 1]],
    '\u0303': [[1, 0], [2, 0], [4, 0], [0, 1], [3, 1]],
    '\u0308': [[1, 1], [3, 1]]
  };

  const ALTURA = 11; // 2 linhas de acento, 7 de letra, 2 de cedilha
  const guardadas = new Map();

  /** Pontos acesos do caractere, como pares [coluna 0-4, linha 0-10]. */
  function pontos(caractere) {
    if (guardadas.has(caractere)) return guardadas.get(caractere);
    const [base, ...marcas] = Array.from(caractere.normalize('NFD'));
    const indice = base.charCodeAt(0) - 32;
    const lista = [];

    if (Array.from(base).length === 1 && indice >= 0 && indice < COLUNAS.length) {
      const temAcento = marcas.some((m) => ACENTOS[m]);
      for (let coluna = 0; coluna < 5; coluna++) {
        let bits = parseInt(COLUNAS[indice].substr(coluna * 2, 2), 16);
        if (temAcento && base === 'i') bits &= ~1; // tira o pingo para caber o acento
        for (let linha = 0; linha < 7; linha++) if (bits & (1 << linha)) lista.push([coluna, linha + 2]);
      }
      const topo = base >= 'a' && base <= 'z' ? 1 : 0;
      marcas.forEach((m) => {
        (ACENTOS[m] || []).forEach(([x, y]) => lista.push([x, y + topo]));
        if (m === '\u0327') lista.push([2, 9], [1, 10]);
      });
    } else {
      // Caractere que a fonte não tem: uma caixinha.
      for (let i = 0; i < 5; i++) lista.push([i, 2], [i, 8]);
      for (let i = 3; i < 8; i++) lista.push([0, i], [4, i]);
    }
    guardadas.set(caractere, lista);
    return lista;
  }

  /** Escreve o texto com pontinhos dentro de um <svg>, com largura proporcional. */
  function escrever(svg, texto) {
    let x = 0;
    let caminho = '';
    for (const caractere of Array.from(texto)) {
      if (caractere === ' ') { x += 4; continue; }
      const lista = pontos(caractere);
      const menor = Math.min(...lista.map((p) => p[0]));
      const maior = Math.max(...lista.map((p) => p[0]));
      for (const [px, py] of lista) caminho += `M${x + px - menor} ${py}h.88v.88h-.88z`;
      x += maior - menor + 2;
    }
    const largura = Math.max(1, x - 1);
    svg.setAttribute('viewBox', `0 0 ${largura} ${ALTURA}`);
    svg.style.setProperty('--colunas', largura);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', texto);
    let desenho = svg.querySelector('path');
    if (!desenho) {
      desenho = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      svg.appendChild(desenho);
    }
    desenho.setAttribute('d', caminho);
  }

  return { pontos, escrever, ALTURA };
});

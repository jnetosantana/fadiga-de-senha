/*
 * Gerador de passphrases engraçadas em português.
 *
 * O sorteio usa o gerador criptográfico do navegador, sem viés. A força vem só da
 * quantidade de combinações: mesmo quem tem este código não consegue adivinhar a frase.
 */
(function (raiz, fabrica) {
  if (typeof module !== 'undefined' && module.exports) module.exports = fabrica(require('./palavras.js'));
  else raiz.Gerador = fabrica(raiz.Palavras);
})(typeof self !== 'undefined' ? self : this, function (Palavras) {
  'use strict';

  const { masculinos, femininos, adjetivos, verbos, lugares } = Palavras.gerador;
  const substantivos = masculinos.map((p) => [p, false]).concat(femininos.map((p) => [p, true]));

  const TAMANHOS = [
    { id: 'petisco', nome: 'Petisco', receita: ['coisa', 'numero'], aviso: 'Só para rir. É curta demais para proteger qualquer coisa.' },
    { id: 'prato', nome: 'Prato feito', receita: ['coisa', 'verbo', 'coisa', 'numero'], aviso: 'Boa para site caprichado. Se ele guardar mal a senha, ela cai.' },
    { id: 'rodizio', nome: 'Rodízio', receita: ['coisa', 'verbo', 'coisa', 'lugar', 'verbo', 'coisa', 'numero'], aviso: 'Aguenta até site desleixado. Boa para a senha mestra do seu gerenciador.' }
  ];

  /** Inteiro de 0 a limite-1, todos com a mesma chance (descarta a sobra em vez de usar o resto). */
  function sortear(limite) {
    const teto = Math.floor(0x100000000 / limite) * limite;
    const caixa = new Uint32Array(1);
    do { crypto.getRandomValues(caixa); } while (caixa[0] >= teto);
    return caixa[0] % limite;
  }

  const escolher = (itens) => itens[sortear(itens.length)];

  const PARTES = {
    coisa: {
      opcoes: substantivos.length * adjetivos.length,
      criar() {
        const [nome, ehFeminino] = escolher(substantivos);
        const adjetivo = escolher(adjetivos);
        return nome + '-' + (ehFeminino ? Palavras.feminino(adjetivo) : adjetivo);
      }
    },
    verbo: { opcoes: verbos.length, criar: () => escolher(verbos) },
    lugar: { opcoes: lugares.length, criar: () => escolher(lugares) },
    numero: { opcoes: 90, criar: () => String(10 + sortear(90)) }
  };

  const tamanhoDe = (id) => {
    const tamanho = TAMANHOS.find((t) => t.id === id);
    if (!tamanho) throw new Error('Tamanho desconhecido: ' + id);
    return tamanho;
  };

  const gerar = (id) => tamanhoDe(id).receita.map((parte) => PARTES[parte].criar()).join('-');

  /** Bits de verdade: log2 da quantidade de frases que o sorteio pode dar. */
  const bits = (id) => tamanhoDe(id).receita.reduce((soma, parte) => soma + Math.log2(PARTES[parte].opcoes), 0);

  return { TAMANHOS, gerar, bits, sortear };
});

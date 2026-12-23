const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const Palavras = require('../js/palavras.js');
const Calculo = require('../js/calculo.js');
const Gerador = require('../js/gerador.js');
const Letras = require('../js/letras.js');

const bits = (senha) => Calculo.analisar(senha).bits;
const tipos = (senha) => Calculo.analisar(senha).trechos.map((t) => t.tipo);
const tempo = (senha, placa = 'rtx4090', cofre = 'md5') => Calculo.segundos(Calculo.analisar(senha).log10, placa, cofre);

test('listas do gerador: sem repetição, sem acento, sem palavra nos dois gêneros', () => {
  const { masculinos, femininos, adjetivos, verbos, lugares } = Palavras.gerador;
  for (const lista of [masculinos.concat(femininos), adjetivos, verbos, lugares]) {
    assert.equal(new Set(lista).size, lista.length);
    for (const palavra of lista) assert.match(palavra, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  }
});

test('adjetivo concorda com o substantivo', () => {
  assert.equal(Palavras.feminino('quantico'), 'quantica');
  assert.equal(Palavras.feminino('chorao'), 'chorona');
  assert.equal(Palavras.feminino('voador'), 'voadora');
  assert.equal(Palavras.feminino('fiscal'), 'fiscal');
  assert.equal(Palavras.feminino('campeao'), 'campea');
});

test('senhas campeãs de vazamento caem na hora em qualquer cenário', () => {
  for (const senha of ['123456', 'senha', 'qwerty', 'Senha123', 'S3nh@']) {
    for (const p of Calculo.PLACAS) for (const c of Calculo.COFRES) assert.ok(tempo(senha, p.id, c.id) < 1, senha);
  }
});

test('reconhece os padrões que as pessoas usam', () => {
  assert.deepEqual(tipos('flamengo2024'), ['time de futebol', 'ano']);
  assert.deepEqual(tipos('maria1990'), ['nome de gente', 'ano']);
  assert.deepEqual(tipos('25121998'), ['data']);
  assert.deepEqual(tipos('aaaaaaaa'), ['repetição']);
  assert.deepEqual(tipos('xkqzvtrw'), ['sem padrão']);
});

test('trocar letra por símbolo quase não ajuda', () => {
  assert.ok(bits('c4ch0rr0') - bits('cachorro') < 5);
});

test('senha ao acaso vale o alfabeto inteiro em cada posição', () => {
  assert.ok(Math.abs(bits('Kx9$vQ2mTz') - 10 * Math.log2(95)) < 0.01);
});

test('palavra fora da lista não é tratada como letras ao acaso', () => {
  assert.ok(bits('abacaxizeiro') < 30);
});

test('os trechos remontam a senha original, com acento, emoji e tudo', () => {
  for (const senha of ['Ação#São2024', 'ç😀ã', 'pao-de-queijo-quantico-42', ' a b ', 'İstanbul99']) {
    assert.equal(Calculo.analisar(senha).trechos.map((t) => t.texto).join(''), senha);
  }
});

test('senha comprida é analisada rápido', () => {
  const inicio = performance.now();
  Calculo.analisar('aB3$'.repeat(40));
  Calculo.analisar('capivara-fiscal-'.repeat(10));
  assert.ok(performance.now() - inicio < 1500);
});

test('o simulador nunca promete mais do que o sorteio dá', () => {
  for (const { id } of Gerador.TAMANHOS) {
    for (let i = 0; i < 60; i++) {
      const frase = Gerador.gerar(id);
      assert.ok(bits(frase) <= Gerador.bits(id) + 0.5, `${frase}: ${bits(frase)} bits`);
    }
  }
});

test('a frase mais comprida possível cabe no campo', () => {
  const { masculinos, femininos, adjetivos, verbos, lugares } = Palavras.gerador;
  const maior = (lista) => Math.max(...lista.map((p) => p.length));
  const coisa = maior(masculinos.concat(femininos)) + 1 + maior(adjetivos.concat(adjetivos.map(Palavras.feminino)));
  const total = coisa * 3 + maior(verbos) * 2 + maior(lugares) + 2 + 6;
  const campo = Number(/maxlength="(\d+)"/.exec(readFileSync(join(__dirname, '../index.html'), 'utf8'))[1]);
  assert.ok(total <= campo, `${total} letras, campo de ${campo}`);
});

test('sorteio fica no intervalo e usa todos os valores', () => {
  const contagem = Array(7).fill(0);
  for (let i = 0; i < 14000; i++) contagem[Gerador.sortear(7)]++;
  for (const vezes of contagem) assert.ok(vezes > 1700 && vezes < 2300, String(contagem));
});

test('bcrypt de custo 10 é 32 vezes mais lento que a medição de custo 5', () => {
  assert.equal(Calculo.velocidade('rtx4090', 'bcrypt'), 5750);
});

test('tempo por extenso', () => {
  const casos = [[0.001, 'na hora'], [0.3, '0,3 segundo'], [59.8, '1 minuto'], [60, '1 minuto'], [90, '1,5 minuto'], [7200, '2 horas'],
    [Calculo.ANO, '1 ano'], [776 * Calculo.ANO, '776 anos'], [1000 * Calculo.ANO, 'mil anos'], [999.7e3 * Calculo.ANO, '1 milhão de anos'], [3e6 * Calculo.ANO, '3 milhões de anos'], [1e40, 'tempo sem fim']];
  for (const [seg, esperado] of casos) assert.equal(Calculo.formatarTempo(seg), esperado);
});

test('termômetro vai de 0 a 1 e sempre sobe', () => {
  assert.equal(Calculo.frieza(0), 0);
  assert.equal(Calculo.frieza(1e30), 1);
  assert.ok(Calculo.frieza(60) < Calculo.frieza(3600));
});

test('a fonte tem todos os caracteres do teclado', () => {
  const caixa = Letras.pontos('😀');
  for (let c = 33; c < 127; c++) assert.ok(Letras.pontos(String.fromCharCode(c)).length > 0, String.fromCharCode(c));
  for (const c of 'áàâãéêíóôõúçÁÉÇ') assert.notDeepEqual(Letras.pontos(c), caixa, c);
});

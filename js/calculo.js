/*
 * Quanto custa adivinhar uma senha.
 *
 * A senha é cortada em trechos (palavra, ano, sequência, letra solta...) e cada
 * trecho recebe um número de tentativas. O corte escolhido é sempre o mais barato
 * para o atacante, porque é esse que ele vai usar. As contas são em log10 para não
 * estourar com senhas longas.
 *
 * A estimativa é pessimista de propósito: supõe que o atacante já conhece a
 * "receita" da senha (time + ano, palavra + número, as listas do gerador).
 */
(function (raiz, fabrica) {
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = fabrica(require('./palavras.js'));
  } else {
    raiz.Calculo = fabrica(raiz.Palavras);
  }
})(typeof self !== 'undefined' ? self : this, function (Palavras) {
  'use strict';

  const SEGUNDOS_POR_ANO = 365.25 * 24 * 3600;

  /*
   * Velocidade medida com o hashcat, uma placa só, em tentativas por segundo.
   * O bcrypt foi medido no custo 5 (32 voltas). Sites usam custo 10 (1024 voltas),
   * então a velocidade é dividida por 32 em `velocidade()`.
   * Fontes no README.
   */
  const PLACAS = [
    { id: 'rtx3060', nome: 'RTX 3060', watts: 170, md5: 25.0212e9, sha256: 3.3887e9, bcrypt5: 35142 },
    { id: 'rtx4090', nome: 'RTX 4090', watts: 450, md5: 164.1e9, sha256: 21.9755e9, bcrypt5: 184000 },
    { id: 'rtx5090', nome: 'RTX 5090', watts: 575, md5: 220.6e9, sha256: 28.3533e9, bcrypt5: 304800 }
  ];

  const COFRES = [
    { id: 'md5', nome: 'Site desleixado', tecnica: 'MD5' },
    { id: 'sha256', nome: 'Site mediano', tecnica: 'SHA-256' },
    { id: 'bcrypt', nome: 'Site caprichado', tecnica: 'bcrypt, custo 10' }
  ];

  function velocidade(placaId, cofreId) {
    const placa = PLACAS.find((p) => p.id === placaId);
    if (!placa) throw new Error('Placa desconhecida: ' + placaId);
    if (cofreId === 'bcrypt') return placa.bcrypt5 * 32 / 1024;
    if (cofreId === 'md5' || cofreId === 'sha256') return placa[cofreId];
    throw new Error('Cofre desconhecido: ' + cofreId);
  }

  // --- Texto -----------------------------------------------------------------

  const TROCAS = { '4': 'a', '@': 'a', '3': 'e', '1': 'i', '!': 'i', '0': 'o', '5': 's', '$': 's', '7': 't' };

  function semAcento(texto) {
    // Letra a letra, para o resultado ter sempre o mesmo tamanho do original.
    return Array.from(texto, (c) => c.normalize('NFD')[0]).join('');
  }

  function semTrocas(texto) {
    return Array.from(texto, (c) => TROCAS[c] || c).join('');
  }

  const eLetra = (c) => /\p{L}/u.test(c);
  const eDigito = (c) => c >= '0' && c <= '9';

  // --- Dicionário ------------------------------------------------------------

  const dicionario = new Map();

  function incluir(palavra, tentativas, rotulo) {
    const chave = semAcento(palavra.toLowerCase());
    const atual = dicionario.get(chave);
    if (!atual || atual.tentativas > tentativas) dicionario.set(chave, { tentativas, rotulo });
  }

  Palavras.vazadas.forEach((p, i) => incluir(p, i + 1, 'senha campeã de vazamento'));
  Palavras.times.forEach((p) => incluir(p, Palavras.times.length, 'time de futebol'));
  Palavras.nomes.forEach((p) => incluir(p, Palavras.nomes.length, 'nome de gente'));
  Palavras.comuns.forEach((p) => incluir(p, 2000, 'palavra comum'));

  const G = Palavras.gerador;
  const totalSubstantivos = G.masculinos.length + G.femininos.length;
  G.masculinos.concat(G.femininos).forEach((p) => incluir(p, totalSubstantivos, 'palavra conhecida'));
  G.adjetivos.forEach((a) => {
    incluir(a, G.adjetivos.length, 'palavra conhecida');
    incluir(Palavras.feminino(a), G.adjetivos.length, 'palavra conhecida');
  });
  G.verbos.forEach((p) => incluir(p, G.verbos.length, 'palavra conhecida'));
  G.lugares.forEach((p) => incluir(p, G.lugares.length, 'palavra conhecida'));

  const maiorPalavra = Math.max(...Array.from(dicionario.keys(), (k) => k.length));

  /** Maiúsculas e trocas (a por @) quase não atrasam o ataque: viram um multiplicador pequeno. */
  function multiplicador(original, usouTrocas) {
    let fator = 1;
    const letras = Array.from(original).filter(eLetra);
    const maiusculas = letras.filter((c) => c !== c.toLowerCase()).length;
    if (maiusculas > 0) {
      const soPrimeira = maiusculas === 1 && letras[0] !== letras[0].toLowerCase();
      fator *= soPrimeira || maiusculas === letras.length ? 2 : Math.pow(2, Math.min(maiusculas, letras.length - maiusculas) + 2);
    }
    if (usouTrocas) {
      fator *= Math.pow(2, new Set(Array.from(original).filter((c) => TROCAS[c])).size);
    }
    if (semAcento(original) !== original) fator *= 2;
    return fator;
  }

  // Pares de consoantes que aparecem em palavras de verdade (português e inglês).
  const PARES = new Set(('br cr dr fr gr pr tr vr bl cl fl gl pl tl ch lh nh rr ss sc st sp sm sn sl sq sf sg sd sb sv ' +
    'mp mb nd nt ng nc ns nf nj nq nr nv nz nl nx nn rt rd rm rn rs rc rg rb rp rl rv rf rj rz rq rr rh ' +
    'lt ld lm ls lc lg lb lp lv lf ll lk lq lz ct pt bs ds ck th sh gh ft dm gn tt pp ff ph wn xt xp xc ks kt ts tz rk sk zz mm wh').split(' '));

  function parecePalavra(texto) {
    if (texto.length < 4 || !/^[a-z]+$/.test(texto)) return false;
    const vogal = (c) => 'aeiouy'.includes(c);
    const vogais = Array.from(texto).filter(vogal).length;
    const proporcao = vogais / texto.length;
    if (proporcao < 0.28 || proporcao > 0.72) return false;
    if (/[aeiouy]{4}|[^aeiouy]{4}|q[^u]/.test(texto)) return false;
    for (let i = 0; i < texto.length - 1; i++) {
      const par = texto.slice(i, i + 2);
      if (!vogal(par[0]) && !vogal(par[1]) && !PARES.has(par)) return false;
    }
    return true;
  }

  // --- Trechos reconhecidos --------------------------------------------------

  const FILEIRAS = ['qwertyuiop', 'asdfghjklç', 'zxcvbnm', '1qaz2wsx3edc4rfv5tgb', '1q2w3e4r5t6y7u8i9o0p'];

  function ehSequencia(t) {
    if (t.length < 3) return 0;
    const passo = t.charCodeAt(1) - t.charCodeAt(0);
    if (Math.abs(passo) !== 1) return 0;
    if (!/^([a-z]+|[0-9]+)$/.test(t)) return 0;
    for (let i = 1; i < t.length; i++) if (t.charCodeAt(i) - t.charCodeAt(i - 1) !== passo) return 0;
    return passo;
  }

  function ehData(t) {
    const m = /^(\d{2})([-/.]?)(\d{2})(?:\2(\d{4}|\d{2}))?$/.exec(t);
    if (!m) return 0;
    const dia = +m[1];
    const mes = +m[3];
    if (dia < 1 || dia > 31 || mes < 1 || mes > 12) return 0;
    if (m[4] && m[4].length === 4 && !/^(19[2-9]\d|20[0-3]\d)$/.test(m[4])) return 0;
    return m[4] ? 366 * 100 : 366;
  }

  const SEPARADORES = '-_. ';

  /** Versões alinhadas letra a letra: a posição 5 é a mesma em todas. */
  function preparar(senha) {
    const chars = Array.from(senha);
    const minusculas = chars.map((c) => c.toLowerCase()[0]).join('');
    const simples = semAcento(minusculas).slice(0, chars.length);
    return { chars, minusculas, simples, traduzida: semTrocas(simples) };
  }

  /** O trecho é uma palavra inteira, ou é só um pedaço de um amontoado de letras? */
  function temBordaDePalavra(chars, i, j) {
    const maiuscula = (c) => c !== c.toLowerCase();
    const inicio = i === 0 || !eLetra(chars[i - 1]) || (maiuscula(chars[i]) && !maiuscula(chars[i - 1]));
    const fim = j === chars.length || !eLetra(chars[j]) || (maiuscula(chars[j]) && !maiuscula(chars[j - 1]));
    return inicio && fim;
  }

  /** "aaaa" e "abcabc" custam um pedaço só, vezes o número de voltas. */
  function lerRepeticao(p, i, j, leituras) {
    const tamanho = j - i;
    if (tamanho < 3) return;
    for (let passada = 1; passada <= tamanho / 2; passada++) {
      if (tamanho % passada !== 0 || p.chars[i] !== p.chars[i + passada] || p.chars[i] !== p.chars[j - passada]) continue;
      let igual = true;
      for (let k = i + passada; k < j && igual; k++) igual = p.chars[k] === p.chars[k - passada];
      if (!igual) continue;
      const pedaco = p.chars.slice(i, i + passada).join('');
      leituras.push({ custo: cortar(preparar(pedaco), 1).log10 + Math.log10(tamanho / passada), tipo: 'repetição' });
      return;
    }
  }

  /** Todas as leituras possíveis do trecho [i, j), cada uma com seu custo em log10. */
  function reconhecer(p, i, j, profundidade) {
    const tamanho = j - i;
    if (tamanho > 40) { // nenhum outro padrão é tão comprido
      const longas = [];
      if (profundidade === 0) lerRepeticao(p, i, j, longas);
      return longas;
    }
    const texto = p.chars.slice(i, j).join('');
    const simples = p.simples.slice(i, j);
    const traduzida = p.traduzida.slice(i, j);
    const leituras = [];
    const ler = (tentativas, tipo) => leituras.push({ custo: Math.log10(Math.max(1, tentativas)), tipo });

    if (tamanho <= maiorPalavra) {
      const direta = dicionario.get(simples);
      if (direta) ler(direta.tentativas * multiplicador(texto, false), direta.rotulo);
      if (traduzida !== simples) {
        const trocada = dicionario.get(traduzida);
        if (trocada) ler(trocada.tentativas * multiplicador(texto, true), trocada.rotulo + ', letra trocada');
      }
    }

    if (/^\d+$/.test(texto)) {
      if (/^(19[3-9]\d|20[0-3]\d)$/.test(texto)) ler(110, 'ano');
      const antes = p.chars[i - 1];
      const depois = p.chars[j];
      const isolado = (antes === undefined || SEPARADORES.includes(antes)) && (depois === undefined || SEPARADORES.includes(depois));
      if (tamanho >= 3 || isolado || (depois === undefined && !eDigito(antes))) ler(Math.pow(10, tamanho), 'número');
    }

    const data = tamanho >= 4 && tamanho <= 10 ? ehData(texto) : 0;
    if (data) ler(data, 'data');

    const passo = ehSequencia(simples);
    if (passo) ler(('a109z'.includes(simples[0]) ? 5 : 26) * tamanho * (passo < 0 ? 2 : 1), 'sequência');

    if (tamanho >= 3) {
      const teclas = p.minusculas.slice(i, j);
      const inverso = Array.from(teclas).reverse().join('');
      if (FILEIRAS.some((f) => f.includes(teclas) || f.includes(inverso))) {
        ler(60 * tamanho * multiplicador(texto, false), 'fileira do teclado');
      }
    }

    if (profundidade === 0) lerRepeticao(p, i, j, leituras);

    // Palavra que não está na nossa lista pequena, mas soa como palavra. O atacante tem
    // dicionários enormes, então ela conta como uma entre 200 mil, e não como letras ao acaso.
    const letras = p.chars.slice(i, j).filter(eLetra).length;
    if (letras / tamanho >= 0.5 && eLetra(p.chars[i]) && temBordaDePalavra(p.chars, i, j) && parecePalavra(traduzida)) {
      const palavras = Math.max(1, tamanho / 9);
      leituras.push({
        custo: Math.log10(200000) * palavras + Math.log10(multiplicador(texto, traduzida !== simples)),
        tipo: 'parece palavra de dicionário'
      });
    }

    if (tamanho === 1 && i > 0 && j < p.chars.length && SEPARADORES.includes(texto)) {
      const vizinhosDePalavra = /[\p{L}\d]/u.test(p.chars[i - 1]) && /[\p{L}\d]/u.test(p.chars[j]);
      if (vizinhosDePalavra) ler(texto === '-' || p.chars.indexOf(texto) < i ? 1 : 4, 'separador');
    }

    if (tamanho === 1 && i > 0 && j === p.chars.length && '!@#$.*?'.includes(texto)) ler(8, 'símbolo no fim');

    return leituras;
  }

  /** Quantos caracteres diferentes o atacante precisa testar por posição, sem nenhum padrão. */
  function alfabeto(chars) {
    let total = 0;
    if (chars.some((c) => c >= 'a' && c <= 'z')) total += 26;
    if (chars.some((c) => c >= 'A' && c <= 'Z')) total += 26;
    if (chars.some(eDigito)) total += 10;
    if (chars.some((c) => c >= ' ' && c <= '~' && !/[a-zA-Z0-9]/.test(c))) total += 33;
    if (chars.some((c) => c > '~' && c <= '\u00ff')) total += 60;
    if (chars.some((c) => c > '\u00ff')) total += 1000;
    return Math.max(total, 10);
  }

  /** Escolhe o corte mais barato da senha inteira (programação dinâmica). */
  function cortar(p, profundidade) {
    const n = p.chars.length;
    const custoSolto = Math.log10(alfabeto(p.chars));
    const melhor = [{ custo: 0, de: 0, tipo: null }];

    for (let j = 1; j <= n; j++) {
      melhor[j] = { custo: melhor[j - 1].custo + custoSolto, de: j - 1, tipo: 'sem padrão' };
      for (let i = 0; i < j; i++) {
        if (melhor[i].custo >= melhor[j].custo) continue;
        for (const leitura of reconhecer(p, i, j, profundidade)) {
          const custo = melhor[i].custo + leitura.custo;
          if (custo < melhor[j].custo) melhor[j] = { custo, de: i, tipo: leitura.tipo };
        }
      }
    }

    const trechos = [];
    for (let j = n; j > 0; j = melhor[j].de) {
      const { de, tipo, custo } = melhor[j];
      const trecho = { inicio: de, fim: j, texto: p.chars.slice(de, j).join(''), tipo, log10: custo - melhor[de].custo };
      const seguinte = trechos[0];
      if (seguinte && seguinte.tipo === 'sem padrão' && tipo === 'sem padrão') {
        seguinte.inicio = trecho.inicio;
        seguinte.texto = trecho.texto + seguinte.texto;
        seguinte.log10 += trecho.log10;
      } else {
        trechos.unshift(trecho);
      }
    }
    return { trechos, log10: melhor[n].custo };
  }

  function analisar(senha) {
    const corte = cortar(preparar(senha), 0);
    return { trechos: corte.trechos, log10: corte.log10, bits: corte.log10 / Math.log10(2) };
  }

  // --- Tempo, luz e temperatura ----------------------------------------------

  /** Tempo médio: em média o atacante acerta na metade do caminho. */
  function segundos(log10Tentativas, placaId, cofreId) {
    return Math.pow(10, log10Tentativas) / 2 / velocidade(placaId, cofreId);
  }

  function numero(valor) {
    const casas = valor < 10 ? 1 : 0;
    return valor.toLocaleString('pt-BR', { maximumFractionDigits: casas });
  }

  const arredondar = (valor) => (valor < 10 ? Math.round(valor * 10) / 10 : Math.round(valor));

  const ANO = SEGUNDOS_POR_ANO;
  const DEGRAUS = [
    // [vale até, divisor, singular, plural]
    [60, 1, 'segundo', 'segundos'],
    [3600, 60, 'minuto', 'minutos'],
    [86400, 3600, 'hora', 'horas'],
    [30 * 86400, 86400, 'dia', 'dias'],
    [ANO, ANO / 12, 'mês', 'meses'],
    [1e3 * ANO, ANO, 'ano', 'anos'],
    [1e6 * ANO, 1e3 * ANO, 'mil anos', 'mil anos'],
    [1e9 * ANO, 1e6 * ANO, 'milhão de anos', 'milhões de anos'],
    [1e12 * ANO, 1e9 * ANO, 'bilhão de anos', 'bilhões de anos'],
    [1e15 * ANO, 1e12 * ANO, 'trilhão de anos', 'trilhões de anos'],
    [1e18 * ANO, 1e15 * ANO, 'quatrilhão de anos', 'quatrilhões de anos']
  ];

  function formatarTempo(seg) {
    if (seg < 0.05) return 'na hora';
    for (const [limite, divisor, singular, plural] of DEGRAUS) {
      const valor = arredondar(seg / divisor);
      if (valor >= Math.round(limite / divisor)) continue;
      if (valor === 1 && singular === 'mil anos') return 'mil anos';
      return numero(valor) + ' ' + (valor < 2 ? singular : plural);
    }
    return 'tempo sem fim';
  }

  const COMPARACOES = [
    [0.3, 'Mais rápido que um piscar de olhos.'],
    [60, 'Não dá tempo nem de esquentar o pão na chapa.'],
    [180, 'Cai antes de o miojo ficar pronto.'],
    [5400, 'Cai antes de acabar um jogo de futebol.'],
    [86400, 'Cai antes de o dia acabar.'],
    [30 * 86400, 'Cai antes do próximo boleto.'],
    [ANO, 'Cai antes do próximo Carnaval.'],
    [4 * ANO, 'Cai antes da próxima Copa.'],
    [80 * ANO, 'Dá para quebrar dentro de uma vida.'],
    [526 * ANO, 'Aguenta mais que uma vida inteira.'],
    [4500 * ANO, 'Mais tempo do que passou desde Cabral.'],
    [3e5 * ANO, 'Mais tempo que a idade das pirâmides do Egito.'],
    [6.6e7 * ANO, 'Mais tempo do que existe gente na Terra.'],
    [5e9 * ANO, 'Mais tempo do que passou desde os dinossauros.'],
    [Infinity, 'O Sol apaga antes de a placa terminar.']
  ];

  const comparar = (seg) => COMPARACOES.find(([limite]) => seg < limite)[1];

  /** Conta de luz do ataque, a R$ 1 por kWh (valor redondo, só para dar noção). */
  function contaDeLuz(seg, placaId) {
    const placa = PLACAS.find((p) => p.id === placaId);
    const reais = (placa.watts / 1000) * (seg / 3600);
    if (reais < 0.01) return 'menos de 1 centavo';
    if (reais < 1000) return reais.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const escalas = [[1e15, 'quatrilhão', 'quatrilhões'], [1e12, 'trilhão', 'trilhões'], [1e9, 'bilhão', 'bilhões'], [1e6, 'milhão', 'milhões'], [1e3, 'mil', 'mil']];
    if (reais >= 1e18) return 'mais dinheiro do que existe';
    const [divisor, singular, plural] = escalas.find(([d]) => reais >= d);
    const valor = arredondar(reais / divisor);
    return 'R$ ' + numero(valor) + ' ' + (valor < 2 ? singular : plural);
  }

  const FIM_DO_SOL = 5e9 * ANO;

  /** 0 = ferve (quebra na hora), 1 = gelada (o Sol apaga antes). Escala logarítmica. */
  function frieza(seg) {
    const inicio = -1;
    const fim = Math.log10(FIM_DO_SOL);
    return Math.min(1, Math.max(0, (Math.log10(Math.max(seg, 1e-9)) - inicio) / (fim - inicio)));
  }

  return {
    PLACAS, COFRES, ANO, FIM_DO_SOL,
    analisar, velocidade, segundos, formatarTempo, comparar, contaDeLuz, frieza, numero
  };
});

/*
 * A bancada de teste: a senha vira blocos de pontos que esquentam, tremem e desmontam.
 *
 * Ela só desenha. Quem decide a hora de quebrar é o app, com o tempo calculado de verdade.
 */
(function (raiz) {
  'use strict';

  const { Letras, Calor } = raiz;
  const COLUNA = 6;
  const LINHA = 12;
  const CHAO = 14;

  /** Quebra o texto em linhas de até `limite` letras, de preferência depois de hífen ou espaço. */
  function dobrar(chars, limite) {
    const linhas = [];
    let resto = chars;
    while (resto.length > limite) {
      let corte = limite;
      for (let i = limite; i > limite * 0.4; i--) {
        if (resto[i - 1] === '-' || resto[i - 1] === ' ') { corte = i; break; }
      }
      linhas.push(resto.slice(0, corte));
      resto = resto.slice(corte);
    }
    if (resto.length) linhas.push(resto);
    return linhas;
  }

  class Bancada {
    constructor(tela) {
      this.tela = tela;
      this.lapis = tela.getContext('2d');
      this.semMovimento = raiz.matchMedia('(prefers-reduced-motion: reduce)');
      this.texto = '';
      this.blocos = [];
      this.frieza = 0;
      this.fadiga = 0;
      this.batendo = false;
      this.quebrada = false;
      this.quadro = 0;
      new ResizeObserver(() => this.ajustar()).observe(tela);
      this.ajustar();
    }

    ajustar() {
      const { width, height } = this.tela.getBoundingClientRect();
      if (!width || !height) return;
      const densidade = Math.min(2, raiz.devicePixelRatio || 1);
      this.largura = width;
      this.altura = height;
      this.tela.width = Math.round(width * densidade);
      this.tela.height = Math.round(height * densidade);
      this.lapis.setTransform(densidade, 0, 0, densidade, 0, 0);
      const caida = this.quebrada;
      this.montar();
      if (caida) this.quebrar(true);
    }

    definir(texto) {
      const anterior = this.quebrada ? '' : this.texto;
      this.texto = texto;
      this.quebrada = false;
      this.fadiga = 0;
      this.montar(anterior);
    }

    montar(anterior = this.texto) {
      const chars = Array.from(this.texto);
      this.blocos = [];
      if (chars.length && this.largura) {
        const util = this.altura - CHAO - 12;
        let ponto = 13;
        let linhas;
        for (; ponto >= 1.5; ponto -= 0.5) {
          const cabem = Math.floor((this.largura - 32) / (COLUNA * ponto));
          if (cabem < 1) continue;
          linhas = dobrar(chars, cabem);
          if (linhas.length * LINHA * ponto <= util) break;
        }
        linhas = linhas || [chars];
        this.ponto = ponto;
        const topo = (util - linhas.length * LINHA * ponto) / 2 + 8;
        let ordem = 0;
        linhas.forEach((linha, l) => {
          const esquerda = (this.largura - (linha.length * COLUNA - 1) * ponto) / 2;
          linha.forEach((c, i) => {
            const nova = Array.from(anterior)[ordem] !== c;
            ordem++;
            if (c === ' ') return;
            for (const [x, y] of Letras.pontos(c)) {
              const casaX = esquerda + (i * COLUNA + x) * ponto;
              const casaY = topo + (l * LINHA + y) * ponto;
              this.blocos.push({ casaX, casaY, x: casaX, y: casaY, vx: 0, vy: 0, brilho: nova ? 1 : 0, parado: false, brasa: 0 });
            }
          });
        });
      }
      this.pedirQuadro();
    }

    /** Tudo de uma vez: um hash não cai letra por letra. */
    quebrar(direto = false) {
      this.quebrada = true;
      this.batendo = false;
      this.fadiga = 1;
      this.pilhas = new Map();
      for (const b of this.blocos) {
        b.parado = false;
        b.brasa = direto ? 1 : 0;
        b.vx = (Math.random() - 0.5) * 7;
        b.vy = -Math.random() * 5 - 1;
      }
      if (direto || this.semMovimento.matches) {
        this.blocos.slice().sort((a, b) => b.casaY - a.casaY).forEach((b) => {
          b.x = Math.min(this.largura - this.ponto, Math.max(0, b.casaX + b.vx * 5));
          b.brasa = 1;
          this.assentar(b);
        });
      }
      this.pedirQuadro();
    }

    /** O bloco para na coluna mais baixa por perto, como areia. */
    assentar(b) {
      const passo = this.ponto;
      const altura = (c) => (c < 0 || c * passo > this.largura - passo ? Infinity : this.pilhas.get(c) || 0);
      let coluna = Math.round(b.x / passo);
      coluna = Math.min(Math.floor(this.largura / passo) - 1, Math.max(0, coluna));
      for (let i = 0; i < 12; i++) {
        const aqui = altura(coluna);
        if (altura(coluna - 1) < aqui - 1) coluna--;
        else if (altura(coluna + 1) < aqui - 1) coluna++;
        else break;
      }
      const nivel = altura(coluna);
      this.pilhas.set(coluna, nivel + 1);
      b.x = coluna * passo;
      b.y = this.altura - CHAO - (nivel + 1) * passo;
      b.parado = true;
    }

    pedirQuadro() {
      if (this.quadro) return;
      this.quadro = requestAnimationFrame((agora) => {
        this.quadro = 0;
        // Passo em "sessenta avos de segundo", para a queda ter a mesma velocidade em qualquer tela.
        const passo = this.antes ? Math.min(3, (agora - this.antes) / (1000 / 60)) : 1;
        this.antes = agora;
        if (this.desenhar(passo)) this.pedirQuadro();
        else this.antes = 0;
      });
    }

    /** Desenha um quadro e diz se precisa de outro. */
    desenhar(passo) {
      const { lapis, largura, altura, blocos, ponto } = this;
      if (!largura) return false;
      const quieto = this.semMovimento.matches;
      lapis.clearRect(0, 0, largura, altura);
      lapis.fillStyle = '#4b3787';
      lapis.fillRect(0, altura - CHAO, largura, 2);

      let mexendo = false;

      // Cada palpite da placa acende alguns pontos por um instante.
      if (this.batendo && !quieto && blocos.length) {
        mexendo = true;
        const golpes = Math.max(1, Math.round(blocos.length * 0.012 * passo));
        for (let i = 0; i < golpes; i++) blocos[Math.floor(Math.random() * blocos.length)].brilho = 1;
      }

      const tremor = quieto || this.quebrada ? 0 : this.fadiga * this.fadiga * ponto * 0.7;
      const lado = Math.max(1, ponto - Math.max(0.5, ponto * 0.12));

      for (const b of blocos) {
        let calor;
        if (this.quebrada) {
          if (!b.parado) {
            mexendo = true;
            b.vy += 0.75 * passo;
            b.x += b.vx * passo;
            b.y += b.vy * passo;
            if (b.x < 0 || b.x > largura - ponto) b.vx *= -0.6;
            const coluna = Math.round(b.x / ponto);
            const piso = altura - CHAO - ((this.pilhas.get(coluna) || 0) + 1) * ponto;
            if (b.y >= piso) this.assentar(b);
          } else if (b.brasa < 1) {
            mexendo = true;
            b.brasa = Math.min(1, b.brasa + 0.012 * passo);
          }
          calor = b.brasa * 0.78;
          lapis.globalAlpha = 1 - b.brasa * 0.35;
        } else {
          b.x = b.casaX + (Math.random() - 0.5) * tremor;
          b.y = b.casaY + (Math.random() - 0.5) * tremor;
          if (quieto) b.brilho = 0;
          calor = this.frieza * (1 - Math.max(this.fadiga, b.brilho));
          if (b.brilho > 0) {
            mexendo = true;
            b.brilho = Math.max(0, b.brilho - 0.06 * passo);
          }
          lapis.globalAlpha = 1;
        }
        lapis.fillStyle = Calor.cor(calor);
        lapis.fillRect(b.x, b.y, lado, lado);
      }
      lapis.globalAlpha = 1;
      return mexendo || tremor > 0;
    }
  }

  raiz.Bancada = Bancada;
})(self);

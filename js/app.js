/* Liga o teclado, as contas e o desenho. Nada aqui salva nem envia dados. */
(function () {
  'use strict';

  const { Calculo, Gerador, Letras, Calor, Bancada } = self;
  const $ = (id) => document.getElementById(id);
  const ESPERA = 550;        // pausa na digitação antes de a placa começar a bater
  const DURACAO_RAPIDA = 7;  // segundos que o "acelerar" leva, seja qual for o tempo real

  const estado = {
    senha: '', analise: null, placa: 'rtx4090', cofre: 'md5', segundos: 0,
    fase: 'vazia',           // vazia, mirando, batendo, acelerando, caiu, resistiu
    inicio: 0, tamanho: 'prato', frase: ''
  };

  const bancada = new Bancada($('bancada'));
  let espera = 0;
  let relogio = 0;
  let aviso = 0;

  // --- Números por extenso ---------------------------------------------------

  const GRANDES = [[15, 'quatrilhão', 'quatrilhões'], [12, 'trilhão', 'trilhões'], [9, 'bilhão', 'bilhões'], [6, 'milhão', 'milhões'], [3, 'mil', 'mil']];

  function extenso(log10) {
    if (log10 >= 18) return `1 seguido de ${Math.round(log10)} zeros`;
    const valor = Math.pow(10, log10);
    if (valor < 1000) return String(Math.max(1, Math.round(valor)));
    const [zeros, singular, plural] = GRANDES.find(([z]) => valor >= Math.pow(10, z));
    const parte = valor / Math.pow(10, zeros);
    return `${Calculo.numero(parte)} ${parte < 1.95 ? singular : plural}`;
  }

  const inteiro = (n) => Math.floor(n).toLocaleString('pt-BR');
  const cofreAtual = () => Calculo.COFRES.find((c) => c.id === estado.cofre);
  const placaAtual = () => Calculo.PLACAS.find((p) => p.id === estado.placa);
  const tempoEm = (analise, placa, cofre) => Calculo.segundos(analise.log10, placa, cofre);

  // --- Ataque ----------------------------------------------------------------

  function mudarSenha(senha) {
    estado.senha = senha;
    estado.analise = senha ? Calculo.analisar(senha) : null;
    bancada.definir(senha);
    recomecar();
  }

  function recomecar() {
    clearTimeout(espera);
    cancelAnimationFrame(relogio);
    if (!estado.analise) {
      estado.fase = 'vazia';
      bancada.batendo = false;
      mostrar();
      return;
    }
    estado.segundos = tempoEm(estado.analise, estado.placa, estado.cofre);
    bancada.frieza = Calculo.frieza(estado.segundos);
    if (bancada.quebrada) bancada.definir(estado.senha);
    bancada.fadiga = 0;
    bancada.batendo = false;
    bancada.pedirQuadro();
    estado.fase = 'mirando';
    mostrar();
    espera = setTimeout(() => comecar('batendo'), ESPERA);
  }

  function comecar(fase) {
    clearTimeout(espera);
    cancelAnimationFrame(relogio);
    if (bancada.quebrada) bancada.definir(estado.senha);
    estado.fase = fase;
    estado.inicio = performance.now();
    bancada.batendo = true;
    bancada.pedirQuadro();
    mostrar();
    relogio = requestAnimationFrame(andar);
  }

  function andar() {
    const passou = (performance.now() - estado.inicio) / 1000;
    const rapido = estado.fase === 'acelerando';
    const alvo = Math.min(estado.segundos, Calculo.FIM_DO_SOL);
    const simulado = rapido ? Math.min(1, passou / DURACAO_RAPIDA) * alvo : passou;
    const caminho = Math.min(1, simulado / estado.segundos);

    bancada.fadiga = caminho;
    bancada.pedirQuadro();
    mostrarAndamento(simulado, caminho);

    if (caminho >= 1) return terminar('caiu');
    if (rapido && passou >= DURACAO_RAPIDA) return terminar('resistiu');
    relogio = requestAnimationFrame(andar);
  }

  function terminar(fase) {
    estado.fase = fase;
    bancada.batendo = false;
    if (fase === 'caiu') bancada.quebrar();
    else { bancada.fadiga = 0; bancada.pedirQuadro(); }
    mostrarAndamento(Math.min(estado.segundos, Calculo.FIM_DO_SOL), fase === 'caiu' ? 1 : Calculo.FIM_DO_SOL / estado.segundos);
    mostrarBotao();
  }

  // --- Tela ------------------------------------------------------------------

  function mostrar() {
    const vazia = !estado.analise;
    const seg = estado.segundos;
    const frieza = vazia ? 1 : Calculo.frieza(seg);
    document.documentElement.style.setProperty('--calor', Calor.cor(frieza));
    $('ponteiro').hidden = vazia;
    $('ponteiro').style.setProperty('--frieza', frieza);

    const tempo = vazia ? 'digite algo' : Calculo.formatarTempo(seg);
    const cenario = `Uma ${placaAtual().nome}, num ${cofreAtual().nome.toLowerCase()} (${cofreAtual().tecnica}),`;
    $('cenario').textContent = vazia ? 'A placa está parada, esperando uma senha inventada.' : `${cenario} ${tempo === 'na hora' ? 'derruba essa senha' : 'derruba essa senha em'}`;
    Letras.escrever($('tempo'), tempo);
    $('comparacao').textContent = vazia ? 'Ou clique em um dos exemplos acima.' : Calculo.comparar(seg);
    $('luz').textContent = vazia ? '' : Calculo.contaDeLuz(seg, estado.placa);
    $('total').textContent = vazia ? '' : extenso(estado.analise.log10);
    $('numeros').hidden = vazia;

    clearTimeout(aviso);
    if (!vazia) aviso = setTimeout(() => { $('falado').textContent = `${$('cenario').textContent} ${tempo}. ${Calculo.comparar(seg)}`; }, 900);

    mostrarAndamento(0, 0);
    mostrarBotao();
    mostrarTrechos();
    mostrarCenarios();
  }

  function mostrarAndamento(simulado, caminho) {
    const placar = $('placar');
    if (estado.fase === 'vazia') { placar.textContent = ''; return; }
    if (estado.fase === 'mirando') { placar.textContent = 'Preparando o martelo…'; return; }
    const ano = new Date().getFullYear() + simulado / Calculo.ANO;
    const quando = ano < 10000 ? `ano ${Math.floor(ano)}` : `ano ${extenso(Math.log10(ano))}`;
    const palpites = simulado * Calculo.velocidade(estado.placa, estado.cofre);

    if (estado.fase === 'caiu') {
      placar.textContent = estado.segundos < Calculo.ANO ? 'Caiu. O palpite certo saiu e a senha desmontou inteira.' : `Caiu no ${quando}.`;
    } else if (estado.fase === 'resistiu') {
      placar.textContent = 'Passaram 5 bilhões de anos, o Sol apagou e a senha continua em pé.';
    } else if (estado.fase === 'acelerando') {
      placar.textContent = estado.segundos < Calculo.ANO ? `Passaram ${Calculo.formatarTempo(Math.max(simulado, 0.1))}` : `Estamos no ${quando}`;
    } else {
      const quanto = palpites < 1e15 ? inteiro(palpites) : extenso(Math.log10(palpites));
      const porcento = caminho * 100;
      const texto = porcento >= 0.01 ? porcento.toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%' : 'menos de 0,01%';
      placar.textContent = `${quanto} palpites até agora, ${texto} do caminho`;
    }
  }

  function mostrarBotao() {
    const botao = $('acelerar');
    const curta = !estado.analise || estado.segundos < 4;
    botao.hidden = curta && estado.fase !== 'caiu';
    botao.textContent = estado.fase === 'acelerando' ? 'Voltar ao tempo real'
      : estado.fase === 'caiu' || estado.fase === 'resistiu' ? 'Bater de novo' : 'Acelerar o tempo';
  }

  function criar(etiqueta, classe, texto) {
    const no = document.createElement(etiqueta);
    if (classe) no.className = classe;
    if (texto !== undefined) no.textContent = texto;
    return no;
  }

  function mostrarTrechos() {
    const lista = $('trechos');
    lista.replaceChildren();
    if (!estado.analise) {
      $('bits').textContent = 'Aqui aparece cada pedaço da senha e o quanto ele segura o ataque.';
      return;
    }
    const bits = (log10) => log10 / Math.log10(2);
    const visiveis = estado.analise.trechos.filter((t) => t.tipo !== 'separador');
    const teto = Math.max(20, ...visiveis.map((t) => bits(t.log10)));
    visiveis.forEach((t) => {
      const item = criar('li');
      item.append(criar('code', 'pedaco', t.texto), criar('span', 'tipo', t.tipo), criar('span', 'forca', `${Math.round(bits(t.log10))} bits`));
      const barra = criar('span', 'barra');
      barra.style.setProperty('--parte', Math.max(0.01, bits(t.log10) / teto));
      item.append(barra);
      lista.append(item);
    });
    $('bits').textContent = `Total: ${Math.round(estado.analise.bits)} bits. Cada bit a mais dobra o trabalho da placa.`;
  }

  function montarCenarios() {
    const cabeca = $('cofres');
    Calculo.COFRES.forEach((c) => {
      const th = criar('th', '', c.nome);
      th.scope = 'col';
      th.append(criar('small', '', c.tecnica));
      cabeca.append(th);
    });
    Calculo.PLACAS.forEach((p) => {
      const linha = criar('tr');
      const th = criar('th', '', p.nome);
      th.scope = 'row';
      linha.append(th);
      Calculo.COFRES.forEach((c) => {
        const td = criar('td');
        const botao = criar('button', 'cenario');
        botao.type = 'button';
        botao.dataset.placa = p.id;
        botao.dataset.cofre = c.id;
        botao.addEventListener('click', () => {
          estado.placa = p.id;
          estado.cofre = c.id;
          recomecar();
          mostrarFrase();
        });
        td.append(botao);
        linha.append(td);
      });
      $('cenarios').append(linha);
    });
  }

  function mostrarCenarios() {
    document.querySelectorAll('button.cenario').forEach((botao) => {
      const { placa, cofre } = botao.dataset;
      const escolhido = placa === estado.placa && cofre === estado.cofre;
      botao.setAttribute('aria-pressed', String(escolhido));
      if (!estado.analise) {
        botao.textContent = 'sem senha';
        botao.style.removeProperty('--celula');
        return;
      }
      const seg = tempoEm(estado.analise, placa, cofre);
      botao.textContent = Calculo.formatarTempo(seg);
      botao.style.setProperty('--celula', Calor.cor(Calculo.frieza(seg)));
    });
  }

  // --- Gerador ---------------------------------------------------------------

  function montarTamanhos() {
    Gerador.TAMANHOS.forEach((t) => {
      const rotulo = criar('label');
      const opcao = criar('input');
      opcao.type = 'radio';
      opcao.name = 'tamanho';
      opcao.value = t.id;
      opcao.checked = t.id === estado.tamanho;
      opcao.addEventListener('change', () => { estado.tamanho = t.id; sortearFrase(); });
      rotulo.append(opcao, criar('span', '', t.nome));
      $('tamanhos').append(rotulo);
    });
  }

  function sortearFrase() {
    estado.frase = Gerador.gerar(estado.tamanho);
    mostrarFrase();
  }

  function mostrarFrase() {
    const analise = Calculo.analisar(estado.frase);
    const em = (cofre) => {
      const tempo = Calculo.formatarTempo(tempoEm(analise, estado.placa, cofre));
      return tempo === 'na hora' ? tempo : `em ${tempo}`;
    };
    // Um <wbr> depois de cada hífen deixa a frase dobrar sem partir palavra.
    $('frase').replaceChildren(...estado.frase.split('-').flatMap((p, i, todas) => (i < todas.length - 1 ? [p + '-', criar('wbr')] : [p])));
    $('aviso').textContent = Gerador.TAMANHOS.find((t) => t.id === estado.tamanho).aviso;
    $('resistencia').textContent = `${Math.round(Gerador.bits(estado.tamanho))} bits. A ${placaAtual().nome} derruba ${em('md5')} num site desleixado e ${em('bcrypt')} num site caprichado.`;
    $('copiar').textContent = 'Copiar';
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(estado.frase);
      $('copiar').textContent = 'Copiada';
    } catch {
      const selecao = getSelection();
      selecao.selectAllChildren($('frase'));
      $('copiar').textContent = 'Selecionada, use Ctrl+C';
    }
  }

  // --- Início ----------------------------------------------------------------

  function testar(senha) {
    $('senha').value = senha;
    mudarSenha(senha);
  }

  $('senha').addEventListener('input', (e) => mudarSenha(e.target.value));
  $('formulario').addEventListener('submit', (e) => e.preventDefault());
  $('acelerar').addEventListener('click', () => comecar(estado.fase === 'acelerando' || estado.segundos < 4 ? 'batendo' : 'acelerando'));
  document.querySelectorAll('[data-exemplo]').forEach((b) => b.addEventListener('click', () => testar(b.dataset.exemplo)));
  $('sortear').addEventListener('click', sortearFrase);
  $('copiar').addEventListener('click', copiar);
  $('testar').addEventListener('click', () => {
    testar(estado.frase);
    $('bancada').scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  Letras.escrever($('titulo'), 'fadiga de senha');
  montarCenarios();
  montarTamanhos();
  sortearFrase();
  testar('flamengo2024');
})();

/*
 * Todas as listas de palavras do projeto, escritas à mão.
 *
 * `gerador` monta as passphrases: tudo em minúsculas e sem acento, para funcionar em
 * qualquer teclado. As outras listas servem para o simulador reconhecer senhas fracas.
 */
(function (raiz, fabrica) {
  if (typeof module !== 'undefined' && module.exports) module.exports = fabrica();
  else raiz.Palavras = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const lista = (texto) => texto.trim().split(/\s+/);

  const masculinos = lista(`
    pao-de-queijo brigadeiro pastel acaraje cuscuz miojo torresmo quindim beijinho pudim
    cafezinho caldo-de-cana guarana chimarrao acai cupuacu caju abacaxi maracuja abacate
    jilo quiabo chuchu inhame repolho pepino milho feijao arroz farelo
    panetone churros churrasco espetinho x-tudo misto-quente bauru cachorro-quente strogonoff escondidinho
    bolinho-de-chuva bolo-de-rolo pe-de-moleque doce-de-leite queijo-coalho requeijao sorvete picole geladinho pirulito
    tatu tamandua tucano boto jacare lobo-guara quero-quero urubu pombo papagaio
    bem-te-vi mico sagui caranguejo siri polvo camarao bagre tambaqui pirarucu
    jegue bode pangare vira-lata gato pato ganso peru galo pinguim
    calango sapo grilo besouro vagalume pernilongo carrapato caramujo unicornio dinossauro
    saci curupira lobisomem boitata fantasma vampiro zumbi robo alien ciborgue
    pedreiro padeiro taxista motoboy sindico porteiro carteiro pipoqueiro sanfoneiro goleiro
    juiz cunhado sogro primo vizinho estagiario gerente astronauta pirata ninja
    vaqueiro cangaceiro pescador palhaco magico detetive hacker poeta profeta duende
    liquidificador ventilador chuveiro fogao micro-ondas sofa guarda-chuva guarda-roupa controle-remoto carregador
    chinelo pijama bone oculos cobertor travesseiro cabide balde rodo pregador
    fusca opala chevette caminhao trator patinete triciclo foguete submarino disco-voador
    pandeiro berimbau cavaquinho violao triangulo tamborim agogo surdo teclado microfone
    boleto carne crediario holerite comprovante carimbo cartorio condominio elevador orelhao
    semaforo buraco poste muro portao telhado quintal boteco coreto chafariz
    pendrive disquete roteador algoritmo servidor satelite telescopio cometa asteroide planeta
    parafuso martelo alicate prego serrote capacete paraquedas estilingue piao bilboque
    gibi baralho domino cubo-magico tabuleiro videogame pebolim karaoke globo trofeu
  `);

  const femininos = lista(`
    coxinha tapioca pamonha feijoada moqueca farofa mandioca rapadura cocada pacoca
    empada esfiha pizza lasanha linguica picanha maionese vitamina limonada garapa
    jabuticaba goiaba manga banana melancia pitanga jaca graviola carambola acerola
    abobrinha berinjela beterraba cenoura batata mortadela panqueca polenta canjica curau
    goiabada marmita gelatina rabanada paleta bananada queijadinha maria-mole bala-de-coco pipoca
    capivara arara onca preguica anta cutia ema seriema sucuri jiboia
    jararaca perereca lagartixa tartaruga piranha arraia sardinha lagosta baleia foca
    galinha vaca cabra ovelha mula egua coruja andorinha garca gaivota
    formiga abelha barata aranha borboleta cigarra joaninha minhoca lesma muricoca
    sereia bruxa mula-sem-cabeca cuca iara mumia fada medusa assombracao quimera
    vovo sogra vizinha tia madrinha cunhada prima sindica diretora professora
    costureira benzedeira merendeira cartomante sambista cantora bailarina astronoma capita delegada
    geladeira panela-de-pressao frigideira batedeira cafeteira chaleira torradeira vassoura enxada peneira
    rede cadeira-de-praia bacia mangueira torneira lampada tomada extensao gaveta antena
    kombi brasilia bicicleta lambreta moto-serra carroca jangada canoa asa-delta nave-espacial
    sanfona cuica zabumba viola flauta gaita corneta bateria vuvuzela matraca
    fatura planilha senha-de-banco fila catraca ficha rifa carteirinha apostila prova-surpresa
    padaria farmacia loterica rodoviaria pracinha feira lavanderia oficina quitanda kitnet
    impressora calculadora webcam fita-cassete lan-house nuvem galaxia estrela lua-cheia gravidade
    peteca pipa bola-murcha figurinha boneca-de-pano gangorra bolinha-de-gude fantasia serpentina mascara
  `);

  const adjetivos = lista(`
    quantico fiscal mistico cosmico atomico radioativo galactico turbinado blindado criptografado
    invisivel transparente fluorescente holografico analogico digital biodegradavel inflavel dobravel portatil
    congelado derretido empanado gratinado apimentado defumado caramelizado requentado mofado vencido
    chorao mandao brigao comilao fujao resmungao dorminhoco preguicoso teimoso manhoso
    carente ciumento fofoqueiro linguarudo dramatico sentimental romantico apaixonado iludido abandonado
    aposentado desempregado autonomo terceirizado assalariado endividado parcelado tributado sonegado milionario
    clandestino foragido suspeito inocente culpado subornado infiltrado disfarcado sequestrado procurado
    furioso nervoso assustado apavorado traumatizado desconfiado paranoico zen tranquilo sossegado
    atrasado apressado pontual perdido desorientado sonolento insone hiperativo cansado exausto
    elegante cafona chique brega bregoso vintage retro futurista medieval jurassico
    pre-historico barroco gotico tropical polar desertico amazonico nordestino mineiro gaucho
    carioca paulistano baiano goiano capixaba interiorano urbano suburbano caipira praiano
    vegano carnivoro adocicado alergico hipnotizado enfeiticado amaldicoado abencoado possuido exorcizado
    voador rastejante saltitante dancante flutuante giratorio submerso subterraneo orbital supersonico
    silencioso barulhento desafinado melodioso cantarolante tagarela ventriloquo poliglota letrado filosofico
    intelectual cientifico matematico geometrico poetico cinematografico jornalistico burocratico diplomatico politico
    imperial presidencial real honorario militar olimpico olimpiano campeao invicto rebaixado
    gigante minusculo microscopico colossal gorducho magrelo comprido torto quadrado redondo
    peludo careca bigodudo barbudo cabeludo descabelado banguela narigudo orelhudo dentuco
    dourado prateado enferrujado encardido encerado listrado xadrez estampado colorido desbotado
    sabido esperto distraido esquecido confuso indeciso convencido exibido timido misterioso
    corajoso medroso heroico lendario mitologico profetico apocaliptico eterno passageiro provisorio
    descartavel reciclado remendado improvisado gambiarrento artesanal industrial importado pirata falsificado
    gourmet organico sintetico genetico mutante clonado hibrido eletrico magnetico hidraulico
    automatico manual sem-fio recarregavel desligado bugado travado atualizado desatualizado beta
    viral famoso anonimo cancelado polemico patrocinado premiado sorteado azarado sortudo
  `);

  const verbos = lista(`
    assombra sequestra abraca hipnotiza persegue processa demite contrata suborna denuncia
    fiscaliza multa cobra parcela financia aluga vende compra troca leiloa
    frita assa cozinha tempera mastiga engole devora cospe mergulha congela
    descongela esquenta empana recheia derrete esfria sopra cheira lambe morde
    beija namora paquera ignora bloqueia cancela elogia critica imita dubla
    ensina reprova aprova corrige traduz decora soletra rabisca desenha pinta
    esculpe fotografa filma edita publica compartilha curte comenta printa vaza
    hackeia criptografa formata reinicia atualiza instala desinstala programa depura simula
    carrega empurra puxa arrasta levanta derruba chuta arremessa rebate defende
    dribla marca desafia derrota vence enfrenta empata treina aposenta convoca
    convida expulsa recebe hospeda visita abandona resgata protege vigia espiona
    investiga interroga prende solta perdoa julga condena absolve elege destitui
    coroa batiza benze exorciza amaldicoa enfeitica ressuscita clona teletransporta desintegra
    lava enxuga passa dobra costura remenda pendura esconde encontra perde
    embrulha entrega devolve despacha rastreia extravia carimba assina rasga arquiva
    acorda nina embala assusta diverte irrita consola aconselha engana surpreende
    pilota estaciona guincha conserta desmonta parafusa martela serra lixa solda
  `);

  const lugares = lista(`
    no-boteco no-elevador no-telhado no-quintal no-cartorio no-metro no-aeroporto no-estacionamento no-condominio no-churrasco
    no-carnaval no-pantanal no-sertao no-cerrado no-litoral no-interior no-espaco no-limbo no-futuro no-passado
    no-escuro no-chuveiro no-sofa no-porao no-sotao no-circo no-zoologico no-museu no-teatro no-cinema
    no-estadio no-vestiario no-banco-de-reservas no-podio no-ringue no-tribunal no-senado no-palacio no-castelo no-farol
    no-posto-de-gasolina no-pedagio no-acostamento no-engarrafamento no-tunel no-viaduto no-ponto-de-onibus no-navio no-submarino no-bondinho
    no-karaoke no-baile-funk no-forro no-rodeio no-bingo no-casamento no-batizado no-amigo-secreto no-grupo-da-familia no-wi-fi
    na-padaria na-feira na-fila na-rodoviaria na-lotofacil na-farmacia na-lavanderia na-garagem na-laje na-varanda
    na-cozinha na-piscina na-praia na-ilha na-floresta na-caverna na-montanha na-cachoeira na-fazenda na-roca
    na-escola na-biblioteca na-prova na-reuniao na-firma na-delegacia na-prefeitura na-embaixada na-igreja na-quermesse
    na-festa-junina na-micareta na-roda-de-samba na-academia na-quadra na-final na-prorrogacao na-arquibancada na-lua na-estratosfera
    na-nuvem na-matrix na-deep-web na-live na-chamada-de-video na-novela na-propaganda na-radio na-televisao na-manchete
    na-segunda-feira na-madrugada na-hora-do-almoco na-vespera na-meia-noite na-sexta-feira-13 na-virada na-black-friday na-pascoa na-copa
  `);

  const EXCECOES_FEMININO = { zen: 'zen', campeao: 'campea' };

  /** "quantico" vira "quantica", "chorao" vira "chorona", "fiscal" continua "fiscal". */
  function feminino(adjetivo) {
    if (EXCECOES_FEMININO[adjetivo]) return EXCECOES_FEMININO[adjetivo];
    if (adjetivo === 'sem-fio') return adjetivo;
    if (adjetivo.endsWith('ao')) return adjetivo.slice(0, -2) + 'ona';
    if (adjetivo.endsWith('or')) return adjetivo + 'a';
    if (adjetivo.endsWith('o') && adjetivo !== 'retro') return adjetivo.slice(0, -1) + 'a';
    return adjetivo;
  }

  // Em ordem: as primeiras são as primeiras que qualquer atacante testa.
  const vazadas = lista(`
    123456 123456789 12345678 senha 12345 102030 password 123123 111111 qwerty
    1234 1234567 1234567890 senha123 000000 abc123 10203 123mudar mudar123 admin
    brasil 654321 1q2w3e4r iloveyou 123321 666666 qwerty123 password1 admin123 welcome
    monkey dragon letmein master 987654321 1q2w3e 112233 121212 555555 gvt12345
    teste teste123 teamo amor deusefiel jesus sucesso familia felicidade princesa
    100senha sucesso123 deus jesuscristo estrela vitoria futebol eusoulindo senhas acesso
    root user guest football baseball sunshine shadow superman batman pokemon
    minhasenha novasenha trocar123 bemvindo usuario mestre segredo meuamor saudade liberdade
  `);

  const times = lista(`
    flamengo corinthians palmeiras santos vasco gremio cruzeiro internacional botafogo fluminense
    atletico galo saopaulo spfc timao mengao mengo verdao tricolor bahia
    fortaleza ceara sport nautico santacruz goias vilanova coritiba athletico parana
    chapecoense avai figueirense criciuma juventude bragantino guarani pontepreta portuguesa cuiaba
    america remo paysandu abc barcelona realmadrid liverpool chelsea arsenal juventus
  `);

  const nomes = lista(`
    maria jose ana joao antonio francisco carlos paulo pedro lucas
    luiz marcos luis gabriel rafael daniel marcelo bruno eduardo felipe
    rodrigo manoel mateus matheus andre fernando fabio leonardo gustavo guilherme
    leandro tiago thiago anderson ricardo marcio jorge alexandre roberto edson
    diego vitor victor sergio claudio mario henrique igor hugo caio
    arthur davi enzo miguel bernardo heitor theo samuel vinicius otavio
    adriana juliana marcia fernanda patricia aline sandra camila amanda bruna
    jessica leticia julia luciana vanessa mariana gabriela vera vitoria larissa
    claudia beatriz luana rita sonia renata eliane josefa simone natalia
    cristiane carla debora rosangela jaqueline rosa daniela aparecida marlene terezinha
    raimunda andreia fabiana lucia raquel angela rafaela joana alice helena
    laura valentina sophia sofia isabela isabella manuela luiza livia bianca
    carol rafa gabi duda leo gui edu nando dani juju
    mika santana silva souza oliveira pereira lima costa ferreira rodrigues
    almeida nascimento alves carvalho araujo ribeiro barbosa rocha martins melo
  `);

  const comuns = lista(`
    casa carro cachorro gato pai mae filho filha irmao irma amigo amiga vida mundo tempo
    dia noite manha tarde hoje ontem amanha ano mes semana hora sol lua mar ceu terra
    fogo agua vento chuva flor arvore praia rio monte campo cidade rua ponte porta janela
    mesa cadeira cama livro papel caneta escola aula trabalho dinheiro banco conta cartao preco
    comida cafe leite pao queijo carne frango peixe arroz feijao batata tomate cebola banana
    laranja limao uva maca morango chocolate bolo doce sal acucar cerveja vinho pizza suco
    azul verde vermelho amarelo preto branco rosa roxo cinza laranjado dourado prata ouro
    bom boa mau grande pequeno novo velho lindo linda feio forte fraco rapido lento feliz
    triste alegre louco louca doido doida gostoso gostosa querido querida bonito bonita
    eu voce meu minha nosso nossa ele ela nos todos nada tudo sempre nunca mais menos
    amo adoro quero gosto odeio sou tenho vou vem vai fica
    computador celular internet email site jogo jogos game gamer play player console mouse teclado
    windows google facebook instagram whatsapp youtube netflix tiktok twitter discord minecraft roblox fortnite freefire
    bitcoin cripto crypto ethereum wallet carteira token blockchain web3 metamask solana
    musica samba rock funk pagode sertanejo violao guitarra bateria danca festa carnaval natal pascoa
    futebol bola gol time copa campeao rei rainha principe princesa heroi guerreiro anjo demonio
    leao tigre lobo aguia urso cavalo coelho borboleta tubarao dragao cobra aranha macaco pantera
    brasileiro brasileira carioca paulista mineiro baiano gaucho nordeste sertao rio paulo minas gerais
    janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro
    segunda terca quarta quinta sexta sabado domingo primavera verao outono inverno
    segredo secreta privado chave cadeado cofre seguro seguranca codigo pin login conta entrar abrir
    paz fe esperanca gratidao vencer lutar conquista sonho sonhos magia luz sombra estrela planeta
    correto errado cavalo bateria grampo quantico hacker matrix neo ninja samurai pirata zumbi
    love baby angel happy lucky star king queen prince princess summer winter money secret hello world
    test demo default system server office company manager house dog cat horse correct battery staple
  `);

  return {
    gerador: { masculinos, femininos, adjetivos, verbos, lugares },
    feminino, vazadas, times, nomes, comuns
  };
});

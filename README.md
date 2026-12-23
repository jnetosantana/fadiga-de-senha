# Fadiga de Senha

Invente uma senha e veja uma RTX martelar até ela desmontar. Depois sorteie uma passphrase brasileira que aguenta o tranco.

**[Abrir o simulador](https://jnetosantana.github.io/fadiga-de-senha/)** (funciona no celular)

![A senha pao-de-queijo-quantico-42 desmonta na hora; uma frase de dez partes resiste por milhares de anos](imagens/demonstracao.gif)

`pao-de-queijo-quantico-42` parece ótima, mas cai na hora num site que guarda mal as senhas. O simulador mostra por quê.

> Use só senhas inventadas. Senha de verdade não se digita em site nenhum, nem neste.

## O que ele faz

- **Ataque em tempo real.** O contador de palpites anda na velocidade medida da placa. Dá para acelerar o tempo e ver em que ano a senha cai, ou se o Sol apaga antes.
- **Onde ela racha.** Corta a senha em pedaços (time, ano, nome, sequência, letra trocada) e mostra quanto cada um segura.
- **Três placas, três tipos de site.** A mesma senha contra RTX 3060, 4090 e 5090, guardada em MD5, SHA-256 ou bcrypt.
- **Passphrases em português.** Com concordância de gênero: `coxinha-voadora`, `boleto-mistico`.

| Tamanho | Exemplo | Força | RTX 4090 contra MD5 | RTX 4090 contra bcrypt |
|---|---|---|---|---|
| Petisco | `pao-de-queijo-quantico-42` | 23 bits | na hora | 16 minutos |
| Prato feito | `capivara-barulhenta-denuncia-opala-automatico-16` | 47 bits | 10 minutos | 559 anos |
| Rodízio | `capivara-fiscal-sequestra-boleto-mistico-na-padaria-hipnotiza-coxinha-voadora-42` | 78 bits | 44 mil anos | 1,2 trilhão de anos |

Os exemplos desta tabela são públicos, então não use nenhum deles. Sorteie o seu.

## Como rodar

Use o [link acima](https://jnetosantana.github.io/fadiga-de-senha/) ou baixe o projeto e abra o `index.html` no navegador. Não tem instalação, dependência nem servidor.

Para rodar os testes (Node.js 20 ou mais novo):

```
node --test
```

## Como a conta é feita

1. A senha é cortada em trechos reconhecíveis, e cada trecho vale um número de tentativas. O corte escolhido é sempre o mais barato para o atacante.
2. O total é dividido pela velocidade da placa e depois por dois, porque em média o atacante acerta na metade do caminho.
3. A força das passphrases vem só do sorteio. A conta supõe que o atacante tem este código e as listas de palavras.

| Placa | MD5 | SHA-256 | bcrypt, custo 5 |
|---|---|---|---|
| RTX 3060 | 25,0 bilhões/s | 3,4 bilhões/s | 35,1 mil/s |
| RTX 4090 | 164,1 bilhões/s | 22,0 bilhões/s | 184,0 mil/s |
| RTX 5090 | 220,6 bilhões/s | 28,4 bilhões/s | 304,8 mil/s |

O simulador usa bcrypt de custo 10, que faz 32 vezes mais trabalho que o custo 5 medido, então divide essa velocidade por 32.

Medições do hashcat publicadas por outras pessoas: [RTX 3060](https://hashcat.net/forum/thread-9971.html), [RTX 4090](https://gist.github.com/Chick3nman/32e662a5bb63bc4f51b847bb422222fd) e [RTX 5090](https://gist.github.com/Chick3nman/09bac0775e6393468c2925c1e1363d5c).

## Limites

- É uma estimativa. Um atacante real tem listas com bilhões de senhas vazadas, e o simulador só conhece as listas pequenas em `js/palavras.js`.
- Senha que já vazou cai na hora, por maior que seja.
- A conta vale para quem roubou o banco de dados do site. Tentar senha na tela de login é muito mais lento.
- A conta de luz usa R$ 1 por kWh e só o consumo máximo da placa, para dar uma noção.

## Privacidade

Nada é salvo nem enviado. A página traz uma política de segurança (CSP) que manda o navegador bloquear conexões e qualquer arquivo de fora. O sorteio usa `crypto.getRandomValues`, o gerador criptográfico do navegador.

## Por dentro

HTML, CSS e JavaScript puros. Até as letras de pontinhos são desenhadas em código.

| Arquivo | Papel |
|---|---|
| `js/palavras.js` | Listas de palavras e concordância |
| `js/calculo.js` | Força da senha, tempo e conta de luz |
| `js/gerador.js` | Sorteio das passphrases |
| `js/letras.js` | Fonte de pontos 5×7 |
| `js/calor.js` | Cores de câmera térmica |
| `js/bancada.js` | A senha que treme e desmonta |
| `js/app.js` | Liga tudo na tela |

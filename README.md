# DiretorIA

**Você dirige. O Claude faz o vídeo.**

Um pacote de skills pro [Claude Code](https://claude.com/product/claude-code) que transforma um pedido em português num vídeo animado pronto pra postar. Sem editor de vídeo, sem template e
sem saber programar: você conversa, assiste e diz o que mudar.

| **Prova ao vivo, o estilo principal** | **Feito por IA** |
|:---:|:---:|
| ![Uma bola laranja que enche e esvazia, e vira botão, balão, sol e a cabeça de uma pessoa](imagens/respira.gif) | ![Uma bola vermelha que é agulha de edição, luz de câmera, cursor, ponto final e o pingo do i da marca](imagens/feito-por-ia.gif) |
| Quase tudo. A tela faz com você o que a frase está dizendo | Agência, tecnologia, curso, marca que quer parecer mais cara |
| **Desenho que vira cômodo** | **Fala em cena** |
| ![Três monstros de giz que viram um casaco, uma poltrona e um violão quando a luz acende](imagens/comodo-psicologia.gif) | ![Um círculo que vira relógio, máquina de lavar, botão, sol e a última letra da marca](imagens/fala-em-cena.gif) |
| Psicologia, terapia, saúde, ideia abstrata | Negócio, serviço, loja |
| **Mini documentário, antigo** | **Mini documentário, anos 60** |
| ![A Mona Lisa some da parede, o Louvre de 1911 e a foto do homem que levou o quadro](imagens/roubo-da-mona-lisa.gif) | ![Um pôr do sol que vira uma explosão no espaço, um mapa do Pacífico e um foguete](imagens/bomba-no-espaco.gif) |
| História real, curiosidade, história de marca | Ciência, espaço, guerra fria, "você sabia" |
| **Cartaz que fala** | **Lançamento de app** |
| ![Letras gigantes que esticam, uma escrita à mão e um código que se desmonta](imagens/cartaz-que-fala.gif) | ![Uma conta de bar que se divide em quatro dentro de um aplicativo](imagens/lancamento-de-app.gif) |
| Ideia, opinião, portfólio, evento | App, site, sistema, curso |
| **Desenho que vira cômodo, sem narração** | **Objetos em 3D, opcional** |
| ![Um fio embolado que se estica e desenha uma sala inteira](imagens/vao-interiores.gif) | ![Um celular que vira moeda, papel, arame, dado e palavra](imagens/objetos-3d.gif) |
| Arquitetura, decoração, reforma, imóvel | Quando o objeto precisa girar. Demora mais, e ele pergunta antes |

Os dez foram feitos inteiros com este pacote. Dois falam do próprio DiretorIA, dois contam histórias reais, com a fonte de cada fato, quatro são de marcas inventadas, um ensina a respirar e um é mostruário de 3D. O código de cada um está em [`exemplos/`](exemplos): depois de baixar, abra o
`index.html` da pasta e o vídeo toca com som.

**Sete são narrados**, com vozes da ElevenLabs. "Lançamento de app", "Objetos em 3D" e "Desenho que vira cômodo, sem narração" foram pensados pra funcionar só com texto e música. No seu vídeo você escolhe: voz gerada, a sua gravada no
celular, ou nenhuma. O Claude pergunta antes de começar, e pergunta também se você quer **ver o plano** (duas ideias, o estilo e o texto) ou deixar tudo com ele.

## Começar

1. Instale o [aplicativo do Claude](https://claude.com/download) (assinatura paga) e o [Node.js](https://nodejs.org), versão LTS
2. Aqui em cima, clique em **Code**, **Download ZIP** e descompacte
3. No aplicativo, aba **Code**, abra a pasta e escreva: **"prepara o kit pra mim"**
4. Depois: **"/diretor quero um vídeo de 15 segundos pra minha cafeteria"**

Nunca fez nada parecido? Os guias levam pela mão:

| | Guia | Tempo |
|---|---|---|
| 1 | [Instalar](guias/1-instalar.md) | 15 min |
| 2 | [Seu primeiro vídeo](guias/2-primeiro-video.md) | 40 min |
| 3 | [Voz com a ElevenLabs](guias/3-voz-elevenlabs.md), explicada pra quem nunca ouviu falar | 10 min, opcional |
| 4 | [Música e efeitos](guias/4-musica-e-efeitos.md) | |
| 5 | [Pedir bem](guias/5-pedir-bem.md) | |
| 6 | [Publicar](guias/6-publicar.md) | |
| 7 | [Estudo: como se faz um mini documentário](guias/7-mini-documentario.md), cena a cena | 15 min de leitura |
| ? | [Problemas comuns](guias/problemas.md) | |

## As skills

Skill é um manual que o Claude lê na hora certa. Você chama com a barra, ou só pede e ele escolhe.

| Skill | Faz |
|---|---|
| `/diretor` | Conversa com você, escolhe o estilo e escreve o texto. **Comece por aqui** |
| `/motion` | Anima, sonoriza e grava |
| `/lancamento` | Transforma a tela do seu app ou site num vídeo de lançamento |
| `/voz` | Voz da ElevenLabs, a sua voz gravada, ou nenhuma |

## Como funciona

```mermaid
flowchart LR
  A["Você pede"] --> B["Texto aprovado"]
  B --> C["Voz: o instante<br/>de cada palavra"]
  C --> D["Animação<br/>em código"]
  D --> E["Música<br/>e efeitos"]
  E --> G["Teste: erro<br/>e tela parada"]
  G --> F["MP4, versão sem<br/>música e capa"]
  F -. "aos 4 segundos,<br/>muda isso" .-> D
```

O vídeo é uma página da internet que sabe desenhar qualquer instante. O kit tira uma foto de cada quadro, 30 por segundo, e monta o arquivo. Como tudo sai do tempo da fala, trocar uma frase
reposiciona o vídeo inteiro.

## Quanto custa

| | |
|---|---|
| Este pacote | grátis |
| Claude | assinatura paga, [ver planos](https://claude.com/pricing) |
| ElevenLabs | opcional. O plano grátis é **só pra teste**; uso comercial pede plano pago ([detalhes](guias/3-voz-elevenlabs.md)) |
| Fotos e pinturas antigas | grátis: o kit procura só em acervo de uso livre |
| Música, fontes e efeitos do kit | grátis, inclusive em uso comercial, menos os 17 sons de clique e câmera, que não têm licença escrita ([créditos](CREDITOS.md)) |

## O que ele não faz

- Não edita filmagem sozinho nem substitui um editor em vídeo longo
- Não faz filme em 3D. Faz objetos: celular, moeda, dado, papel, palavra. É opcional, demora mais, e ele confirma com você antes
- Não ouve o resultado: quem aprova o som é você
- Não acerta sempre de primeira. O segundo e o terceiro pedido são parte do processo

## Pra quem programa

`npm install`, `npm run preparar`, `node .claude/skills/motion/kit/novo.mjs meu-video --de=respira`. Requer Node 20.12 ou mais novo. Cada arquivo de
[`kit/`](.claude/skills/motion/kit) começa explicando como usar. O vídeo é uma função pura do tempo (`irPara(t)`), fotografada com Playwright e montada com ffmpeg.

## Licença

Código e textos: [MIT](LICENSE). Fontes, sons, imagens e a narração dos exemplos têm condições próprias: [CREDITOS.md](CREDITOS.md). O vídeo que você fizer é seu.

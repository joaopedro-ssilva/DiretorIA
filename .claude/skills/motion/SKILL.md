---
name: motion
description: Anima e grava vídeo em código (Reels, TikTok, Story, Shorts em 1080x1920, ou feed em 1080x1350) com o kit do DiretorIA. Faz texto que se mexe junto da fala, objeto que vira outro objeto, letra gigante que estica, escrita à mão, música própria e efeitos sonoros, confere em quadros parados e entrega MP4, capa e versão sem música. Use quando já existe um texto ou uma ideia clara e pedirem "motion", "animação", "reels", "vídeo pro Instagram", "vinheta", "faz a animação", "muda essa cena", "renderiza", ou /motion. Se a pessoa ainda não sabe o que quer, comece por /diretor. Tela de app ou site é o /lancamento.
---

# Motion

Um vídeo é uma página HTML com uma função: dado o segundo `t`, desenhe aquele quadro. O kit fotografa quadro por quadro e monta o MP4. Por isso tudo é exato,
dá pra mudar uma palavra e gravar de novo, e não existe "exportou diferente".

`KIT=.claude/skills/motion/kit`

## Passo a passo

0. **Voz e plano perguntados?** Todo vídeo novo começa pelas seções 0 e 0b de `/diretor` (com ou sem voz; ver o plano antes ou deixar com você), mesmo quando a pessoa já chega com o texto
1. **Texto aprovado** (`/diretor`) e pasta criada: `node $KIT/novo.mjs <nome> --de=<exemplo>`. Sem motivo pra outro, parta de `respira`, o estilo principal. Preencha `ficha.md`
2. **Tempo das palavras:** escreva `roteiro.txt`, rode `node $KIT/voz.mjs muda <pasta>` (`/voz` pros outros modos)
3. **Plano de cenas em `ficha.md`:** uma linha por frase com *o que se vê*, *o que se mexe o tempo todo* e *como vira a próxima*. Linha com um desses vazio é onde o vídeo vai parecer parado: troque o objeto antes de animar
4. **`tempos.js`:** cada cena começa a partir de uma palavra (`pal(frase, palavra)`), nunca de um número digitado. Trocou a voz, tudo se reposiciona
5. **`cenas.js`:** uma função por cena. Troque cores, objetos e textos do exemplo: ele é ponto de partida, não modelo pra repintar
6. **Olhe parado:** `node $KIT/render.mjs <pasta> --quadros=0,0.5,1,...` e abra `quadros/folha.png`. Um quadro a cada meio segundo, e a cada 0,1 s em volta das
   passagens. Conserte antes de gravar. Mostre a folha pra pessoa
7. **Som:** `node $KIT/trilha.mjs <pasta> --clima=calma`, ajuste a lista de efeitos em `audio.mjs` e rode `node <pasta>/audio.mjs`
8. **Teste:** `node $KIT/testar.mjs <pasta>` passa por todos os instantes, acusa erro e **mede o movimento**: diz em que segundo a tela parou, onde a cena se repete e onde houve corte seco. Reprovou, conserte
   a cena e rode de novo. Não mostre à pessoa um vídeo reprovado
9. **Prévia:** a pessoa abre o `index.html` com dois cliques: toca com som e a barra mostra o segundo. Diga a sua opinião honesta e faça duas ou três perguntas da seção 5 de `/diretor`. Espere o "gostei"
10. **Final:** `node $KIT/render.mjs <pasta> --rastro=4` (desfoque de movimento de verdade) e `--capa=<segundo>`. Avise o tempo: perto de 6 a 15 minutos pra 15 segundos, conforme
    o computador
    Caiu no meio? Rode o mesmo comando: ele aproveita o que já gravou (`--do-zero` recomeça).
    A gravação passa do limite de um comando comum: rode em segundo plano, espere terminar e **só diga que está pronto depois de abrir o arquivo** e olhar a folha dele
    (`node $KIT/folha.mjs <pasta>/pronto/<nome>.mp4`)
11. **Entregue** (`referencia/checklist.md`) e anote a rodada em `ficha.md`

## Os estilos

| Estilo | Leia | Exemplo |
|---|---|---|
| **Prova ao vivo, o principal:** a tela causa em quem assiste o que a frase diz | `referencia/prova-ao-vivo.md` | `exemplos/respira` |
| Fala em cena: cada frase vira um objeto e um vira o outro | `referencia/fala-em-cena.md` | `exemplos/fala-em-cena` |
| A mesma, em versão estúdio: fundo escuro, luz, volume e letra fina com pesada | `referencia/luz-e-volume.md` | `exemplos/feito-por-ia` |
| Desenho que vira cômodo: uma linha muda de forma e a luz mostra a cor | `referencia/desenho-vira-comodo.md` | `exemplos/comodo-psicologia`, `exemplos/vao-interiores` |
| Mini documentário: foto antiga recortada em camadas, câmera que esconde o corte | `referencia/mini-documentario.md` | `exemplos/roubo-da-mona-lisa`, `exemplos/bomba-no-espaco` |
| Cartaz que fala: letra elástica, escrita à mão, texto que desmonta | `referencia/cartaz-que-fala.md` | `exemplos/cartaz-que-fala` |
| Aula com personagem: critica o erro cometendo o erro, com humor | `referencia/aula-com-personagem.md` | sem exemplo pronto |
| Lançamento: a tela do produto se transforma | skill `/lancamento` | `exemplos/lancamento-de-app` |

Sempre: `referencia/roteiro.md` (texto e gancho), `referencia/movimento.md` (curvas, tempo, tipografia), `referencia/som.md`.

## O kit

| Arquivo | O que faz |
|---|---|
| `preparar.mjs` | Confere e instala o que falta |
| `novo.mjs` | Pasta de vídeo nova |
| `voz.mjs` | Narração e tempo de cada palavra (`fala.js`) |
| `trilha.mjs` / `som.mjs` | Música própria em três climas / sintetizador por baixo dela |
| `trilha-documentario.mjs` | Música de história real, `misterio` ou `espaco`, que cresce e some junto com o texto. Chamada de dentro do `audio.mjs` |
| `foto.mjs` | Procura foto e pintura de uso livre, baixa anotando o crédito, recorta o fundo e dá cor de época |
| `mesa.mjs` | Junta voz, música e efeitos no volume certo |
| `batida.mjs` | Descobre o andamento de uma música |
| `folha.mjs` | Transforma um vídeo de referência em folhas de quadros |
| `testar.mjs`, `render.mjs` | Procura erro e tela parada; fotografa e monta o vídeo, e retoma se cair |
| `movimento.mjs` | A régua do movimento. Serve também pra um MP4: `node $KIT/movimento.mjs <video.mp4>` mede uma referência ou um vídeo antigo |
| `margens.mjs` | Acusa texto fora da margem, em vídeo feito com `camadas.js` |
| `sons/CATALOGO.md` | 68 efeitos: 51 de domínio público e 17 de um pack sem licença escrita (`cliques-e-cameras`). Anúncio pago ou cliente: preferir os 51, ou avisar a pessoa |
| `lib/palco.js` | Tela, grão, fontes e o tocador do `index.html` |
| `lib/cena.js` | `CENA`: curvas, `bloco` e `frase` (texto animado), `passo` (valor por trechos), `tinta`, `risco`, `camera`, `viva` |
| `lib/luz.js` | `LUZ`: fundo de estúdio, bola polida, sombra, refletor, metal, painel e camada que inclina. Volume sem 3D |
| `lib/desenho.js` | `DESENHO`: linha de giz que vira outra coisa, sala em perspectiva, luz que revela a cor |
| `lib/camadas.js` | `CAMADAS`: fotos em profundidades diferentes, câmera, sombra, desfoque e corte escondido. Letras em `lib/fontes-documentario.css` |
| `lib/elastica.js`, `lib/cartaz.js` | Letra que preenche qualquer caixa; cartaz que cresce na palavra dita e tem olhos |
| `lib/canetao.js` | Escrita à mão que se escreve e treme |
| `lib/desmonta.js` | Parede de texto que cai e vira frase |
| `lib/objetos3d.js` | **Opcional, só depois de perguntar.** `P3D`: celular, moeda, dado, papel que dobra, arame que entorta, palavra em volume. Usa `lib/three.js` e `lib/contornos.js` |

O começo de cada arquivo explica como usar.

## Regras do código

- **Função pura do tempo:** nada de `setTimeout`, animação de CSS, `Math.random()` ou valor acumulado. Pra "sorteio", `CENA.acaso(i)`, que dá sempre o mesmo
- Toda cena pinta o fundo inteiro. Todo elemento de página (DOM) é escondido quando não é a vez dele: `CANETAO` e `CENA.bloco` já somem sozinhos
- Letra elástica e grade: use `PALCO.t30(t)`, senão o rastro borra o desenho
- Texto do vídeo só com fonte que está no kit ou na pasta do vídeo. Fonte do sistema muda de computador pra computador
- Imagem da pessoa: copie pra pasta do vídeo (em `arte/`) e carregue em `prepara: async () => {...}` de `PALCO.monta`, com `await img.decode()`
- Outro formato: `<div id="palco" data-tamanho="1080x1350">` e `--tamanho=1080x1350` no render. Reposicione os textos: não é só cortar

## 3D

Opcional, e **só depois de perguntar e dizer o tempo** (palavras prontas no começo de `referencia/cena-3d.md`). Ofereça primeiro a versão em animação normal: `lib/luz.js` faz bola polida, metal, sombra e
refletor sem 3D. Vale quando o objeto gira e mostra outro lado, ou quando o material **é** o assunto; como fundo de frase, pesa e não ajuda. Exemplo: `exemplos/objetos-3d`.

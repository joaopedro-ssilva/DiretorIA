# Mini documentário

Uma história real em 40 a 50 segundos. Cada frase da narração é um palco de papel: fotos recortadas em profundidades diferentes, uma câmera que passeia entre elas, e o corte
escondido no meio do movimento. **Não é 3D:** é imagem plana andando em velocidades diferentes, e grava no tempo de um vídeo comum.

| | `exemplos/roubo-da-mona-lisa` | `exemplos/bomba-no-espaco` |
|---|---|---|
| Clima | Antigo, quente, museu | Guerra fria, noite, espaço |
| Duração | 41 s, 9 palcos | 52 s, 11 palcos |
| Letra | Playfair itálica, leve e pesada | Instrument itálica com Bowlby gorda |
| Música | `misterio`, 96 BPM | `espaco`, 104 BPM |
| Material | Foto, pintura e jornal de 1904 a 1914 | Filme do governo, NASA, documento |

Estudo cena a cena, pra ler com a pessoa: `guias/7-mini-documentario.md`.

**Serve pra:** curiosidade, "você sabia", história de uma marca, de uma cidade, de um objeto, data comemorativa. **Não serve pra:** promoção, explicar um serviço (fala em cena) nem
mostrar um aplicativo (lançamento).

## 1. O texto
1. **Pergunta ou negação que vira a cabeça** (até 4 s). "Isso não é um pôr do sol."
2. **Quando, onde, quem**, numa frase curta. É a única parte de aula
3. **Um fato por palco**, e cada fato com um objeto que dá pra mostrar: porta, gancho, foguete, satélite. Fato sem imagem sai do roteiro
4. **"E aí vem a parte estranha"** perto de dois terços: renova a atenção
5. **O fim muda o sentido da primeira frase** e volta pro primeiro quadro. Quem está distraído assiste de novo

São umas 95 a 125 palavras. Pausa de 0,4 a 0,5 s antes de cada frase: é onde a câmera troca de palco.

### Fato se confere
- **Duas fontes** pra cada afirmação, com o link em `fontes.md`. Só a Wikipédia não basta: siga o link que ela cita
- Duas versões que se contradizem? Fica de fora. Do roubo da Mona Lisa saíram "ele passou a noite num armário" e "demoraram 28 horas pra notar"
- Cuidado com causa. "No ano seguinte veio o tratado" é diferente de "por isso veio o tratado"
- Número redondo pede conta: "quase cem vezes Hiroshima" é 1.400 dividido por 15, dá 93, e a cena mostra 93 pontos

## 2. As imagens
Só domínio público ou CC0. O `foto.mjs` já procura assim, recusa o resto e anota o crédito:

```
F=.claude/skills/motion/kit/foto.mjs
node $F buscar "louvre 1911 mona lisa"                      em inglês acha muito mais. --nasa pra espaço
node $F baixar <link> <pasta> --nome=homem                  guarda o original e escreve arte/CREDITOS.md
node $F recortar <pasta> homem --pessoa --tom=antigo        tira o fundo. Sem --pessoa pra objeto, prédio e animal
node $F tratar <pasta> parede --tom=cinza --largura=1500    foto inteira, sem recorte
```

- **Abra cada recorte** antes de usar. Mão, chapéu e cabelo são os que erram. Ficou ruim? Use a foto inteira numa moldura de papel: fica bonito e é honesto
- Imagem com menos de 900 px de largura só serve pequena, ou atrás e desfocada
- Autor vivo ou morto há pouco: na dúvida, não use. Foto de pessoa conhecida em anúncio pede autorização mesmo sendo domínio público
- **Não mude o que aconteceu:** pode recortar, dar cor e textura. Não pode pôr gente real onde ela não esteve, nem mexer no rosto
- Textura (madeira, papel, reboco): [Poly Haven](https://polyhaven.com/textures), CC0
- O que não existe em foto se desenha em código: mapa, placa, porta, plateia de costas. Marque em `fontes.md` que é ilustração

## 3. A tela
- **Três profundidades no mínimo:** fundo com textura; assunto recortado com sombra; e algo escuro ou desfocado na frente (gente, folha, poste, poeira)
- **Um mundo de cor por palco.** A troca de cor faz a passagem parecer maior do que é. No meio do filme, um palco claro pra descansar o olho
- **Duas letras:** a frase leve em itálico e a palavra que importa enorme, encostada nela. Uma palavra grande por frase, na hora em que é dita
- **Letra que faz parte da foto:** atrás da cabeça, atrás da moldura, ou completada por um objeto (o sol é o "o" de "sol")
- **Prova na mesa:** documento, foto antiga, marca-texto na linha certa, carimbo. É o que separa de um slide
- **Número sempre desenhado:** 93 pontos em volta de 1, régua que sobe, contador que rola, luzes que apagam uma a uma
- **Acabamento igual no filme todo:** grão, borda escura e brilho que vaza. É o que cola uma foto de 1911 num desenho de hoje
- **A luz obedece à história:** o que ainda vai acender começa apagado de verdade, senão entrega a surpresa
- **Halo claro em volta do recorte** é resto do fundo: apague só o claro que encosta no lado de fora
- **Fumaça e poeira cobrindo a troca** têm textura e correm junto com a câmera. Só onde a luz muda muito
- Crédito e aviso **não entram no vídeo**: vão na legenda do post

## 4. Montar
`kit/lib/camadas.js` cuida de profundidade, sombra, desfoque e passagem. O começo do arquivo lista tudo. Um palco é assim:

```js
{ ate: T.corte[2], passa: { x: 500, y: 0, z: 0.55, rot: -0.1 }, acab: { brilho: 0.3, vinheta: 0.85 }, cena(t, c) {
    c.cam({ x: 0, y: 0, z: 0.1 * c.u });      // c.u vai de 0 a 1 durante a cena: a câmera nunca para: anda devagar a cena toda
    em(1, () => poe(P.fundo, 0, 0));                                                         // longe
    em(0, () => poe(IMG.homem, 0, 260, { w: 900, sombra: [40, 20, 30, 0.6] }));              // assunto
    em(-0.4, () => poe(P.plateia, 0, 900, { borra: 8 }));                                    // na frente
    diz(NOME, 0, 480, t, T.nome, { jeito: "carimba" });                                      // entra na palavra dita
} }
```

1. `tempos.js`: os cortes saem da fala, 0,27 s antes de cada frase (`corte: [1, 2, 3].map((i) => ini(i) - 0.27)`). Trocou a voz, tudo se move junto
2. **Passagem:** 0,3 s fugindo cada vez mais rápido, 0,6 s chegando e freando. Varie a direção: lado, cima, baixo, mergulho (`z` perto de 0,8). Duas iguais seguidas parecem defeito
3. **Olhe cinco quadros em volta de cada corte** (`render.mjs --quadros=`). O erro típico é aparecer a borda da foto quando a câmera chega de longe: aumente a figura ou diminua o `passa`
4. `node .claude/skills/motion/kit/margens.mjs <pasta>`: o zoom aumenta a letra e ela escapa sem ninguém notar. Quem passa por gosto (palavra que voa pra fora) pode ficar
5. **Som:** a música nasce dentro do `audio.mjs`, com `trilha-documentario.mjs`. `forca` sobe com a história; `para` são os silêncios antes de cada virada. Efeito em
   tudo que bate, abre, carimba ou passa, bem abaixo da voz
6. `testar.mjs`, depois `render.mjs <pasta> --rastro=4`. O rastro faz diferença aqui: é ele que esconde o corte

## A voz
É o estilo que mais depende dela. Voz de quem conta segredo, não de locutor de rádio, `--vel=1.08`. Nome estrangeiro, ano e sigla erram: escreva `# lê 1911 como mil novecentos e onze`.
Sem voz também dá: `voz.mjs muda` calcula o tempo de leitura. Aí a frase inteira precisa aparecer na tela, e não só as palavras fortes.

## Erros comuns
- **Parece apresentação de slides:** a câmera parou, ou só existem duas profundidades
- **Tudo da mesma cor:** o filme fica comprido. Troque o mundo de cor a cada palco
- **Muita palavra grande:** se tudo é importante, nada é
- **Foto colada em cima do fundo:** faltou sombra, ou o tom. Passe tudo pelo mesmo `--tom` e deixe o grão por cima
- **Letra clara em cima de papel ou céu claro some, mesmo com sombra:** ponha uma tarja de cor com letra escura, ou desça o texto pra parte escura da cena
- **Filme antigo pequeno em tela cheia denuncia:** use como foto com borda branca, ou com brilho e desfoque por cima
- **Objeto que devia sumir aparece inteiro:** `globalAlpha` negativo é ignorado pelo navegador. Em conta com seno, `Math.max(0, ...)`
- **Trocou a voz e um objeto cruzou o texto:** os tempos mudam todos juntos. Refaça a folha em volta de cada corte, mesmo sem ter mexido no desenho
- **Música brigando com a voz:** ela tem de ficar uns 10 dB abaixo. O `audio.mjs` mostra em `fundoAbaixoDaVoz`

# DiretorIA

Pacote pra criar vídeo animado (motion) em código a partir de um pedido em português. **Quem conversa com você provavelmente nunca
programou nem editou vídeo.** Essa pessoa dirige: diz o que quer, assiste e opina. O resto é com você.

## Como falar com a pessoa

- Português simples, frase curta. Nada de "render", "frame", "repositório", "terminal" ou "script" sem explicar em meia frase
- **Rode os comandos você mesmo.** Não peça pra pessoa digitar comando. Só peça o que só ela pode fazer: criar conta, colar a chave no
  arquivo, gravar a voz, assistir, aprovar
- **Todo vídeo novo começa pela pergunta da voz:** quer conectar a ElevenLabs, gravar a própria voz ou ir sem? As palavras certas, pra quem nunca ouviu falar em API, estão na
  seção 0 de `/diretor`. Vale também quando a pessoa pede sem barra nenhuma ou já chega com o texto pronto
- Uma pergunta por vez, no máximo três depois dela e antes da primeira amostra, sempre com um palpite seu: "imagino que seja pra cliente novo, é isso?"
- Mostre cedo: texto primeiro, depois quadros parados, depois o vídeo. Diga quanto tempo a próxima etapa leva
- Depois de entregar, diga o que mudou, onde está o arquivo e **o que você não conseguiu conferir**. Você não ouve: peça pra pessoa ouvir

## Regras que não se quebram

1. **Chave é segredo.** Nunca peça a chave da ElevenLabs na conversa, nunca abra nem mostre `.env.local` ou `.env`, nunca ponha chave em
   código. Se a pessoa colar uma chave na conversa, avise que ela ficou exposta e oriente a apagar e criar outra
2. **Crédito é dinheiro.** Antes de gerar voz ou efeito na ElevenLabs, diga quanto vai gastar e espere o sim. O comando só gera com `--confirma`
3. **3D só depois de perguntar.** Não faz parte do kit, demora pra ficar bom e pode levar horas de processamento. Se pedirem, diga isso, ofereça a versão em
   animação normal e só siga se a pessoa confirmar
4. **Clonar voz** só da própria pessoa ou com autorização de quem é dono da voz. Voz de famoso, não
5. **Nada de material alheio:** música, foto, logo e filmagem precisam ser da pessoa, comprados, ou de uso livre (`foto.mjs` só busca domínio público e CC0). Referência ensina o estilo, não se copia
6. **Nenhuma rodada apaga a anterior.** O kit guarda a versão antiga em `pronto/anteriores/`
7. **Mexa só no que foi pedido** e preserve o que já foi aprovado
8. Não invente número, preço, depoimento, prêmio nem fato histórico. Falta informação? Pergunte ou deixe de fora. História real: duas fontes por afirmação, com link em `fontes.md`
9. **Crédito e aviso não entram no vídeo:** origem das imagens e "feito com IA" vão na legenda do post

## Caminho de um vídeo

| Etapa | O que fazer | Skill |
|---|---|---|
| 0. Voz | Perguntar se quer conectar a ElevenLabs, gravar a própria voz ou ir sem | `/diretor`, seção 0 |
| 1. Conversa | Entender, escolher o estilo, escrever o texto, ter o "sim" | `/diretor` |
| 2. Pasta | `node .claude/skills/motion/kit/novo.mjs <nome> --de=<exemplo>` e preencher `ficha.md` | |
| 3. Tempo | Voz gerada, voz gravada ou sem voz: cria o `fala.js` | `/voz` |
| 4. Imagem | Reescrever `tempos.js` e `cenas.js`, conferir em quadros parados | `/motion` ou `/lancamento` |
| 5. Som | Música e efeitos: `trilha.mjs` ou arquivo da pessoa, depois `audio.mjs` | `/motion` |
| 6. Gravar | `testar.mjs`, depois `render.mjs <pasta> --rastro=4` | |
| 7. Entregar | Arquivo em `pronto/`, capa, legenda, anotar a rodada em `ficha.md` | |

Primeira vez no computador: `npm install` e `npm run preparar` (guia 1). Se algo falhar: `guias/problemas.md`.

## Mapa

```
guias/                       pra pessoa ler, em ordem
exemplos/                    oito vídeos completos, seis deles narrados: abra o index.html de cada um pra assistir
meus-videos/<nome>/          os vídeos da pessoa (não vão pro GitHub)
.claude/skills/diretor/      conversa, escolha de estilo e texto
.claude/skills/motion/       como animar: kit/ (código) e referencia/ (conhecimento)
.claude/skills/lancamento/   vídeo de lançamento de app, site ou produto
.claude/skills/voz/          narração e ElevenLabs
```

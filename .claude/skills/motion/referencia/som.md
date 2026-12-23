# Som

Você não ouve. Trabalhe com medida, e peça o ouvido da pessoa antes de fechar.

## Volumes (em relação à voz, que é o zero)
| O quê | dB na lista de `audio.mjs` |
|---|---|
| Impacto da virada (um ou dois no vídeo) | -2 a -5 |
| Ação clara: botão, porta, caneta | -6 a -10 |
| Detalhe: bolha, clique, passagem | -11 a -16 |
| Música com voz por cima | -8 a -10. Discreta: não pode competir |
| Música sem voz | -3 |

`mesa.mjs` faz o resto: abaixa a música enquanto alguém fala, encaixa cada efeito **pelo momento em que ele bate** (e não pelo começo do arquivo) e entrega em
-14 LUFS, o volume de referência das redes.

## A abertura
O primeiro som decide tanto quanto a primeira imagem. No quadro zero, uma pancada curta ou um clique marcante (`graves/`, `cliques-e-cameras/`), a música já em movimento e um vento no primeiro gesto
grande. Nada de entrada que vai crescendo devagar: quem rola o feed não espera. Vídeo de tema calmo também abre com som, só que o som é do assunto: um sopro, uma porta, um copo.
Quer música em alta? Entregue a versão sem música e sugira pôr a faixa pelo próprio aplicativo (é o caminho 3, abaixo).

## O silêncio
É o efeito mais forte, e só funciona se for silêncio mesmo. Corte música e efeitos de 0,6 a 1,5 s logo antes da frase mais importante (`--cortes=` no `trilha.mjs`), e confira se nenhum som comprido vaza pra dentro.
Um por vídeo.

## Efeitos
- Um som por ação importante. Três no mesmo instante viram sujeira
- Som real combina mais que som de computador: caneta riscando, porta, copo. Eles estão em `kit/sons/`
- Repetiu o efeito? Mude o pedaço (`de`, `ate`), o lado (`lado`) ou o volume, senão vira metralhadora
- Vento (`passagens/`) antes do movimento, impacto (`graves/`) no quadro em que ele para
- Quando o texto fala de um som, o som obedece: em `exemplos/feito-por-ia` a bateria para e só volta na palavra "música"
- Foto entrando: `cliques-e-cameras/vintage-cam.mp3` pra uma, `retro-cam.mp3` pra três seguidas. Revelação: `charge.mp3` sobe a tensão e `flash.mp3` estoura
- Número que rola: `cliques-e-cameras/gear.mp3`. Tarja ou carimbo que assenta: `heavy-click.mp3`. Essa pasta não tem licença escrita: ver o aviso no catálogo
- Antes da virada: `subidas/onda-ao-contrario.ogg` ou silêncio. Os dois juntos não

## Música
1. **Própria, feita pelo kit:** `trilha.mjs --clima=animada|calma|produto`. Sem dono e sem bloqueio. Simples: serve de base e de guia. `--cortes=3.2-3.8` tira a bateria num trecho
2. **Pronta e livre:** a pessoa baixa e salva em `audio/`. Rode `batida.mjs` no arquivo, ponha o andamento em `# bpm` no roteiro, rode `voz.mjs encaixar` e use
   `musica: { arq, ini, db }` em `audio.mjs`. `ini` é o segundo da música que cai no começo do vídeo: escolha pra virada dela bater na virada do vídeo
3. **Em alta no aplicativo:** entregue a versão `-sem-musica.mp4` e a pessoa põe a música dentro do Instagram ou TikTok. É o jeito de usar música famosa sem problema

Nunca ponha no arquivo música famosa baixada da internet: o vídeo pode ser silenciado, derrubado ou cobrado.

## Gravação antiga
Música gerada não acerta melodia conhecida, nem de domínio público. Quando a história pede uma canção de época, use uma gravação de verdade: a Library of Congress (National Jukebox) tem discos antigos
em domínio público nos Estados Unidos. Confira o ano e a página de direitos de cada disco, anote em `fontes.md`, e deixe o chiado: ele conta que é antigo. Abaixe a música do vídeo enquanto ela toca sozinha.

## Conferir sem ouvir
O comando imprime as medidas. `fundoAbaixoDaVoz` entre 8 e 11 é bom: menos que 7, a voz começa a brigar com o resto. Na dúvida, abaixe a música: é a reclamação mais comum.

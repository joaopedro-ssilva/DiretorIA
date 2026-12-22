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

## Conferir sem ouvir
O comando imprime as medidas. `fundoAbaixoDaVoz` entre 6 e 10 é bom: menos que 5, a voz briga com o resto.

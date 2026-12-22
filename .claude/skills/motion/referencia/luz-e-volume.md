# Luz e volume sem 3D

O que separa um vídeo "de template" de um que parece caro é quase sempre luz. Dá pra desenhar luz, sombra e material em 2D, com degradê, e gravar em minutos.
Código em `kit/lib/luz.js`, uso completo em `exemplos/feito-por-ia`.

## As cinco regras
1. **Uma luz só.** Vem de cima e da esquerda, em tudo: brilho no alto à esquerda, sombra embaixo à direita. Duas direções e o volume desmancha
2. **O fundo nunca é preto chapado.** `LUZ.sala()` põe uma luz que cai de um ponto, anéis finos e poeira. Quase não se vê, e é o que dá profundidade
3. **Todo objeto toca em alguma coisa.** Bola tem sombra no chão (`LUZ.sombra`), cartão tem sombra embaixo e um fio de luz na borda de cima (`LUZ.chapa`)
4. **Um objeto com cor.** O resto fica em preto, branco e cinza. A cor guia o olho pela tela inteira
5. **Luz que muda conta história:** acender, apagar e piscar são cenas. Diminua a sala antes de acender o refletor, senão ninguém percebe

## As peças
| Função | Faz |
|---|---|
| `sala(ctx, t, { luz, y, aneis, poeira })` | Fundo de estúdio. `luz: 0.2` é penumbra |
| `bola(ctx, x, y, r, { luz, sx, sy })` | Esfera polida. `sx` e `sy` esticam na velocidade e amassam no quique |
| `halo(ctx, x, y, r, cor, força)` | Clarão de luz acesa: led, botão, brasa |
| `feixe(ctx, t, { y1, w0, w1, f })` | Refletor de cima, com poeira e poça de luz no chão |
| `chapa(ctx, x, y, w, h, r)` | Painel de vidro ou plástico escuro |
| `metal(ctx, x0, y0, x1, y1)` | Degradê de cilindro polido, pra usar como cor de qualquer forma |
| `raios(ctx, t, { y, f })` | Luz girando devagar atrás da marca, no fim |
| `camada(PALCO.textos)` | Canvas que inclina junto com o texto: `cam.inclina(t, começo, {...}, PALCO.textos)` |

Objeto novo (lente, claquete, garrafa) é uma soma dessas ideias: círculos ou caixas uns dentro dos outros, cada um com o seu degradê, e um reflexo branco por cima.

## A letra
- **Fina com pesada:** a frase de apoio em peso 340 e perto de 112 px, a palavra que importa em peso 800 e de 200 a 480 px. É a diferença de peso que dá cara de campanha
- Uma palavra pesada por frase. Duas competem
- A palavra faz o que diz: "luz" acende, "rápido" inclina e corre, "corta" fecha a claquete

## O ritmo de cor
Escuro, escuro, claro, cor cheia, escuro. A virada pro claro marca o "mas" do texto. A tela inteira na cor da marca aparece **uma vez**, na frase mais forte.

## Erros comuns
- **Gravação que não anda:** `ctx.filter = "blur()"` ligado desfoca **cada traço**. Num objeto com centenas deles, uma foto levou 9,6 s em vez de 0,3. Desenhe o objeto num canvas à parte e desfoque
  uma vez só, na hora de copiar
- **Dissolver no lugar de transformar:** o branco que vira preto passa por um cinza feio. Faça o escuro nascer de um ponto da cena (o botão apertado) e crescer
- **Luz que pisca** parece defeito. Um clique, uma mudança
- **Faixas no facho de luz:** muitas camadas transparentes e fracas viram degraus coloridos. Poucas camadas, cor neutra e desfoque
- **Bola rosada:** reflexo de borda cobrindo o meio. O reflexo mora só na beirada
- **Brilho em tudo:** se todo objeto brilha, nenhum brilha
- **Texto novo por cima do antigo:** tire o velho 0,15 s antes

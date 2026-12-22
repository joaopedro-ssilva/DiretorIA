# Desenho que vira cômodo

Uma linha se desenha, muda de forma e, na hora certa, ganha cor, luz e sombra. Parece 3D e não é: é perspectiva desenhada no canvas, e grava em minutos.
Código em `kit/lib/desenho.js`. Dois exemplos, dois jeitos:

| | `exemplos/comodo-psicologia` | `exemplos/vao-interiores` |
|---|---|---|
| Voz | Narrado | Só música e texto |
| A linha | Casa > cabeça > emaranhado > monstros > coisas | Fio embolado > chão > planta da sala > til da marca |
| O que revela a cor | **Luz:** cada palavra acende uma poça e o desenho vira coisa dentro dela | **Cortina:** a cor desce por cima do desenho |
| Serve pra | Ideia abstrata: sentimento, dúvida, medo, cuidado | Espaço e obra: arquitetura, decoração, reforma, imóvel |

## A ideia antes do desenho
1. **O desenho é a dúvida, a cor é a resposta.** Se a cor aparece antes da frase que resolve, o vídeo acabou
2. **Uma linha só, do começo ao fim.** Escreva a corrente antes do código: *casa > cabeça > emaranhado > monstro > casaco*. Cada passo tem de fazer sentido com o texto daquele instante
3. **O monstro e a coisa têm os mesmos pedaços.** Chifre vira chapéu, garra vira manga, olho vira botão ou boca do violão. É isso que faz a pessoa sorrir
4. **A marca nasce de um objeto da cena.** O "ô" de Cômodo é a luminária: o acento é o cone, a letra é a lâmpada. O til de Vão é o fio

## As peças
| Função | Faz |
|---|---|
| `forma(path, n)` | Desenho em SVG vira lista de pontos. Todas com o mesmo `n`, começando no mesmo canto e andando no mesmo sentido |
| `morfa(a, b, k)` | Uma linha vira a outra. `k` pode passar um pouco de 1 e voltar (`CENA.costas`) |
| `solto(pontos, t, força)` | Tremor de mão, a cada 4 quadros. Sem isso o desenho parece morto |
| `traco(ctx, pontos, k)` | A linha se desenha |
| `giz()` | Camada com textura de giz: `g.zera()`, desenha, `g.poe(ctx)` |
| `comodo()` | A câmera da sala: `P(x, y, z)` diz onde o ponto cai, `em(ctx, x, y, z, fn)` põe um objeto no chão no tamanho certo |
| `acende(ctx, canvasColorido, poças)` | Mostra a versão colorida só onde a luz chegou |

## Como montar
1. Desenhe a sala colorida inteira primeiro, em um canvas à parte. Se ela não estiver bonita parada, luz nenhuma salva
2. Objeto com volume: três tons (claro de um lado, cor, escuro do outro), sombra deitada no chão e um detalhe que conta história (a pilha de roupa, a camisa jogada)
3. Contorno do objeto = a mesma forma que o desenho vai virar
4. Aproximar é andar com `cam.z` e `cam.x`, não aumentar a imagem: o que está na frente anda mais que a parede, e é daí que vem a profundidade
5. A sombra na parede pode continuar sendo o monstro depois que a coisa apareceu. Encolher a sombra é uma cena inteira

## Erros comuns
- **Aparece a borda da sala no recuo:** a sala tem o tamanho da tela. Enquanto o recorte for maior que a tela, só o contorno anda; depois sala e recorte encolhem grudados
- **A linha se embaraça na troca:** as formas começam em cantos diferentes ou andam em sentidos opostos
- **Luminária ou fio por cima do texto:** o fio some antes de chegar nas letras
- **O objeto fica transparente no meio da troca:** deixe a cor chapada embaixo até o objeto pronto cobrir tudo
- **Texto sobre parede acesa:** escolha a cor da parede no meio do caminho (nem clara nem escura) e o mesmo texto claro serve apagado e aceso

## Se for psicologia ou saúde
- Não prometa cura nem resultado, não use depoimento, não faça o sentimento parecer defeito. "Não some, mas volta pro tamanho dele" é honesto; "acabe com a ansiedade" não é
- Anúncio de profissional de psicologia precisa mostrar **nome completo, a palavra psicóloga ou psicólogo, e o número do CRP**. O exemplo é de marca inventada e não tem: num vídeo de verdade, ponha
  na tela final. Outras áreas da saúde têm regra parecida: pergunte pra pessoa qual é a do conselho dela
- Tema pesado pede uma saída no fim: alguém, uma conversa, um próximo passo pequeno

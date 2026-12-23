# 3D, quando vale a pena

> **Pare e pergunte antes.** 3D é bonito, demora mais e pede várias tentativas. Diga assim, com os números do vídeo dela:
>
> "Dá pra fazer com objetos em 3D ou com animação normal, com luz e sombra desenhadas. O 3D gira de verdade e o metal reflete, mas a gravação de N segundos leva perto de X minutos e costuma pedir mais de
> uma. A normal fica pronta antes e quase sempre basta. Qual você prefere?"
>
> Só comece depois da resposta. Sem resposta clara, faça normal.

**A conta:** faça a prova no computador da pessoa e multiplique. `render.mjs <pasta> --rastro=4 --de=1 --ate=2` grava um segundo e mostra o tempo no fim.
Num computador sem placa de vídeo, `exemplos/objetos-3d` (14 segundos) levou uns 12 minutos na versão final, com outra gravação rodando ao mesmo tempo. Com placa de vídeo costuma ser menos, mas não foi medido.

## Quando vale

| Vale | Não vale |
|---|---|
| O objeto **gira** e mostra outro lado | Fundo atrás de uma frase |
| O **material** é o assunto: metal, vidro, produto brilhante | Ícone que podia ser desenho |
| Um objeto vira outro no giro | Texto que a pessoa precisa ler rápido |
| A câmera dá a volta | Vídeo pra hoje |

Bola, painel, botão, sombra e refletor ficam ótimos sem 3D, com `lib/luz.js` (`exemplos/respira`, `exemplos/feito-por-ia`).

## Como ligar

Parta de `exemplos/objetos-3d` ou acrescente no `index.html`, depois de `palco.js` e `cena.js`:

```html
<script src="../../.claude/skills/motion/kit/lib/three.js"></script>
<script src="../../.claude/skills/motion/kit/lib/contornos.js"></script>   <!-- só pra palavra em volume -->
<script src="../../.claude/skills/motion/kit/lib/objetos3d.js"></script>
```

O 3D fica em cima do desenho comum e embaixo do texto. No fim de `desenha(t)`, chame `P3D.desenha()`. Peça com letra desenhada: `prepara: P3D.pronto` no `PALCO.monta`.

| Peça | Como criar |
|---|---|
| Celular com a tela que você desenha | `P3D.celular((c, l, a) => ...)`, e `.frente.pinta(...)` pra mudar a tela |
| Moeda, medalha, prato, relógio, tampa | `P3D.moeda(raio, frente, verso)` |
| Dado | `P3D.dado(lado)`. `P3D.FACES[n]` é o giro que deixa o número de frente |
| Cartão, caixa, painel | `P3D.placa(largura, altura, { prof, desenho })` |
| Papel que dobra | `P3D.papel(l, a, desenho)` e `.curva((x, y) => z)` |
| Arame que entorta | `P3D.arame()` e `.poe(formaA, formaB, k)` |
| Palavra em volume | `P3D.palavra("oi")`. Curta: cada letra pesa. `.letras` pra entrarem uma a uma |
| Bola | `P3D.bola(raio, P3D.plastico(0xff4a2e))` |
| Outra coisa redonda | `P3D.torno([[raio, altura], ...])`: o perfil gira em volta do eixo |

Medida: 1 unidade = 100 pontos da tela. `P3D.px(x, y)` leva da tela pro 3D, e `P3D.tela(objeto)` volta, pra um desenho comum seguir a peça.

## O truque das trocas

**Peça fina, de lado, é só um risco.** Gire a que sai até ficar de lado (90 graus), troque nesse instante e continue o giro com a que entra, na mesma velocidade. Celular vira moeda, moeda vira papel, papel de lado
vira arame. Iguale o tamanho das duas antes da troca.

## O que dá errado, e o conserto

- **Metal sai preto.** Ele não tem cor: mostra o que está em volta. As placas de luz já estão no `objetos3d.js`; gire um pouco a peça ou use superfície mais áspera, `P3D.metal(cor, 0.35)`
- **Letra errada na face da peça.** A fonte ainda não tinha carregado: faltou `prepara: P3D.pronto`
- **Foto solta não aparece na peça** quando se abre com dois cliques: é bloqueio do navegador. Guarde a foto como texto (data URL) num arquivo `.js` da pasta, ou deixe a foto no desenho comum
- **Objeto surge pronto.** Dê um caminho: vem de lado, cresce, sai de trás de outro
- **A peça passa por baixo do chão e some:** chão transparente precisa de `depthWrite: false`
- **Troca entre desenho comum e 3D dá tranco:** termine de crescer antes de trocar, e só depois acenda brilho e sombra
- **Nada de relógio próprio.** O giro sai de `t`, sempre. Física acumulada quebra a gravação, que fotografa fora de ordem

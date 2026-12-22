# Estilo: fala em cena

Cada frase falada vira um objeto, e cada objeto vira o próximo. É o mais comercial de todos: limpo, claro, serve pra quase todo negócio.
Exemplo: `exemplos/fala-em-cena`, a Sábado, uma lavanderia inventada.

## O mecanismo
Escolha **uma forma simples** que consiga ser várias coisas. No exemplo é um círculo:

| Frase | O círculo é | Como vira o próximo |
|---|---|---|
| A roupa levou três horas do seu sábado | relógio | cresce, e o aro vira a máquina |
| Lavar. Estender. Passar. | porta da máquina | encolhe até caber na mão |
| Deixa isso com a gente | botão que liga | liga, e a cor do céu sai de dentro dele |
| E fica com o sol | sol | desce até a linha do nome |
| Sábado. A sua lavanderia. | a última letra da marca | |

Pra achar a sua forma, liste os objetos do negócio e procure o contorno em comum:

| Forma | Pode ser |
|---|---|
| Círculo | relógio, prato, roda, moeda, lente, botão, sol, tampa, letra "o" |
| Retângulo | porta, cartão, janela, cama, celular, caixa, folha, tijolo |
| Linha | rua, fio, régua, horizonte, risco de caneta, batimento |
| Gota | água, café, sangue, mapa (alfinete), chama |

## Duas peles
| | Clara | Estúdio |
|---|---|---|
| Exemplo | `exemplos/fala-em-cena` | `exemplos/feito-por-ia` |
| Cara | Cor chapada, leve, simpática | Escura, com luz e volume, de campanha |
| Serve pra | Serviço do dia a dia, loja de bairro, escola, saúde | Agência, tecnologia, marca que cobra mais caro, abertura de curso |
| Trabalho | Menor: poucos objetos simples | Maior: 10 cenas em 26 segundos, cada objeto desenhado |

A versão estúdio está explicada em `luz-e-volume.md`. Lá a forma é uma **bola vermelha**:

| Frase | A bola é |
|---|---|
| Ninguém editou esse vídeo | a agulha da linha do tempo, que apaga os cortes por onde passa |
| Não teve câmera. Não teve estúdio | a luz de gravação; depois, o que sobra aceso no palco |
| Teve uma frase | o cursor que digita e o botão que envia |
| E a IA escreveu, desenhou, animou | cursor do código, ponta do desenho, bola que quica |
| e fez até a música | o que bate no chão e faz as barras de som subirem |
| Mas ela não sabe o que é bom. Você sabe | o ponto final, que cresce e toma a tela |
| Mais luz! Mais rápido! Corta! | a atriz que obedece |
| A IA faz. Você dirige. DiretorIA | rola pela linha e vira o pingo do "i" |

## No código
- A vida da forma fica em três linhas: posição e raio com `passo(t, valor, [[quando, novo, duração]])`
- Cada objeto é uma função `(t, x, y, r)` que desenha naquele lugar. Na passagem, os dois são desenhados com transparência trocada por 0,2 s, enquanto o tamanho muda
- Textos com `bloco()` e `frase()`: entram na palavra e saem pra onde a cena anda
- O fundo novo nasce do centro da forma e toma a tela

## Marca séria (saúde, advocacia, público mais velho)
Mesmo mecanismo, outra pele: `frase(..., { borra: 0, gira: 0, dur: 0.62 })`, passagens de 0,6 s, sem `costas`, cores calmas, menos efeitos e mais baixos.

## Erros comuns
- Objeto que não tem a ver com a frase, só "decora"
- Mais de uma transformação ao mesmo tempo: o olho se perde
- Frase inteira na tela antes de ser dita
- Meio segundo sem nada mudando, fora da pausa antes da virada

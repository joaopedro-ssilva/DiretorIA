# Movimento e tipografia

## O que faz parecer profissional
1. **Causa e efeito no mesmo quadro.** A palavra é dita, e ali a coisa acontece. O dedo toca, e naquele quadro o botão cede
2. **Velocidade que muda:** rápido, para, rápido. Movimento constante e igual em tudo parece protetor de tela
3. **Quem sai entrega a direção pra quem entra.** Saiu pra cima, o próximo entra de baixo. Saiu crescendo, o próximo chega crescendo
4. **A troca acontece no meio do movimento.** Parar, trocar e andar de novo denuncia a emenda
5. **Um assunto por vez**, ocupando de 60 a 85% da largura. Objeto pequeno boiando no meio parece inacabado
6. **Dois ou três tipos de passagem** no vídeo inteiro, não um por cena

## Vídeo parado é o defeito número um
O texto entra, o objeto aparece, e a tela congela até a próxima frase. Parece slide. A régua do kit (`testar.mjs`) reprova quando:

| O que ela mede | Limite |
|---|---|
| Tela congelada seguida | Menos de 1 segundo, mesmo em pausa dramática |
| Tempo parado no vídeo inteiro | Até 12% |
| Primeiro segundo | Alguma coisa grande já se mexe |
| Mesma cena de três segundos atrás | A tela precisa ter mudado de verdade |

**Como se conserta, nesta ordem:**
1. **O objeto muda de papel ou de forma** durante a frase, e não só entre uma e outra. É o que resolve de verdade
2. **A cena tem uma ação contínua** que combina com a fala: enche, gira, anda, derrete, conta, se aproxima
3. **Vida de fundo:** a câmera avança devagar (`CENA.camera`), a luz caminha, a poeira sobe, o objeto respira (`CENA.viva`). Sozinha não salva uma cena sem ideia
4. **Duração menor.** Cena que não tem o que fazer está longa: corte a frase

Tremer, piscar ou balançar tudo passa na régua e continua ruim. A pergunta é "o que está *acontecendo*?", e não "tem pixel mudando?".

## Emendas que ninguém percebe
- **Iguale antes de trocar.** Mesmo centro, mesmo tamanho, mesma cor de fundo no instante da troca. Diferença de 10 pontos já dá tranco
- **O que sai de cena sai pros lados ou pra cima.** Caindo, passa por cima do texto, que mora embaixo
- **Texto em cima de objeto que anda, anda junto** com o mesmo deslocamento
- **Câmera que avança leva o texto embora:** prenda a letra na tela, e não no mundo
- **Fumaça, papel ou clarão pra cobrir troca precisam de textura** e de direção. Lisos, parecem defeito. Use em poucas trocas, senão vira tique
- Olhe cada passagem de 0,1 em 0,1 s (`--quadros=`). É nela que mora o que incomoda sem a pessoa saber dizer por quê

## Curvas (em `CENA`)
| Curva | Use em |
|---|---|
| `expoOut` | Entrada: chega rápido e assenta. É a mais usada |
| `p2In`, `p3In` | Saída: começa devagar e some acelerando |
| `inOut` | O que viaja de um lugar a outro da tela |
| `costas(x, 1.2)` | Coisa física que passa um pouco e volta: botão, certo, cartão. Texto não |

Entrada de 0,3 a 0,6 s, saída de 0,2 a 0,3 s. Entre um item e outro de uma lista, 0,05 a 0,08 s. Nada anda em linha reta de velocidade igual.

## Texto
- Texto da palavra entra **junto** da fala, ou até 0,05 s antes. Depois, parece legenda atrasada
- Par de tamanhos: linha de apoio pequena e linha principal de 1,5 a 3 vezes maior. Duas fontes no máximo
- Linhas do mesmo título **juntas**: distância entre uma e outra perto de 0,9 do tamanho da letra
- Letra grande pede letras mais próximas (já vem assim em `CENA.bloco`)
- Fundo e texto com contraste forte. Na dúvida, aperte os olhos diante da folha de quadros: o que some está fraco
- No celular: texto principal acima de 90 px, apoio acima de 48 px
- **Área segura em 1080x1920:** texto importante entre y 285 e 1500 e até 960 px de largura. Fora disso, os botões do aplicativo cobrem

## Cor
Duas ou três cores e um destaque. Fundo que troca de cor marca capítulo: faça a cor nova nascer de um objeto da cena, não de um corte.

## Cara de inteligência artificial (evite)
- Fundo preto com brilho roxo e azul espalhado, texto em degradê. Fundo escuro bom tem **uma** luz com direção (`luz-e-volume.md`)
- Três cartões lado a lado, com ícone em cima
- Tudo centralizado subindo 20 pixels com a mesma suavidade
- Sombra e brilho em cada elemento
- Emoji no lugar de desenho
- Texto por cima de texto no meio de uma troca

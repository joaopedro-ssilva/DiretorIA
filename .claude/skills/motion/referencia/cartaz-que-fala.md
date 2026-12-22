# Estilo: cartaz que fala

A tela é um cartaz de letras gigantes que engordam na palavra dita, olham em volta e se desmontam. Uma segunda voz, escrita à mão, dá ordens. É
**autoral**: bom pra portfólio, opinião, bastidor, artista e evento. Pra marca que precisa passar confiança, use fala em cena.
Exemplo: `exemplos/cartaz-que-fala`.

## Duas vozes, dois traços
- **Máquina:** letra elástica, preta, lisa, enorme
- **Gente:** canetão na cor de destaque, torto, com a linha tremendo

Ninguém precisa explicar quem fala. E a ordem é cumprida **na palavra da ordem**: "faz essa letra pular!", e ela pula.

## As receitas
| Receita | Como | Onde usar |
|---|---|---|
| Cartaz falado | `CARTAZ.linhas`: a frase inteira já está na tela no quadro zero; `peso: 1 + onda(t, começo, fim)` faz a linha dita crescer e espremer as outras | Abertura |
| Letra que olha | `olho` na linha que tem "O" ou "0". `olhar()` salta rápido e para; `pisca()` duas ou três vezes no vídeo, não mais | Dar vida |
| Entrar pelo olho | A câmera cresce 30 vezes em volta do furo da letra, e o fundo dele é o fundo da próxima cena | Passagem |
| Grade que muda | A mesma palavra em 5 linhas; cada batida troca a conta que define altura e largura | Refrão, impacto |
| Palavra feita de texto | Texto corrido na tela toda, e só a parte dentro das letras gigantes acende | Código, lista, contrato, nomes |
| Texto que vira frase | `DESMONTA`: a parede cai, faz monte no chão, e as letras da frase são achadas nela | Virada |
| Tinta que toma a tela | Borda irregular sobe e inverte as cores | Assinatura final |

## Medidas que funcionam
- Letra elástica só tem maiúscula, número e pontuação. "I" recebe metade da largura das outras, senão vira um quadrado preto
- Linha com acento: `acento: true` reserva espaço em cima
- No canetão, "é" sozinho não se lê bem: troque a frase ou use a letra de máquina nessa sílaba
- Duas cores fortes mais preto e creme. O destaque é da mão; se a máquina usar também, perde a força

## Erros comuns
- Canetão escrito por cima de texto corrido: ninguém lê
- Todas as linhas crescendo juntas: aí nenhuma fala
- Muitos truques: cada receita aparece **uma vez** por vídeo

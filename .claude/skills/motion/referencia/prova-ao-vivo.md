# Prova ao vivo: o estilo principal

**A ideia:** cada frase descreve um efeito, e a tela causa esse efeito em quem assiste, no mesmo segundo. A pessoa não precisa acreditar: ela acabou de sentir.
"Puxa o ar", e a bola enche. Quem assiste respira junto, e só depois percebe.

É o ponto de partida pra **quase tudo**: vender serviço, ensinar, dar opinião, apresentar uma pessoa ou uma marca. Exemplo completo: `exemplos/respira`. Só troque de estilo se o assunto for
uma história real com começo e fim (`mini-documentario.md`), uma tela de app (`/lancamento`), um sentimento que pede acolhimento (`desenho-vira-comodo.md`) ou uma aula com humor (`aula-com-personagem.md`).

## O teste que decide se a ideia presta

Tire o som e o texto. **A cena ainda faz alguma coisa com quem assiste?** Se faz, é prova. Se só ilustra a frase, é enfeite: troque a frase ou troque a cena.

| Só ilustra (não serve) | Prova (serve) |
|---|---|
| "Seu site é lento", com um relógio do lado | A própria cena trava carregando por dois segundos, e a frase entra: "deu vontade de sair, né?" |
| "Óculos certo faz diferença", com um óculos girando | A frase começa fora de foco. Uma lente passa por cima, e ela fica nítida |
| "Atendemos com calma", com uma xícara | Tudo corre e se amontoa na tela, até uma coisa só ficar parada no meio |
| "Organize suas contas", com um cofrinho | Vinte boletos caem um por cima do outro, e uma mão junta todos numa pilha certinha |

## As cinco regras

1. **Um lugar só na tela.** O objeto mora sempre no mesmo ponto, e o texto também. O olho nunca procura, e por isso ninguém percebe a troca
2. **Um objeto só, que muda de papel.** Em `exemplos/respira`, a mesma bola é bola, botão de liga e desliga, balão, sol, cabeça e desenho técnico. Uma troca a cada 3 segundos, mais ou menos
3. **Uma cor só, e só no objeto.** O resto é claro, escuro e reflexo. Quanto menos a cor aparece, mais ela manda
4. **O ponto alto é o mais simples.** Um vazio, um silêncio, uma coisa parada. Vem depois do trecho mais cheio e vale mais que qualquer efeito
5. **O fim é o começo.** A última frase só termina na primeira, e o último quadro é igual ao quadro zero. O vídeo recomeça sem ninguém ver

## Os cinco jeitos de trocar de objeto

Escolha três deles pro vídeo inteiro. Mais que isso vira mostruário.

| Jeito | Como é | Cuidado |
|---|---|---|
| **Atravessar** | A câmera entra num círculo, numa tela, numa letra, e a cena seguinte já estava lá dentro | A cor de dentro tem de encher a tela antes da troca |
| **Desmontar** | O objeto vira pedaços, e os pedaços viram o próximo | Mesmo número de pedaços antes e depois |
| **Trocar de pele** | Mesmo centro, mesmo tamanho, e só o recheio muda em 0,3 s | Iguale tamanho e posição **antes** de trocar. Diferença de 10 pontos já dá tranco |
| **Varrer** | Uma linha passa e deixa o objeto novo pra trás | A linha é parte da cena: um raio de luz, um rolo, uma onda |
| **Mudar de contorno** | A borda se deforma: círculo vira quadrado, horizonte vira ombro | Desenhe os dois com o mesmo número de pontos (`linha` em `exemplos/respira/cenas.js`) |

Redondo vira redondo e quadrado vira quadrado com facilidade. Desenhe a corrente inteira antes de animar.

## Três jeitos de contar

1. **O corpo responde** (`exemplos/respira`). A cena pede uma coisa que o corpo faz sozinho: respirar, contar, seguir com o olho, ler, prender a atenção. É o mais forte
2. **A busca.** "Cinco coisas vão mudar nesta tela", e elas mudam de verdade, devagar, enquanto a pessoa procura. Depois você mostra onde estavam. **Tem de ser verdade:** quem volta pra conferir precisa achar.
   Trocar escondido num corte é trapaça, e a pessoa sente
3. **Uma imagem segura a opinião.** Ache o objeto que muda de função e carregue o argumento nele: o bloco que ia esmagar alguém vira degrau; a parede vira ponte; o buraco vira piscina. Escreva a frase
   "o que parecia ___ era ___" e desenhe os dois lados com a mesma peça

## Receita

1. **Escreva a tese em uma linha** e passe pelo teste do som desligado
2. **Liste três ou quatro provas.** Se houver número, diga no começo ("são três"): ele segura a pessoa até o fim
3. **Ponha a mais simples por último**, com uma pausa antes
4. **Desenhe a corrente de objetos** em `ficha.md`: frase, o que a tela faz com a pessoa, como vira o próximo. Linha sem a terceira coluna não está pronta
5. **Escolha um número que manda no quadro.** Em `exemplos/respira` é o tamanho da bola: a luz, as letras e o vento saem dele, e por isso tudo parece vivo junto
6. **Escreva a última frase pra cair na primeira**
7. Anime, rode `testar.mjs` e olhe cada troca de 0,1 em 0,1 s

## Medidas de quem já deu certo

- Fala com respiro: perto de 2,7 palavras por segundo, e a voz ocupa uns dois terços do tempo. O resto é som e imagem
- Poucos trancos: até 1 mudança brusca por segundo. Os vídeos preferidos nos testes ficaram abaixo disso, e os mais agitados cansaram
- Nunca parado: a bola respira, a luz anda, a poeira sobe. Calma não é imagem congelada

## Erros comuns

- **Frase bonita com objeto genérico do lado.** É o que mais deixa vídeo com cara de slide
- **Tudo ao mesmo tempo.** Se a frase é "olha pra cá", só uma coisa pode se mexer
- **Truque sem revelar.** Pode travar a tela, sumir com tudo, apagar a luz. Mas o vídeo tem de contar o que fez logo em seguida
- **Repetir o truque do exemplo.** A graça é ser pego de surpresa. Copie o mecanismo e invente o seu
- **Promessa de cura ou de resultado.** O vídeo mostra um efeito de alguns segundos. Não diga que ele trata, emagrece, cura ou garante

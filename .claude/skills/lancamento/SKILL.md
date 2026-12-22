---
name: lancamento
description: Vídeo de lançamento de app, site, sistema, curso ou produto digital, em que a própria tela do produto é a atriz e um elemento da interface vira o próximo, o texto é curto e cai na batida, e tudo funciona sem som. Use quando pedirem "vídeo de lançamento", "apresentar meu app", "mostrar meu site", "vídeo do sistema", "nova função", "anúncio de produto digital", "transforma esses prints em vídeo", ou /lancamento. Negócio físico ou serviço sem tela é o /motion.
---

# Lançamento

**Primeiro, a pergunta da voz** (seção 0 de `/diretor`), se ainda não foi feita. Este estilo foi pensado pra funcionar sem narração, então pode recomendar o caminho 3.

Exemplo completo e funcionando: `exemplos/lancamento-de-app` (o Rachou, um app inventado que divide a conta do bar). Leia `cenas.js` dele antes de começar.

## A ideia

Ninguém assiste a uma demonstração. As pessoas assistem a um problema delas sendo resolvido. Por isso o vídeo conta **uma ação só**, do aperto ao alívio, e a tela
do produto faz o papel principal:

| Momento | Pergunta que responde | No exemplo |
|---|---|---|
| Aperto (até 3 s) | Isso acontece comigo? | A conta chegou. Quem deve quanto? |
| Gesto (1 s) | O que eu faço? | Um dedo toca em "Rachar" |
| Virada (1 s) | O que muda? | O valor se parte em quatro |
| Prova (3 a 5 s) | Funciona mesmo? | Cada pessoa da lista fica paga |
| Alívio (2 s) | Como eu fico? | Sem climão |
| Nome (3 s) | Como se chama? | O certo vira o ícone do app |

Tem dez funções? Escolha a que a pessoa contaria pra um amigo. As outras são outros vídeos.

## Antes de animar

1. Peça a tela: link, print ou o próprio código. **Dado de exemplo tem de ser crível e inventado:** nome comum, valor quebrado (R$ 186,40, não R$ 100,00), conta que fecha.
   Nunca use dado de cliente de verdade
2. Escreva o texto pra ser **lido**, não ouvido: 2 a 4 palavras por tela, `roteiro.txt` com uma frase por momento. Rode `voz.mjs muda`. Narração é opcional
3. Faça a lista de passagens antes do código. Uma linha por troca: *cartão da conta > valor > botão > quatro partes > lista > um certo > ícone*. Se em algum ponto você só
   consegue escrever "corta para", ainda falta ideia ali

## Refazer a tela pra vídeo

A tela do aplicativo foi feita pra um olho a 30 cm. No vídeo ela divide atenção com o polegar de quem está rolando o feed. Então **redesenhe em HTML**, não anime o print:

- Fique só com o que a história usa. No exemplo a lista tem rosto, nome, valor e um círculo, mais nada: sem menu, sem barra de status, sem rodapé
- Aumente: linha de lista com uns 170 px de altura, texto de 50 px pra cima. Leia a folha de quadros em miniatura: se não deu pra ler, cresça
- Mantenha o que faz a pessoa reconhecer o produto: cor, cantos, ícones, fonte
- Moldura de celular só se o celular importar pra história. Ela rouba um terço da tela

## Fazer uma coisa virar outra

O truque é um só: **mesma posição, mesmo tamanho, outra roupa**. Os dois elementos existem por um instante no mesmo lugar, um sumindo e outro nascendo, enquanto a caixa muda de forma.

- `passo(t, valor, [[quando, novo, duração], ...])` guarda a vida inteira de um elemento numa linha: posição, tamanho e canto mudam juntos
- Um número que se divide, uma lista que se fecha, um botão que cresce até ser o fundo: prefira a transformação que **explica** o produto
- A cor nova nasce de onde o dedo tocou e cobre a tela a partir dali
- Duas ou três cores de fundo no vídeo. A troca de cor marca a virada; se trocar toda hora, não marca nada

## Ritmo

- Escolha o andamento (100 a 120 BPM) e use `T.B`, a duração de uma batida, pra tudo que se repete: quatro itens entram a cada meia batida, não a cada "0,2 s"
- Toque e virada caem juntos: imagem, impacto grave e troca de cor no mesmo quadro
- Tire a bateria meio segundo antes da virada (`--cortes=` em `trilha.mjs`). O silêncio é o que dá tamanho ao impacto
- Deixe a última tela parada por 2 segundos, com nome e um pedido só

## Som

Cada coisa que se mexe tem um barulhinho, e baixo: cartão que cai, tecla, certo que aparece. Os quatro certos do exemplo sobem um pouco de volume a cada um, e o
ouvido entende "completou". Volumes e lista de efeitos: `../motion/referencia/som.md`.

## Conferir

- [ ] Assistindo sem som, dá pra dizer o que o produto faz?
- [ ] Os números batem do começo ao fim?
- [ ] Um quadro qualquer, em miniatura, se lê?
- [ ] Não há corte seco, tela vazia nem elemento que surge do nada?
- [ ] O dedo toca exatamente no botão, e o botão reage?
- [ ] Nome e pedido ficam 2 segundos na tela?

Movimento, tipografia, render e entrega são os mesmos dos outros vídeos: `/motion`.

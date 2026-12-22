---
name: voz
description: Cuida da narração do vídeo. Gera voz em português com a ElevenLabs, aproveita a voz que a pessoa gravou ou calcula o tempo de leitura quando não há voz, e descobre o instante exato de cada palavra pra animação andar junto. Também ajuda a criar conta, guardar a chave com segurança, escolher voz, acertar pronúncia e criar efeito sonoro. Use quando falarem em "narração", "voz", "locução", "ElevenLabs", "gravar minha voz", "a voz falou errado", "voz robótica", "chave", "créditos", ou /voz.
---

# Voz

Todo tempo do vídeo nasce aqui: `voz.mjs` lê o `roteiro.txt` e grava `fala.js`, com o instante de cada palavra. Por isso a voz vem **antes** da animação.

`V=.claude/skills/motion/kit/voz.mjs`

| A pessoa quer | Comando | Custa |
|---|---|---|
| Sem voz, ou ainda decidindo | `node $V muda <pasta>` | nada |
| Voz de inteligência artificial | `node $V falar <pasta> --voz=<id>`, e com `--confirma` depois do sim | crédito |
| A própria voz | `node $V gravada <pasta> <arquivo>` | pouco crédito (usa a chave pra achar as palavras) |
| Mudar pausa ou andamento | `node $V encaixar <pasta>` | nada |
| Saber se a chave funciona | `node $V conferir` | nada |
| Ouvir as opções de voz | `node $V vozes` | nada |
| Um som que não existe no kit | `node $V efeito "descrição em inglês" <pasta> --dur=2` | crédito |

**Comece sempre pelo `muda`.** Dá pra animar tudo, aprovar o texto e só depois gastar crédito: ao trocar pela voz, as cenas se ajustam sozinhas.

**Todo vídeo novo começa perguntando da voz**, com as palavras simples da seção 0 de `/diretor`. Se a pessoa caiu direto aqui ou no `/motion` e a linha **Voz** de `ficha.md`
está vazia, pergunte agora.

## Primeira vez com a ElevenLabs

Guie pela `guias/3-voz-elevenlabs.md`, um passo por mensagem. Pontos que não podem falhar:

- A pessoa cola a chave **no arquivo `.env.local`**, nunca na conversa. Copie `.env.exemplo` pra `.env.local` (se ainda não existir) e abra pra ela: `notepad .env.local`
  no Windows, `open -e .env.local` no Mac (arquivo que começa com ponto fica escondido). Espere ela salvar e rode `conferir`. Não leia o arquivo pra checar
- **Plano grátis não pode ser usado em nada comercial**, e quem publicar precisa citar elevenlabs.io no título. Vídeo de negócio pede plano pago
  **antes** de gerar: assinar depois não libera o que já foi gerado. Diga isso antes, não no fim
- No grátis só funcionam as vozes marcadas com ✓ no comando `vozes`. As brasileiras da biblioteca dão erro 402
- Preço muda: mande conferir em elevenlabs.io/pricing
- Pessoa insegura com "API": é a porta que um programa usa pra pedir coisas a outro, e a chave abre essa porta. Ela pode apagar a chave no site a qualquer hora, e tudo que já foi feito continua funcionando

## Escolher a voz

Mostre três opções com o link da amostra e diga pra quem cada uma combina. Quem decide é o ouvido da pessoa.
Pelos exemplos: grave e calma pra história e mistério, clara e leve pra serviço, próxima e devagar pra cuidado e saúde, animada pra ideia e tecnologia. Voz de vídeo curto pede energia: `--vel=1.08` é um bom
começo (0.7 a 1.2). `--solta` controla a emoção: 0.3 é mais viva e imprevisível, 0.6 é mais estável.

## O roteiro.txt

```
# bpm 100
# lê WhatsApp como uatizápi
A roupa levou *três* horas do seu sábado.
[0.5] Deixa isso com a *gente*.
{diretor} [0.4] Mais rápido!
```

- `*palavra*`: cai na batida da música. Uma por frase, na mais forte
- `[0.5]` no começo: pausa de meio segundo antes. É na pausa que a imagem respira
- `{diretor}`: outra voz, com som de rádio. Passe `--diretor=<id>`
- `# lê X como Y`: conserta a pronúncia de **uma palavra** sem mudar o que aparece na tela. "IA" já é tratado: sozinho, sai parecido com inglês

**Falou errado?** Escreva como se fala (`# lê SEO como séu`), gere de novo só depois de avisar o custo. Número, sigla e nome estrangeiro são os campeões de erro.
Reticências e ponto final mudam a respiração: "Mas quem dirige... é você" pausa no lugar certo.

## A pessoa grava

Melhor que qualquer voz gerada quando o vídeo é pessoal. Peça assim: celular a um palmo da boca, quarto com cama e cortina (não banheiro), sem ventilador, ler
o roteiro inteiro de uma vez, **igual ao texto**, com um segundo de silêncio entre as frases. Errou? Repete desde o começo. O kit tira ruído grave,
iguala o volume e corta os silêncios.

Clonar voz na ElevenLabs: só a da própria pessoa ou com autorização escrita do dono.

## Conferir

Você não ouve. Olhe os tempos que o comando imprime: frase muito mais longa que as outras é engasgo ou repetição. Depois peça: "ouça e me diga se alguma palavra
saiu estranha".

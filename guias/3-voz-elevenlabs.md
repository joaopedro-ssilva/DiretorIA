# 3. Voz com a ElevenLabs

A [ElevenLabs](https://elevenlabs.io) é um serviço que transforma texto em voz muito parecida com a de uma pessoa. O DiretorIA conversa com ela e ainda descobre **o instante de cada palavra**:
é por isso que a animação acontece junto da fala.

Em todo vídeo novo o Claude pergunta se você quer usar. Este guia é pra você responder sabendo o que está escolhendo.

## Em português claro

| Palavra | O que é |
|---|---|
| **ElevenLabs** | Um site. Você escreve, ele fala. A conta é sua, o pagamento (se houver) é direto com eles |
| **API** | A porta que um programa usa pra pedir coisas a outro. Sem ela, você teria de entrar no site, colar cada frase, baixar o áudio e acertar o tempo na mão |
| **Chave** | O código que abre essa porta na **sua** conta. É como deixar a chave de casa com alguém: serve pra uma tarefa e você troca a fechadura quando quiser |
| **Crédito** | O que a voz gasta. Cada letra falada gasta um pouquinho |

Conectar é copiar a chave no site deles e colar num arquivo do seu computador. Só isso. Leva uns 10 minutos, uma vez só, e vale pra todos os vídeos seguintes.

**Quer ouvir antes?** Seis exemplos do pacote são narrados. Abra o `index.html` de [`exemplos/feito-por-ia`](../exemplos/feito-por-ia) ou de [`exemplos/comodo-psicologia`](../exemplos/comodo-psicologia).

## Você precisa mesmo?

| Opção | Quando | Custa |
|---|---|---|
| **Sem voz** | O texto na tela já conta tudo. Muita gente vê sem som | nada |
| **A sua voz**, gravada no celular | Vídeo pessoal, opinião, bastidor. É a que mais conecta | quase nada |
| **Voz da ElevenLabs** | Você não quer gravar, ou quer um locutor | crédito |

Dá pra começar sem voz e pôr depois: o vídeo se ajusta sozinho.

## Leia antes de usar num negócio

O plano grátis serve pra **testar**. Pelas regras da ElevenLabs:

- Voz feita no plano grátis **não pode ser usada em nada comercial**: anúncio, post de loja, vídeo de cliente
- Publicou mesmo assim, sem fim comercial? Tem de citar "elevenlabs.io" no título
- Assinar depois **não libera** o que foi feito antes. Assine primeiro, gere a voz depois

Fonte: [posso publicar o que eu gero?](https://elevenlabs.io/docs/help-center/legal/can-i-publish-the-content-i-generate-on-the-platform)

| Plano (dezembro de 2026) | Por mês | Créditos | Uso comercial |
|---|---|---|---|
| Free | US$ 0 | 10 mil | Não |
| Starter | US$ 6 | 30 mil | Sim |
| Creator | US$ 22 | 121 mil | Sim |

Os preços mudam: confira em [elevenlabs.io/pricing](https://elevenlabs.io/pricing). Pra ter ideia, 30 segundos de fala gastam uns 400 créditos. Cada tentativa gasta de novo.

## Ligar a ElevenLabs no DiretorIA

A **chave** (API key) é uma senha comprida que deixa o DiretorIA usar a sua conta. Quem tem a chave gasta o seu crédito, então trate como senha de banco.

**1.** Crie a conta em [elevenlabs.io](https://elevenlabs.io).

**2.** Abra a [página de chaves](https://elevenlabs.io/app/api/api-keys) e crie uma chave nova. Dê o nome `DiretorIA`. Se aparecer a opção de limitar créditos, ponha um limite: é a sua proteção
se a chave vazar. Copie a chave.

**3.** Escreva pro Claude:

> Quero ligar a ElevenLabs. Cria o arquivo da chave e abre ele pra mim.

**4.** Abre um arquivo de texto simples com esta linha. Cole a chave logo depois do sinal de igual, **sem espaço e sem aspas**, salve e feche:

```
ELEVENLABS_API_KEY=cole_aqui
```

**5.** Escreva: `testa a chave`. Ele responde se funcionou e quanto crédito resta.

**Mudou de ideia?** Na mesma página de chaves, apague a chave. O DiretorIA para de usar a sua conta na hora, e os vídeos prontos continuam seus.

> **Nunca cole a chave na conversa**, nem em print, nem no GitHub. Se escapar, volte na página de chaves, apague aquela e crie outra. Leva um minuto. O arquivo da chave já está
> protegido pra não subir pro GitHub junto com o resto.

## Escolher a voz

> Me mostra três vozes pra esse vídeo, com o link pra eu ouvir

As marcadas com ✓ funcionam no plano grátis. Elas falam português, mas algumas têm um leve sotaque. As vozes brasileiras da biblioteca pedem plano pago.

Antes de gerar, o Claude diz quantos créditos vai gastar e espera o seu sim.

## A voz falou errado

Acontece com sigla, número e nome estrangeiro. Diga como se fala:

> Ela falou "uatsap" estranho. O certo é "uatizápi".

Ele muda só a pronúncia: na tela o texto continua certo.

## Usar a sua voz

1. Celular a um palmo da boca, num quarto com cama e cortina. Banheiro e cozinha fazem eco
2. Desligue ventilador e ar-condicionado
3. Leia o roteiro inteiro de uma vez, **exatamente como está escrito**, com um segundo de silêncio entre as frases. Leia sorrindo: dá pra ouvir
4. Passe o arquivo pro computador, arraste pra conversa e escreva: `usa essa gravação como voz`

Pra achar cada palavra na sua gravação o kit também usa a ElevenLabs, então a chave é necessária.

**Clonar voz:** a ElevenLabs permite nos planos pagos. Só a sua, ou a de quem autorizou por escrito.

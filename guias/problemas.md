# Problemas comuns

Primeiro remédio pra quase tudo: escreva **"roda o preparar e resolve o que faltar"**.

| O que aparece | O que é | O que fazer |
|---|---|---|
| O Claude não acha `node` ou `npm` | O Node.js não foi instalado, ou o Claude estava aberto na hora | Instale a versão LTS de [nodejs.org](https://nodejs.org), feche o Claude por completo e abra de novo |
| "Falta o ffmpeg" | A peça que junta imagem e som não baixou | Peça "roda npm install de novo". Se a internet da empresa bloqueia, tente em outra rede |
| "O navegador do kit não abriu" | O navegador interno não baixou | Peça "roda o preparar de novo". Antivírus às vezes bloqueia: libere e repita |
| `/diretor` não aparece | A pasta aberta não é a certa | Abra no Claude a pasta que tem o `README.md` dentro. Ao descompactar, às vezes fica uma pasta dentro da outra |
| O `index.html` abre em branco | O arquivo foi tirado do lugar | Ele precisa ficar dentro da pasta do DiretorIA, porque usa as peças do kit |
| O vídeo toca sem som no navegador | A mixagem ainda não foi feita | Peça "faz o som desse vídeo" |
| Aparece "testando: 40%" por mais de um minuto | Ele está passando por todos os instantes do vídeo atrás de erro. Vídeo com muito desenho ou muita foto demora mais: mini documentário leva vários minutos | Espere: se o número anda, está funcionando |
| "Movimento reprovado" depois do teste | A tela ficou congelada, ou a cena se repetiu. Ele mostra o segundo | Peça "conserta a cena desse segundo com uma ideia nova". Não peça pra ignorar: é o que deixa vídeo com cara de slide |
| A gravação parou no meio | O computador dormiu, reiniciou ou o comando passou do limite | Peça "continua a gravação": o que já foi gravado é aproveitado |
| O vídeo não abre no celular, ou fica carregando | Arquivo grande demais pra internet do telefone | Use o `-celular.mp4`, na mesma pasta |
| O objeto 3D não aparece | O navegador está com a aceleração gráfica desligada | Abra em outro navegador, ou peça a versão em animação normal |
| Gravar está muito lento | A versão final tira várias fotos de cada quadro que se mexe, pra dar o borrão de movimento | É normal. Feche outros programas, ou peça uma versão rápida "sem rastro" |
| O computador trava ao gravar | Muitas janelas ao mesmo tempo | Peça "grava com uma aba só" |
| "A chave não foi aceita" (401) | Chave cortada, com espaço ou apagada | Cole de novo no arquivo, sem espaço nem aspas |
| Erro 402 na voz | Essa voz pede plano pago | Escolha uma marcada com ✓, ou assine |
| Erro 429 | Pedidos demais ao mesmo tempo, ou acabou o crédito | Espere um minuto. Peça "vê quanto crédito tenho" |
| A voz fala "IA" como em inglês | O kit já corrige, menos se estiver grudado em outra letra | Peça "conserta a pronúncia de ..." |
| "O site está ocupado" ao procurar foto | O acervo segura quem pede rápido demais | Espere alguns minutos e peça de novo. Ele já tenta sozinho algumas vezes |
| O recorte da pessoa saiu com pedaço faltando | O programa que tira o fundo se confundiu com cabelo, chapéu ou fundo escuro | Peça "usa essa foto inteira, numa moldura", ou mande outra foto |
| A animação não acompanha a voz | O texto mudou depois da voz | Peça "gera a voz de novo com o texto atual" |

## O que ele instala no seu computador
Tudo fica dentro da pasta do DiretorIA (`node_modules`), menos o navegador interno do Playwright, que fica na pasta de programas do seu usuário. Pra desinstalar, apague a pasta.

## Nada resolveu
Copie a mensagem de erro inteira pra conversa e escreva: "explica o que aconteceu em português simples e resolve". Se ainda assim travar, abra uma *issue* na página do projeto contando o
que você pediu e o que apareceu. **Nunca cole a sua chave lá.**

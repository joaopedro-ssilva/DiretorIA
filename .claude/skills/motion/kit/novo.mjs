// Cria a pasta de um vídeo novo a partir de um exemplo:
//   node .claude/skills/motion/kit/novo.mjs <nome-do-video> --de=respira       respira (o principal) | comodo-psicologia | vao-interiores | fala-em-cena | feito-por-ia | lancamento-de-app | roubo-da-mona-lisa | bomba-no-espaco | cartaz-que-fala | objetos-3d (só depois de perguntar)
import fs from "node:fs"; import path from "node:path"; import { RAIZ, arg, chaves } from "./ferramentas.mjs";
const nome = (process.argv[2] ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), de = arg("de", "respira"), modelo = path.join(RAIZ, "exemplos", de), pasta = path.join(RAIZ, "meus-videos", nome);
if (!nome || nome.startsWith("de-")) { console.error("uso: novo.mjs <nome-do-video> --de=<exemplo>"); process.exit(2); }
if (!fs.existsSync(modelo)) { console.error("exemplos: " + fs.readdirSync(path.join(RAIZ, "exemplos")).join(", ")); process.exit(2); } if (fs.existsSync(pasta)) { console.error("Já existe um vídeo com esse nome: meus-videos/" + nome); process.exit(2); }
fs.mkdirSync(pasta, { recursive: true }); for (const f of ["index.html", "cenas.js", "tempos.js", "roteiro.txt", "fala.js", "audio.mjs", "musica.mjs"].filter((f) => fs.existsSync(path.join(modelo, f)))) fs.writeFileSync(path.join(pasta, f), fs.readFileSync(path.join(modelo, f), "utf8").replaceAll("exemplos/" + de, "meus-videos/" + nome).replace(/ \(exemplo\)/, "").replace('"comVoz":true', '"comVoz":false'));   // a narração do exemplo não vem junto
if (fs.existsSync(path.join(modelo, "arte"))) { fs.cpSync(path.join(modelo, "arte"), path.join(pasta, "arte"), { recursive: true }); fs.writeFileSync(path.join(pasta, "fontes.md"), "# De onde veio\n\n## Fatos (duas fontes cada)\n\n| O que o vídeo diz | Onde conferir |\n|---|---|\n\n**Ficou de fora** porque as fontes se contradizem:\n\n## Imagens\n\n| Arquivo em `arte/` | O que é | Direito |\n|---|---|---|\n\n**É desenho, não foto:**\n\n## Legenda pro post, com o crédito das imagens\n"); }
fs.writeFileSync(path.join(pasta, "ficha.md"), `# ${nome}

**Pedido, com as palavras da pessoa:**
**Pra quem é e o que a pessoa deve fazer depois de ver:**
**Marca:** cores, fonte, logo, o que não pode
**Estilo:** ${de}
**Texto aprovado:** ainda não
**Voz:** ainda não perguntei (conectar a ElevenLabs, gravar a própria voz ou sem voz)
**Quer ver o plano antes, ou deixou comigo:** ainda não perguntei
**A ideia em uma linha, e o que ela faz com quem assiste:**

## Plano de cenas

| Frase | O que aparece | O que se mexe o tempo todo | Como vira a próxima |
|---|---|---|---|

## O que já foi decidido

## Rodadas
| Versão | O que mudou | O que a pessoa achou |
|---|---|---|
`); console.log(`criado: meus-videos/${nome}/ (a partir de ${de})`);
console.log(chaves() ? "Voz: a ElevenLabs já está conectada. Pergunte se este vídeo vai com voz gerada, gravada pela pessoa ou sem voz." : "Voz: a ElevenLabs não está conectada. Se ainda não perguntou, pergunte agora se a pessoa quer conectar, gravar a própria voz ou ir sem voz (palavras prontas na seção 0 do /diretor).");

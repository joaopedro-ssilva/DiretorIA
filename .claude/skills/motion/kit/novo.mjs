// Cria a pasta de um vídeo novo a partir de um exemplo:
//   node .claude/skills/motion/kit/novo.mjs <nome-do-video> --de=fala-em-cena       cartaz-que-fala | comodo-psicologia | fala-em-cena | feito-por-ia | lancamento-de-app | vao-interiores
import fs from "node:fs"; import path from "node:path"; import { RAIZ, arg } from "./ferramentas.mjs";
const nome = (process.argv[2] ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), de = arg("de", "fala-em-cena"), modelo = path.join(RAIZ, "exemplos", de), pasta = path.join(RAIZ, "meus-videos", nome);
if (!nome || nome.startsWith("de-")) { console.error("uso: novo.mjs <nome-do-video> --de=<exemplo>"); process.exit(2); }
if (!fs.existsSync(modelo)) { console.error("exemplos: " + fs.readdirSync(path.join(RAIZ, "exemplos")).join(", ")); process.exit(2); } if (fs.existsSync(pasta)) { console.error("Já existe um vídeo com esse nome: meus-videos/" + nome); process.exit(2); }
fs.mkdirSync(pasta, { recursive: true }); for (const f of ["index.html", "cenas.js", "tempos.js", "roteiro.txt", "fala.js", "audio.mjs", "musica.mjs"].filter((f) => fs.existsSync(path.join(modelo, f)))) fs.writeFileSync(path.join(pasta, f), fs.readFileSync(path.join(modelo, f), "utf8").replaceAll("exemplos/" + de, "meus-videos/" + nome).replace(/ \(exemplo\)/, ""));
fs.writeFileSync(path.join(pasta, "ficha.md"), `# ${nome}

**Pedido, com as palavras da pessoa:**
**Pra quem é e o que a pessoa deve fazer depois de ver:**
**Marca:** cores, fonte, logo, o que não pode
**Estilo:** ${de}
**Texto aprovado:** ainda não

## O que já foi decidido

## Rodadas
| Versão | O que mudou | O que a pessoa achou |
|---|---|---|
`); console.log(`criado: meus-videos/${nome}/ (a partir de ${de})`);

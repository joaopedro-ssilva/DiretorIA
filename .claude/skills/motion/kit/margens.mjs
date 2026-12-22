// Mede se algum texto passa da margem de segurança, em qualquer instante. Só pra vídeo feito com lib/camadas.js, em que a câmera aumenta a letra sem ninguém notar.
//   node .claude/skills/motion/kit/margens.mjs <pasta> [--lado=54] [--cima=170] [--baixo=1560]
// Perto dos cortes (0,3 s antes e 0,45 s depois) a câmera está em movimento e o texto pode vazar: esses instantes não contam.
import path from "node:path"; import { pathToFileURL } from "node:url"; import { arg, navegador } from "./ferramentas.mjs";
const lado = +arg("lado", 54), cima = +arg("cima", 170), baixo = +arg("baixo", 1560);
const b = await navegador(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); await p.goto(pathToFileURL(path.resolve(process.argv[2] ?? ".", "index.html")).href + "?render"); await p.waitForFunction("window.pronto", null, { timeout: 30000 });
const r = await p.evaluate(async ({ lado, cima, baixo }) => {
  const ruim = {}, L = PALCO.L; if (!window.CORTES) return { "esta página não usa lib/camadas.js | -": { v: 0, t: 0 } }; for (let t = 0.5; t < DUR; t += 0.2) { if (CORTES.some((c) => t > c - 0.3 && t < c + 0.45)) continue; window.TEXTOS = []; await irPara(t); for (const q of TEXTOS) { const f = [["esquerda", lado - q.x0], ["direita", q.x1 - (L - lado)], ["cima", cima - q.y0], ["baixo", q.y1 - baixo]].filter(([, v]) => v > 1); for (const [onde, v] of f) { const k = q.txt + " | " + onde; if (!ruim[k] || ruim[k].v < v) ruim[k] = { v, t: +t.toFixed(1) }; } } } return ruim;
}, { lado, cima, baixo }); await b.close();
const l = Object.entries(r); for (const [k, q] of l) console.log(`passa ${Math.round(q.v)} px  ${k}  (${q.t} s)`); console.log(l.length ? `${l.length} textos fora da margem` : "todos os textos dentro da margem");

// Passa por todos os instantes do vídeo sem gravar e diz se algo quebra e se o vídeo se mexe de verdade (movimento.mjs). Rodar antes do render final. Leva de 30 s a 2 min, mais em vídeo com muito desenho, e vai mostrando quanto falta.
//   node .claude/skills/motion/kit/testar.mjs <pasta>
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { pathToFileURL } from "node:url"; import { navegador } from "./ferramentas.mjs"; import { daPagina, mostra } from "./movimento.mjs";
const pagina = path.join(path.resolve(process.argv[2] ?? "."), "index.html"); if (!fs.existsSync(pagina)) { console.error("Não achei " + pagina); process.exit(2); }
const nav = await navegador(), erros = new Set(), ABAS = Math.max(1, Math.min(3, os.availableParallelism() - 1)), quebras = {};
async function aba() {
  const p = await nav.newPage({ viewport: { width: 1080, height: 1920 } }); p.on("pageerror", (e) => erros.add("erro na página: " + e.message)); p.on("requestfailed", (r) => erros.add("não abriu: " + decodeURI(r.url()).split("/").slice(-3).join("/")));
  await p.goto(pathToFileURL(pagina).href); try { await p.waitForFunction("window.pronto === true", null, { timeout: 40000 }); } catch { erros.add("a página não ficou pronta em 40 s"); } return p;
}
const abas = [await aba()], n = erros.size ? 0 : await abas[0].evaluate(() => Math.round(DUR * 30)); while (n && abas.length < ABAS) abas.push(await aba());
let prox = 0, feitos = 0, aviso = Date.now();   // as abas pegam blocos de 1 segundo, na ordem, até acabar
await Promise.all(abas.map(async (p) => { while (prox < n) {
  const de = prox, ate = Math.min(n, (prox += 30)), e = await p.evaluate(async ([de, ate]) => { const e = {}; for (let f = de; f < ate; f++) for (const s of [0, 0.25, 0.5]) try { await irPara((f + s) / 30); } catch (x) { (e[x.message] ??= []).push((f + s) / 30); } return e; }, [de, ate]);
  for (const [m, t] of Object.entries(e)) (quebras[m] ??= []).push(...t); feitos += ate - de; if (Date.now() - aviso > 15000) { aviso = Date.now(); console.log(`testando: ${Math.round((100 * feitos) / n)}%`); }
} }));
for (const [m, t] of Object.entries(quebras)) erros.add(`de ${Math.min(...t).toFixed(2)} a ${Math.max(...t).toFixed(2)} s: ${m}`);
if (n && !erros.size) console.log("sem erro de código. Medindo o movimento..."); const vivo = n && !erros.size ? await daPagina(abas) : null; await nav.close();
for (const e of erros) console.log("✗ " + e); console.log(erros.size ? `${erros.size} problema(s)` : `✓ ${n} quadros sem erro`); const bom = !vivo || mostra(vivo); process.exit(erros.size || !bom ? 1 : 0);

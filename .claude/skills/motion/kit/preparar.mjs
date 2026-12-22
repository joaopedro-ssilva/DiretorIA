// Deixa o computador pronto e diz, em português, o que está certo e o que falta. Pode rodar quantas vezes quiser:  npm run preparar
import { spawnSync } from "node:child_process"; import fs from "node:fs"; import path from "node:path"; import { ffmpeg, navegador, chaves, RAIZ } from "./ferramentas.mjs";
let falta = 0; const ok = (m) => console.log("✓ " + m), nao = (m, faz) => { falta++; console.log(`✗ ${m}\n    ${faz}`); };
const [a, b] = process.versions.node.split(".").map(Number); if (a > 20 || (a === 20 && b >= 12)) ok(`Node.js ${process.versions.node}`); else nao(`Node.js ${process.versions.node} é antigo`, "Instale a versão LTS em https://nodejs.org e abra o Claude de novo");
try { const f = ffmpeg(); ok("ffmpeg (junta imagem e som)" + (f === "ffmpeg" ? "" : ", o que veio com o kit")); } catch (e) { nao("ffmpeg não encontrado", e.message); }
let nav; try { nav = await navegador(); } catch (e) {
  const cli = path.join(RAIZ, "node_modules/playwright/cli.js"); if (fs.existsSync(cli)) { console.log("… baixando o navegador que fotografa os vídeos (só na primeira vez, uns 150 MB)"); spawnSync(process.execPath, [cli, "install", "chromium"], { stdio: "inherit", cwd: RAIZ }); try { nav = await navegador(); } catch (e2) { nao("o navegador do kit não abriu", e2.message.split("\n")[0]); } } else nao("falta instalar o kit", e.message);
}
if (nav) { const p = await nav.newPage(); await p.setContent("<canvas></canvas>"); await p.screenshot(); await nav.close(); ok("navegador que fotografa os vídeos"); }
if (chaves()) ok("chave da ElevenLabs encontrada (pra testar: node .claude/skills/motion/kit/voz.mjs conferir)"); else console.log("○ sem chave da ElevenLabs. É opcional: sem ela o vídeo sai sem narração. Passo a passo em guias/3-voz-elevenlabs.md");
console.log(falta ? `\nFalta resolver ${falta} coisa(s). Peça ao Claude: "resolve o que falta no preparar"` : "\nTudo pronto. Diga ao Claude: quero fazer um vídeo"); process.exit(falta ? 1 : 0);

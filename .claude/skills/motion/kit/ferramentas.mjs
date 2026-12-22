// Acha o que o kit usa por baixo: ffmpeg (junta imagem e som) e o navegador (fotografa a animação).
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
export const KIT = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(KIT, "../../../..");
const pede = createRequire(path.join(RAIZ, "package.json"));
let _ff;
export function ffmpeg() {
  if (_ff) return _ff;
  if (!spawnSync("ffmpeg", ["-version"]).error) return (_ff = "ffmpeg");
  try { const p = pede("ffmpeg-static"); if (p && fs.existsSync(p)) return (_ff = p); } catch {}
  throw Error("Falta o ffmpeg. Rode de novo: npm install   (mais em guias/problemas.md)");
}
export async function navegador() {
  let pw; try { pw = pede("playwright"); } catch { throw Error("Falta instalar o kit. Rode: npm install"); }
  const args = ["--allow-file-access-from-files", "--ignore-gpu-blocklist", ...(process.platform === "linux" ? ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"] : ["--enable-gpu-rasterization"])];
  const sistema = "/opt/pw-browsers/chromium";   // a nuvem do Claude Code já traz um navegador aqui
  if (process.platform === "linux" && fs.existsSync(sistema)) return pw.chromium.launch({ executablePath: sistema, args: [...args, "--no-sandbox"] });
  try { return await pw.chromium.launch({ args }); } catch (e) { throw Error("O navegador do kit não abriu. Rode: npx playwright install chromium\n" + e.message.split("\n")[0]); }
}
export const arg = (nome, padrao) => { const a = process.argv.find((x) => x.startsWith(`--${nome}=`)); return a ? a.slice(nome.length + 3) : padrao; };
export const tem = (nome) => process.argv.includes(`--${nome}`);
/* onde a versão final é gravada; a que já existia vai pra pronto/anteriores/ com número */
export function destino(pasta, sufixo, ext) {
  const dir = path.join(pasta, "pronto"), nome = path.basename(pasta) + sufixo, arq = path.join(dir, `${nome}.${ext}`); fs.mkdirSync(dir, { recursive: true });
  if (fs.existsSync(arq)) { const v = path.join(dir, "anteriores"); fs.mkdirSync(v, { recursive: true }); let n = 1; while (fs.existsSync(path.join(v, `${nome}-v${n}.${ext}`))) n++; fs.renameSync(arq, path.join(v, `${nome}-v${n}.${ext}`)); }
  return arq;
}
/* chaves: lê .env.local e .env da raiz. O valor nunca é impresso */
export function chaves() { for (const f of [".env.local", ".env"]) { const p = path.join(RAIZ, f); if (fs.existsSync(p)) process.loadEnvFile(p); } return process.env.ELEVENLABS_API_KEY; }

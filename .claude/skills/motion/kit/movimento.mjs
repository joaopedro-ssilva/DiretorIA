// Mede se o vídeo se mexe de verdade. Acusa trecho parado, começo morto, a mesma cena por tempo demais e corte seco.
//   node .claude/skills/motion/kit/movimento.mjs <pasta>          mede a animação, antes de gravar (o testar.mjs já chama sozinho)
//   node .claude/skills/motion/kit/movimento.mjs <video.mp4>      mede um vídeo pronto (o render.mjs já chama no final)
//
// As réguas saíram de dez vídeos aprovados: neles, no máximo 4% do tempo fica parado, a tela quase nunca é a mesma de 3 segundos antes
// e, no meio da tabela, 3% a 25% da tela muda a cada 0,2 segundo. Um vídeo que só mostra texto entrando não chega nem perto.
import fs from "node:fs"; import path from "node:path"; import { spawn } from "node:child_process"; import { pathToFileURL, fileURLToPath } from "node:url";
import { ffmpeg, navegador, tem } from "./ferramentas.mjs";

const L = 135, A = 240, N = L * A, PASSO = 0.2, BL = 9, BA = 16;   // miniatura em cinza, uma foto a cada 0,2 s, tela dividida em 9 x 16 blocos
const s1 = (t) => t.toFixed(1).replace(".", ","), num = (v) => v.toFixed(1).replace(".", ",");

/* qualquer fonte vira miniatura em cinza pelo ffmpeg */
function cinza(entrada, fotos, filtro = "") {
  return new Promise((ok, nao) => {
    const f = spawn(ffmpeg(), ["-loglevel", "error", ...entrada, "-vf", `${filtro}scale=${L}:${A}:flags=area,format=gray`, "-f", "rawvideo", "-"], { stdio: ["pipe", "pipe", "inherit"] }), p = [];
    f.stdout.on("data", (d) => p.push(d)); f.on("error", nao); f.stdin.on("error", () => {});
    f.on("close", () => { const b = Buffer.concat(p); ok(Array.from({ length: Math.floor(b.length / N) }, (_, i) => b.subarray(i * N, (i + 1) * N))); });
    for (const x of fotos ?? []) f.stdin.write(x); f.stdin.end();
  });
}
const deFotos = (fotos) => cinza(["-f", "image2pipe", "-c:v", "mjpeg", "-i", "-"], fotos);
const mudou = (a, b) => { let n = 0; for (let i = 0; i < N; i++) if (Math.abs(a[i] - b[i]) > 10) n++; return (100 * n) / N; };       // % da tela que mudou
const salto = (a, b) => { let n = 0; for (let i = 0; i < N; i++) n += Math.abs(a[i] - b[i]); return n / N; };                          // tamanho da troca, de 0 a 255
const blocos = (q) => { const r = new Float32Array(BL * BA), w = L / BL, h = A / BA; for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) r[((y / h) | 0) * BL + ((x / w) | 0)] += q[y * L + x] / (w * h); return r; };
const outraCena = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 14) n++; return (100 * n) / a.length; };
/* corte seco é um pulo grande e sozinho: calmo antes e calmo depois. Passagem rápida também pula, mas vários quadros seguidos */
const secos = (q) => { const d = q.slice(1).map((x, i) => salto(q[i], x)); return d.flatMap((v, i) => (v > 45 && Math.max(d[i - 1] ?? 0, d[i + 1] ?? 0) < 0.35 * v ? [i + 1] : [])); };
/* trechos seguidos em que a condição vale: devolve [começo, fim] em segundos */
const trechos = (v, ruim, minimo, soma = 0) => { const r = []; let i0 = -1; for (let i = 0; i <= v.length; i++) if (i < v.length && ruim(v[i])) { if (i0 < 0) i0 = i; } else if (i0 >= 0) { if ((i - i0) * PASSO >= minimo - 1e-6) r.push([i0 * PASSO + soma, i * PASSO + soma]); i0 = -1; } return r; };

/* quadros: miniaturas a cada 0,2 s. cortes: instantes de corte seco, já confirmados */
export function analisa(quadros, cortes = []) {
  const mov = quadros.slice(1).map((q, i) => mudou(quadros[i], q)), bl = quadros.map(blocos), tres = bl.slice(15).map((b, i) => outraCena(bl[i], b)), ordem = [...mov].sort((a, b) => a - b), dur = mov.length * PASSO, meio = ordem[ordem.length >> 1] ?? 0;
  const parados = trechos(mov, (v) => v < 0.35, 1), quieto = (100 * mov.filter((v) => v < 0.35).length) / Math.max(1, mov.length), iguais = trechos(tres, (v) => v < 8, 2, 0).map(([a, b]) => [a, b + 3]), comeco = Math.max(0, ...mov.slice(0, 5)), problemas = [], avisos = [];
  for (const [a, b] of parados) problemas.push(`parado de ${s1(a)} a ${s1(b)} s: nada se mexe na tela. Ponha a câmera andando, o objeto vivo ou a próxima ideia antes`);
  if (!parados.length && quieto > 12) problemas.push(`${Math.round(quieto)}% do vídeo está parado, em pedaços curtos. Nos vídeos bons é no máximo 4%`);
  if (meio < 1.5) problemas.push(`quase nada se mexe: na metade do tempo muda menos de ${num(Math.max(meio, 0.1))}% da tela. Parece apresentação de slides. Falta um objeto que faça o que a frase diz`);
  for (const [a, b] of iguais) problemas.push(`a mesma cena de ${s1(a)} a ${s1(b)} s. Troque o objeto, o enquadramento ou o fundo por volta de ${s1(a + 3)} s`);
  if (comeco < 2) problemas.push("o primeiro segundo está quase parado. É nele que a pessoa decide se fica: comece com alguma coisa já em movimento");
  if (cortes.length) avisos.push(`${cortes.length} corte(s) seco(s), em ${cortes.map(s1).join(", ")} s. Se não foi de propósito, faça uma cena virar a outra`);
  return { problemas, avisos, medidas: { dur, quieto, meio, comeco, iguais: iguais.length, cortes: cortes.length } };
}
export function mostra({ problemas, avisos, medidas: m }) {
  for (const p of problemas) console.log("✗ movimento: " + p); for (const a of avisos) console.log("! movimento: " + a);
  console.log(`${problemas.length ? "Movimento REPROVADO" : "✓ movimento bom"}: ${num(m.quieto)}% do tempo parado, ${num(m.meio)}% da tela mudando a cada 0,2 s, ${m.cortes} corte(s) seco(s) em ${s1(m.dur)} s`);
  return problemas.length === 0;
}
/* animação: fotografa a página. abas = páginas já abertas e prontas */
export async function daPagina(abas) {
  const dur = await abas[0].evaluate(() => DUR), n = Math.floor(dur / PASSO + 1e-6), fotos = Array(n); let prox = 0;
  const foto = async (p, t) => { await p.evaluate((t) => irPara(t), t); return p.screenshot({ type: "jpeg", quality: 70 }); };
  await Promise.all(abas.map(async (p) => { while (prox < n) { const i = prox++; fotos[i] = await foto(p, i * PASSO); } }));
  const quadros = await deFotos(fotos), suspeitos = quadros.slice(1).flatMap((q, i) => (salto(quadros[i], q) > 40 ? [i] : [])), cortes = []; let s = 0;
  await Promise.all(abas.map(async (p) => { while (s < suspeitos.length) { const i = suspeitos[s++], f = []; for (let k = -1; k <= 7; k++) f.push(await foto(p, Math.max(0, Math.min(dur - 0.01, i * PASSO + k / 30)))); for (const k of secos(await deFotos(f))) if (k > 1 && k < 8) cortes.push(i * PASSO + (k - 1) / 30); } }));
  return analisa(quadros, cortes.sort((a, b) => a - b));
}
/* vídeo pronto: lê todos os quadros pra achar corte, e um a cada 0,2 s pro resto */
export async function doVideo(arq) {
  const q = await cinza(["-i", arq], null, "fps=30,");
  return analisa(q.filter((_, i) => i % 6 === 0), secos(q).map((i) => i / 30));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const alvo = path.resolve(process.argv[2] ?? "."); let r;
  if (/\.(mp4|mov|webm)$/i.test(alvo)) { if (!fs.existsSync(alvo)) { console.error("Não achei " + alvo); process.exit(2); } r = await doVideo(alvo); }
  else {
    const pagina = path.join(alvo, "index.html"); if (!fs.existsSync(pagina)) { console.error("Não achei " + pagina); process.exit(2); }
    const nav = await navegador(), abas = await Promise.all([1, 2, 3].map(async () => { const p = await nav.newPage({ viewport: { width: 1080, height: 1920 } }); await p.goto(pathToFileURL(pagina).href); await p.waitForFunction("window.pronto === true", null, { timeout: 40000 }); return p; }));
    r = await daPagina(abas); await nav.close();
  }
  if (tem("json")) console.log(JSON.stringify(r)); else mostra(r); process.exit(r.problemas.length ? 1 : 0);
}

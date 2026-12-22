// Fotografa a animação (index.html da pasta do vídeo) quadro a quadro e monta o MP4.
//
//   node .claude/skills/motion/kit/render.mjs <pasta>                    vídeo inteiro, com som se existir audio/mix.wav
//   ... <pasta> --quadros=0.5,2,4.2 [--colunas=6 --largura=300]          só fotos desses segundos, numa folha: quadros/folha.png
//   ... <pasta> --de=3 --ate=6                                           só um trecho, pra ver movimento (trecho.mp4)
//   ... <pasta> --capa=1.5                                               capa nesse segundo
//   ... <pasta> --rastro=4                                               desfoque de movimento de verdade. Mais lento: só na versão final. Tira de 2 a 17 fotos por
//                                                                        quadro, conforme a velocidade: com poucas, letra rápida vira cópia fantasma
//   ... <pasta> --alfa                                                   fundo transparente (camada.mov), pra usar em editor de vídeo
//   --tamanho=1080x1350   outro formato   |   --abas=2   menos abas, se o computador travar
//
// A página precisa ter: window.DUR (segundos), window.irPara(t) (desenha o instante t) e window.pronto = true.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { pathToFileURL } from "node:url";
import { ffmpeg, navegador, arg, tem, destino } from "./ferramentas.mjs";

const pasta = path.resolve(process.argv[2]?.startsWith("--") || !process.argv[2] ? "." : process.argv[2]), pagina = path.join(pasta, "index.html");
if (!fs.existsSync(pagina)) { console.error(`Não achei ${pagina}`); process.exit(2); }
const FF = ffmpeg(), FPS = +arg("fps", 30), RASTRO = +arg("rastro", 1) > 1 ? 16 : 1, OBTURADOR = 0.7, alfa = tem("alfa"), [W, H] = arg("tamanho", "1080x1920").split("x").map(Number), inicio = Date.now(), erros = new Set();
const nav = await navegador();
async function abre() {
  const p = await (await nav.newContext({ viewport: { width: W, height: H } })).newPage();
  p.on("pageerror", (e) => erros.add(e.message)); p.on("requestfailed", (r) => erros.add("não abriu: " + decodeURI(r.url()).split("/").slice(-2).join("/")));
  await p.goto(pathToFileURL(pagina).href + (alfa ? "?alfa" : ""));
  try { await p.waitForFunction(() => window.pronto === true, null, { timeout: 40000 }); } catch { console.error("A página não ficou pronta.\n" + [...erros].join("\n")); process.exit(1); }
  if (alfa) await p.addStyleTag({ content: "html, body { background: transparent !important; }" });
  return p;
}
const foto = async (p, t, jpeg) => { await p.evaluate((t) => window.irPara(t), t); return p.screenshot(jpeg ? { type: "jpeg", quality: 95 } : { type: "png", omitBackground: alfa }); };
/* rastro sob medida: compara duas fotos em miniatura (1 ponto = 4 pixels). Se alguma borda pulou mais que isso, fotografa também o meio do caminho, e assim por diante */
const miudo = async (lupa, im) => Buffer.from(await lupa.evaluate(async ([b, tipo, l, a]) => { const bm = await createImageBitmap(await (await fetch(`data:image/${tipo};base64,${b}`)).blob(), { resizeWidth: l, resizeHeight: a, resizeQuality: "medium" }), c = new OffscreenCanvas(l, a).getContext("2d", { willReadFrequently: true }); c.drawImage(bm, 0, 0); const d = c.getImageData(0, 0, l, a).data; let s = ""; for (let i = 0; i < d.length; i += 4) s += String.fromCharCode((d[i] * 3 + d[i + 1] * 4 + d[i + 2]) >> 3); return btoa(s); }, [im.toString("base64"), alfa ? "png" : "jpeg", Math.round(W / 4), Math.round(H / 4)]), "base64");
const pulou = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 45 && ++n > 12) return true; return false; };
async function borrado(p, lupa, n) {
  const tira = async (i) => { const im = await foto(p, (n + (OBTURADOR * i) / RASTRO) / FPS, !alfa); return { i, im, m: null }; }, ve = async (q) => (q.m ??= await miudo(lupa, q.im)), fotos = [await tira(0), await tira(RASTRO / 2)];
  if (fotos[0].im.equals(fotos[1].im)) return Array(RASTRO).fill(fotos[0].im); fotos.push(await tira(RASTRO));
  const abreMeio = async (a, b) => { if (b.i - a.i < 2 || !pulou(await ve(a), await ve(b))) return []; const m = await tira((a.i + b.i) / 2); return [...(await abreMeio(a, m)), m, ...(await abreMeio(m, b))]; };
  const todas = [fotos[0], ...(await abreMeio(fotos[0], fotos[1])), fotos[1], ...(await abreMeio(fotos[1], fotos[2])), fotos[2]]; contas.fotos += todas.length; contas.quadros++;
  return Array.from({ length: RASTRO }, (_, s) => todas.reduce((m, q) => (Math.abs(q.i - s - 0.5) < Math.abs(m.i - s - 0.5) ? q : m)).im);
}
const contas = { fotos: 0, quadros: 0 };
const p0 = await abre(), DUR = await p0.evaluate(() => window.DUR);

if (arg("capa")) { const f = destino(pasta, "-capa", "png"); fs.writeFileSync(f, await foto(p0, +arg("capa"))); console.log("capa:", f); }
else if (arg("quadros")) {
  const dir = path.join(pasta, "quadros"), ts = arg("quadros").split(",").map(Number); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  for (let i = 0; i < ts.length; i++) fs.writeFileSync(path.join(dir, `q${String(i + 1).padStart(3, "0")}.png`), await foto(p0, ts[i]));
  const col = Math.min(ts.length, +arg("colunas", 6)), folha = path.join(dir, "folha.png");
  spawnSync(FF, ["-y", "-loglevel", "error", "-framerate", "1", "-i", path.join(dir, "q%03d.png"), "-vf", `scale=${arg("largura", 300)}:-1,tile=${col}x${Math.ceil(ts.length / col)}:padding=6:color=0x3a3a3a`, "-frames:v", "1", folha], { stdio: "inherit" }); console.log("folha:", folha);
} else {
  const de = +arg("de", 0), ate = +arg("ate", DUR), trecho = de > 0 || ate < DUR, n0 = Math.round(de * FPS), n1 = Math.round(ate * FPS), total = n1 - n0;
  const abas = Math.max(1, Math.min(+arg("abas", Math.max(1, Math.min(4, Math.floor(os.cpus().length / 2)))), Math.ceil(total / 30))), ext = alfa ? "mov" : "mp4", tmp = path.join(pasta, ".render"), mudo = path.join(pasta, alfa ? "camada.mov" : trecho ? "trecho.mp4" : ".mudo.mp4");
  fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp);
  const codec = alfa ? ["-c:v", "prores_ks", "-profile:v", "4444", "-pix_fmt", "yuva444p10le"] : ["-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p", "-color_range", "tv", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-movflags", "+faststart"];
  const passos = [...(RASTRO > 1 ? [`tmix=frames=${RASTRO},select='eq(mod(n,${RASTRO}),${RASTRO - 1})',setpts=N/(${FPS}*TB)`] : []), ...(alfa ? [] : ["scale=out_range=tv:out_color_matrix=bt709:flags=bicubic+accurate_rnd+full_chroma_int,format=yuv420p"])], filtro = passos.length ? ["-vf", passos.join(",")] : [];   // a conversão de cor garante que o laranja pedido saia laranja
  console.log(`${total} quadros, ${abas} aba(s)`); let feitos = 0;
  const partes = await Promise.all(Array.from({ length: abas }, async (_, k) => {
    const a = n0 + Math.floor((total * k) / abas), b = n0 + Math.floor((total * (k + 1)) / abas), p = k ? await abre() : p0, lupa = RASTRO > 1 ? await p.context().newPage() : null, arq = path.join(tmp, `p${k}.${ext}`);
    const f = spawn(FF, ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS * RASTRO), "-c:v", alfa ? "png" : "mjpeg", "-i", "-", ...filtro, ...codec, "-r", String(FPS), arq], { stdio: ["pipe", "inherit", "inherit"] }), fim = new Promise((ok) => f.on("close", ok));
    for (let n = a; n < b; n++) {
      for (const im of RASTRO > 1 ? await borrado(p, lupa, n) : [await foto(p, n / FPS, !alfa)]) if (!f.stdin.write(im)) await new Promise((ok) => f.stdin.once("drain", ok));
      if (++feitos % 90 === 0) { const seg = (Date.now() - inicio) / 1000; console.log(`${Math.round((100 * feitos) / total)}% pronto, faltam uns ${Math.max(1, Math.round((seg / feitos) * (total - feitos)))} s`); }
    }
    f.stdin.end(); await fim; return arq;
  }));
  const lista = path.join(tmp, "lista.txt"); fs.writeFileSync(lista, partes.map((p) => `file '${p.replace(/\\/g, "/").replace(/'/g, "'\\''")}'`).join("\n"));
  spawnSync(FF, ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lista, "-c", "copy", mudo], { stdio: "inherit" }); fs.rmSync(tmp, { recursive: true, force: true });
  if (alfa || trecho) console.log("gravou:", mudo);
  else {
    const junta = (som, sufixo) => { const f = destino(pasta, sufixo, "mp4"); spawnSync(FF, ["-y", "-loglevel", "error", "-i", mudo, ...(som ? ["-i", som, "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-shortest"] : []), "-c:v", "copy", "-movflags", "+faststart", f], { stdio: "inherit" }); console.log("vídeo:", f); };
    const mix = path.join(pasta, "audio/mix.wav"), sem = path.join(pasta, "audio/sem-musica.wav"); if (fs.existsSync(mix)) { junta(mix, ""); if (fs.existsSync(sem)) junta(sem, "-sem-musica"); } else junta(null, ""); fs.rmSync(mudo);
  }
  console.log(`tempo: ${Math.round((Date.now() - inicio) / 1000)} s${contas.quadros ? `, ${(contas.fotos / contas.quadros).toFixed(1)} fotos por quadro com movimento` : ""}`);
}
await nav.close(); if (erros.size) { console.log("PROBLEMAS NA PÁGINA:\n" + [...erros].join("\n")); process.exitCode = 1; }

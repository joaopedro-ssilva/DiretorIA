// Foto e pintura antiga pro seu vídeo: acha em domínio público, baixa anotando o crédito, recorta o fundo e dá cara de época.
//
//   node .claude/skills/motion/kit/foto.mjs buscar "mona lisa louvre 1911" [--nasa]          só domínio público e CC0 (Wikimedia Commons ou NASA). Em inglês acha mais
//   node .claude/skills/motion/kit/foto.mjs baixar <link da página> <pasta> --nome=parede    grava arte/originais/parede.jpg e anota origem e licença em arte/CREDITOS.md
//   node .claude/skills/motion/kit/foto.mjs tratar <pasta> parede --tom=antigo               grava arte/parede.webp, pronta pra cena
//   node .claude/skills/motion/kit/foto.mjs recortar <pasta> homem --pessoa --tom=antigo     igual, e tira o fundo. Sem --pessoa é pra objeto, prédio, animal
//                                                     Na 1ª vez baixa uns 320 MB. Roda no seu computador, não custa nada
//
//   Opções de tratar e recortar:
//     --tom=natural|antigo|cinza|ouro|noite    cor da foto (antigo: preto quente e branco creme)      --largura=1500      --contraste=1.12  --brilho=0
//     --grao=6        ruído de filme; 0 tira    --corte=0.1,0,0.9,1    pedaço que interessa: esquerda, cima, direita, baixo, de 0 a 1      --saida=outro-nome
// A foto original nunca é alterada. Sem foto na internet? Ponha a sua em arte/originais/ e siga do "tratar" em diante.
import fs from "node:fs"; import path from "node:path"; import { createHash } from "node:crypto"; import { spawnSync } from "node:child_process"; import { pathToFileURL } from "node:url"; import { RAIZ, arg, tem, ffmpeg, navegador } from "./ferramentas.mjs";
if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY) process.exit(spawnSync(process.execPath, process.argv.slice(1), { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1", NODE_NO_WARNINGS: "1" } }).status ?? 1);   // nuvem do Claude Code
const [acao, a, b] = process.argv.slice(2).filter((x) => !x.startsWith("--")), AGENTE = { "User-Agent": "kit-de-video/1.0" }, COMMONS = "https://commons.wikimedia.org", sair = (m, c = 1) => { console.error(m); process.exit(c); };
const abre = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&"), semTag = (s) => abre(s.replace(/<style[\s\S]*?<\/style>|<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const espera = (s) => new Promise((ok) => setTimeout(ok, s * 1000));
async function pega(url, jeito = "text") {
  for (let vez = 1; ; vez++) {
    const r = await fetch(url, { headers: AGENTE }).catch((e) => sair("Sem internet ou site bloqueado: " + new URL(url).host + " (" + (e.cause?.code ?? e.message) + ")")), d = r.ok ? await r[jeito]() : null, cheio = r.status === 429 || (jeito === "text" && /Search is currently too busy/.test(d ?? ""));
    if (cheio && vez < 4) { console.log("… o site está ocupado, tentando de novo"); await espera(6 * vez); continue; } if (cheio) sair("O site está ocupado ou pediu pra esperar. Tente de novo em alguns minutos."); if (!r.ok) sair(`Não abriu (${r.status}): ${url}`); return d;
  }
}

/* ---- buscar ---- */
async function buscar(q) {
  if (!q) sair('uso: foto.mjs buscar "palavras em inglês" [--nasa]', 2);
  if (tem("nasa")) { const d = await pega("https://images-api.nasa.gov/search?media_type=image&page_size=12&q=" + encodeURIComponent(q), "json"); for (const { data: [i] } of d.collection.items) console.log(`${i.title.slice(0, 90)}  (${(i.date_created ?? "").slice(0, 4)}${i.secondary_creator || i.photographer ? ", " + (i.secondary_creator || i.photographer) : ""})\n   https://images.nasa.gov/details/${encodeURIComponent(i.nasa_id)}`); if (!d.collection.items.length) console.log("nada encontrado"); return; }
  const h = await pega(`${COMMONS}/w/index.php?title=Special:Search&ns6=1&limit=24&search=${encodeURIComponent(q + " haslicense:unrestricted")}`), vistos = new Set();   // haslicense:unrestricted = domínio público e CC0
  for (const bloco of h.split('<li class="mw-search-result').slice(1)) { const nome = abre(bloco.match(/title="(File:[^"]+)"/)?.[1] ?? ""); if (!/\.(jpe?g|png|tiff?|webp)$/i.test(nome) || vistos.has(nome)) continue; vistos.add(nome); const w = bloco.match(/data-file-width="(\d+)"/)?.[1], h2 = bloco.match(/data-file-height="(\d+)"/)?.[1]; console.log(`${nome.slice(5)}${w ? `  (${w} x ${h2}${+w < 700 ? ", pequena: só serve de detalhe" : ""})` : ""}\n   ${COMMONS}/wiki/${encodeURI(nome.replaceAll(" ", "_")).replaceAll("?", "%3F")}`); }
  console.log(vistos.size ? "\nAbra os links, escolha a foto e baixe com: foto.mjs baixar <link> <pasta> --nome=..." : "nada encontrado. Tente em inglês, com menos palavras ou com o ano");
}

/* ---- baixar ---- */
async function baixar(link, pasta) {
  const nome = arg("nome"); if (!link || !pasta || !nome) sair("uso: foto.mjs baixar <link da página> <pasta> --nome=<nome curto>", 2); const dir = path.join(pasta, "arte/originais"); fs.mkdirSync(dir, { recursive: true }); let url, info;
  if (/images\.nasa\.gov\/details\//.test(link)) {
    const id = decodeURIComponent(link.split("/details/")[1].split(/[?#]/)[0]), l = (await pega("https://images-api.nasa.gov/asset/" + encodeURIComponent(id), "json")).collection.items.map((i) => i.href.replace("http:", "https:")).filter((u) => /\.(jpe?g|png)$/i.test(u)); url = l.find((u) => /~large/.test(u)) ?? l.find((u) => /~orig/.test(u)) ?? l[0]; if (!url) sair("Essa página não tem foto em JPG ou PNG"); info = { titulo: id, autor: "NASA", licenca: "Uso livre pelas regras da NASA (conferir na página se há nome de outra empresa ou ©)" };
  } else {
    const pag = link.startsWith("File:") ? `${COMMONS}/wiki/${encodeURI(link.replaceAll(" ", "_"))}` : link; if (!pag.startsWith(COMMONS + "/wiki/File:")) sair("Só sei baixar de páginas commons.wikimedia.org/wiki/File:... e images.nasa.gov/details/...\nDe outro lugar: baixe pelo navegador, ponha em arte/originais/ e anote a origem em arte/CREDITOS.md");
    const h = abre(await pega(pag)), lics = [...new Set([...h.matchAll(/licensetpl_short"[^>]*>([^<]+)</g)].map((m) => m[1].trim()))], livre = lics.filter((l) => /^(public domain|cc0|pd|no restrictions)/i.test(l)); if (!livre.length) sair(`Licença desta foto: ${lics.join(", ") || "não achei"}. Não é domínio público: escolha outra, ou siga o que a licença pede. Nada foi baixado.`);
    const orig = h.match(/class="fullImageLink"[^>]*><a href="([^"?]+)/)?.[1], larg = +(h.match(/data-file-width="(\d+)"/)?.[1] ?? 0), minis = [...new Set([...h.matchAll(/https:\/\/[^"\s?]+\/thumb\/[^"\s?]+\/(?:[a-z0-9]+-)*(\d+)px-[^"\s?]+/g)].filter((m) => orig && m[0].includes(orig.split("/").pop())).map((m) => [+m[1], m[0]]))].sort((x, y) => y[0] - x[0]);
    url = /\.(jpe?g|png|webp)$/i.test(orig ?? "") && larg <= 4200 ? orig : (minis.find(([w]) => w <= 3840)?.[1] ?? orig); info = { titulo: decodeURIComponent(pag.split("/File:")[1]).replaceAll("_", " "), autor: semTag(h.match(/id="fileinfotpl_aut"[\s\S]*?<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/)?.[1] ?? "").replace(/^(.+?) \1$/, "$1").slice(0, 120) || "não informado", licenca: livre.join(", ") }; link = pag;
  }
  const ext = url.match(/\.(jpe?g|png|webp|tiff?)$/i)?.[1].toLowerCase().replace("jpeg", "jpg") ?? "jpg", arq = path.join(dir, `${nome}.${ext}`); if (fs.existsSync(arq)) sair("Já existe " + arq + ". Use outro --nome"); fs.writeFileSync(arq, Buffer.from(await pega(url, "arrayBuffer")));
  const cred = path.join(pasta, "arte/CREDITOS.md"); if (!fs.existsSync(cred)) fs.writeFileSync(cred, "# De onde veio cada imagem\n\nVai na legenda do post, não dentro do vídeo.\n\n| Arquivo | Título | Autor | Licença | Página |\n|---|---|---|---|---|\n"); fs.appendFileSync(cred, `| \`${nome}\` | ${info.titulo.replaceAll("|", "/")} | ${info.autor.replaceAll("|", "/")} | ${info.licenca} | ${link} |\n`);
  console.log(`gravou ${arq} (${(fs.statSync(arq).size / 1e6).toFixed(1)} MB)\nautor: ${info.autor}\nlicença: ${info.licenca}\nanotado em ${cred}`);
}

/* ---- recorte: redes que separam o assunto do fundo (IS-Net pra objeto, U2-Net pra gente, as duas com código em Apache 2.0), rodando no computador da pessoa ---- */
const CASA = path.join(RAIZ, ".recorte"), REDES = { objeto: { arq: "isnet-general-use.onnx", N: 1024, m: [0.5, 0.5, 0.5], d: [1, 1, 1], selo: "60920e99c45464f2ba57bee2ad08c919a52bbf852739e96947fbb4358c0d964a" }, pessoa: { arq: "u2net_human_seg.onnx", N: 320, m: [0.485, 0.456, 0.406], d: [0.229, 0.224, 0.225], selo: "01eb6a29a5c4d8edb30b56adad9bb3a2a0535338e480724a213e0acfd2d1c73c" } };
async function mascara(arq) {
  const R = REDES[tem("pessoa") ? "pessoa" : "objeto"], MODELO = path.join(CASA, R.arq), N = R.N; fs.mkdirSync(CASA, { recursive: true }); const motor = path.join(CASA, "node_modules/onnxruntime-web/dist/ort.node.min.mjs");
  if (!fs.existsSync(motor)) { console.log("… instalando o motor de recorte (só na primeira vez)"); if (!fs.existsSync(path.join(CASA, "package.json"))) fs.writeFileSync(path.join(CASA, "package.json"), '{ "private": true }\n'); spawnSync("npm", ["install", "--no-audit", "--no-fund", "onnxruntime-web@1.31.1"], { cwd: CASA, stdio: "ignore", shell: process.platform === "win32" }); if (!fs.existsSync(motor)) sair("Não consegui instalar o motor de recorte. Alternativa: recorte no celular ou num site, salve em PNG transparente em arte/originais/ e use o tratar"); }
  if (!fs.existsSync(MODELO)) { console.log("… baixando o modelo de recorte, 180 MB (só na primeira vez)"); const d = Buffer.from(await pega("https://github.com/danielgatis/rembg/releases/download/v0.0.0/" + R.arq, "arrayBuffer")); if (createHash("sha256").update(d).digest("hex") !== R.selo) sair("O modelo baixado veio diferente do esperado. Não usei. Tente de novo mais tarde"); fs.writeFileSync(MODELO, d); }
  const cru = spawnSync(ffmpeg(), ["-v", "error", "-i", arq, "-vf", `scale=${N}:${N}:flags=lanczos`, "-frames:v", "1", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], { maxBuffer: 1 << 26 }).stdout, x = new Float32Array(3 * N * N); let mx = 1; for (const v of cru) if (v > mx) mx = v; for (let i = 0; i < N * N; i++) for (let c = 0; c < 3; c++) x[c * N * N + i] = (cru[i * 3 + c] / mx - R.m[c]) / R.d[c];
  const ort = await import(pathToFileURL(motor)), s = await ort.InferenceSession.create(fs.readFileSync(MODELO)), r = (await s.run({ [s.inputNames[0]]: new ort.Tensor("float32", x, [1, 3, N, N]) }))[s.outputNames[0]].data.subarray(0, N * N); let lo = Infinity, hi = -Infinity; for (const v of r) { if (v < lo) lo = v; if (v > hi) hi = v; }
  return { N, m: Buffer.from(Uint8Array.from(r, (v) => Math.max(0, Math.min(255, (((v - lo) / (hi - lo)) * 255 - 30) * 1.25)))).toString("base64") };
}

/* ---- tratar: cor, contraste, grão, tamanho. Tudo no navegador do kit ---- */
const TONS = {   // o cinza da foto vira cor: [quanto de luz, cor]
  natural: null, cinza: [[0, [12, 12, 13]], [128, [122, 122, 122]], [255, [246, 246, 244]]], antigo: [[0, [16, 12, 11]], [128, [126, 118, 108]], [255, [250, 243, 230]]],
  ouro: [[0, [18, 8, 3]], [60, [66, 34, 10]], [120, [150, 94, 30]], [180, [218, 164, 70]], [230, [250, 220, 142]], [255, [255, 246, 214]]], noite: [[0, [4, 8, 20]], [128, [52, 88, 124]], [255, [214, 234, 246]]],
};
async function tratar(pasta, nome, recorta) {
  const dir = path.join(pasta ?? ".", "arte/originais"), arq = fs.existsSync(dir) && fs.readdirSync(dir).find((f) => path.parse(f).name === nome); if (!nome || !arq) sair(`Não achei "${nome}" em ${dir}. Lá tem: ${fs.existsSync(dir) ? fs.readdirSync(dir).join(", ") : "nada"}`, 2); const tom = arg("tom", "natural"); if (!(tom in TONS)) sair("tons: " + Object.keys(TONS).join(", "), 2);
  let p = path.join(dir, arq); const m = recorta ? await mascara(p) : null; if (/\.tiff?$/i.test(arq)) { const j = path.join(dir, nome + "-aberto.png"); spawnSync(ffmpeg(), ["-v", "error", "-y", "-i", p, j]); p = j; }
  const nav = await navegador(), pg = await nav.newPage(), r = await pg.evaluate(async ({ src, m, tom, L, con, bri, grao, corte }) => {
    const i = new Image(); i.src = src; await i.decode(); const [x0, y0, x1, y1] = corte, w = i.width * (x1 - x0), h = i.height * (y1 - y0), W = Math.min(L, Math.round(w * 2.6)), H = Math.round((h * W) / w), c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.drawImage(i, i.width * x0, i.height * y0, w, h, 0, 0, W, H);
    if (m) { const n = m.N, b = atob(m.m), q = document.createElement("canvas"); q.width = q.height = n; const k = q.getContext("2d"), d = k.createImageData(n, n); for (let j = 0; j < b.length; j++) d.data[j * 4 + 3] = b.charCodeAt(j); k.putImageData(d, 0, 0); g.globalCompositeOperation = "destination-in"; g.drawImage(q, n * x0, n * y0, n * (x1 - x0), n * (y1 - y0), 0, 0, W, H); }
    const d = g.getImageData(0, 0, W, H), D = d.data, curva = tom && [0, 1, 2].map((k) => Uint8ClampedArray.from({ length: 256 }, (_, v) => { let n = 1; while (n < tom.length - 1 && v > tom[n][0]) n++; const [a, ca] = tom[n - 1], [z, cz] = tom[n]; return ca[k] + ((v - a) / (z - a)) * (cz[k] - ca[k]); })); let s = 7; const acaso = () => (s = (s * 16807) % 2147483647) / 2147483647; let cheio = 0;
    for (let j = 0; j < D.length; j += 4) { const e = (v) => Math.max(0, Math.min(255, (v - 122) * con + 122 + bri)), ru = (acaso() + acaso() + acaso() - 1.5) * 1.6 * grao; if (D[j + 3] > 128) cheio++; if (curva) { const v = Math.round(e(D[j] * 0.299 + D[j + 1] * 0.587 + D[j + 2] * 0.114)); for (let k = 0; k < 3; k++) D[j + k] = curva[k][v] + ru; } else for (let k = 0; k < 3; k++) D[j + k] = e(D[j + k]) + ru; }
    g.putImageData(d, 0, 0); return { W, H, cheio: cheio / (W * H), url: c.toDataURL("image/webp", 0.86) };
  }, { src: `data:image/${path.extname(p).slice(1).replace("jpg", "jpeg")};base64,` + fs.readFileSync(p).toString("base64"), m, tom: TONS[tom], L: +arg("largura", 1500), con: +arg("contraste", tom === "natural" ? 1.04 : 1.12), bri: +arg("brilho", 0), grao: +arg("grao", 6), corte: arg("corte", "0,0,1,1").split(",").map(Number) }); await nav.close();
  const saida = path.join(pasta, "arte", arg("saida", nome) + ".webp"); fs.writeFileSync(saida, Buffer.from(r.url.split(",")[1], "base64")); console.log(`gravou ${saida} (${r.W} x ${r.H})${recorta ? `\nsobrou ${Math.round(r.cheio * 100)}% da foto depois do recorte: abra e olhe as bordas, cabelo e mão são onde mais erra` : ""}`);
}
if (acao === "buscar") await buscar(a); else if (acao === "baixar") await baixar(a, b); else if (acao === "tratar") await tratar(a, b, false); else if (acao === "recortar") await tratar(a, b, true); else sair('uso: foto.mjs buscar "..." | baixar <link> <pasta> --nome=... | tratar <pasta> <nome> | recortar <pasta> <nome>', 2);

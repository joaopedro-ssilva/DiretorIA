// Mesa de som: junta voz, música e efeitos, com cada efeito posto pelo PICO (a batida do som cai no
// instante da cena, não no começo do arquivo) e todo volume medido em relação à voz.
//
//   import { mixar } from "../../.claude/skills/motion/kit/mesa.mjs";
//   mixar({ aqui, dur, voz, musica, sons })
//     voz     "audio/voz.wav" (opcional: sem voz, a referência de volume é fixa)
//     musica  { arq, ini, vel, db, abafa: [[t0, t1, db]], fim, cauda }      fim = onde ela sai de cena, em "cauda" segundos (0,6)
//               ini = segundo da música que cai no zero do vídeo; vel = andamento novo / antigo (desacelera
//               junto com o tom, no estilo "slowed"); abafa = trechos em que ela fica atrás da porta
//     sons    [arquivo, instante, dB, { de, ate, pico, fim, lado, sala }]
//               de/ate = pedaço do arquivo (s); pico = onde bate dentro do pedaço (sem isso, mede sozinho);
//               fim = corta com fade neste instante do vídeo; lado = -1 esquerda a 1 direita; sala = 0 a 1, quanto ecoa num espaço grande
//     somVivo quanto a música abaixa enquanto alguém fala (0,5 = metade). Com voz, ela também perde 5 dB na faixa da fala
//   Grava audio/mix.wav (tudo), audio/sem-musica.wav (sem música, pro áudio em alta do aplicativo) e devolve as medidas.
// Volumes: 0 dB = tão forte quanto a voz. Efeito de ação perto de -6, detalhe perto de -16, música atrás de voz perto de -8.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { ffmpeg, KIT } from "./ferramentas.mjs";

const SR = 48000, FF = ffmpeg(), SONS = path.join(KIT, "sons"), g = (db) => 10 ** (db / 20), dB = (v) => 20 * Math.log10(v + 1e-9);
function ler(arq, { de = 0, ate, af } = {}) {
  const r = spawnSync(FF, ["-v", "error", "-ss", String(de), ...(ate ? ["-t", String(ate - de)] : []), "-i", arq, ...(af ? ["-af", af] : []), "-ac", "2", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 30 });
  if (r.status || !r.stdout.length) throw Error("não abriu: " + arq + " " + r.stderr);
  return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length));
}
/* energia em janelas de 10 ms; o pico é a janela mais forte e a força é a média de 50 ms em volta dela */
function medir(x) { const j = SR * 0.01, n = Math.floor(x.length / 2 / j) || 1, e = new Float64Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let k = i * j * 2; k < (i + 1) * j * 2 && k < x.length; k++) s += x[k] * x[k]; e[i] = s / (j * 2); } let p = 0; for (let i = 0; i < n; i++) if (e[i] > e[p]) p = i; let s = 0, c = 0; for (let i = Math.max(0, p - 2); i <= Math.min(n - 1, p + 2); i++) { s += e[i]; c++; } return { e, pico: p * 0.01, forca: Math.sqrt(s / c) }; }
const rms = (x) => { let s = 0; for (const v of x) s += v * v; return Math.sqrt(s / x.length); };
function gravar(x, arq, lufs) {
  const cru = Buffer.from(x.buffer, x.byteOffset, x.byteLength), ent = ["-f", "f32le", "-ar", String(SR), "-ac", "2", "-i", "-"];
  const mede = (af) => +spawnSync(FF, ["-hide_banner", ...ent, "-af", af + "ebur128", "-f", "null", "-"], { input: cru, maxBuffer: 1 << 28 }).stderr.toString().match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s+-?[\d.]+ LUFS)/)[1];
  const teto = "alimiter=limit=0.72:attack=4:release=90:level=0"; let v = lufs - mede("");
  for (let i = 0; i < 2; i++) v += lufs - mede(`volume=${v}dB,${teto},`);
  const r = spawnSync(FF, ["-v", "error", "-y", ...ent, "-af", `volume=${v}dB,${teto}`, "-c:a", "pcm_s16le", arq], { input: cru, stdio: ["pipe", "inherit", "inherit"] });
  if (r.status) throw Error("ffmpeg não gravou " + arq);
}
/* SALA: reverberação de Schroeder (pentes + passa-tudo), com atrasos diferentes de cada lado pra abrir o estéreo */
function sala(x) {
  const n = x.length / 2, o = new Float32Array(x.length);
  for (const c of [0, 1]) {
    const e = new Float32Array(n), y = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const v = x[2 * i + c]; ph += (v - ph) * 0.03; e[i] = v - ph; }   // sem grave: eco de grave vira lama
    for (const d0 of [1694, 1760, 1623, 1548, 1476, 1390]) { const d = d0 + c * 25, b = new Float32Array(d); let p = 0, f = 0; for (let i = 0; i < n; i++) { const v = b[p]; f += (v - f) * 0.62; b[p] = e[i] + f * 0.86; y[i] += v / 6; if (++p === d) p = 0; } }
    for (const d0 of [605, 480, 371, 245]) { const d = d0 + c * 25, b = new Float32Array(d); let p = 0; for (let i = 0; i < n; i++) { const v = b[p], w = y[i]; b[p] = w + v * 0.5; y[i] = v - w * 0.5; if (++p === d) p = 0; } }
    for (let i = 0; i < n; i++) o[2 * i + c] = y[i];
  }
  return o;
}
export function mixar({ aqui, dur, voz, musica, sons = [], lufs = -14, somVivo = 0.5 }) {
  const N = Math.round(dur * SR), bus = () => new Float32Array(N * 2), V = bus(), M = bus(), E = bus(), Z = bus(), acha = (a) => [path.resolve(aqui, a), path.join(SONS, a)].find((p) => fs.existsSync(p)) || (() => { throw Error("som não existe: " + a); })();
  let base = g(-20);
  if (voz) { const x = ler(acha(voz)); V.set(x.subarray(0, N * 2)); const { e } = medir(x), fala = [...e].filter((v) => v > 1e-5); base = Math.sqrt(fala.reduce((a, b) => a + b, 0) / fala.length); }
  for (const [arq, t, db, o = {}] of sons) {
    const x = ler(acha(arq), o), m = medir(x), ini = Math.round((t - (o.pico ?? m.pico)) * SR), v = base * g(db) / m.forca, F = (o.fim ?? 1e9) * SR, ent = o.de ? 0.012 * SR : 1;
    for (let i = Math.max(0, -ini); i < x.length / 2 && i + ini < N; i++) { const a = Math.min(1, i / ent, Math.max(0, (F - i - ini) / (0.12 * SR) + 1), (x.length / 2 - i) / 400); for (const c of [0, 1]) { const s = x[2 * i + c] * v * a * (o.lado ? Math.min(1, 1 + (c ? o.lado : -o.lado)) : 1); E[2 * (i + ini) + c] += s; if (o.sala) Z[2 * (i + ini) + c] += s * o.sala; } }
  }
  if (sons.some((s) => s[3]?.sala)) { const z = sala(Z); for (let i = 0; i < E.length; i++) E[i] += z[i] * 1.6; }
  if (musica) {
    const { arq, ini = 0, vel = 1, db = -8, abafa = [], fim: sai = 1e9, cauda = 0.6 } = musica, r = +spawnSync(FF, ["-hide_banner", "-i", acha(arq)]).stderr.toString().match(/Audio:.*?(\d+) Hz/)[1], lento = `asetrate=${Math.round(r * vel)},aresample=${SR}${voz ? ",equalizer=f=2000:t=q:w=0.7:g=-5" : ""}`, op = { de: ini, ate: ini + dur * vel + 0.5 };
    const c = ler(acha(arq), { ...op, af: lento }), f = ler(acha(arq), { ...op, af: `${lento},lowpass=f=340,lowpass=f=340` }), v = base * g(db) / rms(c);
    /* a música abaixa um pouco (somVivo) enquanto alguém fala e volta entre as frases */
    const env = medir(V).e; let d = 0;
    for (let i = 0; i < N && 2 * i + 1 < c.length; i++) {
      const t = i / SR, alvo = Math.min(1, Math.sqrt(env[Math.floor(t * 100)] || 0) / base); d += (alvo - d) * (alvo > d ? 1 / (0.03 * SR) : 1 / (0.25 * SR));
      let a = 0, va = 1; for (const [t0, t1, dv = 0] of abafa) { const k = Math.min(1, Math.max(0, (t - t0) / 0.12), 1) * (t < t1 ? 1 : Math.max(0, 1 - (t - t1) / 0.03)); if (k > a) { a = k; va = g(dv); } }
      const fim = Math.min(1, (dur - t) / 0.45, t / 0.02) * Math.max(0, Math.min(1, 1 - (t - sai) / cauda)) ** 2, w = v * (1 - somVivo * d) * fim; for (const k of [0, 1]) M[2 * i + k] = (c[2 * i + k] * (1 - a) + f[2 * i + k] * a * va * 1.3) * w;
    }
  }
  const soma = (...b) => { const o = bus(); for (const x of b) for (let i = 0; i < o.length; i++) o[i] += x[i]; return o; }, pasta = path.join(aqui, "audio"); fs.mkdirSync(pasta, { recursive: true });
  gravar(soma(V, E), path.join(pasta, "sem-musica.wav"), lufs); if (musica) gravar(soma(V, E, M), path.join(pasta, "mix.wav"), lufs); else fs.copyFileSync(path.join(pasta, "sem-musica.wav"), path.join(pasta, "mix.wav"));
  const d = { voz: dB(rms(V)), musica: dB(rms(M)), efeitos: dB(rms(E)), fundo: dB(rms(soma(E, M))) }; if (voz) d.fundoAbaixoDaVoz = d.voz - d.fundo; else delete d.voz; if (!musica) delete d.musica; return Object.fromEntries(Object.entries(d).map(([k, v]) => [k, +v.toFixed(1)]));
}

// Acha o BPM e os tempos de bumbo de uma música ou vídeo, pra cortar na batida.
// Uso: node .claude/skills/motion/kit/batida.mjs <arquivo> [--de=0] [--ate=30]
//
// Imprime: BPM provável (5 candidatos), duração de uma batida, tempos dos bumbos,
// e o volume a cada meio segundo (acha intro, queda, corte e cauda da música).
// Não substitui o ouvido:
// confirmar a virada principal ouvindo.
import { spawnSync } from "node:child_process"; import { ffmpeg } from "./ferramentas.mjs";

const arq = process.argv[2];
if (!arq) { console.error("uso: node batida.mjs <arquivo> [--de=0] [--ate=30]"); process.exit(2); }
const arg = (n, p) => { const a = process.argv.find((x) => x.startsWith(`--${n}=`)); return a ? +a.split("=")[1] : p; };
const de = arg("de", 0), ate = arg("ate", 0);

const SR = 11025, H = 110, dt = H / SR; // janela de ~10ms
const ff = spawnSync(ffmpeg(), ["-v", "error", "-ss", String(de), ...(ate ? ["-to", String(ate)] : []), "-i", arq,
  "-vn", "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 30 });
if (ff.status !== 0) { console.error(String(ff.stderr)); process.exit(1); }
const x = new Float32Array(ff.stdout.buffer, ff.stdout.byteOffset, Math.floor(ff.stdout.length / 4));
const N = Math.floor(x.length / H);

// envelope do grave (bumbo) por um passa-baixa simples, e envelope cheio
let lp = 0; const grave = new Float32Array(N), cheio = new Float32Array(N);
for (let i = 0; i < N; i++) {
  let e = 0, f = 0;
  for (let j = 0; j < H; j++) { const s = x[i * H + j]; lp += 0.06 * (s - lp); e += lp * lp; f += s * s; }
  grave[i] = Math.sqrt(e / H); cheio[i] = Math.sqrt(f / H);
}
const ataque = new Float32Array(N);
for (let i = 1; i < N; i++) ataque[i] = Math.max(0, grave[i] - grave[i - 1]);

// autocorrelação do ataque entre 70 e 180 BPM: soma 1, 2, 3, 4 e 8 batidas, porque bumbo quebrado só se repete no compasso
const cheioAtaque = new Float32Array(N); for (let i = 1; i < N; i++) cheioAtaque[i] = Math.max(0, cheio[i] - cheio[i - 1]);
const juntos = (v, lag) => { const p = Math.floor(lag), f = lag - p; let s = 0, n = 0; for (let i = 0; i + p + 1 < N; i++, n++) s += v[i] * (v[i + p] * (1 - f) + v[i + p + 1] * f); return s / (n || 1); };
const forca = (v) => juntos(v, 0) || 1, fg = forca(ataque), fc = forca(cheioAtaque), notas = [];
for (let bpm = 70; bpm <= 180; bpm += 0.5) { const lag = 60 / bpm / dt; let s = 0; for (const [m, p] of [[1, 1], [2, 1], [3, 0.5], [4, 1.5], [8, 1]]) if (lag * m < N * 0.7) s += p * (juntos(ataque, lag * m) / fg + juntos(cheioAtaque, lag * m) / fc); notas.push([s * Math.exp(-0.5 * (Math.log2(bpm / 115) / 0.9) ** 2), bpm]); }
notas.sort((a, b) => b[0] - a[0]); const cands = []; for (const c of notas) if (cands.every((d) => Math.abs(d[1] - c[1]) > 4)) cands.push(c);   // só andamentos diferentes de verdade
const bpm = cands[0][1];
console.log(`BPM provável: ${bpm}  (se não encaixar, teste: ${cands.slice(1, 4).map((c) => c[1]).join(", ")})`);
console.log(`batida: ${(60 / bpm).toFixed(3)}s   compasso (4 batidas): ${(240 / bpm).toFixed(3)}s`);

const lim = Math.max(...ataque) * 0.35, picos = [];
for (let i = 2; i < N - 2; i++)
  if (ataque[i] > lim && ataque[i] >= ataque[i - 1] && ataque[i] >= ataque[i + 1] && (!picos.length || i * dt - picos.at(-1) > 0.2))
    picos.push(+(de + i * dt).toFixed(2));
console.log(`bumbos (${picos.length}): ${picos.join(" ")}`);

let env = "";
for (let t = 0; t < N * dt; t += 0.5) {
  let m = 0;
  for (let i = Math.floor(t / dt); i < Math.min(N, Math.floor((t + 0.5) / dt)); i++) m = Math.max(m, cheio[i]);
  env += `${(de + t).toFixed(1)}:${(20 * Math.log10(m + 1e-9)).toFixed(0)} `;
}
console.log(`volume (dB de pico a cada 0,5s): ${env}`);

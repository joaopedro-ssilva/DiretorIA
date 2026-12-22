// Música própria deste vídeo: tensa enquanto o fio está embolado, abre quando ele é puxado, cresce na obra, respira na porta e resolve na marca.
//   node exemplos/vao-interiores/musica.mjs      grava audio/musica.wav
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { criarSom } from "../../.claude/skills/motion/kit/som.mjs";
const aqui = path.dirname(fileURLToPath(import.meta.url)); globalThis.window = globalThis; (0, eval)(fs.readFileSync(path.join(aqui, "tempos.js"), "utf8"));
const s = criarSom(T.fim), hz = (m) => 440 * 2 ** ((m - 69) / 12), TAU = Math.PI * 2, bumbos = [];
/* piano de feltro: harmônicos que somem em velocidades diferentes, ataque macio e um toque de martelo */
function piano(m, dur = 3, f = 1) {
  const b = s.novo(dur), h = hz(m), cai = 1.5 * 2 ** ((60 - m) / 24);
  for (let n = 1; n <= 9; n++) { const fr = h * n * Math.sqrt(1 + 0.0004 * n * n), g = (n === 1 ? 1 : 0.75 / n ** (2.1 - 0.7 * f)), d = cai / (1 + 0.55 * (n - 1)); if (fr > 9000) break; for (let i = 0; i < b.length; i++) { const t = i / s.SR; b[i] += g * Math.exp(-t / d) * (Math.sin(TAU * fr * t) + 0.35 * Math.sin(TAU * fr * 1.0012 * t)); } }
  const r = s.filtro(s.ruido(0.05), "lp", 900); for (let i = 0; i < r.length; i++) b[i] += r[i] * 0.35 * Math.exp(-i / s.SR / 0.012);
  return s.pontas(b, 0.006, 0.4);
}
const toca = (m, t, g = 0.2, lado = 0, dur = 3, f = 0.6) => { if (t >= T.fim - 0.1) return; const x = piano(m, Math.min(dur, T.fim - t), f); s.poe(s.musica, x, t, g, lado); s.poeMono(s.salaEnvio, x, t, g * 0.9); };
const cama = (ns, t, dur, g) => { const x = s.colchao(ns.map(hz), dur, 0.35, 0.7); s.poe(s.musica, x, t, g); };
const grave = (m, t, dur, g = 0.3) => { const b = s.novo(dur); for (let i = 0; i < b.length; i++) { const u = i / s.SR; b[i] = Math.sin(TAU * hz(m) * u) * Math.exp(-u / (dur * 0.6)) + 0.22 * Math.sin(TAU * hz(m) * 2 * u) * Math.exp(-u / 0.4); } s.poe(s.musica, s.pontas(b, 0.01, 0.12), t, g); };

/* 1. nó: notas vizinhas que se esbarram, cada vez mais juntas */
cama([50, 51, 57], 0, T.puxa, 0.12); grave(38, 0, 2.8, 0.22);
let t = 0; [62, 63, 69, 68, 63, 62, 70, 69, 63, 68, 62, 63, 70, 68, 69, 63, 62, 68].forEach((m, i) => { if (t < T.puxa - 0.22) toca(m, t, 0.1 + 0.005 * i, i % 2 ? 0.45 : -0.45, 0.9, 0.9); t += i < 4 ? B / 2 : i < 8 ? B / 4 : B / 6; });
/* 2. puxou: um acorde aberto e mais nada */
[50, 57, 62, 66, 69, 73].forEach((m, i) => toca(m, T.puxa + 0.02 * i, 0.17, (i - 2.5) / 5)); grave(38, T.puxa, 1.45, 0.34); cama([62, 66, 69, 73], T.puxa, 2.1, 0.1);
/* 3. a gente cuida: arpejo que ganha corpo */
const compassos = [[T.projeto, 3, [47, 54, 57, 61, 62, 66], 35], [T.projeto + 3 * B, 3, [43, 50, 54, 57, 59, 62], 31], [T.projeto + 6 * B, 2, [45, 52, 57, 59, 62, 64], 33]];
for (const [t0, n, ac, bx] of compassos) {
  cama(ac.slice(1), t0, n * B + 0.6, 0.12); grave(bx, t0, 1.3, 0.34); grave(bx, t0 + 1.5 * B, 0.7, 0.24);
  for (let i = 0; i < n * 4; i++) { const ordem = [0, 2, 4, 3, 5, 3, 4, 2]; if (i % 4 === 3 && t0 < T.obra) continue; toca(ac[ordem[i % 8]] + (i % 8 === 0 ? 0 : 12), t0 + (i * B) / 4, i % 4 ? 0.075 : 0.13, i % 2 ? 0.4 : -0.3, 1.6, 0.7); }
}
/* melodia por cima, na batida das palavras */
[[T.projeto + 0.3, 78], [T.projeto + 2 * B, 76], [T.obra - 0.02, 74], [T.obra + B, 78], [T.detalhe, 81], [T.detalhe + 1.5 * B, 83], [T.detalhe + 2 * B, 81]].forEach(([q, m]) => toca(m, q, 0.15, 0.1, 2.5, 0.9));
/* bateria macia: entra na obra, para quando a porta chama */
for (let b = T.projeto / B; b < T.entra / B; b++) { const q = b * B, obra = q >= T.obra - 0.01; if ((b - 6) % 3 === 0 || (obra && b % 2)) { s.poe(s.bateria, s.filtro(s.bumbo(), "lp", 900), q, obra ? 0.42 : 0.28); bumbos.push(q); } if (obra) { s.poe(s.bateria, s.chimbal(), q + B / 2, 0.07, 0.3); s.poe(s.bateria, s.chimbal(), q + (3 * B) / 4, 0.035, -0.3); if (b % 2 === 0) s.poe(s.bateria, s.filtro(s.palma(), "lp", 3200), q, 0.1); } }
/* 4. você só entra: suspenso */
cama([57, 62, 64, 69, 71], T.entra, 2 * B + 0.3, 0.17); [69, 71, 74, 76, 81, 83, 86].forEach((m, i) => toca(m, T.entra + (i * B) / 4, 0.09 + 0.008 * i, i % 2 ? 0.5 : -0.5, 2, 0.6)); grave(33, T.entra, 1.4, 0.26);
/* 5. marca: chega em casa */
[38, 50, 57, 62, 66, 69, 73, 78].forEach((m, i) => toca(m, T.marca + 0.012 * i, 0.17, (i - 3.5) / 7, 3.7)); grave(38, T.marca, 3, 0.42); cama([50, 57, 62, 66, 69], T.marca, 3.7, 0.14); s.poe(s.bateria, s.filtro(s.bumbo(), "lp", 700), T.marca, 0.5); bumbos.push(T.marca);
[[2, 81], [2.5, 78], [3, 85], [3.5, 86]].forEach(([b, m]) => toca(m, T.marca + b * B, 0.11, 0.25, 2.2, 0.8));
s.salvar(path.join(aqui, "audio/musica.wav"), { bumbos }); console.log("gravou audio/musica.wav");

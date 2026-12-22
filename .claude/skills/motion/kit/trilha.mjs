// Faz uma música original pro vídeo, em código, no andamento e na duração da fala. É sua: não tem dono, não gera bloqueio.
//
//   node .claude/skills/motion/kit/trilha.mjs <pasta> --clima=animada       animada | calma | produto
//   ... --cortes=5.7-7.7,8.2-10.8    trechos em que a bateria para (dá respiro)      --bpm=120 --dur=20   sem fala.js
//
// Grava audio/musica.wav. É uma base honesta, não um hit: pra vídeo principal, vale procurar música pronta (guias/4-musica-e-efeitos.md).
import fs from "node:fs"; import path from "node:path"; import { criarSom } from "./som.mjs"; import { arg } from "./ferramentas.mjs";
const pasta = path.resolve(process.argv[2] ?? "."), falaJs = path.join(pasta, "fala.js"), F = fs.existsSync(falaJs) ? JSON.parse(fs.readFileSync(falaJs, "utf8").replace(/^window\.FALA = |;\s*$/g, "")) : {};
const clima = arg("clima", "animada"), bpm = +arg("bpm", F.bpm ?? 100), dur = +arg("dur", F.dur ?? 20), cortes = arg("cortes", "").split(",").filter(Boolean).map((c) => c.split("-").map(Number)), B = 60 / bpm, s = criarSom(dur), hz = (m) => 440 * 2 ** ((m - 69) / 12), bumbos = [];
const ESTILOS = {
  animada: { acordes: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 55, 60, 64], [55, 59, 62, 67]], bumbo: [0, 1, 2, 3], palma: [1, 3], chimbal: [0.5, 1.5, 2.5, 3.5], baixo: [0.5, 1.5, 2.5, 3.25, 3.5], dedo: [0, 0.75, 1.5, 2.25, 3], cama: 0.05 },
  calma: { acordes: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 69]], bumbo: [0, 2.5], palma: [], chimbal: [1, 3], baixo: [0, 2.5], dedo: [0, 1, 1.5, 2.5, 3.5], cama: 0.13 },
  produto: { acordes: [[54, 61, 64, 69], [57, 61, 64, 68], [50, 57, 61, 66], [52, 59, 62, 68]], bumbo: [0, 1.75, 2.5], palma: [2], chimbal: [0.5, 1, 1.5, 2.5, 3, 3.5], baixo: [0, 0.75, 1.75, 2.5], dedo: [0, 0.5, 1.25, 2, 2.75, 3.25], cama: 0.09 },
}, E = ESTILOS[clima]; if (!E) { console.error("climas: " + Object.keys(ESTILOS).join(", ")); process.exit(2); }
const parado = (t) => cortes.some(([a, b]) => t >= a - 0.02 && t < b - 0.02), poe = (onde, x, t, g, p = 0) => { if (t < dur - 0.05) s.poe(onde, x, t, g, p); };
for (let c = 0; c * 4 * B < dur; c++) {
  const t0 = c * 4 * B, ac = E.acordes[c % E.acordes.length], dedos = [...ac, ac[1] + 12, ac[2] + 12]; poe(s.musica, s.colchao(ac.map(hz), 4 * B + 0.5, 0.3, 0.6), t0, E.cama);
  for (const b of E.bumbo) { const t = t0 + b * B; if (!parado(t)) { poe(s.bateria, s.bumbo(), t, clima === "calma" ? 0.38 : 0.62); bumbos.push(t); } }
  for (const b of E.palma) if (!parado(t0 + b * B)) poe(s.bateria, s.palma(), t0 + b * B, 0.2);
  for (const b of E.chimbal) if (!parado(t0 + b * B)) poe(s.bateria, s.chimbal(b === 3.5), t0 + b * B, 0.1, 0.25);
  for (const b of E.baixo) if (!parado(t0 + b * B)) poe(s.musica, s.baixo(hz(ac[0] - 24 + (b === 3.25 ? 12 : 0)), 0.42 * B), t0 + b * B, 0.24);
  E.dedo.forEach((b, i) => { const t = t0 + b * B, x = s.dedilhado(hz(dedos[(i * 2 + c) % dedos.length] + 12), 0.7, 0.6 + 0.3 * (i % 2)); poe(s.musica, x, t, 0.08, i % 2 ? 0.4 : -0.4); s.poeMono(s.ecoEnvio, x, t, 0.035); });
}
const saida = path.join(pasta, "audio/musica.wav"); s.salvar(saida, { bumbos }); console.log(`gravou ${path.relative(process.cwd(), saida)}: ${clima}, ${bpm} BPM, ${dur} s`);

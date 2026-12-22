// Música de fundo pra mini documentário, feita em código (sem dono, sem bloqueio). Discreta de propósito: a voz conta a história.
// É chamada de dentro do audio.mjs, porque cresce e some junto com a história. Uso em exemplos/roubo-da-mona-lisa/audio.mjs
//   import { trilha } from "../../.claude/skills/motion/kit/trilha-documentario.mjs";
//   trilha({ saida, dur, bpm, clima: "misterio" | "espaco", forca: (t) => 0 a 1, para: [[t0, t1], ...] })
//     forca   quanto a música cresce em cada instante: 0,2 = só a cama e o relógio; 1 = tudo. Subir junto com a história
//     para    trechos em que ela some (o silêncio antes da virada)
import { criarSom } from "./som.mjs";
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const CLIMAS = {
  // compasso = um acorde. piano = [tempo do compasso, nota do acorde, oitava]
  misterio: { acordes: [[50, 53, 57, 62], [46, 53, 58, 62], [43, 50, 58, 62], [45, 52, 57, 61]], pulso: [0, 1.5, 2, 3.5], corda: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], ordem: [0, 2, 3, 2, 1, 2, 3, 2], piano: [[0, 3, 1], [1.5, 2, 1], [2.5, 1, 1]], brilho: 0.55, relogio: true },
  espaco: { acordes: [[52, 55, 59, 64], [48, 55, 60, 64], [43, 50, 59, 62], [50, 54, 57, 62]], pulso: [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5], corda: Array.from({ length: 16 }, (_, i) => i / 4), ordem: [0, 1, 2, 3, 2, 3, 1, 2, 0, 1, 2, 3, 2, 1, 3, 2], piano: [[0, 3, 1], [3, 2, 1]], brilho: 0.35, relogio: false },
};
export function trilha({ saida, dur, bpm, clima = "misterio", forca = () => 0.7, para = [] }) {
  const s = criarSom(dur), E = CLIMAS[clima], B = 60 / bpm, mudo = (t) => para.some(([a, b]) => t >= a && t < b), bumbos = [], poe = (x, t, g, p = 0, eco = 0) => { if (t < dur - 0.1 && !mudo(t)) { s.poe(s.musica, x, t, g, p); if (eco) s.poeMono(s.ecoEnvio, x, t, g * eco); s.poeMono(s.salaEnvio, x, t, g * 0.5); } };
  const piano = (f, d = 2.4) => { const b = s.novo(d); for (let i = 0; i < b.length; i++) { const t = i / s.SR; let v = 0; for (let n = 1; n < 7; n++) v += Math.sin(6.28318 * f * n * Math.sqrt(1 + 0.0004 * n * n) * t) * Math.exp(-t * (1.1 + n * 0.9)) / n ** 1.7; b[i] = v * Math.min(1, t / 0.006) * Math.min(1, (d - t) / 0.2) * 0.5; } return b; };
  const belisco = (f) => { const b = s.novo(0.42); for (let i = 0; i < b.length; i++) { const t = i / s.SR; b[i] = (Math.sin(6.28318 * f * t) * Math.exp(-t * 11) + 0.5 * Math.sin(12.5664 * f * t) * Math.exp(-t * 19) + 0.25 * Math.sin(18.8496 * f * t) * Math.exp(-t * 30)) * Math.min(1, t / 0.003); } return b; };
  const tique = (alto) => { const b = s.filtro(s.ruido(0.03), "bp", alto ? 4200 : 3100, 3); for (let i = 0; i < b.length; i++) b[i] *= Math.exp(-i / s.SR / 0.006); return b; };
  for (let c = 0; c * 4 * B < dur; c++) {
    const t0 = c * 4 * B, ac = E.acordes[c % 4], F = Math.max(0, Math.min(1, forca(t0 + B)));
    if (!mudo(t0 + 0.1)) { const fimC = Math.min(4 * B + 0.7, dur - t0); if (fimC > 1) { s.poe(s.musica, s.colchao(ac.map(hz), fimC, 0.5, 0.7), t0, 0.1 + 0.05 * F); s.poe(s.musica, s.colchao([hz(ac[0] - 12), hz(ac[0] - 11.94)], fimC, 0.3, 0.6), t0, 0.16); } }
    for (const b of E.pulso) { const f = forca(t0 + b * B); if (f > 0.3) poe(s.baixo(hz(ac[0] - 12 - (ac[0] > 48 ? 12 : 0)), (clima === "espaco" ? 0.4 : 0.8) * B), t0 + b * B, 0.2 * f); }
    E.corda.forEach((b, i) => { const f = forca(t0 + b * B); if (f > 0.45) poe(clima === "espaco" ? s.dedilhado(hz(ac[E.ordem[i] % 4] + 12), 0.3, E.brilho) : belisco(hz(ac[E.ordem[i] % 4] + 12)), t0 + b * B, (clima === "espaco" ? 0.055 : 0.11) * f * (i % 4 ? 0.72 : 1), i % 2 ? 0.35 : -0.35, 0.3); });
    for (const [b, n, o] of E.piano) poe(piano(hz(ac[n] + 12 * o)), t0 + b * B, 0.09 + 0.05 * F, 0.15, 0.35);
    for (let b = 0; b < 4; b++) { const f = forca(t0 + b * B); if (E.relogio) poe(tique(b % 2), t0 + b * B, 0.16, b % 2 ? 0.25 : -0.25); if (f > 0.8 && (b === 0 || (clima === "espaco" && b === 2))) { poe(s.bumbo(), t0 + b * B, 0.42 * f); bumbos.push(t0 + b * B); } }
  }
  s.salvar(saida, { bumbos: bumbos.filter((t) => !mudo(t)) });
}

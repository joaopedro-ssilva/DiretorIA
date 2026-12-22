// Som do vídeo: voz (se houver), música calma e um efeito pra cada coisa que se mexe. Rodar depois de voz.mjs e trilha.mjs:
//   node exemplos/comodo-psicologia/audio.mjs        grava audio/mix.wav e audio/sem-musica.wav       --sem-voz  deixa a narração de fora
// No escuro a música fica atrás da porta. Ela abre um pouco a cada nome dito, e inteira quando a luz acende.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { mixar } from "../../.claude/skills/motion/kit/mesa.mjs";
const aqui = path.dirname(fileURLToPath(import.meta.url)); globalThis.window = globalThis; for (const f of ["fala.js", "tempos.js"]) (0, eval)(fs.readFileSync(path.join(aqui, f), "utf8"));
const comVoz = fs.existsSync(path.join(aqui, "audio/voz.wav")) && !process.argv.includes("--sem-voz");

/* o violão da saudade: cordas calculadas (um ruído curto que gira num anel e vai perdendo o brilho), no mesmo acorde da música naquela hora */
function violao(arq, notas) {
  const SR = 48000, x = new Float32Array(SR * 4); let v = 7; const ruido = () => ((v = (v * 1103515245 + 12345) & 0x7fffffff) / 0x3fffffff) - 1;
  notas.forEach((m, k) => { const n = Math.round(SR / (440 * 2 ** ((m - 69) / 12))), anel = Float32Array.from({ length: n }, ruido); for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) anel[i] = (anel[i] + anel[(i + 1) % n]) / 2; for (let i = Math.round(k * 0.045 * SR), j = 0; i < x.length; i++, j = (j + 1) % n) { x[i] += anel[j] * 0.3; anel[j] = 0.4985 * (anel[j] + anel[(j + 1) % n]); } });
  const b = Buffer.alloc(44 + x.length * 2); b.write("RIFF"); b.writeUInt32LE(36 + x.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(x.length * 2, 40);
  x.forEach((s, i) => b.writeInt16LE(Math.round(32767 * Math.max(-1, Math.min(1, s * Math.min(1, (x.length - i) / SR)))), 44 + i * 2)); fs.mkdirSync(path.dirname(arq), { recursive: true }); fs.writeFileSync(arq, b);
}
violao(path.join(aqui, "audio/violao.wav"), [45, 52, 57, 60, 64]);

const liga = (t, db = -4) => [["objetos/interruptor.ogg", t, db], ["graves/sub-curto.ogg", t + 0.03, -13]];
const sons = [
  // [arquivo, segundo em que bate, volume em relação à voz, ajustes]
  ["objetos/cronometro.ogg", 0.05, -15, { de: 0, ate: 2.5, pico: 0, sala: 0.35, fim: T.vira }], ["objetos/caneta-quadro.ogg", 0.02, -20, { de: 0.4, ate: 0.95, pico: 0 }],
  ["objetos/interruptor.ogg", T.apaga[0], -9, { lado: -0.4 }], ["objetos/interruptor.ogg", T.apaga[1], -8, { lado: 0.4 }], ["passagens/deslize.ogg", T.vira + 0.25, -13],
  ["objetos/caneta-papel.ogg", T.vira + 0.45, -13, { de: 0.2, ate: 0.2 + T.entra - T.vira, pico: 0 }], ["passagens/vento-grave.ogg", T.entra + 0.35, -7], ["objetos/caneta-papel.ogg", T.entra + 0.55, -14, { de: 2.4, ate: 3.6, pico: 0 }],
  ["objetos/bolha.ogg", T.monstro - 0.7, -16, { lado: -0.5 }], ["objetos/bolha.ogg", T.monstro - 0.52, -17], ["objetos/bolha.ogg", T.monstro - 0.36, -16, { lado: 0.5 }], ["graves/impacto-fundo.ogg", T.monstro + 0.05, -9, { de: 0, ate: 1.6 }],
  ["passagens/vento-4.ogg", T.desce + 0.25, -12], ["objetos/metal.ogg", T.desce + 0.55, -24, { de: 0, ate: 0.7, pico: 0 }], ["objetos/lampada-piscando.ogg", T.nome, -15, { de: 0, ate: 0.4 }],
  ["passagens/vento-2.ogg", T.foco[0] + 0.35, -13, { lado: -0.4 }], ...liga(T.diz[0]), ["objetos/plop.ogg", T.diz[0] + 0.24, -12, { lado: -0.2 }], ["passagens/vento-3.ogg", T.foco[1] + 0.35, -13, { lado: 0.3 }], ...liga(T.diz[1]), ["objetos/plop.ogg", T.diz[1] + 0.24, -12],
  ["passagens/vento-2.ogg", T.foco[2] + 0.4, -15, { lado: 0.5 }], ...liga(T.diz[2], -9), ["audio/violao.wav", T.diz[2] + 0.12, -9, { pico: 0, sala: 0.4, lado: 0.15 }],
  ["passagens/vento-1.ogg", T.some + 0.4, -14], ["subidas/onda-ao-contrario.ogg", T.tamanho, -13], ["passagens/redemoinho.ogg", T.tamanho + 0.1, -15], ["objetos/interruptor.ogg", T.tamanho - 0.06, -7], ["graves/soco.ogg", T.tamanho + 0.04, -10],
  ["passagens/vento-grave.ogg", T.terapia + 0.45, -8], ["passagens/deslize.ogg", T.alguem - 0.1, -13, { lado: 0.4 }], ["passagens/vento-4.ogg", T.acender, -14], ["objetos/interruptor.ogg", T.luz - 0.02, -1], ["graves/impacto.ogg", T.luz + 0.02, -7], ["graves/boom.ogg", T.luz + 0.05, -12, { fim: T.marca + 0.6 }],
  ["passagens/vento-curvo.ogg", T.marca + 0.2, -10], ["objetos/plop.ogg", T.marca + 0.6, -13], ["objetos/copo-tim.ogg", T.marca + 0.62, -17, { sala: 0.4 }],
];
const musica = fs.existsSync(path.join(aqui, "audio/musica.wav")) ? { arq: "audio/musica.wav", db: comVoz ? -9 : -3, abafa: [[0, T.desce, -5], [T.desce, T.diz[0], -4], [T.some, T.tamanho, -5], [T.acender - 0.2, T.luz, -10]] } : undefined;
console.log(mixar({ aqui, dur: T.fim, voz: comVoz ? "audio/voz.wav" : undefined, sons: sons.map(([a, t, db, o]) => [a, t, db - (comVoz ? 2.5 : 0), o]), musica }));

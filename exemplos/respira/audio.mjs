// Som do vídeo: voz (se houver), música calma e um efeito pra cada coisa que se mexe. Rodar depois de voz.mjs e trilha.mjs:
//   node exemplos/respira/audio.mjs        grava audio/mix.wav e audio/sem-musica.wav       --sem-voz  deixa a narração de fora
// Quem conduz a respiração é o som do ar, feito aqui mesmo: ele dura o mesmo tanto que a bola leva pra encher e esvaziar.
// Na hora de segurar, a música quase some e fica só um coração batendo. O silêncio faz parte: é nele que a pessoa percebe que está segurando o ar.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { mixar } from "../../.claude/skills/motion/kit/mesa.mjs";
const aqui = path.dirname(fileURLToPath(import.meta.url)); globalThis.window = globalThis; for (const f of ["fala.js", "tempos.js"]) (0, eval)(fs.readFileSync(path.join(aqui, f), "utf8"));
const comVoz = fs.existsSync(path.join(aqui, "audio/voz.wav")) && !process.argv.includes("--sem-voz");

/* sopro: chiado filtrado. O brilho sobe quando o ar entra (de < ate) e desce quando sai. cheio = em que ponto do caminho ele é mais forte */
function sopro(arq, dur, { de, ate, cheio = 0.5 }) {
  const SR = 48000, x = new Float32Array(Math.round(SR * dur)); let v = 11, a = 0, b = 0, c = 0; for (let i = 0; i < x.length; i++) { const u = i / x.length, f = de * (ate / de) ** u, k = 1 - Math.exp((-2 * Math.PI * f) / SR); v = (v * 1103515245 + 12345) & 0x7fffffff; a += k * (v / 0x3fffffff - 1 - a); b += k * (a - b); c += 0.02 * (b - c); x[i] = (b - c) * (u < cheio ? Math.sin((Math.PI / 2) * (u / cheio)) : Math.cos((Math.PI / 2) * ((u - cheio) / (1 - cheio)))) ** 1.5; }
  const p = x.reduce((m, s) => Math.max(m, Math.abs(s)), 0), w = Buffer.alloc(44 + x.length * 2); w.write("RIFF"); w.writeUInt32LE(36 + x.length * 2, 4); w.write("WAVEfmt ", 8); w.writeUInt32LE(16, 16); w.writeUInt16LE(1, 20); w.writeUInt16LE(1, 22); w.writeUInt32LE(SR, 24); w.writeUInt32LE(SR * 2, 28); w.writeUInt16LE(2, 32); w.writeUInt16LE(16, 34); w.write("data", 36); w.writeUInt32LE(x.length * 2, 40);
  x.forEach((s, i) => w.writeInt16LE(Math.round((32000 * s) / p), 44 + i * 2)); fs.mkdirSync(path.dirname(arq), { recursive: true }); fs.writeFileSync(arq, w);
}
sopro(path.join(aqui, "audio/ar-entra.wav"), T.segura - T.puxa + 0.15, { de: 900, ate: 3600, cheio: 0.72 }); sopro(path.join(aqui, "audio/ar-sai.wav"), T.pousa - T.solta + 0.3, { de: 2400, ate: 420, cheio: 0.16 });

const chega = [0, 1, 2, 3, 4, 5].map((i) => ["objetos/bolha.ogg", T.minuto + 0.4 + 0.33 * i, -17, { lado: i % 2 ? 0.6 : -0.6 }]);
const sons = [
  // [arquivo, segundo em que bate, volume em relação à voz, ajustes]
  ["graves/impacto.ogg", 0.05, -5], ["passagens/vento-grave.ogg", 0.2, -8], ["objetos/plop.ogg", 0.36, -14, { lado: -0.5 }], ["objetos/plop.ogg", 0.52, -15, { lado: 0.5 }], ["passagens/redemoinho.ogg", 1.1, -17, { fim: T.sopro }],
  ["passagens/vento-1.ogg", T.sopro + 0.16, -4], ["graves/sub-curto.ogg", T.ta, -8], ["passagens/deslize-curto.ogg", T.chave + 0.06, -12], ["objetos/encaixe.ogg", T.chave + 0.4, -12], ["passagens/deslize.ogg", T.tenta + 0.3, -13, { lado: 0.3 }], ["objetos/interruptor.ogg", T.trava - 0.02, -2], ["cliques-e-cameras/mechanical.mp3", T.trava + 0.2, -9], ["passagens/vento-curvo.ogg", T.vem + 0.2, -10],
  ["audio/ar-entra.wav", T.puxa - 0.05, -3, { pico: 0, sala: 0.25 }], ["objetos/plop.ogg", T.segura + 0.06, -12], ["objetos/balao.ogg", T.segura + 0.35, -20, { de: 0.2, ate: 1.4, pico: 0 }], ...[0.75, 0.97, 1.75, 1.97].map((d, i) => ["graves/sub-curto.ogg", T.segura + d, i % 2 ? -15 : -11]), ["cliques-e-cameras/tactile.mp3", T.solta - 0.02, -9], ["audio/ar-sai.wav", T.solta - 0.02, -2, { pico: 0, sala: 0.35 }],
  ["passagens/vento-3.ogg", T.pousa + 0.2, -15], ["graves/soco.ogg", T.desce + 0.1, -7], ["passagens/deslize.ogg", T.dedo + 0.2, -13, { lado: 0.6 }], ["cliques-e-cameras/focus.mp3", T.encosta + 0.05, -16, { lado: 0.4 }], ["passagens/vento-4.ogg", T.bola + 0.16, -12], ["cliques-e-cameras/click-1.mp3", T.bola + 0.46, -13],
  ["passagens/redemoinho.ogg", T.cresce + 0.4, -14, { fim: T.diminui }], ["cliques-e-cameras/gear.mp3", T.cresce + 0.2, -17, { pico: 0 }], ["passagens/deslize.ogg", T.diminui + 0.3, -13], ["objetos/virar-pagina.ogg", T.folha + 0.16, -6], ["objetos/caneta-papel.ogg", T.folha + 0.5, -21, { de: 0.5, ate: 1.6, pico: 0 }],
  ["passagens/vento-2.ogg", T.respirou + 0.08, -5, { lado: 0.4 }], ["graves/impacto.ogg", T.respirou + 0.04, -5], ["objetos/virar-pagina.ogg", T.respirou + 0.2, -9, { lado: 0.7 }], ["objetos/cronometro.ogg", T.minuto + 0.1, -15, { de: 0, ate: 3.1, pico: 0, fim: T.mergulha }], ...chega, ["graves/sub-curto.ogg", pal(12, 3), -9], ["subidas/onda-ao-contrario.ogg", T.fim - 0.03, -8, { fim: T.fim }], ["passagens/vento-grave.ogg", T.fim - 0.12, -9],
];
const musica = fs.existsSync(path.join(aqui, "audio/musica.wav")) ? { arq: "audio/musica.wav", db: comVoz ? -11.5 : -4, abafa: [[T.sopro + 0.1, T.chave, -14], [T.puxa, T.segura, -5], [T.segura, T.solta, -20], [T.solta, T.pousa, -6], [T.respirou - 0.45, T.respirou, -9]] } : undefined;
console.log(mixar({ aqui, dur: T.fim, voz: comVoz ? "audio/voz.wav" : undefined, sons: sons.map(([a, t, db, o]) => [a, t, db - (comVoz ? 3.2 : 0), o]), musica }));

// Som do vídeo: voz (se houver), música e um efeito pra cada coisa que se mexe. Rodar depois de voz.mjs e trilha.mjs:
//   node exemplos/cartaz-que-fala/audio.mjs        grava audio/mix.wav e audio/sem-musica.wav
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { mixar } from "../../.claude/skills/motion/kit/mesa.mjs";
const aqui = path.dirname(fileURLToPath(import.meta.url)); globalThis.window = globalThis; for (const f of ["fala.js", "tempos.js"]) (0, eval)(fs.readFileSync(path.join(aqui, f), "utf8"));
/* a caneta: um pedaço diferente do som pra cada palavra escrita */
let n = 0; const CANETA = [[3.0, 3.85], [0.4, 0.85], [1.25, 1.7], [2.0, 2.35]], risca = (t, db = -9, lado = 0) => { const [de, ate] = CANETA[n++ % 4]; return ["objetos/caneta-papel.ogg", t, db, { de, ate, pico: 0.04, lado }]; };
const tecla = (de, t, dur, db, lado) => ["objetos/teclado.ogg", t, db, { de, ate: de + dur, pico: 0, lado }];
const sons = [
  // [arquivo, segundo em que bate, volume em relação à voz, ajustes]
  ["graves/impacto.ogg", 0.05, -6], ["graves/soco.ogg", pal(0, 2), -7], ["passagens/vento-curvo.ogg", pal(0, 2) - 0.02, -12], ["objetos/bolha.ogg", pal(0, 3) + 0.4, -14], ["passagens/vento-1.ogg", T.olho + 0.3, -5],
  risca(pal(1, 0), -9, -0.4), risca(pal(1, 1), -9), risca(pal(1, 2), -9, 0.3), ["graves/impacto.ogg", pal(1, 3) + 0.02, -3],
  ["objetos/risco-de-vinil.ogg", T.escuro, -8], risca(pal(2, 0), -10, -0.4), risca(pal(2, 1), -10), risca(pal(2, 2), -10, 0.3), risca(pal(2, 3), -7), ["subidas/onda-ao-contrario.ogg", T.letra - 0.02, -9],
  ["graves/impacto.ogg", T.letra + 0.02, -2], ["graves/sub-curto.ogg", T.letra + 0.08, -8], ...[1, 2, 3].flatMap((i) => [[`passagens/vento-${i + 1}.ogg`, T.letra + i * T.B, -9, { lado: i % 2 ? -0.4 : 0.4 }], ["graves/soco.ogg", T.letra + i * T.B + 0.02, -6]]), ["textura/fita-parando.ogg", T.apaga + 0.05, -10, { fim: T.codigo }],
  tecla(0.05, T.codigo, 1.3, -11, -0.3), tecla(0.4, T.codigo + 0.09, 1.5, -13, 0.4), tecla(0.05, T.codigo + 1.2, 1.1, -13, -0.2), ["graves/boom.ogg", pal(3, 4), -9],
  ["graves/soco.ogg", T.cai + 0.02, -8], ["objetos/blocos-caindo.ogg", T.cai + 0.45, -12, { de: 0.9, ate: 2.3, pico: 0.5, sala: 0.3 }], ...[1, 2, 3].map((i) => ["objetos/plop.ogg", pal(4, i) + 0.3, -13, { lado: (i - 2) * 0.4 }]), risca(pal(4, 4) + 0.2, -7),
  ["passagens/vento-grave.ogg", T.marca + 0.05, -7], ["graves/impacto.ogg", T.marca + 0.22, -5], ["passagens/vento-1.ogg", pal(5, 0) + 0.6, -7], ...[0, 1, 2].map((i) => risca(pal(5, 0) + 0.7 + 0.15 * i, -10)), ["graves/sub-curto.ogg", pal(5, 0) + 0.95, -6],
];
const comVoz = fs.existsSync(path.join(aqui, "audio/voz.wav")) && !process.argv.includes("--sem-voz");
const musica = fs.existsSync(path.join(aqui, "audio/musica.wav")) ? { arq: "audio/musica.wav", db: comVoz ? -11 : -3, abafa: [[T.escuro, T.letra, -4], [T.apaga, T.codigo, -6]] } : undefined;
console.log(mixar({ aqui, dur: T.fim, voz: comVoz ? "audio/voz.wav" : undefined, sons: sons.map(([a, t, db, o]) => [a, t, db - (comVoz ? 4 : 0), o]), musica }));

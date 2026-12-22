// Som do vídeo: música e poucos efeitos, baixos. Rodar depois de musica.mjs:
//   node exemplos/vao-interiores/audio.mjs        grava audio/mix.wav e audio/sem-musica.wav
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { mixar } from "../../.claude/skills/motion/kit/mesa.mjs";
const aqui = path.dirname(fileURLToPath(import.meta.url)); globalThis.window = globalThis; (0, eval)(fs.readFileSync(path.join(aqui, "tempos.js"), "utf8"));
const sons = [
  // [arquivo, segundo em que bate, volume, ajustes]
  ["passagens/vento-1.ogg", T.puxa + 0.35, -9], ["graves/sub-curto.ogg", T.puxa + 0.68, -9],
  ["objetos/caneta-papel.ogg", T.projeto + 0.5, -15, { de: 0.2, ate: 2, pico: 0.3, fim: T.obra - 0.5 }],
  ["passagens/vento-3.ogg", T.obra - 0.05, -12],
  ...[0, 1, 2, 3, 4, 5].map((r) => ["objetos/encaixe.ogg", T.obra + 0.24 + r * 0.115, -15 - (r % 2) * 2, { lado: r % 2 ? 0.35 : -0.35 }]),
  ["passagens/deslize.ogg", T.detalhe + 0.12, -15, { lado: -0.4 }],
  ["objetos/interruptor.ogg", T.luz, -7],
  ["passagens/vento-grave.ogg", T.marca - 0.35, -8], ["passagens/vento-2.ogg", T.marca - 0.25, -10],
  ["objetos/copo-tim.ogg", T.marca + 1.35, -18, { sala: 0.4 }],
];
console.log(mixar({ aqui, dur: T.fim, sons, musica: { arq: "audio/musica.wav", db: -3 } }));

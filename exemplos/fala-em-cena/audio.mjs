// Som do vídeo: voz (se houver), música e um efeito pra cada coisa que se mexe. Rodar depois de voz.mjs e trilha.mjs:
//   node exemplos/fala-em-cena/audio.mjs        grava audio/mix.wav e audio/sem-musica.wav
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { mixar } from "../../.claude/skills/motion/kit/mesa.mjs";
const aqui = path.dirname(fileURLToPath(import.meta.url)); globalThis.window = globalThis; for (const f of ["fala.js", "tempos.js"]) (0, eval)(fs.readFileSync(path.join(aqui, f), "utf8"));
const sons = [
  // [arquivo, segundo em que bate, volume em relação à voz, ajustes]
  ["objetos/cronometro.ogg", 0.1, -10, { de: 0, ate: 2.9, pico: 0 }], ["objetos/plop.ogg", pal(0, 3), -12],
  ["passagens/vento-1.ogg", T.lava + 0.2, -8], ["objetos/maquina-de-lavar.ogg", T.lava + 0.1, -13, { de: 0.4, ate: 0.4 + T.chave - T.lava + 0.2, pico: 0.05, fim: T.chave + 0.2 }], ["graves/soco.ogg", pal(1, 0), -13], ["graves/soco.ogg", pal(1, 1), -12], ["graves/soco.ogg", pal(1, 2), -10], ["objetos/bolha.ogg", pal(1, 1) + 0.35, -14, { lado: 0.4 }], ["objetos/bolha.ogg", pal(1, 2) + 0.45, -14, { lado: -0.4 }],
  ["passagens/deslize.ogg", T.chave + 0.25, -10], ["objetos/interruptor.ogg", T.liga + 0.28, -3], ["objetos/aviso-certo.ogg", T.liga + 0.45, -14], ["passagens/vento-3.ogg", T.liga + 0.4, -12],
  ["subidas/onda-ao-contrario.ogg", pal(3, 4), -13], ["graves/impacto.ogg", pal(3, 4) + 0.02, -12], ["passagens/vento-2.ogg", T.marca + 0.25, -10], ["objetos/plop.ogg", T.marca + 0.66, -6], ["graves/sub-curto.ogg", T.marca + 0.7, -10],
];
const comVoz = fs.existsSync(path.join(aqui, "audio/voz.wav")) && !process.argv.includes("--sem-voz");
const musica = fs.existsSync(path.join(aqui, "audio/musica.wav")) ? { arq: "audio/musica.wav", db: comVoz ? -9 : -3 } : undefined;
console.log(mixar({ aqui, dur: T.fim, voz: comVoz ? "audio/voz.wav" : undefined, sons, musica }));

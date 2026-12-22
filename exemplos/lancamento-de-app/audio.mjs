// Som do vídeo: voz (se houver), música e um efeito pra cada coisa que se mexe. Rodar depois de voz.mjs e trilha.mjs:
//   node exemplos/lancamento-de-app/audio.mjs        grava audio/mix.wav e audio/sem-musica.wav
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { mixar } from "../../.claude/skills/motion/kit/mesa.mjs";
const aqui = path.dirname(fileURLToPath(import.meta.url)); globalThis.window = globalThis; for (const f of ["fala.js", "tempos.js"]) (0, eval)(fs.readFileSync(path.join(aqui, f), "utf8"));
const sons = [
  // [arquivo, segundo em que bate, volume em relação à voz, ajustes]
  ["passagens/deslize.ogg", 0.15, -8], ["graves/soco.ogg", 0.45, -8], ["objetos/clique-botao.ogg", 0.6, -14], ["objetos/clique-botao.ogg", 0.8, -13], ["objetos/clique-botao.ogg", 1.05, -12], ["objetos/plop.ogg", T.pergunta + 0.42, -8],
  ["graves/soco.ogg", pal(1, 2), -9], ["objetos/clique-mouse.ogg", T.toque, -3, { de: 0, ate: 0.3 }], ["graves/impacto.ogg", pal(2, 0) + 0.02, -3], ["passagens/vento-1.ogg", pal(2, 0) + 0.1, -8], ["graves/sub-curto.ogg", pal(2, 0) + 0.08, -9],
  ["passagens/vento-2.ogg", T.lista + 0.2, -10], ...[0, 1, 2, 3].flatMap((i) => [["passagens/deslize-curto.ogg", T.lista + 0.35 + 0.06 * i, -14, { lado: i % 2 ? 0.3 : -0.3 }], ["objetos/plop.ogg", T.paga + i * T.B * 0.5 + 0.05, -9 + i], ["objetos/clique-botao.ogg", T.paga + i * T.B * 0.5, -12]]),
  ["passagens/redemoinho.ogg", T.junta + 0.2, -12], ["objetos/aviso-certo.ogg", T.junta + 0.62, -7], ["passagens/vento-3.ogg", T.marca + 0.2, -9], ["graves/impacto.ogg", pal(5, 0), -6], ["graves/sub-curto.ogg", pal(5, 0) + 0.06, -9],
];
const comVoz = fs.existsSync(path.join(aqui, "audio/voz.wav")) && !process.argv.includes("--sem-voz");
const musica = fs.existsSync(path.join(aqui, "audio/musica.wav")) ? { arq: "audio/musica.wav", db: comVoz ? -9 : -3, abafa: [[pal(2, 0) - 0.55, pal(2, 0), -6]] } : undefined;
console.log(mixar({ aqui, dur: T.fim, voz: comVoz ? "audio/voz.wav" : undefined, sons, musica }));

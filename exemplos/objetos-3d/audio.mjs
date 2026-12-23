// Som do vídeo: música e um efeito por troca, sem voz. Antes: trilha.mjs exemplos/objetos-3d --clima=produto --bpm=120 --dur=14.5
//   node exemplos/objetos-3d/audio.mjs        grava audio/mix.wav e audio/sem-musica.wav
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { mixar } from "../../.claude/skills/motion/kit/mesa.mjs";
const aqui = path.dirname(fileURLToPath(import.meta.url)); globalThis.window = globalThis; (0, eval)(fs.readFileSync(path.join(aqui, "tempos.js"), "utf8"));
const troca = (t, i) => [["passagens/deslize.ogg", t - 0.05, -9, { lado: i % 2 ? 0.4 : -0.4 }], ["graves/sub-curto.ogg", t + 0.02, -11]];
const sons = [
  ["graves/impacto.ogg", 0.04, -6], ["passagens/vento-grave.ogg", 0.1, -9], ["cliques-e-cameras/ui-click.mp3", 0.75, -12], ...[T.moeda, T.papel, T.arame, T.dado, T.palavra, T.fim - 0.36].flatMap(troca),
  ["objetos/copo-tim.ogg", T.moeda + 0.15, -9, { sala: 0.3 }], ["passagens/redemoinho.ogg", T.moeda + 0.6, -17, { fim: T.papel }], ["objetos/virar-pagina.ogg", T.papel + 0.1, -5], ["objetos/folhas.ogg", T.papel + 0.6, -14, { de: 0.3, ate: 1.2 }],
  ["objetos/metal.ogg", T.arame + 0.2, -15, { de: 0, ate: 0.9, pico: 0 }], ["cliques-e-cameras/gear.mp3", T.arame + 0.3, -13], ["cliques-e-cameras/mechanical.mp3", T.arame + 0.85, -9], ["cliques-e-cameras/gear.mp3", T.arame + 1.6, -13], ["passagens/vento-curvo.ogg", T.dado + 0.05, -8],
  ["objetos/encaixe.ogg", T.dado + 0.62, -5], ["objetos/encaixe.ogg", T.dado + 0.94, -9], ["graves/soco.ogg", T.palavra + 0.12, -5], ["objetos/encaixe.ogg", T.palavra + 0.24, -8], ["subidas/onda-ao-contrario.ogg", T.fim - 0.03, -9, { fim: T.fim }],
];
console.log(mixar({ aqui, dur: T.fim, sons, musica: fs.existsSync(path.join(aqui, "audio/musica.wav")) ? { arq: "audio/musica.wav", db: -3 } : undefined }));

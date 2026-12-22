// Som do vídeo: música feita aqui (cresce com a história e some antes de cada virada), voz se houver, e um efeito pra cada coisa que se mexe
//   node exemplos/roubo-da-mona-lisa/audio.mjs        grava audio/mix.wav e audio/sem-musica.wav       --sem-voz  deixa a narração de fora
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { mixar } from "../../.claude/skills/motion/kit/mesa.mjs"; import { trilha } from "../../.claude/skills/motion/kit/trilha-documentario.mjs";
const aqui = path.dirname(fileURLToPath(import.meta.url)); globalThis.window = globalThis; for (const f of ["fala.js", "tempos.js"]) (0, eval)(fs.readFileSync(path.join(aqui, f), "utf8"));
const comVoz = fs.existsSync(path.join(aqui, "audio/voz.wav")) && !process.argv.includes("--sem-voz");
const seg = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), C = T.corte;
trilha({ saida: path.join(aqui, "audio/musica.wav"), dur: T.DUR, bpm: FALA.bpm, clima: "misterio", para: [[T.apaga - 0.02, C[0] - 0.1], [T.bau, T.ate - 0.2]], forca: (t) => (t < C[0] ? 0.35 : t < C[1] ? 0.55 : t < C[3] ? 0.85 : t < C[4] ? 0.6 : t < C[5] ? 0.9 : t < T.milhares ? 0.3 : t < T.vazia ? 0.7 : t < C[6] ? 0.45 : t < C[7] ? 0.6 : t < T.mito ? 0.7 : 1 - 0.7 * seg(t, T.mito + 1, T.DUR)) });
const ven = ["passagens/vento-1.ogg", "passagens/vento-2.ogg", "passagens/vento-3.ogg", "passagens/vento-4.ogg"];
const golpe = "graves/impacto.ogg", fundo = "graves/impacto-fundo.ogg", sub = "graves/sub-curto.ogg", soco = "graves/soco.ogg", folha = "objetos/virar-pagina.ogg", folhas = "objetos/folhas.ogg", caneta = "objetos/caneta-papel.ogg", madeira = "objetos/batida-na-porta.ogg", foto = "objetos/foto.ogg", luz = "objetos/interruptor.ogg", porta = "objetos/porta-pesada.ogg", swell = "subidas/onda-ao-contrario.ogg", curto = "passagens/deslize.ogg";
const sons = [
  // [arquivo, segundo em que bate, volume em relação à voz, ajustes]
  [fundo, 0.08, -13, { fim: 2.6 }], [ven[1], 0.25, -14], [soco, T.famoso, -13, { fim: T.famoso + 0.8 }], ["objetos/lampada-piscando.ogg", T.apaga - 0.3, -15, { de: 0, ate: 0.5, pico: 0 }], [luz, T.apaga, -3], [luz, T.sumiu - 0.04, -4], [golpe, T.sumiu, -5], [sub, T.sumiu + 0.03, -9],
  ...C.map((t, i) => [ven[i % 4], t, -8.5, { lado: [0, 0.4, -0.3, 0, -0.4, 0, 0, 0][i] }]), [soco, T.ano, -11, { fim: T.ano + 0.7 }], [folha, T.segunda + 0.05, -8], [madeira, T.fechado + 0.04, -5, { de: 0, ate: 0.35 }], ["objetos/metal.ogg", T.fechado + 0.02, -22, { de: 0, ate: 0.6 }],
  [folha, T.nome + 0.02, -10], [soco, T.nome + 0.05, -13, { fim: T.nome + 0.7 }], [curto, T.ex, -14], [ven[3], T.tira, -14, { lado: 0.4 }], [madeira, T.tira + 0.25, -14, { de: 0, ate: 0.3, lado: 0.4 }], [ven[0], T.parede + 0.15, -10, { lado: -0.4 }],
  [porta, T.abre + 0.04, -9, { de: 0, ate: 1.6, sala: 0.5 }], [swell, T.abre + 0.15, -15, { fim: C[3] }], [golpe, T.porta, -14],
  [swell, T.flash - 0.02, -14], [foto, T.flash, -2], [golpe, T.flash + 0.01, -9], ...[0, 1, 2, 3].map((i) => [caneta, T.quatro + 0.02 + i * 0.13, -8 - i, { de: 0.3 + i * 0.9, ate: 0.55 + i * 0.9, pico: 0, lado: [-0.3, 0.3, -0.3, 0.3][i] }]), [soco, T.quatro, -12, { fim: T.quatro + 0.7 }],
  [folhas, C[4] + 0.25, -14, { de: 0, ate: 0.7 }], [soco, T.picasso, -9, { fim: T.picasso + 0.7 }], [golpe, T.picasso + 0.28, -5], [madeira, T.picasso + 0.28, -9, { de: 0, ate: 0.25 }],
  ["objetos/plateia.ogg", T.milhares + 0.4, -27, { de: 0, ate: 2.4, sala: 0.8, fim: T.vazia }], [ven[2], T.ver, -14], [golpe, T.vazia, -8], [sub, T.vazia + 0.02, -12],
  [ven[1], pal(7, 4) + 0.3, -13], [madeira, T.bau + 0.02, -2, { de: 0, ate: 0.35 }], [porta, T.bau + 0.02, -8, { de: 0, ate: 0.9 }], [sub, T.bau + 0.04, -9], [luz, T.dois + 0.3, -13], [luz, T.dois + 0.62, -13], [ven[0], T.ate + 0.2, -10, { lado: 0.5 }], [folha, T.ate + 0.42, -9, { lado: 0.2 }], [soco, T.florenca, -9, { fim: T.florenca + 0.8 }],
  [folhas, C[7] + 0.3, -13, { de: 0, ate: 1 }], [swell, T.mito - 0.03, -10], [golpe, T.mito, -3], [fundo, T.mito + 0.02, -8],
];
console.log(mixar({ aqui, dur: T.DUR, voz: comVoz ? "audio/voz.wav" : undefined, sons: sons.map(([a, t, db, o]) => [a, t, db - (comVoz ? 2 : 0), o]), musica: { arq: "audio/musica.wav", db: comVoz ? -10 : -3 } }));

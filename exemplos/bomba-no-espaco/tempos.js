/* Cortes e viradas, tirados da fala: trocar a voz move tudo junto. Usado por cenas.js e audio.mjs */
var F = (typeof FALA === "undefined" ? globalThis.FALA : FALA).frases, pal = (f, p) => F[f].palavras[p].t, ini = (f) => F[f].ini, fim = (f) => F[f].fim;
var T = {
  corte: [ini(1) - 0.27, pal(1, 10) - 0.06, ini(2) - 0.27, ini(3) - 0.27, ini(4) - 0.27, pal(4, 8) - 0.15, ini(5) - 0.27, ini(6) - 0.27, ini(7) - 0.27, ini(8) - 0.27],
  por: pal(0, 4), sol: pal(0, 6), risca: pal(0, 6) + 0.36, bomba: pal(0, 9), atomica: pal(0, 10), explode: pal(0, 11), espaco: pal(0, 13), julho: pal(1, 0), ano: pal(1, 2), ilha: pal(1, 5), pacifico: pal(1, 9), lancam: pal(1, 13), foguete: pal(1, 15),
  dentro: pal(2, 0), ogiva: pal(2, 2), cem: pal(2, 4), forte: pal(2, 7), hiroshima: pal(2, 11), boom: pal(3, 1), quatro: pal(3, 3), altura: pal(3, 6), hoje: pal(3, 8), estacao: pal(3, 11),
  havai: pal(4, 1), mil: pal(4, 5), ceu: pal(4, 9), acende: pal(4, 10), noite: pal(4, 14), trezentas: pal(4, 17), apagam: pal(4, 21), estranho: pal(5, 2), hotel: pal(5, 4), festa: pal(5, 6), terraco: pal(5, 8), assistir: pal(5, 10),
  radiacao: pal(6, 3), presa: pal(6, 5), terra: pal(6, 9), estragou: pal(6, 11), seis: pal(6, 14), sat: pal(6, 15), seguinte: pal(7, 2), tratado: pal(7, 5), proibe: pal(7, 6), noEsp: pal(7, 8), nunca: pal(7, 9), mais: pal(7, 10), cor: pal(8, 4), so: pal(8, 6), fecha: pal(8, 7), DUR: FALA.dur,
};
if (typeof window !== "undefined") Object.assign(window, { T, pal, ini, fim });

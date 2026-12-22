/* Cortes e viradas, tirados da fala: trocar a voz move tudo junto. Usado por cenas.js e audio.mjs */
var F = (typeof FALA === "undefined" ? globalThis.FALA : FALA).frases, pal = (f, p) => F[f].palavras[p].t, ini = (f) => F[f].ini, fim = (f) => F[f].fim;
var T = {
  corte: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => ini(i) - 0.27),
  famoso: pal(0, 5), sumiu: pal(0, 12), apaga: pal(0, 12) - 0.13, ano: pal(1, 1), segunda: pal(1, 2), fechado: pal(1, 6), nome: pal(2, 1), ex: pal(2, 3), tira: pal(2, 7), parede: pal(2, 12),
  abre: pal(3, 4), porta: pal(3, 6), museu: pal(4, 1), flash: pal(4, 6) + 0.12, lugar: pal(4, 7), quatro: pal(4, 10), ganchos: pal(4, 11), policia: pal(5, 1), picasso: pal(5, 5),
  estranha: pal(6, 5), milhares: pal(6, 6), fila: pal(6, 10), ver: pal(6, 12), vazia: pal(6, 15), dois: pal(7, 2), bau: pal(7, 6), ate: pal(7, 7), vender: pal(7, 10), florenca: pal(7, 12), queria: pal(8, 1), quadro: pal(8, 4), criou: pal(8, 5), mito: pal(8, 7), DUR: FALA.dur,
};
if (typeof window !== "undefined") Object.assign(window, { T, pal, ini, fim });

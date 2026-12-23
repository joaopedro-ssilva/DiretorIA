/* Quando cada coisa acontece, calculado a partir da fala: trocar a voz ou o texto move tudo junto. Usado por cenas.js e audio.mjs */
window.pal = (frase, palavra) => FALA.frases[frase].palavras[palavra].t;
window.T = {
  B: 60 / FALA.bpm, sopro: pal(1, 0) - 0.42, ta: pal(1, 1), chave: pal(2, 0) - 0.34, tenta: pal(2, 5) - 0.1, trava: pal(2, 8) + 0.2, vem: pal(3, 0) - 0.12,
  puxa: pal(4, 0) + 0.05, segura: pal(5, 0) - 0.2, solta: pal(6, 1), pousa: pal(7, 0) - 0.5, desce: pal(7, 3), dedo: pal(8, 0) - 0.1, encosta: pal(8, 2) + 0.12, bola: pal(9, 0) - 0.16, cresce: pal(9, 4), diminui: pal(9, 6),
  folha: pal(10, 0) - 0.12, respirou: pal(10, 6), minuto: pal(11, 0) - 0.22, esquece: pal(11, 5), lembra: pal(12, 0) - 0.1, mergulha: pal(12, 3) + 0.42, fim: Math.ceil(FALA.frases.at(-1).fim * FALA.bpm / 60 + 0.5) * 60 / FALA.bpm,   // meia batida depois da última palavra, arredondado pra batida: o fim emenda no começo dentro do compasso
};

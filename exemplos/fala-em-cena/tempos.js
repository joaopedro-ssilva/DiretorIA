/* Quando cada cena começa, calculado a partir da fala: trocar a voz ou o texto move tudo junto. Usado por cenas.js e audio.mjs */
window.pal = (frase, palavra) => FALA.frases[frase].palavras[palavra].t;
window.T = { B: 60 / FALA.bpm, lava: pal(1, 0) - 0.32, chave: pal(2, 0) - 0.34, liga: pal(2, 4) + 0.02, sol: pal(3, 0) - 0.2, marca: pal(4, 0) - 0.42, fim: FALA.dur };

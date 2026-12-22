/* Quando cada cena começa, calculado a partir da fala: trocar a voz ou o texto move tudo junto. Usado por cenas.js e audio.mjs */
window.pal = (frase, palavra) => FALA.frases[frase].palavras[palavra].t;
window.T = {
  B: 60 / FALA.bpm, apaga: [pal(1, 1), pal(1, 2)], vira: pal(2, 0) - 0.2, nao: pal(2, 3), entra: pal(3, 0) - 0.4, monstro: pal(3, 5),
  desce: pal(4, 0) - 0.35, nome: pal(4, 8), foco: [pal(5, 0) - 0.5, pal(6, 0) - 0.45, pal(7, 0) - 0.5], diz: [pal(5, 2), pal(6, 2), pal(7, 4)],
  some: pal(8, 0) - 0.4, volta: pal(9, 0) - 0.2, tamanho: pal(9, 3), terapia: pal(10, 0) - 0.42, alguem: pal(10, 3), acender: pal(10, 4) - 0.1, luz: pal(10, 7), marca: pal(11, 0) - 0.42, psi: pal(11, 1), fim: FALA.dur,
};

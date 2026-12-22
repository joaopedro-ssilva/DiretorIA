/* Quando cada cena começa, calculado a partir das frases */
window.pal = (frase, palavra) => FALA.frases[frase].palavras[palavra].t;
window.T = { B: 60 / FALA.bpm, pergunta: pal(1, 0) - 0.2, toque: pal(2, 0) - 0.12, lista: pal(3, 0) - 0.35, paga: pal(3, 4) + 0.1, junta: pal(4, 0) - 0.35, marca: pal(5, 0) - 0.3, fim: FALA.dur };

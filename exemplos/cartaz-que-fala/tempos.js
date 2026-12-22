/* Quando cada cena começa, calculado a partir da fala: trocar a voz ou o texto move tudo junto. Usado por cenas.js e audio.mjs */
window.pal = (frase, palavra) => FALA.frases[frase].palavras[palavra].t;   // instante em que a palavra é dita (contando do zero)
window.T = (() => {
  const B = 60 / FALA.bpm, letra = Math.ceil((FALA.frases[2].fim - 0.1) / (B / 2)) * (B / 2);
  return { B, olho: pal(1, 0) - 0.42, pedir: pal(1, 0) - 0.04, escuro: pal(2, 0) - 0.3, letra, apaga: letra + 4 * B, codigo: pal(3, 0) - 0.35, cai: pal(4, 0), marca: pal(5, 0) - 0.3, fim: FALA.dur };
})();

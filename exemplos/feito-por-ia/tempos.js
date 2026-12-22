/* Quando cada cena começa, calculado a partir da fala: trocar a voz ou o texto move tudo junto. Usado por cenas.js e audio.mjs */
window.pal = (frase, palavra) => FALA.frases[frase].palavras[palavra].t;
window.ima = (t) => Math.round(t / (30 / FALA.bpm)) * (30 / FALA.bpm);   // puxa pra meia batida mais perto
window.T = {
  B: 60 / FALA.bpm, cam: pal(1, 0) - 0.3, fecha: pal(1, 2) + 0.3, est: pal(2, 0) - 0.12, apaga: pal(2, 2) + 0.36, campo: pal(3, 0) - 0.42, clique: ima(pal(4, 0) - 0.42),
  escreve: pal(4, 3), desenha: pal(4, 4), anima: pal(4, 5), abre: pal(4, 6) - 0.1, musica: pal(4, 10), papel: pal(5, 0) - 0.34, bom: pal(5, 7), sabe: pal(6, 0) - 0.3,
  palco: pal(7, 0) - 0.42, luz: pal(7, 1), corre: pal(8, 0) - 0.12, claquete: pal(9, 0) - 0.42, corta: pal(9, 0) + 0.02, faz: pal(10, 0) - 0.14, dirige: pal(11, 0) - 0.16, marca: pal(12, 0) - 0.42, fim: FALA.dur,
};

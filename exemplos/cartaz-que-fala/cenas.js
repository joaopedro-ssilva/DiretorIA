/* Cartaz que fala: cada cena é uma função do tempo. Pra mudar uma cena, mexa só na função dela. */
const { lim, prog, mix, p2In, p3In, expoOut, inOut, costas, acaso } = CENA, { linhas, linha, sobe, onda, pisca, olhar } = CARTAZ, { ctx, L, A, fundo, t30 } = PALCO;
const FORTE = "#FF4A0A", CLARO = "#F3EDE2", ESCURO = "#0A0A0B", olho = (em, abre, fundo = CLARO, cor = ESCURO) => ({ em, abre, fundo, cor });

const mao = {
  soSei: CANETAO.palavra("eu só sei", 90, 330, 250, { r: -6, larg: 880 }),
  pula: CANETAO.palavra("faz essa letra", 90, 640, 170, { r: -6, larg: 880 }), pular: CANETAO.palavra("pular!", 150, 850, 330, { r: -6, larg: 760 }),
  assina: CANETAO.palavra("dirigido por você", 92, 1420, 130, { r: -4, larg: 890, cor: CLARO, peso: 0.046 }),
};

/* 1. O cartaz fala: a linha cresce quando é dita, os olhos acompanham, e a câmera entra por um deles */
function cartaz(t) {
  const f = t30(t), w = (i) => pal(0, i), em = olhar(f, [[0, 0, 0], [w(0), -0.8, -1], [w(1), 1, -0.6], [w(2) - 0.05, 0, 0.8], [w(3), 1, 1], [T.olho - 0.1, 0, 0]]), entra = prog(f, T.olho, T.pedir - T.olho), o = olho(em, pisca(f, [w(2) - 0.12, w(3) + 0.35]) * (1 - p2In(lim(entra * 2.2)))); let r;
  const desenha = () => { r = linhas(ctx, [
    { txt: "EU NÃO", peso: 1 + 0.9 * onda(f, w(0), w(2) - 0.05), acento: true, olho: o }, { txt: "SEI", peso: 0.7 + 0.9 * onda(f, w(1), w(2)) },
    { txt: "EDITAR", peso: 1.1 + 2.4 * onda(f, w(2) - 0.03, w(3) + 0.1), partes: (i) => 1 + 0.25 * Math.sin(i * 1.7 + f * 5) }, { txt: "VÍDEO", peso: 1.3 + 1.3 * onda(f, w(3) - 0.02, w(3) + 0.7), acento: true, olho: o },
  ], { x: 48, y: 216, w: L - 96, h: 1420, cor: ESCURO }); };
  fundo(FORTE); desenha(); if (!entra) return;
  const c = r[3].olhos[0], x = c.x + c.w / 2, y = c.y + c.h / 2, z = 1 + 30 * p3In(entra), k = inOut(lim(entra * 1.4)); fundo(FORTE); ctx.save(); ctx.translate(mix(x, L / 2, k), mix(y, A / 2, k)); ctx.scale(z, z); ctx.translate(-x, -y); desenha(); ctx.restore();
}
/* 2. A mão escreve, a máquina responde grande */
function pedir(t) {
  fundo(CLARO); const f = t30(t), q = pal(1, 3), k = expoOut(prog(f, q - 0.03, 0.4)), u = Math.max(0, f - q);
  mao.soSei.escreve(t, [pal(1, 0), pal(1, 1), pal(1, 2)], { dur: 0.24 });
  if (k > 0) linha(ctx, "PEDIR", 48, 700 + 500 * (1 - k), L - 96, 860 * k, { cor: ESCURO, partes: (i) => 1 + 0.9 * (1 - k) * (i % 2 ? 1 : -0.6) + 0.12 * Math.sin(i * 2 + u * 6) });
}
/* 3. O pedido, no escuro */
function pedido(t) { fundo(ESCURO); mao.pula.escreve(t, [pal(2, 0), pal(2, 1), pal(2, 2)], { dur: 0.22 }); mao.pular.escreve(t, [pal(2, 3)], { dur: 0.26 }); }
/* 4. A mesma palavra numa grade de 5 por 5, que muda de forma a cada batida. Cada forma devolve [altura da linha, largura da coluna, grossura] */
const { sin, exp } = Math, morro = (x, s) => exp(-(x * x) / (2 * s * s)), FORMAS = [
  (t, r, c) => [r === 2 ? 1 : 0, 1 + 0.62 * sin(c * 1.25 - t * 6 + 0.9), 1],
  (t, r, c) => [1 + 0.62 * sin(r * 1.3 - t * 6), 1 + 0.6 * sin(c * 1.2 + r * 0.95 - t * 6), 1],
  (t, r, c) => [0.16 + 1.5 * morro(r - 2 - 2.1 * sin(t * 5.6), 0.8), 0.16 + 1.5 * morro(c - 2 - 2.1 * sin(t * 5.6 + 1.3), 0.8), 1],
  (t, r, c) => [r === 2 ? 1 : 0, 1 + 0.58 * sin(c * 1.7 + t * 7), 0.5 + 0.5 * sin(c * 1.4 + t * 9)],
], CORES = [[FORTE, ESCURO], [ESCURO, CLARO], [CLARO, ESCURO], [FORTE, CLARO]];
function grade(t) {
  const f = t30(t), u = f - T.letra, b = Math.max(0, u / T.B), i = Math.min(3, Math.floor(b)), k = i ? costas(lim((b - i) / 0.62), 0.9) : 1, de = FORMAS[Math.max(0, i - 1)], pra = FORMAS[i], m = 34, vao = 14; fundo(CORES[i][0]); ctx.fillStyle = CORES[i][1];
  const v = (r, c, n) => Math.max(0, mix(de(u, r, c)[n], pra(u, r, c)[n], k)), H = [0, 1, 2, 3, 4].map((r) => v(r, 0, 0)), sh = H.reduce((a, x) => a + x, 0), entra = expoOut(prog(f, T.letra, 0.3)); let y = m;
  for (let r = 0; r < 5; r++) { const h = ((A - 2 * m) * H[r]) / sh, W = [0, 1, 2, 3, 4].map((c) => v(r, c, 1)), sw = W.reduce((a, x) => a + x, 0); let x = m; if (h > vao) [..."PULAR"].forEach((s, c) => { const w = ((L - 2 * m) * W[c]) / sw; if (w > vao) ELASTICA.desenha(ctx, s, x + vao / 2, y + vao / 2 + ((h - vao) * (1 - entra)) / 2, w - vao, (h - vao) * entra, lim(v(r, c, 2))); x += w; }); y += h; }
}
/* 5. O texto que corre é o código deste vídeo de verdade. A palavra é a parte acesa; depois tudo cai e as letras da frase saem de dentro dele */
const TEXTO = [cartaz, pedir, grade, ...FORMAS].map(String).join("\n").split("\n").flatMap((l) => l.match(/.{1,74}/g) ?? []), PARA = TEXTO.length * 3;
const forma = (c, k) => { ["CÓ", "DI", "GO"].forEach((s, r) => { const p = r === 1 ? [1, 0.36] : [1, 1], a = 345 * k; let x = 34; [...s].forEach((l, j) => { const w = (996 * p[j]) / (p[0] + p[1]); ELASTICA.traca(c, l, x, 505 + r * 361 + (345 - a) / 2, w, a, 1); x += w + 16; }); }); };
const palavra = (txt, x, y, passo, tam, em, mao) => [...txt].map((c, i) => ({ c, x: x + i * passo, y: y - (mao ? 14 * i : 0), tam, em: em - T.cai + 0.05 * i, mao }));
const frase = [...palavra("quem", 62, 760, 120, 200, pal(4, 1)), ...palavra("dirige", 62, 955, 120, 200, pal(4, 2)), ...palavra("é", 902, 955, 0, 200, pal(4, 3)), ...palavra("você", 150, 1330, 205, 440, pal(4, 4), true)];   // letra de mão não tem um bom "é": ele fica na letra de máquina
const cai = DESMONTA({ linhas: TEXTO, de: PARA, forma, frase });
function codigo(t) { const k = 1 - prog(t, T.codigo, T.cai - T.codigo); cai.parede(ctx, t, { acesa: expoOut(prog(t, pal(3, 4) - 0.05, 0.55)), corre: Math.round(PARA - 150 * k ** 2.2), cheia: lim((t - T.codigo) * 3.2) }); }
function desmonta(t) { cai.solta(ctx, t - T.cai, { sobe: 1500 * p2In(prog(t, T.marca - 0.02, 0.24)) }); }
/* 6. Fim: o cartaz sobe com a marca e a tinta toma a tela */
const borda = (x, t) => 26 * sin(x / 150 + t * 5) + 15 * sin(x / 57 - t * 8) + 16 * (acaso(Math.floor(x / 9)) - 0.5);
function marca(t) {
  const f = t30(t), q = pal(5, 0), chega = expoOut(prog(f, T.marca, 0.3)), topo = mix(A, 216, chega), toma = inOut(prog(f, q + 0.35, 0.6)), em = olhar(f, [[0, 0, 0], [q + 0.35, 0, 1], [q + 0.9, 0, -0.6, 0.3], [q + 1.3, 0, 0]]), o = [em, pisca(f, [q + 0.3, q + 1.5])];
  const poe = (cor, a, b) => linhas(ctx, [{ txt: "DIRE" }, { txt: "TOR", peso: 1 + 0.5 * onda(f, q + 0.1, q + 0.6), olho: olho(...o, a, b) }, { txt: "IA", peso: 1.1 + 0.7 * onda(f, q + 0.3, q + 1), partes: (i) => (i ? 1 : 0.7) }], { x: 48, y: topo, w: L - 96, h: 1130, cor });
  if (chega < 1) { ctx.fillStyle = "#060607"; ctx.fillRect(0, topo - 60, L, A); } else fundo("#060607"); poe(CLARO, "#060607", CLARO);
  if (toma > 0) { const y0 = mix(A + 60, -90, toma); ctx.save(); ctx.beginPath(); ctx.moveTo(-10, A + 10); for (let x = -10; x <= L + 10; x += 6) ctx.lineTo(x, y0 + borda(x, f)); ctx.lineTo(L + 10, A + 10); ctx.closePath(); ctx.clip(); fundo(FORTE); poe(ESCURO, CLARO, ESCURO); ctx.restore(); }
  mao.assina.escreve(t, [0.7, 0.85, 1.0].map((d) => q + d), { dur: 0.24 });
}

PALCO.monta({ dur: T.fim, desenha: (t) => {
  if (t < T.pedir) cartaz(t); else if (t < T.escuro) pedir(t); else if (t < T.letra) pedido(t); else if (t < T.apaga) grade(t);
  else if (t < T.codigo) fundo(ESCURO); else if (t < T.cai) codigo(t); else { if (t < T.marca + 0.3) desmonta(t); if (t >= T.marca) marca(t); }
} });

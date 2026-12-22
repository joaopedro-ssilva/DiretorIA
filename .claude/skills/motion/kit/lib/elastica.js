/* LETRA ELÁSTICA: desenha a letra ocupando exatamente a caixa dada. A largura vem do eixo da fonte (o traço não deforma como no scale);
   só o que passa do limite da fonte é esticado. Os desenhos das letras estão em lib/glifos.js (maiúsculas, números e pontuação). Exemplo: exemplos/cartaz-que-fala/ */
(() => {
  const lim = (x) => Math.max(0, Math.min(1, x)), memo = {};
  /* pontos com largura k e peso g (0 a 1): mistura dos 4 extremos [estreita-fina, estreita-preta, larga-fina, larga-preta] */
  const pontos = (G, k, g) => { const [a, b, c, d] = G.pts, u = (1 - k) * (1 - g), v = (1 - k) * g, w = k * (1 - g), z = k * g, r = new Float32Array(a.length); for (let i = 0; i < r.length; i++) r[i] = a[i] * u + b[i] * v + c[i] * w + d[i] * z; return r; };
  const caixa = (p) => { let a = 1e9, b = -1e9; for (let i = 0; i < p.length; i += 2) { if (p[i] < a) a = p[i]; if (p[i] > b) b = p[i]; } return [a, b]; };
  const larg = (c, g) => { const id = c + g.toFixed(2); if (!memo[id]) { const G = GLIFOS[c], f = (k) => { const [a, b] = caixa(pontos(G, k, g)); return b - a; }; memo[id] = [f(0), f(1)]; } return memo[id]; };   // largura natural nos dois extremos, com altura 1
  /* traça a letra no contexto; x, y = canto de cima à esquerda da caixa. Quem chama faz fill() ou stroke().
     so = traça um contorno só (no "0" e no "O", 1 é o miolo: serve pra pintar o furo ou pôr um olho dentro). Devolve a caixa do que traçou */
  function traca(ctx, c, x, y, w, h, peso = 1, so = -1) {
    const G = GLIFOS[c]; if (!G || w < 0.5 || h < 0.5) return null;
    const [w0, w1] = larg(c, peso), k = lim((w / h - w0) / (w1 - w0 || 1)), p = pontos(G, k, peso), [a, b] = caixa(p), ex = w / (b - a), X = (v) => x + (v - a) * ex, Y = (v) => y + h - v * h, B = [1e9, 1e9, -1e9, -1e9]; let i = 0, n = -1;
    for (const o of G.ops) {
      if (o === "M") n++; const q = o === "Z" ? 0 : o === "Q" ? 4 : o === "C" ? 6 : 2, v = []; for (let j = 0; j < q; j += 2) v.push(X(p[i + j]), Y(p[i + j + 1])); i += q;
      if (so >= 0 && n !== so) continue;
      for (let j = 0; j < q; j += 2) { B[0] = Math.min(B[0], v[j]); B[1] = Math.min(B[1], v[j + 1]); B[2] = Math.max(B[2], v[j]); B[3] = Math.max(B[3], v[j + 1]); }
      if (o === "M") ctx.moveTo(...v); else if (o === "L") ctx.lineTo(...v); else if (o === "Q") ctx.quadraticCurveTo(...v); else if (o === "C") ctx.bezierCurveTo(...v); else ctx.closePath();
    }
    return { x: B[0], y: B[1], w: B[2] - B[0], h: B[3] - B[1] };
  }
  const desenha = (ctx, c, x, y, w, h, peso = 1) => { ctx.beginPath(); traca(ctx, c, x, y, w, h, peso); ctx.fill(); };
  /* palavra inteira numa faixa: partes = quanto cada letra pega da largura (qualquer escala) */
  function palavra(ctx, txt, x, y, w, h, { partes, peso = 1, vao = 0.012 } = {}) {
    const n = txt.length, q = partes ?? Array(n).fill(1), s = q.reduce((a, b) => a + b, 0), v = w * vao, util = w - v * (n - 1); let u = x; ctx.beginPath();
    [...txt].forEach((c, i) => { const l = (util * q[i]) / s; traca(ctx, c, u, y, l, h, typeof peso === "function" ? peso(i) : peso); u += l + v; }); ctx.fill();
  }
  globalThis.ELASTICA = { desenha, traca, palavra, larg };
})();

/* DESENHO: linha de giz que vira outra coisa, e desenho que vira cômodo com cor, luz e sombra. Sem 3D: é tudo canvas.
   <script src="../../.claude/skills/motion/kit/lib/desenho.js"></script> depois de cena.js. Tudo é função pura do tempo.
   Uso completo: exemplos/comodo-psicologia/ (linha que se transforma, luz que revela) e exemplos/vao-interiores/ (fio que vira sala) */
(() => {
  const { lim, mix, acaso } = CENA, { L, A } = PALCO, TAU = Math.PI * 2;
  const tela = () => { const c = document.createElement("canvas"); c.width = L; c.height = A; const x = c.getContext("2d"); x.zera = () => { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.filter = "none"; x.clearRect(0, 0, L, A); return x; }; return x; };

  /* FORMA: um path de SVG vira lista de pontos igualmente espaçados. Comece todas as formas no mesmo canto e no mesmo sentido: é isso que faz a troca ficar limpa */
  function forma(d, n = 280, { s = 1, x = 0, y = 0 } = {}) {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); const c = p.getTotalLength();
    return Array.from({ length: n }, (_, i) => { const q = p.getPointAtLength((c * i) / (n - 1)); return [x + q.x * s, y + q.y * s]; });
  }
  /* MORFA: a linha A vira a linha B (k de 0 a 1, pode passar um pouco de 1). As duas com o mesmo número de pontos */
  const morfa = (a, b, k) => (k === 0 ? a : k === 1 ? b : a.map((p, i) => [mix(p[0], b[i][0], k), mix(p[1], b[i][1], k)]));
  /* SOLTO: tremor de mão, redesenhado a cada 4 quadros. É o que faz parecer desenhado e vivo mesmo parado. A troca cai sempre no começo de um quadro: no meio, o rastro mistura as duas e a linha sai dobrada */
  const solto = (ps, t, amp = 3, semente = 0) => { const q = (Math.floor(t * 30 + 1e-6) >> 2) % 5 + semente * 11; return ps.map(([x, y], i) => [x + amp * Math.sin(i * 0.31 + q * 5.3) + amp * 0.6 * Math.sin(i * 0.83 + q * 9.1), y + amp * Math.sin(i * 0.27 + q * 7.7 + 2) + amp * 0.6 * Math.sin(i * 0.71 + q * 3.9)]); };
  const caminho = (c, ps, fecha) => { c.beginPath(); for (const p of ps) c.lineTo(p[0], p[1]); if (fecha) c.closePath(); };
  /* TRAÇO: a linha se desenha. k de 0 a 1 ao longo dela; de > 0 apaga o começo */
  function traco(c, ps, k = 1, de = 0) {
    if (k <= de) return; const n = ps.length - 1, a = lim(de) * n, b = lim(k) * n, em = (u) => { const i = Math.min(n - 1, Math.floor(u)), f = u - i; return [mix(ps[i][0], ps[i + 1][0], f), mix(ps[i][1], ps[i + 1][1], f)]; };
    c.beginPath(); c.moveTo(...em(a)); for (let i = Math.floor(a) + 1; i <= Math.floor(b); i++) c.lineTo(ps[i][0], ps[i][1]); c.lineTo(...em(b)); c.stroke();
  }
  /* GIZ: camada onde a linha ganha textura de giz. g.zera(), desenha em g com as mesmas coordenadas da tela, g.poe(destino) */
  function giz(falha = 0.55) {
    const g = tela(), r = document.createElement("canvas"); r.width = r.height = 512; const x = r.getContext("2d"), d = x.createImageData(512, 512); for (let i = 0; i < 512 * 512; i++) { const v = acaso(i % 90001) * 0.6 + acaso((i >> 1) % 70001 + 7) * 0.4; d.data[i * 4 + 3] = v > falha ? 255 * lim((v - falha) * 3) : 0; } x.putImageData(d, 0, 0); const pat = g.createPattern(r, "repeat");
    g.poe = (dest, alfa = 1) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-out"; g.globalAlpha = 0.75; g.filter = "none"; g.fillStyle = pat; g.fillRect(0, 0, L, A); g.restore(); dest.save(); dest.setTransform(1, 0, 0, 1, 0, 0); dest.globalAlpha = alfa; dest.drawImage(g.canvas, 0, 0); dest.restore(); };
    return g;
  }
  /* CÔMODO: a câmera de uma sala desenhada. P(x, y, z) = onde o ponto cai na tela; z = 1 é a parede do fundo, menor que 1 é mais perto.
     cam.x, cam.y e cam.z andam pela sala. em(c, x, y, z, fn) desenha um objeto apoiado nesse ponto, no tamanho certo pra distância */
  function comodo({ cx = 540, cy = 1000 } = {}) {
    const o = { cam: { x: 0, y: 0, z: 0 }, P: (x, y, z = 1) => { const q = Math.max(0.035, z - o.cam.z); return [cx + (x - o.cam.x) / q, cy + (y - o.cam.y) / q]; },
      em(c, x, y, z, fn) { const q = z - o.cam.z; if (q < 0.05) return; c.save(); c.translate(...o.P(x, y, z)); c.scale(1 / q, 1 / q); fn(c); c.restore(); } }; return o;
  }
  /* ACENDE: a luz revela a versão colorida por cima do desenho. aceso = canvas com tudo colorido; poças = [{ x, y, r, f }], f = força de 0 a 1 */
  const mascara = tela();
  function acende(dest, aceso, pocas) {
    const m = mascara; m.zera(); m.globalCompositeOperation = "lighter";
    for (const { x, y, r, f = 1 } of pocas) { if (f <= 0 || r <= 1) continue; const g = m.createRadialGradient(x, y, 0, x, y, r); for (const [q, v] of [[0, 1], [0.62, 1], [0.82, 0.55], [1, 0]]) g.addColorStop(q, `rgba(255,255,255,${v * f})`); m.fillStyle = g; m.fillRect(x - r, y - r, 2 * r, 2 * r); }
    const c = aceso.canvas.getContext("2d"); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.filter = "none"; c.globalCompositeOperation = "destination-in"; c.drawImage(m.canvas, 0, 0); c.restore(); dest.drawImage(aceso.canvas, 0, 0);
  }
  globalThis.DESENHO = { tela, forma, morfa, solto, caminho, traco, giz, comodo, acende, TAU };
})();

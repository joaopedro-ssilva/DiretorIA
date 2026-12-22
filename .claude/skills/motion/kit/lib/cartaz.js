// Cartaz elástico que fala e olha: linhas de letra preenchem o quadro, crescem na palavra dita, e o furo do "0" e do "O" vira olho.
// Precisa de lib/glifos.js e lib/elastica.js. Tudo é função do tempo: desenhar de novo a cada quadro, com
//   t = Math.floor(t * 30 + 1e-6) / 30   (senão o --rastro borra a letra).
//   CARTAZ.linhas(ctx, [{ txt: "100%", peso: 1.9, olho: { fundo: "#fff", cor: "#000", em: CARTAZ.olhar(t, [[0, 0, 0], [1.2, 1, -1]]), abre: CARTAZ.pisca(t, [2.1]) } }, ...], { x, y, w, h, cor })
//   peso da linha = 1 + 1.1 * CARTAZ.onda(t, inicioDaPalavra, fimDaPalavra)
// Exemplo: exemplos/cartaz-que-fala (abertura e fim).
window.CARTAZ = (() => {
  const lim = (v) => Math.max(0, Math.min(1, v)), prog = (t, a, d) => lim((t - a) / d), io = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2), mola = (p, s = 1.1) => 1 + (s + 1) * (p - 1) ** 3 + s * (p - 1) ** 2;
  const sobe = (t, t0, d = 0.3) => (t < t0 ? 0 : mola(prog(t, t0, d))), onda = (t, t0, t1) => sobe(t, t0) - io(prog(t, t1, 0.3));   // sobe = cresce e fica; onda = cresce e volta
  const pisca = (t, quando, d = 0.2) => 1 - 0.96 * Math.max(0, ...quando.map((q) => (t < q ? 0 : 1 - Math.abs(prog(t, q, d) * 2 - 1))));   // vai em olho.abre
  /* lista de [quando, x, y, duração]; x e y de -1 a 1. O olho salta rápido e para, como olho de verdade */
  const olhar = (t, l) => { let x = l[0][1], y = l[0][2]; for (const [q, nx, ny, d = 0.12] of l) { const k = io(prog(t, q, d)); x += (nx - x) * k; y += (ny - y) * k; } return [x, y]; };
  /* uma linha. partes(i, letra) = largura relativa de cada letra; grosso = 0 a 1 ou função da letra; acento = reserva 20% em cima. Devolve a caixa de cada olho */
  function linha(ctx, txt, x, y, w, h, { cor = "#000", partes, grosso = 1, acento = false, olho, vao = 13 } = {}) {
    const ls = [...txt], p = ls.map((c, i) => (c === " " ? 0.16 : "IÍ1".includes(c) ? 0.52 : 1) * (partes ? partes(i, c) : 1)), s = p.reduce((a, b) => a + b, 0), util = w - vao * (ls.length - 1), ya = acento ? y + h * 0.2 : y, ha = acento ? h * 0.8 : h, olhos = []; let u = x;
    ls.forEach((c, i) => {
      const l = (util * p[i]) / s, g = typeof grosso === "function" ? grosso(c) : grosso;
      if (c !== " " && ha > 3) {
        ctx.fillStyle = cor; ELASTICA.desenha(ctx, c, u, ya, l, ha, g);
        if (olho && "0O".includes(c) && ha > 40) {
          ctx.beginPath(); const f = ELASTICA.traca(ctx, c, u, ya, l, ha, g, 1), pw = f.w * 0.62, cheio = Math.min(f.h * 0.46, pw * 2.1), ph = cheio * olho.abre, px = f.x + f.w / 2 + olho.em[0] * f.w * 0.19, py = f.y + f.h / 2 + olho.em[1] * (f.h / 2 - cheio / 2 - f.w * 0.12);
          ctx.fillStyle = olho.fundo; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = olho.cor; ctx.beginPath(); ctx.roundRect(px - pw / 2, py - ph / 2, pw, ph, Math.min(pw, ph) / 2); ctx.fill(); ctx.restore(); olhos.push(f);
        }
      }
      u += l + vao;
    });
    return olhos;
  }
  /* o cartaz inteiro: as linhas dividem a altura pelo peso. antes = espaço vazio aberto antes da linha (pra uma palavra escrita à mão entrar no meio) */
  function linhas(ctx, lista, { x, y, w, h, cor, vao = 20 }) {
    const s = lista.reduce((a, l) => a + (l.peso ?? 1), 0), util = h - vao * (lista.length - 1) - lista.reduce((a, l) => a + (l.antes ?? 0), 0), r = [];
    for (const l of lista) { y += l.antes ?? 0; const a = (util * (l.peso ?? 1)) / s; r.push({ y, h: a, olhos: linha(ctx, l.txt, x, y, w, a, { cor, ...l }) }); y += a + vao; }
    return r;
  }
  return { linha, linhas, sobe, onda, pisca, olhar };
})();

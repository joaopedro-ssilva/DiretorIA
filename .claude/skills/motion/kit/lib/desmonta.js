/* DESMONTA: uma parede de texto (código, lista, contrato) se solta da tela, cai e faz pilha; as letras de uma frase são achadas nela e pulam pro lugar.
     const cai = DESMONTA({ linhas, de: 0, forma: (ctx) => { ...traça o que está aceso... }, frase: [{ c: "g", x: 74, y: 770, tam: 224, em: 0.2 }, ...] });
     cai.parede(ctx, t, { acesa: 0 a 1, corre: linha })      a parede antes de cair          cai.solta(ctx, u, { sobe })      u = segundos desde a queda
   em = quando aquela letra pula, em segundos desde a queda. mao: true = no ar ela troca a fonte de máquina pela letra de mão. Exemplo: exemplos/cartaz-que-fala */
window.DESMONTA = ({ linhas, de = 0, forma, frase, tam = 24, alto = 28, cor = "#F3EDE2", viva = "#FF4A0A", fundo = "#060607" }) => {
  const { L, A } = PALCO, lim = (v) => Math.max(0, Math.min(1, v)), mix = (a, b, k) => a + (b - a) * k, n = Math.ceil(A / alto) + 1, fonte = `700 ${tam}px Cod`, acaso = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }; let caem, voam;
  const linha = (i) => linhas[((i % linhas.length) + linhas.length) % linhas.length];
  function parede(ctx, t, { acesa = 0, corre = de, cheia = 1 } = {}) {
    const ini = Math.floor(corre), dy = (corre - ini) * alto; ctx.fillStyle = fundo; ctx.fillRect(0, 0, L, A); ctx.font = fonte; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
    const escreve = () => { for (let i = 0; i < n + 1; i++) { const l = linha(ini + i); ctx.fillText(l.slice(0, Math.ceil(l.length * cheia)), 18, i * alto - dy + tam); } };
    ctx.fillStyle = cor; ctx.globalAlpha = mix(0.7, 0.13, acesa); escreve(); if (acesa > 0) { ctx.save(); ctx.beginPath(); forma(ctx, acesa); ctx.clip(); ctx.globalAlpha = 0.17 * acesa; ctx.fillRect(0, 0, L, A); ctx.globalAlpha = acesa; escreve(); ctx.restore(); } ctx.globalAlpha = 1;
  }
  function prepara(ctx) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = fonte; const cw = ctx.measureText("0").width, r = []; ctx.beginPath(); forma(ctx, 1);
    for (let i = 0; i < n; i++) [...linha(de + i)].forEach((c, j) => { const x = 18 + j * cw, y = i * alto + tam; if (c !== " " && x < L) r.push({ c, x, y, n: r.length, acesa: ctx.isPointInPath(x + cw / 2, y - tam / 3) }); }); ctx.restore();
    const usada = new Set(), sem = (c) => c.normalize("NFD")[0].toLowerCase(); voam = [];   // cada letra da frase é achada na parte acesa, longe das outras
    frase.forEach((f, k) => { const tem = r.filter((q) => q.acesa && !usada.has(q.n) && sem(q.c) === sem(f.c)), nota = (q) => Math.min(...voam.map((o) => Math.hypot(o.x0 - q.x, o.y0 - q.y)), 900) + 260 * acaso(q.n + k), e = (tem.length ? tem : r.filter((q) => !usada.has(q.n))).reduce((a, b) => (nota(b) > nota(a) ? b : a)); usada.add(e.n); voam.push({ ...f, x0: e.x, y0: e.y, k }); });
    const pilha = {}; caem = r.filter((q) => !usada.has(q.n)).sort((a, b) => b.y - a.y).map((q) => { const c0 = Math.floor(q.x / 29); let cc = c0; for (let d = -4; d <= 4; d++) if (c0 + d >= 0 && (c0 + d) * 29 < L && (pilha[c0 + d] ?? 0) + Math.abs(d) * 2 < (pilha[cc] ?? 0)) cc = c0 + d; const m = (pilha[cc] = (pilha[cc] ?? 0) + 1); return { ...q,   // escorrega pra coluna vizinha mais baixa
      fim: A - 4 - m * 2.6 - 10 * acaso(q.n), em: 0.3 * acaso(q.n + 7) + 0.16 * (1 - q.y / A), gira: (acaso(q.n + 3) - 0.5) * 5, dx: (cc - c0) * 29 + (acaso(q.n + 5) - 0.5) * 70 }; });
  }
  function solta(ctx, u, { sobe = 0 } = {}) {
    if (!caem) prepara(ctx); ctx.fillStyle = fundo; ctx.fillRect(0, 0, L, A); ctx.textBaseline = "alphabetic"; ctx.textAlign = "left"; ctx.font = fonte; const poe = (a, x, y) => ctx.setTransform(Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), x, y - sobe);
    for (const q of caem) { const p = Math.max(0, u - 0.05 - q.em), y = Math.min(q.fim, q.y + 2900 * p * p), k = lim((y - q.y) / Math.max(1, q.fim - q.y)); ctx.globalAlpha = mix(q.acesa ? 1 : 0.13, 0.42, k); ctx.fillStyle = cor; poe(q.gira * k, q.x + q.dx * k, y); ctx.fillText(q.c, 0, 0); }
    for (const q of voam) {
      const p = lim((u - q.em) / 0.44), v = 1 - (1 - p) ** 3, k = p <= 0 ? 0 : 1 + 1.7 * (v - 1) ** 3 + 0.7 * (v - 1) ** 2, arco = Math.sin(Math.PI * lim(v)) * (q.k % 2 ? 150 : -150), tm = mix(tam, q.tam, k), h = q.mao ? lim((p - 0.35) / 0.3) : 0, tr = q.mao ? acaso(Math.floor(u * 8) * 3 + q.k) - 0.5 : 0;
      poe((1 - lim(v)) * Math.sin(p * 6) * 0.5 * (p > 0) + (q.mao ? -0.09 * k + tr * 0.02 : 0), mix(q.x0, q.x, k) + arco * 0.5, mix(q.y0, q.y, k) - Math.abs(arco) * 0.6);
      if (h < 1) { ctx.globalAlpha = (1 - h) * mix(0.6, 1, lim(u / 0.1)); ctx.fillStyle = q.mao || p < 0.6 ? viva : cor; ctx.font = `800 ${tm}px Cod`; ctx.fillText(q.c, 0, 0); }
      if (h > 0) { ctx.globalAlpha = h; ctx.fillStyle = ctx.strokeStyle = viva; ctx.lineWidth = tm * 0.036; ctx.lineJoin = "round"; ctx.font = `400 ${tm}px Mao`; ctx.fillText(q.c, 0, 0); ctx.strokeText(q.c, 0, 0); }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  }
  return { parede, solta };
};

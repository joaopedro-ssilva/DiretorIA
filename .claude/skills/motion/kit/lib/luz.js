/* LUZ: luz, sombra e volume desenhados no canvas, sem 3D. É o que faz um fundo escuro parecer estúdio e uma bola parecer objeto.
   <script src="../../.claude/skills/motion/kit/lib/luz.js"></script> depois de cena.js. Tudo é função pura do tempo.
   Uso completo: exemplos/feito-por-ia/. A luz vem sempre de cima e da esquerda: misturar direções desmancha o volume. */
(() => {
  const { lim, mix, acaso, viva } = CENA, TAU = Math.PI * 2;
  const cor = (c, k = 1, a = 1) => `rgba(${c.map((v) => Math.round(Math.max(0, Math.min(255, v * k)))).join(",")},${a})`;   // [r,g,b], quanto de luz, transparência
  const claro = (c, k) => c.map((v) => mix(v, 255, k));
  const radial = (ctx, x, y, r0, x1, y1, r1, paradas) => { const g = ctx.createRadialGradient(x, y, r0, x1, y1, r1); for (const [p, c] of paradas) g.addColorStop(p, c); return g; };
  const linear = (ctx, x, y, x1, y1, paradas) => { const g = ctx.createLinearGradient(x, y, x1, y1); for (const [p, c] of paradas) g.addColorStop(p, c); return g; };

  /* SALA: o fundo. Luz que cai de um ponto, anéis finos que se abrem e poeira no ar. luz = 0 apaga, 1 normal */
  function sala(ctx, t, { luz = 1, x = 540, y = 820, tom = [46, 47, 52], aneis = 1, poeira = 1, L = 1080, A = 1920 } = {}) {
    ctx.fillStyle = "#08080A"; ctx.fillRect(0, 0, L, A); const px = x + 60 * Math.sin(t * 0.7);
    ctx.fillStyle = radial(ctx, px, y, 0, x, y, 1150, [[0, cor(tom, luz, luz)], [0.45, cor(tom, 0.53 * luz, luz)], [1, "rgba(8,8,10,0)"]]); ctx.fillRect(0, 0, L, A);
    ctx.lineWidth = 1.5; for (let i = 0; i < 3 && aneis; i++) { const r = 330 + i * 190 + ((t * 26) % 190); ctx.strokeStyle = `rgba(244,242,236,${Math.max(0, 0.11 * luz * aneis * (1 - (r - 330) / 620))})`; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); }
    for (let i = 0; i < 70 && poeira; i++) { const z = 0.4 + acaso(i), qx = ((acaso(i + 90) * (L + 220) + t * 26 * z) % (L + 220)) - 110, qy = ((acaso(i + 200) * (A + 180) - t * 60 * z + 9000) % (A + 180)) - 90; ctx.fillStyle = `rgba(244,242,236,${poeira * (0.05 + 0.22 * acaso(i + 300) * (0.6 + 0.4 * Math.sin(t * 2 + i)))})`; ctx.beginPath(); ctx.arc(qx, qy, 0.8 + 1.5 * z * acaso(i + 400), 0, TAU); ctx.fill(); }
  }
  /* HALO: o clarão em volta do que tem luz própria */
  function halo(ctx, x, y, r, c, f = 1) { if (f <= 0) return; ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = radial(ctx, x, y, 0, x, y, r, [[0, cor(c, 1, 0.55 * f)], [0.3, cor(c, 1, 0.2 * f)], [1, cor(c, 1, 0)]]); ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore(); }
  /* BOLA: esfera polida. luz = quanto a sala ilumina; sx, sy e ang = esticada na direção do movimento */
  function bola(ctx, x, y, r, { c = [255, 46, 58], luz = 1, sx = 1, sy = 1, ang = 0 } = {}) {
    if (r <= 0) return; const l = mix(0.3, 1, luz); ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(sx, sy); ctx.rotate(-ang); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
    ctx.fillStyle = radial(ctx, -0.34 * r, -0.42 * r, 0, -0.16 * r, -0.2 * r, 1.28 * r, [[0, cor(claro(c, 0.2 * luz), l)], [0.2, cor(c, l)], [0.55, cor(c, 0.72 * l)], [0.84, cor(c, 0.34 * l)], [1, cor(c, 0.2 * l)]]); ctx.fillRect(-r, -r, 2 * r, 2 * r);
    ctx.fillStyle = radial(ctx, -0.07 * r, -0.09 * r, 0.84 * r, 0, 0, 1.01 * r, [[0, "rgba(255,255,255,0)"], [0.75, cor(claro(c, 0.1), 1, 0.12 * luz)], [1, cor(claro(c, 0.3), 1, 0.3 * luz)]]); ctx.fillRect(-r, -r, 2 * r, 2 * r);   // luz que volta do chão, na borda
    ctx.save(); ctx.translate(-0.33 * r, -0.5 * r); ctx.rotate(-0.55); ctx.scale(1, 0.52); ctx.fillStyle = radial(ctx, 0, 0, 0, 0, 0, 0.36 * r, [[0, `rgba(255,255,255,${0.95 * luz})`], [0.36, `rgba(255,255,255,${0.55 * luz})`], [1, "rgba(255,255,255,0)"]]); ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore(); ctx.restore();
  }
  /* SOMBRA no chão: quanto mais longe o objeto, maior e mais fraca. h = altura do objeto acima do chão */
  function sombra(ctx, x, y, w, { h = 0, f = 0.7 } = {}) { const k = 1 / (1 + h / 220), rw = w * (1 + h / 500); ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.2); ctx.fillStyle = radial(ctx, 0, 0, 0, 0, 0, rw, [[0, `rgba(0,0,0,${f * k})`], [0.45, `rgba(0,0,0,${0.55 * f * k})`], [1, "rgba(0,0,0,0)"]]); ctx.fillRect(-rw, -rw, 2 * rw, 2 * rw); ctx.restore(); }
  /* FEIXE: refletor de cima, com borda macia, poeira dentro e a poça de luz no chão. f = força */
  function feixe(ctx, t, { x = 540, y0 = -60, y1 = 1300, w0 = 90, w1 = 760, f = 1, c = [250, 250, 250] } = {}) {   // cor neutra: luz fraca e colorida vira faixa na tela
    if (f <= 0) return; ctx.save(); ctx.globalCompositeOperation = "lighter";
    ctx.save(); ctx.filter = "blur(26px)"; for (let i = 0; i < 4; i++) { const k = 0.5 + 0.17 * i, a = 0.075 * f; ctx.fillStyle = linear(ctx, 0, y0, 0, y1, [[0, cor(c, 1, a * 2.2)], [0.6, cor(c, 1, a * 0.8)], [1, cor(c, 1, a * 0.25)]]); ctx.beginPath(); ctx.moveTo(x - (w0 * k) / 2, y0); ctx.lineTo(x + (w0 * k) / 2, y0); ctx.lineTo(x + (w1 * k) / 2, y1); ctx.lineTo(x - (w1 * k) / 2, y1); ctx.fill(); } ctx.restore();
    ctx.save(); ctx.translate(x, y1); ctx.scale(1, 0.2); const r = w1 * 0.62; ctx.fillStyle = radial(ctx, 0, 0, 0, 0, 0, r, [[0, cor(c, 1, 0.5 * f)], [0.55, cor(c, 1, 0.26 * f)], [0.8, cor(c, 1, 0.07 * f)], [1, cor(c, 1, 0)]]); ctx.fillRect(-r, -r, 2 * r, 2 * r); ctx.restore();
    for (let i = 0; i < 46; i++) { const v = (acaso(i + 7) + t * (0.03 + 0.05 * acaso(i + 50))) % 1, y = mix(y0, y1, v), w = mix(w0, w1, v) * 0.8, px = x + (acaso(i + 31) - 0.5 + 0.04 * Math.sin(t * 1.3 + i)) * w; ctx.fillStyle = cor(c, 1, 0.5 * f * acaso(i + 77) * Math.sin(Math.PI * v)); ctx.beginPath(); ctx.arc(px, y, 1 + 2.2 * acaso(i + 13), 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  /* CHAPA: painel com degradê, fio de luz na borda de cima e sombra embaixo. escura por padrão */
  function chapa(ctx, x, y, w, h, r, { de = "#2B2B31", ate = "#151518", fio = 0.24, cai = 0.6 } = {}) {
    ctx.save(); if (cai) { ctx.shadowColor = `rgba(0,0,0,${cai})`; ctx.shadowBlur = 110; ctx.shadowOffsetY = 60; } ctx.fillStyle = linear(ctx, x, y, x + w * 0.3, y + h, [[0, de], [1, ate]]); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); ctx.restore();
    if (fio) { ctx.lineWidth = 2; ctx.strokeStyle = linear(ctx, 0, y, 0, y + h, [[0, `rgba(255,255,255,${fio})`], [0.35, `rgba(255,255,255,${fio * 0.25})`], [1, `rgba(255,255,255,${fio * 0.12})`]]); ctx.beginPath(); ctx.roundRect(x + 1, y + 1, w - 2, h - 2, Math.max(0, r - 1)); ctx.stroke(); }
  }
  /* METAL: degradê de cilindro polido entre dois pontos. Serve pra barra, haste, tubo e letra */
  const metal = (ctx, x0, y0, x1, y1, f = 1) => linear(ctx, x0, y0, x1, y1, [[0, cor([70, 70, 74], f)], [0.16, cor([168, 167, 166], f)], [0.34, cor([252, 250, 244], f)], [0.52, cor([196, 194, 190], f)], [0.82, cor([92, 92, 95], f)], [1, cor([138, 137, 136], f)]]);
  /* RAIOS: feixes largos que giram devagar atrás da marca no fim */
  function raios(ctx, t, { x = 540, y = 900, n = 7, f = 1, c = [244, 242, 236] } = {}) { if (f <= 0) return; ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.translate(x, y); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + t * 0.09 + acaso(i) * 0.5, w = 0.1 + 0.12 * acaso(i + 5); for (let k = 1; k <= 4; k++) { ctx.fillStyle = radial(ctx, 0, 0, 60, 0, 0, 1250, [[0, cor(c, 1, 0)], [0.25, cor(c, 1, 0.022 * f)], [1, cor(c, 1, 0)]]); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 1300, a - (w * k) / 4, a + (w * k) / 4); ctx.fill(); } } ctx.restore(); }
  /* CAMADA: canvas extra, maior que a tela, que inclina junto com o texto. Devolve { ctx, limpa, inclina }.
     Desenhe nele com as mesmas coordenadas da tela (0 a 1080, 0 a 1920) */
  function camada(antes, { L = 1080, A = 1920, sobra = 180 } = {}) {
    const c = document.createElement("canvas"); c.width = L + 2 * sobra; c.height = A + 2 * sobra; c.style.cssText = `position:absolute;left:${-sobra}px;top:${-sobra}px;width:${c.width}px;height:${c.height}px;will-change:transform`; antes.before(c); const ctx = c.getContext("2d");
    return { c, ctx, limpa() { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.filter = "none"; ctx.clearRect(0, 0, c.width, c.height); ctx.translate(sobra, sobra); }, inclina(t, t0, o, ...junto) { const m = viva(t, t0, o); for (const e of [c, ...junto]) e.style.transform = m; } };
  }
  globalThis.LUZ = { cor, claro, radial, linear, sala, halo, bola, sombra, feixe, chapa, metal, raios, camada };
})();

/* Vão. Um fio embolado (a dor de cabeça) é puxado, vira a linha do chão, desenha a sala, a sala ganha cor, piso, móveis e luz;
   a câmera entra pelo vão da porta e o fio termina como o til da marca. */
const { lim, prog, mix, p2In, p3In, expoOut, inOut, acaso, bloco, frase } = CENA, { ctx, L, A, fundo } = PALCO, TAU = Math.PI * 2;
const MANTEIGA = "#EFDFA6", VINHO = "#4A1022";
const txt = (s, tam, cor = VINHO, peso = 340) => bloco(PALCO.textos, s, tam, peso, cor);
const X = {
  a: txt("Reforma dá", 150), b: txt("dor de cabeça.", 150), nao: txt("Não precisa ser.", 136),
  n: ["orçamento", "pedreiro", "prazo", "entulho"].map((s) => txt(s, 58, VINHO, 480)),
  c1: txt("A gente cuida", 78, VINHO, 420), c2: txt("A gente cuida", 78, MANTEIGA, 420),
  proj: txt("do projeto,", 146), obra: txt("da obra,", 146, MANTEIGA), det: txt("de cada detalhe.", 134, MANTEIGA),
  entra: txt("Você só entra.", 146, MANTEIGA), sub: txt("arquitetura de interiores", 60, VINHO, 420), cta: txt("Conta sua ideia no direct", 74, VINHO, 560),
};
const CALMO = { borra: 0, gira: 0, dur: 0.62, dist: 1.05 };

/* ---------- o fio: guardado como direção (ângulo) em cada ponto. Multiplicar os ângulos por k desenrola de verdade ---------- */
const FIO = (() => {
  const N = 1100, p = [], liso = (x) => x * x * (3 - 2 * x);
  for (let i = 0; i <= N; i++) {
    const u = i / N, w = liso(lim(u / 0.065)) * liso(lim((1 - u) / 0.065)), a = TAU * u;
    /* voltas de novelo: elipses que mudam de tamanho e de inclinação a cada volta */
    const f = 7.5 * a - Math.PI / 2, g = 2.6 * a, rx = 296 + 52 * Math.sin(3.1 * a), ry = 168 + 74 * Math.sin(2.3 * a + 1), ex = rx * Math.cos(f), ey = ry * Math.sin(f);
    p.push([mix(-760, 760, u) * (1 - w) + w * (ex * Math.cos(g) - ey * Math.sin(g) + 34 * Math.sin(1.7 * a)), w * (ex * Math.sin(g) + ey * Math.cos(g) + 26 * Math.cos(2.2 * a))]);
  }
  const ang = [], d = []; let ant = 0;
  for (let i = 0; i < N; i++) {
    const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1]; let a = Math.atan2(dy, dx);
    while (a - ant > Math.PI) a -= TAU; while (a - ant < -Math.PI) a += TAU;
    ang.push(a); ant = a; d.push(Math.hypot(dx, dy));
  }
  return { N, p, ang, d };
})();
function fioPontos(k, x, y, treme = 0) {   // k = 1 embolado, 0 reto
  const { N, ang, d, p } = FIO, m = N >> 1, o = Array(N + 1); o[m] = [mix(0, p[m][0], k), mix(0, p[m][1], k)];
  const a = (i) => k * (ang[i] + treme * Math.sin(i / 60));
  for (let i = m; i < N; i++) o[i + 1] = [o[i][0] + Math.cos(a(i)) * d[i], o[i][1] + Math.sin(a(i)) * d[i]];
  for (let i = m - 1; i >= 0; i--) o[i] = [o[i + 1][0] - Math.cos(a(i)) * d[i], o[i + 1][1] - Math.sin(a(i)) * d[i]];
  const a0 = a(0), a1 = a(N - 1), F = 2600; o.unshift([o[0][0] - Math.cos(a0) * F, o[0][1] - Math.sin(a0) * F]); o.push([o[N + 1][0] + Math.cos(a1) * F, o[N + 1][1] + Math.sin(a1) * F]);   // as pontas seguem pra fora da tela
  return o.map(([a, b]) => [a + x, b + y]);
}
const linha = (c, ps, de = 0, ate = ps.length) => { c.beginPath(); for (let i = de; i < ate; i++) c.lineTo(ps[i][0], ps[i][1]); };
function fio(ps, w, halo) {   // com halo, um trecho passa por cima do outro, como fio de verdade
  ctx.lineJoin = "round"; const passo = halo ? 10 : ps.length;
  for (let i = 0; i < ps.length - 1; i += passo) {
    if (halo) { ctx.lineCap = "butt"; ctx.strokeStyle = halo; ctx.lineWidth = w * 1.7; linha(ctx, ps, i, Math.min(ps.length, i + passo + 1)); ctx.stroke(); }
    ctx.lineCap = "round"; ctx.strokeStyle = VINHO; ctx.lineWidth = w; linha(ctx, ps, Math.max(0, i - 8), Math.min(ps.length, i + passo + 1)); ctx.stroke();
  }
}

/* ---------- a sala: pontos em (X, Y, z). z = 1 é a parede do fundo; a câmera anda de verdade até a porta ---------- */
const W0 = -430, W1 = 430, Y0 = -440, Y1 = 330, D0 = 80, D1 = 310, DT = -270, PERTO = 0.28; let cam = { x: 0, y: 0, z: 0 };
const P = (x, y, z = 1) => { const q = Math.max(0.035, z - cam.z); return [540 + (x - cam.x) / q, 1000 + (y - cam.y) / q]; };
const poli = (ps, cor) => { ctx.beginPath(); for (const p of ps) ctx.lineTo(...p); ctx.closePath(); if (cor) { ctx.fillStyle = cor; ctx.fill(); } };
const paradas = (g, cs) => { cs.forEach((c, i) => g.addColorStop(i / (cs.length - 1), c)); return g; };
const grad = (a, b, ...cs) => paradas(ctx.createLinearGradient(...a, ...b), cs);
const rad = (x, y, r, ...cs) => paradas(ctx.createRadialGradient(x, y, 0, x, y, r), cs);
/* parede com pintura mineral: manchas largas e suaves, sempre as mesmas */
const CAL = (() => {
  const c = document.createElement("canvas"); c.width = 860; c.height = 770; const x = c.getContext("2d");
  for (let i = 0; i < 260; i++) {
    const r = 40 + 130 * acaso(i), g = x.createRadialGradient(0, 0, 0, 0, 0, r), cor = i % 2 ? "255,170,160" : "20,0,8";
    g.addColorStop(0, `rgba(${cor},.026)`); g.addColorStop(1, `rgba(${cor},0)`);
    x.save(); x.translate(acaso(i + 500) * 860, acaso(i + 900) * 770); x.rotate(acaso(i + 40) * 3); x.scale(1.7, 0.6); x.fillStyle = g; x.fillRect(-r, -r, 2 * r, 2 * r); x.restore();
  }
  return c;
})();

function paredes(luz) {
  const n = Math.max(PERTO, cam.z + 0.035), q = 1 / (1 - cam.z), [a, b, c, d] = [P(W0, Y0), P(W1, Y0), P(W1, Y1), P(W0, Y1)], w = b[0] - a[0], h = c[1] - a[1];
  fundo("#2A0813");
  poli([P(W0, Y0, n), P(W1, Y0, n), b, a], grad(P(0, Y0, n), P(0, Y0), "#4B1124", "#3A0C1B"));
  poli([P(W0, Y0, n), a, d, P(W0, Y1, n)], "#3B0D1C"); poli([P(W1, Y0, n), b, c, P(W1, Y1, n)], "#5C1A2E");
  poli([d, c, P(W1, Y1, n), P(W0, Y1, n)], "#26080F");
  /* o que se vê pelo vão: luz de manhã e a espessura da parede */
  const e = 1.07; poli([P(D0, DT), P(D1, DT), P(D1, Y1), P(D0, Y1)], MANTEIGA);
  poli([P(D1, DT), P(D1, Y1), P(D1, Y1, e), P(D1, DT, e)], "#D9BE74"); poli([P(D0, DT), P(D1, DT), P(D1, DT, e), P(D0, DT, e)], "#C9A95F"); poli([P(D0, Y1), P(D1, Y1), P(D1, Y1, e), P(D0, Y1, e)], "#F7ECC4");
  ctx.save(); ctx.beginPath(); ctx.rect(a[0], a[1], w, h); const p = P(D0, DT), r = P(D1, Y1); ctx.rect(p[0], p[1], r[0] - p[0], r[1] - p[1]); ctx.clip("evenodd");
  ctx.fillStyle = grad(a, c, "#571528", "#6B1D34", "#5A1629"); ctx.fillRect(a[0], a[1], w, h); ctx.drawImage(CAL, a[0], a[1], w, h);
  const [lx, ly] = P(-15, -170); ctx.fillStyle = rad(lx, ly, 560 * q, `rgba(255,205,130,${0.5 * luz})`, `rgba(235,130,95,${0.17 * luz})`, "rgba(200,90,80,0)"); ctx.fillRect(a[0], a[1], w, h);
  const [gx, gy] = P(195, 40); ctx.fillStyle = rad(gx, gy, 380 * q, "rgba(245,215,140,.22)", "rgba(245,215,140,0)"); ctx.fillRect(a[0], a[1], w, h);
  ctx.fillStyle = "rgba(25,4,12,.4)"; ctx.fillRect(a[0], P(0, Y1 - 22)[1], w, 2 * q); ctx.restore();
}
/* piso de pedra em xadrez: cada placa cai no lugar, do fundo pra frente */
function piso(t) {
  const dz = 0.11, dx = 860 / 6;
  for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) {
    const z1 = 1 - r * dz, z0 = Math.max(z1 - dz, cam.z + 0.035); if (z1 <= cam.z + 0.05) continue;
    const k = expoOut(prog(t, T.obra + 0.12 + r * 0.115 + c * 0.028, 0.5)); if (k <= 0) continue;
    const y = Y1 - 70 * (1 - k), xa = W0 + c * dx, xb = xa + dx, v = (1 - 0.06 * acaso(r * 7 + c)) * (0.7 + 0.045 * r), base = (r + c) % 2 ? [226, 217, 201] : [139, 150, 156];
    ctx.globalAlpha = lim(k * 1.6); poli([P(xa, y, z1), P(xb, y, z1), P(xb, y, z0), P(xa, y, z0)], `rgb(${base.map((q) => Math.round(q * v))})`);
    ctx.strokeStyle = "rgba(60,20,30,.35)"; ctx.lineWidth = 1.5; ctx.stroke();
  }
  ctx.globalAlpha = 1;
  /* a luz do vão deitada no chão */
  const k = inOut(prog(t, T.obra + 0.7, 0.9)); if (k <= 0) return; const zf = Math.max(mix(1, 0.44, k), cam.z + 0.035); ctx.save(); ctx.globalCompositeOperation = "soft-light";
  const fim = P(0, Y1, zf)[1]; ctx.beginPath(); ctx.rect(0, P(0, Y1)[1], L, A); ctx.clip(); ctx.filter = "blur(9px)";
  for (const s of [0, 20]) poli([P(D0, Y1, 1.02), P(D1, Y1, 1.02), P(D1 + 30 + s, Y1, zf), P(D0 - 90 - s, Y1, zf)], grad([0, P(0, Y1)[1]], [0, fim - 10],"rgba(255,236,205,.8)", "rgba(255,226,190,.42)", "rgba(255,220,180,0)")); ctx.restore();
}
/* em: desenha um objeto apoiado no chão, em (x, z), com a origem no pé dele */
const em = (x, z, alfa, fn) => { const q = z - cam.z; if (q < 0.06 || alfa <= 0) return; ctx.save(); ctx.globalAlpha = alfa * lim((q - 0.06) / 0.12); ctx.translate(...P(x, Y1, z)); ctx.scale(1 / q, 1 / q); fn(); ctx.restore(); };
const caixa = (x, y, w, h, r, cor) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };
const chega = (t, t0, d = 0.7) => expoOut(prog(t, t0, d));

function sofa() {
  const g = (y0, y1, a, b) => grad([0, y0], [0, y1], a, b);
  ctx.save(); ctx.scale(1, 0.13); ctx.fillStyle = rad(0, 0, 250, "rgba(20,4,10,.75)", "rgba(20,4,10,.5)", "rgba(20,4,10,0)"); ctx.fillRect(-260, -260, 520, 520); ctx.restore();
  for (const x of [-165, 150]) caixa(x, -20, 9, 20, 2, "#B08A45");
  caixa(-190, -168, 380, 130, 46, g(-168, -40, "#B9CBD6", "#7F97A6"));
  ctx.strokeStyle = "rgba(60,80,95,.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -164); ctx.lineTo(0, -88); ctx.stroke();
  caixa(-176, -70, 352, 56, 20, g(-70, -14, "#8FA6B4", "#617784"));
  caixa(-158, -96, 157, 44, 18, g(-96, -52, "#C9D8E0", "#8DA3B1")); caixa(1, -96, 157, 44, 18, g(-96, -52, "#CDDBE2", "#91A7B4"));
  caixa(-208, -122, 58, 106, 28, g(-122, -16, "#B4C7D2", "#6B818F")); caixa(150, -122, 58, 106, 28, g(-122, -16, "#C6D5DD", "#758B98"));
  ctx.save(); ctx.translate(-112, -118); ctx.rotate(-0.2); caixa(-34, -34, 68, 66, 13, g(-34, 32, "#7A2239", "#541227")); ctx.restore();
  ctx.save(); ctx.translate(100, -112); ctx.rotate(0.16); caixa(-30, -30, 60, 58, 12, g(-30, 28, "#EBD696", "#BF9F55")); ctx.restore();
}
const MINI = FIO.p.filter((_, i) => i % 2 === 0 && i > FIO.N * 0.1 && i < FIO.N * 0.9).map(([x, y]) => [x * 0.24, y * 0.28]);
function quadro(t) {   // o nó do começo virou quadro na parede
  const k = chega(t, T.detalhe + 0.3); if (k <= 0) return; const q = 1 / (1 - cam.z);
  ctx.save(); ctx.globalAlpha = lim(k * 1.5); ctx.translate(...P(-225, -165 - 40 * (1 - k))); ctx.scale(q, q);
  ctx.shadowColor = "rgba(15,2,8,.6)"; ctx.shadowBlur = 26 * q; ctx.shadowOffsetY = 14 * q; caixa(-122, -122, 244, 244, 2, "#B58F4A"); ctx.shadowColor = "transparent"; caixa(-116, -116, 232, 232, 0, "#F1E6C4");
  ctx.strokeStyle = VINHO; ctx.lineWidth = 3; ctx.lineJoin = "round"; linha(ctx, MINI); ctx.stroke(); ctx.restore();
}
function lampada(t, luz) {
  const t0 = T.detalhe + 0.55, k = chega(t, t0, 0.9), z = 0.97, q = z - cam.z; if (k <= 0 || q < 0.06) return;
  const s = 1 / q, balanco = 3 * Math.exp(-(t - t0) * 2) * Math.sin((t - t0) * 7), [x0, yt] = P(-15, Y0, z), [x, y] = P(-15 + balanco, mix(-520, -185, k), z);
  ctx.save(); ctx.beginPath(); ctx.rect(0, yt - 1, L, A); ctx.clip(); caixa(x0 - 24 * s, yt - 6 * s, 48 * s, 14 * s, 5 * s, "#B58F4A");   // só existe do teto pra baixo
  ctx.strokeStyle = "#B58F4A"; ctx.lineWidth = 2.6 * s; ctx.beginPath(); ctx.moveTo(x0, yt); ctx.lineTo(x, y - 40 * s); ctx.stroke(); ctx.fillStyle = "#C9A458"; ctx.fillRect(x - 9 * s, y - 52 * s, 18 * s, 14 * s);
  if (luz > 0) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = rad(x, y, 240 * s, `rgba(255,214,140,${0.55 * luz})`, `rgba(255,180,100,${0.13 * luz})`, "rgba(255,170,90,0)"); ctx.fillRect(x - 240 * s, y - 240 * s, 480 * s, 480 * s); ctx.restore(); }
  const m = (a, b) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], luz)))})`, g = ctx.createRadialGradient(x - 10 * s, y - 12 * s, 0, x, y, 42 * s);
  ctx.fillStyle = paradas(g, [m([214, 196, 186], [255, 252, 238]), m([190, 164, 156], [255, 243, 210]), m([118, 84, 84], [250, 212, 140])]); ctx.beginPath(); ctx.arc(x, y, 42 * s, 0, TAU); ctx.fill(); ctx.restore();
}
function vaso(t) {
  const k = chega(t, T.detalhe + 0.42), cresce = inOut(prog(t, T.detalhe + 0.6, 0.9));
  em(372, 0.95, lim(k * 1.5), () => {
    ctx.translate(0, 60 * (1 - k)); ctx.save(); ctx.scale(1, 0.16); ctx.fillStyle = rad(0, 0, 62, "rgba(20,4,10,.7)", "rgba(20,4,10,0)"); ctx.fillRect(-62, -62, 124, 124); ctx.restore();
    ctx.strokeStyle = "#5E6B55"; ctx.lineWidth = 3; ctx.lineCap = "round";
    [[-26, -330, -14], [20, -375, 12], [34, -270, 20]].forEach(([gx, gy, c], h) => {
      const no = (u) => [gx * u * u + c * Math.sin(u * 2) * 0.4, mix(-100, gy, u)]; ctx.beginPath(); for (let i = 0; i <= 20; i++) ctx.lineTo(...no((i / 20) * cresce)); ctx.stroke();
      for (let j = 3; j <= 10; j++) { const u = j / 10, a = lim((cresce * 1.2 - u) * 6); if (a <= 0) continue; ctx.save(); ctx.translate(...no(Math.min(u, cresce))); ctx.rotate((j % 2 ? 1 : -1) * 0.95 + 0.05 * Math.sin(t * 1.4 + j + h)); ctx.scale(a, a); ctx.fillStyle = j % 3 ? "#8FA08A" : "#A9B7A0"; ctx.beginPath(); ctx.ellipse(0, -15, 7, 17, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    });
    ctx.fillStyle = grad([-32, 0], [32, 0], "#F3EAD2", "#D8CBB0", "#8F7F6C"); ctx.beginPath(); ctx.moveTo(-12, -112); ctx.bezierCurveTo(-12, -90, -36, -80, -34, -46); ctx.bezierCurveTo(-32, -18, -22, -4, -20, 0); ctx.lineTo(20, 0); ctx.bezierCurveTo(22, -4, 32, -18, 34, -46); ctx.bezierCurveTo(36, -80, 12, -90, 12, -112); ctx.fill();
  });
}
function tapete(t) {
  const k = chega(t, T.detalhe - 0.12, 0.8); if (k <= 0) return;
  for (const [r, cor] of [[1, "#4F1226"], [0.93, "#D9C78F"], [0.885, "#5E182E"]]) { const o = []; for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU; o.push(P(-165 + 235 * r * k * Math.cos(a), Y1, 0.7 + 0.15 * r * k * Math.sin(a))); } poli(o, cor); }
}

/* traço que se desenha: k de 0 a 1 ao longo do caminho */
function traco(ps, k) {
  if (k <= 0) return; const l = ps.slice(1).map((p, i) => Math.hypot(p[0] - ps[i][0], p[1] - ps[i][1])); let r = k * l.reduce((a, b) => a + b, 0);
  ctx.beginPath(); ctx.moveTo(...ps[0]); for (let i = 0; i < l.length && r > 0; i++) { const u = Math.min(1, r / l[i]); ctx.lineTo(mix(ps[i][0], ps[i + 1][0], u), mix(ps[i][1], ps[i + 1][1], u)); r -= l[i]; } ctx.stroke();
}
/* ---------- o projeto: a sala inteira em traço fino, saindo da linha do chão ---------- */
const TR = (() => {
  const n = PERTO, o = [], ad = (t0, d, w, ...ps) => o.push({ t0, d, w, ps });
  for (const x of [W0, W1]) { ad(0.32, 0.6, 5, [x, Y1], [x, Y0]); ad(0.72, 0.55, 5, [x, Y0], [0, Y0]); for (const y of [Y0, Y1]) ad(0.6, 0.6, 4, [x, y], [x, y, n]); }
  ad(0.5, 0.75, 7, [D0, Y1], [D0, DT], [D1, DT], [D1, Y1]);
  for (let c = 1; c < 6; c++) ad(0.75 + c * 0.05, 0.7, 2, [W0 + (c * 860) / 6, Y1], [W0 + (c * 860) / 6, Y1, n]);
  for (let r = 1; r < 6; r++) ad(0.85 + r * 0.06, 0.6, 2, [W0, Y1, 1 - r * 0.11], [W1, Y1, 1 - r * 0.11]);
  ad(1.0, 0.6, 3, [-347, -287], [-103, -287], [-103, -43], [-347, -43], [-347, -287]);
  ad(1.0, 0.7, 3, ...[[-393, 330], [-393, 220], [-375, 208], [-370, 165], [-345, 150], [-25, 150], [0, 165], [5, 208], [23, 220], [23, 330]].map(([x, y]) => [x, y, 0.88]));
  const g = [[-15, Y0, 0.97]]; for (let i = 0; i <= 40; i++) { const a = -Math.PI / 2 + (i / 40) * TAU; g.push([-15 + 42 * Math.cos(a), -185 + 42 * Math.sin(a), 0.97]); } ad(1.1, 0.7, 3, ...g); return o;
})();
function projeto(t) { ctx.strokeStyle = VINHO; ctx.lineCap = "round"; ctx.lineJoin = "round"; for (const { t0, d, w, ps } of TR) { ctx.lineWidth = w; traco(ps.map((p) => P(...p)), inOut(prog(t, T.projeto - 0.15 + t0, d))); } }

/* ---------- a marca: V, o mesmo V de ponta-cabeça (um vão), O, e o fio como til ---------- */
const MY = 760, MH = 310;
function marca(t) {
  const t0 = T.marca - 0.05, b = MY + MH; ctx.strokeStyle = VINHO; ctx.lineWidth = 24; ctx.lineJoin = "miter"; ctx.miterLimit = 10; ctx.lineCap = "butt";
  traco([[150, MY], [277, b], [404, MY]], inOut(prog(t, t0 + 0.05, 0.75))); traco([[352, b], [479, MY], [606, b]], inOut(prog(t, t0 + 0.2, 0.75)));
  const k = inOut(prog(t, t0 + 0.35, 0.8)); if (k > 0) { ctx.beginPath(); ctx.arc(775, MY + MH / 2, MH / 2 - 8, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); }
  /* o fio atravessa a tela e se recolhe até virar o til */
  const e = inOut(prog(t, t0 - 0.35, 0.7)), c = inOut(prog(t, t0 + 0.55, 0.85)), n = 90, comp = mix(1500, 196, c), u = Math.max(0, t - t0 - 1.35), am = c * (1.02 + 0.4 * Math.exp(-u * 4) * Math.sin(u * 14)), o = [[0, 0]];
  for (let i = 0; i < n; i++) { const a = -am * Math.cos((i / n) * TAU) * 0.8, h = o[i]; o.push([h[0] + (Math.cos(a) * comp) / n, h[1] + (Math.sin(a) * comp) / n]); }
  const mx = o[n][0] / 2, ps = o.map(([x, y]) => [x - mx + mix(540, 479, c), y + MY - 84]);
  if (e > 0) { ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = mix(9, 21, c); traco(ps, e); }
}

PALCO.monta({ dur: T.fim, grao: 0.05, desenha(t) {
  /* câmera: respira de leve e, no fim, entra pela porta */
  const vai = prog(t, T.entra + 0.35, T.marca - T.entra - 0.3), k = p3In(vai) * 0.55 + inOut(vai) * 0.45, dr = lim((t - T.projeto) / 6);
  cam = { x: mix(-14 + 20 * dr, (D0 + D1) / 2, inOut(lim(vai * 1.35))), y: mix(0, 30, inOut(vai)), z: mix(0.035 * inOut(dr), 0.93, k) };
  const luz = t < T.luz ? 0 : t > T.luz + 0.05 && t < T.luz + 0.1 ? 0.3 : lim(0.75 + 0.25 * prog(t, T.luz + 0.1, 0.3));

  fundo(MANTEIGA);
  if (t < T.marca) {
    const cai = inOut(prog(t, T.obra - 0.5, 0.95)), borda = A * cai;
    if (cai < 1) {
      if (t > T.projeto - 0.15) projeto(t);
      const puxa = prog(t, T.puxa - 0.1, 0.8), kf = 1 - inOut(puxa), y = mix(1040, P(0, Y1)[1], inOut(prog(t, T.projeto - 0.3, 0.6)));
      if (kf > 0.0005) fio(fioPontos(kf, 540, y, 0.05 * Math.sin(t * 2.2) + 0.03 * Math.sin(t * 5.1)), 10, kf > 0.4 ? MANTEIGA : null);
      else { const u = t - T.puxa - 0.68, corda = 26 * Math.exp(-u * 5) * Math.sin(u * 34), o = []; for (let i = 0; i <= 60; i++) o.push([i * 18, y + corda * Math.sin((i / 60) * Math.PI)]); fio(o, mix(10, 6, prog(t, T.projeto, 0.6))); }
    }
    if (cai > 0) {
      ctx.save(); if (cai < 1) { ctx.beginPath(); ctx.rect(0, 0, L, borda); ctx.clip(); }
      paredes(luz); piso(t); tapete(t); quadro(t); vaso(t);
      const s = chega(t, T.detalhe + 0.05, 0.8); em(-185, 0.88, lim(s * 1.6), () => { ctx.translate(-90 * (1 - s), 0); sofa(); }); lampada(t, luz);
      const pen = 0.3 * prog(t, T.detalhe, 0.8) * (1 - luz); if (pen > 0) { ctx.fillStyle = `rgba(28,5,16,${pen})`; ctx.fillRect(0, 0, L, A); }   // penumbra até a lâmpada acender
      if (luz > 0) { const [x, yy] = P(-15, Y1, 0.8); ctx.save(); ctx.globalCompositeOperation = "soft-light"; ctx.fillStyle = rad(x, yy, 620, `rgba(255,215,140,${0.55 * luz})`, "rgba(255,200,120,0)"); ctx.fillRect(0, 0, L, A); ctx.restore(); }
      ctx.restore(); if (cai < 1) { ctx.fillStyle = "#B58F4A"; ctx.fillRect(0, borda - 5, L, 5); }
    }
    const clar = inOut(prog(t, T.marca - 0.45, 0.42)); if (clar > 0) { ctx.globalAlpha = clar; fundo(MANTEIGA); ctx.globalAlpha = 1; }
  }
  if (t > T.marca - 0.45) marca(t);

  /* textos */
  const cima = { ...CALMO, sai: [0, -120] }, troca = T.obra - 0.18;   // troca = quando a cor nova passa por trás do texto
  frase(X.a, t, -1, T.puxa - 0.2, 540, 370, cima); frase(X.b, t, -1, T.puxa - 0.2, 540, 520, cima);
  [[210, 690], [882, 668], [230, 1425], [830, 1425]].forEach(([x, y], i) => frase(X.n[i], t, B * (0.5 + 0.62 * i), T.puxa - 0.02, x, y, { ...CALMO, sai: [x < 540 ? -420 : 420, 0], ds: 0.3 }));
  frase(X.nao, t, T.puxa + 0.42, T.projeto - 0.2, 540, 860, cima);
  frase(X.c1, t, T.projeto, troca, 540, 300, { ...CALMO, sai: [0, 0], ds: 0.03 }); if (t >= troca) frase(X.c2, t, T.projeto, T.entra - 0.3, 540, 300, cima);
  frase(X.proj, t, T.projeto + 0.3, T.obra - 0.42, 540, 416, { ...CALMO, sai: [0, 0], ds: 0.16 });
  frase(X.obra, t, T.obra - 0.12, T.detalhe - 0.2, 540, 416, cima); frase(X.det, t, T.detalhe + 0.05, T.entra - 0.3, 540, 416, cima);
  frase(X.entra, t, T.entra - 0.1, T.marca - 0.76, 540, 390, { ...CALMO, sai: [-60, -420], cresce: 1.7, ds: 0.3 });
  frase(X.sub, t, T.marca + 0.75, 1e9, 540, 1190, CALMO); frase(X.cta, t, T.marca + 1.25, 1e9, 540, 1395, CALMO);
  if (t > T.marca + 1.6) { ctx.strokeStyle = VINHO; ctx.lineCap = "round"; ctx.lineWidth = 5; const o = [], y = 1462 - 3 * (t - T.marca - 1.25); for (let i = 0; i <= 40; i++) o.push([140 + i * 20, y + 5 * Math.sin((i / 40) * TAU)]); traco(o, inOut(prog(t, T.marca + 1.6, 0.8))); }
} });

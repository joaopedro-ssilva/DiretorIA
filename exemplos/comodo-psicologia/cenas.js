/* Cômodo. Uma linha só, do começo ao fim: a casa vira cabeça, o emaranhado vira monstro, cada nome acende uma luz e o monstro vira coisa.
   No fim a luminária do quarto é o "ô" da marca. O cômodo é desenhado (perspectiva, luz e sombra no canvas): não é 3D. */
const { lim, prog, mix, p2In, p3In, p3Out, expoOut, inOut, costas, acaso, bloco, frase } = CENA, { ctx, L, A, fundo } = PALCO, { tela, forma, morfa, solto, caminho, traco, giz, comodo, acende, TAU } = DESENHO, PI = Math.PI;
const NOITE = "#0B2227", GIZ = "#EAF1E6", LAMP = "#FFD049", PAREDE = "#2B7F7A", AMORA = "#C93A63", MOSTARDA = "#F0A92E", BICHO = "#0F2C32";
const lin = (c, x, y, x1, y1, ...cs) => { const g = c.createLinearGradient(x, y, x1, y1); cs.forEach((q, i) => g.addColorStop(i / (cs.length - 1), q)); return g; };
const rad = (c, x, y, r, ...cs) => { const g = c.createRadialGradient(x, y, 0, x, y, r); cs.forEach((q, i) => g.addColorStop(i / (cs.length - 1), q)); return g; };
const pinta = (c, ps, cor) => { caminho(c, ps, true); c.fillStyle = cor; c.fill(); }, bola = (c, x, y, r, cor) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); c.fillStyle = cor; c.fill(); }, caixa = (c, x, y, w, h, r, cor) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = cor; c.fill(); };

/* ---------- as formas: todas começam embaixo, à esquerda, e andam no sentido do relógio ---------- */
const N = 300, CASA = forma("M-240 270 L-240 -40 L-300 -40 L0 -300 L110 -205 L110 -290 L170 -290 L170 -153 L300 -40 L240 -40 L240 270 Z", N);
const CABECA = forma("M-150 340 C-140 270 -150 215 -185 150 C-245 70 -275 10 -268 -80 C-258 -235 -145 -325 5 -325 C130 -325 205 -250 214 -150 C216 -120 206 -100 208 -76 C212 -40 248 0 268 38 C274 52 262 62 236 64 C230 66 232 78 240 92 C246 104 238 112 224 118 C238 126 244 138 234 152 C226 164 224 172 230 190 C236 222 214 256 168 262 C130 266 96 262 72 276 C66 296 70 318 78 340 Z", N);
const COISAS = [
  { x: -300, z: 0.86, s: 0.62, m: 0.56, olhos: [[-52, -768], [52, -768]], ficam: [[0, -345], [0, -275]], boca: "M-70 -690 L-45 -665 L-22 -692 L0 -664 L22 -692 L45 -665 L70 -690",
    bicho: "M-170 0 L-110 -70 L-140 -120 L-190 -90 L-160 -330 L-230 -180 L-250 -110 L-265 -190 L-300 -130 L-300 -210 L-345 -170 C-340 -380 -290 -560 -180 -640 C-130 -680 -110 -700 -112 -740 C-150 -780 -170 -850 -160 -940 C-130 -880 -90 -850 -50 -846 C-20 -842 20 -842 50 -846 C90 -850 130 -880 160 -940 C170 -850 150 -780 112 -740 C110 -700 130 -680 180 -640 C290 -560 340 -380 345 -170 L300 -210 L300 -130 L265 -190 L250 -110 L230 -180 L160 -330 L190 -90 L140 -120 L110 -70 L170 0 L90 -50 L0 0 L-90 -50 Z",
    coisa: "M-78 0 L-12 -44 L-12 -128 L-100 -128 L-92 -300 L-108 -200 L-152 -206 C-150 -300 -140 -380 -100 -418 C-70 -440 -40 -446 -28 -452 L-30 -468 L-98 -468 C-104 -484 -80 -488 -58 -490 C-56 -540 -40 -556 0 -556 C40 -556 56 -540 58 -490 C80 -488 104 -484 98 -468 L30 -468 L28 -452 C40 -446 70 -440 100 -418 C140 -380 150 -300 152 -206 L108 -200 L92 -300 L100 -128 L12 -128 L12 -44 L78 0 L0 -26 Z" },
  { x: 6, z: 0.88, s: 0.66, m: 0.46, olhos: [[-120, -500], [120, -500]], ficam: [[-44, -262], [44, -262]], sono: 0.5, boca: "M-130 -330 C-80 -390 80 -390 130 -330",
    bicho: "M-330 0 L-350 -60 C-420 -110 -440 -230 -400 -330 C-380 -390 -340 -400 -310 -380 C-330 -500 -300 -640 -200 -700 C-190 -760 -150 -790 -130 -730 C-60 -750 60 -750 130 -730 C150 -790 190 -760 200 -700 C300 -640 330 -500 310 -380 C340 -400 380 -390 400 -330 C440 -230 420 -110 350 -60 L330 0 L270 -20 L200 0 L120 -24 L40 0 L-40 -24 L-120 0 L-200 -20 L-270 0 Z",
    coisa: "M-170 0 L-170 -30 L-195 -34 C-206 -110 -210 -150 -196 -186 C-184 -214 -140 -214 -128 -190 C-134 -260 -130 -330 -96 -352 C-50 -372 50 -372 96 -352 C130 -330 134 -260 128 -190 C140 -214 184 -214 196 -186 C210 -150 206 -110 195 -34 L170 -30 L170 0 L150 0 L146 -28 L-146 -28 L-150 0 Z" },
  { x: 306, z: 0.86, s: 0.62, m: 0.47, olhos: [[0, -480]], ficam: [[0, -238]], boca: "M-60 -350 C-30 -372 30 -372 60 -350",
    bicho: "M0 0 C-60 -30 -110 30 -170 -10 C-260 -40 -290 -150 -250 -250 C-225 -320 -150 -340 -150 -400 C-150 -450 -200 -480 -190 -560 C-180 -640 -110 -670 -60 -690 L-50 -900 L-150 -1080 L-70 -1030 L-60 -1110 L-5 -1040 L40 -1120 L60 -1030 L140 -1070 L90 -970 L40 -900 L50 -690 C110 -670 180 -640 190 -560 C200 -480 150 -450 150 -400 C150 -340 225 -320 250 -250 C290 -150 260 -40 170 -10 C110 30 60 -30 0 0 Z",
    coisa: "M0 0 C-80 0 -112 -50 -110 -108 C-108 -160 -62 -180 -62 -215 C-62 -240 -84 -250 -82 -290 C-80 -335 -40 -350 -14 -350 L-14 -505 L-28 -515 L-24 -585 L24 -585 L28 -515 L14 -505 L14 -350 C40 -350 80 -335 82 -290 C84 -250 62 -240 62 -215 C62 -180 108 -160 110 -108 C112 -50 80 0 0 0 Z", torto: 0.1 },
];
/* o emaranhado: três fios, um pra cada monstro */
const NO = (j) => Array.from({ length: N }, (_, i) => { const a = (i / N) * TAU * (5 + j) + j * 2, g = (i / N) * TAU * 1.7 + j, r = 300 + 130 * Math.sin(2.7 * (i / N) * TAU + j * 1.3), x = r * Math.cos(a), y = r * 0.62 * Math.sin(a); return [x * Math.cos(g) - y * Math.sin(g), (x * Math.sin(g) + y * Math.cos(g)) * 0.92]; });
COISAS.forEach((q, j) => { q.pb = forma(q.bicho, N, { s: q.m }); q.pc = forma(q.coisa, N, { s: q.s }); if (q.torto) q.pc = q.pc.map(([x, y]) => [x * Math.cos(q.torto) - y * Math.sin(q.torto), x * Math.sin(q.torto) + y * Math.cos(q.torto)]); q.pm = forma(q.boca, 60, { s: q.m }); q.no = NO(j); q.gira = (x, y) => (q.torto ? [x * Math.cos(q.torto) - y * Math.sin(q.torto), x * Math.sin(q.torto) + y * Math.cos(q.torto)] : [x, y]); });
const vira = (t, j) => { const p = prog(t, T.diz[j] - 0.06, 0.55); return p <= 0 ? 0 : p >= 1 ? 1 : costas(p, 1.5); };   // 0 monstro, 1 coisa
const some = (t) => inOut(prog(t, T.tamanho - 0.22, 0.6));   // a sombra enorme volta pro tamanho

/* ---------- textos ---------- */
const fino = (s, tam = 104, cor = GIZ) => bloco(PALCO.textos, s, tam, 300, cor), forte = (s, tam, cor = GIZ) => bloco(PALCO.textos, s, tam, 800, cor);
const X = {
  a1: fino("Três da", 128), a2: forte("manhã.", 280), b1: fino("A casa", 128), b2: forte("dorme.", 280), c1: fino("A sua cabeça,", 128), c2: forte("não.", 400),
  d1: fino("No escuro,", 112), d2: fino("todo pensamento parece", 86), d3: forte("monstro.", 226), e1: fino("Mas olha o que acontece", 84), e2: fino("quando você dá", 104), e3: forte("nome", 330), e4: fino("pra ele.", 104),
  f: ["Isso é", "Isso é", "E isso aqui… é"].map((s) => fino(s, 118)), g: ["medo.", "cansaço.", "saudade."].map((s, i) => forte(s, [330, 226, 226][i], LAMP)),
  h1: fino("Não", 128), h2: forte("some.", 320), i1: fino("Mas volta pro", 112), i2: forte("tamanho", 226), i3: fino("dele.", 112),
  j1: forte("Terapia", 280), j2: fino("é ter alguém", 118), k1: fino("pra acender a", 112), k2: forte("luz", 420, NOITE), k3: fino("com você.", 118, NOITE), m: forte("Cômodo", 236, NOITE), n: fino("psicologia", 118, NOITE),
};

/* ---------- a luminária: o cone é o circunflexo, a lâmpada é o "o" ---------- */
function luminaria(c, x, y, s, acesa, { cor = GIZ, anel = 0, fio = 1, ini = -200, miolo = "#FFF6D8" } = {}) {
  if (fio > 0) { c.strokeStyle = lin(c, 0, ini, 0, y - 78 * s, cor + "00", cor); c.lineWidth = Math.max(3, 5 * s); c.beginPath(); c.moveTo(x, ini); c.lineTo(x, y - 78 * s); c.stroke(); }
  c.save(); c.translate(x, y); c.scale(s, s);
  if (acesa > 0) { c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = rad(c, 0, 0, 330, `rgba(255,214,110,${0.5 * acesa})`, `rgba(255,196,80,${0.14 * acesa})`, "rgba(255,190,70,0)"); c.fillRect(-330, -330, 660, 660); c.restore(); }
  bola(c, 0, 0, 40, cor); bola(c, 0, 0, mix(35, 21, anel), acesa > 0.02 ? `rgba(255,${Math.round(mix(120, 246, acesa))},${Math.round(mix(60, 216, acesa))},${mix(0.35, 1, acesa)})` : NOITE); if (acesa > 0.5 && !anel) bola(c, 0, 0, 24, miolo);
  c.beginPath(); c.moveTo(-62, -34); c.lineTo(-13, -84); c.lineTo(13, -84); c.lineTo(62, -34); c.lineTo(34, -34); c.lineTo(0, -62); c.lineTo(-34, -34); c.closePath(); c.fillStyle = cor; c.fill(); c.restore();
}

/* ---------- o cômodo aceso ---------- */
const W = 520, CHAO = 330, sala = comodo({ cx: 540, cy: 1000 }), { P, em } = sala, cam = sala.cam, Z = tela(), S = tela(), G = giz(0.52);
const poli = (c, ps, cor) => pinta(c, ps, cor);
const TABUAS = Array.from({ length: 13 }, (_, i) => -W + (i * 2 * W) / 12);
function paredes(c, t, dia) {
  const n = Math.max(0.24, cam.z + 0.05), a = P(-W, -1200), b = P(W, CHAO);
  c.fillStyle = "#1C5C5A"; c.fillRect(0, 0, L, A); poli(c, [P(-W, -1200, n), a, P(-W, CHAO), P(-W, CHAO, n)], lin(c, ...P(-W, 0, n), ...P(-W, 0), "#164E4E", "#236D6A")); poli(c, [P(W, -1200, n), P(W, -1200), b, P(W, CHAO, n)], lin(c, ...P(W, 0), ...P(W, 0, n), "#1F6462", "#134646"));
  c.fillStyle = lin(c, 0, a[1], 0, b[1], "#256F6C", PAREDE, "#256E6B"); c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
  const [lx, ly] = P(6, -40); c.fillStyle = rad(c, lx, ly, 620 / (1 - cam.z), "rgba(255,226,140,.46)", "rgba(255,214,120,.18)", "rgba(255,210,110,0)"); c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
  const r0 = P(0, CHAO - 34)[1]; c.fillStyle = "#F4E9CF"; c.fillRect(a[0], r0, b[0] - a[0], b[1] - r0); c.fillStyle = "rgba(10,40,44,.28)"; c.fillRect(a[0], r0 - 4, b[0] - a[0], 4);
  poli(c, [P(-W, CHAO), P(W, CHAO), P(W, CHAO, n), P(-W, CHAO, n)], lin(c, 0, b[1], 0, A, "#B9683A", "#8C4527", "#5F2C1C"));
  for (let i = 0; i < 12; i++) { const f = acaso(i + 4); poli(c, [P(TABUAS[i], CHAO), P(TABUAS[i + 1], CHAO), P(TABUAS[i + 1], CHAO, n), P(TABUAS[i], CHAO, n)], f > 0.5 ? `rgba(255,190,120,${(f - 0.5) * 0.2})` : `rgba(60,16,10,${(0.5 - f) * 0.34})`); c.strokeStyle = "rgba(62,22,14,.5)"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(...P(TABUAS[i], CHAO)); c.lineTo(...P(TABUAS[i], CHAO, n)); c.stroke(); }
  const [cx, cy] = P(6, CHAO, 0.84); c.save(); c.translate(cx, cy); c.scale(1, 0.24); c.fillStyle = rad(c, 0, 0, 640 / (1 - cam.z), "rgba(255,226,150,.55)", "rgba(255,210,120,.2)", "rgba(255,200,110,0)"); c.fillRect(-1400, -1400, 2800, 2800); c.restore();
  for (const [r, q] of [[1, "#7C1F3E"], [0.95, "#F4E1BE"], [0.86, AMORA], [0.52, "#F4E1BE"], [0.47, "#A92C50"]]) { const o = []; for (let i = 0; i < 70; i++) { const an = (i / 70) * TAU; o.push(P(6 + 330 * r * Math.cos(an), CHAO, 0.8 + 0.115 * r * Math.sin(an))); } poli(c, o, q); }
}
function sombras(c, t) {
  COISAS.forEach((q, j) => { const v = vira(t, j); if (v <= 0) return; const k = 1 - some(t), z = 1 - cam.z, e = 1.42, resp = 1 + 0.03 * k * Math.sin(t * 3 + j * 2), [x, y] = P(q.x + mix(26, 0, k), CHAO); c.save(); c.translate(x, y); c.scale(1 / z, 1 / z); c.beginPath(); c.rect(-1200, -2600, 2400, 2600); c.clip();
    const ps = morfa(q.pc.map(([a, b]) => [a * 1.06, b * 1.05]), q.pb.map(([a, b]) => [a * e * resp + 0.03 * b * Math.sin(t * 1.6 + j), b * e * resp]), k); c.filter = `blur(${mix(9, 5, k) / z}px)`; c.globalAlpha = lim(v * 1.4) * mix(0.42, 0.66, k); pinta(c, ps, "#08262B"); c.filter = "none";
    /* os olhos continuam na sombra até ela encolher */
    const abre = k * lim(v * 2 - 1) * (Math.sin(t * 1.7 + j * 2.4) > -0.93); if (abre > 0.05) { c.globalAlpha = 0.75 * abre; for (const [a, b] of q.olhos) { c.beginPath(); c.ellipse(a * q.m * e * resp + 0.03 * b * q.m * Math.sin(t * 1.6 + j), b * q.m * e * resp, 26 * q.m * e * 0.8, 20 * q.m * e * (q.sono ?? 1) * 0.8, 0, 0, TAU); c.fillStyle = "#8FC9BE"; c.fill(); } } c.restore(); });
}
const deitada = (c, w) => { c.save(); c.scale(1, 0.13); c.fillStyle = rad(c, 14, 0, w, "rgba(40,10,14,.75)", "rgba(40,10,14,.42)", "rgba(40,10,14,0)"); c.fillRect(-w * 1.2, -w * 1.2, w * 2.4, w * 2.4); c.restore(); };
/* 1. medo: um casaco no cabide */
function casaco(c) {
  c.lineCap = "round"; c.lineJoin = "round"; const pau = lin(c, -14, 0, 14, 0, "#E0A262", "#A8663A", "#6B3A22"); c.strokeStyle = "#8A5030"; c.lineWidth = 15; c.beginPath(); c.moveTo(-74, -4); c.lineTo(0, -40); c.lineTo(74, -4); c.stroke(); caixa(c, -12, -150, 24, 124, 6, pau);
  const manga = (l) => { c.beginPath(); c.moveTo(l * 96, -418); c.bezierCurveTo(l * 140, -384, l * 152, -300, l * 154, -204); c.lineTo(l * 106, -198); c.lineTo(l * 88, -330); c.closePath(); c.fillStyle = l < 0 ? lin(c, -154, 0, -90, 0, "#EE6A8C", "#B82F57") : lin(c, 90, 0, 154, 0, "#8E1F43", "#6E1634"); c.fill(); };
  manga(1); manga(-1); c.beginPath(); c.moveTo(-30, -454); c.bezierCurveTo(-60, -444, -88, -432, -104, -414); c.lineTo(-92, -300); c.lineTo(-104, -124); c.bezierCurveTo(-60, -112, 60, -112, 104, -124); c.lineTo(92, -300); c.lineTo(104, -414); c.bezierCurveTo(88, -432, 60, -444, 30, -454); c.closePath(); c.fillStyle = lin(c, -104, -300, 104, -260, "#E4587E", AMORA, "#8A1E42"); c.fill();
  c.strokeStyle = "rgba(80,10,36,.55)"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -370); c.lineTo(2, -118); c.stroke(); c.beginPath(); c.moveTo(-62, -250); c.lineTo(-60, -130); c.moveTo(64, -260); c.lineTo(66, -132); c.strokeStyle = "rgba(80,10,36,.25)"; c.stroke();
  for (const l of [-1, 1]) { c.beginPath(); c.moveTo(l * 26, -456); c.lineTo(l * 70, -400); c.lineTo(l * 44, -388); c.lineTo(l * 2, -352); c.closePath(); c.fillStyle = l < 0 ? "#F07A9A" : "#A32850"; c.fill(); caixa(c, l < 0 ? -80 : 34, -218, 46, 12, 4, l < 0 ? "#A32850" : "#741738"); }
  c.fillStyle = lin(c, -100, 0, 100, 0, "#2B5D8C", "#173A5E", "#0E2740"); c.beginPath(); c.ellipse(0, -474, 104, 17, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-60, -478); c.bezierCurveTo(-62, -540, -44, -560, 0, -554); c.bezierCurveTo(44, -560, 62, -540, 60, -478); c.closePath(); c.fill(); c.fillStyle = MOSTARDA; c.beginPath(); c.moveTo(-61, -496); c.quadraticCurveTo(0, -484, 61, -496); c.lineTo(60, -480); c.quadraticCurveTo(0, -466, -60, -480); c.fill();
  for (const y of [-345, -275]) { bola(c, 0, y, 13, "#8A5A12"); bola(c, -1, y - 2, 11, "#FFD977"); }
}
/* 2. cansaço: a poltrona das roupas */
function poltrona(c) {
  for (const x of [-168, 146]) caixa(c, x, -34, 22, 34, 5, "#7A4426"); const g = (y0, y1, ...q) => lin(c, -60, y0, 60, y1, ...q);
  caixa(c, -132, -364, 264, 280, 62, g(-364, -84, "#FFCB5E", MOSTARDA, "#C27C16")); c.strokeStyle = "rgba(120,66,6,.4)"; c.lineWidth = 4; for (const x of [-44, 44]) { bola(c, x, -262, 9, "#A8660E"); bola(c, x - 1, -264, 6, "#FFDf8E"); c.beginPath(); c.moveTo(x, -252); c.quadraticCurveTo(x + (x < 0 ? -8 : 8), -220, x * 1.3, -190); c.stroke(); }
  caixa(c, -150, -142, 300, 74, 26, g(-142, -68, "#FFD676", "#E89D22")); caixa(c, -158, -82, 316, 56, 18, g(-82, -26, "#D98F1C", "#A5650F"));
  caixa(c, -206, -212, 74, 186, 34, lin(c, -206, 0, -132, 0, "#FFD676", MOSTARDA)); caixa(c, 132, -212, 74, 186, 34, lin(c, 132, 0, 206, 0, "#D98F1C", "#A5650F"));
  /* a pilha e a camisa jogada */
  const dobra = (y, w, h, a, b) => { caixa(c, -58 - w / 2 + 50, y, w, h, 13, lin(c, 0, y, 0, y + h, a, b)); c.strokeStyle = "rgba(10,30,40,.22)"; c.lineWidth = 3; c.beginPath(); c.moveTo(-w / 2 + 4, y + h * 0.55); c.lineTo(w / 2 - 34, y + h * 0.5); c.stroke(); };
  dobra(-166, 178, 30, "#4F8FC4", "#2C6494"); dobra(-194, 160, 30, "#F7F0DC", "#D8CBB0"); dobra(-222, 170, 30, "#E4587E", "#A92C50"); dobra(-246, 140, 26, "#7FC4B4", "#4A9788");
  c.save(); c.beginPath(); c.moveTo(118, -226); c.bezierCurveTo(150, -244, 196, -238, 214, -214); c.bezierCurveTo(226, -160, 220, -110, 232, -64); c.lineTo(192, -52); c.lineTo(178, -76); c.lineTo(150, -58); c.bezierCurveTo(140, -120, 134, -170, 118, -226); c.closePath(); c.fillStyle = lin(c, 118, 0, 232, 0, "#FFFDF2", "#D9D3C2"); c.fill(); c.clip(); c.strokeStyle = "#3C78B0"; c.lineWidth = 7; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(104, -214 + i * 21); c.bezierCurveTo(150, -232 + i * 21, 190, -214 + i * 21, 246, -206 + i * 21); c.stroke(); } c.restore();
  c.save(); c.translate(-172, -212); c.rotate(-0.08); caixa(c, -20, -12, 34, 92, 14, lin(c, -20, 0, 14, 0, "#FF8F6B", "#D65A3A")); caixa(c, -20, 40, 34, 9, 2, "#FFF3DC"); caixa(c, -20, 56, 34, 9, 2, "#FFF3DC"); c.restore();
}
/* 3. saudade: o violão encostado na parede */
function violao(c, t) {
  c.save(); c.rotate(0.1); const corpo = () => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-80, 0, -112, -50, -110, -108); c.bezierCurveTo(-108, -160, -62, -180, -62, -215); c.bezierCurveTo(-62, -240, -84, -250, -82, -290); c.bezierCurveTo(-80, -335, -40, -350, 0, -350); c.bezierCurveTo(40, -350, 80, -335, 82, -290); c.bezierCurveTo(84, -250, 62, -240, 62, -215); c.bezierCurveTo(62, -180, 108, -160, 110, -108); c.bezierCurveTo(112, -50, 80, 0, 0, 0); c.closePath(); };
  c.save(); c.translate(13, 3); corpo(); c.fillStyle = "#5C2413"; c.fill(); c.restore(); corpo(); c.fillStyle = lin(c, -110, -340, 110, -20, "#FFB765", "#F08A34", "#B9521A"); c.fill(); c.strokeStyle = "#FBE3B4"; c.lineWidth = 6; c.stroke();
  bola(c, 0, -238, 46, "#7A3212"); bola(c, 0, -238, 41, "#FFDFA0"); bola(c, 0, -238, 36, "#2A0F0A"); caixa(c, -38, -98, 76, 17, 5, "#5C2413");
  caixa(c, -15, -512, 30, 252, 4, lin(c, -15, 0, 15, 0, "#6B3420", "#3B170E")); c.strokeStyle = "rgba(255,226,170,.6)"; c.lineWidth = 2.5; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(-15, -496 + i * 26); c.lineTo(15, -496 + i * 26); c.stroke(); }
  c.beginPath(); c.moveTo(-17, -508); c.lineTo(-30, -518); c.lineTo(-25, -590); c.lineTo(25, -590); c.lineTo(30, -518); c.lineTo(17, -508); c.closePath(); c.fillStyle = lin(c, -30, 0, 30, 0, "#C8763A", "#8A431F"); c.fill(); for (const l of [-1, 1]) for (let i = 0; i < 3; i++) bola(c, l * 34, -576 + i * 24, 6.5, "#F7F0DC");
  const u = t - T.diz[2] - 0.12, vib = u > 0 ? 5 * Math.exp(-2.6 * u) * Math.sin(u * 60) : 0; c.strokeStyle = "rgba(255,248,226,.92)"; c.lineWidth = 1.8; for (let i = 0; i < 5; i++) { const x = -10 + i * 5; c.beginPath(); c.moveTo(x, -582); c.quadraticCurveTo(x + vib * (i % 2 ? 1 : -1) * 2, -330, x * 1.6, -90); c.stroke(); } c.restore();
}
const COISA = [casaco, poltrona, violao];
const LUZ_SALA = (t) => ({ y: -760 + 640 * (costas(prog(t, T.desce, 0.75), 0.9) - inOut(prog(t, T.foco[0] - 0.05, 0.5)) + costas(prog(t, T.volta - 0.1, 0.8), 0.9)), balanco: 26 * Math.exp(-1.5 * Math.max(0, t - T.desce - 0.4)) * Math.sin(4.2 * (t - T.desce)) });

/* S = o cômodo inteiro naquele instante: desenho de giz no escuro, e por cima a versão colorida onde a luz já chegou */
function cenaDoComodo(t) {
  S.zera(); S.fillStyle = NOITE; S.fillRect(0, 0, L, A); S.globalAlpha = prog(t, T.entra + 0.55, 0.4); S.fillStyle = rad(S, 540, 1080, 1000, "#153B42", "#0D272D", NOITE); S.fillRect(0, 0, L, A); S.globalAlpha = 1; const lum = LUZ_SALA(t);
  const nasce = inOut(prog(t, T.entra + 0.25, 0.9)), tudo = expoOut(prog(t, T.tamanho - 0.1, 0.9));
  /* ---- o escuro ---- */
  if (tudo < 1) {
    G.zera(); G.lineCap = G.lineJoin = "round"; G.strokeStyle = GIZ; G.globalAlpha = 0.34; G.lineWidth = 4; const [e, d] = [P(-W, CHAO), P(W, CHAO)], reta = (a, b) => Array.from({ length: 24 }, (_, i) => [mix(a[0], b[0], i / 23), mix(a[1], b[1], i / 23)]);
    for (const [a, b] of [[e, d], [e, P(-W, -900)], [d, P(W, -900)], [e, P(-W, CHAO, 0.35)], [d, P(W, CHAO, 0.35)]]) traco(G, solto(reta(a, b), t, 2), nasce); for (let i = 2; i < 12; i += 2) traco(G, solto(reta(P(TABUAS[i], CHAO), P(TABUAS[i], CHAO, 0.35)), t, 2, i), nasce); G.globalAlpha = 1; G.poe(S);
    const susto = 1 + 0.06 * Math.exp(-6 * Math.max(0, t - T.monstro)) * inOut(prog(t, T.monstro - 0.1, 0.1)) - 0.05 * Math.sin(PI * prog(t, T.nome - 0.03, 0.4));
    [1, 0, 2].forEach((j) => { const q = COISAS[j], k = inOut(prog(t, T.entra + 0.42 + j * 0.13, 0.85)), v = vira(t, j), apaga = 1 - prog(t, T.diz[j] + 0.4, 0.35); if (apaga <= 0) return; G.zera(); G.lineCap = G.lineJoin = "round"; G.strokeStyle = GIZ;
      const z = q.z - cam.z, [px, py] = P(q.x, CHAO, q.z), resp = (1 + 0.022 * Math.sin(t * 3.1 + j * 2)) * susto, alvo = morfa(q.pb.map(([x, y]) => [x * resp + 0.035 * y * Math.sin(t * 2.2 + j * 1.7), y * resp]), q.pc, v).map(([x, y]) => [px + x / z, py + y / z]);
      const raiva = 0.05 * (t - T.nao > 0 ? 1 + 1.6 * Math.exp(-5 * (t - T.nao)) : 1), gi = t * 0.5 * (j - 1 || 0.6), novelo = k < 1 ? q.no.map(([x, y], i) => { const s = 1 + raiva * Math.sin(i * 0.12 + t * 9 + j * 2), c = Math.cos(gi), n = Math.sin(gi); return [540 + 0.66 * s * (x * c - y * n), 960 + 0.66 * s * (x * n + y * c)]; }) : null, ps = k >= 1 ? alvo : morfa(novelo, alvo, k);
      S.globalAlpha = lim(k * 2 - 1) * (1 - lim(v)); if (S.globalAlpha > 0) pinta(S, ps, BICHO); S.globalAlpha = 1; G.lineWidth = mix(k < 1 ? mix(9, 5.5, k) : 5.5, 4.5, lim(v)) / (k < 1 ? 1 : Math.max(0.62, z)); const mao = solto(ps, t, k < 1 ? 4 : mix(4.5, 1.5, lim(v)), j); caminho(G, mao, k >= 1); G.stroke();
      /* rosto */
      const cara = costas(prog(t, T.monstro - 0.75 + j * 0.16, 0.32), 1.8) * (1 - lim(v * 1.6)); if (cara > 0.02) { const pt = ([x, y]) => [px + (x * resp + 0.035 * y * Math.sin(t * 2.2 + j * 1.7)) / z, py + (y * resp) / z], [lx, ly] = P(6 + lum.balanco, lum.y, 0.8);
        q.olhos.forEach((o, i) => { const [x, y] = pt([mix(o[0] * q.m, 0, 0), o[1] * q.m]), r = (q.olhos.length > 1 ? 21 : 34) / z * 0.86 * cara, pisca = Math.sin(t * 1.9 + j * 2.1) > 0.965 ? 0.1 : 1, an = t < T.desce ? Math.sin(t * 1.3 + j) * 0.5 : Math.atan2(ly - y, lx - x); G.fillStyle = GIZ; G.beginPath(); G.ellipse(x, y, r, r * pisca, 0, 0, TAU); G.fill(); G.save(); G.globalCompositeOperation = "destination-out"; if (q.sono) { G.beginPath(); G.rect(x - r * 1.2, y - r * 1.2, r * 2.4, r * 1.2 * mix(1, 0.7, prog(t, T.nome, 0.1))); G.fill(); } bola(G, x + r * 0.42 * Math.cos(an), y + r * 0.42 * Math.sin(an), r * 0.42, "#000"); G.restore(); if (q.sono) { G.lineWidth = 5; G.beginPath(); G.moveTo(x - r * 1.15, y - r * 0.1); G.lineTo(x + r * 1.15, y - r * 0.1); G.stroke(); } });
        G.lineWidth = 5 / Math.max(0.6, z); traco(G, solto(q.pm.map(pt), t, 1.5, j + 4), lim(cara)); }
      G.poe(S, apaga); });
  }
  /* ---- a luz ---- */
  const pocas = COISAS.map((q, j) => { const k = expoOut(prog(t, T.diz[j] - 0.02, 0.5)), g = inOut(prog(t, T.some, 0.8)), [x, y] = P(q.x, CHAO - mix(150, 330, g), q.z); return { x, y, r: (mix(330, 500, g) * k) / (q.z - cam.z), f: 1 }; }).filter((p) => p.r > 1);
  if (pocas.length) {
    Z.zera(); paredes(Z, t); sombras(Z, t);
    COISAS.forEach((q, j) => { const v = vira(t, j); if (v <= 0) return; em(Z, q.x, CHAO, q.z, (c) => { deitada(c, [120, 200, 110][j]); c.globalAlpha = lim((v - 0.12) * 4); if (v < 0.95) pinta(c, morfa(q.pb, q.pc, v), ["#B82F57", "#E09A22", "#E07E2E"][j]); c.globalAlpha = 1; const a = lim((v - 0.72) * 5); if (a > 0) { c.globalAlpha = a; c.scale(q.s, q.s); COISA[j](c, t); c.globalAlpha = 1; } }); });
    if (tudo < 1) { const [x, y] = P(6, 60, 0.9); acende(S, Z, tudo > 0 ? [...pocas, { x, y, r: 2600 * tudo, f: 1 }] : pocas); } else S.drawImage(Z.canvas, 0, 0);
  }
  /* a luminária do teto acompanha tudo */
  if (t >= T.desce) { const z = 0.8 - cam.z, [x, y] = P(6 + lum.balanco, lum.y, 0.8), pisca = Math.exp(-5 * Math.max(0, t - T.nome)) * (t >= T.nome); luminaria(S, x, y, 0.92 / z, Math.max(tudo, 0.75 * pisca), { ini: y - 128 / z }); }
}

/* ---------- a cabeça ---------- */
/* Perto (s > 1,9) o cômodo enche a tela e só o contorno passa; daí pra baixo cabeça e cômodo encolhem grudados, senão aparece a borda da sala */
const CHEIA = 1.9, onde = (s, fim, xf, yf) => { const u = lim((CHEIA - s) / (CHEIA - fim)), x = mix(560, xf, u), y = mix(1080, yf, u), e = Math.min(1, s / CHEIA); return { x, y, e, rx: x - 20 * e, ry: y - 120 * e }; };
function cabeca(x, y, s, dentro, { espelha = 1, cor = null, linha = GIZ, k = 1, w = 9, sala: rs = 0.5, t = 0 } = {}) {
  const ps = solto(CABECA, t, 2.2).map(([a, b]) => [x + a * s * espelha, y + b * s]); ctx.save(); caminho(ctx, ps, true); ctx.clip();
  if (cor) { ctx.fillStyle = cor; ctx.fillRect(0, 0, L, A); } if (dentro > 0) { ctx.globalAlpha = dentro; ctx.translate(x - 20 * rs, y - 120 * rs); ctx.scale(rs, rs); ctx.drawImage(S.canvas, -540, -960); } ctx.restore();
  if (w > 0) { G.zera(); G.lineCap = G.lineJoin = "round"; G.strokeStyle = linha; G.lineWidth = w; traco(G, ps, k); G.poe(ctx); }
}
/* janelas da casa: duas apagam, a terceira fica */
function janelas(t, x, y, s, k) {
  [[-120, 95, 92, 110, T.apaga[0]], [120, 95, 92, 110, T.apaga[1]], [0, -120, 96, 96, 1e9]].forEach(([a, b, w, h, some], i) => { const ac = t < some ? 1 : Math.exp(-14 * (t - some)), X0 = x + a * s, Y0 = y + b * s, WW = w * s, HH = h * s; ctx.save(); ctx.globalAlpha = (1 - k) * prog(t, -0.2 + i * 0.09, 0.2);
    if (ac > 0.02) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = rad(ctx, X0, Y0, 230 * s, `rgba(255,205,90,${0.42 * ac})`, "rgba(255,200,80,0)"); ctx.fillRect(X0 - 300 * s, Y0 - 300 * s, 600 * s, 600 * s); ctx.restore(); caixa(ctx, X0 - WW / 2, Y0 - HH / 2, WW, HH, i === 2 ? WW / 2 : 8, `rgba(255,208,73,${ac})`); }
    ctx.restore(); G.zera(); G.strokeStyle = GIZ; G.lineWidth = 7; G.lineCap = "round"; G.beginPath(); if (i === 2) G.arc(X0, Y0, WW / 2, 0, TAU); else G.roundRect(X0 - WW / 2, Y0 - HH / 2, WW, HH, 8); G.moveTo(X0, Y0 - HH / 2); G.lineTo(X0, Y0 + HH / 2); G.moveTo(X0 - WW / 2, Y0); G.lineTo(X0 + WW / 2, Y0); G.stroke(); G.poe(ctx, (1 - k) * prog(t, -0.2 + i * 0.09, 0.2)); });
}

let MARCA = { x: 380, y: 900, s: 1 };   // onde cai o "ô", medido no texto
PALCO.monta({ dur: T.fim, grao: 0.05, prepara() { const l = X.m.ls[1], w = X.m.m.offsetWidth; MARCA = { x: 540 - w / 2 + l.offsetLeft + l.offsetWidth / 2, w: l.offsetWidth }; },
desenha(t) {
  /* câmera do cômodo: chega de frente, visita um por um e recua pra ver os três */
  const [f0, f1, f2] = T.foco, em3 = (a, b, c, d, e) => { let v = a; for (const [q, w, dd] of [[f0, b, 0.75], [f1, c, 0.7], [f2, d, 0.8], [T.some, e, 0.8]]) v = mix(v, w, inOut(prog(t, q, dd))); return v; };
  cam.x = em3(0, -262, 6, 266, 0) + 10 * Math.sin(t * 0.6); cam.y = em3(0, 62, 62, 62, 0); cam.z = em3(0.03 * prog(t, T.entra, 3), 0.3, 0.3, 0.3, 0) + 0.02 * prog(t, T.volta, 1.6);
  if (t >= T.vira && t < T.marca + 0.6) cenaDoComodo(t);

  const noite = () => { fundo(NOITE); ctx.fillStyle = rad(ctx, 540, 1150, 1050, "#17434A", "#0E2A30", NOITE); ctx.fillRect(0, 0, L, A); for (let i = 0; i < 60; i++) { ctx.globalAlpha = 0.2 + 0.5 * acaso(i + 5) * (0.6 + 0.4 * Math.sin(t * 2.4 + i)); bola(ctx, acaso(i) * L, acaso(i + 70) * 1250, 1.5 + 2.6 * acaso(i + 30), GIZ); } ctx.globalAlpha = 1; };
  if (t < T.entra + 1) {
    /* ---- casa, cabeça, mergulho ---- */
    const k = inOut(prog(t, T.vira, 0.62)), m = inOut(prog(t, T.entra, 0.95)), s = mix(1.42 + 0.03 * t, 1.36, k) * mix(1, 5.6, m * m), o = onde(s, 1.36, 540, 1150), x = mix(540, o.x, m), y = mix(1190, o.y, k), des = expoOut(prog(t, -0.32, 0.85)), ps = solto(morfa(CASA, CABECA, k), t, 2.4).map(([a, b]) => [x + a * s, y + b * s]);
    noite(); G.zera(); G.strokeStyle = GIZ; G.lineCap = "round"; G.lineWidth = 6; const yc = y + 270 * s; if (k < 1) { traco(G, solto([[-40, yc], [200, yc], [400, yc], [700, yc], [900, yc], [1120, yc]], t, 2), des); G.poe(ctx, 1 - k); }
    /* lua */ ctx.globalAlpha = 1 - m; bola(ctx, 938, 842 - 8 * t, 50, "#F6E7B4"); bola(ctx, 957, 826 - 8 * t, 43, "#10323A"); ctx.globalAlpha = 1;
    if (k > 0) { ctx.save(); caminho(ctx, ps, true); ctx.clip(); ctx.globalAlpha = lim(k * 1.6 - 0.3); ctx.fillStyle = NOITE; ctx.fillRect(0, 0, L, A); ctx.translate(o.rx, o.ry); ctx.scale(o.e, o.e); ctx.drawImage(S.canvas, -540, -960); ctx.restore(); } else { ctx.globalAlpha = 0.55; pinta(ctx, ps, "#0A1E23"); ctx.globalAlpha = 1; }
    if (k < 1) janelas(t, x, y, s, lim(k * 2.4));
    if (m < 1) { G.zera(); G.lineCap = G.lineJoin = "round"; G.strokeStyle = GIZ; G.lineWidth = 9; traco(G, ps, des); G.poe(ctx, 1 - lim(m * 1.3 - 0.3)); }
  } else if (t < T.terapia) ctx.drawImage(S.canvas, 0, 0);
  else {
    /* ---- a sala volta pra dentro da cabeça, chega outra pessoa, e as duas acendem a luz ---- */
    const m = inOut(prog(t, T.terapia, 0.9)), sai = p3In(prog(t, T.marca - 0.05, 0.5)), acesa = prog(t, T.luz - 0.02, 0.08), onda = expoOut(prog(t, T.luz - 0.02, 0.8)), LY = 965, s = 7.5 * (0.85 / 7.5) ** m, o = onde(s, 0.85, 288, 1160), chega = expoOut(prog(t, T.alguem - 0.3, 0.75));
    noite(); if (onda > 0) { bola(ctx, 540, LY, 1500 * onda, LAMP); ctx.fillStyle = rad(ctx, 540, LY, 1200, "rgba(255,246,206,.85)", "rgba(255,226,130,.3)", "rgba(255,200,60,0)"); ctx.globalAlpha = onda; ctx.fillRect(0, 0, L, A); ctx.globalAlpha = 1; }
    const vao = 7 * Math.sin(t * 1.4), corl = onda > 0.4 ? NOITE : GIZ;
    if (sai < 1) { cabeca(o.x - 900 * sai, o.y + vao * m, s, 1, { sala: o.e, t, w: 9, linha: corl }); if (chega > 0) cabeca(1500 - 708 * chega + 900 * sai, 1160 - vao, 0.85, 0, { espelha: -1, cor: lin(ctx, 640, 0, 1080, 0, onda > 0 ? "#F06E92" : "#A02A50", "#8A1E42"), t: t + 3, linha: corl }); }
    /* a luminária desce entre as duas e vira o "ô" */
    const dz = costas(prog(t, T.acender - 0.25, 0.6), 1), mk = inOut(prog(t, T.marca, 0.6)), ms = MARCA.w / 96, u = Math.max(0, t - T.marca - 0.32), cr = 1 + 0.012 * u, ly = mix(mix(-200, LY, dz), 1000 - 3 * u, mk), lx = mix(540, 540 + (MARCA.x - 540) * cr, mk) + 14 * Math.exp(-2 * Math.max(0, t - T.acender)) * Math.sin(5 * (t - T.acender)) * (1 - mk);
    if (dz > 0) luminaria(ctx, lx, ly, mix(1, ms * cr, mk), acesa * (1 + 0.12 * mk * Math.sin(u * 1.3) ** 2), { cor: onda > 0.02 ? NOITE : GIZ, anel: mk, ini: ly - mix(200, 1100, mk) });
  }

  /* ---- textos ---- */
  const w = pal, cima = { sai: [0, -200] }, y1 = 330, y2 = 520;
  frase(X.a1, t, -1, T.apaga[0] - 0.3, 540, y1, cima); frase(X.a2, t, 0, T.apaga[0] - 0.3, 540, y2, { ...cima, esc: 0.04 }); frase(X.b1, t, w(1, 0), T.vira - 0.12, 540, y1, cima); frase(X.b2, t, w(1, 2), T.vira - 0.12, 540, y2 + 10 * prog(t, w(1, 2) + 0.2, 0.5), { ...cima, esc: 0.05 });
  const zoom = { cresce: 1.9, sai: [0, -260], ds: 0.34 }; frase(X.c1, t, w(2, 0), T.entra + 0.1, 540, 300, zoom); frase(X.c2, t, w(2, 3), T.entra + 0.1, 540, 500, { ...zoom, esc: 0.05 });
  frase(X.d1, t, w(3, 0), w(3, 2) - 0.12, 540, 400, { ...cima, ds: 0.2 }); frase(X.d2, t, w(3, 2), T.desce - 0.15, 540, y1, cima); frase(X.d3, t, w(3, 5), T.desce - 0.15, 540, y2, { ...cima, esc: 0.04 });
  frase(X.e1, t, w(4, 0), w(4, 5) - 0.12, 540, 400, { ...cima, ds: 0.2 }); frase(X.e2, t, w(4, 5), T.foco[0] - 0.05, 540, 290, cima); frase(X.e3, t, w(4, 8), T.foco[0] - 0.05, 540, 470, { ...cima, esc: 0.045 }); frase(X.e4, t, w(4, 9), T.foco[0] - 0.05, 540, 650, cima);
  [0, 1, 2].forEach((j) => { const fim = j < 2 ? T.foco[j + 1] - 0.05 : T.some - 0.05, sai = j < 2 ? [-500, 0] : [0, -200]; frase(X.f[j], t, w(5 + j, 0), fim, 540, y1, { sai }); frase(X.g[j], t, w(5 + j, j < 2 ? 2 : 4), fim, 540, y2, { sai, esc: 0.05 }); });
  frase(X.h1, t, w(8, 0), T.volta - 0.05, 540, y1, { ...cima, ds: 0.2 }); frase(X.h2, t, w(8, 1), T.volta - 0.05, 540, y2, { ...cima, ds: 0.2 }); const en = 1 - 0.16 * expoOut(prog(t, T.tamanho + 0.1, 0.6));
  frase(X.i1, t, w(9, 0), T.terapia - 0.02, 540, y1, { ...cima, cresce: 0.7 }); frase(X.i2, t, w(9, 3), T.terapia - 0.02, 540, y2, { ...cima, cresce: 0.7, s: 1.14 * en }); frase(X.i3, t, w(9, 4), T.terapia - 0.02, 540, 650, { ...cima, cresce: 0.7 });
  frase(X.j1, t, w(10, 0), T.acender - 0.12, 540, y1 + 40, cima); frase(X.j2, t, w(10, 1), T.acender - 0.12, 540, y2 + 30, cima); frase(X.k1, t, w(10, 4), T.marca - 0.05, 540, 290, cima); X.k1.e.style.color = t < T.luz + 0.05 ? GIZ : NOITE; frase(X.k2, t, w(10, 7), T.marca - 0.05, 540, 500, { ...cima, esc: 0.05 }); frase(X.k3, t, w(10, 8), T.marca - 0.05, 540, 720, cima);
  if (t >= T.marca) { frase(X.m, t, T.marca + 0.32, 1e9, 540, 1000, { esc: 0.045 }); X.m.ls[1].style.opacity = 0; frase(X.n, t, w(11, 1), 1e9, 540, 1210); }
} });

/* Fala em cena: um objeto só atravessa o vídeo inteiro. Aqui é um círculo: relógio, porta da máquina, botão, sol e a última letra da marca.
   Nada corta: cada cena começa com o círculo onde a anterior deixou. */
const { lim, prog, mix, p2In, expoOut, inOut, costas, acaso, bloco, frase, passo } = CENA, { ctx, L, A, fundo } = PALCO, TAU = Math.PI * 2;
const AZUL = "#1F3DFF", NOITE = "#10163A", CREME = "#F5F1E8", SOL = "#FFC22E", CEU = "#BFE4FF", BRANCO = "#FFFFFF";
const txt = (s, tam, cor = NOITE, peso = 800) => bloco(PALCO.textos, s, tam, peso, cor);
const X = {
  a: txt("A roupa levou", 104), b: txt("três horas", 214, AZUL), c: txt("do seu sábado", 104),
  lava: txt("Lavar", 250, BRANCO), estende: txt("Estender", 220, BRANCO), passa: txt("Passar", 250, BRANCO),
  d: txt("Deixa isso", 170, BRANCO), e: txt("com a gente", 170, BRANCO), f: txt("E fica", 190), g: txt("com o sol", 190), nome: txt("sábad", 268), sub: txt("a sua lavanderia", 84, AZUL, 600),
};
const disco = (x, y, r, cor) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); ctx.fill(); };

/* o círculo: posição e raio ao longo do vídeo. passo(t, valor inicial, [[quando, novo valor, duração], ...]) */
const oX = (t) => passo(t, 540, [[T.chave, 350, 0.6], [T.liga, 730, 0.4], [T.sol, 540, 0.7], [T.marca, 885, 0.7]]);
const oY = (t) => passo(t, 960, [[T.lava, 1010, 0.6], [T.chave, 1120, 0.6], [T.sol, 1110, 0.7], [T.marca, 905, 0.7]]);
const oR = (t) => passo(t, 345, [[T.lava, 420, 0.6], [T.chave, 118, 0.6], [T.sol, 285, 0.8], [T.marca, 74, 0.7]]);

/* 1. relógio: três voltas do ponteiro grande enquanto a frase é dita; a fatia azul é o tempo perdido */
function relogio(t, x, y, r) {
  const k = inOut(prog(t, 0.15, pal(0, 4) + 0.15)), hora = -Math.PI / 2 - TAU / 4 + (TAU / 4) * k, min = -Math.PI / 2 + 3 * TAU * k, u = r / 345;
  disco(x, y + 16 * u, r, "rgba(16,22,58,.12)"); disco(x, y, r, BRANCO); ctx.fillStyle = "rgba(31,61,255,.18)"; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r * 0.86, -Math.PI, hora); ctx.fill();
  ctx.lineCap = "round"; ctx.strokeStyle = NOITE; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, d = i % 3 ? 0.88 : 0.82; ctx.lineWidth = (i % 3 ? 7 : 13) * u; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * d, y + Math.sin(a) * r * d); ctx.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92); ctx.stroke(); }
  for (const [a, c, w, cor] of [[hora, 0.5, 26, NOITE], [min, 0.74, 17, AZUL]]) { ctx.strokeStyle = cor; ctx.lineWidth = w * u; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * c, y + Math.sin(a) * r * c); ctx.stroke(); } disco(x, y, 22 * u, NOITE);
}
/* 2. porta da máquina: aro, vidro, roupas girando e água. A cada palavra ela dá um tranco e gira mais rápido */
const ROUPA = [["#FF7A59", 0.5, 0.0, 0.34], [SOL, 0.52, 1.3, 0.3], ["#FF9FC6", 0.46, 2.5, 0.36], [BRANCO, 0.55, 3.7, 0.28], ["#7BE0B8", 0.44, 4.9, 0.34], ["#8E7BFF", 0.2, 0.7, 0.3]];
function porta(t, x, y, r) {
  const batidas = [0, 1, 2].map((i) => pal(1, i)), tranco = batidas.reduce((a, q) => a + (t < q ? 0 : Math.exp(-(t - q) * 9) * Math.sin((t - q) * 46)), 0), giro = passo(t, 0, [[T.lava, 5, 1.2], [batidas[1], 13, 1], [batidas[2], 24, 1.2]], 1); ctx.save(); ctx.translate(x + 10 * tranco, y); ctx.rotate(0.03 * tranco);
  disco(0, 18, r * 1.03, "rgba(8,12,48,.28)"); disco(0, 0, r, BRANCO); disco(0, 0, r * 0.84, "#C9D3F2"); ctx.beginPath(); ctx.arc(0, 0, r * 0.79, 0, TAU); ctx.fillStyle = "#17205C"; ctx.fill(); ctx.clip();
  for (const [cor, d, a, s] of ROUPA) { const g = a + giro * 0.9, qx = Math.cos(g) * d * r, qy = Math.sin(g) * d * r; ctx.save(); ctx.translate(qx, qy); ctx.rotate(g * 1.4); ctx.fillStyle = cor; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const p = (i / 40) * TAU, q = s * r * (1 + 0.16 * Math.sin(3 * p + a * 5) + 0.09 * Math.sin(5 * p - t * 3 + a)); ctx.lineTo(Math.cos(p) * q * 1.15, Math.sin(p) * q * 0.85); } ctx.fill(); ctx.restore(); }
  ctx.fillStyle = "rgba(90,130,255,.42)"; ctx.beginPath(); ctx.moveTo(-r, r); for (let i = -r; i <= r; i += 8) ctx.lineTo(i, r * 0.16 + 0.07 * r * Math.sin(i / 70 + t * 7) + 0.04 * r * Math.sin(i / 31 - t * 9)); ctx.lineTo(r, r); ctx.fill();
  for (let i = 0; i < 16; i++) { const p = (acaso(i) + t * (0.35 + 0.3 * acaso(i + 40))) % 1; ctx.globalAlpha = 0.75 * (1 - p); disco((acaso(i + 9) - 0.5) * 1.3 * r, r * (0.8 - 1.0 * p), r * (0.018 + 0.03 * acaso(i + 70)), BRANCO); } ctx.globalAlpha = 1;
  ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = r * 0.045; ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(0, 0, r * 0.68, -2.75, -2.05); ctx.stroke(); ctx.restore();
}
/* 4. sol: raios que giram devagar */
function sol(t, x, y, r, raios) { ctx.save(); ctx.translate(x, y); ctx.rotate(t * 0.25); ctx.fillStyle = SOL; for (let i = 0; i < 16; i++) { ctx.rotate(TAU / 16); const c = r * (1.24 + 0.05 * Math.sin(t * 5 + i * 2)), l = r * (0.36 + 0.1 * (i % 2)) * raios; if (l > 2) { ctx.beginPath(); ctx.roundRect(c, -r * 0.055, l, r * 0.11, r * 0.055); ctx.fill(); } } ctx.restore(); disco(x, y, r, SOL); }

PALCO.monta({ dur: T.fim, grao: 0.05, desenha(t) {
  const x = oX(t), y = oY(t), r = oR(t), w = (f, i) => pal(f, i) - 0.05;
  /* fundos: cada cor nova nasce de dentro do círculo e toma a tela */
  fundo(CREME); const abre = (t0, cor, d = 0.6) => { const k = prog(t, t0, d); if (k > 0) disco(x, y, r + 1500 * inOut(k), cor); };
  if (t < T.sol + 0.6) { abre(T.lava, AZUL); abre(T.liga + 0.12, CEU, 0.7); } else fundo(CEU);
  if (t > T.marca) { ctx.globalAlpha = inOut(prog(t, T.marca, 0.6)); fundo(CREME); ctx.globalAlpha = 1; }
  /* 3. a chave: o círculo vira o botão que liga */
  const trilho = inOut(prog(t, T.chave + 0.2, 0.4)) * (1 - inOut(prog(t, T.sol - 0.05, 0.35))); if (trilho > 0) { ctx.fillStyle = t < T.liga + 0.1 ? "rgba(8,12,48,.35)" : SOL; ctx.beginPath(); ctx.roundRect(540 - 340 * trilho, 1120 - 150 * trilho, 680 * trilho, 300 * trilho, 150 * trilho); ctx.fill(); }

  if (t < T.lava + 0.2) relogio(t, x, y, r); const pt = prog(t, T.lava + 0.02, 0.2) * (1 - prog(t, T.chave + 0.14, 0.2)); if (pt > 0) { ctx.globalAlpha = pt; porta(t, x, y, r); ctx.globalAlpha = 1; }
  if (t > T.chave + 0.12 && t < T.sol + 0.05) { ctx.globalAlpha = prog(t, T.chave + 0.12, 0.22); disco(x, y + 8, r, "rgba(8,12,48,.2)"); disco(x, y, r, BRANCO); ctx.globalAlpha = 1; } if (t >= T.sol - 0.15) { ctx.globalAlpha = prog(t, T.sol - 0.15, 0.2); sol(t, x, y, r, costas(prog(t, pal(3, 4), 0.5), 1.6) * (1 - inOut(prog(t, T.marca - 0.1, 0.4))) * (t < pal(3, 4) ? 0 : 1)); ctx.globalAlpha = 1; }

  /* mar, na frente do sol */
  const mar = expoOut(prog(t, T.sol + 0.1, 0.8)) - inOut(prog(t, T.marca, 0.6)); if (mar > 0.002) [["#4C7BFF", 0, 0], [AZUL, 110, 2]].forEach(([cor, d, f]) => { ctx.fillStyle = cor; ctx.beginPath(); ctx.moveTo(0, A); for (let i = 0; i <= L; i += 12) ctx.lineTo(i, A - (430 - d) * mar + 22 * Math.sin(i / 130 + t * 2.2 + f)); ctx.lineTo(L, A); ctx.fill(); });
  /* textos: o primeiro já está pronto no quadro zero (é ele que segura quem está passando); os outros entram na palavra dita e saem pra onde a cena anda */
  const sai = { sai: [0, -200], gira: 4 };
  frase(X.a, t, -1, T.lava, 540, 330, sai); frase(X.b, t, w(0, 3), T.lava, 540, 475, sai); frase(X.c, t, w(0, 5), T.lava, 540, 1430, { sai: [0, 200], gira: 4 });
  frase(X.lava, t, w(1, 0), w(1, 1) - 0.06, 540, 400, { ds: 0.16, ...sai }); frase(X.estende, t, w(1, 1), w(1, 2) - 0.06, 540, 400, { ds: 0.16, ...sai }); frase(X.passa, t, w(1, 2), T.chave, 540, 400, sai);
  frase(X.d, t, w(2, 0), T.liga + 0.3, 540, 640, sai); frase(X.e, t, w(2, 2), T.liga + 0.3, 540, 800, sai); frase(X.f, t, w(3, 0), T.marca, 540, 330, sai); frase(X.g, t, w(3, 2), T.marca, 540, 500, sai);
  frase(X.nome, t, w(4, 0) - 0.05, 1e9, 438, 880, { gira: 4 }); frase(X.sub, t, w(4, 1), 1e9, 540, 1110, { gira: 2 });
} });

/* Lançamento de app: a interface é a atriz. Um elemento da tela vira o próximo e nada corta:
   cartão da conta > valor > botão > quatro partes > lista de pagamentos > um certo > ícone do app. */
const { lim, prog, mix, expoOut, inOut, p2In, costas, bloco, frase, passo } = CENA, { ctx, L, A, fundo } = PALCO, $ = (s) => document.querySelector(s);
const MATA = "#0E2A20", MENTA = "#C9F7DC", LIMA = "#C8FF3D", VERDE = "#12B76A", GELO = "#F2F6F1";
const txt = (s, tam, cor = MATA, peso = 800) => bloco(PALCO.textos, s, tam, peso, cor);
const X = { a: txt("A conta", 190), b: txt("chegou", 190), c: txt("Quem deve", 176), d: txt("quanto?", 176), e: txt("Rachou.", 230, LIMA), f: txt("Cada um", 176), g: txt("paga o seu", 176), h: txt("Sem climão", 180), nome: txt("Rachou", 220), sub: txt("divide e pronto", 92, MATA, 600) };
const reais = (v) => "R$ " + v.toFixed(2).replace(".", ","), TOTAL = 186.4, GENTE = [["Ana", "#FFB199"], ["Beto", "#A9C7FF"], ["Caio", "#FFD66B"], ["Duda", "#D9B8FF"]];

/* monta as quatro pessoas a partir dos dados (num app de verdade: os mesmos nomes e valores da tela real) */
const pessoas = GENTE.map(([nome, cor]) => { const e = document.createElement("div"); e.className = "pessoa"; e.innerHTML = `<div class="rosto" style="left:32px;background:${cor}">${nome[0]}</div><div class="nome">${nome}</div><div class="pago"><svg viewBox="0 0 104 104"><circle cx="52" cy="52" r="48" fill="none" stroke="#D5DED7" stroke-width="7"/><circle class="cheio-c" cx="52" cy="52" r="52" fill="${VERDE}"/><path d="M30 54 L46 69 L75 37" pathLength="1" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`; $("#app").insertBefore(e, $("#total")); return { e, rosto: e.children[0], nome: e.children[1], pago: e.children[2], bola: e.querySelector(".cheio-c"), certo: e.querySelector("path") }; });
const partes = GENTE.map(() => { const e = document.createElement("div"); e.className = "valor"; e.textContent = reais(TOTAL / 4); $("#app").insertBefore(e, $("#total")); return e; });
/* centro x, y, escala, giro, opacidade: posiciona pelo meio */
const poe = (e, x, y, { s = 1, r = 0, o = 1 } = {}) => { e.style.visibility = o > 0.004 && s > 0.004 ? "visible" : "hidden"; e.style.opacity = o; e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${r}deg) scale(${s})`; };
const mola = (t, t0, d = 0.5, s = 1.3) => (t < t0 ? 0 : costas(prog(t, t0, d), s));

PALCO.monta({ dur: T.fim, grao: 0.04, desenha(t) {
  const w = (f, i) => pal(f, i) - 0.05, q = pal(2, 0), aperta = Math.sin(Math.PI * prog(t, T.toque - 0.08, 0.26));
  /* fundo: menta, depois o botão explode e toma a tela de verde-escuro, depois clareia na lista */
  fundo(MENTA); const disco = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }; const ex = prog(t, q - 0.02, 0.5); if (ex > 0) disco(540, 1290, 1700 * expoOut(ex), MATA); const cl = prog(t, T.lista - 0.05, 0.6); if (cl > 0) disco(540, 960, 1500 * inOut(cl), GELO); const li = prog(t, T.marca, 0.6); if (li > 0) disco(540, 860, 1500 * inOut(li), LIMA);

  /* 1. o cartão da conta desce, o valor conta até o total; na pergunta ele treme */
  const chega = mola(t, -0.25, 0.7, 1.1), some = inOut(prog(t, q - 0.02, 0.3)), pede = inOut(prog(t, T.pergunta, 0.5)), treme = t > w(1, 2) ? 9 * Math.exp(-(t - w(1, 2)) * 2.4) * Math.sin((t - w(1, 2)) * 52) : 0, c = $("#cartao");
  c.style.width = "860px"; c.style.height = mix(620, 470, pede) + "px"; c.style.borderRadius = "64px"; c.style.boxShadow = "0 40px 90px rgba(14,42,32,.16)"; poe(c, 540 + treme, mix(-420, mix(1060, 965, pede), chega), { r: mix(-9, -2.5 * (1 - pede), chega), o: 1 - lim(some * 4), s: 1 - 0.12 * some });
  const conta = expoOut(prog(t, 0.25, 1.1)), tot = $("#total"); tot.textContent = reais(Math.round(TOTAL * conta * 10) / 10); tot.style.fontSize = "150px"; poe(tot, 540 + treme, mix(-420, mix(1060, 965, pede), chega), { r: mix(-9, -2.5 * (1 - pede), chega), o: t < q ? 1 : 0, s: 1 + 0.03 * Math.sin(t * 3) });

  /* 2. o botão nasce de baixo do cartão; o dedo toca */
  const nasce = mola(t, T.pergunta + 0.15, 0.5), b = $("#botao"); Object.assign(b.style, { background: LIMA, color: MATA, fontSize: "96px", padding: "44px 150px 52px", borderRadius: "110px" }); poe(b, 540, mix(1100, 1330, nasce), { s: (0.6 + 0.4 * nasce) * (1 - 0.1 * aperta) * (1 + 0.5 * ex), o: lim(nasce * 2) * (1 - lim(ex * 4)) });
  const vem = inOut(prog(t, T.toque - 0.62, 0.5)); poe($("#dedo"), mix(980, 610, vem), mix(1760, 1362, vem), { s: 1 - 0.22 * aperta, o: lim(vem * 3) * (1 - prog(t, q + 0.05, 0.2)) });

  /* 3. o valor se parte em quatro; cada parte acha a sua pessoa e a lista se monta em volta dela */
  const junta = inOut(prog(t, T.junta, 0.5));
  pessoas.forEach((p, i) => {
    const y = 740 + i * 206, vai = inOut(prog(t, T.lista + 0.06 * i, 0.5)), abre = expoOut(prog(t, T.lista + 0.2 + 0.06 * i, 0.5)), px = 540 + (i % 2 ? 248 : -248), py = 1000 + (i > 1 ? 210 : 0), sai = mola(t, q + 0.03 * i, 0.5, 1.6), pg = T.paga + i * T.B * 0.5, ok = mola(t, pg, 0.34, 2), yy = mix(y, 960, junta), v = partes[i];
    v.style.fontSize = "108px"; v.style.color = vai > 0.12 ? MATA : LIMA; poe(v, mix(mix(540, px, sai), 682, vai), mix(mix(1000, py, sai), yy, vai), { s: (0.7 + 0.3 * lim(sai)) * mix(1, 0.5, vai), o: t < q ? 0 : 1 - prog(t, T.junta, 0.2) });
    poe(p.e, 540, yy, { s: (0.92 + 0.08 * abre) * (1 + 0.035 * Math.sin(Math.PI * prog(t, pg, 0.25))) * mix(1, 0.2, junta), o: abre * (1 - prog(t, T.junta + 0.18, 0.2)) }); p.e.style.boxShadow = "0 18px 50px rgba(14,42,32,.09)";
    p.nome.style.opacity = 1 - prog(t, T.junta, 0.15); p.bola.style.transformOrigin = "52px 52px"; p.bola.style.transform = `scale(${lim(ok)})`; p.certo.style.strokeDasharray = `${inOut(prog(t, pg + 0.08, 0.22))} 2`; p.certo.style.opacity = t > pg + 0.08 ? 1 : 0;
  });
  /* 4. tudo vira um certo só, que vira o ícone do app */
  const um = mola(t, T.junta + 0.28, 0.5, 1.7), ic = inOut(prog(t, T.marca + 0.05, 0.55)); if (um > 0) {
    const lado = mix(420, 380, ic) * um, x = 540, y = mix(960, 740, ic), raio = mix(0.5, 0.25, ic) * lado, bate = 1 + 0.04 * Math.sin(Math.PI * prog(t, pal(5, 0), 0.3)); ctx.save(); ctx.translate(x, y); ctx.scale(bate, bate); ctx.fillStyle = ic > 0.5 ? MATA : VERDE; ctx.beginPath(); ctx.roundRect(-lado / 2, -lado / 2, lado, lado, raio); ctx.fill();
    ctx.strokeStyle = ic > 0.5 ? LIMA : "#fff"; ctx.lineWidth = lado * 0.105; ctx.lineCap = ctx.lineJoin = "round"; const k = inOut(prog(t, T.junta + 0.42, 0.3)), pts = [[-0.21, 0.02], [-0.06, 0.17], [0.22, -0.14]], n1 = lim(k / 0.35), n2 = lim((k - 0.35) / 0.65); if (k > 0) { ctx.beginPath(); ctx.moveTo(pts[0][0] * lado, pts[0][1] * lado); ctx.lineTo(mix(pts[0][0], pts[1][0], n1) * lado, mix(pts[0][1], pts[1][1], n1) * lado); if (n2 > 0) ctx.lineTo(mix(pts[1][0], pts[2][0], n2) * lado, mix(pts[1][1], pts[2][1], n2) * lado); ctx.stroke(); } ctx.restore();
  }

  const s = { sai: [0, -200], gira: 3 };
  frase(X.a, t, -1, T.pergunta, 540, 360, s); frase(X.b, t, w(0, 2), T.pergunta, 540, 530, s); frase(X.c, t, w(1, 0), q - 0.05, 540, 400, s); frase(X.d, t, w(1, 2), q - 0.05, 540, 560, s); frase(X.e, t, q - 0.03, T.lista, 540, 520, s);
  frase(X.f, t, w(3, 0), T.junta, 540, 350, s); frase(X.g, t, w(3, 2), T.junta, 540, 510, s); frase(X.h, t, w(4, 0), T.marca, 540, 480, s); frase(X.nome, t, w(5, 0), 1e9, 540, 1080, { gira: 3 }); frase(X.sub, t, w(5, 1), 1e9, 540, 1250, { gira: 2 });
} });

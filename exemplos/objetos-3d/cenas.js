/* Objetos 3D que viram um o outro. O truque das trocas: peça fina, de lado, é só um risco. É nesse instante que uma sai e a outra entra, e ninguém vê.
   - Cada peça mora no mesmo lugar: centro da tela, na altura 850. A sombra no chão é 2D (LUZ.sombra) e custa quase nada.
   - Uma cor só, o azul, passa de peça em peça: tela, número da moeda, tinta do papel, pinta do dado.
   - O fim emenda no começo: a palavra fica de lado e volta a ser o celular. */
const { lim, prog, mix, p2In, p3In, p3Out, expoOut, inOut, costas, acaso, bloco, frase } = CENA, { ctx: o, L, A, textos } = PALCO, PI = Math.PI, TAU = PI * 2, Q = PI / 2;
const AZUL = "#2A50FF", TINTA = "#15161B", CY = 850, centro = P3D.px(540, CY);
const fina = (s) => bloco(textos, s, 96, 340, TINTA), forte = (s, tam = 200) => { const b = bloco(textos, s, tam, 780, TINTA); b.e.style.letterSpacing = "-0.045em"; return b; };
const FALAS = [[T.celular, "Um", "celular"], [T.moeda, "vira", "moeda,"], [T.papel, "que vira", "papel,"], [T.arame, "que vira", "arame,"], [T.dado, "que vira", "sorte,"], [T.palavra, "que vira", "palavra."], [T.codigo, "E tudo isso é", "código."]].map(([t, a, b]) => [t, fina(a), forte(b)]);

/* ---------- as peças ---------- */
const fone = P3D.celular(), moeda = P3D.moeda(3.1, (c) => rosto(c, "1"), (c) => rosto(c, "um", 330)), papel = P3D.papel(5.6, 7.1, bilhete), fio = P3D.arame({ raio: 0.22 }), dado = P3D.dado(4.1, { mat: P3D.plastico(0xf4f2ec, 0.25, 0.7), pinta: 0x2a50ff }), nome = P3D.palavra("3D", { alt: 5, prof: 1.3 });
function rosto(c, s, tam = 620) { c.translate(512, 512); c.strokeStyle = AZUL; c.lineWidth = 16; c.beginPath(); c.arc(0, 0, 440, 0, TAU); c.stroke(); for (let i = 0; i < 72; i++) { c.save(); c.rotate(i / 72 * TAU); c.fillStyle = "rgba(21,22,27,.55)"; c.fillRect(-3, -492, 6, 30); c.restore(); } c.font = `780 ${tam}px Conversa`; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = AZUL; c.fillText(s, 0, tam * 0.35); }
function bilhete(c, l, a) { c.fillStyle = "#FBFAF5"; c.fillRect(0, 0, l, a); c.strokeStyle = "rgba(42,80,255,.2)"; c.lineWidth = 3; for (let y = 210; y < a; y += 104) { c.beginPath(); c.moveTo(0, y); c.lineTo(l, y); c.stroke(); } c.fillStyle = AZUL; c.textBaseline = "alphabetic"; c.font = "96px Mao"; ["não esquecer:", "comprar pão,", "ligar pra vó,", "dobrar este", "papel."].forEach((s, i) => c.fillText(s, 90, 290 + i * 156)); }
function aplicativo(c, l, a, t) { const g = c.createLinearGradient(0, 0, l, a); g.addColorStop(0, "#5B78FF"); g.addColorStop(1, "#1531C4"); c.fillStyle = g; c.fillRect(0, 0, l, a); c.fillStyle = "rgba(255,255,255,.13)"; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(l * (0.1 + 0.2 * i), 1250 + 170 * Math.sin(t * 2.2 + i * 1.3), 190 + 40 * i, 0, TAU); c.fill(); } c.fillStyle = "#fff"; c.textAlign = "center"; c.font = "780 560px Conversa"; c.fillText("oi", l / 2, 1020 + 26 * Math.sin(t * 3)); c.beginPath(); c.roundRect(150, 1820, l - 300, 190, 95); c.fill(); c.fillStyle = AZUL; c.font = "700 84px Conversa"; c.fillText("abrir", l / 2, 1946); }

/* põe a peça no centro, com o giro e o tamanho do instante */
const poe = (g, ry, s = 1, rx = 0, rz = 0, dy = 0) => { g.visible = true; g.position.set(centro.x, centro.y + dy, 0); g.rotation.set(rx, ry, rz); g.scale.setScalar(s); };
/* giro da peça fina: chega de lado (-90 graus), assenta de frente balançando e vai embora de lado (+90) */
const giro = (t, t0, t1) => t < t0 + 0.9 ? mix(-Q, 0.32, expoOut(prog(t, t0 - 0.02, 0.9))) : mix(0.32 - 0.5 * inOut(prog(t, t0 + 0.7, t1 - t0 - 0.9)), Q, p3In(prog(t, t1 - 0.36, 0.34)));
/* as formas do arame: risco em pé, clipe de papel e aro. O ângulo é o que muda */
const RISCO = [[6.7, 90, 90]], CLIPE = [[3.4, 90, 90], [2.5, 90, 270], [4.7, 270, 270], [3.3, 270, 450], [5.5, 90, 90], [3.8, 90, 270], [2.9, 270, 270]], ARO = [[TAU * 2.7, 90, 450]];

PALCO.monta({ dur: T.fim, grao: 0.06, prepara: P3D.pronto, desenha: (t) => {
  o.fillStyle = LUZ.radial(o, 540, 760, 0, 540, 820, 1300, [[0, "#F6F4EE"], [0.5, "#E4E1D9"], [1, "#BDB8AE"]]); o.fillRect(0, 0, L, A);
  for (const g of [fone, moeda, papel, fio, dado, nome]) g.visible = false; const pula = 0.1 * Math.sin(t * 2.1); let larga = 330;
  const u = t > T.fim - 0.4 ? t - T.fim : t;   // no fim, o celular já é o do começo
  if (u < T.moeda) { fone.frente.pinta((c, l, a) => aplicativo(c, l, a, u)); const sai = p3In(prog(u, T.moeda - 0.36, 0.34)), entra = expoOut(prog(u, -0.38, 0.9)); poe(fone, u < 0.6 ? mix(-Q, 0.36, entra) : mix(0.36 - 0.62 * inOut(prog(u, 0.5, 1.2)), Q, sai), mix(1.1, 0.62, sai) * mix(0.55, 1, entra), 0.05, 0.05 * Math.sin(u * 1.6), pula); larga = 330; }
  else if (t < T.papel) { poe(moeda, giro(t, T.moeda, T.papel) - TAU * (1 - expoOut(prog(t, T.moeda, 1.1))), 1, 0.1 * Math.sin(t * 2), 0.06, pula + 0.7 * Math.sin(PI * prog(t, T.moeda, 0.7))); larga = 330; }
  else if (t < T.arame) { const vira = inOut(prog(t, T.papel + 0.35, 0.7)) * (1 - inOut(prog(t, T.arame - 0.75, 0.45))); papel.curva((x, y) => vira * (0.42 * Math.max(0, x + y - 0.6) ** 1.6 + 0.12 * Math.sin(y * 1.5 + t * 3))); poe(papel, giro(t, T.papel, T.arame), 0.93, 0, 0.04 * Math.sin(t * 2), pula); larga = 330; }
  else if (t < T.dado + 0.4) { const a = inOut(prog(t, T.arame + 0.12, 0.75)), b = inOut(prog(t, T.arame + 1.45, 0.7)), abre = p3In(prog(t, T.dado - 0.1, 0.45)); b > 0 ? fio.poe(CLIPE, ARO, b) : fio.poe(RISCO, CLIPE, a); poe(fio, 0.45 * Math.sin((t - T.arame) * 1.7) * (1 - abre), 1 + 4.5 * abre, 0, -0.22 * a * (1 - b), pula * a); larga = 240 * (1 - abre); }
  if (t > T.dado - 0.02 && t < T.palavra + 0.12) { const e = expoOut(prog(t, T.dado, 1.15)), some = p3In(prog(t, T.palavra - 0.16, 0.26)), bate = Math.abs(Math.sin(PI * 1.5 * prog(t, T.dado, 0.95))) * (1 - prog(t, T.dado, 0.95)); poe(dado, P3D.FACES[6][1] - 7 * (1 - e) + 0.42 + 0.3 * (t - T.dado) + 5 * some, mix(0.2, 1, costas(prog(t, T.dado, 0.3))) * (1 - some), 0.34 - 9 * (1 - e), 0.12, 2.6 * bate + pula); larga = 300 * (1 - some); }
  if (t > T.palavra - 0.06 && t < T.fim - 0.36) { const sai = p3In(prog(t, T.fim - 0.72, 0.36)); poe(nome, mix(0.34 * Math.sin((t - T.palavra) * 1.35 + 0.5), Q, sai), mix(1, 0.6, sai), 0.06, 0, pula); nome.letras.forEach((m, i) => { m.userData.x ??= m.position.x; const k = costas(prog(t, T.palavra - 0.04 + 0.09 * i, 0.5), 1.3); m.position.x = m.userData.x * k; m.scale.setScalar(Math.max(0.001, k)); m.rotation.y = (1 - k) * (i ? 2.4 : -2.4); }); larga = 380 * prog(t, T.palavra, 0.2); }
  LUZ.sombra(o, 540, 1470, larga * 1.25, { h: 60 + 60 * pula, f: 0.42 }); P3D.desenha();
  FALAS.forEach(([t0, a, b], i) => { const t1 = FALAS[i + 1]?.[0] ?? T.fim; frase(a, t, t0 - 0.04, t1 - 0.3, 540, 1590, { sai: [0, 90] }); frase(b, t, t0 + 0.04, t1 - 0.27, 540, 1716, { sai: [0, 90] }); });
} });

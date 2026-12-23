/* Prova ao vivo: cada frase diz um efeito, e a tela provoca esse efeito em quem assiste. Aqui, a pessoa respira junto com a bola.
   - Um lugar só na tela: a bola mora em (540, 960) e o texto em cima dela. O olho nunca precisa procurar.
   - Uma coisa só, que muda de papel: bola, botão de liga e desliga, balão, sol, cabeça, desenho técnico, e bola de novo.
   - Uma cor só. O laranja é da bola; todo o resto é azul-petróleo e branco.
   - Um número só manda no quadro: raio(t). A luz da sala, as letras e o vento saem dele, por isso tudo respira junto.
   - O último quadro é igual ao primeiro: o vídeo recomeça sem ninguém ver. */
const { lim, prog, mix, p2In, p3In, p3Out, expoOut, inOut, costas, acaso, bloco, frase, passo, poe } = CENA, { ctx: o, L, A, textos } = PALCO, TAU = Math.PI * 2, PI = Math.PI;
const LARANJA = [255, 118, 62], CLARO = "#F3F7F6", TINTA = "#0E2A33", CX = 540, CY = 960, seno = (x) => 0.5 - 0.5 * Math.cos(PI * lim(x));   // seno: enche e esvazia como pulmão
const fina = (s, tam = 100) => bloco(textos, s, tam, 330, CLARO), forte = (s, tam) => { const b = bloco(textos, s, tam, 760, CLARO); b.e.style.letterSpacing = "-0.04em"; return b; };
const X = {
  a1: fina("Você não tava"), a2: fina("pensando na sua"), a3: forte("respiração.", 178), b1: fina("Agora"), b2: forte("tá.", 330), c1: fina("E enquanto eu falar,"), c2: fina("ela não volta pro"), c3: forte("automático.", 180),
  d1: fina("Então", 110), d2: forte("vem.", 290), e1: forte("Puxa", 250), e2: fina("o ar", 120), f1: forte("Segura.", 250), g1: fina("E", 120), g2: forte("solta.", 250), g3: fina("Devagar.", 130),
  h1: fina("O seu ombro"), h2: forte("desceu,", 230), h3: fina("né?", 110), i1: fina("Eu nem encostei"), i2: forte("em você.", 220), j1: fina("Foi só uma"), j2: forte("bola,", 270), j3: forte("crescendo", 190), j4: forte("diminuindo.", 180), j5: fina("e", 90),
  k1: fina("Você não leu"), k2: fina("sobre respirar."), k3: fina("Você"), k4: forte("respirou.", 236), l1: fina("Daqui a um minuto"), l2: forte("você esquece.", 142), m1: fina("Até alguém"), m2: forte("te lembrar.", 180),
};
const w = (f, i) => pal(f, i) - 0.05, disco = (x, y, r, cor) => { o.fillStyle = cor; o.beginPath(); o.arc(x, y, Math.max(0, r), 0, TAU); o.fill(); }, caixa = (x, y, l, a, r, cor) => { o.fillStyle = cor; o.beginPath(); o.roundRect(x, y, Math.max(0, l), Math.max(0, a), r); o.fill(); };

/* ---------- a bola: tamanho e lugar em qualquer instante ---------- */
const calma = (t) => 7 * Math.sin(t * 1.9);   // respiração de quem não está prestando atenção
function raio(t) {
  if (t < T.chave) return mix(1500, 190, expoOut(prog(t, 0, 0.85))) + calma(t) + 62 * Math.sin(PI * inOut(prog(t, T.ta - 0.1, 0.7))) - 34 * Math.sin(PI * prog(t, T.sopro - 0.3, 0.45));
  if (t < T.puxa) return passo(t, 190 + calma(t), [[T.chave + 0.1, 112, 0.34], [T.vem + 0.1, 175, 0.5]]);
  if (t < T.segura) return mix(175, 385, seno((t - T.puxa) / (T.segura - T.puxa)));
  if (t < T.solta) return 385 + 4 * Math.sin((t - T.segura) * 5);
  if (t < T.pousa) return mix(385, 136, seno(((t - T.solta) / (T.pousa - T.solta)) ** 0.86));
  if (t < T.minuto) return passo(t, 136 + 0.4 * calma(t), [[T.bola + 0.12, 180, 0.4], [T.cresce + 0.05, 350, 0.8], [T.diminui + 0.05, 130, 0.7], [T.folha + 0.2, 170, 0.4]]) + 210 * (costas(prog(t, T.respirou - 0.1, 0.42), 1.4) - inOut(prog(t, T.respirou + 0.5, 0.8)));
  return mix(mix(170, 124, inOut(prog(t, T.minuto, 1.6))) + calma(t) + 34 * Math.sin(PI * prog(t, pal(12, 3), 0.4)), 1500, p3In(prog(t, T.mergulha, T.fim - T.mergulha)));
}
const ar = (t) => lim((Math.min(raio(t), 385) - 125) / 260);   // quanto de ar tem no quadro, de 0 a 1
function lugar(t) {
  const x = CX + passo(t, 0, [[T.chave + 0.12, -134, 0.34], [T.tenta, 60, 0.5], [T.trava - 0.1, 112, 0.16], [T.trava + 0.06, -134, 0.2], [T.vem + 0.1, 0, 0.42]]) + (t > T.segura && t < T.solta ? 16 * Math.sin((t - T.segura) * 2.4) * lim((t - T.segura) * 2) : 0);
  const y = CY + passo(t, 0, [[T.segura + 0.1, -26, 0.6], [T.solta + 0.1, 0, 0.6], [T.solta + 0.6, -92, 3.4], [T.bola + 0.12, 0, 0.45]]) + 5 * Math.sin(t * 1.3); return [x, mix(y, CY, prog(t, T.mergulha, 0.4))];
}
/* ---------- a sala: clareia quando entra ar, escurece quando sai ---------- */
function sala(t, x, y) {
  const k = ar(t), c = (a, b) => LUZ.cor(a.map((v, i) => mix(v, b[i], k)));
  o.fillStyle = c([9, 27, 35], [25, 82, 96]); o.fillRect(0, 0, L, A); o.fillStyle = LUZ.radial(o, x, y, 0, x, y, 1250, [[0, c([33, 84, 97], [92, 176, 184])], [0.5, c([18, 53, 65], [42, 118, 131])], [1, c([9, 27, 35], [20, 74, 88])]]); o.fillRect(0, 0, L, A);
  for (let i = 0; i < 60; i++) { const z = 0.4 + acaso(i), qx = ((acaso(i + 90) * (L + 200) + t * 22 * z) % (L + 200)) - 100, qy = ((acaso(i + 200) * (A + 160) - t * 46 * z + 9000) % (A + 160)) - 80; disco(qx, qy, 1 + 2 * z * acaso(i + 400), `rgba(243,247,246,${0.06 + 0.2 * acaso(i + 300)})`); }
}
/* o vento: riscos que correm pra bola (sentido 1) ou fogem dela (sentido -1) */
function vento(t, t0, t1, sentido, { n = 70, vel = 0.62, f = 1 } = {}) {
  const [x, y] = lugar(t), r = raio(t); o.lineCap = "round"; for (let i = 0; i < n; i++) { const nasce = t0 + acaso(i + 11) * (t1 - t0 - 1 / vel) , u = (t - nasce) * vel; if (u <= 0 || u >= 1) continue; const a = acaso(i + 40) * TAU, v = sentido > 0 ? 1 - p2In(u) : p3Out(u), d = r + 14 + v * (560 + 420 * acaso(i + 70)), c = (26 + 120 * acaso(i + 9)) * Math.sin(PI * u); o.strokeStyle = `rgba(243,247,246,${0.5 * f * Math.sin(PI * u) * (0.4 + 0.6 * acaso(i + 5))})`; o.lineWidth = 2 + 3 * acaso(i + 3); o.beginPath(); o.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d); o.lineTo(x + Math.cos(a) * (d + c), y + Math.sin(a) * (d + c)); o.stroke(); }
}
/* ---------- o barulho do dia: bilhetes que giram em volta da bola. Um sopro leva tudo embora, e eles voltam quando a pessoa esquece ---------- */
const escreve = (s, x, y, tam, peso = 600, cor = TINTA, al = "left") => { o.font = `${peso} ${tam}px Conversa`; o.textAlign = al; o.textBaseline = "middle"; o.fillStyle = cor; o.fillText(s, x, y); };
const BILHETES = [[420, 118, () => { disco(58, 59, 32, "#A9C6C9"); escreve("cadê você?", 108, 42, 34); escreve("3 mensagens", 108, 80, 27, 400, "#5B7B82"); }], [330, 104, () => { escreve("10h", 34, 53, 44, 760); escreve("reunião", 134, 53, 38, 400); }], [190, 110, () => { escreve("99+", 95, 57, 54, 760, TINTA, "center"); }], [380, 104, () => { escreve("boleto vence hoje", 32, 53, 37); }], [310, 104, () => { o.strokeStyle = TINTA; o.lineWidth = 5; o.beginPath(); o.roundRect(34, 34, 62, 36, 8); o.stroke(); caixa(41, 41, 12, 22, 3, TINTA); escreve("12%", 122, 53, 42); }],
  [360, 104, () => { escreve("responder depois", 30, 53, 37, 400); }], [300, 170, () => { ["leite", "pão", "ligar pra mãe"].forEach((s, i) => { o.strokeStyle = "#5B7B82"; o.lineWidth = 4; o.strokeRect(30, 30 + i * 44, 22, 22); escreve(s, 68, 42 + i * 44, 31, 400); }); }], [230, 104, () => { escreve("23:47", 115, 54, 54, 760, TINTA, "center"); }], [380, 118, () => { disco(58, 59, 32, "#7FA5AA"); escreve("viu meu áudio?", 108, 42, 32); escreve("agora", 108, 80, 27, 400, "#5B7B82"); }], [330, 104, () => { escreve("prova na sexta", 30, 53, 38); }]];
function bilhetes(t, frente) {
  const vai = t < T.chave, volta = t > T.minuto; if (!vai && !volta) return; const [x, y] = lugar(t), n = BILHETES.length;
  BILHETES.forEach(([l, a, pinta], i) => {
    const e = vai ? p2In(prog(t, T.sopro + 0.05 * acaso(i), 0.42)) : Math.max(1 - p3Out(prog(t, T.minuto + 0.15 + 0.2 * i, 0.9)), p2In(prog(t, T.mergulha + 0.02, 0.5))), giro = i / n * TAU + (vai ? 1.15 : 0.75) * t, z = Math.sin(giro); if (z > 0 !== frente || e >= 1) return;
    const aperta = volta ? mix(1, 0.74, inOut(prog(t, T.esquece, 1))) : 1, rx = (400 + 60 * acaso(i + 2)) * aperta * (1 + 2.2 * e), px = x + Math.cos(giro) * rx, py = y + (-215 + 72 * ((i * 7) % n)) * aperta * (1 + 1.8 * e) + 34 * z, s = mix(0.7, 1.16, (z + 1) / 2) * (1 + 0.5 * e);
    o.save(); o.translate(px, py); o.rotate((acaso(i + 6) - 0.5) * 0.3 + e * (acaso(i) - 0.5) * 5); o.scale(s, s); o.globalAlpha = (1 - 0.6 * e) * mix(0.55, 1, (z + 1) / 2) * (vai ? prog(t, 0.05 * i, 0.12) : 1); o.translate(-l / 2, -a / 2); o.save(); o.shadowColor = "rgba(3,14,19,.45)"; o.shadowBlur = 44; o.shadowOffsetY = 22; caixa(0, 0, l, a, 28, LUZ.linear(o, 0, 0, 0, a, [[0, "#FFFFFF"], [1, "#DCE8E8"]])); o.restore(); pinta(); o.restore();
  });
}
/* ---------- o botão: a bola vai pro "automático" e a mola devolve ---------- */
function botao(t) {
  const k = expoOut(prog(t, T.chave, 0.45)) * (1 - p3In(prog(t, T.vem, 0.26))); if (k <= 0) return; const l = mix(230, 560, k), a = mix(230, 292, k), treme = t > T.trava ? 9 * Math.exp(-9 * (t - T.trava)) * Math.sin(60 * (t - T.trava)) : 0, y = CY + 5 * Math.sin(t * 1.3);
  o.save(); o.globalAlpha = lim(k * 1.6); o.translate(treme, 0); LUZ.chapa(o, CX - l / 2, y - a / 2, l, a, a / 2, { de: "#0A2029", ate: "#143843", fio: 0.3, cai: 0.5 }); const m = lim((lugar(t)[0] - CX + 134) / 246);
  escreve("manual", CX - 150, y + 212, 52, 700, `rgba(243,247,246,${mix(1, 0.35, m)})`, "center"); escreve("automático", CX + 146, y + 212, 52, 700, `rgba(243,247,246,${mix(0.35, 1, m)})`, "center"); o.restore();
}
/* ---------- o balão: na hora de segurar, a bola ganha nó e barbante. Na hora de soltar, eles caem ---------- */
function barbante(t) {
  const k = inOut(prog(t, T.segura - 0.1, 0.35)); if (k <= 0 || t > T.solta + 0.8) return; const cai = p3In(prog(t, T.solta - 0.04, 0.7)), [x, y] = lugar(t), r = raio(t), y0 = y + r + 1300 * cai, vai = (i) => 26 * Math.sin(t * 2.6 - i * 0.55) * (i / 12);
  o.save(); o.globalAlpha = k; o.strokeStyle = "rgba(243,247,246,.8)"; o.lineWidth = 5; o.lineCap = "round"; o.beginPath(); o.moveTo(x, y0 + 26); for (let i = 1; i <= 12; i++) o.lineTo(x + vai(i), y0 + 26 + i * 62 * k); o.stroke();
  o.fillStyle = LUZ.cor(LARANJA, 0.72); o.beginPath(); o.moveTo(x - 9, y0 - 8); o.lineTo(x + 9, y0 - 8); o.lineTo(x + 30, y0 + 32 * k); o.quadraticCurveTo(x, y0 + 20 * k, x - 30, y0 + 32 * k); o.fill(); o.restore();
}
/* ---------- a linha: horizonte do mar que vira ombro. São os mesmos 15 pontos, só mudam de lugar ---------- */
const OMBRO = [[150, 1990], [166, 1560], [196, 1330], [280, 1232], [410, 1176], [468, 1128], [478, 1060], [540, 1046], [602, 1060], [612, 1128], [670, 1176], [800, 1232], [884, 1330], [914, 1560], [930, 1990]];
function linha(t) {
  const nasce = inOut(prog(t, T.solta + 0.5, 1.6)), k = inOut(prog(t, T.pousa - 0.1, 0.5)), sai = p3In(prog(t, T.bola - 0.06, 0.34)); if (nasce <= 0 || sai >= 1) return;
  const sobe = 104 * (1 - costas(prog(t, T.desce - 0.02, 0.42), 1.6)) + 9 * Math.sin(t * 1.9), P = OMBRO.map(([x, y], i) => { const peso = Math.min(1, Math.abs(x - 540) / 260), mar = 1016 + 9 * Math.sin(t * 1.7 + i * 0.9) + 620 * (1 - nasce); return [mix(-90 + i * 90, 540 + 0.8 * (x - 540), k), mix(mar, y - sobe * peso * (i > 1 && i < 13 ? 1 : 0.4), k) + 1100 * sai]; });
  o.save(); o.beginPath(); o.moveTo(P[0][0], 2100 + 1100 * sai); o.lineTo(...P[0]); for (let i = 1; i < P.length - 1; i++) o.quadraticCurveTo(...P[i], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); o.lineTo(...P.at(-1)); o.lineTo(P.at(-1)[0], 2100 + 1100 * sai); o.closePath();
  o.fillStyle = LUZ.linear(o, 0, 1000, 0, 1900, [[0, `rgb(${mix(16, 58, k)},${mix(58, 128, k)},${mix(71, 139, k)})`], [1, `rgb(${mix(6, 20, k)},${mix(22, 58, k)},${mix(29, 70, k)})`]]); o.fill(); o.strokeStyle = `rgba(243,247,246,${mix(0.35, 0.6, k)})`; o.lineWidth = 4; o.stroke(); o.clip();
  if (k < 1) for (let i = 0; i < 26; i++) { const y = 1036 + i * 27 + 5 * Math.sin(t * 2 + i), l = (60 + 210 * (i / 26) + 70 * Math.sin(t * 2.3 + i * 1.9)) * nasce; caixa(CX - l / 2 + 24 * Math.sin(t * 1.5 + i * 2.2), y, l, 7, 4, LUZ.cor(LARANJA, 1, 0.62 * (1 - i / 30) * (1 - k) * nasce)); }   // o reflexo do sol
  o.restore();
}
/* o dedo que chega perto e não encosta */
function dedo(t) {
  if (t < T.dedo || t > T.bola + 0.4) return; const x = 866 + 520 * (1 - p3Out(prog(t, T.dedo, T.encosta - T.dedo))) + 6 * Math.sin(t * 7) + 700 * p3In(prog(t, T.bola - 0.1, 0.3)), y = 1296;
  o.save(); o.translate(x, y); o.rotate(-0.1); LUZ.chapa(o, 0, -58, 720, 116, 58, { de: "#FFFFFF", ate: "#C9DADB", fio: 0, cai: 0.5 }); caixa(12, -44, 74, 50, 25, "#EAF2F2"); o.strokeStyle = "rgba(14,42,51,.22)"; o.lineWidth = 4; for (const d of [176, 190]) { o.beginPath(); o.moveTo(d, -34); o.quadraticCurveTo(d + 12, 0, d, 34); o.stroke(); } o.restore();
}
/* ---------- a bola medida: mostra o truque como desenho técnico ---------- */
function medida(t) {
  const k = inOut(prog(t, T.bola + 0.2, 0.4)) * (1 - inOut(prog(t, T.folha - 0.1, 0.25))); if (k <= 0) return; const [x, y] = lugar(t), r = raio(t);
  o.save(); o.globalAlpha = k; o.strokeStyle = "rgba(243,247,246,.28)"; o.lineWidth = 3; o.setLineDash([12, 14]); for (const q of [130, 350]) { o.beginPath(); o.arc(x, y, q, t * 0.2, t * 0.2 + TAU * k); o.stroke(); } o.setLineDash([]); o.beginPath(); o.moveTo(x - 470 * k, y); o.lineTo(x + 470 * k, y); o.moveTo(x, y - 380 * k); o.lineTo(x, y + 520 * k); o.stroke();
  o.strokeStyle = CLARO; o.lineWidth = 5; o.beginPath(); o.moveTo(x, y + 450); o.lineTo(x + r, y + 450); o.moveTo(x, y + 428); o.lineTo(x, y + 472); o.moveTo(x + r, y + 428); o.lineTo(x + r, y + 472); o.stroke(); o.font = "600 52px Cod"; o.textAlign = "left"; o.textBaseline = "middle"; o.fillStyle = CLARO; o.fillText(String(Math.round(r)).padStart(3, "0"), x + r + 28, y + 451); o.restore();
}
/* ---------- a folha: o texto sobre respirar. A bola enche por trás e joga ela longe ---------- */
const PAGINA = ["Respirar é o processo pelo", "qual o ar entra e sai do", "corpo. Em repouso, uma", "pessoa adulta faz isso de", "doze a vinte vezes por", "minuto, quase sempre sem", "perceber."];
function folha(t) {
  if (t < T.folha || t > T.respirou + 0.5) return; const ch = costas(prog(t, T.folha, 0.45), 0.8), voa = p2In(prog(t, T.respirou - 0.04, 0.42)), incha = inOut(prog(t, T.respirou - 0.5, 0.46)), le = lim((t - T.folha - 0.4) / 1.3) * PAGINA.length;
  o.save(); o.translate(CX + 1250 * voa, mix(2300, 1040, ch) + 260 * voa); o.rotate(-0.045 + 0.02 * Math.sin(t * 1.4) + 0.9 * voa); o.scale(1 + 0.07 * incha + 0.35 * voa, 1 + 0.07 * incha + 0.35 * voa); o.save(); o.shadowColor = "rgba(3,14,19,.5)"; o.shadowBlur = 90; o.shadowOffsetY = 46; caixa(-350, -400, 700, 830, 22, LUZ.linear(o, -350, -400, 200, 430, [[0, "#FFFFFF"], [1, "#D5E2E2"]])); o.restore();
  escreve("Como respirar", -286, -306, 56, 760); PAGINA.forEach((s, i) => { const y = -196 + i * 78, k = lim(le - i); if (k > 0 && k < 1) caixa(-296, y - 32, 590 * k, 64, 12, "rgba(14,42,51,.12)"); escreve(s, -286, y, 44, 400, "#3B5A62"); }); o.restore();
}
/* a contagem do minuto em volta da bola */
function minuto(t) { const k = prog(t, T.minuto + 0.1, 0.4), resta = 1 - lim((t - T.minuto - 0.3) / (T.mergulha - T.minuto - 0.4)); if (k <= 0 || t > T.mergulha + 0.3) return; const [x, y] = lugar(t); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU - PI / 2, vivo = i / 60 < resta, r = 236 + 16 * p3Out(lim(k * 2 - i / 60)); o.strokeStyle = `rgba(243,247,246,${(vivo ? 0.9 : 0.16) * lim(k * 2 - i / 60) * (1 - prog(t, T.mergulha, 0.2))})`; o.lineWidth = i % 5 ? 4 : 7; o.lineCap = "round"; o.beginPath(); o.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); o.lineTo(x + Math.cos(a) * (r + (i % 5 ? 16 : 26)), y + Math.sin(a) * (r + (i % 5 ? 16 : 26))); o.stroke(); } }

/* a palavra abre e fecha com o ar: cada letra se afasta do meio */
const espalha = (b, k) => b.ls.forEach((l, i) => { l.style.transform += ` translateX(${(i - (b.ls.length - 1) / 2) * k}px)`; });
function texto(t) {
  frase(X.a1, t, w(0, 0), w(0, 6) - 0.06, 540, 372); frase(X.a2, t, w(0, 3), w(0, 6) - 0.02, 540, 488); frase(X.a3, t, w(0, 6), T.sopro, 540, 430, { sai: [0, -420], cresce: 1.3 }); frase(X.b1, t, w(1, 0), T.chave, 540, 290); frase(X.b2, t, w(1, 1), T.chave + 0.04, 540, 470, { cresce: 1.2 });
  frase(X.c1, t, w(2, 0), w(2, 4) - 0.1, 540, 440); frase(X.c2, t, w(2, 4), T.vem - 0.16, 540, 372); frase(X.c3, t, w(2, 8), T.vem - 0.13, 540, 510); frase(X.d1, t, w(3, 0), T.puxa - 0.24, 540, 300); frase(X.d2, t, w(3, 1), T.puxa - 0.2, 540, 450, { cresce: 1.2 });
  frase(X.e1, t, w(4, 0), T.segura - 0.02, 540, 300, { sai: [0, 0], ds: 0.16 }); frase(X.e2, t, w(4, 1), T.segura - 0.02, 540, 462, { sai: [0, 0], ds: 0.16 }); espalha(X.e1, 26 * ar(t)); espalha(X.e2, 14 * ar(t)); frase(X.f1, t, w(5, 0), T.solta - 0.34, 540, 372, { sai: [0, -60] }); espalha(X.f1, 14);
  frase(X.g2, t, w(6, 1), w(6, 2) - 0.26, 540, 372, { sai: [0, -120] }); espalha(X.g2, 20 * ar(t)); frase(X.g3, t, w(6, 2), T.pousa - 0.4, 540, 400, { sai: [0, 160], ds: 0.6, esc: 0.06, dur: 0.8 }); espalha(X.g3, 22 * ar(t));
  frase(X.h1, t, w(7, 0), T.dedo, 540, 330); frase(X.h2, t, w(7, 3), T.dedo + 0.04, 540, 478 - 120 * (1 - costas(prog(t, T.desce, 0.42), 1.6)), { dist: 0 }); frase(X.h3, t, w(7, 4), T.dedo + 0.02, 540, 640); frase(X.i1, t, w(8, 0), T.bola, 540, 350); frase(X.i2, t, w(8, 3), T.bola + 0.03, 540, 492);
  frase(X.j1, t, w(9, 0), T.cresce - 0.14, 540, 330); frase(X.j2, t, w(9, 3), T.cresce - 0.1, 540, 478, { cresce: 1.3 }); const g = seno((t - T.cresce) / 0.8), m = seno((t - T.diminui) / 0.8); frase(X.j3, t, w(9, 4), w(9, 5), 540, 420, { s: mix(0.62, 1.04, g) }); frase(X.j4, t, w(9, 6), T.folha - 0.18, 540, 420, { s: mix(1.05, 0.62, m) });
  frase(X.k1, t, w(10, 0), w(10, 5) - 0.1, 540, 330); frase(X.k2, t, w(10, 3), w(10, 5) - 0.06, 540, 446); frase(X.k3, t, w(10, 5), T.minuto, 540, 286); frase(X.k4, t, w(10, 6), T.minuto + 0.03, 540, 430, { cresce: 1.2 });
  const some = inOut(prog(t, T.esquece + 0.1, 0.9)); frase(X.l1, t, w(11, 0), T.lembra - 0.1, 540, 350); frase(X.l2, t, w(11, 4), T.lembra - 0.06, 540, 480); X.l2.e.style.opacity *= 1 - 0.8 * some; X.l2.m.style.filter = some > 0 ? `blur(${9 * some}px)` : "none"; espalha(X.l2, 9 * some);
  frase(X.m1, t, w(12, 0), T.mergulha, 540, 340, { cresce: 1.4 }); frase(X.m2, t, w(12, 2), T.mergulha + 0.03, 540, 476, { cresce: 1.5 });
}
PALCO.monta({ dur: T.fim, desenha: (t) => {
  const [x, y] = lugar(t), r = raio(t), k = ar(t); sala(t, x, y); linha(t); medida(t); minuto(t); bilhetes(t, false); botao(t);
  vento(t, T.sopro - 0.1, T.sopro + 1.5, -1, { n: 90, vel: 1.5, f: 1.4 }); vento(t, T.puxa - 0.2, T.segura + 0.5, 1); vento(t, T.solta, T.pousa + 0.5, -1, { vel: 0.5 }); vento(t, T.respirou - 0.05, T.respirou + 1.4, -1, { n: 80, vel: 1.4, f: 1.3 });
  LUZ.halo(o, x, y, r * 2.5 + 60, LARANJA, 0.34 + 0.4 * k); barbante(t); const puxao = t > T.segura && t < T.solta + 0.4 ? inOut(prog(t, T.segura, 0.4)) * (1 - prog(t, T.solta, 0.3)) : 0; LUZ.bola(o, x, y, r, { c: LARANJA, luz: mix(0.82, 1, k), sx: 1 - 0.025 * puxao, sy: 1 + 0.045 * puxao }); dedo(t); folha(t); bilhetes(t, true); texto(t);
} });

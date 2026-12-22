/* CENA: os movimentos do kit. Tudo é função pura do tempo: dado o instante t, desenha aquele quadro, sem depender do anterior.
   <script src="../../.claude/skills/motion/kit/lib/cena.js"></script> e usar CENA.escada(...), CENA.frase(...), CENA.tinta(...)
   Uso completo: exemplos/fala-em-cena/ e exemplos/lancamento-de-app/ */
(() => {
  const lim = (x) => Math.max(0, Math.min(1, x));
  const prog = (t, t0, d) => lim((t - t0) / d);
  const mix = (a, b, k) => a + (b - a) * k;
  const p2In = (x) => x * x, p3In = (x) => x * x * x, p3Out = (x) => 1 - (1 - x) ** 3;
  const expoOut = (x) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x));
  const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
  const costas = (x, s = 1.2) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2;   // passa um pouco e volta
  const acaso = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

  /* corta o texto em letras; o recorte de baixo é o que faz a letra nascer de trás da linha */
  function letras(el, txt = el.textContent) {
    el.textContent = "";
    return [...txt].map((c) => { const s = document.createElement("span"); s.style.cssText = "display:inline-block;white-space:pre;will-change:transform"; s.textContent = c; if (c === " ") s.style.marginRight = ".09em"; el.appendChild(s); return s; });
  }
  /* ESCADA: cada letra sobe de baixo com desfoque, a seguinte mais atrasada. desce=true faz cair de cima */
  function escada(ls, t, t0, { dur = 0.38, esc = 0.028, dist = 0.75, borra = 7, desce = false } = {}) {
    ls.forEach((s, i) => {
      const p = prog(t, t0 + i * esc, dur), k = p3Out(p);
      s.style.opacity = lim(p * 3.2);
      s.style.transform = p >= 1 ? "none" : `translateY(${(desce ? -1 : 1) * dist * (1 - k)}em)`;
      s.style.filter = p >= 1 || p <= 0 ? "none" : `blur(${(borra * (1 - k)).toFixed(2)}px)`;
    });
  }
  /* ESTEIRA: o bloco inteiro sai subindo, desfocado, enquanto o próximo já entra por baixo */
  const esteira = (t, t0, { dur = 0.32, dist = 150, borra = 16 } = {}) => {
    const p = prog(t, t0, dur), k = p2In(p);
    return { y: -dist * k, borra: borra * k, op: 1 - lim((p - 0.25) / 0.75), fim: p >= 1 };
  };
  /* CÂMERA num cenário de camadas: foco = ponto do cenário, alvo = onde ele para na tela, k = quanto já foi (0 a 1),
     z = zoom, prof = profundidade da camada (0 fundo parado, 1 plano do assunto, >1 na frente) */
  const camera = ({ foco, alvo, k, z }, prof) => {
    const s = 1 + (z - 1) * prof;
    return { s, x: foco[0] * (1 - s) + (alvo[0] - foco[0]) * k * prof, y: foco[1] * (1 - s) + (alvo[1] - foco[1]) * k * prof };
  };
  /* TINTA: onda de 4 cores da marca com borda de pincel. p de 0 a 1; tela toda coberta de ~0,42 a 0,58: trocar a cena em 0,5.
     dir: "cima", "baixo", "esq", "dir" (pra onde a tinta anda) */
  function tinta(ctx, L, A, p, { cores, dir = "cima", semente = 1, passo = 6 }) {
    ctx.clearRect(0, 0, L, A);
    if (p <= 0 || p >= 1) return;
    const deitado = dir === "esq" || dir === "dir", comp = deitado ? A : L, alt = deitado ? L : A;
    const n = cores.length, faixa = alt * 0.52, total = faixa * n, frente = alt * 1.12 - p * (total + alt * 1.24);
    const cerda = (u, s) => { const i = Math.floor(u), f = u - i; return mix(acaso(i + s), acaso(i + 1 + s), f * f * (3 - 2 * f)); };   // pelos do pincel
    const onda = (x, j) => 46 * Math.sin(x / 170 + semente * 2.1 + j * 0.9) + 26 * Math.sin(x / 71 + semente + j * 1.7) + 58 * (cerda(x / 13, semente * 50 + j * 31) - 0.5);
    ctx.save();
    if (dir === "baixo") { ctx.translate(0, A); ctx.scale(1, -1); }
    if (dir === "esq") { ctx.translate(0, A); ctx.rotate(-Math.PI / 2); }
    if (dir === "dir") { ctx.translate(L, 0); ctx.rotate(Math.PI / 2); }
    for (let x = 0; x < comp; x += passo) {
      const y = cores.map((_, j) => frente + j * faixa + onda(x, j)); y.push(frente + total + onda(x, n));
      const g = ctx.createLinearGradient(0, y[0], 0, y[n]), H = y[n] - y[0];
      cores.forEach((c, j) => { g.addColorStop(lim((y[j] - y[0]) / H + (j ? 0.035 : 0)), c); g.addColorStop(lim((y[j + 1] - y[0]) / H - (j < n - 1 ? 0.035 : 0)), c); });
      ctx.fillStyle = g; ctx.fillRect(x, y[0], passo + 1, H);
    }
    ctx.restore();
  }
  /* RISCO: o traço se desenha e se apaga pela outra ponta (path com pathLength=1) */
  function risco(path, t, t0, { dur = 0.45, fica = 0.25, sai = 0.35 } = {}) {
    const a = inOut(prog(t, t0, dur)), b = inOut(prog(t, t0 + dur + fica, sai));
    path.style.strokeDasharray = `${Math.max(0, a - b)} 2`; path.style.strokeDashoffset = -b; path.style.opacity = a - b > 0.004 ? 1 : 0;
  }
  /* ---- fala em cena: bloco de texto, frase com entrada, deriva e saída, trechos e câmera viva ---- */
  const blocos = [];
  /* BLOCO: um pedaço de frase, centrado no ponto dado. O recorte de baixo está em .m, no fontes.css */
  function bloco(pai, txt, tam, peso, cor) {
    const e = document.createElement("div"), m = document.createElement("span"); e.className = "b"; m.className = "m"; m.textContent = txt; e.append(m); pai.append(e);
    e.style.cssText += `font-size:${tam}px;font-weight:${peso};color:${cor};letter-spacing:${peso > 600 ? -0.058 : -0.045}em`;
    const o = { e, m, ls: letras(m), tam }; blocos.push(o); return o;
  }
  const limpa = () => { for (const b of blocos) b.e.style.visibility = "hidden"; };   // primeira linha de irPara(t)
  const poe = (b, x, y, { s = 1, r = 0, o = 1, bl = 0 } = {}) => { b.e.style.visibility = o <= 0.003 ? "hidden" : "visible"; b.e.style.opacity = o; b.e.style.filter = bl > 0.2 ? `blur(${bl.toFixed(1)}px)` : "none"; b.e.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${r}deg) scale(${s})`; };
  /* FRASE: entra em escada no t0, deriva enquanto é lida e sai no t1 acelerando em "sai", que tem de ser o mesmo vetor da próxima cena
     (cresce > 1 quando a câmera avança, < 1 quando recua). Marca calma: borra: 0 (sem desfoque) e gira: 0 (letra não inclina) */
  function frase(b, t, t0, t1, x, y, { esc = 0.026, dur = 0.42, dist = 0.62, sai = [0, -230], cresce = 1, ds = 0.26, s = 1, r = 0, borra = 1, gira = 7 } = {}) {
    if (t < t0 || t >= t1 + ds) return;
    const n = b.ls.length, e = Math.min(esc, 0.3 / n);
    b.ls.forEach((l, i) => { const p = prog(t, t0 + i * e, dur), k = 1 - expoOut(p); l.style.opacity = lim(p * 4); l.style.transform = p >= 1 ? "none" : `translateY(${dist * k}em) rotate(${gira * k}deg)`; l.style.filter = p >= 1 ? "none" : `blur(${(0.05 * b.tam * k * borra).toFixed(1)}px)`; });
    const k = p3In(prog(t, t1, ds)), u = t - t0;
    poe(b, x + sai[0] * k, y + sai[1] * k - 3 * u, { s: s * (1 + 0.012 * u) * mix(1, cresce, k), r, o: 1 - lim(k * 1.5), bl: 14 * k * borra });
  }
  /* PASSO: valor que muda por trechos: inicial e lista de [quando, novo valor, duração] */
  const passo = (t, v0, lista, d = 0.5) => { let v = v0, a = v0; for (const [t0, v1, dd] of lista) { v += (v1 - a) * inOut(prog(t, t0 - 0.12, dd || d)); a = v1; } return v; };
  /* VIVA: a câmera que nunca para. Inclina devagar e empurra pra dentro da cena; devolve o transform */
  const viva = (t, t0, { rx = 5, ry = 7, rz = 1.3, emp = 0.02, extra = "" } = {}) => `perspective(1500px) ${extra} rotateX(${rx * Math.sin(0.9 * t + 0.6)}deg) rotateY(${ry * Math.sin(0.75 * t + 2)}deg) rotateZ(${rz * Math.sin(0.6 * t)}deg) scale(${1 + emp * (t - t0)})`;
  globalThis.CENA = { lim, prog, mix, p2In, p3In, p3Out, expoOut, inOut, costas, acaso, letras, escada, esteira, camera, tinta, risco, bloco, limpa, poe, frase, passo, viva };
})();

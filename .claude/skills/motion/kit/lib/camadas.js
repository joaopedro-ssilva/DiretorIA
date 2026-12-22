/* CAMADAS: palco de papel em profundidade. Fotos recortadas ficam em distâncias diferentes, uma câmera passeia entre elas e o corte se esconde no meio do movimento.
   É tudo imagem plana: não é 3D e não pesa como 3D. Como usar e por quê: referencia/mini-documentario.md. Exemplos: exemplos/roubo-da-mona-lisa e exemplos/bomba-no-espaco

   Na página, depois de palco.js:  <script src=".../lib/camadas.js"></script>        No começo de cenas.js:  const { W, H, ctx, IMG, em, poe, letra, ... } = CAMADAS;
   Mundo: (0,0) é o centro da tela, em pixels. Profundidade p: 0 = plano do assunto; 1 = longe; negativo = na frente do assunto.
     await carrega({ mona: "arte/mona.webp" })  as imagens, dentro de "prepara" do PALCO.monta. Depois usa IMG.mona
     figura(larg, alt, (g) => { ... })          desenho feito uma vez e guardado: placa, porta, carimbo, gente
     em(p, () => { ... })                       desenha nessa profundidade
     poe(figura, x, y, { w, rot, alfa, borra, sombra: [desfoque, dx, dy, força], eixo, modo })
     letra("texto", { fonte: "900 $ Playfair", tam, cor })       palavra pronta. O $ vira o tamanho
     diz(letra, x, y, t, instante, { jeito: "foco" | "carimba" | "sobe", w, fim })       palavra que entra na hora em que é dita
     linha([["texto", instante], ...], x, y, t, { fonte, tam, cor })                    frase leve, palavra por palavra
     rasgado(larg, alt, cor)  risco(pontos, k)  roda(x, y, rx, ry)  luz(cor)  poeira(t, n)  clarao(t, instante, cor)  balanco(t, t0, amplitude)
     filme([{ ate, passa: { x, y, z, rot }, acab: { grao, vinheta, brilho }, cena(t, c) { c.cam({ x, y, z, rot }); ... } }, ...])
        ate = segundo em que a cena acaba; passa = pra onde a câmera foge no corte. Devolve a função que vai em "desenha" do PALCO.monta (com grao: 0) */
window.CAMADAS = (() => {
  const ctx = PALCO.ctx, tela = ctx.canvas, W = PALCO.L, H = PALCO.A, nova = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), seg = (t, a, b) => lim((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
  const sai = (k) => (k >= 1 ? 1 : 1 - 2 ** (-10 * k)), entra = (k) => k * k * k, suave = (k) => k * k * (3 - 2 * k), passo = (k, s = 1.6) => 1 + (s + 1) * (k - 1) ** 3 + s * (k - 1) ** 2;
  const sorte = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, dado = (s) => () => sorte(s++);
  const balanco = (t, t0, amp, ciclos = 1.1, freio = 1.5) => (t < t0 ? amp : amp * Math.cos((t - t0) * ciclos * 6.2832) * Math.exp(-(t - t0) * freio));   // pêndulo que assenta
  const IMG = {};
  async function carrega(lista) {
    await Promise.all(Object.entries(lista).map(async ([n, u]) => { const i = new Image(); i.src = u; await i.decode(); const c = nova(i.width, i.height); c.getContext("2d").drawImage(i, 0, 0); IMG[n] = c; }));
  }
  const figura = (w, h, fn) => { const c = nova(w, h), g = c.getContext("2d"); fn(g, c.width, c.height); return c; };

  /* versões prontas de cada figura: desfocada e sombra. Desfocar a cada quadro custa caro, então faz uma vez e guarda */
  const guarda = new WeakMap(), caixa = (f) => { if (!guarda.has(f)) guarda.set(f, {}); return guarda.get(f); };
  function borrada(f, r) {
    const k = "b" + r, g = caixa(f); if (g[k]) return g[k];
    const e = r > 14 ? 4 : r > 5 ? 2 : 1, m = Math.ceil(r * 2.6), c = nova((f.width + 2 * m) / e, (f.height + 2 * m) / e), x = c.getContext("2d"); x.filter = `blur(${r / e}px)`; x.drawImage(f, m / e, m / e, f.width / e, f.height / e); c.m = m; c.e = e; return (g[k] = c);
  }
  function sombraDe(f, r, cor) { const k = "s" + r + cor, g = caixa(f); if (g[k]) return g[k]; const s = figura(f.width, f.height, (x) => { x.drawImage(f, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = cor; x.fillRect(0, 0, f.width, f.height); }); return (g[k] = borrada(s, r)); }

  /* câmera */
  let C = { x: 0, y: 0, z: 0, rot: 0, foco: 0 };
  const camera = (c) => (C = { x: 0, y: 0, z: 0, rot: 0, foco: 0, ...c }), perto = (p) => 1 / Math.max(0.12, 1 + p - C.z);
  function em(p, fn) { const d = 1 + p - C.z; if (d < 0.1) return; ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(C.rot); const s = perto(p); ctx.scale(s, s); ctx.translate(-C.x, -C.y); ctx.globalAlpha = lim((d - 0.1) / 0.12); fn(ctx, s); ctx.restore(); }
  function poe(f, x, y, o = {}) {
    const { w = f.width, rot = 0, alfa = 1, borra = 0, sombra, eixo = [0.5, 0.5], modo, ex = 1, ey = 1, inclina = 0 } = o; if (alfa <= 0.003) return; const e = w / f.width, h = f.height * e, a0 = ctx.globalAlpha;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); if (inclina) ctx.transform(1, inclina, 0, 1, 0, 0); ctx.scale(ex, ey);
    if (sombra) { const [r, dx, dy, op = 0.5, cor = "#000"] = sombra, s = sombraDe(f, Math.round(r / e), cor); ctx.globalAlpha = a0 * alfa * op; ctx.drawImage(s, -w * eixo[0] - s.m * e + dx, -h * eixo[1] - s.m * e + dy, s.width * s.e * e, s.height * s.e * e); }
    if (f.tx && window.TEXTOS && a0 * alfa > 0.5) { const m = ctx.getTransform(), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => m.transformPoint({ x: (i * f.tx * e) / 2 + w * (0.5 - eixo[0]), y: (j * (f.height - 2 * f.fo) * e) / 2 + h * (0.5 - eixo[1]) })); TEXTOS.push({ txt: f.txt, x0: Math.min(...q.map((p) => p.x)), x1: Math.max(...q.map((p) => p.x)), y0: Math.min(...q.map((p) => p.y)), y1: Math.max(...q.map((p) => p.y)) }); }   // medição de margem (margens.mjs)
    if (modo) ctx.globalCompositeOperation = modo; ctx.globalAlpha = a0 * alfa;
    if (borra > 0.4) { const s = borrada(f, Math.max(1, Math.round(borra / e))); ctx.drawImage(s, -w * eixo[0] - s.m * e, -h * eixo[1] - s.m * e, s.width * s.e * e, s.height * s.e * e); } else ctx.drawImage(f, -w * eixo[0], -h * eixo[1], w, h);
    ctx.restore();
  }

  /* letra: cada palavra vira uma figura guardada, com folga pra itálico não ser cortado */
  const LETRAS = new Map(), regua = nova(4, 4).getContext("2d");
  function letra(txt, { fonte, tam, cor = "#fff", esp = 0, contorno } = {}) {
    const k = [txt, fonte, tam, cor, esp, contorno].join("|"); if (LETRAS.has(k)) return LETRAS.get(k); const f = fonte.replace("$", tam + "px"); regua.font = f; regua.letterSpacing = esp + "px";
    const m = regua.measureText(txt), fo = Math.ceil(tam * 0.18), esq = Math.ceil(m.actualBoundingBoxLeft) + fo, larg = esq + Math.ceil(m.actualBoundingBoxRight) + fo, cima = Math.ceil(m.actualBoundingBoxAscent), baixo = Math.ceil(m.actualBoundingBoxDescent);
    const c = figura(larg, cima + baixo + 2 * fo, (g) => { g.font = f; g.letterSpacing = esp + "px"; if (contorno) { g.strokeStyle = cor; g.lineWidth = contorno; g.lineJoin = "round"; g.strokeText(txt, esq, cima + fo); } else { g.fillStyle = cor; g.fillText(txt, esq, cima + fo); } });
    Object.assign(c, { tx: larg - 2 * fo, cima, baixo, fo, txt }); LETRAS.set(k, c); return c;
  }
  /* entradas de palavra. t0 = instante em que ela é dita */
  function diz(f, x, y, t, t0, o = {}) {
    const { jeito = "foco", dur = 0.42, fim, ...r } = o; if (t < t0 - 0.05) return; const k = sai(seg(t, t0 - 0.05, t0 - 0.05 + dur)), f1 = fim ? 1 - seg(t, fim, fim + 0.16) : 1, w = (r.w ?? f.width), a = (r.alfa ?? 1) * f1;
    if (jeito === "foco") poe(f, x, y + (1 - k) * 26, { ...r, w: w * mix(1.12, 1, k), alfa: a * lim(k * 1.5), borra: Math.round((1 - k) * 5) * 4 });
    if (jeito === "carimba") poe(f, x, y, { ...r, w: w * mix(1.9, 1, sai(seg(t, t0 - 0.05, t0 + 0.2))), alfa: a * lim(seg(t, t0 - 0.05, t0 + 0.04)), rot: (r.rot ?? 0) + (1 - k) * 0.09 });
    if (jeito === "sobe") { ctx.save(); const h = f.height * (w / f.width); ctx.beginPath(); ctx.rect(x - w, y - h / 2, 2 * w, h); ctx.clip(); poe(f, x, y + (1 - k) * h, { ...r, w, alfa: a }); ctx.restore(); }
  }
  /* várias palavras numa linha, cada uma na sua hora. palavras = [[texto, instante], ...] */
  function linha(palavras, x, y, t, est, o = {}) { const fs = palavras.map(([p]) => letra(p, est)), vao = est.vao ?? est.tam * 0.24, tot = fs.reduce((a, f) => a + f.tx, 0) + vao * (fs.length - 1); let cx = o.lado === "esq" ? x : x - tot / 2; fs.forEach((f, i) => { const alt = (f.baixo - f.cima) / 2; diz(f, cx + f.tx / 2, y + alt, t, palavras[i][1], o); cx += f.tx + vao; }); return tot; }

  /* papel rasgado, com fibra e borda branca */
  const rasgado = (w, h, cor, semente = 1, borda = "#fff8e6") => figura(w + 40, h + 40, (g) => {
    const r = dado(semente * 97), pts = (f) => { const p = []; for (let x = 0; x <= w; x += 9) p.push([20 + x, 20 + f + r() * 7]); for (let y = 0; y <= h; y += 9) p.push([20 + w - f - r() * 7, 20 + y]); for (let x = w; x >= 0; x -= 9) p.push([20 + x, 20 + h - f - r() * 7]); for (let y = h; y >= 0; y -= 9) p.push([20 + f + r() * 7, 20 + y]); return p; };
    for (const [c, f] of [[borda, 0], [cor, 6]]) { g.beginPath(); pts(f).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = c; g.fill(); }
    g.globalCompositeOperation = "source-atop"; for (let i = 0; i < w * h / 260; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,.10)" : "rgba(60,30,0,.07)"; g.fillRect(20 + r() * w, 20 + r() * h, 1 + r() * 9, 1); }
  });
  /* risco de caneta que se desenha: pontos = [[x, y], ...]; k = 0 a 1 */
  function risco(pontos, k, { cor = "#d3261c", esp = 12 } = {}) {
    if (k <= 0) return; let tot = 0; const d = pontos.map((p, i) => (i ? (tot += Math.hypot(p[0] - pontos[i - 1][0], p[1] - pontos[i - 1][1])) : 0)), ate = tot * lim(k); ctx.save(); ctx.strokeStyle = cor; ctx.lineCap = ctx.lineJoin = "round";
    for (let i = 1; i < pontos.length && d[i - 1] < ate; i++) { const q = lim((ate - d[i - 1]) / (d[i] - d[i - 1] || 1)), [x0, y0] = pontos[i - 1], [x1, y1] = pontos[i]; ctx.lineWidth = esp * (0.72 + 0.4 * sorte(i >> 1) * Math.sin(i * 0.5) ** 2 + 0.2); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(mix(x0, x1, q), mix(y0, y1, q)); ctx.stroke(); } ctx.restore();
  }
  const roda = (x, y, rx, ry, s = 1, voltas = 1.12) => Array.from({ length: 42 }, (_, i) => { const a = -2.2 + (i / 41) * voltas * 6.2832, m = 1 + 0.07 * Math.sin(a * 2 + s) + i * 0.0016; return [x + Math.cos(a) * rx * m, y + Math.sin(a) * ry * m]; });

  /* luz: mancha redonda de cor, pra somar por cima */
  const luzes = new Map(), luz = (cor, r = 256) => { const k = cor + r; if (!luzes.has(k)) luzes.set(k, figura(r * 2, r * 2, (g) => { const d = g.createRadialGradient(r, r, 0, r, r, r); for (let i = 0; i <= 10; i++) d.addColorStop(i / 10, cor + Math.round(255 * (1 - i / 10) ** 2.2).toString(16).padStart(2, "0")); g.fillStyle = d; g.fillRect(0, 0, r * 2, r * 2); })); return luzes.get(k); };
  function poeira(t, n, { cor = "#ffe2b0", semente = 1, area = 1500, alfa = 0.5, vel = 1 } = {}) { const f = luz(cor, 32); for (let i = 0; i < n; i++) { const s = semente * 1000 + i * 7, p = mix(-0.55, 0.9, sorte(s)), x = ((sorte(s + 1) * 2 - 1) * area + t * vel * (sorte(s + 2) - 0.4) * 60), y = ((sorte(s + 3) * 2 - 1) * area - t * vel * (12 + 26 * sorte(s + 4))), r = 5 + 13 * sorte(s + 5) + (p < -0.3 ? 16 : 0); em(p, () => poe(f, x, y, { w: r * 2, alfa: alfa * (0.35 + 0.65 * sorte(s + 6)) * (0.75 + 0.25 * Math.sin(t * 2 + i)), modo: "screen" })); } }
  const fundo = (cor) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = cor; ctx.fillRect(0, 0, W, H); ctx.restore(); };
  const clarao = (t, t0, cor = "#d3261c", dur = 0.16, forca = 1) => { if (t < t0 || t > t0 + dur) return; ctx.save(); ctx.globalAlpha = forca * (1 - (t - t0) / dur) ** 1.4; ctx.fillStyle = cor; ctx.fillRect(0, 0, W, H); ctx.restore(); };

  /* acabamento: foco da câmera, brilho que vaza, vinheta, grão. A miniatura é coberta antes de receber o desfoque: a beirada desfocada é transparente e deixava ver o quadro anterior */
  const mini = nova(W / 4, H / 4), mg = mini.getContext("2d"), GRAOS = Array.from({ length: 5 }, (_, k) => figura(540, 960, (g) => { const d = g.createImageData(540, 960); let s = 9 + k * 77; for (let i = 0; i < d.data.length; i += 4) { s = (s * 16807) % 2147483647; const v = 128 + ((s % 256) - 128) * 0.62; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }));
  const VINHETA = figura(W / 4, H / 4, (g, w, h) => { const d = g.createRadialGradient(w / 2, h * 0.47, h * 0.24, w / 2, h * 0.47, h * 0.62); d.addColorStop(0, "rgba(0,0,0,0)"); d.addColorStop(1, "rgba(0,0,0,.86)"); g.fillStyle = d; g.fillRect(0, 0, w, h); });
  function acabamento(t, { grao = 0.16, vinheta = 0.8, brilho = 0.3 } = {}) {
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingQuality = "high";
    if (C.foco > 0.6) { mg.drawImage(tela, 0, 0, W / 4, H / 4); mg.filter = `blur(${C.foco / 4}px)`; mg.drawImage(tela, 0, 0, W / 4, H / 4); mg.filter = "none"; ctx.globalAlpha = lim(C.foco / 5); ctx.drawImage(mini, 0, 0, W, H); ctx.globalAlpha = 1; }
    if (brilho) { mg.fillStyle = "#000"; mg.fillRect(0, 0, W / 4, H / 4); mg.filter = "brightness(.82) contrast(1.9) blur(9px)"; mg.drawImage(tela, 0, 0, W / 4, H / 4); mg.filter = "none"; ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = brilho; ctx.drawImage(mini, 0, 0, W, H); }
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = vinheta; ctx.drawImage(VINHETA, 0, 0, W, H);
    const q = Math.floor(t * 15 + 0.001); ctx.globalCompositeOperation = "overlay"; ctx.globalAlpha = grao; ctx.save(); if (q % 2) { ctx.translate(W, 0); ctx.scale(-1, 1); } if (q % 4 > 1) { ctx.translate(0, H); ctx.scale(1, -1); } ctx.drawImage(GRAOS[q % 5], 0, 0, W, H); ctx.restore(); ctx.restore();
  }

  /* o filme: lista de cenas. "passa" diz como a câmera sai desta cena: { x, y, z, rot } em unidades da câmera. A próxima entra no mesmo
     embalo, do lado de lá, desfocada, e assenta em meio segundo. O corte cai no meio do movimento e some */
  const SAI = 0.27, ENTRA = 0.62;
  function filme(cenas, pos) {
    let a = 0; cenas.forEach((c) => { c.t0 = a; c.t1 = a = c.ate; }); window.CORTES = cenas.slice(1).map((c) => c.t0);
    return (t) => {
      const n = cenas.findIndex((c) => t < c.t1), i = n < 0 ? cenas.length - 1 : n, c = cenas[i], ant = cenas[i - 1]?.passa ?? cenas[0].abre, k = 1 - sai(seg(t, c.t0, c.t0 + (c.entra ?? ENTRA))), s = c.passa ? entra(seg(t, c.t1 - SAI, c.t1)) : 0, p = c.passa ?? {}, v = ant ?? {};
      const fora = { x: -(v.x ?? 0) * k + (p.x ?? 0) * s, y: -(v.y ?? 0) * k + (p.y ?? 0) * s, z: (v.z ?? 0) * (v.z > 0 ? -0.45 : -0.6) * k + (p.z ?? 0) * s, rot: -(v.rot ?? 0) * k + (p.rot ?? 0) * s, foco: 26 * k ** 1.6 + 16 * s };
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
      c.cena(t, { u: seg(t, c.t0, c.t1), t0: c.t0, t1: c.t1, cam: (b = {}) => camera({ x: (b.x ?? 0) + fora.x, y: (b.y ?? 0) + fora.y, z: (b.z ?? 0) + fora.z, rot: (b.rot ?? 0) + fora.rot, foco: (b.foco ?? 0) + fora.foco }) }); acabamento(t, c.acab); pos?.(t);
    };
  }
  return { W, H, tela, ctx, IMG, carrega, figura, camera, em, poe, letra, diz, linha, rasgado, risco, roda, luz, poeira, fundo, clarao, acabamento, filme, lim, seg, mix, sai, entra, suave, passo, sorte, dado, balanco };
})();

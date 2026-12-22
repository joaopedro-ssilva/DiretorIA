/* CANETÃO: escrita à mão que aparece da esquerda pra direita, com a linha tremendo a 8 quadros por segundo. É a voz humana no meio da máquina.
     const m = CANETAO.palavra("eu só sei", 84, 420, 220, { cor: "#FF4A0A", r: -6, larg: 900 });    x, y, tamanho; r = giro; larg = largura que tem de ocupar
     m.escreve(t, [1.2, 1.4, 1.6], { dur: 0.26, some: 3 });                                        quando começa cada palavra; some = quando sai
     const r = CANETAO.risco("M 104 1372 C 330 1312 640 1296 964 1286", 24, "#FF4A0A"); r(0.6);   desenha 60% do traço
   Precisa de lib/palco.js. Tudo some sozinho a cada quadro: só aparece o que a cena mandar escrever. */
window.CANETAO = (() => {
  const lim = (v) => Math.max(0, Math.min(1, v)), todas = [], tracos = [];
  function palavra(txt, x, y, tam, { cor = "#FF4A0A", r = -5, larg, peso = 0.034, onde = PALCO.textos } = {}) {
    const e = document.createElement("div"); e.className = "mao"; e.style.cssText = `left:${x}px;top:${y}px;font-size:${tam}px;color:${cor};transform:rotate(${r}deg);-webkit-text-stroke-width:${peso}em;display:none`;
    const ps = txt.split(" ").map((p, i, a) => { const s = document.createElement("span"); s.textContent = p + (i < a.length - 1 ? " " : ""); e.append(s); return s; }); onde.append(e);
    const m = { e, ps, larg, escreve(t, tempos, { dur = 0.26, some = 1e9, op = 1, s = 1, cor: c, topo } = {}) {
      if (t < tempos[0] || t >= some) return; e.style.display = "block"; e.style.opacity = op; e.style.transform = `rotate(${r}deg) scale(${s})`; if (c) e.style.color = c; if (topo != null) e.style.top = topo + "px";
      ps.forEach((p, i) => { const k = lim((t - (tempos[i] ?? tempos.at(-1))) / dur); p.style.clipPath = k >= 1 ? "none" : `polygon(-10% -60%, ${-8 + 122 * k}% -60%, ${-20 + 122 * k}% 170%, -10% 170%)`; p.style.opacity = k > 0 ? 1 : 0; });
    } }; todas.push(m); return m;
  }
  function risco(d, larg = 14, cor = "#FF4A0A") {
    const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); p.setAttribute("pathLength", 1); p.style.strokeWidth = larg; p.style.stroke = cor; PALCO.riscos.append(p); tracos.push(p);
    return (k) => { p.style.visibility = k > 0.004 ? "visible" : "hidden"; p.style.strokeDasharray = `${k} 2`; };
  }
  const limpa = () => { for (const m of todas) m.e.style.display = "none"; for (const p of tracos) p.style.visibility = "hidden"; };
  const ajusta = () => { for (const m of todas) if (m.larg) { m.e.style.display = "block"; m.e.style.fontSize = (parseFloat(m.e.style.fontSize) * m.larg) / m.e.offsetWidth + "px"; m.e.style.display = "none"; } };
  return { palavra, risco, limpa, ajusta };
})();

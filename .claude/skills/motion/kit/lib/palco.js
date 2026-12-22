/* PALCO: monta a tela do vídeo e liga a animação ao render. Também é o tocador: abrindo o index.html com dois cliques, o vídeo toca na hora.
   Na página:   <div id="palco"></div> <script src=".../lib/palco.js"></script> ... e no fim das cenas:
     PALCO.monta({ dur: 18, desenha: (t) => { ... } })      desenha recebe o segundo e pinta aquele quadro inteiro
   PALCO.ctx = onde desenhar (canvas 2D), PALCO.L e PALCO.A = largura e altura. Outro formato: <div id="palco" data-tamanho="1080x1350"> */
window.PALCO = (() => {
  const $ = (s) => document.querySelector(s), palco = $("#palco"), [L, A] = (palco.dataset.tamanho ?? "1080x1920").split("x").map(Number), fps = 30;
  palco.style.width = L + "px"; palco.style.height = A + "px"; const svg = (n) => document.createElementNS("http://www.w3.org/2000/svg", n);
  const tela = document.createElement("canvas"); tela.id = "tela"; tela.width = L; tela.height = A; palco.prepend(tela);
  document.body.insertAdjacentHTML("afterbegin", '<svg width="0" height="0" style="position:absolute"><filter id="treme" x="-10%" y="-30%" width="120%" height="160%"><feTurbulence id="turb" type="fractalNoise" baseFrequency="0.017" numOctaves="2" seed="1"/><feDisplacementMap in="SourceGraphic" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');
  const riscos = svg("svg"); riscos.id = "riscos"; riscos.setAttribute("viewBox", `0 0 ${L} ${A}`); const textos = document.createElement("div"); textos.id = "textos"; textos.className = "cheio"; const gr = document.createElement("canvas"); gr.id = "grao"; gr.width = L; gr.height = A; palco.append(riscos, textos, gr);
  const ctx = tela.getContext("2d"), fundo = (cor) => { ctx.fillStyle = cor; ctx.fillRect(0, 0, L, A); };
  /* t30: o instante arredondado pro quadro. Usar onde o rastro de movimento borraria o desenho da letra */
  const t30 = (t) => Math.floor(t * fps + 1e-6) / fps;

  function granulado(forca) {
    if (!forca) { gr.remove(); return () => {}; } gr.style.opacity = forca; const g = gr.getContext("2d"), w = L >> 1, h = A >> 1; let v = 12345, ultimo = -1;
    const folhas = [0, 1, 2, 3].map(() => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"), d = x.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { v ^= v << 13; v ^= v >>> 17; v ^= v << 5; d.data[i] = d.data[i + 1] = d.data[i + 2] = 128 + ((v & 255) + ((v >>> 8) & 255) - 255) * 0.42; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c; });
    return (f) => { if (f !== ultimo) { ultimo = f; g.drawImage(folhas[f % 4], ((f * 137) % 60) - 60, ((f * 211) % 60) - 60, L + 120, A + 120); } };
  }

  async function monta({ dur, desenha, prepara, grao = 0.08 }) {
    const poeGrao = granulado(grao); window.DUR = dur;
    window.irPara = async (t) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.filter = "none"; $("#turb").setAttribute("seed", 1 + ((Math.floor(t * fps + 1e-6) >> 2) % 6));
      window.CANETAO?.limpa(); window.CENA?.limpa(); await desenha(t); poeGrao(Math.floor(t * fps + 1e-6));
    };
    await Promise.all([...document.fonts].map((f) => f.load())); await document.fonts.ready;
    window.CANETAO?.ajusta(); await prepara?.(); await irPara(0); window.pronto = true; if (!navigator.webdriver) tocador(dur);
  }

  /* ---- tocador: só aparece pra gente, nunca no render ---- */
  function tocador(dur) {
    document.body.insertAdjacentHTML("beforeend", `<style>#barra{position:fixed;left:0;right:0;bottom:0;height:64px;display:flex;gap:16px;align-items:center;padding:0 20px;background:#18181b;color:#fff;font:600 15px system-ui,sans-serif}#barra button{font:inherit;color:#111;background:#fff;border:0;border-radius:8px;padding:10px 18px;cursor:pointer}#barra input{flex:1}#barra output{min-width:112px;text-align:right;font-variant-numeric:tabular-nums}</style><div id="barra"><button>Tocar</button><input type="range" min="0" max="${dur}" step="0.01" value="0" aria-label="Instante do vídeo"><output></output></div>`);
    const bt = $("#barra button"), barra = $("#barra input"), rel = $("#barra output"), som = new Audio("audio/mix.wav"); let t = 0, toca = false, antes = 0, temSom = true, ocupado = false; som.onerror = () => { if (som.src.endsWith("mix.wav")) som.src = "som.mp3"; else temSom = false; };   // os exemplos trazem som.mp3
    const cabe = () => { const e = Math.min(innerWidth / L, (innerHeight - 64) / A); palco.style.transformOrigin = "0 0"; palco.style.transform = `translate(${(innerWidth - L * e) / 2}px,0) scale(${e})`; }; cabe(); addEventListener("resize", cabe);
    const mostra = async () => { barra.value = t; rel.textContent = `${t.toFixed(1).replace(".", ",")} de ${dur.toFixed(1).replace(".", ",")} s`; if (!ocupado) { ocupado = true; try { await irPara(Math.min(Math.max(t, 0), dur - 0.01)); } finally { ocupado = false; } } };
    const para = () => { toca = false; som.pause(); bt.textContent = "Tocar"; }, anda = (agora) => { if (!toca) return; t = temSom && som.currentTime > 0 ? som.currentTime : t + Math.max(0, agora - antes) / 1000; antes = agora;   /* o 1º quadro pode vir com hora anterior ao clique */ if (t >= dur) { t = 0; para(); } mostra(); requestAnimationFrame(anda); };
    const troca = () => { if (toca) return para(); toca = true; bt.textContent = "Pausar"; antes = performance.now(); if (temSom) { som.currentTime = t; som.play().catch(() => { temSom = false; }); } requestAnimationFrame(anda); };
    bt.onclick = troca; barra.oninput = () => { para(); t = +barra.value; mostra(); }; addEventListener("keydown", (e) => { if (e.code === "Space") { e.preventDefault(); troca(); } }); mostra();
  }
  return { ctx, L, A, fundo, t30, monta, textos, riscos };
})();

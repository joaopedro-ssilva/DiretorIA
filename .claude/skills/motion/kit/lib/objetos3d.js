/* OBJETOS 3D: opcional. Celular, dado, moeda, bola, papel que dobra, arame que entorta e palavra em volume, com luz de estúdio, prontos pra um virar o outro.
   Antes de usar: perguntar se a pessoa quer mesmo e dizer o tempo de gravação (referencia/cena-3d.md). A mesma ideia quase sempre funciona com luz.js, sem 3D.
   Na página, depois de palco.js e cena.js:   three.js   contornos.js (só se for usar palavra)   objetos3d.js       Uso completo: exemplos/objetos-3d/
   Medida: 1 unidade = 100 pontos da tela no plano z = 0. P3D.px(x, y) leva da tela pro 3D; P3D.tela(objeto) volta, pra um desenho 2D seguir a peça.
   Todo objeto nasce escondido: ligue com .visible = true no quadro em que ele aparece. No fim de desenha(t), chame P3D.desenha().
   Se alguma peça tem letra desenhada, passe prepara: P3D.pronto no PALCO.monta: ele pinta de novo depois que as fontes carregam. */
window.P3D = (() => {
  const { lim, mix } = CENA, { L, A } = PALCO, PI = Math.PI, TAU = PI * 2, V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
  const gl = document.createElement("canvas"); gl.id = "gl"; gl.width = L; gl.height = A; document.querySelector("#riscos").before(gl);   // em cima do canvas 2D, embaixo do texto
  let R; try { R = new THREE.WebGLRenderer({ canvas: gl, alpha: true, antialias: true, preserveDrawingBuffer: true }); } catch { const m = "Este navegador está com o 3D desligado. Ligue a aceleração gráfica nas configurações dele, ou abra em outro navegador."; document.body.insertAdjacentHTML("afterbegin", `<p style="position:fixed;z-index:99;inset:0 0 auto 0;margin:0;padding:18px;background:#fff;color:#111;font:18px sans-serif">${m}</p>`); throw new Error(m); } R.setPixelRatio(1); R.setSize(L, A, false); R.toneMapping = THREE.ACESFilmicToneMapping;
  const cena = new THREE.Scene(), folhaDe = (l, a = l) => { const c = document.createElement("canvas"); c.width = l; c.height = a; return [c, c.getContext("2d")]; }, textura = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

  /* ESTÚDIO: metal não tem cor própria, ele mostra o que está em volta. Aqui são placas de luz num quarto escuro: são elas que correm pela peça quando ela gira */
  const quarto = (cor, placas) => { const s = new THREE.Scene(); s.background = new THREE.Color(cor); for (const [x, y, z, l, a, f] of placas) { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, a), new THREE.MeshBasicMaterial({ color: new THREE.Color(f, f, f), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); } return new THREE.PMREMGenerator(R).fromScene(s, 0.006, 0.1, 100, { size: 512 }).texture; };
  cena.environment = quarto(0x0a0a0a, [[0, 6, 0, 9, 1.2, 9], [-6, 1.5, 3, 1.1, 7, 7], [6, 0, 2, 0.7, 8, 8], [0, -5, 4, 8, 0.8, 1.2], [2.5, 3, 7, 2.6, 1, 6], [-3, -1, 7, 0.35, 6, 5], [0.6, 5, 9, 5, 2.4, 2.6], [-5, 4, 8, 2.2, 3.4, 1.5], [1, -3.4, 9, 7, 1.1, 0.7], [7, 1.5, -2.4, 1.3, 7, 6], [7, -1, -5, 0.5, 9, 4], [-7, 0, -3, 1, 8, 4], [0, 4, -7.4, 11, 1.4, 5]]);
  const luz = new THREE.DirectionalLight(0xffffff, 1.6); luz.position.set(-6.9, 7.5, 8.1); const contra = new THREE.DirectionalLight(0xffffff, 1); contra.position.set(7, 3, -4); cena.add(luz, contra);

  /* CÂMERA: olha pro ponto (x, y, z) de longe, subindo rx e rodando ry (radianos). Sem nada = de frente, na medida da tela */
  const FOV = 22, LONGE = A / 200 / Math.tan((FOV / 2) * PI / 180), cam = new THREE.PerspectiveCamera(FOV, L / A, 1, 200);
  const camera = (x = 0, y = 0, z = 0, d = LONGE, rx = 0, ry = 0, rz = 0) => { cam.position.set(x + d * Math.sin(ry) * Math.cos(rx), y + d * Math.sin(rx), z + d * Math.cos(ry) * Math.cos(rx)); cam.up.set(0, 1, 0); cam.lookAt(x, y, z); cam.rotateZ(rz); cam.updateMatrixWorld(); }; camera();
  const px = (x, y, z = 0) => V((x - L / 2) / 100, (A / 2 - y) / 100, z), tela = (o, v = V(0, 0)) => { o.updateWorldMatrix(true, false); const p = o.localToWorld(v.clone()).project(cam); return [L / 2 + (L / 2) * p.x, A / 2 - (A / 2) * p.y]; };

  /* MATERIAIS */
  const metal = (cor = 0x8d8d90, rugoso = 0.18, f = 1.25) => new THREE.MeshPhysicalMaterial({ color: cor, roughness: rugoso, metalness: 1, envMapIntensity: f, clearcoat: 0.5, clearcoatRoughness: 0.08 });
  const plastico = (cor = 0x111113, rugoso = 0.3, f = 0.8) => new THREE.MeshPhysicalMaterial({ color: cor, roughness: rugoso, metalness: 0, clearcoat: 0.8, clearcoatRoughness: 0.12, envMapIntensity: f });
  const chapado = (cor = 0xffffff, o = {}) => new THREE.MeshBasicMaterial({ color: cor, toneMapped: false, ...o });   // cor exata, sem luz: tela, papel, desenho

  /* FORMAS */
  const grupo = (pai = cena) => { const g = new THREE.Group(); g.visible = pai !== cena; pai.add(g); return g; }, malha = (g, m, pai) => { const o = new THREE.Mesh(g, m); pai.add(o); return o; };
  /* contorno arredondado ponto a ponto, sem repetir vértice: repetido, o chanfro abre uma lasca clara no canto */
  const arredonda = (l, a, r, n = 20) => { const p = []; for (const [sx, sy, a0] of [[1, -1, -PI / 2], [1, 1, 0], [-1, 1, PI / 2], [-1, -1, PI]]) for (let i = 0; i <= n; i++) { const g = a0 + (i / n) * PI / 2; p.push(new THREE.Vector2(sx * (l / 2 - r) + r * Math.cos(g), sy * (a / 2 - r) + r * Math.sin(g))); } return new THREE.Shape(p.filter((q, i) => q.distanceTo(p[(i + 1) % p.length]) > 1e-6)); };
  /* a peça extrudada vem facetada, e a luz vira tracejado na borda. Isto junta as faces vizinhas que não formam quina */
  function macia(g, quina = 0.72) {
    const p = g.attributes.position, n = g.attributes.normal, casa = new Map(), lado = g.groups[1], a = V(0, 0), b = V(0, 0), c = V(0, 0), face = [];
    for (let i = lado.start; i < lado.start + lado.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); const f = b.clone().cross(c); for (let k = i; k < i + 3; k++) { face[k] = f; const h = [p.getX(k), p.getY(k), p.getZ(k)].map((v) => Math.round(v * 2e3)).join(); casa.has(h) ? casa.get(h).push(k) : casa.set(h, [k]); } }
    for (const v of casa.values()) for (const k of v) { const u = face[k].clone().normalize(), s = V(0, 0); for (const j of v) if (face[j].clone().normalize().dot(u) > quina) s.add(face[j]); s.normalize(); n.setXYZ(k, s.x, s.y, s.z); } return g;
  }
  const grossa = (forma, prof, chanfro = 0.06, passos = 5) => { const g = macia(new THREE.ExtrudeGeometry(forma, { depth: Math.max(0.01, prof - 2 * chanfro), bevelEnabled: true, bevelSize: chanfro, bevelThickness: chanfro, bevelSegments: passos, curveSegments: 20 })); g.translate(0, 0, -prof / 2 + chanfro); return g; };
  /* TORNO: gira um perfil [raio, altura] em volta do eixo e deixa a peça de frente. Serve pra moeda, aro, copo, tampa. O perfil sobe por fora */
  const torno = (perfil, n = 128) => { let s = 0; perfil.forEach(([r, y], i) => { const [q, v] = perfil[(i + 1) % perfil.length]; s += r * v - q * y; }); return new THREE.LatheGeometry((s < 0 ? [...perfil].reverse() : perfil).map(([r, y]) => new THREE.Vector2(r, y)), n).rotateX(PI / 2); };
  /* DESENHO num canvas que vira a face da peça. pinta((ctx, l, a) => ...) redesenha: use quando o que está na face muda */
  const faces = [], face = (l, a, geo, pai, o = {}) => { const [c, x] = folhaDe(l, a), t = textura(c), m = malha(geo, chapado(0xffffff, { map: t, ...o }), pai); faces.push(m); m.pinta = (f) => { m.desenho = f; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, l, a); f(x, l, a); t.needsUpdate = true; return m; }; return m; };
  const uvDe = (g, l, a) => { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / l + 0.5, p.getY(i) / a + 0.5); return g; };

  /* ---------- as peças ---------- */
  /* PLACA: cartão, caixa, painel. face = desenho opcional na frente (devolvido em .frente) */
  function placa(l, a, { r = 0.3, prof = 0.2, mat = plastico(), desenho = null, res = 200 } = {}) { const g = grupo(); g.corpo = malha(grossa(arredonda(l - 0.12, a - 0.12, Math.max(0.02, r - 0.06)), prof), mat, g); if (desenho) { g.frente = face(Math.round(l * res), Math.round(a * res), uvDe(new THREE.ShapeGeometry(arredonda(l - 0.1, a - 0.1, Math.max(0.02, r - 0.05)), 20), l, a), g, { transparent: true }); g.frente.position.z = prof / 2 + 0.004; g.frente.pinta(desenho); } return g; }
  /* CELULAR: a tela é um canvas de 1080 x 2308. fone.frente.pinta((ctx, l, a) => ...) */
  function celular(desenho, { corpo = metal(0x77777a, 0.24, 1.15) } = {}) {
    const g = grupo(), l = 4.22, a = 9.02; malha(grossa(arredonda(l + 0.2, a + 0.2, 0.72), 0.5, 0.09, 6), corpo, g).position.z = -0.27; malha(new THREE.ShapeGeometry(arredonda(l + 0.24, a + 0.24, 0.74), 28), plastico(0x050505, 0.1, 0.55), g).position.z = -0.012;
    for (const [s, y, h] of [[-1, 2.6, 0.42], [-1, 1.7, 0.72], [-1, 0.75, 0.72], [1, 1.5, 1.15]]) malha(new THREE.BoxGeometry(0.09, h, 0.16), corpo, g).position.set(s * (l / 2 + 0.21), y, -0.27);
    g.frente = face(1080, 2308, uvDe(new THREE.ShapeGeometry(arredonda(l, a, 0.62), 28), l, a), g); if (desenho) g.frente.pinta(desenho); const costas = malha(new THREE.ShapeGeometry(arredonda(l + 0.16, a + 0.16, 0.7), 28), metal(0x5c5c60, 0.42, 0.8), g); costas.rotation.y = PI; costas.position.z = -0.525;
    malha(new THREE.ShapeGeometry(arredonda(1.24, 0.35, 0.17), 20), chapado(0x000000), g).position.set(0, a / 2 - 0.36, 0.012); return g;
  }
  /* DADO: cantos redondos. dado.rotation nas FACES[n] deixa o número n de frente */
  const FACES = { 1: [0, 0], 2: [0, -PI / 2], 3: [PI / 2, 0], 4: [-PI / 2, 0], 5: [0, PI / 2], 6: [0, PI] };
  function dado(lado = 3.6, { mat = plastico(0x0d0d0f, 0.22, 1), pinta = 0xf6f4f1 } = {}) {
    const d = grupo(), m = lado / 2, r = lado * 0.115, g = new THREE.BoxGeometry(lado, lado, lado, 28, 28, 28), p = g.attributes.position, n = g.attributes.normal, v = V(0, 0), c = V(0, 0); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); c.copy(v).clampScalar(-m + r, m - r); v.sub(c).normalize(); n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(c); p.setXYZ(i, v.x, v.y, v.z); } d.corpo = malha(g, mat, d);
    const a = lado * 0.25, onde = { 1: [[0, 0]], 2: [[-a, a], [a, -a]], 3: [[-a, a], [0, 0], [a, -a]], 4: [[-a, a], [a, a], [-a, -a], [a, -a]], 5: [[-a, a], [a, a], [-a, -a], [a, -a], [0, 0]], 6: [[-a, a], [a, a], [-a, 0], [a, 0], [-a, -a], [a, -a]] }, bolinha = new THREE.CircleGeometry(lado * 0.098, 48), cor = chapado(pinta);
    for (const f in onde) { const q = new THREE.Group(); q.rotation.set(-FACES[f][0], -FACES[f][1], 0); d.add(q); for (const [x, y] of onde[f]) malha(bolinha, cor, q).position.set(x, y, m + 0.005); } return d;
  }
  /* MOEDA: aro de metal com um desenho na frente e outro atrás. Também é medalha, botão, prato, relógio, tampa */
  function moeda(raio = 2, frente = null, verso = frente, { mat = metal(0xcfcfd3, 0.36), prof = 0.3 } = {}) { const g = grupo(), h = prof / 2, r = raio, geo = torno([[0, -h * 0.7], [r * 0.9, -h * 0.7], [r * 0.915, -h], [r * 0.985, -h], [r, -h * 0.75], [r, h * 0.75], [r * 0.985, h], [r * 0.915, h], [r * 0.9, h * 0.7], [0, h * 0.7]]), p = geo.attributes.position, n = geo.attributes.normal; for (let i = 0; i < p.count; i++) if (Math.abs(Math.abs(p.getZ(i)) - h * 0.7) < 1e-4) { const v = V(0.55 * p.getX(i) / r, 0.55 * p.getY(i) / r, Math.sign(p.getZ(i))).normalize(); n.setXYZ(i, v.x, v.y, v.z); }   // face abaulada pra luz: reta, ela apaga quando fica de frente
    g.corpo = malha(geo, mat, g); g.lados = [[frente, 0], [verso, PI]].map(([f, y]) => { if (!f) return null; const m = face(1024, 1024, new THREE.CircleGeometry(r * 0.9, 96), g, { transparent: true }); m.rotation.y = y; m.position.z = (y ? -1 : 1) * (h * 0.7 + 0.004); return m.pinta(f); }); return g; }
  const bola = (r = 1, mat = plastico(0xff4a2e, 0.18, 1)) => { const g = grupo(); g.corpo = malha(new THREE.SphereGeometry(r, 96, 64), mat, g); return g; };
  /* PAPEL que dobra: papel.curva((x, y) => z) dá a forma, e o lado que foge da luz escurece sozinho */
  function papel(l, a, desenho, { nx = 24, ny = 32, res = 200 } = {}) {
    const g = grupo(), geo = new THREE.PlaneGeometry(l, a, nx, ny), n = geo.attributes.position.count; geo.setAttribute("color", new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.frente = face(Math.round(l * res), Math.round(a * res), geo, g, { vertexColors: true, side: 2 }); g.frente.pinta(desenho);
    g.curva = (f, sombra = 0.55) => { const p = geo.attributes.position, q = geo.attributes.color, e = 0.02; for (let i = 0; i < n; i++) { const x = p.getX(i), y = p.getY(i), z = f(x, y), dx = (f(x + e, y) - z) / e, dy = (f(x, y + e) - z) / e, s = Math.max(0.35, Math.min(1.12, 1 - sombra * (0.6 * dy - 0.7 * dx))); p.setZ(i, z); q.setXYZ(i, s, s, s); } p.needsUpdate = q.needsUpdate = true; }; return g;
  }
  /* ARAME que entorta de verdade. A forma é uma lista de trechos [comprimento, ângulo no começo, ângulo no fim] (graus: 0 vai pra direita, 90 sobe).
     arame.poe(formaA, formaB, k) mistura os ângulos, e não os pontos: por isso parece metal dobrando. O comprimento total das duas pode ser diferente */
  function arame({ mat = metal(0xc9c9cd, 0.16), raio = 0.2, n = 240, m = 20 } = {}) {
    const nv = (n + 1) * (m + 1), P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), I = [], geo = new THREE.BufferGeometry(), g = grupo(), pt = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
    geo.setAttribute("position", new THREE.BufferAttribute(P, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(N, 3)); geo.setIndex(I); malha(geo, mat, g).frustumCulled = false; const pontas = [0, 1].map(() => malha(new THREE.SphereGeometry(raio, 32, 24), mat, g)), soma = (f) => f.reduce((q, p) => q + p[0], 0), ang = (f, s) => { let u = s * soma(f); for (const [c, a, b] of f) { if (u <= c) return a + (b - a) * (c ? u / c : 0); u -= c; } return f.at(-1)[2]; };
    g.poe = (FA, FB = FA, k = 0) => {
      const ds = mix(soma(FA), soma(FB), k) / n; let x = 0, y = 0; for (let i = 0; i <= n; i++) { const a = mix(ang(FA, i / n), ang(FB, i / n), k) * PI / 180; if (i) { const am = (a + pt[i - 1].a) / 2; x += Math.cos(am) * ds; y += Math.sin(am) * ds; } pt[i] = { x, y, a }; }
      const xs = pt.map((p) => p.x), ys = pt.map((p) => p.y), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2; let q = 0; for (const p of pt) { p.x -= cx; p.y -= cy; for (let j = 0; j <= m; j++) { const t = (j / m) * TAU, c = Math.cos(t), s = Math.sin(t), nx = -Math.sin(p.a), ny = Math.cos(p.a); P[q] = p.x + nx * c * raio; P[q + 1] = p.y + ny * c * raio; P[q + 2] = s * raio; N[q] = nx * c; N[q + 1] = ny * c; N[q + 2] = s; q += 3; } }
      pontas[0].position.set(pt[0].x, pt[0].y, 0); pontas[1].position.set(pt[n].x, pt[n].y, 0); geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true; return g;
    };
    g.em = (s) => { const u = lim(s) * n, i = Math.min(n - 1, Math.floor(u)), f = u - i, a = pt[i], b = pt[i + 1]; return { x: mix(a.x, b.x, f), y: mix(a.y, b.y, f), a: mix(a.a, b.a, f) }; }; return g;
  }
  /* PALAVRA em volume (precisa de contornos.js). alt = altura da letra em unidades; .letras traz uma peça por letra, pra entrarem uma a uma. Uma palavra curta por vez: cada letra pesa */
  function palavra(txt, { alt = 2.6, prof = 0.6, frente = metal(0xd5d5d8, 0.2), lado = metal(0x77777b, 0.28), junta = -0.03 } = {}) {
    const g = grupo(), esc = alt / 0.7, forma = (d) => { const s = new THREE.ShapePath(); for (const [, op, nums] of d.matchAll(/([MLQC])([^MLQC]*)/g)) { const v = nums.trim().split(" ").map((n) => n * esc); ({ M: "moveTo", L: "lineTo", Q: "quadraticCurveTo", C: "bezierCurveTo" }[op] && s[{ M: "moveTo", L: "lineTo", Q: "quadraticCurveTo", C: "bezierCurveTo" }[op]](...v)); } return s.toShapes(false); }; let x = 0; g.letras = [];
    for (const c of txt) { const q = CONTORNOS[c]; if (!q) continue; const [anda, d] = q; if (d) { const geo = macia(new THREE.ExtrudeGeometry(forma(d), { depth: prof, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.04, bevelSegments: 4, curveSegments: 14 })); geo.translate((-anda * esc) / 2, (-0.7 * esc) / 2, -prof / 2); abaula(geo); const m = malha(geo, [frente, lado], g); m.position.x = x + (anda * esc) / 2; g.letras.push(m); } x += (anda + junta) * esc; }
    g.largura = x - junta * esc; for (const m of g.letras) m.position.x -= g.largura / 2; return g;
  }
  /* face reta reflete um ponto só e sai preta: curva a direção da luz (não a forma), pra o reflexo correr pela letra */
  const abaula = (geo, k = 0.5) => { geo.computeBoundingBox(); const c = geo.boundingBox.getCenter(V(0, 0)), p = geo.attributes.position, n = geo.attributes.normal, f = geo.groups[0]; for (let i = f.start; i < f.start + f.count; i++) { const v = V(k * (p.getX(i) - c.x), k * (p.getY(i) - c.y), Math.sign(n.getZ(i))).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return geo; };
  return { cena, cam, camera, luz, contra, px, tela, LONGE, metal, plastico, chapado, grupo, malha, arredonda, grossa, torno, face, placa, celular, dado, FACES, moeda, bola, papel, arame, palavra, pronto: () => { for (const m of faces) if (m.desenho) m.pinta(m.desenho); }, desenha: () => R.render(cena, cam) };
})();

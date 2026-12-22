// Sintetizador do kit: cria música e efeitos em código, sem usar áudio de ninguém. O que sai daqui é seu.
// Vozes: bumbo, palma, chimbal, baixo, dedilhado, colchao, sino, blip, tecla, vento, zumbido, erro, impacto.
//
//   import { criarSom } from "../../.claude/skills/motion/kit/som.mjs";
//   const s = criarSom(20);                          // duração em segundos
//   s.poe(s.bateria, s.bumbo(), 0.5, 0.8);           // onde, voz, segundo, volume, lado (-1 a 1)
//   s.salvar("audio/musica.wav", { bumbos: [0.5, 1] });   // nos bumbos o resto da música abre espaço
// Músicas prontas: exemplos/*/musica.mjs
import fs from "node:fs";
import path from "node:path";

export function criarSom(DUR, SR = 48000) {
const N = Math.round(SR * DUR), TAU = Math.PI * 2;let semente = 20261111;
const rnd = () => { semente |= 0; semente = (semente + 0x6d2b79f5) | 0; let t = Math.imul(semente ^ (semente >>> 15), 1 | semente); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const novo = (seg) => new Float32Array(Math.ceil(seg * SR));
const ruido = (seg) => { const b = novo(seg); for (let i = 0; i < b.length; i++) b[i] = rnd() * 2 - 1; return b; };
const barra = () => ({ L: new Float32Array(N), R: new Float32Array(N) });

function coef(tipo, fc, Q) {
  const w = (TAU * Math.min(fc, SR * 0.45)) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * Q);
  let b0, b1, b2;
  if (tipo === "lp") { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; }
  else if (tipo === "hp") { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
  else { b0 = al; b1 = 0; b2 = -al; }
  const a0 = 1 + al;
  return [b0 / a0, b1 / a0, b2 / a0, (-2 * c) / a0, (1 - al) / a0];
}
function filtro(x, tipo, fc, Q = 0.707) {
  const y = new Float32Array(x.length), fn = typeof fc === "function" ? fc : null;
  let k = fn ? null : coef(tipo, fc, Q), x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    if (fn && i % 16 === 0) k = coef(tipo, fn(i / SR), Q);
    const v = k[0] * x[i] + k[1] * x1 + k[2] * x2 - k[3] * y1 - k[4] * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v;
  }
  return y;
}
function poe(dst, src, t0, g = 1, pan = 0) {
  const i0 = Math.round(t0 * SR), gl = g * Math.cos((pan + 1) * Math.PI / 4), gr = g * Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < src.length; i++) {
    const j = i0 + i;
    if (j < 0 || j >= N) continue;
    dst.L[j] += src[i] * gl; dst.R[j] += src[i] * gr;
  }
}
function poeMono(dst, src, t0, g = 1) {
  const i0 = Math.round(t0 * SR);
  for (let i = 0; i < src.length; i++) { const j = i0 + i; if (j >= 0 && j < N) dst[j] += src[i] * g; }
}
const pontas = (b, a = 0.003, r = 0.01) => {
  const na = Math.round(a * SR), nr = Math.round(r * SR);
  for (let i = 0; i < na && i < b.length; i++) b[i] *= i / na;
  for (let i = 0; i < nr && i < b.length; i++) b[b.length - 1 - i] *= i / nr;
  return b;
};

/* ----------------------------------------------------------- vozes */
function bumbo() {
  const b = novo(0.5); let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR, f = 46 + 125 * Math.exp(-t / 0.028);
    ph += (TAU * f) / SR;
    b[i] = Math.tanh(1.9 * Math.sin(ph) * Math.exp(-t / 0.125));
    if (t < 0.004) b[i] += (rnd() * 2 - 1) * 0.3 * (1 - t / 0.004);
  }
  return pontas(b, 0.0005, 0.03);
}
function impacto(peso = 1) {
  const dur = 1.3, b = novo(dur); let ph = 0;
  const grave = filtro(ruido(dur), "lp", 380), estalo = filtro(ruido(dur), "hp", 2600);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR, f = 36 + 105 * Math.exp(-t / 0.055);
    ph += (TAU * f) / SR;
    b[i] = Math.tanh(1.7 * Math.sin(ph) * Math.exp(-t / (0.3 * peso))) + grave[i] * 0.9 * Math.exp(-t / 0.16) + estalo[i] * 0.3 * Math.exp(-t / 0.02);
  }
  return pontas(b, 0.0005, 0.1);
}
function palma() {
  const dur = 0.4, n = filtro(ruido(dur), "bp", 1700, 1.1), b = novo(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR; let e = 0;
    for (const d of [0, 0.011, 0.023]) if (t >= d) e += Math.exp(-(t - d) / 0.007);
    if (t >= 0.023) e += 0.55 * Math.exp(-(t - 0.023) / 0.1);
    b[i] = n[i] * e * 1.6;
  }
  return pontas(b, 0.0005, 0.05);
}
function chimbal(aberto = false) {
  const dur = aberto ? 0.3 : 0.07, n = filtro(ruido(dur), "hp", 8200), b = novo(dur);
  for (let i = 0; i < b.length; i++) b[i] = n[i] * Math.exp(-(i / SR) / (aberto ? 0.085 : 0.018));
  return pontas(b, 0.0005, 0.01);
}
function baixo(f, dur) {
  const b = novo(dur); let ph = 0;
  for (let i = 0; i < b.length; i++) {
    ph += f / SR;
    const p = ph % 1, t = i / SR;
    b[i] = (2 * p - 1) * 0.7 + Math.sin(TAU * ph) * 0.9 + Math.sin(TAU * ph * 2) * 0.35 * Math.exp(-t / 0.25);
  }
  const y = filtro(b, "lp", 520, 0.8);
  for (let i = 0; i < y.length; i++) y[i] = Math.tanh(1.4 * y[i]);
  return pontas(y, 0.006, 0.05);
}
function dedilhado(f, dur = 0.7, brilho = 1) {
  const b = novo(dur); let a = 0, c = 0;
  for (let i = 0; i < b.length; i++) {
    a += (f * 1.0035) / SR; c += (f * 0.9965) / SR;
    b[i] = ((2 * (a % 1) - 1) + (2 * (c % 1) - 1)) * 0.5 * Math.exp(-(i / SR) / 0.2);
  }
  return pontas(filtro(b, "lp", (t) => 520 + 3600 * brilho * Math.exp(-t / 0.085), 1.3), 0.002, 0.05);
}
function colchao(freqs, dur, ataque = 0.6, solta = 0.9) {
  const b = novo(dur);
  for (const f of freqs) {
    const d = 1 + (rnd() - 0.5) * 0.006, fase = rnd() * TAU;
    for (let i = 0; i < b.length; i++) {
      const t = i / SR;
      b[i] += (Math.sin(TAU * f * t + fase) + 0.5 * Math.sin(TAU * f * d * 2 * t) + 0.6 * Math.sin(TAU * f * d * t + 1)) / freqs.length;
    }
  }
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] *= Math.min(1, t / ataque) * Math.min(1, (dur - t) / solta);
  }
  return filtro(b, "lp", 1500);
}
function sino(f, dur = 1.1) {
  const b = novo(dur), par = [[1, 1, 0.45], [2.76, 0.45, 0.25], [5.4, 0.22, 0.12], [8.93, 0.1, 0.06]];
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    for (const [m, g, d] of par) b[i] += Math.sin(TAU * f * m * t) * g * Math.exp(-t / d);
  }
  return pontas(b, 0.001, 0.05);
}
function blip(f0, f1, dur = 0.1) {
  const b = novo(dur); let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (TAU * (f0 * Math.pow(f1 / f0, t / dur))) / SR;
    b[i] = Math.sin(ph) * Math.exp(-t / (dur * 0.35));
  }
  return pontas(b, 0.001, 0.01);
}
function tecla(forca = 1) {
  const dur = 0.05, n = filtro(ruido(dur), "bp", 3200 + rnd() * 1400, 2.2), b = novo(dur), f = 170 + rnd() * 60;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = (n[i] * 2.4 * Math.exp(-t / 0.0045) + Math.sin(TAU * f * t) * 0.5 * Math.exp(-t / 0.009)) * forca;
  }
  return pontas(b, 0.0003, 0.005);
}
/* vento: ruído numa faixa que sobe ou desce. forma: "arco" (passagem) ou "sobe" (crescendo que corta) */
function vento(dur, f0, f1, forma = "arco") {
  const n = filtro(ruido(dur), "bp", (t) => f0 * Math.pow(f1 / f0, t / dur), 1.3);
  for (let i = 0; i < n.length; i++) {
    const x = i / n.length;
    n[i] *= (forma === "arco" ? Math.pow(Math.sin(Math.PI * x), 2) : Math.pow(x, 2.2) * Math.min(1, (1 - x) / 0.02)) * 3;
  }
  return n;
}
/* reator de lâmpada: zumbido de rede com estalos, tocado só enquanto a luz está acesa no pisca */
function zumbido(dur) {
  const b = novo(dur);
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    b[i] = ((t * 120) % 1) * 2 - 1 + 0.5 * Math.sin(TAU * 60 * t);
  }
  return pontas(filtro(b, "bp", 1300, 0.7), 0.001, 0.004);
}
function erro(f = 150) {
  const dur = 0.16, b = novo(dur); let ph = 0;
  for (let i = 0; i < b.length; i++) {
    const t = i / SR;
    ph += (f * (1 - 0.35 * (t / dur))) / SR;
    b[i] = ((ph % 1) < 0.5 ? 1 : -1) * Math.exp(-t / 0.06);
  }
  return pontas(filtro(b, "lp", 1100), 0.001, 0.02);
}

function sala(envio) {
  const saida = barra(), combs = [1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617], passa = [556, 441, 341, 225];
  for (const [canal, desvio] of [["L", 0], ["R", 23]]) {
    const y = new Float32Array(N);
    for (const c of combs) {
      const d = Math.round(((c + desvio) * SR) / 44100), buf = new Float32Array(d); let p = 0, lp = 0;
      for (let i = 0; i < N; i++) {
        const o = buf[p];
        lp = o * 0.75 + lp * 0.25;
        buf[p] = envio[i] + lp * 0.83;
        p = (p + 1) % d;
        y[i] += o;
      }
    }
    let x = y;
    for (const a of passa) {
      const d = Math.round(((a + desvio) * SR) / 44100), buf = new Float32Array(d), z = new Float32Array(N); let p = 0;
      for (let i = 0; i < N; i++) {
        const b = buf[p], v = -x[i] + b;
        buf[p] = x[i] + b * 0.5;
        p = (p + 1) % d;
        z[i] = v;
      }
      x = z;
    }
    saida[canal] = x;
  }
  return saida;
}
function eco(envio) {
  const saida = barra(), d = Math.round(0.375 * SR), f = filtro(envio, "lp", 2800);
  for (let i = 0; i < N; i++) {
    saida.L[i] = (i >= d ? f[i - d] + saida.R[i - d] * 0.42 : 0);
    saida.R[i] = (i >= d ? saida.L[i - d] * 0.6 : 0);
  }
  return saida;
}
function wav(arquivo, [l, r]) {
  const dados = Buffer.alloc(N * 4), cab = Buffer.alloc(44);
  for (let i = 0; i < N; i++) {
    dados.writeInt16LE(Math.round(Math.max(-1, Math.min(1, l[i])) * 32767), i * 4);
    dados.writeInt16LE(Math.round(Math.max(-1, Math.min(1, r[i])) * 32767), i * 4 + 2);
  }
  cab.write("RIFF", 0); cab.writeUInt32LE(36 + dados.length, 4); cab.write("WAVEfmt ", 8); cab.writeUInt32LE(16, 16);
  cab.writeUInt16LE(1, 20); cab.writeUInt16LE(2, 22); cab.writeUInt32LE(SR, 24); cab.writeUInt32LE(SR * 4, 28);
  cab.writeUInt16LE(4, 32); cab.writeUInt16LE(16, 34); cab.write("data", 36); cab.writeUInt32LE(dados.length, 40);
  fs.writeFileSync(arquivo, Buffer.concat([cab, dados]));
}
const bateria = barra(), musica = barra(), fx = barra();
const ecoEnvio = new Float32Array(N), salaEnvio = new Float32Array(N), salaFx = new Float32Array(N);

/* mesa: bumbos é a lista de tempos em que a música abre espaço (bombeio) */
function mesa({ comMusica = true, bumbos = [] } = {}) {
  const bombeio = new Float32Array(N).fill(1);
  for (const t of bumbos) {
    const i0 = Math.round(t * SR);
    for (let i = 0; i < 0.3 * SR && i0 + i < N; i++) bombeio[i0 + i] = Math.min(bombeio[i0 + i], 1 - 0.6 * Math.exp(-(i / SR) / 0.11));
  }
  const salaM = sala(salaEnvio), ecoM = eco(ecoEnvio), salaF = sala(salaFx);
  const L = new Float32Array(N), R = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const m = comMusica ? 1 : 0, b = bombeio[i];
    L[i] = fx.L[i] + salaF.L[i] * 0.03 + m * (bateria.L[i] + (musica.L[i] + ecoM.L[i]) * b + salaM.L[i] * 0.03);
    R[i] = fx.R[i] + salaF.R[i] * 0.03 + m * (bateria.R[i] + (musica.R[i] + ecoM.R[i]) * b + salaM.R[i] * 0.03);
  }
  const l = filtro(L, "hp", 32), r = filtro(R, "hp", 32);
  let pico = 0;
  for (let i = 0; i < N; i++) { l[i] = Math.tanh(l[i] * 1.15); r[i] = Math.tanh(r[i] * 1.15); pico = Math.max(pico, Math.abs(l[i]), Math.abs(r[i])); }
  const g = 0.89 / (pico || 1), fade = Math.round(0.3 * SR);
  for (let i = 0; i < N; i++) { const f = Math.min(1, i / (0.004 * SR), (N - 1 - i) / fade); l[i] *= g * f; r[i] *= g * f; }
  return [l, r];
}
function salvar(arquivo, opcoes) { fs.mkdirSync(path.dirname(arquivo), { recursive: true }); wav(arquivo, mesa(opcoes)); }

return { SR, DUR, N, rnd, novo, ruido, barra, filtro, poe, poeMono, pontas,
  bumbo, impacto, palma, chimbal, baixo, dedilhado, colchao, sino, blip, tecla, vento, zumbido, erro,
  bateria, musica, fx, ecoEnvio, salaEnvio, salaFx, mesa, salvar };
}
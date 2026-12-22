// Voz do vídeo. Lê o roteiro.txt da pasta, gera (ou aproveita) a narração e descobre quando cada palavra é dita.
//
//   node .claude/skills/motion/kit/voz.mjs conferir                       a chave funciona? quanto resta de crédito?
//   node .claude/skills/motion/kit/voz.mjs vozes ["busca"]                vozes que falam português, com amostra pra ouvir. Não gasta nada
//   node .claude/skills/motion/kit/voz.mjs falar <pasta> --voz=<id>       mostra quanto vai gastar. Só gera com --confirma no fim
//   node .claude/skills/motion/kit/voz.mjs gravada <pasta> <arquivo>      usa a voz que a pessoa gravou (o roteiro lido de uma vez)
//   node .claude/skills/motion/kit/voz.mjs muda <pasta>                   sem voz: calcula um tempo de leitura. Não precisa de chave
//   node .claude/skills/motion/kit/voz.mjs encaixar <pasta>               refaz os tempos depois de mudar pausa ou bpm. Não gasta nada
//   node .claude/skills/motion/kit/voz.mjs efeito "vidro quebrando" <pasta> [--dur=2]     cria um efeito sonoro. Só gera com --confirma
//   Opções de falar: --quem=voz (refaz só uma das vozes, gasta menos)  --diretor=<id da segunda voz>  --vel=1.08 (0.7 a 1.2)  --solta=0.4 (menor = mais emoção)  --modelo=eleven_v4
//
// roteiro.txt: uma frase por linha.  *palavra* = cai na batida da música.  [0.5] no começo = pausa antes, em segundos.
//   {diretor} no começo = segunda voz.   # bpm 100 = andamento da música.   # lê 100% como cem por cento = pronúncia
//
// Grava audio/voz.wav e fala.js (window.FALA, com o tempo de cada palavra). A chave mora no .env.local ou .env: nunca no chat nem no código.
import fs from "node:fs"; import path from "node:path"; import { spawnSync } from "node:child_process";
import { ffmpeg, chaves, arg, tem } from "./ferramentas.mjs";

/* na nuvem a internet passa por um intermediário, e o Node precisa ser avisado antes de abrir */
if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY) process.exit(spawnSync(process.execPath, process.argv.slice(1), { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1", NODE_NO_WARNINGS: "1" } }).status ?? 1);
const [acao, a1, a2] = process.argv.slice(2).filter((a) => !a.startsWith("--")), SR = 48000, sai = (m, c = 1) => { console.error(m); process.exit(c); };
const TRATA = "highpass=f=75,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3600:t=q:w=1.2:g=2.5,treble=g=2:f=9500,deesser=i=0.35,acompressor=threshold=-21dB:ratio=2.8:attack=8:release=120:makeup=2,alimiter=limit=0.9";
const RADIO = "highpass=f=380:p=2,lowpass=f=4200:p=2,equalizer=f=1900:t=q:w=1:g=5,acompressor=threshold=-26dB:ratio=6:attack=3:release=70:makeup=4,alimiter=limit=0.8";   // a segunda voz soa como rádio de estúdio

/* ---------------------------------------------------------------- ElevenLabs */
const DICA = { 401: "A chave não foi aceita. Confira se ela está inteira no .env.local, ou crie outra.", 402: "Essa voz ou esse recurso pede um plano pago. No grátis, use uma das vozes que o comando 'vozes' marca com ✓.", 403: "A chave não tem permissão pra isso. No painel da ElevenLabs, libere Text to Speech, Speech to Text e Voices na chave.", 429: "Muitos pedidos ao mesmo tempo, ou acabou o crédito. Espere um minuto e tente de novo." };
async function api(rota, corpo, forma) {
  const chave = chaves(); if (!chave) sai("Ainda não tem chave da ElevenLabs. O passo a passo está em guias/3-voz-elevenlabs.md");
  const r = await fetch("https://api.elevenlabs.io/" + rota, { method: corpo || forma ? "POST" : "GET", headers: { "xi-api-key": chave, ...(corpo ? { "Content-Type": "application/json" } : {}) }, body: forma ?? (corpo ? JSON.stringify(corpo) : undefined) }).catch((e) => sai("Sem conexão com a ElevenLabs: " + (e.cause?.code ?? e.message)));
  if (!r.ok) { const d = (await r.json().catch(() => ({}))).detail; const e = Error(`${DICA[r.status] ?? "A ElevenLabs recusou o pedido."}\n  resposta: ${r.status} ${d?.message ?? d ?? ""}`); e.codigo = r.status; throw e; }
  return r;
}
const saldo = async () => { try { const s = await (await api("v1/user/subscription")).json(); return { plano: s.tier, resta: s.character_limit - s.character_count }; } catch (e) { if (e.codigo === 401 || e.codigo === 403) return null; throw e; } };
const contaSaldo = (s) => (s ? `plano ${s.plano === "free" ? "grátis" : s.plano}, restam ${s.resta.toLocaleString("pt-BR")} créditos` : "não consegui ver o saldo (a chave não tem essa permissão, mas pode funcionar)");
const AVISO = "Plano grátis: não pode usar em nada comercial, e ao publicar tem de citar elevenlabs.io no título.";

/* ---------------------------------------------------------------- roteiro */
function roteiro(pasta) {
  const arq = path.join(pasta, "roteiro.txt"); if (!fs.existsSync(arq)) sai("Falta o roteiro.txt em " + pasta);
  const le = new Map([["IA", "iá"]]), frases = []; let bpm = 100;   // "IA" puro sai parecido com o inglês "ei-ai", e "i-á" sai com a força no i
  for (const l of fs.readFileSync(arq, "utf8").split(/\r?\n/)) {
    let m; if (!l.trim()) continue; if ((m = l.match(/^#\s*bpm\s+([\d.]+)/i))) { bpm = +m[1]; continue; } if ((m = l.match(/^#\s*l[êe]\s+(.+?)\s+como\s+(.+?)\s*$/i))) { le.set(m[1], m[2]); continue; } if (l.startsWith("#")) continue;
    let s = l.trim(), pausa = 0.12, voz = "voz"; while ((m = s.match(/^(?:\[([\d.]+)\]|\{(\w+)\})\s*/))) { if (m[1]) pausa = +m[1]; else voz = m[2]; s = s.slice(m[0].length); }   // pausa e voz em qualquer ordem
    const ps = s.split(/\s+/), bate = ps.findIndex((p) => p.includes("*")), palavras = ps.map((p) => p.replaceAll("*", ""));
    frases.push({ pausa, voz, bate, palavras, dito: palavras.map((p) => { const [, a, n, z] = p.match(/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}%]*)$/u); return a + (le.get(n) ?? n) + z; }) });
  }
  if (!frases.length) sai("O roteiro.txt está vazio"); return { bpm, frases };
}
/* junta as frases de uma voz num texto só (a entonação fica natural) e lembra em que letra cada palavra começa e acaba */
function texto(frases) { let t = ""; const onde = []; for (const f of frases) { if (t) t += "\n\n"; const o = []; f.dito.forEach((p, i) => { if (i) t += " "; o.push([t.length, t.length + p.length]); t += p; }); onde.push(o); } return { t, onde }; }

/* ---------------------------------------------------------------- som */
function abre(arq, filtro) { const r = spawnSync(ffmpeg(), ["-v", "error", "-i", arq, "-af", filtro, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 30 }); if (r.status || !r.stdout.length) sai("Não consegui abrir o áudio " + arq); return new Float32Array(r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.length)); }
function wav(x, arq) { const d = Buffer.alloc(44 + x.length * 2); d.write("RIFF", 0); d.writeUInt32LE(36 + x.length * 2, 4); d.write("WAVEfmt ", 8); d.writeUInt32LE(16, 16); d.writeUInt16LE(1, 20); d.writeUInt16LE(1, 22); d.writeUInt32LE(SR, 24); d.writeUInt32LE(SR * 2, 28); d.writeUInt16LE(2, 32); d.writeUInt16LE(16, 34); d.write("data", 36); d.writeUInt32LE(x.length * 2, 40); for (let i = 0; i < x.length; i++) d.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), 44 + i * 2); fs.writeFileSync(arq, d); }
/* corta uma frase da gravação, tira o silêncio das pontas e iguala o volume */
function corta(x, de, ate) {
  let a = Math.max(0, Math.round(de * SR)), b = Math.min(x.length, Math.round(ate * SR)), pico = 0; for (let i = a; i < b; i++) pico = Math.max(pico, Math.abs(x[i])); const lim = Math.max(0.006, pico * 0.02);
  while (a < b && Math.abs(x[a]) < lim) a++; while (b > a && Math.abs(x[b - 1]) < lim) b--; a = Math.max(0, a - 480); b = Math.min(x.length, b + 1800);
  const y = x.slice(a, b); let s = 0, n = 0; for (const v of y) if (Math.abs(v) > 0.02) { s += v * v; n++; } const g = 0.11 / Math.sqrt(s / (n || 1) || 1), r = Math.min(480, y.length >> 2); for (let i = 0; i < y.length; i++) y[i] *= g * Math.min(1, i / r, (y.length - 1 - i) / r); return { y, ini: a / SR };
}
/* onde a gravação está mesmo em silêncio. O tempo que o serviço devolve erra até 0,25 s: cortar por ele deixa o começo de uma frase grudado no fim da outra */
function silencios(x) {
  const n = SR / 100, e = []; for (let i = 0; i + n <= x.length; i += n) { let s = 0; for (let k = i; k < i + n; k++) s += x[k] * x[k]; e.push(Math.sqrt(s / n)); }
  const lim = [...e].sort((a, b) => a - b)[Math.floor(e.length * 0.9)] * 0.055, r = []; let a = -1; e.push(1); e.forEach((v, i) => { if (v < lim) { if (a < 0) a = i; } else if (a >= 0) { if (i - a >= 5) r.push([a / 100, i / 100]); a = -1; } }); return r;
}
/* o maior silêncio entre dois instantes; sem nenhum, o ponto que o serviço informou */
const vale = (sil, de, ate, plano) => sil.map(([a, b]) => [Math.max(a, de), Math.min(b, ate)]).filter(([a, b]) => b - a >= 0.05).sort((p, q) => q[1] - q[0] - (p[1] - p[0]))[0] ?? [plano, plano];
/* põe cada frase no lugar: a palavra marcada cai na meia batida seguinte */
function encaixa(pasta) {
  const { bpm, frases } = roteiro(pasta), meia = 30 / bpm, aud = path.join(pasta, "audio"), pecas = new Map(); let temSom = false;
  for (const voz of new Set(frases.map((f) => f.voz))) {
    const minhas = frases.filter((f) => f.voz === voz), { t, onde } = texto(minhas), guia = path.join(aud, `bruto-${voz}.json`);
    if (!fs.existsSync(guia)) { minhas.forEach((f) => { let c = 0; pecas.set(f, { y: null, ps: f.dito.map((p) => { const i = c, d = 0.1 + 0.058 * p.length; c += d + (/[.!?…,:]$/.test(p) ? 0.22 : 0.02); return [i, i + d]; }) }); }); continue; }
    const g = JSON.parse(fs.readFileSync(guia, "utf8")); if (g.texto !== t) sai(`O roteiro mudou depois da voz "${voz}" ser feita. Gere de novo com falar (ou gravada).`);
    temSom = true; const x = abre(path.join(aud, g.arquivo), voz === "voz" ? TRATA : RADIO), tempo = onde.map((o) => o.map(([a, b]) => [g.ini[a], g.fim[b - 1]]));
    const sil = silencios(abre(path.join(aud, g.arquivo), "highpass=f=75")), fimTudo = x.length / SR, entre = tempo.slice(1).map((ps, i) => { const u = tempo[i].at(-1), p = ps[0]; return vale(sil, (u[0] + Math.min(u[1], p[0])) / 2, Math.min(p[1], p[0] + 0.3), p[0] - 0.02); });
    minhas.forEach((f, i) => {
      const { y, ini } = corta(x, i ? entre[i - 1][1] - 0.03 : 0, i < entre.length ? entre[i][0] + 0.06 : fimTudo), ps = tempo[i].map((p) => [...p]);
      ps.forEach((p, k) => { if (k && !/[.!?…,:;]$/.test(f.dito[k - 1])) return; const volta = k ? sil.map((q) => q[1]).filter((q) => q > p[0] - 0.28 && q < p[0] + 0.12 && q > ps[k - 1][0] + 0.1).sort((a, b) => Math.abs(a - p[0]) - Math.abs(b - p[0]))[0] : ini + 0.01; if (volta != null) p[0] = volta; });   // depois de pausa, a palavra começa onde o som volta
      pecas.set(f, { y, ps: ps.map(([a, b]) => [Math.max(0, a - ini), Math.max(0.02, b - ini)]) });
    });
  }
  let t = 0.05; const r = [], postas = [];
  for (const f of frases) {
    const { y, ps } = pecas.get(f); let ini = t + (r.length ? f.pausa : 0); if (f.bate >= 0) { const q = ps[f.bate][0]; ini = Math.ceil((ini + q - 0.02) / meia) * meia - q; }
    const fim = ini + (y ? y.length / SR : ps.at(-1)[1]); if (y) postas.push([ini, y]); const n = (v) => +v.toFixed(3);
    r.push({ voz: f.voz, ini: n(ini), fim: n(fim), palavras: f.palavras.map((p, i) => ({ p, t: n(ini + ps[i][0]), f: n(ini + ps[i][1]) })) }); t = fim; console.log(`${ini.toFixed(2).padStart(6)} a ${fim.toFixed(2).padStart(5)} s  ${f.palavras.join(" ")}`);
  }
  const dur = Math.ceil((t + 1.8) / (2 * meia)) * 2 * meia; fs.writeFileSync(path.join(pasta, "fala.js"), "window.FALA = " + JSON.stringify({ bpm, dur: +dur.toFixed(3), comVoz: temSom, frases: r }, null, 0) + ";\n");
  if (temSom) { const s = new Float32Array(Math.round(dur * SR)); for (const [q, y] of postas) { const i = Math.max(0, Math.round(q * SR)); for (let k = 0; k < y.length && i + k < s.length; k++) s[i + k] += y[k]; } wav(s, path.join(aud, "voz.wav")); } else fs.rmSync(path.join(aud, "voz.wav"), { force: true });
  console.log(`${dur.toFixed(1)} s de vídeo a ${bpm} BPM. ${temSom ? "Gravou audio/voz.wav e fala.js" : "Sem voz: gravou só o fala.js, com tempo de leitura"}`);
}
const guarda = (aud, voz, arquivo, t, ini, fim) => fs.writeFileSync(path.join(aud, `bruto-${voz}.json`), JSON.stringify({ texto: t, arquivo, ini, fim }));

/* ---------------------------------------------------------------- comandos */
try {
  if (acao === "conferir") { const r = await saldo(); await api("v1/models"); console.log("✓ a chave funciona. " + contaSaldo(r)); if (r?.plano === "free") console.log(AVISO); }
  else if (acao === "vozes") {
    const s = await saldo(), gratis = !s || s.plano === "free", conta = (await (await api("v2/voices?page_size=100")).json()).voices.filter((v) => v.labels?.language === "pt" || v.verified_languages?.some((l) => l.language === "pt"));
    const banco = (await (await api(`v1/shared-voices?page_size=20&language=pt&accent=brazilian&sort=cloned_by_count${a1 ? "&search=" + encodeURIComponent(a1) : ""}`)).json()).voices; console.log(contaSaldo(s) + "\n\nVOZES DA CONTA que falam português");
    for (const v of conta) console.log(`${gratis && v.category !== "premade" ? "  (plano pago)" : "✓"} ${v.voice_id}  ${v.name}  ${v.labels?.gender ?? ""}  ${v.preview_url ?? ""}`);
    console.log(`\nVOZES BRASILEIRAS da biblioteca${gratis ? " (pedem plano pago)" : " (adicione à conta pelo site antes de usar)"}`); for (const v of banco) console.log(`  ${v.voice_id}  ${v.name}  ${v.gender} ${v.age}  ${v.preview_url ?? ""}`);
  } else if (acao === "falar") {
    if (!a1 || !arg("voz")) sai("uso: voz.mjs falar <pasta> --voz=<id>   (os ids saem do comando vozes)", 2); const { frases } = roteiro(a1), aud = path.join(a1, "audio"), modelo = arg("modelo", "eleven_v4"), ms = await (await api("v1/models")).json(), fator = ms.find((m) => m.model_id === modelo)?.model_rates?.character_cost_multiplier ?? 1, s = await saldo();
    const ids = { voz: arg("voz"), diretor: arg("diretor", arg("voz")) }, nomes = [...new Set(frases.map((f) => f.voz))].filter((v) => !arg("quem") || v === arg("quem")), custo = Math.ceil(nomes.reduce((n, v) => n + texto(frases.filter((f) => f.voz === v)).t.length, 0) * fator); console.log(`Vai gastar perto de ${custo} créditos. ${contaSaldo(s)}`); if (s?.plano === "free") console.log(AVISO);
    if (!tem("confirma")) { console.log("Nada foi gerado ainda. Pra gerar, repita o comando com --confirma no fim."); process.exit(0); } fs.mkdirSync(aud, { recursive: true });
    for (const v of nomes) { const { t } = texto(frases.filter((f) => f.voz === v)), r = await (await api(`v1/text-to-speech/${ids[v] ?? ids.voz}/with-timestamps?output_format=mp3_44100_128`, { text: t, model_id: modelo, language_code: "pt", voice_settings: { speed: +arg("vel", 1.08), stability: +arg("solta", 0.4) } })).json(), al = r.alignment; if (al.characters.join("") !== t) sai("A voz veio com texto diferente do roteiro. Tente outra vez, ou outro --modelo."); fs.writeFileSync(path.join(aud, `bruto-${v}.mp3`), Buffer.from(r.audio_base64, "base64")); guarda(aud, v, `bruto-${v}.mp3`, t, al.character_start_times_seconds, al.character_end_times_seconds); }
    encaixa(a1);
  } else if (acao === "gravada") {
    if (!a1 || !a2) sai("uso: voz.mjs gravada <pasta> <arquivo de áudio>", 2); if (!fs.existsSync(a2)) sai("Não achei " + a2); const { frases } = roteiro(a1), aud = path.join(a1, "audio"), v = arg("quem", "voz"), { t } = texto(frases.filter((f) => f.voz === v)); fs.mkdirSync(aud, { recursive: true });
    const nome = `bruto-${v}.wav`; wav(abre(a2, "anull"), path.join(aud, nome)); const f = new FormData(); f.append("text", t); f.append("file", new Blob([fs.readFileSync(path.join(aud, nome))]), nome);
    const cs = (await (await api("v1/forced-alignment", null, f)).json()).characters; const ditas = cs.filter((c) => c.text.trim()), ini = [], fim = []; let n = 0;   // o serviço mexe nos espaços: casar só as letras
    for (const c of t) { const d = c.trim() ? ditas[n++] : null; if (c.trim() && d?.text !== c) sai("Não consegui casar a gravação com o roteiro. Deixe o roteiro.txt igualzinho ao que foi falado, sem símbolo diferente."); ini.push(d ? d.start : fim.at(-1) ?? 0); fim.push(d ? d.end : fim.at(-1) ?? 0); }
    guarda(aud, v, nome, t, ini, fim); encaixa(a1);
  } else if (acao === "muda") { if (!a1) sai("uso: voz.mjs muda <pasta>", 2); for (const f of fs.existsSync(path.join(a1, "audio")) ? fs.readdirSync(path.join(a1, "audio")) : []) if (/^bruto-.*\.json$/.test(f)) fs.renameSync(path.join(a1, "audio", f), path.join(a1, "audio", f + ".guardado")); encaixa(a1); }
  else if (acao === "encaixar") { if (!a1) sai("uso: voz.mjs encaixar <pasta>", 2); encaixa(a1); }
  else if (acao === "efeito") {
    if (!a1 || !a2) sai('uso: voz.mjs efeito "descrição do som" <pasta> [--dur=2]', 2); console.log("Vai gastar crédito da ElevenLabs. " + contaSaldo(await saldo())); if (!tem("confirma")) { console.log("Nada foi gerado ainda. Repita com --confirma no fim."); process.exit(0); }
    const r = await api("v1/sound-generation", { text: a1, ...(arg("dur") ? { duration_seconds: +arg("dur") } : {}) }), arq = path.join(a2, "audio", "efeito-" + a1.normalize("NFD").replace(/[^\w]+/g, "-").toLowerCase().slice(0, 40) + ".mp3"); fs.mkdirSync(path.dirname(arq), { recursive: true }); fs.writeFileSync(arq, Buffer.from(await r.arrayBuffer())); console.log("gravou " + arq);
  } else sai("comandos: conferir | vozes | falar | gravada | muda | encaixar | efeito   (explicação no começo de voz.mjs)", 2);
} catch (e) { sai("✗ " + e.message); }

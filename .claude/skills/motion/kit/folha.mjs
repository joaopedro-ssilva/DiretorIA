// Transforma um vídeo de referência em folhas de quadros, pra estudar ritmo, letra, cor e passagens.
//   node .claude/skills/motion/kit/folha.mjs <video> [--cada=0.5] [--de=0] [--ate=30]        grava <video>-folha-1.png, -2.png ... com 40 quadros cada
// Pra ver uma passagem de perto: --de=4 --ate=5.5 --cada=0.05
import fs from "node:fs"; import { spawnSync } from "node:child_process"; import { ffmpeg, arg } from "./ferramentas.mjs";
const v = process.argv[2]; if (!v || !fs.existsSync(v)) { console.error("uso: folha.mjs <video> [--cada=0.5] [--de=0] [--ate=30]"); process.exit(2); }
const cada = +arg("cada", 0.5), de = +arg("de", 0), ate = arg("ate"), base = v.replace(/\.\w+$/, ""), info = spawnSync(ffmpeg(), ["-hide_banner", "-i", v]).stderr.toString(), [, h, m, s] = info.match(/Duration: (\d+):(\d+):([\d.]+)/) ?? [0, 0, 0, 0], dur = h * 3600 + m * 60 + +s;
const r = spawnSync(ffmpeg(), ["-y", "-v", "error", "-ss", String(de), ...(ate ? ["-t", String(ate - de)] : []), "-i", v, "-vf", `fps=${1 / cada},scale=-2:380,tile=8x5:padding=6:color=0x3a3a3a`, `${base}-folha-%d.png`], { stdio: "inherit" }); if (r.status) process.exit(1);
console.log(`${dur.toFixed(1)} s de vídeo, ${(info.match(/(\d{3,4}x\d{3,4})/) ?? [])[1]}. Um quadro a cada ${cada} s, da esquerda pra direita: ${base}-folha-1.png`);

#!/usr/bin/env node
// 使用 Google Lyria 4（Gemini API v1beta Interactions）批量生成 10 首纯器乐游戏 BGM，输出到 web/audio/<id>.mp3
// 用法：
//   GEMINI_API_KEY=你的密钥 node scripts/generate-bgm-lyria.mjs              # 生成全部缺失曲目
//   GEMINI_API_KEY=你的密钥 node scripts/generate-bgm-lyria.mjs --force      # 强制重新生成全部 10 首
//   GEMINI_API_KEY=你的密钥 node scripts/generate-bgm-lyria.mjs menu ancient # 仅生成指定曲目
// 说明：lyria-4 仅在 Gemini API Paid Tier 可用，每次请求约 $0.10，默认输出 48 kHz 立体声 192 kbps MP3。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "web", "audio");

export const LYRIA_TRACK_PROMPTS = {
  menu: {
    title: "主菜单",
    prompt:
      "Create a 90-second cozy, heartwarming light jazz background track for a neighborhood shop simulation game main menu, at 84 BPM in F major. Warm acoustic felt piano leading a nostalgic melody, gentle fingerpicked nylon acoustic guitar chords, soft upright walking bass, and subtle brushed jazz drums. Clean studio recording, warm cozy atmosphere, loop-friendly steady ending, no sudden stops. Purely instrumental only, no vocals, no singing, no humming, no spoken words.",
  },
  street: {
    title: "街区选址",
    prompt:
      "Create a 90-second cheerful, leisurely, curious neighborhood stroll background track for exploring city streets and storefronts in a cozy simulation game, at 98 BPM in C major. Bright acoustic guitar strumming, playful upright piano melody, light wooden marimba accents, warm soft bass, and gentle shaker rhythm. Clean studio production, sunny inviting feel, steady loopable arrangement. Purely instrumental only, no vocals, no singing, no humming.",
  },
  mountain: {
    title: "云岚山",
    prompt:
      "Create a 90-second serene, airy mountain folk background track for a misty scenic mountain village in a cozy game, at 74 BPM in G major. Expressive airy bamboo flute melody, delicate fingerpicked acoustic folk guitar arpeggios, soft warm string pad mist, and subtle wooden wind chimes. Natural open-air acoustics, peaceful and ethereal, smooth steady volume. Purely instrumental only, no vocals, no singing, no humming.",
  },
  rural: {
    title: "稻香镇",
    prompt:
      "Create a 90-second warm pastoral countryside background track for a golden rice-field rural market town in a cozy simulation game, at 92 BPM in D major. Warm wooden marimba and kalimba leading a charming rustic melody, breezy acoustic guitar accompaniment, bouncy warm acoustic bass, and gentle wooden percussion. Cozy sunlit village charm, clean studio acoustics. Purely instrumental only, no vocals, no singing, no humming.",
  },
  ancient: {
    title: "宁安古城",
    prompt:
      "Create a 90-second graceful light Chinese traditional (Guofeng) background track for a lantern-lit ancient Chinese town in a cozy simulation game, at 78 BPM in D major pentatonic scale. Flowing guzheng zither arpeggios paired with a lyrical Chinese bamboo dizi flute melody, subtle warm silk string sustain, and soft wooden chime accents. Refined, soothing, clean studio recording. Purely instrumental only, no vocals, no singing, no humming.",
  },
  mall: {
    title: "星港会展城",
    prompt:
      "Create a 90-second stylish urban light jazz and cozy chillhop lounge background track for a modern lakeside shopping mall and convention district, at 94 BPM in Eb major. Lush Fender Rhodes electric piano 9th chords, smooth warm electronic bell-synth lead, deep mellow bass, and relaxed clean lo-fi groove (no vinyl crackle or hiss). Sophisticated, comfortable, studio-clean mix. Purely instrumental only, no vocals, no singing, no humming.",
  },
  prep: {
    title: "店铺筹备",
    prompt:
      "Create a 90-second upbeat, optimistic, constructive background track for renovating, decorating, and preparing a new small shop in a cozy simulation game, at 106 BPM in G major. Crisp wooden marimba rhythm, lively acoustic piano chords and cheerful motif, energetic acoustic guitar strums, bouncy upright bass, and tidy light percussion. Inspiring, productive, studio-clean mix. Purely instrumental only, no vocals, no singing, no humming.",
  },
  open: {
    title: "正式营业",
    prompt:
      "Create a 105-second warm, cozy, endlessly listenable neighborhood cafe jazz and soft bossa nova background track for running a welcoming restaurant in a simulation game, at 88 BPM in Bb major. Velvety Fender Rhodes chords, gentle nylon acoustic guitar bossa nova rhythm, mellow acoustic piano conversational melody, warm upright bass, and whisper-soft brushed percussion. Relaxed, non-fatiguing studio recording. Purely instrumental only, no vocals, no singing, no humming.",
  },
  peak: {
    title: "营业高峰",
    prompt:
      "Create a 90-second lively, brisk, joyful cafe jazz rush-hour background track for peak dining hours in a cozy restaurant simulation game, at 112 BPM in Bb major. Energetic syncopated acoustic piano melody, rhythmic Fender Rhodes comping, brisk acoustic guitar chops, active walking upright bass, and crisp upbeat jazz brush drums. Bustling yet warm and pleasant, never stressful. Purely instrumental only, no vocals, no singing, no humming.",
  },
  night: {
    title: "夜间打烊",
    prompt:
      "Create a 90-second soothing, relaxing late-evening solo piano background track for closing up a small cozy shop at night and reviewing the day's ledger, at 66 BPM in C major / A minor warmth. Intimate warm felt acoustic piano with gentle dynamics and lush natural room resonance, supported by a whisper-soft warm string pad and occasional delicate acoustic guitar harmonics. Peaceful, unwinding, crystal-clean studio recording. Purely instrumental only, no vocals, no singing, no humming.",
  },
};

async function generateOne(apiKey, id, entry) {
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Api-Revision": "2026-05-20",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      model: "lyria-4",
      input: entry.prompt,
    }),
    signal: AbortSignal.timeout(300_000),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || JSON.stringify(data).slice(0, 300);
    throw new Error(`HTTP ${res.status} (${id}): ${msg}`);
  }

  let audioBase64 = "";
  let mimeType = "audio/mpeg";
  for (const step of data.steps || []) {
    if (step.type !== "model_output") continue;
    for (const block of step.content || []) {
      if (block.type === "audio" && block.data) {
        audioBase64 = block.data;
        if (block.mime_type) mimeType = block.mime_type;
      }
    }
  }
  if (!audioBase64 && data.output_audio?.data) {
    audioBase64 = data.output_audio.data;
    if (data.output_audio.mime_type) mimeType = data.output_audio.mime_type;
  }
  if (!audioBase64) {
    throw new Error(`No audio block returned for ${id}: ${JSON.stringify(data).slice(0, 300)}`);
  }

  const ext = mimeType === "audio/wav" ? "wav" : mimeType === "audio/ogg" ? "ogg" : "mp3";
  const outPath = path.join(outDir, `${id}.${ext}`);
  const buf = Buffer.from(audioBase64, "base64");
  fs.writeFileSync(outPath, buf);
  return { outPath, bytes: buf.length };
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const filter = args.filter((a) => !a.startsWith("--"));
  const ids = filter.length ? filter : Object.keys(LYRIA_TRACK_PROMPTS);

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error("缺少环境变量 GEMINI_API_KEY。请先在 Google AI Studio 获取 Paid Tier 的 Gemini API Key。");
    process.exit(1);
  }

  fs.mkdirSync(outDir, { recursive: true });
  for (const id of ids) {
    const entry = LYRIA_TRACK_PROMPTS[id];
    if (!entry) {
      console.warn(`跳过未知曲目 ID: ${id}`);
      continue;
    }
    const existing = path.join(outDir, `${id}.mp3`);
    if (!force && fs.existsSync(existing)) {
      console.log(`已存在，跳过: web/audio/${id}.mp3（加 --force 可覆盖）`);
      continue;
    }
    console.log(`[Lyria 4] 正在生成 ${id}（${entry.title}）...`);
    const { outPath, bytes } = await generateOne(apiKey, id, entry);
    console.log(`✓ 已保存 ${path.relative(root, outPath)} (${(bytes / 1024 / 1024).toFixed(2)} MB)`);
  }
  console.log("全部生成完成！接下来运行 node scripts/project.cjs release 即可自动打包进 dist/audio/。");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}

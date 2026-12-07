import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tmpDir = "/tmp/couchloop_ad_build";
const framesDir = join(tmpDir, "frames");
const postersDir = join(tmpDir, "posters");
rmSync(tmpDir, { recursive: true, force: true });
mkdirSync(framesDir, { recursive: true });
mkdirSync(postersDir, { recursive: true });

const content = JSON.parse(readFileSync(join(root, "src/app/mornye-content.json"), "utf8"));
const SHAPES = {
  cookie9: content.shapes.cookie9,
  flower: content.shapes.flower,
  sunny: content.shapes.sunny,
  clover4: content.shapes.clover4,
};

function escXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// 1. Fetch real movie, series & anime posters and convert them cleanly to PNGs
const POSTER_SOURCES = [
  { id: "dune2", url: "https://images.metahub.space/poster/medium/tt15239678/img", bg: "#7d4c2c" },
  { id: "breakingbad", url: "https://images.metahub.space/poster/medium/tt0903747/img", bg: "#295439" },
  { id: "aot", url: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx16498-73IhOXpJZiMF.jpg", bg: "#6c2f29" },
  { id: "interstellar", url: "https://images.metahub.space/poster/medium/tt0816692/img", bg: "#263c5a" },
  { id: "jjk", url: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx113415-bbBWj4pEFseh.jpg", bg: "#2a2b4a" },
  { id: "lastofus", url: "https://images.metahub.space/poster/medium/tt3581920/img", bg: "#3f4635" },
  { id: "demonslayer", url: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx101922-WBsBl0ClmgYL.jpg", bg: "#334756" },
  { id: "stranger", url: "https://images.metahub.space/poster/medium/tt4574334/img", bg: "#4e1d2f" },
];

console.log("Fetching real movie, series & anime posters...");
const posterB64 = {};
for (const item of POSTER_SOURCES) {
  const rawPath = join(postersDir, `${item.id}_raw`);
  const outPng = join(postersDir, `${item.id}.png`);
  try {
    execFileSync("curl", ["-fsSL", "--max-time", "10", "-A", "Mozilla/5.0", "-o", rawPath, item.url]);
    execFileSync("convert", [
      rawPath,
      "-resize",
      "220x326^",
      "-gravity",
      "center",
      "-extent",
      "220x326",
      "-strip",
      outPng,
    ]);
  } catch {
    execFileSync("convert", ["-size", "220x326", `xc:${item.bg}`, outPng]);
  }
  if (existsSync(outPng)) {
    posterB64[item.id] = readFileSync(outPng).toString("base64");
  }
}

// 2. Prepare crisp real CouchLoop screenshots
const phonePng = join(tmpDir, "phone.png");
const networksPng = join(tmpDir, "networks.png");
execFileSync("convert", [
  join(root, "public/assets/aistudio/Screenshot_20261207-153651_931e6442.png"),
  "-resize",
  "304x538",
  "-strip",
  phonePng,
]);
execFileSync("convert", [
  join(root, "public/assets/aistudio/Screenshot_20261205-202423_d0531143.png"),
  "-resize",
  "356x304",
  "-strip",
  networksPng,
]);
const phoneB64 = readFileSync(phonePng).toString("base64");
const networksB64 = readFileSync(networksPng).toString("base64");

// 3. Synthesize a warm, human-feeling Rhodes electric piano + brushed beat soundtrack (16s, 120 BPM)
const audioWav = join(tmpDir, "audio.wav");
const pyAudio = `
import math, random, struct, wave

random.seed(42)
sr = 44100
dur = 16.0
n_samples = int(sr * dur)

# Warm neo-soul / editorial progression: Fmaj7 -> Em7 -> Dm9 -> Cmaj7 (2s per bar)
chords = [
    [174.61, 220.00, 261.63, 329.63, 392.00], # Fmaj9
    [164.81, 196.00, 246.94, 293.66, 392.00], # Em7
    [146.83, 174.61, 220.00, 261.63, 329.63], # Dm9
    [130.81, 196.00, 246.94, 293.66, 329.63], # Cmaj9
]
bass_notes = [87.31, 82.41, 73.42, 65.41]

# Pre-generate subtle filtered noise buffer for soft brushed shaker / snare
noise_buf = [random.uniform(-1.0, 1.0) for _ in range(sr)]
prev_n = 0.0
for idx in range(len(noise_buf)):
    prev_n = prev_n * 0.72 + noise_buf[idx] * 0.28
    noise_buf[idx] = prev_n

def rhodes_note(freq, dt):
    if dt < 0.0:
        return 0.0
    body = math.exp(-dt * 2.1)
    tine = math.exp(-dt * 26.0)
    attack = min(1.0, dt / 0.012)
    val = (
        math.sin(2.0 * math.pi * freq * dt) * 0.72 * body
        + math.sin(2.0 * math.pi * freq * 2.0 * dt) * 0.20 * math.exp(-dt * 4.5)
        + math.sin(2.0 * math.pi * freq * 3.0 * dt) * 0.08 * math.exp(-dt * 9.0)
        + math.sin(2.0 * math.pi * freq * 5.0 * dt) * 0.05 * tine
    )
    return val * attack

buf = bytearray()
for i in range(n_samples):
    t = i / sr
    bar_idx = int(t // 2.0) % 4
    bar_t = t % 2.0
    beat_idx = int(t // 0.5)
    beat_t = t % 0.5

    env_master = min(1.0, t / 0.18) * min(1.0, (dur - t) / 0.9)

    # Strummed Rhodes chords on downbeat + gentle syncopated re-voicing at beat 3.5 (1.25s)
    chord = chords[bar_idx]
    keys_l = 0.0
    keys_r = 0.0
    for k_i, freq in enumerate(chord):
        strum = k_i * 0.016
        v1 = rhodes_note(freq, bar_t - strum)
        # Second gentle touch at bar_t = 1.25s (skipped during the quiet "No ads." drop at 4.0-6.5s)
        v2 = 0.0
        if not (4.0 <= t < 6.5):
            v2 = rhodes_note(freq * (1.0 if k_i < 3 else 2.0), bar_t - 1.25 - strum * 0.8) * 0.48
        pan = 0.35 + (k_i / max(1, len(chord) - 1)) * 0.30
        note_mix = (v1 + v2) * 0.068
        keys_l += note_mix * (1.0 - pan * 0.35)
        keys_r += note_mix * (0.65 + pan * 0.35)

    # Warm upright/sub bass on beat 1 & beat 3
    bf = bass_notes[bar_idx]
    bass_t = bar_t if bar_t < 1.0 else (bar_t - 1.0)
    bass_amp = 1.0 if bar_t < 1.0 else (0.0 if (4.0 <= t < 6.5) else 0.72)
    bass = (
        math.sin(2.0 * math.pi * bf * bass_t) * 0.75
        + math.sin(2.0 * math.pi * bf * 2.0 * bass_t) * 0.22 * math.exp(-bass_t * 6.0)
    ) * math.exp(-bass_t * 2.8) * min(1.0, bass_t / 0.01) * 0.17 * bass_amp

    # Organic groove enters lightly at 1.0s, pauses during "No ads." (4.0-6.5s), full groove 6.5-14.0s
    kick = 0.0
    brush = 0.0
    hat = 0.0

    # Kick on beats 1 and 3 (and a soft pickup at beat 2.75)
    if (1.0 <= t < 4.0) or (6.5 <= t < 14.0):
        if beat_idx % 2 == 0 and beat_t < 0.16:
            kf = 98.0 * math.exp(-beat_t * 32.0) + 46.0
            kick = math.sin(2.0 * math.pi * kf * beat_t) * math.exp(-beat_t * 19.0) * 0.21
        # Soft brushed rim/snare on beats 2 and 4
        if beat_idx % 2 == 1 and beat_t < 0.09:
            n_val = noise_buf[i % sr]
            brush = (n_val * 0.8 + math.sin(2.0 * math.pi * 210.0 * beat_t) * 0.2) * math.exp(-beat_t * 42.0) * 0.09
    elif 4.0 <= t < 4.2:
        # Single clean bassy impact on "No ads." cut
        dt4 = t - 4.0
        kf = 85.0 * math.exp(-dt4 * 26.0) + 42.0
        kick = math.sin(2.0 * math.pi * kf * dt4) * math.exp(-dt4 * 14.0) * 0.22

    # Soft sixteenth shaker during Material You + Layout scenes (6.5s - 14.0s)
    if 6.5 <= t < 14.0:
        sh_t = t % 0.25
        sh_acc = 1.0 if int(t / 0.25) % 2 == 0 else 0.55
        hat = noise_buf[(i * 3) % sr] * math.exp(-sh_t * 58.0) * 0.032 * sh_acc

    raw_l = (keys_l + bass + kick + brush * 1.08 + hat * 0.85) * env_master
    raw_r = (keys_r + bass + kick + brush * 0.92 + hat * 1.15) * env_master

    # Gentle analog soft-clipping
    l = math.tanh(raw_l * 1.15) * 0.92
    r = math.tanh(raw_r * 1.15) * 0.92
    buf += struct.pack("<hh", int(l * 32767), int(r * 32767))

with wave.open(${JSON.stringify(audioWav)}, "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(sr)
    wf.writeframes(buf)
`;
execFileSync("python3", ["-c", pyAudio]);

// Easing helpers
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeOutCubic = (x) => 1 - Math.pow(1 - clamp(x), 3);
const easeOutQuart = (x) => 1 - Math.pow(1 - clamp(x), 4);
const easeOutBack = (x) => {
  const t = clamp(x);
  const c1 = 1.5;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const seg = (t, start, dur) => clamp((t - start) / dur);

const FPS = 30;
const TOTAL_FRAMES = 480; // 16.0s
const W = 1280;
const H = 720;

const COL_A = ["dune2", "aot", "breakingbad", "interstellar"];
const COL_B = ["jjk", "lastofus", "demonslayer", "stranger"];

const MONO_DARK = {
  surface: "#131313",
  surfaceLowest: "#0D0D0D",
  surfaceLow: "#1B1B1B",
  surfaceContainer: "#1F1F1F",
  surfaceHigh: "#2A2A2A",
  surfaceHighest: "#353535",
  primary: "#FFFFFF",
  onPrimary: "#131313",
  onSurface: "#E2E2E2",
  onSurfaceVariant: "#C6C6C6",
  outline: "#919191",
  outlineVariant: "#383838",
};

const M3_MONO_BEATS = [
  { name: "Mono", shape: "cookie9", chip: "#FFFFFF", chipBorder: "#FFFFFF", container: "#1B1B1B" },
  { name: "Silver", shape: "flower", chip: "#D4D4D4", chipBorder: "#FFFFFF", container: "#1F1F1F" },
  { name: "Ash", shape: "sunny", chip: "#9E9E9E", chipBorder: "#FFFFFF", container: "#1B1B1B" },
  { name: "Slate", shape: "clover4", chip: "#5C5C5C", chipBorder: "#FFFFFF", container: "#1F1F1F" },
];

function posterImg(id, x, y, w, h, rx = 18) {
  const b64 = posterB64[id] || "";
  return `
    <g transform="translate(${x}, ${y})">
      <rect x="0" y="6" width="${w}" height="${h}" rx="${rx}" fill="rgba(0,0,0,0.42)"/>
      <image href="data:image/png;base64,${b64}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#posterClip_${w}_${h})"/>
    </g>
  `;
}

function renderFrame(f) {
  const t = f / FPS;

  // SCENE 1: 0.0s - 4.0s -> "A free movies, series and anime website made for YOU."
  if (t < 4.0) {
    const l1 = easeOutQuart(seg(t, 0.12, 0.42));
    const l2 = easeOutQuart(seg(t, 0.42, 0.42));
    const l3 = easeOutQuart(seg(t, 0.72, 0.42));
    const l4 = easeOutQuart(seg(t, 1.0, 0.42));
    const youPop = easeOutBack(seg(t, 1.25, 0.48));
    const gridIn = easeOutCubic(seg(t, 0.15, 0.65));
    const scrollOffset = t * 34;

    let colASvg = "";
    [...COL_A, ...COL_A].forEach((id, idx) => {
      const py = idx * 316 - (scrollOffset % (COL_A.length * 316));
      if (py > -340 && py < 660) {
        colASvg += posterImg(id, 26, py.toFixed(1), 202, 296, 18);
      }
    });

    let colBSvg = "";
    [...COL_B, ...COL_B].forEach((id, idx) => {
      const py = idx * 316 - ((COL_B.length * 316) - (scrollOffset * 0.85) % (COL_B.length * 316));
      if (py > -340 && py < 660) {
        colBSvg += posterImg(id, 250, py.toFixed(1), 202, 296, 18);
      }
    });

    const exitSlide = t > 3.82 ? easeOutCubic(seg(t, 3.82, 0.18)) * 28 : 0;

    return wrapSvg(MONO_DARK.surface, `
      <!-- Top Left Editorial Brand Header -->
      <g transform="translate(84, 58)">
        <g transform="scale(0.4)">
          <path d="${SHAPES.cookie9}" fill="${MONO_DARK.primary}"/>
        </g>
        <text x="52" y="28" fill="${MONO_DARK.primary}" font-family="Noto Sans" font-weight="700" font-size="22">CouchLoop</text>
      </g>

      <!-- Left Editorial Copy -->
      <g transform="translate(${(84 - exitSlide).toFixed(1)}, 0)">
        <text x="0" y="${(234 + (1 - l1) * 26).toFixed(1)}" opacity="${l1.toFixed(3)}" fill="${MONO_DARK.primary}" font-family="Noto Sans Display" font-weight="700" font-size="56" letter-spacing="-1.2">A free movies,</text>
        <text x="0" y="${(306 + (1 - l2) * 26).toFixed(1)}" opacity="${l2.toFixed(3)}" fill="${MONO_DARK.primary}" font-family="Noto Sans Display" font-weight="700" font-size="56" letter-spacing="-1.2">series and anime</text>
        <text x="0" y="${(378 + (1 - l3) * 26).toFixed(1)}" opacity="${l3.toFixed(3)}" fill="${MONO_DARK.primary}" font-family="Noto Sans Display" font-weight="700" font-size="56" letter-spacing="-1.2">website</text>

        <text x="0" y="${(464 + (1 - l4) * 26).toFixed(1)}" opacity="${l4.toFixed(3)}" fill="${MONO_DARK.primary}" font-family="Noto Sans Display" font-weight="700" font-size="56" letter-spacing="-1.2">made for</text>

        <g transform="translate(342, 444) scale(${youPop.toFixed(3)})" opacity="${clamp(youPop * 1.4).toFixed(3)}">
          <g transform="translate(76, -24) rotate(${(t * 20).toFixed(1)}) scale(0.95) translate(-50,-50)" opacity="0.18">
            <path d="${SHAPES.flower}" fill="${MONO_DARK.primary}"/>
          </g>
          <rect x="-86" y="-44" width="176" height="78" rx="26" fill="${MONO_DARK.primary}"/>
          <text x="2" y="16" text-anchor="middle" fill="${MONO_DARK.onPrimary}" font-family="Noto Sans Display" font-weight="700" font-size="54" letter-spacing="1">YOU.</text>
        </g>

        <text x="0" y="546" opacity="${clamp(seg(t, 1.6, 0.45)).toFixed(3)}" fill="${MONO_DARK.onSurfaceVariant}" font-family="Noto Sans" font-weight="400" font-size="21">Movies · Series · Anime</text>
        <text x="0" y="578" opacity="${clamp(seg(t, 1.6, 0.45)).toFixed(3)}" fill="${MONO_DARK.outline}" font-family="Noto Sans" font-weight="400" font-size="19">English, Malayalam &amp; 40+ languages</text>
      </g>

      <!-- Right Real Poster Strip Container -->
      <g transform="translate(724, ${(48 + (1 - gridIn) * 32).toFixed(1)})" opacity="${gridIn.toFixed(3)}">
        <rect x="0" y="0" width="478" height="624" rx="34" fill="${MONO_DARK.surfaceLow}" stroke="${MONO_DARK.outlineVariant}" stroke-width="1"/>
        <g clip-path="url(#stripClip)">
          ${colASvg}
          ${colBSvg}
        </g>
      </g>
    `);
  }

  // SCENE 2: 4.0s - 6.5s -> Crisp Hard Cut: "No ads."
  if (t >= 4.0 && t < 6.5) {
    const dt = t - 4.0;
    const hit = easeOutBack(seg(dt, 0.0, 0.34));
    const sub = easeOutCubic(seg(dt, 0.55, 0.4));
    const shapeScale = 4.6 + Math.sin(dt * 1.6) * 0.08;

    return wrapSvg(MONO_DARK.surfaceLowest, `
      <g transform="translate(640, 360) scale(${shapeScale.toFixed(3)}) rotate(${(dt * 12).toFixed(1)}) translate(-50, -50)">
        <path d="${SHAPES.clover4}" fill="${MONO_DARK.surfaceLow}"/>
      </g>

      <g transform="translate(640, 355) scale(${(0.9 + 0.1 * hit).toFixed(3)})" opacity="${clamp(seg(dt, 0, 0.14)).toFixed(3)}">
        <text x="0" y="20" text-anchor="middle" fill="${MONO_DARK.primary}" font-family="Noto Sans Display" font-weight="700" font-size="146" letter-spacing="-4">No ads<tspan fill="${MONO_DARK.outline}">.</tspan></text>
      </g>

      <text x="640" y="${(446 + (1 - sub) * 18).toFixed(1)}" opacity="${sub.toFixed(3)}" text-anchor="middle" fill="${MONO_DARK.onSurfaceVariant}" font-family="Noto Sans" font-weight="400" font-size="28">Zero popups. Zero banners. Just press play.</text>
    `);
  }

  // SCENE 3: 6.5s - 11.0s -> "It uses Material You design." (Mono Dark Expressive Shape & Tonal Beats)
  if (t >= 6.5 && t < 11.0) {
    const dt = t - 6.5;
    const beatIdx = Math.min(3, Math.floor(dt / 1.125));
    const beat = M3_MONO_BEATS[beatIdx];
    const beatDt = dt - beatIdx * 1.125;
    const shapeMorph = easeOutBack(seg(beatDt, 0.0, 0.35));
    const phoneIn = easeOutQuart(seg(dt, 0.0, 0.45));
    const copyIn = easeOutQuart(seg(dt, 0.12, 0.45));
    const subIn = easeOutCubic(seg(dt, 0.5, 0.4));

    let swatchesSvg = "";
    M3_MONO_BEATS.forEach((m, idx) => {
      const active = idx === beatIdx;
      const sx = idx * 66;
      const sScale = active ? 1.16 : 0.94;
      swatchesSvg += `
        <g transform="translate(${sx + 24}, 24) scale(${sScale.toFixed(2)})">
          <rect x="-22" y="-22" width="44" height="44" rx="16" fill="${m.chip}"/>
          ${active ? `<rect x="-27" y="-27" width="54" height="54" rx="20" fill="none" stroke="${MONO_DARK.primary}" stroke-width="2.5"/>` : ""}
          ${active ? `<circle cx="0" cy="0" r="6" fill="${MONO_DARK.surface}"/>` : ""}
        </g>
      `;
    });

    return wrapSvg(MONO_DARK.surface, `
      <!-- Tonal Mono Dark container panel -->
      <rect x="64" y="54" width="460" height="612" rx="44" fill="${beat.container}" stroke="${MONO_DARK.outlineVariant}" stroke-width="1"/>

      <!-- Expressive Material 3 morphing shape behind phone -->
      <g transform="translate(155, 132) scale(${(1.55 * shapeMorph).toFixed(3)}) rotate(${(dt * 18).toFixed(1)}) translate(-50, -50)">
        <path d="${SHAPES[beat.shape]}" fill="${MONO_DARK.primary}" opacity="0.14"/>
      </g>

      <!-- Real CouchLoop App Phone Frame -->
      <g transform="translate(142, ${(91 + (1 - phoneIn) * 44).toFixed(1)})" opacity="${clamp(phoneIn * 1.5).toFixed(3)}">
        <rect x="-6" y="4" width="328" height="562" rx="42" fill="rgba(0,0,0,0.55)"/>
        <rect x="-12" y="-12" width="328" height="562" rx="42" fill="#0B0B0B" stroke="${MONO_DARK.surfaceHighest}" stroke-width="1.5"/>
        <image href="data:image/png;base64,${phoneB64}" x="0" y="0" width="304" height="538" clip-path="url(#phoneClip)"/>
      </g>

      <!-- Right Side Editorial Typography -->
      <g transform="translate(596, ${(196 + (1 - copyIn) * 20).toFixed(1)})" opacity="${clamp(copyIn * 1.4).toFixed(3)}">
        <text x="0" y="0" fill="${MONO_DARK.onSurfaceVariant}" font-family="Noto Sans" font-weight="400" font-size="38">It uses</text>
        <text x="0" y="82" fill="${MONO_DARK.primary}" font-family="Noto Sans Display" font-weight="700" font-size="78" letter-spacing="-1.8">Material You</text>
        <text x="0" y="162" fill="${MONO_DARK.onSurface}" font-family="Noto Sans Display" font-weight="700" font-size="78" letter-spacing="-1.8">design.</text>

        <!-- Tactile Monochrome Swatches -->
        <g transform="translate(0, 212)" opacity="${subIn.toFixed(3)}">
          ${swatchesSvg}
        </g>

        <text x="0" y="308" opacity="${subIn.toFixed(3)}" fill="${MONO_DARK.onSurfaceVariant}" font-family="Noto Sans" font-weight="400" font-size="24">Adaptive themes that change the whole layout in one tap.</text>
      </g>
    `);
  }

  // SCENE 4: 11.0s - 14.0s -> "and a beautiful layout."
  if (t >= 11.0 && t < 14.0) {
    const dt = t - 11.0;
    const textIn = easeOutQuart(seg(dt, 0.0, 0.45));
    const boardIn = easeOutQuart(seg(dt, 0.08, 0.5));
    const railShift = dt * 42;

    const railPosters = ["interstellar", "demonslayer", "dune2", "breakingbad"];
    let railSvg = "";
    [...railPosters, ...railPosters].forEach((id, idx) => {
      const py = 24 + idx * 282 - (railShift % (railPosters.length * 282));
      if (py > -290 && py < 600) {
        railSvg += posterImg(id, 404, py.toFixed(1), 182, 264, 16);
      }
    });

    return wrapSvg(MONO_DARK.surface, `
      <!-- Left Typography -->
      <g transform="translate(84, ${(224 + (1 - textIn) * 24).toFixed(1)})" opacity="${clamp(textIn * 1.4).toFixed(3)}">
        <text x="0" y="0" fill="${MONO_DARK.onSurfaceVariant}" font-family="Noto Sans" font-weight="400" font-size="40">And a</text>
        <text x="0" y="84" fill="${MONO_DARK.primary}" font-family="Noto Sans Display" font-weight="700" font-size="82" letter-spacing="-1.8">beautiful</text>
        <text x="0" y="166" fill="${MONO_DARK.onSurface}" font-family="Noto Sans Display" font-weight="700" font-size="82" letter-spacing="-1.8">layout.</text>
        <rect x="0" y="200" width="64" height="5" rx="2.5" fill="${MONO_DARK.primary}"/>
        <text x="0" y="254" fill="${MONO_DARK.onSurfaceVariant}" font-family="Noto Sans" font-weight="400" font-size="23">Browse Netflix, Prime, Disney+, Anime</text>
        <text x="0" y="288" fill="${MONO_DARK.onSurfaceVariant}" font-family="Noto Sans" font-weight="400" font-size="23">&amp; 40+ languages in one clean space.</text>
      </g>

      <!-- Right Product Showcase Surface -->
      <g transform="translate(596, ${(66 + (1 - boardIn) * 28).toFixed(1)})" opacity="${clamp(boardIn * 1.4).toFixed(3)}">
        <rect x="4" y="10" width="616" height="588" rx="34" fill="rgba(0,0,0,0.45)"/>
        <rect x="0" y="0" width="616" height="588" rx="34" fill="${MONO_DARK.surfaceLow}" stroke="${MONO_DARK.outlineVariant}" stroke-width="1"/>

        <!-- Real Streaming Networks UI -->
        <g transform="translate(26, 44)">
          <text x="4" y="22" fill="${MONO_DARK.primary}" font-family="Noto Sans" font-weight="700" font-size="20">Streaming Networks</text>
          <text x="4" y="48" fill="${MONO_DARK.outline}" font-family="Noto Sans" font-weight="400" font-size="15">Switch platforms seamlessly</text>
          <g transform="translate(0, 74)">
            <image href="data:image/png;base64,${networksB64}" x="0" y="0" width="355" height="304" clip-path="url(#netClip)"/>
          </g>
          <g transform="translate(0, 410)">
            <rect width="355" height="72" rx="20" fill="${MONO_DARK.surfaceHigh}"/>
            <text x="20" y="31" fill="${MONO_DARK.primary}" font-family="Noto Sans" font-weight="700" font-size="16">Made for YOU</text>
            <text x="20" y="54" fill="${MONO_DARK.onSurfaceVariant}" font-family="Noto Sans" font-weight="400" font-size="14">Watchlist · 20+ HD Mirrors · Community Chat</text>
          </g>
        </g>

        <!-- Clean Vertical Poster Column -->
        <g clip-path="url(#boardClip)">
          ${railSvg}
        </g>
      </g>
    `);
  }

  // SCENE 5: 14.0s - 16.0s -> Clean Mono Dark End Card
  const dt = t - 14.0;
  const markPop = easeOutBack(seg(dt, 0.0, 0.42));
  const titleIn = easeOutQuart(seg(dt, 0.14, 0.42));
  const urlIn = easeOutCubic(seg(dt, 0.38, 0.4));

  return wrapSvg(MONO_DARK.surface, `
    <g transform="translate(640, 240) scale(${(markPop * 1.12).toFixed(3)}) rotate(${(dt * 24).toFixed(2)}) translate(-50, -50)">
      <path d="${SHAPES.cookie9}" fill="${MONO_DARK.primary}"/>
    </g>

    <text x="640" y="${(394 + (1 - titleIn) * 20).toFixed(1)}" opacity="${clamp(titleIn * 1.4).toFixed(3)}" text-anchor="middle" fill="${MONO_DARK.primary}" font-family="Noto Sans Display" font-weight="700" font-size="82" letter-spacing="-2">CouchLoop</text>
    <text x="640" y="452" opacity="${urlIn.toFixed(3)}" text-anchor="middle" fill="${MONO_DARK.onSurfaceVariant}" font-family="Noto Sans" font-weight="400" font-size="25">${escXml("Free Movies · Series · Anime · No Ads")}</text>
    <text x="640" y="514" opacity="${urlIn.toFixed(3)}" text-anchor="middle" fill="${MONO_DARK.primary}" font-family="Noto Sans" font-weight="700" font-size="28">couchloop.co.uk</text>
  `);
}

function wrapSvg(bg, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <clipPath id="stripClip"><rect x="0" y="0" width="478" height="624" rx="34"/></clipPath>
    <clipPath id="boardClip"><rect x="0" y="0" width="616" height="588" rx="34"/></clipPath>
    <clipPath id="phoneClip"><rect x="0" y="0" width="304" height="538" rx="32"/></clipPath>
    <clipPath id="netClip"><rect x="0" y="0" width="355" height="304" rx="22"/></clipPath>
    <clipPath id="posterClip_202_296"><rect x="0" y="0" width="202" height="296" rx="18"/></clipPath>
    <clipPath id="posterClip_182_264"><rect x="0" y="0" width="182" height="264" rx="16"/></clipPath>
  </defs>
  <rect width="${W}" height="${H}" fill="${bg}"/>
  ${body}
</svg>`;
}

console.log(`Generating ${TOTAL_FRAMES} SVG frames...`);
for (let f = 0; f < TOTAL_FRAMES; f++) {
  const num = String(f).padStart(4, "0");
  writeFileSync(join(framesDir, `frame_${num}.svg`), renderFrame(f));
}

// Quick XML sanity check across sample frames from each scene
const sampleFrames = [0, 60, 120, 195, 240, 330, 420];
const checkPy = `
import xml.etree.ElementTree as ET
for idx in ${JSON.stringify(sampleFrames)}:
    ET.parse(f"${framesDir}/frame_{idx:04d}.svg")
print("XML validation passed for all sample frames.")
`;
execFileSync("python3", ["-c", checkPy], { stdio: "inherit" });

const outMp4 = join(root, "public/couchloop-ad.mp4");
console.log("Encoding MP4 video ad with FFmpeg...");
execFileSync(
  "ffmpeg",
  [
    "-y",
    "-framerate",
    String(FPS),
    "-i",
    join(framesDir, "frame_%04d.svg"),
    "-i",
    audioWav,
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-preset",
    "medium",
    "-crf",
    "18",
    "-c:a",
    "aac",
    "-b:a",
    "192k",
    "-shortest",
    "-movflags",
    "+faststart",
    outMp4,
  ],
  { stdio: "inherit" },
);

console.log(`Created ${outMp4}`);

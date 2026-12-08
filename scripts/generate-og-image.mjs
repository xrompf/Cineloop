import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tmpDir = "/tmp/couchloop_og_build";
rmSync(tmpDir, { recursive: true, force: true });
mkdirSync(tmpDir, { recursive: true });

const content = JSON.parse(readFileSync(join(root, "src/app/mornye-content.json"), "utf8"));
const COOKIE_PATH = content.shapes.cookie9;

const POSTERS = [
  { id: "dune2", url: "https://images.metahub.space/poster/medium/tt15239678/img", bg: "#7d4c2c" },
  { id: "aot", url: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx16498-73IhOXpJZiMF.jpg", bg: "#6c2f29" },
  { id: "interstellar", url: "https://images.metahub.space/poster/medium/tt0816692/img", bg: "#263c5a" },
  { id: "jjk", url: "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx113415-bbBWj4pEFseh.jpg", bg: "#2a2b4a" },
];

const posterB64 = {};
for (const p of POSTERS) {
  const raw = join(tmpDir, `${p.id}_raw`);
  const png = join(tmpDir, `${p.id}.png`);
  try {
    execFileSync("curl", ["-fsSL", "--max-time", "10", "-A", "Mozilla/5.0", "-o", raw, p.url]);
    execFileSync("convert", [raw, "-resize", "190x276^", "-gravity", "center", "-extent", "190x276", "-strip", png]);
  } catch {
    execFileSync("convert", ["-size", "190x276", `xc:${p.bg}`, png]);
  }
  if (existsSync(png)) posterB64[p.id] = readFileSync(png).toString("base64");
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <clipPath id="panelClip"><rect x="0" y="0" width="446" height="534" rx="30"/></clipPath>
    <clipPath id="pClip"><rect x="0" y="0" width="190" height="276" rx="16"/></clipPath>
  </defs>
  <rect width="1200" height="630" fill="#131313"/>

  <!-- Brand header -->
  <g transform="translate(72, 64)">
    <g transform="scale(0.46)">
      <path d="${COOKIE_PATH}" fill="#FFFFFF"/>
    </g>
    <text x="60" y="33" fill="#FFFFFF" font-family="Noto Sans" font-weight="700" font-size="28">CouchLoop</text>
  </g>

  <!-- Main Value Prop -->
  <text x="72" y="220" fill="#FFFFFF" font-family="Noto Sans Display" font-weight="700" font-size="60" letter-spacing="-1.4">Free Movies,</text>
  <text x="72" y="292" fill="#FFFFFF" font-family="Noto Sans Display" font-weight="700" font-size="60" letter-spacing="-1.4">TV Series &amp; Anime</text>
  <text x="72" y="364" fill="#C6C6C6" font-family="Noto Sans Display" font-weight="700" font-size="52" letter-spacing="-1">in Full HD · No Ads.</text>

  <!-- Feature tags -->
  <g transform="translate(72, 418)">
    <rect x="0" y="0" width="170" height="44" rx="22" fill="#FFFFFF"/>
    <text x="85" y="28" text-anchor="middle" fill="#131313" font-family="Noto Sans" font-weight="700" font-size="16">Zero Sign-Up</text>

    <rect x="184" y="0" width="154" height="44" rx="22" fill="#2A2A2A" stroke="#474747" stroke-width="1"/>
    <text x="261" y="28" text-anchor="middle" fill="#FFFFFF" font-family="Noto Sans" font-weight="700" font-size="16">Sub &amp; Dub</text>

    <rect x="352" y="0" width="214" height="44" rx="22" fill="#2A2A2A" stroke="#474747" stroke-width="1"/>
    <text x="459" y="28" text-anchor="middle" fill="#FFFFFF" font-family="Noto Sans" font-weight="700" font-size="16">40+ Languages</text>
  </g>

  <text x="72" y="556" fill="#919191" font-family="Noto Sans" font-weight="700" font-size="22">couchloop.co.uk</text>

  <!-- Right Poster Grid -->
  <g transform="translate(686, 48)">
    <rect x="0" y="0" width="446" height="534" rx="30" fill="#1B1B1B" stroke="#383838" stroke-width="1"/>
    <g clip-path="url(#panelClip)">
      <g transform="translate(24, 24)">
        <image href="data:image/png;base64,${posterB64.dune2 || ""}" x="0" y="0" width="190" height="276" clip-path="url(#pClip)"/>
      </g>
      <g transform="translate(232, -32)">
        <image href="data:image/png;base64,${posterB64.jjk || ""}" x="0" y="0" width="190" height="276" clip-path="url(#pClip)"/>
      </g>
      <g transform="translate(24, 318)">
        <image href="data:image/png;base64,${posterB64.aot || ""}" x="0" y="0" width="190" height="276" clip-path="url(#pClip)"/>
      </g>
      <g transform="translate(232, 262)">
        <image href="data:image/png;base64,${posterB64.interstellar || ""}" x="0" y="0" width="190" height="276" clip-path="url(#pClip)"/>
      </g>
    </g>
  </g>
</svg>`;

const ogSvg = join(tmpDir, "og.svg");
const ogOut = join(root, "public/og-image.png");
writeFileSync(ogSvg, svg, "utf8");
execFileSync("ffmpeg", ["-y", "-i", ogSvg, "-frames:v", "1", ogOut], { stdio: "inherit" });
rmSync(tmpDir, { recursive: true, force: true });
console.log(`Created ${ogOut}`);

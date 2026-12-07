import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const HOST = process.env.INDEXNOW_HOST || "couchloop.co.uk";
const KEY = process.env.INDEXNOW_KEY || "4e8a2c6b9f1d4a7e8b3c5d2f1a9e6b40";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

const sitemapXml = readFileSync(join(root, "public/sitemap.xml"), "utf8");
const urlList = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()).filter(Boolean);

if (urlList.length === 0) {
  console.error("No URLs found in public/sitemap.xml");
  process.exit(1);
}

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList,
};

console.log(`Submitting ${urlList.length} URLs to IndexNow for ${HOST}...`);

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload),
});

const text = await res.text();
if (res.ok || res.status === 202) {
  console.log(`IndexNow accepted submission (HTTP ${res.status}).`);
} else {
  console.error(`IndexNow returned HTTP ${res.status}: ${text || "(empty response)"}`);
  console.error(`Ensure ${KEY_LOCATION} is deployed and publicly reachable before running npm run indexnow.`);
  process.exitCode = 1;
}

// r520o: tells IndexNow (Bing, Yandex, Seznam, Naver; Bing's index also feeds ChatGPT search) that pages are new or changed.
// Run after a deploy: node build/indexnow.mjs https://cromaticstudios.com/journal/x/ ...  The key lives in site/indexnow.key and
// its file is served at the site root (build.mjs); IndexNow keys are public by design. Free, no account.
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const key = readFileSync(join(root, "site", "indexnow.key"), "utf8").trim();
const host = "cromaticstudios.com";
const urlList = process.argv.slice(2).filter((u) => u.startsWith(`https://${host}/`));
if (!urlList.length) { console.error("usage: node build/indexnow.mjs https://cromaticstudios.com/page/ ..."); process.exit(1); }
const r = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }) });
console.log(`[indexnow] ${urlList.length} URL(s): HTTP ${r.status} ${r.statusText}`);

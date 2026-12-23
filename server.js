// Cromatic Studios — Navigation Mode
// A small static server (precompressed brotli/gzip, long cache for hashed assets, range requests
// for video) plus one endpoint: POST /api/boarding, which emails the boarding pass to the studio
// and a copy to the passenger.
import http from "node:http";
import net from "node:net";
import https from "node:https";
import { readFileSync, readdirSync, statSync, appendFileSync, mkdirSync, createReadStream, openSync, readSync, closeSync } from "node:fs";
import { join, extname, dirname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import { createHash, timingSafeEqual } from "node:crypto";
import nodemailer from "nodemailer";
import { passHtml, passText, isLetter, letterSubject } from "./mail-template.js";
import { oneLine, multiLine, clientIp } from "./form-safety.js";
import { createCore30 } from "./core30/core30.mjs";
import { isInternalEmail } from "./ops/leads.mjs"; // who counts as us: one list, on the server only
import { createOps, isOps, PROPOSAL_SLUG_RE, PROPOSAL_FILE_RE } from "./ops/ops.mjs";
import { createProposalFeedback } from "./ops/proposal-feedback.mjs";

const APP_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT = process.env.PUBLIC_DIR || join(APP_DIR, "public");
// Let's Encrypt (certbot --webroot) drops its challenge files under <webroot>/.well-known/acme-challenge/
const ACME_DIRS = [...new Set([process.env.ACME_ROOT, APP_DIR].filter(Boolean))].map((d) => join(d, ".well-known", "acme-challenge"));
const PORT = Number(process.env.PORT || 8080);
const MAIL_TO = process.env.MAIL_TO || "hi@cromaticstudios.com";
const MAIL_FROM = process.env.MAIL_FROM || "Cromatic Air <hi@cromaticstudios.com>";

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".gif": "image/gif", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".webm": "video/webm", ".m4a": "audio/mp4", // polite-city: the radio's AAC fallback
  ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".opus": "audio/ogg", ".avif": "image/avif", // r303: audio types; .avif (beta's TASK-015 pictures; live has none, so a type only)
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2"
};
// r303: Polite City's radio (/assets/polite-radio/audio/*.webm) is Opus audio in WebM: audio/webm, not the films' video/webm
const typeFor = (url, ext) => (ext === ".webm" && url.includes("/polite-radio/") ? "audio/webm" : TYPES[ext]);
const COMPRESS = new Set([".html", ".js", ".css", ".svg", ".json", ".txt", ".xml", ".webmanifest", ".ico"]);

// TASK-051 + r401 (Mira's audit, finding 12; Daniel approved): the Content-Security-Policy ENFORCES since r401 (it ran
// report-only from 21 Oct with 0 violations). Sent on every HTML response of every host (live, beta, The Core, /ops,
// /proposals); violations land in a jsonl file next to the leads backup (POST /api/csp-report below). A response that
// brings its own policy (The Core's report page, the /ops offer preview) keeps it, and gets ours as report-only, as before.
// - scripts: our own files, the inline boot/consent snippets ('unsafe-inline' for now), gtag + GA4 after the cookie yes,
//   the OpenAI Ads pixel after the cookie yes (bzrcdn loads it, bzr receives its events)
// - styles: ours + inline (lottie, three and the pages set style attributes) + Google Fonts' CSS; fonts: ours + gstatic
// - images: ours, data: and blob: (canvas/WebGL snapshots, postcards), GA beacons, YouTube posters
// - media: ours + blob:; workers: ours + blob: (three/lottie helpers); frames: ours + youtube-nocookie
// - frame-ancestors 'self' (only our own pages may frame us; X-Frame-Options says the same to old browsers)
// - upgrade-insecure-requests (an http:// link left in old copy loads over https instead of being blocked)
const CSP_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://bzrcdn.openai.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com https://i.ytimg.com",
  "media-src 'self' blob:",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://bzr.openai.com https://bzrcdn.openai.com",
  "frame-src 'self' https://www.youtube-nocookie.com",
  "worker-src 'self' blob:",
  "child-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
  "report-uri /api/csp-report",
  "report-to csp"
];
const CSP = CSP_POLICY.join("; ");
// upgrade-insecure-requests only for visitors on https (Cloudflare says so in CF-Visitor; any other proxy in
// X-Forwarded-Proto). On a plain-http address (the app's own Bunnyshell host BETA_HOST2, which has no certificate, or
// a local `node server.js`) it would send every picture and script to an https:// that does not answer.
const CSP_PLAIN = CSP_POLICY.filter((d) => d !== "upgrade-insecure-requests").join("; ");
const viaHttps = (req) => /"scheme":"https"/.test(String(req.headers["cf-visitor"] || "")) || /^https$/i.test(String(req.headers["x-forwarded-proto"] || ""));
// The next step, sent alongside as Content-Security-Policy-Report-Only (it blocks nothing, it only reports): scripts
// without 'unsafe-inline'. Each page's inline <script> blocks are allowed by their sha256, computed here from the built
// page, and its inline event handlers (onsubmit="return false") by hash with 'unsafe-hashes'. When its reports stay at
// 0 for 14 days, this script-src replaces the one above. Browsers ignore frame-ancestors and upgrade-insecure-requests in
// a report-only policy and print a console error for them, so they are left out of this copy.
const CSP_RO_SKIP = new Set(["frame-ancestors 'self'", "upgrade-insecure-requests"]);
const sha256b64 = (t) => createHash("sha256").update(t, "utf8").digest("base64");
const EXEC_TYPE = /^(?:text\/javascript|application\/javascript|module)$/i;
function cspNextFor(html) {
  const scripts = new Set(), attrs = new Set();
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (/\bsrc\s*=/i.test(m[1])) continue;
    const t = /\btype\s*=\s*["']?([^"'\s>]+)/i.exec(m[1]);
    if (t && !EXEC_TYPE.test(t[1])) continue; // JSON-LD and other data blocks never run
    scripts.add(`'sha256-${sha256b64(m[2])}'`);
  }
  for (const m of html.matchAll(/<[a-z][^>]*>/gi)) for (const a of m[0].matchAll(/\son[a-z]+\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) attrs.add(`'sha256-${sha256b64(a[1] ?? a[2] ?? a[3])}'`);
  const src = ["'self'", ...scripts, ...(attrs.size ? ["'unsafe-hashes'", ...attrs] : []), "https://www.googletagmanager.com", "https://bzrcdn.openai.com"].join(" ");
  return CSP_POLICY.filter((d) => !CSP_RO_SKIP.has(d)).map((d) => (d.startsWith("script-src ") ? "script-src " + src : d)).join("; ");
}
// the old WordPress media pages (/wp-content/uploads/*.html) are not ours to vouch for: no policy there
const withCsp = (req, res) => {
  if (req.url.startsWith("/wp-content/uploads/") || req.url.startsWith("/testing/")) return; // r310: nor the clients' demos on beta (their own CDNs)
  if (req.url.startsWith("/client-resources/") || req.url === "/client-resources") return; // client resources bring their own policy (Google Fonts, Unsplash pictures; ops/client-resources.mjs)
  if (req.url.startsWith("/f/")) return; // TASK-142: /ops Fișiere brings its own policy (the sandbox); ours as report-only would only fill the CSP log
  const wh = res.writeHead;
  res.writeHead = function (code, a, b) {
    const h = a && typeof a === "object" ? a : b && typeof b === "object" ? b : null;
    const get = (k) => (h && (h[k] ?? h[k.toLowerCase()])) ?? this.getHeader(k);
    const put = (k, v) => { if (h) h[k] = v; else this.setHeader(k, v); };
    if (/^text\/html/i.test(String(get("Content-Type") || ""))) {
      if (get("Content-Security-Policy")) { if (!get("Content-Security-Policy-Report-Only")) put("Content-Security-Policy-Report-Only", CSP_POLICY.filter((d) => !CSP_RO_SKIP.has(d)).join("; ")); }
      else put("Content-Security-Policy", viaHttps(req) ? CSP : CSP_PLAIN);
      put("Reporting-Endpoints", 'csp="/api/csp-report"');
    }
    return wh.apply(this, arguments);
  };
};

// Text (html, js, css, ...) and small binaries live in memory, compressed once at start. r400 (Mira's audit, finding 9):
// binaries from 64 KB up (pictures, films) stay on disk and stream, with the same ETag as before (sha1 of the bytes,
// read in 1 MB chunks). Holding all ~540 MB in memory made one process ~575 MB RSS on a 1 GB box shared with the
// WordPress, so a graceful reload (old and new process side by side for a few seconds) did not fit; now ~240 MB at
// start (measured on the 29 Oct build).
const MEM_MAX = 64 * 1024;
const chunk = Buffer.allocUnsafe(1 << 20);
function sha1File(p) {
  const h = createHash("sha1"), fd = openSync(p, "r");
  try { for (let n; (n = readSync(fd, chunk, 0, chunk.length, null)) > 0;) h.update(chunk.subarray(0, n)); } finally { closeSync(fd); }
  return h.digest("base64url").slice(0, 16);
}
const files = new Map();
(function load(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { load(p); continue; }
    if (p.endsWith(".br") || p.endsWith(".gz")) continue;
    const ext = extname(p).toLowerCase(), url = "/" + p.slice(ROOT.length + 1).split("\\").join("/");
    const st = statSync(p), type = typeFor(url, ext) || "application/octet-stream", immutable = url.startsWith("/assets/");
    // r134h: big files (the old site's case-study PDF, long films) stay on disk and stream, ETag from size and time
    if (st.size > 8e6 && !COMPRESS.has(ext)) { files.set(url, { disk: p, size: st.size, type, immutable, etag: `"${st.size.toString(36)}-${Math.round(st.mtimeMs).toString(36)}"` }); continue; }
    if (st.size > MEM_MAX && !COMPRESS.has(ext)) { files.set(url, { disk: p, size: st.size, type, immutable, etag: `"${sha1File(p)}"` }); continue; }
    const buf = readFileSync(p);
    const f = { buf, type, immutable, etag: `"${createHash("sha1").update(buf).digest("base64url").slice(0, 16)}"` };
    if (COMPRESS.has(ext)) {
      // precompressed by the build; fall back to compressing here if a variant is missing
      try { f.br = readFileSync(p + ".br"); } catch { f.br = zlib.brotliCompressSync(buf); }
      try { f.gz = readFileSync(p + ".gz"); } catch { f.gz = zlib.gzipSync(buf); }
    }
    if (ext === ".html") f.cspNext = cspNextFor(buf.toString("utf8")); // r401: the stricter next-step policy, per page
    files.set(url, f);
  }
})(ROOT);
// r650: a link into a mod (/?mod=skywinter, /ro/?mod=skywinter) is answered with the home page's copy that carries that mod's
// sharing card (build/modcards.mjs). The copy is a file like any other (its own br, gzip and ETag, so no cache can mix the
// two), hung on the page it belongs to; its own address answers 404. The mod is read exactly as the page's head script does.
const MOD_COPY = /\/index\.mod-([a-z]+)\.html$/;
const modOf = (search) => (/[?&]mod=([a-z]+)/.exec(search) || [])[1];
for (const [url, f] of [...files]) {
  const m = MOD_COPY.exec(url); if (!m) continue;
  const page = files.get(url.slice(0, m.index) + "/index.html");
  if (page) (page.mods = page.mods || new Map()).set(m[1], f);
  files.delete(url);
}

const transport = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      name: process.env.SMTP_HELO || "cromaticstudios.com", // Google's relay checks the HELO domain
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined
    })
  : nodemailer.createTransport({ jsonTransport: true });
if (!process.env.SMTP_HOST) console.warn("[mail] SMTP_HOST is not set: emails are logged, not sent.");

// r267: The Core 3.0, the brand discovery tool, at /thecore30/<respondent>?t=<token> plus its API (core30/README.md).
// Answers are kept outside the release folder, like the leads, so a deploy never wipes them.
const CORE30_DATA = process.env.CORE30_DATA || [join(APP_DIR, "..", "..", "shared", "core30"), join(process.env.HOME || APP_DIR, "core30-data"), join(APP_DIR, "core30-data")]
  .find((d) => { try { mkdirSync(d, { recursive: true }); return true; } catch { return false; } });
const core30 = createCore30({
  dataDir: CORE30_DATA,
  distDir: join(APP_DIR, "core30", "www"),
  configDir: join(APP_DIR, "core30", "configs"),
  transport, mailTo: MAIL_TO, mailFrom: MAIL_FROM,
  adminKey: process.env.CORE30_ADMIN_KEY || process.env.LEADS_KEY,
});
const isCore30 = (u) => u === "/thecore30" || u.startsWith("/thecore30/") || u.startsWith("/thecore30?") || u.startsWith("/api/core30/");
console.log(`[core30] answers in ${CORE30_DATA}`);
console.log(`[core30] admin key from ${process.env.CORE30_ADMIN_KEY ? "CORE30_ADMIN_KEY" : process.env.LEADS_KEY ? "LEADS_KEY" : "nowhere"}`); // names the source, never the value

// TASK-124: "cromaticstudios.com ops", the password-protected mirror of the Cromatic Ops artifact (header of ops/ops.mjs).
// Served on cromaticstudios.com only (beta hosts redirect there); the data (snapshot, outbox, sessions, logins) lives outside the release, like the leads.
const OPS_DATA = process.env.OPS_DATA || [join(APP_DIR, "..", "..", "shared", "ops-data"), join(process.env.HOME || APP_DIR, "ops-data"), join(APP_DIR, "ops-data")]
  .find((d) => { try { mkdirSync(d, { recursive: true }); return true; } catch { return false; } });
let opsKeyOk = () => false; // set below, once keyOk exists (the same constant-time compare as the CSP stats key)
const ops = createOps({
  dataDir: OPS_DATA, wwwDir: join(APP_DIR, "ops", "www"), transport, mailFrom: MAIL_FROM, smtpConfigured: !!process.env.SMTP_HOST,
  bridgeKeyOk: (k) => opsKeyOk(k), leadsDirs: () => LEADS_DIRS,
});
console.log(`[ops] data in ${OPS_DATA}`);

// a gentle rate limit: 5 passes per address per 15 minutes
const hits = new Map();
const limited = (ip) => {
  const now = Date.now(), list = (hits.get(ip) || []).filter((t) => now - t < 15 * 60e3);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// every field is one line with no control characters (they end up in mail headers); only the message keeps its line breaks
const str = oneLine;
const WORLDS = ["winter", "stellar-dark", "stellar-light"];
function clean(b) {
  return {
    ref: str(b.ref, 12).replace(/[^A-Z0-9]/gi, "") || "CS00000",
    name: str(b.name, 120), first: str(b.first, 60), email: str(b.email, 160), phone: str(b.phone, 40), msg: multiLine(b.msg, 2000),
    date: str(b.date, 20), time: str(b.time, 8), flight: str(b.flight, 12), klass: str(b.klass, 30), boarding: str(b.boarding, 40),
    biz: str(b.biz, 40), when: str(b.when, 40), seat: "1A", gate: "9", terminal: "Coffee", lang: b.lang === "ro" ? "ro" : "en", // beta 3.48 r217: the passenger's e-mail in Romanian from the Romanian website
    dreams: Array.isArray(b.dreams) ? b.dreams.slice(0, 6).map((d) => str(d, 40)).filter(Boolean) : [],
    stops: Array.isArray(b.stops) ? b.stops.slice(0, 6).map((s) => [str(s?.[0], 4), str(s?.[1], 30)]) : [],
    // r285 (TASK-122): the ads landing page and the campaign the lead came from, kept with the lead and shown to the studio
    lp: str(b.lp, 60), lp_v: str(b.lp_v, 2),
    // r561b (the landing blueprint, measurement by position): the ask that opened the pass on a street page (lp_pos, its
    // data-lp-cta name, e.g. "contact-hero"), the first ask of the visit, and whether "Branding" was ticked by the page
    lp_pos: str(b.lp_pos, 40).replace(/[^a-z0-9-]/gi, ""), lp_first_pos: str(b.lp_first_pos, 40).replace(/[^a-z0-9-]/gi, ""), dreams_prefilled: str(b.dreams_prefilled, 1) === "1" ? 1 : 0,
    // TASK-144 (T5): the page the pass was sent from, its path only, so the store can say where leads come from without any cookie
    page: /^\/[\w\-./%]*$/.test(str(b.page, 120)) ? str(b.page, 120) : "",
    // r652: the world of the home page it was sent from, one of these words or nothing, and whether the visit came by a
    // friend's name link (1 or nothing; the name itself never leaves the browser)
    ...(WORLDS.includes(b.world) ? { world: b.world } : {}), ...(b.name_link === 1 ? { name_link: 1 } : {}),
    utm: Object.fromEntries(["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"].map((k) => [k, str(b[k], 120)]).filter(([, v]) => v))
  };
}

// r134h: every message is also kept on the server (one JSON line per message), outside the release folder so a deploy
// never wipes it: LEADS_DIR, else the app's shared folder, else the pm2 home. Email stays the main channel.
const LEADS_DIRS = [process.env.LEADS_DIR, join(APP_DIR, "..", "..", "shared"), process.env.HOME, APP_DIR].filter(Boolean);
function keepLead(t, ip) {
  const line = JSON.stringify({ at: new Date().toISOString(), ip, ...t }) + "\n";
  for (const d of LEADS_DIRS) {
    try { mkdirSync(d, { recursive: true }); appendFileSync(join(d, "cromatic-leads.jsonl"), line, { mode: 0o600 }); return join(d, "cromatic-leads.jsonl"); } catch {}
  }
  console.error("[lead] could not be saved anywhere:", line.trim());
  return null;
}
const INTERNAL_IPS = (process.env.INTERNAL_IPS || "188.26.55.18").split(",").map((x) => x.trim()).filter(Boolean);
let lastMail = null; // the last send, for /healthz (no addresses, no secrets)

// r149b: OpenAI Ads Conversions API (server side). A sent boarding pass is also reported as "lead_created", with the
// same id as the browser pixel ("lead_" + ref, so OpenAI counts it once), and only when the visitor said yes on the
// cookie card (cookie cz-consent=yes2): only that a lead happened, nothing of what was written. The key lives in the
// server's environment (Bunnyshell secret OAI_CONVERSIONS_KEY), never in the repo. At start a validate_only event
// (counted nowhere) checks the key; /healthz shows the result as oai: "ok" / "off" / "error <status>".
const OAI_KEY = String(process.env.OAI_CONVERSIONS_KEY || "").trim().replace(/^Bearer\s+/i, ""); // a pasted space, newline or "Bearer " does not break it
const OAI_PIXEL = process.env.OAI_PIXEL_ID || "8Kok98JE9jNE1Va2uAQwDG";
let oaiState = OAI_KEY ? "checking" : "off";
function oaiPost(events, validateOnly) {
  return new Promise((resolve) => {
    const body = JSON.stringify({ validate_only: !!validateOnly, events });
    const r = https.request({ host: "bzr.openai.com", path: `/v1/events?pid=${encodeURIComponent(OAI_PIXEL)}`, method: "POST", timeout: 8000,
      headers: { Authorization: `Bearer ${OAI_KEY}`, "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) } }, (x) => {
      let t = ""; x.on("data", (c) => { if (t.length < 2000) t += c; }); x.on("end", () => resolve({ status: x.statusCode, text: t }));
    });
    r.on("timeout", () => r.destroy(new Error("timeout")));
    r.on("error", (e) => resolve({ status: 0, text: e.message }));
    r.end(body);
  });
}
const oaiEvent = (id, url) => ({ id, type: "lead_created", timestamp_ms: Date.now(), source_url: url, action_source: "web", data: { type: "customer_action" } });
if (OAI_KEY) oaiPost([oaiEvent("check_" + Date.now(), "https://cromaticstudios.com/")], true).then((x) => {
  oaiState = x.status >= 200 && x.status < 300 ? "ok" : `error ${x.status}`;
  if (oaiState !== "ok") console.error("[oai] check", x.status, String(x.text).slice(0, 200));
});
function oaiLead(req, ref) {
  if (!OAI_KEY || !ref) return;
  if (!/(?:^|;\s*)cz-consent=yes2(?:;|$)/.test(String(req.headers.cookie || ""))) return;
  let url = "https://cromaticstudios.com/";
  try { const u = new URL(String(req.headers.referer || "")); if (/cromaticstudios\.com$/.test(u.hostname)) url = u.origin + u.pathname; } catch {}
  oaiPost([oaiEvent("lead_" + ref, url)], false).then((x) => { if (x.status < 200 || x.status >= 300) { oaiState = `error ${x.status}`; console.error("[oai] lead", x.status, String(x.text).slice(0, 200)); } });
}
const LETTER_FROM = { name: "Cromatic Studios", address: (/<([^<>]+)>/.exec(MAIL_FROM) || [])[1] || MAIL_FROM }; // r653: a letter comes from the studio, not from Cromatic Air; the same address
const SUBJECT_TAG = process.env.MAIL_SUBJECT_TAG || "[mesaj de pe site!!]";

async function boarding(req, res, tag = SUBJECT_TAG) {
  let body = "";
  for await (const chunk of req) { body += chunk; if (body.length > 32e3) return send(res, 413, { ok: false }); }
  let b;
  try { b = JSON.parse(body); } catch { return send(res, 400, { ok: false }); }
  if (b.company_site) return send(res, 200, { ok: true }); // the honeypot caught a bot: pretend all is well
  const ip = clientIp(req); // never the client's own X-Forwarded-For: see form-safety.js
  if (limited(ip)) return send(res, 429, { ok: false });
  const t = clean(b);
  if (!t.name || !EMAIL_RE.test(t.email) || t.phone.replace(/\D/g, "").length < 6) return send(res, 422, { ok: false }); // r309: the phone is required (Daniel, 26 Oct)
  const internal = isInternalEmail(t.email); // our own test: mails and the file as usual, but no lead is reported anywhere
  const kept = keepLead(internal ? { ...t, internal: true } : t, ip);
  const mark = internal ? { internal: true } : {};
  try {
    await transport.sendMail({
      from: MAIL_FROM, to: MAIL_TO, replyTo: { name: t.name, address: t.email }, // as an object: the name can never be read as more addresses
      subject: `${tag} \u2708 Boarding pass ${t.ref} \u00B7 ${t.name}${t.biz ? " \u00B7 " + t.biz : ""}${isLetter(t) ? " \u00B7 letter" : ""}`, // r653: the word comes last, the tag and the reference stay where a filter looks for them
      html: passHtml(t, "studio"), text: passText(t, "studio")
    });
    await transport.sendMail({
      from: isLetter(t) ? LETTER_FROM : MAIL_FROM, to: { name: t.name, address: t.email }, replyTo: MAIL_TO,
      subject: isLetter(t) ? letterSubject(t) : t.lang === "ro" ? `Boarding pass-ul tău spre Olari 9 \u00B7 ${t.ref}` : `Your boarding pass to Olari 9 \u00B7 ${t.ref}`,
      html: passHtml(t, "passenger"), text: passText(t, "passenger")
    });
    lastMail = { at: new Date().toISOString(), error: null };
    if (!internal) oaiLead(req, t.ref); // r149b
    return send(res, 200, { ok: true, ref: t.ref, ...mark });
  } catch (e) {
    console.error("[mail]", e.message);
    lastMail = { at: new Date().toISOString(), error: String(e.response || e.message || e).replace(/[\w.+-]+@[\w.-]+/g, "<email>").slice(0, 300), code: e.responseCode || e.code || null };
    // the message is safe on the server: the visitor gets their confirmation, the studio reads it from the file
    if (kept && !internal) oaiLead(req, t.ref); // r149b
    return kept ? send(res, 200, { ok: true, ref: t.ref, mail: false, ...mark }) : send(res, 502, { ok: false });
  }
}

function send(res, code, obj) {
  const s = JSON.stringify(obj);
  res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store", "Content-Length": Buffer.byteLength(s) });
  res.end(s);
}

const OLD_WP = process.env.OLD_WP_UPLOADS || "/var/www/cromatics_26/app/wp-content/uploads";
const OLD_OK = /\.(html?|png|jpe?g|gif|webp|svg|css|js|pdf|mp4|webm|woff2?|ico)$/i;
function oldWp(req, res, path) {
  const rel = path.slice("/wp-content/uploads/".length), ext = extname(path).toLowerCase();
  if (!OLD_OK.test(path) || rel.includes("..")) return false;
  const full = join(OLD_WP, rel);
  if (!full.startsWith(OLD_WP + "/")) return false;
  let st; try { st = statSync(full); } catch { return false; }
  if (!st.isFile()) return false;
  const headers = { "Content-Type": TYPES[ext] || (ext === ".htm" ? TYPES[".html"] : ext === ".pdf" ? "application/pdf" : ext === ".woff" ? "font/woff" : "application/octet-stream"), "Content-Length": st.size, "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" };
  if (/\.html?$/.test(ext)) headers["X-Robots-Tag"] = "noindex, nofollow";
  res.writeHead(200, headers);
  if (req.method === "HEAD") { res.end(); return true; }
  createReadStream(full).on("error", () => res.destroy()).pipe(res);
  return true;
}

function serve(req, res) {
  let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  path = normalize(path).replace(/\\/g, "/");
  // r131: /index.html and /site/index.html are the same pages as / and /site/: one address each
  if (/\/index\.html$/.test(path)) {
    res.writeHead(301, { Location: path.slice(0, -10) + (req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "") });
    return res.end();
  }
  if (path.endsWith("/")) path += "index.html";
  // one page: "/" is the site, anything else unknown is a real 404 (no soft 404s for search engines)
  if (!path.endsWith("/") && !extname(path) && files.has(path + "/index.html")) {
    res.writeHead(301, { Location: path + "/" + (req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : "") });
    return res.end();
  }
  let f = files.get(path), status = 200;
  // r135f: files from the old WordPress media library (offers, brand hubs as .html, and what they use) are read on
  // request from the WordPress folder still on this server; never loaded at start, never crashing the site
  if (!f && path.startsWith("/wp-content/uploads/")) { try { if (oldWp(req, res, path)) return; } catch (e) { console.error("[old-wp]", e.message); } }
  if (!f) { f = (path.startsWith("/ro/") && files.get("/ro/404.html")) || files.get("/404.html"); status = 404; } // r480: the Romanian 404 for /ro/...
  if (!f) { res.writeHead(404, { "Content-Type": "text/plain" }); return res.end("Not found"); }
  if (f.mods) f = f.mods.get(modOf(new URL(req.url, "http://x").search)) || f; // r650
  const headers = {
    "Content-Type": f.type,
    "Cache-Control": f.immutable ? "public, max-age=31536000, immutable" : "public, max-age=0, must-revalidate",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    // r382 (Mira's audit, finding 12; Daniel approved): HSTS covers the subdomains (no preload yet), the page gets its own
    // browsing context group (COOP), and no page may ask for the location. The subdomains answering on 29 Oct (beta,
    // www, drive, staging, stagiing, staging1, webmail, cpanel, webdisk, www.eventlocation) all have valid certificates
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    "Cross-Origin-Opener-Policy": "same-origin",
    "X-Frame-Options": "SAMEORIGIN",
    "Permissions-Policy": "camera=(), microphone=(), payment=(), usb=(), geolocation=()",
    "Vary": "Accept-Encoding",
    "ETag": f.etag
  };
  if (f.cspNext) headers["Content-Security-Policy-Report-Only"] = f.cspNext; // r401
  // r140: private client reports: never indexed, never cached by Cloudflare, no referrer leaving the page
  // r322: and the internal process deck (/prezentare/proces-<code>/), the same way
  // r382 (Daniel, 29 Oct): /onboarding/ (and its Romanian copy) stays open to people and its links are followed, but it is
  // kept out of search (the page says so too, and it left the sitemap and llms.txt)
  if (/^\/(?:ro\/)?onboarding\/(?:index\.html)?$/.test(path)) headers["X-Robots-Tag"] = "noindex, follow";
  if (path.startsWith("/rapoarte/") || path.startsWith("/prezentare/") || /^\/(?:ro\/)?streetindex\//.test(path)) { headers["X-Robots-Tag"] = "noindex, nofollow, noarchive"; headers["Cache-Control"] = "private, no-store"; headers["Referrer-Policy"] = "no-referrer"; }
  if (status === 404) headers["Cache-Control"] = "no-store";
  else if (req.headers["if-none-match"] === f.etag) { res.writeHead(304, headers); return res.end(); }
  if (f.disk) {
    const total = f.size, rg = status === 200 && req.headers.range && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    let start = 0, end = total - 1, code = status;
    if (rg) {
      start = rg[1] ? Number(rg[1]) : total - Number(rg[2]); end = rg[1] && rg[2] ? Math.min(Number(rg[2]), total - 1) : total - 1;
      if (start >= total || start < 0 || start > end) { res.writeHead(416, { "Content-Range": `bytes */${total}` }); return res.end(); }
      code = 206; headers["Content-Range"] = `bytes ${start}-${end}/${total}`;
    }
    headers["Accept-Ranges"] = "bytes"; headers["Content-Length"] = end - start + 1;
    res.writeHead(code, headers);
    if (req.method === "HEAD") return res.end();
    return void createReadStream(f.disk, { start, end }).on("error", () => res.destroy()).pipe(res);
  }
  const ae = String(req.headers["accept-encoding"] || "");
  let buf = f.buf;
  if (f.br && /\bbr\b/.test(ae)) { buf = f.br; headers["Content-Encoding"] = "br"; }
  else if (f.gz && /\bgzip\b/.test(ae)) { buf = f.gz; headers["Content-Encoding"] = "gzip"; }
  // video wants byte ranges (Safari will not play without them)
  const range = status === 200 && !headers["Content-Encoding"] && req.headers.range && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
  if (range) {
    const total = buf.length, start = range[1] ? Number(range[1]) : total - Number(range[2]), end = range[1] && range[2] ? Math.min(Number(range[2]), total - 1) : total - 1;
    if (start >= total || start < 0 || start > end) { res.writeHead(416, { "Content-Range": `bytes */${total}` }); return res.end(); }
    res.writeHead(206, { ...headers, "Accept-Ranges": "bytes", "Content-Range": `bytes ${start}-${end}/${total}`, "Content-Length": end - start + 1 });
    return res.end(req.method === "HEAD" ? undefined : buf.subarray(start, end + 1));
  }
  headers["Accept-Ranges"] = "bytes";
  headers["Content-Length"] = buf.length;
  res.writeHead(status, headers);
  res.end(req.method === "HEAD" ? undefined : buf);
}

function acme(req, res) {
  const token = req.url.slice("/.well-known/acme-challenge/".length).split("?")[0];
  if (/^[A-Za-z0-9_-]+$/.test(token)) {
    for (const dir of ACME_DIRS) {
      try {
        const body = readFileSync(join(dir, token));
        res.writeHead(200, { "Content-Type": "text/plain", "Cache-Control": "no-store" });
        return res.end(body);
      } catch {}
    }
  }
  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not found");
}

// r169 (Daniel): beta 2.0 (branch nav2) on its own address, apart from the live site: built by the deploy into
// public-beta beside the release, read from disk per request (nothing of it held in memory, so the live site's
// memory stays as it is), never indexed, no analytics (built without GA), its boarding passes marked [beta 2.0]
const BETA_HOST = process.env.BETA_HOST ?? "beta.cromaticstudios.com";
// r169c: and, until beta. points here, on the app's own Bunnyshell address (http only: it has no certificate)
const BETA_HOSTS = new Set([BETA_HOST, process.env.BETA_HOST2 ?? "cromaticdrive6abd2eab8b05b.cloud.bunnyroute.com"].filter(Boolean));
const BETA_ROOT = process.env.BETA_DIR || join(APP_DIR, "public-beta");
const BETA_PAGES = join(APP_DIR, "beta-pages"); // r310: client demos served on the beta hosts only
const statOr = (p) => { try { return statSync(p); } catch { return null; } };
// r312: /proposals/<client>-<code>/<file>.html, client proposals and offers (Daniel, 27 Oct: "un folder proposals", on live).
// Served as is from proposals/ in the release (never in the build, the sitemap or the menus), private like /rapoarte/:
// noindex, no-store, no referrer. Only files: a folder without its file name is a 404, so the code in the name stays the key.
// TASK-135: offers made in /ops are published by the bridge (POST /api/ops/bridge/proposal) into <OPS_DATA>/proposals, no deploy:
// the repo's folder first, then the data dir, same headers. The data dir only ever holds <slug>/<file>.html (checked again here).
const PROPOSALS = join(APP_DIR, "proposals"), PROPOSALS_DATA = join(OPS_DATA, "proposals");
// r541: stars and comments on a proposal page (Daniel, 14 Dec: the Two Minutes coffee proposals), see ops/proposal-feedback.mjs
const proposalFeedback = createProposalFeedback({ dataDir: OPS_DATA, proposalDirs: [PROPOSALS, PROPOSALS_DATA], transport, mailFrom: MAIL_FROM, mailTo: MAIL_TO });
function proposals(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405); return res.end(); }
  let path; try { path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/\\/g, "/"); } catch { res.writeHead(400); return res.end(); }
  const rel = path.slice("/proposals".length);
  let full = join(PROPOSALS, rel), st = full.startsWith(PROPOSALS + "/") ? statOr(full) : null;
  if (!st || !st.isFile()) {
    const m = /^\/([^/]+)\/([^/]+)$/.exec(rel);
    if (m && PROPOSAL_SLUG_RE.test(m[1]) && PROPOSAL_FILE_RE.test(m[2])) { full = join(PROPOSALS_DATA, m[1], m[2].toLowerCase()); /* the bridge writes lowercase names: an old "-offer-EN.html" link still works */ st = statOr(full); }
  }
  if (!st || !st.isFile()) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" }); return res.end("Not found"); }
  const ext = extname(full).toLowerCase();
  res.writeHead(200, { "Content-Type": typeFor(path, ext) || "application/octet-stream", "Content-Length": st.size, "X-Robots-Tag": "noindex, nofollow, noarchive", "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff" });
  if (req.method === "HEAD") return res.end();
  createReadStream(full).on("error", () => res.destroy()).pipe(res);
}
// r401: beta's pages are read from disk per request; their next-step policy is computed once per file version
const betaCsp = new Map();
function betaCspNext(full, st) {
  const k = `${st.size}-${st.mtimeMs}`, c = betaCsp.get(full);
  if (c && c.k === k) return c.v;
  let v = null; try { v = cspNextFor(readFileSync(full, "utf8")); } catch {}
  if (betaCsp.size > 2000) betaCsp.clear();
  betaCsp.set(full, { k, v });
  return v;
}
function serveBeta(req, res) {
  const u = new URL(req.url, "http://x");
  let path;
  try { path = normalize(decodeURIComponent(u.pathname)).replace(/\\/g, "/"); } catch { res.writeHead(400); return res.end(); }
  if (path === "/robots.txt") { res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache" }); return res.end("User-agent: *\nDisallow: /\n"); }
  { const hm = homeMove(path, u.search); if (hm) { res.writeHead(301, { Location: hm }); return res.end(); } } // r356
  if (/\/index\.html$/.test(path)) { res.writeHead(301, { Location: path.slice(0, -10) + u.search }); return res.end(); }
  if (path.endsWith("/")) path += "index.html";
  let full = join(BETA_ROOT, path), st = full.startsWith(BETA_ROOT + "/") ? statOr(full) : null, status = 200;
  // r310: client demos that live on beta only (beta-pages/, never in the live build, noindex like all of beta)
  if (!st) { const bp = join(BETA_PAGES, path), bs = bp.startsWith(BETA_PAGES + "/") ? statOr(bp) : null; if (bs?.isFile()) { full = bp; st = bs; } else if (bs?.isDirectory()) { res.writeHead(301, { Location: path + "/" + u.search }); return res.end(); } }
  if (st?.isDirectory() || (!st && !extname(path) && statOr(full + "/index.html"))) { res.writeHead(301, { Location: path + "/" + u.search }); return res.end(); }
  // r650: the mods' sharing cards, as in serve() above
  if (MOD_COPY.test(path)) st = null;
  else if (st?.isFile() && path.endsWith("/index.html")) { const m = modOf(u.search), mf = m && join(BETA_ROOT, path.slice(0, -10), `index.mod-${m}.html`), ms = mf && statOr(mf); if (ms?.isFile()) { full = mf; st = ms; } }
  if (!st) { full = join(BETA_ROOT, "404.html"); st = statOr(full); status = 404; }
  if (!st) { res.writeHead(503, { "Content-Type": "text/plain; charset=utf-8", "Retry-After": "120" }); return res.end("beta 2.0 is not built yet"); }
  const ext = extname(full).toLowerCase(), immutable = status === 200 && path.startsWith("/assets/");
  const headers = { "Content-Type": typeFor(path, ext) || "application/octet-stream", "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "no-cache", "X-Robots-Tag": "noindex, nofollow", "X-Content-Type-Options": "nosniff", "X-Frame-Options": "SAMEORIGIN", "Vary": "Accept-Encoding" };
  if (ext === ".html") { const ro = betaCspNext(full, st); if (ro) headers["Content-Security-Policy-Report-Only"] = ro; } // r401
  let file = full, size = st.size;
  if (COMPRESS.has(ext)) {
    const ae = String(req.headers["accept-encoding"] || "");
    for (const [k, e] of [["br", ".br"], ["gzip", ".gz"]]) { const z = ae.includes(k) && statOr(full + e); if (z) { file = full + e; size = z.size; headers["Content-Encoding"] = k; break; } }
  }
  let start = 0, end = size - 1, code = status;
  const rg = status === 200 && !headers["Content-Encoding"] && req.headers.range && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
  if (rg) {
    start = rg[1] ? Number(rg[1]) : size - Number(rg[2]); end = rg[1] && rg[2] ? Math.min(Number(rg[2]), size - 1) : size - 1;
    if (start >= size || start < 0 || start > end) { res.writeHead(416, { "Content-Range": `bytes */${size}` }); return res.end(); }
    code = 206; headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
  }
  if (!headers["Content-Encoding"]) headers["Accept-Ranges"] = "bytes";
  headers["Content-Length"] = end - start + 1;
  res.writeHead(code, headers);
  if (req.method === "HEAD") return res.end();
  createReadStream(file, { start, end }).on("error", () => res.destroy()).pipe(res);
}

// r133: moving to cromaticstudios.com. Set PRIMARY_HOST=cromaticstudios.com (and SITE_URL) on the day the domain
// points here: every other host of ours (drive., www.) answers with a permanent redirect to it. The old WordPress
// addresses keep working: each project page goes to its case study, contact and services to their sections, and
// test pages, author archives and the feed are gone for good (410).
const PRIMARY_HOST = process.env.PRIMARY_HOST ?? "cromaticstudios.com";
const OLD = {
  // Daniel 15 Dec: the short link for the Christmas party invitations (the page itself lives under /proposals/)
  "/craciun/": "/proposals/craciun-2026-6f4362ea06/index.html",
  // r514 (Daniel 8 Dec: "Da, cele 15"): the old blog's articles, back as the journal (site/journal/)
  "/blog/": "/journal/", "/blog-cromatic/": "/journal/", "/category/honest-friday/": "/journal/", "/category/design/": "/journal/", "/category/creatives/": "/journal/", "/category/inspiration/": "/journal/", "/category/uncategorized/": "/journal/", "/cum-tragi-linie-dupa-un-an-ca-asta/": "/ro/jurnal/cum-tragi-linie-2020/", "/us-in-2021/": "/ro/jurnal/cum-tragi-linie-2020/", "/ghid-de-supravetuire-al-unei-agentii-creative-pe-perioada-de-pandemie-si-de-economie-incerta/": "/ro/jurnal/ghid-agentie-creativa-pandemie/", "/ghid-de-supravietuire-al-unei-agentii-creative-pe-perioada-de-pandemie-si-de-economie-incerta/": "/ro/jurnal/ghid-agentie-creativa-pandemie/", "/2020/07/27/ghid-de-supravietuire-al-unei-agentii-creative-pe-perioada-de-pandemie-si-de-economie-incerta/": "/ro/jurnal/ghid-agentie-creativa-pandemie/", "/honest-friday-lets-talk-about-the-moments-when-youre-not-inspired/": "/journal/honest-friday-not-inspired/", "/cristian-stoicescu-despre-antreprenoriat-creativ-facut-cu-pasiune/": "/ro/jurnal/cristian-stoicescu-antreprenoriat-creativ/", "/honest-friday-artist-mentality-versus-client-oriented-mentality/": "/journal/honest-friday-artist-vs-client/", "/french-toast-or-friganele-a-french-intern-in-bucharest/": "/journal/french-toast-or-friganele/", "/honest-friday-why-consumers-dont-hate-ads-but-bad-ads/": "/journal/honest-friday-bad-ads/", "/from-newbie-to-queen-bee-my-internship-in-a-romanian-agency/": "/journal/newbie-to-queen-bee/", "/junior-in-a-creative-industry-what-should-i-do/": "/journal/honest-friday-junior-creative/", "/slack-it-like-its-not/": "/journal/slack-it-like-its-not/", "/the-importance-of-being-part-of-a-healthy-work-environment/": "/journal/healthy-work-environment/", "/iqads-cand-iese-buticul-de-creatie-din-fundatie-de/": "/ro/jurnal/iqads-buticul-de-creatie/",
  "/site.xml": "/sitemap.xml", "/proiecte/": "/ro/proiecte/", "/servicii/": "/ro/#services", "/contact/": "/#contact", "/ro/contact/": "/ro/#contact", "/avi-garden/": "/ro/#work", "/proiecte/7-oale/": "/ro/#work",
  "/proiecte/help4brain/": "/ro/proiecte/help-4-brain/", "/proiecte/sip/": "/ro/proiecte/sip-coffee-wine/",
  // r138a (Daniel): the old Slow Coffee page (written in English) and its short address go to the rebuilt English page
  "/proiecte/slow-coffee-festival-history/": "/work/slow-coffee-festival/", "/scf/": "/work/slow-coffee-festival/",
  "/proiecte/slow/": "/ro/proiecte/slow-coffee-festival/",
  "/proiecte/yoshy-izakaya/": "/ro/proiecte/yoshi-izakaya/", "/proiecte/arca/": "/ro/proiecte/arca-resort/",
  // r139c (N46): the Witanalytica page's address now spells the brand
  "/work/witanalitica/": "/work/witanalytica/", "/ro/proiecte/witanalitica/": "/ro/proiecte/witanalytica/",
  // r480 (Nov audit): /contact/ keeps the language it is asked in: English to the English contact, /ro/contact/ to the
  // Romanian one (it sent everyone to /ro/#contact)
  // r480 (Nov audit; Daniel 10 Nov: "/services/ redirect"): the folders above the service and industry pages answer:
  // services go to the home's services, industries to the work hub, street by street
  "/services/": "/#services", "/ro/servicii/": "/ro/#services", "/industries/": "/work/", "/ro/industrii/": "/ro/proiecte/",
  // r491 (SEO plan, 5 Dec; Daniel: "pe live direct"): the old WordPress addresses still in the Wayback archive that
  // gave 404. Renamed case studies go to their case, the old service and category pages to today's service pages,
  // the people pages to the team, old portfolio items without a case today to the work hub
  "/work/sip/": "/work/sip-coffee-wine/", "/work/artisan/": "/work/artisan-coffee-gear/", "/work/tech-bank/": "/work/techventures-bank/",
  "/work/slow-coffee-fest-2021/": "/work/slow-coffee-festival/", "/slow-coffee-festival/": "/work/slow-coffee-festival/", "/rdw/": "/work/rdw-2023/",
  "/about/": "/team/", "/the-team/": "/team/", "/the-company-cromatic-studios/": "/team/", "/daniel/": "/team/", "/ana/": "/team/", "/razvan/": "/team/",
  "/portfolio/": "/work/", "/case-studies/": "/work/", "/case-study-bunnyshell/": "/journal/case-study-bunnyshell/",
  "/branding-design-cromatic-studios/": "/services/brand-identity/", "/brand-architects/": "/services/brand-strategy/",
  "/portfolio_category/branding/": "/services/brand-identity/", "/portfolio_category/publishing-print/": "/services/brand-identity/",
  "/portfolio_category/video-production/": "/services/video-production/", "/portfolio_category/animation/": "/services/video-production/", "/animated-columns/video-production/": "/services/video-production/",
  "/portfolio_category/web-app-design-ui/": "/services/websites-apps/", "/portfolio_category/web-app-development/": "/services/websites-apps/",
  "/portfolio_category/web-app-ui-design/": "/services/websites-apps/", "/portfolio_category/web-design-and-development/": "/services/websites-apps/",
  "/tab_slider/audit/": "/services/brand-strategy/", "/tab_slider/creative-concept/": "/services/brand-identity/", "/tab_slider/building-testing/": "/services/websites-apps/",
  "/contact-the-studios/": "/#contact", "/contacts-page/": "/#contact"
};
// r491: old portfolio items (top level, /portfolio/, /portofoliu/, /work/) whose client has no case page today: the work hub.
// A /portofoliu/<slug>/ or /portfolio/<slug>/ with a case page today goes to that case
const OLD_WORK = new Set("ace-custom apan aubergine avizierul-meu bibliopolis crosspoint direct-booking dr-ronny eastcom fox-in-a-box full-truck-logistic gadgetway-2 imobiliare-herastrau laistung mirabai-jewellry nordis origo patchouli smart-driving zip-up".split(" "));
const OLD_TOP_WORK = new Set("crosspoint gadgetway origo casa-roma blaga-events floreasca-residence puskin-11 imobiliare-herastrau-website alina-cotta sauvage bracelona-go redis-market-varianta-1".split(" "));
// r356 (Daniel, 28 Oct: "Poți face mutarea direct pe live"): the website is the home page, the 3D map lives at /city/.
// /site/ goes home for good; an old deep link into the map (a parameter the map reads, or a campaign link from the
// stories and QR codes, which all landed on the map) still lands in the map, its query kept. A bare click id
// (fbclid, gclid: added by Facebook and Google to ANY link) does not: it stays on the home page
const CITY_Q = /(?:^|&)(?:map|drive|intro|nointro|welcome|boarding|onb|world|place|stop|go|work|noreflect|nomerge|bench)(?:[=&]|$)/i;
function homeMove(pathname, search) {
  if (/^\/site(?:\/(?:index\.html)?)?$/.test(pathname)) return "/" + search;
  if (pathname === "/" && search.length > 1 && CITY_Q.test(search.slice(1))) return "/city/" + search;
  return null;
}
// r491: + the old proposals, test and shop pages, testimonials and the login (gone for good)
const GONE = /^\/(?:testestes|online-core-beta|author\/[^/]+|feed|feed-2|comments\/feed|wp-sitemap[^/]*\.xml|sitemap_index\.xml|xmlrpc\.php|wp-login\.php|(?:apan|ftl|pwr|the-concept|the-north)-proposal|cart|shop|sample-page|scroll-test|slide-1|info-box|file-handling|nam-iaculis-nisi-at-nulla|landing-page-ih|portofolio-loading|check-me-out|alina-2|cromatic-homepage\/[^/]+|testimonial\/[^/]+|its-so-on-and-its-coming-soon)\/?$/;
// the new address of an old WordPress page (or null)
function oldTarget(pathname) {
  let p = pathname;
  if (!p.endsWith("/") && !/\.[a-z0-9]+$/i.test(p)) p += "/";
  let to = OLD[p];
  if (!to) { const m = /^\/proiecte\/([\w-]+)\/$/.exec(p); if (m && files.has(`/ro/proiecte/${m[1]}/index.html`)) to = `/ro/proiecte/${m[1]}/`; }
  // r491: the old people pages, portfolio items and their /amp/ copies
  if (!to) {
    const q = p.replace(/amp\/$/, "");
    let m;
    if (/^\/(?:about-cromaticstudios|studio)\/(?:[\w-]+\/)?$/.test(q)) to = "/team/";
    else if ((m = /^\/(?:portofoliu|portfolio)\/([\w-]+)\/$/.exec(q))) to = files.has(`/work/${m[1]}/index.html`) ? `/work/${m[1]}/` : "/work/";
    else if ((m = /^\/work\/([\w-]+)\/$/.exec(q)) && OLD_WORK.has(m[1])) to = "/work/";
    else if ((m = /^\/([\w-]+)\/$/.exec(q)) && OLD_TOP_WORK.has(m[1])) to = "/work/";
    else if (q !== p && OLD[q]) to = OLD[q];
  }
  return to || null;
}
// r136 (N39): where a request ends up after every rule (old WordPress address, /index.html, the trailing slash), so a
// redirect from another host or from http goes there in ONE 301 instead of two or three
function finalUrl(url) {
  const u = new URL(url, "http://x");
  let p = u.pathname;
  try { p = normalize(decodeURIComponent(p)).replace(/\\/g, "/"); } catch { return url; }
  const hm = homeMove(p, u.search); // r356
  if (hm) return hm;
  const old = oldTarget(p);
  if (old) return old + (old.includes("#") ? "" : u.search); // r139c: the query goes along (?embed=1 from the map)
  if (/\/index\.html$/.test(p)) p = p.slice(0, -10);
  else if (!p.endsWith("/") && !extname(p) && files.has(p + "/index.html")) p += "/";
  return encodeURI(p) + u.search;
}
function legacy(req, res) {
  const p0 = new URL(req.url, "http://x").pathname;
  const p = !p0.endsWith("/") && !/\.[a-z0-9]+$/i.test(p0) ? p0 + "/" : p0;
  const u0 = new URL(req.url, "http://x"), hm = homeMove(p0, u0.search); // r356
  if (hm) { res.writeHead(301, { Location: hm, "Cache-Control": "public, max-age=86400" }); res.end(); return true; }
  const to = oldTarget(p0);
  if (to) { res.writeHead(301, { Location: to + (to.includes("#") ? "" : new URL(req.url, "http://x").search), "Cache-Control": "public, max-age=86400" }); res.end(); return true; }
  if (GONE.test(p)) { res.writeHead(410, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400" }); res.end("Gone"); return true; }
  return false;
}

// POST /api/csp-report: application/csp-report (report-uri: Firefox; Safari's report-to body comes with this type
// too) or application/reports+json (report-to: Chrome). One compact line per violation: the time, the page's path,
// the directive, the blocked origin (no query strings, no IPs; the IP only counts requests, in memory). 16 KB per
// request, 30 requests per IP per 5 minutes, the file stops growing at 20 MB.
const CSP_FILE = "cromatic-csp-reports.jsonl";
const CSP_DIRS = LEADS_DIRS.filter((d) => d !== APP_DIR); // never inside the release folder
const cspHits = new Map();
const cspLimited = (ip) => {
  const now = Date.now();
  if (cspHits.size > 5000) for (const [k, v] of cspHits) if (now - v[v.length - 1] > 5 * 60e3) cspHits.delete(k);
  const list = (cspHits.get(ip) || []).filter((t) => now - t < 5 * 60e3);
  list.push(now);
  cspHits.set(ip, list);
  return list.length > 30;
};
const cspOrigin = (u) => {
  u = String(u || "").trim();
  if (!u) return "";
  if (/^(inline|eval|wasm-eval|self|trusted-types-\w+)$/.test(u)) return u;
  const s = /^([a-z][a-z0-9+.-]*):/i.exec(u);
  if (s && /^(data|blob|about|filesystem|mediastream)$/i.test(s[1])) return s[1].toLowerCase();
  try { const x = new URL(u); return x.origin !== "null" ? x.origin : x.protocol.replace(":", ""); } catch { return u.replace(/[^\w.-]/g, "").slice(0, 40) || "?"; }
};
const cspPath = (u) => { try { return new URL(String(u || ""), "http://x").pathname.slice(0, 200); } catch { return ""; } };
function cspLine(r) {
  if (!r || typeof r !== "object") return null;
  const blocked = cspOrigin(r.blockedURL ?? r["blocked-uri"]);
  const src = String(r.sourceFile ?? r["source-file"] ?? "");
  // browser extensions inject their own scripts and styles: their reports say nothing about our pages
  if (/^(chrome|moz|safari(-web)?|ms-browser)-extension/i.test(blocked + " " + src)) return null;
  return {
    t: new Date().toISOString(),
    doc: cspPath(r.documentURL ?? r["document-uri"]),
    dir: String(r.effectiveDirective ?? r["effective-directive"] ?? r["violated-directive"] ?? "").split(" ")[0].slice(0, 40),
    blocked,
    // r401: which policy spoke: "enforce" (the live Content-Security-Policy, the browser blocked it) or "report" (the
    // stricter next-step Report-Only copy, nothing was blocked)
    m: /^(enforce|report)$/.test(String(r.disposition || "")) ? r.disposition : "?"
  };
}
async function cspReport(req, res) {
  const ip = String(req.headers["cf-connecting-ip"] || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
  const type = String(req.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
  if (!/^application\/(csp-report|reports\+json|json)$/.test(type)) { res.writeHead(415); return res.end(); }
  if (Number(req.headers["content-length"]) > 16384) { res.writeHead(413, { Connection: "close" }); return res.end(); }
  let body = "";
  for await (const chunk of req) { body += chunk; if (body.length > 16384) { res.writeHead(413, { Connection: "close" }); res.end(); return req.destroy(); } }
  if (cspLimited(ip)) { res.writeHead(429); return res.end(); }
  let j;
  try { j = JSON.parse(body); } catch { res.writeHead(400); return res.end(); }
  // report-uri: {"csp-report": {...}}; report-to: [{type: "csp-violation", body: {...}}] (Chrome), one such object (Safari)
  const list = (Array.isArray(j) ? j : [j]).map((x) => x && (x["csp-report"] || (x.type === "csp-violation" ? x.body : null)));
  const lines = list.slice(0, 20).map(cspLine).filter(Boolean).map((x) => JSON.stringify(x) + "\n").join("");
  if (lines) {
    for (const d of CSP_DIRS) {
      try {
        const p = join(d, CSP_FILE);
        if ((statOr(p)?.size || 0) > 20e6) break;
        mkdirSync(d, { recursive: true }); appendFileSync(p, lines, { mode: 0o600 }); break;
      } catch {}
    }
  }
  res.writeHead(204, { "Cache-Control": "no-store" });
  res.end();
}
// GET /api/csp-report?key=<LEADS_KEY>: counts per directive, blocked origin and page (off unless LEADS_KEY is set)
function cspSummary(req, res) {
  const key = new URL(req.url, "http://x").searchParams.get("key") || "";
  if (!process.env.LEADS_KEY || key.length < 16 || key !== process.env.LEADS_KEY) { res.writeHead(404); return res.end(); }
  const n = {}; let total = 0, first = null, last = null;
  for (const d of CSP_DIRS) {
    let s; try { s = readFileSync(join(d, CSP_FILE), "utf8"); } catch { continue; }
    for (const l of s.split("\n")) {
      let x; try { x = JSON.parse(l); } catch { continue; }
      const k = `${x.dir} ${x.blocked} ${x.doc}`; n[k] = (n[k] || 0) + 1; total++; first = first || x.t; last = x.t;
    }
    break;
  }
  return send(res, 200, { total, first, last, top: Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 200) });
}
// TASK-107: GET /api/csp-report/summary with "Authorization: Bearer <CSP_STATS_KEY>" (its own key, never LEADS_KEY;
// compared in constant time; no key set or a wrong one: 404). Aggregates only, for the Cromatic Ops dashboard: totals
// (24 h, 7 d, all), the top directives, blocked origins and pages with count, firstSeen and lastSeen, and every
// blocked origin with its firstSeen (the "new source" alert). Our own test reports (example.com/.net/.org, RFC 2606)
// are left out and only counted; reports the browser makes about itself (Google Translate) are marked noise.
// CSP_SINCE: the day the current policy went live; a policy change starts the 14-day clock for enforcing again.
// r401: the first policy ran report-only from 2026-10-21 and enforces from r401's deploy; "since" is now the day the
// stricter next-step report-only copy started (its 14-day clock), so the dashboard's "ready to enforce" bar follows it.
// Set it to the real deploy day if r401 ships later.
const CSP_REPORT_ONLY_FROM = "2026-10-21", CSP_SINCE = "2026-10-29";
const CSP_IGNORE = /^https?:\/\/([a-z0-9-]+\.)*example\.(com|net|org)(:\d+)?$/i;
const CSP_NOISE = /^https:\/\/(translate\.googleapis\.com|translate\.google\.com|translate-pa\.googleapis\.com)$/i;
const sha = (x) => createHash("sha256").update(String(x)).digest();
const keyOk = (got, want) => !!want && want.length >= 16 && timingSafeEqual(sha(got), sha(want));
opsKeyOk = (k) => keyOk(k, String(process.env.CORE30_ADMIN_KEY || process.env.LEADS_KEY || "").trim()); // TASK-124: the ops bridge uses the core30 admin key
function cspStats(req, res) {
  const auth = /^Bearer\s+(\S+)$/i.exec(String(req.headers.authorization || ""));
  if (!keyOk(auth ? auth[1] : "", String(process.env.CSP_STATS_KEY || "").trim())) { res.writeHead(404); return res.end(); }
  const now = Date.now(), H24 = now - 864e5, D7 = now - 7 * 864e5, D14 = now - 14 * 864e5;
  const totals = { h24: 0, d7: 0, all: 0 }, real = { h24: 0, d7: 0, d14: 0, all: 0 };
  const dirs = new Map(), origins = new Map(), pages = new Map();
  let ignored = 0, first = null, last = null, lastReal = null;
  const modes = { enforce: { h24: 0, d7: 0, all: 0 }, report: { h24: 0, d7: 0, all: 0 }, "?": { h24: 0, d7: 0, all: 0 } }; // r401
  const add = (m, k, t) => { const e = m.get(k); if (e) { e.count++; if (t < e.firstSeen) e.firstSeen = t; if (t > e.lastSeen) e.lastSeen = t; } else m.set(k, { key: k, count: 1, firstSeen: t, lastSeen: t }); };
  for (const d of CSP_DIRS) {
    let s; try { s = readFileSync(join(d, CSP_FILE), "utf8"); } catch { continue; }
    for (const l of s.split("\n")) {
      let x; try { x = JSON.parse(l); } catch { continue; }
      const t = String(x.t || ""), ms = Date.parse(t);
      if (!ms) continue;
      const blocked = String(x.blocked || "?");
      if (CSP_IGNORE.test(blocked)) { ignored++; continue; }
      totals.all++; if (ms >= D7) totals.d7++; if (ms >= H24) totals.h24++;
      if (!first || t < first) first = t; if (!last || t > last) last = t;
      { const md = modes[x.m] || modes["?"]; md.all++; if (ms >= D7) md.d7++; if (ms >= H24) md.h24++; }
      if (!CSP_NOISE.test(blocked)) { real.all++; if (ms >= D14) real.d14++; if (ms >= D7) real.d7++; if (ms >= H24) real.h24++; if (!lastReal || t > lastReal) lastReal = t; }
      add(dirs, String(x.dir || "?"), t); add(origins, blocked, t); add(pages, String(x.doc || "?"), t);
    }
    break;
  }
  const top = (m, n = 20) => [...m.values()].sort((a, b) => b.count - a.count || (a.lastSeen < b.lastSeen ? 1 : -1)).slice(0, n);
  const all = [...origins.values()].sort((a, b) => (a.firstSeen < b.firstSeen ? 1 : -1));
  res.setHeader("X-Robots-Tag", "noindex");
  return send(res, 200, {
    ok: true, generatedAt: new Date(now).toISOString(),
    // r401: the policy enforces now; "next" is the stricter report-only copy (scripts by hash) and its 14-day clock
    policy: { mode: "enforce", since: CSP_SINCE, enforcedSince: CSP_SINCE, firstReportOnlyFrom: CSP_REPORT_ONLY_FROM, next: { mode: "report-only", since: CSP_SINCE, what: "script-src without 'unsafe-inline' (per-page sha256)" } },
    modes, totals, real, ignored, firstReport: first, lastReport: last, lastRealReport: lastReal,
    top: { directives: top(dirs), origins: top(origins).map((o) => ({ ...o, noise: CSP_NOISE.test(o.key) })), pages: top(pages) },
    origins: all.slice(0, 1000).map((o) => ({ origin: o.key, firstSeen: o.firstSeen, lastSeen: o.lastSeen, count: o.count, noise: CSP_NOISE.test(o.key) })),
    originsTotal: all.length
  });
}

// r136 (N45): how to report a security problem (RFC 9116); valid for a year from the server's start
const SECURITY_TXT = `Contact: mailto:hi@cromaticstudios.com
Expires: ${new Date(Date.now() + 365 * 864e5).toISOString().replace(/\.\d{3}Z$/, ".000Z")}
Preferred-Languages: en, ro
Canonical: https://${PRIMARY_HOST || "cromaticstudios.com"}/.well-known/security.txt
`;

// r400 (Mira's audit, finding 9: every deploy gave ~10-20 s of HTTP 503): pm2 runs this app in cluster mode with ONE
// instance (ecosystem.config.cjs), so `pm2 reload` starts the new release's process next to the old one while the pm2
// daemon keeps port 8081 open, waits for our "ready" message, and only then asks the old process to stop. Before, the
// deploy did pm2 delete + start: nothing listened on 8081 until the new process had read the whole build, and the
// server's Apache proxy answered 503 meanwhile. One instance, not two: the box has 1 CPU and 1 GB shared with the
// WordPress, and /ops (login codes, sessions) and The Core (write queues) keep state in this process's memory.
// Lifecycle: listening -> process.send("ready") -> serving; SIGINT/SIGTERM (or pm2's "shutdown" message) -> /healthz
// says 503, the server stops taking new connections, requests in flight and requests still arriving on open keep-alive
// connections are answered (with Connection: close, so each connection closes after its answer), idle connections
// close on their 5 s keep-alive timeout, then the process exits; after DRAIN_MS it exits anyway (pm2 kill_timeout is longer).
let ready = false, draining = false;
// r406: the release's short name (/opt/app/cromatic_drive/releases/<id>/app -> <id>), shown by /healthz
const RELEASE_NAME = (APP_DIR.endsWith("/app") ? APP_DIR.slice(0, -4) : APP_DIR).split("/").pop();
const STARTED_AT = new Date().toISOString();
const DRAIN_MS = Number(process.env.DRAIN_MS || 10000);
const conns = new Map(); // socket -> requests in flight on it
function track(req, res) {
  const s = req.socket;
  conns.set(s, (conns.get(s) || 0) + 1);
  if (draining) res.setHeader("Connection", "close");
  let done = false;
  const end = () => {
    if (done) return; done = true;
    const n = (conns.get(s) || 1) - 1;
    if (conns.has(s)) conns.set(s, n);
    if (draining && n <= 0) s.end();
  };
  res.on("finish", end); res.on("close", end);
}
const server = http.createServer((req, res) => {
  track(req, res);
  // r136 (N45): the public health check says only that the site is up; the mail details need the leads key
  // r400: and it is a readiness probe: 503 until the server listens and from the moment it starts draining
  if (req.url === "/healthz" || req.url.startsWith("/healthz?")) {
    if (!ready || draining) return send(res, 503, { ok: false, ready, draining });
    const key = new URL(req.url, "http://x").searchParams.get("key") || "";
    const full = !!process.env.LEADS_KEY && key.length >= 16 && key === process.env.LEADS_KEY;
    // r406: which release answers and whether its beta build is there (names only); with the key also the paths the
    // process resolved (folders only, never an environment value), for checking a deploy from outside
    const beta = !!statOr(join(BETA_ROOT, "index.html")), release = RELEASE_NAME;
    const paths = { appDir: APP_DIR, publicDir: ROOT, betaRoot: BETA_ROOT, cwd: process.cwd(), pid: process.pid, mode: process.env.exec_mode || (process.env.NODE_APP_INSTANCE !== undefined ? "cluster" : "fork"), startedAt: STARTED_AT };
    return send(res, 200, full ? { ok: true, release, beta, mail: process.env.SMTP_HOST ? "smtp" : "log", leads: true, host: process.env.SMTP_HOST || null, port: process.env.SMTP_PORT || null, lastMail, oai: oaiState, paths } : { ok: true, release, beta, oai: oaiState });
  }
  if (req.url.startsWith("/.well-known/acme-challenge/")) return acme(req, res);
  if (req.url === "/.well-known/security.txt" || req.url === "/security.txt") {
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff" });
    return res.end(req.method === "HEAD" ? undefined : SECURITY_TXT);
  }
  // TASK-051: the CSP reports, on every host (beta's pages report to beta's own address)
  if (req.url === "/api/csp-report" && req.method === "POST") return void cspReport(req, res).catch(() => { if (!res.headersSent) { res.writeHead(400); res.end(); } });
  if (req.url.startsWith("/api/csp-report?") && req.method === "GET") return cspSummary(req, res);
  if ((req.url === "/api/csp-report/summary" || req.url.startsWith("/api/csp-report/summary?")) && req.method === "GET") return cspStats(req, res);
  withCsp(req, res);
  const host = String(req.headers.host || "").toLowerCase().split(":")[0];
  // r169: beta 2.0 answers on its own host only, before any rule of the live site
  if (BETA_HOSTS.has(host)) {
    if (/"scheme":"http"/.test(String(req.headers["cf-visitor"] || ""))) { res.writeHead(301, { Location: `https://${host}${req.url}` }); return res.end(); }
    // TASK-124: /ops lives on cromaticstudios.com only (Daniel, 26 Oct: no beta copy); 308 keeps the method for the API
    if (isOps(req.url) || req.url.startsWith("/f/") || req.url.startsWith("/client-resources/") || req.url === "/client-resources") { res.writeHead(308, { Location: `https://${PRIMARY_HOST || "cromaticstudios.com"}${req.url}` }); return res.end(); } // TASK-142: the /f/ links too
    if (req.url.startsWith("/proposals/") || req.url.startsWith("/testing/ina-sosoaca/")) { const to = req.url.startsWith("/testing/ina-sosoaca/") ? "/proposals/ina-sosoaca-728691ea47/" + req.url.slice(21) : req.url; res.writeHead(301, { Location: `https://${PRIMARY_HOST || "cromaticstudios.com"}${to}` }); return res.end(); } // r312: proposals live on cromaticstudios.com
    if (isCore30(req.url)) return void core30(req, res).catch(() => send(res, 500, { ok: false }));
    if (req.url === "/api/boarding" && req.method === "POST") return void boarding(req, res, "[beta 2.0]").catch(() => send(res, 500, { ok: false }));
    if (req.url === "/api/ctx") return send(res, 200, { internal: false });
    if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405); return res.end(); }
    // r188: with no separate beta built (beta 3.0 is the live site now), beta. shows the live site, never indexed
    if (!statOr(join(BETA_ROOT, "index.html"))) { const wh = res.writeHead.bind(res); res.writeHead = (c, h) => wh(c, { ...(h || {}), "X-Robots-Tag": "noindex, nofollow" }); return serve(req, res); }
    return serveBeta(req, res);
  }
  // r351: The Street Index (/streetindex/, /ro/streetindex/) is a beta page (Daniel, 28 Oct): built into every release
  // (build/streetindex.mjs) but answered only on the beta hosts above; here, on live and every other host, a plain 404
  if (/^\/(?:ro\/)?streetindex(?:[/?#]|$)/i.test(req.url)) { req.url = "/404-streetindex-beta-only/"; return serve(req, res); }
  const otherHost = PRIMARY_HOST && host !== PRIMARY_HOST && /(^|\.)cromaticstudios\.com$/.test(host);
  // behind Cloudflare: visitors who came in over plain http get sent to https; another host of ours (drive., www.)
  // to the main one. r136 (N39): both straight to the final address (old WordPress page, slash), in one 301
  if ((/"scheme":"http"/.test(String(req.headers["cf-visitor"] || "")) && req.headers.host) || otherHost) {
    const to = (req.method === "GET" || req.method === "HEAD") ? finalUrl(req.url) : req.url;
    res.writeHead(301, { Location: `https://${otherHost ? PRIMARY_HOST : req.headers.host}${to}` });
    return res.end();
  }
  if (req.url.startsWith("/proposals/")) return proposals(req, res); // r312: client proposals (Daniel, 27 Oct)
  if (req.url === "/api/proposal-feedback" || req.url.startsWith("/api/proposal-feedback?")) return void proposalFeedback(req, res).catch(() => send(res, 500, { ok: false })); // r541
  if (req.url.startsWith("/client-resources/") || req.url === "/client-resources") return ops.serveClientResource(req, res); // client resources (Daniel, 19 Nov): one password per client, no deploy
  if (req.url.startsWith("/f/")) return ops.serveFile(req, res); // TASK-142: /ops Fișiere, the links (sandboxed, see ops/files.mjs)
  if (isOps(req.url)) return void ops(req, res).then((done) => { if (!done) { res.writeHead(404); res.end(); } }).catch(() => send(res, 500, { ok: false })); // TASK-124: on live too (Daniel, 23 Oct: "deploy /ops si pe live")
  if (isCore30(req.url)) return void core30(req, res).catch(() => send(res, 500, { ok: false }));
  if ((req.method === "GET" || req.method === "HEAD") && legacy(req, res)) return;
  // the saved messages, for the studio only: GET /api/leads?key=<LEADS_KEY> (off unless LEADS_KEY is set)
  // r135h: is this visit from the studio itself (Olari 9)? GA4 then tags it traffic_type=internal and filters it out
  if (req.url === "/api/ctx") {
    const ip = String(req.headers["cf-connecting-ip"] || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
    return send(res, 200, { internal: INTERNAL_IPS.includes(ip) });
  }
  if (req.url.startsWith("/api/leads") && process.env.LEADS_KEY) {
    const key = new URL(req.url, "http://x").searchParams.get("key") || "";
    if (key.length < 16 || key !== process.env.LEADS_KEY) { res.writeHead(404); return res.end(); }
    let out = "";
    for (const d of LEADS_DIRS) { try { out = readFileSync(join(d, "cromatic-leads.jsonl"), "utf8"); break; } catch {} }
    res.writeHead(200, { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" });
    return res.end(out);
  }
  if (req.url === "/api/boarding" && req.method === "POST") return void boarding(req, res).catch(() => send(res, 500, { ok: false }));
  if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405); return res.end(); }
  serve(req, res);
});
server.on("connection", (s) => { conns.set(s, 0); s.on("close", () => conns.delete(s)); });
server.listen(PORT, process.env.LISTEN_HOST || undefined, () => { // LISTEN_HOST: the deploy's preflight run binds 127.0.0.1 only
  ready = true;
  console.log(`Cromatic Navigation Mode on :${PORT} (${files.size} files, ${Math.round(process.memoryUsage().rss / 1048576)} MB)`);
  console.log(`[paths] release ${RELEASE_NAME}, app ${APP_DIR}, public ${ROOT}, beta ${BETA_ROOT} (${statOr(join(BETA_ROOT, "index.html")) ? "built" : "NOT built"}), cwd ${process.cwd()}`); // r406: folders only
  if (process.send) process.send("ready"); // pm2 wait_ready: the reload goes on only now
});
function shutdown(why) {
  if (draining) return;
  draining = true;
  console.log(`[shutdown] ${why}: draining ${conns.size} connection(s)`);
  // net's close, not http's: since Node 19 http.Server.close() also cuts idle keep-alive connections (see below)
  net.Server.prototype.close.call(server, () => { console.log("[shutdown] all requests answered, bye"); process.exit(0); });
  // idle keep-alive connections are NOT cut here: a request the proxy sends on one a moment later would meet a reset
  // (a 502/503 for that visitor). They get their answer (with Connection: close) or close on Node's 5 s idle timeout.
  setTimeout(() => { console.warn(`[shutdown] ${conns.size} connection(s) still open after ${DRAIN_MS} ms, exiting`); process.exit(0); }, DRAIN_MS).unref();
}
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("message", (m) => { if (m === "shutdown") shutdown("shutdown message"); }); // pm2 shutdown_with_message / Windows

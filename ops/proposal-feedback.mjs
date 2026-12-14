// Feedback on a proposal page (Daniel, 14 Dec 2026, the Two Minutes coffee proposals: "sa poata vota / sau oferi
// feedback. stele de la 1 la 5 si comentarii, pe fiecare dintre ele.").
//   GET  /api/proposal-feedback?slug=<slug>   -> { ok, items: { <item>: [ { voter, stars, comment, at } ] } }
//   POST /api/proposal-feedback               <- { slug, item, voter, stars (1..5), comment?, website (honeypot) }
// The slug is the key, as for the page itself: only a proposal that exists (repo proposals/ or the bridge's data dir)
// takes feedback, and whoever has its link can read and add to it. One answer per voter name and item: a second
// answer with the same name replaces the first (anyone can change their mind). Every answer is also appended to a
// jsonl log, and the studio gets a short plain-text mail (best effort: the answer is kept even if the mail fails).
import { readFileSync, writeFileSync, renameSync, appendFileSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { oneLine, multiLine, clientIp } from "../form-safety.js";
import { PROPOSAL_SLUG_RE } from "./ops.mjs";

const ITEM_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_ITEMS = 40, MAX_VOTERS = 30, MAX_COMMENT = 1500, MAX_BODY = 8192;

export function createProposalFeedback({ dataDir, proposalDirs, transport, mailFrom, mailTo }) {
  const dir = join(dataDir, "proposal-feedback");
  const hits = new Map(); // 40 answers per address per 15 minutes
  const limited = (ip) => {
    const now = Date.now(), list = (hits.get(ip) || []).filter((t) => now - t < 15 * 60e3);
    list.push(now); hits.set(ip, list);
    if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < 15 * 60e3)) hits.delete(k);
    return list.length > 40;
  };
  const exists = (slug) => PROPOSAL_SLUG_RE.test(slug) && proposalDirs.some((d) => { try { return statSync(join(d, slug)).isDirectory(); } catch { return false; } });
  const read = (slug) => { try { const j = JSON.parse(readFileSync(join(dir, slug + ".json"), "utf8")); return j && typeof j.items === "object" ? j : { items: {} }; } catch { return { items: {} }; } };
  const view = (j) => Object.fromEntries(Object.entries(j.items).map(([k, v]) => [k, Object.values(v).sort((a, b) => (a.at < b.at ? -1 : 1))]));
  const send = (res, code, obj) => { res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" }); res.end(JSON.stringify(obj)); };

  return async function handle(req, res) {
    const u = new URL(req.url, "http://x");
    if (req.method === "GET") {
      const slug = u.searchParams.get("slug") || "";
      if (!exists(slug)) return send(res, 404, { ok: false });
      return send(res, 200, { ok: true, items: view(read(slug)) });
    }
    if (req.method !== "POST") { res.writeHead(405); return res.end(); }
    if (!/^application\/json\b/i.test(String(req.headers["content-type"] || ""))) return send(res, 415, { ok: false });
    let body = "";
    for await (const chunk of req) { body += chunk; if (body.length > MAX_BODY) return send(res, 413, { ok: false }); }
    let b; try { b = JSON.parse(body); } catch { return send(res, 400, { ok: false }); }
    if (!b || typeof b !== "object") return send(res, 400, { ok: false });
    if (b.website) return send(res, 200, { ok: true }); // the honeypot caught a bot
    if (limited(clientIp(req))) return send(res, 429, { ok: false });
    const slug = String(b.slug || ""), item = String(b.item || "");
    const voter = oneLine(b.voter, 40), comment = multiLine(b.comment, MAX_COMMENT), stars = Number(b.stars);
    if (!exists(slug) || !ITEM_RE.test(item) || item.length > 40 || !voter || !(Number.isInteger(stars) && stars >= 1 && stars <= 5)) return send(res, 422, { ok: false });
    const j = read(slug);
    const key = voter.toLowerCase();
    if (!j.items[item] && Object.keys(j.items).length >= MAX_ITEMS) return send(res, 422, { ok: false });
    const slot = j.items[item] || (j.items[item] = {});
    if (!slot[key] && Object.keys(slot).length >= MAX_VOTERS) return send(res, 422, { ok: false });
    const at = new Date().toISOString();
    slot[key] = { voter, stars, comment, at };
    try {
      mkdirSync(dir, { recursive: true });
      const p = join(dir, slug + ".json"), tmp = p + ".tmp";
      writeFileSync(tmp, JSON.stringify(j), { mode: 0o600 }); renameSync(tmp, p);
      appendFileSync(join(dir, "log.jsonl"), JSON.stringify({ at, slug, item, voter, stars, comment }) + "\n", { mode: 0o600 });
    } catch (e) { console.error("[proposal-feedback]", e.message); return send(res, 500, { ok: false }); }
    if (transport && mailTo) {
      transport.sendMail({
        from: mailFrom, to: mailTo,
        subject: `[feedback propunere] ${slug} · ${item} · ${voter} · ${stars}/5`,
        text: `${voter} a dat ${stars}/5 pentru ${item}.\n\n${comment || "(fără comentariu)"}\n\nhttps://cromaticstudios.com/proposals/${slug}/\n`
      }).catch((e) => console.error("[proposal-feedback mail]", e.message));
    }
    return send(res, 200, { ok: true, items: view(j) });
  };
}

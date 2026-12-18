// TASK-122: landing pages for ads campaigns, made from config. One file per landing, site/landings/<slug>.json, on top
// of the shared words in site/landings/_shared.json (any key of a landing replaces the shared one;
// objects merge key by key). The build writes
// /lp/<slug>/ (lang "en" or "both") and /ro/lp/<slug>/ (lang "ro" or "both") with the website's own blocks
// (site/render.mjs, landingPage) and stylesheet. Not in the sitemap, not in llms.txt, meta robots noindex.
// Every text is { "en": "...", "ro": "..." }; the Romanian page is the English one through the site's dictionary
// (build/i18n.mjs) with these "ro" fields added to it, so a missing one shows up in ro.missing.json like any block.
// To add one: copy site/landings/coffee-brands.json to <slug>.json, change slug, words, cases, services and proof, run
// the build; it warns here ([lp] ...) about unknown cases, services or logos and missing Romanian.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const isText = (v) => v && typeof v === "object" && !Array.isArray(v) && "en" in v;
// a landing's keys over the shared ones; objects (nudges, drive, finale...) merge key by key, texts and lists replace
const isObj = (v) => v && typeof v === "object" && !Array.isArray(v) && !isText(v);
const merge = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b)) o[k] = isObj(v) && isObj(a[k]) ? merge(a[k], v) : v; return o; };

// the English words for the renderer, and the Romanian ones for the dictionary (ro): every { en, ro } in a config,
// wherever it sits; a two-pill title (a key ending in "title"/"Title" holding two texts) also as "A | B"
const resolver = (hasRo, ro, missingRo) => {
  const T = (v, where) => {
    if (hasRo) {
      if (!v.ro) missingRo.push(where);
      else { ro[esc(v.en)] = esc(v.ro); ro[v.en] = esc(v.ro); }
    }
    return v.en;
  };
  const R = (v, where) => {
    if (isText(v)) return T(v, where);
    if (Array.isArray(v)) {
      if (/title$/i.test(where) && v.length && v.every(isText)) {
        const en = v.map((x, i) => T(x, `${where}[${i}]`));
        if (v.length > 1 && v.every((x) => x.ro)) ro[en.map(esc).join(" | ")] = v.map((x) => esc(x.ro)).join(" | ");
        return en;
      }
      return v.map((x, i) => R(x, `${where}[${i}]`));
    }
    if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).filter(([k]) => !k.startsWith("_")).map(([k, x]) => [k, R(x, where ? `${where}.${k}` : k)]));
    return v;
  };
  return R;
};
// the flight strip on the dock ("YOU ··· OLR"; [from (en), from (ro), to]) as [English, Romanian], and a line set a
// word to a span
const flyPair = (fly) => (Array.isArray(fly) && fly.length === 3 ? [`<b>${esc(fly[0])}</b><i></i><b>${esc(fly[2])}</b>`, `<b>${esc(fly[1])}</b><i></i><b>${esc(fly[2])}</b>`] : null);
const wordSpans = (t) => String(t || "").split(/\s+/).filter(Boolean).map((w) => `<span>${esc(w)}</span>`).join(" ");

// r607 (Daniel 18 Dec: "hai sa refacem in acelasi fel si toate paginile astea"): the nine service pages are sales pages
// like the street pages, and wear the same shared words (_shared.json: the asks, the visit, the take-off stub, the
// pass, the dock). They are rendered with the rest of the website, before the landings, so the shared words are read
// on their own here: the English for site/render.mjs servicePage, the Romanian pairs for the dictionary.
export function loadShared(root) {
  let shared = {};
  try { shared = JSON.parse(readFileSync(join(root, "site", "landings", "_shared.json"), "utf8")); } catch (e) { console.warn("[lp] _shared.json:", e.message); }
  const ro = {}, missingRo = [];
  const words = resolver(true, ro, missingRo)(shared, "");
  const fly = flyPair(shared.pub?.fly);
  if (fly) { words.flyHtml = fly[0]; ro[fly[0]] = fly[1]; }
  const stk = shared.pub?.sticky;
  if (stk?.en) { words.dockHtml = wordSpans(stk.en); if (stk.ro) ro[words.dockHtml] = wordSpans(stk.ro); }
  if (missingRo.length) console.warn(`[lp] _shared.json: no Romanian for: ${missingRo.join(", ")}`);
  return { words, ro };
}

export function loadLandings(root, { PROJECTS, INDUSTRIES = [], SERVICE_PAGES = [], ZD_PAGES = new Set(), workPaths = [] }) {
  const dir = join(root, "site", "landings");
  let files = [];
  try { files = readdirSync(dir).filter((f) => f.endsWith(".json") && !f.startsWith("_")); } catch { return []; }
  let shared = {};
  try { shared = JSON.parse(readFileSync(join(dir, "_shared.json"), "utf8")); } catch (e) { console.warn("[lp] _shared.json:", e.message); }
  const work = new Set(workPaths.map((p) => p.replace(/^\/work\/|\/$/g, "")));
  const out = [];
  for (const f of files) {
    let c;
    try { c = merge(shared, JSON.parse(readFileSync(join(dir, f), "utf8"))); } catch (e) { console.warn(`[lp] ${f}: not valid JSON, skipped (${e.message})`); continue; }
    const slug = c.slug || f.slice(0, -5);
    if (!/^[a-z0-9-]+$/.test(slug)) { console.warn(`[lp] ${f}: slug "${slug}" must be lower-case letters, digits and dashes`); continue; }
    const langs = c.lang === "ro" ? ["ro"] : c.lang === "en" ? ["en"] : ["en", "ro"];
    const warn = (m) => console.warn(`[lp] ${slug}: ${m}`);
    // the cases: a list of slugs, or a filter ({ street, max, exclude }); never a Zdrovit page (TASK-122: Daniel)
    let cases = Array.isArray(c.cases) ? c.cases : [];
    if (!cases.length && c.caseFilter) {
      const flt = c.caseFilter, ind = INDUSTRIES.find((x) => x.street === flt.street);
      const order = ind ? ind.cases : [];
      cases = [...new Set(PROJECTS.filter((p) => p.page && !p.small && p.street === flt.street).map((p) => p.page))]
        .filter((s) => !(flt.exclude || []).includes(s))
        .sort((a, b) => (order.indexOf(a) + 1 || 999) - (order.indexOf(b) + 1 || 999))
        .slice(0, flt.max || 6);
    }
    cases = cases.filter((s) => {
      if (ZD_PAGES.has(s) || s === "zdrovit") { warn(`case "${s}" is a Zdrovit page, left out`); return false; }
      if (!work.has(s)) { warn(`case "${s}" has no /work/ page, left out`); return false; }
      if (!PROJECTS.some((p) => p.page === s)) { warn(`case "${s}" has no portfolio card, left out`); return false; }
      return true;
    });
    if (cases.length < 3 || cases.length > 6) warn(`${cases.length} cases (3 to 6 expected)`);
    const services = (c.services || []).filter((s) => SERVICE_PAGES.some((x) => x.slug === s) || (warn(`service "${s}" unknown, left out`), false));
    for (const n of c.logos || []) if (!PROJECTS.some((p) => p.name === n)) warn(`logo "${n}" is not a client name in site/data.mjs (shown as a word)`);
    for (const x of c.proof || []) if (x.case && !work.has(x.case)) warn(`proof from "${x.case}", which has no /work/ page`);

    // the English words for the renderer, and the Romanian ones for the dictionary: every { en, ro } in the config,
    // wherever it sits; a two-pill title (a key ending in "title"/"Title" holding two texts) also as "A | B"
    const ro = {}, missingRo = [];
    const R = resolver(langs.includes("ro"), ro, missingRo);
    const { campaign, cases: _c, caseFilter: _f, services: _s, ...words } = c;
    // r492: "public": { "path": "/x/", "ro": "/ro/y/" } makes it a page of the site (indexed, in the sitemap), not an ads landing
    const pub = c.public && /^\/[a-z0-9-]+\/$/.test(c.public.path || "") && /^\/ro\/[a-z0-9-]+\/$/.test(c.public.ro || "") ? c.public : null;
    if (c.public && !pub) warn(`"public" needs a path like "/coffee-branding/" and a ro like "/ro/branding-cafea/"; built as an ads landing`);
    const L = { ...R(words, ""), slug, path: pub ? pub.path : `/lp/${slug}/`, public: !!pub, roPath: pub ? pub.ro : `/ro/lp/${slug}/`, cases, services, freebieHref: c.freebie?.href || "/thecore30/lite" };
    L.headA = L.headline?.a || ""; L.headB = L.headline?.b || L.headA;
    // r561b (the landing blueprint): a public street page keeps every sentence of its SEO text and only says how it is
    // set. An emphasised word is named beside the text it sits in ("h1mark", a proof's or a beat's "mark": a word, or
    // [en, ro] when the two languages differ) and comes out wrapped in <em>; the story is told in "beats", each one a
    // run of sentences of "intro" ({ k: kind, p: paragraph, s: [first, last] }, last -1 = to the end). The words stay
    // in "intro"; the build warns when the beats skip, repeat or reorder a sentence. Each piece is its own block for
    // the Romanian pass, so its Romanian is registered here, cut from the same place of the Romanian text.
    if (pub) {
      const hasRo = langs.includes("ro");
      const pair = (enHtml, roHtml) => { if (hasRo && roHtml) ro[enHtml] = roHtml; return enHtml; };
      const wrap = (text, marks, where) => {
        let h = esc(text);
        for (const m of marks) { const w = esc(m), i = h.indexOf(w); if (i < 0) { warn(`${where}: the marked word "${m}" is not in the text`); continue; } h = `${h.slice(0, i)}<em>${w}</em>${h.slice(i + w.length)}`; }
        return h;
      };
      const mk = (text, marks, li, where) => wrap(text, (marks ? (Array.isArray(marks) ? marks : [marks]) : []).map((m) => (Array.isArray(m) ? m[li] : m)), where);
      if (c.headline?.b?.en) L.headBHtml = pair(mk(c.headline.b.en, c.h1mark, 0, "h1mark"), c.headline.b.ro ? mk(c.headline.b.ro, c.h1mark, 1, "h1mark (ro)") : "");
      // a long first line (in either language: the Romanian page is the English one through the dictionary, so the two
      // share their markup) is set a size smaller, to hold three lines on a phone
      L.h1Long = Math.max((c.headline?.a?.en || "").length, hasRo ? (c.headline?.a?.ro || "").length : 0) > 40;
      (c.proof || []).forEach((x, i) => { if (x.q?.en && x.mark) L.proof[i].qHtml = pair(mk(x.q.en, x.mark, 0, `proof[${i}].mark`), x.q.ro ? mk(x.q.ro, x.mark, 1, `proof[${i}].mark (ro)`) : ""); });
      if (Array.isArray(c.beats) && Array.isArray(c.intro)) {
        const split = (t) => String(t || "").split(/(?<=[.!?])\s+/);
        const S = { en: c.intro.map((x) => split(x.en)), ro: c.intro.map((x) => split(x.ro)) }, used = { en: [], ro: [] };
        const take = (lang, b) => { const ss = S[lang][b.p] || [], from = b.s?.[0] || 0, to = b.s?.[1] == null || b.s[1] < 0 ? ss.length - 1 : b.s[1]; for (let k = from; k <= to; k++) used[lang].push(`${b.p}.${k}`); return ss.slice(from, to + 1).join(" "); };
        L.beats = c.beats.map((b, i) => {
          const en = take("en", b), roT = hasRo ? take("ro", b) : "";
          if (!en) warn(`beats[${i}] is empty`);
          return { k: b.k, cases: (b.cases || []).filter((s) => work.has(s) || (warn(`beats[${i}]: "${s}" has no /work/ page, left out`), false)), html: pair(mk(en, b.mark, 0, `beats[${i}].mark`), roT ? mk(roT, b.mark, 1, `beats[${i}].mark (ro)`) : "") };
        });
        for (const lang of hasRo ? ["en", "ro"] : ["en"]) { const all = S[lang].flatMap((ss, k) => ss.map((_, j) => `${k}.${j}`)); if (all.join() !== used[lang].join()) warn(`beats (${lang}) must use every sentence of the story once, in order: got ${used[lang].join(" ")}, the story has ${all.join(" ")}`); }
      } else L.beats = null;
      // the flight strip on the dock: "YOU ··· OLR", one block of its own (a bare "YOU" in the dictionary would catch other pages)
      const fly = flyPair(c.pub?.fly);
      if (fly) L.flyHtml = pair(fly[0], fly[1]);
      // the dock's line, a word to a span: it breaks between words only (never inside "într-o") and can still balance
      const stk = c.pub?.sticky || shared.pub?.sticky;
      if (stk?.en) L.dockHtml = pair(wordSpans(stk.en), wordSpans(stk.ro));
      // the work cards' own list on the page: the page's cases in another order, and any other case of the site
      // (one with a card and a /work/ page, never a Zdrovit page); the JSON-LD list stays cases[]. A long grid may fold
      // on a phone: pub.workFirst cards, then one button, whose words say how many more ("{n}", counted here)
      if (L.pub && Array.isArray(c.pub?.workOrder)) {
        L.pub.workOrder = c.pub.workOrder.filter((sl, i, all) => {
          if (all.indexOf(sl) !== i) { warn(`pub.workOrder: "${sl}" is there twice, kept once`); return false; }
          if (cases.includes(sl)) return true;
          if (ZD_PAGES.has(sl) || sl === "zdrovit") { warn(`pub.workOrder: "${sl}" is a Zdrovit page, left out`); return false; }
          if (!work.has(sl) || !PROJECTS.some((p) => p.page === sl)) { warn(`pub.workOrder: "${sl}" has no /work/ page or no portfolio card, left out`); return false; }
          return true;
        });
        const first = +c.pub.workFirst || 0, n = L.pub.workOrder.length + cases.filter((sl) => !L.pub.workOrder.includes(sl)).length, wm = c.pub.workMore;
        if (first > 0 && n > first) {
          if (!wm?.en || !wm.en.includes("{n}") || (hasRo && !(wm.ro || "").includes("{n}"))) warn(`pub.workFirst needs pub.workMore, a text with "{n}" in both languages; the grid is not folded`);
          else L.workMoreHtml = pair(esc(wm.en.replace("{n}", n - first)), hasRo ? esc(wm.ro.replace("{n}", n - first)) : "");
        }
      }
      // a title that sits in a side column (what you get, the story, the questions) holds pills of 18 letters at most
      for (const k of ["benefitsTitle", "introTitle", "faqTitle"]) for (const t of c[k] || []) for (const lang of hasRo ? ["en", "ro"] : ["en"]) if (String(t?.[lang] || "").length > 18) warn(`${k} (${lang}): "${t[lang]}" is longer than 18 letters and will not fit its column on a laptop`);
    }
    if ((L.steps || []).length !== 4) warn(`${L.steps.length} steps (4 expected)`);
    if ((L.benefits || []).length !== 3) warn(`${L.benefits.length} benefits (3 expected)`);
    if (missingRo.length) warn(`no Romanian for: ${missingRo.join(", ")}`);
    out.push({ slug, langs, L, ro, campaign: campaign || null, vertical: c.vertical || "" });
  }
  return out;
}

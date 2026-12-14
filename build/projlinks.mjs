// r542 (Daniel 14 Dec: "in paginile de servicii ... nu ar ajuta sa punem link catre proiecte, acolo unde sunt
// mentionate in text?" then "Da, fă-le"): on the service, industry and street pages, the first time a project is named
// in running text it links to its case page (/work/<slug>/, or /ro/proiecte/<slug>/ on a Romanian page). One link per
// project per page; never inside a link, a logo card, a heading, an FAQ question (<summary>), a button, an svg or a script. Runs on
// the finished files, after the Romanian pass, so the dictionary keeps matching whole blocks of English text.

// Names as they are written in the copy (longest first when one contains another), and the case each one opens
const EXTRA = [
  ["Help4Brain", "help-4-brain"],
  ["Romanian Design Week 2023", "rdw-2023"],
  ["Steam", "steam"], // "Steam kept the steaming cup…": capital S, whole word only
  ["ALTIUS", "altius"],
  ["ARCA", "arca-resort"], // "ARCA caviar tins", after "ARCA Resort"
  ["Sip Coffee", "sip-coffee-wine"],
];

const SKIP = new Set(["a", "script", "style", "summary", "h1", "h2", "h3", "h4", "h5", "h6", "button", "svg", "noscript", "title", "textarea", "select", "label", "template"]);
const PROSE = new Set(["p", "li", "dd", "td", "em", "strong", "b", "i"]);
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr", "path", "circle", "rect", "line", "use"]);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const amp = (s) => s.replace(/&/g, "&amp;");

export function makeProjectLinker(PROJECTS) {
  const list = [];
  for (const p of PROJECTS || []) if (p.name && p.page) list.push([p.name, p.page]);
  list.push(...EXTRA);
  // whole words only (letters on either side stop a match: "Steam" in "Steamed", "ESD" in "ESDs"); the copy has "&" as &amp;
  const items = list
    .sort((a, b) => b[0].length - a[0].length)
    .map(([name, slug]) => ({ slug, re: new RegExp(`(?<![\\p{L}\\p{N}])${esc(amp(name))}(?![\\p{L}\\p{N}])`, "u") }));

  // html: a finished page; href(slug): its case page in the page's language, or null when there is none
  return function link(html, href) {
    const m = /<main\b[^>]*>/.exec(html), end = html.lastIndexOf("</main>");
    if (!m || end < m.index) return { html, n: 0 };
    const head = html.slice(0, m.index + m[0].length), body = html.slice(m.index + m[0].length, end), tail = html.slice(end);
    const done = new Set(); // a project gets one link in the text, whatever cards link to it further down
    // the open elements, each marked when nothing inside it may get a link (SKIP tags, and the logo wall's cards)
    const stack = [];
    let n = 0;
    const out = body.replace(/(<!--[\s\S]*?-->)|(<(\/?)([a-zA-Z][\w-]*)\b([^>]*)>)|([^<]+)/g, (all, cmt, tag, close, name, attrs, text) => {
      if (cmt) return all;
      if (tag) {
        const t = name.toLowerCase();
        // a link to a case already written into the text (a paragraph or a list item) counts as that project's one link
        if (!close && t === "a" && PROSE.has(stack[stack.length - 1]?.t)) { const w = /\bhref="\/(?:work|ro\/proiecte)\/([a-z0-9-]+)\/"/.exec(attrs); if (w) done.add(w[1]); }
        if (close) { const i = stack.map((x) => x.t).lastIndexOf(t); if (i >= 0) stack.length = i; }
        else if (!VOID.has(t) && !attrs.endsWith("/")) stack.push({ t, skip: SKIP.has(t) || /\bclass="[^"]*\blogo/.test(attrs) });
        return all;
      }
      if (!text.trim() || stack.some((x) => x.skip)) return all;
      let s = text;
      for (const it of items) {
        if (done.has(it.slug)) continue;
        const h = href(it.slug);
        if (!h) continue;
        const r = it.re.exec(s);
        if (!r) continue;
        // a later, longer name already linked inside this text: skip a match that falls in a link made here
        const before = s.slice(0, r.index);
        if ((before.match(/<a /g) || []).length !== (before.match(/<\/a>/g) || []).length) continue;
        s = `${before}<a href="${h}" class="pj-link">${r[0]}</a>${s.slice(r.index + r[0].length)}`;
        done.add(it.slug);
        n++;
      }
      return s;
    });
    return { html: head + out + tail, n };
  };
}

// The boarding pass, as an email. Tables and inline styles only: it has to survive Gmail,
// Outlook and Apple Mail. Every field comes from what the passenger told us on the site.
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const INK = "#0a0a0a", YEL = "#FED012", PAPER = "#fffdf7", STUB = "#fff4c2", FONT = "'Poppins','Helvetica Neue',Arial,sans-serif";

// a barcode made of table cells: the only kind every mail client draws
const bars = (ref) => {
  let out = "";
  for (let i = 0; i < 40; i++) {
    const c = ref.charCodeAt(i % ref.length) * (i + 3);
    out += `<td width="${1 + (c % 3)}" height="44" style="background:${INK};font-size:0;line-height:0;">&nbsp;</td><td width="${1 + ((c >> 2) % 2)}" style="font-size:0;line-height:0;">&nbsp;</td>`;
  }
  return out;
};
const cell = (label, value, span = 1) => `
  <td colspan="${span}" valign="top" style="padding:0 14px 14px 0;font-family:${FONT};">
    <div style="font-size:9px;letter-spacing:2px;color:#8a8a8a;font-weight:700;">${esc(label)}</div>
    <div style="font-size:15px;line-height:20px;color:${INK};font-weight:800;">${value}</div>
  </td>`;

// beta 3.48 r217 (Daniel, QA round 2): a pass sent from the Romanian website (t.lang "ro") reaches the passenger in Romanian;
// the studio's copy stays English (the values the form sends are the English ones, mapped here for the passenger)
const EN_VAL = { "Website / App": "Digital experience" }; // the chip's value stays "Website / App" (build/boarding.mjs, VAL), the label is the studio's word
const RO_VAL = { "Website / App": "Experiență digitală", "Digital experience": "Experiență digitală", "Growth & Social": "Creștere și social media", "Not sure yet": "Încă nu știu", "Open route": "Rută deschisă",
  "Indie Class": "Clasa Indie", "Startup Class": "Clasa Startup", "Growth Class": "Clasa Growth", "First Class": "Clasa întâi", "Open Class": "Clasă deschisă",
  "Now boarding": "Îmbarcare acum", "In 1–3 months": "În 1–3 luni", "Open ticket": "Bilet deschis", "When you are ready": "Când ești gata" };
const L = {
  en: { pass: "BOARDING PASS", booking: "BOOKING", passenger: "PASSENGER", flight: "FLIGHT", date: "DATE", boarding: "BOARDING", klass: "CLASS", terminal: "TERMINAL", gate: "GATE", seat: "SEAT", contact: "CONTACT", onboard: "ON BOARD", carry: "CARRY-ON", to: "TO", city: "Str. Olari 9, Bucharest", street: "Strada Olari 9, Bucharest", nav: "Navigate to Olari 9", route: "Route", v: (x) => EN_VAL[x] || x },
  ro: { pass: "CARTE DE ÎMBARCARE", booking: "REZERVARE", passenger: "PASAGER", flight: "ZBOR", date: "DATA", boarding: "ÎMBARCARE", klass: "CLASĂ", terminal: "TERMINAL", gate: "POARTA", seat: "LOC", contact: "CONTACT", onboard: "LA BORD", carry: "BAGAJ DE MÂNĂ", to: "SPRE", city: "Str. Olari 9, București", street: "Strada Olari 9, București", nav: "Navighează spre Olari 9", route: "Ruta", v: (x) => RO_VAL[x] || x }
};
const langOf = (t, who) => (who === "passenger" && t.lang === "ro" ? L.ro : L.en);

// r285 (TASK-122): where the lead came from (an ads landing page and its UTMs), for the studio's copy only
// r561b: + the ask that opened the pass on a street page (lp_pos; the first one of the visit when it differs) and a
// note when "Branding" was ticked by the page, not by the visitor
// r607: a service page ticks its own chip (site/landings/svx.js); the three that are not "Branding", by their lp name
const PRE = { "service-websites-apps": "Website / App", "service-video-production": "Video", "service-social-media-content": "Growth & Social" };
const sourceOf = (t) => [t.lp ? "lp/" + t.lp + (t.lp_v ? " (" + t.lp_v + ")" : "") : "", t.lp_pos ? "ask: " + t.lp_pos + (t.lp_first_pos && t.lp_first_pos !== t.lp_pos ? " (first: " + t.lp_first_pos + ")" : "") : "", t.dreams_prefilled ? (PRE[t.lp] || "Branding") + " pre-ticked by the page" : "", Object.values(t.utm || {}).join(" / ")].filter(Boolean).join(" · ");
// r652: the world it was sent from and the friend's link, in words, for the studio's copy (server.js, clean(), lets only these through)
const WORLD = { winter: "Winter mode, as a letter", "stellar-dark": "Stellar dark", "stellar-light": "Stellar light" };
const worldOf = (t) => [WORLD[t.world] ? `Sent from ${WORLD[t.world]}` : "", t.name_link ? "The visit came through a friend's name link" : ""].filter(Boolean).join(". ");

// r653 (the audit's idea 5): a message sent as the letter of Winter mode is answered with a letter, not a boarding pass.
// The paper of the page (site/winter-letter.css): a cream sheet on the night's navy, navy ink, Young Serif titles (Georgia
// where a mail client has only its own fonts), crossed boxes for what was ticked, the airmail edge of the envelope, a stamp
// with the tree. Tables, bgcolor and inline styles, no pictures, one column that needs no media query. "light only" keeps
// Apple Mail and Outlook from recolouring it; Gmail recolours paper and ink together, so it stays readable there.
export const isLetter = (t) => t.world === "winter";
const NAVY = "#16295A", SHEET = "#F4EDE0", SOFT = "#44527f", CROSS = "#AE2A1B", SERIF = "'Young Serif',Georgia,'Times New Roman',serif";
const RO_ASK = { "Indie / local": "Indie / locală", "Established": "Consacrată", "Yesterday :)": "Ieri :)", "1 - 3 months": "1 - 3 luni", "Just exploring": "Doar mă uit deocamdată", "Not sure yet": "Încă nu știu" };
const LT = {
  en: { lang: "en", subject: "Your letter to Cromatic Studios", h: "Your letter to Cromatic Studios", dear: "Dear", arrived: "Your letter has reached Strada Olari 9.", when: "We read it over the first coffee and answer within one working day. If you come by, the coffee is on us.",
    copy: "Here is what you wrote, for you to keep.", dreams: "What are we making?", biz: "What kind of business are you?", start: "When do you want to start?", msg: "A bit about it", you: "About you",
    sent: "Sent on", ref: "Reference", more: "Forgot something? Just reply to this email.", street: "Strada Olari 9, Bucharest", nav: "How to get to Olari 9", post: "Cromatic Post", v: (x) => EN_VAL[x] || x },
  ro: { lang: "ro", subject: "Scrisoarea ta către Cromatic Studios", h: "Scrisoarea ta către Cromatic Studios", dear: "Dragă", arrived: "Scrisoarea ta a ajuns pe Strada Olari 9.", when: "O citim la prima cafea și îți răspundem într-o zi lucrătoare. Dacă treci pe la noi, cafeaua e din partea noastră.",
    copy: "Mai jos e ce ne-ai scris, să rămână și la tine.", dreams: "Ce facem împreună?", biz: "Ce fel de afacere ai?", start: "Când vrei să începem?", msg: "Câteva cuvinte despre proiect", you: "Despre tine",
    sent: "Trimisă pe", ref: "Referință", more: "Ai uitat ceva? Răspunde direct la mailul ăsta.", street: "Strada Olari 9, București", nav: "Cum ajungi la Olari 9", post: "Poșta Cromatic", v: (x) => RO_ASK[x] || RO_VAL[x] || x }
};
export const letterSubject = (t) => `${LT[t.lang === "ro" ? "ro" : "en"].subject} \u00B7 ${t.ref}`;
// the form writes "23 DEC 2026"; a letter says "23 Dec 2026", "23 dec 2026" in Romanian
const letterDate = (t) => String(t.date || "").replace(/[A-Z]{3}/, (m) => (t.lang === "ro" ? m.toLowerCase() : m[0] + m.slice(1).toLowerCase()));
function letterHtml(t) {
  const T = LT[t.lang === "ro" ? "ro" : "en"], br = "overflow-wrap:anywhere;word-break:break-word;";
  const p = (html, size = 16, extra = "") => `<div style="font-family:${FONT};font-size:${size}px;line-height:${Math.round(size * 1.5)}px;color:${NAVY};${br}${extra}">${html}</div>`;
  const row = (html, pad) => `<tr><td bgcolor="${SHEET}" style="background:${SHEET};padding:${pad};">${html}</td></tr>`;
  const block = (title, html) => row(`<div style="font-family:${SERIF};font-size:19px;line-height:25px;color:${NAVY};padding-bottom:6px;">${title}</div>${html}`, "22px 24px 0");
  // a box with a cross in it, as on the page, and the words next to it
  const box = (x) => `<table role="presentation" cellpadding="0" cellspacing="0"><tr>
      <td valign="top" style="padding:5px 10px 5px 0;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td width="16" height="16" align="center" valign="middle" style="width:16px;height:16px;border:2px solid ${NAVY};font-family:Arial,sans-serif;font-size:16px;line-height:16px;font-weight:700;color:${CROSS};">&times;</td></tr></table></td>
      <td valign="top" style="padding:3px 0;">${p(esc(T.v(x)))}</td></tr></table>`;
  const edge = `<tr><td style="padding:0;font-size:0;line-height:0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;"><tr>${Array.from({ length: 24 }, (_, i) => { const c = ["#F65342", SHEET, "#119BFE", SHEET][i % 4]; return `<td height="8" bgcolor="${c}" style="height:8px;background:${c};font-size:0;line-height:0;">&nbsp;</td>`; }).join("")}</tr></table></td></tr>`;
  // the stamp: the tree in points of light; its edge is a dotted line in the paper's colour over the stamp's white
  const tree = [["#FED012", "&#9733;"], ["#FED012", "&bull;"], ["#FED012", "&bull; &bull;"], ["#F4EDE0", "&bull; &bull; &bull;"], ["#FED012", "&bull; &bull; &bull; &bull;"]].map(([c, s], i) => `<div style="font-family:Arial,sans-serif;font-size:${i ? 13 : 14}px;line-height:${i ? 9 : 14}px;color:${c};">${s}</div>`).join("");
  const stamp = `<table role="presentation" aria-hidden="true" width="92" cellpadding="0" cellspacing="0" style="width:92px;border:4px dotted ${SHEET};background:#ffffff;border-collapse:separate;"><tr><td style="padding:5px 5px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="${NAVY}" style="background:${NAVY};padding:8px 0 10px;">${tree}</td></tr></table></td></tr>
      <tr><td align="center" style="padding:5px 2px 6px;"><div style="font-family:${SERIF};font-size:13px;line-height:16px;color:${NAVY};">Olari 9</div><div style="font-family:${FONT};font-size:10px;line-height:13px;color:${CROSS};">${T.post}</div></td></tr></table>`;
  const facts = [letterDate(t) ? `${T.sent} ${esc(letterDate(t))}` : "", `${T.ref} ${esc(t.ref)}`].filter(Boolean).join("<br>");
  return `<!DOCTYPE html><html lang="${T.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title>${T.subject}</title><style>:root{color-scheme:light only;supported-color-schemes:light only}</style></head>
<body bgcolor="${NAVY}" style="margin:0;padding:0;background:${NAVY};">
<div style="display:none;max-height:0;overflow:hidden;font-size:1px;line-height:1px;color:${NAVY};">${T.arrived} ${T.when}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${NAVY}" style="background:${NAVY};"><tr><td align="center" style="padding:28px 12px;">
  <!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${SHEET}" style="max-width:600px;width:100%;table-layout:fixed;background:${SHEET};">
    ${edge}
    ${row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
      <td valign="top" style="padding-right:14px;"><h1 style="margin:0;font-family:${SERIF};font-size:27px;line-height:32px;font-weight:400;color:${NAVY};">${T.h}</h1>
        <div style="font-family:${FONT};font-size:14px;line-height:21px;color:${SOFT};padding-top:10px;">${facts}</div></td>
      <td valign="top" align="right" width="100" style="width:100px;">${stamp}</td></tr></table>`, "24px 24px 0")}
    ${row(`${p(`${T.dear} ${esc(t.first || t.name)},`, 17, "padding-bottom:12px;")}${p(`${T.arrived} ${T.when}`, 17, "padding-bottom:12px;")}${p(T.copy, 17)}`, "24px 24px 0")}
    ${t.msg ? block(T.msg, p(esc(t.msg).replace(/\n/g, "<br>"))) : ""}
    ${t.dreams.length ? block(T.dreams, t.dreams.map(box).join("")) : ""}
    ${t.biz ? block(T.biz, box(t.biz)) : ""}
    ${t.when ? block(T.start, box(t.when)) : ""}
    ${block(T.you, p([esc(t.name), esc(t.email), esc(t.phone)].filter(Boolean).join("<br>")))}
    ${row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="border-top:2px solid ${NAVY};padding-top:16px;">${p(T.more, 16, "padding-bottom:14px;")}
      <div style="font-family:${SERIF};font-size:19px;line-height:25px;color:${NAVY};">Cromatic Studios</div>
      ${p(`${T.street}<br><a href="mailto:hi@cromaticstudios.com" style="color:${NAVY};">hi@cromaticstudios.com</a><br><a href="tel:+40728978068" style="color:${NAVY};">+40 728 978 068</a><br><a href="https://www.google.com/maps/search/?api=1&amp;query=Cromatic+Studios+Strada+Olari+9+Bucuresti" style="color:${NAVY};">${T.nav}</a>`, 15)}</td></tr></table>`, "26px 24px 28px")}
  </table>
  <!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`;
}
function letterText(t) {
  const T = LT[t.lang === "ro" ? "ro" : "en"], part = (h, v) => (v ? ["", h, v] : []);
  return [`${T.dear} ${t.first || t.name},`, "", `${T.arrived} ${T.when}`, T.copy,
    ...part(T.msg, t.msg), ...part(T.dreams, t.dreams.map(T.v).join(", ")), ...part(T.biz, t.biz && T.v(t.biz)), ...part(T.start, t.when && T.v(t.when)),
    ...part(T.you, [t.name, t.email, t.phone].filter(Boolean).join("\n")),
    "", ...(letterDate(t) ? [`${T.sent} ${letterDate(t)}`] : []), `${T.ref} ${t.ref}`, "", T.more, "",
    "Cromatic Studios", T.street, "hi@cromaticstudios.com", "+40 728 978 068", `${T.nav}: https://www.google.com/maps/search/?api=1&query=Cromatic+Studios+Strada+Olari+9+Bucuresti`
  ].join("\n");
}
export function passHtml(t, who) {
  if (who === "passenger" && isLetter(t)) return letterHtml(t); // r653
  const T = langOf(t, who);
  const legs = [["DRM", "The Dream"], ...t.stops.map(([c, n]) => [c, T.v(n)]), ["OLR", "Olari 9"]];
  const route = legs.map(([c, n], i) => {
    const end = i === 0 || i === legs.length - 1;
    return `<td valign="bottom" style="font-family:${FONT};padding:0;white-space:nowrap;">
      <div style="font-size:${end ? 40 : 24}px;line-height:${end ? 40 : 26}px;font-weight:900;color:${INK};letter-spacing:-1px;">${esc(c)}</div>
      <div style="font-size:11px;color:#7a7a7a;font-weight:600;">${esc(n)}</div></td>`;
  }).join(`<td valign="middle" style="padding:0 8px 18px;color:#b5b5b5;font-size:14px;white-space:nowrap;">&middot; &middot; &middot; &#9992; &middot; &middot; &middot;</td>`);
  const chips = t.dreams.map((d) => `<span style="display:inline-block;margin:0 4px 4px 0;padding:4px 9px;border:1.5px solid ${INK};border-radius:99px;background:#fff1a6;font-size:11px;font-weight:700;">${esc(T.v(d))}</span>`).join("");
  const intro = who === "studio"
    ? `<b>${esc(t.name)}</b> just completed the route and booked a coffee. Reply to this email to answer them directly.${sourceOf(t) ? `<br>Source: ${esc(sourceOf(t))}` : ""}${worldOf(t) ? `<br>${esc(worldOf(t))}.` : ""}`
    : T === L.ro ? `Bine ai venit la bord, <b>${esc(t.first || t.name)}</b>. Boarding pass-ul tău e confirmat: îți răspundem într-o zi lucrătoare, iar cafeaua de la Olari 9 e din partea noastră.`
    : `Welcome aboard, <b>${esc(t.first || t.name)}</b>. Your pass is confirmed: we answer within one working day, and the coffee at Olari 9 is on us.`;
  return `<!DOCTYPE html><html><body style="margin:0;padding:0;background:#f2f2f2;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f2f2;"><tr><td align="center" style="padding:28px 12px;">
  <table role="presentation" width="760" cellpadding="0" cellspacing="0" style="max-width:760px;width:100%;">
    <tr><td style="font-family:${FONT};font-size:15px;line-height:22px;color:${INK};padding:0 4px 18px;">${intro}</td></tr>
    <tr><td>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:2.5px solid ${INK};border-radius:22px;background:${PAPER};border-collapse:separate;overflow:hidden;">
        <tr>
          <td valign="top" style="padding:0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr><td style="background:${YEL};border-bottom:2.5px solid ${INK};padding:14px 22px;font-family:${FONT};">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
                  <td style="font-size:11px;letter-spacing:2px;font-weight:800;color:${INK};">&#10035; CROMATIC AIR</td>
                  <td align="center" style="font-size:15px;letter-spacing:1px;font-weight:900;color:${INK};">${T.pass}</td>
                  <td align="right" style="font-size:11px;letter-spacing:2px;font-weight:800;color:${INK};">${T.booking} ${esc(t.ref)}</td>
                </tr></table>
              </td></tr>
              <tr><td style="padding:18px 22px 6px;"><table role="presentation" cellpadding="0" cellspacing="0"><tr>${route}</tr></table></td></tr>
              <tr><td style="padding:14px 22px 4px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                  <tr>${cell(T.passenger, esc(t.name))}${cell(T.flight, esc(t.flight))}${cell(T.date, esc(t.date))}${cell(T.boarding, esc(T.v(t.boarding)))}</tr>
                  <tr>${cell(T.klass, esc(T.v(t.klass)))}${cell(T.terminal, esc(t.terminal))}${cell(T.gate, esc(t.gate))}${cell(T.seat, esc(t.seat))}</tr>
                  <tr>${cell(T.contact, esc(t.email) + (t.phone ? " &middot; " + esc(t.phone) : ""), 2)}${cell(T.onboard, chips || "&mdash;", 2)}</tr>
                </table>
              </td></tr>
              ${t.msg ? `<tr><td style="padding:0 22px 20px;"><div style="background:#f3f0e8;border-radius:14px;padding:12px 14px;font-family:${FONT};">
                <span style="font-size:9px;letter-spacing:2px;color:#8a8a8a;font-weight:700;">${T.carry}</span><br>
                <span style="font-size:14px;line-height:20px;font-style:italic;color:#222;">&ldquo;${esc(t.msg).replace(/\n/g, "<br>")}&rdquo;</span></div></td></tr>` : ""}
            </table>
          </td>
          <td valign="top" width="200" style="width:200px;border-left:2.5px dashed #b9b2a0;background:${STUB};padding:18px 18px;font-family:${FONT};">
            <div style="font-size:10px;letter-spacing:2px;color:#8a7a3a;font-weight:800;padding-bottom:14px;">CROMATIC AIR &middot; ${esc(t.flight)}</div>
            <div style="font-size:9px;letter-spacing:2px;color:#8a8a8a;font-weight:700;">${T.passenger}</div>
            <div style="font-size:15px;font-weight:800;color:${INK};padding-bottom:12px;">${esc(t.name)}</div>
            <div style="font-size:9px;letter-spacing:2px;color:#8a8a8a;font-weight:700;">${T.to}</div>
            <div style="font-size:14px;font-weight:800;color:${INK};padding-bottom:12px;">${T.city}</div>
            <table role="presentation" cellpadding="0" cellspacing="0"><tr>
              <td style="padding-right:18px;"><div style="font-size:9px;letter-spacing:2px;color:#8a8a8a;font-weight:700;">${T.gate}</div><div style="font-size:30px;font-weight:900;color:${INK};">9</div></td>
              <td><div style="font-size:9px;letter-spacing:2px;color:#8a8a8a;font-weight:700;">${T.seat}</div><div style="font-size:30px;font-weight:900;color:${INK};">1A</div></td>
            </tr></table>
            <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:14px;"><tr>${bars(t.ref)}</tr></table>
            <div style="text-align:center;font-size:11px;letter-spacing:4px;color:#555;padding-top:6px;">${esc(t.ref)}</div>
          </td>
        </tr>
      </table>
    </td></tr>
    <tr><td style="padding:18px 4px 0;font-family:${FONT};font-size:12px;line-height:18px;color:#6a6a6a;">
      Cromatic Studios &middot; ${T.street} &middot; <a href="mailto:hi@cromaticstudios.com" style="color:${INK};">hi@cromaticstudios.com</a> &middot; +40 728 978 068<br>
      <a href="https://www.google.com/maps/search/?api=1&query=Cromatic+Studios+Strada+Olari+9+Bucuresti" style="color:${INK};font-weight:700;">${T.nav} &rarr;</a>
    </td></tr>
  </table>
</td></tr></table></body></html>`;
}

export function passText(t, who) {
  if (who === "passenger" && isLetter(t)) return letterText(t); // r653
  const T = langOf(t, who), ro = T === L.ro, c = (s) => s.charAt(0) + s.slice(1).toLowerCase();
  return [
    who === "studio" ? `${t.name} just completed the route${t.lang === "ro" ? " (from the Romanian website)" : ""}. Reply to answer them directly.${sourceOf(t) ? ` Source: ${sourceOf(t)}` : ""}${worldOf(t) ? ` ${worldOf(t)}.` : ""}` : ro ? `Bine ai venit la bord, ${t.first || t.name}. Îți răspundem într-o zi lucrătoare.` : `Welcome aboard, ${t.first || t.name}. We answer within one working day.`,
    "",
    `CROMATIC AIR - ${T.pass} ${t.ref}`,
    `${T.route}: ${["DRM", ...t.stops.map((s) => s[0]), "OLR"].join(" > ")}`,
    `${c(T.passenger)}: ${t.name}`, `${c(T.flight)}: ${t.flight}  ${c(T.date)}: ${t.date}  ${c(T.boarding)}: ${T.v(t.boarding)}`,
    `${c(T.klass)}: ${T.v(t.klass)}  ${c(T.gate)}: 9  ${c(T.seat)}: 1A`,
    `${c(T.contact)}: ${t.email}${t.phone ? " / " + t.phone : ""}`,
    `${c(T.onboard)}: ${t.dreams.map(T.v).join(", ") || "-"}`,
    t.msg ? `${c(T.carry)}: "${t.msg}"` : "",
    "",
    `Cromatic Studios - ${T.street} - hi@cromaticstudios.com`
  ].join("\n");
}

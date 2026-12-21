// Content for the lo-fi website (/site/ and /work/*). Images are referenced by the name of the
// variable that holds them in src/app.js (e.g. "art09"); the build swaps in the hashed file.
// Copy mirrors the 3D drive (CARD_COPY, PROJECTS_*, CASE_PAGES, the SCF and Two Minutes modals).

export const NAV = [
  ["#work", "Work"],
  ["#services", "Services"],
  ["/team/", "Team"],
  ["/journal/", "Journal"], // r518 (Daniel 9 Dec: "jurnal, vizibil in meniul principal")
  ["#contact", "Contact"]
];

export const CHAPTERS = [
  { k: "01", t: "The Dream", sub: "Brand Strategy", c: "#28C840", p: "Every brand starts as somebody's dream at a kitchen table. Two cups of coffee and a lot of hard questions later, the dream has a spine: your strategy, positioning, personas, the reason anyone should care.", items: ["Positioning", "Persona journeys", "Archetypes", "Naming", "Workshop at the table"] },
  { k: "02", t: "The Voice", sub: "Brand Experiences", c: "#B098C8", p: "Then the dream takes shape. A mark and a tone of voice, a box people keep, a space they walk into, a tee they wear. Everything people can see, hold and repeat about you when you are not in the room.", items: ["Identity design", "Packaging", "Brand book", "Spaces & merch", "Tone of voice"] },
  { k: "03", t: "The World", sub: "Digital Experiences", c: "#119BFE", p: "A voice needs a world to live in. Digital experiences. Places your customer can walk into and instantly feel who you are, before reading a single word.", items: ["UX & UI", "Rapid prototyping", "Digital experiences", "Design systems", "Information architecture"] },
  { k: "04", t: "The Crowd", sub: "Video Production & Growth", c: "#F65342", p: "A beautiful world with nobody in it is a museum. We bring the crowd. First with films people actually watch, from brand films to reels. Then with social and content strategy and performance campaigns that keep them coming back.", items: ["Brand films", "Reels", "Social & content strategy", "Performance campaigns", "Instagram growth"] }
];

// r449 (Daniel, 10 Nov: "sa facem cardurile de servicii si zona asta cat mai UX si clara"): the home's service cards and the
// first fold's channel bar, keyed by the five service pages (hubs.mjs, SERVICE_PAGES: the one split the site uses). Per
// service: its colour, what you get, and the situation it is for. One sentence each, nothing promised.
export const SERVICE_CARDS = {
  "brand-strategy": { c: "#28C840", get: "Positioning, personas and your value proposition in one sentence, worked out with you around one table.", when: "You have the dream, but not the words for it yet." },
  "brand-identity": { c: "#FED012", get: "A mark, type and colour, a tone of voice and a brand book. Packaging and signage too.", when: "You are launching, or you have outgrown the way you look." },
  "websites-apps": { c: "#119BFE", get: "Research, UX, interface design and development for digital experiences, from a shop to an app.", when: "Your customers meet you on a screen first." },
  "video-production": { c: "#F65342", get: "TV ads, brand films, campaign shoots and product photography, with post and sound in house.", when: "The brand has to move, speak and be seen." },
  "social-media-content": { c: "#B098C8", get: "A content plan, reels, social design and ad campaigns, made month after month.", when: "The brand is ready and it needs its crowd." }
};

export const SERVICES = [
  { t: "Branding & Design", c: "#28C840", items: ["Brand strategy", "Identity design", "Brand book", "Persona journeys", "Content design", "Generative AI for visuals"] },
  { t: "Video Production", c: "#FED012", items: ["Video production", "Photography", "Post production", "Sound design", "Generative AI for video"] },
  { t: "UX & UI Design", c: "#B098C8", items: ["Rapid prototyping", "Information architecture", "High quality mockups", "Digital experiences", "Design systems"] },
  { t: "Growth & Content", c: "#F65342", items: ["Content strategy", "Instagram growth", "Social post design", "Ad campaigns"] }
];

// route: which road it sits on in the drive; page: slug of its own case page
// r122: 1:1 with the map: every place on the map, street by street (A Coffee Street, B Fintech
// Boulevard, C Medical & Beauty Street with the Zdrovit yard, D The Shortest Shortcut)
export const STREETS = { A: ["Coffee Street", "#28C840"], B: ["Fintech Boulevard", "#119BFE"], C: ["Medical & Beauty Street", "#F28BA8"], D: ["The Shortest Shortcut", "#FED012"] };
export const PROJECTS = [
  // r528 (Daniel, 10 Dec: "cel lapterra e prea mare, ar trebui mai mic, cel de la two min mai mare la fel și oma, poate îl facem
  // full width și sip sub el, cu pain plaisir. la pain plaisir să punem o poză cu cutia de anemone"): rank puts a card first on
  // its street, in that order (before freshness); span: 12 gives it a whole row. Two Minutes and Lapterra share the first
  // row (7 + 5), OMA takes the next (its first fold, the wordmark and the forest folk), Sip and Pain Plaisir (the anemone box) share the third
  // tm-domino-card (Daniel, 15 Dec: "la cardul two min hai sa punem poza cu dominoul de cafele… peste tot pe unde avem card
  // two min"): the card's picture is the twelve boxes standing like dominoes on their warm plate (site/media/covers/
  // two-minutes-domino.jpg, 1200 square, composed like the case page's domino still). It is the card everywhere: the
  // portfolio, /work/, the streets, the related cases, the menu, the Street Index, the city's card and the case's share picture
  // r598 (Daniel, 17 Dec: "sa nu fie pain plaisir lat. cred ca slow coffee poate fi pe latime, card mare"): Slow Coffee moves up to
  // rank 6, the whole-row slot; Pain Plaisir, Sip and Artisan follow (7, 8, 9)
  // r595 (Daniel, 17 Dec: "sa punem craft coffee mult mai sus, inainte de sip. apoi steam, pain plaisir si sip, artisan, slow coffee"):
  // after Two Minutes, Lapterra and OMA (ranks 1-3) the order is Craft 4, Steam 5, Pain Plaisir 6, Sip 7, Artisan 8, Slow Coffee 9; the rest as before
  { name: "Two Minutes", cat: "Brand · Boxes · Film", c: "#111111", t: "#fff", poster: "Two minutes, forever", img: "m:covers/two-minutes-domino", badge: "bTm", page: "two-minutes", rank: 1, desc: "A specialty coffee shop brand made to be loved fast and remembered for long. Two minutes to fall for it, a lifetime as a regular.", street: "A" },
  // tm-case (Daniel, 5 Dec: "renunțăm la use case-ul Two Min Lab, că e același cu Two Minutes"): no card of its own any more;
  // the lab is a chapter of the Two Minutes page (CASES["two-minutes"], block tm: "lab"). The city keeps its Lab place.
  { name: "OMA Coffee", cat: "Brand · Coffee · Brașov", c: "#437743", t: "#fcfad4", poster: "We're brewing something", img: "m:oma2/card", page: "oma-coffee", rank: 3, span: 12, desc: "A specialty coffee shop at the foot of the mountains. Passionate baristas who love the craft of coffee as much as the peaks around them, and a brand as warm as the cup.", street: "A" },
  { name: "Sip Coffee & Wine", rank: 8, cat: "Branding · Communication", c: "#C9A227", t: "#14120c", poster: "Design in a cup", img: "m:cs/Sip_portfolio-Cromaticstudios", desc: "Complementing one of the best designed coffee shops in town with a branding that fits.", street: "A", page: "sip-coffee-wine" },
  // r591 (Daniel, 17 Dec: "la pain plaisir sa fie poza de aici, dar luata mare"): the stacked gift boxes from the page, cut
  // from the 3900 px original (edit-1PAIN_PLAISIR_DEC_25-60) at 4:3, so the boxes and the pastries fill the card
  { name: "Pain Plaisir", rank: 7, cat: "Video · Photo · Product design", c: "#ffffff", t: "#111111", poster: "Le bon pain", img: "m:pain-plaisir/card-boxes", street: "A", page: "pain-plaisir", desc: "A French-style bakery with a real oven at its heart. We made their video production, the photo shootings and the product design." },
  // yoshi-photos (Daniel, 17 Dec: "i like 27 more"): the card shows LOW-RES-27, the sushi chef in the YOSHI apron seen through the glass,
  // cropped 3:2 so the glasses and the apron both stay in the wide /work/ card (was the r520 apron-and-bowl photo)
  // r582 (Daniel, 17 Dec: "cardul izakaya nu full width"): Yoshi after Artisan and Slow Coffee, so the portfolio's whole-row slot goes to Artisan and Yoshi sits beside Slow Coffee (7 of 12)
  // r596 (Daniel, 17 Dec: "la artisan sa fie tot animata, cum avem animatiile de pe pagina"): the card plays the case page's
  // own gear block (the same pictures, drift and take-apart motion as .gf there), stepped frame by frame from the page
  // into a 16 s loop at the card's 4:3; its second row runs right to left, so the pill covers none of the products that come apart
  { name: "Artisan Coffee Gear", rank: 9, cat: "Brand universe · Digital experience", c: "#797c69", t: "#fff", poster: "Get to the core of your craft", img: "m:artisan-coffee-gear/gear", vid: "m:artisan-coffee-gear/card-gear", vidPoster: "m:artisan-coffee-gear/card-gear-poster", page: "artisan-coffee-gear", desc: "Coffee gear for passionate customers, in a tailor made environment with a personal voice. A whole brand world, from the letterform pattern to the digital experience.", street: "A" },
  // r605 (Daniel, 18 Dec: "la slow coffee de ce nu e video pe card?"): the tram loop v3 from his Gemini film (reversed into the
  // stop and out again, seamless), the poster at the station; on a phone the 4:3 crop keeps the poster in (vidPos)
  { name: "Slow Coffee Festival", rank: 6, cat: "Brand · Product · Since 2021", c: "#5B4B9E", t: "#fff", poster: "Year after year", img: "m:places/scf-poster", pos: "50% 19%", vid: "m:scf/card-statie-loop", vidPoster: "m:scf/card-statie-loop-poster", vidPos: "82% 50%", badge: "bScf", page: "slow-coffee-festival", desc: "The biggest coffee lovers community in the country. We upgrade its brand universe year after year, so every edition feels familiar and brand new at the same time.", street: "A" },
  // r588 (Daniel, 17 Dec: "crop cat sa se vada si mancarea si logo"): card picture = the tuna bowl in front of the YOSHI apron
  { name: "Yoshi Izakaya", cat: "Communication · Content", c: "#F4876F", t: "#2a0f0b", poster: "Izakaya, central Bucharest", img: "m:yoshi-izakaya/card-bowl", badge: "bYoshi", desc: "A Japanese izakaya in central Bucharest. Menu, content and photography.", street: "A", page: "yoshi-izakaya" },
  // r608 (Daniel, 18 Dec: "la berero video asta, dar pe orizontala... prima varianta, cu scrisul drept. pune-o pe card"): the stop-motion
  // of the cans turned on its side, every frame with a word taken out, 8.2 s, no sound
  { name: "Berero", cat: "Brand · Labels · Campaigns", c: "#f4f4f0", t: "#111111", poster: "BERERO", vid: "m:casa-berero/card-cans", vidPoster: "m:casa-berero/card-cans-poster", badge: "bBerero", page: "casa-berero", desc: "COMM and UNITY, two cans that spell one word, and the campaigns for Berero's six-packs.", street: "A" }, // r138e: "Berero", not "Casa Berero" (Daniel)
  { name: "Steam Coffee Shop", rank: 5, cat: "Branding · Growth · Product", c: "#2f9e4f", t: "#fff", poster: "Pioneers stay fresh", img: "steamCoverImg", vid: "m:covers/steam-cut", vidPoster: "m:covers/steam-cut-poster", badge: "bSteam", page: "steam", desc: "A pioneer brand refreshed for its community. New energy for the people who were there from the start, and a clear invitation for the ones just arriving.", street: "A" },
  // lapterra-case (Daniel, 8 Dec 2026): lapterra.ro has been live since 2 Dec, so the WIP tile becomes a real case. Its
  // picture is the middle of the Christmas table from the site (Bogdan Botofei · Plan B Studio). The digital experience
  // is ours; the identity is not, so the card names the digital experience only
  // r517 (Daniel, 9 Dec): the card shows the lit sign over the Iași door (Vadim Corcescu), comes first on its street
  // in the listings (fresh) and carries a yellow "Freshly delivered project" tag; its place on the map stays where it is
  { name: "Lapterra", cat: "Patisserie · Digital experience", c: "#7c2128", t: "#f3c87c", poster: "From Bucovina, to your table", img: "m:lapterra-case/card", page: "lapterra", rank: 2, street: "A", fresh: "Freshly delivered project", desc: "Preorders by city and pickup day for a patisserie from Bucovina: a Christmas table you shop from, a catalog, checkout and the system behind it." },
  // r589 (Daniel, 17 Dec: "cutia de la craft coffee e tot blurry. poate nu facem cardul asa mare"): the box picture is only 861 px wide,
  // so Craft leaves the whole-row slot for ARCA (1600 px) and takes the 5-of-12 slot after Kómpus
  { name: "ARCA Resort", cat: "Packaging · Caviar · Livery", c: "#7a1f2b", t: "#f6f2ea", poster: "ARCA", img: "m:arca/caviar-photo", page: "arca-resort", desc: "Caviar tins, a van and smoked-fish trays for a resort-destination with its own ponds and production.", street: "A" },
  { name: "Kómpus", cat: "Brand", c: "#B098C8", t: "#14120c", poster: "Founder vision, bottled", img: "m:cs/Kompus-Cromaticstudios-cover", badge: "bKompus", desc: "Differentiating a coffee shop in the market by enabling the founder's vision.", street: "A", page: "kompus" },
  // r592 (Daniel, 17 Dec: "cutia craft coffee, si animata" + "am si video asta pentru craft coffee"): the card plays the
  // stickered box on its turntable (the 10 s turntable film, there and back in 20 s, slowing to a stop at both ends so the loop
  // has no seam); the poster is its first frame. img is the new 4000 px still, cut square, for the pages that show a picture
  { name: "Craft Coffee", rank: 4, cat: "Branding · Digital experience", c: "#119BFE", t: "#0d0c09", poster: "The coffee equipment", img: "m:craft-coffee/box-sharp", vid: "m:craft-coffee/box-stickers", vidPoster: "m:craft-coffee/box-stickers-poster", page: "craft-coffee", desc: "The official distributor of La Marzocco, Mazzer, PuQPress and Fellow in Romania. A brand and a shop built to equip the passion for coffee.", street: "A" },
  { name: "Antila", cat: "Brand · Illustration · Packaging", c: "#F2C200", t: "#1a1405", poster: "Super delicios", img: "m:antila/hero", page: "antila", desc: "A charcuterie brand with a bold wordmark, a cast of disruptive characters and packaging you spot from the end of the aisle.", street: "A" },
  { name: "UNDÉ", cat: "Brand · Signage · Merch", c: "#2b6fd6", t: "#ffffff", poster: "Băcănie & delicii", img: "m:unde/basket", page: "unde", desc: "ARCA's grocery stores: a hand-drawn basket and three formats, each in its own colour.", street: "A" },
  { name: "Patiline", cat: "Digital experiences · Photo · Rebranding", c: "#d71920", t: "#ffffff", poster: "Fresh off the line", street: "A", page: "patiline", desc: "Industrial bread and croissants, made by machines you can watch. We built their digital experiences, for distribution and for the brand, shot their own-production bakery range, and rebranded Patiline Bakery." },
  { name: "Bepco", cat: "Energy · Brand · Digital", c: "#2fae5a", t: "#ffffff", poster: "Energy, built", img: "m:cs/Bepco-1", page: "bepco", street: "B", desc: "An energy company with a brand and a digital presence to match the power it builds." },
  { name: "Investimental", cat: "UX · UI · Product", c: "#119BFE", t: "#0d0c09", poster: "Win in digital", img: "m:cs/Investimental-Cromaticstudios-1-e1759417114960", badge: "bInvestimental", desc: "The newest retail broker in the market, helped to win in digital. Information architecture, high quality mockups and a product experience built for first-time investors.", street: "B", page: "investimental" },
  { name: "Infinity Capital", cat: "Identity · Digital", c: "#DCA54A", t: "#202631", poster: "Infinity", street: "B", page: "infinity-capital", desc: "Financial investments for visionary clients, from Craiova. Brâncuși's Endless Column closed into a ring, slate, ink and gold, stationery and a digital experience." },
  { name: "Assetto", cat: "Product · Brand", c: "#1f8a3a", t: "#fff", poster: "Tech in fintech", img: "m:cs/Assetto-Cromaticstudios-5", badge: "bAssetto", desc: "Putting the tech in fintech. Product and brand for a data-driven platform.", street: "B", page: "assetto" },
  { name: "Longshield", cat: "Brand · Digital experience", c: "#253322", t: "#E7B43C", poster: "Longshield", street: "B", page: "longshield", desc: "Long-term investments, under a shield drawn on the golden ratio. Strategy, logo, brandbook, stationery and a digital experience for an investment group." },
  { name: "Venevo", cat: "Brand · Digital experience · Fintech", c: "#7A5EAC", t: "#ffffff", poster: "Venture opportunity", img: "m:places/venevo", street: "B", page: "venevo", desc: "Fractional startup investing, for everyone. A dynamic V✳ logo, purple and yellow, and a digital experience that opens the door to venture opportunities." },
  { name: "ESD", cat: "Rebranding · Digital experience", c: "#E30613", t: "#ffffff", poster: "ESD", street: "B", page: "esd", desc: "The largest electronics service network in Romania, speaking for itself at last. Positioning, rebranding, fleet and esdrom.ro." },
  { name: "Unchain Festival", cat: "Festival · Brand", c: "#111111", t: "#ffffff", poster: "Unchained", street: "B", page: "unchain-festival", desc: "The Davos of CEE fintech, inside Oradea Fortress. Strategy, identity and a digital experience where one red thread builds the fortress." },
  { name: "Witanalytica", cat: "Business intelligence · Brand", c: "#275c5c", t: "#ffffff", poster: "Data made easy", img: "m:places/witanalitica", street: "B", page: "witanalytica", desc: "Business intelligence in a calm, consultative voice. Deep teal, a line of orange and a mark built from a pie chart, a keyhole and an open circle." },
  { name: "Techventures Bank", cat: "Rebranding · Digital experience", c: "#1D2A42", t: "#ffffff", poster: "Techventures", street: "B", page: "techventures-bank", desc: "The first entrepreneurial bank in Romania, refreshed: silver wings, landscapes in navy and a digital experience with a human approach to banking." },
  { name: "Clinica Sante", cat: "Clinic · Brand · Film", c: "#2f9e4f", t: "#ffffff", poster: "Health is not an option", img: "m:cs/Clinica-Sante", page: "clinica-sante", street: "C", desc: "Recommended by doctors, signed off by patients: the Clinica Sante TV film and brand work." },
  { name: "The Aesthetic Court", cat: "Digital experience · UX · UI", c: "#1a0909", t: "#c89b3c", poster: "Toxin on trial", img: "m:tac/d-hero", page: "the-aesthetic-court", desc: "A medical congress staged as a courtroom at the Palace of the Parliament, and a digital experience built as the trial itself.", street: "C" },
  { name: "Zdrovit", noCard: true /* r611 (Daniel, 21 Dec: "la zdrovit scoatem poza din oras, si il punem ca titlu pentru proiectele de mai jos"): no card with the city picture; Zdrovit is the title over its brands (zdRow) */, cat: "Beauty & Supplement Park", c: "#e30613", t: "#ffffff", poster: "Zdrovit", street: "C", desc: "Beauty & Supplement Park: the Zdrovit brands Cromatic Studios works for, in one place." }, // TASK-074: one place on the map, its brands in ZDROVIT_BRANDS below
  { name: "Sofmedica", cat: "Medical · A yard with a clinic", c: "#2b6fd6", t: "#ffffff", poster: "Sofmedica", street: "C", desc: "Sofmedica, with a small yard of its own and Medcity, the clinic, inside it. By Cromatic Studios." },
  { name: "Medcity", cat: "Clinic · In the Sofmedica yard", c: "#18a39b", t: "#ffffff", poster: "Medcity", street: "C", desc: "Medcity, the clinic inside the Sofmedica yard. By Cromatic Studios." },
  { name: "Clinica Dr. K", cat: "Aesthetics medical center", c: "#b88a6e", t: "#ffffff", poster: "Clinica Dr. K", street: "C", desc: "Clinica Dr. K, an aesthetics medical center on Medical & Beauty Street. By Cromatic Studios." },
  { name: "Toskani MED", cat: "Brand strategy · Packaging · Barcelona", c: "#E8A33D", t: "#2a1a05", poster: "Layers of beauty", street: "C", page: "toskani-med", desc: "Non-invasive aesthetics for doctors who care, from Barcelona. Their core, their archetype, two visual concepts and packaging for new ranges." },
  { name: "Darya Hope", cat: "Brand strategy · Social media · Packaging", c: "#f08fb0", t: "#2a0f17", poster: "Science based skincare", img: "m:darya-hope/rescue-bottles", page: "darya-hope", street: "C", desc: "The Core of a science based skincare brand, ideas for its social media and the Rescue Drops packaging." }, // r179: its case page
  { name: "Tracy J", cat: "Brand strategy · Identity · Packaging", c: "#62c6a6", t: "#0c2a20", poster: "Get your glow on!", img: "m:tracy-j/jar-pink", page: "tracy-j", street: "C", desc: "The Core of a skincare brand with a joyous voice, its visual identity, packaging and brand universe." }, // r179: its case page
  { name: "Routine Paris", cat: "Brand · Identity", c: "#28C840", t: "#0e0e0e", poster: "Make it a ritual", img: "routineCoverImg", vid: "m:covers/routine", vidPoster: "m:cs/ROUTINE_SHY-EXTREME-5-1", badge: "bRoutine", page: "routine-paris", desc: "A daily ritual brand with a Parisian address and an indie heart. Built to be part of somebody's morning, every morning.", street: "C" },
  { name: "Altius", cat: "Medical", c: "#16a89b", t: "#ffffff", poster: "Altius", img: "m:cs/Cromatic-Studios-Altius-8", page: "altius", street: "C", desc: "Medical brand and digital work by Cromatic Studios." },
  // r474e (Daniel): Zoetis is out of the portfolio for now (no case page, the card was not good enough). To bring it back:
  // { name: "Zoetis", cat: "Animal health", c: "#f2763b", t: "#2a1205", poster: "Zoetis", street: "C", desc: "Animal health communication by Cromatic Studios." },
  { name: "Elithia", dw: 7 /* r611 (Daniel, 21 Dec: "mai mic cardul sofmedica. mai mare cel elithia"): 7 of 12 columns, the card after it (Sofmedica) takes 5 */, cat: "Medical", c: "#f08a70", t: "#2a0f08", poster: "Joyful motherhood", img: "m:cs/Elithia-Cromaticstudios-homepage", card: "m:cs/Elithia-Cromaticstudios-card-ribbon", cardM: "m:cs/Elithia-Cromaticstudios-card-ribbon-m" /* r613 (Daniel, 21 Dec: "lasam doar partea de sus la eltithia cu logo"): only the ribbon wordmark, from Ribbon_Elithia, framed 4:3 for the card and 3:4 for a phone square or portrait (r612's board stays in the repo, unused) */, page: "elithia", street: "C", desc: "Making motherhood soothing and joyful: brand, digital experience and content for a women's health clinic." },
  { name: "Echo School", cat: "Social media · Instagram", c: "#7b4fd6", t: "#ffffff", poster: "From gamer to creator", img: "m:echo-school/cover", page: "echo-school", street: "B", desc: "Two years of Instagram for a School of Technology, Digital Arts & Videogames in Bucharest: posts, stories, carousels, reels and campaigns." }, // r159: the case page is live
  { name: "Sticker Republic", cat: "Stickers · Print", c: "#FFD21F", t: "#111111", poster: "Stick it", street: "D", desc: "Stickers for everything and everyone: the little yellow house on the lane, plastered with its own work.", page: "sticker-republic" },
  { name: "Printoteca", cat: "Print on demand", c: "#ffffff", t: "#111111", poster: "Printed one by one", street: "D", desc: "Print on demand with no minimum orders: tees and hoodies printed one by one, for anyone who wants to sell their own.", page: "printoteca" }
];

// TASK-074 (Daniel, 21 Oct): Zdrovit is ONE place (Parusan is not in it: Daniel, 21 Oct, "out completely"), the Beauty & Supplement Park (no case page of its own); these are the
// brands in it, the ones Cromatic delivered for. One list for the map's Zdrovit card, the drive's Zdrovit panel (both
// built from it by build/build.mjs) and the website's "In Zdrovit" row. Fields: name; line = one factual line (EN), ro =
// the same in Romanian (the map; the website's Romanian comes from site/i18n/ro.json); page = the slug of its case page
// (/work/<slug>/), when it has one: add it here and the brand opens its page everywhere; site = the official product
// website Cromatic made (later; not shown yet). Daniel (21 Oct): no Zdrovit brand has a portfolio card of its own (not
// in PROJECTS): they are all on the Zdrovit card; cat and desc (a brand with a page) feed its case page's SEO, the
// "On the same street" ending and llms.txt.
export const ZDROVIT_BRANDS = [
  { name: "Lacalut", page: "lacalut", line: "Oral care", ro: "Îngrijire orală", cat: "Smart TV ads · Motion", desc: "Lacalut White & Repair on LG Smart TV home screens: three still formats and a 15-second banner in motion." },
  { name: "Litorsal", page: "litorsal", line: "Electrolytes and minerals", ro: "Electroliți și minerale", cat: "Billboards · Posters · Product visuals", desc: "Three campaign lines for an electrolyte tube, from a 6 x 3 m billboard to a metro poster." },
  { name: "Maximag", page: "maximag", line: "Magnesium bisglycinate", ro: "Magneziu bisglicinat", cat: "Smart TV ads · Motion", desc: "Maximag Bisglicinat on LG Smart TV home screens: three still formats and a 15-second banner with a short story in it." },
  { name: "Help 4 Brain", page: "help-4-brain", line: "A nootropic", ro: "Un nootropic", cat: "Pharma · Product · Marketing", desc: "Enabling a pharma challenger to become a leader.", c: "#B098C8", t: "#14120c", poster: "Challenger to leader", img: "m:cs/Cromatic-Studios-Help4brain-1" /* its card on the service pages, as it was */ },
  { name: "Aspasia", page: "aspasia", line: "Collagen for skin, hair and nails", ro: "Colagen pentru piele, păr și unghii" },
  { name: "Bonilash", page: "bonilash", line: "Lash and brow serum", ro: "Ser pentru gene și sprâncene" },
  { name: "Glucopil", page: "glucopil", line: "Blood sugar, with plant extracts", ro: "Glicemie, cu extracte din plante" },
  { name: "Gripovit", page: "gripovit", line: "Cold and flu sachets", ro: "Plicuri pentru răceală și gripă" },
  { name: "Lacium", page: "lacium", line: "Probiotics", ro: "Probiotice" },
  { name: "OchiSan", page: "ochisan", line: "Eyelid ointment", ro: "Unguent pentru pleoape" },
  { name: "Optisomn", page: "optisomn", line: "Sleep, with melatonin", ro: "Somn, cu melatonină" },
  { name: "Parasoftin", page: "parasoftin", line: "Foot care", ro: "Îngrijirea picioarelor" },
  { name: "Periferisan", page: "periferisan", line: "Peripheral nervous system support: numbness, tingling", ro: "Suport pentru sistemul nervos periferic: amorțeală, furnicături" },
  { name: "Prevomit", page: "prevomit", line: "Nausea and travel sickness", ro: "Greață și rău de călătorie" },
  { name: "Slaboficat", page: "slaboficat", line: "Slimming", ro: "Slăbire" },
  { name: "Supramax", page: "supramax", line: "Joints", ro: "Articulații" },
  { name: "Vizik", page: "vizik", line: "Eye drops", ro: "Picături pentru ochi" },
  { name: "Vizimel", page: "vizimel", line: "Eyes: lutein and zeaxanthin", ro: "Ochi: luteină și zeaxantină" }
];

export const CLIENT_BADGES = ["bScf", "bTm", "bSteam", "bRoutine", "bInvestimental", "bKompus", "bYoshi", "bAssetto", "bCargus"];
export const FRIENDS = ["Erste Bank", "Microsoft", "Global Records", "Cargus", "Digi", "AWS", "Kastel Group", "Rațiu & Rațiu", "Catapult", "Robofun", "Open Bar", "Chef Sosin", "Direct Booking", "Noal Dental Clinic", "Skin Aesthetics", "Brewzeus", "7 Oale"];

export const CREW = ["Cristian", "Daniel", "Ana", "Coz", "Alexandra", "Stefan", "Adina", "Anne", "Iulică", "Melissa"];
// face crops, by the variable that holds them in src/app.js
export const CREW_FACE_VARS = { "Cristian": "crewFaceCristian", "Daniel": "crewFaceDaniel", "Ana": "crewFaceAnaMare", "Coz": "crewFaceCoz", "Alexandra": "crewFaceAlexandra", "Stefan": "crewFaceStefan", "Adina": "crewFaceAdina", "Anne": "crewFaceAnne", "Iulică": "crewFaceIulica", "Melissa": "crewFaceMelissa" };
// one line per human, shared with the drive (src/app.js CREW_INFO)
export const CREW_INFO = {
  "Cristian": { role: "Partner · CEO & Strategy Master", bio: "Asks the question nobody asked yet, then builds the plan around the answer. Keeps the studio pointed at what matters for your business, and the coffee pointed at the table." },
  "Daniel": { role: "Founder · Partner · Creative Architect", bio: "Draws the blueprint of a brand before anyone picks a colour: the idea, the system, the world it lives in. Then stays on site until it is built the way it was drawn.", instagram: "https://www.instagram.com/daniel.stoic/" },
  "Ana": { bio: "Turns a brief into something you want to look at twice. Patient with the details, impatient with the obvious." },
  "Coz": { bio: "The one who finds the shot, the angle or the joke that makes the whole thing click. Calm on set, loud in the good ideas." },
  "Alexandra": { bio: "Keeps the many moving parts moving in the same direction. Knows where every file, deadline and promise lives." },
  "Stefan": { bio: "Makes things work, on screen and behind it. If it can be built, he is already building it." },
  "Adina": { bio: "Listens first, writes second. Finds the words a brand would say if it could talk, and the tone it should say them in." },
  "Anne": { bio: "An eye for the small things that make a big impression: the crop, the colour, the pause between two frames." },
  "Iulică": { bio: "Brings the energy into the room and the frame. Equally at home behind a camera and in front of a moodboard." },
  "Melissa": { bio: "Curious about everything, careful with everything. The fresh pair of eyes that spots what the rest of us got used to." }
};
export const CREW_COLORS = ["#28C840", "#FED012", "#B098C8", "#119BFE", "#F65342"];
// r133: the vibe of the studio (Daniel's pick): the house at Olari 9 and the people in it
export const CREW_PHOTOS = [
  { src: "m:vibe/from-the-stairs", cap: "The studio, from the stairs", big: true },
  { src: "m:vibe/balcony", cap: "Lunch on the balcony" },
  { src: "m:vibe/get-words-shit-best-done-boss", cap: "Get shit done" },
  { src: "m:vibe/infinite-coffee", cap: "" },
  { src: "m:vibe/window-seat", cap: "The window seat" },
  { src: "m:vibe/lolz", cap: "Olari 9, the studio" },
  { src: "m:vibe/poze", cap: "On set" },
  { src: "m:vibe/doggo", cap: "Head of morale" }
];

export const OFFICES = [
  { addr: "Strada Muniției 5", year: "2014", c: "#FED012", note: "One room, 15 square metres, below street level." },
  { addr: "Strada Trifești 5", year: "2015", c: "#B098C8", note: "The second desk. Still small, already stubborn." },
  { addr: "Șoseaua Nordului", year: "2015–2016", c: "#28C840", note: "We didn't move, we grew. A second address up north." },
  { addr: "Strada George Călinescu 54", year: "2016", c: "#F65342", note: "The villa with the red mansard, across the street from Two Minutes." },
  { addr: "Strada Mircea Eliade 18", year: "2019", c: "#119BFE", note: "More room, more people, the first proper studio floor." },
  { addr: "Strada Olari 9", year: "Today", c: "#FED012", note: "Where it all happens now. The door is open, the coffee is on." }
];

export const FORM = {
  dreams: ["Branding", "Website / App", "Video", "Growth & Social", "Not sure yet"],
  biz: ["Indie / local", "Startup", "Scale-up", "Established"],
  when: ["Yesterday :)", "1 - 3 months", "Just exploring"]
};

// ---- the case pages ----
export const CASES = {
  "slow-coffee-festival": {
    name: "Slow Coffee Festival",
    c: "#5B4B9E", t: "#fff",
    eyebrow: "Slow Coffee Festival · Brand universe · By Cromatic Studios",
    title: "For five years, we've been shaping the face of Slow Coffee Festival.",
    lead: "Not just a logo and a poster, but a <b>positioning</b> and a <b>visual language</b> that connects with people, not slides.",
    meta: ["2021 · 2022 · 2023 · 2024 · 2025", "Brand · Posters · Merch · Digital · Spatial"],
    // r136: the whole story from the old site (cromaticstudios.com/proiecte/slow-coffee-festival-history/), in its
    // order: each edition's posters with the old page's stickers, the statements between them, then SLOW (2025):
    // the brand platform, the hands, the palette, the applications. Pictures: site/media/scf (the WP originals).
    heroArt: ["m:scf/vh-1", "m:scf/vh-2", "m:scf/vh-3"], heroArtLabel: "Slow Coffee Festival: a visual history",
    swatches: ["#9DB18C", "#D6A9CE", "#E9C878"],
    blocks: [
      { h: "2021", yr: "m:scf/yr-2021", p: "The first face of the festival: hand-drawn, warm, a little rebellious.", art: ["m:scf/st-5th-edition", "m:scf/st-hand"], artCls: "mid", imgs: ["m:scf/p21-slow", "m:scf/p21-aeropress"], poster: true, layout: "rail" },
      { say: "For us, branding is more than design: it's <b>meaning</b>, a <b>voice</b> and a <b>vibe made visible</b>." },
      { h: "2022", yr: "m:scf/yr-2022", p: "Bolder type, brighter colour: a poster system that could shout from any wall in Bucharest.", art: ["m:scf/st-arrow"], imgs: ["m:scf/p22-slow", "m:scf/p22-sloth", "m:scf/p22-aeropress", "m:scf/p22-story-1", "m:scf/p22-story-2", "m:scf/p22-story-3"], poster: true },
      { say: "A way to turn <b>values</b> into graphics, and graphics into something you actually <b>feel</b>." },
      { h: "2023", yr: "m:scf/yr-2023", p: "The system matures: layouts breathe, illustration and photography start talking to each other.", art: ["m:scf/st-seven", "m:scf/st-blob"], imgs: ["m:scf/p23-sloth", "m:scf/p23-aeropress", "m:scf/p23-seven"], poster: true },
      { say: "The festival grew bigger and more ambitious every year. <b>And so did its looks.</b>" },
      { h: "2024", yr: "m:scf/yr-2024", p: "Four editions in, the brand could stretch across posters, merch, digital and the venue itself.", imgs: ["m:scf/p24-spiral", "m:scf/p24-slow", "m:scf/p24-aeropress"], poster: true },
      { say: "After four years of building and learning, we're entering a new chapter. At the heart of it all, we've returned to the essence:", big: "SLOW" },
      { h: "Brewing a Visual Language", p: "For over eight years, Slow Coffee Festival has grown from a passionate gathering of specialty coffee lovers into Romania's landmark coffee celebration. Cromatic Studios has shaped the visual language and brand universe that reflects the festival: a place where coffee is culture, people are central and every gesture matters.", art: ["m:scf/hand-phone"], artCls: "solo",
        pillars: [
          { k: "Culture", h: "Slow Living", c: "#9DB18C", p: "At its heart, Slow Coffee Festival celebrates intentional living. In a world obsessed with speed and instant gratification, the festival invites visitors to pause, savour and immerse themselves not only in their coffee, but also in the moments, conversations and shared experiences around it." },
          { k: "Impact", h: "Coffee Community", c: "#D6A9CE", p: "Specialty coffee is more than what's in the cup: it's about story, craft, ethics and ecosystem. The festival is the heartbeat of this community, connecting roasters, baristas, producers and passionate coffee lovers. It shifts the conversation: from “what coffee do you like?” to “why do you like it?”, and from “what's your favourite café?” to “who's behind your favourite cup?”" },
          { k: "Voice & Feelings", h: "Life as a Festival", c: "#E9C878", p: "The festival's voice celebrates joy, curiosity and presence. It encourages people to treat life like a festival: intentional, mindful and memorable. Every interaction, every visual element, should reflect that energy." }
        ] },
      { art: ["m:scf/icon-1", "m:scf/icon-2", "m:scf/icon-4", "m:scf/icon-5", "m:scf/icon-3"], artCls: "icons", small: true },
      { h: "The Visual Manifesto: Hands as a Language", p: [
        "From this positioning, we distilled the visual identity down to its essence: <b>hands</b>. Illustrated in simple outlines, hands become the metaphor for craft, connection and ritual. They press an Aeropress, pass a cup, roast coffee, or perform gestures that celebrate skill and attention.",
        "Hands are versatile: they can tell stories, demonstrate craft and convey emotion, all while keeping the festival's slow and intentional energy at the centre.",
        "Hands are universal, human and instantly recognisable, forming the heart of the festival's visual identity."
      ] },
      { say: "A palette that speaks of <b>slow mornings</b>, <b>shared conversations</b> and <b>the ritual of brewing</b>. These colours reflect the sensory world of coffee, community and slowness.",
        palette: [
          { n: "Sage Bean", c: "#9DB18C", p: "Calm, grounding, balance" },
          { n: "Lavender Roast", c: "#D6A9CE", p: "Subtlety, craftsmanship, human touch" },
          { n: "Golden Crema", c: "#E9C878", p: "Warmth, optimism, approachability" }
        ],
        note: "These colours are flexible, allowing for consistency across posters, digital content, merch and spatial design, while remaining warm and inviting." },
      { say: "Bringing the brand to life gently animates atmosphere and memory with <b>warm, welcoming colour, tone and movement</b>.", vid: "scfVideo",
        list: ["Posters and banners that feel alive and intentional.", "Merch that people want to wear beyond the festival.", "Digital platforms that echo the slow, human energy.", "Stage and venue design that immerses visitors in craft and ritual."] },
      { say: "The system is <b>sustainable</b>: designed to grow with the festival and remain relevant for years, with only minor adjustments as the festival evolves." }
    ]
  },
  // lapterra-case (Daniel, 8 Dec 2026): the Lapterra case, interactive. Its own hero (the first story playing in a phone), its
  // own chapters (lp: "table" | "order" | "catalog" | "steps" | "phones" | "hood" | "shops" | "credits", rendered by site/lp-case.mjs:
  // the Christmas table you walk along, the stories recorded on lapterra.ro, the system behind the orders), its own small
  // stylesheet and script (site/lp-case.css, site/lp-case.js), on this page only. Daniel, 8 Dec: the identity is not
  // ours and is not mentioned; the page presents the digital experience only
  "lapterra": {
    name: "Lapterra",
    c: "#41040d", t: "#fffdf1",
    theme: "lp",
    eyebrow: "Lapterra · Digital experience · By Cromatic Studios",
    title: "Christmas from Bucovina, one tap from your table.",
    lead: "Lapterra is a patisserie from Bucovina that bakes after mum's notebook. Three shops, in Suceava, Iași and București, and a courier for the rest of Romania. We built the digital experience where people preorder by city and pickup day: the Christmas home page, the catalog, the checkout and the system behind every order. Over 200 customers ordered in the first 6 days.",
    swatches: ["#41040d", "#7c2128", "#f3c87c", "#fffdf1"],
    meta: ["Digital experience · Preorders · Checkout", "Live since 2 December 2026"],
    link: { href: "https://lapterra.ro/", label: "Visit lapterra.ro" },
    blocks: [
      { lp: "table", h: "The Christmas table", pt: ["The Christmas", "table"], p: "The home page ends on the Christmas table, photographed in one long take. Scroll and you walk along it. Thirteen gold dots sit on thirteen products. Tap one and it shows what the platform does with it." },
      { lp: "order", h: "A shop, a day", pt: ["A shop,", "a day"], p: "Every shop bakes on its own schedule, so the order starts with where you pick it up. Then the day. The cozonac goes into the oven the night before. Courier orders are paid by card, the rest in the shop." },
      { lp: "catalog", h: "One shop window", pt: ["One shop", "window"], p: "Cozonaci, cakes, boxes and gift sets, each with its photo, its weight and the price of the shop you picked. Change the shop and the prices follow." },
      { lp: "steps", h: "Baked the night before", pt: ["Baked the", "night before"], p: "The cozonac page shows how it is made, in seven short clips filmed by Lapterra in their own lab." },
      { lp: "phones", h: "Made for the phone", pt: ["Made for", "the phone"], p: "lapterra.ro on a phone, screen by screen: the shop, the calendar, the cart, the checkout, and the small pages too, down to the 404." },
      { lp: "hood", h: "From the order to the oven", pt: ["From the order", "to the oven"], p: "An order does not stop at the screen. It lands straight in the client's ERP, with the customer's name, the pickup day and a status that stays in sync. No one types it in twice." },
      { lp: "shops", h: "Three shops and a courier", pt: ["Three shops", "and a courier"], p: "Suceava, Iași and București, and a courier for the rest of Romania." },
      { lp: "credits" }
    ]
  },
  "two-minutes": {
    name: "Two Minutes",
    c: "#111111", t: "#fff",
    // tm-case (Daniel, 5 Dec): the page is interactive. Its own hero (the shelf of 12 boxes, after Anne's animation),
    // its own chapters (tm: "product" | "craft" | "choc" | "lab" | "ten" | "film", rendered by site/tm-case.mjs),
    // its own small stylesheet and script (site/tm-case.css, site/tm-case.js), loaded on this page only
    theme: "tm",
    eyebrow: "Two Minutes · Brand, packaging & film · By Cromatic Studios",
    title: "Two minutes to fall for it. A lifetime as a regular.",
    // tm3 (Daniel, 14 Dec): the page is the approved v3 (site/tm-case.mjs page, its words there); "remembered for long"
    lead: "Identity, packaging, editorial and film for a specialty coffee brand made to be loved fast and remembered for long. Poured daily at Aricescu 50A. Two Minutes has been our client, friends and our neighbours for a decade.",
    meta: ["Brand · Packaging · Editorial · Film", "Two Min Lab · Boxes · Merch"],
    // the film from ten years ago: no longer the opening; the last chapter (block tm: "film", id #film), muted and looping,
    // started when it comes into view (build/film.mjs data-auto). Daniel, 5 Dec: the hero's "See how it all started"
    // fast-forwards the page down to it
    // r564 (Daniel, 17 Dec, the Two Minutes audit §3): no longer by itself: the poster and its play button until a click
    // (on it, or on "See how it all started"), so nothing comes from YouTube before the visitor asks for the film
    youtube: "m4-5T3i3wN0",
    youtubeAuto: false,
    blocks: [
      // r493f (Daniel, 5 Dec: "unde e logo în 12 culori e prea basic. mai bine scoatem pe tot"): no system chapter; the
      // shelf keeps its colour names and its own tint
      { tm: "product", h: "The product", p: "The boxes up close, line by line. Point at one and the wall takes its colour." },
      { tm: "craft", h: "Made for the hand", p: "Hot foil, a window cut with rounded corners and a strip that says pull tab to open. Every detail is there for the moment you pick the box up." },
      { h: "Inside the boxes", p: "Every box carries a card with the coffee's story: The Blueprint, Silent Punch, Mosto, set in a typewriter voice, with the recipe on the back. And a cube for the Roastery.", imgs: ["m:tm/card-blueprint", "m:tm/card-silent", "m:tm/card-mosto", "m:tm/card-silent-photo", "m:tm/cube-roastery"], alts: ["The Blueprint story card from a Two Minutes coffee box", "The Silent Punch story card from a Two Minutes coffee box", "The Mosto story card from a Two Minutes coffee box", "The Silent Punch card next to its box", "The Two Minutes Roastery cube"] },
      { tm: "choc", h: "Two Min chocolate", p: "An orange box, the green TWO MIN and Răzvan Idicel's stamp in copper foil. Made by Tradiții din Natură in Reghin. Watch the dieline fold itself into the box." },
      // r137: the Ghica Popa drop, in big portrait frames; the whole crew closes it, full width
      { h: "Two Minutes × Ghica Popa", p: "A T-shirt drop with Ghica Popa, shot in the studio with friends, a guitar and a pile of tees.", layout: "tall", imgs: ["m:tm/tee-033", "m:tm/tee-081", "m:tm/tee-014", "m:tm/tee-045", "m:tm/tee-022", "m:tm/tee-041", "m:tm/tee-071"], pos: [null, "47% 50%", null, null, null, "38% 50%"], alts: Array(7).fill("Two Minutes × Ghica Popa T-shirt drop, shot in the Cromatic studio") },
      { imgs: ["m:tm/tee-048"], caps: ["Friends, a guitar and the tees, in the studio."] },
      // r340 (Daniel: the Two Min Lab drinks are off the site for now): no bottles, no tonic until the launch; the lab keeps
      // its own identity work (the sketches on grid paper, the acrylic signs, the box film, the Lab cubes) in its own red
      // r493g (Daniel, 5 Dec: "nu mai începem cu cutia care se folduiește ... lăsăm doar foaia de hârtie de la Ion, Tumin Lab și
      // ultima poza din mașină"): no box film; the sketch, the mark, the signs in the car, laid out as one story, no rail
      { tm: "lab", h: "Two Min Lab", p: "Two Minutes' flavour laboratory, micro-roastery and kitchen got an identity of its own: from the first sketches on grid paper to the acrylic signs, fresh from the maker.", imgs: ["labSketch", "m:tm/cubes-lab", "labSigns"], alts: ["Ion's first Two Min Lab logo sketches on grid paper", "The Two Min Lab wordmark, in red", "The Two Min Lab acrylic signs, fresh from the maker"], caps: ["Ion's first sketches, on grid paper.", "The mark they became.", "The signs, fresh from the maker, on the back seat."] },
      // r493g ("cele de 3 ani să nu mai fie așa ca și carusel"): the three artworks as one composition, no rail
      { tm: "ten", h: "Ten years", p: "Two Minutes turned ten, in the brand's red and green.", imgs: ["m:tm/ten-years", "m:tm/ten-ani", "m:tm/ten-green"], alts: ["Two Minutes 10 YRS anniversary artwork in red", "Two Minutes 10 ANI anniversary artwork", "Two Minutes ten years artwork in green"] },
      // the end of the page (r493g, Daniel: "și poți scoți credituri de la final"): no credits chapter
      { tm: "film", h: "Where it all started", p: "The film we made with Two Minutes ten years ago. It plays on mute. The sound is one click away." }
    ]
  },
  "the-aesthetic-court": {
    name: "The Aesthetic Court",
    c: "#1a0909", t: "#c89b3c", theme: "tac",
    eyebrow: "The Aesthetic Court · Digital experience · By Cromatic Studios",
    title: "Toxin on trial. Experts debate. The jury decides.",
    lead: "A one-day aesthetic medicine congress staged as a courtroom, at the Palace of the Parliament in Bucharest. We built its digital experience as the trial itself: the charge, the bench of experts, the order of proceedings, the jury's live vote and the verdict.",
    meta: ["Digital experience · UX · UI · Art direction", "Palace of the Parliament · Bucharest", "One trial. Many perspectives. One verdict."],
    swatches: ["#120707", "#3a0d18", "#c89b3c", "#f4f0ea"],
    hero: "m:tac/d-hero", heroFrame: true,
    blocks: [
      { h: "The charge", p: "The case file opens the experience: botulinum toxin, accused of being the most used and least questioned molecule in aesthetic medicine. Paper, a court stamp and a date set the tone before anyone speaks.", imgs: ["m:tac/d-charge"], frame: true },
      { h: "The bench", p: "Eight experts take the stand, each with a portrait card and a file to open: the speakers presented as witnesses for the defence and the prosecution.", imgs: ["m:tac/d-bench"], frame: true, phones: ["m:tac/m-bench"] },
      { h: "Order of proceedings", p: "The programme reads like a docket: registration, the opening of the court, three trials (upper face, mid face, lower face & neck), breaks, and the final jury vote.", imgs: ["m:tac/d-proceedings"], frame: true, tall: true },
      { h: "Where science faces judgment", p: "The venue: the Palace of the Parliament, at night. Over a hundred international experts in the room, eight speakers on the stand, one verdict decided live by the jury.", imgs: ["m:tac/d-venue"], frame: true, phones: ["m:tac/m-venue"] },
      { h: "Jury deliberation", p: "How the room works on the day: a motion is read, both sides argue, and every seat votes. The scales of justice, in the court's gold.", imgs: ["m:tac/d-jury"], frame: true, phones: ["m:tac/m-jury"] },
      { h: "The verdict", p: "After the first edition, the experience turns: the verdict is delivered, and the next date will be announced here.", imgs: ["m:tac/d-date", "m:tac/d-verdict"], frame: true }
    ],
    link: { href: "https://theaestheticscourt.com/", label: "Visit theaestheticscourt.com ↗" }
  },
  "arca-resort": {
    name: "ARCA Resort",
    c: "#7a1f2b", t: "#f6f2ea",
    eyebrow: "ARCA · Resort, restaurant, events · Blăgești, Bacău · By Cromatic Studios",
    title: "A resort-destination, with nature as an accomplice.",
    lead: "At ARCA, quiet and adventure, food with real taste and slow relaxation come together: Lotca, a fishermen's restaurant on a pontoon, Tiny Houses and Lotca Rooms, Foliage for events, and an ecosystem that grows its own fish and ingredients. We designed the products that carry its name.",
    meta: ["Packaging · Caviar · Livery · Trays", "Blăgești, Bacău"],
    swatches: ["#7a1f2b", "#2a2357", "#c9b27a", "#f6f2ea"],
    hero: "m:arca/dusk",
    blocks: [
      { h: "The place", p: "Ponds, a pontoon, the restaurant and the halls of Foliage, where weddings and private events happen against the landscape.", imgs: ["m:arca/lake", "m:arca/hall", "m:arca/table2", "m:arca/dish"] },
      { h: "ARCA Caviar", p: "Gold Imperial and Imperial, in tins dressed in deep navy and burgundy, with the thin ARCA lettering at the centre: a premium product that still feels like the resort.", imgs: ["m:arca/caviar-pair", "m:arca/caviar-photo", "m:arca/caviar-set", "m:arca/caviar-photo3"] },
      { h: "A palette for every edition", p: "The same tin, explored across colours and finishes before the final line-up.", imgs: ["m:arca/caviar-colors", "m:arca/caviar-set2", "m:arca/caviar-photo2", "m:arca/caviar-photo4"] },
      { h: "The van", p: "The delivery van as a moving shelf: ARCA's jars, life-size, along the side.", imgs: ["m:arca/van-side", "m:arca/van-back", "m:arca/van-side2"] },
      { h: "Skin trays", p: "Kraft trays for the smoked fish, with an illustrated pattern and a green ARCA band.", imgs: ["m:arca/tray", "m:arca/tray2"] }
    ],
    link: { href: "https://arca-resort.ro/", label: "Visit arca-resort.ro ↗" }
  },
  "antila": {
    name: "Antila",
    c: "#F2C200", t: "#1a1405",
    eyebrow: "Antila · Super delicios · Since 2025 · By Cromatic Studios",
    title: "Antila. Super delicios.",
    lead: "A charcuterie brand from a farm where animals are raised with care, 100% Romanian. A bold black oval wordmark, two type families, a cast of funny, disruptive illustrations, and packaging in purple, yellow and coral that you spot from the end of the aisle.",
    meta: ["Brand identity · Illustration · Packaging", "Premio · Archivo Expanded"],
    swatches: ["#111111", "#F2C200", "#7b5bb5", "#e8735a"],
    hero: "m:antila/hero",
    blocks: [
      { h: "The mark", p: "A heavy, friendly wordmark in a black oval, with “din 2025” and “super delicios” around it. It works stamped, printed on paper, or on a farm sign.", imgs: ["m:antila/logo", "m:antila/logo-paper"] },
      { h: "Type and illustrations", p: "Premio for the headlines, Archivo Expanded for everything that needs to be read. Then the characters: fun, a little disruptive, drawn to hold the products in their hands.", imgs: ["m:antila/fonts", "m:antila/ilustratii"] },
      { h: "Products from meat", p: "Mezeluri for the whole family: the brand on paper, wraps and labels.", imgs: ["m:antila/mezeluri", "m:antila/yellow", "m:antila/paper", "m:antila/wrap"] },
      { h: "Packaging", p: "Frankfurters, pastă de mici, carnați moldovenești, salam de vară: each product with its own colour and its own character.", imgs: ["m:antila/crenv-purple", "m:antila/carnati", "m:antila/mici", "m:antila/crenv-yellow"] },
      { h: "Labels, flat", p: "The full labels, ready for print.", imgs: ["m:antila/label-crenv", "m:antila/label-mici", "m:antila/label-carnati", "m:antila/label-salam"] },
      { imgs: ["m:antila/salam", "m:antila/pastrama"] }
    ]
  },
  "unde": {
    name: "UNDÉ",
    c: "#2b6fd6", t: "#ffffff",
    eyebrow: "Undé · Băcănie & delicii · ARCA's grocery stores · By Cromatic Studios",
    title: "Undé. Băcănie & delicii.",
    lead: "ARCA's grocery stores. A hand-drawn basket and a warm, handwritten wordmark, then three formats (Market, Store and Concept), each with its own colour, so every shop feels local and part of the same family.",
    meta: ["Brand identity · Signage · Merch", "Market · Store · Concept"],
    swatches: ["#c45c2a", "#2b6fd6", "#3f8a4a", "#f4ead6"],
    hero: "m:unde/basket",
    blocks: [
      { h: "From sketch to mark", p: "The search started with the shelf: bottles, jars, a basket. The basket won, drawn by hand with the wordmark underneath.", imgs: ["m:unde/marks", "m:unde/logo", "m:unde/logo-line", "m:unde/badge"] },
      { h: "Three formats, three colours", p: "Undé Market, Undé Store, Undé Concept: one system, recognisable at a glance, each with its own colour.", imgs: ["m:unde/market", "m:unde/store", "m:unde/concept", "m:unde/formats"] },
      { h: "Colour and shape", p: "Terracotta, blue and green, and a set of cut-paper shapes for everything around the logo.", imgs: ["m:unde/shapes", "m:unde/blue", "m:unde/orange", "m:unde/green"] },
      { h: "In the hand", p: "Tote bags, aprons, paper bags, and a pattern of everything you can find on the shelves.", imgs: ["m:unde/tote", "m:unde/apron", "m:unde/bag", "m:unde/pattern"] },
      { h: "On the street", p: "Light boxes and facade signs, designed down to the last fixing.", imgs: ["m:unde/lightbox", "m:unde/sign-concept", "m:unde/sign-lit", "m:unde/facade"] }
    ]
  },
  "artisan-coffee-gear": {
    name: "Artisan Coffee Gear",
    c: "#797c69", t: "#fff",
    eyebrow: "Digital brand canvas · Brand universe · By Cromatic Studios",
    title: "Artisan, coffee gear.",
    lead: "Artisan provides <b>coffee gear</b> to <b>passionate</b> customers in a <b>tailor made</b> environment with a <b>personal</b> voice. Helping them <b>join the specialty coffee community</b> and feel <b>understood</b>.",
    meta: ["Archetype · Explorer 60% / Ruler 40%", "Direction · The one who knocks", "Ailerons · Gruppo · Gotham"],
    swatches: ["#797c69", "#1e1d1d", "#e4e1d8", "#efefef"],
    blocks: [
      { h: "The direction", p: "“The One Who Knocks”. Only the best coffee gear, understood, coffee community: three keywords that decided every choice that followed.", imgs: ["art05", "art02"] },
      { h: "Type and colour", p: "Ailerons for the mark, Gruppo and Gotham for everything else. An olive, ink and paper palette that lets the equipment be the hero.", imgs: ["art07"] },
      { h: "A pattern out of the letterform", p: "The A of Artisan folds into a repeating chevron: a texture that runs across tape, packaging and posters without ever repeating itself the same way twice.", imgs: ["art08", "art10"] },
      { h: "The gear, drawn as blueprints", p: "Every machine rendered as a technical illustration, so a shop can read the catalogue like a manual.", imgs: ["art09", "art15"] },
      { h: "Identity in the hand", p: "Business cards, washi tape, polo shirts, brochures: the system built to be touched.", imgs: ["art12", "art13"] },
      { h: "The digital experience", p: "“Get to the core of your craft.” A shop that reads like an atelier: botanical line art, generous space, the machines centre stage.", imgs: ["art17", "art18", "art19"] },
      { h: "Green beans, straight from the source", p: "Packaging and campaign for the raw side of the business: Fairtrade Columbia, brought in directly.", imgs: ["art22", "art23"] }
    ]
  },
  "craft-coffee": {
    name: "Craft Coffee",
    c: "#119BFE", t: "#0d0c09",
    eyebrow: "Branding & digital experience · By Cromatic Studios",
    title: "Craft Coffee. The coffee equipment.",
    lead: "Craft Coffee distributes and services professional espresso and brew equipment, picked from the most respected names in the world. We built the brand that equips the passion, and the shop that sells it.",
    meta: ["Official distributor · La Marzocco · Mazzer · PuQPress · Fellow", "Str. Bratului 7, Sector 2 · Bucharest", "Brand · Identity · Packaging · Uniforms · Ecommerce"],
    swatches: ["#119BFE", "#e63445", "#357abe", "#f8f5f0"],
    blocks: [
      { h: "A mark made to be stamped", p: "A circular badge with the wordmark cut across the middle: it reads as a seal of approval on a box, embroidered on a patch, or pressed into tape.", imgs: ["craftPatch"] },
      { h: "The box that arrives first", p: "“Your coffee equipment is here.” Before the machine is unpacked, the packaging already sounds like the brand.", imgs: ["m:craft-coffee/box-hd"] },
      { h: "Worn by the people who install it", p: "Uniforms and bags for the technicians: the part of the brand that actually shows up at your bar.", imgs: ["craftUniform", "craftBag"] },
      { h: "Cards in two tempers", p: "The stationery runs in red and blue, the two halves of a company that both sells and services.", imgs: ["craftCardRed", "craftCardBlue"] }
    ],
    link: { href: "https://craftcoffee.ro", label: "Visit craftcoffee.ro ↗" }
  }
};

// brand canvases: one wide artboard, split into its elements by site/canvas/split-canvas.py,
// shown as a horizontal page (vertical scroll on desktop, drag on phones)
export const CANVASES = {
  // r139c (N46): the page's address spells the brand (it was /work/witanalitica/, which server.js now 301s here);
  // the folder of the artboard keeps its old name
  "witanalytica": {
    name: "Witanalytica", dir: "witanalitica", c: "#275c5c", t: "#ffffff",
    eyebrow: "Witanalytica · Business intelligence · Brand canvas · By Cromatic Studios",
    title: "Data made easy.",
    lead: "Business intelligence for companies that want results, said in a calm, consultative voice. The mark grew from three shapes, a pie chart, a keyhole and an open circle. Around it: deep teal, a line of orange, plenty of light grey, and an approach in seven steps, from the problem statement to improvements that last.",
    meta: ["Brand identity · Stationery · Presentations · Social · Digital experience", "Campton · Fahkwang"],
    swatches: ["#275c5c", "#f58531", "#a2a5a5", "#109781"]
  },
  "oma-coffee": {
    name: "OMA Coffee", dir: "oma", c: "#437743", t: "#fcfad4",
    eyebrow: "OMA Coffee · Brașov · Brand canvas · By Cromatic Studios",
    title: "We're brewing something.",
    lead: "A specialty coffee shop at the foot of the mountains. Passionate baristas who love the craft of coffee as much as the peaks around them, and a brand as warm as the cup: a rounded wordmark, a family of hand-drawn explorers, and a palette of Roast, Forest, Summit and Parchment.",
    meta: ["Brand identity · Packaging · Merch · Menus · Social", "Block W1G · Necto Mono"],
    swatches: ["#5b3535", "#437743", "#a9d8e8", "#fcfad4"]
  }
};

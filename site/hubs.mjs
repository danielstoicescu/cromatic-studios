// Industry hubs and service pages for drive.cromaticstudios.com.
// Plain data. Every fact here comes from public/llms-full.txt, public/llms.txt or site/data.mjs.
// Inline HTML allowed: <strong> and <a href="/work/slug/">.

export const INDUSTRIES = [
  {
    slug: "coffee-food-drink",
    street: "A",
    streetName: "Coffee Street",
    title: "Specialty coffee, food & drink branding in Bucharest",
    desc: "Branding, packaging, digital experiences and content for coffee shops, bakeries and food brands. Two Minutes, Steam, Craft Coffee and Slow Coffee Festival.", // r136: under 155 characters
    eyebrow: "Coffee Street", // r373: no count (Daniel: "de scos bulina cu numărul de proiecte")
    h1: "Coffee, food and drink brands, made by regulars.",
    lead: "Cromatic Studios is a Bucharest branding studio for specialty coffee, food and drink. We design the brand, the box, the shop and the feed for the places people come back to.",
    intro: [
      "Coffee is where we grew up. <a href=\"/work/two-minutes/\">Two Minutes</a> has been our client, friends and our neighbours for a decade, and in the Cromatic City we always stop there for four double espressos. Then the street filled up. Specialty shops like <a href=\"/work/steam/\">Steam</a>, Sip and OMA Coffee in Brașov. Equipment brands like <a href=\"/work/craft-coffee/\">Craft Coffee</a> and Artisan Coffee Gear. And <a href=\"/work/slow-coffee-festival/\">Slow Coffee Festival</a>, the biggest coffee lovers community in the country, whose brand universe we have upgraded every edition since 2021.",
      "Food and drink followed the coffee. A French-style bakery with a pastry that deserved its own name. A craft beer with two cans that spell one word. A charcuterie brand you spot from the end of the aisle. A fish farm that grew into a resort, with its own caviar. A B2B bakery that wanted to look like a partner. Each one got the same order of work. Strategy first, then a mark, a box, a shop and a feed that all sound alike.",
      "The sector asks a lot of a brand. It has to work on a cup, a shelf, a van and a phone screen, often on the same day. It has to make a regular feel at home and give a stranger a reason to walk in. We design for both, from our studio at Strada Olari 9 in Bucharest, for coffee, food and drink brands across Romania."
    ],
    offer: [
      { t: "Coffee shop branding", p: "Logos, palettes, menus, cups and in-store posters for the places people queue at. Sip got two semicircles drawn from its arches, Kómpus a world map of sandwiches, and Steam a refreshed steaming cup with a line its team can say out loud." },
      { t: "Packaging that wins the shelf", p: "Coffee boxes picked up like favourite books at Two Minutes. COMM and UNITY cans for Berero. Caviar tins, jars and smoked-fish trays for ARCA Resort. Antila's charcuterie in purple, yellow and coral, each product with its own character." },
      { t: "E-commerce experiences for coffee gear", p: "We built craftcoffee.ro, the digital experience of the official La Marzocco, Mazzer, PuQPress and Fellow distributor in Romania. Accessories go straight to the cart, machines go to a quote request. Artisan Coffee Gear got a digital experience that reads like an atelier." },
      { t: "Festival brands", p: "Slow Coffee Festival has worn our posters, merch and digital since 2021, upgraded every edition so it feels familiar and brand new. In 2025 it went back to its essence, slow, in Sage Bean, Lavender Roast and Golden Crema." },
      { t: "Food photo, film and content", p: "We shoot food the way it should be eaten. The Anemone torn and bitten for Pain Plaisir, a full season at Steam, the grill and the bar at Yoshi Izakaya, with content strategy, social media and ad campaigns behind them." },
      { t: "Brand families for food businesses", p: "When one name has to carry many, we build the family. ARCA at the top with Lotca, Foliage and Tiny Houses around it. UNDÉ's three grocery formats in three colours. Urban Bun, Sandwich+ and Primo for Patiline, one per channel." }
    ],
    cases: ["two-minutes", "slow-coffee-festival", "steam", "craft-coffee", "artisan-coffee-gear", "casa-berero", "arca-resort", "antila", "pain-plaisir", "sip-coffee-wine", "patiline", "unde", "kompus", "oma-coffee", "yoshi-izakaya"],
    faq: [
      ["Who designs coffee shop brands in Bucharest?", "Cromatic Studios, an independent creative studio at Strada Olari 9, founded in 2012. Our coffee clients include Two Minutes, Steam Coffee Shop, Sip Coffee & Wine, OMA Coffee in Brașov, Kómpus in Constanța, the equipment brands Craft Coffee and Artisan Coffee Gear, and Slow Coffee Festival, Romania's biggest coffee community."],
      ["What does a coffee or food brand project include?", "Usually a strategy, then an identity with logo, colours, type and a tone of voice. After that come the things guests touch, such as menus, cups, boxes, labels, signage, uniforms and merch, plus a digital experience and social content. Craft Coffee got a badge system, packaging, uniforms, merch and craftcoffee.ro, a shop built as a digital experience."],
      ["Do you design food and drink packaging?", "Yes. We designed the coffee boxes and story cards for Two Minutes, can labels for Berero's COMM lager and UNITY IPA, caviar tins, jar labels and skin trays for ARCA Resort, packaging and print-ready labels for Antila, and a gift box with flavour stickers for the Pain Plaisir Anemone."],
      ["Can you refresh a café brand without losing the regulars?", "That was the Steam brief. A pioneer of Bucharest specialty coffee had started to blend in. We began with surveys and interviews with guests, kept the steaming cup they recognise, and built a bolder voice and a palette pulled from the shop around one idea, belonging."],
      ["Do you build e-commerce experiences for coffee equipment?", "Yes. craftcoffee.ro is a WooCommerce shop with an editorial skin, more than 60 products, brand pages for partners like La Marzocco and Fellow, and quote requests for the machines. For Artisan Coffee Gear we carried a whole brand universe, letterform pattern included, into its digital experience."],
      ["Do you do social media for restaurants and cafés?", "Yes. For Yoshi Izakaya we built a content strategy, shot the dishes, the bar and the guests in the restaurant, and ran events and ad campaigns that brought new customers through the door. Sip Coffee & Wine opened with a social media launch that brought in its first guests."]
    ],
    services: ["brand-identity", "brand-strategy", "websites-apps", "social-media-content"]
  },

  {
    slug: "finance-fintech",
    street: "B",
    streetName: "Fintech Boulevard",
    title: "Fintech, banking & investment branding in Bucharest",
    desc: "Brand strategy, identity and digital experiences for banks, brokers and fintech. Investimental, Techventures Bank and Unchain Festival, from Bucharest.",
    eyebrow: "Fintech Boulevard",
    h1: "Finance brands with a human face.",
    lead: "Cromatic Studios designs brand strategy, identities and digital experiences for banks, brokers, investment groups, fintech startups and energy companies in Romania. Clear for the regulator, warm for the customer.",
    intro: [
      "Money is a serious subject, and finance brands tend to dress for it the same way. We help each one find a look and a voice of its own. <a href=\"/work/techventures-bank/\">Techventures Bank</a>, the first entrepreneurial bank in Romania, got silver wings and landscapes in navy. <a href=\"/work/longshield/\">Longshield</a> Investment Group got a mountain inside a Roman shield, drawn on the golden ratio. <a href=\"/work/infinity-capital/\">Infinity Capital</a>, from Craiova, got Brâncuși's Endless Column, closed into a ring, in slate, ink and gold.",
      "On this boulevard the product matters as much as the logo. For <a href=\"/work/investimental/\">Investimental</a>, the newest retail broker in the market, we ran stakeholder workshops and user research, then designed two design systems and a trading experience, in the browser and as a native mobile app, for novices and experts alike. <a href=\"/work/assetto/\">Assetto</a>, a blockchain-based real estate startup, got a brand strategy, an edgy visual universe and a digital experience, from the landing page to the mobile app UI.",
      "The street runs wider than banking. <a href=\"/work/esd/\">ESD</a>, the largest electronics service network in Romania, now speaks for itself. Bepco brings high-efficiency cogeneration to Brașov. <a href=\"/work/unchain-festival/\">Unchain Festival</a> gathers CEE fintech inside Oradea Fortress, and its digital experience sells the passes. Every project starts the same way, at a table in Bucharest, with strategy first and the design built on top of it, so a bank, a broker and a power plant each end up sounding like themselves."
    ],
    offer: [
      { t: "Positioning for banks and investment firms", p: "We write the Core and the archetype before anyone draws. Techventures Bank's strategy pairs freedom with a sense of groundedness. Longshield is a Ruler with some Sage, 70/30. ESD is Hero and Ruler, built on one X factor, to be as fast as possible." },
      { t: "Identity and brandbooks", p: "Marks, type, colour and the rules that hold them. Brâncuși's Endless Column as a ring for Infinity Capital, Longshield's golden-ratio shield with gold foil, Techventures Bank's wings in metal, each delivered with a brandbook or a brand canvas." },
      { t: "Trading and fintech experiences", p: "UX research, information architecture, design systems and interactive prototypes, tested with users. Investimental's digital experience, in the browser and as a native app, merged separate platforms for each currency into one, with KYC, GDPR and AML requirements built into the flows." },
      { t: "Digital experiences that explain complex things", p: "bepco.ro explains cogeneration in plain words. esdrom.ro shows one-hour and one-day service, repair tracking and cost estimates. Techventures Bank shows account packages through landscapes, and Longshield keeps the share price one scroll away." },
      { t: "Fintech events and conferences", p: "Unchain Festival, the summer festival of CEE fintech, got a brand strategy, an identity built on one red thread and unchainfestival.com, with the agenda, speakers, delegates, passes and travel on every screen." },
      { t: "Fleet, signage and merch", p: "Finance brands live offline too. ESD's vans announce “am ajuns” from the roof. Techventures Bank's wings sit on the branch façade and on cars at night. Longshield and Infinity Capital got stationery, roll-ups and pins." }
    ],
    cases: ["investimental", "unchain-festival", "techventures-bank", "esd", "longshield", "infinity-capital", "assetto", "bepco"], // r159b (Daniel: Echo School is at Dacia 99, not a fintech case); was: Echo School stands on this boulevard on the map
    faq: [
      ["Which branding studio in Romania works with fintech and banks?", "Cromatic Studios, an independent creative studio in Bucharest. Our finance work includes Techventures Bank, the first entrepreneurial bank in Romania, the retail broker Investimental, Longshield Investment Group, Infinity Capital Investments, the blockchain real estate startup Assetto and Unchain Festival, the summer festival of CEE fintech at Oradea Fortress."],
      ["Do you design trading platforms and banking apps?", "Yes. For Investimental we ran stakeholder workshops, user research and a competitor audit, defined three personas, then designed two design systems and a trading experience, in the browser and as a native mobile app, with interactive prototypes, usability testing and developer handoff. The platform won design awards and is considered best practice in the market."],
      ["How do you make a finance brand feel trustworthy without looking like every bank?", "We start from strategy and an archetype, then draw from them. Longshield's mark is a mountain inside a Roman shield, on golden-ratio proportions. Techventures Bank uses wings for freedom, grounded by dark navy. Infinity Capital says it believes in Romania through a symbol, not through colours: Brâncuși's Endless Column, closed into a ring."],
      ["Can you build a digital experience for a fintech conference?", "Yes. unchainfestival.com covers an agenda on four stages, more than 130 speakers with filters, delegates, partners, three pass types, a fortress map and a travel page with routes to Oradea. One red thread from the logo builds the fortress as you scroll, on desktop and phone."],
      ["Do you work with energy and B2B companies?", "Yes. Bepco, a high-efficiency cogeneration company from Brașov, got a brand facelift, an animated hexagon mark, bepco.ro and video content we kept making after the rebrand. ESD, the largest electronics service network in Romania, got a positioning strategy, a rebrand, fleet livery, uniforms and esdrom.ro."]
    ],
    services: ["brand-strategy", "brand-identity", "websites-apps"]
  },

  {
    slug: "healthcare",
    street: "C",
    streetName: "Medical & Beauty Street",
    title: "Healthcare, clinic & pharma branding in Bucharest",
    desc: "Brand strategy, digital experiences, TV ads and content for clinics, pharma and aesthetic medicine. Elithia, Clinica Sante, Toskani MED and Help4Brain.", // r136: under 155 characters
    eyebrow: "Medical & Beauty Street",
    h1: "Healthcare brands that feel like care.",
    lead: "Cromatic Studios builds brands, digital experiences, films and content for clinics, laboratories, pharma and aesthetic medicine, in Romania and abroad. Precise for the doctor. Calm for the patient.",
    intro: [
      "Healthcare asks a brand for two things at once. It has to be precise enough for a doctor and warm enough for a patient who is worried. On Medical & Beauty Street we design for both. <a href=\"/work/elithia/\">Elithia</a>, a women's health clinic in Bucharest founded by internationally experienced gynaecologists, got a soft wordmark, ribbons that carry its specialties and a digital experience that puts the doctors first. <a href=\"/work/clinica-sante/\">Clinica Sante</a>, a national network of medical laboratories, got a TV spot and a line people repeat.",
      "The street runs well past Bucharest. <a href=\"/work/toskani-med/\">Toskani MED</a>, an aesthetic medicine company in Barcelona that works with doctors, started from the Core and left with two packaging concepts, both carrying one line, designed by the skin architects in Barcelona. <a href=\"/work/routine-paris/\">Routine Paris</a> took a perfume boutique from Bucharest to Paris. <a href=\"/work/the-aesthetic-court/\">The Aesthetic Court</a> staged a congress as a courtroom at the Palace of the Parliament, and we built its digital experience as the trial.",
      "Pharma has its own rules. <a href=\"/work/help-4-brain/\">Help4Brain</a>, a nootropic produced by Zdrovit, needed to educate people in a market where most hear about a supplement from a doctor or a pharmacist. <a href=\"/work/altius/\">ALTIUS</a>, a leader in veterinary pharmaceutical distribution, needed to look like the leader it is. Both got strategy, a digital experience and video, made by the same studio in Bucharest. ALTIUS then kept us on as its long-term video partner, including Vets Congress."
    ],
    offer: [
      { t: "Clinic branding and digital experiences", p: "Elithia got a wordmark, a flowing symbol, a palette of peach, teal and lilac, a business card for each doctor in a colour of their own, and elithia.ro, which introduces the doctors first and keeps an appointment one tap away." },
      { t: "TV ads for medical brands", p: "For Clinica Sante we made a TV spot that opens on a question, who tests the people who run the tests, and closes on the line “Recomandată de medici, parafată de pacienți”. Recommended by doctors, stamped by patients." },
      { t: "Pharma launches that educate", p: "Help4Brain launched with a brand and content strategy, reels with experts and creators on memory, sleep and focus, a TV commercial, ad campaigns, influencer marketing and help4brain.ro, which explains the science in plain words." },
      { t: "Aesthetic medicine and packaging", p: "Toskani MED's workshop set the archetype, a Caregiver for the relationship and a Sage for the science. Two visual concepts, Layers of beauty and Body Lines, went onto the TKN HA 3 boxes, signed by the skin architects in Barcelona." },
      { t: "Medical congresses", p: "The Aesthetic Court put botulinum toxin on trial at the Palace of the Parliament. Its digital experience follows the courtroom, from the charge and the bench of experts to the order of proceedings, the jury's live vote and the verdict." },
      { t: "Repositioning for established players", p: "ALTIUS got a new strategy, a refreshed wordmark with its orange arrow, teal gradients, icons for every product area and a digital experience for vets. We stayed on as its long-term partner for video content, including Vets Congress." }
    ],
    cases: ["elithia", "clinica-sante", "toskani-med", "the-aesthetic-court", "altius", "routine-paris", "darya-hope", "tracy-j"], /* TASK-074 (Daniel): the Zdrovit brands (Help 4 Brain, Litorsal, Lacalut, Maximag) are reached from the Zdrovit row, not as cards here; the count (eyebrow, 12) still includes them */ // r179: + Darya Hope, Tracy J; TASK-026: + Litorsal, Lacalut; TASK-064: + Maximag
    faq: [
      ["Who does branding for clinics in Bucharest?", "Cromatic Studios, an independent creative studio at Strada Olari 9, Bucharest. Our medical work includes Elithia, a women's health clinic, Clinica Sante, a national network of medical laboratories, ALTIUS in veterinary pharma distribution, Help4Brain by Zdrovit and Toskani MED, an aesthetic medicine company in Barcelona."],
      ["Can you make a TV ad for a clinic or laboratory?", "Yes. For Clinica Sante we made a TV spot that, in under a minute, puts forward what the laboratories stand for: precision and up-to-date technology, more than 30 years of experience, fair prices and national coverage. It closes on the line “Recomandată de medici, parafată de pacienți”."],
      ["How do you write healthcare content for social media?", "Calm, clear and warm, in the clinic's own voice. For Elithia, ribbons carry the topics on Instagram, from the first pregnancy check-up to breast screening. For Help4Brain, education sits at the centre, with reels on memory, power naps and dopamine made with experts and creators."],
      ["Do you work with aesthetic medicine and beauty brands?", "Yes. Toskani MED in Barcelona got the Core, an archetype mix and packaging concepts for its TKN HA 3 range. The Aesthetic Court, a congress at the Palace of the Parliament, got a digital experience built as a trial. Routine Paris got a brand strategy, its first perfume campaign and a digital experience in French."],
      ["Do you work with pharma and veterinary companies?", "Yes. Help4Brain, a nootropic produced by Zdrovit, got a brand and content strategy, a social media launch, a TV commercial and a digital experience. ALTIUS, a leader in veterinary pharmaceutical distribution, got a repositioning, a refreshed identity, a digital experience and long-term video work, including Vets Congress."]
    ],
    services: ["brand-strategy", "websites-apps", "video-production", "social-media-content"]
  },

  {
    slug: "print-merch",
    street: "D",
    streetName: "The Shortest Shortcut",
    title: "Content for print, sticker & merch brands in Bucharest",
    desc: "Instagram reels, carousels and social content for print-on-demand and sticker brands. Printoteca and Sticker Republic, by Cromatic Studios in Bucharest.",
    eyebrow: "The Shortest Shortcut",
    h1: "Print and merch brands, made to be followed.",
    lead: "Cromatic Studios makes social content for print-on-demand, sticker and merch brands. Reels, carousels and series that show the people and the machines behind every order.",
    intro: [
      "The Shortest Shortcut on our map is a lane with a little yellow house, plastered with its own work. Two sister brands live on it. <a href=\"/work/printoteca/\">Printoteca</a> is a print-on-demand hub with no minimum orders, printing tees and hoodies one by one. <a href=\"/work/sticker-republic/\">Sticker Republic</a> makes stickers for everything and everyone. Both sell things that are small and easy to scroll past. Our job was to make people stop.",
      "For Printoteca we filmed two song reels in the atelier, among the clothes rails and the printers, with the lyrics on screen so each reel works with the sound off. Then came carousels in a hand-made spirit, useful before they are promotional. For Sticker Republic we built <strong>Sticker Zodiac</strong>, a reel series with a host in a green bob, a red table of ducks and a horoscope read through stickers. Each episode opens on the same title card and the same set, so you know it in one frame.",
      "Merch runs through the rest of the map too. T-shirts for <a href=\"/work/two-minutes/\">Two Minutes</a> with Ghica Popa. <a href=\"/work/steam/\">Steam</a>'s illustrated tees and its 10th anniversary cup. COMM UNITY tees for <a href=\"/work/casa-berero/\">Berero</a>. Patches, uniforms and backpacks for <a href=\"/work/craft-coffee/\">Craft Coffee</a>. Posters, stickers, totes and cups for our own pop-up at <a href=\"/work/rdw-2023/\">Romanian Design Week 2023</a>. If it gets printed, worn or stuck on something, we like it already."
    ],
    offer: [
      { t: "Reels with a recurring format", p: "Sticker Zodiac opens every episode on the same title card and the same set, with pink light, a red table and duck figurines. One set you recognise in a frame, built to be followed sign by sign." },
      { t: "Songs from the atelier", p: "Two reels, two songs for Printoteca, cut between the office desk, the atelier stairs and the printing floor. Karaoke-style lyrics in Romanian run on screen, so each reel works with the sound off too." },
      { t: "Carousels worth saving", p: "Lined paper, a highlighter stroke, a doodled light bulb and a taped note. Printoteca's Layering 101 carousel for the AW 2025 season is a style guide first, signed on the note, powered by Printoteca." },
      { t: "Social visuals", p: "Stills that show the product at work. Two tiny figures smooth the Sticker Republic smiley onto the back of a phone like a crew putting up a billboard, next to a wall of stickers layered edge to edge." },
      { t: "Merch for brands with a following", p: "T-shirt drops and uniforms for brands people wear. Two Minutes × Ghica Popa tees, Steam's illustrated T-shirt collection, COMM UNITY tees for Berero, and patches, overalls and backpacks for Craft Coffee's technicians." }
    ],
    cases: ["printoteca", "sticker-republic"],
    faq: [
      ["Who makes social content for print-on-demand brands in Romania?", "Cromatic Studios in Bucharest makes Instagram content for Printoteca, a print-on-demand hub with no minimum orders, and its sister brand Sticker Republic. The work covers content strategy, reels, carousels, title design and social media design, shot around the real atelier and the real product."],
      ["How do you make stickers or T-shirts interesting on Instagram?", "Give the feed a recurring format and a place people recognise. Sticker Republic got Sticker Zodiac, a reel series with a host and a fixed set. Printoteca got songs sung in its atelier and carousels useful enough to save, so the product turns up inside a story."],
      ["Do you design merch for other brands?", "Yes, often. We designed T-shirts for Two Minutes with Ghica Popa, Steam's illustrated T-shirt collection and anniversary cup, COMM UNITY tees for Berero, uniforms and patches for Craft Coffee, and totes, stickers and cups for our own pop-up at Romanian Design Week 2023."],
      ["Do your reels work without sound?", "Printoteca's do by design. Its songs run with karaoke-style lyrics in Romanian on screen. Sticker Zodiac leans on what you can see, with the host peeling stickers, holding them up and letting cut-out pictures pop up beside her on a set you know in one frame."]
    ],
    services: ["social-media-content", "video-production", "brand-identity"]
  }
];

export const SERVICE_PAGES = [
  {
    slug: "brand-strategy",
    name: "Brand strategy",
    chapter: "The Dream",
    title: "Brand strategy & positioning studio in Bucharest",
    desc: "Workshops, positioning, archetypes and the Core, for founders and established firms. Toskani MED, Patiline, ESD and Unchain Festival, by Cromatic Studios.",
    eyebrow: "The Dream · Brand strategy",
    h1: "Give your dream a spine.",
    lead: "Brand strategy at Cromatic Studios starts at a table in Bucharest, with two cups of coffee and a lot of hard questions. It ends with positioning, personas and the reason anyone should care.",
    intro: [
      "Every brand starts as somebody's dream at a kitchen table. Strategy is how the dream grows a spine. Before we draw a single line, we sit down with you and work out who you are for, what you offer, how you sound and why anyone should pick you. Then we write it as one sentence we call <strong>the Core</strong>, and every logo, box, digital experience and post that follows has to answer to it.",
      "We have done this for an aesthetic medicine company in Barcelona, a B2B bakery, the largest electronics service network in Romania, a fintech festival in a medieval fortress, a pioneer coffee shop and a bank for entrepreneurs. The sentences came out very different. The method stayed the same. Listen, workshop, write the Core, then hand it to design. The questions are always hard.",
      "Strategy is The Dream, the first of our four chapters, and the one the other three lean on. A good workshop leaves you with more than a document. <a href=\"/work/toskani-med/\">Toskani MED</a> left with a line for every box, “Designed by the skin architects in Barcelona”. <a href=\"/work/patiline/\">Patiline</a> left with a manifesto, “Tomorrow's craft. Today's partnership.” <a href=\"/work/esd/\">ESD</a> left with one X factor, to be as fast as possible, and a logo that shows it."
    ],
    includes: [
      { t: "Workshop at the table", p: "We work through mission, values and brand attributes with your team, around one table. In the Toskani MED workshop, closeness, expertise and efficacy collected the most votes and set the direction for everything after." },
      { t: "The Core", p: "One sentence for the value proposition. What you offer, to whom, in what culture, with which voice, what it gives them and how it makes them feel. Unchain Festival started from it, and Patiline worked through The Core 2.0." },
      { t: "Archetype mix", p: "Two archetypes and a ratio, so design decisions have a referee. Hero and Ruler at 60/40 for ESD, Ruler and Sage at 70/30 for Longshield, Creator and Magician for Unchain Festival, Explorer and Ruler for Artisan Coffee Gear." },
      { t: "Customer research", p: "We listen before we decide. For Steam we ran surveys and interviews with guests, and they pointed to what they value most, the feeling of belonging. That idea shaped the brand, the content, the merch and the digital experience." },
      { t: "Customer profiles and personas", p: "Real people, written down. Unchain's profiles came from real regulators, bankers, tech leaders and founders. Investimental's workshops defined three personas, the novice investor, the active trader and the institutional manager." },
      { t: "Positioning and naming", p: "What makes you stand out, and the line that says it. ESD's positioning gave the largest service network in Romania a voice of its own after years of speaking through Samsung, Huawei, Philips and Sony. If you need a name, it starts here." },
      { t: "Brand architecture", p: "When one company runs many brands, we map the family. ARCA Resort at the top with Lotca, Foliage, Tiny Houses and Play around it. Patiline with Urban Bun, Sandwich+ and Primo, one for each channel." },
      { t: "Creative directions", p: "Strategy ends where design starts, with directions you can see. Unchain Festival got two, “Firul roșu” and “Unchained blocks”. Toskani MED got Layers of beauty and Body Lines, both drawn from its Core." }
    ],
    process: [
      { t: "Listen", p: "We start with you, your team and your customers. Stakeholder conversations, guest surveys and interviews, a look at the competition and at what the market already says about you." },
      { t: "Workshop at the table", p: "A working session with coffee on the table. We vote on attributes, argue about values and look for the X factor, the one thing you can promise that the competition cannot." },
      { t: "Write the Core", p: "We turn the workshop into one sentence, an archetype mix and customer profiles. Short enough to remember, specific enough to say no to the wrong ideas." },
      { t: "Hand it to design", p: "The strategy becomes creative directions, a positioning line and a brief for The Voice, our identity chapter. Then we stay at the table while the identity is built on top of it." }
    ],
    cases: ["toskani-med", "patiline", "esd", "unchain-festival", "steam", "artisan-coffee-gear", "longshield", "techventures-bank", "arca-resort", "elithia"],
    faq: [
      ["What is brand strategy, in plain words?", "It is the decision about who you are for, what you promise and how you sound, made before the design. At Cromatic Studios it ends in the Core, a one-sentence value proposition, plus an archetype mix and customer profiles. Toskani MED's Core describes non-invasive aesthetic treatments for caring doctors, in a family environment, with an expert voice."],
      ["What is the Core?", "The Core is our strategy tool. It sums up your culture, your clients, your voice, the feeling you give, your impact and your X factor in one sentence. Unchain Festival, Toskani MED and Patiline, with The Core 2.0, all started from it, and every design choice after that answers to it."],
      ["What happens in a brand strategy workshop?", "Your team and ours sit at one table, work through mission, values and brand attributes, then vote. In the Toskani MED workshop closeness, expertise and efficacy won. That set a Caregiver and Sage archetype and gave every box its line, designed by the skin architects in Barcelona."],
      ["Do I need a strategy if I only want a new logo?", "A logo without a strategy is a guess. Even a facelift starts from one. Steam kept its steaming cup, and the refresh came from guest interviews and a positioning built on belonging. ESD's new logo followed its Hero and Ruler strategy, so the tilted stripes carry speed for a reason."],
      ["Do you do strategy for B2B and established companies?", "Yes. Patiline, a B2B bakery for HoReCa, wanted to be seen as a partner you can trust instead of a transactional supplier. ESD, the largest electronics service network in Romania, needed a voice of its own. ALTIUS, a leader in veterinary pharma distribution, needed a repositioning to consolidate its market status."]
    ],
    industries: ["coffee-food-drink", "finance-fintech", "healthcare"]
  },

  {
    slug: "brand-identity",
    name: "Brand identity",
    chapter: "The Voice",
    title: "Brand identity & logo design studio in Bucharest",
    desc: "Logos, type, colour, brand books and packaging people remember. Two Minutes, Antila, Berero and Infinity Capital, by Cromatic Studios in Bucharest.",
    eyebrow: "The Voice · Brand identity",
    h1: "The things people repeat about you.",
    lead: "Brand identity at Cromatic Studios means a mark, a type system, a palette, a tone of voice and a brand book, designed in Bucharest to work on a cup, a can, a van and a phone.",
    intro: [
      "After the strategy, the dream learns to talk. Identity is the name, the mark and the tone of voice, and everything they turn into. We draw the logo from the idea, and often from the product itself. The <a href=\"/work/pain-plaisir/\">Pain Plaisir</a> mark is the Anemone pastry, four folds making four lobes. The <a href=\"/work/esd/\">ESD</a> logo turns its E into a number 1. <a href=\"/work/longshield/\">Longshield</a>'s shield is drawn on the golden ratio.",
      "Then we build the system around it. Type families, colour, patterns, illustration and the rules that keep them together in a brand book. <a href=\"/work/artisan-coffee-gear/\">Artisan Coffee Gear</a>'s A folds into a chevron pattern. <a href=\"/work/antila/\">Antila</a> got a cast of disruptive characters who hold the products in their hands. <a href=\"/work/unde/\">UNDÉ</a> got a hand-drawn basket and three store formats, each in its own colour.",
      "An identity is finished only when it holds up in the real world. So we follow it onto cans, boxes, menus, uniforms, signage, vans and merch. COMM and UNITY, the two <a href=\"/work/casa-berero/\">Berero</a> cans, spell one word side by side. <a href=\"/work/two-minutes/\">Two Minutes</a> coffee boxes are made to be picked up like favourite books. Does yours still sound like you from across the street?"
    ],
    includes: [
      { t: "Logo and mark", p: "Wordmarks, monograms, symbols and badges, each with a reason behind it. Infinity Capital's ring drawn from Brâncuși's Endless Column, Craft Coffee's badge that reads like a seal of approval, Antila's bold wordmark in a black oval, Sip's two semicircles from the arches of the space." },
      { t: "Typography and colour", p: "A type system and a palette that do real work. Ailerons, Gruppo and Gotham with olive, ink and paper for Artisan Coffee Gear, N27 for Steam, Premio and Archivo Expanded for Antila, a day and night palette for Sip." },
      { t: "Patterns and illustration", p: "Assets that carry the brand where the logo can't. The Artisan letterform pattern and technical drawings, Antila's characters, the Pain Plaisir quatrefoil pattern, Kómpus's world map of sandwiches, Berero's loose hand-drawn shapes." },
      { t: "Brand book", p: "The rules in one place, so the brand stays consistent long after launch. Brandbooks for ESD, Longshield and Techventures Bank, and guidelines for ARCA Resort and Sip." },
      { t: "Tone of voice and lines", p: "How the brand talks, and the lines people repeat. “Sip happens” and “Sip away” on the cups. “The finest equipment” around Craft Coffee's badge. “Part of your venture” for Techventures Bank. “Am ajuns” on the ESD vans." },
      { t: "Packaging and labels", p: "Boxes, cans, tins and labels designed to be picked up. Two Minutes coffee boxes, COMM and UNITY cans, ARCA caviar tins and smoked-fish trays, Antila's labels and the TKN HA 3 boxes for Toskani MED." },
      { t: "Signage, fleet and merch", p: "The identity out in the street. UNDÉ's light boxes and facade signs, Techventures Bank's branch façade, the vans of ESD and Patiline, Craft Coffee's technician overalls, and Slow Coffee Festival's posters and merch." }
    ],
    process: [
      { t: "Start from the Core", p: "Identity begins with the strategy, so every choice has a reason you can say out loud. When there is no strategy yet, we write it first, in a workshop at the table." },
      { t: "Explore directions", p: "We explore more than one direction before we commit, with moodboards, sketches and early marks. Toskani MED saw two visual concepts. UNDÉ's search started with bottles, jars and a basket, and the basket won." },
      { t: "Build the system", p: "The chosen direction becomes a full system. Logo lockups, type, colour, patterns, illustration and icons, tested on the surfaces you actually use, from a cup to a digital experience." },
      { t: "Brand book and roll-out", p: "We write the rules into a brand book and roll the identity out onto packaging, print, signage, merch and digital before it goes to print." }
    ],
    cases: ["two-minutes", "slow-coffee-festival", "antila", "casa-berero", "craft-coffee", "sip-coffee-wine", "infinity-capital", "pain-plaisir", "unde", "longshield"],
    faq: [
      ["What does a brand identity project include?", "A logo or mark, a typography system, a colour palette, supporting elements such as patterns, icons or illustrations, a tone of voice and a brand book with the rules. Most projects continue onto packaging, stationery, signage, merch and digital. Craft Coffee's included a badge system, packaging, uniforms, merch and a digital experience."],
      ["Can you refresh a logo without starting over?", "Yes. Steam kept the steaming cup its guests recognise and gained logo lockups, N27 as its single typeface and a palette pulled from the shop. Bepco's hexagon mark was refreshed and animated. ALTIUS got a logo refresh, a colour system of teal and orange, and icons for every product area."],
      ["Do you design packaging as part of the identity?", "Often, because packaging is where people pick a brand up. Two Minutes coffee boxes, Berero's COMM and UNITY cans, ARCA Resort's caviar tins and skin trays, Antila's charcuterie labels and Toskani MED's TKN HA 3 boxes were all designed together with their identities."],
      ["What is a brand book and do I need one?", "A brand book holds the rules for logo use, type, colour, imagery and tone, so anyone on your team or a supplier can apply the brand the same way. We have delivered brandbooks for ESD, Longshield and Techventures Bank, and brand guidelines for ARCA Resort and Sip Coffee & Wine."],
      ["Do you design identities for festivals and events?", "Yes. Slow Coffee Festival's brand universe has been upgraded every edition since 2021, across posters, merch, digital and the venue. Unchain Festival got an identity built on one red thread that builds a fortress. For Romanian Design Week 2023 we dressed our own pop-up in posters, stickers, totes and cups."]
    ],
    industries: ["coffee-food-drink", "finance-fintech", "healthcare", "print-merch"]
  },

  {
    slug: "websites-apps",
    name: "Digital experiences",
    chapter: "The World",
    title: "Digital experience design studio in Bucharest",
    desc: "UX, UI, design systems and development for digital experiences on every screen. Investimental, craftcoffee.ro and unchainfestival.com, by Cromatic Studios.", // r136: under 155 characters
    eyebrow: "The World · Digital experiences",
    h1: "Places your customers can walk into.",
    lead: "Cromatic Studios designs and builds digital experiences in Bucharest, on desktop and on the phone, from research and information architecture to design systems, interfaces and development.",
    intro: [
      "A voice needs a world to live in. For most brands, the first room people walk into is a screen. We design that room so it feels like you before anyone reads a word, and so it works for the person holding the phone. Research and structure come first, then the interface, then the code. We have done it for a broker, a bank, a clinic, a coffee distributor and a festival in a fortress.",
      "The range is wide. <a href=\"/work/investimental/\">Investimental</a>, a retail broker, got a trading experience for the browser and a native app, built on two design systems. <a href=\"/work/craft-coffee/\">Craft Coffee</a> got craftcoffee.ro, a WooCommerce shop with an editorial skin. <a href=\"/work/unchain-festival/\">Unchain Festival</a>'s digital experience sells passes to delegates from 40+ countries. <a href=\"/work/the-aesthetic-court/\">The Aesthetic Court</a>'s experience is built as a trial, from the charge to the verdict. <a href=\"/work/elithia/\">Elithia</a>'s puts the doctors first and an appointment one tap away.",
      "Every digital experience carries the brand behind it. ESD's red stripes, Bepco's hexagons, Techventures Bank's landscapes, Artisan Coffee Gear's botanical line art. We design the phone and desktop layouts side by side and build them responsive, so the brand holds on every screen. Strategy, identity and digital experiences sit in the same studio at Strada Olari 9, so nothing gets lost between them."
    ],
    includes: [
      { t: "UX research and information architecture", p: "Stakeholder workshops, competitor audits and personas before any screen. Investimental's research put Revolut, Trading 212 and Interactive Brokers side by side and defined three personas, from the novice investor to the institutional manager." },
      { t: "Wireframes and interactive prototypes", p: "We sketch the flows, make them clickable and test them with users. Investimental went from wireframes to high-fidelity designs, interactive prototypes and usability testing, with KYC, GDPR and AML requirements built into the flows." },
      { t: "Design systems", p: "Components that keep a product consistent as it grows. Two design systems for Investimental's desktop and mobile experiences, building blocks cut like fortress stone for Unchain Festival, and hexagons as the base of every section on bepco.ro." },
      { t: "E-commerce experiences", p: "Experiences that sell the way the brand talks. craftcoffee.ro, with more than 60 products, filters and quote requests for the machines. Artisan Coffee Gear's digital experience, which reads like an atelier. routineparis.com, in French, for a new market." },
      { t: "Mobile experiences", p: "App UI for products people check every day. Investimental's native trading app with light and dark themes, and Assetto's real estate investing app in lime and black." },
      { t: "Event and congress experiences", p: "Digital experiences with a date to sell. unchainfestival.com covers the agenda, more than 130 speakers, delegates, partners, passes and travel. The Aesthetic Court's experience follows a courtroom, from the charge to the jury's live vote." },
      { t: "Company and clinic experiences", p: "Digital experiences that explain a business in plain words. bepco.ro on cogeneration, esdrom.ro with repair tracking and cost estimates, elithia.ro with doctor profiles and appointment requests, help4brain.ro on how memory works." },
      { t: "Development", p: "We build what we design, responsive on every screen. Development for Elithia, Bepco, ARCA Resort, ALTIUS, Assetto, Help4Brain, Kómpus and Routine Paris, and clean developer handoff when your own team builds." }
    ],
    process: [
      { t: "Research and workshops", p: "We meet your stakeholders, look at the competition and define who the product is for. The output is personas, priorities and a clear list of what each page or screen has to do." },
      { t: "Architecture and wireframes", p: "We map the structure and the flows, then wireframe them with real content. Grey boxes and honest arguments about what goes first, before any colour arrives." },
      { t: "Interface and prototype", p: "The brand arrives on screen. UI, a design system, desktop and phone layouts, and clickable prototypes we can test with real users before anyone writes code." },
      { t: "Build and handoff", p: "We develop the digital experience, check it on every screen and launch it. When your developers build, we hand over the design system, the prototypes and the files." }
    ],
    cases: ["investimental", "craft-coffee", "unchain-festival", "the-aesthetic-court", "elithia", "artisan-coffee-gear", "assetto", "esd", "routine-paris", "bepco"],
    faq: [
      ["Do you design and build digital experiences, or only design them?", "Both. We design the UX and UI and develop the experience, as we did for Elithia, Bepco, ARCA Resort, ALTIUS, Help4Brain and Routine Paris. When a client has its own developers, as with Investimental's trading platform, we deliver design systems, interactive prototypes and developer handoff."],
      ["Can you design a trading platform or fintech app?", "Yes. For Investimental we merged separate platforms for each currency into one trading experience, in the browser and as a native mobile app, for novices and experts alike, with light and dark themes. The platform won design awards and is considered best practice in the market."],
      ["Do you build e-commerce experiences?", "Yes. craftcoffee.ro is a WooCommerce shop for the official La Marzocco, Mazzer, PuQPress and Fellow distributor in Romania. Accessories go straight to the cart and machines go to a quote request. We also designed the digital experience for Artisan Coffee Gear and built the one for Routine Paris, in French."],
      ["Can you make a digital experience for a conference or festival?", "Yes. unchainfestival.com sells a two-day fintech festival at Oradea Fortress, with the agenda, speakers, delegates, partners, passes and travel. The Aesthetic Court's digital experience stages a medical congress as a trial, with a bench of experts, an order of proceedings and a live jury vote."],
      ["Do you design for mobile?", "Every project gets phone layouts designed alongside desktop. On unchainfestival.com the speaker grid becomes a single column and the Buy now button sits within reach of a thumb. Investimental and Assetto got mobile app UI, and Longshield's mobile version comes in shield-shaped sections."]
    ],
    industries: ["finance-fintech", "coffee-food-drink", "healthcare"]
  },

  {
    slug: "video-production",
    name: "Video production",
    chapter: "+1",
    title: "Video production, TV ads & photography in Bucharest",
    desc: "TV ads, brand films, campaign shoots and product photography, made in house. Clinica Sante, Help4Brain, Pain Plaisir and Routine Paris, from Bucharest.",
    eyebrow: "+1 · Video production",
    h1: "Film, photo and sound, made in house.",
    lead: "Cromatic Studios produces TV ads, brand films, campaign shoots and product photography in Bucharest, with post production and sound design in the same house as the brand.",
    intro: [
      "We have three chapters we talk about every day, and one more. Video production sits right next to strategy, identity and digital experiences, so the film looks and sounds like the brand it is made for. The studio that designs your brand also shoots it, which means nobody has to explain the brief twice. Photography, post production and sound design happen under the same roof.",
      "The work runs from TV to the phone. For <a href=\"/work/clinica-sante/\">Clinica Sante</a> we made a TV spot for a national network of laboratories, with a line people repeat, recommended by doctors, stamped by patients. <a href=\"/work/help-4-brain/\">Help4Brain</a> got a TV commercial, ad campaigns and reels with experts and creators. <a href=\"/work/routine-paris/\">Routine Paris</a> got its first perfume campaign, shot as a short film and a series of stills.",
      "Food is where the camera gets hungry. We shot the <a href=\"/work/pain-plaisir/\">Pain Plaisir</a> Anemone torn, bitten and held up to the eyes, then a Christmas table full of the bakery. <a href=\"/work/casa-berero/\">Berero</a>'s cans went on the grass, on a rusted car and into a red crate. Steam was shot across a full season. Bepco and ALTIUS kept us on for video after their rebrands."
    ],
    includes: [
      { t: "TV commercials", p: "Spots built around one line. Clinica Sante's opens on a question, who tests the people who run the tests, and closes on “Recomandată de medici, parafată de pacienți”. Help4Brain's TV commercial ran alongside its social launch." },
      { t: "Brand and campaign films", p: "Films that introduce a brand or a product. The first perfume campaign for Routine Paris, the video work for Bepco, the season reel for Steam, and film for Two Minutes, our client, friends and our neighbours for a decade." },
      { t: "Product photography", p: "Products shot like they are already loved. The Anemone up close for Pain Plaisir, COMM and UNITY cans in their own colours for Berero, Help4Brain boxes and tablets in lifestyle stills for everyday focus." },
      { t: "Social reels", p: "Short video made for the feed. Help4Brain's reels on memory, power naps and dopamine, Printoteca's songs from the atelier and Sticker Zodiac for Sticker Republic, each built to be followed." },
      { t: "Ongoing video partnerships", p: "Video that keeps going after the launch. ALTIUS made us its long-term partner for video content, including Vets Congress. After the Bepco rebrand we stayed on, filming some of the bravest entrepreneurs we have ever met." },
      { t: "Art direction, animation and post", p: "We direct the look on set and finish it in house, with editing, animation, post production and sound design. Bepco's hexagon mark was animated to move, and Berero's city shoot was art-directed in blue and red." },
      { t: "Restaurant and venue shoots", p: "We shoot places the way regulars know them. The grill, the bar and the guests at Yoshi Izakaya, a full house on a weekday morning at Steam, a Christmas table full of Pain Plaisir." }
    ],
    process: [
      { t: "The idea", p: "We start from the brand and the one thing the film has to say. A question to open on, a line to close on, and a reason to watch to the end." },
      { t: "Pre-production", p: "Locations, casting, props and set design, planned with art direction that fits the identity, so every frame already looks like the brand before the camera rolls." },
      { t: "The shoot", p: "Photo and video together when it makes sense, in the shop, the atelier, the clinic or the studio. We shoot for every format the campaign needs, from a TV spot to a vertical reel." },
      { t: "Post and delivery", p: "Editing, animation, post production and sound design, in house. Then the cuts for TV, web and social, sized and ready to publish." }
    ],
    // TASK-074 (Daniel): Help 4 Brain keeps its card on the service pages (not in the portfolio, where it is on the Zdrovit card)
    cases: ["clinica-sante", "help-4-brain", "pain-plaisir", "routine-paris", "bepco", "altius", "steam", "casa-berero", "yoshi-izakaya", "two-minutes"],
    faq: [
      ["Do you produce TV ads in Romania?", "Yes. We made a TV spot for Clinica Sante, a national network of medical laboratories, and a TV commercial for Help4Brain, a nootropic produced by Zdrovit. Video production, photography, post production and sound design all happen in house at Cromatic Studios in Bucharest."],
      ["Can you shoot product photography for food and drink?", "Yes. We shot the Anemone pastry and a Christmas table for Pain Plaisir, COMM and UNITY cans and a red crate of craft beers for Berero, the dishes and the bar at Yoshi Izakaya, and a full season of guests and baristas at Steam Coffee Shop."],
      ["Do you make video content for social media?", "Yes. Help4Brain's reels with experts and creators, Printoteca's songs filmed in the atelier, Sticker Republic's Sticker Zodiac series and Steam's season reel were all made for Instagram, by the same team that plans the content strategy behind them."],
      ["Do you keep making video after a project ends?", "Yes. After the Bepco rebrand we stayed on to create video content for the company, a long-term relationship that keeps producing. ALTIUS made us its long-term partner for video content, including Vets Congress, the top industry event in its market."],
      ["Can you combine a brand campaign with photo and video?", "That is how we like it. For Routine Paris we wrote the brand strategy, shot the first perfume campaign as a short film and stills, then launched it on social media one fragrance at a time. For Pain Plaisir the product branding, packaging, shoot and Christmas campaign came together."]
    ],
    industries: ["coffee-food-drink", "healthcare", "finance-fintech"]
  },

  {
    slug: "social-media-content",
    name: "Social media & content",
    chapter: "The Crowd",
    title: "Social media content & Instagram growth in Bucharest",
    desc: "Content strategy, reels, social design and ad campaigns for brands with a community. Steam, Help4Brain, Yoshi Izakaya and Printoteca, by Cromatic Studios.",
    eyebrow: "The Crowd · Content & growth",
    h1: "We bring the crowd.",
    lead: "Cromatic Studios plans and makes social media content in Bucharest. Content strategy, reels, social design, ad campaigns and Instagram growth for brands with a real community behind them.",
    intro: [
      "A beautiful world with nobody in it is a museum. The Crowd is the chapter where we bring people in. We plan what to post and why, shoot it, design it, run the campaigns and look after the community that forms around it. Most of it happens on Instagram, close to the people who make the place. Content strategy, social design, ad campaigns and Instagram growth, all done with taste.",
      "We like content that comes from real life. <a href=\"/work/steam/\">Steam</a>'s feed follows its guests, its team and its neighbourhood. <a href=\"/work/yoshi-izakaya/\">Yoshi Izakaya</a>'s shows the kitchen, the bar and the regulars. <a href=\"/work/printoteca/\">Printoteca</a>'s reels are songs sung among the printers. <a href=\"/work/help-4-brain/\">Help4Brain</a>'s puts education first, with experts and creators on memory, sleep and focus. <a href=\"/work/sticker-republic/\">Sticker Republic</a>'s has a recurring host and a set you know in one frame.",
      "Growth has to be earned. <a href=\"/work/sip-coffee-wine/\">Sip</a> opened with a launch that brought in its first guests."
    ],
    includes: [
      { t: "Content strategy", p: "What to post, how often and why. A posting rhythm built around real guests, the team and the neighbourhood at Steam, education at the centre for Help4Brain, and useful carousels before promotional ones for Printoteca." },
      { t: "Social media launches", p: "The first weeks of a brand online. Sip opened with lines like “Sip it like it's hot” and “No reservation, just take a sip”. Routine Paris introduced each fragrance with its top, heart and base notes." },
      { t: "Reels and series formats", p: "Formats people come back for. Sticker Zodiac reads a horoscope through stickers for Sticker Republic. Printoteca's reels are songs from the atelier. Help4Brain's cover memory, power naps and dopamine." },
      { t: "Social design", p: "Posts, stories and key visuals that look like the brand. Elithia's ribbons carry the topics, Steam's illustrated stories carry its brand line, and Printoteca's carousels sit on lined paper with a highlighter stroke." },
      { t: "Ad campaigns", p: "Paid campaigns that put the product in front of the right people. Campaigns that, with the content and the events, brought new customers to Yoshi Izakaya, and ad campaigns as part of the Help4Brain launch." },
      { t: "Influencer and creator content", p: "Content with people your audience already follows. Help4Brain launched with influencer marketing and short videos made with experts and creators, in a market where supplements usually reach people through doctors and pharmacists." },
      { t: "Photo and video for the feed", p: "We shoot the content ourselves. A full season at Steam, the dishes and the bar at Yoshi Izakaya, the Anemone for Pain Plaisir, and Berero's cans on a city shoot in blue and red." },
      { t: "Events and community", p: "Content that happens off the screen too. Events designed to bring new guests into Yoshi Izakaya, takeover posters for Berero, and Steam's illustrated T-shirts and cups." }
    ],
    process: [
      { t: "Listen", p: "We start with your customers and your channels. What people love, what they share, what has gone quiet. At Steam, guest surveys and interviews pointed straight to the feeling of belonging." },
      { t: "Plan", p: "A content strategy with topics, formats and a rhythm your team can keep, plus the launches and recurring series worth building around." },
      { t: "Make", p: "We shoot, design and edit in house. Photo and video sessions, reels, carousels, stories and key visuals, all in the brand's own voice." },
      { t: "Run and grow", p: "We publish, run the ad campaigns, talk with the community and watch what works, then adjust the plan as the crowd grows." }
    ],
    // TASK-074: Help 4 Brain keeps its card here too, as above
    cases: ["steam", "help-4-brain", "yoshi-izakaya", "printoteca", "sticker-republic", "echo-school", "sip-coffee-wine", "routine-paris", "elithia", "casa-berero"], // r159: + Echo School
    faq: [
      ["Do you manage social media for restaurants and coffee shops?", "Yes. Steam got a content strategy, photo, video, social media management, stories and in-store posters. Yoshi Izakaya got a content strategy, events, ad campaigns and photography shot in the restaurant. Sip Coffee & Wine opened with a social media launch and an opening campaign."],
      ["Do you do social media for pharma and healthcare?", "Yes. Help4Brain, a nootropic produced by Zdrovit, launched on social media with education at the centre, reels with experts and creators, influencer marketing and a TV commercial. Elithia, a women's health clinic, posts calm, clear content in its own voice, from the first check-up to breast screening."],
      ["What is a content series format?", "A recurring idea your followers recognise in one frame. Sticker Zodiac, made for Sticker Republic, opens every episode on the same title card and the same set, with pink light, a red table and duck figurines, and reads the zodiac one sign at a time through stickers."],
      ["Do you make the content or only plan it?", "Both. We write the content strategy, then shoot the photo and video, design the posts, carousels and stories, and run the campaigns. For Printoteca we filmed two song reels in the atelier. For Steam we shot the shop across a full season."]
    ],
    industries: ["coffee-food-drink", "healthcare", "print-merch"]
  }
];

// r494 (Daniel 5 Dec, SEO plan: "totul în afară de prețuri"): secondary service pages, closer looks inside a main
// service. Same shape as SERVICE_PAGES plus `parent`; rendered by servicePage at /services/<slug>/ (RO slugs in
// build/i18n.mjs), linked from the parent's "Closer up" row. Kept out of the home cards, the case pages' service links
// and the landings, which list the five main services only.
export const SERVICE_SUBPAGES = [
  {
    slug: "rebranding",
    parent: "brand-identity",
    name: "Rebranding",
    chapter: "The Voice",
    title: "Rebranding & brand refresh studio in Bucharest",
    desc: "Rebrands, refreshes and repositioning for brands that outgrew their look. Bepco, ESD, Techventures Bank, Patiline and ALTIUS, by Cromatic Studios.",
    eyebrow: "The Voice · Rebranding",
    h1: "Keep what people love. Fix the rest.",
    lead: "Rebranding at Cromatic Studios starts from what your customers already recognise. We keep it, sharpen it and rebuild the rest around a strategy you can say out loud.",
    intro: [
      "Most brands that call us are not starting from zero. They have customers, a logo people know and a few years of habits. A rebrand should not throw that away. So we begin by finding what still works, the mark, the colour, the line people repeat, and we protect it. Then we fix what holds the brand back.",
      "Sometimes it is a <strong>facelift</strong>. <a href=\"/work/bepco/\">Bepco</a> kept its hexagon, refreshed and animated, in teals that tie energy to the forests around Brașov. <a href=\"/work/steam/\">Steam</a> kept the steaming cup its guests recognise. Sometimes it goes deeper. <a href=\"/work/esd/\">ESD</a>, the largest electronics service network in Romania, spent years speaking through Samsung, Huawei, Philips and Sony and needed a voice of its own. <a href=\"/work/altius/\">ALTIUS</a> was repositioned first, then refreshed.",
      "A rebrand only counts when it reaches the street. <a href=\"/work/patiline/\">Patiline</a>, a B2B bakery, now shows up as a partner, from the vans at the back door to the stand at the trade fair. <a href=\"/work/techventures-bank/\">Techventures Bank</a> got a refresh in its visual universe and in the way it talks. What do your customers already love about you?"
    ],
    includes: [
      { t: "Brand audit", p: "We look at what you have before we change anything. The logo, the colours, the packaging, the digital experience, and what customers say when you are not in the room." },
      { t: "Repositioning", p: "When the market has moved, the strategy moves first. ALTIUS, a leader in veterinary pharma distribution, needed a clear repositioning to consolidate its market status. The identity came after." },
      { t: "Logo refresh", p: "We redraw the mark you have instead of replacing it. Bepco's hexagon was refreshed and animated. ALTIUS got a logo refresh, a colour system of teal and orange, and icons for every product area." },
      { t: "A new identity", p: "When the old look cannot carry the brand forward, we design a new one. ESD's logo turns its E into a number 1, and its tilted stripes carry speed for a reason." },
      { t: "Brand architecture", p: "A rebrand is a good moment to sort the family. Patiline got one brand for each channel, Urban Bun, Sandwich+ and Primo." },
      { t: "Tone of voice", p: "A refresh is also in the words. Techventures Bank got “Part of your venture”. Patiline got a manifesto, “Tomorrow's craft. Today's partnership.”" },
      { t: "Roll-out", p: "We take the new identity onto everything that carries it. Vans, shipping boxes, catalogues, stationery, signage, merch and the digital experience, in the order your business needs them." },
      { t: "Brand book", p: "The new rules, written down, so the rebrand holds long after launch. Brandbooks for ESD and Techventures Bank." }
    ],
    process: [
      { t: "Audit", p: "We list what people recognise and what gets in the way. Customer interviews, a look at the competition and every place the brand already lives." },
      { t: "Strategy first", p: "We decide what the brand stands for now, at the table with your team. If the position has moved, we write a new Core before we touch the logo." },
      { t: "Keep, change, drop", p: "We sort every asset into three piles. Then we design, testing the new identity next to the old one, so the change feels right to the people who already know you." },
      { t: "Roll-out", p: "We plan the switch with you, from the first van or box to the last business card, and write the brand book that keeps it consistent." }
    ],
    cases: ["bepco", "esd", "techventures-bank", "patiline", "altius", "steam"],
    faq: [
      ["What is the difference between a rebrand and a refresh?", "A refresh keeps the core of the identity and sharpens it, with a new drawing of the mark, a cleaner palette or better type. A rebrand can change the strategy, the name or the whole look. Bepco got a facelift for its hexagon mark. ESD got a new positioning, a new logo and a brandbook."],
      ["Will we lose the customers who know our current logo?", "Not if the rebrand keeps what they recognise. Steam kept the steaming cup its guests know and gained logo lockups, one typeface and a palette pulled from the shop. Bepco's hexagon stayed and learned to move."],
      ["Do you rebrand B2B and established companies?", "Yes, most of our rebrands are. Patiline, a B2B bakery for HoReCa. ESD, the largest electronics service network in Romania. ALTIUS in veterinary pharma distribution, Bepco in cogeneration and Techventures Bank, the first entrepreneurial bank in Romania."],
      ["Do we need a new strategy for a rebrand?", "Usually yes, even a short one. A new look without a reason is a guess. ALTIUS was repositioned before its identity was refreshed, and ESD's rebrand started from a positioning strategy."],
      ["What happens after the new identity is ready?", "We roll it out with you. Patiline's rebrand went onto the fleet, the shipping boxes, a catalogue, the digital experience and an expo stand. After the Bepco rebrand we stayed on to make video content for the company."]
    ],
    industries: ["finance-fintech", "coffee-food-drink", "healthcare"]
  },

  {
    slug: "packaging-design",
    parent: "brand-identity",
    name: "Packaging design",
    chapter: "The Voice",
    title: "Packaging design studio in Bucharest",
    desc: "Boxes, cans, labels and packaging systems, drawn from the brand. Two Minutes, Berero, Toskani MED, Tracy J and Darya Hope, by Cromatic Studios.",
    eyebrow: "The Voice · Packaging design",
    h1: "From idea to shelf.",
    lead: "Cromatic Studios designs packaging in Bucharest for coffee, food, drink and skincare. Boxes, cans, labels and whole systems, drawn from the brand and made to be picked up.",
    intro: [
      "Packaging is where people pick a brand up. It gets a second on the shelf and a minute in the hand. We design it together with the identity, so the box already sounds like the brand before anyone opens it.",
      "Coffee taught us most of it. <a href=\"/work/two-minutes/\">Two Minutes</a> coffee boxes are made to be picked up like favourite books. <a href=\"/work/artisan-coffee-gear/\">Artisan Coffee Gear</a>'s pack takes the olive, a botanical drawing and the wide type. <a href=\"/work/craft-coffee/\">Craft Coffee</a>'s badge reads as a seal on every box. <a href=\"/work/casa-berero/\">Berero</a>'s two cans, COMM and UNITY, spell one word side by side.",
      "Skincare asks for a different kind of care. <a href=\"/work/tracy-j/\">Tracy J</a> got seven product categories, from the box to the jars and bottles. <a href=\"/work/darya-hope/\">Darya Hope</a> got one system that runs from Rescue Drops to the shampoos and conditioners. <a href=\"/work/toskani-med/\">Toskani MED</a>'s TKN HA 3 box carries the line from the workshop. Which of your products deserves a box people keep?"
    ],
    includes: [
      { t: "Packaging strategy", p: "We start with who buys, where and why. The Core of the brand decides what the pack says first, and what it can leave out." },
      { t: "Systems for a whole range", p: "One system, so every product belongs to the family. Seven categories for Tracy J. Five colours for Darya Hope's Rescue Drops, and the same system on its shampoos and conditioners." },
      { t: "Boxes and gift boxes", p: "Boxes made to be kept. Two Minutes coffee boxes, the Buchet de anemone box Pain Plaisir sells at Christmas, and the TKN HA 3 boxes for Toskani MED." },
      { t: "Cans, bottles and labels", p: "Labels that work in a fridge, on a bar and in a photo. COMM and UNITY can labels for Berero, Antila's charcuterie labels, a cold brew label for Artisan Coffee Gear." },
      { t: "Tins, trays and stickers", p: "The small formats that make a product feel considered. ARCA Resort's caviar tins and smoked-fish trays, and the flavour stickers for Pain Plaisir's Anemone." },
      { t: "Dielines and print files", p: "We prepare the dielines and print-ready files for every size in the range. Darya Hope's packaging system came with its dielines." },
      { t: "Packshots and photography", p: "We shoot the pack once it exists, for the shop, the deck and the feed. Berero's cans in their own colours, the Anemone up close for Pain Plaisir." }
    ],
    process: [
      { t: "The Core first", p: "We agree on what the brand stands for and who picks it up. On a shelf full of competitors, that decides what the front of the pack says." },
      { t: "Concepts", p: "We explore more than one direction on real shapes. Toskani MED saw two visual concepts, Layers of beauty and Body Lines, before one went on the box." },
      { t: "The system", p: "The chosen direction becomes a system for the whole range, with colours, type, a grid and the rules for the next product you launch." },
      { t: "Print and launch", p: "Dielines, print files and mockups, then photography for the shop and the feed. The pack goes out dressed like the rest of the brand." }
    ],
    cases: ["two-minutes", "casa-berero", "toskani-med", "tracy-j", "darya-hope", "artisan-coffee-gear", "craft-coffee", "pain-plaisir", "arca-resort", "antila"],
    faq: [
      ["Do you design packaging without a full rebrand?", "Yes. Pain Plaisir wanted one pastry, the Anemone, to stand out as a product of its own, on the shelf, in a gift box and on Instagram. It got a combination mark, a pattern, a box and flavour stickers."],
      ["Do you design packaging for skincare and cosmetics?", "Yes. Tracy J got an identity and seven product categories, from the box to the jars and bottles. Darya Hope got a packaging system from Rescue Drops to its hair care. Toskani MED, an aesthetic medicine company in Barcelona, got the TKN HA 3 boxes."],
      ["Can you design packaging for a whole range?", "That is how we prefer it. One system with room for the next product. Tracy J's seven categories and Darya Hope's five colours each sit in one family you recognise from across the shop."],
      ["Do you design coffee packaging?", "Often. Two Minutes coffee boxes, Artisan Coffee Gear's pack for 100% arabica brought directly from Colombia, its cold brew label, and Craft Coffee's boxes with the badge. Coffee is the street we grew up on."],
      ["Do you prepare the files for print?", "Yes. We deliver dielines, print-ready files and the rules for the range, and we shoot the finished pack for the shop and social media."]
    ],
    industries: ["coffee-food-drink", "healthcare"]
  },

  // r503 (Daniel 8 Dec, SEO plan m5 "Pagini pentru naming și audit de brand"; names confirmed by Daniel: Urban Bun,
  // Sandwich+ and Primo for Patiline, Anemone and Buchet de anemone for Pain Plaisir, Two Minutes, Venevo; 8 Dec: "am creat si numele venevo")
  {
    slug: "naming",
    parent: "brand-strategy",
    name: "Naming",
    chapter: "The Dream",
    title: "Brand naming studio in Bucharest",
    desc: "Names for brands, products and sub-brands, found in the strategy. Two Minutes, Venevo, Urban Bun, Sandwich+, Primo and the Anemone, by Cromatic Studios.",
    eyebrow: "The Dream · Naming",
    h1: "The first word people say about you.",
    lead: "Naming at Cromatic Studios starts from the Core. We find names for brands, products and sub-brands in Bucharest, and say them out loud before anyone draws a logo.",
    intro: [
      "A name is the part of the brand people carry home. They say it to a friend, type it into a search bar, write it on a shopping list. So we do not start with a list of clever words. We start with the strategy, <strong>the Core</strong>, and look for a name that already sounds like the brand it has to carry.",
      "<a href=\"/work/two-minutes/\">Two Minutes</a> is a promise in two words. Two minutes to fall for it, a lifetime as a regular. <a href=\"/work/venevo/\">Venevo</a> is ours too, the name of a platform that opens startup investing up to everyone. <a href=\"/work/pain-plaisir/\">Pain Plaisir</a> had a pastry that deserved its own name. The Anemone is croissant dough folded at four points, and its Christmas gift box became Buchet de anemone. The name and the mark came from the same idea, the four-point fold.",
      "Most naming happens inside a family. <a href=\"/work/patiline/\">Patiline</a>, a B2B bakery, needed one brand for each channel: Urban Bun for street food, Sandwich+ for Italian breads, Primo for HoReCa rolls and loaves. Each name tells a buyer which shelf it belongs to. What should people call the thing you are building?"
    ],
    includes: [
      { t: "Naming brief", p: "We write down what the name has to do before we look for one. Who says it, where they see it, what it must never sound like, and which markets it has to travel to." },
      { t: "Brand names", p: "Names for a new company or a new brand. Two Minutes carries the whole promise of the coffee shop in its name. Venevo names a platform for fractional startup investing." },
      { t: "Product names", p: "A product that deserves to stand on its own gets a name of its own. Pain Plaisir's Anemone, and the Buchet de anemone gift box for Christmas." },
      { t: "Sub-brands and ranges", p: "Names that sort a family. Urban Bun, Sandwich+ and Primo give each Patiline channel a name of its own under one master brand." },
      { t: "Out loud, in two languages", p: "Every candidate gets read aloud in Romanian and in English, written by hand and put on a box, a van or a sign. Names that only work on paper drop out." },
      { t: "Taglines and lines", p: "A name rarely works alone. Venevo's X factor fits in three words, now you can. Techventures Bank got “Part of your venture”." },
      { t: "From name to mark", p: "Once the name is chosen, the identity grows from it. The Venevo name grew into a dynamic logo with fourteen letter alternatives. The Anemone became a quatrefoil, four folds in the pastry, four lobes in the mark." }
    ],
    process: [
      { t: "The Core first", p: "We agree on what the brand stands for, its archetype and its voice. A name that fights the strategy will lose, however good it sounds." },
      { t: "Long lists", p: "We write long lists in several directions, descriptive, evocative and invented, and keep the names that fit the Core." },
      { t: "Say it out loud", p: "The shortlist is read aloud, tried in both languages and put on real mockups. We check the domains and the social handles as we go." },
      { t: "Choose and protect", p: "You choose with us at the table. A trademark lawyer runs the full search before you commit, then we take the name into the identity." }
    ],
    cases: ["two-minutes", "patiline", "pain-plaisir", "venevo", "techventures-bank"],
    faq: [
      ["When should we think about naming?", "After the strategy and before the logo. A name chosen first and explained later tends to fight the brand. Pain Plaisir's Anemone got its name and its mark from the same idea, the four-point fold."],
      ["Do you name products and sub-brands, or only companies?", "All three. Most of our naming happens inside a family. Patiline's channels got Urban Bun, Sandwich+ and Primo. Pain Plaisir's Christmas gift box got Buchet de anemone."],
      ["Should the name be in Romanian or in English?", "It depends on who says it. Two Minutes and Urban Bun work in a Bucharest coffee shop and in an export catalogue. Buchet de anemone speaks to a Romanian customer buying a gift. We test both languages out loud before choosing."],
      ["How do we know the name is free?", "A name has to be free before it is yours. We look at the domains and the social handles while we shortlist, and a trademark lawyer runs the full search before you commit. A name you cannot protect is a name you will have to change."],
      ["What comes after the name?", "The identity. Venevo got a dynamic logo with fourteen letter alternatives. Two Minutes got boxes, editorial and film. The name sets the tone of everything that follows."]
    ],
    industries: ["coffee-food-drink", "finance-fintech"]
  },

  {
    slug: "brand-audit",
    parent: "brand-strategy",
    name: "Brand audit",
    chapter: "The Dream",
    title: "Brand audit studio in Bucharest",
    desc: "An honest look at the brand you have, before you change it. What people recognise and what gets in the way. ESD, ALTIUS, Steam and Investimental.",
    eyebrow: "The Dream · Brand audit",
    h1: "Look before you change anything.",
    lead: "A brand audit at Cromatic Studios is an honest look at the brand you already have. We list what customers recognise, what the competition does and what holds you back, then say plainly what to keep.",
    intro: [
      "Most brands that call us already exist. They have a logo people know, a few years of habits, packaging on a shelf and a digital experience that grew one page at a time. Before we draw anything, we look at all of it together, the way a customer meets it. Some of it works better than you think. Some of it quietly costs you.",
      "We listen first. For <a href=\"/work/steam/\">Steam</a> we ran surveys and interviews with guests, and they pointed to the feeling of belonging. The refresh kept the steaming cup they recognise. For <a href=\"/work/investimental/\">Investimental</a>, stakeholder workshops and a side-by-side audit of Revolut, Trading 212 and Interactive Brokers defined three personas before a single screen was designed.",
      "An audit ends in a decision, not a slide deck. <a href=\"/work/esd/\">ESD</a> had spent years speaking through Samsung, Huawei, Philips and Sony and needed a voice of its own. <a href=\"/work/altius/\">ALTIUS</a> needed a repositioning before any refresh. <a href=\"/work/toskani-med/\">Toskani MED</a> needed the difference between Toskani and Toskani MED. What would your customers say about you when you are not in the room?"
    ],
    includes: [
      { t: "Everything in one room", p: "We gather every place the brand lives, the logo files, the packaging, the vans, the digital experience, the social feed and the decks your sales team sends out, and lay them side by side." },
      { t: "Customer research", p: "Surveys and interviews with the people who buy from you. Steam's guests named belonging as what they value most, and the brand was rebuilt around it." },
      { t: "Competitor audit", p: "A side-by-side look at the brands you are compared with. Investimental's audit of Revolut, Trading 212 and Interactive Brokers showed where the newest broker in the market could win." },
      { t: "Stakeholder workshops", p: "Your team, at one table. In the Toskani MED workshop, closeness, expertise and efficacy collected the most votes and set the direction for everything after." },
      { t: "Positioning check", p: "Does the brand still say what the business does today? ALTIUS, a leader in veterinary pharma distribution, needed a clear repositioning to consolidate its market status." },
      { t: "Keep, change, drop", p: "Every asset sorted into three piles, with the reason written next to it. Bepco kept its hexagon, refreshed and animated. Steam kept its steaming cup." },
      { t: "A plain report", p: "What works, what holds you back and what to do first, in the order your business needs it. Short enough to read over one coffee." }
    ],
    process: [
      { t: "Collect", p: "You send us everything that carries the brand, and we visit the places where customers meet it." },
      { t: "Listen", p: "Interviews with your team and your customers, and a close look at the competition." },
      { t: "Workshop at the table", p: "One working session where we test what we found against what you want the brand to become." },
      { t: "Recommend", p: "A short report and a clear next step. Sometimes a facelift, sometimes a new Core, sometimes nothing at all." }
    ],
    cases: ["steam", "investimental", "esd", "altius", "toskani-med", "bepco", "patiline"],
    faq: [
      ["What is a brand audit?", "An honest review of the brand you already have, before you change it. We look at every place it lives, listen to your customers and your team, compare you with the competition, and tell you what to keep, what to change and what to drop."],
      ["When do we need a brand audit?", "When the business has moved and the brand has not. When your sales team says the deck feels old, or customers mix you up with someone else. ESD had grown into the largest electronics service network in Romania while still speaking through the brands it repaired."],
      ["Does an audit always end in a rebrand?", "No. Sometimes the answer is a facelift. Bepco kept its hexagon, refreshed and animated. Sometimes it is a new strategy first, as with ALTIUS. Sometimes the brand is fine and the problem sits somewhere else, and we will say so."],
      ["What do you look at in a brand audit?", "The logo, colours and type, the packaging, the digital experience, social media, signage and vans, the decks and the words your team uses. Then what customers say. Steam's guests named belonging, and it became the centre of the brand."],
      ["Do you audit digital experiences too?", "Yes. For Investimental we started with stakeholder workshops and a side-by-side audit of Revolut, Trading 212 and Interactive Brokers, which defined three personas before the first wireframe."]
    ],
    industries: ["coffee-food-drink", "finance-fintech", "healthcare"]
  }
];


// r607 (Daniel 18 Dec: "hai sa refacem in acelasi fel si toate paginile astea"): the service pages as sales pages, in
// the street pages' own system (site/render.mjs servicePage -> landingPublic). Everything a service page said before
// stays above, untouched; this is only what a page says on top of it, in English (the Romanian is in
// site/i18n/ro.json under the same words):
//   b         the second line of the H1, with the one emphasised word in <em> (the first line is the page's own h1)
//   dream     the chip of the boarding pass the page ticks when an ask opens it ("What do you need?")
//   shots     the three pictures of the hero pile: a case of the page and one picture of it (pos, zoom: the crop)
//   ticket    the question under the work, and its ask
//   getsTitle the two pills over "What it includes"; art: one real artefact of the service beside the list
//   proof     figures and facts already said on the page, with the case they come from; toy: the street pages' own
//             ("core": the Core sentence of three brands, "editions": Slow Coffee Festival's posters, both as approved there)
//   storyTitle, story   the two pills and the picture beside the three paragraphs
// No prices, no numbers that are not in the page's own text.
const TEN = { n: "10", case: "two-minutes", t: "years with Two Minutes, our client, friends and our neighbours on Aricescu" };
export const SERVICE_SALE = {
  "brand-strategy": {
    b: "Brand strategy that fits in one <em>sentence</em>.", long: true, dream: "Branding",
    shots: [{ case: "toskani-med", img: "m:toskani/lines-sagrada" }, { case: "steam", img: "m:steam/dog-shop" }, { case: "patiline", img: "m:patiline/van" }],
    ticket: { t: "Does your dream have a spine yet?", go: "Start with a coffee" },
    getsTitle: ["The dream,", "on paper"],
    art: { img: "m:unchain-festival/core", r: "16 / 9", alt: "A slide from Unchain Festival's strategy, titled Unchain's core: culture, clients, voice, feeling, impact, X factor and the sentence they add up to", cap: "Unchain Festival, the Core on one slide" },
    proofTitle: ["One sentence,", "a whole brand"],
    toy: { kind: "core", label: "The Core, one sentence per brand" },
    proof: [
      { case: "toskani-med", img: "m:toskani/pack-v1-colourways", mark: "expert", q: "“Toskani MED offers aesthetic non-invasive solutions to caring doctors in a family environment with an expert voice. Giving them efficacy and making them feel close to us.”", by: "Toskani MED · The Core, the unique value proposition" },
      { case: "tracy-j", img: "m:tracy-j/range", mark: "joyous", q: "“Tracy J. Skincare provides skincare products to positive customers in a loving environment with a joyous voice. Helping them gain a healthy glow and feel inspired.”", by: "Tracy J · The Core, the value proposition" },
      { case: "darya-hope", img: "m:darya-hope/rescue-range", mark: "knowledgeable & transparent", q: "“Darya Hope provides skincare products to conscious customers in a science based environment with a knowledgeable & transparent voice. Helping them transform their skin and feel confident.”", by: "Darya Hope · The Core, the value proposition" }
    ],
    storyTitle: ["Same method,", "different dreams"],
    story: { img: "m:patiline/manifesto", r: "16 / 9", alt: "Patiline's brand manifesto on one page, under the line Măiestria de Mâine. Parteneriatul de Azi.", cap: "Patiline, the manifesto" }
  },
  "brand-identity": {
    b: "Brand identity that holds up on a <em>cup</em>, a can and a van.", long: true, dream: "Branding",
    shots: [{ case: "unde", img: "m:unde/sign-lit" }, { case: "casa-berero", img: "m:casa-berero/comm-can" }, { case: "antila", img: "m:antila/yellow" }],
    ticket: { t: "What should people repeat about you?", go: "Tell us over a coffee" },
    getsTitle: ["A voice", "you can see"],
    art: { img: "m:pain-plaisir/mark", r: "10 / 7", alt: "A page from the Pain Plaisir brand book: the anemone mark, a four-lobed icon above the wordmark, on white and on black", cap: "Pain Plaisir, the combination mark" },
    proofTitle: ["Years,", "not weeks"],
    toy: { kind: "editions", proof: 0, label: "Slow Coffee Festival, year by year", items: [
      { y: "2021", img: "m:scf/p21-slow", alt: "Slow Coffee Festival poster, 2021" }, { y: "2022", img: "m:scf/p22-slow", alt: "Slow Coffee Festival poster, 2022" },
      { y: "2023", img: "m:scf/p23-seven", alt: "Slow Coffee Festival poster with the seven, 2023" }, { y: "2024", img: "m:scf/p24-slow", alt: "Slow Coffee Festival poster, 2024" },
      { y: "2025", img: "m:scf/ph-25-posters", alt: "2025 posters pasted on a wall", wide: true }] },
    proof: [
      { n: "2021", case: "slow-coffee-festival", t: "the year we started on Slow Coffee Festival. We have upgraded its brand every edition since." },
      TEN,
      { n: "30+", t: "case studies on this site, from coffee shops and bakeries to clinics, banks and festivals" }
    ],
    storyTitle: ["From the idea", "to the street"],
    story: { img: "m:tm3/hero-mosto-wide", alt: "A Two Minutes coffee box in deep purple, the Mosto edition", cap: "Two Minutes, a box to pick up" }
  },
  "websites-apps": {
    b: "Digital experiences, designed and <em>built</em> in one studio.", long: true, dream: "Website / App",
    shots: [{ case: "investimental", img: "m:cs/Investimental-Cromaticstudios-cover-1-1" }, { case: "the-aesthetic-court", img: "m:tac/m-hero" }, { case: "unchain-festival", img: "m:unchain-festival/site-hero" }],
    ticket: { t: "Is the next place they walk into yours?", go: "Tell us what you are building" },
    getsTitle: ["From research", "to code"],
    art: { img: "m:craft-coffee/shop-desktop", r: "16 / 10", alt: "The Produsele noastre page of craftcoffee.ro, with four products in a row", cap: "craftcoffee.ro, the shop" },
    proofTitle: ["Designed", "and built"],
    proof: [
      { n: "2", case: "investimental", t: "design systems behind Investimental's trading experience, in the browser and as a native app" },
      { n: "40+", case: "unchain-festival", t: "countries the delegates come from. Unchain Festival's digital experience sells them their passes." },
      { n: "1", case: "elithia", t: "tap to an appointment on Elithia's digital experience, with the doctors first" }
    ],
    storyTitle: ["The first room", "is a screen"],
    story: { img: "m:esd/phone", alt: "The ESD digital experience on a phone, held over a desk with a coffee", cap: "ESD, on the phone" }
  },
  "video-production": {
    b: "Video production where nobody explains the brief <em>twice</em>.", long: true, dream: "Video",
    shots: [{ case: "pain-plaisir", img: "m:pain-plaisir/photo-25" }, { case: "steam", img: "m:steam/espresso-pour" }, { case: "routine-paris", img: "m:cs/ROUTINE_SHY-EXTREME-5-1" }],
    ticket: { t: "What does your film have to say?", go: "Tell us the idea" },
    getsTitle: ["From the idea", "to the last frame"],
    art: { img: "m:pain-plaisir/making-of-poster", r: "4 / 5", pos: "50% 60%", alt: "On set for Pain Plaisir: a camera pointed at a plate of pastries, while two people check the frame on a tablet", cap: "Pain Plaisir, on set" },
    proofTitle: ["Same roof,", "same brief"],
    proof: [
      { n: "2", case: "clinica-sante", t: "TV commercials, one for Clinica Sante and one for Help4Brain" },
      { n: "1", t: "roof for the film, the photography, the post production and the sound design" },
      TEN
    ],
    storyTitle: ["The camera", "gets hungry"],
    story: { img: "m:casa-berero/beers-138", r: "4 / 5", alt: "A hand holding a can over a red crate of cans, on the grass", cap: "Berero, the red crate" }
  },
  "social-media-content": {
    b: "Social media content that comes from <em>real life</em>.", dream: "Growth & Social",
    shots: [{ case: "echo-school", img: "m:echo-school/campus-6" }, { case: "yoshi-izakaya", img: "m:yoshi-izakaya/ev-ramen" }, { case: "steam", img: "m:steam/founders-wall" }],
    ticket: { t: "Who should we bring in?", go: "Tell us about them" },
    getsTitle: ["Planned, shot,", "posted"],
    art: { img: "m:help-4-brain/phone-facts", r: "4 / 5", pos: "50% 0%", alt: "A Help 4 Brain post on a phone, Multitasking-ul este imposibil, with a drawing of a man with six arms", cap: "Help 4 Brain, education first" },
    proofTitle: ["Real life,", "in the feed"],
    proof: [
      { n: "2", case: "echo-school", t: "years of Instagram for Echo School: posts, stories, carousels, reels and campaigns" },
      { n: "1", case: "steam", t: "full season of shooting at Steam, in the shop" },
      { n: "2", case: "printoteca", t: "song reels for Printoteca, filmed in the atelier, among the printers" }
    ],
    storyTitle: ["A world with", "people in it"],
    story: { img: "m:steam/dog-shop", r: "4 / 5", alt: "A dog looking up, inside the Steam coffee shop", cap: "Steam, one of the regulars" }
  },
  rebranding: {
    b: "A rebrand your customers still <em>recognise</em>.", long: true, dream: "Branding",
    shots: [{ case: "bepco", img: "m:cs/Bepco-web" }, { case: "steam", img: "m:steam/cup-finger" }, { case: "techventures-bank", img: "m:techventures-bank/sign" }],
    ticket: { t: "What would you keep, and what would you fix?", go: "Tell us over a coffee" },
    getsTitle: ["What stays,", "what changes"],
    art: { img: "m:esd/book-logo", r: "10 / 7", alt: "A spread from ESD's brand book, the logo guides: the red ESD logo, how it is built and what not to do with it", cap: "ESD, the logo guides" },
    proofTitle: ["Kept,", "on purpose"],
    proof: [
      { n: "1", case: "bepco", t: "hexagon, the one Bepco kept, refreshed and animated" },
      { n: "1", case: "steam", t: "steaming cup, the one Steam's guests recognise. It stayed where it was." },
      { n: "4", case: "esd", t: "brands ESD used to speak through: Samsung, Huawei, Philips and Sony. The rebrand gave it a voice of its own." }
    ],
    storyTitle: ["Not starting", "from zero"],
    story: { img: "m:patiline/stand", r: "16 / 9", alt: "Patiline's trade fair stand, with the line Always fresh. Forever the same. on its back wall", cap: "Patiline, the trade fair stand" }
  },
  "packaging-design": {
    b: "Packaging design for the box people <em>keep</em>.", dream: "Branding",
    shots: [{ case: "two-minutes", img: "m:tm3/stack-wide" }, { case: "casa-berero", img: "m:casa-berero/beers-017" }, { case: "tracy-j", img: "m:tracy-j/range" }],
    ticket: { t: "Is the next box on the shelf yours?", go: "Tell us what goes inside" },
    getsTitle: ["Boxes, cans,", "labels"],
    art: { img: "m:darya-hope/rescue-dielines", alt: "Flat dielines of the Darya Hope Rescue Drops boxes, laid out for print", cap: "Darya Hope, the dielines" },
    proofTitle: ["One system,", "a whole shelf"],
    proof: [
      { n: "7", case: "tracy-j", t: "product categories for Tracy J, from the box to the jars and bottles" },
      { n: "5", case: "darya-hope", t: "colours for Darya Hope's Rescue Drops, and the same system on its shampoos and conditioners" },
      TEN
    ],
    storyTitle: ["A second", "on the shelf"],
    story: { img: "m:tracy-j/boxes-open", alt: "Two Tracy J boxes standing open, one orange and one teal", cap: "Tracy J, the boxes" }
  },
  naming: {
    b: "Brand naming for a name that already <em>sounds</em> like you.", long: true, dream: "Branding",
    shots: [{ case: "patiline", img: "m:patiline/sub-brands" }, { case: "pain-plaisir", img: "m:pain-plaisir/xmas-box" }, { case: "two-minutes", img: "m:tm3/hero-mosto-wide" }],
    ticket: { t: "Does it have a name yet?", go: "Tell us what you are building" },
    getsTitle: ["From the brief", "to the mark"],
    art: { img: "m:venevo/gl-concept", r: "4 / 5", pos: "50% 0%", alt: "The Venevo wordmark in white on black, with handwritten notes on its letter alternatives", cap: "Venevo, a name becoming a mark" },
    proofTitle: ["Said", "out loud"],
    proof: [
      { n: "3", case: "patiline", t: "sub-brands named for Patiline, one for each channel: Urban Bun, Sandwich+ and Primo" },
      { n: "14", case: "venevo", t: "letter alternatives in the dynamic logo the Venevo name grew into" },
      { n: "2", t: "languages every candidate is read aloud in, Romanian and English" }
    ],
    storyTitle: ["The part people", "carry home"],
    story: { img: "m:patiline/catalogue", alt: "An open Patiline catalogue: burger and hot dog buns, under the Urban Bun name", cap: "Patiline, Urban Bun in the catalogue" }
  },
  "brand-audit": {
    b: "A brand audit you can read over <em>one coffee</em>.", long: true, dream: "Branding",
    shots: [{ case: "investimental", img: "m:cs/Investimental-Cromaticstudios-cover-1-1" }, { case: "steam", img: "m:steam/espresso-pour" }, { case: "esd", img: "m:esd/van-back" }],
    ticket: { t: "Not sure what to keep?", go: "Ask for an honest look" },
    getsTitle: ["The whole brand,", "on the table"],
    art: { img: "m:esd/book-strategy", r: "10 / 7", alt: "A spread from ESD's brand book, on brand strategy: an archetype that is a mix of hero and ruler", cap: "ESD, the strategy on paper" },
    proofTitle: ["Listen first,", "then decide"],
    proof: [
      { n: "3", case: "investimental", t: "personas for Investimental, defined before a single screen was designed" },
      { n: "4", case: "esd", t: "brands ESD had spent years speaking through, Samsung, Huawei, Philips and Sony" },
      { n: "1", case: "steam", t: "steaming cup, the one Steam's guests recognise. The refresh kept it." }
    ],
    storyTitle: ["Look first,", "draw later"],
    story: { img: "m:steam/cups-sun", alt: "Two Steam takeaway cups on a wooden table, in the sun", cap: "Steam, the cup that stayed" }
  }
};

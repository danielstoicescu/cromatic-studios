#!/usr/bin/env python3
# The animated scenes of "Tot acolo sunteți?" / "Are you still there?": one per address, 720x300, flat Cromatic
# palette, every shape outlined in black. The motion lives in JR_CSS (render.mjs), keyed on these class names,
# and only runs once the figure is in view (.jr-scene.in).
import os, sys
OUT = sys.argv[1]
Y, B, G, C, K, P, W = "#FED012", "#119BFE", "#28C840", "#F65342", "#000", "#F2F2F2", "#fff"

def svg(name, body):
    s = (f'<svg viewBox="0 0 720 300" xmlns="http://www.w3.org/2000/svg" class="sc sc-{name}" aria-hidden="true" focusable="false">'
         f'<rect width="720" height="300" fill="{P}"/>'
         f'<g fill="none" stroke="{K}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">{body}</g></svg>')
    open(os.path.join(OUT, f"{name}.svg"), "w").write(s + "\n")

def mono(x, y, t, size=15, anchor="middle"):
    return f'<text x="{x}" y="{y}" fill="{K}" stroke="none" font-family="JetBrains Mono, ui-monospace, monospace" font-size="{size}" font-weight="700" letter-spacing="1.5" text-anchor="{anchor}">{t}</text>'

def measure(x1, x2, y, label):
    return (f'<path d="M{x1} {y}H{x2}M{x1} {y-7}v14M{x2} {y-7}v14"/>'
            f'<rect x="{(x1+x2)/2-38}" y="{y-12}" width="76" height="24" fill="{P}" stroke="none"/>' + mono((x1+x2)/2, y+5, label))

def steam(x, y, n=2):
    return "".join(f'<path class="steam" style="--t:{k*0.7:.1f}s" d="M{x+k*12} {y}c-5-7 5-11 0-18"/>' for k in range(n))

# ---- 1. the basement: one room under the street, the pixelated logo on the wall, feet walking by above
def basement():
    b = []
    b.append(f'<path d="M0 96H720" stroke-width="3"/><path d="M0 88H720" stroke-width="1.5"/>')
    b.append(f'<path d="M96 88V22h26"/><path d="M112 22h22l-4 10h-14z" fill="{Y}"/>')
    # feet on the pavement, walking past the window line
    leg = lambda cls: (f'<g class="{cls}"><rect x="-7" y="0" width="14" height="58" rx="5" fill="{K}"/>'
                       f'<path d="M-8 52h16c10 0 16 4 16 10v2H-8z" fill="{C}"/></g>')
    b.append(f'<g class="walk"><g transform="translate(0 30)">{leg("lg lg1")}<g transform="translate(26 0)">{leg("lg lg2")}</g></g></g>')
    # the room
    b.append(f'<rect x="150" y="112" width="420" height="168" rx="12" fill="{W}"/>')
    b.append(f'<rect x="452" y="122" width="96" height="30" rx="5" fill="{B}"/><path d="M500 122v30"/>')
    # the poster with the raster C
    b.append(f'<rect x="186" y="134" width="150" height="122" rx="6" fill="{W}"/>')
    b.append(f'<path d="M182 138l16-10M340 138l-16-10" stroke="{K}"/>')
    rows = [".XXXXX.", "XX...XX", "XX.....", "XX.....", "XX.....", "XX...XX", ".XXXXX."]
    n = 0; cell = 13; ox, oy = 215.5, 149.5
    for r, row in enumerate(rows):
        for c, ch in enumerate(row):
            if ch == "X":
                b.append(f'<rect class="px" style="--d:{n}" x="{ox+c*cell}" y="{oy+r*cell}" width="{cell}" height="{cell}" fill="{Y}" stroke-width="1.5"/>')
                n += 1
    # two desks, one chair too few
    b.append(f'<path d="M372 226H556M384 226v52M544 226v52"/>')
    b.append(f'<rect x="392" y="182" width="58" height="38" rx="4" fill="{B}"/><path d="M421 220v6"/>')
    b.append(f'<rect x="476" y="182" width="58" height="38" rx="4" fill="{G}"/><path d="M505 220v6"/>')
    b.append(f'<path d="M412 278v-24h22M494 278v-24h22"/>')
    # the third person, at the door, with nowhere to sit
    b.append(f'<g class="third"><circle cx="604" cy="214" r="12" fill="{W}"/><path d="M604 226v32M604 258l-9 20M604 258l9 20M604 236l-12 12M604 236l12 12"/>'
             f'<path d="M624 196c0-8 10-8 10 0 0 5-5 6-5 10M629 212v1" stroke-width="2.5"/></g>')
    b.append(measure(150, 570, 292, "15 m²"))
    return "".join(b)

# ---- 2. the first tour: from the west of the city to the north, two pins at once
def tour():
    b = []
    b.append(f'<path d="M110 168c-6-70 60-128 160-138 90-9 170 2 250 38 70 32 98 92 74 142-26 54-110 78-228 78S130 262 112 210z" fill="{W}"/>')
    for d in ("M150 120c90 40 220 40 420 10", "M200 250c40-80 120-170 160-214", "M360 276c-10-90 20-170 90-226", "M130 200c160-10 300 10 460 40"):
        b.append(f'<path d="{d}" stroke-width="1.5"/>')
    # compass
    b.append(f'<circle cx="652" cy="56" r="26" fill="{W}"/><path d="M652 70V40M643 50l9-10 9 10"/>' + mono(652, 100, "N", 16))
    route = "M168 214C220 150 300 128 372 92L462 70"
    b.append(f'<path class="route" style="--len:360" d="{route}" stroke-width="4" stroke-dasharray="360"/>')
    pin = lambda x, y, fill, t, cls="drop": (f'<g class="{cls}" style="--t:{t}s"><path d="M{x} {y}c-14-18-22-28-22-40a22 22 0 0 1 44 0c0 12-8 22-22 40z" fill="{fill}"/>'
                                         f'<circle cx="{x}" cy="{y-40}" r="7" fill="{W}"/></g>')
    b.append(pin(168, 214, C, 0))
    b.append(pin(372, 92, Y, 1.5))
    b.append(pin(462, 70, B, 2.0))
    b.append(mono(168, 244, "W", 15))
    return "".join(b)

# ---- 3. the studio album: the villa with the red attic, a record spinning in it, Two Minutes across the street
def attic():
    b = []
    b.append(f'<path d="M0 272H720" stroke-width="3"/>')
    b.append(f'<rect x="150" y="172" width="260" height="100" fill="{W}"/>')
    b.append(f'<rect x="176" y="196" width="44" height="40" fill="{B}"/><rect x="340" y="196" width="44" height="40" fill="{B}"/><rect x="258" y="206" width="44" height="66" fill="{W}"/>')
    b.append(f'<path d="M128 174L196 72H364L432 174Z" fill="{C}"/>')
    b.append(f'<circle cx="280" cy="124" r="40" fill="{W}"/>')
    b.append(f'<g class="spin"><circle cx="280" cy="124" r="33" fill="{K}"/><circle cx="280" cy="124" r="25" stroke="{W}" stroke-width="1.2"/><circle cx="280" cy="124" r="18" stroke="{W}" stroke-width="1.2"/>'
             f'<circle cx="280" cy="124" r="10" fill="{Y}" stroke="{K}"/><path d="M280 116v4" stroke-width="2"/></g>')
    b.append(measure(196, 364, 48, "270 m²"))
    # a tree, then the coffee shop across the street
    b.append(f'<path d="M470 272v-40"/><circle cx="470" cy="214" r="24" fill="{G}"/>')
    b.append(f'<rect x="522" y="196" width="150" height="76" fill="{W}"/><rect x="540" y="216" width="56" height="56" fill="{B}"/><rect x="612" y="220" width="42" height="34" fill="{W}"/>')
    b.append(f'<path d="M514 196h166l-10-20H524z" fill="{K}"/>')
    b.append(f'<path d="M580 150h34v18a12 12 0 0 1-12 12h-10a12 12 0 0 1-12-12z" fill="{W}"/><path d="M614 156c9 0 9 12 0 12"/>' + steam(588, 142, 2))
    return "".join(b)

# ---- 4. the album recorded at home: a laptop, six faces on a call, the speaker frame jumping from face to face
def home():
    b = []
    b.append(f'<path d="M40 258H680" stroke-width="3"/>')
    b.append(f'<rect x="60" y="40" width="120" height="96" fill="{B}"/><path d="M120 40v96M60 88h120"/>')
    b.append(f'<path d="M226 64h268a8 8 0 0 1 8 8v162H218V72a8 8 0 0 1 8-8z" fill="{K}"/>')
    b.append(f'<path d="M190 234h340l-14 24H204z" fill="{W}"/>')
    fills = [Y, G, C, W, B, W]
    tw, th, x0, y0, gap = 82, 72, 232, 80, 6
    for i, f in enumerate(fills):
        x = x0 + (i % 3) * (tw + gap); y = y0 + (i // 3) * (th + gap)
        b.append(f'<rect x="{x}" y="{y}" width="{tw}" height="{th}" rx="5" fill="{f}" stroke="{K}"/>')
        cx = x + tw / 2
        b.append(f'<circle cx="{cx}" cy="{y+28}" r="11" fill="{W}"/><path d="M{cx-20} {y+th}c0-16 9-24 20-24s20 8 20 24" fill="{W}"/>')
    b.append(f'<rect class="spk" x="{x0}" y="{y0}" width="{tw}" height="{th}" rx="5" stroke="{Y}" stroke-width="5"/>')
    b.append(f'<circle class="rec" cx="478" cy="72" r="5" fill="{C}" stroke="none"/>')
    # a plant and a mug
    b.append(f'<path d="M600 258l-8-40h48l-8 40z" fill="{C}"/><path d="M616 218c-14-14-14-32 0-44 14 12 14 30 0 44zM616 218c10-14 24-18 36-14-4 12-18 18-36 14z" fill="{G}"/>')
    b.append(f'<path d="M548 222h30v28a8 8 0 0 1-8 8h-14a8 8 0 0 1-8-8z" fill="{W}"/><path d="M578 228c9 0 9 14 0 14"/>' + steam(556, 214, 2))
    return "".join(b)

# ---- 5. the summer gig: the loudest address, speakers pumping, a string of lights
def gig():
    b = []
    b.append(f'<path d="M30 44c160 46 500 46 660 0" stroke-width="2"/>')
    for k in range(11):
        t = k / 10; x = 30 + 660 * t; y = 44 + 4 * 46 * t * (1 - t) * 0.75
        b.append(f'<path d="M{x:.0f} {y:.0f}v8"/><circle class="bulb" style="--t:{(k%2)*0.7:.1f}s" cx="{x:.0f}" cy="{y+16:.0f}" r="8" fill="{Y}"/>')
    b.append(f'<rect x="80" y="226" width="560" height="34" rx="6" fill="{K}"/>')
    for x, d in ((110, -1), (530, 1)):
        b.append(f'<rect x="{x}" y="104" width="80" height="122" rx="8" fill="{W}"/>')
        b.append(f'<circle cx="{x+40}" cy="134" r="14" fill="{B}"/><g class="pump"><circle cx="{x+40}" cy="186" r="26" fill="{B}"/><circle cx="{x+40}" cy="186" r="9" fill="{K}"/></g>')
        ox = x if d < 0 else x + 80
        for k in range(3):
            r = 22 + k * 18
            arc = f'M{ox + d*(10+k*18)} {166-r*0.6}q{d*r*0.5} {r*0.6} 0 {r*1.2}'
            b.append(f'<path class="wave" style="--t:{k*0.25:.2f}s;--dx:{d*16}px" d="{arc}"/>')
    # the mic stand, centre stage
    b.append(f'<path d="M360 226v-90M340 226h40"/><rect x="350" y="112" width="20" height="30" rx="10" fill="{Y}"/>')
    return "".join(b)

# ---- 6. the residency: the old house on Olari, door open, coffee on the balcony, the head of morale wagging
def residency():
    b = []
    b.append(f'<path d="M0 272H720" stroke-width="3"/>')
    b.append(f'<rect x="200" y="110" width="320" height="162" fill="{W}"/>')
    b.append(f'<path d="M180 112L360 40L540 112Z" fill="{K}"/>')
    b.append(f'<path d="M210 122l10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8 10-8 10 8"/>')
    b.append(f'<rect x="232" y="140" width="46" height="56" fill="{B}"/><rect x="442" y="140" width="46" height="56" fill="{B}"/>')
    b.append(f'<rect x="334" y="134" width="52" height="62" fill="{B}"/>')
    b.append(f'<path d="M316 196h88M316 172h88M316 172v24M404 172v24M330 172v24M345 172v24M360 172v24M375 172v24M390 172v24"/>')
    b.append(f'<path d="M340 164h16v6a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM366 164h16v6a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z" fill="{W}"/>' + steam(344, 156, 1) + steam(370, 156, 1))
    b.append(f'<rect x="334" y="208" width="52" height="64" fill="{Y}"/><path d="M334 208l-16 8v64l16-8z" fill="{W}"/>')
    b.append(f'<rect x="402" y="214" width="26" height="26" rx="4" fill="{W}"/>' + mono(415, 233, "9", 17))
    b.append(f'<rect x="232" y="214" width="46" height="46" fill="{B}"/><rect x="442" y="214" width="46" height="46" fill="{B}"/>')
    # the head of morale
    b.append(f'<g class="wag"><path d="M612 252c14-4 22-18 20-32" stroke-width="5"/></g>')
    b.append(f'<path d="M560 272c-6-30 6-50 30-50s34 20 28 50z" fill="{W}"/>')
    b.append(f'<circle cx="572" cy="206" r="22" fill="{W}"/><path d="M556 194c-8 4-12 16-6 26 8-2 12-14 6-26z" fill="{K}"/><circle cx="578" cy="202" r="2.5" fill="{K}"/><path d="M590 212h2"/>')
    b.append(f'<path d="M556 226c10 6 24 6 32 0" stroke="{C}" stroke-width="5"/>')
    return "".join(b)

# ---- 7. what goes in the van: the gear, the cables and the one idea
def van():
    b = []
    b.append(f'<path class="road" d="M0 278H720" stroke-width="4" stroke-dasharray="34 26"/>')
    for y in (150, 180, 210):
        b.append(f'<path class="speed" d="M40 {y}h70"/>')
    b.append('<g class="bounce">')
    b.append(f'<path d="M196 130h250v116H196z" fill="{B}"/><path d="M446 158h58l38 40v48H446z" fill="{B}"/><path d="M458 170h40l26 28h-66z" fill="{W}"/>')
    b.append(f'<path d="M196 130l-50-20v136l50 0z" fill="{W}"/>')
    # the cargo: a monitor, a box with the idea, the cables nobody recognises
    b.append(f'<rect x="206" y="96" width="78" height="54" rx="5" fill="{W}" transform="rotate(-8 245 123)"/><rect x="214" y="104" width="62" height="38" fill="{G}" transform="rotate(-8 245 123)"/>')
    b.append(f'<rect x="296" y="88" width="96" height="62" fill="{Y}"/>' + mono(344, 125, "INDIE", 16))
    b.append(f'<path d="M206 230c-30 10-46-6-36-18s30 4 12 18-40 18-52 6" stroke="{C}" stroke-width="4"/>')
    b.append('</g>')
    for cx in (262, 476):
        b.append(f'<g class="wheel"><circle cx="{cx}" cy="250" r="24" fill="{K}"/><circle cx="{cx}" cy="250" r="9" fill="{W}"/><path d="M{cx} 241v-8" stroke="{W}" stroke-width="3"/></g>')
    return "".join(b)

for name, fn in (("basement", basement), ("tour", tour), ("attic", attic), ("home", home), ("gig", gig), ("residency", residency), ("van", van)):
    svg(name, fn())
print("ok")

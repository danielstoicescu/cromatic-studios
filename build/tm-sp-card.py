# python3 build/tm-sp-card.py site/media/tm3 site/media/tm3/card-silent-punch.webp (r549, Luca, 15 Dec 2026)
# The Silent Punch card, laid out as the Blueprint card (card-blueprint-genesis.webp, 960 x 1029, print on white):
# title cap 283..380 from x 274, typed body from x 275, first baseline 408, 20 px pitch, 8.8 px typewriter advance.
# Inks: ink-silent-title.webp and ink-silent-desc-v2.webp (the label's own print), re-flowed word by word into the
# Blueprint card's measure, in its ink (#161616).
import sys, numpy as np
from PIL import Image
M = sys.argv[1]; OUT = sys.argv[2]
W, H = 960, 1029; INK = (22, 22, 22)
canvas = np.zeros((H, W), np.float32)  # coverage
def paste(alpha, x, y):
    h, w = alpha.shape; x, y = int(round(x)), int(round(y))
    canvas[y:y+h, x:x+w] = np.maximum(canvas[y:y+h, x:x+w], alpha)
def scaled(arr, s):
    im = Image.fromarray((arr * 255).astype(np.uint8)); w, h = im.size
    return np.asarray(im.resize((max(1, round(w * s)), max(1, round(h * s))), Image.LANCZOS)).astype(np.float32) / 255
# title: ink cap 6..84 -> 283..380
t = np.asarray(Image.open(M + '/ink-silent-title.webp').convert('RGBA'))[..., 3].astype(np.float32); t = np.clip(t / t.max(), 0, 1)  # the ink is a print at ~82 %: full strength, as the Blueprint card
s_t = (380 - 283 + 1) / (84 - 6 + 1)
ts = scaled(t, s_t); paste(ts, 274 - 6 * s_t, 283 - 6 * s_t)
# body
d = np.asarray(Image.open(M + '/ink-silent-desc-v2.webp').convert('RGBA'))[..., 3].astype(np.float32); d = np.clip(d / d.max(), 0, 1)
lines = [((0, 48), 33, "Starts off calm, smooth and balanced, then halfway"), ((49, 97), 82, "through the sip, it clocks you right in the flavour zone.")]
words = []  # (alpha crop, baseline offset in crop, text)
for (y0, y1), base, text in lines:
    band = d[y0:y1 + 1]; col = (band > .4).any(0); xs = np.where(col)[0]
    runs = []; s = None
    for x in range(xs.min(), xs.max() + 2):
        on = x < len(col) and col[x]
        if on and s is None: s = x
        if not on and s is not None: runs.append([s, x - 1]); s = None
    ws = [runs[0]]
    for r in runs[1:]:
        if r[0] - ws[-1][1] - 1 >= 12: ws.append(r)
        else: ws[-1][1] = r[1]
    tw = text.split(' '); assert len(ws) == len(tw), (len(ws), tw)
    # the line's typewriter grid: ink left of each word vs its character index
    idx = []; c = 0
    for w_ in tw: idx.append(c); c += len(w_) + 1
    A = np.vstack([np.ones(len(idx)), idx]).T; x0, adv = np.linalg.lstsq(A, np.array([w[0] for w in ws], float), rcond=None)[0]
    for (a, b), w_, ci in zip(ws, tw, idx):
        words.append((band[:, max(0, a - 2):b + 3], base - y0, w_, a - (x0 + ci * adv) - (2 if a >= 2 else a), adv))
adv0 = np.median([w[4] for w in words]); S = 8.8 / adv0
print('scale', S, 'advance', adv0)
# the label's typewriter face is not strictly monospaced: words keep their own widths and the label's word space
# (19 px there), and wrap at the Blueprint card's measure (its longest line ends at x 679)
GAP = 19 * S; MAXW = 679 - 275; flow = [[]]; x = 0
for w in words:
    wd = (w[0].shape[1] - 5) * S
    if flow[-1] and x + GAP + wd > MAXW: flow.append([]); x = 0
    xi = x + GAP if flow[-1] else 0
    flow[-1].append((w, xi)); x = xi + wd
for li, row in enumerate(flow):
    base = 408 + li * 20
    print(' '.join(w[2] for w, _ in row), round(row[-1][1] + (row[-1][0][0].shape[1] - 5) * S))
    for (crop, bo, txt, off, _), xi in row:
        cs = scaled(crop, S); paste(cs, 275 + xi - 2 * S, base - bo * S)
cov = np.clip(canvas, 0, 1)[..., None]
img = (255 * (1 - cov) + np.array(INK) * cov).astype(np.uint8)
Image.fromarray(img).save(OUT, 'WEBP', quality=95, method=6)


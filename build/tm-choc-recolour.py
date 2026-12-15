# python3 build/tm-choc-recolour.py site/media/tm-case/choc-atlas.webp site/media/tm-case/choc-atlas-blue.webp (r549c, Luca)
# The Hermanita dieline print (choc-atlas) in the Two Min blue box colour, #347ad9, its inks in the pink print of the
# blue coffee box, #f0a6d6, as on the boxes. Each pixel is unmixed into the three things printed on the sheet (the
# orange board, the green TWO MIN, the grey P415U type), then mixed again from the new board and ink; the board's grain
# (its lightness against the sampled orange) is carried over, so the sheet keeps its texture.
import sys, numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGBA')).astype(np.float64)
rgb, al = im[..., :3].reshape(-1, 3), im[..., 3]
O, G, K = np.array([246, 142, 77.]), np.array([15, 102, 68.]), np.array([72, 86, 95.])   # sampled medians
O2, G2, K2 = np.array([52, 122, 217.]), np.array([240, 166, 214.]), np.array([240, 166, 214.])
M = np.stack([G - O, K - O], 1)                       # 3 x 2
coef, *_ = np.linalg.lstsq(M, (rgb - O).T, rcond=None)  # 2 x N
coef = np.clip((coef - .05) / .95, 0, 1); s = coef.sum(0); coef[:, s > 1] /= s[s > 1]   # below 5 % it is the board's own tint, not ink
# the board's own grain, as a change of lightness against the sampled board, carried onto the new board
w = 1 - coef.sum(0)
board = np.where(w[:, None] > .2, (rgb - (coef[0][:, None] * G + coef[1][:, None] * K)) / np.maximum(w, .2)[:, None], O)
lum = lambda c: c @ np.array([.2126, .7152, .0722])
f = np.clip(lum(board) / lum(O), .8, 1.15)
new = (f * w)[:, None] * O2 + coef[0][:, None] * G2 + coef[1][:, None] * K2
o = np.dstack([np.clip(new, 0, 255).reshape(im.shape[0], im.shape[1], 3), al]).astype(np.uint8)
Image.fromarray(o).save(out, 'WEBP', quality=92, method=6)
print(out, o.shape)

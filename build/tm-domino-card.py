#!/usr/bin/env python3
# r546 (Daniel, 15 Dec: "la cardul two min hai sa punem poza cu dominoul de cafele… peste tot pe unde avem card two min"):
# the Two Minutes card pictures, composed from the case page's domino still. One rerun remakes both when the line or the
# plate changes (the Two Minutes session redraws site/media/tm3/domino-line.webp with the right Silent Punch sticker):
#
#   python3 build/tm-domino-card.py                  # writes the two files below
#   python3 build/tm-domino-card.py --suffix -v2     # once the first pair is live: new names, then point
#                                                    # data.mjs, src/app.js, render.mjs and onb.js (COVER_FILE) at them
#
# The composition is the case page's (site/tm3/tm-domino.css, the still): the plate at twice the line's scale, its origin
# (-464, -3422) line px from the line's. Only the scale and the place of the line change per card:
#   card   site/media/covers/two-minutes-domino.jpg        1200 x 1200, the boxes 86% of the width, their centre at 50% / 47%
#          (one square that every card crops with object-fit: cover: 1:1 phones, 4:3 desktop, 16:10, 12:5, the 1200 x 630
#          share card)
#   cover  site/onboarding/media/covers/two-minutes-domino.webp  560 x 380 like every cover, the boxes 80% wide, centred
#          (the home page's hero cards, which crop it to 4:3, and the walls)
# plate offset: +200 plate px down from the still (the dark seam behind the boxes stays a soft wall, not a band).
# Needs Pillow. After a rerun: build twice (the WebP/AVIF copies and the share card land in site/.img-cache) and commit them.
import argparse
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
TM3 = ROOT / "site" / "media" / "tm3"
BOXES = (48, 4, 2521, 1030)  # the opaque bounds of the twelve boxes in domino-line.webp (alpha > 128); recheck on a new file


def bounds(line):
    a = line.split()[-1].point(lambda v: 255 if v > 128 else 0)
    return a.getbbox()


def compose(line, plate, W, H, frac, cx=0.5, cy=0.5, dy=200, box=BOXES):
    s = frac * W / (box[2] - box[0])
    lx = cx * W - (box[0] + box[2]) / 2 * s
    ly = cy * H - (box[1] + box[3]) / 2 * s
    ps = 2 * s
    px, py = lx - 464 * s, ly - 3422 * s + dy * ps
    pl = plate.resize((round(plate.width * ps), round(plate.height * ps)), Image.LANCZOS)
    if px > 0 or py > 0 or px + pl.width < W or py + pl.height < H:
        raise SystemExit(f"the plate does not cover the {W}x{H} card")
    out = Image.new("RGB", (W, H), (0xCA, 0xC3, 0xB9))
    out.paste(pl, (round(px), round(py)))
    ln = line.resize((round(line.width * s), round(line.height * s)), Image.LANCZOS)
    out.paste(ln, (round(lx), round(ly)), ln)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--suffix", default="", help="appended to the file names (never overwrite a file live serves)")
    ap.add_argument("--line", default=str(TM3 / "domino-line-v2.webp"))  # r546c: the line with the right Silent Punch sticker
    ap.add_argument("--plate", default=str(TM3 / "domino-plate.jpg"))
    a = ap.parse_args()
    line = Image.open(a.line).convert("RGBA")
    plate = Image.open(a.plate).convert("RGB")
    box = bounds(line)
    if line.size != (2656, 1078):
        print(f"note: the line is {line.size[0]}x{line.size[1]}, not 2656x1078; the plate offset assumes the case page's still")
    print("boxes", box)
    card = ROOT / "site" / "media" / "covers" / f"two-minutes-domino{a.suffix}.jpg"
    cover = ROOT / "site" / "onboarding" / "media" / "covers" / f"two-minutes-domino{a.suffix}.webp"
    compose(line, plate, 1200, 1200, 0.86, cy=0.47, box=box).save(card, quality=86, optimize=True, progressive=True, subsampling=0)
    compose(line, plate, 560, 380, 0.80, box=box).save(cover, quality=88, method=6)
    print("wrote", card.relative_to(ROOT), "and", cover.relative_to(ROOT))


if __name__ == "__main__":
    main()

"""The numbered tarot cards show the right number of things (Jackie, Dec 2: "Not all of the tarot cards have the correct
representation of numbered things"). Counts the suit objects on the ten cards tools/tarot_counts.py puts right, straight from
the card pictures in tarot/: the wall of swords as separate swords, standing
swords by their blades across one row, wands by their round heads.
Run from the repository root:  python tests/tarot_count_test.py     Exit code 1 if a count is wrong."""
import os, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def card(code):
    im = Image.open(os.path.join(ROOT, "tarot", code + ".png")).convert("RGBA"); bg = Image.new("RGBA", im.size, "white"); bg.alpha_composite(im)
    return np.asarray(bg.convert("RGB")).astype(int)
def yellow(c): return (c[..., 0] > 215) & (c[..., 1] > 175) & (c[..., 2] < 125)
def cream(c): return (c[..., 0] > 236) & (c[..., 1] > 220) & (c[..., 2] > 170) & (c[..., 2] < 242)
def shapes(mask, lo, hi, keep=lambda s: True):
    lab, n = nd.label(mask); return sum(1 for i, s in enumerate(nd.find_objects(lab), 1) if lo <= (lab[s] == i).sum() <= hi and keep(s))
def runs(row): return int(np.sum(np.diff(np.concatenate([[0], row.astype(int), [0]])) == 1))
def star(c): return (c[..., 0] > 225) & (c[..., 1] > 110) & (c[..., 1] < 185) & (c[..., 2] < 70)
def pentacles(c, y1): return shapes(star(c)[:y1], 150, 1200, lambda s: s[1].stop - s[1].start > 30)  # one orange star to a pentacle (pentacles that touch are still told apart)
CHECKS = [
    ("Nine of Cups", "C09", 9, lambda c: shapes(yellow(c)[:200], 400, 3000, lambda s: s[1].stop - s[1].start < 60 and s[0].stop - s[0].start > 35)),
    ("Six of Pentacles", "P06", 6, lambda c: pentacles(c, 215)),
    ("Seven of Pentacles", "P07", 7, lambda c: pentacles(c, 500)),
    ("Nine of Pentacles", "P09", 9, lambda c: pentacles(c, 500)),
    ("Ten of Pentacles", "P10", 10, lambda c: pentacles(c, 290)),
    ("Six of Swords", "S06", 6, lambda c: runs(cream(c)[310, 190:])),
    ("Eight of Swords", "S08", 8, lambda c: runs(cream(c)[430])),
    ("Nine of Swords", "S09", 9, lambda c: shapes((yellow(c) | cream(c))[:285], 1500, 9000)),
    ("Ten of Swords", "S10", 10, lambda c: runs(cream(c)[420])),
    ("Seven of Wands", "W07", 7, lambda c: 1 + runs(yellow(c)[540])),
]
fails = []
for name, code, want, count in CHECKS:
    got = count(card(code))
    if got != want: fails.append(f"{name} shows {got}, should show {want}")
for f in fails: print("FAIL", f)
print("PASS tarot_count_test" if not fails else f"{len(fails)} failed")
sys.exit(1 if fails else 0)

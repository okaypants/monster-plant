"""The left arm of the movie room's couch, cut out of the room's picture as its own layer (movieroom/couch_arm.png).
It is laid over the decoration that stands on the floor, so a piece that reaches the couch goes behind the arm.
Run from the repository's top folder: python3 tools/couch_arm.py"""
import colorsys
from PIL import Image, ImageFilter
BOX = (280, 690, 402, 941)  # where the arm is in movieroom/room.png; js/movieroom.js MV_ARM_AT has the same numbers

def gold(p):
    h, s, v = colorsys.rgb_to_hsv(*[q / 255 for q in p[:3]])
    return .085 < h < .14 and s > .75 and v > .8

def main():
    room = Image.open('movieroom/room.png').convert('RGBA')
    c = room.crop(BOX); w, h = c.size; px = c.load()
    m = Image.new('L', (w, h), 0); mp = m.load()
    for y in range(h):
        for x in range(w):
            if gold(px[x, y]): mp[x, y] = 255
    # keep only the couch itself: the gold joined to the middle of the arm
    seed = Image.new('L', (w, h), 0); seen = {(70, 60)}; todo = [(70, 60)]; sp = seed.load()
    assert mp[70, 60], 'the arm is not where it was'
    while todo:
        x, y = todo.pop(); sp[x, y] = 255
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if 0 <= q[0] < w and 0 <= q[1] < h and q not in seen and mp[q]: seen.add(q); todo.append(q)
    grown = seed.filter(ImageFilter.MaxFilter(9)); gp = grown.load()  # its dark outline, four pixels out
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0)); op = out.load()
    for y in range(h):
        for x in range(w):
            p = px[x, y]
            if sp[x, y] or (gp[x, y] and max(p[:3]) < 150): op[x, y] = p
    out.save('movieroom/couch_arm.png'); print('couch_arm.png', out.size, 'at', BOX[:2])

if __name__ == '__main__': main()

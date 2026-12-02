"""The leaves of the two plants on top of the movie room's shelf units, cut out of the room's picture as their own layers
(movieroom/leaves_l.png and leaves_r.png). They are laid over the garlands, so a garland hangs behind the leaves that trail
down in front of the shelves and not across them. Run from the repository's top folder: python3 tools/shelf_leaves.py"""
from PIL import Image, ImageFilter
BOXES = {'l': (60, 90, 390, 300), 'r': (1280, 90, 1610, 300)}   # in movieroom/room.png; js/movieroom.js MV_LEAVES has the same numbers

def green(p): return p[1] > p[0] + 22 and p[1] > p[2] + 22
def dark(p): return p[0] + p[1] + p[2] < 150

def main():
    room = Image.open('movieroom/room.png').convert('RGBA')
    for k, box in BOXES.items():
        c = room.crop(box); w, h = c.size; px = c.load()
        m = Image.new('L', (w, h), 0); mp = m.load()
        for y in range(h):
            for x in range(w):
                if green(px[x, y]): mp[x, y] = 255
        m = m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))   # stray green specks are not leaves
        near = m.filter(ImageFilter.MaxFilter(7)); mp = m.load(); nq = near.load()   # each leaf's dark outline and stem, three pixels out
        out = Image.new('RGBA', (w, h), (0, 0, 0, 0)); op = out.load(); n = 0
        for y in range(h):
            for x in range(w):
                if mp[x, y] or (nq[x, y] and dark(px[x, y])): op[x, y] = px[x, y]; n += 1
        out.save('movieroom/leaves_%s.png' % k); print('movieroom/leaves_%s.png' % k, out.size, n, 'pixels')

if __name__ == '__main__': main()

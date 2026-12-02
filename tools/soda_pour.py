"""The soda fountain while it pours (movieroom/acc_soda_pour_red.png, _blue.png and _yellow.png): a stream from the tap to the
drip tray with a small splash, and nothing else. It is laid over the room's own fountain under the tap that was chosen, so the
fountain stays the one in the room's picture and a garland hanging in front of it stays in front. (The pictures these replace
were separate, larger drawings of another fountain, laid over the whole thing.) js/movieroom.js MV_POUR says where each goes.
Run from the repository's top folder: python3 tools/soda_pour.py"""
from PIL import Image
W, H = 22, 36   # the picture's size: the tap's end is at its top middle, the drip tray at its bottom
INK = (70, 12, 10, 255)
COL = {'red': ((255, 128, 96), (255, 204, 186)), 'blue': ((70, 150, 255), (188, 222, 255)), 'yellow': ((255, 208, 48), (255, 242, 170))}

def main():
    for name, (body, light) in COL.items():
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); px = im.load(); cx = W // 2
        def dot(x, y, c):
            if 0 <= x < W and 0 <= y < H: px[x, y] = c + (255,) if len(c) == 3 else c
        for y in range(0, H - 4):   # the stream: four pixels of soda between two dark edges, a light line down its left
            dot(cx - 3, y, INK); dot(cx + 2, y, INK)
            for x in range(cx - 2, cx + 2): dot(x, y, light if x == cx - 2 else body)
        for dx, dy in ((-8, 0), (-7, -1), (-6, -1), (-5, -2), (-4, -2), (-3, -3), (2, -3), (3, -2), (4, -2), (5, -1), (6, -1), (7, 0)):   # the splash on the tray, a low mound
            for y in range(H - 4 + dy, H - 1): dot(cx + dx, y, body)
            dot(cx + dx, H - 5 + dy, INK)
        for x in range(cx - 2, cx + 2):
            for y in range(H - 8, H - 1): dot(x, y, light if x == cx - 2 else body)
        for x in range(cx - 9, cx + 9): dot(x, H - 1, INK)
        dot(cx - 9, H - 2, INK); dot(cx + 8, H - 2, INK); dot(cx - 9, H - 3, INK); dot(cx + 8, H - 3, INK)
        for dx, dy in ((-7, -9), (6, -11), (-5, -13), (8, -7)): dot(cx + dx, H + dy, body); dot(cx + dx, H + dy - 1, light)   # a few drops in the air
        im.save('movieroom/acc_soda_pour_%s.png' % name); print('movieroom/acc_soda_pour_%s.png' % name, im.size)

if __name__ == '__main__': main()

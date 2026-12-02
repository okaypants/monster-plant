"""The soda fountain while it pours (movieroom/soda_stream_red.png, _blue.png and _yellow.png): a stream from the tap to the
drip tray with a small splash, and nothing else. It is laid over the room's own fountain under the tap that was chosen, so the
fountain stays the one in the room's picture and a garland hanging in front of it stays in front. (The pictures these replace
were separate, larger drawings of another fountain, laid over the whole thing.) js/movieroom.js MV_POUR says where each goes.
Run from the repository's top folder: python3 tools/soda_pour.py"""
from PIL import Image
W, H = 48, 38   # the picture's size: the tap's end is at its top middle, the drip tray at its bottom
INK = (70, 12, 10, 255)
COL = {'red': ((255, 128, 96), (255, 214, 198)), 'blue': ((70, 150, 255), (196, 226, 255)), 'yellow': ((255, 208, 48), (255, 244, 180))}

def main():
    for name, (body, light) in COL.items():
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); px = im.load(); cx = W // 2
        def dot(x, y, c):
            if 0 <= x < W and 0 <= y < H: px[x, y] = c + (255,) if len(c) == 3 else c
        def blob(x0, y0, w, h):   # a filled piece with a dark edge and a light left side
            for y in range(y0 - 1, y0 + h + 1):
                for x in range(x0 - 1, x0 + w + 1):
                    edge = x < x0 or x >= x0 + w or y < y0 or y >= y0 + h
                    dot(x, y, INK if edge else (light if x < x0 + max(1, w // 4) else body))
        # the splash on the tray first, a wide low mound in three steps, then the stream down into it
        blob(cx - 20, H - 6, 40, 5); blob(cx - 14, H - 10, 28, 5); blob(cx - 8, H - 14, 16, 5)
        for y in range(H - 14, H - 1):   # the steps are one mound: their inner edges are painted over
            for x in range(cx - 7, cx + 7): dot(x, y, light if x < cx - 4 else body)
        for y in range(H - 10, H - 1):
            for x in range(cx - 13, cx + 13): dot(x, y, light if x < cx - 9 else body)
        blob(cx - 4, 0, 8, H - 12)   # the stream: eight pixels of soda
        for y in range(H - 13, H - 9):
            for x in range(cx - 4, cx + 4): dot(x, y, light if x < cx - 2 else body)
        for dx, dy in ((-15, -17), (13, -19), (-11, -23), (17, -14), (-19, -12), (10, -25)):   # drops in the air, each three pixels across
            blob(cx + dx, H + dy, 3, 3)
        im.save('movieroom/soda_stream_%s.png' % name); print('movieroom/soda_stream_%s.png' % name, im.size)

if __name__ == '__main__': main()

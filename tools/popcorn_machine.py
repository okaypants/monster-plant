"""The popcorn machine while it pops (movieroom/acc_machine_pop.png): the room's own machine with its glass full to the kettle.
It is made from movieroom/room.png, so it is the same machine in the same place, and it covers the glass only, so a garland
hanging in front of the machine's awning stays in front. (The picture it replaces was a separate, larger drawing of another
machine, laid over the whole thing.) Run from the repository's top folder: python3 tools/popcorn_machine.py"""
from PIL import Image, ImageFilter
BOX = (156, 208, 248, 302)   # the glass, in movieroom/room.png; js/movieroom.js MV_ON.pop has the same numbers
PILE = (0, 50, 92, 94)       # the popcorn already in it, inside BOX
LIFTS = (42, 30, 20, 10)     # the pile again, this many pixels higher each time, the highest drawn first

def corn(p): return p[0] > 190 and p[1] > 140 and p[2] < 215 and p[0] - p[2] > 25
def back(p): return 55 < p[0] < 150 and 15 < p[1] < 85 and p[2] < 45   # the brown inside of the machine

def main():
    g = Image.open('movieroom/room.png').convert('RGBA').crop(BOX); w, h = g.size; px = g.load()
    pile = g.crop(PILE); pw, ph = pile.size; pp = pile.load()
    m = Image.new('L', (pw, ph), 0); mp = m.load()
    for y in range(ph):
        for x in range(pw):
            if corn(pp[x, y]): mp[x, y] = 255
    m = m.filter(ImageFilter.MaxFilter(3)); mp = m.load()   # each kernel's dark outline with it
    free = [[back(px[x, y]) for x in range(w)] for y in range(h)]   # only the empty inside is filled: the kettle and the glints stay
    out = g.copy(); op = out.load()
    for i, lift in enumerate(LIFTS):
        shift = (7, -6, 4, -3)[i]   # each layer a little to one side, so it does not read as the same pile repeated
        for y in range(ph):
            for x in range(pw):
                if not mp[x, y]: continue
                X, Y = PILE[0] + x + shift, PILE[1] + y - lift
                if 0 <= X < w and 0 <= Y < h and free[Y][X]: op[X, Y] = pp[x, y]
    out.save('movieroom/acc_machine_pop.png'); print('movieroom/acc_machine_pop.png', out.size)

if __name__ == '__main__': main()

"""Put each film on the one channel it fits best, and aim each commercial at the channels it suits, in movieroom/channels.json.

Run from the repository root, last of the channel tools (after tools/tv_lineup.py, no_kids.py, news_build.py and
fold_music.py):  python3 tools/tv_places.py
(Jackie, Dec 2: "Review all of the channels content including commercials and carefully consider how and where they best fit",
"told by a tooth should be in how to", "a car commercial shouldn't be in the cartoon channel", "a juggling video that was
misidentified as a music video".) Every title on every channel was read against its description in the research notes. Until
now a film could run on each channel it had something to do with, so a dental film ran on Science Films and Odd Films and a
trick film from 1905 ran on Rerun TV. PLACE names the one channel for each film that was in the wrong place or in several
places; a film that is not named stays where it is. A film that fits no subject goes to Odd Films, which is the channel for
exactly that; the variety acts and circus films have a channel of their own, Variety Acts (21), which this tool makes; and HELD is for anything that should come off the air until somebody has decided about it.
Commercials: AIM sorts each one by what it sells, and each kind runs only on the channels it suits. Nothing runs "anywhere"
any more. Running this again changes nothing."""
import json, re, sys
P = 'movieroom/channels.json'
# a title ending in * matches every title that starts that way
PLACE = {
 2: ['Felix in Hollywood', 'Mutt and Jeff: On Strike', 'Koko the Kop', 'Colonel Heeza Liar, Detective', 'Koko in 1999',
     'The Haunted House and The Skeleton Symphony*', 'Out of the Inkwell: The Tantalizing Fly', 'Humorous Phases of Funny Faces',
     "The Puppet's Nightmare*", 'Le retapeur de cervelles*', 'The Penwiper*', 'The Clown and His Donkey', 'Krazy Kat: Bugologist',
     'How a Mosquito Operates', "Now You're Talking",
     # cartoons that were on Music Videos because they are set to music
     'The Skeleton Dance', 'The Jazz Fool', 'The Barn Dance', 'Fiddlesticks', 'Springtime', "Hell's Bells", 'Autumn', 'Summer',
     'Frolicking Fish', 'Midnight in a Toy Shop', 'Playful Pan', 'Monkey Melodies', 'The Barnyard Concert', 'Fiddling Around',
     'Swing You Sinners!', 'Barnacle Bill', 'Grand Uproar', 'Peg-Leg Pedro'],
 3: ['Sherlock Holmes: The Case of the Haunted Gainsborough', 'Ozzie and Harriet: Ricky the Drummer', 'Colgate Comedy Hour, Apr 26 1953',
     'Chance of a Lifetime*', 'The George Jessel Show*'],
 4: ['Design for Dreaming', 'Our Shrinking World', 'Airport, The', 'Building a Highway', 'Conquering Roads', 'Boulder Dam*',
     'Three to Get Ready*', 'City, The (Part II)', 'Far Speaking', 'City Water Supply', 'Pipeline To The Clouds', 'Information Machine, The',
     'Match Your Mood', 'Typesetting: Linotype*', 'Learning to Set Type', 'Olds Minute Movies*', 'RCA 16mm Sound Projector, The',
     'Wonderful New World of Fords*', 'Shopping Can Be Fun*', 'Something New From Something Old', 'Frigidaire Finale 1957',
     'Leave It to Roll-Oh', 'Color Harmony for Your Home', 'Streamlines', 'Soft as a Cloud', 'We Learn About The Telephone',
     'How to Listen To*', 'Industry on Parade*', 'Progress Parade*', 'Making Books', 'Mother Takes a Vacation', 'Home',
     'Mother Takes a Holiday*', 'Home Electrical Appliances', 'Symphony in F*', 'Back of the Mike', 'Evoluon',
     # newsreel stories about inventions, shows and new machines
     'From moped to motor sledge', 'Three ways to drive without petrol', 'Walking on water shoes', 'Diamond city',
     'Inside the traffic-light centre', 'The vest-pocket cycle', 'A car that climbs anything', 'Busy toy factory',
     'An autogiro lands in San Francisco', 'A shortwave radio station', 'The fully automatic calendar', 'Car show 1948',
     'The TV transmitter is nearly ready', 'The globe factory', 'Bicycle and scooter show', 'Newest caravans and tents',
     'The efficiency fair', 'Remarkable inventions', 'How coloured pencils are made', 'Car-o-tel, the hotel bus',
     'Man and computer exhibition', 'The white car', 'Energy Differently exhibition', 'Household fair 1959', 'Household fair 1965',
     'The Kasbah houses', 'The cube houses'],
 5: ['Through the Canal Bottom', 'Twin Peaks Tunnel Construction and Opening', 'Pan American Clipper', 'Street of Memory',
     'Caltrans Photolog Sample', 'Story of Jewel City, The', "World's Fair Night Aerials", 'California Is Climate',
     'Building a miniature town', 'Madurodam', 'Gods and demons of Tibet', 'Night Rodeo, Gallup, New Mexico', 'Lake Garda, Italy*'],
 6: ['Project Apollo - Manned Flight To The Moon', 'First men into space*', 'Heavenly Bodies', 'The Eclipse*', 'Feather and Hammer Drop on the Moon',
     'Space mice', 'Space monkeys Able and Baker', 'Enos the chimp goes to space', 'Testing mail rockets',
     'Testing the Mercury capsule parachute', 'Telstar sends the first TV across the ocean', 'Space research centre ESTEC',
     'Inside the ESA technology centre', 'Captain Video: A Video Ranger Message'],
 7: ['Helicopter, The', 'Down the Gasoline Trail', 'Magic in the Air (1955)', 'How a Watch Works', 'Logic By Machine*',
     'Junior Science Series: Automobiles', 'Fastax-tion', 'Behind the Lens', 'Facts About Film', 'Day Without Numbers', 'Metric America',
     'Living In A Reversed World', 'White Magic*', 'Precisely So*', 'Behind the scenes at the weather institute'],
 10: ['Ant City', "Andy's Animal Alphabet", 'Turtle, The: Care Of A Pet', 'Snapping Turtle', 'Aquarium Wonderland', 'Animal Homes',
      'Seashore Life', 'Goldfinch Family', 'The Private Life of a Cat', 'Frances and Her Rabbit', 'Mother Cat And Her Baby Skunks',
      'Adventures Of A Bunny Rabbit', "Let's Visit A Poultry Farm", 'Tippy, Our Town Dog', 'Record milk cow', 'Giant cattle drive',
      'Spring on the farm', 'The lovely warm summer', 'The Harvest (Kinemacolor)',
      'Bucking Bronco', 'Texas Longhorns', 'Feeding Doves', 'Herding Horses Across the River'],
 11: ['Told By a Tooth', 'How to Use the Dial Phone', 'What Makes a Good Party?', 'Cindy Goes to a Party', 'How to Go Places',
      'Jay Can Do It', 'Sharing Work at Home', 'Adventures In Telezonia', 'Bicycle Clown', 'How the Cowboy Makes His Lariat',
      'Kitty Cleans Up', 'Talking Car, The', 'Splicing Motion Picture Film', 'Arranging The Tea Table', 'Junior Prom',
      'Dinner Party*', "Let's Give a Tea", "Food Doesn't Fly*", 'The glass masters',
      # hand crafts that were on Culture
      'The Art of Spinning and Weaving', 'From Mud to Mug*', 'Pottery making', 'Decorating pottery', 'How Glass Is Made',
      'Cut It Out*', 'Glass making', 'Glass: its discovery*'],
 16: ['La Fée Printemps', 'Les papillons japonais', "L'abeille et la rose", 'Magic Roses*', "L'iris fantastique", 'Le papillon fantastique',
      'Under the Seas*', 'Long Distance Wireless Photography', 'The Inventor Crazybrains*', 'Just Imagine', 'Sculpteur moderne',
      'The Hilarious Posters*', 'Ah! La Barbe', 'Le Sculpteur Express', "L'aspirateur", 'A Panicky Picnic*', 'Le Spectre Rouge*',
      'Satan in Prison', 'Cauchemar et doux rêves', "L'oeuf du sorcier*", 'El hotel eléctrico', 'La leçon de musique', "L'homme mouche",
      'Un homme de têtes*', "L'impressionniste fin de siècle", 'La table magique', 'Plongeur fantastique', 'The Cook in Trouble*',
      'Haunted Kitchen*', 'Les Oeufs de Pâques', 'Le rêve des marmitons', 'Magic Bricks', 'The Wonderful Living Fan',
      'Le théâtre électrique de Bob', 'En avant la musique', 'A New Note in Music*', 'Art meets technology', 'Road',
      'A Mesmerian Experiment*', "L'insaisissable Pickpocket", 'Le Miroir Magique', 'The Black Imp*', 'The Haunted Castle*',
      'Évocation spirite', "L'antre de la sorcière", 'Une nuit épouvantable*', 'The Diabolical Church Window', 'Le château hanté',
      'Le courant électrique', "L'alchimiste Parafaragaramus", 'La chaise à porteurs enchantée', 'A Funny Shave', "Fred Ott's Sneeze"],
 17: ["Painting behind Rembrandt's back", 'Modern glass 1940', 'Art academy outdoors', 'Modern sculpture on the hill',
      'Student orchestra arrives in Bergen', 'Belgian Gilles dance', 'Marga Graf sings', 'Paul Whiteman and his orchestra',
      'Duke Ellington in the Netherlands', 'Zehn Minuten Mozart', 'Tap dance with the backslide', 'Begin the Beguine', 'A Jazz Etude',
      'Dance of the Hands', 'Dance of tribute', 'Chorus Girl Dance (Glorifying the American Girl)',
      'Die Lorelei (tableau vivant)', 'Satchmo Swings in Congo', 'Cello piece by Bartók', 'Concert de prânz', 'Santur improvisation at UCLA'],
 18: ['Romance of a Lemon', 'Butcher, The Baker and The Ice Cream Maker, The', 'Beef Rings the Bell*', 'Preparation of Foods*',
      'Cooking: Kitchen Safety', 'Cooking: Terms and What They Mean', 'A Brighter Day in Your Kitchen', "Let's Make a Sandwich",
      'Carving Magic', 'The Art of Cake Decorating*', 'How to Buy Meat*', "What's Cooking in Space", 'Eat for Health', 'Good Eating Habits',
      'Milk for You and Me', 'For Health and Happiness', 'Cherry picking 1930', 'Cranberries on Terschelling', "Uncle Jim's Dairy Farm",
      'Croquettes on the assembly line', 'Petaluma Chicken Promotional Film'],
 19: ['All-American Soap Box Derby*', 'Sky Billboards', 'Modes of the Moment', 'Original Films Of Frank B Gilbreth*', 'Fitting Faces',
      'Norman Goddard and His Glider', 'Kay Stinson, Aviator', 'California State Fair Highlights',
      'Round and Round (Widgets)', 'La légende du fantôme', 'The Little Train Robbery', "Fatty's Magic Pants",
      "The Burglar's Slide for Life", 'Cowboy Shoots at Audience*', 'The Mullinaires'],
 # Variety Acts, a channel of its own (Jackie, Dec 2: "Yes, make it"): acts that are not songs, not ballet and not a story
 21: ['The Good Skates', 'A Handful of Clubs', 'Canine Capers', 'Three Winter Sisters*', "You'll Have to Marry Me", 'The Eccentric Entertainer',
      'Sol Violinsky, the Eccentric Entertainer', 'Lambchops', "Jack's Joke (Kinetophone)", 'Will Rogers Says: Lasso Demonstration',
      'Vitaphone variety act, 1926', 'Stunt Compilation', 'Dixie Cup Magician',
      'Here Comes the Circus', "Let's Go to the Circus", 'Circus Day: a clown remembers', 'Circus Day in Our Town', 'Bird Circus', 'Having a Circus',
      'Super Circus*', 'The Magic Clown*'],
 20: ['High diving, partly in reverse', "Palisades Park: Zippy's wedding", "Students' vegetable fight", 'Summer sale',
      'The road patrol in action', '25 years of driving tests', 'Danny Kaye arrives', 'A successful April Fool', 'Frog jumping contest',
      "New Year's dip", 'Water tandem to Texel', 'Amsterdam gets a traffic lesson', 'Lost on the planes', 'Out with the policewomen',
      "Policewomen's first day", 'Left-behind bikes and mopeds', 'Horse sleigh races', 'Horse market', 'Horse show', 'Trotting races',
      'Ring riding in Middelburg', 'Jumping Amsterdam', 'Ice kaleidoscope', 'Schoolboy on a unicycle', "St Martin's lanterns",
      'Carnival parade 1931', 'Getting ready for carnival', 'Reno Rodeo', 'International Frog Jump at Angels Camp',
      'Walt Disney in the Netherlands', 'Children design wallpaper', "Children's Book Week 1974", 'Fair on the ice', 'Youth aviation day',
      'Sandcastle contest', 'Holiday fun for children', 'Swimming lessons for babies', 'The cinema comes back to the fair',
      'Guide Dogs for the Blind', 'Synchronised swimming', 'Farmer Plays Tune with Hands', 'Ancient Mexican Dances for President'],
}
# off the air until somebody has decided: a kitchen-staff training film that is no fun to sit through
HELD = ['Chinese Food Safety*']
NEW = [(21, 'Variety Acts', 'Jugglers, skaters, clowns, magic, vaudeville turns and the circus', 19)]  # number, name, line, and the channel it comes after
ABOUT = {11: 'Sewing, gardening, crafts, manners and how to do things',
         20: 'Old newsreels: the lighter stories of the 1920s to the 1970s'}
# COMMERCIALS. The first kind whose words are in an ad's title is its kind; each kind runs on the channels after it.
AIM = [
 ('toys and cereal', r"Cap'n Crunch|King Vitaman|Waffle Whiffer|Twinkles|Sugar Crisp|Frosted Flakes|Corn Flakes|Franken Berry|Kellogg|Quisp|Flintstones|Mr\. Bubble|Great Garloo|Funny Bone|Breakfast Pals|Big Dip|Golden Grahams|Jell-O with Alvin|Cheerios", [2]),
 ('dolls', r'Barbie|Rock Flowers', [2]),
 ('space toys', r'Major Matt Mason|Video Ranger|Astro Miss|Men in Space|Ideal Countdown', [2, 6]),
 ('cowboy toys', r'Roy Rogers', [3, 21]),
 ('bright and animated', r'7-Up|Bold Detergent|Fotomat|007', [15, 16]),
 ('computers', r'UNIVAC|Sharp', [4, 6, 7]),
 ('television and telephone', r'Du Mont|Hillsborough|Bell Telephone|RCA Victor', [3, 4, 7, 17]),
 ('cameras', r'Kodak|Polaroid', [5, 7, 10, 11]),
 ('pet food', r'Ken-L|Purina|Gravy Train', [3, 10]),
 ('outdoors', r'Ducks Unlimited|Boy Scouts|AMC Jeep|Utah butte', [5, 10]),
 ('travel', r'National Airlines|United Airlines', [5]),
 ('jeans', r"Jordache|Mustang Jeans|Lois Jeans|Levi's", [15, 16]),
 ('old cinema ads', r'screen ad|Screen Ad|The Trip \(1940', [15, 19, 21]),
 ('cars', r'DeSoto|Chevrolet|Edsel|Oldsmobile|Mustang|Pontiac|Autolite|Simoniz|Texaco|Esso|US Steel', [3, 4, 5]),
 ('soft drinks', r'Coca-Cola|Coke|Pepsi|7-Up|Shasta', [3, 15, 18, 21]),
 ('food', r"Campbell|Skippy|Del Monte|Folgers|Margarine|Preserves|Salad Dressing|Pillsbury|Kentucky Fried|Sanka|Bread|Buns|Triscuit|Beech-Nut|Nescafe|Jell-O|Mars |Grape-Nuts|Gold Medal|Duncan Hines|Metrecal|Sweeta|Carnation|Nonesuch", [3, 18]),
 ('the kitchen', r'Tupperware|Baggies|GE Blender|General Electric|Vita Craft|Time Savers|Bounty|Joy dish', [11, 18]),
 ('the house', r'Cheer|409|Klear|Pledge|Bold|Ivory Snow|Allen Carpets|Oil Heat|Singer', [3, 4, 11]),
 ('soap and grooming', r"Clairol|Camay|Crest|Secret|Dove|Pond's|Finesse|Dorothy Gray|Cue Tooth|Arrid|Abolene|Listerine|Dentu|Remington|Norelco|Ozon|Soft & Dri|Mentholatum|Genteel|Johnson's|Ivory Soap|Lady Sunbeam|007|Care\*Free|Bufferin", [3, 17]),
 ('shops and good causes', r'Easter Seals|AARP|Savings Bonds|American Express|Kinney|Florsheim', [3]),
]
def key(i): return i.get('src') or i['id'] + '/' + i.get('f', '')
def hit(pat, t): return t.startswith(pat[:-1]) if pat.endswith('*') else t == pat
def main():
    j = json.load(open(P, encoding='utf-8')); by = {c['n']: c for c in j['channels']}
    for n, name, about, after in NEW:
        if n not in by:
            c = {'n': n, 'name': name, 'about': about, 'list': []}; j['channels'].insert([x['n'] for x in j['channels']].index(after) + 1, c); by[n] = c
    lost = []
    for dest, pats in list(PLACE.items()) + [(None, HELD)]:
        for pat in pats:
            found = {}  # a pattern with * can name several films (Part I and Part II): each is kept, once
            for c in j['channels']:
                keep = []
                for i in c['list']:
                    if hit(pat, i['t']): found.setdefault(key(i), i)
                    else: keep.append(i)
                c['list'] = keep
            if not found: lost.append(pat); continue
            if dest is not None: by[dest]['list'].extend(found.values())
    for c in j['channels']:  # the same film twice on one channel
        seen = set(); c['list'] = [i for i in c['list'] if not ((i.get('src') or i['id'] + '/' + i.get('f', '')) in seen or seen.add(i.get('src') or i['id'] + '/' + i.get('f', '')))]
    for n, a in ABOUT.items(): by[n]['about'] = a
    pool = {}
    for c in j['channels']:
        for e in (c.get('ads') or []) + (c['list'] if c['n'] == 0 else []): pool.setdefault(e['t'], e)
    aimed = {c['n']: [] for c in j['channels']}; stray = []
    for t, e in pool.items():
        for kind, rx, chans in AIM:
            if re.search(rx, t):
                for n in chans: aimed[n].append(e)
                break
        else: stray.append(t)
    for c in j['channels']:
        if c.get('ads') is not None or aimed[c['n']]:
            if c['n'] in (0, 13, 20): continue
            c['ads'] = aimed[c['n']]
    json.dump(j, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for c in j['channels']: print(f"{c['n']:>2} {c['name']:<17} {len(c['list']):>4} films {len(c.get('ads') or []):>4} ads")
    if lost: print('not found (already moved, or gone from the lineup):', lost)
    if stray: print('commercials of no kind, shown nowhere:', stray)
    many = {}
    for c in j['channels']:
        for i in c['list']: many.setdefault(i.get('src') or i['id'] + '/' + i.get('f', ''), []).append((c['n'], i['t']))
    for k, v in many.items():
        if len(v) > 1: print('  still on more than one channel:', v)
if __name__ == '__main__': main()

# Achievements, earned by playing

Playtest of every achievement the build offers (`src/feats.js`, and the
feats defined in `src/washline.js` and `src/streetworks/bench.js`), on the
review build. "By play" means the game's own controls: the probe puts the
visitor near the thing (`claude.walk`), then only key presses (F, Q, E, W,
A, D, S) and the game's own movement and clock run (`claude.run`: the frame
loop without drawing, sixty steps a second of game time).

There are 71 achievements defined in code and 56 easter eggs reported
with `worked.listen('egg', …)`. The eggs are not in the menu until found
(each one is defined when it is reported), so the menu's count is of the
71 (fewer while a feat's system has not been offered: see below).

## Hart's four

1. **Under a bolted door** (`under-door`, `bolted`). Third floor of 44,
   the flat door at the head of the stairs: "Try door", then F says
   "Locked, maybe there’s another way in…". Q twice to 7 cm, walk at the
   gap under the door: 1.7 s of walking and both are earned, with the toast
   "Another way in / Went in under a door that was bolted." The heading
   then reads "44 Hudson, 3rd floor, Clara and Theo". 8 of the 29 flat
   doors are bolted.
2. **A nook** (`lamp-post`). At 7 cm by the mast of the street lamp on the
   sidewalk outside 48: "Climb ladder", F, and the visitor is carried up to
   the lamp head (feet 4.1 m) and it is earned there. The climb did not
   report itself finished within the probe's 40 s watch, so its length is
   not timed. Other nooks
   earned the same way: the tank ladders (44, 47, 51), the signal shelf,
   the Slate, the far sill of the washing line.
3. **The toy train** (`train`, `train-circuit`). In Tiny Town Toys (45) at
   7 cm or 8 mm, stand on the floor halt in the west window while the train
   waits there: "Climb into the wagon" (or "Step onto the flat car"), F.
   It goes round on its own; the circuit is earned after 138 s of riding
   at 7 cm. "Get off the train" when it stops. A small visitor standing on
   the line in front of a moving train is also picked up.
4. **The tightrope** (`petit`, "Petit, 1974"; `far-sill`, `line-fall`).
   Getting on: from the roof of 44, F "Shrink and climb onto the parapet"
   (it shrinks you to 7 cm itself), F "Down the fire escape" (earns
   `fire-escape`), walk the deck to the wheel, F "Climb the railing". You
   are on the line facing across Hudson Street. Crossing at 7 cm: 80 s of
   game time, 51 s of it walking and 29 s standing still while gusts blew
   (gusts lean on the walker; walking on through a strong one throws you
   about one time in two). Walking straight on with W held, two tries fell
   off, at 4.7 m and 11.3 m from the start, after 22 s and 41 s.
   At the far end F "Down onto the sill" (`far-sill`). You can fall: off
   the line in a gust, or step off the sill on purpose; the fall from the
   fourth floor takes 3.3 s at 7 cm and ends "You land on the sidewalk,
   unhurt." (`line-fall`). The name is right: Philippe Petit, 1974.

## Fixes made

All in `src/feats.js` (commit 569e0b3), each found by failing to earn the
feat in play and then reading why:

- `yard`, `yards`: the heading behind a building reads "Behind 47 Hudson";
  the pattern wanted a different form, so no yard ever counted.
- `vault-light`: waited for a heading ("45 Hudson, bakery vault") the game
  never shows; it now fires in the vault itself, under the missing prism.
- `hatch`: the hatch from the cross post lands in "Under Hudson Street",
  which the arrival check left out.
- `lift`, `lift-up`, `lifts`: every car arrival anywhere counted (empty cars,
  the toy lift in the yard of 48, spilled letters); now only a car in the
  building the visitor is standing in.
- `ants`: nothing in the game reported an ant, so it could not be earned;
  following a pavement nest to its crumb at 8 mm now earns it.
- `lights-out`: any dark household counted, without the visitor doing
  anything; now only rows whose lamp the visitor worked.
- Feats that wait for their system to be offered (lift, train, yard door,
  night, dawn, scope, ants) are now listed from the start.

## The menu page (800x450)

- The count reads "2 of 71 this visit. Nothing is kept when the page is
  closed." Earned rows show name and line; unearned rows show name and
  hint. Eggs are not listed until found; the egg heading then carries a
  count ("Found by chance · 25").
- The list scrolls inside its own box with the Back button below it; no
  row runs off the right edge (page1.png in `tools/claude/shots/tmp/feats/`).
- The toast ("Cat height / Stood 34 cm tall.") sits at the top right and
  does not cover the centre dot (toast1.png). It leaves on real time
  (4.6 s, gone at 5.4 s), not game time, so the probe's fast runs keep it
  up; queued toasts follow one by one.
- With a few earned (page3.png, page4.png): earned rows in yellow, secret
  feats (hint '?') show as "?" until earned, no row wider than the box.
  Toasts queued behind each other: the first goes ("gone") 4.6 s after it
  appears, the next shows, and so on.
- New round: the list keeps what was earned this visit (by design, "this
  visit"). Reload: 0 of 71. localStorage and sessionStorage stay empty
  throughout.

## What a first-time visitor earns in ten minutes

Without trying: **Cat height** (the first Q), **The short lease** (the
second Q, which every small-world hint asks for), and **After dark**: every
visit starts at 5:05 pm and the night comes at 6:23, about 9 min 45 s of
street time (`src/time.js` runs that hour eight times fast), so a visitor
who stays ten minutes at full size gets it; a small visitor's clock runs
slower. Next most likely: **Roof access** (stairs past the fourth floor)
and the pigeons egg (they fly up at a full-size visitor).

## Good ones nobody will find

Draft 2 (under the ash door, 8 mm), the signal shelf ("Signal 12"),
Down to the local (the hatch in the cross post), the lamp-post ladder at
7 cm, the whole washing-line walk (Petit, 1974 and Terminal velocity),
the three readings (inscription, the cent, the damaskeen), and Eight
stops in the Pneumatic.

## The list

### Ways in

| id | name | line | hint | result |
|---|---|---|---|---|
| `under-door` | Under the door | Went into a flat under its shut door. | Some flats are behind a shut door. | earned (7 cm, W under the bolted door of 44, 3rd floor; 1.7 s) |
| `bolted` | Another way in | Went in under a door that was bolted. | Some doors on the landings are bolted. | earned (same crawl, after the door said it was locked) |
| `letter-box` | By the slot | Went down a shop’s letter box into the Pneumatic. | Every shop has a slot in the floor near the back. | earned (rode the Pneumatic carrier at 8 mm) |
| `grate` | Through the bars | Climbed down a street grate to the closed station. | Three grates at the curb are numbered. | earned ("Down through the grate" at 7 cm, 6.8 s) |
| `hatch` | Down to the local | Took the inspection hatch from the post to the station. | The cross post has a hatch in its floor. | FIXED and earned: the hatch lands in 'Under Hudson Street', which arrival left out ("Down to the local" at 8 mm, 6.5 s) |
| `vault-light` | Through the glass | Climbed down through the missing vault light. | One prism in the violet pavement glass is gone. | FIXED and earned: the place name it waited for never exists; now fires under the glass in Under 45 Hudson |
| `ash-pit` | Draft 2 | Went under the ash door into the cinder slot. | The bakery oven has an ash door with a gap under it. | earned at 8 mm: through the slider in the ash door, walking west from the vault floor (the first slot tried) |

### Sizes

| id | name | line | hint | result |
|---|---|---|---|---|
| `size-cat` | Cat height | Stood 34 cm tall. | Press Q. | earned (Q) |
| `size-lease` | The short lease | Stood 7 cm tall. | Smaller again. | earned (Q Q) |
| `size-commons` | The commons | Stood 8 mm tall. | As small as it goes. | earned (Q Q Q) |
| `four-sizes` | Four sizes, one room | Stood at all four sizes without leaving a room. | Try every size in one place. | earned |
| `head-room` | Head room | Stood full height on the closed platform. | One place under the street has room to grow. | earned (E to full size in the station) |

### Places

| id | name | line | hint | result |
|---|---|---|---|---|
| `roof` | Roof access | Went out onto a roof. | The stairs go on past the fourth floor. | earned |
| `roofs-west` | West side, from above | Walked all four roofs on the west side. | The roofs on each side join. | earned: from the roof of 44, walk the boards through the gaps in the party walls, about 6.6 m back from the front (no climbing) |
| `roofs-east` | East side, from above | Walked all four roofs on the east side. | The roofs on each side join. | earned (the same at 45 to 51) |
| `tank` | Tank ladder | Climbed a roof water tank. | Three roofs have tanks with ladders. | earned ("Climb ladder" at 44) |
| `tanks` | All three tanks | Climbed the water tanks at 44, 47 and 51. | Three roofs have tanks with ladders. | earned (44, 47, 51) |
| `yard` | Out the back | Stood in a back yard. | Each building has a yard behind the stairs. | FIXED and earned: places are named 'Behind NN Hudson', the regex wanted another form |
| `yards` | Eight yards | Stood in all eight back yards. | Each building has a yard behind the stairs. | FIXED and earned (all eight back yards) |
| `homes` | Twenty-four households | Stood in every home on the block. | One home on each upper floor, some behind shut doors. | not tried (24 homes, several behind bolted doors) |
| `station` | Closed 1962 | Stood on the closed platform at Hudson – Perry. | The local still runs under the street. | earned (down the grate at 7 cm) |
| `slate` | Lost property | Climbed the Slate. | Someone keeps what falls through the grates. | earned ("Climb the slate") |
| `shelf` | Signal 12 | Followed the cable down to the signal shelf. | One scupper on the platform is signed. | earned ("Follow the cable") |
| `stops` | Eight stops | Stood in every stop of the Pneumatic. | The post has four stops on each side. | not earned yet: the probe entered the post by the hatch, not the shop slots; slot entry needs 8 mm |
| `cross-post` | Cross post | Went under Hudson Street in the post. | The post lines meet between the middle shops. | earned (8 mm, "Up to the Pneumatic") |
| `dig` | Header bond | Stood at the bottom of the dig in the yard of 44. | A paving stone is up in one of the yards. | not tried |
| `lamp-post` | Inside the post | Climbed up inside the hollow lamp post to its lantern. | One lamp post on Hudson Street is hollow. | earned (7 cm, "Climb ladder" up the mast, feet 4.1 m) |
| `oven` | Cold oven | Walked up the peel into the bakery oven. | The peel’s handle reaches the first flour bin. | not earned: no route found to the peel at 8 mm (path search gave up) |
| `fire-escape` | Fire escape | Climbed down the fire escape at 44 from its roof. | One fire escape can be reached from its roof. | earned ("Down the fire escape" from the parapet of 44, 4.8 s) |
| `petit` | Petit, 1974 | Walked the washing line across Hudson Street, end to end. | Something is strung across the street. | earned (80 s game time at 7 cm, waiting out gusts) |
| `far-sill` | The far sill | Stood on Mrs Park’s window sill, across the street from the fire escape. | ? | earned ("Down onto the sill" at the far wheel) |
| `line-fall` | Terminal velocity | Fell from the line to the street and walked away. | ? | earned (stepped off the sill, 3.3 s fall, "You land on the sidewalk, unhurt.") |
| `litter-top` | On the rubbish | Climbed the wire litter basket on Hudson at 7 cm and stood on what was thrown away. | ? | not earned: no climb offered at the basket at 7 cm |

### Things worked

| id | name | line | hint | result |
|---|---|---|---|---|
| `lights-out` | Lights out | Switched off every lamp in a home. | Every lamp is its own switch. | FIXED and earned on the fixed build: switched off the 23 lamps of one flat |
| `doors` | Twelve doors | Opened twelve different doors. | Doors open. | earned (6 doors) |
| `drawers` | Rummaging | Opened twenty drawers and cupboards. | There is something in every drawer. | earned (26 tried) |
| `fridge` | Cold shelf | Opened a refrigerator. | The kitchens upstairs are in use. | earned |
| `tap` | Running water | Turned on a tap. | The kitchens upstairs are in use. | earned |
| `radio` | On the air | Switched on a radio in a home. | Somebody upstairs has a radio. | earned |
| `peephole` | Fisheye | Looked through a door viewer. | The flat doors have viewers. | earned ("Put an eye to the keyhole") |
| `peephole-back` | Wrong way round | Looked into a home through its door viewer, from the hall. | A door viewer works from both sides. | earned (from the hall side) |
| `ring-twice` | Ring twice | Rang twice at the counter of Brass & Bell. | There is a bell on the counter at Brass & Bell. | earned ("Ring bell" twice within a second at Brass & Bell) |
| `piano` | All 88 | Played every key of the piano at the Night Owl. | The Night Owl has a piano. | earned: all 88 keys, from one stool-side spot, aiming each key until the dot named it |
| `payphone` | Somebody answered | Got an answer from the payphone. | The payphone answers numbers that are posted on the block. | earned (dialled 0147) |
| `payphone-all` | Four numbers | Got all four answers from the payphone. | The payphone answers numbers that are posted on the block. | earned (five numbers, cleared with * between) |
| `meter` | Waiting time | Read the meter in Sal’s cab. | Sal’s cab is at the curb. | earned ("Check meter", receipt) |
| `intercom` | Three bells | Rang every bell at one street door. | Each building has an intercom. | earned (buzzed 2F, 3F, 4F at 44) |
| `bike-bell` | Bell | Rang the bell on a bicycle. | A bicycle is leaning outside the market. | earned |
| `lift` | Freight | Rode a freight lift. | Somebody has put a lift in the back. | FIXED: any car arriving anywhere counted (toy lift, spilled letters, empty cars); now only a car in the building you stand in. Earned before the fix by riding; the ride re-check after it was cut off (browser lost) |
| `lift-up` | Ground to fourth | Rode a lift from the ground floor to the top. | Somebody has put a lift in the back. | FIXED (as lift); same caveat |
| `lifts` | Eight lifts | Rode the lift in every building. | Somebody has put a lift in the back. | not earned (needs all eight buildings; the eight-lift ride run was cut off) |
| `train` | Passenger | Rode the toy train. | There is a train small enough to ride. | earned (7 cm, "Climb into the wagon" at the floor halt in Tiny Town) |
| `train-circuit` | Full circuit | Rode the toy train all the way round. | There is a train small enough to ride. | earned (138 s of riding at 7 cm) |
| `yard-door` | Back door | Opened a yard door. | The yard doors are kept latched. | earned (hall door to a back yard) |
| `night` | After dark | Was on the block when night came. | Stay long enough. | earned (from 18:18, 38 s of play) |
| `dawn` | First light | Was on the block when the sun came up. | Stay the night. | earned (from 7:12, sunrise crossed after about 84 s) |
| `ants` | The line of ants | Followed the ants to where they were going. | Ants are busy somewhere. | FIXED: nothing ever reported 'ant'; now fires when you follow a pavement nest to its crumb at 8 mm. Not yet earned in play |
| `scope` | Keyhole | Looked through a keyhole. | Some doors still have a keyhole. | earned (keyhole) |
| `scopes` | Three ways of looking | Looked through three different kinds of glass or hole. | There is more than one way to look through something. | earned (keyhole, gazing ball, telescope) |

### Reading

| id | name | line | hint | result |
|---|---|---|---|---|
| `inscription` | Inside the case | Read the inscription inside the case of the watch at 44. | Some things can only be read at 8 mm. | earned |
| `cent` | Wheat cent | Read the date on a cent on the floor of Village Coffee. | Some things can only be read at 8 mm. | earned |
| `damaskeen` | Damaskeening | Read the engraving on a movement on the bench at Brass & Bell. | Some things can only be read at 8 mm. | earned |
| `foundry` | Face down | Read the foundry’s stamp under a clawfoot bath. | Look under the baths. | earned |

### Finding Sal

| id | name | line | hint | result |
|---|---|---|---|---|
| `found-0` | Easy | Found Sal at full size. | Find Sal on Easy. | not earned by the probe: the dot never landed on Sal on Easy/Medium from the spots tried (a person finds her; see note) |
| `found-1` | Medium | Found Sal at 32 cm. | Find Sal on Medium. | not earned by the probe (as found-0) |
| `found-2` | Hard | Found Sal at 6 cm. | Find Sal on Hard. | earned (Hard, at 8 mm) |
| `quick` | Under two minutes | Found Sal in less than two minutes. | Be quick about it. | earned |
| `unprompted` | Without asking | Found Sal on Hard without a hint. | Leave the neighbors out of it. | earned |
| `regular` | Five times | Found Sal five times in one visit. | Keep looking. | not earned (needs five finds) |
| `haunts` | His haunts | Stood in three of Sal’s hardest hiding places, at his size. | Sal keeps a few very small places. Go and stand in them. | earned (three hard hiding places) |
| `smaller` | Smaller than Sal | Tagged Sal at 8 mm. | ? | earned |

### Found by chance (listed only once found)

| id | name | line | reported from | result |
|---|---|---|---|---|
| `egg:ken-stick` | Set by hand | You read Evelyn Glass’s name backward in the type in Ken’s composing stick. | `src/art/hanging.js` | found |
| `egg:fern-corner` | Also seen this way | You found the little picture in the corner of Fern’s plantain plate. | `src/art/hanging.js` | found |
| `egg:otis-flake` | Painted over | You found an older signature under a flake of paint in the seascape at 47. | `src/art/hanging.js` | found |
| `egg:dee-pop` | Before the numbers start | You read the frame number on the edge of the film in Dee’s print of her father. | `src/art/hanging.js` | found |
| `egg:bb-lantos` | Kept as he left it | Opened the drawer at Brass & Bell that nobody has emptied since Dr. Lantos. | `src/brass/answers.js` | not tried yet |
| `egg:bb-safe` | Under the counter | Found the spare key inside the regulator and opened the floor safe at Brass & Bell. | `src/brass/answers.js` | not tried yet |
| `egg:bb-music` | Waltz | Opened the music box on the sideboard at Brass & Bell and let it play. | `src/brass/answers.js` | not tried yet |
| `egg:coffee-gauge` | Four pounds | You tapped the glass of the boiler gauge under the bench at Village Coffee. | `src/coffee/lease.js` | not tried yet |
| `egg:coffee-flag` | The flag | You started black’s clock on the chess table at Village Coffee and the flag fell four seconds later. | `src/coffee/room.js` | not tried yet |
| `egg:brass-boat` | Downstream | Pushed the little boat up the gutter outside 46 and watched the water bring it back to the grate. | `src/eggs/boat.js` | found |
| `egg:car-rail` | The car line | Stood on the old car rail in the pothole outside 49. | `src/eggs/car-rail.js` | found |
| `egg:chimney-pebble` | Four floors down | Dropped a pebble down the chimney of 48 and heard it reach the grate. | `src/eggs/chimney.js` | found |
| `egg:platform-clap` | Both tunnels | Clapped once on the chalk cross on the closed platform and heard it come back from the tunnels. | `src/eggs/clap.js` | not tried yet |
| `egg:coal-hole` | Cornell, 1888 | Stepped on the coal-hole cover outside 44 and felt it rock in its frame. | `src/eggs/coal-hole.js` | not tried yet |
| `egg:express` | The express | Stood on a vent cover in Hudson Street as the express went through underneath and felt it shake. | `src/eggs/express.js` | not tried yet |
| `egg:gazing-ball` | The yard in a ball | Looked into the gazing ball in the yard of 48 and saw the whole yard bent round it. | `src/eggs/gazing-ball.js` | found |
| `egg:potsy` | Potsy | Walked the chalk potsy court outside 44 square by square and heard it climb the scale. | `src/eggs/potsy.js` | not tried yet |
| `egg:dry-riser` | Fourteen metres of iron | Knocked on the standpipe at 47 and heard the knock come back down from the roof. | `src/eggs/riser.js` | found |
| `egg:boot-scraper` | Mud | Scraped both shoes on the iron scraper by the street door of 50. | `src/eggs/scraper.js` | found |
| `egg:bell-backwards` | The other way | Walked backwards into Tiny Town Toys and heard the bell over the door ring the other way. | `src/eggs/shopbell.js` | not tried yet |
| `egg:owl-soundcheck` | Sound check | Answered the payphone on Hudson Street as it rang and heard the June Lee Trio’s sound check at the Night Owl. | `src/eggs/soundcheck.js` | not tried yet |
| `egg:spoons` | Five spoons and a fork | Set the spoons ringing on the bracket behind 45. | `src/eggs/spoons.js` | found |
| `egg:springtail` | Furcula | Came close enough to a springtail on the bluestone to make it jump. | `src/eggs/springtail.js` | found |
| `egg:wrong-end` | The wrong end | Looked into the wrong end of the telescope on the roof of 50. | `src/eggs/telescope.js` | found |
| `egg:riordan-triangle` | Never dedicated | Stood on the tiled triangle at the corner of 50 that was never given to the city. | `src/eggs/triangle.js` | not tried yet |
| `egg:weathervane` | Back to the west | Spun the weathervane on 45 and watched it come round to the west wind again. | `src/eggs/weathervane.js` | found |
| `egg:mat-key` | Under the mat | Lifted a doormat on a landing and found the key the household leaves there. | `src/halls/landing-things.js` | not tried yet |
| `egg:lenox-card` | Typed to the price | Finished typing the catalogue card Gita had left in the typewriter. | `src/lenox/hands.js` | not tried yet |
| `egg:lenox-globe` | Round and round | Spun the globe in the poetry corner seven times. | `src/lenox/hands.js` | not tried yet |
| `egg:lenox-press` | Behind the small press | Pulled a red book in the small-press case and the bay swung open on the press behind it. | `src/lenox/press.js` | not tried yet |
| `egg:lenox-lending` | The lending shelf | Found the lending shelf kept behind the bottom row of the fiction case. | `src/lenox/small.js` | not tried yet |
| `egg:lenox-worm` | The bookworm | Walked into an 1890 directory through the gallery a beetle larva ate, and found the larva. | `src/lenox/small.js` | not tried yet |
| `egg:luca-seat` | Under the seat | You lifted a booth seat at Luca’s and found what customers had left behind. | `src/luca/room.js` | found |
| `egg:luca-frame` | The frame turned to the wall | You turned round the photograph that hangs face to the wall at Luca’s. | `src/luca/room.js` | found |
| `egg:luca-bellows` | The lampmen’s fire | You worked the glove-finger bellows at the short lease’s brazier under Luca’s oven. | `src/luca/small.js` | not tried yet |
| `egg:biscuits-hoard` | Behind the freezer | Found where the shop cat keeps her things, behind the freezer at Hudson Market. | `src/market/cold.js` | not tried yet |
| `egg:twice-for-benny` | Ring twice for Benny | Took number 43 at the deli counter, rang twice, and was served. | `src/market/deli.js` | not tried yet |
| `egg:city-311` | Your call is important | Rang 311 from the film company’s payphone and was put on hold by the city. | `src/payphone.js` | found |
| `egg:pigeons-up` | Put up | Walked into the pigeons on Hudson Street and watched them settle somewhere else. | `src/pigeons.js` | found |
| `egg:sideb-lease` | Thursdays after seven | Stood by the washing drying on the warm amplifier at Side B and read the short lease’s notice. | `src/sideb/amp.js` | not tried yet |
| `egg:sideb-45` | Forty-five | Played the Park Row Trio a third too fast at the listening desk at Side B. | `src/sideb/deck.js` | not tried yet |
| `egg:sideb-fish` | Eight speaking parts | Reached behind the paper fish tank under the listening desk at Side B and worked the mouths. | `src/sideb/fish.js` | found |
| `egg:clock-winder` | Winding day | Opened the foot of the sidewalk clock and found the crank and the card of the Mondays it was wound. | `src/streetworks/clockdoor.js` | found |
| `egg:hydrant-cap` | Standing water | Took the cap off the hydrant outside 46 and let the barrel run out into the gutter. | `src/streetworks/hydrant.js` | not tried yet |
| `egg:pay-slip` | No payment taken | Pressed OK on the pay station by Lenox Books with no plate entered and got a slip for it. | `src/streetworks/meter.js` | not tried yet |
| `egg:spilled-post` | Return to sender | Picked the carrier’s spill up off the flags and posted all five letters at Hudson & Charles. | `src/streetworks/post.js` | not tried yet |
| `egg:honor-tray` | On the honor system | Took a paper from the empty newsstand on Hudson and left the price on the tray. | `src/streetworks/stand.js` | not tried yet |
| `egg:flyer-tab` | Have you seen him? | Tore a tab with a phone number off the missing-man flyer on the lamp post outside Village Coffee. | `src/streetworks/tabs.js` | not tried yet |
| `egg:toy-robot-heart` | The robot’s heart | Opened the wooden robot at Tiny Town and found its clockwork heart beating. | `src/toys/robot.js` | found |
| `egg:toy-kaleidoscope` | Through the kaleidoscope | Looked into a kaleidoscope in the window at Tiny Town and turned it. | `src/toys/window.js` | found |
| `egg:gnome-45` | Followed | You crossed the yard behind 45 and the old gnome in the corner watched you all the way. | `src/yards/yard-45.js` | found |
| `egg:gio-47` | Double six | You turned over the hand left on the staff table behind Luca's: Gio was sitting on the double six. | `src/yards/yard-47.js` | found |
| `egg:y48nest` | Sparrows behind the coffee shop | Parted the ivy behind Village Coffee and found the sparrows’ nest, green wool in it. | `src/yards/yard-48.js` | found |
| `egg:three-down-49` | Three Down | You played June Lee’s tune through on the old upright in the Night Owl’s yard, dead low C and all. | `src/yards/yard-49.js` | not tried yet |
| `egg:y50brick` | The loose brick | Pulled a loose brick in the bamboo corner behind Lenox Books and found the nursery bill for the bamboo. | `src/yards/yard-50.js` | found |
| `egg:time-ball-51` | At the drop | You hoisted the short lease’s time ball behind 51 and stood under it when it fell. | `src/yards/yard-51.js` | not tried yet |

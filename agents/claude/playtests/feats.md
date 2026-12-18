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

(filled in as they are earned)

## Fixes made

(filled in as they are made)

## The list

### Ways in

| id | name | line | hint | result |
|---|---|---|---|---|
| `under-door` | Under the door | Went into a flat under its shut door. | Some flats are behind a shut door. | not tried yet |
| `bolted` | Another way in | Went in under a door that was bolted. | Some doors on the landings are bolted. | not tried yet |
| `letter-box` | By the slot | Went down a shop’s letter box into the Pneumatic. | Every shop has a slot in the floor near the back. | not tried yet |
| `grate` | Through the bars | Climbed down a street grate to the closed station. | Three grates at the curb are numbered. | not tried yet |
| `hatch` | Down to the local | Took the inspection hatch from the post to the station. | The cross post has a hatch in its floor. | not tried yet |
| `vault-light` | Through the glass | Climbed down through the missing vault light. | One prism in the violet pavement glass is gone. | not tried yet |
| `ash-pit` | Draft 2 | Went under the ash door into the cinder slot. | The bakery oven has an ash door with a gap under it. | not tried yet |

### Sizes

| id | name | line | hint | result |
|---|---|---|---|---|
| `size-cat` | Cat height | Stood 34 cm tall. | Press Q. | not tried yet |
| `size-lease` | The short lease | Stood 7 cm tall. | Smaller again. | not tried yet |
| `size-commons` | The commons | Stood 8 mm tall. | As small as it goes. | not tried yet |
| `four-sizes` | Four sizes, one room | Stood at all four sizes without leaving a room. | Try every size in one place. | not tried yet |
| `head-room` | Head room | Stood full height on the closed platform. | One place under the street has room to grow. | not tried yet |

### Places

| id | name | line | hint | result |
|---|---|---|---|---|
| `roof` | Roof access | Went out onto a roof. | The stairs go on past the fourth floor. | not tried yet |
| `roofs-west` | West side, from above | Walked all four roofs on the west side. | The roofs on each side join. | not tried yet |
| `roofs-east` | East side, from above | Walked all four roofs on the east side. | The roofs on each side join. | not tried yet |
| `tank` | Tank ladder | Climbed a roof water tank. | Three roofs have tanks with ladders. | not tried yet |
| `tanks` | All three tanks | Climbed the water tanks at 44, 47 and 51. | Three roofs have tanks with ladders. | not tried yet |
| `yard` | Out the back | Stood in a back yard. | Each building has a yard behind the stairs. | not tried yet |
| `yards` | Eight yards | Stood in all eight back yards. | Each building has a yard behind the stairs. | not tried yet |
| `homes` | Twenty-four households | Stood in every home on the block. | One home on each upper floor, some behind shut doors. | not tried yet |
| `station` | Closed 1962 | Stood on the closed platform at Hudson – Perry. | The local still runs under the street. | not tried yet |
| `slate` | Lost property | Climbed the Slate. | Someone keeps what falls through the grates. | not tried yet |
| `shelf` | Signal 12 | Followed the cable down to the signal shelf. | One scupper on the platform is signed. | not tried yet |
| `stops` | Eight stops | Stood in every stop of the Pneumatic. | The post has four stops on each side. | not tried yet |
| `cross-post` | Cross post | Went under Hudson Street in the post. | The post lines meet between the middle shops. | not tried yet |
| `dig` | Header bond | Stood at the bottom of the dig in the yard of 44. | A paving stone is up in one of the yards. | not tried yet |
| `lamp-post` | Inside the post | Climbed up inside the hollow lamp post to its lantern. | One lamp post on Hudson Street is hollow. | not tried yet |
| `oven` | Cold oven | Walked up the peel into the bakery oven. | The peel’s handle reaches the first flour bin. | not tried yet |
| `fire-escape` | Fire escape | Climbed down the fire escape at 44 from its roof. | One fire escape can be reached from its roof. | not tried yet |
| `petit` | Petit, 1974 | Walked the washing line across Hudson Street, end to end. | Something is strung across the street. | not tried yet |
| `far-sill` | The far sill | Stood on Mrs Park’s window sill, across the street from the fire escape. | ? | not tried yet |
| `line-fall` | Terminal velocity | Fell from the line to the street and walked away. | ? | not tried yet |
| `litter-top` | On the rubbish | Climbed the wire litter basket on Hudson at 7 cm and stood on what was thrown away. | ? | not tried yet |

### Things worked

| id | name | line | hint | result |
|---|---|---|---|---|
| `lights-out` | Lights out | Switched off every lamp in a home. | Every lamp is its own switch. | not tried yet |
| `doors` | Twelve doors | Opened twelve different doors. | Doors open. | not tried yet |
| `drawers` | Rummaging | Opened twenty drawers and cupboards. | There is something in every drawer. | not tried yet |
| `fridge` | Cold shelf | Opened a refrigerator. | The kitchens upstairs are in use. | not tried yet |
| `tap` | Running water | Turned on a tap. | The kitchens upstairs are in use. | not tried yet |
| `radio` | On the air | Switched on a radio in a home. | Somebody upstairs has a radio. | not tried yet |
| `peephole` | Fisheye | Looked through a door viewer. | The flat doors have viewers. | not tried yet |
| `peephole-back` | Wrong way round | Looked into a home through its door viewer, from the hall. | A door viewer works from both sides. | not tried yet |
| `ring-twice` | Ring twice | Rang twice at the counter of Brass & Bell. | There is a bell on the counter at Brass & Bell. | not tried yet |
| `piano` | All 88 | Played every key of the piano at the Night Owl. | The Night Owl has a piano. | not tried yet |
| `payphone` | Somebody answered | Got an answer from the payphone. | The payphone answers numbers that are posted on the block. | not tried yet |
| `payphone-all` | Four numbers | Got all four answers from the payphone. | The payphone answers numbers that are posted on the block. | not tried yet |
| `meter` | Waiting time | Read the meter in Sal’s cab. | Sal’s cab is at the curb. | not tried yet |
| `intercom` | Three bells | Rang every bell at one street door. | Each building has an intercom. | not tried yet |
| `bike-bell` | Bell | Rang the bell on a bicycle. | A bicycle is leaning outside the market. | not tried yet |
| `lift` | Freight | Rode a freight lift. | Somebody has put a lift in the back. | not tried yet |
| `lift-up` | Ground to fourth | Rode a lift from the ground floor to the top. | Somebody has put a lift in the back. | not tried yet |
| `lifts` | Eight lifts | Rode the lift in every building. | Somebody has put a lift in the back. | not tried yet |
| `train` | Passenger | Rode the toy train. | There is a train small enough to ride. | not tried yet |
| `train-circuit` | Full circuit | Rode the toy train all the way round. | There is a train small enough to ride. | not tried yet |
| `yard-door` | Back door | Opened a yard door. | The yard doors are kept latched. | not tried yet |
| `night` | After dark | Was on the block when night came. | Stay long enough. | not tried yet |
| `dawn` | First light | Was on the block when the sun came up. | Stay the night. | not tried yet |
| `ants` | The line of ants | Followed the ants to where they were going. | Ants are busy somewhere. | not tried yet |
| `scope` | Keyhole | Looked through a keyhole. | Some doors still have a keyhole. | not tried yet |
| `scopes` | Three ways of looking | Looked through three different kinds of glass or hole. | There is more than one way to look through something. | not tried yet |

### Reading

| id | name | line | hint | result |
|---|---|---|---|---|
| `inscription` | Inside the case | Read the inscription inside the case of the watch at 44. | Some things can only be read at 8 mm. | not tried yet |
| `cent` | Wheat cent | Read the date on a cent on the floor of Village Coffee. | Some things can only be read at 8 mm. | not tried yet |
| `damaskeen` | Damaskeening | Read the engraving on a movement on the bench at Brass & Bell. | Some things can only be read at 8 mm. | not tried yet |
| `foundry` | Face down | Read the foundry’s stamp under a clawfoot bath. | Look under the baths. | not tried yet |

### Finding Sal

| id | name | line | hint | result |
|---|---|---|---|---|
| `found-0` | Easy | Found Sal at full size. | Find Sal on Easy. | not tried yet |
| `found-1` | Medium | Found Sal at 32 cm. | Find Sal on Medium. | not tried yet |
| `found-2` | Hard | Found Sal at 6 cm. | Find Sal on Hard. | not tried yet |
| `quick` | Under two minutes | Found Sal in less than two minutes. | Be quick about it. | not tried yet |
| `unprompted` | Without asking | Found Sal on Hard without a hint. | Leave the neighbors out of it. | not tried yet |
| `regular` | Five times | Found Sal five times in one visit. | Keep looking. | not tried yet |
| `haunts` | His haunts | Stood in three of Sal’s hardest hiding places, at his size. | Sal keeps a few very small places. Go and stand in them. | not tried yet |
| `smaller` | Smaller than Sal | Tagged Sal at 8 mm. | ? | not tried yet |

### Found by chance (listed only once found)

| id | name | line | reported from | result |
|---|---|---|---|---|
| `egg:ken-stick` | Set by hand | You read Evelyn Glass’s name backward in the type in Ken’s composing stick. | `src/art/hanging.js` | not tried yet |
| `egg:fern-corner` | Also seen this way | You found the little picture in the corner of Fern’s plantain plate. | `src/art/hanging.js` | not tried yet |
| `egg:otis-flake` | Painted over | You found an older signature under a flake of paint in the seascape at 47. | `src/art/hanging.js` | not tried yet |
| `egg:dee-pop` | Before the numbers start | You read the frame number on the edge of the film in Dee’s print of her father. | `src/art/hanging.js` | not tried yet |
| `egg:bb-lantos` | Kept as he left it | Opened the drawer at Brass & Bell that nobody has emptied since Dr. Lantos. | `src/brass/answers.js` | not tried yet |
| `egg:bb-safe` | Under the counter | Found the spare key inside the regulator and opened the floor safe at Brass & Bell. | `src/brass/answers.js` | not tried yet |
| `egg:bb-music` | Waltz | Opened the music box on the sideboard at Brass & Bell and let it play. | `src/brass/answers.js` | not tried yet |
| `egg:coffee-gauge` | Four pounds | You tapped the glass of the boiler gauge under the bench at Village Coffee. | `src/coffee/lease.js` | not tried yet |
| `egg:coffee-flag` | The flag | You started black’s clock on the chess table at Village Coffee and the flag fell four seconds later. | `src/coffee/room.js` | not tried yet |
| `egg:brass-boat` | Downstream | Pushed the little boat up the gutter outside 46 and watched the water bring it back to the grate. | `src/eggs/boat.js` | not tried yet |
| `egg:car-rail` | The car line | Stood on the old car rail in the pothole outside 49. | `src/eggs/car-rail.js` | not tried yet |
| `egg:chimney-pebble` | Four floors down | Dropped a pebble down the chimney of 48 and heard it reach the grate. | `src/eggs/chimney.js` | not tried yet |
| `egg:platform-clap` | Both tunnels | Clapped once on the chalk cross on the closed platform and heard it come back from the tunnels. | `src/eggs/clap.js` | not tried yet |
| `egg:coal-hole` | Cornell, 1888 | Stepped on the coal-hole cover outside 44 and felt it rock in its frame. | `src/eggs/coal-hole.js` | not tried yet |
| `egg:express` | The express | Stood on a vent cover in Hudson Street as the express went through underneath and felt it shake. | `src/eggs/express.js` | not tried yet |
| `egg:gazing-ball` | The yard in a ball | Looked into the gazing ball in the yard of 48 and saw the whole yard bent round it. | `src/eggs/gazing-ball.js` | not tried yet |
| `egg:potsy` | Potsy | Walked the chalk potsy court outside 44 square by square and heard it climb the scale. | `src/eggs/potsy.js` | not tried yet |
| `egg:dry-riser` | Fourteen metres of iron | Knocked on the standpipe at 47 and heard the knock come back down from the roof. | `src/eggs/riser.js` | not tried yet |
| `egg:boot-scraper` | Mud | Scraped both shoes on the iron scraper by the street door of 50. | `src/eggs/scraper.js` | not tried yet |
| `egg:bell-backwards` | The other way | Walked backwards into Tiny Town Toys and heard the bell over the door ring the other way. | `src/eggs/shopbell.js` | not tried yet |
| `egg:owl-soundcheck` | Sound check | Answered the payphone on Hudson Street as it rang and heard the June Lee Trio’s sound check at the Night Owl. | `src/eggs/soundcheck.js` | not tried yet |
| `egg:spoons` | Five spoons and a fork | Set the spoons ringing on the bracket behind 45. | `src/eggs/spoons.js` | not tried yet |
| `egg:springtail` | Furcula | Came close enough to a springtail on the bluestone to make it jump. | `src/eggs/springtail.js` | not tried yet |
| `egg:wrong-end` | The wrong end | Looked into the wrong end of the telescope on the roof of 50. | `src/eggs/telescope.js` | not tried yet |
| `egg:riordan-triangle` | Never dedicated | Stood on the tiled triangle at the corner of 50 that was never given to the city. | `src/eggs/triangle.js` | not tried yet |
| `egg:weathervane` | Back to the west | Spun the weathervane on 45 and watched it come round to the west wind again. | `src/eggs/weathervane.js` | not tried yet |
| `egg:mat-key` | Under the mat | Lifted a doormat on a landing and found the key the household leaves there. | `src/halls/landing-things.js` | not tried yet |
| `egg:lenox-card` | Typed to the price | Finished typing the catalogue card Gita had left in the typewriter. | `src/lenox/hands.js` | not tried yet |
| `egg:lenox-globe` | Round and round | Spun the globe in the poetry corner seven times. | `src/lenox/hands.js` | not tried yet |
| `egg:lenox-press` | Behind the small press | Pulled a red book in the small-press case and the bay swung open on the press behind it. | `src/lenox/press.js` | not tried yet |
| `egg:lenox-lending` | The lending shelf | Found the lending shelf kept behind the bottom row of the fiction case. | `src/lenox/small.js` | not tried yet |
| `egg:lenox-worm` | The bookworm | Walked into an 1890 directory through the gallery a beetle larva ate, and found the larva. | `src/lenox/small.js` | not tried yet |
| `egg:luca-seat` | Under the seat | You lifted a booth seat at Luca’s and found what customers had left behind. | `src/luca/room.js` | not tried yet |
| `egg:luca-frame` | The frame turned to the wall | You turned round the photograph that hangs face to the wall at Luca’s. | `src/luca/room.js` | not tried yet |
| `egg:luca-bellows` | The lampmen’s fire | You worked the glove-finger bellows at the short lease’s brazier under Luca’s oven. | `src/luca/small.js` | not tried yet |
| `egg:biscuits-hoard` | Behind the freezer | Found where the shop cat keeps her things, behind the freezer at Hudson Market. | `src/market/cold.js` | not tried yet |
| `egg:twice-for-benny` | Ring twice for Benny | Took number 43 at the deli counter, rang twice, and was served. | `src/market/deli.js` | not tried yet |
| `egg:city-311` | Your call is important | Rang 311 from the film company’s payphone and was put on hold by the city. | `src/payphone.js` | not tried yet |
| `egg:pigeons-up` | Put up | Walked into the pigeons on Hudson Street and watched them settle somewhere else. | `src/pigeons.js` | not tried yet |
| `egg:sideb-lease` | Thursdays after seven | Stood by the washing drying on the warm amplifier at Side B and read the short lease’s notice. | `src/sideb/amp.js` | not tried yet |
| `egg:sideb-45` | Forty-five | Played the Park Row Trio a third too fast at the listening desk at Side B. | `src/sideb/deck.js` | not tried yet |
| `egg:sideb-fish` | Eight speaking parts | Reached behind the paper fish tank under the listening desk at Side B and worked the mouths. | `src/sideb/fish.js` | not tried yet |
| `egg:clock-winder` | Winding day | Opened the foot of the sidewalk clock and found the crank and the card of the Mondays it was wound. | `src/streetworks/clockdoor.js` | not tried yet |
| `egg:hydrant-cap` | Standing water | Took the cap off the hydrant outside 46 and let the barrel run out into the gutter. | `src/streetworks/hydrant.js` | not tried yet |
| `egg:pay-slip` | No payment taken | Pressed OK on the pay station by Lenox Books with no plate entered and got a slip for it. | `src/streetworks/meter.js` | not tried yet |
| `egg:spilled-post` | Return to sender | Picked the carrier’s spill up off the flags and posted all five letters at Hudson & Charles. | `src/streetworks/post.js` | not tried yet |
| `egg:honor-tray` | On the honor system | Took a paper from the empty newsstand on Hudson and left the price on the tray. | `src/streetworks/stand.js` | not tried yet |
| `egg:flyer-tab` | Have you seen him? | Tore a tab with a phone number off the missing-man flyer on the lamp post outside Village Coffee. | `src/streetworks/tabs.js` | not tried yet |
| `egg:toy-robot-heart` | The robot’s heart | Opened the wooden robot at Tiny Town and found its clockwork heart beating. | `src/toys/robot.js` | not tried yet |
| `egg:toy-kaleidoscope` | Through the kaleidoscope | Looked into a kaleidoscope in the window at Tiny Town and turned it. | `src/toys/window.js` | not tried yet |
| `egg:gnome-45` | Followed | You crossed the yard behind 45 and the old gnome in the corner watched you all the way. | `src/yards/yard-45.js` | not tried yet |
| `egg:gio-47` | Double six | You turned over the hand left on the staff table behind Luca's: Gio was sitting on the double six. | `src/yards/yard-47.js` | not tried yet |
| `egg:y48nest` | Sparrows behind the coffee shop | Parted the ivy behind Village Coffee and found the sparrows’ nest, green wool in it. | `src/yards/yard-48.js` | not tried yet |
| `egg:three-down-49` | Three Down | You played June Lee’s tune through on the old upright in the Night Owl’s yard, dead low C and all. | `src/yards/yard-49.js` | not tried yet |
| `egg:y50brick` | The loose brick | Pulled a loose brick in the bamboo corner behind Lenox Books and found the nursery bill for the bamboo. | `src/yards/yard-50.js` | not tried yet |
| `egg:time-ball-51` | At the drop | You hoisted the short lease’s time ball behind 51 and stood under it when it fell. | `src/yards/yard-51.js` | not tried yet |

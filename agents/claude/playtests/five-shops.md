# Blind playtest: five shops (44, 46, 50 west; 45, 51 east)

Played as a visitor, without the source. Hour 17.08 (5:05 pm) throughout: all five
shops were lit and open. Standing points `x z yaw pitch n feet`; yaw 0 = north,
1.571 = west, 3.142 = south, -1.571 = east. `n` in `claude.offers()` is grid points
of 48 by 27.

Status: first pass (pictures + `offers()` at door, middle, back, four directions) in
progress; this file is committed as it grows.

## First reading (door / middle / back, 4 directions, pitch -0.2)

The single biggest finding already: **from the door of every shop, nothing answers.**
`offers()` is empty at x = -5 (west) / 16.3 (east) in all four directions in four of
the five shops; a visitor who walks in and looks around sees a full shop and no
prompt anywhere. Reach is about 1.4 m, so everything has to be walked up to.

| shop | point | what offers() named |
|---|---|---|
| 44 Records | door -5 12 | nothing (N S E W) |
| 44 Records | middle -8 12 | "Flip through" x7 on the bins along z 12.64 (n 60-80: good) |
| 44 Records | back -11 12 | "Switch off" -10.6,1.29,12.7 (counter lamp, n 195); wall switch -11.86,1.41,12.7; "Ring no sale" -10.69,1.03,13.1 (n 20) |
| 45 Toys | door 16.3 12 | facing E only: two ceiling "Switch off" at 18.45,2.83 (n 2 each, 2.5 m off) |
| 45 Toys | middle 19.3 12 | S: "Switch off" 19.4,1.19,12.54 (n 159); "Ring up the till" 18.93,0.88,13.31 (n 51). E: "Switch off" 21.32,2.08,12.82 (n 7) |
| 45 Toys | back 22.4 12 | W: five "Switch off" (wall lamps 21.3,0.9-2.1,12.7; ceiling 19.84,2.83) |
| 46 Market | sidewalk W | two "Switch off" over the window at -4.48,2.51,3.12/0.88 (n 4) - lamps OUTSIDE answer from the pavement |
| 46 Market | door -5 2 | nothing |
| 46 Market | middle -8 2 | "Weigh the ham" -8.84,1.94,2.18 (n 127); "Ring the bell" -8.55,1.52,2.85 (n 39); "Switch off" -8.61,1.09,3.4 |
| 46 Market | back -11 2 | nothing in any direction |
| 50 Books | door -5 -18 | nothing |
| 50 Books | middle -8 -18 | facing E only: ceiling "Switch off" -5.96,2.75 (n 6) |
| 50 Books | back -11 -18 | "Spin the globe" -10.45,0.86,-18.82 (n 122); four "Open the drawer" at -11.48 (n 14, 29, 8, 3); two ceiling lamps n 3 and 1 |
| 51 Clocks | door 16.3 -18 | facing S: "Switch off" 17.27,1.52,-16.98 (n 111), "Ring bell" 16.98,1.28,-16.75 (n 38), "Switch off" 16.83,1.19,-16.59 |

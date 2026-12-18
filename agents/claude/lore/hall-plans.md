# The stair halls after the stair rebuild: free space for the freight lift

Written by the stairs job for the agent building the freight lift. The numbers
come from `plans`, `liftBay` and `headhouses` in `src/geography.js`; read them
from there rather than copying.

## Coordinates

Building frame, as `stairs()` in `src/landings.js` and `nook()` use it:
**u** across the lot, positive to the right as you face the building from
Hudson Street (`x = u` in the builder's frame); **depth** behind the street
wall (`z = -depth`). The stair hall is depth 7.94 (back wall of the flats,
hall face 8.00) to 10.92 (inner face of the rear wall). The side walls stand
at u = ±4.93 (inner faces ±4.86). Storeys: y = 0 (shop level), 4.1, 7.25,
10.4, roof 13.55. `world(i, left, u, depth)` turns (u, depth) into world x, z.

## The four straight-stair halls (44, 46, 49, 51): a new bay

Each flight now climbs against the rear wall and every flight tops out at the
same place, v = 2.19 (v = u × dir, the direction of ascent). Beyond the head
of the flights there is a landing 1.05 m long, then the bay, left empty, with
an ordinary landing floor in it on every storey (a slab 0.15 m thick whose top
is the floor line; take it out if the car needs a pit or a clear shaft).

| No. | dir | Bay u | Bay depth | Floors with the bay | Corridor in front (depth) |
|---|---|---|---|---|---|
| 44 | +1 | 3.24 … 4.86 | 9.12 … 10.92 | 0, 4.1, 7.25, 10.4 | 8.00 … 9.12 |
| 46 | −1 | −4.86 … −3.24 | 9.12 … 10.92 | 0, 4.1, 7.25, 10.4 | 8.00 … 9.12 |
| 49 | −1 | −4.86 … −3.24 | 9.12 … 10.92 | 0, 4.1, 7.25, 10.4 | 8.00 … 9.12 |
| 51 | +1 | 3.24 … 4.86 | 9.12 … 10.92 | 0, 4.1, 7.25, 10.4 | 8.00 … 9.12 |

1.62 m wide, 1.80 m deep, open toward the corridor along depth 9.12 and toward
the stair-head landing along its inner side. At roof level the stair bulkhead
now ends at the bay's inner edge (|u| = 3.24): the bay is open roof there, so a
lift penthouse can stand on it. The rear wall over each bay has a sash window
on floors 2 to 4 (built by `back()` in `src/yards.js`, centred at |u| 3.50,
1.22 m wide); move or keep it as the lift needs.

## The four return-stair halls (45, 47, 48, 50): the bay `nook()` dresses

Unchanged in plan along u (it still starts at the far wall of the half
landing, `end + 1.19`), but deeper: the stair lanes were widened by moving
the corridor's stair edge (`divide`) to depth 8.78 in all four, so the bay now
runs from 8.78 to the rear wall.

| No. | dir | Bay u | Bay depth | Floors | Corridor in front (depth) |
|---|---|---|---|---|---|
| 45 | −1 | −4.86 … −1.42 | 8.78 … 10.92 | 0, 4.1, 7.25, 10.4 | 8.00 … 8.78 |
| 47 | +1 | 2.18 … 4.86 | 8.78 … 10.92 | 0, 4.1, 7.25, 10.4 | 8.00 … 8.78 |
| 48 | −1 | −4.86 … −3.09 | 8.78 … 10.92 | 0, 4.1, 7.25, 10.4 | 8.00 … 8.78 |
| 50 | +1 | 2.13 … 4.86 | 8.78 … 10.92 | 0, 4.1, 7.25, 10.4 | 8.00 … 8.78 |

The inner edge is the face of the full-height wall between the half landing
and the bay (centred at |u| = end + 1.19, 0.095 thick). The bay's floor is the
landing slab of each storey, as before. At roof level the bulkhead's side wall
stands at end + 1.348, 0.16 m into the bay, as it did before.

## What else stands near

- Flat doors stay where they were (`entrances` in `geography.js`).
- The yard door and the windows above it are in the start bay, the other end
  of the hall, at `yardDoor` (unchanged).
- Each landing has a painted floor number on the rear wall near the stair head
  and, on the ground floor, a fire notice on the hall face of the back wall:
  neither is in a bay.

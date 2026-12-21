// What moves is built once, far above the city, and put on its path by the
// vertex shader: a piece built at y = 4000 + 200 k + 100 + h belongs to
// path k, at height h in its own frame (bow toward +z). Nothing is done on
// the processor each frame. Path k: [A, B, seconds for the leg, seconds at
// each end, offset, one way]. A one-way path (an aircraft) hides below the
// ground on its way back.

export const paths = [
  // Paths 0 to 2 were the boats, cut because the water cannot be seen from
  // where a visitor stands; they carry nothing, and keep the aircraft's numbers.
  // The ferry from Hoboken to Brookfield Place, about 25 knots.
  [[-1650, -0.3, -1650], [-470, -0.3, 1850], 300, 45, 0, 0],
  // A sightseeing boat working up and down the river.
  [[-930, -0.3, 2600], [-780, -0.3, -2600], 700, 60, 230, 0],
  // A tug pushing a barge up the river, slowly.
  [[-610, -0.3, 3200], [-660, -0.3, -3200], 1500, 0, 800, 0],
  // An airliner down the Hudson toward Newark, descending.
  [[-1300, 1150, -7000], [-3600, 420, 6500], 230, 50, 0, 1],
  // A second, high, crossing from the west toward LaGuardia.
  [[-6000, 1700, -3600], [6500, 1250, -5600], 300, 80, 140, 1],
  // A helicopter up the river at the height of the towers.
  [[-720, 240, 3200], [-640, 280, -3200], 150, 25, 60, 0],
];

// The backs of the twenty-one records that can be drawn out of Side B's
// bins (first-bins.js): the track list, the label's small print, the price
// sticker and what somebody wrote on the sleeve in pencil, years apart.
// The fronts are the shop's own covers (sleeves.js), by their number.
// On one ten by ten sheet read in 'edition' mode, four cells to a back.
import { lettering, textures } from '../render.js';
import { write, typed } from '../handwriting.js';

// [cover, catalogue, side A, side B, small print, price, pencil, writer]
export const records = [
  [6, 'CHARLTON  CS-2207', 'Studio B Blues|Hydrant|Nine Below|Pell Street', 'Morning, Gansevoort|Ask Me Later|Studio B Blues (alt.)', 'Recorded March 2 & 3, 1959|Studio B, 1697 Broadway|Engineer: M. Kessler', '$45', 'mono — corner cut|VG, ring wear', 'theo'],
  [12, 'BOCAS 002', 'Lunch at the Automat|Horn & Hardart|Nickel in the Slot', 'Fifth Floor Walk-up|Ruth’s Waltz|Coffee, No Sugar', 'Private press, 500 made|Pressed by Bell Sound|for the band, 1971', '$60', 'No. 212 / 500|from the Bank St. estate', 'theo'],
  [15, 'SEABOARD  SLP-114', 'Cielo de Ponce|La Guardarraya|Bomba for Tía Luz', 'Calle Méndez Vigo|Plena del Muelle|Cielo (reprise)', 'Recorded live at the|Hunts Point Palace|Bronx, N.Y., 1968', '$18', 'Mami’s. Don’t lend it.|— Wilfredo, 1979', 'wilfredo ortiz 1979'],
  [26, 'MORTON  M-441', 'Pier 84|Longshore|West Side Highway', 'The Last Boat to Weehawken|Shape-up|Pier 84 (night)', '℗ 1975 Morton Street|Records, New York 10014|Made in U.S.A.', '$12', 'side B skips at 2:10,|track 2. Priced for it.', 'theo'],
  [27, 'SUNNYSIDE  SS-9', 'Skillman Avenue|7 Train Stomp|Queens Boulevard', 'Sunnyside Session|Gardens|Bliss Street', 'Recorded in the|basement of 43-12 46th St.|on a borrowed Ampex', '$9', 'To Pat — from the|whole band. Xmas ’82', 'the sixth bassist'],
  [28, 'PALLADIUM  PL-1956', 'Mambo at the Palladium|Wednesday Night|Mambo Gallego', 'Cha-Cha de la Calle 53|Mambo Corner|Last Set, 3 A.M.', 'Recorded at the|Palladium Ballroom|53rd & Broadway', '$22', 'Wed. was the night.|Danced to this. — Lu', 'lucia ferrer'],
  [29, 'BANK ST.  BS-66', 'Bleecker 1966|Café Wha?|Minetta Lane', 'Carmine Street Rain|Folk City|Bleecker (slow)', 'Recorded at Gerde’s|between sets, Sept. 1966|Two microphones', '$15', 'Bought at Bleecker Bob’s|’77, $2. Still the|best $2 I spent.', 'theo'],
  [39, 'GANSEVOORT  GR-31', 'Lovesick Blues|Meatpacking Stomp|Little West 12th', 'Ice House Shuffle|Hook & Hide|Gansevoort Pier', '℗ 1962 Gansevoort|Records, New York|Mono  ·  33⅓', '$30', 'MONO. Plays clean.|Hold for Vic if he asks.', 'theo'],
  [42, 'HUDSON  H-204', 'Halfway to Hoboken|PATH at Midnight|Christopher St.', 'Ferry Song|Erie Lackawanna|Hoboken, Again', 'Nana Wood, vocal|with the Pier Four Trio|Recorded 1964', '$14', 'This was playing|the night we met.|Rhea & Dom, Apr. 6, 1971', 'rhea dunne'],
  [53, 'FIFTH STOP  FS-1', 'Echo Bay|Larchmont Local|Mamaroneck', 'New Rochelle Rain|Echo Bay (live)|Last Stop Before Stamford', 'Self-released, 1981|Recorded at the|Westchester County Center', '$7', 'Cut-out. Hole|punched, plays fine.', 'theo'],
  [54, 'CROWD  CR-11', 'Still Water|Gowanus|Smith & Ninth', 'Red Hook Grain Terminal|Still Water (2)|Coffey Street', 'All songs by The Crowd|except “Gowanus”|(trad. arr. The Crowd)', '$10', 'Drummer lived at|51 Hudson, 4F, ’85–’88.|Ask Mrs. Auerbach.', 'theo'],
  [66, 'KING RIVER  KR-2', 'King River|Bottomland|Ferry at Dawn', 'Delta Wire|Mud Season|King River (Reprise)', 'Recorded in a church hall|in Clarksdale, Miss.|Summer 1963', '$40', 'Found in a basement|on Perry St., wet.|Dried it out. Plays!', 'hal'],
  [67, 'PAINE  AP-104', 'Take the A Train|207th Street|Inwood', 'Express to Harlem|Dyckman Shuffle|Take the A Train (slow)', 'Archie Paine, piano|Recorded at|Minton’s Playhouse, 1958', '$35', 'Dad’s. He played|it every Sunday.|— Marcus Paine', 'marcus paine'],
  [68, 'COE  CC-3', 'Where Flamingos Fly|Night in Havana|Flamingo Lounge', 'Calypso Rain|The Florida Room|Where Flamingos Fly (2)', 'Cecil Coe and His Orchestra|Recorded in Miami|Spring 1960', '$11', 'Grandma Pearl’s,|from the Flamingo Hotel.|1962 — dance tickets inside', 'pearl coe granddaughter'],
  [78, 'HUGHES  CH-78', 'Plays Monk|Crepuscule|Ask Me Now', 'Bemsha Swing|Monk’s Mood|Pannonica', 'Clara Hughes, piano|Bass: Ed Riley|Recorded on Sixth Ave., 1964', '$28', 'Her left hand!|Listen to track 3.', 'theo'],
  [79, 'WEDNESDAY  WC-41', 'Kansas City, 1941|Twelfth Street|Vine Street Boogie', 'Pendergast Blues|Reno Club|K.C. Morning', 'Reissue of 1941|acetates recorded|in Kansas City, Mo.', '$16', 'Liner notes by|E. Vega’s uncle Rafael.|Read them.', 'theo'],
  [94, 'NEW SUNS  NS-94', 'Both Ways|Delancey|Bowery Ballroom', 'Ludlow St. Rain|Both Ways (dub)|Lower East', 'Recorded at Ludlow St.|in one long night|No overdubs', '$13', 'Bootleg? — No,|on their own label.', 'theo'],
  [47, 'ROCHE  VR-47', 'Live at the Gaslight|MacDougal Street|Gaslight Blues', 'Basement Song|Last Call, MacDougal|Gaslight (encore)', 'Recorded live at the|Gaslight Café, Feb. 1965|116 MacDougal St.', '$20', 'I was there.|Front row. Feb. 13.|— Bernard Levy', 'bernard levy'],
  [3, 'ROCHE  VR-3', 'Ballads for Tuesday|Tuesday Rain|Slow Grey Light', 'For Tuesday|Ballad of Jane Street|Tuesday (closing)', 'V. Roche, voice & guitar|Produced by Sid Mann|1968', '$8', 'Water damage on back,|record perfect.', 'theo'],
  [5, 'SEN  MS-5', 'Midtown Sessions|Lexington Ave.|Lunch Hour', 'Grand Central Rush|Fifth Ave. Window|Midtown (night)', 'Mira Sen, sitar|Recorded in Midtown|on Saturdays, 1970', '$24', 'Mira played at the|Owl in ’71. Ask June.', 'theo'],
  [14, 'TOF  F-14', 'Cellar Tapes|Coal Chute|Boiler Room', 'Super’s Office|Cellar Tapes (dub)|Up the Stairs', 'Recorded in the|cellar of 46 Hudson St.|1979, four-track', '$50', 'Recorded under Benny’s|store. Brannigan|still complains.', 'theo'],
];

// Cells: 4 per record (header + side A, side B, small print, pencil and
// price).
const N = 10,
  S = 168;
function cell(c, i, aspect, paint) {
  const w = 240 * Math.sqrt(aspect),
    h = 240 / Math.sqrt(aspect);
  c.save();
  c.translate((i % N) * S, Math.floor(i / N) * S);
  c.scale(S / w, S / h);
  c.beginPath();
  c.rect(0, 0, w, h);
  c.clip();
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  paint(c, w, h);
  c.restore();
}
// The aspects of the four panels on a back (first-bins.js lays them out).
export const panels = [
  [0.15, 0.2],
  [0.15, 0.2],
  [0.15, 0.085],
  [0.15, 0.085],
];
const tracks = (c, list, x, y, px) => {
  c.font = `${px}px Georgia`;
  list.split('|').forEach((t, k) => c.fillText(`${k + 1}. ${t}`, x, y + k * px * 1.45, 200));
};
export function sheet() {
  if (textures.sbFirstBacks) return;
  lettering(
    'sbFirstBacks',
    N * S,
    N * S,
    null,
    0x221c1a,
    (c) => {
      records.forEach(([cover, cat, a, b, small, price, pencil, who], r) => {
        const [artist, title] = names[r];
        cell(c, r * 4, 0.75, (c, w, h) => {
          c.font = 'bold 21px Arial';
          c.fillText(artist.toUpperCase(), 10, 30, w - 16);
          c.font = 'italic 19px Georgia';
          c.fillText(title, 10, 56, w - 16);
          c.fillRect(10, 68, w - 20, 1.5);
          c.font = 'bold 14px Arial';
          c.fillText('SIDE ONE', 10, 92);
          tracks(c, a, 10, 116, 14);
        });
        cell(c, r * 4 + 1, 0.75, (c, w, h) => {
          c.font = 'bold 15px Arial';
          c.fillText(cat, 8, 30, w - 14);
          c.font = '12px Arial';
          c.fillText('33⅓ RPM  ·  LONG PLAYING', 8, 50, w - 14);
          c.font = 'bold 14px Arial';
          c.fillText('SIDE TWO', 8, 92);
          tracks(c, b, 8, 116, 14);
        });
        cell(c, r * 4 + 2, 0.15 / 0.085, (c, w, h) => {
          c.font = '13px Georgia';
          small.split('|').forEach((t, k) => c.fillText(t, 10, 30 + k * 19, w - 16));
        });
        cell(c, r * 4 + 3, 0.15 / 0.085, (c, w, h) => {
          // The price, on its sticker at the right; the pencil to its left.
          c.font = 'bold 30px Arial';
          c.textAlign = 'center';
          c.fillText(price, w - 46, 44);
          c.textAlign = 'left';
          write(c, pencil, 8, 30, { who, px: 19, width: w - 96, leading: 22, tool: 'pencil' });
        });
      });
    },
    N * N * S * S,
  );
}
// The artist and title of each cover, as sleeves.js paints them.
export const names = [
  ['NEW SUNS', 'Studio B, 1959'],
  ['Bocas', 'Lunch at the Automat'],
  ['The Loose Ends', 'Cielo de Ponce'],
  ['Leroy Eck', 'Pier 84'],
  ['THE SIXTH', 'Sunnyside Session'],
  ['DELIA', 'Mambo at the Palladium'],
  ['The Grey Skies', 'Bleecker 1966'],
  ['Elias Shaw', 'Lovesick Blues'],
  ['Nana Wood', 'Halfway to Hoboken'],
  ['FIFTH STOP', 'Echo Bay'],
  ['The Crowd', 'Still Water'],
  ['Inside Stoop', 'King River'],
  ['Archie Paine', 'Take the A Train'],
  ['Cecil Coe', 'Where Flamingos Fly'],
  ['Clara Hughes', 'Plays Monk'],
  ['Wednesday Club', 'Kansas City, 1941'],
  ['NEW SUNS', 'Both Ways'],
  ['V. Roche', 'Live at the Gaslight'],
  ['V. Roche', 'Ballads for Tuesday'],
  ['Mira Sen', 'Midtown Sessions'],
  ['Those on Foot', 'Cellar Tapes'],
];
export { typed };

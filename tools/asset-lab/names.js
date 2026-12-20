export const featured = {
  'pigeons#bird': ['pigeon', 'Street pigeon', 'bird flight startle'],
  'cc-sparrows#sparrows': ['sparrows', 'Dust-bathing sparrows', 'birds flight flock'],
  'duet-squirrel#squirrel': ['squirrel', 'Tree squirrel', 'grey squirrel climbing'],
  'duet-gerbil-engine#gerbilEngine': ['gerbil-engine', 'Gerbil engine · cutaway', 'hamster wheel silver wagon'],
  'express#localTrain': ['subway', 'A train · five cars', 'subway train metro'],
  'express#subwayCar': ['subway-car', 'Subway car · A train', 'coach metro'],
  'ivories#upright': ['piano', 'Upright piano', 'music keys'],
  'assets/double-bass#bass': ['bass', 'Double bass', 'guitar strings jazz'],
  'assets/drum-kit#traps': ['drums', 'Drum kit', 'music traps jazz'],
  'assets/microphone#mic': ['microphone', 'Stage microphone', 'music jazz'],
  'assets/street-lamp#lamp': ['street-lamp', 'Streetlamp', 'lighting lamp post'],
  'assets/fire-hydrant#hydrant': ['hydrant', 'Fire hydrant'],
  'assets/bicycle#bicycle': ['bicycle', 'Bicycle', 'bike'],
  'duet-geese#geese': ['geese', 'Canada geese', 'birds flight'],
  'duet-airliner#airliner': ['airliner', 'Airliner', 'plane jet'],
  'duet-canary#canary': ['canary', 'Canary', 'bird'],
  'duet-hawk#hawk': ['hawk', 'Red-tailed hawk', 'bird'],
  'duet-raccoon#raccoon': ['raccoon', 'Raccoon'],
  'cc-window-cat#windowCat': ['window-cat', 'Window cat'],
};

// An extracted asset lives at assets/<original module>/<model>.js.
// Retain its original URL and browser review history across the move.
export const originOf = (file) => file.match(/^assets\/(.+)\/[^/]+$/)?.[1] ?? file;
export const manual = {
  'coffee/register#coffeeRegister': 'register',
  'sideb/first-counter#register44': 'side-b',
  'assets/bankers-lamp#bankersLamp': 'lamp',
};
export function idFor(key) {
  const [file, fn] = key.split('#');
  // Preserve the four original shelf-item links following their extraction.
  if (file === 'market/packages' && ['butter', 'carton', 'cup', 'eggs'].includes(fn)) return 'market/cold:' + fn;
  if (key === 'street-cars#car') return 'car-sal';
  return manual[key] ?? featured[key]?.[0] ?? originOf(file) + ':' + fn;
}

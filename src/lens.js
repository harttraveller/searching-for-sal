// The native post pass owns focus history and blur targets. 'reading' is
// the point the player is looking at. An instrument is set only while
// drawing a frame from a peephole, telescope or similar optical device.
export const lens = {
  height: 1.75,
  enabled: true,
  quality: 1,
  cut: true,
  resetId: 0,
  zoom: 1,
  reading: null,
  soft: [3.4, 4.8],
  instrument: null,
};

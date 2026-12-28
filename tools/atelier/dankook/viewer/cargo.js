// Where the island model comes from: the game hands it over when the page opens inside it, else it sits in the file itself.
export const trip = window.parent !== window ? window.parent.islandCargo : undefined;
const $ = (id) => document.getElementById(id);

/** Phones and tablets draw a lighter picture: fewer pixels, smaller shadows, no contact shade. */
export const light = matchMedia('(pointer: coarse)').matches;
export const sharpness = () => Math.min(devicePixelRatio, light ? 1.25 : 1.75);

if (trip) for (const kind of ['error', 'unhandledrejection']) addEventListener(kind, () => trip.fail(), { once: true });

export async function bytes() {
  if (trip) return new Response(await trip.model).arrayBuffer();      // unpacked here: a buffer from the other window is not recognised
  const raw = Uint8Array.from(atob($('model').textContent.trim()), (c) => c.charCodeAt(0)); $('model').remove();
  return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
/** Ride tracks travel inside the packed model, or beside it in the standalone file. */
export const rides = (scene) => JSON.parse(scene.userData.rides || $('rides').textContent);
export const arrived = () => { $('loading').remove(); trip?.arrived(); };

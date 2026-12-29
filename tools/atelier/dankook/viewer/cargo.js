// Where the island model comes from: the game hands it over when the page opens inside it, else it sits in the file itself.
export const trip = window.parent !== window ? window.parent.islandCargo : undefined;
const $ = (id) => document.getElementById(id);

/** Phones and tablets draw a lighter picture: fewer pixels, smaller shadows, no contact shade. */
export const light = matchMedia('(pointer: coarse)').matches;
export const sharpness = () => Math.min(devicePixelRatio, light ? 1.25 : 1.75);

/** The island speaks in the same letters as 꾸익섬: its font travels in the game page, so it is borrowed from there instead of sent again. */
function letters() {
  const face = [...window.parent.document.styleSheets].flatMap((s) => { try { return [...s.cssRules]; } catch { return []; } }).find((r) => r.type === CSSRule.FONT_FACE_RULE && /Jua/.test(r.style.getPropertyValue('font-family')));
  const style = document.createElement('style'); style.textContent = `${face?.cssText ?? ''}\nhtml,body{font-family:Jua,ui-rounded,'Apple SD Gothic Neo','Malgun Gothic',system-ui,sans-serif}`; document.head.append(style);
}
if (trip) letters();
if (trip) for (const kind of ['error', 'unhandledrejection']) addEventListener(kind, () => trip.fail(), { once: true });

export async function bytes() {
  if (trip) return new Response(await trip.model).arrayBuffer();      // unpacked here: a buffer from the other window is not recognised
  const raw = Uint8Array.from(atob($('model').textContent.trim()), (c) => c.charCodeAt(0)); $('model').remove();
  return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
/** Ride tracks travel inside the packed model, or beside it in the standalone file. */
export const rides = (scene) => JSON.parse(scene.userData.rides || $('rides').textContent);
export const arrived = () => { $('loading').remove(); trip?.arrived(); };

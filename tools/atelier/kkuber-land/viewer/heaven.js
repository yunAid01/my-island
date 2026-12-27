// Where the sun and moon really stand over Jukjeon at a given moment (accurate to a fraction of a degree).
import { Vector3 } from 'three';

export const HERE = { lat: 37.2935, lon: 127.202 };
const R = Math.PI / 180, { sin, cos } = Math;

function place(lon, lat, d) {             // ecliptic degrees -> local direction (x east, y up, z south)
  const e = 23.439 * R, l = lon * R, b = lat * R;
  const x = cos(b) * cos(l), y = cos(e) * cos(b) * sin(l) - sin(e) * sin(b), z = sin(e) * cos(b) * sin(l) + cos(e) * sin(b);
  const hour = ((18.697374558 + 24.06570982441908 * d) * 15 + HERE.lon) * R - Math.atan2(y, x), dec = Math.asin(z), phi = HERE.lat * R;
  return new Vector3(-cos(dec) * sin(hour), sin(phi) * sin(dec) + cos(phi) * cos(dec) * cos(hour), -(cos(phi) * sin(dec) - sin(phi) * cos(dec) * cos(hour)));
}

export function heaven(ms) {
  const d = ms / 864e5 - 10957.5;
  const g = (357.529 + 0.98560028 * d) * R, m = (134.963 + 13.064993 * d) * R, f = (93.272 + 13.22935 * d) * R;
  return {
    sun: place(280.459 + 0.98564736 * d + 1.915 * sin(g) + 0.02 * sin(2 * g), 0, d),
    moon: place(218.316 + 13.176396 * d + 6.289 * sin(m), 5.128 * sin(f), d),
  };
}

/** A clock time today in Korea, whatever zone the viewer is in. */
export const korea = (hour, now = Date.now()) => Math.floor((now + 324e5) / 864e5) * 864e5 - 324e5 + hour * 36e5;

"""Ride tracks: a smooth centre line, banking from speed and curvature, sweeps along it, and train data for the viewer."""
import numpy as np
from form import beam, unit

G = 9.81


def smooth(pts, sigma, closed=True):
    """Gaussian smoothing along an evenly spaced polyline."""
    if sigma <= 0: return pts
    n = int(sigma * 3) + 1; w = np.exp(-.5 * (np.arange(-n, n + 1) / sigma) ** 2); w /= w.sum()
    p = np.concatenate((pts[-n:], pts, pts[:n])) if closed else np.concatenate((2 * pts[0] - pts[n:0:-1], pts, 2 * pts[-1] - pts[-2:-n - 2:-1]))
    return np.stack([np.convolve(p[:, i], w, 'valid') for i in range(p.shape[1])], 1)


def even(pts, step, closed=True):
    pts = np.asarray(pts, float)
    if closed: pts = np.vstack((pts, pts[:1]))
    s = np.concatenate(([0], np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))))
    keep = np.concatenate(([True], np.diff(s) > 1e-6)); pts, s = pts[keep], s[keep]
    n = max(4, round(s[-1] / step))
    at = np.linspace(0, s[-1], n, endpoint=False) if closed else np.linspace(0, s[-1], n + 1)
    return np.stack([np.interp(at, s, pts[:, i]) for i in range(pts.shape[1])], 1)


class Track:
    def __init__(self, pts, step=2., soft=2.2, closed=True, flips=False, floor=7., bank=1., lift=()):
        """flips: let the rail turn over (loops); otherwise only sideways forces tilt it. lift: (from, to) shares moved by chain."""
        p = even(smooth(even(pts, 1., closed), soft * 2, closed), step, closed)
        self.p, self.closed, m = p, closed, len(p)
        nx, pv = (np.roll(p, -1, 0), np.roll(p, 1, 0)) if closed else (np.vstack((p[1:], p[-1:])), np.vstack((p[:1], p[:-1])))
        self.t = np.array([unit(v) for v in nx - pv])
        self.s = np.concatenate(([0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))))
        self.long = self.s[-1] + (np.linalg.norm(p[0] - p[-1]) if closed else 0)
        share = np.arange(m) / m; top = p[:, 2].max()
        v = np.sqrt(np.maximum(floor ** 2, 2 * G * .82 * (top + 1 - p[:, 2])))
        for a, b in lift: v[(share >= a) & (share <= b)] = 4.
        self.v = smooth(v[:, None], 4, closed)[:, 0]
        k = ((np.roll(self.t, -1, 0) - np.roll(self.t, 1, 0)) / (2 * step)) if closed else np.gradient(self.t, step, axis=0)
        k = smooth(k, 2, closed)
        force = k * (self.v ** 2)[:, None] * bank
        if not flips: force[:, 2] = 0
        force[:, 2] += G
        up = smooth(np.array([unit(f) for f in force]), 1.5, closed)
        self.u = np.array([unit(q - t * (q @ t)) for q, t in zip(up, self.t)])
        self.r = np.cross(self.t, self.u)

    def at(self, i, side=0., up=0.):
        i %= len(self.p); return self.p[i] + self.r[i] * side + self.u[i] * up

    def pairs(self):
        m = len(self.p); return ((i, (i + 1) % m) for i in range(m if self.closed else m - 1))

    def bar(self, k, side, up, w, h, mat, only=None):
        """Rectangular rail swept along the track; every second station on straights is skipped."""
        c = [(side - w / 2, up - h / 2), (side + w / 2, up - h / 2), (side + w / 2, up + h / 2), (side - w / 2, up + h / 2)]
        for i, j in self.pairs():
            if only and not only(i): continue
            for a, b in zip(c, c[1:] + c[:1]): k.face([self.at(i, *b), self.at(i, *a), self.at(j, *a), self.at(j, *b)], mat)

    def strip(self, k, s0, s1, up, mat, only=None):
        for i, j in self.pairs():
            if only and not only(i): continue
            q = [self.at(i, s0, up), self.at(i, s1, up), self.at(j, s1, up), self.at(j, s0, up)]
            k.face(q, mat); k.face([v - (0, 0, .03) for v in q[::-1]], mat)

    def ties(self, k, every, half, up, w, h, mat, step):
        for s in np.arange(0, self.long - .5, every):
            i = s / step; a = int(i); f = i - a; j = (a + 1) % len(self.p)
            if a >= len(self.p): break
            c = self.p[a] * (1 - f) + self.p[j] * f + self.u[a] * up
            beam(k, c - self.r[a] * half, c + self.r[a] * half, w, h, mat)

    def data(self, name, cars, gap, wait=0.):
        """Numbers the viewer needs to run a train: position, up vector and speed at every station."""
        return {'name': name, 'closed': self.closed, 'long': round(self.long, 2), 'cars': cars, 'gap': gap, 'wait': wait,
                'p': [[round(float(c), 2) for c in q] for q in self.p], 'u': [[round(float(c), 3) for c in q] for q in self.u], 'v': [round(float(c), 1) for c in self.v]}


def heights(line, marks):
    """Give every mark (x, y, h) its place along the line and run a monotone cubic through them."""
    s = np.array([m[0] for m in marks]); h = np.array([m[1] for m in marks])
    order = np.argsort(s); s, h = s[order], h[order]
    d = np.diff(h) / np.maximum(np.diff(s), 1e-6); g = np.zeros_like(h); g[0], g[-1] = d[0], d[-1]
    for i in range(1, len(h) - 1): g[i] = 0 if d[i - 1] * d[i] <= 0 else 2 / (1 / d[i - 1] + 1 / d[i])
    i = np.clip(np.searchsorted(s, line) - 1, 0, len(s) - 2); w = s[i + 1] - s[i]; t = np.clip((line - s[i]) / np.maximum(w, 1e-6), 0, 1)
    return (1 + 2 * t) * (1 - t) ** 2 * h[i] + t * (1 - t) ** 2 * w * g[i] + t * t * (3 - 2 * t) * h[i + 1] + t * t * (t - 1) * w * g[i + 1]


def lattice(k, foot, head, long, w, mat, bay=5., d=None):
    """Square trussed tower: four legs, rings and one diagonal per face and bay."""
    foot, head = np.asarray(foot, float), np.asarray(head, float); d = d or w
    x = unit((long[0], long[1], 0)); y = np.array((-x[1], x[0], 0)); n = max(1, round((head[2] - foot[2]) / bay))
    c = [x * i * long[2] / 2 + y * j * long[3] / 2 for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    at = lambda i, q: foot + (head - foot) * i / n + c[q % 4]
    for q in range(4): beam(k, at(0, q), at(n, q), w, w, mat)
    for i in range(n):
        for q in range(4):
            beam(k, at(i + 1, q), at(i + 1, q + 1), d, d, mat)
            beam(k, at(i, q + (i + q) % 2), at(i + 1, q + 1 - (i + q) % 2), d, d, mat)


def pose(o, track, i, up=0.):
    """Stand a Blender object on the track (its -y is forward, z up), for the still renders."""
    from mathutils import Matrix
    r, t, u = track.r[i], track.t[i], track.u[i]; c = track.at(i, 0, up)
    o.matrix_world = Matrix(((-r[0], -t[0], u[0], c[0]), (-r[1], -t[1], u[1], c[1]), (-r[2], -t[2], u[2], c[2]), (0, 0, 0, 1)))

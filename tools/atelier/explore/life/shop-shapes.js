// Two small stands: a gift stall under a striped roof, and the barber's chair with its turning stripes. All of it rests on something.
const cream = 0xfff8e8, wood = 0xc98f55, dark = 0x6b4a34, gold = 0xf2b632, steel = 0xb5bdc9;
export const giftStall = ([main, second], bright) => (k) => {
  k.box(0xb8ad9a, 0, 0.02, 0, 2.7, 0.14, 1.6); k.box(cream, 0, 0.5, 0.2, 2.4, 0.84, 0.8); for (let i = 0; i < 6; i++) k.box(i % 2 ? main : second, -1 + i * 0.4, 0.5, 0.61, 0.38, 0.76, 0.04); k.box(wood, 0, 0.95, 0.24, 2.56, 0.08, 1);
  for (const x of [-1.2, 1.2]) { k.pole(dark, x, 1.3, 0.62, 0.045, 2.5); k.pole(dark, x, 1.42, -0.62, 0.045, 2.74); } k.box(cream, 0, 1.35, -0.62, 2.4, 2.4, 0.07); k.box(wood, 0, 1.55, -0.45, 2.36, 0.06, 0.34);
  for (let i = 0; i < 10; i++) { const x = -1.21 + i * 0.269, c = i % 2 ? main : second; k.box(c, x, 2.69, 0.02, 0.271, 0.06, 1.62, { rx: 0.13 }); k.ball(c, x, 2.55, 0.83, 0.135, 0.12, 0.04); }
  // On the counter and the shelf: folded shirts, a cap, a mug, a pennant, a little bear.
  [[-0.95, main], [-0.55, bright], [-0.15, 0x7fc4a8]].forEach(([x, c], i) => { for (let j = 0; j < 3 - (i % 2); j++) k.box(j % 2 ? cream : c, x, 1.03 + j * 0.08, 0.28, 0.34, 0.075, 0.42); });
  k.ball(main, 0.35, 1.06, 0.24, 0.19, 0.17, 0.19); k.box(bright, 0.35, 1.02, 0.47, 0.26, 0.03, 0.2); k.pole(cream, 0.75, 1.08, 0.32, 0.085, 0.17); k.pole(bright, 0.75, 1.08, 0.32, 0.088, 0.05); k.pole(bright, 1, 1.07, 0.18, 0.08, 0.15); k.pole(cream, 1, 1.07, 0.18, 0.083, 0.04);
  k.ball(0xa8683c, -0.75, 1.75, -0.45, 0.16, 0.18, 0.15); k.ball(0xb87a4c, -0.75, 1.98, -0.42, 0.13, 0.12, 0.12); for (const s of [-1, 1]) k.ball(0xa8683c, -0.75 + s * 0.09, 2.08, -0.43, 0.05, 0.05, 0.03); k.ball(0xf0c9a0, -0.75, 1.96, -0.31, 0.055, 0.045, 0.03);
  for (let i = 0; i < 4; i++) k.box([bright, main, 0x7fc4a8, 0xef6a5a][i], -0.2 + i * 0.13, 1.72, -0.44, 0.1, 0.28, 0.22); k.box(main, 0.8, 1.82, -0.44, 0.5, 0.42, 0.05); k.box(cream, 0.8, 1.82, -0.41, 0.4, 0.32, 0.02); k.ball(gold, 0.8, 1.82, -0.4, 0.09, 0.09, 0.02);
};
export const barberStand = (k) => {
  k.box(0xb8ad9a, 0, 0.02, 0, 2.5, 0.12, 1.9); k.box(0xeadfc8, 0, 0.09, 0, 2.36, 0.03, 1.76); k.pole(steel, 0.25, 0.14, 0.1, 0.34, 0.07); k.pole(steel, 0.25, 0.3, 0.1, 0.07, 0.3); k.box(0xc9473f, 0.25, 0.48, 0.1, 0.62, 0.14, 0.58); k.box(0xc9473f, 0.25, 0.88, -0.2, 0.58, 0.7, 0.13, { rx: -0.1 }); k.box(cream, 0.25, 1.28, -0.24, 0.34, 0.16, 0.12, { rx: -0.1 });
  for (const s of [-1, 1]) { k.box(steel, 0.25 + s * 0.34, 0.6, 0.06, 0.05, 0.22, 0.4); k.box(dark, 0.25 + s * 0.34, 0.73, 0.06, 0.09, 0.05, 0.48); }
  k.box(steel, 0.25, 0.25, 0.52, 0.4, 0.05, 0.2); k.pole(steel, 0.25, 0.3, 0.42, 0.03, 0.3, { rx: 0.5 });
  k.box(wood, 0, 0.55, -0.78, 2.1, 0.92, 0.3); k.box(cream, 0, 1.03, -0.74, 2.2, 0.06, 0.42); k.box(wood, 0.1, 1.72, -0.86, 1.3, 1.34, 0.07); k.box(0xcfe9f0, 0.1, 1.72, -0.81, 1.14, 1.18, 0.03); [[-0.85, 0x3f9a8c], [-0.68, gold], [0.85, 0xef6a5a]].forEach(([x, c]) => { k.pole(c, x, 1.17, -0.72, 0.055, 0.22); k.pole(cream, x, 1.31, -0.72, 0.025, 0.07); });
  // The striped pole, on its own foot.
  k.pole(steel, -0.98, 0.14, 0.55, 0.2, 0.1); k.pole(steel, -0.98, 0.5, 0.55, 0.04, 0.7); k.pole(steel, -0.98, 0.88, 0.55, 0.16, 0.08); for (let i = 0; i < 9; i++) k.pole([cream, 0xc9473f, cream, 0x3a6db5][i % 4], -0.98, 0.965 + i * 0.09, 0.55, 0.125, 0.092); k.pole(steel, -0.98, 1.78, 0.55, 0.16, 0.08); k.ball(cream, -0.98, 1.92, 0.55, 0.13, 0.13, 0.13);
};

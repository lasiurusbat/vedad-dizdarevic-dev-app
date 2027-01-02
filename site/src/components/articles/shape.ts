/**
 * Geometry of the OIDC article's padlock, for Padlock.astro (which draws the denied state at build
 * time) and scripts/lock.ts (which moves it). The padlock lies on its side: keyhole on the left,
 * shackle on the right. Its left face is drawn in perspective, the key and the inside from the side.
 */
export interface Layout {
  width: number;
  height: number;
  /** Full-size fine detail; the phone layout has thinner lines and smaller corners. */
  large: boolean;
  /** Centre of the keyhole. */
  x: number;
  y: number;
  key: {
    /** Half the thickness of the shaft. */
    r: number;
    /** How far a tooth stands out, and how long it is. */
    tooth: number;
    length: number;
    /** The shaft's tip, past the teeth. */
    pin: number;
    bow: { x: number; r: number };
    collar: number;
    /** How far the key goes in. */
    into: number;
    font: number;
    name?: { x: number; font: number };
  };
  body: {
    /** Half the depth of the body: as thin as the keyhole allows. */
    depth: number;
    /** Of the rounded corners. */
    radius: number;
    above: number;
    below: number;
    right: number;
  };
  /** Distances in y are from the keyhole. The toe is the leg that comes free. */
  shackle: {
    heel: { x: number; y: number };
    toe: { x: number; y: number };
    bend: number;
    bendWidth: number;
    rod: number;
    /** How far it slides out. */
    lift: number;
  };
  /** The cam at the end of the barrel: its half height upright and after half a turn. */
  cam: { from: number; to: number; high: number; low: number };
  display: { x: number; y: number; width: number; height: number; font: number; pad: number };
  /** The subject under the key. */
  sent: { x: number; y: number; font: number; line: number };
}

export const WIDE: Layout = {
  width: 1298,
  height: 376,
  large: true,
  x: 560,
  y: 190,
  key: {
    r: 16,
    tooth: 50,
    length: 104,
    pin: 38,
    bow: { x: 112, r: 64 },
    collar: 170,
    into: 132,
    font: 19,
    name: { x: 318, font: 17 },
  },
  body: { depth: 26, radius: 40, above: 150, below: 150, right: 1048 },
  shackle: {
    heel: { x: 690, y: -118 },
    toe: { x: 940, y: 118 },
    bend: 1021,
    bendWidth: 112,
    rod: 30,
    lift: 122,
  },
  cam: { from: 704, to: 728, high: 32, low: 20 },
  display: { x: 750, y: 102, width: 248, height: 186, font: 18, pad: 16 },
  sent: { x: 48, y: 302, font: 18, line: 26 },
};

export const NARROW: Layout = {
  width: 376,
  height: 372,
  large: false,
  x: 118,
  y: 92,
  key: {
    r: 8,
    tooth: 30,
    length: 56,
    pin: 18,
    bow: { x: 25, r: 23 },
    collar: 46,
    into: 70,
    font: 11.5,
  },
  body: { depth: 14, radius: 18, above: 84, below: 208, right: 302 },
  shackle: {
    heel: { x: 196, y: -62 },
    toe: { x: 274, y: 54 },
    bend: 288,
    bendWidth: 45,
    rod: 13,
    lift: 30,
  },
  cam: { from: 200, to: 212, high: 16, low: 10 },
  display: { x: 140, y: 170, width: 150, height: 124, font: 11.2, pad: 7 },
  sent: { x: 2, y: 326, font: 13, line: 19 },
};

/** The perspective of the left face. */
export const SKEW_X = 0.62;
export const SKEW_Y = 0.22;

/** The subject as the display shows it; `id` marks the parts the old policy does not have. */
export const ROWS = [
  [
    { text: 'repo:octo-org', id: false },
    { text: '@123456', id: true },
  ],
  [
    { text: '/octo-repo', id: false },
    { text: '@456789', id: true },
  ],
  [{ text: ':ref:refs/heads/main', id: false }],
];
export const LETTERS = ROWS.flat().reduce((n, part) => n + part.text.length, 0);
/** Where the old policy and the subject part ways. */
const MATCHING = ROWS[0]![0]!.text.length;

/** Everything that moves, each from 0 to 1 except `read`, a number of letters. */
export interface State {
  /** The key: 0 at the keyhole, 1 all the way in, below 0 pulled back. */
  in: number;
  /** The keyhole's two slots. */
  slot: number;
  turn: number;
  lift: number;
  /** The shackle's free leg swings in. */
  swing: number;
  /** The teeth hit the lock. */
  hit: number;
  read: number;
}

export const DENIED: State = { in: 0, slot: 0, turn: 0, lift: 0, swing: 0, hit: 1, read: MATCHING };
export const ALLOWED: State = { in: 1, slot: 1, turn: 1, lift: 1, swing: 1, hit: 0, read: LETTERS };
export const OUTSIDE: State = { ...DENIED, in: -0.95, hit: 0, read: 0 };

export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;

export const barWidth = (l: Layout): number => l.display.width - (l.large ? 16 : 10);

/** SVG attributes and text for a state. */
export function frame(l: Layout, s: State) {
  const { x, y, key, shackle, cam } = l;
  const { r, tooth } = key;

  // The keyhole: a round hole, with a slot above and below it once the policy has the IDs.
  const hole = r + 2;
  const angle = Math.asin(Math.min(1, (r * 0.756) / hole));
  const hx = hole * Math.sin(angle);
  const hy = hole * Math.cos(angle);
  const slot = r + (tooth + 5) * s.slot;
  const arc = `A${hole} ${hole} 0 0 1`;
  const keyhole =
    s.slot < 0.02
      ? `M${-hole} 0a${hole} ${hole} 0 1 0 ${2 * hole} 0a${hole} ${hole} 0 1 0 ${-2 * hole} 0Z`
      : `M${-hx} ${-hy}V${-slot}H${hx}V${-hy}${arc} ${hx} ${hy}V${slot}H${-hx}V${hy}${arc} ${-hx} ${-hy}Z`;

  // The key in front of the lock: left of its face, and what shows in the keyhole. The rest of it
  // is seen through the body.
  const reach = r + tooth;
  const front =
    `M-900 -200H${x}V900H-900ZM${x - 1} ${y - hole}H${x + hole * SKEW_X * 0.62}V${y + hole + 2}H${x - 1}Z` +
    (s.slot > 0.9
      ? `M${x - 1} ${y - reach - 4}L${x + hx * SKEW_X - 1} ${y - reach}V${y + reach + 4}L${x - 1} ${y + reach}Z`
      : '');

  // A turning key seen from the side gets flat and comes back.
  const turned = Math.cos(s.turn * 2 * Math.PI);
  const flat = Math.abs(turned) < 0.06 ? 0.06 : turned;

  // The cam is low after half a turn; the latch rides on it and leaves the shackle's notch.
  const pulled = Math.abs(Math.sin(s.turn * Math.PI));
  const half = mix(cam.high, cam.low, pulled);
  const middle = (cam.from + cam.to) / 2;
  const latchHalf = (cam.to - cam.from) * 0.31;
  const latchTop =
    y + shackle.heel.y + shackle.rod / 2 - (l.large ? 10 : 5) + (cam.high - cam.low) * pulled;

  const out = s.lift * shackle.lift;
  const top = y + shackle.heel.y;
  const bottom = mix(y + shackle.toe.y, mix(top, y + shackle.toe.y, 0.56), s.swing);
  const bend = shackle.bend + out;
  const rod = (inset: number, rise = 0) =>
    `M${shackle.heel.x + out + inset} ${top - rise}H${bend}A${shackle.bendWidth + rise} ` +
    `${(bottom - top) / 2 + rise} 0 0 1 ${bend} ${bottom + rise}H${shackle.toe.x + out + inset}`;

  const open = s.lift > 0.5;
  const denied = s.hit > 0.5;
  const read = Math.round(s.read);

  return {
    keyhole,
    front,
    key: `translate(${s.in * key.into})`,
    turn: `translate(0 ${y}) scale(1 ${flat}) translate(0 ${-y})`,
    name: Math.max(0, turned),
    hit: s.hit,
    cam: `M${cam.from} ${y - half}H${cam.to}V${y + half}H${cam.from}Z`,
    latch: `M${middle - latchHalf} ${y - half}V${latchTop + 2}l2 -2H${middle + latchHalf - 2}l2 2V${y - half}Z`,
    notch: `translate(${out})`,
    rod: rod(0),
    rodFill: rod(1.8),
    rodLight: rod(8, shackle.rod * 0.22),
    missing: 1 - s.slot,
    added: s.slot,
    open,
    denied,
    read,
    progress: (barWidth(l) * s.read) / LETTERS,
    text: open
      ? 'Access allowed'
      : denied
        ? 'Access denied'
        : read
          ? `Reading ${read} of ${LETTERS}`
          : 'Insert the key',
  };
}

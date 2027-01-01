// Moves the OIDC article's padlock (Padlock.astro). CSP: only SVG attributes, text and classes
// change, never a style attribute. With reduced motion the states switch at once.
import {
  ALLOWED,
  DENIED,
  frame,
  mix,
  NARROW,
  OUTSIDE,
  type State,
  WIDE,
} from '../components/articles/shape';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
/** Speeds up until the key hits the lock. */
const rush = (t: number) => t * t;

type Step = [ms: number, to: Partial<State>, curve?: (t: number) => number];

const BUMP: Step[] = [
  [420, { in: 0, read: DENIED.read }, rush],
  [60, { hit: 1 }],
  [110, { in: -0.13 }],
  [120, { in: 0 }, rush],
  [80, { in: -0.05 }],
  [90, { in: 0 }, rush],
];
/** Pulls the key back, cuts the slots, and tries it again. */
const TO_ALLOWED: Step[] = [
  [90, { hit: 0 }],
  [380, { in: -0.55, read: 0 }],
  [420, { slot: 1 }],
  [1100, { in: 1, read: ALLOWED.read }],
  [200, {}],
  [420, { turn: 0.5 }],
  [320, { lift: 1 }],
  [400, { turn: 1 }],
  [380, { swing: 1 }],
];
const TO_DENIED: Step[] = [
  [300, { swing: 0 }],
  [350, { turn: 0.5 }],
  [260, { lift: 0 }],
  [330, { turn: 0 }],
  [650, { in: -0.55, read: 0 }],
  [380, { slot: 0 }],
  ...BUMP,
];

/** One <svg>. Looks its parts up once, because it draws on every frame. */
function drawing(svg: SVGSVGElement): (state: State) => void {
  const layout = svg.dataset.padlock === 'narrow' ? NARROW : WIDE;
  const all = (name: string) => [...svg.querySelectorAll(`[data-${name}]`)];
  const set = (name: string, attribute: string) => {
    const parts = all(name);
    return (value: string | number) =>
      parts.forEach((part) => part.setAttribute(attribute, String(value)));
  };
  const keyhole = set('keyhole', 'd');
  const front = set('front', 'd');
  const key = set('key', 'transform');
  const turn = set('turn', 'transform');
  const name = set('name', 'opacity');
  const hit = set('hit', 'opacity');
  const cam = set('cam', 'd');
  const latch = set('latch', 'd');
  const notch = set('notch', 'transform');
  const rod = set('rod', 'd');
  const rodFill = set('rod-fill', 'd');
  const rodLight = set('rod-light', 'd');
  const missing = set('missing', 'opacity');
  const added = set('added', 'fill-opacity');
  const progress = set('progress', 'width');
  const letters = all('letter');
  const [result] = all('result');

  return (state) => {
    const at = frame(layout, state);
    keyhole(at.keyhole);
    front(at.front);
    key(at.key);
    turn(at.turn);
    name(at.name);
    hit(at.hit);
    cam(at.cam);
    latch(at.latch);
    notch(at.notch);
    rod(at.rod);
    rodFill(at.rodFill);
    rodLight(at.rodLight);
    missing(at.missing);
    added(at.added);
    progress(at.progress);
    letters.forEach((letter, i) => letter.classList.toggle('read', i < at.read));
    result!.textContent = at.text;
    svg.classList.toggle('open', at.open);
    svg.classList.toggle('no', at.denied);
  };
}

/** Every padlock in `svgs` moves together. */
class LockPlayer {
  private state = { ...DENIED };
  private allowed = false;
  private run = 0;
  private draw: () => void;

  constructor(
    svgs: SVGSVGElement[],
    private speed = 1,
  ) {
    const drawings = svgs.map(drawing);
    this.draw = () => drawings.forEach((draw) => draw(this.state));
  }

  /** The key comes from outside and hits the lock. */
  enter(): void {
    if (reduced.matches) return;
    this.state = { ...OUTSIDE };
    this.draw();
    void this.play([[250, {}], ...BUMP]);
  }

  /** True once the result shows; false if another `show` took over, or it already showed. */
  async show(allowed: boolean): Promise<boolean> {
    if (allowed === this.allowed) return false;
    this.allowed = allowed;
    if (reduced.matches) {
      this.run++;
      this.state = { ...(allowed ? ALLOWED : DENIED) };
      this.draw();
      return true;
    }
    return this.play(allowed ? TO_ALLOWED : TO_DENIED);
  }

  private async play(steps: Step[]): Promise<boolean> {
    const run = ++this.run;
    for (const step of steps) if (!(await this.move(run, step))) return false;
    return true;
  }

  private move(run: number, [ms, to, curve = ease]: Step): Promise<boolean> {
    const from = { ...this.state };
    const keys = Object.keys(to) as (keyof State)[];
    return new Promise((done) => {
      let start: number | undefined;
      const tick = (now: number) => {
        if (run !== this.run) return done(false);
        start ??= now;
        const t = Math.min(1, ((now - start) * this.speed) / ms);
        for (const key of keys) this.state[key] = mix(from[key], to[key]!, curve(t));
        if (keys.length) this.draw();
        if (t < 1) requestAnimationFrame(tick);
        else done(true);
      };
      requestAnimationFrame(tick);
    });
  }
}

/** SubjectKey.astro: the key tries once; the button changes the policy and tries it again. */
export function initSubjectKey(root: HTMLElement): void {
  const svgs = [...root.querySelectorAll<SVGSVGElement>('[data-padlock]')];
  const player = new LockPlayer(svgs);
  const button = root.querySelector<HTMLButtonElement>('[data-toggle]')!;
  const status = root.querySelector<HTMLElement>('[data-status]')!;
  const say = (el: Element, what: 'denied' | 'checking' | 'allowed') => {
    for (const part of el.querySelectorAll<HTMLElement>('[data-say]'))
      part.hidden = part.dataset.say !== what;
  };
  let allowed = false;

  player.enter();
  // `ready` shows the key, now that it is outside; `moved` lets the display flash.
  svgs.forEach((svg) => svg.classList.add('ready', 'moved'));
  button.hidden = false;
  button.addEventListener('click', async () => {
    allowed = !allowed;
    const result = allowed ? 'allowed' : 'denied';
    say(button, result);
    if (!reduced.matches) say(status, 'checking');
    if (await player.show(allowed)) say(status, result);
  });
}

/**
 * KeyMark.astro: opens for someone pointing at, or focusing, the link around it. A touch screen has
 * nothing to point with, so there it opens once, when it is well in view.
 */
export function initKeyMark(svg: SVGSVGElement): void {
  // Someone pointing at a link does not wait four seconds for the result.
  const player = new LockPlayer([svg], 1.8);
  const link = svg.closest('a');
  if (window.matchMedia('(hover: none)').matches) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting) return;
        observer.disconnect();
        void player.show(true);
      },
      { threshold: 1, rootMargin: '0px 0px -15% 0px' },
    );
    observer.observe(svg);
    return;
  }
  for (const event of ['pointerenter', 'focus'])
    link?.addEventListener(event, () => void player.show(true));
  for (const event of ['pointerleave', 'blur'])
    link?.addEventListener(event, () => void player.show(false));
}

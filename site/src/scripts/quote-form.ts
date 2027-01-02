// Moves the two lines of type of the TXT record article (QuoteForm.astro). CSP: only SVG attributes
// and classes change, never a style attribute. With reduced motion the states switch at once.
import { LIFT, type Name, OPEN, type State, STATES } from '../components/articles/quote-state';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

type Step = [ms: number, to: Partial<State>];

class Form {
  private state: State = { ...STATES.imported };
  private name: Name = 'imported';
  private run = 0;
  private bars: Element[];
  private knurls: Element[];
  private gaps: Element[];

  constructor(
    private svg: SVGSVGElement,
    private speed = 1,
  ) {
    this.bars = [...svg.querySelectorAll('[data-bar]')];
    this.knurls = [...svg.querySelectorAll('[data-knurl]')];
    this.gaps = [...svg.querySelectorAll('[data-gap]')];
  }

  /** The bars close on the lines once, and stop at the quotes. */
  enter(): void {
    if (reduced.matches) return;
    this.state.bar = OPEN;
    this.draw();
    void this.play([
      [300, {}],
      [600, { bar: 0 }],
    ]);
  }

  /** True once the new state shows; false if another `show` took over, or it already showed. */
  async show(name: Name): Promise<boolean> {
    if (name === this.name) return false;
    this.name = name;
    const { bar, ...quotes } = STATES[name];
    if (reduced.matches) {
      this.run++;
      this.state = { ...STATES[name] };
      this.draw();
    } else {
      this.svg.classList.remove('even', 'uneven');
      if (
        !(await this.play([
          [320, { bar: OPEN }],
          [420, quotes],
          [480, { bar }],
        ]))
      )
        return false;
    }
    const even = name !== 'imported';
    this.svg.classList.toggle('even', even);
    this.svg.classList.toggle('uneven', !even);
    return true;
  }

  private draw(): void {
    const { stored, config, bar } = this.state;
    for (const el of this.bars) el.setAttribute('transform', `translate(${bar.toFixed(1)})`);
    // The wheel turns as the screw moves; its ridges repeat every 6 units.
    const turned = (((bar * 1.5) % 6) + 6) % 6;
    for (const el of this.knurls) el.setAttribute('transform', `translate(0 ${turned.toFixed(1)})`);
    for (const el of this.gaps) el.setAttribute('opacity', (stored * (1 - config)).toFixed(2));
    for (const [row, there] of [
      ['stored', stored],
      ['config', config],
    ] as const) {
      const el = this.svg.querySelector(`[data-quotes="${row}"]`)!;
      el.setAttribute('opacity', there.toFixed(2));
      el.setAttribute('transform', `translate(0 ${((there - 1) * LIFT).toFixed(1)})`);
    }
  }

  private async play(steps: Step[]): Promise<boolean> {
    const run = ++this.run;
    for (const step of steps) if (!(await this.move(run, step))) return false;
    return true;
  }

  private move(run: number, [ms, to]: Step): Promise<boolean> {
    const from = { ...this.state };
    const keys = Object.keys(to) as (keyof State)[];
    return new Promise((done) => {
      let start: number | undefined;
      const tick = (now: number) => {
        if (run !== this.run) return done(false);
        start ??= now;
        const t = Math.min(1, ((now - start) * this.speed) / ms);
        for (const key of keys) this.state[key] = from[key] + (to[key]! - from[key]) * ease(t);
        if (keys.length) this.draw();
        if (t < 1) requestAnimationFrame(tick);
        else done(true);
      };
      requestAnimationFrame(tick);
    });
  }
}

/** QuoteDemo.astro: the buttons choose the state, and the text below says what Terraform plans. */
function initDemo(root: HTMLElement, form: Form): void {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-show]')];
  root.querySelector<HTMLElement>('[data-controls]')!.hidden = false;
  form.enter();
  for (const button of buttons)
    button.addEventListener('click', async () => {
      const name = button.dataset.show as Name;
      for (const other of buttons)
        other.setAttribute('aria-pressed', other === button ? 'true' : 'false');
      if (!(await form.show(name))) return;
      for (const text of root.querySelectorAll<HTMLElement>('[data-say]'))
        text.hidden = text.dataset.say !== name;
    });
}

/** In a link to the article: the quotes go in for someone pointing at it, or once on a touch screen. */
function initMark(svg: SVGSVGElement, link: HTMLAnchorElement): void {
  const form = new Form(svg, 1.4);
  if (window.matchMedia('(hover: none)').matches) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry!.isIntersecting) return;
        observer.disconnect();
        void form.show('escaped');
      },
      { threshold: 1, rootMargin: '0px 0px -15% 0px' },
    );
    observer.observe(svg);
    return;
  }
  for (const event of ['pointerenter', 'focus'])
    link.addEventListener(event, () => void form.show('escaped'));
  for (const event of ['pointerleave', 'blur'])
    link.addEventListener(event, () => void form.show('imported'));
}

export function initQuoteForms(): void {
  for (const svg of document.querySelectorAll<SVGSVGElement>('[data-quote-form]')) {
    const root = svg.closest<HTMLElement>('[data-quote-demo]');
    const link = svg.closest('a');
    if (root) initDemo(root, new Form(svg));
    else if (link) initMark(svg, link);
  }
}

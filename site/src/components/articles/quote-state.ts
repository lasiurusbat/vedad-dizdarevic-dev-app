// The states of QuoteForm.astro, for the drawing and the script that moves it.

/** Width of one piece of type. */
export const UNIT = 46;
/** How far a piece is lifted out of its line before it is gone. */
export const LIFT = 30;

/** `stored` and `config`: 1 when that line has its quotes. `bar`: how far the bars are pushed in. */
export interface State {
  stored: number;
  config: number;
  bar: number;
}

/** 0 stops at the quotes, UNIT at the text between them. */
export const STATES = {
  imported: { stored: 1, config: 0, bar: 0 },
  escaped: { stored: 1, config: 1, bar: 0 },
  applied: { stored: 0, config: 0, bar: UNIT },
} satisfies Record<string, State>;

export type Name = keyof typeof STATES;

/** Bars clear of both lines, so that pieces can be lifted in and out. */
export const OPEN = -22;

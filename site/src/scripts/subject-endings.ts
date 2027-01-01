/** SubjectEndings.astro: buttons in place of the table. */
export function initEndings(root: HTMLElement): void {
  root.querySelector<HTMLElement>('[data-table]')!.hidden = true;
  root.querySelector<HTMLElement>('[data-picker]')!.hidden = false;
  const shown = root.querySelector<HTMLElement>('[data-shown]')!;
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-ending]')];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const b of buttons) b.setAttribute('aria-pressed', String(b === button));
      shown.textContent = button.dataset.ending!;
    });
  }
}

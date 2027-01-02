/** ArticleRail.astro: the current section is the last one whose heading is in the top 40%. */
export function initRail(rail: HTMLElement): void {
  const parts = [...rail.querySelectorAll<HTMLElement>('[data-part]')];
  const links = [...rail.querySelectorAll<HTMLAnchorElement>('a[data-parts]')];
  const headings = links.map((a) => document.getElementById(a.hash.slice(1))!);
  let current = -1;

  const update = () => {
    const line = window.innerHeight * 0.4;
    const index = Math.max(
      0,
      headings.findLastIndex((h) => h.getBoundingClientRect().top < line),
    );
    if (index === current) return;
    current = index;
    const lit = links[index]!.dataset.parts!.split(' ');
    parts.forEach((part, i) => part.classList.toggle('on', lit.includes(String(i))));
    links.forEach((link, i) => {
      if (i === index) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}

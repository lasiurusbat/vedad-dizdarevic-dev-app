import { expect, test } from '@playwright/test';

const ARTICLE = '/articles/github-actions-aws-oidc-immutable-subject/';

test('an article is an English-only article: no German twin, and the switch goes to the German home', async ({
  page,
}) => {
  await page.goto(ARTICLE);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  const hreflangs = await page.$$eval('link[rel="alternate"][hreflang]', (links) =>
    links.map((l) => l.getAttribute('hreflang')),
  );
  expect(hreflangs).toEqual(['en', 'x-default']);
  await expect(
    page.locator('header a[hreflang="de"], header a[lang="de"]').first(),
  ).toHaveAttribute('href', '/de/');
});

test('code blocks carry no inline styles (CSP) and wrap instead of hiding text on a phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(ARTICLE);
  const blocks = page.locator('.prose pre');
  expect(await blocks.count()).toBeGreaterThan(5);
  await expect(page.locator('.prose [style]')).toHaveCount(0);
  const hidden = await blocks.evaluateAll(
    (all) => all.filter((el) => el.scrollWidth > el.clientWidth).length,
  );
  expect(hidden).toBe(0);
});

test('outside links in an article open in a new tab', async ({ page }) => {
  await page.goto(ARTICLE);
  const links = page.locator('.prose a[href^="http"]');
  await expect(links).toHaveCount(3);
  for (const link of await links.all()) await expect(link).toHaveAttribute('target', '_blank');
});

test('the "this site" case study links to the article in both languages', async ({ page }) => {
  for (const path of ['/projects/this-site/', '/de/projects/this-site/']) {
    await page.goto(path);
    await expect(page.locator(`.prose a[href="${ARTICLE}"]`)).toHaveCount(1);
  }
});

for (const [path, name] of [
  ['/', 'Articles'],
  ['/de/', 'Artikel'],
] as const) {
  test(`${path}: the menu leads to the articles section, which links the article`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(path);
    await expect(
      page.locator('header').getByRole('link', { name, exact: true }).first(),
    ).toHaveAttribute('href', `${path}#articles`);
    await expect(page.locator(`#articles a[href="${ARTICLE}"]`)).toHaveCount(1);
  });
}

test('the key fits once the IDs are added to the policy, and the button goes back', async ({
  page,
}) => {
  await page.goto(ARTICLE);
  const key = page.locator('[data-subject-key]');
  await expect(key.getByText(/^Denied/)).toBeVisible();
  await key.getByRole('button', { name: 'Add the IDs to the policy' }).click();
  await expect(key.getByText(/^Allowed/)).toBeVisible();
  // The state class must not be a Tailwind utility: `fixed` took the drawing out of the page.
  await expect(key).toHaveCSS('position', 'static');
  await expect(key.getByText(/^Denied/)).toBeHidden();
  await key.getByRole('button', { name: 'Show the old policy' }).click();
  await expect(key.getByText(/^Denied/)).toBeVisible();
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`the key goes in and the lock opens only with the new policy (motion: ${reducedMotion})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto(ARTICLE);
    const root = page.locator('[data-subject-key]');
    const drawing = root.locator('[data-padlock="wide"]');
    const key = drawing.locator('[data-key]').first();
    const result = drawing.locator('[data-result]');
    // Denied: the key stands at the keyhole and the shackle is in.
    await expect(result).toHaveText('Access denied');
    await expect(key).toHaveAttribute('transform', /^translate\(-?0\)$/);
    await expect(drawing.locator('[data-notch]')).toHaveAttribute('transform', 'translate(0)');
    await expect(drawing.locator('[data-letter].read')).toHaveCount('repo:octo-org'.length);
    await root.getByRole('button').click();
    if (reducedMotion === 'no-preference') {
      await expect(root.getByText('Checking', { exact: true })).toBeVisible();
      await expect(result).toHaveText(/^Reading \d+ of 57$/);
    }
    await expect(result).toHaveText('Access allowed');
    await expect(key).toHaveAttribute('transform', 'translate(132)');
    await expect(drawing.locator('[data-notch]')).toHaveAttribute('transform', 'translate(122)');
    await expect(drawing.locator('[data-letter].read')).toHaveCount(57);
    // The drawing for phones shows the same state, without covering the wide one.
    await expect(root.locator('[data-padlock="narrow"]')).toBeHidden();
  });
}

for (const [path, scope] of [
  ['/', '#articles'],
  ['/projects/this-site/', '.prose'],
] as const) {
  test(`${path}: the padlock opens only for someone pointing at its link`, async ({ page }) => {
    await page.goto(path);
    const link = page.locator(`${scope} a[href="${ARTICLE}"]`);
    const mark = link.locator('svg');
    await link.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1000);
    await expect(mark).toHaveClass(/\bno\b/);
    await link.hover();
    await expect(mark).toHaveClass(/\bopen\b/);
    await page.mouse.move(0, 0);
    await expect(mark).toHaveClass(/\bno\b/);
  });
}

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('the padlock on the home page opens by itself once it is in view', async ({ page }) => {
    await page.goto('/');
    const mark = page.locator(`#articles a[href="${ARTICLE}"] svg`);
    await expect(mark).toHaveClass(/\bno\b/);
    await mark.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await expect(mark).toHaveClass(/\bopen\b/);
  });
});

test('the rail lights the parts the current section is about', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(ARTICLE);
  const lit = page.locator('[data-part].on');
  await expect(lit).toHaveText(['@123456', '@456789']);
  for (const [link, parts] of [
    ['Still not authorized?', [':ref:refs/…/main']],
    ['Don’t use a wildcard', ['repo:octo-org', '/octo-repo']],
  ] as const) {
    await page.locator('[data-rail]').getByRole('link', { name: link }).click();
    await expect(lit).toHaveText([...parts]);
    await expect(page.locator('[data-rail] a[aria-current]')).toHaveText(link);
  }
  await page.setViewportSize({ width: 800, height: 900 });
  await expect(page.locator('[data-rail]')).toBeHidden();
});

test('the picker shows how the subject ends for each kind of job', async ({ page }) => {
  await page.goto(ARTICLE);
  const endings = page.locator('[data-endings]');
  await expect(endings.locator('table')).toBeHidden();
  await endings.getByRole('button', { name: 'Pull request' }).click();
  await expect(endings.locator('.subject')).toHaveText(
    /^\s*repo:octo-org@123456\/octo-repo@456789\s*:pull_request\s*$/,
  );
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the endings are a table and no dead button shows', async ({ page }) => {
    await page.goto(ARTICLE);
    await expect(page.locator('[data-endings] table')).toBeVisible();
    await expect(page.locator('main button:visible')).toHaveCount(0);
  });
});

const TXT = '/articles/terraform-cloudflare-txt-record-quotes/';

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`both ways to end the TXT diff leave two equal lines (motion: ${reducedMotion})`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto(TXT);
    const root = page.locator('[data-quote-demo]');
    const svg = root.locator('[data-quote-form]');
    const quotes = (row: string) => svg.locator(`[data-quotes="${row}"]`);
    for (const [button, verdict, stored, config] of [
      ['Quotes escaped', 'No changes', /^1/, /^1/],
      ['Change applied', 'No changes', /^0/, /^0/],
      ['As imported', '1 to change', /^1/, /^0/],
    ] as const) {
      await root.getByRole('button', { name: button }).click();
      await expect(svg).toHaveClass(verdict === 'No changes' ? /\beven\b/ : /\buneven\b/);
      await expect(root.locator('.verdict:visible')).toHaveText(verdict);
      await expect(quotes('stored')).toHaveAttribute('opacity', stored);
      await expect(quotes('config')).toHaveAttribute('opacity', config);
    }
    await expect(page.locator('main [style]')).toHaveCount(0);
  });
}

test.describe('the TXT article without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows the imported record and no dead button', async ({ page }) => {
    await page.goto(TXT);
    await expect(page.locator('.verdict:visible')).toHaveText('1 to change');
    await expect(page.locator('main button:visible')).toHaveCount(0);
  });
});

test('the lines of type on the home page become equal only for someone pointing at the link', async ({
  page,
}) => {
  await page.goto('/');
  const link = page.locator(`#articles a[href="${TXT}"]`);
  const mark = link.locator('svg');
  await link.scrollIntoViewIfNeeded();
  await expect(mark).toHaveClass(/\buneven\b/);
  await link.hover();
  await expect(mark).toHaveClass(/\beven\b/);
  await page.mouse.move(0, 0);
  await expect(mark).toHaveClass(/\buneven\b/);
});

import { expect, test } from '@playwright/test';

import {
  expectNoHorizontalOverflow,
  gotoReady,
} from '../support/browser';

const routes = [
  '/en',
  '/en/about',
  '/en/projects',
  '/en/certifications',
  '/en/contact',
] as const;

for (const route of routes) {
  test(`keeps ${route} inside viewport`, async ({ page }) => {
    await gotoReady(page, route);

    await expectNoHorizontalOverflow(page);

    await page.getByRole('button', { name: 'Open menu' }).click();
    await expectNoHorizontalOverflow(page);

    const landmarks = [
      page.getByRole('navigation', { name: 'Menu', exact: true }),
      page.locator('main'),
    ];

    for (const [index, landmark] of landmarks.entries()) {
      await expect(landmark).toBeAttached();
      await expect(landmark).toBeVisible();

      await expect
        .poll(
          () =>
            landmark.evaluate((element) => {
              const rect = element.getBoundingClientRect();

              return rect.width > 0 && rect.height > 0;
            }),
          {
            message: `${route} landmark ${index} should settle with usable dimensions`,
          },
        )
        .toBe(true);

      const dimensions = await landmark.evaluate((element) => {
        const rect = element.getBoundingClientRect();

        return {
          width: rect.width,
          height: rect.height,
        };
      });

      expect(dimensions.width, `${route} landmark ${index} width`).toBeGreaterThan(0);
      expect(dimensions.height, `${route} landmark ${index} height`).toBeGreaterThan(0);
    }
  });
}

test('keeps page effects fixed to the viewport during scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.addInitScript(() => {
    Object.defineProperty(window.navigator, 'hardwareConcurrency', { get: () => 8 });
    Object.defineProperty(window.navigator, 'deviceMemory', { get: () => 8 });
  });

  for (const route of ['/en/about', '/en/projects', '/en/certifications', '/en/contact']) {
    await gotoReady(page, route);
    if (!(await page.evaluate(() => matchMedia('(pointer: fine)').matches))) {
      test.skip(true, 'The viewport canvas runs in the desktop effects mode.');
    }

    await page.evaluate(() => window.scrollTo({ top: 120, behavior: 'instant' }));
    await expect(page.locator('canvas[data-background-layer]')).toBeAttached();
    const layers = page.locator('[data-background-layer]');
    await expect.poll(() => layers.evaluateAll(elements => elements.every(element => {
      const rect = element.getBoundingClientRect();
      return !element.closest('.portfolio-route-view') &&
        rect.top === 0 && rect.bottom === window.innerHeight;
    }))).toBe(true);
  }
});

import { expect, test } from '@playwright/test';
import { gotoReady, maskedVisualOptions, prepareFullPageVisual, stabilizeVisualLayers } from '../support/browser';

test.beforeEach(async ({ page }) => {
  // Keep ambient effects consistent across Linux machines with different CPU counts.
  await page.addInitScript(() => {
    Object.defineProperty(window.navigator, 'hardwareConcurrency', { get: () => 4 });
  });
});

test('homepage desktop visual regression', async ({ page }) => {
  await gotoReady(page, '/en');
  await expect(page.locator('.hero-stat-value').getByText('2,400', { exact: true })).toBeVisible();
  await stabilizeVisualLayers(page);
  await expect(page).toHaveScreenshot('homepage-desktop.png', {
    ...maskedVisualOptions(page),
    maxDiffPixels: 100,
  });
});

test.describe('mobile visual regression', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('homepage mobile visual regression', async ({ page }) => {
    await gotoReady(page, '/en');
    await expect(page.locator('.hero-stat-value').getByText('2,400', { exact: true })).toBeVisible();
    await stabilizeVisualLayers(page);
    await expect(page).toHaveScreenshot('homepage-mobile.png', {
      ...maskedVisualOptions(page),
      maxDiffPixels: 100,
    });
  });
});

for (const [name, route] of [
  ['about', '/en/about'],
  ['projects', '/en/projects'],
  ['certifications', '/en/certifications'],
  ['contact', '/en/contact'],
] as const) {
  test(`${name} desktop visual regression`, async ({ page }) => {
    await gotoReady(page, route);
    await stabilizeVisualLayers(page);
    await prepareFullPageVisual(page);
    const options = maskedVisualOptions(page);
    await expect(page).toHaveScreenshot(`${name}-desktop.png`, {
      ...options,
      fullPage: true,
      // The project headings on About can vary slightly with Linux font rasterization.
      ...(name === 'about' ? { maxDiffPixels: 200 } : {}),
      ...(name === 'projects' ? { maxDiffPixels: 300 } : {}),
      // The shared header's icon edges can vary slightly across Linux runners.
      ...(name === 'certifications' || name === 'contact' ? { maxDiffPixels: 64 } : {}),
    });
  });
}

test('navigation region visual regression', async ({ page }) => {
  await gotoReady(page, '/en/about');
  await stabilizeVisualLayers(page);
  await page.getByRole('button', { name: 'Open menu' }).click();
  await expect(page.getByRole('navigation', { name: 'Menu', exact: true })).toHaveScreenshot('navigation.png', {
    animations: 'disabled',
    // Cover minor differences in SVG antialiasing across Linux runners.
    maxDiffPixels: 32,
  });
});

test('project card region visual regression', async ({ page }) => {
  await gotoReady(page, '/en/projects');
  await stabilizeVisualLayers(page);
  const card = page.getByRole('button', { name: 'README: qa-showcase' }).locator('xpath=ancestor::article[1]');
  await expect(card).toBeVisible();
  await expect(card).toHaveScreenshot('project-card.png', {
    animations: 'disabled',
    // The icon's antialiasing varies by capture pass; keep tolerance below
    // one visual glyph instead of masking the component region.
    maxDiffPixels: 200,
  });
});

import { expect, test } from '@playwright/test';
import { gotoReady } from '../support/browser';

test('loads the animated coding session on approach without a click', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 });
  const readmePath = '/api/github/repos/SobralCybersec/SobralCybersec/readme';
  const requests: string[] = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === readmePath) requests.push(request.url());
  });

  await gotoReady(page, '/en');
  expect(requests).toEqual([]);

  await page.locator('#live').scrollIntoViewIfNeeded();
  const preview = page.getByRole('img', { name: 'Live Coding Session' });
  await expect(preview).toBeVisible();
  await expect.poll(() => preview.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  expect(requests).toHaveLength(1);
});

test('keeps background motion available on lower-core devices', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window.navigator, 'hardwareConcurrency', { get: () => 4 });
  });

  await gotoReady(page, '/en');
  const rain = page.locator('.matrix-background');
  const particles = page.locator('.ambient-background__particles');
  await expect(rain).toBeVisible();
  await expect(particles).toHaveCSS('animation-name', 'ambient-rise');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(rain).toBeHidden();
  await expect(particles).toHaveCSS('animation-name', 'none');
});

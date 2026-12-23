import { expect, test } from '@playwright/test';

import {
  expectNoHorizontalOverflow,
  gotoReady,
} from '../support/browser';

test('main navigation reaches projects', async ({ page }) => {
  await gotoReady(page, '/en/about');

  const openMenu = page.getByRole('button', {
    name: 'Open menu',
  });

  if (await openMenu.isVisible()) {
    await openMenu.click();
  }

  const projectsLink = page
    .getByRole('link', {
      name: 'PROJECTS',
      exact: true,
    })
    .first();

  await expect(projectsLink).toBeVisible();

  await projectsLink.click();

  await expect(page).toHaveURL(/\/en\/projects\/?$/);

  const archive = page.locator('#project-archive');

  await expect(archive).toBeVisible();

  await expect(
    archive.getByRole('heading', {
      name: 'Latest Projects',
      exact: true,
    }),
  ).toBeVisible();
});

test.describe('mobile menu', () => {
  test.use({
    viewport: {
      width: 390,
      height: 844,
    },
  });

  test('opens and closes through primary navigation', async ({
    page,
  }) => {
    await gotoReady(page, '/en/about');

    const openMenu = page.getByRole('button', {
      name: 'Open menu',
    });

    await expect(openMenu).toBeVisible();

    await openMenu.click();

    await expect(
      page.getByRole('button', {
        name: 'Close menu',
      }),
    ).toBeVisible();

    const projectsLink = page.getByRole('link', {
      name: 'PROJECTS',
      exact: true,
    });

    await expect(projectsLink).toBeVisible();
    await projectsLink.focus();
    await page.keyboard.press('Escape');
    await expect(openMenu).toBeFocused();
    await expect(openMenu).toHaveAttribute('aria-expanded', 'false');

    await openMenu.click();
    await projectsLink.click();

    await expect(page).toHaveURL(/\/en\/projects\/?$/);

    await expect(
      page.locator('#project-archive'),
    ).toBeVisible();

    await expectNoHorizontalOverflow(page);
  });
});

test('project search filters visible cards', async ({ page }) => {
  await gotoReady(page, '/en/projects');

  const search = page.getByPlaceholder(
    'Search projects...',
  );

  await expect(search).toBeVisible();

  await search.fill('qa-showcase');

  await expect(
    page.getByRole('heading', {
      name: 'qa-showcase',
      exact: true,
    }),
  ).toBeVisible();

  await expect(
    page.getByRole('heading', {
      name: 'api-lab',
      exact: true,
    }),
  ).toHaveCount(0);

  await search.fill('no-such-project');

  await expect(
    page.getByText(
      'No projects found matching your criteria.',
      {
        exact: true,
      },
    ),
  ).toBeVisible();

  await expect(
    page.getByRole('heading', {
      name: 'qa-showcase',
      exact: true,
    }),
  ).toHaveCount(0);
});
test('shows the theme mascot and flags in the compact navigation', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await gotoReady(page, '/en');

  const mascot = page.locator('header a span[aria-hidden="true"]');
  await expect(mascot).toHaveCSS('background-image', /igris-64\.webp/);

  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.getByRole('button', { name: 'Toggle theme' }).click();
  await expect(mascot).toHaveCSS('background-image', /beru-64\.webp/);

  const language = page.getByRole('button', { name: 'Select language' });
  await expect(language.locator('img')).toHaveAttribute('src', '/images/flags/us.webp');
  await language.click();
  const portuguese = page.getByRole('button', { name: 'Português' });
  await expect(portuguese.locator('img')).toHaveAttribute('src', '/images/flags/br.webp');
  await expectNoHorizontalOverflow(page);
  await portuguese.click();
  await expect(page).toHaveURL(/\/pt\/?$/);
});

test('loads themed menu artwork only while open and respects reduced motion', async ({ page }) => {
  await gotoReady(page, '/en');
  const backdrop = page.locator('[data-menu-backdrop]');
  const gif = () => backdrop.evaluate(el => getComputedStyle(el, '::before').backgroundImage);
  await expect(backdrop).toHaveCount(0);

  await page.getByRole('button', { name: 'Open menu' }).click();
  await expect.poll(gif).toContain('menu-shadow.gif');
  await page.getByRole('button', { name: 'Toggle theme' }).click();
  await expect.poll(gif).toContain('menu-awakened.gif');

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(gif).toBe('none');
  await page.getByRole('button', { name: 'Close menu' }).click();
  await expect(backdrop).toHaveCount(0);
});

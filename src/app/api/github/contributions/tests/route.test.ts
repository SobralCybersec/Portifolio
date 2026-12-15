/** @jest-environment node */

import { GET } from '../route';

afterEach(() => jest.restoreAllMocks());

test.each([
  ['10,104 contributions', 10104],
  ['1 contribution', 1],
  ['0 contributions', 0],
])('reads %s from the public calendar heading', async (label, total) => {
  jest.spyOn(global, 'fetch').mockResolvedValue({ ok: true, text: async () => `
    <h2 tabindex="-1" id="js-contribution-activity-description" class="f4">
      ${label}
      in the last year
    </h2>
  ` } as Response);

  const response = await GET();

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ total });
});

test.each([200, 429])('reports unavailable data for GitHub status %i without a calendar', async (status) => {
  jest.spyOn(global, 'fetch').mockResolvedValue({
    ok: status === 200,
    status,
    text: async () => '<h2>Example page</h2>',
  } as Response);
  jest.spyOn(console, 'warn').mockImplementation(() => {});

  const response = await GET();

  expect(response.status).toBe(503);
  expect(await response.json()).toEqual({ total: null });
});

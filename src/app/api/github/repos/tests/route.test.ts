import { GET } from '../route';

global.fetch = jest.fn();

// Mock the route response
jest.mock('next/server', () => ({
  NextResponse: {
    json: (data: any, init?: { status?: number }) => ({
      json: async () => data,
      status: init?.status || 200,
      headers: new Map(),
      ok: (init?.status || 200) >= 200 && (init?.status || 200) < 300,
    }),
  },
}));

describe('/api/github/repos', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.GITHUB_TOKEN = 'test_token_123';
  });

  afterEach(() => {
    delete process.env.GITHUB_TOKEN;
  });

  it('returns repositories successfully', async () => {
    const mockRepos = [
      {
        id: 1,
        name: 'test-repo',
        description: 'Test',
        html_url: 'https://github.com/test/repo',
        stargazers_count: 10,
        forks_count: 5,
        language: 'TypeScript',
        topics: ['test'],
        homepage: null,
        owner: { login: 'test' },
      },
    ];

    // Mock all GitHub API calls (multiple usernames)
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({ ok: true, json: async () => mockRepos })
      .mockResolvedValueOnce({ ok: true, json: async () => [] });

    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toEqual([expect.objectContaining({ id: 1, name: 'test-repo' })]);
  });

  it('returns an empty list when GitHub is unavailable', async () => {
    (global.fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toEqual([]);
  });
});

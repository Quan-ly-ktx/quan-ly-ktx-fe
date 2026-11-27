import { afterEach, describe, expect, it, vi } from 'vitest';

describe('API_CONFIG', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it('defaults BASE_URL to empty string and TIMEOUT to 30000', async () => {
    vi.stubEnv('VITE_API_URL', '');
    vi.resetModules();
    const { API_CONFIG } = await import('./api.config');

    expect(API_CONFIG.BASE_URL).toBe('');
    expect(API_CONFIG.TIMEOUT).toBe(30000);
  });

  it('uses VITE_API_URL when configured for subpath deployment', async () => {
    vi.stubEnv('VITE_API_URL', '/dorm');
    vi.resetModules();
    const { API_CONFIG } = await import('./api.config');

    expect(API_CONFIG.BASE_URL).toBe('/dorm');
    expect(API_CONFIG.TIMEOUT).toBe(30000);
  });
});

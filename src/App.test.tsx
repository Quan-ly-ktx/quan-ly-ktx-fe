import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('App under the /dorm/ base path', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.resetModules();
    window.history.pushState({}, '', '/');
  });

  it('renders without stripping the subpath', async () => {
    vi.stubEnv('BASE_URL', '/dorm/');
    vi.resetModules();
    window.history.pushState({}, '', '/dorm/');

    const { default: App } = await import('./App');
    render(<App />);

    expect(screen.getByText('Mock Mode:')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/dorm/');
  });
});

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

describe('App routing with BASE_URL basename', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllEnvs();
    vi.resetModules();
    window.history.pushState({}, '', '/');
  });

  it('renders /login cleanly under /dorm/ basename without stripping the subpath', async () => {
    vi.stubEnv('BASE_URL', '/dorm/');
    vi.resetModules();
    window.history.pushState({}, '', '/dorm/login');

    const { default: App } = await import('./App');
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Chào mừng trở lại' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Đăng nhập vào hệ thống/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/dorm/login');
  });

  it('redirects /dorm/ root to /dorm/login under /dorm/ basename', async () => {
    vi.stubEnv('BASE_URL', '/dorm/');
    vi.resetModules();
    window.history.pushState({}, '', '/dorm/');

    const { default: App } = await import('./App');
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Chào mừng trở lại' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/dorm/login');
  });

  it('renders /login cleanly under root / basename', async () => {
    vi.stubEnv('BASE_URL', '/');
    vi.resetModules();
    window.history.pushState({}, '', '/login');

    const { default: App } = await import('./App');
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Chào mừng trở lại' })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');
  });
});

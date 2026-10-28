# Testing Guide

This project uses Vitest and React Testing Library for testing.

## Running Tests

- Run all tests: `pnpm test`
- Run tests in watch mode: `pnpm vitest`
- Run tests with coverage: `pnpm vitest run --coverage`

## Writing Tests

- Place component tests alongside components as `ComponentName.test.tsx` or in `src/test/`.
- Use `@testing-library/react` for rendering and user event simulation.
- Use `src/test/setup.ts` for environment setup and jest-dom matchers.

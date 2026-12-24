import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Só os testes de unidade; os de tests/e2e são do Playwright.
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});

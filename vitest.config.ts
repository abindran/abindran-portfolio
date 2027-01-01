import { getViteConfig } from 'astro/config';
import type { ViteUserConfig } from 'vitest/config';

const config: ViteUserConfig = {
  test: {
    include: ['tests/{unit,integration}/**/*.test.ts'],
    coverage: {
      include: ['src/**/*.ts', 'cms/files.ts', 'scripts/content-paths.ts', 'scripts/i18n-check.ts', 'scripts/pr-check.ts', 'scripts/spec-check.ts', 'scripts/versions.ts', 'worker/index.ts', 'SDD/_shared/scripts/skill-links.ts'],
      exclude: ['src/content.config.ts', 'src/loaders/content.ts', 'src/styles/**'],
      reporter: ['text'],
      reportsDirectory: 'node_modules/.vitest-coverage',
      thresholds: { branches: 80, functions: 90, lines: 90, statements: 90 },
    },
  },
};

/** Vitest configuration, which uses the Astro configuration of the site. */
export default getViteConfig(config);

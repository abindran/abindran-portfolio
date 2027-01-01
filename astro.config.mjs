// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import { cms } from './cms/integration.ts';
import { defaultLocale, locales } from './src/i18n/locales.ts';
import { titleFont } from './src/styles/fonts.ts';
import { paletteImporter } from './src/styles/palettes.ts';

// https://astro.build/config
export default defineConfig({
  site: 'https://abindran.com',
  integrations: [cms()],
  i18n: {
    defaultLocale,
    locales: [...locales],
  },
  fonts: [
    {
      ...titleFont,
      provider: fontProviders.local(),
      options: {
        variants: [
          {
            weight: 500,
            style: 'normal',
            src: ['@fontsource/source-serif-4/files/source-serif-4-latin-500-normal.woff2'],
          },
        ],
      },
    },
  ],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' },
      defaultColor: false,
    },
  },
  vite: {
    build: {
      cssTarget: ['chrome111', 'edge111', 'firefox114', 'safari16.4', 'ios16.4'],
    },
    css: {
      preprocessorOptions: {
        scss: {
          importers: [paletteImporter],
        },
      },
    },
  },
});

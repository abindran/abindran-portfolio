// @ts-check
import { defineConfig } from 'astro/config';
import { defaultLocale, locales } from './src/i18n/locales.ts';

// https://astro.build/config
export default defineConfig({ i18n: { defaultLocale, locales: [...locales] } });

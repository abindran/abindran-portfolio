import CMS from '@sveltia/cms';
import { createConfig } from './config.ts';

await CMS.init({ config: createConfig(import.meta.env.PROD) });

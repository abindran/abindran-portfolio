import { generate, presetDarkPalettes, presetPalettes } from '@ant-design/colors';
import type { Importer } from 'sass';

const moduleUrl = 'theme:palettes';
const errorColor = '#ff4d4f';

const sassMap = (palettes: Record<string, readonly string[]>): string =>
  `(${Object.entries(palettes)
    .map(([name, shades]) => `'${name}': (${shades.join(', ')})`)
    .join(', ')})`;

/** Gives SCSS the palettes of Ant Design as the maps `$light` and `$dark` with `@use 'theme:palettes'`. */
export const paletteImporter: Importer<'sync'> = {
  canonicalize: (url) => (url === moduleUrl ? new URL(url) : null),
  load: () => ({ contents: `$light: ${sassMap({ ...presetPalettes, error: generate(errorColor) })};\n$dark: ${sassMap({ ...presetDarkPalettes, error: generate(errorColor, { theme: 'dark' }) })};\n`, syntax: 'scss' }),
};

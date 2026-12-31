import { existsSync, globSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { lint } from '@google/design.md/linter';
import { compile } from 'sass';
import { parse } from 'yaml';
import { checkSkillLinks } from '../SDD/_shared/scripts/skill-links.ts';
import { titleFont } from '../src/styles/fonts.ts';
import { paletteImporter } from '../src/styles/palettes.ts';
import { isContentFolder } from './content-paths.ts';
import { checkSpecs } from './spec-check.ts';

const rootDocument = 'SDD/AI_ROOT.md';
const designDocument = 'SDD/design/DESIGN.md';
const globalStyles = 'src/styles/global.scss';
const examplePaths = new Set(['SKILL.md', 'about.astro', 'dist/', 'en/guides', 'index.md', 'node_modules/.playwright-results/', 'src/assets/illustrations/', 'src/env.d.ts', 'src/styles/_theme.scss']);
const pnpmCommands = new Set(['add', 'dlx', 'exec', 'import', 'install', 'remove', 'update', 'view', 'why']);
const skillFields = new Set(['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools']);
const rootFilePattern = /^\.?[\w-]+(?:\.[\w-]+)*\.(?:astro|json|md|mjs|scss|ts|yaml)$/;
const pathPattern = /^[\w.-][\w.@*-]*\/[\w./@*-]*$/;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

const readScripts = (): Set<string> => {
  const manifest: unknown = JSON.parse(readFileSync('package.json', 'utf8'));

  return new Set(isRecord(manifest) && isRecord(manifest['scripts']) ? Object.keys(manifest['scripts']) : []);
};

const captures = (text: string, pattern: RegExp): string[] => [...text.matchAll(pattern)].map((match) => match[1] ?? '');

const checkCommands = (text: string, scripts: Set<string>): string[] => {
  const scriptRuns = captures(text, /\bpnpm run ([\w:-]+)/g).filter((name) => !scripts.has(name));
  const codeBlocks = captures(text, /^```\w*\n([\s\S]*?)^```/gm).join('\n');
  const shortRuns = [...captures(text, /`pnpm ([a-z][\w:-]*)/g), ...captures(codeBlocks, /^pnpm ([a-z][\w:-]*)/gm)].filter((name) => name !== 'run' && !scripts.has(name) && !pnpmCommands.has(name));

  return [...scriptRuns, ...shortRuns].map((name) => `command "pnpm ${name}" is not a script in package.json`);
};

const pathExists = (path: string): boolean => (path.includes('*') ? globSync(path).length > 0 : existsSync(path));

const checkPaths = (file: string, text: string): string[] => {
  const mentioned = captures(text, /`([^`\n]+)`/g).filter((span) => pathPattern.test(span) || rootFilePattern.test(span));
  const missing = mentioned.filter((path) => !examplePaths.has(path) && !isContentFolder(path) && !pathExists(path));
  const links = captures(text, /\]\(([^)#\s]+)[^)]*\)/g).filter((link) => !/^[a-z]+:/.test(link));
  const broken = links.filter((link) => ![link, `${link}.md`].some((target) => existsSync(resolve(dirname(file), target))));

  return [...missing, ...broken].map((path) => `path "${path}" does not exist`);
};

const checkName = (name: unknown, folder: string): string[] => {
  if (typeof name !== 'string' || name.length > 64 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
    return ['name must be 1-64 lowercase letters, digits, or single hyphens'];
  }

  return name === folder ? [] : [`name "${name}" does not match its folder "${folder}"`];
};

const readHeader = (text: string): unknown => parse(/^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? '');

const checkSkill = (file: string, text: string, rootText: string): string[] => {
  const header = readHeader(text);

  if (!isRecord(header)) {
    return ['frontmatter is missing or invalid'];
  }

  const { name, description } = header;
  const validDescription = typeof description === 'string' && description.trim() !== '' && description.length <= 1024;
  const unknownFields = Object.keys(header).filter((field) => !skillFields.has(field));

  return [...checkName(name, basename(dirname(file))), ...(validDescription ? [] : ['description must be 1-1024 characters']), ...unknownFields.map((field) => `unknown frontmatter field "${field}"`), ...(rootText.includes(`\`${file}\``) ? [] : [`skill is not listed in ${rootDocument}`])];
};

const checkSkillSafely = (file: string, text: string, rootText: string): string[] => {
  try {
    return checkSkill(file, text, rootText);
  } catch {
    return ['frontmatter is not valid YAML'];
  }
};

const flatten = (prefix: string, tokens: unknown, format: (value: unknown, name: string) => string = String): [string, string][] => Object.entries(isRecord(tokens) ? tokens : {}).map(([name, value]) => [`--${prefix}-${name}`, format(value, name)]);

const fontValue = (style: unknown): string => {
  const { fontFamily, fontSize, fontWeight, lineHeight } = isRecord(style) ? style : {};

  return `${String(fontWeight)} ${String(fontSize)} / ${String(lineHeight)} ${fontFamily === titleFont.name ? `var(${titleFont.cssVariable})` : String(fontFamily)}`;
};

const motionValue = (motion: unknown): string => (isRecord(motion) ? `${String(motion['duration'])} ${String(motion['timingFunction'])}` : String(motion));

const documentedVariables = (): Map<string, string> => {
  const header = readHeader(readFileSync(designDocument, 'utf8'));
  const { colors, motion, rounded, shadows, spacing, typography } = isRecord(header) ? header : {};
  const { dark, light } = isRecord(colors) ? colors : {};
  const darkColors = isRecord(dark) ? dark : {};

  return new Map([...flatten('color', light, (value, name) => `light-dark(${String(value)}, ${String(darkColors[name])})`), ...flatten('font', typography, fontValue), ...flatten('spacing', spacing), ...flatten('rounded', rounded), ...flatten('shadow', shadows), ...flatten('motion', motion, motionValue)]);
};

const checkDesignTokens = (): string[] => {
  const { css } = compile(globalStyles, { importers: [paletteImporter] });
  const rootRules = captures(css, /^:root \{([^}]*)\}/gm).join('');
  const actual = new Map([...rootRules.matchAll(/(--[\w-]+): (.*);/g)].map((match) => [match[1] ?? '', match[2] ?? '']));
  const documented = documentedVariables();
  const names = new Set([...actual.keys(), ...documented.keys()]);

  return [...names].filter((name) => actual.get(name) !== documented.get(name)).map((name) => `${designDocument}: the token for "${name}" does not match the styles`);
};

const checkDesignFormat = (): string[] =>
  lint(readFileSync(designDocument, 'utf8'), { filePath: designDocument })
    .findings.filter(({ severity }) => severity !== 'info')
    .map(({ message, path }) => `${designDocument}: ${path === undefined ? '' : `${path}: `}${message}`);

const checkDesign = (): string[] => {
  try {
    return [...checkDesignFormat(), ...checkDesignTokens()];
  } catch (error) {
    return [`${designDocument}: ${error instanceof Error ? error.message : String(error)}`];
  }
};

const checkSkillFolders = (): string[] =>
  globSync('SDD/_shared/skills/*/')
    .filter((folder) => !existsSync(join(folder, 'SKILL.md')))
    .map((folder) => `${folder}: SKILL.md is missing`);

const checkSidebar = (): string[] => {
  const sidebar = existsSync('wiki/_Sidebar.md') ? readFileSync('wiki/_Sidebar.md', 'utf8') : '';

  return globSync('wiki/[!_]*.md')
    .filter((file) => !sidebar.includes(`](${basename(file, '.md')})`))
    .map((file) => `${file}: page is not listed in wiki/_Sidebar.md`);
};

const checkFiles = (pattern: string, scripts: Set<string>, rootText: string): string[] =>
  globSync(pattern)
    .sort((a, b) => a.localeCompare(b))
    .flatMap((file) => {
      const text = readFileSync(file, 'utf8');
      const skillProblems = basename(file) === 'SKILL.md' ? checkSkillSafely(file, text, rootText) : [];

      return [...checkCommands(text, scripts), ...checkPaths(file, text), ...skillProblems].map((problem) => `${file}: ${problem}`);
    });

const readFiles = (pattern: string): Map<string, string> => new Map(globSync(pattern).map((file) => [file.replaceAll('\\', '/'), readFileSync(file, 'utf8')]));

const report = (title: string, problems: string[]): void => {
  if (problems.length > 0) {
    process.stderr.write(`${title}\n${problems.map((problem) => `  ${problem}`).join('\n')}\n`);
  }
};

const run = (): void => {
  const scripts = readScripts();
  const rootText = readFileSync(rootDocument, 'utf8');
  const errors = [...checkFiles('SDD/**/*.md', scripts, rootText), ...checkSkillFolders(), ...checkSkillLinks('.'), ...checkDesign(), ...checkSpecs(readFiles('SDD/specs/**/*.*'), readFiles('tests/**/*.test.ts'))];
  const warnings = [...checkFiles('wiki/*.md', scripts, rootText), ...checkSidebar()];

  report('Warning: the wiki is out of date:', warnings);
  report('SDD is out of sync:', errors);

  if (errors.length > 0) {
    process.exitCode = 1;
  } else {
    process.stdout.write('SDD is in sync.\n');
  }
};

run();

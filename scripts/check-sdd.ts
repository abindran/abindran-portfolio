import { existsSync, globSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { parse } from 'yaml';

const rootDocument = 'SDD/AI_ROOT.md';
const examplePaths = new Set(['SKILL.md', 'about.astro', 'dist/', 'src/env.d.ts', 'src/styles/global.scss', 'src/styles/*.scss', 'src/styles/_theme.scss']);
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
  const missing = mentioned.filter((path) => !examplePaths.has(path) && !pathExists(path));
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

const checkSkill = (file: string, text: string, rootText: string): string[] => {
  const header: unknown = parse(/^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? '');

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

const report = (title: string, problems: string[]): void => {
  if (problems.length > 0) {
    process.stderr.write(`${title}\n${problems.map((problem) => `  ${problem}`).join('\n')}\n`);
  }
};

const run = (): void => {
  const scripts = readScripts();
  const rootText = readFileSync(rootDocument, 'utf8');
  const errors = [...checkFiles('SDD/**/*.md', scripts, rootText), ...checkSkillFolders()];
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

import { Ajv2020, type ErrorObject } from 'ajv/dist/2020.js';
import { parse } from 'yaml';
import schema from '../SDD/_shared/skills/sdd-feature-spec/assets/spec.schema.json' with { type: 'json' };

interface Criterion {
  id: string;
  status?: 'manual' | 'planned';
}

interface Spec {
  useCases: { criteria: Criterion[] }[];
}

interface LocatedCriterion extends Criterion {
  file: string;
}

interface SpecResult {
  criteria: LocatedCriterion[];
  problems: string[];
}

const testIdPattern = /['"`]([A-Z][A-Z0-9]*-\d+): /g;
const skippedTestPattern = /\b(?:describe|it|test)(?:\.\w+)*\.(?:skip|todo)\b/;
const isSpec = new Ajv2020({ allErrors: true, verbose: true }).compile<Spec>(schema);

const describeError = ({ instancePath, keyword, message, params, parentSchema }: ErrorObject): string => {
  const place = instancePath === '' ? 'the file' : instancePath.slice(1).replaceAll('/', '.');
  const hint: unknown = parentSchema?.['description'];

  if (keyword === 'additionalProperties') {
    return `${place} has the unknown field "${String(params['additionalProperty'])}"`;
  }

  return (keyword === 'pattern' || keyword === 'not') && typeof hint === 'string' ? `${place} is not valid. Expected: ${hint}` : `${place} ${message ?? 'is not valid'}`;
};

const parseSpec = (text: string): unknown => {
  try {
    return parse(text);
  } catch (error) {
    return error instanceof Error ? error : new Error(String(error));
  }
};

const readSpec = (file: string, text: string): SpecResult => {
  if (!file.endsWith('.yml')) {
    return { criteria: [], problems: [`${file}: a spec must be a .yml file`] };
  }

  const spec = parseSpec(text);

  if (spec instanceof Error) {
    return { criteria: [], problems: [`${file}: ${spec.message.split('\n')[0] ?? ''}`] };
  }

  if (!isSpec(spec)) {
    return { criteria: [], problems: (isSpec.errors ?? []).map((error) => `${file}: ${describeError(error)}`) };
  }

  return { criteria: spec.useCases.flatMap(({ criteria }) => criteria.map((criterion) => ({ ...criterion, file }))), problems: [] };
};

const checkTest = ({ file, id, status }: LocatedCriterion, isTested: boolean): string[] => {
  if (status === 'planned') {
    return isTested ? [`${file}: ${id} has a test, so remove "status: planned"`] : [];
  }

  return isTested || status === 'manual' ? [] : [`${file}: ${id} has no test`];
};

const checkCriterion = (criterion: LocatedCriterion, index: number, criteria: LocatedCriterion[], testedIds: Set<string>): string[] => {
  const { file, id } = criterion;
  const prefix = (file.split('/').at(-1) ?? '')
    .replace(/\.yml$/, '')
    .replaceAll('-', '')
    .toUpperCase();

  return [...(id.startsWith(`${prefix}-`) ? [] : [`${file}: ${id} must start with "${prefix}-"`]), ...(criteria.findIndex((other) => other.id === id) === index ? [] : [`${file}: ${id} is used twice`]), ...checkTest(criterion, testedIds.has(id))];
};

/** Reports specs that do not match their schema, criteria that have no test or are planned although they have one, and tests that are skipped or name an unknown criterion. Both parameters map a file path to its text. */
export const checkSpecs = (specs: Map<string, string>, tests: Map<string, string>): string[] => {
  const results = [...specs].map(([file, text]) => readSpec(file, text));
  const criteria = results.flatMap((result) => result.criteria);
  const problems = results.flatMap((result) => result.problems);

  if (problems.length > 0) {
    return problems;
  }

  const knownIds = new Set(criteria.map(({ id }) => id));
  const mentions = [...tests].flatMap(([file, text]) => [...new Set([...text.matchAll(testIdPattern)].map((match) => match[1] ?? ''))].map((id) => ({ file, id })));
  const testedIds = new Set(mentions.map(({ id }) => id));

  return [...criteria.flatMap((criterion, index) => checkCriterion(criterion, index, criteria, testedIds)), ...mentions.filter(({ id }) => !knownIds.has(id)).map(({ file, id }) => `${file}: ${id} is not in SDD/specs/`), ...[...tests].filter(([, text]) => skippedTestPattern.test(text)).map(([file]) => `${file}: a test is skipped`)];
};

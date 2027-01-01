const steps = ['major', 'minor', 'patch'] as const;

/** Which number of a version goes up. */
export type VersionStep = (typeof steps)[number];

const parseVersion = (tag: string): number[] | undefined => (/^v\d+\.\d+\.\d+$/.test(tag) ? tag.slice(1).split('.').map(Number) : undefined);

const compareVersions = (first: string, second: string): number => first.localeCompare(second, 'en', { numeric: true });

/** Whether a text names a step. */
export const isVersionStep = (value: string): value is VersionStep => steps.some((step) => step === value);

/** Finds the highest version among the Git tags, such as `v1.10.0`. */
export const findLatestVersion = (tags: string[]): string | undefined =>
  tags
    .filter((tag) => parseVersion(tag) !== undefined)
    .sort(compareVersions)
    .at(-1);

/** The version after `latest`, which starts at `v1.0.0`. */
export const getNextVersion = (latest: string | undefined, step: VersionStep): string => {
  const [major = 0, minor = 0, patch = 0] = latest === undefined ? [] : (parseVersion(latest) ?? []);
  const versions: Record<VersionStep, string> = { major: `v${String(major + 1)}.0.0`, minor: `v${String(major)}.${String(minor + 1)}.0`, patch: `v${String(major)}.${String(minor)}.${String(patch + 1)}` };

  return latest === undefined ? 'v1.0.0' : versions[step];
};

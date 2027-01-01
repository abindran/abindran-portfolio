import { createHash } from 'node:crypto';
import type { Page, Route } from '@playwright/test';
import { z } from 'astro/zod';

type Files = Map<string, Buffer>;
type Json = Record<string, unknown>;

interface Commit {
  files: Files;
  message: string;
  sha: string;
}

interface PullRequest {
  autoMerge: boolean;
  base: string;
  body: string;
  branch: string;
  isDraft: boolean;
  labels: string[];
  merged: boolean;
  number: number;
  state: 'CLOSED' | 'OPEN';
  title: string;
}

type RestHandler = (id: string, body: z.infer<typeof restBodySchema>) => [number, unknown];

const commitInputSchema = z.object({
  branch: z.object({ branchName: z.string() }),
  expectedHeadOid: z.string(),
  fileChanges: z.object({ additions: z.array(z.object({ contents: z.string(), path: z.string() })), deletions: z.array(z.object({ path: z.string() })) }),
  message: z.object({ headline: z.string() }),
});

const refInputSchema = z.object({ name: z.string(), oid: z.string() });
const pullRequestInputSchema = z.object({ pullRequestId: z.coerce.number() });
const variablesSchema = z.object({ branch: z.string().default('main'), expression: z.string().optional(), input: z.unknown().optional(), number: z.number().optional() });
const querySchema = z.object({ query: z.string(), variables: variablesSchema });
const restBodySchema = z.object({ body: z.string().default(''), draft: z.boolean().default(false), head: z.string().default(''), labels: z.array(z.string()).default([]), state: z.string().default('open'), title: z.string().default('') });

/** The result of the checks of every pull request on the simulated GitHub. */
export type CheckState = 'FAILURE' | 'PENDING' | 'SUCCESS';

const date = '2026-01-01T00:00:00Z';
const mainBranch = 'main';
const noReviews = { comments: { nodes: [] }, reviewRequests: { nodes: [] }, reviewThreads: { nodes: [] }, reviews: { nodes: [], pageInfo: { hasPreviousPage: false } } };
const repositoryName = 'abindran/abindran-portfolio';
const user = { avatar_url: '', email: 'owner@example.com', html_url: 'https://github.com/owner', id: 1, login: 'owner', name: 'Owner' };

const hash = (data: Buffer): string =>
  createHash('sha1')
    .update(`blob ${String(data.length)}\0`)
    .update(data)
    .digest('hex');

const toBlob = (data: Buffer): Json => {
  const isBinary = data.includes(0);

  return { byteSize: data.length, isBinary, isTruncated: false, oid: hash(data), text: isBinary ? null : data.toString('utf8') };
};

const toBranchName = (ref: string): string => ref.replace('refs/heads/', '');

const listChanges = (before: Files, after: Files): { filename: string; status: string }[] => {
  const added = [...after].filter(([path, data]) => before.get(path)?.equals(data) !== true).map(([path]) => ({ filename: path, status: before.has(path) ? 'modified' : 'added' }));
  const removed = [...before.keys()].filter((path) => !after.has(path)).map((path) => ({ filename: path, status: 'removed' }));

  return [...added, ...removed];
};

/** A GitHub that exists only in the test. It holds the repository of the site, and refuses commits to `main` without a pull request, as the real one does. */
export class SimulatedGitHub {
  /** The requests that the simulation does not know. Look here first when a test fails after an update of the CMS. */
  readonly unknownRequests: string[] = [];
  private checks: CheckState;
  private readonly branches = new Map<string, Commit>();
  private readonly commits = new Map<string, Commit>();
  private readonly pullRequests: PullRequest[] = [];

  private readonly restHandlers: Record<string, RestHandler | undefined> = {
    'DELETE git/refs/heads': (id) => [200, this.branches.delete(id)],
    'GET compare': (id) => {
      const [base = '', head = ''] = id.split('...');

      return [200, { files: listChanges(this.readFiles(base), this.readFiles(head)) }];
    },
    'GET git/trees': (id) => [200, { tree: [...this.readFiles(id)].map(([path, data]) => ({ mode: '100644', path, sha: hash(data), size: data.length, type: 'blob' })), truncated: false }],
    'GET pulls': (id) => [200, this.describe(Number(id))],
    'GET repository': () => [200, { owner: { type: 'User' }, permissions: { pull: true, push: true }, private: false }],
    'GET user': () => [200, user],
    'PATCH issues': (id, { labels }) => this.setLabels(Number(id), labels),
    'PATCH pulls': (id, { state }) => {
      this.findPullRequest(Number(id)).state = state === 'closed' ? 'CLOSED' : 'OPEN';

      return [200, this.describe(Number(id))];
    },
    'POST issues/labels': (id, { labels }) => this.setLabels(Number(id), labels),
    'POST pulls': (_id, { body, draft, head, title }) => {
      const number = this.pullRequests.length + 1;

      this.pullRequests.push({ autoMerge: false, base: this.find(mainBranch)?.sha ?? '', body, branch: head, isDraft: draft, labels: [], merged: false, number, state: 'OPEN', title });

      return [201, this.describe(number)];
    },
    'PUT pulls/merge': (id) => this.tryMerge(this.findPullRequest(Number(id))),
  };

  constructor(files: Record<string, string>, checks: CheckState = 'SUCCESS') {
    this.checks = checks;
    this.commit(mainBranch, new Map(Object.entries(files).map(([path, text]) => [path, Buffer.from(text)])), 'Start');
  }

  /** Answers every request that the page sends to GitHub. */
  async connect(page: Page): Promise<void> {
    await page.route('https://api.github.com/**', async (route) => this.answer(route));
  }

  /** Ends the running checks, and merges the pull requests that waited for them to pass. */
  finishChecks(checks: CheckState): void {
    this.checks = checks;

    for (const pullRequest of this.openPullRequests().filter(({ autoMerge }) => autoMerge && checks === 'SUCCESS')) {
      this.merge(pullRequest);
    }
  }

  /** Lists the branches of the pull requests that are open. */
  listDrafts(): string[] {
    return this.openPullRequests().map(({ branch }) => branch);
  }

  /** Whether a pull request waits to be merged once its checks pass. */
  hasWaitingMerge(): boolean {
    return this.openPullRequests().some(({ autoMerge }) => autoMerge);
  }

  /** Reads one file as text from a branch, or returns `undefined` if it does not exist. */
  readText(path: string, branch: string = mainBranch): string | undefined {
    return this.branches.get(branch)?.files.get(path)?.toString('utf8');
  }

  private openPullRequests(): PullRequest[] {
    return this.pullRequests.filter(({ state }) => state === 'OPEN');
  }

  private commit(branch: string, files: Files, message: string): Commit {
    const commit = {
      files,
      message,
      sha: createHash('sha1')
        .update(`commit ${String(this.commits.size)}`)
        .digest('hex'),
    };

    this.commits.set(commit.sha, commit);
    this.branches.set(branch, commit);

    return commit;
  }

  private readFiles(ref: string): Files {
    return this.find(ref)?.files ?? new Map<string, Buffer>();
  }

  private setLabels(number: number, labels: string[]): [number, unknown] {
    this.findPullRequest(number).labels = labels;

    return [200, []];
  }

  private tryMerge(pullRequest: PullRequest): [number, unknown] {
    if (pullRequest.isDraft || this.checks !== 'SUCCESS') {
      return [405, { message: 'Required status checks have not passed.' }];
    }

    this.merge(pullRequest);

    return [200, { merged: true }];
  }

  private find(ref: string): Commit | undefined {
    return this.commits.get(ref) ?? this.branches.get(toBranchName(ref));
  }

  private findPullRequest(number: number): PullRequest {
    const pullRequest = this.pullRequests[number - 1];

    if (pullRequest === undefined) {
      throw new Error(`Pull request ${String(number)} does not exist.`);
    }

    return pullRequest;
  }

  private merge(pullRequest: PullRequest): void {
    const files = new Map(this.readFiles(mainBranch));
    const head = this.readFiles(pullRequest.branch);

    for (const { filename } of listChanges(this.readFiles(pullRequest.base), head)) {
      const data = head.get(filename);

      if (data === undefined) {
        files.delete(filename);
      } else {
        files.set(filename, data);
      }
    }

    this.commit(mainBranch, files, pullRequest.title);
    Object.assign(pullRequest, { autoMerge: false, merged: true, state: 'CLOSED' });
  }

  private async answer(route: Route): Promise<void> {
    const request = route.request();
    const path = decodeURIComponent(new URL(request.url()).pathname);
    const text = request.postData() ?? '{}';
    const [status, body] = path === '/graphql' ? [200, this.answerGraphQL(querySchema.parse(JSON.parse(text)))] : this.answerRest(request.method(), path, restBodySchema.parse(JSON.parse(text)));

    await route.fulfill({ status, json: body });
  }

  private answerRest(method: string, path: string, body: z.infer<typeof restBodySchema>): [number, unknown] {
    const resource = path.replace(`/repos/${repositoryName}`, '/repository').replace('/repository/', '/');
    const [, collection = '', id = '', action = ''] = /^\/(user|repository|pulls|issues|compare|git\/trees|git\/refs\/heads)(?:\/(.+?))?(\/(?:merge|labels))?$/.exec(resource) ?? [];
    const handler = this.restHandlers[`${method} ${collection}${action}`];

    if (handler === undefined) {
      this.unknownRequests.push(`${method} ${path}`);

      return [404, { message: 'Not Found' }];
    }

    return handler(id, body);
  }

  private describe(number: number): Json {
    const { branch, labels, title } = this.findPullRequest(number);
    const repo = { full_name: repositoryName };

    return { base: { ref: mainBranch, repo }, created_at: date, head: { ref: branch, repo, sha: this.find(branch)?.sha }, html_url: `https://github.com/${repositoryName}/pull/${String(number)}`, id: number, labels: labels.map((name) => ({ name })), node_id: String(number), number, title, updated_at: date, user };
  }

  private answerGraphQL({ query, variables }: z.infer<typeof querySchema>): Json {
    if (variables.input === undefined) {
      const repository = this.readRepository(query, variables);

      return { data: { base: repository, fork: { id: 'repository', ref: { name: mainBranch } }, repository } };
    }

    if (query.includes('createCommitOnBranch')) {
      return this.createCommit(commitInputSchema.parse(variables.input));
    }

    return query.includes('createRef') ? this.createBranch(refInputSchema.parse(variables.input)) : this.updatePullRequest(query, pullRequestInputSchema.parse(variables.input));
  }

  private createBranch({ name, oid }: z.infer<typeof refInputSchema>): Json {
    const commit = this.find(oid);

    if (commit !== undefined) {
      this.branches.set(toBranchName(name), commit);
    }

    return { data: { createRef: { ref: { name } } } };
  }

  private updatePullRequest(query: string, { pullRequestId }: z.infer<typeof pullRequestInputSchema>): Json {
    const pullRequest = this.findPullRequest(pullRequestId);

    if (query.includes('PullRequestAutoMerge')) {
      pullRequest.autoMerge = query.includes('enablePullRequestAutoMerge');
    } else {
      pullRequest.isDraft = query.includes('convertPullRequestToDraft');
    }

    return { data: {} };
  }

  private createCommit({ branch: { branchName }, expectedHeadOid, fileChanges, message }: z.infer<typeof commitInputSchema>): Json {
    const head = this.find(branchName);

    if (branchName === mainBranch || head?.sha !== expectedHeadOid) {
      return { data: null, errors: [{ message: 'Changes must be made through a pull request.' }] };
    }

    const files = new Map(head.files);

    for (const { path } of fileChanges.deletions) {
      files.delete(path);
    }

    for (const { contents, path } of fileChanges.additions) {
      files.set(path, Buffer.from(contents, 'base64'));
    }

    const { sha } = this.commit(branchName, files, message.headline);
    const blobs = fileChanges.additions.map(({ contents }, index): [string, unknown] => [`file_${String(index)}`, { oid: hash(Buffer.from(contents, 'base64')) }]);

    return { data: { createCommitOnBranch: { commit: { committedDate: date, oid: sha, ...Object.fromEntries<unknown>(blobs) } } } };
  }

  private readRepository(query: string, { branch, expression, number }: z.infer<typeof variablesSchema>): Json {
    const ref = this.readRef(toBranchName(branch));
    const objects = [...query.matchAll(/(\w+_\d+):\s+object\((?:expression|oid): "([^"]*)"\)/g)].map(([, alias = '', target = '']): [string, unknown] => [alias, this.readObject(target)]);
    const refs = [...query.matchAll(/(\w+_\d+):\s+ref\(/g)].map(([, alias = '']): [string, unknown] => [alias, ref]);
    const drafts = this.openPullRequests().filter((pullRequest) => !query.includes('headRefName: $branch') || pullRequest.branch === toBranchName(branch));

    return {
      branchHead: ref,
      defaultBranchRef: { name: mainBranch },
      object: expression === undefined ? null : this.readObject(expression),
      pullRequest: number === undefined ? null : this.readPullRequest(this.findPullRequest(number)),
      pullRequests: { nodes: drafts.map((pullRequest) => this.readPullRequest(pullRequest)) },
      ref,
      ...Object.fromEntries<unknown>([...objects, ...refs]),
    };
  }

  private readRef(branch: string): Json | null {
    const commit = this.branches.get(branch);

    if (commit === undefined) {
      return null;
    }

    const author = { avatarUrl: '', email: user.email, name: user.name, user: { id: user.id, login: user.login } };
    const nodes = [{ author, authors: { nodes: [author] }, committedDate: date, message: commit.message, messageBody: '', messageHeadline: commit.message, oid: commit.sha }];

    return { name: branch, refUpdateRule: { viewerCanPush: branch !== mainBranch }, target: { history: { nodes }, oid: commit.sha } };
  }

  private readObject(target: string): Json | null {
    const separator = target.indexOf(':');

    if (separator === -1) {
      const data = [...this.commits.values()].flatMap(({ files }) => [...files.values()]).find((file) => hash(file) === target);

      return data === undefined ? null : toBlob(data);
    }

    const files = this.readFiles(target.slice(0, separator));
    const path = target.slice(separator + 1);
    const data = files.get(path);

    if (data !== undefined) {
      return toBlob(data);
    }

    const names = [...files.keys()].filter((file) => file.startsWith(`${path}/`)).map((file) => file.slice(path.length + 1));

    return names.length === 0 ? null : { entries: names.filter((name) => !name.includes('/')).map((name) => ({ mode: 0o10_0644, name })), oid: hash(Buffer.from(names.join())) };
  }

  private readPullRequest({ autoMerge, base, body, branch, isDraft, labels, merged, number, state, title }: PullRequest): Json {
    const head = this.find(branch);
    const changes = listChanges(this.readFiles(base), this.readFiles(branch));

    return {
      ...noReviews,
      author: { avatarUrl: '', databaseId: user.id, email: user.email, login: user.login, name: user.name },
      autoMergeRequest: autoMerge ? { enabledAt: date } : null,
      baseRefName: mainBranch,
      body,
      commits: { nodes: [{ commit: { statusCheckRollup: { state: this.checks } } }] },
      createdAt: date,
      files: { nodes: changes.map(({ filename, status }) => ({ changeType: status === 'removed' ? 'DELETED' : status.toUpperCase(), path: filename })) },
      headRefName: branch,
      headRefOid: head?.sha,
      id: String(number),
      isCrossRepository: false,
      isDraft,
      labels: { nodes: labels.map((name) => ({ name })) },
      merged,
      mergeStateStatus: this.checks === 'SUCCESS' ? 'CLEAN' : 'BLOCKED',
      number,
      state,
      title,
      updatedAt: date,
      url: `https://github.com/${repositoryName}/pull/${String(number)}`,
      viewerCanEnableAutoMerge: true,
    };
  }
}

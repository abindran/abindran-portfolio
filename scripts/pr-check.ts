const confirmedTestsPattern = /^\s*[-*] \[[xX]\] I ran `pnpm test` on my machine/m;

/** Whether the box under Testing is ticked in the description of a pull request. */
export const hasConfirmedTests = (description: string): boolean => confirmedTestsPattern.test(description);

/** The facts about a pull request that decide which checks it needs. */
export interface PullRequest {
  branch: string;
  files: string[];
  repository: string;
  source: string;
}

/** Whether a pull request is a draft that the CMS saved. It must change only content, so that no code skips the tests, and its branch must be in this repository, because anyone can name a branch of a copy. */
export const isCmsDraft = ({ branch, files, repository, source }: PullRequest): boolean => branch.startsWith('cms/') && source === repository && files.length > 0 && files.every((file) => file.startsWith('src/content/'));

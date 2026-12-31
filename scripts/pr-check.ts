const confirmedTestsPattern = /^\s*[-*] \[[xX]\] I ran `pnpm test` on my machine/m;

/** Whether the box under Testing is ticked in the description of a pull request. */
export const hasConfirmedTests = (description: string): boolean => confirmedTestsPattern.test(description);

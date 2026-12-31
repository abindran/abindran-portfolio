const contentFolderPattern = /^src\/content\/(?:(?:categories|posts|series)\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?)?$/;

/** Whether a path is a folder for blog content, which exists only while it holds an entry. */
export const isContentFolder = (path: string): boolean => contentFolderPattern.test(path);

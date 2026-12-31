const withoutSlash = (path: string): string => path.replace(/\/+$/, '');

/** The profiles of the owner that the footer links to. */
export const profiles = [
  // No I18N
  { name: 'GitHub', href: 'https://github.com/abindran' },
  // No I18N
  { name: 'LinkedIn', href: 'https://www.linkedin.com/in/abindran-r/' },
];

/** The `aria-current` value of a link: `page` on the page it opens, and `true` on a page below it. A link without a section, such as the home page, has no pages below it. */
export const getCurrent = (pathname: string, href: string, hasSection: boolean): 'page' | 'true' | undefined => {
  const [current, target] = [withoutSlash(pathname), withoutSlash(href)];

  if (current === target) {
    return 'page';
  }

  return hasSection && current.startsWith(`${target}/`) ? 'true' : undefined;
};

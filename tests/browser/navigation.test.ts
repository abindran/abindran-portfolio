import { expect, test } from './fixtures.ts';

const paths = ['/', '/blog/', '/blog/first-page/', '/blog/categories/guides/', '/blog/series/build-a-site/'];

test('SHARED-1: shows the same header and footer on every page', async ({ sitePage }) => {
  for (const path of paths) {
    await sitePage.open(path);
    await expect(sitePage.siteName).toBeVisible();
    await expect(sitePage.menuLinks).toHaveText(['Home', 'Blog']);
    await expect(sitePage.footerLinks).toHaveText(['GitHub', 'LinkedIn']);
  }
});

test('SHARED-2: links the header to the home page and the blog', async ({ page, sitePage }) => {
  await sitePage.open('/blog/first-page/');
  await sitePage.menuLink('Blog').click();
  await expect(page).toHaveURL('/blog/');
  await sitePage.menuLink('Home').click();
  await expect(page).toHaveURL('/');
  await expect(sitePage.siteName).toHaveAttribute('href', '/');
});

test('SHARED-3: marks the menu item of the current page', async ({ sitePage }) => {
  await sitePage.open('/');
  await expect(sitePage.menuLink('Home')).toHaveAttribute('aria-current', 'page');
  await expect(sitePage.menuLink('Blog')).not.toHaveAttribute('aria-current');
});

test('SHARED-3: marks the blog on a page inside it', async ({ sitePage }) => {
  await sitePage.open('/blog/first-page/');
  await expect(sitePage.menuLink('Blog')).toHaveAttribute('aria-current', 'true');
  await expect(sitePage.menuLink('Home')).not.toHaveAttribute('aria-current');
});

test('SHARED-4: offers a link that skips the header', async ({ blogPage, page }) => {
  await blogPage.goto();
  await expect(blogPage.skipLink).not.toBeInViewport();
  await page.keyboard.press('Tab');
  await expect(blogPage.skipLink).toBeFocused();
  await expect(blogPage.skipLink).toBeInViewport();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(blogPage.categoryLinks.first()).toBeFocused();
});

test('SHARED-13: helps a visitor who opens an address that does not exist', async ({ notFoundPage, page }) => {
  await notFoundPage.goto();
  await expect(notFoundPage.heading).toHaveText('Page not found');
  await expect(notFoundPage.siteName).toBeVisible();
  await expect(notFoundPage.footerLink('GitHub')).toBeVisible();
  await notFoundPage.homeLink.click();
  await expect(page).toHaveURL('/');
});

test('SHARED-14: tells search engines that an address does not exist', async ({ notFoundPage }) => {
  const response = await notFoundPage.goto();

  expect(response?.status()).toBe(404);
  expect(await notFoundPage.readSearchDetails()).toEqual({ address: undefined, robots: 'noindex' });
});

test('HOSTING-3: tells search engines the address of each page', async ({ sitePage }) => {
  for (const path of paths) {
    await sitePage.open(path);
    expect(await sitePage.readSearchDetails()).toEqual({ address: `https://abindran.com${path}`, robots: undefined });
  }
});

test('names the owner in the browser tab and heading of the home page', async ({ page, sitePage }) => {
  await sitePage.open('/');
  await expect(page).toHaveTitle('Abindran');
  await expect(sitePage.heading).toHaveText('Abindran');
});

test('offers an icon for browser tabs, older browsers, and iPhones', async ({ page, sitePage }) => {
  const types = { '/favicon.svg': 'image/svg+xml', '/favicon.ico': 'image/', '/apple-touch-icon.png': 'image/png' };

  await sitePage.open('/');
  expect(await sitePage.readIcons()).toEqual([
    { address: '/favicon.ico', use: 'icon' },
    { address: '/favicon.svg', use: 'icon' },
    { address: '/apple-touch-icon.png', use: 'apple-touch-icon' },
  ]);

  for (const [address, type] of Object.entries(types)) {
    const response = await page.request.get(address);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain(type);
  }
});

test('SHARED-12: links the footer to the profiles of the owner', async ({ sitePage }) => {
  await sitePage.open('/');
  await expect(sitePage.footerLink('GitHub')).toHaveAttribute('href', 'https://github.com/abindran');
  await expect(sitePage.footerLink('LinkedIn')).toHaveAttribute('href', 'https://www.linkedin.com/in/abindran-r/');
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('SHARED-5: shows every link of the header and footer', async ({ sitePage }) => {
    await sitePage.open('/');
    await expect(sitePage.menuLink('Home')).toBeVisible();
    await expect(sitePage.menuLink('Blog')).toBeVisible();
    await expect(sitePage.footerLink('GitHub')).toBeVisible();
    await expect(sitePage.footerLink('LinkedIn')).toBeVisible();
  });

  test('SHARED-11: hides the theme switch', async ({ sitePage }) => {
    await sitePage.open('/');
    await expect(sitePage.siteName).toBeVisible();
    await expect(sitePage.themeButton).toBeHidden();
  });
});

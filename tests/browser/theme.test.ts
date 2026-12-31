import { expect, test } from './fixtures.ts';
import type { SitePage } from './pages/site-page.ts';

const light = 'rgb(245, 245, 245)';
const dark = 'rgb(0, 0, 0)';

const expectBackground = async ({ body }: SitePage, color: string): Promise<void> => {
  await expect(body).toHaveCSS('background-color', color);
};

test.use({ colorScheme: 'light' });

test('SHARED-6: follows the device until a theme is chosen', async ({ page, sitePage }) => {
  await sitePage.open('/');
  await expectBackground(sitePage, light);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expectBackground(sitePage, dark);
});

test('SHARED-7: shows the chosen theme at once', async ({ sitePage }) => {
  await sitePage.open('/');
  await sitePage.chooseTheme('Dark');
  await expectBackground(sitePage, dark);
  await sitePage.chooseTheme('Light');
  await expectBackground(sitePage, light);
});

test('SHARED-8: keeps the chosen theme on other pages and after a reload', async ({ page, sitePage }) => {
  await sitePage.open('/');
  await sitePage.chooseTheme('Dark');
  await sitePage.menuLink('Blog').click();
  await expectBackground(sitePage, dark);
  await page.reload();
  await expectBackground(sitePage, dark);
});

test('SHARED-8: applies the chosen theme before the page is drawn', async ({ page, sitePage }) => {
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (document.querySelector('body') !== null) {
        document.documentElement.setAttribute('data-first-theme', document.documentElement.getAttribute('data-theme') ?? 'none');
        observer.disconnect();
      }
    }).observe(document, { childList: true, subtree: true });
  });
  await sitePage.open('/');
  await sitePage.chooseTheme('Dark');
  await page.reload();
  await expect(sitePage.root).toHaveAttribute('data-first-theme', 'dark');
});

test('SHARED-8: updates a page that the visitor returns to with the back button', async ({ page, sitePage }) => {
  await sitePage.open('/');
  await sitePage.menuLink('Blog').click();
  await sitePage.chooseTheme('Dark');
  await page.goBack();
  await expect(page).toHaveURL('/');
  await expectBackground(sitePage, dark);
});

test('SHARED-9: follows the device again when asked to', async ({ page, sitePage }) => {
  await sitePage.open('/');
  await sitePage.chooseTheme('Dark');
  await sitePage.chooseTheme('Device');
  await expectBackground(sitePage, light);
  await page.reload();
  await expectBackground(sitePage, light);
  await page.emulateMedia({ colorScheme: 'dark' });
  await expectBackground(sitePage, dark);
});

test('SHARED-10: uses the choice on the current page when it cannot be saved', async ({ page, sitePage }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get: () => {
        throw new Error('Storage is blocked');
      },
    });
  });
  await sitePage.open('/');
  await sitePage.chooseTheme('Dark');
  await expectBackground(sitePage, dark);
});

test('marks the current choice in the theme menu', async ({ sitePage }) => {
  await sitePage.open('/');
  await sitePage.themeButton.click();
  await expect(sitePage.themeOption('Device')).toHaveAttribute('aria-pressed', 'true');
  await sitePage.themeOption('Dark').click();
  await sitePage.themeButton.click();
  await expect(sitePage.themeOption('Dark')).toHaveAttribute('aria-pressed', 'true');
  await expect(sitePage.themeOption('Device')).toHaveAttribute('aria-pressed', 'false');
});

test('closes the theme menu with the Escape key', async ({ page, sitePage }) => {
  await sitePage.open('/');
  await sitePage.themeButton.press('Enter');
  await expect(sitePage.themeOption('Dark')).toBeVisible();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Escape');
  await expect(sitePage.themeOption('Dark')).toBeHidden();
  await expect(sitePage.themeButton).toBeFocused();
});

test('closes the theme menu when the visitor clicks elsewhere', async ({ sitePage }) => {
  await sitePage.open('/');
  await sitePage.themeButton.click();
  await expect(sitePage.themeOption('Dark')).toBeVisible();
  await sitePage.main.click();
  await expect(sitePage.themeOption('Dark')).toBeHidden();
});

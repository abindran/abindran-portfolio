import type { Locator, Page } from '@playwright/test';

/** What every page of the site has: the header, the footer, and the main content. */
export class SitePage {
  readonly page: Page;
  readonly root: Locator;
  readonly body: Locator;
  readonly heading: Locator;
  readonly main: Locator;
  readonly header: Locator;
  readonly footer: Locator;
  readonly siteName: Locator;
  readonly menuLinks: Locator;
  readonly footerLinks: Locator;
  readonly skipLink: Locator;
  readonly themeButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.root = page.locator('html');
    this.body = page.locator('body');
    this.main = page.getByRole('main');
    this.heading = this.main.getByRole('heading', { level: 1 });
    this.header = page.getByRole('banner');
    this.footer = page.getByRole('contentinfo');
    this.siteName = this.header.getByRole('link', { name: 'Abindran' });
    this.menuLinks = this.header.getByRole('navigation').getByRole('link');
    this.footerLinks = this.footer.getByRole('link');
    this.skipLink = page.getByRole('link', { name: 'Skip to content' });
    this.themeButton = this.header.getByRole('button', { name: 'Theme', exact: true });
  }

  menuLink(name: string): Locator {
    return this.menuLinks.and(this.page.getByRole('link', { name }));
  }

  footerLink(name: string): Locator {
    return this.footerLinks.and(this.page.getByRole('link', { name }));
  }

  /** Returns the address of every link on the page. */
  async readLinks(): Promise<string[]> {
    return this.page.getByRole('link').evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
  }

  /** Returns what the page tells search engines: its address, and whether to list it. */
  async readSearchDetails(): Promise<{ address: string | undefined; robots: string | undefined }> {
    return this.root.evaluate((root) => ({ address: root.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? undefined, robots: root.querySelector('meta[name="robots"]')?.getAttribute('content') ?? undefined }));
  }

  /** Returns the address of each icon that the page offers to browsers, phones, and search engines. */
  async readIcons(): Promise<{ address: string; use: string }[]> {
    return this.root.evaluate((root) => Array.from(root.querySelectorAll('link[rel$="icon"]'), (link) => ({ address: link.getAttribute('href') ?? '', use: link.getAttribute('rel') ?? '' })));
  }

  themeOption(name: string): Locator {
    return this.header.getByRole('button', { name, exact: true });
  }

  async open(path: string): Promise<void> {
    await this.page.goto(path);
  }

  async chooseTheme(name: string): Promise<void> {
    await this.themeButton.click();
    await this.themeOption(name).click();
  }
}

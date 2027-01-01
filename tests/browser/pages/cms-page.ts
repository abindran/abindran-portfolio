import type { Locator, Page } from '@playwright/test';
import type { SimulatedGitHub } from '../github.ts';

/** The kinds of content in the CMS, as its menu names them. */
export type Collection = 'Categories' | 'Posts' | 'Series';

const projectFolder = 'project';
const wholeForm = { width: 1280, height: 2400 };

/** The CMS at `/admin/`, working on a project folder that exists only in the browser. */
export class CmsPage {
  readonly page: Page;
  readonly deleteButton: Locator;
  readonly deleteDialog: Locator;
  readonly deletions: Locator;
  readonly drafts: Locator;
  readonly entries: Locator;
  readonly message: Locator;
  readonly saveButton: Locator;
  readonly saveDraftButton: Locator;
  readonly signInButton: Locator;
  readonly tokenButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.deleteDialog = page.getByRole('alertdialog');
    this.deleteButton = this.deleteDialog.getByRole('button', { name: 'Delete', exact: true });
    this.deletions = page.getByRole('list', { name: 'Pending Deletion' });
    this.drafts = page.getByRole('list', { name: 'Drafts' });
    this.entries = page.getByRole('grid', { name: 'Entries' });
    this.message = page.getByRole('alert');
    this.saveButton = page.getByRole('button', { name: 'Save', exact: true });
    this.saveDraftButton = page.getByRole('button', { name: 'Save Draft' });
    this.signInButton = page.getByRole('button', { name: /^Sign In with .*GitHub/ });
    this.tokenButton = page.getByRole('button', { name: 'Sign In Using Access Token' });
  }

  /** Opens the CMS and lets it work on a project folder with these files. */
  async open(files: Record<string, string>): Promise<void> {
    await this.goto();
    await this.page.evaluate(
      async ({ folder, project }) => {
        const root = await navigator.storage.getDirectory();
        const projectHandle = await root.getDirectoryHandle(folder, { create: true });

        for (const [path, text] of Object.entries(project)) {
          const names = path.split('/');
          const file = names.pop() ?? '';
          let parent = projectHandle;

          for (const name of names) {
            parent = await parent.getDirectoryHandle(name, { create: true });
          }

          const stream = await (await parent.getFileHandle(file, { create: true })).createWritable();

          await stream.write(text);
          await stream.close();
        }

        Object.assign(window, { showDirectoryPicker: async () => Promise.resolve(projectHandle) });
      },
      { folder: projectFolder, project: { '.git/HEAD': 'ref: refs/heads/main\n', ...files } },
    );
    await this.page.getByRole('button', { name: 'Work with Local Repository' }).click();
  }

  /** Opens the CMS and signs in to a simulated GitHub with a token that only the test knows. */
  async signIn(github: SimulatedGitHub): Promise<void> {
    await this.goto(github);
    await this.page.getByRole('button', { name: 'Sign In Using Access Token' }).click();
    await this.page.getByRole('textbox', { name: 'Personal Access Token' }).fill('test-token');
    await this.page.getByRole('button', { name: 'Sign In', exact: true }).click();
  }

  /** Reads every content file in the project folder. */
  async readFiles(): Promise<Map<string, Uint8Array>> {
    const files = await this.page.evaluate(async (folder) => {
      const found: [string, number[]][] = [];
      const root = await navigator.storage.getDirectory();

      const read = async (parent: FileSystemDirectoryHandle, path: string): Promise<void> => {
        for await (const [name, handle] of parent.entries()) {
          if (handle instanceof FileSystemDirectoryHandle) {
            await read(handle, `${path}${name}/`);
          } else if (handle instanceof FileSystemFileHandle) {
            found.push([`${path}${name}`, [...new Uint8Array(await (await handle.getFile()).arrayBuffer())]]);
          }
        }
      };

      await read(await root.getDirectoryHandle(folder), '');

      return found;
    }, projectFolder);

    return new Map(files.filter(([path]) => path.startsWith('src/')).map(([path, data]) => [path, Uint8Array.from(data)]));
  }

  /** Reads one file in the project folder as text, or returns `undefined` if it does not exist. */
  async readText(path: string): Promise<string | undefined> {
    const data = (await this.readFiles()).get(path);

    return data === undefined ? undefined : new TextDecoder().decode(data);
  }

  field(label: string): Locator {
    return this.page.getByRole('group', { name: new RegExp(`^“\\W*${label}\\W*” Field$`) }).last();
  }

  error(label: string): Locator {
    return this.field(label).getByRole('alert');
  }

  choices(label: string): Locator {
    return this.field(label).getByRole('radio');
  }

  choice(label: string, option: string): Locator {
    return this.field(label).getByRole('radio', { name: option });
  }

  async openCollection(collection: Collection): Promise<void> {
    await this.page.getByRole('treeitem', { name: new RegExp(`^${collection}`) }).click();
  }

  async startEntry(collection: Collection): Promise<void> {
    await this.openCollection(collection);
    await this.page.getByRole('button', { name: 'Create New Entry' }).click();
  }

  async startEntryFromDrafts(collection: Collection): Promise<void> {
    await this.page.getByRole('radio', { name: 'Contents' }).click();
    await this.startEntry(collection);
  }

  async openEntry(collection: Collection, title: string): Promise<void> {
    await this.openCollection(collection);
    await this.entries.getByRole('gridcell', { name: title, exact: true }).click();
  }

  async fillField(label: string, value: string): Promise<void> {
    await this.field(label)
      .getByRole(label === 'Position' ? 'spinbutton' : 'textbox', { name: label })
      .fill(value);
  }

  async writeText(text: string): Promise<void> {
    await this.page.getByRole('textbox', { name: 'Text', exact: true }).click();
    await this.page.keyboard.type(text);
  }

  async choose(label: string, option: string): Promise<void> {
    await this.choice(label, option).click();
  }

  async addTag(tag: string): Promise<void> {
    await this.field('Tags').getByRole('textbox').fill(tag);
  }

  /** Adds an optional group of fields, such as the cover image. */
  async addPart(label: string): Promise<void> {
    await this.page.getByRole('checkbox', { name: new RegExp(`^Add \\W*${label}\\W*$`) }).click();
  }

  /** Uploads an image, and waits until the form has it. Before that, the CMS refuses to save. */
  async chooseImage(file: string): Promise<void> {
    await this.field('Image').getByRole('button', { name: 'Browse' }).click();

    const dialog = this.page.getByRole('dialog', { name: 'Select Image' });
    const chooser = this.page.waitForEvent('filechooser');

    await dialog.getByRole('button', { name: 'Upload' }).click();
    await (await chooser).setFiles(file);
    await dialog.getByRole('button', { name: 'Insert' }).click();
    await this.field('Image').getByRole('button', { name: 'Replace Image' }).waitFor();
  }

  async startDelete(): Promise<void> {
    await this.page.getByRole('button', { name: 'Show Editor Options' }).click();
    await this.page.getByRole('menuitem', { name: 'Delete Entry' }).click();
  }

  async confirmDelete(): Promise<void> {
    await this.deleteButton.click();
  }

  /** The switch to the page with the drafts. It is missing when the CMS saves straight to files. */
  draftsTab(): Locator {
    return this.page.getByRole('radio', { name: 'Drafts' });
  }

  draftItems(): Locator {
    return this.drafts.getByRole('listitem');
  }

  fieldInput(label: string): Locator {
    return this.field(label).getByRole('textbox');
  }

  async openDrafts(): Promise<void> {
    await this.draftsTab().click();
  }

  async openDraft(title: string): Promise<void> {
    await this.drafts.getByRole('button', { name: title, exact: true }).click();
  }

  /** Discards the changes to a published entry. */
  async discardDraft(title: string): Promise<void> {
    await this.pick(this.drafts, title, 'Discard Changes');
    await this.confirm('Discard');
  }

  /** Discards an entry that was never published, which the CMS calls deleting it. */
  async discardNewDraft(title: string): Promise<void> {
    await this.pick(this.drafts, title, 'Delete Entry');
    await this.confirmDelete();
  }

  async publishDraft(title: string): Promise<void> {
    await this.pick(this.drafts, title, 'Publish Entry');
    await this.confirm('Publish');
  }

  async publishDeletion(title: string): Promise<void> {
    await this.pick(this.deletions, title, 'Delete Entry');
    await this.confirmDelete();
  }

  /** Opens the CMS. Blocks every website except the simulated GitHub. The window is tall enough for the whole form, because the CMS draws a field only once it is on screen. */
  async goto(github?: SimulatedGitHub): Promise<void> {
    await this.page.setViewportSize(wholeForm);
    await this.page.route(/^https?:\/\/(?!127\.0\.0\.1)/, async (route) => route.abort());
    await github?.connect(this.page);
    await this.page.goto('/admin/');
  }

  private async pick(list: Locator, title: string, action: string): Promise<void> {
    await list.getByRole('listitem').filter({ hasText: title }).getByRole('button', { name: action }).click();
  }

  private async confirm(action: string): Promise<void> {
    await this.page.getByRole('alertdialog').getByRole('button', { name: action, exact: true }).click();
  }
}

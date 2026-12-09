import { expect, Page, test } from '@playwright/test';

const BIO = 'E2E mocked bio text';

test.beforeEach(async ({ page }) => {
  // Keep tests off third-party services: stub the bio, block everything else
  // that isn't served by the container.
  const base = new URL(test.info().project.use.baseURL!);
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url());
    if (url.host === base.host) return route.continue();
    if (url.hostname === 'raw.githubusercontent.com') {
      return route.fulfill({
        status: 200,
        contentType: 'text/plain',
        body: BIO,
      });
    }
    return route.abort();
  });
  await page.goto('/');
  await expect(page.locator('#prompt')).toBeVisible();
});

const run = async (page: Page, command: string) => {
  const prompt = page.locator('#prompt');
  await prompt.fill(command);
  await prompt.press('Enter');
};

test('loads the banner and prompt', async ({ page }) => {
  await expect(page.getByText('aka Sierra Thacker')).toBeVisible();
  await expect(page.locator('#prompt')).toBeFocused();
});

test('help lists commands', async ({ page }) => {
  await run(page, 'help');
  await expect(page.getByText(/cowsay/)).toBeVisible();
  await expect(page.getByText(/gpg/).first()).toBeVisible();
});

test('about shows the bio', async ({ page }) => {
  await run(page, 'about');
  await expect(page.getByText(BIO)).toBeVisible();
});

test('gpg public prints the key from /PGP.txt', async ({ page }) => {
  await run(page, 'gpg public');
  await expect(
    page.getByText('-----BEGIN PGP PUBLIC KEY BLOCK-----'),
  ).toBeVisible();
});

test('history keeps commands typed while gpg is loading', async ({ page }) => {
  // Hold /PGP.txt so `echo keep` is entered before the key arrives.
  let release!: () => void;
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route('**/PGP.txt', async (route) => {
    await held;
    await route.continue();
  });

  await run(page, 'gpg public');
  await run(page, 'echo keep');
  await expect(page.getByText(/^keep$/)).toBeVisible();
  release();

  await expect(
    page.getByText('-----BEGIN PGP PUBLIC KEY BLOCK-----'),
  ).toBeVisible();
  await expect(page.getByText(/^keep$/)).toBeVisible();
});

test('unknown command shows not-found', async ({ page }) => {
  await run(page, 'definitelynotacommand');
  await expect(
    page.getByText('Command not found: definitelynotacommand'),
  ).toBeVisible();
});

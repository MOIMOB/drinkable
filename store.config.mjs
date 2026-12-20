// Store screenshots, generated from the real app by @moimob/store-kit (private repo MOIMOB/store-kit, cloned next to
// this one; run through scripts/store-kit.mjs). Only the maintainer runs these; the kit isn't needed to build, test
// or contribute. Offline app: the demo bar (resources/store/demo/demo.mjs) is seeded into the browser's storage
// before the app boots, the clock is pinned and Math.random is seeded, so every take shows the same cocktails.
import { DEMO_NOW, demoStorage, seededRandom } from './resources/store/demo/demo.mjs';

const RANDOM_SEED = 3;

/** Clicks the on-screen element with this exact text: the tab slider keeps off-screen copies of each list. */
async function tapOnScreen(page, text) {
  const box = await page.evaluate((t) => {
    const hit = [...document.querySelectorAll('p, span, div')].find((el) => {
      if (el.childElementCount > 0 || el.textContent.trim() !== t) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight;
    });
    const r = hit?.getBoundingClientRect();
    return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, text);
  if (!box) throw new Error(`"${text}" not on screen`);
  await page.mouse.click(box.x, box.y);
}

/** The cocktail dialog stays open across route changes: reload the route so the next screen starts clean. */
async function closeDialogs(page) {
  if ((await page.locator('ux-dialog-container').count()) === 0) return;
  await page.reload();
  await page.locator('ux-dialog-container').waitFor({ state: 'detached' });
  await page.waitForTimeout(1200);
}

export default ({ localStorageDemo }) => {
  const storageDemo = localStorageDemo({
    now: DEMO_NOW,
    storage: demoStorage,
    path: '/#/',
    ready: '[data-cy=ingredients-widget-title]',
  });
  return {
    app: { url: 'http://localhost:8080', slug: 'drinkable', startHint: 'Start it with `npm start`.' },
    // lang: the app's language; locale: the browser's; play / appStore: the store listing folders.
    languages: [{ lang: 'en', locale: 'en-US', play: 'en-US', appStore: 'en-US' }],
    theme: {
      font: { family: 'Nunito', file: 'node_modules/@fontsource-variable/nunito/files/nunito-latin-wght-normal.woff2' },
      paper: '#221e1c', // the app's base-100
      ink: '#ffffff',
      muted: '#a8a29e',
      accent: '#dc2626', // primary
      accent2: '#0891b2', // accent
    },

    // Seeded storage + pinned clock (store-kit) and repeatable random cocktails (here).
    demo: {
      ...storageDemo,
      async prepare(context, options) {
        await storageDemo.prepare(context, options);
        await context.addInitScript(seededRandom(RANDOM_SEED));
      },
    },

    // Store screenshots (numbered 1_home …), titles in resources/store/listing-plan.json.
    screens: [
      { path: '/#/', name: 'home' },
      {
        path: '/#/cocktails',
        name: 'from-ingredients',
        before: async ({ page }) => {
          await page.getByText('From Ingredients', { exact: true }).click();
          await page.getByText('Espresso Martini', { exact: true }).first().waitFor();
          await page.waitForTimeout(600);
        },
      },
      {
        path: '/#/cocktails',
        name: 'cocktail',
        statusBar: 'match',
        before: async ({ page }) => {
          await page.getByText('From Ingredients', { exact: true }).click();
          await page.waitForTimeout(600);
          await tapOnScreen(page, 'Espresso Martini');
          await page.getByText('Instructions', { exact: true }).first().waitFor();
          await page.waitForTimeout(600);
        },
      },
      { path: '/#/ingredients', name: 'ingredients', before: async ({ page }) => closeDialogs(page) },
      {
        path: '/#/user/shopping-lists',
        name: 'shopping-list',
        before: async ({ page }) => {
          await closeDialogs(page);
          await page.getByText('Weekend Party', { exact: true }).click();
          await page.waitForTimeout(600);
        },
      },
    ],
    screenshots: {
      devices: ['phone', 'tablet7', 'tablet10', 'iphone', 'ipad'],
      listingPlan: 'resources/store/listing-plan.json',
      // Drawn by store-kit: big title and subtitle aligned left above the device.
      frame: 'css',
      statusBar: { color: '#221e1c', text: '#ffffff' },
    },
  };
};

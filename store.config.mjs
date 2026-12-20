// Store screenshots, generated from the real app by @moimob/store-kit (private repo MOIMOB/store-kit, cloned next to
// this one; run through scripts/store-kit.mjs). Only the maintainer runs these; the kit isn't needed to build, test
// or contribute. Offline app: the demo bar (resources/store/demo/demo.mjs) is seeded into the browser's storage
// before the app boots, the clock is pinned and Math.random is seeded, so every take shows the same cocktails.
import { fileURLToPath } from 'node:url';
import { background, feature, foreground, icon, splash } from './resources/store/assets.mjs';
import { TAGLINE, banner, iconData, profile } from './resources/store/channel-art.mjs';
import { DEMO_NOW, demoStorage, seededRandom } from './resources/store/demo/demo.mjs';

const ROOT = fileURLToPath(new URL('.', import.meta.url));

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

    // The recorded flow (~25 s; App Store max 30): home, what you can make, a recipe, adding a bottle, the shopping
    // list. `mark` names the scenes the promo cuts between.
    video: {
      ready: async (page) => page.locator('[data-cy=ingredients-widget-title]').waitFor(),
      labels: { en: {} },
      flow: async ({ page, mark, pause, tap, type, scroll }) => {
        const nav = (name) => tap(page.locator(`[data-cy=nav-label-${name}]`));

        // 1. Home: what's in the bar, random picks.
        mark('home');
        await pause(900);
        await scroll(420, 1000);
        await pause(600);
        await scroll(-420, 800);
        await pause(400);

        // 2. Cocktails you can make from your bottles.
        await nav('cocktails');
        await pause(500);
        await tap(page.getByText('From Ingredients', { exact: true }));
        mark('cocktails');
        await pause(900);
        await scroll(500, 1100);
        await pause(500);
        await scroll(-500, 900);
        await pause(500);

        // 3. A recipe.
        await tapOnScreen(page, 'Espresso Martini');
        mark('recipe');
        await page.locator('[data-cy=cocktail-dialog]').waitFor();
        await pause(1200);
        await scroll(600, 1200);
        await pause(1000);
        await tap(page.locator('[data-cy=close-dialog]').first());
        await pause(500);

        // 4. Add a bottle to the bar.
        await nav('ingredients');
        mark('ingredients');
        await pause(600);
        const search = page.locator('[data-cy=add-ingredients-search]');
        await tap(search);
        await type(search, 'Pinea');
        await pause(500);
        await tap(page.locator('[data-cy=tag-pineapple-juice]'));
        await pause(500);
        await page.keyboard.press('Escape');
        await search.blur();
        await pause(700);

        // 5. The shopping list for the weekend.
        await nav('user');
        await pause(500);
        await tap(page.locator('[data-cy=menu-user-shopping-lists]'));
        await pause(500);
        await tap(page.getByText('Weekend Party', { exact: true }));
        mark('shopping');
        await pause(1000);
        await tap(page.locator('[data-cy=unshopped-ingredient-list] input.checkbox').first());
        await pause(1800);
      },
    },

    // Play / YouTube promo (1920 × 1080, ~23.6 s). Music: CC BY 4.0 – credit it where the video is published.
    promo: {
      // Music: store-kit's default track (~110 BPM, beat n at 0.27 + n × 0.5455 s). Cuts sit on beats; the outro on
      // the track's first strong cue (20.74 s). The poster is the settled outro.
      cuts: [0, 3.01, 6.28, 10.93, 14.2, 17.47, 20.74],
      duration: 23.6,
      poster: 22.8,
      // Which footage each scene plays ([from, to] in footage seconds, from the recorded marks) and how fast.
      scenes: (m) => [
        { kind: 'hook', from: 0, to: m.cocktails - 0.1, speed: 1.2 },
        { kind: 'reveal', from: m.cocktails, to: m.recipe - 0.1, speed: 1 },
        { kind: 'cocktails', from: m.cocktails, to: m.recipe - 0.1, speed: 1 },
        { kind: 'recipe', from: m.recipe + 0.1, to: m.ingredients - 0.1, speed: 1.2 },
        { kind: 'ingredients', from: m.ingredients + 0.1, to: m.shopping - 0.1, speed: 1.2 },
        { kind: 'shopping', from: m.shopping, to: m.end - 0.1, speed: 1 },
        { kind: 'outro', from: m.recipe + 1.2, to: m.recipe + 1.2, speed: 0 },
      ],
      brand: {
        name: 'Drinkable',
        url: '', // no website: the call to action says where to get it
        mark: (size) => `<img class="mark" width="${size}" height="${size}" src="${iconData(ROOT)}" alt="">`,
      },
      css: '#bg { background: none; } .mark { border-radius: 22%; }', // flat, no glow
      copy: {
        en: {
          hook: 'What can I make tonight?',
          reveal: TAGLINE + '.',
          cocktails: ['Your bar', 'Mix what you have.', 'See every drink your bottles can make.'],
          recipe: ['Recipes', 'Every step, every amount.', 'Nearly 200 cocktails, classics to new.'],
          ingredients: ['Ingredients', 'Track your bottles.', 'Add what you buy in seconds.'],
          shopping: ['Shopping lists', 'Plan the party.', 'Tick things off as you shop.'],
          outro: 'Free. No ads. No account.',
          cta: 'Get it on Google Play',
        },
      },
    },

    // YouTube channel art (resources/store/channel-art.mjs).
    channelArt: { profile, banner },
    // npm run assets: icon, adaptive layers, splash, Play feature graphic (then capacitor-assets).
    assets: { icon, foreground, background, splash, feature, splashBackground: '#221e1c' },
  };
};

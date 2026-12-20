// Demo bar for the store screenshots (store.config.mjs). Drinkable keeps everything in Capacitor Preferences, which on
// the web is localStorage with a `CapacitorStorage.` prefix: store-kit seeds it into a fresh browser before the app
// boots. No account, nothing online.

/** The clock the captures run at: outside December, so no seasonal snowflakes. */
export const DEMO_NOW = new Date('2026-06-12T18:00:00');

const pref = (key, value) => [`CapacitorStorage.${key}`, typeof value === 'string' ? value : JSON.stringify(value)];

// A well-stocked home bar (ids from src/data/ingredient-data.ts).
const HOME_BAR = [
  '1', // light rum
  '2', // lime juice
  '3', // simple syrup
  '4', // soda water
  '5', // mint
  '6', // gin
  '7', // tonic water
  '8', // vodka
  '10', // lemon juice
  '18', // tequila
  '24', // ginger beer
  '27', // angostura bitters
  '28', // bourbon whiskey
  '31', // dry vermouth
  '36', // campari
  '37', // sweet vermouth
  '38', // triple sec
  '42', // sugar
  '43', // coffee liqueur
  '64', // orange juice
  '80', // aperol
  '86', // prosecco
  '106', // lime
  '128', // espresso
];

/** A regular user: a stocked bar, a few favourites and a shopping list. */
export const demoStorage = () =>
  Object.fromEntries([
    pref('messuarement-system', 'Metric'),
    pref('settings', { drinkTypeFilter: 0, exploreWidgetState: 1, lastSelectedIngredientListId: 0 }),
    pref('ingredient-lists', [{ id: 0, name: 'My Bar', ingredients: HOME_BAR }]),
    // Favourites (ids from src/data/cocktail-data.ts): mojito, negroni, espresso martini, aperol spritz.
    pref(
      'cocktail-information',
      ['1', '16', '76', '96'].map((id) => ({ id, isFavorite: true })),
    ),
    pref('shopping-lists', [
      {
        id: 1,
        name: 'Weekend Party',
        ingredients: [
          { id: '26', shopped: true }, // pineapple juice
          { id: '25', shopped: false }, // coconut cream
          { id: '30', shopped: false }, // grenadine
          { id: '17', shopped: true }, // cranberry juice
        ],
      },
    ]),
  ]);

/**
 * Init script that makes Math.random repeatable (mulberry32), so the random cocktails on Home are the same in every
 * take. Runs on every page load, so each screen starts from the same sequence.
 */
export const seededRandom = (seed) => `(() => {
  let s = ${seed} >>> 0;
  Math.random = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
})();`;

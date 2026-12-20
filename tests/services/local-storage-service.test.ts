import { LocalStorageService, StorageKey } from 'services/local-storage-service';
import { expect } from '@jest/globals';
import { IngredientList } from 'domain/entities/ingredient-list';

describe('LocalStorageService', () => {
  let sut: LocalStorageService;

  beforeEach(async () => {
    sut = new LocalStorageService();
    await sut.initialize();
  });

  afterEach(() => {
    window.localStorage.clear();
  });

  test('No state. Get should not return undefined', () => {
    expect(sut.getCocktailInformation()).toBeTruthy();
    expect(sut.getCocktails()).toBeTruthy();
    expect(sut.getIngredientIds()).toBeTruthy();
    expect(sut.getIngredients()).toBeTruthy();
    expect(sut.getMessuarementSystem()).toBeTruthy();
    expect(sut.getSettings()).toBeTruthy();
    expect(sut.getWidgetOrder()).toBeTruthy();
  });

  test('KeyExists - Not found, should return false', async () => {
    const result = await sut.keyExists('test');
    expect(result).toBe(false);
  });

  test('KeyExists - Found, should return true', async () => {
    window.localStorage.setItem('CapacitorStorage.messuarement-system', 'Metric');

    const result = await sut.keyExists(StorageKey.MessuarementSystem);
    expect(result).toBe(true);
  });

  test('User substitutions - No initial state, returns empty array', () => {
    expect(sut.getUserSubstitutions()).toStrictEqual([]);
  });

  test('User substitutions - Update and get', async () => {
    const userSubstitutions = [{ ingredientId: '8', replacementIds: ['106'], note: 'test' }];

    await sut.updateUserSubstitutions(userSubstitutions);

    expect(sut.getUserSubstitutions()).toStrictEqual(userSubstitutions);
  });

  describe('Seasonal effects', () => {
    const originalMatchMedia = window.matchMedia;

    afterEach(() => {
      window.matchMedia = originalMatchMedia;
    });

    function mockPrefersReducedMotion(reduce: boolean) {
      window.matchMedia = ((query: string) => ({
        matches: reduce && query === '(prefers-reduced-motion: reduce)',
        media: query,
      })) as unknown as typeof window.matchMedia;
    }

    test('No setting, motion allowed - defaults to enabled', () => {
      mockPrefersReducedMotion(false);
      expect(sut.getShowSeasonalEffects()).toBe(true);
    });

    test('No setting, reduced motion requested - defaults to disabled', () => {
      mockPrefersReducedMotion(true);
      expect(sut.getShowSeasonalEffects()).toBe(false);
    });

    test('No setting, matchMedia not supported - defaults to enabled', () => {
      window.matchMedia = undefined;
      expect(sut.getShowSeasonalEffects()).toBe(true);
    });

    test('User enabled - overrides reduced motion', async () => {
      mockPrefersReducedMotion(true);
      await sut.updateShowSeasonalEffects(true);
      expect(sut.getShowSeasonalEffects()).toBe(true);
    });

    test('User disabled - overrides allowed motion', async () => {
      mockPrefersReducedMotion(false);
      await sut.updateShowSeasonalEffects(false);
      expect(sut.getShowSeasonalEffects()).toBe(false);
    });

    test('User choice persists across initialize', async () => {
      mockPrefersReducedMotion(false);
      await sut.updateShowSeasonalEffects(false);

      const reloaded = new LocalStorageService();
      await reloaded.initialize();

      expect(reloaded.getShowSeasonalEffects()).toBe(false);
    });
  });
});

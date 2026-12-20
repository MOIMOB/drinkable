import { expect } from '@jest/globals';
import { shouldShowSnowflakes } from 'modules/home/should-show-snowflakes';

describe('shouldShowSnowflakes', () => {
  it('shows snowflakes in December when seasonal effects are enabled', () => {
    expect(shouldShowSnowflakes(new Date(2026, 11, 20), true)).toBe(true);
  });

  it('hides snowflakes outside December', () => {
    expect(shouldShowSnowflakes(new Date(2026, 10, 30), true)).toBe(false);
    expect(shouldShowSnowflakes(new Date(2027, 0, 1), true)).toBe(false);
  });

  it('hides snowflakes in December when seasonal effects are disabled', () => {
    expect(shouldShowSnowflakes(new Date(2026, 11, 20), false)).toBe(false);
  });
});

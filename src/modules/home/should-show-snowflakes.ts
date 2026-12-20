export function shouldShowSnowflakes(today: Date, seasonalEffectsEnabled: boolean): boolean {
  return today.getMonth() === 11 && seasonalEffectsEnabled;
}

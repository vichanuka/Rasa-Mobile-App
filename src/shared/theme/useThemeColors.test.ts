import { colors } from './tokens';
import { paletteFor } from './useThemeColors';

describe('paletteFor', () => {
  it('uses the light values in light mode', () => {
    expect(paletteFor('light').background).toBe(colors.background.DEFAULT);
    expect(paletteFor('light').primary).toBe(colors.primary.DEFAULT);
  });

  it('uses the dark values in dark mode', () => {
    expect(paletteFor('dark').background).toBe(colors.background.dark);
    expect(paletteFor('dark').text).toBe(colors.text.dark);
  });

  it('keeps single colours the same in both modes', () => {
    expect(paletteFor('dark').onPrimary).toBe(colors.onPrimary);
    expect(paletteFor('light').onPrimary).toBe(colors.onPrimary);
  });
});

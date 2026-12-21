import { colors, radius, spacing } from './tokens';

describe('Story_006 design tokens', () => {
  it('provides the production dark-theme semantic values', () => {
    expect(colors.background).toBe('#0A0A0A');
    expect(colors.surface).toBe('#141414');
    expect(colors.surfaceVariant).toBe('#1E1E1E');
    expect(colors.primary).toBe('#9A0A0A');
    expect(colors.text).toBe('#F5F5F5');
    expect(colors.textSecondary).toBe('#E0E0E0');
    expect(colors.textMuted).toBe('#8A8A8A');
    expect(colors.border).toBe('#333333');
    expect(colors.success).toBe('#2E8B32');
    expect(colors.error).toBe('#BC0101');
    expect(colors.cardBorder).toBe('rgba(255,255,255,0.14)');
  });

  it('provides the specified spacing and radius scales', () => {
    expect(spacing).toEqual({
      none: 0,
      xs: 4,
      sm: 8,
      md: 16,
      lg: 24,
      xl: 32,
    });
    expect(radius).toEqual({
      xs: 4,
      sm: 8,
      md: 12,
      lg: 16,
      xl: 24,
      full: 9999,
    });
  });
});

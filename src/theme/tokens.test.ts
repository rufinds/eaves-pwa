import { colors, radius, spacing } from './tokens';

describe('Story_009 design tokens', () => {
  it('provides the production dark-theme semantic values', () => {
    expect(colors.background).toBe('#0A0A0A');
    expect(colors.surface).toBe('#141414');
    expect(colors.surfaceVariant).toBe('#1E1E1E');
    expect(colors.primary).toBe('#8B0000');
    expect(colors.primaryDark).toBe('#6B0000');
    expect(colors.primaryLight).toBe('#B01212');
    expect(colors.primaryText).toBe('#E05555');
    expect(colors.errorText).toBe('#E05555');
    expect(colors.accent).toBe('#1B5E20');
    expect(colors.accentText).toBe('#3FA544');
    expect(colors.text).toBe('#F5F5F5');
    expect(colors.textSecondary).toBe('#E0E0E0');
    expect(colors.textMuted).toBe('#8A8A8A');
    expect(colors.placeholder).toBe('#909090');
    expect(colors.border).toBe('#333333');
    expect(colors.success).toBe('#1B5E20');
    expect(colors.error).toBe('#BC0101');
    expect(colors.cardBorder).toBe('rgba(255,255,255,0.14)');
  });

  it('keeps green text readable on dark surfaces', () => {
    const luminance = (hex: string): number => {
      if (!/^#[A-Fa-f0-9]{6}$/.test(hex)) {
        throw new Error(`Invalid hex color: ${hex}`);
      }

      const linearChannel = (start: number): number => {
        const value = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      };

      return (
        0.2126 * linearChannel(1) +
        0.7152 * linearChannel(3) +
        0.0722 * linearChannel(5)
      );
    };

    const contrast = (foreground: string, background: string): number => {
      const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
      return (values[0] + 0.05) / (values[1] + 0.05);
    };

    expect(contrast(colors.accentText, colors.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.primaryText, colors.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.errorText, colors.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.placeholder, colors.inputBackground)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.white, colors.primary)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.text, colors.success)).toBeGreaterThanOrEqual(4.5);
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

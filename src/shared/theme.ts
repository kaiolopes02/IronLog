export const PALETTES = {
  dark: {
    background: '#141311',
    surface: '#1D1B17',
    raised: '#27231C',
    line: '#3B352B',
    ink: '#F6F1E6',
    muted: '#ADA595',
    primary: '#E06A57',
    success: '#7FC79A',
    danger: '#F08A7F',
    heat: ['#221E18', '#5A3226', '#8C3F2E', '#C1503A', '#E06A57'] as const,
  },
  light: {
    background: '#F6F2E9',
    surface: '#FFFDF7',
    raised: '#F0EADB',
    line: '#E0D9C9',
    ink: '#1C1A15',
    muted: '#6F6A5E',
    primary: '#AC3729',
    success: '#2F6B4F',
    danger: '#A32B20',
    heat: ['#EFE9DA', '#D9B7A8', '#C77F6C', '#BC5B45', '#AC3729'] as const,
  },
} as const;

export type PaletteTheme = keyof typeof PALETTES;

export function paletteFor(theme: PaletteTheme) {
  return PALETTES[theme];
}

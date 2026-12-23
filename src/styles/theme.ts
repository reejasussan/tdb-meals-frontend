/**
 * Typed JavaScript mirror of src/styles/theme.css for any runtime/testing reference.
 */
export const APP_THEME = {
  colors: {
    primary: '#176B45',
    primaryDark: '#174B35',
    cream: '#F8F7F1',
    card: '#FFFFFF',
    accentGold: '#D6A84B',
    textGrey: '#526057',
    primarySoft: '#E8F2EC',
    primaryBorder: '#B8D4C5',
    goldSoft: '#FAF3E1',
    borderSubtle: '#DCE0D8',
    borderStrong: '#BFC7BC',
  },
} as const;

export type AppThemeColor = keyof typeof APP_THEME.colors;

/**
 * Typed JavaScript mirror of src/styles/theme.css for any runtime/testing reference.
 */
export const APP_THEME = {
  fontFamily: '"Inter", ui-sans-serif, system-ui, sans-serif',
  colors: {
    primary: '#176B45',
    primaryDark: '#174B35',
    cream: '#F8F7F1',
    card: '#FFFFFF',
    accentGold: '#D6A84B',
    textGrey: '#526057',
    primarySoft: '#E8F2EC',
    primarySoftHover: '#D6E9DD',
    primaryBorder: '#B8D4C5',
    goldSoft: '#FAF3E1',
    borderSubtle: '#DCE0D8',
    borderStrong: '#BFC7BC',
    inputBg: '#F3F4F2',
    inputBorder: '#D6DCD5',
    status: {
      success: { bg: '#E6F4EC', text: '#145334', border: '#B6DFC8' },
      pending: { bg: '#FEF3D6', text: '#7A4E00', border: '#F2D28B' },
      cancelled: { bg: '#FDECEC', text: '#991B1B', border: '#F5C2C2' },
    },
  },
} as const;

export type AppThemeColor = keyof typeof APP_THEME.colors;

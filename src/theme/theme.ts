import { createTheme } from '@mui/material';

/**
 * Charte de Gabian : blanc et bleu ciel #38A6D8, comme le goéland Gabi.
 * - SKY (#38A6D8) : grandes surfaces et décors (bulles, barres de progression, liserés).
 *   Pas assez contrasté pour du texte sur blanc : le texte et les boutons pleins utilisent
 *   le bleu foncé dérivé (primary.main).
 * - Jaune du bec en accent (secondary).
 */
const SKY = '#38a6d8';
const SKY_SOFT = '#d9eef8';
const SKY_PALE = '#f2f9fd';
const DEEP_BLUE = '#1b6f99';
const INK = '#17303f';
const LINE = '#cfe3ee';

const DISPLAY_FONT = ['"Baloo 2"', 'Nunito', 'system-ui', 'sans-serif'].join(',');
const BODY_FONT = ['Nunito', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'].join(',');

const theme = createTheme({
    palette: {
        primary: { main: DEEP_BLUE, light: SKY, dark: '#145575', contrastText: '#ffffff' },
        secondary: { main: '#f6c453', contrastText: INK },
        success: { main: '#2e7d4f' },
        error: { main: '#c0392b' },
        background: { default: '#ffffff', paper: '#ffffff' },
        text: { primary: INK, secondary: '#4d6575' },
        divider: LINE,
    },
    shape: { borderRadius: 20 },
    spacing: (value: number) => value * 4,
    typography: {
        fontFamily: BODY_FONT,
        button: { textTransform: 'none', fontSize: '1rem', fontWeight: 700 },
        h1: { fontFamily: DISPLAY_FONT, fontSize: '1.9rem', fontWeight: 800, lineHeight: 1.15 },
        h2: { fontFamily: DISPLAY_FONT, fontSize: '1.45rem', fontWeight: 800, lineHeight: 1.2 },
        h3: { fontFamily: DISPLAY_FONT, fontSize: '1.2rem', fontWeight: 800, lineHeight: 1.2 },
    },
    components: {
        MuiCard: {
            defaultProps: { elevation: 0 },
            styleOverrides: { root: { border: `1px solid ${LINE}`, backgroundColor: '#ffffff' } },
        },
        MuiButton: {
            styleOverrides: { root: { borderRadius: 999, paddingInline: 20 } },
        },
        MuiChip: { styleOverrides: { root: { fontWeight: 700 } } },
        MuiLinearProgress: {
            styleOverrides: {
                root: { height: 10, borderRadius: 999, backgroundColor: SKY_SOFT },
                bar: { borderRadius: 999, backgroundColor: SKY },
            },
        },
    },
});

export { theme, SKY, SKY_SOFT, SKY_PALE, DEEP_BLUE, INK, LINE };

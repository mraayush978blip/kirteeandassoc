/** Thickness levels each offered Google Font really has (checked against fonts.googleapis.com). */
const ALL = ['100', '200', '300', '400', '500', '600', '700', '800', '900'];
const range = (from: number, to: number) => ALL.filter((w) => Number(w) >= from && Number(w) <= to);

export const FONT_WEIGHTS: Record<string, string[]> = {
  Cinzel: range(400, 900),
  'Playfair Display': range(400, 900),
  'Cormorant Garamond': range(300, 700),
  'Bodoni Moda': range(400, 900),
  Inter: ALL,
  Manrope: range(200, 800),
  'DM Sans': ALL,
  Outfit: ALL,
  'Plus Jakarta Sans': range(200, 800),
  Montserrat: ALL,
  Syne: range(400, 800),
  'Space Grotesk': range(300, 700),
  'JetBrains Mono': range(100, 800),
  'Space Mono': ['400', '700'],
  'Roboto Mono': range(100, 700),
};

/** Unknown (custom) fonts: offer and request everything; Google returns what exists. */
export const weightsFor = (font: string): string[] => FONT_WEIGHTS[font] || ALL;

export const WEIGHT_NAMES: Record<string, string> = {
  '100': 'Thin',
  '200': 'Extra light',
  '300': 'Light',
  '400': 'Regular',
  '500': 'Medium',
  '600': 'Semi-bold',
  '700': 'Bold',
  '800': 'Extra bold',
  '900': 'Black',
};

export const TEXT_SCALE: Record<string, number> = { compact: 0.9, normal: 1, large: 1.12, grand: 1.25 };

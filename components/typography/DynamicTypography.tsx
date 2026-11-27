import React from 'react';
import { TypographyConfig, DEFAULT_TYPOGRAPHY, sanitizeTypography } from '@/lib/site-settings-types';
import { TEXT_SCALE, weightsFor } from '@/lib/font-weights';

/** Public pages only: the admin console keeps its own fixed styling. */
const SITE = 'body:not(:has(.admin-root-container))';

/** A weight rule, or nothing when the admin kept the original design. */
const weightRule = (selector: string, value?: string) =>
  value && /^[1-9]00$/.test(value) ? `${selector} { font-weight: ${value} !important; }` : '';

/** `zoom` scales text even where a component sets its own size. */
const scaleRule = (selector: string, value?: string) => {
  const z = TEXT_SCALE[value || 'normal'] || 1;
  return z === 1 ? '' : `${selector} { zoom: ${z}; }`;
};

const under = (selectors: string[]) => selectors.map((s) => `${SITE} ${s}`).join(', ');

interface DynamicTypographyProps {
  typography?: TypographyConfig;
}

const letterSpacingMap = {
  tight: '-0.025em',
  normal: '0em',
  wide: '0.06em',
  'ultra-wide': '0.14em',
  'extra-wide': '0.22em',
};

export const DynamicTypography: React.FC<DynamicTypographyProps> = ({ typography = DEFAULT_TYPOGRAPHY }) => {
  // Everything below is interpolated into a <style> tag, so it is sanitised first.
  const typo = sanitizeTypography({ ...DEFAULT_TYPOGRAPHY, ...typography });

  const getFontName = (font: string, custom?: string) => {
    if (font === 'Custom' && custom && custom.trim()) {
      return custom.trim();
    }
    return font || 'Inter';
  };

  const heading = getFontName(typo.headingFont, typo.headingCustomFont);
  const subheading = getFontName(typo.subheadingFont, typo.subheadingCustomFont);
  const body = getFontName(typo.bodyFont, typo.bodyCustomFont);
  const brand = getFontName(typo.brandFont, typo.brandCustomFont);
  const nav = getFontName(typo.navFont, typo.navCustomFont);
  const accent = getFontName(typo.accentFont, typo.accentCustomFont);

  // Build unique Google Fonts query
  const uniqueFonts = new Set<string>();
  [heading, subheading, body, brand, nav, accent].forEach((f) => {
    if (f && !['system-ui', '-apple-system', 'sans-serif', 'serif', 'monospace'].includes(f.toLowerCase())) {
      uniqueFonts.add(f.trim());
    }
  });

  const googleFontsQuery = Array.from(uniqueFonts)
    .map((f) => `family=${encodeURIComponent(f)}:wght@${weightsFor(f).join(';')}`)
    .join('&');

  const headingSpacing = letterSpacingMap[typo.headingLetterSpacing] || '0em';
  const subheadingSpacing = letterSpacingMap[typo.subheadingLetterSpacing] || '0em';
  const brandSpacing = letterSpacingMap[typo.brandLetterSpacing] || '0.14em';
  const navSpacing = letterSpacingMap[typo.navLetterSpacing] || '0.14em';
  const accentSpacing = letterSpacingMap[typo.accentLetterSpacing] || '0.22em';

  const accentTargets = ['.accent-mono', 'code', '.eyebrow-text', '.eyebrow', '[style*="--font-mono"]'];
  const extraRules = [
    scaleRule(under(['h1', 'h2']), typo.headingScale),
    scaleRule(under(['h3', 'h4']), typo.subheadingScale),
    weightRule(under(['p', 'li', 'input', 'textarea']), typo.bodyWeight),
    typo.bodyLetterSpacing && typo.bodyLetterSpacing !== 'normal'
      ? `${under(['p', 'li'])} { letter-spacing: ${letterSpacingMap[typo.bodyLetterSpacing] || '0em'}; }`
      : '',
    weightRule(under(['.brand-title']), typo.brandWeight),
    scaleRule(under(['.brand-title']), typo.brandScale),
    weightRule(under(['.desktop-nav a']), typo.navWeight),
    weightRule(under(accentTargets), typo.accentWeight),
    scaleRule(under(accentTargets), typo.accentScale),
  ].join('\n');

  return (
    <>
      {uniqueFonts.size > 0 && (
        <link
          rel="stylesheet"
          href={`https://fonts.googleapis.com/css2?${googleFontsQuery}&display=swap`}
        />
      )}
      <style
        id="dynamic-typography-styles"
        dangerouslySetInnerHTML={{
          __html: `
            :root {
              --font-serif: "${heading}", "Cinzel", Georgia, serif;
              --font-sans: "${body}", "Inter", -apple-system, sans-serif;
              --font-subheading: "${subheading}", "Inter", sans-serif;
              --font-brand: "${brand}", "Inter", sans-serif;
              --font-nav: "${nav}", "Inter", sans-serif;
              --font-mono: "${accent}", "JetBrains Mono", monospace;

              --heading-weight: ${typo.headingWeight || '500'};
              --heading-spacing: ${headingSpacing};
              --heading-transform: ${typo.headingTransform || 'none'};

              --subheading-weight: ${typo.subheadingWeight || '600'};
              --subheading-spacing: ${subheadingSpacing};

              --base-font-size: ${typo.bodyBaseSize || '16px'};
              --body-line-height: ${typo.bodyLineHeight || '1.5'};

              --brand-spacing: ${brandSpacing};
              --nav-font-size: ${typo.navSize || '12px'};
              --nav-spacing: ${navSpacing};
              --accent-spacing: ${accentSpacing};
            }

            html {
              font-size: var(--base-font-size, 16px) !important;
            }

            body {
              font-family: var(--font-sans) !important;
              line-height: var(--body-line-height, 1.5) !important;
            }

            h1, h2 {
              font-family: var(--font-serif) !important;
              font-weight: var(--heading-weight) !important;
              letter-spacing: var(--heading-spacing) !important;
              text-transform: var(--heading-transform) !important;
            }

            h3, h4 {
              font-family: var(--font-subheading) !important;
              font-weight: var(--subheading-weight) !important;
              letter-spacing: var(--subheading-spacing) !important;
            }

            .brand-title {
              font-family: var(--font-brand) !important;
              letter-spacing: var(--brand-spacing) !important;
            }

            .desktop-nav a {
              font-family: var(--font-nav) !important;
              font-size: var(--nav-font-size) !important;
              letter-spacing: var(--nav-spacing) !important;
            }

            .accent-mono, code, .eyebrow-text {
              font-family: var(--font-mono) !important;
              letter-spacing: var(--accent-spacing) !important;
            }

            ${extraRules}
          `,
        }}
      />
    </>
  );
};

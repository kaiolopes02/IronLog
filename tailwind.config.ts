import type { Config } from 'tailwindcss';

/**
 * Colors are CSS variables so the whole app can switch between the warm dark
 * paper and the light paper without duplicating utilities.
 */
const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

/** Every visual constant lives here; components only reference tokens. */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: token('bg'),
        surface: token('surface'),
        raised: token('raised'),
        line: token('line'),
        ink: token('ink'),
        muted: token('muted'),
        primary: token('primary'),
        'on-primary': token('on-primary'),
        success: token('success'),
        danger: token('danger'),
        'danger-strong': token('danger-strong'),
        'on-danger': token('on-danger'),
      },
      fontFamily: {
        sans: ['"Source Sans 3"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Spectral', 'Georgia', 'serif'],
      },
      borderWidth: { hair: '1px' },
      minHeight: { touch: '48px' },
      minWidth: { touch: '48px' },
      borderRadius: { control: '0.625rem', card: '0.875rem', sheet: '1.125rem' },
      screens: { xs: '375px' },
    },
  },
  corePlugins: { preflight: true },
} satisfies Config;

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Semantic primary ramp — matched to the actual logo blue #68A8D8 (9 stops, Refactoring UI 5.2.1)
        primary: {
          50: '#F4F9FD',
          100: '#DCEBF7',
          200: '#C3DFF2',
          300: '#A5CDE9',
          400: '#84B9E0',
          500: '#68A8D8',
          600: '#4E8CC4',
          700: '#3B6C9E',
          800: '#33598A',
          900: '#27436E',
        },
        // Neutral ink ramp — matched to the logo's warm near-black #281818, never pure black
        ink: {
          DEFAULT: '#261F1F',
          600: '#4E4646',
          400: '#8C8383',
        },
        // Scene water ramp (underwater footer)
        water: {
          300: '#8FE3F2',
          400: '#4FC3D9',
          500: '#2FA8C9',
          600: '#0E6E8C',
          700: '#0A5A78',
          800: '#073A50',
          foam: '#BDEFF7',
        },
        sun: '#FFF9E6',
      },
      fontSize: {
        // display sizes carry line-height 1.1 at the source, so the text-* utility's
        // own line-height never overrides a leading-* class (source-order conflict)
        '5xl': ['3rem', { lineHeight: '1.1' }],
        '6xl': ['3.75rem', { lineHeight: '1.1' }],
        '7xl': ['4.5rem', { lineHeight: '1.1' }],
      },
      fontFamily: {
        sans: [
          'Pretendard',
          'Noto Sans KR',
          '-apple-system',
          'Malgun Gothic',
          'Apple SD Gothic Neo',
          'Segoe UI',
          'sans-serif',
        ],
        // display unified with body: Pretendard carries Latin caps + Korean at heavy
        // weights (variable 45-900), Noto Sans KR is the webfont fallback
        display: [
          'Pretendard',
          'Noto Sans KR',
          '-apple-system',
          'Malgun Gothic',
          'Apple SD Gothic Neo',
          'Segoe UI',
          'sans-serif',
        ],
        // system-only mono stack (no webfont; font-mono is currently unused)
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      letterSpacing: {
        tag: '0.15em', // promoted token instead of arbitrary tracking-[0.18em]
        mega: '0.3em', // eyebrow labels: uppercase always travels with tracking (4.8.2)
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#080A0D',
        base: '#080A0D',
        card: '#0C1015',
        elev: '#11161D',
        line: '#252E39',
        accent: '#75E5F2',
        violet: '#8B7CFF',
        fg: '#F5F7FA',
        mute: '#9AA6B2',
        ok: '#7BD8A8',
        warn: '#E8C46E',
        bad: '#FF8F7E',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
      },
      letterSpacing: { tightest: '-0.045em' },
      transitionTimingFunction: { out: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    },
  },
  plugins: [],
}

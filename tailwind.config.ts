import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#2F4B7C',
          light: '#5B7BB2',
          dark: '#1E3454'
        },
        accent: '#F9A03F',
        supportive: '#70A288'
      }
    }
  },
  plugins: []
};

export default config;

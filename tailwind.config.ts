import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#050810',
        surface: '#0d1117',
        border: '#1e2d3d',
        accent: '#00d4ff',
        danger: '#ff3366',
        warn: '#ffaa00',
        success: '#00ff88',
        muted: '#4a5568',
        text: '#e2e8f0',
        dim: '#8892a4',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        display: ['Orbitron', 'sans-serif'],
        body: ['IBM Plex Sans', 'sans-serif'],
      },
      animation: {
        'pulse-danger': 'pulse-danger 1.5s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        'pulse-danger': {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 20px #ff3366' },
          '50%': { opacity: '0.5', boxShadow: '0 0 5px #ff3366' },
        },
        glow: {
          '0%': { textShadow: '0 0 10px #00d4ff' },
          '100%': { textShadow: '0 0 30px #00d4ff, 0 0 60px #00d4ff' },
        },
      },
      backgroundImage: {
        'grid-pattern': 'linear-gradient(rgba(0,212,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,212,255,0.03) 1px, transparent 1px)',
      },
      backgroundSize: {
        'grid': '40px 40px',
      },
    },
  },
  plugins: [],
}
export default config

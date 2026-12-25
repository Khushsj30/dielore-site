import type { Config } from 'tailwindcss'
export default {
 content:['./index.html','./src/**/*.{ts,tsx}'],
 theme:{extend:{
 colors:Object.fromEntries(['ink','paper','wafer','copper','copper-text','pass','pass-text','fail','line'].map(name=>[name,'var(--'+name+')'])),
 fontFamily:{sans:['Inter','sans-serif'],mono:['JetBrains Mono','monospace'],serif:['Instrument Serif','serif']},
 borderRadius:{DEFAULT:'var(--radius)'}
 }}
} satisfies Config

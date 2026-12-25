import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

/** In the gallery only: a control with data-force="hover", "press" or "focus" looks as if that were really so. */
const force = {
  name: 'force-states', enforce: 'pre' as const,
  transform: (code: string, id: string) => (id.endsWith('?force') ? code.replace(/:(hover|active|focus-visible)\b/g, (all, state: string) => `:is(${all}, [data-force~=${{ hover: 'hover', active: 'press', 'focus-visible': 'focus' }[state]}])`) : undefined),
};
export default defineConfig({ plugins: [force, react()], server: { fs: { allow: ['..'] } } });

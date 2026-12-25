import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The page lives at <account>.github.io/unlined/. npm's own list says whether the short install line works yet.
const onNpm = await fetch('https://registry.npmjs.org/unlined').then((r) => r.ok, () => false);
export default defineConfig({
  base: '/unlined/', plugins: [react()], define: { __ON_NPM__: JSON.stringify(onNpm) },
  build: { outDir: '../.site', emptyOutDir: true }, server: { fs: { allow: ['..'] } },
});

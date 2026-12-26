import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The page lives at <account>.github.io/unlined/. npm's own list says whether the short install line works yet.
const onNpm = await fetch('https://registry.npmjs.org/@abstrekt%2fliquid-motion').then((r) => r.ok, () => false);
export default defineConfig({
  base: '/unlined/', plugins: [react()], define: { __ON_NPM__: JSON.stringify(onNpm) },
  // Every browser that knows light-dark(). For older ones the build would rewrite it, and then a part of the page can't have its own theme any more.
  build: { outDir: '../.site', emptyOutDir: true, cssTarget: ['chrome123', 'firefox120', 'safari17.5'] }, server: { fs: { allow: ['..'] } },
});

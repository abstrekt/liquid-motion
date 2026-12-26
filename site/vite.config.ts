import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// The page lives at <account>.github.io/liquid-motion/. npm's own list says whether the short install line works yet.
const onNpm = await fetch('https://registry.npmjs.org/@abstrekt%2fliquid-motion').then((r) => r.ok, () => false);
export default defineConfig({
  base: '/liquid-motion/', plugins: [react()], define: { __ON_NPM__: JSON.stringify(onNpm) },
  // Every browser that knows light-dark(). For older ones the build would rewrite it, and then a part of the page can't have its own theme any more.
  // Two pages: every control, and home/, a sample app made of them.
  build: { rollupOptions: { input: ['index.html', 'home/index.html'].map((p) => fileURLToPath(new URL(p, import.meta.url))) }, outDir: '../.site', emptyOutDir: true, cssTarget: ['chrome123', 'firefox120', 'safari17.5'] }, server: { fs: { allow: ['..'] } },
});

import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Playwright's small Chromium when some version of it is already on this computer, else the installed Chrome: nothing is downloaded.
const cache = join(homedir(), 'Library/Caches/ms-playwright');
const small = (existsSync(cache) ? readdirSync(cache) : []).filter((f) => f.startsWith('chromium_headless_shell-')).sort().map((f) => join(cache, f, 'chrome-headless-shell-mac-arm64/chrome-headless-shell')).findLast((f) => existsSync(f));

export default defineConfig({
  test: {
    // One file at a time: the tests must also run on a laptop that is short on memory.
    fileParallelism: false,
    projects: [
      { test: { name: 'values', include: ['test/*.test.ts'], environment: 'node', testTimeout: 30_000 } },
      {
        plugins: [react()],
        optimizeDeps: { include: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'vitest-browser-react', 'axe-core'] },
        test: {
          name: 'controls', include: ['test/controls/*.test.tsx'],
          browser: { enabled: true, headless: true, screenshotFailures: false, provider: playwright({ launchOptions: small ? { executablePath: small } : { channel: 'chrome' } }), instances: [{ browser: 'chromium' }], viewport: { width: 1280, height: 800 } },
        },
      },
    ],
  },
});

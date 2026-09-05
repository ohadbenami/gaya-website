import { defineConfig } from 'vite';

// Preview the authored static site without changing its hosting architecture.
export default defineConfig({
  root: 'dist',
  server: { host: '0.0.0.0', allowedHosts: ['terminal.local'] },
});

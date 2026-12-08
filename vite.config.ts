import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {readFileSync} from 'node:fs';
import path from 'path';
import {defineConfig, loadEnv, type Plugin, type PluginOption} from 'vite';

const extensionManifestPlugin = (manifestPath: string): Plugin => ({
  name: 'search-mini-extension-manifest',
  apply: 'build',
  generateBundle() {
    this.emitFile({
      type: 'asset',
      fileName: 'manifest.json',
      source: readFileSync(manifestPath, 'utf8'),
    });
  },
});

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  const manifestFile =
    mode === 'extension'
      ? 'manifest.chromium.json'
      : mode === 'firefox'
        ? 'manifest.firefox.json'
        : null;
  const isExtensionBuild = manifestFile !== null;
  const plugins: PluginOption[] = [react(), tailwindcss()];
  if (manifestFile) {
    plugins.push(
      extensionManifestPlugin(path.resolve(__dirname, 'extension', manifestFile)),
    );
  }

  return {
    plugins,
    base: './',
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(
        mode === 'extension' || mode === 'firefox' ? '' : env.GEMINI_API_KEY,
      ),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
    build: {
      outDir: mode === 'firefox' ? 'dist-firefox' : 'dist',
      rollupOptions: {
        input: {
          ...(isExtensionBuild
            ? {
                newtab: path.resolve(__dirname, 'newtab.html'),
                popup: path.resolve(__dirname, 'popup.html'),
              }
            : {
                main: path.resolve(__dirname, 'index.html'),
                popup: path.resolve(__dirname, 'popup.html'),
              }),
        },
      },
    },
  };
});

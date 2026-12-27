import tailwindcss from '@tailwindcss/vite';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    appType: 'mpa' as const,
    plugins: [
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
          const distAiStudio = path.resolve(distDir, 'assets/aistudio');
          if (fs.existsSync(distAiStudio)) {
            fs.rmSync(distAiStudio, {recursive: true, force: true});
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          emergencyWaterExtraction: path.resolve(__dirname, 'emergency-water-extraction/index.html'),
          floodCleanup: path.resolve(__dirname, 'flood-cleanup/index.html'),
          basementWaterRemoval: path.resolve(__dirname, 'basement-water-removal/index.html'),
          burstPipeCleanup: path.resolve(__dirname, 'burst-pipe-cleanup/index.html'),
          structuralDrying: path.resolve(__dirname, 'structural-drying/index.html'),
          moldRemediation: path.resolve(__dirname, 'mold-remediation/index.html'),
          whiteOaks: path.resolve(__dirname, 'white-oaks/index.html'),
          devonshireCanyon: path.resolve(__dirname, 'devonshire-canyon/index.html'),
          alderManor: path.resolve(__dirname, 'alder-manor/index.html'),
          downtownSanCarlos: path.resolve(__dirname, 'downtown-san-carlos/index.html'),
          cordillerasHeights: path.resolve(__dirname, 'cordilleras-heights/index.html'),
          about: path.resolve(__dirname, 'about/index.html'),
          contact: path.resolve(__dirname, 'contact/index.html'),
          blog: path.resolve(__dirname, 'blog/index.html'),
          blogFirst60Minutes: path.resolve(__dirname, 'blog/first-60-minutes-after-water-damage/index.html'),
          blogWaterCategories: path.resolve(__dirname, 'blog/water-damage-categories-explained/index.html'),
          blogStructuralDrying: path.resolve(__dirname, 'blog/structural-drying-vs-running-household-fans/index.html'),
          blogWinterRainSanCarlos: path.resolve(__dirname, 'blog/preventing-winter-rain-crawlspace-water-damage-san-carlos/index.html'),
          blogCostGuide: path.resolve(__dirname, 'blog/water-damage-restoration-cost-san-carlos/index.html'),
          notFound: path.resolve(__dirname, '404.html'),
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

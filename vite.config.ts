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

          // Inline compiled CSS bundle into built HTML pages to eliminate render-blocking CSS
          const assetsDir = path.resolve(distDir, 'assets');
          if (fs.existsSync(assetsDir)) {
            const assetFiles = fs.readdirSync(assetsDir);
            const cssFile = assetFiles.find((f) => f.endsWith('.css'));
            const heroAvif = assetFiles.find((f) => f.startsWith('hero_water_restoration_') && f.endsWith('.avif'));
            const cssContent = cssFile ? fs.readFileSync(path.resolve(assetsDir, cssFile), 'utf8') : '';

            const inlineHtml = (dir: string): void => {
              for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
                const fullPath = path.join(dir, entry.name);
                if (entry.isDirectory()) {
                  inlineHtml(fullPath);
                } else if (entry.name.endsWith('.html')) {
                  let html = fs.readFileSync(fullPath, 'utf8');
                  if (cssFile && cssContent) {
                    const linkRe = new RegExp(`<link\\s+rel="stylesheet"[^>]*href="/assets/${cssFile.replace(/\./g, '\\.')}"[^>]*>`);
                    html = html.replace(linkRe, () => `<style>${cssContent}</style>`);
                  }
                  if (heroAvif && fullPath === path.resolve(distDir, 'index.html')) {
                    html = html.replace(
                      '</head>',
                      `  <link rel="preload" as="image" type="image/avif" href="/assets/${heroAvif}" fetchpriority="high" />\n  </head>`
                    );
                  }
                  fs.writeFileSync(fullPath, html, 'utf8');
                }
              }
            };
            inlineHtml(distDir);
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

// Adds iPhone home-screen support and hosting files to the exported web build.
// Usage: node scripts/web-finish.mjs <dir>
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
const file = path.join(dir, 'index.html');
let html = fs.readFileSync(file, 'utf8');

const BG = '#FAF8F5';
html = html
  .replace('httpEquiv=', 'http-equiv=')
  // viewport-fit=cover gives real safe-area insets (home indicator); maximum-scale stops Safari zooming into inputs.
  .replace(/<meta name="viewport"[^>]*>/, '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover" />')
  .replace('</head>', `  <meta name="robots" content="noindex, nofollow" />
    <meta name="description" content="SkyVeda preview. Ancient wisdom. Instant clarity." />
    <meta name="theme-color" content="${BG}" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="SkyVeda" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <style>html, body { background: ${BG}; overscroll-behavior: none; -webkit-tap-highlight-color: transparent; }</style>
  </head>`);
fs.writeFileSync(file, html);

const write = (name, text) => fs.writeFileSync(path.join(dir, name), text);
write('manifest.webmanifest', JSON.stringify({
  name: 'SkyVeda', short_name: 'SkyVeda', start_url: '/', display: 'standalone',
  background_color: BG, theme_color: BG,
  icons: [
    { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
  ],
}, null, 2));
// Netlify: send every app route to the single-page app, keep it out of search engines.
write('_redirects', '/*    /index.html   200\n');
write('_headers', '/*\n  X-Robots-Tag: noindex, nofollow\n/_expo/static/*\n  Cache-Control: public, max-age=31536000, immutable\n');
write('robots.txt', 'User-agent: *\nDisallow: /\n');
console.log('index.html patched; manifest, icons, _redirects, _headers, robots.txt written');

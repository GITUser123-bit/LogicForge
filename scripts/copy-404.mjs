import { copyFile } from 'node:fs/promises';

// GitHub Pages has no SPA rewrite. Serving the built index as 404.html keeps
// deep links working: the app loads, then the router shows the right page.
await copyFile('dist/index.html', 'dist/404.html');
console.log('Created dist/404.html for client-side routes.');

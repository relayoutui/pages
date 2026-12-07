// Copies the stylesheet of the installed @relayoutui/relayout to the home page, ../www/assets/css/relayout.css, so
// the home page runs the version the docs' previews run, and moving the dependency moves it too. The copy isn't
// committed. `npm run dev` and `npm run build` run this first, and .github/assemble-site.sh fails without the copy.
//
// Usage: node scripts/copy-home-css.mjs   in docs-site, after `npm install`

import { copyFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { version } from './build-info.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = path.join(root, 'node_modules', '@relayoutui', 'relayout', 'dist', 'css', 'relayout.css');
const target = path.join(root, '..', 'www', 'assets', 'css', 'relayout.css');

const installed = version();
if (!installed)
{
    console.error('@relayoutui/relayout is not installed in docs-site: run `npm install` first');
    process.exit(1);
}
copyFileSync(source, target);
console.log(`[home-css] Relayout ${installed} copied to www/assets/css/relayout.css`);

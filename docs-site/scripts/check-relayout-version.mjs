// Checks that the site names one Relayout version, the installed one, which the previews run. Moving the dependency
// in package.json is the whole of a move to a new version: the build fills {{version}} in the examples
// (src/plugins/relayout-version.mjs) and copies the stylesheet to the home page (scripts/copy-home-css.mjs). So this
// fails on
//
// - a dependency that asks for another version than the installed one
// - a version written by hand in an example of a page, or in the home page, in place of {{version}}
// - a built page that names another version than the installed one, or still says {{version}}, as a build from
//   Astro's cache of an earlier version would, and an llms text that still says {{version}}
// - a home page copy of the CSS that isn't the package's
//
// The changelog is left out: it names the versions that changed things, and says so with "Before 0.7.0".
//
// Usage: node scripts/check-relayout-version.mjs   in docs-site, after `npm run build`; lists each problem with its
// file, and line for a source page, and exits 1 if there are any

import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION_PLACEHOLDER } from '../src/plugins/relayout-version.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repo = path.resolve(root, '..');
const pages = path.join(root, 'src', 'content', 'docs');
const dist = path.join(root, 'dist');
const installed = path.join(root, 'node_modules', '@relayoutui', 'relayout');
const homeCopy = path.join(repo, 'www', 'assets', 'css', 'relayout.css');
const homePage = path.join(repo, 'www', 'index.html');

/**
 * How an example names a version: a CDN address, a folder of a downloaded copy, an npm dependency, and the sentence
 * that says which part of an example is the version.
 */
const PINS = [
    /@relayoutui\/relayout@(\d+\.\d+\.\d+)/g,
    /\brelayout-(\d+\.\d+\.\d+)\b/g,
    /"@relayoutui\/relayout":\s*"[\^~]?(\d+\.\d+\.\d+)"/g,
    /`?(\d+\.\d+\.\d+)`? is the version/g,
];

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

/**
 * The text of a built page: its tags taken out, so a code block that the highlighter split into spans reads as
 * written, and its character references decoded.
 * @param html the page's HTML
 * @returns its text
 */
function textOf(html)
{
    return html
        .replace(/<[^>]*>/g, '')
        .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (reference, name) =>
        {
            if (name[0] !== '#') return ENTITIES[name.toLowerCase()] ?? reference;
            return String.fromCodePoint(name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1)));
        });
}

/**
 * Lists the files of a folder, at any depth.
 * @param folder the folder to list
 * @param accept which file names to list
 * @returns the paths of the files it accepts
 */
async function filesIn(folder, accept)
{
    const found = [];
    for (const entry of await fs.readdir(folder, { withFileTypes: true }))
    {
        const full = path.join(folder, entry.name);
        if (entry.isDirectory()) found.push(...await filesIn(full, accept));
        else if (accept(entry.name)) found.push(full);
    }
    return found;
}

/**
 * Finds the versions a text writes in its examples.
 * @param text the text to read
 * @returns each version with the line it is on, 1-based
 */
function pinsIn(text)
{
    const found = [];
    text.split('\n').forEach((line, index) =>
    {
        for (const pattern of PINS)
        {
            for (const match of line.matchAll(pattern)) found.push({ version: match[1], line: index + 1 });
        }
    });
    return found;
}

let installedPackage;
try
{
    installedPackage = JSON.parse(await fs.readFile(path.join(installed, 'package.json'), 'utf8'));
}
catch
{
    console.error('@relayoutui/relayout is not installed in docs-site: run `npm install` first');
    process.exit(1);
}
const version = installedPackage.version;

let ownPackage;
try
{
    ownPackage = JSON.parse(await fs.readFile(path.join(root, 'package.json'), 'utf8'));
}
catch (error)
{
    console.error(`docs-site/package.json can't be read: ${error.message}`);
    process.exit(1);
}
const dependency = ownPackage.dependencies?.['@relayoutui/relayout'];
if (!dependency)
{
    console.error('docs-site/package.json has no dependency on @relayoutui/relayout');
    process.exit(1);
}

let built;
try
{
    built = await filesIn(dist, name => /\.(html|txt)$/.test(name));
}
catch
{
    console.error('dist/ is missing: run `npm run build` first');
    process.exit(1);
}

const problems = [];
const shown = file => path.relative(repo, file).split(path.sep).join('/');
const notChangelog = file => !file.split(path.sep).includes('changelog') && path.basename(file) !== 'changelog.md';

const asked = /\d+\.\d+\.\d+/.exec(dependency)?.[0];
if (asked !== version) problems.push(`docs-site/package.json asks for @relayoutui/relayout ${dependency}, and ${version} is installed: run \`npm install\``);

const sources = (await filesIn(pages, name => /\.mdx?$/.test(name))).filter(notChangelog);
for (const file of sources)
{
    for (const { version: written, line } of pinsIn(await fs.readFile(file, 'utf8')))
    {
        problems.push(`${shown(file)}:${line} writes ${written} by hand: write ${VERSION_PLACEHOLDER}, which the build fills with the installed version`);
    }
}
for (const { version: written, line } of pinsIn(await fs.readFile(homePage, 'utf8')))
{
    problems.push(`${shown(homePage)}:${line} names ${written}: the home page isn't built, so it names no version and links to the Installation page`);
}

let checked = 0;
for (const file of built)
{
    const raw = await fs.readFile(file, 'utf8');
    const text = file.endsWith('.html') ? textOf(raw) : raw;
    if (raw.includes(VERSION_PLACEHOLDER) || text.includes(VERSION_PLACEHOLDER))
    {
        problems.push(`${shown(file)} still says ${VERSION_PLACEHOLDER}: the build didn't fill it in`);
    }
    if (!file.endsWith('.html') || !notChangelog(file)) continue;
    const named = new Set(pinsIn(text).map(pin => pin.version));
    checked += named.size ? 1 : 0;
    for (const written of named)
    {
        if (written !== version)
        {
            problems.push(`${shown(file)} names ${written}, and the previews run ${version}: delete node_modules/.astro and build again`);
        }
    }
}

let copy = null;
try
{
    copy = await fs.readFile(homeCopy, 'utf8');
}
catch
{
    problems.push(`${shown(homeCopy)} is missing: \`npm run build\` copies it from the installed Relayout`);
}
if (copy !== null && copy !== await fs.readFile(path.join(installed, 'dist', 'css', 'relayout.css'), 'utf8'))
{
    problems.push(`${shown(homeCopy)} differs from the installed Relayout's relayout.css: run \`npm run build\``);
}

if (problems.length)
{
    console.error(`${problems.length} problems with the Relayout version:\n  ${problems.join('\n  ')}`);
    process.exit(1);
}
console.log(`ok    the dependency, the examples of ${checked} built pages and the home page's CSS are all Relayout ${version}`);

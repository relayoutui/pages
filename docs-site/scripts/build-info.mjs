// Writes src/build-info.json, which the docs header reads: the Relayout version the previews run, and the revision of
// this build.
//
// The version is the installed @relayoutui/relayout, the one the build writes in the examples and copies to the home
// page, so the header names what the previews on the page run. It is left out before `npm install`. When it differs
// from the version of the last build, Astro's stores of the rendered pages are deleted, node_modules/.astro for
// `astro build` and .astro/data-store.json for `astro dev`: they are kept by the text of each page, and would keep
// the examples on the earlier version.
//
// The revision is r<mmdd>.<n>: the date of the HEAD commit, and that commit's place among the commits of that day,
// both in the time zone the commit was made in. Only the commit decides it, so the same commit gets the same
// revision locally and in CI, and re-running a workflow does not change it. It needs the whole history: in a shallow
// checkout the count would be wrong, so there is no revision rather than a wrong one (CI checks out with
// fetch-depth: 0). DOCS_REVISION overrides it.
//
// Usage: node scripts/build-info.mjs              write src/build-info.json
//        node scripts/build-info.mjs --revision   print the revision, and exit 1 if there is none

import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repo = path.resolve(root, '..');

const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

export function revision()
{
    if (process.env.DOCS_REVISION) return process.env.DOCS_REVISION;
    try
    {
        // A checkout that is not the pages repo itself (a copy of it, say) has no history of its own.
        if (path.resolve(git('rev-parse', '--show-toplevel')) !== repo) return null;
        if (git('rev-parse', '--is-shallow-repository') === 'true') return null;
        const day = git('log', '-1', '--format=%cd', '--date=format:%Y-%m-%d');
        const sameDay = git('log', '--format=%cd', '--date=format:%Y-%m-%d').split('\n').filter(d => d === day).length;
        return `r${day.slice(5, 7)}${day.slice(8, 10)}.${sameDay}`;
    }
    catch
    {
        return null;
    }
}

/** The installed version of Relayout, such as `0.8.0`, or null before `npm install`. */
export function version()
{
    try
    {
        return JSON.parse(readFileSync(path.join(root, 'node_modules', '@relayoutui', 'relayout', 'package.json'), 'utf8')).version ?? null;
    }
    catch
    {
        return null;
    }
}

/** The version the last build wrote in src/build-info.json, or null when there is none. */
function lastBuiltVersion()
{
    try
    {
        return JSON.parse(readFileSync(path.join(root, 'src/build-info.json'), 'utf8')).version ?? null;
    }
    catch
    {
        return null;
    }
}

export function writeBuildInfo()
{
    const info = { version: version(), revision: revision() };
    const last = lastBuiltVersion();
    if (last && last !== info.version)
    {
        rmSync(path.join(root, 'node_modules', '.astro'), { recursive: true, force: true });
        rmSync(path.join(root, '.astro', 'data-store.json'), { force: true });
        console.log(`[build-info] Relayout moved from ${last} to ${info.version}: Astro's stores of the pages are deleted`);
    }
    writeFileSync(path.join(root, 'src/build-info.json'), `${JSON.stringify(info, null, 4)}\n`);
    return info;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
{
    if (process.argv.includes('--revision'))
    {
        const value = revision();
        if (!value)
        {
            console.error('no revision: this is not a full checkout of the pages repo (CI needs fetch-depth: 0)');
            process.exit(1);
        }
        console.log(value);
    }
    else
    {
        const info = writeBuildInfo();
        console.log(`[build-info] Relayout ${info.version ?? 'unknown'}, revision ${info.revision ?? 'none'}`);
    }
}

// The Relayout docs as a Starlight site, served at relayout.net/docs, beside the home page in
// ../www. See README.md.

import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import starlight from '@astrojs/starlight';
import starlightLlmsTxt from 'starlight-llms-txt';
import { previewBlocks } from './src/plugins/preview-blocks.mjs';
import { relayoutVersion } from './src/plugins/relayout-version.mjs';

// OpenPanel's visit counter is added only when the build has a client id: the OPENPANEL_CLIENT_ID repository variable
// in CI. The same files go to pre.relayout.net and relayout.net, so www/assets/js/analytics.js counts visits to
// relayout.net only. The home page loads the same file (.github/assemble-site.sh).
const openpanelClientId = process.env.OPENPANEL_CLIENT_ID;

export default defineConfig({
    site: 'https://relayout.net',
    base: '/docs',
    markdown: {
        // Starlight adds its own plugins to this processor. The version is filled in first, so a preview gets it too
        processor: satteri({ mdastPlugins: [relayoutVersion(), previewBlocks()] }),
    },
    integrations: [
        starlight({
            title: 'Relayout Docs',
            description: 'Four layouts set the direction. Utilities adjust the positioning. Optional extras add the fine touch. Layouts adapt to the space they have.',
            favicon: '/favicon.ico',
            head: openpanelClientId
                ? [
                    {
                        tag: 'script',
                        attrs: {
                            defer: true,
                            src: '/assets/js/analytics.js',
                            'data-client-id': openpanelClientId,
                        },
                    },
                ]
                : [],
            // The header, frame, title, header links and theme toggle of the other product docs
            // (lpdf.io, authstack.id). The GitHub and npm links are in social-icons.astro.
            components: {
                Head: './src/components/head.astro',
                Header: './src/components/header.astro',
                PageFrame: './src/components/page-frame.astro',
                SiteTitle: './src/components/site-title.astro',
                SocialIcons: './src/components/social-icons.astro',
                ThemeProvider: './src/components/theme-provider.astro',
                ThemeSelect: './src/components/theme-toggle.astro',
            },
            customCss: ['./src/styles/docs.css'],
            // The docs as text for language models: /docs/llms.txt lists the texts, llms-full.txt is every page,
            // llms-small.txt is the pages without the reference and the changelog, and each set below is one section.
            // .github/assemble-site.sh copies llms.txt to the root of relayout.net, where the convention looks for it.
            plugins: [
                starlightLlmsTxt({
                    projectName: 'Relayout',
                    description:
                        'Relayout is a CSS library that lays out pages with `rl-` classes. Four layouts set the '
                        + 'direction, utilities adjust the positioning, and optional extras add borders, colors, fonts '
                        + 'and shadows. Layouts adapt to the space they have.',
                    details: [
                        '- Every class and custom property is on the [Reference](https://relayout.net/docs/reference/) '
                        + 'page, built from the stylesheet of the latest release. A class that is not there does nothing '
                        + 'and shows no error: `npx @relayoutui/relayout check src` lists each one in a project.',
                        '- Where Relayout has no class, such as a change at a width or a set number of grid columns, a '
                        + 'page writes CSS of its own: [Where it stops](https://relayout.net/docs/introduction/#where-it-stops).',
                        '- For a coding agent, the agent skill teaches the classes, the rules that depend on the parent, '
                        + 'and a loop of checking the names and looking at the page: '
                        + '[Agent skill](https://relayout.net/docs/agent-skill/).',
                    ].join('\n'),
                    customSets: [
                        {
                            label: 'Getting started',
                            paths: ['introduction', 'install', 'web-components', 'frameworks', 'composition', 'existing-projects', 'agent-skill'],
                            description: 'the idea, installing, rl-div in a shadow root, React and Vue, composing pages with recipes, Relayout beside other CSS, and the agent skill',
                        },
                        {
                            label: 'Layouts',
                            paths: ['layouts/**'],
                            description: 'the column, the row, the grid and the frame',
                        },
                        {
                            label: 'Utilities',
                            paths: ['utilities/**'],
                            description: 'gap, alignment, justification, padding, wrapping, width, height, fill and scroll, and sticky',
                        },
                        {
                            label: 'Extras',
                            paths: ['extras/**'],
                            description: 'borders, radius, dividers, the palette and dark mode, fonts and text, shadows and outlines',
                        },
                        {
                            label: 'Reference',
                            paths: ['reference', 'changelog'],
                            description: 'every class and custom property, and the changes between versions',
                        },
                    ],
                    promote: ['index*', 'introduction', 'install', 'agent-skill'],
                    exclude: ['reference', 'changelog'],
                    // Starlight's link beside each heading would be a "Section titled" line under it.
                    customSelectors: { all: ['.sl-anchor-link'] },
                    // Lines kept, so a heading of the small text stays on a line of its own. The source of each
                    // example is in a <details> under its preview, so the small text and the sets keep those.
                    minify: { whitespace: false, details: false },
                }),
            ],
            sidebar: [
                {
                    label: 'Getting Started',
                    items: [
                        { slug: 'introduction', label: 'Introduction' },
                        { slug: 'install', label: 'Installation' },
                        { slug: 'web-components', label: 'Web components' },
                        { slug: 'frameworks', label: 'Frameworks' },
                        { slug: 'composition', label: 'Composition' },
                        { slug: 'existing-projects', label: 'Existing projects' },
                        { slug: 'agent-skill', label: 'Agent skill' },
                    ],
                },
                {
                    label: 'Layouts',
                    items: [
                        { slug: 'layouts/column', label: 'Column' },
                        { slug: 'layouts/row', label: 'Row' },
                        { slug: 'layouts/grid', label: 'Grid' },
                        { slug: 'layouts/frame', label: 'Frame' },
                    ],
                },
                {
                    label: 'Utilities',
                    items: [
                        { slug: 'utilities/gap', label: 'Gap' },
                        { slug: 'utilities/align', label: 'Align' },
                        { slug: 'utilities/justify', label: 'Justify' },
                        { slug: 'utilities/padding', label: 'Padding' },
                        { slug: 'utilities/wrapping', label: 'Wrapping' },
                        { slug: 'utilities/width', label: 'Width' },
                        { slug: 'utilities/height', label: 'Height, fill and scroll' },
                        { slug: 'utilities/sticky', label: 'Sticky' },
                    ],
                },
                {
                    label: 'Extras',
                    items: [
                        { slug: 'extras/border', label: 'Border' },
                        { slug: 'extras/radius', label: 'Radius' },
                        { slug: 'extras/divider', label: 'Divider' },
                        { slug: 'extras/palette', label: 'Palette' },
                        { slug: 'extras/fonts', label: 'Fonts' },
                        { slug: 'extras/shadows', label: 'Shadows' },
                        { slug: 'extras/outline', label: 'Outline' },
                    ],
                },
                { slug: 'reference', label: 'Reference' },
            ],
        }),
    ],
});

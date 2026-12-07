// Writes the installed Relayout version where a page says {{version}}: in its text, its inline code and its code
// blocks. The examples of install.md and web-components.md name the version that way, so moving the dependency in
// package.json moves them with it (README.md, *Relayout version*).

import { version } from '../../scripts/build-info.mjs';

/** What a page writes in place of the Relayout version. */
export const VERSION_PLACEHOLDER = '{{version}}';

/**
 * Satteri mdast plugin that fills in the installed Relayout version. It goes before the preview blocks, so a preview
 * gets the version too.
 * @returns {{ name: string, text: Function, inlineCode: Function, code: Function }} the plugin, for
 *     `satteri({ mdastPlugins })`
 * @throws {Error} when @relayoutui/relayout isn't installed, since every page would name no version
 */
export function relayoutVersion()
{
    const installed = version();
    if (!installed) throw new Error('@relayoutui/relayout is not installed in docs-site: run `npm install` first');

    const fill = (node, ctx) =>
    {
        if (node.value.includes(VERSION_PLACEHOLDER))
        {
            ctx.setProperty(node, 'value', node.value.replaceAll(VERSION_PLACEHOLDER, installed));
        }
    };
    return { name: 'relayout-version', text: fill, inlineCode: fill, code: fill };
}

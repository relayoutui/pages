---
title: "Agent skill"
description: "The Relayout agent skill teaches Claude Code, Codex, Cursor and Copilot to lay out pages with the classes, check the names and look at the page."
head:
  - tag: title
    content: "Relayout agent skill for Claude Code, Codex and Cursor"
  - tag: meta
    attrs:
      property: og:title
      content: "Relayout agent skill for Claude Code, Codex and Cursor"
---

The Relayout agent skill teaches an AI coding agent, such as Claude Code, Codex, Cursor or GitHub Copilot, to lay out pages with Relayout. The agent writes the markup with the classes, checks the class names, looks at the page at a phone and a desktop width, and fixes what it finds.

## What it does

Ask the agent for a page, or a part of one, in your own words:

- **A page.** "A landing page with a hero, three features side by side and the pricing plans." The agent writes the markup with the four layouts, which adapt to a phone on their own.
- **An app shell.** "A top bar, the navigation on the left, and a main area that scrolls on its own." The agent picks the height of the window, the row that doesn't wrap and the area that scrolls.
- **A change.** "Put the form in two columns that stack on a phone." The agent changes the classes, and writes CSS of its own only where Relayout has no class.

The skill is a folder in the [Agent Skills](https://agentskills.io) format, which Claude Code, Codex, Cursor, GitHub Copilot and other agents read. An agent loads it when a task is about a page with Relayout, as the skill's description says. It holds what each class does, the rules that depend on the parent, patterns for headers, sidebars, app shells, forms and cards, and the CSS to write [where Relayout stops](/docs/introduction/#where-it-stops).

## Install

With the GitHub CLI, which asks which agent the skill is for and whether to install it in the project or for all your projects; `--agent claude-code` and `--scope project` answer both:

```bash
gh skill install relayoutui/relayout-skills relayout
```

Or with the `skills` command, which puts the skill where each agent looks:

```bash
npx skills add relayoutui/relayout-skills --skill relayout
```

Or copy the [relayout folder](https://github.com/relayoutui/relayout-skills/tree/main/skills/relayout) of `relayoutui/relayout-skills` into your agent's skills folder, such as `.claude/skills/` in your project for Claude Code.

`npx skills add` and a copy put the skill in your project, so it goes with its repository, and so does `gh skill install` with `--scope project`. `gh skill install --scope user` and `npx skills add -g` install it for all your projects.

## The loop

What the skill has the agent do each time:

1. Write or change the markup with the classes, and look up a class it isn't sure of.
2. Check the names with the [check command](/docs/install/#checking-the-class-names): `npx @relayoutui/relayout check src`. A class that Relayout doesn't have does nothing and shows no error; the command lists each one with the name to write.
3. Look at the page. A script of the skill takes pictures of it at a phone width (375 px) and a desktop width (1280 px), and at the desktop width in dark mode, and measures in the same browser what a picture can hide: a page wider than the phone, an element with content and no height, a margin that adds to the gap of a layout, and `relayout.css` not loaded. The agent reads the pictures and compares them with what you asked.
4. Tell you what changed, which widths it looked at, and what it couldn't check.

The script needs Playwright in the project, which the agent installs with `npm install --no-save playwright`, and a browser for it: Playwright's Chromium or Google Chrome. A page of an app needs its dev server, which the agent starts.

## Update

The skill in `relayoutui/relayout-skills` is the one of the latest Relayout release. To update an installed copy:

```bash
gh skill update relayout
```

```bash
npx skills update relayout
```

## Without the skill

An agent can read the docs as text instead: [relayout.net/llms.txt](https://relayout.net/llms.txt) lists them, and [llms-full.txt](https://relayout.net/docs/llms-full.txt) is every page in one file.

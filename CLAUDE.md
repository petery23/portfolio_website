# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Dev Commands

- `npm run dev` — start dev server with Turbopack
- `npm run build` — production build
- `npm run lint` — ESLint
- No test suite configured

## What This Is

A personal portfolio website styled as a VS Code editor. The entire UI is a single-page app that mimics VS Code's layout: title bar, activity bar, sidebar file tree, tabbed editor area, breadcrumb bar, and status bar. "Files" in the tree open content panes (about, projects, blog posts, resume PDF, settings).

## Architecture

- **Next.js 15 + React 19 + TypeScript** — single-page client component (`'use client'` in `app/page.tsx`)
- **Styling**: all layout/theme CSS lives in `app/globals.css` using CSS custom properties (`--accent`, `--text`, `--border`, etc.). Dark mode toggled via `body.dark` class. Tailwind is configured but the VS Code UI uses raw CSS.
- **No routing**: the app has no pages beyond `/`. Navigation is simulated via a file tree and the `active` file in `page.tsx`.

## Key Files

- `app/page.tsx` — the entire app: file tree, tab management, editor chrome, content rendering. All UI state (active file, expanded folders, accent color, dark mode) is managed here.
- `app/data/projects.ts` — project pages (media, links, stack).
- `app/data/blog.tsx` — blog post content as a React component.
- `app/globals.css` — full VS Code theme (light/dark), layout grid, and component styles.

## Patterns

- New project or job: add an entry to `app/data/projects.ts` or `app/data/experience.ts`. The tree, search and addresses follow.
- Résumé: edit `resume/Peter_Yungman_Resume.tex`, compile it with pdflatex, copy the PDF to `public/`, and save page 1 as `public/resume.png` (shown on phones) (one page, no phone, email or address).
- Link preview: `app/opengraph-image.png` is a 1200x630 screenshot of the home page. Retake it when the home page changes.
- New blog post: add it to `app/data/blog.tsx`.
- Each file has a shareable address (`#/projects/postmark-isles`).
- Theme colors: accent color is set via the `--accent` CSS variable at runtime.

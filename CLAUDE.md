# CLAUDE.md

This file provides guidance to Claude Code when working with this repository.

## Project Overview

This is Sam Lee's personal portfolio website built with Astro and Tailwind CSS. It uses Markdown-based content collections for projects, project updates and blog posts.

## Commands

```bash
# Development
npm run dev          # Start dev server at http://localhost:4321

# Build & Deploy
npm run build        # Production build to dist/
npm run preview      # Preview production build

# Type checking
npx astro check      # Run Astro type checker
```

## Architecture

### Key Files
- **`astro.config.mjs`** - Astro configuration with Tailwind integration
- **`tailwind.config.mjs`** - Tailwind CSS configuration with custom colors/fonts
- **`src/data/home.ts`** - Everything the home page shows, in order: featured work, smaller projects, drawings, jobs. Pictures go in `src/assets/home/` and `src/assets/drawings/`, silent clips in `public/videos/home/`
- **`src/data/site.ts`** - Name, tagline and links shared across pages
- **`src/content/config.ts`** - Content collection schemas for projects, project updates, blog

### Content Collections
- **`src/content/projects/`** - 3D modeling and code project markdown files
- **`src/content/blog/`** - Blog post markdown files
- **`src/content/project-updates/<project-slug>/`** - Dated updates to a project, one markdown file each (`project`, `title`, `date`, optional `summary`). They list newest first under the project's write-up; the file name is the update's link anchor (`/projects/<slug>#<file-name>`)

### Components
- **`src/components/Header.astro`** - Name and menu (Work, About, Resume); stays at the top while scrolling
- **`src/components/Footer.astro`** - Footer with social links
- **`src/components/Intro.astro`** - Home page header: photo, tagline, links, jobs
- **`src/components/Jobs.astro`** - List of jobs, on the home and About pages
- **`src/components/WorkImage.astro`** - Home page picture with an optional clip that plays on screen or on hover
- **`src/components/CompanyBadge.astro`** - Company logo on a home page picture, with a lock if the page needs a password
- **`src/components/ProjectPage.astro`** - Project and job pages: title, date and tools, optional large picture or clip, write-up (its styles are here), next project
- **`src/components/NextProject.astro`** - Link to the next project, in home page order
- **`src/components/Lightbox.astro`** - Opens a clicked picture large, with arrow keys; used by project pages and the drawings
- **`src/components/DrawingGallery.astro`** - Home page row of drawings that scrolls sideways; click one to enlarge it

- **`src/components/neighborhood/`** (+ `src/scripts/neighborhood/`) - Interactive pipeline and map on the Neighborhood Generator page; their text and lists are in `src/data/neighborhood.ts`, and the map's plans in `public/media/neighborhood-generator/maps/` load when scrolled near

### Layouts
- **`src/layouts/BaseLayout.astro`** - HTML shell with meta tags, header, footer
- **`src/layouts/ProjectLayout.astro`** - `ProjectPage` in the site shell, with the picture viewer

### Pages
- **`src/pages/index.astro`** - Home page, built from `src/data/home.ts`
- **`src/pages/projects/[...slug].astro`** - Individual project pages (`/projects` itself redirects to the home page)
- **`src/pages/work-experience/`** - Job pages (`/work-experience` itself redirects to About)
- **`src/pages/about.astro`** - About page: photo, bio, jobs, tools, drawings
- **`src/pages/blog/`** - Blog index and dynamic post pages (not linked from the nav)

## Content Schema

Projects use this frontmatter schema:
```yaml
title: string (required)
description: string (required) - shown under the title, unless the write-up already contains it
headline: string (optional) - shown under the title instead of the description
date: date (required) - shown as month and year
thumbnail: string (required) - picture for link previews
madeWith: string[] (required)
links: { label, href }[] (optional) - buttons at the top; the first one stands out
# what fills the top of the page, one of:
heroImage: path to a picture in src/assets/heroes/
heroVideo: path to an mp4 in public/, with a .jpg of the same name beside it
heroVimeo: string - Vimeo video id
```

The write-up is the Markdown below the frontmatter. One with interactive parts is a component instead:
`src/write-ups/<project-slug>.astro`, with only the frontmatter left in the Markdown file.

In a write-up, put pictures and clips in `<figure>`, side by side in `<div class="grid-2">` or `grid-3`
(add `whole` when pictures must not be cropped, `widescreen` for 16:9). Clips with `data-play="view"` play while on screen.
Give each picture and clip its `width` and `height`, so the page keeps its place while they load.
Web-sized copies live in `public/media/<slug>/`.

## Tech Stack

- Astro 4 with TypeScript. `package.json` holds `@astrojs/language-server` at 2.16, the last line built on the compiler Astro 4 uses; `astro check` crashes with 2.17
- Tailwind CSS for styling
- Content Collections for type-safe Markdown
- FormSubmit.co for contact form (sends to smlee.graphics@gmail.com)
- Vercel Web Analytics via `@vercel/analytics/astro` (`<Analytics />` in `BaseLayout.astro`; only reports on Vercel deployments)
- Umami Cloud analytics (script in `BaseLayout.astro` `<head>`) for city-level visitor location; `data-domains` limits counting to the live domains, so local dev and Vercel preview visits are ignored

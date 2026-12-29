# Sam Lee Portfolio

Personal portfolio website showcasing 3D modeling, code projects, and artwork.

Built with [Astro](https://astro.build/) and [Tailwind CSS](https://tailwindcss.com/).

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:4321](http://localhost:4321) to view the site.

## Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npx astro check` | Run type checker |

## Project Structure

```
src/
├── components/     # Reusable Astro components
├── content/        # Markdown content collections
│   ├── projects/   # 3D and code projects
│   └── blog/       # Blog posts
├── layouts/        # Page layouts
└── pages/          # Site pages
```

## Adding Content

Create a new `.md` file in `src/content/projects/`. The frontmatter fields and how to place pictures are described under "Content Schema" in `CLAUDE.md`. To show the project on the home page, add a card in `src/data/home.ts`.

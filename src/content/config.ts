import { defineCollection, reference, z } from 'astro:content';

const projects = defineCollection({
  type: 'content',
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      // Shown under the title in place of the description.
      headline: z.string().optional(),
      date: z.date(),
      // Picture for link previews.
      thumbnail: z.string(),
      madeWith: z.array(z.string()),
      // Buttons at the top of the page; the first one stands out.
      links: z.array(z.object({ label: z.string(), href: z.string() })).default([]),
      // What fills the top of the page: one of these.
      heroImage: image().optional(),
      heroVideo: z.string().optional(),
      heroVimeo: z.string().optional(),
    }),
});

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.date(),
    thumbnail: z.string().optional(),
    tags: z.array(z.string()).optional(),
    draft: z.boolean().default(false),
  }),
});

// Dated updates to a project, listed newest first under its write-up.
// One file per update, in a folder named after the project.
const projectUpdates = defineCollection({
  type: 'content',
  schema: z.object({
    project: reference('projects'),
    title: z.string(),
    date: z.date(),
    summary: z.string().optional(),
  }),
});

export const collections = {
  projects,
  blog,
  'project-updates': projectUpdates,
};

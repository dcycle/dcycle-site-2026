import { defineCollection, z } from 'astro:content';
import { translated } from '../lib/schema.js';

// Each project is a markdown file in ./src/content/projects.
// Only the front matter is used; the markdown body is ignored.
const projects = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    url: z.string().url().optional(),
    tags: z.array(z.string()).default([]),
    description: translated,
  }),
});

const path = z.string().startsWith('/');

// Displayed in a badge, for each language: 0 if the text is not made by AI, or an
// explanation.
const ai = z.object({
  en: z.union([z.literal(0), z.string()]),
  fr: z.union([z.literal(0), z.string()]),
});

// A section of a page. "structure" is the id of a file in
// ./src/components/sections; the rest is passed to it (see ./src/lib/sections.js).
const section = z.object({ structure: z.string() }).passthrough();

// Each markdown file in ./src/content/pages is a page, published in each
// language at the given path. The markdown body is only used by the section
// "body".
const pages = defineCollection({
  type: 'content',
  schema: z.object({
    // Never change an id: menu items and other pages use it to refer to a page.
    id: z.string(),
    title: translated,
    path: z.object({ fr: path, en: path }),
    // Only displayed by the section "blog_body".
    ai: ai.optional(),
    // Addresses on the old blog, which redirect to the page in English.
    redirect_from: z.array(path).default([]),
    // The id of another page. If it is set, everything else in this page is
    // ignored, and its addresses redirect to that page in the same language.
    redirect_to: z.string().optional(),
    sections: z.array(section).default([]),
    // True if the page has its own file in ./src/pages, like the homepage.
    custom_route: z.boolean().default(false),
  }),
});

// Each markdown file in ./src/content/studies is a case study. Only the front
// matter is used.
const studies = defineCollection({
  type: 'content',
  schema: z.object({
    title: translated,
    // Used by the case_studies_list section to choose which studies to list.
    tags: z.array(z.string()).default([]),
    // The client's website.
    url: z.object({ fr: z.string().url(), en: z.string().url() }).optional(),
  }),
});

// YAML reads an unquoted id such as 2026-05-04 as a date, and 17 as a number.
const id = z.preprocess(
  (value) => (value instanceof Date ? value.toISOString().slice(0, 10) : String(value ?? '')),
  z.string().min(1)
);

// Each markdown file in ./src/content/blog is a post. The body contains each
// language after a marker such as <!-- lang: en -->.
const blog = defineCollection({
  type: 'content',
  schema: z.object({
    id,
    // The original language of the post, which is also that of the title.
    lang: z.enum(['en', 'fr']).default('en'),
    title: z.string(),
    // The title in the other language.
    translated_title: z.string().optional(),
    date: z.date().optional(),
    // When the post was last brought up to date.
    updated: z.date().optional(),
    tags: z.array(z.string()).default([]),
    // The id of an image in ./src/content/images.
    image: z.string().optional(),
    // The id of a person in ./src/content/people.
    author: z.string().optional(),
    ai: ai.optional(),
    // Address on the old blog; its last part is used in the new address.
    permalink: path,
    // Other old addresses, which redirect to the post.
    redirect_from: z.array(path).default([]),
  }),
});

// Each markdown file in ./src/content/tutorials is a page of the tutorial
// introduced by a blog post. The body contains both languages, like a post.
const tutorials = defineCollection({
  type: 'content',
  schema: z.object({
    title: translated,
    // The id of the blog post.
    post: id,
    // Order of the page, for the links to the previous and next pages. Pages
    // such as a glossary have none.
    step: z.number().optional(),
    // Address on the old blog, which redirects to the page.
    permalink: path,
  }),
});

// Each markdown file in ./src/content/images describes an image. Only the front
// matter is used.
const images = defineCollection({
  type: 'content',
  schema: z.object({
    // Used by other content, such as blog posts, to refer to the image.
    id: z.string(),
    ai: z.number().optional(),
    // An address, or text such as the name of the photographer.
    source: z.string().optional(),
    license: z.string().optional(),
    description: translated,
    // A date, a year, or text such as "the 1980s".
    date: z.union([z.date(), z.number(), z.string()]).optional(),
    // From the root of the project. Astro makes a smaller version for the site.
    file: z.string().startsWith('src/assets/images/'),
  }),
});

// Each markdown file in ./src/content/people is a person. Only the front matter
// is used.
const people = defineCollection({
  type: 'content',
  schema: z.object({
    // Used by blog posts to refer to their author.
    id: z.string(),
    name: z.string(),
    // The id of an image in ./src/content/images.
    picture: z.string(),
  }),
});

export const collections = { projects, pages, studies, blog, tutorials, images, people };

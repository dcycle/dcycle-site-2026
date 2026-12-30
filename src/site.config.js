export const siteName = 'Dcycle'

// Displayed under the logo in the footer.
export const slogan = {
  fr: 'Consultant à échelle humaine',
  en: 'Human-scale consulting',
}

// Blog posts not written or updated for more than this number of months display
// a warning that they may be out of date. At least 12, as the warning gives the
// age in years.
export const blog_posts_fresh_time_months = 30

// The contact form is displayed once this is set to the id of a form created at
// https://formspree.io: the last part of its address, https://formspree.io/f/(id).
export const formspree_form_id = ''

// Set to true to display the newsletter subscription form in the footer. For now
// the form is only an example: it sends nothing.
export const display_newsletter = false

// Prefixes a root-relative path (e.g. '/img/logo.svg') with the site's
// deployed base path, so links and assets resolve correctly when the site
// is served from a subpath (e.g. GitHub Pages project sites).
// External URLs (e.g. 'https://blog.dcycle.com') are returned unchanged.
export const withBase = (path) =>
  path.startsWith('/') ? `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}` : path

// Links used in several menus.
const blog = {
  id: 'blog',
};
const projects = {
  id: 'projects',
};
const approach = {
  id: 'approach',
};
const snippets = {
  id: 'snippets',
};
const contact = {
  id: 'contact',
  en: {
    name: 'Contact',
    path: 'https://blog.dcycle.com/contact/'
  },
  fr: {
    name: 'Contact',
    path: 'https://blog.dcycle.com/contact/'
  },
};

// The id is the one of a page in ./src/content/pages, and is used to highlight
// the current page's menu item. The name and path come from that page, unless
// they are set here (for example for external links).
export const topMenu = [
  projects,
  approach,
  blog,
];

// The button at the end of the top menu.
export const topMenuButton = contact;

// The links in the footer. They work like the ones of topMenu.
export const footerMenu = [
  snippets,
  blog,
  contact,
];

export const smallMenu = [
  {
    fr: {
      name: 'Guide de style',
      path: '/no-robots/fr/guide-de-style/sections'
    },
    en: {
      name: 'Style guide',
      path: '/no-robots/en/style-guide/sections'
    },
  },
];

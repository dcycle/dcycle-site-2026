export const siteName = 'Dcycle'

// Prefixes a root-relative path (e.g. '/img/logo.svg') with the site's
// deployed base path, so links and assets resolve correctly when the site
// is served from a subpath (e.g. GitHub Pages project sites).
// External URLs (e.g. 'https://blog.dcycle.com') are returned unchanged.
export const withBase = (path) =>
  path.startsWith('/') ? `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}` : path

// The id is the one of a page in ./src/content/pages, and is used to highlight
// the current page's menu item. The name and path come from that page, unless
// they are set here (for example for external links).
export const topMenu = [
  {
    id: 'services',
  },
  {
    id: 'projects',
  },
  {
    id: 'drupal',
  },
  {
    id: 'static',
  },
  {
    id: 'environment',
  },
  {
    id: 'blog',
  },
];

export const smallMenu = [
  {
    fr: {
      name: 'Composantes',
      path: '/no-robots/fr/composantes'
    },
    en: {
      name: 'Components',
      path: '/no-robots/en/components'
    },
  },
];

export const t = {
  tagline: {
    fr: 'Consultant numérique',
    en: 'Digital Consultant',
  },
  subtitle: {
    fr: 'Drupal, sites statiques, automatisation, assurance qualité, gestion de projet.',
    en: 'Drupal, static site generation, automation, QA, project management.',
  },
  viewProject: {
    fr: 'Voir le projet',
    en: 'View project',
  },
  notTranslated: {
    fr: "Cet article n'est pas encore traduit en français.",
    en: 'This post has not been translated into English yet.',
  },
};

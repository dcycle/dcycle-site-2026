export const siteName = 'Dcycle'

// Prefixes a root-relative path (e.g. '/img/logo.svg') with the site's
// deployed base path, so links and assets resolve correctly when the site
// is served from a subpath (e.g. GitHub Pages project sites).
export const withBase = (path) => `${import.meta.env.BASE_URL.replace(/\/$/, '')}${path}`

export const topMenu = [
  {
    fr: {
      name: 'Services',
      path: '/fr/services'
    },
    en: {
      name: 'Services',
      path: '/services'
    },
  },
  {
    fr: {
      name: 'Blogue',
      path: 'https://blog.dcycle.com'
    },
    en: {
      name: 'Blog',
      path: 'https://blog.dcycle.com'
    },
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
};

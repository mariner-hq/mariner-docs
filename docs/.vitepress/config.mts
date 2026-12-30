import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Mariner',
  description: 'Self-hosted media server for movies, TV, and music.',
  cleanUrls: true,
  // Public assets are not pages; VitePress would flag links to them.
  ignoreDeadLinks: [/^\/examples\//],
  lastUpdated: true,
  head: [
    ['link', { rel: 'icon', href: '/logo-mark.svg' }],
    ['meta', { name: 'theme-color', content: '#f8fafc', media: '(prefers-color-scheme: light)' }],
    ['meta', { name: 'theme-color', content: '#131314', media: '(prefers-color-scheme: dark)' }],
    ['meta', { name: 'og:type', content: 'website' }],
    ['meta', { name: 'og:site_name', content: 'Mariner' }],
    ['meta', { name: 'og:title', content: 'Mariner documentation' }],
    ['meta', { name: 'og:description', content: 'Install, configure, and use Mariner, a self-hosted media server.' }],
  ],
  markdown: {
    theme: { light: 'github-light', dark: 'github-dark' },
  },
  themeConfig: {
    logo: { light: '/logo-light.svg', dark: '/logo.svg', alt: 'Mariner' },
    siteTitle: 'Mariner',
    nav: [
      { text: 'Guide', link: '/guide/introduction', activeMatch: '/guide/' },
      { text: 'Features', link: '/features/playback', activeMatch: '/features/' },
      { text: 'Reference', link: '/reference/configuration', activeMatch: '/reference/(?!api)' },
      { text: 'API', link: '/reference/api' },
      { text: 'Roadmap', link: '/roadmap' },
      { text: 'GitHub', link: 'https://github.com/mariner-hq/mariner' },
    ],
    sidebar: [
      {
        text: 'Getting started',
        items: [
          { text: 'What is Mariner?', link: '/guide/introduction' },
          { text: 'Quick start', link: '/guide/quick-start' },
          { text: 'What’s new in v0.4.0', link: '/guide/release' },
          { text: 'Watch on iPhone', link: '/guide/iphone' },
          { text: 'Watch on Samsung and LG TVs', link: '/guide/smart-tv' },
          { text: 'First run', link: '/guide/first-run' },
          { text: 'Libraries and scanning', link: '/guide/libraries' },
        ],
      },
      {
        text: 'Install and operate',
        items: [
          { text: 'LG webOS preview', link: '/guide/lg-webos' },
          { text: 'Samsung Tizen preview', link: '/guide/samsung-tizen' },
          { text: 'Docker', link: '/guide/docker' },
          { text: 'Single binary', link: '/guide/binary' },
          { text: 'Configuration', link: '/guide/configuration' },
          { text: 'Remote access', link: '/guide/remote-access' },
          { text: 'Backups and recovery', link: '/guide/backups' },
          { text: 'Observability', link: '/guide/observability' },
          { text: 'Troubleshooting', link: '/guide/troubleshooting' },
        ],
      },
      {
        text: 'Features',
        items: [
          { text: 'Playback and streaming', link: '/features/playback' },
          { text: 'Subtitles', link: '/features/subtitles' },
          { text: 'Intro and credits markers', link: '/features/markers' },
          { text: 'Trickplay previews', link: '/features/trickplay' },
          { text: 'Downloads', link: '/features/downloads' },
          { text: 'Users and profiles', link: '/features/users' },
          { text: 'Parental controls', link: '/features/parental-controls' },
          { text: 'Guest sharing', link: '/features/guest-sharing' },
          { text: 'Watch together', link: '/features/watch-together' },
          { text: 'Themes and appearance', link: '/features/themes' },
          { text: 'Admin and jobs', link: '/features/admin' },
        ],
      },
      {
        text: 'Reference',
        items: [
          { text: 'Configuration reference', link: '/reference/configuration' },
          { text: 'Supported media', link: '/reference/media' },
          { text: 'TV compatibility', link: '/reference/tv-compatibility' },
          { text: 'Privacy on a shared TV', link: '/reference/tv-privacy' },
          { text: 'Metadata providers', link: '/reference/metadata' },
          { text: 'API overview', link: '/reference/api' },
          { text: 'Realtime events', link: '/reference/events' },
        ],
      },
      {
        text: 'Project',
        items: [{ text: 'Roadmap', link: '/roadmap' }],
      },
    ],
    search: {
      provider: 'local',
      options: {
        detailedView: true,
      },
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/mariner-hq/mariner' }],
    footer: {
      message: 'Open source under MIT / Apache-2.0.',
      copyright: '© 2026 Mariner contributors',
    },
    outline: { level: [2, 3] },
    lastUpdatedText: 'Updated',
    docFooter: { prev: 'Previous', next: 'Next' },
    darkModeSwitchLabel: 'Appearance',
    sidebarMenuLabel: 'Menu',
    returnToTopLabel: 'Back to top',
  },
})

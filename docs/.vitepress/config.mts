import { defineConfig } from 'vitepress'

// keifu Pages, built with VitePress (migration branch).
// Language scheme: filename pairs, no locale routing —
// guide.md -> guide.html, guide.ja.md -> guide.ja.html,
// so every URL stays exactly as it was before the migration.
export default defineConfig({
  base: '/keifu/',
  title: 'keifu',
  description: 'One grammar, small tools.',
  // The figures README is a data-folder document, not a page.
  // Its .md URL is preserved by the copy under public/.
  srcExclude: [
    'recipes/figures/README.md',
    // Markdown under public/ is verbatim cargo (it preserves the .md
    // URLs), never a page source.
    'public/**/*.md'
  ],
  head: [
    ['link', { rel: 'icon', href: '/keifu/favicon.svg' }],
    // Cloudflare Web Analytics: the family shares one beacon
    // (same token as the portal entrance, taisukey.github.io).
    [
      'script',
      {
        type: 'module',
        src: 'https://static.cloudflareinsights.com/beacon.min.js',
        'data-cf-beacon': '{"token": "19c172fd8ada47ccb23fe0aa09e2aa4d"}'
      }
    ]
  ],
  themeConfig: {
    logo: { light: '/logo-light.svg', dark: '/logo-dark.svg' },
    search: { provider: 'local' },
    nav: [
      { text: 'Home', link: 'https://taisukey.github.io/' },
      { text: 'Guide', link: '/guide' },
      { text: 'Demo', link: '/demo.html' },
      { text: 'Editor', link: '/edit.html' },
      { text: 'studiotico.com', link: 'https://studiotico.com' }
    ],
    sidebar: [
      {
        text: 'keifu',
        items: [
          { text: 'Guide', link: '/guide' },
          { text: 'ガイド', link: '/guide.ja' },
          { text: 'Grammar', link: '/grammar' },
          { text: '文法', link: '/grammar.ja' },
          { text: 'Converters', link: '/converters' },
          { text: '変換', link: '/converters.ja' },
          { text: 'Conformance', link: '/conformance' },
          { text: '適合', link: '/conformance.ja' },
          { text: 'Theming recipes', link: '/theming-recipes' }
        ]
      },
      {
        text: 'Recipes',
        items: [
          { text: 'Keizu', link: '/recipes/keizu' },
          { text: '系図', link: '/recipes/keizu.ja' },
          { text: 'Pedigree', link: '/recipes/pedigree' },
          { text: 'ペディグリー', link: '/recipes/pedigree.ja' },
          { text: 'Sankey', link: '/recipes/sankey' },
          { text: 'Sankey（数量の流れ）', link: '/recipes/sankey.ja' }
        ]
      }
    ]
  }
})

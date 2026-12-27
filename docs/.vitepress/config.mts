import { defineConfig } from 'vitepress'
import { readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// keifu Pages, built with VitePress.
// Language scheme: filename pairs, no locale routing —
// guide.md -> guide.html, guide.ja.md -> guide.ja.html,
// so every URL stays exactly as it was before the migration.

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')

// --- language pair map ---------------------------------------------------
// A page's language is derived from the actual set of source files,
// never from the filename alone: the convention is inverted per section
// (documents: bare = EN, .ja = JA; samples: bare = JA, .en = EN).
// Scan the sources and build stem -> { en, ja } (values: source paths).
// PairLink reads this map to offer only the languages a page exists in.
const EXCLUDED_DIRS = new Set(['public', '.vitepress', 'node_modules'])
const EXCLUDED_FILES = new Set(['recipes/figures/README.md']) // in srcExclude

function scanMarkdown(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (EXCLUDED_DIRS.has(name)) continue
    const full = join(dir, name)
    if (statSync(full).isDirectory()) scanMarkdown(full, out)
    else if (name.endsWith('.md'))
      out.push(relative(srcDir, full).split('\\').join('/'))
  }
  return out
}

type LangMap = Record<string, { en?: string; ja?: string }>
const langMap: LangMap = {}
const bareFiles: string[] = []
for (const rel of scanMarkdown(srcDir)) {
  if (EXCLUDED_FILES.has(rel)) continue
  const suffixed = rel.match(/^(.*)\.(ja|en)\.md$/)
  if (suffixed) {
    ;(langMap[suffixed[1]] ??= {})[suffixed[2] as 'en' | 'ja'] = rel
  } else {
    bareFiles.push(rel)
  }
}
for (const rel of bareFiles) {
  const stem = rel.replace(/\.md$/, '')
  const entry = (langMap[stem] ??= {})
  // A bare file next to a ".en" sibling is the Japanese page (the sample
  // pages); otherwise the bare file is the English page.
  if (entry.en && !entry.ja) entry.ja = rel
  else if (!entry.en) entry.en = rel
}

// --- per-language sidebars -----------------------------------------------
// The sidebar is the family's book tree (the Rex-docs shape): a Portal
// link at the very top (the cover), then one chapter per tool in
// family order — keifu · ohgi · holon · keifu-3d · keifu-tui ·
// keifu-balloon · chatmap. The Portal link is rendered by the theme's
// sidebar-nav-before slot (see theme/index.ts), not by an item in
// this data: a linked item here would enter VitePress's flat prev/next
// list and surface as a new-tab "next" pager on every page the
// sidebar does not list. The keifu chapter is expanded and holds this
// site's own two sections and their pages exactly as before, nested
// one level in; each sibling chapter is collapsed and lists only that
// tool's principal pages (its guide and headline samples, in the
// labels its own sidebar uses), at the version in this sidebar's
// language where one exists.
// Family links carry target: '_self' on the item itself: VPLink honours
// an item's own target over its external-link default, so moving
// between chapters stays in the same tab with no theme override.
// Split by language as before: a page lists only pages of its own
// language (the sibling chapters follow the same rule).
// VitePress resolves the multi-sidebar object by '/'-segment count and,
// among keys of equal length, in config order (first prefix match wins),
// so keys are emitted longest-first within each segment group: suffixed
// keys ('/guide.ja', '/sample-coffee.en') precede the bare stem keys
// they would also prefix-match, and 'print-mono' precedes 'print'.
const FAM = 'https://taisukey.github.io'
const famPage = (text: string, path: string) => ({
  text,
  link: FAM + path,
  target: '_self'
})
const famChapter = (
  text: string,
  path: string,
  items: ReturnType<typeof famPage>[]
) => ({
  text,
  link: FAM + path,
  target: '_self',
  collapsed: true,
  items
})
const sidebarEn = [
  {
    text: 'keifu',
    collapsed: false,
    items: [
      { text: 'Guide', link: '/guide' },
      { text: 'Grammar', link: '/grammar' },
      { text: 'Converters', link: '/converters' },
      { text: 'Conformance', link: '/conformance' },
      { text: 'Performance', link: '/performance.en' },
      { text: 'Theming recipes', link: '/theming-recipes' },
      { text: 'Samples', link: '/samples.en' },
      { text: 'Coffee — a sample to try', link: '/sample-coffee-touch.en' },
      {
        text: 'Recipes',
        items: [
          { text: 'Keizu', link: '/recipes/keizu' },
          { text: 'Pedigree', link: '/recipes/pedigree' },
          { text: 'Sankey', link: '/recipes/sankey' },
          { text: 'Component', link: '/recipes/component' }
        ]
      }
    ]
  },
  famChapter('ohgi', '/ohgi/', [
    famPage('Demo', '/ohgi/demo.en.html'),
    famPage('Showcase', '/ohgi/sample-showcase.en.html'),
    famPage('Meeting sample', '/ohgi/sample-meeting.en.html'),
    famPage('Gauge sample', '/ohgi/sample-gauge.en.html'),
    famPage('Missing values', '/ohgi/docs/missing.en.html')
  ]),
  famChapter('holon', '/holon/', [
    famPage('Demo', '/holon/demo.en.html'),
    famPage('Photo demo', '/holon/demo-photo.en.html'),
    famPage('Meeting sample', '/holon/sample-meeting.en.html'),
    famPage('Fridge sample', '/holon/sample-fridge.en.html'),
    famPage('CSV format', '/holon/docs/csv-format.html'),
    famPage('Measured, not promised', '/holon/docs/measured.html')
  ]),
  famChapter('keifu-3d', '/keifu-3d/index.en.html', [
    famPage('Viewer', '/keifu-3d/proto3d2.en.html'),
    famPage('README', '/keifu-3d/README.html'),
    famPage('SKILL', '/keifu-3d/skills/keifu-3d/SKILL.html')
  ]),
  famChapter('keifu-tui', '/keifu-tui/', [
    famPage('Camp-gear sample', '/keifu-tui/sample-camp-gear.en.html'),
    famPage('Meeting-ledger sample', '/keifu-tui/sample-meeting.en.html'),
    famPage('Missing quantities', '/keifu-tui/docs/missing.html'),
    famPage('Architecture spec', '/keifu-tui/docs/architecture-spec.html'),
    famPage('Measured', '/keifu-tui/docs/measured.html')
  ]),
  famChapter('keifu-balloon', '/keifu-balloon/index.en.html', [
    famPage('Sample: morning standup', '/keifu-balloon/sample-standup.en.html'),
    famPage('Sample: family video call', '/keifu-balloon/sample-family.en.html'),
    famPage('Playground', '/keifu-balloon/playground.en.html'),
    famPage('Playback from audio', '/keifu-balloon/whisper-proto/balloon.en.html'),
    famPage('Embed — the embed player', '/keifu-balloon/EMBED.en.html'),
    famPage('Skin specification', '/keifu-balloon/SKIN.en.html')
  ]),
  famChapter('chatmap', '/chatmap/', [
    famPage('Examples', '/chatmap/examples/'),
    famPage('Chat map (English)', '/chatmap/examples/chat-en.html'),
    famPage('Parts list (English)', '/chatmap/examples/bom-en.html'),
    famPage(
      'Cross-meeting search (English)',
      '/chatmap/sample-meeting-search.en.html'
    ),
    famPage('Quote drawer (English)', '/chatmap/sample-quote-drawer.en.html')
  ])
]
const sidebarJa = [
  {
    text: 'keifu',
    collapsed: false,
    items: [
      { text: 'ガイド', link: '/guide.ja' },
      { text: '文法', link: '/grammar.ja' },
      { text: '変換', link: '/converters.ja' },
      { text: '適合', link: '/conformance.ja' },
      { text: '性能', link: '/performance' },
      { text: 'テーマのレシピ', link: '/theming-recipes.ja' },
      { text: '見本', link: '/samples' },
      { text: 'コーヒー・試作事例', link: '/sample-coffee-touch' },
      {
        text: 'Recipes',
        items: [
          { text: '系図', link: '/recipes/keizu.ja' },
          { text: 'ペディグリー', link: '/recipes/pedigree.ja' },
          { text: 'Sankey（数量の流れ）', link: '/recipes/sankey.ja' },
          { text: 'コンポーネント', link: '/recipes/component.ja' }
        ]
      }
    ]
  },
  famChapter('ohgi', '/ohgi/README.ja.html', [
    famPage('デモ（日本語）', '/ohgi/demo.html'),
    famPage('見本帳', '/ohgi/sample-showcase.html'),
    famPage('会議の見本', '/ohgi/sample-meeting.html'),
    famPage('計器の見本', '/ohgi/sample-gauge.html'),
    famPage('欠けの文法', '/ohgi/docs/missing.html')
  ]),
  famChapter('holon', '/holon/README.ja.html', [
    famPage('デモ', '/holon/demo.html'),
    famPage('写真デモ', '/holon/demo-photo.html'),
    famPage('会議の見本', '/holon/sample-meeting.html'),
    famPage('冷蔵庫の見本', '/holon/sample-fridge.html'),
    famPage('CSV形式', '/holon/docs/csv-format.ja.html'),
    famPage('実測の記録', '/holon/docs/measured.ja.html')
  ]),
  famChapter('keifu-3d', '/keifu-3d/', [
    famPage('ビューア', '/keifu-3d/proto3d2.html'),
    famPage('日本語 README', '/keifu-3d/README.ja.html'),
    famPage('SKILL', '/keifu-3d/skills/keifu-3d/SKILL.ja.html')
  ]),
  famChapter('keifu-tui', '/keifu-tui/README.ja.html', [
    famPage('キャンプ道具の見本', '/keifu-tui/sample-camp-gear.html'),
    famPage('会議台帳の見本', '/keifu-tui/sample-meeting.html'),
    famPage('欠けの個数', '/keifu-tui/docs/missing.ja.html'),
    famPage('設計仕様', '/keifu-tui/docs/architecture-spec.ja.html'),
    famPage('実測', '/keifu-tui/docs/measured.ja.html')
  ]),
  famChapter('keifu-balloon', '/keifu-balloon/', [
    famPage('見本：朝のスタンドアップ', '/keifu-balloon/sample-standup.html'),
    famPage('見本：家族のビデオ通話', '/keifu-balloon/sample-family.html'),
    famPage('プレイグラウンド', '/keifu-balloon/playground.html'),
    famPage('音声からの再生', '/keifu-balloon/whisper-proto/balloon.html'),
    famPage('埋め込み版の案内', '/keifu-balloon/EMBED.html'),
    famPage('スキン仕様', '/keifu-balloon/SKIN.html')
  ]),
  famChapter('chatmap', '/chatmap/index-ja.html', [
    famPage('作例一覧', '/chatmap/examples/index-ja.html'),
    famPage('チャット地図（日本語）', '/chatmap/examples/chat-ja.html'),
    famPage('部品表（日本語）', '/chatmap/examples/bom-ja.html'),
    famPage('発話の横断検索', '/chatmap/sample-meeting-search.html'),
    famPage('引用ドロワー', '/chatmap/sample-quote-drawer.html')
  ])
]

const sidebarByKey: Record<string, typeof sidebarEn> = {}
{
  const entries: [string, typeof sidebarEn][] = []
  for (const langs of Object.values(langMap)) {
    if (langs.en) entries.push(['/' + langs.en.replace(/\.md$/, ''), sidebarEn])
    if (langs.ja) entries.push(['/' + langs.ja.replace(/\.md$/, ''), sidebarJa])
  }
  // Catch-all for any future page filed under recipes/ (English face).
  entries.push(['/recipes/', sidebarEn])
  entries.sort((a, b) => {
    const seg = b[0].split('/').length - a[0].split('/').length
    return seg !== 0 ? seg : b[0].length - a[0].length
  })
  for (const [key, sidebar] of entries) sidebarByKey[key] = sidebar
}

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
  // Per-page <html lang>: the SSG template stamps the site-wide lang
  // on every page, so rewrite it here from the same langMap the
  // sidebars and switcher are built from (transformHtml receives the
  // page's own data). English pages get "en", Japanese pages "ja".
  transformHtml(code, _id, ctx) {
    const rel = ctx.pageData.relativePath
    let lang = 'en'
    for (const langs of Object.values(langMap)) {
      if (langs.ja === rel) { lang = 'ja'; break }
      if (langs.en === rel) { lang = 'en'; break }
    }
    return code.replace('<html lang="en-US"', `<html lang="${lang}"`)
  },
  // Body links into the family (anything under taisukey.github.io)
  // open in the same tab. VitePress's link plugin adds target="_blank"
  // to every external link that carries no target yet, and its client
  // router leaves any link that HAS a target attribute alone -- so
  // pre-setting target="_self" on family links before that rule
  // renders them gives same-tab navigation with no router hijack.
  // Links anywhere else keep the default new-tab behaviour.
  markdown: {
    config(md) {
      const renderLinkOpen = md.renderer.rules.link_open
      md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
        const token = tokens[idx]
        const href = token.attrGet('href') ?? ''
        if (
          href === 'https://taisukey.github.io' ||
          href.startsWith('https://taisukey.github.io/')
        ) {
          token.attrSet('target', '_self')
        }
        return renderLinkOpen
          ? renderLinkOpen(tokens, idx, options, env, self)
          : self.renderToken(tokens, idx, options)
      }
    }
  },
  themeConfig: {
    logo: { light: '/logo-light.svg', dark: '/logo-dark.svg' },
    search: { provider: 'local' },
    // Custom field: the language pair map built above, read by PairLink.
    langMap,
    // Family links (anything under taisukey.github.io) carry
    // target: '_self' on the item, the same built-in the sidebar tree
    // uses: they stay in the tab instead of taking VPLink's
    // external-link default. studiotico.com keeps the default.
    nav: [
      { text: 'Home', link: 'https://taisukey.github.io/', target: '_self' },
      { text: 'Guide', link: '/guide' },
      { text: 'Playground', link: '/playground' },
      {
        text: 'Editor',
        link: 'https://taisukey.github.io/keifu/edit.html',
        target: '_self'
      },
      { text: 'studiotico.com', link: 'https://studiotico.com' }
    ],
    // Custom field: the Japanese nav items. The replacement nav menus
    // (theme/NavBarMenu.vue / NavScreenMenu.vue, wired via the vite
    // aliases below) pick this set when the current page is Japanese,
    // per langMap. Labels are the site's own Japanese words, as used
    // in the pages' in-body link lines (ガイド / デモ / エディタ);
    // 'Home' (the portal, Japanese only) and the studiotico.com brand
    // link are the same in both languages.
    navJa: [
      { text: 'Home', link: 'https://taisukey.github.io/', target: '_self' },
      { text: 'ガイド', link: '/guide.ja' },
      { text: 'プレイグラウンド', link: '/playground.ja' },
      {
        text: 'エディタ',
        link: 'https://taisukey.github.io/keifu/edit.ja.html',
        target: '_self'
      },
      { text: 'studiotico.com', link: 'https://studiotico.com' }
    ],
    sidebar: sidebarByKey
  },
  // Replace the default theme's two nav menus with route-aware ones
  // that follow the page language (see theme/nav-items.ts). Every
  // other default component is untouched.
  vite: {
    resolve: {
      alias: [
        {
          find: /^.*\/VPNavBarMenu\.vue$/,
          replacement: fileURLToPath(
            new URL('./theme/NavBarMenu.vue', import.meta.url)
          )
        },
        {
          find: /^.*\/VPSidebar\.vue$/,
          replacement: fileURLToPath(
            new URL('./theme/VPSidebar.vue', import.meta.url)
          )
        },
        {
          find: /^.*\/VPNavScreenMenu\.vue$/,
          replacement: fileURLToPath(
            new URL('./theme/NavScreenMenu.vue', import.meta.url)
          )
        }
      ]
    }
  }
})

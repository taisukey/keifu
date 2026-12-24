import { computed } from 'vue'
import { useData } from 'vitepress'

// Route-aware top navigation for the filename-pair language scheme.
// theme.nav holds the English items; theme.navJa (both set in
// config.mts) holds the Japanese ones. Which set applies is derived
// from the current page through theme.langMap — the same scan-built
// pair map PairLink uses — so the nav follows the page language on
// direct load (SSG) and across client-side navigation alike.
type LangMap = Record<string, { en?: string; ja?: string }>

export function useNavItems() {
  const { page, theme } = useData()
  return computed(() => {
    const t = theme.value as {
      nav?: unknown
      navJa?: unknown
      langMap?: LangMap
    }
    const rel = page.value.relativePath
    const map = t.langMap ?? {}
    for (const langs of Object.values(map)) {
      if (langs.ja === rel && t.navJa) return t.navJa
      if (langs.en === rel) return t.nav
    }
    return t.nav
  })
}

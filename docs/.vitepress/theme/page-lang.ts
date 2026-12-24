import { computed } from 'vue'
import { useData } from 'vitepress'

// The current page's language, derived from theme.langMap — the pair
// map config.mts builds by scanning the source files (the same source
// PairLink and the nav menus use). Pages with no pair fall back to
// English, the site's default face.
type LangMap = Record<string, { en?: string; ja?: string }>

export function usePageLang() {
  const { page, theme } = useData()
  return computed<'en' | 'ja'>(() => {
    const rel = page.value.relativePath
    const map = (theme.value as { langMap?: LangMap }).langMap ?? {}
    for (const langs of Object.values(map)) {
      if (langs.ja === rel) return 'ja'
      if (langs.en === rel) return 'en'
    }
    return 'en'
  })
}

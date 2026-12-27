<script setup lang="ts">
import { ref } from 'vue'
import { usePageLang } from './page-lang'

// Family chapter bar: one slim strip under the top navigation that
// treats the separate family sites as chapters of one book. The strip
// is the default face — the current chapter marked in amber, the rest
// plain same-tab links. The fold toggle (目次 / Contents, following
// the page language like the rest of the chrome) opens the family as
// a small tree in-flow under the strip: Portal as the trunk, the
// tools as branches, chapters only (no per-site sections). State is
// per-page and starts closed on every load — no persistence, the
// same stance as the rest of this theme.
const lang = usePageLang()
const open = ref(false)

const CURRENT = 'keifu'
const chapters = [
  { id: 'portal', label: 'Portal', href: 'https://taisukey.github.io/' },
  { id: 'keifu', label: 'keifu', href: 'https://taisukey.github.io/keifu/' },
  { id: 'ohgi', label: 'ohgi', href: 'https://taisukey.github.io/ohgi/' },
  { id: 'holon', label: 'holon', href: 'https://taisukey.github.io/holon/' },
  { id: 'keifu-3d', label: 'keifu-3d', href: 'https://taisukey.github.io/keifu-3d/' },
  { id: 'keifu-tui', label: 'keifu-tui', href: 'https://taisukey.github.io/keifu-tui/' },
  { id: 'keifu-balloon', label: 'keifu-balloon', href: 'https://taisukey.github.io/keifu-balloon/' },
  { id: 'chatmap', label: 'chatmap', href: 'https://taisukey.github.io/chatmap/' }
]
const root = chapters[0]
const branches = chapters.slice(1)
</script>

<template>
  <div class="st-chbar">
    <nav class="st-chbar-strip" aria-label="keifu family">
      <template v-for="(c, i) in chapters" :key="c.id">
        <span v-if="i" class="st-chbar-sep" aria-hidden="true"></span>
        <span
          v-if="c.id === CURRENT"
          class="st-chbar-cur"
          aria-current="page"
          >{{ c.label }}</span
        >
        <a v-else :href="c.href">{{ c.label }}</a>
      </template>
      <button
        type="button"
        class="st-chbar-toggle"
        :aria-expanded="open"
        @click="open = !open"
      >
        {{ lang === 'ja' ? '目次' : 'Contents' }}
        <span class="st-chbar-mark" aria-hidden="true">{{
          open ? '▾' : '▸'
        }}</span>
      </button>
    </nav>
    <div v-if="open" class="st-chbar-tree">
      <div class="st-chbar-root">
        <span
          v-if="root.id === CURRENT"
          class="st-chbar-cur"
          aria-current="page"
          >{{ root.label }}</span
        >
        <a v-else :href="root.href">{{ root.label }}</a>
      </div>
      <ul class="st-chbar-branches">
        <li v-for="c in branches" :key="c.id">
          <span
            v-if="c.id === CURRENT"
            class="st-chbar-cur"
            aria-current="page"
            >{{ c.label }}</span
          >
          <a v-else :href="c.href">{{ c.label }}</a>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.st-chbar {
  --st-chbar-line: var(--vp-c-divider);
  font-size: 13px;
  line-height: 22px;
  color: var(--vp-c-text-2);
  border-bottom: 1px solid var(--st-chbar-line);
  padding-bottom: 8px;
}
.st-chbar-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}
.st-chbar-strip a {
  color: var(--vp-c-text-2);
  text-decoration: none;
}
.st-chbar-strip a:hover {
  color: var(--vp-c-text-1);
}
.st-chbar-sep {
  flex: none;
  width: 1px;
  height: 10px;
  background: var(--st-chbar-line);
  margin: 0 10px;
}
.st-chbar-cur {
  color: #e8a100;
  font-weight: 600;
}
.st-chbar-toggle {
  margin-left: auto;
  flex: none;
  background: none;
  border: 0;
  padding: 0 0 0 16px;
  font: inherit;
  color: var(--vp-c-text-2);
  cursor: pointer;
}
.st-chbar-toggle:hover {
  color: var(--vp-c-text-1);
}
.st-chbar-mark {
  font-size: 11px;
}
.st-chbar-tree {
  padding-top: 8px;
}
.st-chbar-tree a {
  color: var(--vp-c-text-2);
  text-decoration: none;
}
.st-chbar-tree a:hover {
  color: var(--vp-c-text-1);
}
.st-chbar-root {
  position: relative;
}
.st-chbar-root::after {
  content: '';
  position: absolute;
  left: 7px;
  top: 100%;
  height: 4px;
  border-left: 1px solid var(--st-chbar-line);
}
.st-chbar-branches {
  list-style: none;
  margin: 4px 0 0 7px;
  padding: 0 0 0 17px;
}
.st-chbar-branches li {
  position: relative;
}
.st-chbar-branches li::before {
  content: '';
  position: absolute;
  left: -17px;
  top: 0;
  height: 100%;
  border-left: 1px solid var(--st-chbar-line);
}
.st-chbar-branches li:last-child::before {
  height: 12px;
}
.st-chbar-branches li::after {
  content: '';
  position: absolute;
  left: -17px;
  top: 11px;
  width: 13px;
  border-top: 1px solid var(--st-chbar-line);
}
</style>

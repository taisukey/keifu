<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const { page } = useData()

// Filename-pair language scheme (no locale routing, URLs unchanged).
// Default: guide.md (EN) <-> guide.ja.md (JA).
// Inverted stems (the sample pages): sample-coffee.md (JA) <-> sample-coffee.en.md (EN).
const INVERTED = ['sample-coffee', 'sample-convert', 'sample-flow', 'sample-genryu', 'sample-site-tree']

const pair = computed(() => {
  const rel = page.value.relativePath
  const suffixed = rel.match(/^(.*)\.(ja|en)\.md$/)
  let current: 'en' | 'ja'
  let pairRel: string
  if (suffixed) {
    current = suffixed[2] as 'en' | 'ja'
    pairRel = suffixed[1] + '.md'
  } else {
    const stem = rel.replace(/\.md$/, '')
    const name = stem.split('/').pop() as string
    if (INVERTED.includes(name)) {
      current = 'ja'
      pairRel = stem + '.en.md'
    } else {
      current = 'en'
      pairRel = stem + '.ja.md'
    }
  }
  return { current, href: withBase('/' + pairRel.replace(/\.md$/, '.html')) }
})
</script>

<template>
  <p class="pair-link">
    <template v-if="pair.current === 'en'"><b>English</b> · <a :href="pair.href">日本語</a></template>
    <template v-else><a :href="pair.href">English</a> · <b>日本語</b></template>
  </p>
</template>

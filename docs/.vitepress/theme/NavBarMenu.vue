<script lang="ts" setup>
import VPNavBarMenuLink from '../../node_modules/vitepress/dist/client/theme-default/components/VPNavBarMenuLink.vue'
import VPNavBarMenuGroup from '../../node_modules/vitepress/dist/client/theme-default/components/VPNavBarMenuGroup.vue'
import { useNavItems } from './nav-items'

// Drop-in replacement for the default theme's VPNavBarMenu (wired in
// config.mts via a vite alias): same markup and styles, but the items
// come from useNavItems() so the desktop nav follows the page language.
const items = useNavItems()
</script>

<template>
  <nav
    v-if="items"
    aria-labelledby="main-nav-aria-label"
    class="VPNavBarMenu"
  >
    <span id="main-nav-aria-label" class="visually-hidden">
      Main Navigation
    </span>
    <template v-for="item in items" :key="JSON.stringify(item)">
      <VPNavBarMenuLink v-if="'link' in item" :item="item" />
      <component
        v-else-if="'component' in item"
        :is="item.component"
        v-bind="item.props"
      />
      <VPNavBarMenuGroup v-else :item="item" />
    </template>
  </nav>
</template>

<style scoped>
.VPNavBarMenu {
  display: none;
}

@media (min-width: 768px) {
  .VPNavBarMenu {
    display: flex;
  }
}
</style>

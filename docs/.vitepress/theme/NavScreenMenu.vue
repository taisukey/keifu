<script lang="ts" setup>
import VPNavScreenMenuLink from '../../node_modules/vitepress/dist/client/theme-default/components/VPNavScreenMenuLink.vue'
import VPNavScreenMenuGroup from '../../node_modules/vitepress/dist/client/theme-default/components/VPNavScreenMenuGroup.vue'
import { useNavItems } from './nav-items'

// Drop-in replacement for the default theme's VPNavScreenMenu (wired
// in config.mts via a vite alias): same markup, but the items come
// from useNavItems() so the mobile nav follows the page language.
const items = useNavItems()
</script>

<template>
  <nav v-if="items" class="VPNavScreenMenu">
    <template v-for="item in items" :key="JSON.stringify(item)">
      <VPNavScreenMenuLink v-if="'link' in item" :item="item" />
      <component
        v-else-if="'component' in item"
        :is="item.component"
        v-bind="item.props"
        screen-menu
      />
      <VPNavScreenMenuGroup
        v-else
        :text="item.text || ''"
        :items="item.items"
      />
    </template>
  </nav>
</template>

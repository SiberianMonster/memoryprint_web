<script lang="ts" setup>
interface Link {
  urlLink?: string
  nameLink?: string
}

withDefaults(defineProps<{
  links: Link[]
}>(), {
})

import { useRoute } from 'vue-router'

const route = useRoute()
const currentUrl = computed(() => {
  return route.fullPath
})
</script>

<template>
  <ul class="nav">
    <li
      v-for="(link, index) in links"
      :key="index"
    >
      <NuxtLink
        :to="link.urlLink"
        :class="{'active' : currentUrl === link.urlLink }"
      >
        {{ link.nameLink }}
      </NuxtLink>
    </li>
  </ul>
</template>

<style lang="scss" scoped>
.nav {
  display: flex;
  align-items: center;

  @include breakpoints(md, max) {
    flex-direction: column;
    align-items: flex-start;
  }

  li {
    margin-right: rem(32px);

    @include breakpoints(md, max) {
      margin-right: 0;

      &:not(:last-child) {
        margin-bottom: rem(16px);
      }
    }

    a {
      @extend .p-xl;
      display: inline-block;
      color: $color-text-primary;
      padding: 0 0 rem(16px) 0;
      position: relative;

      @include breakpoints(md, max) {
        font-size: rem(24px);
      }

      &::after {
        position: absolute;
        bottom: 0;
        content: '';
        display: block;
        width: 0;
        height: rem(3px);
        background-color: $color-main-primary;
        transition: .2s ease-in-out;
      }

      @media (any-hover: hover) {
        &:hover {
          &::after {
            width: 100%;
          }
        }
      }

      &.active {
        &::after {
          width: 100%;
        }
      }
    }
  }
}
</style>

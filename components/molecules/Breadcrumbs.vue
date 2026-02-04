<script setup lang="ts">

interface Breadcrumbs {
  link?: string | null
  text?: string
}

withDefaults(defineProps<{
  items: Breadcrumbs[]
}>(), {
})
</script>

<template>
  <ul class="breadcrumb">
    <li
      class="breadcrumb__item"
    >
      <NuxtLink
        :to="'/'"
        class="breadcrumb__link"
      >
        Главная
      </NuxtLink>
      <span class="pl-12">/</span>
    </li>
    <li
      class="breadcrumb__item"
      v-for="(item, index) in items"
      :key="index"
    >
      <NuxtLink
        v-if="item.link !== null"
        :to="item.link"
        class="breadcrumb__link"
      >
        {{ item.text }}
      </NuxtLink>
      <span
        v-else
        class="breadcrumb__link breadcrumb__link_current"
      >
        {{ item.text }}
      </span>
      <span
        v-if="index + 1 < items.length"
        class="pl-12"
      >/</span>
    </li>
  </ul>
</template>

<style lang="scss" scoped>
.breadcrumb {
  @extend .p-md;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: rem(12px);

  // .breadcrumb__item
  &__item {
    display: inline-flex;
    align-items: center;
    color: $color-text-primary;
    flex-shrink: 0;

    &:first-child {
      .breadcrumb__link {
        padding-left: 0;
      }
    }

    &:last-child {
      .breadcrumb__link {
        padding-right: 0;
      }
    }
  }

  // .breadcrumb__link
  &__link {
    display: flex;
    color: inherit;
    text-decoration: none;

    @media (any-hover: hover) {
      &:hover {
        color: $color-main-primary;
      }
    }

    &_current {
      cursor: unset;
      color: $color-main-primary;
    }
  }
}
</style>

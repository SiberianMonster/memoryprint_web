<script lang="ts" setup>
import OPreview from '~/components/organisms/Preview.vue'

const bookId = parseInt(<string>useRoute().params.id)

definePageMeta({
  middleware: [ 'auth' ],
  layout: 'editor',
})
</script>

<template>
  <ClientOnly>
    <OPreview :id="bookId" />
  </ClientOnly>
</template>

<style lamg="scss" scoped>
</style>

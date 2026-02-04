<script lang="ts" setup>
import OGeneration from '~/components/organisms/Generation.vue'

const bookId = parseInt(<string>useRoute().params.id)

definePageMeta({
  middleware: [ 'admin' ],
  layout: 'editor',
})
</script>

<template>
  <ClientOnly>
    <OGeneration :id="bookId" />
  </ClientOnly>
</template>

<style lamg="scss" scoped>
</style>

<script lang="ts" setup>
import OCart from '~/components/organisms/Cart.vue'

definePageMeta({
  middleware: [ 'auth', 'not-admin' ],
})

</script>

<template>
  <OCart />
</template>

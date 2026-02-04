<script lang="ts" setup>
import OMyOrders from '~/components/organisms/MyOrders.vue'

definePageMeta({
  middleware: [ 'auth', 'not-admin' ],
})

</script>

<template>
  <OMyOrders />
</template>

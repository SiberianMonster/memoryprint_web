<script lang="ts" setup>
import OOrderSuccessfullyPaid from '~/components/organisms/OrderSuccessfullyPaid.vue'

const orderId = useRoute().query.id
if (!orderId) {
  useRouter().push('/')
}

</script>

<template>
  <OOrderSuccessfullyPaid :order-id="<number><unknown>orderId" />
</template>

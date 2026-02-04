<script setup lang="ts">
import OUnsubscription from "~/components/organisms/Unsubscription.vue"
const code = ref<null | string | undefined>(null)
const route = useRoute()
code.value = Array.isArray(route.query.code) ? route.query.code[0] : route.query.code  
if (code.value === null || code.value === undefined) {
  useRouter().push('/')
}
</script>

<template>
  <OUnsubscription :code="<string>code" />
</template>

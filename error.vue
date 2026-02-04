<script lang="ts" setup>
import OPageNotFound from '~/components/organisms/PageNotFound.vue'
import OServerError from '~/components/organisms/ServerError.vue'
import type { NuxtError } from '#app'

const props = withDefaults(defineProps<{
  error?: NuxtError
}>(), {
  error: undefined,
})
</script>

<template>
  <NuxtLayout>
    <OPageNotFound v-if="props.error?.statusCode === 404" />
    <OServerError v-else-if="props.error?.statusCode === 500" />
  </NuxtLayout>
</template>

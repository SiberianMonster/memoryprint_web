<script setup lang="ts">
import ABaseImage from '~/components/atoms/BaseImage.vue'
import { PageParameters } from '~/static/types/editor'

interface Props {
  link: string | null
  params: PageParameters
}

defineProps<Props>()

</script>

<template>
  <ABaseImage
    v-if="link !== null"
    :src="link"
    :style="{
      // 'width': (83 / ((params.height + params.supplements.bottom + params.supplements.top) / params.height)) + 'px',
      'height': '100%',
      'object-fit': 'contain',
    }"
    alt="Book spine"
  />
  <div
    v-else
    :style="{
      // 'width': (83 / ((params.height + params.supplements.bottom + params.supplements.top) / params.height)) + 'px',
      'height': '100%',
    }"
  />
</template>

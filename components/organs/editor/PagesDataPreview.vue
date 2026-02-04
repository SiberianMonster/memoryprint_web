<script setup lang="ts">
import ABaseImage from '~/components/atoms/BaseImage.vue'
import { Page } from '~/static/types/book'
import { PageParameters } from '~/static/types/editor'
import { generatePagePreview } from '~/utils/FabricHelper'

interface Props {
  page: Page
  params: PageParameters
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'loaded'): void
}>()

const imageDataUrl = ref<string | null>(null)
onMounted(() => {
  generatePagePreview(props.page, props.params, (link) => {
    imageDataUrl.value = link
    emit('loaded')
  })
})

</script>

<template>
  <ABaseImage
    v-if="imageDataUrl !== null"
    :src="imageDataUrl"
    alt="Page preview"
  />
</template>

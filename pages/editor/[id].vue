<script setup lang="ts">
import OEditor from "~/components/organisms/Editor.vue"
import OEditorMobile from "~/components/organisms/EditorMobile.vue"

const isMobile = ref<boolean>(false)

const setPageLayoutBasedOnDevice = () => {
  isMobile.value = window.innerWidth <= 1200
  setPageLayout( window.innerWidth <= 1200 ? 'empty-center' : 'editor')
}

onMounted(() => {
  setPageLayoutBasedOnDevice()
})

definePageMeta({
  middleware: [ 'auth' ],
  layout: 'editor',
})

useHead({
  meta: [
    { name: 'viewport', content: 'width=1920px' },
  ],
})
</script>

<template>
  <OEditorMobile v-if="isMobile" />
  <OEditor v-else />
</template>

<style scoped lang="scss"></style>

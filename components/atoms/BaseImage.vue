<script setup lang="ts">

interface Props {
  src?: string | null
  emitSrc?: string | null
  alt: string
}

const props = defineProps<Props>()
defineEmits<{
  (e: 'dragstart', link: string): void
  (e: 'dragend'): void
  (e: 'click', link: string): void
  (e: 'mouseover', image: HTMLImageElement, link: string): void
  (e: 'mouseout'): void
}>()
const image = ref<HTMLImageElement | null>(null)

const config = useRuntimeConfig()

const realUrl = computed(() => {
  let src = props.src
  if (!src) {
    if (!props.emitSrc) {
      return ''
    }
    src = props.emitSrc
  }
  if (src.includes('data:')) {
    return src
  }
  return config.public.appUrl + '/imageserver/' + src
})

const realEmitUrl = computed(() => {
  if (!props.emitSrc) {
    return realUrl.value
  }
  if (props.emitSrc.includes('data:')) {
    return props.emitSrc
  }
  return config.public.appUrl + '/imageserver/' + props.emitSrc
})

</script>

<template>
  <img
    ref="image"
    v-if="src"
    :src="realUrl"
    :alt="alt"
    @dragstart="$emit('dragstart', realEmitUrl)"
    @dragend="$emit('dragend')"
    @click="$emit('click', realEmitUrl)"
    @mouseover="$emit('mouseover', <HTMLImageElement>image, realEmitUrl)"
    @mouseout="$emit('mouseout')"
  >
  <div v-else />
</template>

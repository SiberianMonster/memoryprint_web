<script setup lang="ts">
import { fabric } from 'fabric'
import { BookPreviewSizes, BookSize } from '~/static/enums/book'
import { BackgroundType } from '~/static/enums/editor'
import { applyBackground } from '~/utils/FabricHelper'

interface Props {
  bookSize: BookSize
}
const props = defineProps<Props>()

const canvasEl: globalThis.Ref<HTMLCanvasElement | null> = ref(null)
let canvas = new fabric.StaticCanvas(null)

const width = 3
const height = BookPreviewSizes[props.bookSize].height

onMounted(() => {
  canvas = new fabric.StaticCanvas(canvasEl.value)
  canvas.setDimensions({
    width: width,
    height: height,
  })

  canvas.renderAll()
})

/**
 * Fill background
 */
const setBackground = (backgroundType?: BackgroundType, background?: string) => {
  applyBackground(canvas, width, height, backgroundType, background, undefined, true)
}

defineExpose({
  setBackground,
})

</script>

<template>
  <canvas
    ref="canvasEl"
    :width="width"
    :height="height"
  />
</template>

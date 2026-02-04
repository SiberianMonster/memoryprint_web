<script setup lang="ts">
import { fabric } from 'fabric'
import { BookPreviewSizes, BookSize, BookSizes } from '~/static/enums/book'
import { CanvasData } from '~/static/types/editor'
import { initObjectsFromJson } from '~/utils/FabricHelper'

interface Props {
  bookSize: BookSize
  data: CanvasData
}
const props = defineProps<Props>()

const zoom = ref(1)
const canvasEl: globalThis.Ref<HTMLCanvasElement | null> = ref(null)

const canvasWidth = BookSizes[props.bookSize].width
const canvasHeight = BookSizes[props.bookSize].height
const containerWidth = BookPreviewSizes[props.bookSize].width
const containerHeight = BookPreviewSizes[props.bookSize].height
let canvas = new fabric.StaticCanvas(null)

onMounted(() => {
  nextTick(() => {
    initFromCanvasData(props.data)
  })
})

/**
 * Init fabric canvas
 */
const initFromCanvasData = (data: CanvasData) => {
  canvas.dispose()
  canvas = new fabric.StaticCanvas(canvasEl.value, {
    width: canvasWidth,
    height: canvasHeight,
  })

  // Set zoom and first render canvas
  canvas.renderAll()
  zoom.value = calculateZoom(canvasWidth, canvasHeight, containerWidth, containerHeight)
  canvas.setZoom(zoom.value)
  canvas.renderAll()

  initObjectsFromJson(data.objects, zoom.value, (objects) => {
    applyBackground(
      canvas,
      canvasWidth,
      canvasHeight,
      data.backgroundType,
      data.background,
    )
    objects.forEach((object) => {
      canvas.add(object.group)
    })
    canvas.renderAll()
  })
}

defineExpose({
  initFromCanvasData,
})

</script>

<template>
  <canvas
    ref="canvasEl"
    :width="containerWidth"
    :height="containerHeight"
  />
</template>

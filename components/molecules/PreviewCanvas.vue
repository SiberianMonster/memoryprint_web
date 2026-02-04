<script setup lang="ts">
import { fabric } from 'fabric'
import { EditorObject } from '~/utils/editor/object.class'
import { CanvasData, PageParameters } from '~/static/types/editor'
import {
  initObjectsFromJson,
  generateJsonData,
} from '~/utils/FabricHelper'
import { Photo } from "~/utils/editor/objects/photo.class"

interface Props {
  canvasWidth: number
  canvasHeight: number
  containerWidth: number
  containerHeight: number
  params: PageParameters
}
const props = defineProps<Props>()

defineEmits<{
  (e: 'change'): void
}>()

const canvasEl: globalThis.Ref<HTMLCanvasElement | null> = ref(null)
let canvas = new fabric.StaticCanvas(null)

const objects = ref<EditorObject[]>([])
const zoom = ref<number>(1)

onMounted(() => {
  initCanvas()
})

/**
 * Init fabric canvas
 */
const initCanvas = () => {
  canvas = new fabric.StaticCanvas(canvasEl.value, {
    selectionLineWidth: 3,
  })
  canvas.setDimensions({
    width: props.canvasWidth,
    height: props.canvasHeight,
  })
  render()
  resetCanvasZoom()
}

/**
 * Render canvas
 */
const render = () => {
  canvas.renderAll()
}

/**
 * Add object on canvas
 *
 * @param object Object to add
 * @param position Position for object add (left and top)
 */
const addObject = (object: EditorObject, position: fabric.Point | undefined = undefined) => {
  canvas.add(object.group)
  if (position !== undefined) {
    object.group.set({
      left: position.x,
      top: position.y,
    })
    object.group.setCoords()
    object.afterModified()
  }
  objects.value.push(object)
}

const addPhoto = (url: string) => {
  const image = new Image()
  image.src = url
  const photo = new Photo(1, props.params.supplements.inner, props.params.supplements.top, image, 0)
  photo.resizeTo(props.canvasWidth, props.canvasHeight)
  addObject(photo)
  photo.afterModified()
  render()
}

const clearCanvas = () => {
  canvas.clear()
  objects.value = []
  render()
}

/**
 * Generates json data of canvas
 */
const getCanvasData = (): CanvasData => {
  return {
    objects: generateJsonData(objects.value),
  }
}

/**
 * Init canvas and fill canvas from json data
 */
const initFromCanvasData = (data: CanvasData, callback?: () => void) => {
  canvas.dispose()
  initCanvas()
  applyBackground(
    canvas,
    props.canvasWidth,
    props.canvasHeight,
    data.backgroundType,
    data.background,
    () => {
      initObjectsFromJson(
        data.objects,
        zoom.value,
        props.params.supplements.inner,
        props.params.supplements.top,
        false,
        (objects) => {
          objects.forEach((object) => {
            addObject(object)
          })
          render()
          if (callback) {
            callback()
          }
        },
      )
    },
  )
}

const resetCanvasZoom = () => {
  zoom.value = calculateZoom(props.canvasWidth, props.canvasHeight, props.containerWidth, props.containerHeight)
  canvas.setZoom(zoom.value)
  objects.value.forEach((object) => {
    object.setZoom(zoom.value)
  })
  render()
}

defineExpose({
  render,
  getCanvasData,
  initFromCanvasData,
  resetCanvasZoom,
  addPhoto,
  clearCanvas,
})

</script>

<template>
  <div
    :style="{
      'margin-top': -params.supplements.top * zoom + 'px',
      'margin-left': -params.supplements.inner * zoom + 'px',
      'width': containerWidth,
      'height': containerHeight,
      'overflow': 'hidden'
    }"
  >
    <canvas
      ref="canvasEl"
      :width="containerWidth"
      :height="containerHeight"
    />
  </div>
</template>

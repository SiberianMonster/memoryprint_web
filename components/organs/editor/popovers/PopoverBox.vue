<script setup lang="ts">
import MEditImage from '~/components/molecules/editor/popovers/EditImage.vue'
import MEditText from '~/components/molecules/editor/popovers/EditText.vue'
import MChange from '~/components/molecules/editor/popovers/Change.vue'
import MBorder from '~/components/molecules/editor/popovers/Border.vue'
import MShadow from '~/components/molecules/editor/popovers/Shadow.vue'
import MFilter from '~/components/molecules/editor/popovers/Filter.vue'
import MCorrection from '~/components/molecules/editor/popovers/Correction.vue'
import MTransparent from '~/components/molecules/editor/popovers/Transparent.vue'
import MForm from '~/components/molecules/editor/popovers/Form.vue'
import { EditorObject } from '~/utils/editor/object.class'
import { ImageFormType, ObjectType } from '~/static/enums/editor'
import { OpenedElement } from '~/static/enums/components/popover'
import { Image } from '~/utils/editor/image.class'
import { Point } from "fabric/fabric-impl"

const COLOR_PICKET_TOP_OFFSET = 300

interface Props {
  object: EditorObject
  canvasWidth: number
  canvasHeight: number
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'move-back'): void
  (e: 'move-front'): void
  (e: 'remove'): void
  (e: 'input', props: object): void
  (e: 'change', props: object): void
}>()

const isColorPickerOnTop = ref(false)

const position = ref({ top: '', left: '' })
const openedElement = ref<OpenedElement | undefined>(undefined)
const popoverBox: globalThis.Ref<HTMLDivElement | null> = ref(null)

onMounted(() => {
  recalculatePosition()
})

/**
 * Recalculate popover position
 */
const recalculatePosition = () => {
  nextTick(() => {
    const aCoords = props.object.group.aCoords

    if (!aCoords) {
      return
    }

    const getMidpoint = (point1: Point, point2: Point) => {
      return {
        x: (point1.x + point2.x) / 2,
        y: (point1.y + point2.y) / 2,
      }
    }

    // Calculate the angle between two points
    const getAngle = (point1: Point, point2: Point) => {
      const deltaY = point2.y - point1.y
      const deltaX = point2.x - point1.x
      return Math.atan2(deltaY, deltaX) * (180 / Math.PI)
    }

    // Containing information about the object sides: points of the sides and their midpoints
    const sides = [
      { points: [ aCoords.tl, aCoords.tr ], midpoint: getMidpoint(aCoords.tl, aCoords.tr) },
      { points: [ aCoords.tr, aCoords.br ], midpoint: getMidpoint(aCoords.tr, aCoords.br) },
      { points: [ aCoords.br, aCoords.bl ], midpoint: getMidpoint(aCoords.br, aCoords.bl) },
      { points: [ aCoords.bl, aCoords.tl ], midpoint: getMidpoint(aCoords.bl, aCoords.tl) },
    ]

    // Calculates the angle of inclination of the "bottom" side
    let lowestSide = sides[0]
    for (let i = 1; i < sides.length; i++) {
      if (sides[i].midpoint.y > lowestSide.midpoint.y) {
        lowestSide = sides[i]
      }
    }

    const angle = Math.abs(getAngle(lowestSide.points[0], lowestSide.points[1]))
    let correctedAngle = angle > 90 ? 180 - angle : angle

    // Determines the target point for positioning the tooltip
    let targetPoint
    if (correctedAngle < 10) {
      // If the angle is small, use the midpoint of the side
      targetPoint = lowestSide.midpoint
    } else {
      // Otherwise, choose one of the end points of the side depending on their position on the Y-axis
      targetPoint = lowestSide.points[0].y > lowestSide.points[1].y ? lowestSide.points[0] : lowestSide.points[1]
    }

    const offset = 15

    const canvasLeftOffset =
        (props.object.group.canvas?.getElement()?.closest('.book__page') as HTMLCanvasElement)?.offsetLeft ?? 0
    const objectPositionPx = {
      top: (targetPoint.y * props.object.zoom) + offset,
      left: canvasLeftOffset + (targetPoint.x * props.object.zoom),
    }

    if (popoverBox.value !== null && popoverBox.value.parentElement !== null) {
      // Calculate max offset from parent object (if popover width more than
      // parent width, popover offset can be bigger than 0, else is 0)
      const maxOffset = Math.abs(Math.min(
        (popoverBox.value.parentElement.clientWidth - popoverBox.value.clientWidth) / 2,
        0,
      ))
      // if popover width more than parent width - popover offset must be max available negative value
      if (popoverBox.value.clientWidth > popoverBox.value.parentElement.clientWidth) {
        objectPositionPx.left = -maxOffset
      } else {
        // Center the popover relative to the object's position
        objectPositionPx.left -= popoverBox.value.clientWidth / 2

        // Calculate the left and right boundaries within the parent element
        const leftBoundary = 0
        const rightBoundary = popoverBox.value.parentElement.clientWidth - popoverBox.value.clientWidth

        // Adjust the left position to keep the popover within the parent's bounds
        if (objectPositionPx.left < leftBoundary) {
          objectPositionPx.left = leftBoundary
        } else if (objectPositionPx.left > rightBoundary) {
          objectPositionPx.left = rightBoundary
        }
      }

      // Calculate the lowest boundaries within the parent element
      const lowestBoundary = popoverBox.value.parentElement.clientHeight

      if (objectPositionPx.top > lowestBoundary) {
        objectPositionPx.top = lowestBoundary
      }

      isColorPickerOnTop.value =
          popoverBox.value.parentElement.clientHeight - objectPositionPx.top < COLOR_PICKET_TOP_OFFSET
    }
    position.value = {
      left: objectPositionPx.left + 'px',
      top: objectPositionPx.top + 'px',
    }
  })
}

/**
 * Sets opened tab in popover
 */
const setOpenedElement = (el: OpenedElement | undefined) => {
  openedElement.value = el
  recalculatePosition()
}

/**
 * Requests to change object props
 */
const changeProps = (props: object) => {
  emit('change', props)
}

/**
 * Requests to preview changing object props
 */
const inputProps = (props: object) => {
  emit('input', props)
}

const colorPickerTopPosition = computed(() => {
  return isColorPickerOnTop.value ? "-" + COLOR_PICKET_TOP_OFFSET + 'px' : ''
})

defineExpose({
  recalculatePosition,
})

watch(
  () => {
    return props.object
  },
  () => {
    openedElement.value = undefined
  }, {
    immediate: true,
  }
)

</script>

<template>
  <div
    ref="popoverBox"
    class="popover-box prevent_unselection"
    :style="position"
  >
    <template v-if="openedElement === undefined">
      <MEditText
        v-if="object.type === ObjectType.Text"
        @move-back="emit('move-back')"
        @move-front="emit('move-front')"
        @remove="emit('remove')"
      />
      <MEditImage
        v-else
        @zoom-out="changeProps({ imageZoom: (<Image>object).imageZoom - 1 })"
        @zoom-in="changeProps({ imageZoom: (<Image>object).imageZoom + 1 })"
        @stretch="changeProps({
          scaleToWidth: canvasWidth,
          scaleToHeight: canvasHeight,
          moveToLeft: 0,
          moveToTop: 0,
          tiltToAngle: 0,
        })"
        @rotate="changeProps({ rotating: 90 })"
        @flip-x="changeProps({ flipX: !(<Image>object).flipX })"
        @edit="setOpenedElement(OpenedElement.Edit)"
        @move-back="emit('move-back')"
        @move-front="emit('move-front')"
        @remove="emit('remove')"
      />
    </template>
    <MChange
      v-else-if="openedElement === OpenedElement.Edit"
      :object="object"
      @back="setOpenedElement(undefined)"
      @border="setOpenedElement(OpenedElement.Border)"
      @shadow="setOpenedElement(OpenedElement.Shadow)"
      @filter="setOpenedElement(OpenedElement.Filter)"
      @correction="setOpenedElement(OpenedElement.Correction)"
      @transparent="setOpenedElement(OpenedElement.Transparent)"
      @form="setOpenedElement(OpenedElement.Form)"
    />
    <MBorder
      v-else-if="openedElement === OpenedElement.Border"
      :width="(<Image>object).borderWidth"
      :color="(<Image>object).borderColor"
      :color-picker-top-position="colorPickerTopPosition"
      @back="setOpenedElement(OpenedElement.Edit)"
      @input-width="$event => inputProps({ borderWidth: $event })"
      @change-width="$event => changeProps({ borderWidth: $event })"
      @input-color="$event => inputProps({ borderColor: $event })"
      @change-color="$event => changeProps({ borderColor: $event })"
    />
    <MShadow
      v-else-if="openedElement === OpenedElement.Shadow"
      :shadow-type="(<Image>object).shadowType"
      :color="(<Image>object).shadowColor"
      :color-picker-top-position="colorPickerTopPosition"
      @change-color="$event => changeProps({ shadowColor: $event })"
      @input-color="$event => inputProps({ shadowColor: $event })"
      @change-type="$event => changeProps({ shadowType: $event })"
      @back="setOpenedElement(OpenedElement.Edit)"
    />
    <MFilter
      v-else-if="openedElement === OpenedElement.Filter"
      :filter="(<Image>object).filter"
      @back="setOpenedElement(OpenedElement.Edit)"
      @set-filter="$event => changeProps({ filter: $event })"
    />
    <MCorrection
      v-else-if="openedElement === OpenedElement.Correction"
      :brightness="(<Image>object).brightness"
      :saturation="(<Image>object).saturation"
      :contrast="(<Image>object).contrast"
      @back="setOpenedElement(OpenedElement.Edit)"
      @change="(brightness, saturation, contrast) => changeProps({ brightness, saturation, contrast })"
      @input-brightness="$event => inputProps({ brightness: $event })"
      @change-brightness="$event => changeProps({ brightness: $event })"
      @input-saturation="$event => inputProps({ saturation: $event })"
      @change-saturation="$event => changeProps({ saturation: $event })"
      @input-contrast="$event => inputProps({ contrast: $event })"
      @change-contrast="$event => changeProps({ contrast: $event })"
    />
    <MTransparent
      v-else-if="openedElement === OpenedElement.Transparent"
      :opacity="(<Image>object).opacity"
      @input="$event => inputProps({ opacity: $event })"
      @change="$event => changeProps({ opacity: $event })"
      @back="setOpenedElement(OpenedElement.Edit)"
    />
    <MForm
      v-else-if="openedElement === OpenedElement.Form"
      :form="(<Image>object).form"
      @back="setOpenedElement(OpenedElement.Edit)"
      @change-form="$event => changeProps({ form: $event })"
      @make-circle="changeProps({
        form: ImageFormType.Ellipse,
        scaleToWidth: Math.min((<Image>object).width, (<Image>object).height),
        scaleToHeight: Math.min((<Image>object).width, (<Image>object).height),
      })"
    />
  </div>
</template>

<style scoped lang="scss">
.popover-box {
  position: absolute;
  z-index: 7;
  padding: rem(16px);
  @include border-radius(10px);
  background-color: $color-main-white;
  box-shadow: 3px 4px 11px 0px rgba(209, 209, 209, 0.1),
    13px 16px 20px 0px rgba(209, 209, 209, 0.09),
    28px 35px 27px 0px rgba(209, 209, 209, 0.05),
    50px 62px 32px 0px rgba(209, 209, 209, 0.01),
    78px 97px 35px 0px rgba(209, 209, 209, 0);
}
</style>

<script setup lang="ts">
import AIconCheck from '~/components/atoms/icons/Check.vue'
import PluginColorPicker from '@mcistudio/vue-colorpicker'
import '@mcistudio/vue-colorpicker/dist/style.css'
import { vOnClickOutside } from '@vueuse/components'
import { FillType } from '~/static/enums/components/color-input'
import {
  ColorPickerSolidData,
  rgbaToHex,
  makeRgbaString,
  parseColorToRgbaObject,
} from '~/utils/ColorHelper'

interface Props {
  value: string
  top?: string
  left?: string
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'input', value: string): void
  (e: 'change', value: string): void
  (e: 'close'): void
}>()

onBeforeUnmount(() => {
  change()
})

const pluginColorPickerValue = ref<ColorPickerSolidData>({
  mode: FillType.Solid,
  color: parseColorToRgbaObject(props.value),
  hex: rgbaToHex(props.value),
})

let colorChanged = false
// когда цвет обновляется через input - colorpicker не изменяется
// сам, поэтому мы принудительно его обновляем через key
const colorInputRenderingKey = ref(0)
const input: Ref = ref(null)

/**
 * Callback called on changed value in colorpicker
 */
const changeColor = (value: ColorPickerSolidData) => {
  if (normalizeHex(value.hex) !== rgbaToHex(props.value)) {
    emit('input', makeRgbaString(value.color))
    colorChanged = true
  }
}

/**
 * Callback called on changed value in hex input
 */
const inputChanged = (event: Event) => {
  const hex = normalizeHex((event.target as HTMLInputElement).value)
  const rgbaObject = parseColorToRgbaObject(hex)

  emit('input', makeRgbaString(rgbaObject))

  colorChanged = true
  colorInputRenderingKey.value++
  pluginColorPickerValue.value = {
    mode: FillType.Solid,
    color: rgbaObject,
    hex: hex,
  }
}

const close = () => {
  emit('close')
}

const submit = () => {
  if (input.value !== null) {
    emit('change', input.value.value)
    colorChanged = false
  }
}

/**
 * Callback called on end of color changing
 */
const change = () => {
  if (colorChanged) {
    emit('change', props.value)
    colorChanged = false
  }
}

</script>

<template>
  <div
    class="colorpicker"
    :style="{ top: top, left: left }"
    v-on-click-outside="() => { change(); close() }"
  >
    <div class="flex gap-8">
      <div class="input-btn-wrap">
        <input
          :value="pluginColorPickerValue.hex"
          ref="input"
          type="text"
          class="p-8 p-md"
          @change="inputChanged"
        >
        <button @click="submit">
          <AIconCheck />
        </button>
      </div>
    </div>

    <div class="plugin-color-picker">
      <PluginColorPicker
        v-model="pluginColorPickerValue"
        :key="colorInputRenderingKey"
        class="plain-color prevent_unselection prevent_next_unselection"
        mode="solid"
        modebar="none"
        @color-changed="changeColor"
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
.colorpicker {
  position: absolute;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: rem(16px);
  width: rem(270px);
  padding: rem(16px);
  background-color: $color-main-white;
  box-shadow: 0px 4px 4px 0px rgba(218, 215, 215, 0.25);
  @include border-radius(10px);
}

.plugin-color-picker {
  :deep(.cbtn) {
    display: none;
  }

  :deep(.panel) {
    display: block !important;
    position: relative !important;
    border: none;

    &::before, &::after {
      display: none;
    }

    .palette-wrapper, huebar-wrapper {
      margin-left: 0;
      margin-right: 0;
    }
  }
}

.input-btn-wrap {
  display: flex;
  @include border-radius(5px);
  border: 1px solid $color-text-secondary;
  background-color: $color-background-1;
  height: rem(36px);

  & input {
    width: rem(203px);
  }

  & button {
    display: flex;
    align-items: center;
    justify-content: center;
    width: rem(34px);
    border-left: 1px solid $color-text-secondary;
  }
}

.colors-container {
  display: flex;
  flex-wrap: wrap;
  @include border-radius(5px);
  overflow: hidden;
  width: fit-content;
}

.color {
  width: rem(24px);
  height: rem(24px);
  cursor: pointer;
}

.icon-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: rem(36px);
  height: rem(36px);
  @include border-radius(5px);
  background-color: $color-border;
  border: 1px solid $color-border;
  transition: .2s ease-in-out;
  flex-shrink: 0;

  @media (any-hover: hover) {
    &:hover {
      border-color: $color-main-primary;
    }
  }

  & img {
    width: rem(36px);
    height: rem(36px);
  }
}
</style>

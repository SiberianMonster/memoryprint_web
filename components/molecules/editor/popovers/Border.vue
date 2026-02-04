<script setup lang="ts">
import AButtonPopover from '~/components/atoms/buttons/PopoverButton.vue'
import AIconArrowLeftBack from '~/components/atoms/icons/ArrowLeftBack.vue'
import ARange from '~/components/atoms/forms/Range.vue'
import ASelectColor from '~/components/atoms/buttons/SelectColor.vue'
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import { ButtonStyle } from '~/static/enums/components/button'

const defaultWidth = 0
const defaultColor = 'rgba(0,0,0,1)'

interface Props {
  width: number
  color: string
  colorPickerTopPosition: string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'input-width', value: number): void
  (e: 'change-width', value: number): void
  (e: 'input-color', value: string): void
  (e: 'change-color', value: string): void
}>()

const returnBack = () => {
  emit('back')
}
const inputWidth = (value: number) => {
  emit('input-width', value)
}
const changeWidth = (value: number) => {
  emit('change-width', value)
}
const inputColor = (value: string) => {
  emit('input-color', value)
}
const changeColor = (value: string) => {
  emit('change-color', value)
}

const reset = () => {
  emit('change-width', defaultWidth)
  emit('change-color', defaultColor)
  emit('back')
}

const isDefaultState = computed(() => {
  return props.color === defaultColor && props.width === defaultWidth
})

</script>

<template>
  <div class="flex gap-16 prevent_unselection">
    <AButtonPopover
      name="Назад"
      @click="returnBack"
    >
      <AIconArrowLeftBack />
    </AButtonPopover>
    <div class="wr" />
    <ARange
      :value="width"
      id="transparency"
      name="Толщина"
      class="range my-auto"
      :max="10"
      @input="inputWidth"
      @change="changeWidth"
    />
    <ASelectColor
      :value="color"
      :top="colorPickerTopPosition"
      class="my-auto"
      @input="inputColor"
      @change="changeColor"
    />
    <div class="flex-center my-auto gap-8">
      <AButton
        :disabled="isDefaultState"
        :button-style="ButtonStyle.OutlineSecondary"
        @click="reset"
      >
        Сбросить
      </AButton>
      <AButton
        :button-style="ButtonStyle.Secondary"
        @click="returnBack"
      >
        Применить
      </AButton>
    </div>
  </div>
</template>

<style scoped lang="scss">
.range {
  width: rem(148px);
}
</style>

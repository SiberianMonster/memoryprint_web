<script setup lang="ts">
import AButtonPopover from '~/components/atoms/buttons/PopoverButton.vue'
import AIconArrowLeftBack from '~/components/atoms/icons/ArrowLeftBack.vue'
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import ARange from '~/components/atoms/forms/Range.vue'

const defaultCorrection = 0

interface Props {
  brightness: number
  saturation: number
  contrast: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'change', brightness: number, saturation: number, contrast: number): void
  (e: 'input-brightness', value: number): void
  (e: 'input-saturation', value: number): void
  (e: 'input-contrast', value: number): void
  (e: 'change-brightness', value: number): void
  (e: 'change-saturation', value: number): void
  (e: 'change-contrast', value: number): void
}>()

const returnBack = () => {
  emit('back')
}
const inputBrightness = (value: number) => {
  emit('input-brightness', value)
}
const inputSaturation = (value: number) => {
  emit('input-saturation', value)
}
const inputContrast = (value: number) => {
  emit('input-contrast', value)
}
const changeBrightness = (value: number) => {
  emit('change-brightness', value)
}
const changeSaturation = (value: number) => {
  emit('change-saturation', value)
}
const changeContrast = (value: number) => {
  emit('change-contrast', value)
}
const reset = () => {
  emit('change', defaultCorrection, defaultCorrection, defaultCorrection)
}

const isDefaultState = computed(() => {
  return props.brightness === defaultCorrection &&
      props.saturation === defaultCorrection &&
      props.contrast === defaultCorrection
})

</script>

<template>
  <div class="flex gap-16 prevent_unselection">
    <AButtonPopover
      name="Назад"
      class="my-auto"
      @click="returnBack"
    >
      <AIconArrowLeftBack />
    </AButtonPopover>
    <div class="wr" />
    <ARange
      :value="brightness"
      id="brightness"
      name="Яркость"
      class="range"
      :min="-100"
      :max="100"
      @input="inputBrightness"
      @change="changeBrightness"
    />
    <ARange
      :value="saturation"
      id="saturation"
      name="Насыщенность"
      class="range"
      :min="-100"
      :max="100"
      @input="inputSaturation"
      @change="changeSaturation"
    />
    <ARange
      :value="contrast"
      id="contrast"
      name="Контраст"
      class="range"
      :min="-100"
      :max="100"
      @input="inputContrast"
      @change="changeContrast"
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
  margin: auto 0;
}
</style>

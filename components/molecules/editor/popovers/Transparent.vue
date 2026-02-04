<script setup lang="ts">
import AButtonPopover from '~/components/atoms/buttons/PopoverButton.vue'
import AIconArrowLeftBack from '~/components/atoms/icons/ArrowLeftBack.vue'
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import ARange from '~/components/atoms/forms/Range.vue'

const defaultOpacity = 1

interface Props {
  opacity: number
}

const props = defineProps<Props>()

const input = (value: number) => {
  emit('input', convertTransparencyToOpacity(value))
}
const change = (value: number) => {
  emit('change', convertTransparencyToOpacity(value))
}

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'input', value: number): void
  (e: 'change', value: number): void
}>()

const returnBack = () => {
  emit('back')
}

const percentTransparentFromOpacity = computed(() => {
  return 100 - +props.opacity.toFixed(2) * 100
})

const convertTransparencyToOpacity = (value: number) => {
  return (100 - value) / 100
}

const reset = () => {
  emit('change', defaultOpacity)
  emit('back')
}

const isDefaultState = computed(() => {
  return props.opacity === defaultOpacity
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
      id="transparency"
      :value="percentTransparentFromOpacity"
      name="Прозрачность"
      class="range"
      @input="input"
      @change="change"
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

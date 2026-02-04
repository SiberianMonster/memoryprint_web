<script setup lang="ts">
import AIconCaretDown from '~/components/atoms/icons/CaretDown.vue'
import MColorPicker from '~/components/molecules/ColorPicker.vue'

interface Props {
  value: string
  top?: string
  left?: string
}

defineProps<Props>()
const emit = defineEmits<{
  (e: 'open'): void
  (e: 'input', value: string): void
  (e: 'change', value: string): void
}>()

const colorPickerOpened = ref(false)
const toggleColorPicker = () => {
  colorPickerOpened.value = !colorPickerOpened.value
  if (colorPickerOpened.value) {
    emit('open')
  }
}

const change = (value: string) => {
  emit('change', value)
  close()
}
const close = () => {
  colorPickerOpened.value = false
}
const input = (value: string) => {
  emit('input', value)
}

</script>

<template>
  <div style="position: relative;">
    <button
      class="select-color"
      @click="toggleColorPicker"
    >
      <span
        class="select-color__item"
        :style="{ backgroundColor: value }"
      />
      <span class="select-color__item">
        <AIconCaretDown class="color-text-primary" />
      </span>
    </button>
    <ClientOnly>
      <MColorPicker
        v-if="colorPickerOpened"
        :value="value"
        :top="top"
        :left="left"
        @input="input"
        @change="change"
        @close="close"
      />
    </ClientOnly>
  </div>
</template>

<style lang="scss" scoped>
.select-color {
  display: flex;
  gap: rem(4px);
  padding: rem(7px) rem(4px) rem(7px) rem(8px);
  width: rem(64px);
  @include border-radius(5px);
  border: 1px solid $color-text-secondary;
  background-color: $color-background-1;

  &__item {
    width: rem(24px);
    height: rem(24px);
    @include border-radius(5px);
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
</style>

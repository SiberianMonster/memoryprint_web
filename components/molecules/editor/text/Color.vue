<script setup lang="ts">
import MTextColorPicker from "~/components/molecules/editor/text/ColorPicker.vue"
import AIconCaretDown from "~/components/atoms/icons/CaretDown.vue"
import { vOnClickOutside } from '@vueuse/components'

interface Props {
  color: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
})

const emit = defineEmits<{
  (e: 'change', value: string): void
  (e: 'input', value: string): void
}>()

const originalColor = ref(props.color)

const isOpen = ref(false)
const toggleColorPicker = () => {
  isOpen.value = !isOpen.value
  if (!isOpen.value && originalColor.value !== props.color) {
    change(props.color)
  }
}

const change = (value: string) => {
  emit('change', value)
  isOpen.value = false
  originalColor.value = value
}
const input = (value: string) => {
  emit('input', value)
}

</script>

<template>
  <div
    style="position: relative;"
    v-on-click-outside="() => { isOpen = false }"
  >
    <button
      :disabled="disabled"
      class="select-color"
      @click="toggleColorPicker"
    >
      <span
        class="select-color__item"
        :style="{ backgroundColor: color }"
      />
      <span class="select-color__item">
        <AIconCaretDown class="color-text-primary" />
      </span>
    </button>
    <ClientOnly>
      <div
        v-if="isOpen"
        class="color-picker-color"
      >
        <MTextColorPicker
          :value="color"
          @input="input"
          @change="change"
        />
      </div>
    </ClientOnly>
  </div>
</template>

<style lang="scss" scoped>
.color-picker-color {
  position: absolute;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: rem(16px);
  width: rem(270px);
  padding: rem(16px);
  background-color: $color-main-white;
  box-shadow: 0px 4px 4px 0px rgba(218, 215, 215, 0.25);
  left: rem(-100px);
  top: rem(45px);
  @include border-radius(10px);
}

.select-color {
  display: flex;
  gap: rem(4px);
  padding: rem(7px) rem(4px) rem(7px) rem(8px);
  width: rem(64px);
  @include border-radius(5px);
  border: 1px solid $color-text-secondary;
  background-color: $color-background-1;

  &:disabled {
    opacity: 0.5;
    pointer-events: none;
  }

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

<script setup lang="ts">
import MTextColorPicker from "~/components/molecules/editor/text/ColorPicker.vue"
import ARange from "~/components/atoms/forms/Range.vue"
import AIconTextBorder from "~/components/atoms/icons/TextBorder.vue"
import { vOnClickOutside } from '@vueuse/components'

interface Props {
  color: string
  width: number
  disabled?: boolean
}

withDefaults(defineProps<Props>(), {
  disabled: false,
})

const emit = defineEmits<{
  (e: 'change-color', value: string): void
  (e: 'change-width', value: number): void
  (e: 'input-color', value: string): void
  (e: 'input-width', value: number): void
}>()

const isOpen = ref(false)
const toggleColorPicker = () => {
  isOpen.value = !isOpen.value
}

const closeColorPicker = () => {
  isOpen.value = false
}

const changeColor = (value: string) => {
  emit('change-color', value)
}
const inputColor = (value: string) => {
  emit('input-color', value)
}

const inputWidth = (value: number) => {
  emit('input-width', value)
}
const changeWidth = (value: number) => {
  emit('change-width', value)
}

</script>

<template>
  <div
    style="position: relative;"
    v-on-click-outside="closeColorPicker"
  >
    <button
      :disabled="disabled"
      class="text__edit-btn text__edit-btn_dark"
      :class="{ 'text__edit-btn_active-text-effects': isOpen }"
      @click="toggleColorPicker"
    >
      <AIconTextBorder />
    </button>
    <ClientOnly>
      <div
        v-if="isOpen"
        class="color-picker-border"
      >
        <p class="p-md mb-12">
          Толщина обводки
        </p>
        <ARange
          :value="width"
          :max="10"
          name="Толщина"
          @input="inputWidth"
          @change="changeWidth"
        />
        <MTextColorPicker
          :value="color"
          @input="inputColor"
          @change="changeColor"
          @close="closeColorPicker"
        />
      </div>
    </ClientOnly>
  </div>
</template>

<style lang="scss" scoped>
.color-picker-border {
  position: absolute;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: rem(16px);
  width: rem(270px);
  padding: rem(16px);
  background-color: $color-main-white;
  box-shadow: 0px 4px 4px 0px rgba(218, 215, 215, 0.25);
  left: rem(45px);
  top: rem(-170px);
  @include border-radius(10px);
}

.text {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: rem(32px) rem(16px);

  &__btn {
    width: 100%;
    max-width: rem(300px);
    margin-bottom: rem(32px);
  }

  &__font-select {
    max-width: rem(300px);
  }

  &__font-size {
    width: rem(77px);
  }

  &__edit-btn {
    width: rem(40px);
    height: rem(40px);
    display: flex;
    align-items: center;
    justify-content: center;
    @include border-radius(5px);
    background-color: $color-background-1;
    transition: color .2s ease-in-out, background-color .2s ease-in-out, border-color .2s ease-in-out;
    color: $color-text-primary;
    border: 1px solid $color-text-secondary;

    @media (any-hover: hover) {
      &:hover {
        border-color: $color-main-primary;
      }
    }

    &_active {
      background-color: $color-text-secondary;

      @media (any-hover: hover) {
        &:hover {
          border-color: $color-text-secondary;
        }
      }
    }

    &_active-text-effects {
      border-color: $color-main-primary;
      color: $color-main-primary;
    }

    &:disabled {
      color: $color-text-secondary;
      cursor: default;
      pointer-events: none;
    }
  }
}
</style>

<script setup lang="ts">
import AButtonPopover from '~/components/atoms/buttons/PopoverButton.vue'
import AIconArrowLeftBack from '~/components/atoms/icons/ArrowLeftBack.vue'
import ASelectColor from '~/components/atoms/buttons/SelectColor.vue'
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import { ShadowType } from "~/static/enums/editor"

const defaultType = null
const defaultColor = 'rgba(0,0,0,1)'

interface Props {
  shadowType: ShadowType | null
  color: string
  colorPickerTopPosition: string
}

const props = withDefaults(defineProps<Props>(), {
  shadowType: defaultType,
})

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'input-color', value: string): void
  (e: 'change-color', value: string): void
  (e: 'change-type', value: ShadowType | null): void
}>()

const selectType = (value: ShadowType | null) => {
  emit('change-type', value)
}
const inputColor = (value: string) => {
  emit('input-color', value)
}
const changeColor = (value: string) => {
  emit('change-color', value)
}

const returnBack = () => {
  emit('back')
}

const reset = () => {
  emit('change-type', defaultType)
  emit('change-color', defaultColor)
  emit('back')
}

const isDefaultState = computed(() => {
  return props.shadowType === defaultType && props.color === defaultColor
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
    <div class="flex-center gap-16">
      <button
        class="shadow-btn"
        @click="selectType(null)"
      >
        <img
          src="/images/shadow-img.png"
          alt="Тень"
        >
      </button>
      <button
        class="shadow-btn"
        @click="selectType(ShadowType.SmallBottomRight)"
      >
        <img
          src="/images/shadow-img.png"
          alt="Тень"
        >
      </button>
      <button
        class="shadow-btn"
        @click="selectType(ShadowType.BigBottomRight)"
      >
        <img
          src="/images/shadow-img.png"
          alt="Тень"
        >
      </button>
      <button
        class="shadow-btn"
        @click="selectType(ShadowType.Bottom)"
      >
        <img
          src="/images/shadow-img.png"
          alt="Тень"
        >
      </button>
      <button
        class="shadow-btn"
        @click="selectType(ShadowType.Center)"
      >
        <img
          src="/images/shadow-img.png"
          alt="Тень"
        >
      </button>
    </div>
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
.shadow-btn {
  width: rem(40px);
  height: rem(40px);
  @include border-radius(5px);
  overflow: hidden;

  &:first-child {
    box-shadow: 0px 4px 4px 0px rgba(0, 0, 0, 0.05);
  }

  &:nth-child(2) {
    box-shadow: 0px 4px 4px 0px rgba(0, 0, 0, 0.1);
  }

  &:nth-child(3) {
    box-shadow: 0px 4px 4px 0px rgba(0, 0, 0, 0.15);
  }

  &:nth-child(4) {
    box-shadow: 0px 4px 4px 0px rgba(0, 0, 0, 0.2);
  }

  &:nth-child(5) {
    box-shadow: 0px 4px 4px 0px rgba(0, 0, 0, 0.25);
  }
}
</style>

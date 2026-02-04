<script lang="ts" setup>
import { ButtonStyle, ButtonType } from '~/static/enums/components/button'

interface Props {
  buttonType?: ButtonType
  buttonStyle?: ButtonStyle
  disabled?: boolean
}

withDefaults(defineProps<Props>(), {
  buttonType: ButtonType.Button,
  buttonStyle: ButtonStyle.Primary,
})
const emit = defineEmits<{
  (e: 'click'): void
  (e: 'mouseenter'): void
  (e: 'mouseleave'): void
}>()

const clickHandler = () => {
  emit('click')
}
const mouseenterHandler = () => {
  emit('mouseenter')
}
const mouseleaveHandler = () => {
  emit('mouseleave')
}

</script>

<template>
  <button
    :class="`btn ${buttonStyle}`"
    :disabled="disabled"
    :type="buttonType"
    @click="clickHandler"
    @mouseenter="mouseenterHandler"
    @mouseleave="mouseleaveHandler"
  >
    <slot />
  </button>
</template>

<style lang="scss" scoped>
.btn {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  border-width: 1px;
  border-style: solid;
  transition: .2s ease-in-out;
  outline: none;
  line-height: 1.2;

  &_primary,
  &_outline-primary {
    @include border-radius(10px);
    border-color: $color-main-primary;
  }

  &_primary {
    font-size: rem(18px);
    font-weight: 500;
    padding: rem(16px) rem(32px);
    height: rem(56px);
    background-color: $color-main-primary;
    color: $color-main-white;
  }

  &_outline-primary {
    font-size: rem(18px);
    font-weight: 500;
    padding: rem(16px) rem(24px);
    height: rem(56px);
    background-color: $color-main-white;
    color: $color-main-primary;

    &:focus-visible {
      background-color: $color-main-focus;
      color: $color-main-white;
    }

    @media (any-hover: hover) {
      &:hover {
        background-color: $color-main-primary;
        color: $color-main-white;
      }
    }

    &:active {
      background-color: $color-main-active;
      color: $color-main-white;
    }
  }

  &_secondary,
  &_outline-secondary {
    height: rem(41px);
    padding: rem(10px);
    @include border-radius(50px);
  }

  &_secondary {
    background-color: $color-main-primary;
    color: $color-main-white;
    border-color: $color-main-primary;
  }

  &_outline-secondary {
    background-color: $color-main-white;
    border-color: $color-text-secondary;

    &:focus-visible {
      background-color: $color-main-focus;
      color: $color-main-white;
      border-color: $color-main-focus;
    }

    @media (any-hover: hover) {
      &:hover {
        background-color: $color-main-primary;
        color: $color-main-white;
        border-color: $color-main-primary;
      }
    }

    &:active {
      background-color: $color-main-active;
      color: $color-main-white;
      border-color: $color-main-active;
    }
  }

  &:active,
  &:focus {
    outline: none;
  }

  &:disabled {
    color: $color-text-secondary;
    border-color: $color-border;
    background-color: $color-main-white;
    pointer-events: none;
  }

  &_primary {
    &:disabled {
      color: $color-text-primary;
      border-color: $color-text-secondary;
      background-color: $color-text-secondary;
      pointer-events: none;
    }
  }
}
</style>

<script lang="ts" setup>
import { TagSize } from '~/static/enums/components/tag'

interface Props {
  isSelected: boolean
  value: string
  tagSize?: string
}

withDefaults(defineProps<Props>(), {
  isSelected: false,
  value: '',
  tagSize: TagSize.Small,
})
const emit = defineEmits<{
  (e: 'click'): void
}>()

const ckick = () => {
  emit('click')
}

</script>

<template>
  <button
    :class="[{ 'tag_active': isSelected }, tagSize]"
    class="tag"
    @click="ckick"
  >
    {{ value }}
  </button>
</template>

<style lang="scss" scoped>
.tag {
  display: flex;
  justify-content: center;
  align-items: center;
  color: $color-background-4;
  background-color: $color-background-3;
  border: 1px solid transparent;
  @include border-radius(50px);
  cursor: pointer;
  transition: color .2s ease-in-out, background-color .2s ease-in-out, border-color .2s ease-in-out;

  &_sm {
    padding: rem(8px);
    height: rem(30px);
    @extend .p-md;
  }

  &_lg {
    padding: rem(16px) rem(24px);
    height: rem(44px);
    @extend .p-xl;
  }

  &_xl {
    padding: rem(17px) rem(24px);
    height: rem(56px);
    @extend .p-xl;
  }

  @media (any-hover: hover) {
    &:hover {
      color: $color-main-white;
      background-color: $color-main-primary;
      border-color: $color-main-primary;
    }
  }

  &_active,
  &:active {
    color: $color-main-white;
    background-color: $color-main-primary;
    border-color: $color-main-primary;
  }
}
</style>

<script setup lang="ts">

import { vOnClickOutside } from '@vueuse/components'
import AIconCaretDown from '~/components/atoms/icons/CaretDown.vue'
import { Options } from "~/static/types/base"

interface Props {
  options: Options<string>
  selected?: string
  disabled?: boolean
}

withDefaults(defineProps<Props>(), {
  selected: '',
  disabled: false,
})

const emit = defineEmits<{
  (e: 'change', val: string): void
}>()

const handleChange = (value: string) => {
  open.value = false
  emit('change', value)
}

const open = ref<boolean>(false)

</script>

<template>
  <div
    v-on-click-outside="() => { open = false }"
    class="custom-select"
    :class="{ 'disabled': disabled }"
  >
    <div
      class="selected"
      @click="open = !open"
      :class="{ 'open': open }"
      :style="{ 'fontFamily': selected }"
    >
      {{ selected ? selected : '' }}
      <button class="selected__btn">
        <AIconCaretDown class="color-text-primary" />
      </button>
    </div>
    <div
      class="back-block"
      :class="{ 'open': open }"
    />
    <div
      class="items scrollbar-sm"
      :class="{ 'select_hide': !open }"
    >
      <div
        v-for="option in options"
        :key="option.value"
        @click="handleChange(option.value)"
        class="select-item"
        :style="{ 'fontFamily': option.value }"
      >
        {{ option.text }}
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.custom-select {
  position: relative;
  width: 100%;
  font-weight: 400;
  font-size: rem(14px);
  line-height: rem(20px);

  .selected {
    position: relative;
    cursor: pointer;
    @include border-radius(5px);
    background: $color-background-1;
    border: 1px solid $color-text-secondary;
    color: $color-text-primary;
    user-select: none;
    height: rem(40px);
    padding: rem(10px) rem(40px) rem(10px) rem(8px);
    white-space: nowrap;
    overflow: visible;
    text-overflow: ellipsis;

    &.open {
      z-index: 4;
    }

    &__btn {
      position: absolute;
      top: 0;
      right: 0;
      width: rem(40px);
      height: rem(40px);
      display: flex;
      align-items: center;
      justify-content: center;
      border: none;
      background-color: transparent;
    }
  }

  .back-block {
    display: none;
    position: absolute;
    z-index: 3;
    background: $color-background-1;
    border: 1px solid $color-text-secondary;
    border-bottom: none;
    height: rem(15px);
    width: 100%;
    top: calc(100% - 7px);

    &.open {
      display: block;
    }
  }

  .items {
    color: $color-text-primary;
    background: $color-background-1;
    border: 1px solid $color-text-secondary;
    border-top: none;
    @include border-radius(0 0 5px 5px);
    overflow: hidden;
    position: absolute;
    z-index: 3;
    top: calc(100% + 8px);
    left: 0;
    right: 0;
    max-height: rem(160px);
    overflow-y: auto;

    div {
      color: $color-text-primary;
      padding: rem(10px) rem(8px);
      cursor: pointer;
      user-select: none;
      transition: .2s ease-in-out;
    }

    div:hover {
      color: $color-main-white;
      background-color: $color-main-primary;
    }
  }
}

.select_hide {
  display: none;
}

.disabled {
  color: $color-text-secondary;
  cursor: default;
  pointer-events: none;
}
</style>


<script lang="ts" setup>

interface Props {
  name?: string
  id: string
  value?: string | number
  checked?: boolean
  disabled?: boolean
  hasError?: boolean
}

withDefaults(defineProps<Props>(), {
  name: '',
  value: '',
  checked: false,
  disabled: false,
  hasError: false,
})

const emit = defineEmits<{ (e: 'change', value: string): void }>()

const handeChange = (event: Event): void => {
  emit('change', (event.target as HTMLInputElement).value)
}

</script>

<template>
  <div class="custom-radio">
    <input
      :id="id"
      :checked="checked"
      :disabled="disabled"
      :name="name"
      :value="value"
      :class="{ 'error': hasError }"
      type="radio"
      @change="handeChange"
    >
    <label :for="id">
      <span
        v-if="$slots['default']"
        class="ml-8"
      ><slot /></span>
    </label>
  </div>
</template>

<style lang="scss" scoped>
.custom-radio {
  input {
    position: absolute;
    z-index: -1;
    opacity: 0;
    visibility: hidden;
  }

  label {
    display: inline-flex;
    align-items: center;
    user-select: none;
    font-weight: 400;
    font-size: rem(14px);
    line-height: rem(20px);

    @include breakpoints (md, max) {
      font-size: rem(16px);
      line-height: rem(24px);
    }

    &::before {
      content: '';
      cursor: pointer;
      display: inline-block;
      width: rem(24px);
      height: rem(24px);
      flex-shrink: 0;
      flex-grow: 0;
      border: 1px solid $color-text-secondary;
      border-radius: 50%;
      padding: 1px;
      box-sizing: border-box;
      transition: .3s ease-in-out;
    }
  }

  input:checked+label::before {
    border: 9px solid $color-main-primary;
  }

  input:disabled {
    &+label::before {
      border-color: $color-disabled;
      background-color: $color-disabled;
    }

    &:checked+label::before {
      border-color: $color-disabled;
      background-color: transparent;
    }

    &+label {
      color: $color-main-black;
    }
  }

  .error+label::before {
    border-color: red;
  }

  @media (any-hover: hover) {
    &:hover {
      input:not(:checked, :disabled)+label::before {
        border-color: $color-main-active;
      }
    }
  }
}
</style>

<script setup lang="ts">
import { InputType } from '~/static/enums/components/input'

interface Props {
  id?: string
  name?: string
  type?: InputType
  value: string | number | null
  placeholder?: string
  textError?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  id: '',
  name: '',
  type: InputType.Text,
  placeholder: '',
  textError: '',
  disabled: false,
})

const hasError = computed<boolean>(() => {
  return props.textError.length > 0
})

const emit = defineEmits<{
  (e: 'change', val: string): void
  (e: 'enter', val: string): void
}>()
const handleChange = (event: Event) => {
  emit('change', (event.target as HTMLInputElement).value)
}
const handleEnter = (event: Event) => {
  emit('enter', (event.target as HTMLInputElement).value)
}

</script>

<template>
  <div>
    <input
      class="input"
      :class="{ 'input_error': hasError }"
      :disabled="disabled"
      :id="id"
      :type="type"
      :name="name"
      :value="value"
      :placeholder="placeholder"
      @change="handleChange"
      @input="handleChange"
      @keyup.enter="handleEnter"
    >
    <p
      v-if="hasError"
      class="error"
    >
      {{ textError }}
    </p>
  </div>
</template>

<style lang="scss" scoped>
.input {
  width: 100%;
  height: rem(51px);
  @extend .p-lg;
  padding: rem(16px) rem(10px);
  color: $color-text-primary;
  background-color: $color-main-white;
  @include border-radius(10px);
  border: 1px solid $color-text-secondary;
  transition: all .2s ease-in-out;

  &::placeholder {
    color: $color-text-primary;
  }

  @media (any-hover: hover) {
    &:not(.input_error, :disabled):hover {
      border-color: $color-text-primary;
    }
  }

  &:focus {
    border-color: $color-text-primary;

    &.input_error {
      border-color: $color-main-primary;
    }
  }

  &:disabled {
    &::placeholder {
      color: $color-text-secondary;
    }

    border-color: $color-border;
  }

  &_error {
    color: $color-main-primary;
    border-color: $color-main-primary;

    &::placeholder {
      color: $color-main-primary;
    }
  }
}

.error {
  margin-top: rem(8px);
  color: $color-main-primary;
  @extend .p-sm;
}
</style>

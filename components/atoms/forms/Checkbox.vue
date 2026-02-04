<script lang="ts" setup>
interface Props {
  id: string
  name?: string
  checked?: boolean
  disabled?: boolean
}

withDefaults(defineProps<Props>(), {
  name: '',
  checked: false,
  disabled: false,
})

const emit = defineEmits<{
  (e: 'change', val: boolean): void
}>()

const handleChange = (event: Event) => {
  emit('change', (event.target as HTMLInputElement).checked)
}

</script>

<template>
  <div class="checkbox">
    <input
      :id="id"
      :checked="checked"
      :disabled="disabled"
      :name="name"
      type="checkbox"
      @change="handleChange"
    >
    <label :for="id">
      <slot />
    </label>
  </div>
</template>

<style lang="scss" scoped>
.checkbox {

  input {
    position: absolute;
    z-index: -1;
    opacity: 0;
    visibility: hidden;
  }

  label {
    display: inline-flex;
    align-items: flex-start;
    user-select: none;
    font-weight: 400;
    color: $color-main-black;
    cursor: pointer;

    &::before {
      content: '';
      display: flex;
      width: rem(24px);
      height: rem(24px);
      flex-shrink: 0;
      flex-grow: 0;
      border: 1px solid $color-text-secondary;
      @include border-radius(4px);
      margin: rem(-2px) rem(10px) 0 0;
      background-repeat: no-repeat;
      background-position: center center;
      background-size: 65% 65%;
      box-sizing: border-box;
      transition: .2s ease-in-out;
    }
  }

  input:checked+label::before {
    border-color: $color-main-primary;
    background-color: $color-main-primary;
    background-image: url('/images/checkbox.svg')
  }

  input:disabled {
    &+label::before {
      border-color: $color-border;
      background-color: $color-main-white;
    }

    &:checked+label::before {
      border-color: $color-text-secondary;
      background-color: $color-text-secondary;
    }

    &+label {
      color: $color-text-secondary;
    }
  }
}
</style>

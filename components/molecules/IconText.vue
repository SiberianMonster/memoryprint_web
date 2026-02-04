<script setup lang="ts">

interface Props {
  name: string
  disabled?: boolean
}

withDefaults(defineProps<Props>(), {
  disabled: false,
})
const emit = defineEmits<{
  (e: 'click'): void
}>()

const slots = useSlots()

const click = () => {
  emit('click')
}

</script>

<template>
  <button
    :disabled="disabled"
    class="flex-center custom-link"
    @click="click"
  >
    <div
      v-if="slots.icon_left"
      class="mr-12 flex-center"
    >
      <slot name="icon_left" />
    </div>
    {{ name }}
    <div
      v-if="slots.icon_right"
      class="ml-4 flex-center"
    >
      <slot name="icon_right" />
    </div>
  </button>
</template>

<style scoped lang="scss">
button {
  &:disabled {
    color: $color-text-secondary;
    pointer-events: none;
  }
}
</style>

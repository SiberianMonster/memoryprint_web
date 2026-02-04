<script setup lang="ts">

interface Props {
  name: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  disabled: false,
})
const emit = defineEmits<{
  (e: 'click'): void
}>()

const clickHandler = () => {
  if (!props.disabled) {
    emit('click')
  }
}

</script>

<template>
  <button
    class="flex-column flex-center custom-link gap-8"
    :disabled="disabled"
    @click="clickHandler"
  >
    <slot />
    <p class="p-md">
      {{ name }}
    </p>
  </button>
</template>

<style scoped lang="scss"></style>

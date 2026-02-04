<script setup lang="ts">

const emit = defineEmits<{
  (e: 'change', file: FileList): void
}>()

const loadImage = () => {
  const input = document.createElement('input')
  input.setAttribute('type', 'file')
  input.setAttribute('accept', 'image/jpg,image/jpeg,image/png,image/webp,.svg')
  input.setAttribute('style', 'display: none;')
  input.setAttribute('multiple', 'true')
  input.onchange = onChange
  document.body.appendChild(input)
  input.click()
}

const onChange = (e: Event) => {
  const input = (e.target as HTMLInputElement)
  if (input.files !== null && input.files !== undefined) {
    emit('change', input.files)
  }
  input.remove()
}

</script>
<template>
  <slot :load-image="loadImage" />
</template>

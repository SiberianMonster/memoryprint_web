<script setup lang="ts">
import AButton from '~/components/atoms/buttons/PopoverButton.vue'
import AIconForward from '~/components/atoms/icons/Forward.vue'
import AIconBack from '~/components/atoms/icons/Back.vue'
import AIconDelete from '~/components/atoms/icons/Delete.vue'

defineEmits<{
  (e: 'move-back'): void
  (e: 'move-front'): void
  (e: 'remove'): void
}>()

</script>

<template>
  <div class="flex gap-12 prevent_unselection">
    <AButton
      name="Вперёд"
      @click="$emit('move-front')"
    >
      <AIconForward />
    </AButton>
    <AButton
      name="Назад"
      @click="$emit('move-back')"
    >
      <AIconBack />
    </AButton>
    <div class="wr" />
    <AButton
      name="Удалить"
      @click="$emit('remove')"
    >
      <AIconDelete />
    </AButton>
  </div>
</template>

<style scoped lang="scss"></style>

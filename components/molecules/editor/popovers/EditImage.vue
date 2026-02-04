<script setup lang="ts">
import AButton from '~/components/atoms/buttons/PopoverButton.vue'
import AIconZoomOut from '~/components/atoms/icons/ZoomOut.vue'
import AIconZoomIn from '~/components/atoms/icons/ZoomIn.vue'
import AIconStretch from '~/components/atoms/icons/Stretch.vue'
import AIconRotate from '~/components/atoms/icons/Rotate.vue'
import AIconFlip from '~/components/atoms/icons/Flip.vue'
import AIconEdit from '~/components/atoms/icons/Edit.vue'
import AIconForward from '~/components/atoms/icons/Forward.vue'
import AIconBack from '~/components/atoms/icons/Back.vue'
import AIconDelete from '~/components/atoms/icons/Delete.vue'

defineEmits<{
  (e: 'zoom-out'): void
  (e: 'zoom-in'): void
  (e: 'stretch'): void
  (e: 'rotate'): void
  (e: 'flip-x'): void
  (e: 'edit'): void
  (e: 'move-back'): void
  (e: 'move-front'): void
  (e: 'remove'): void
}>()

</script>

<template>
  <div class="flex gap-12 prevent_unselection">
    <AButton
      name="Отдалить"
      @click="$emit('zoom-out')"
    >
      <AIconZoomOut />
    </AButton>
    <AButton
      name="Приблизить"
      @click="$emit('zoom-in')"
    >
      <AIconZoomIn />
    </AButton>
    <AButton
      name="Растянуть"
      @click="$emit('stretch')"
    >
      <AIconStretch />
    </AButton>
    <AButton
      name="Повернуть"
      @click="$emit('rotate')"
    >
      <AIconRotate />
    </AButton>
    <AButton
      name="Отразить"
      @click="$emit('flip-x')"
    >
      <AIconFlip />
    </AButton>
    <AButton
      name="Изменить"
      @click="$emit('edit')"
    >
      <AIconEdit />
    </AButton>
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

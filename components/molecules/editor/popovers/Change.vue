<script setup lang="ts">
import AButton from '~/components/atoms/buttons/PopoverButton.vue'
import AIconHeart from '~/components/atoms/icons/Heart.vue'
import AIconArrowLeftBack from '~/components/atoms/icons/ArrowLeftBack.vue'
import AIconBorder from '~/components/atoms/icons/Border.vue'
import AIconShadow from '~/components/atoms/icons/Shadow.vue'
import AIconFilter from '~/components/atoms/icons/Filter.vue'
import AIconAdjust from '~/components/atoms/icons/Adjust.vue'
import AIconOpacity from '~/components/atoms/icons/Opacity.vue'
import { EditorObject } from '~/utils/editor/object.class'
import { Photo } from '~/utils/editor/objects/photo.class'

interface Props {
  object: EditorObject
}

defineProps<Props>()
defineEmits<{
  (e: 'back'): void
  (e: 'border'): void
  (e: 'shadow'): void
  (e: 'filter'): void
  (e: 'correction'): void
  (e: 'transparent'): void
  (e: 'form'): void
}>()

</script>

<template>
  <div class="flex gap-12 prevent_unselection">
    <AButton
      name="Назад"
      @click="$emit('back')"
    >
      <AIconArrowLeftBack />
    </AButton>
    <div class="wr" />
    <AButton
      name="Граница"
      @click="$emit('border')"
    >
      <AIconBorder />
    </AButton>
    <AButton
      name="Тень"
      @click="$emit('shadow')"
    >
      <AIconShadow />
    </AButton>
    <AButton
      name="Фильтр"
      :disabled="(<Photo>object).isPlugged ?? false"
      @click="$emit('filter')"
    >
      <AIconFilter />
    </AButton>
    <AButton
      name="Корректировка"
      :disabled="(<Photo>object).isPlugged ?? false"
      @click="$emit('correction')"
    >
      <AIconAdjust />
    </AButton>
    <AButton
      name="Прозрачность"
      @click="$emit('transparent')"
    >
      <AIconOpacity />
    </AButton>
    <AButton
      name="Форма"
      @click="$emit('form')"
    >
      <AIconHeart class="icon-size-24" />
    </AButton>
  </div>
</template>

<style scoped lang="scss">
button {
  min-width: rem(57px);

  &:disabled {
    color: #C5C5C5;
    pointer-events: none;
  }
}
</style>

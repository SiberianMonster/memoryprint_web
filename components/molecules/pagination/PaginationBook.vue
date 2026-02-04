<script setup lang="ts">
import AIconArrowLeft from '~/components/atoms/icons/ArrowLeft.vue'
import AIconArrowRight from '~/components/atoms/icons/ArrowRight.vue'
import { PageType } from '~/static/enums/book'
import { Spread } from '~/static/types/book'

interface Props {
  spreads: Spread[]
  activeSpreadIndex: number
}

const props = defineProps<Props>()
defineEmits<{
  (e: 'next'): void
  (e: 'prev'): void
}>()

const leftPageLabel = computed<string | undefined>(() => {
  if (!Object.prototype.hasOwnProperty.call(props.spreads, props.activeSpreadIndex)) {
    return ''
  }
  if (props.spreads[props.activeSpreadIndex].left.type === PageType.Front) {
    return undefined
  }
  if (props.spreads[props.activeSpreadIndex].left.type === PageType.Back) {
    return 'Задняя обложка'
  }
  if (props.spreads[props.activeSpreadIndex].left.sort === 1) {
    return 'Внутренняя обложка'
  }
  return 'Страницы ' + props.spreads[props.activeSpreadIndex].left.sort
})
const rightPageLabel = computed<string | undefined>(() => {
  if (!Object.prototype.hasOwnProperty.call(props.spreads, props.activeSpreadIndex)) {
    return ''
  }
  if (props.spreads[props.activeSpreadIndex].left.type === PageType.Front) {
    return 'Передняя обложка'
  }
  if (props.spreads[props.activeSpreadIndex].left.type === PageType.Back) {
    return undefined
  }
  if (props.spreads[props.activeSpreadIndex].left.sort === 1) {
    return 'страница 1'
  }
  return props.spreads[props.activeSpreadIndex].right?.sort.toString() ?? ''
})
const label = computed(() => {
  const parts = []
  if (leftPageLabel.value !== undefined) {
    parts.push(leftPageLabel.value)
  }
  if (rightPageLabel.value !== undefined) {
    parts.push(rightPageLabel.value)
  }
  return parts.join(' - ')
})

</script>

<template>
  <div
    class="pagination-book"
    :class="{ 'pl-20': leftPageLabel === undefined, 'pr-20': rightPageLabel === undefined }"
  >
    <button
      v-if="leftPageLabel !== undefined"
      class="pagination-book__btn"
      @click="$emit('prev')"
    >
      <AIconArrowLeft />
    </button>
    {{ label }}
    <button
      v-if="rightPageLabel !== undefined"
      class="pagination-book__btn"
      @click="$emit('next')"
    >
      <AIconArrowRight />
    </button>
  </div>
</template>

<style scoped lang="scss">
.pagination-book {
  display: flex;
  align-items: center;
  gap: rem(16px);
  padding: rem(8px);
  @include border-radius(10px);
  width: fit-content;
  background-color: $color-main-white;

  &__btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: rem(32px);
    height: rem(32px);
    color: $color-text-primary;
    transition: .2s ease-in-out;

    & svg {
      width: rem(9px);
      height: rem(16px);
    }

    @media (any-hover: hover) {
      &:hover {
        color: $color-main-primary;
      }
    }
  }
}
</style>

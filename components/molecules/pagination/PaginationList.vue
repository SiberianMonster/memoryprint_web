<script setup lang="ts">
import AIconArrowLeft from '~/components/atoms/icons/ArrowLeft.vue'
import AIconArrowRight from '~/components/atoms/icons/ArrowRight.vue'

interface Props {
  thisPage: number
  quantityPages: number
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'prev'): void
  (e: 'next'): void
}>()

const disabledPrev = computed(() => {
  return props.thisPage === 0
})
const disabledNext = computed(() => {
  return props.thisPage >= (props.quantityPages - 1)
})

const prevPage = () => {
  emit('prev')
}
const nextPage = () => {
  emit('next')
}

</script>

<template>
  <div class="pagination-list">
    <button
      class="pagination-list__btn pagination-list__btn_left"
      :class="{ 'pagination-list__btn_disabled': disabledPrev }"
      :disabled="disabledPrev"
      @click="prevPage"
    >
      <AIconArrowLeft />
    </button>
    {{ thisPage + 1 }}<span>из</span>{{ quantityPages }}
    <button
      class="pagination-list__btn pagination-list__btn_right"
      :class="{ 'pagination-list__btn_disabled': disabledNext }"
      :disabled="disabledNext"
      @click="nextPage"
    >
      <AIconArrowRight />
    </button>
  </div>
</template>

<style scoped lang="scss">
.pagination-list {
  display: flex;
  align-items: center;
  gap: rem(16px);

  &__btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: rem(32px);
    height: rem(32px);
    color: $color-main-white;
    background-color: $color-main-primary;
    @include border-radius(50%);
    border: 1px solid $color-main-primary;

    &_disabled {
      color: $color-border;
      border-color: $color-border;
      background-color: $color-main-white;
      pointer-events: none;
    }

    &_left {
      & svg {
        transform: translateX(-1px);
      }
    }

    &_right {
      & svg {
        transform: translateX(1px);
      }
    }
  }
}
</style>

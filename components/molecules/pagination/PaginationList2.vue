<script setup lang="ts">
import AIconArrowLeft from '~/components/atoms/icons/ArrowLeftLight.vue'
import AIconArrowRight from '~/components/atoms/icons/ArrowRightLight.vue'

interface Props {
  countPage: number
  selectedPage: number
}

const props = defineProps<Props>()

const isSelectedPage = (page: number) => {
  return page === props.selectedPage
}

const emit = defineEmits<{
  (e: 'selectPage', offset: number): void
}>()

const selectPage = (page: number) => {
  if (page < 1 || page > props.countPage) {
    return
  }
  emit('selectPage', page)
}

</script>

<template>
  <div class="pagination-list-2">
    <button
      class="pagination-list-2__btn"
      :disabled="selectedPage === 1"
      @click="selectPage(props.selectedPage - 1)"
    >
      <AIconArrowLeft />
    </button>
    <div class="flex gap-12">
      <button
        v-for="page in props.countPage"
        :key="page"
        class="p-xl px-4"
        :class="{ 'color-main-primary': isSelectedPage(page) }"
        @click="selectPage(page)"
      >
        {{ page }}
      </button>
    </div>
    <button
      class="pagination-list-2__btn"
      :disabled="selectedPage === countPage"
      @click="selectPage(props.selectedPage + 1)"
    >
      <AIconArrowRight />
    </button>
  </div>
</template>

<style scoped lang="scss">
.pagination-list-2 {
  display: flex;
  align-items: center;
  gap: rem(6px);

  &__btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: rem(32px);
    height: rem(32px);
    color: $color-text-primary;
    background-color: $color-main-white;
  }

  @media (any-hover: hover) {
    button:not(.pagination-list-2__inactive):hover {
      color: $color-main-primary;
    }
  }
}
</style>

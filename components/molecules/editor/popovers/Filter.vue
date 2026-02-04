<script setup lang="ts">
import AButtonPopover from '~/components/atoms/buttons/PopoverButton.vue'
import AIconArrowLeftBack from '~/components/atoms/icons/ArrowLeftBack.vue'
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import { ImageFilters } from '~/utils/editor/filters'

interface Props {
  filter?: keyof fabric.IAllFilters | undefined
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'set-filter', filter: keyof ImageFilters | undefined): void
}>()

const returnBack = () => {
  emit('back')
}
const setFilter = (filter: keyof ImageFilters | undefined) => {
  emit('set-filter', filter)
}

const reset = () => {
  emit('set-filter', undefined)
  emit('back')
}

const isDefaultState = computed(() => {
  return props.filter === undefined
})

</script>

<template>
  <div class="flex gap-16 prevent_unselection">
    <AButtonPopover
      name="Назад"
      class="my-auto"
      @click="returnBack"
    >
      <AIconArrowLeftBack />
    </AButtonPopover>
    <div class="wr" />
    <div class="flex-center gap-16">
      <button
        class="filter-btn"
        @click="setFilter(undefined)"
      >
        <img
          src="/images/shadow-img.png"
          alt="Нет фильтра"
        >
        <p class="p-md">
          Нет&nbsp;фильтра
        </p>
      </button>
      <button
        class="filter-btn"
        @click="setFilter('Grayscale')"
      >
        <img
          src="/images/shadow-img.png"
          alt="Чёрно-белый фильтр"
        >
        <p class="p-md">
          ЧБ
        </p>
      </button>
      <button
        class="filter-btn"
        @click="setFilter('Sepia')"
      >
        <img
          src="/images/sepia-filter.png"
          alt="Сепия"
        >
        <p class="p-md">
          Сепия
        </p>
      </button>
      <button
        class="filter-btn"
        @click="setFilter('Light')"
      >
        <img
          src="/images/light-filter.png"
          alt="Светлее"
        >
        <p class="p-md">
          Светлее
        </p>
      </button>
      <button
        class="filter-btn"
        @click="setFilter('Dark')"
      >
        <img
          src="/images/dark-filter.png"
          alt="Темнее"
        >
        <p class="p-md">
          Темнее
        </p>
      </button>
    </div>
    <div class="flex-center my-auto gap-8">
      <AButton
        :disabled="isDefaultState"
        :button-style="ButtonStyle.OutlineSecondary"
        @click="reset"
      >
        Сбросить
      </AButton>
      <AButton
        :button-style="ButtonStyle.Secondary"
        @click="returnBack"
      >
        Применить
      </AButton>
    </div>
  </div>
</template>

<style scoped lang="scss">

.filter-btn {
  display: flex;
  flex-direction: column;
  align-items: center;

  & img {
    width: rem(40px);
    height: rem(40px);
    @include border-radius(5px);
    overflow: hidden;
    margin-bottom: rem(6px);
  }
}
</style>

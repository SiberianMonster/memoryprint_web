<script lang="ts" setup>
import ABaseImage from '~/components/atoms/BaseImage.vue'
import AIconTrash from '~/components/atoms/icons/Trash.vue'
import MSearchSelect from '~/components/molecules/forms/SearchSelect.vue'
import {
  DecorationCategory,
  DecorationType,
  DecorationCategoryLabels,
  DecorationTypeLabels,
} from '~/static/enums/decorations'

interface Props {
  link: string
}

defineProps<Props>()
const emit = defineEmits<{
  (e: 'delete'): void
  (e: 'save', category: DecorationCategory, decorType: DecorationType): void
}>()

const category = ref<DecorationCategory | undefined>(undefined)
const changeCategory = (value: string | number | undefined) => {
  category.value = <DecorationCategory | undefined>value
}

const decorType = ref<DecorationType | undefined>(undefined)
const changeDecorType = (value: string | number | undefined) => {
  decorType.value = <DecorationType | undefined>value
}

const deleteItem = () => {
  emit('delete')
}
const saveItem = () => {
  if (category.value === undefined || decorType.value === undefined) {
    return
  }
  emit('save', category.value, decorType.value)
}

</script>

<template>
  <div class="decor-item">
    <ABaseImage
      :src="link"
      :alt="link"
    />

    <div class="flex-column gap-16 decor-item__search-select_lg">
      <span>
        Категория
      </span>
      <MSearchSelect
        placeholder="Выберите категорию"
        :options="DecorationCategoryLabels"
        :selected="category"
        @change="changeCategory"
      />
    </div>

    <div class="flex-column gap-16 decor-item__search-select_sm">
      <span>
        Тип
      </span>
      <MSearchSelect
        placeholder="Выберите тип"
        :options="DecorationTypeLabels"
        :selected="decorType"
        @change="changeDecorType"
      />
    </div>

    <button
      class="color-main-primary"
      @click="saveItem"
    >
      Сохранить
    </button>

    <button
      class="color-text-secondary"
      @click="deleteItem"
    >
      <AIconTrash />
    </button>
  </div>
</template>

<style lang="scss" scoped>
.decor-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: rem(40px);
  padding: rem(10px) rem(24px);
  background-color: $color-background-1;
  @include border-radius(10px);

  &__search-select {

    &_lg {
      width: rem(204px);
    }

    &_sm {
      width: rem(167px);
    }
  }
}

img {
  width: rem(119px);
  height: rem(123px);
  object-fit: cover;
  @include border-radius(5px);
}
</style>

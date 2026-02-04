<script lang="ts" setup>
import ABaseImage from '~/components/atoms/BaseImage.vue'
import AIconTrash from '~/components/atoms/icons/Trash.vue'
import MSearchSelect from '~/components/molecules/forms/SearchSelect.vue'
import {
  BackgroundType,
  BackgroundTypeLabels,
} from '~/static/enums/backgrounds'

interface Props {
  link: string
}

defineProps<Props>()
const emit = defineEmits<{
  (e: 'delete'): void
  (e: 'save', type: BackgroundType): void
}>()

const backType = ref<BackgroundType | undefined>(undefined)
const changeCategory = (value: string | number | undefined) => {
  backType.value = <BackgroundType | undefined>value
}

const deleteItem = () => {
  emit('delete')
}
const saveItem = () => {
  if (backType.value === undefined) {
    return
  }
  emit('save', backType.value)
}

</script>

<template>
  <div class="background-item">
    <ABaseImage
      :src="link"
      :alt="link"
    />

    <div class="flex-column gap-16 background-item__search-select">
      <span>
        Категория
      </span>
      <MSearchSelect
        placeholder="Выберите категорию"
        :options="BackgroundTypeLabels"
        :selected="backType"
        @change="changeCategory"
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
.background-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: rem(40px);
  padding: rem(10px) rem(24px);
  background-color: $color-background-1;
  @include border-radius(10px);

  &__search-select {
    width: rem(204px);
  }
}

img {
  width: rem(119px);
  height: rem(123px);
  object-fit: cover;
  @include border-radius(5px);
}
</style> 

<script lang="ts" setup>
import { ButtonStyle } from '~/static/enums/components/button'
import { ModalSize } from '~/static/enums/components/modal'
import RModal from '~/components/organs/Modal.vue'
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import ATag from '~/components/atoms/Tag.vue'

const emit = defineEmits<{
  (e: 'create', value: number): void
}>()

const selectedCount = ref<number | undefined>(undefined)

const changeSelectedCount = (value: number) => {
  selectedCount.value = value
}
const create = () => {
  if (selectedCount.value !== undefined) {
    emit('create', selectedCount.value)
  }
}

</script>

<template>
  <RModal :modal-size="ModalSize.Small">
    <template #header>
      <div class="head3 mb-24">
        Выбрать количество фотографий
      </div>
    </template>
    <template #body>
      <div class="grid-counts">
        <ATag
          v-for="countImages in 6"
          :key="countImages"
          :value="countImages.toString()"
          :is-selected="countImages === selectedCount"
          @click="changeSelectedCount(countImages)"
          class="p-lg"
        />
      </div>
      <AButton
        :button-style="ButtonStyle.OutlinePrimary"
        class="w-100"
        @click="create"
      >
        Сохранить шаблон
      </AButton>
    </template>
  </RModal>
</template>

<style lang="scss" scoped>
.grid-counts {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: rem(4px);
  margin-bottom: rem(16px);
}
</style>

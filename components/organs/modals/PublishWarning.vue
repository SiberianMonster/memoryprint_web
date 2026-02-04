<script lang="ts" setup>
import { ModalSize } from '~/static/enums/components/modal'
import RModal from '~/components/organs/Modal.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import AButton from '~/components/atoms/buttons/BaseButton.vue'

interface Props {
  hasEmptyPages: boolean
  hasPluggedPhotos: boolean
}

defineProps<Props>()
const emit = defineEmits<{
  (e: 'click-apply'): void
  (e: 'click-denied'): void
}>()

const handleButtonApplyClick = () => {
  emit('click-apply')
}
const handleButtonDeniedClick = () => {
  emit('click-denied')
}
</script>

<template>
  <RModal :modal-size="ModalSize.Medium">
    <template #header>
      <div class="head3 mb-32">
        Вы уверены, что хотите опубликовать проект?
      </div>
    </template>
    <template #body>
      <p
        v-if="hasEmptyPages"
        class="mb-24"
      >
        В книге присутствуют полностью пустые страницы
      </p>
      <p
        v-if="hasPluggedPhotos"
        class="mb-24"
      >
        В книге присутствуют пустые плашки для фотографий
      </p>
      <div class="btns-container">
        <AButton
          :button-style="ButtonStyle.OutlinePrimary"
          class="btn-half"
          @click="handleButtonApplyClick"
        >
          Да
        </AButton>
        <AButton
          :button-style="ButtonStyle.Primary"
          class="btn-half"
          @click="handleButtonDeniedClick"
        >
          Нет
        </AButton>
      </div>
    </template>
  </RModal>
</template>

<style lang="scss" scoped>
.btns-container {
  display: flex;
  justify-content: space-between;
  gap: rem(16px);
}

.btn-half {
  width: 100%;
  max-width: rem(124px);
}
</style>

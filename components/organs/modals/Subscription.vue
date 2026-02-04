<script lang="ts" setup>
import { ModalSize } from '~/static/enums/components/modal'
import RModal from '~/components/organs/Modal.vue'
import AIconHeart from '~/components/atoms/icons/HeartFull.vue'
</script>

<template>
  <RModal :modal-size="ModalSize.Large">
    <template #body>
      <div class="text-center">
        <div>
          <AIconHeart />
        </div>
        <div class="head3 mt-20 mb-16">
          Подписка возобновлена.<br>Спасибо, что остались с нами! 
        </div>
        <p>
          Вы будете перенаправлены на главную страницу memoryprint.ru
        </p>
      </div>
    </template>
  </RModal>
</template>

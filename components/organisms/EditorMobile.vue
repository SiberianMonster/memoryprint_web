<script setup lang="ts">
import AButton from "~/components/atoms/buttons/BaseButton.vue"

</script>

<template>
  <div class="container">
    <div class="editor-mobile-wrap">
      <div class="editor-mobile">
        <h6 class="color-main-white text-center">
          Мы работаем над мобильной версией!
        </h6>
        <p class="text-center color-main-white">
          Для создания фотокниги откройте Онлайн-редактор на компьютере или ноутбуке
        </p>

        <a href="/">
          <AButton>
            На главную
          </AButton>
        </a>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.editor-mobile-wrap {
  padding: rem(16px);
  background-color: $color-background-6;
  @include border-radius(20px);
}

.editor-mobile {
  display: flex;
  flex-direction: column;
  gap: rem(32px);
  align-items: center;
  padding: rem(24px);
  border: 1px solid $color-main-white;
  border-radius: inherit;

  h6 {
    max-width: rem(293px);
  }

  a {
    width: 100%;
  }

  button {
    width: 100%;
    background-color: rgba(192, 23, 81, 0.5);
    border-color: transparent;
  }
}
</style>

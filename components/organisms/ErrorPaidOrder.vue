<script lang="ts" setup>
import ABaseButton from '~/components/atoms/buttons/BaseButton.vue'
import { ButtonStyle } from '~/static/enums/components/button'
</script>

<template>
  <div class="container">
    <div class="order-successfully-paid">
      <h1 class="head2 color-main-black mb-32 mb-md-40">
        Не удалось оплатить заказ
      </h1>
      <div class="order-successfully-paid__text">
        <p class="mb-24">
          Приносим свои извинения
        </p>
        <p class="mb-8">
          Произошла ошибка в процессе обработки заказа.
        </p>
        <p>
          Просим вас
          <NuxtLink
            to="/cart"
            class="primary-link"
          >
            повторить попытку
          </NuxtLink>
          или вернуться позднее
        </p>
      </div>
      <ABaseButton
        to="/"
        :button-style="ButtonStyle.OutlinePrimary"
        class="btn-main mt-40 mt-md-48"
      >
        На главную
      </ABaseButton>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.order-successfully-paid {
  padding: rem(80px) 0 rem(100px);

  @include breakpoints (xl, max) {
    padding: rem(48px) 0 rem(100px);
  }

  @include breakpoints (lg, max) {
    padding: rem(48px) 0 rem(80px);
  }

  @include breakpoints (md, max) {
    padding: rem(40px) 0 rem(48px);
  }

  &__text {
    max-width: rem(488px);
  }

  .btn-main {
    width: rem(243px);

    @include breakpoints (md, max) {
      width: 100%;
    }
  }
}
</style>

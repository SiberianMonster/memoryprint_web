<script lang="ts" setup>
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import { ButtonStyle } from '~/static/enums/components/button'
</script>

<template>
  <div class="container">
    <div class="error-500">
      <h1 class="error-500__title">
        Произошла ошибка
      </h1>
      <p class="error-500__descr">
        При выполнении запроса произошел технический сбой. Если ошибка повторится, пожалуйста, обратитесь в нашу
        <NuxtLink
          to="/customer-support"
          class="primary-link"
        >
          Службу поддержки
        </NuxtLink>
      </p>
      <a href="/">
        <AButton
          :button-style="ButtonStyle.OutlinePrimary"
          class="error-500__btn"
        >
          На главную
        </AButton>
      </a>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.error-500 {
  padding: rem(54px) 0 rem(100px);

  @include breakpoints (xl, max) {
    padding: rem(16px) 0 rem(100px);
  }

  @include breakpoints (lg, max) {
    padding: rem(16px) 0 rem(80px);
  }

  @include breakpoints (md, max) {
    padding: rem(40px) 0 rem(48px);
  }

  &__title {
    @extend .head2;
    color: $color-main-black;
    margin-bottom: rem(40px);

    @include breakpoints (md, max) {
      margin-bottom: rem(32px);
    }
  }

  &__descr {
    @extend .p-md;
    max-width: rem(507px);
    color: $color-main-black;
    margin-bottom: rem(48px);
    line-height: 1.2;

    @include breakpoints (md, max) {
      margin-bottom: rem(40px);
    }

    &_link {
      color: $color-main-primary;
    }
  }

  &__btn {
    width: rem(243px);

    @include breakpoints (md, max) {
      width: 100%;
    }
  }
}
</style>

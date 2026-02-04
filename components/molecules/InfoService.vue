<script lang="ts" setup>
import ATag from '~/components/atoms/Tag.vue'
import { TagSize } from '~/static/enums/components/tag'
</script>

<template>
  <div class="info-service">
    <div class="head2 text-center color-main-black mb-32 mb-md-48 mb-lg-80">
      Информация о сервисе
    </div>
    <div class="info-service__list">
      <NuxtLink to="/quality-control">
        <ATag
            value="Контроль качества"
            :tag-size="TagSize.ExtraLarge"
            class="w-100"
        />
      </NuxtLink>
      <NuxtLink to="/payment-delivery">
        <ATag
            value="Оплата и доставка"
            :tag-size="TagSize.ExtraLarge"
            class="w-100"
        />
      </NuxtLink>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.info-service {
  &__list {
    display: grid;
    grid-template-columns: 1fr;
    gap: rem(8px);

    @include breakpoints(md, min) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: rem(20px);
    }

    /*@include breakpoints(xl, min) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }*/
  }
}
</style>

<script lang="ts" setup>
import MBreadcrumbs from '~/components/molecules/Breadcrumbs.vue'
import MInfoService from '~/components/molecules/InfoService.vue'
</script>

<template>
  <div class="customer-support">
    <div class="container">
      <div class="breadcrumbs-container">
        <MBreadcrumbs :items="[ { link: null, text: 'Клиентская поддержка' } ]" />
      </div>
      <h1 class="head2 color-main-black text-center mb-32 mb-md-48">
        Клиентская поддержка
      </h1>
      <div class="customer-support__desc">
        <p>
          Мы хотим, чтобы вы использовали сервис с удовольствием!<br> Напишите нам о возникших вопросах или сложностях 
          на support@memoryprint.ru
        </p>
        <p>
          Мы также на связи в <a
            target="_blank"
            href="https://wa.me/79167512255"
            class="primary-link"
          >WhatsApp</a> или в <a
            target="_blank"
            href="https://t.me/memoryprint_admin"
            class="primary-link"
          >Telegram</a> по номеру телефона: +7 900 481 18 83. 
        </p>
        <p>Время работы клиентской поддержки: пн – сб с 9:00 по 19:00 по Московскому времени</p>
      </div>
      <MInfoService class="pt-48 pt-md-80 pt-lg-100" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.breadcrumbs-container {
  margin: rem(8px) 0 rem(40px);

  @include breakpoints(md, max) {
    margin: rem(32px) 0 rem(40px);
  }
}

.customer-support {
  padding-bottom: rem(48px);

  @include breakpoints(md, min) {
    padding-bottom: rem(80px);
  }

  @include breakpoints(lg, min) {
    padding-bottom: rem(100px);
  }

  &__desc {
    text-align: center;

    p {
      &:not(:last-child) {
        margin-bottom: rem(16px);
      }
    }
  }
}
</style>

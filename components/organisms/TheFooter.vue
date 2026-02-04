<script lang="ts" setup>
import AIconLogo from '~/components/atoms/icons/Logo.vue'
const year = formatDate(new Date().toString(), { 'year': 'numeric' })
</script>

<template>
  <footer class="footer">
    <div class="container">
      <div class="footer__cols">
        <div class="footer__left">
          <AIconLogo class="footer__logo" />
          <p class="p-md">
            «MemoryPrint» – сервис по созданию фотокниг онлайн, для которого ценно каждое мгновение жизни
          </p>
        </div>

        <div class="footer__col">
          <p class="p-xl mb-24 color-main-black">
            Для клиента
          </p>
          <div class="grid gap-16">
            <NuxtLink
              to="/about"
              class="w-fit-content "
            >
              О компании
            </NuxtLink>
            <NuxtLink
              to="/customer-support"
              class="w-fit-content "
            >
              Клиентская поддержка
            </NuxtLink>
            <NuxtLink
              to="/payment-delivery"
              class="w-fit-content "
            >
              Оплата и доставка
            </NuxtLink>
          </div>
        </div>
        <div class="footer__col">
          <p class="p-xl mb-24 color-main-black">
            Навигация
          </p>
          <div class="grid gap-16">
            <NuxtLink
              to="/photobook"
              class="w-fit-content"
            >
              Фотокниги
            </NuxtLink>
            <!-- <NuxtLink
              href="#"
              class="w-fit-content "
            >
              Подарочные сертификаты
            </NuxtLink>
            <NuxtLink
              to="#"
              class="w-fit-content "
            >
              Промокоды
            </NuxtLink> -->
          </div>
        </div>
      </div>

      <div class="flex gap-16">
        <span class="p-sm">© {{ year }} – MemoryPrint. Все права защищены</span>
        <NuxtLink
          to="/agreement"
          class="footer__copy-link"
        >
          Политика конфиденциальности
        </NuxtLink>
        <NuxtLink
          to="/contract-offer"
          class="footer__copy-link"
        >
          Правила использования
        </NuxtLink>
      </div>
    </div>
  </footer>
</template>

<style lang="scss" scoped>
.footer {
  margin-top: auto;
  padding: rem(60px) 0 rem(24px);
  background-color: $color-background-1;

  @include breakpoints(lg, max) {
    padding-top: rem(48px);
  }

  @include breakpoints(md, max) {
    padding-top: rem(32px);
  }

  @include breakpoints(sm, max) {
    padding-top: rem(40px);
  }

  &__cols {
    display: grid;
    grid-template-columns: 5fr 3fr 4fr;
    gap: rem(50px);
    margin-bottom: rem(54px);

    @include breakpoints(xl, max) {
      grid-template-columns: 5fr 4fr 4fr;
    }

    @include breakpoints(lg, max) {
      grid-template-columns: 5fr 7fr;
      margin-bottom: rem(40px);
    }

    @include breakpoints(md, max) {
      gap: rem(32px);
    }
  }

  &__left {
    display: flex;
    flex-direction: column;
    gap: rem(40px);
    max-width: rem(282px);

    @include breakpoints(lg, max) {
      flex-direction: row;
      align-items: center;
      justify-content: space-between;
      grid-column: span 3;
      max-width: 100%;
      gap: rem(82px);
    }

    @include breakpoints(md, max) {
      flex-direction: column;
      align-items: flex-start;
      max-width: rem(282px);
      gap: rem(24px);
    }
  }

  &__logo {
    width: rem(242px);
    flex-shrink: 0;

    @include breakpoints(md, max) {
      width: rem(239px);
    }

    @include breakpoints(sm, max) {
      width: rem(155px);
    }
  }

  &__col {
    padding-top: rem(28px);

    @include breakpoints(lg, max) {
      padding-top: 0;
    }

    @include breakpoints(md, max) {
      grid-column: span 3;
    }
  }

  &__copy-link {
    @extend .p-sm;

    @include breakpoints(xl, max) {
      display: none;
    }
  }
}

a.disabled {
  color: $color-text-secondary;
  pointer-events: none;
}
</style>

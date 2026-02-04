<script lang="ts" setup>
import AIconTelegram from '~/components/atoms/icons/Telegram.vue'
import AIconVk from '~/components/atoms/icons/Vk.vue'
import AIconYandexDzen from '~/components/atoms/icons/YandexDzen.vue'
</script>

<template>
  <div class="contacts">
    <h2 class="head2 color-main-black mb-32 mb-md-48">
      Остаёмся на связи
    </h2>
    <p class="p-lg mb-32 mb-md-40">
      Есть вопросы? Задайте их на <a
        target="_blank"
        href="#"
        class="primary-link"
      >сайте</a>, в <a
        target="_blank"
        href="https://wa.me/79167512255"
        class="primary-link"
      >WhatsApp</a> или в <a
        target="_blank"
        href="https://t.me/memoryprint_admin"
        class="primary-link"
      >Telegram</a>.<br>
      Мы будем рады вам ответить!
    </p>
    <div class="contacts__list">
      <a
        target="_blank"
        href="https://t.me/memoryprint_channel"
        class="contacts__list-item"
      >
        Telegram
        <span class="social-icon"><AIconTelegram class="tm" /></span>
      </a>
      <a
        target="_blank"
        href="https://vk.com/memoryprint_group"
        class="contacts__list-item"
      >
        ВКонтакте
        <span class="social-icon"><AIconVk /></span>
      </a>
      <a
        target="_blank"
        href="https://dzen.ru/memoryprint"
        class="contacts__list-item"
      >
        Yandex Дзен
        <span class="social-icon"><AIconYandexDzen /></span>
      </a>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.contacts {
  text-align: center;

  &__list {
    display: grid;
    grid-template-columns: 1fr;
    gap: rem(8px);

    @include breakpoints(sm, min) {
      grid-template-columns: repeat(2, 1fr);
    }

    @include breakpoints(md, min) {
      gap: rem(16px);
    }
    
    @include breakpoints(lg, min) {
      grid-template-columns: repeat(3, 1fr);
    }

    @include breakpoints(xl, min) {
      gap: rem(20px);
    }

    &-item {
      @extend .head3;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: rem(24px);
      background: $color-background-1;
      border-radius: rem(20px);
      padding: rem(48px) rem(20px);

      &:nth-child(3) {
        @include breakpoints(sm, min) {
          grid-column: span 2;
        }

        @include breakpoints(lg, min) {
          grid-column: auto;
        }
      }

      .social-icon {
        background: $color-main-primary;
        border-radius: 50%;
        width: rem(40px);
        height: rem(40px);
        display: flex;
        align-items: center;
        justify-content: center;
        color: $color-main-white;

        .tm {
          margin-left: -2px;
        }
      }
    }
  }
}
</style>

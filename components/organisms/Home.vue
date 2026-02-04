<script lang="ts" setup>
import ABaseButton from '~/components/atoms/buttons/BaseButton.vue'

onMounted(() => {
  let rewiewsWidgetScript = document.createElement('script')
  rewiewsWidgetScript.setAttribute('src', 'https://res.smartwidgets.ru/app.js')
  document.head.appendChild(rewiewsWidgetScript)
})

const handleButtonClick = () => {
  useRouter().push('/photobook')
}

</script>
<template>
  <div>
    <div class="banner">
      <div class="container">
        <div class="banner__inner">
          <h1 class="banner__title">
            Создайте вашу историю из самых ярких <span class="color-main-primary">моментов</span>
          </h1>
          <ABaseButton @click="handleButtonClick">
            Выбрать
          </ABaseButton>
        </div>
      </div>
    </div>
    <div class="container">
      <div class="reviews">
        <h2 class="reviews__title">
          Что говорят наши клиенты
        </h2>

        <div
          class="sw-app"
          data-app="78ba47fb7bd645302b065aac78a01205"
        />
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.banner {
  background-image: url(../../images/banner.webp);
  background-repeat: no-repeat;
  background-size: cover;
  background-position: center;
  padding: rem(105px) 0;
  display: flex;
  align-items: center;
  border-radius: rem(20px);

  @include breakpoints(xl, max) {
    padding: rem(83px) 0;
    margin-left: rem(20px);
    margin-right: rem(20px);
    background-position: 40% 100%;
  }

  @include breakpoints(lg, max) {
    padding: rem(83px) 0;
    background-image: url(../../images/banner-mobile.webp);
    background-position: 30% 100%;
  }

  @include breakpoints(md, max) {
    padding: rem(48px) 0;
    margin-top: rem(32px);
    background-position: 20% 100%;
  }

  @include breakpoints(sm, max) {
    margin-top: rem(24px);
    padding: rem(24px) 0;
  }

  &__inner {
    max-width: rem(500px);

    @include breakpoints(xl, max) {
      margin-left: rem(20px);
    }

    @include breakpoints(md, max) {
      margin-left: rem(8px);
      max-width: rem(225px);
    }

    @include breakpoints(sm, max) {
      margin-left: rem(4px);
    }
  }

  &__title {
    font-size: rem(45px);
    font-weight: 500;
    line-height: 1.2;
    color: $color-main-black;
    margin-bottom: rem(40px);

    @include breakpoints(md, max) {
      font-size: rem(24px);
      margin-bottom: rem(24px);
    }
  }
}

.reviews {
  padding: rem(80px) 0 rem(100px);

  @include breakpoints(lg, max) {
    padding: rem(80px) 0;
  }

  @include breakpoints(md, max) {
    padding: rem(48px) 0;
  }

  &__title {
    @extend .head2, .text-center, .color-main-black;
    margin-bottom: rem(80px);

    @include breakpoints(lg, max) {
      margin-bottom: rem(48px);
    }

    @include breakpoints(md, max) {
      margin-bottom: rem(32px);
    }

    @include breakpoints(sm, max) {
      margin-left: auto;
      margin-right: auto;
      max-width: rem(280px);
    }
  }
}
</style>

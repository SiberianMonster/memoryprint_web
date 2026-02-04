<script lang="ts" setup>
import MBreadcrumbs from '~/components/molecules/Breadcrumbs.vue'
</script>

<template>
  <div class="quality-control">
    <div class="container">
      <div class="breadcrumbs-container">
        <MBreadcrumbs 
          :items="[
            { link: 'customer-support', text: 'Клиентская поддержка' },
            { link: null, text: 'Контроль качества' }
          ]"
        />
      </div>
      <h1 class="quality-control__title">
        Контроль качества
      </h1>
      <div class="quality-control__desc">
        <p>
          Высокое качество печати является один из ключевых принципов МемориПринт. Наш сервис создан для того, чтобы 
          приносить положительные эмоции пользователям от момента создания черновика фотокниги и на долгие годы. И мы 
          знаем, как много значит хорошее качество передачи рассказанной с душой истории.
        </p>
        <p>
          Перед отправкой мы проверяем вручную каждую отпечатанную книгу, и убеждаемся, что на страницах нет дефектов 
          печати.
        </p>
        <p>
          Для правильной передачи яркости и насыщенности к страницам применяются минимальные корректировки.
        </p>
        <p>
          В случае, если вы остались недовольны качеством фотокниги, пожалуйста, напишите на 
          <a
            href="mailto:support@memoryprint.ru"
            class="primary-link"
          >support@memoryprint.ru</a>
        </p>
      </div>
      <div class="quality-control__warning">
        <h3 class="head3 mb-12 color-main-primary">
          Важно!
        </h3>
        <p>
          Мы не проверяем, не вносим изменения и не редактируем вашу фотокнигу.<br> Тщательно проверяйте черновик 
          фотокниги, чтобы точно знать, как она будет выглядеть при печати.
        </p>
      </div>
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

.quality-control {
  padding-bottom: rem(48px);

  @include breakpoints(md, min) {
    padding-bottom: rem(80px);
  }

  @include breakpoints(lg, min) {
    padding-bottom: rem(100px);
  }

  @include breakpoints(xl, min) {
    padding-bottom: rem(120px);
  }

  &__title {
    @extend .head2;
    color: $color-main-black;
    text-align: center;
    margin-bottom: rem(32px);

    @include breakpoints(md, min) {
      margin-bottom: rem(48px);
    }
  }

  &__desc {
    p:not(:last-child) {
      margin-bottom: rem(16px);
    }
  }

  &__warning {
    background: $color-background-2;
    text-align: center;
    padding: rem(20px);
    border-radius: rem(20px);
    margin-top: rem(32px);

    @include breakpoints(md, min) {
      padding: rem(40px);
      margin-top: rem(40px);
    }

    @include breakpoints(lg, min) {
      margin-top: rem(60px);
    }
  }
}
</style>

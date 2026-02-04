<script lang="ts" setup>
import MBreadcrumbs from '~/components/molecules/Breadcrumbs.vue'
</script>

<template>
  <div class="payment-delivery">
    <div class="container">
      <div class="breadcrumbs-container">
        <MBreadcrumbs
          :items="[
            { link: 'customer-support', text: 'Клиентская поддержка' },
            { link: null, text: 'Оплата и доставка' }
          ]"
        />
      </div>
      <h1 class="payment-delivery__title">
        Оплата
      </h1>
      <div class="payment-delivery__desc">
        <p>
          Прием платежей на нашем сайте организован банком Уралсиб, который позволяет осуществить платежи по банковским 
          картам платежных систем VISA, МasterCard и Maestro, МИР российских банков.
        </p>
        <p>
          По окончании оформления заказа вам будет доступна форма оплаты.<br>
          Использовать для оплаты разрешается только вашу личную банковскую карту. Все действия с персональными данными 
          осуществляются при помощи защищенного канала на сервере платежной системы.
        </p>
        <p>
          В случае, если осуществить платеж не удается, свяжитесь, пожалуйста, с представителем вашего банка для 
          выяснения причины отказа в платеже.
        </p>
        <p>
          Для платежа используйте только вашу карту. Платежи выполненные при помощи банковской карты, не принадлежащей 
          вам приняты не будут.
        </p>
      </div>
      <h2 class="payment-delivery__title mt-48 mt-md-80 mt-lg-100 mt-xl-120">
        Доставка
      </h2>
      <div class="payment-delivery__desc">
        <p>
          Срок печати фотокниги составляет в среднем 3-5 рабочих дней. После этого готовая фотокнига передается в 
          транспортную компанию.
        </p>
        <p>
          Доступный способ доставки - СДЭК по России. Вы можете выбрать доставку до пункта выдачи заказов или же 
          доставку курьером, в зависимости от вашего региона.
        </p>
        <p>
          Сроки доставки зависят от удаленности Вашего региона.
        </p>
        <p>
          Вы можете увидеть ориентировочный срок получения фотокниги с учетом печати и доставки в разделе «Корзина» при 
          указании адреса доставки.
        </p>
        <p>
          Когда фотокнига передается в Службу доставки, статус заказа на странице Мои Заказы будет изменен на «Передан 
          в Службу доставки». Вам будет доступен номер отслеживания СДЭК.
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

.payment-delivery {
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
}
</style>

<script lang="ts" setup>
import ABaseButton from '~/components/atoms/buttons/BaseButton.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import MBookDetails from '~/components/molecules/BookDetails.vue'
import { openModal } from 'jenesius-vue-modal'
import RModalOrderingInformation from '~/components/organs/modals/OrderingInformation.vue'
import { OrderStatus, OrderStatusLabels } from '~/static/enums/order'
import { Order } from '~/static/types/order'
import { BookTemplateCategoryLabels } from '~/static/enums/book'
import { useMyOrderStore } from '~/store/myOrders'

interface Props {
  order: Order
}

const props = defineProps<Props>()
const emit = defineEmits<{
    (e: 'click-cancel', value: number): void
}>()
const store = useMyOrderStore()
const openOrderingInformationModal = async () => {
  const orderInfo = await store.loadOrder(props.order.order_id) 
  await openModal(RModalOrderingInformation, { orderInfo: orderInfo, orderNumber: props.order.order_id })
}
const formatedDate = computed((): string => {
  if (props.order.created_at !== null) {
    const time = props.order.created_at * 1000
    const formattedDate = formatDate(time, { day:'numeric', month:'long', year:'numeric' }) 
    return formattedDate
  }
  return ''
})
const openDeliveryServicePage = () => {
  window.open('https://www.cdek.ru/ru/tracking', '_blank')
}
const timeToAbortOrder = computed(() => {
  if (props.order.status === OrderStatus.Paid && props.order.created_at !== null) {
    const orderTime = props.order.created_at * 1000
    const now = new Date().getTime()
    if ((now - orderTime) / (1000 * 60) <= 30) { 
      const finalTime = (props.order.created_at + (30 * 60)) * 1000
      return formatDate(finalTime, { timeStyle:'short' })
    }
    return null
  }
  return null
})
const handleCancelOrderButtonClick = () => {
  emit('click-cancel', props.order.order_id)
}
</script>

<template>
  <div class="order-item">
    <div class="order-item__header">
      <div class="head3 order-item__title">
        <template v-if="OrderStatus.AwaitingPayment !== order.status">
          Заказ от {{ formatedDate }}
        </template>
        <template v-else>
          Неоплаченные проекты
        </template>
      </div>
      <di
        v-if="OrderStatus.AwaitingPayment !== order.status"
        class="order-item__number"
      >
        Номер заказа {{ order.order_id }}
      </di>
    </div>
  </div>
  <div class="order-item__body">
    <div class="order-item__status">
      <div>
        <div class="p-xl color-main-black mb-16">
          Статус заказа
        </div>
        <div class="p-lg">
          {{ OrderStatusLabels[order.status] }}
        </div>
        <div
          v-if="order.status === OrderStatus.Paid && timeToAbortOrder !== null"
          class="p-md mt-8"
        >
          Вы можете отменить этот заказ до {{ timeToAbortOrder }} МСК
        </div>
        <div
          v-else-if="order.status === OrderStatus.InPrint"
          class="p-md mt-8"
        >
          Срок печати фотокниг составляет 3-5 дней
        </div>
        <div
          v-else-if="order.status === OrderStatus.InDelivery"
          class="p-md mt-8"
        >
          Номер отслеживания: <span class="color-main-primary">{{ order.tracking_number }}</span>
        </div>
      </div>
      <div
        v-if="order.status === OrderStatus.AwaitingPayment"
        class="status-btn mt-20"
      >
        <ABaseButton
          :button-style="ButtonStyle.Primary"
          @click="useRouter().push('/cart')"
        >
          Оплатить заказ
        </ABaseButton>
      </div>
      <div
        v-else-if="order.status === OrderStatus.Paid"
        class="status-btn"
      >
        <ABaseButton
          :button-style="ButtonStyle.OutlinePrimary"
          @click="openOrderingInformationModal"
        >
          Проверить данные
        </ABaseButton>
        <div
          class="mt-8"
          v-if="timeToAbortOrder !== null"
        >
          <NuxtLink
            to="#"
            @click="handleCancelOrderButtonClick"
          >
            Отменить заказ
          </NuxtLink>
        </div>
      </div>
      <div
        v-else-if="order.status === OrderStatus.InDelivery"
        class="status-btn"
      >
        <ABaseButton
          :button-style="ButtonStyle.OutlinePrimary"
          @click="openDeliveryServicePage"
        >
          Отследить заказ
        </ABaseButton>
      </div>
    </div>
    <div class="mt-32 mt-md-48">
      <MBookDetails
        v-for="project in order.projects"
        :key="project.project_id"
        :project="project"
        class="order-item__book"
      />
    </div>
  </div>
  <div class="order-item__footer">
    <div
      class="order-item__more-details"
    >
      <div class="details-row">
        <div class="details-row__title">
          Доставка
        </div>
        <div>{{ order.delivery_price }}&nbsp;₽</div>
      </div>
      <div
        class="details-row"
        v-if="order.promocode_discount !== null"
      >
        <div>
          <div class="details-row__title">
            СКИДКА <span class="color-main-primary">{{ order.promocode_discount_percent * 100 }}%</span>
          </div>
          <div class="p-md mt-4">
            на категорию «{{ BookTemplateCategoryLabels[order.promocode_category] }}»
          </div>
        </div>
        <div class="color-main-primary">
          {{ order.promocode_discount }}&nbsp;₽
        </div>
      </div>
      <div
        class="details-row"
        v-if="order.certificate_deposit !== null"
      >
        <div class="details-row__title">
          ПОДАРОЧНЫЙ СЕРТИФИКАТ
        </div>
        <div class="color-main-primary">
          -{{ order.certificate_deposit }}&nbsp;₽-
        </div>
      </div>
    </div>
    <div class="order-item__total">
      <div class="p-md color-main-black text-uppercase">
        Итого:
      </div>
      <div class="head3">
        {{ order.final_price }}&nbsp;₽
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.order-item {
  background: $color-background-1;
  border-radius: rem(20px);
  
  &__header {
    padding: rem(32px) rem(32px) rem(16px);
    border-bottom: 1px solid $color-border;

    @include breakpoints(md, min) {
      padding: rem(32px) rem(32px) rem(24px);
    }
  }

  &__title {
    color: $color-main-black;
  }

  &__number {
    color: $color-text-primary;
    margin-top: rem(16px);
  }

  &__body {
    padding: rem(16px) rem(32px);

    @include breakpoints(md, min) {
      padding: rem(24px) rem(32px);
    }
  }

  &__footer {
    border-top: 1px solid $color-border;
    padding: rem(16px) rem(32px) rem(32px);

    @include breakpoints(md, min) {
      padding: rem(24px) rem(32px) rem(32px);
    }
  }

  &__book {
    &:not(:last-child) {
      margin-bottom: rem(16px);

      @include breakpoints(sm, min) {
        margin-bottom: rem(24px);
      }

      @include breakpoints(md, min) {
        margin-bottom: rem(48px);
      }
    }
  }

  &__more-details {
    .details-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: rem(16px);
      color: $color-main-black;
      margin-bottom: rem(20px);

      &__title {
        text-transform: uppercase;
      }
    }
  }
  
  &__total {
    display: flex;
    align-items: center;
    justify-content: space-between;
    color: $color-main-black;
  }
}

.order-item__status {
  @include breakpoints(md, min) {
    display: flex;
    justify-content: space-between;
  }

  .status-btn {
    text-align: center;

    @include breakpoints(md, max) {
      display: flex;
      flex-direction: column;
      margin-top: rem(20px);
    }
  }
}
</style>

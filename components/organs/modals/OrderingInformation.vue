<script lang="ts" setup>
import { ModalSize } from '~/static/enums/components/modal'
import RModal from '~/components/organs/Modal.vue'
import { OrderItem } from '~/static/types/order'

interface Props {
  orderInfo: OrderItem
  orderNumber: number
}

defineProps<Props>()

</script>

<template>
  <RModal :modal-size="ModalSize.Large">
    <template #header>
      <div class="head3 mb-32">
        Информация по заказу
      </div>
    </template>
    <template #body>
      <div class="info">
        <div class="info-group">
          <div class="info-group__title">
            Номер заказа:
          </div>
          <div class="info-group__text">
            {{ orderInfo.transaction_id }}
          </div>
        </div>
        <div class="info-group">
          <div class="info-group__title">
            ID клиента:
          </div>
          <div class="info-group__text">
            {{ orderInfo.user_id }}
          </div>
        </div>
        <div class="info-group">
          <div class="info-group__title">
            Контактные данные:
          </div>
          <div class="info-group__text">
            <div>
              {{ orderInfo.contact_data.first_name }} {{ orderInfo.contact_data.last_name }}
            </div>
            <div class="mt-8">
              {{ orderInfo.contact_data.phone }}
            </div>
            <div class="mt-8">
              {{ orderInfo.contact_data.email }}
            </div>
          </div>
        </div>
        <div class="info-group">
          <div class="info-group__title">
            Адрес доставки:       
          </div>
          <div class="info-group__text">
            {{ orderInfo.delivery_data.address }}
          </div>
        </div>
        <div class="info-group">
          <div class="info-group__title">
            Способ доставки:      
          </div>
          <div class="info-group__text">
            {{ orderInfo.delivery_data.method }}
          </div>
        </div>
        <div class="info-group">
          <div class="info-group__title">
            Промокод:
          </div>
          <div class="info-group__text">
            {{ orderInfo.promocode }}
          </div>
        </div>
        <div class="info-group">
          <div class="info-group__title">
            Подарочный сертификат:
          </div>
          <div class="info-group__text">
            {{ orderInfo.giftcertificate_deposit }}
          </div>
        </div>
        <div class="info-group">
          <div class="info-group__title">
            Номер транзакции:
          </div>
          <div class="info-group__text">
            {{ orderInfo.transaction_id }}
          </div>
        </div>
        <div class="info-group">
          <div class="info-group__title">
            Предпросмотр:
          </div>
          <div class="info-group__text">
            <ul>
              <li
                v-for="project in orderInfo.projects"
                :key="project.project_id"
              >
                <NuxtLink
                  :to="'/preview/' + project.project_id"
                  class="primary-link"
                >
                  {{ project.name }}
                </NuxtLink>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </template>
  </RModal>
</template>

<style lang="scss" scoped>
.info {
  display: grid;
  grid-template-columns: 1fr;
  gap: rem(24px);

  @include breakpoints(sm, min) {
    grid-template-columns: repeat(2, 1fr);
  }

  &-group {
    &__title {
      @extend .p-xl;
      color: $color-main-black;
      margin-bottom: rem(8px);
    }

    &__text {
      li:not(:last-child) {
        margin-bottom: rem(8px);
      }
    }
  }
}
</style>

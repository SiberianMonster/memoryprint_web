<script lang="ts" setup>
import ABaseButton from '~/components/atoms/buttons/BaseButton.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import RModalSubscription from '~/components/organs/modals/Subscription.vue'
import { closeModal, openModal } from 'jenesius-vue-modal'
import { useSubscriptionStore } from '~/store/subscription'
interface Props {
  code: string
}
const props = defineProps<Props>()
const store = useSubscriptionStore()
const handleSubscribeButtonClick = async () => {
  store.subscribe(props.code).then(async () => {
    await openModal(RModalSubscription)
    setTimeout(() => {
      useRouter().push('/')
      closeModal()
    }, 7000)
  })
}
const handleRedirectButtonClick = () => {
  useRouter().push('/')
}
</script>

<template>
  <div class="unsubscription">
    <div class="container">
      <h1 class="head2 color-main-black mb-32 mb-md-40">
        Вы отписались от рассылки
      </h1>
      <p class="mb-24">
        Мы больше не будем присылать вам новости и уведомления о промоакциях
      </p>
      <p>Отписались по ошибке?</p>
      <div class="btns-container">
        <ABaseButton
          class="btns-container__half"
          @click="handleSubscribeButtonClick"
        >
          Возобновить подписку
        </ABaseButton>
        <ABaseButton
          class="btns-container__half"
          :button-style="ButtonStyle.OutlinePrimary"
          @click="handleRedirectButtonClick"
        >
          На главную
        </ABaseButton>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.unsubscription {
  padding: rem(80px) 0 rem(100px);
  text-align: center;

  @include breakpoints (xl, max) {
    padding: rem(48px) 0 rem(100px);
  }

  @include breakpoints (lg, max) {
    padding: rem(48px) 0 rem(80px);
  }

  @include breakpoints (md, max) {
    padding: rem(40px) 0 rem(48px);
  }

  .btns-container {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: rem(8px);
    margin-top: rem(32px);

    @include breakpoints (md, min) {
      margin-top: rem(48px);
      flex-direction: row;
    }

    &__half {
      width: 100%;

      @include breakpoints (md, min) {
        width: rem(255px);
      }
    }
  }
}
</style>

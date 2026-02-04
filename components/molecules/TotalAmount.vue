<script lang="ts" setup>
import ABaseButton from '~/components/atoms/buttons/BaseButton.vue'
import { BookTemplateCategory, BookTemplateCategoryLabels } from '~/static/enums/book'
import { CartAmountBinding } from '~/static/enums/components/cart-amount-bindings'

interface Props {
  promocodeSale: number
  certificateSale: number
  promocodeDiscount: number | null
  promocodeCategory: BookTemplateCategory | null
  deliveryCost: number
  finalCost: number
}

defineProps<Props>()
defineEmits<{
  (e: 'pay'): void
}>()

const amountBinding = ref(CartAmountBinding.FixTop)
const wrapperRef: Ref = ref(null)
const amountRef: Ref = ref(null)
const amountWidth = ref('')

onMounted(() => {
  resetAmountWidth()
  setAmountBlockPosition()
  window.addEventListener('scroll', setAmountBlockPosition)
  window.addEventListener('resize', resetAmountWidth)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', setAmountBlockPosition)
  window.removeEventListener('resize', resetAmountWidth)
})

const resetAmountWidth = () => {
  const wrapperParentWidth = (<HTMLElement>wrapperRef.value).parentElement?.getBoundingClientRect().width ?? 0
  if (window.innerWidth > 1199) {
    amountWidth.value = ((wrapperParentWidth - 20) / 12 * 4) + 'px'
  } else if (window.innerWidth > 767) {
    amountWidth.value = Math.max(335, (wrapperParentWidth - 20) / 3) + 'px'
  } else {
    amountWidth.value = ''
  }
}

let lastScrollY = 0
const setAmountBlockPosition = () => {
  // 100 и 48 - точки фиксации блока при прокрутке от низа и верха соответственно
  const wrapper = (<HTMLElement>wrapperRef.value)
  const amountBlock = (<HTMLElement>amountRef.value)
  if (amountBlock !== null && wrapper !== null && window.innerWidth > 767) {
    const landmarkParams = wrapper.getBoundingClientRect()
    const rightSubmitParams = amountBlock.getBoundingClientRect()
    // если блок полностью помещается на страницу, то проверяется только пора ли
    // его крепить к верху или оставить зафиксированным вверху родителя
    // 318 - это высота футера
    if ((rightSubmitParams.height + 48 + 100) < window.innerHeight) {
      if (landmarkParams.top < 48) {
        if (landmarkParams.bottom <= rightSubmitParams.bottom && rightSubmitParams.top <= 48) {
          amountBinding.value = CartAmountBinding.FixBottom
        } else {
          amountBinding.value = CartAmountBinding.Top
        }
      } else {
        amountBinding.value = CartAmountBinding.FixTop
      }
      return
    }
    // если прокручивается вниз
    if (window.scrollY > lastScrollY) {
      // если низ блока еще не достиг 100px от низа окна
      if ((window.innerHeight - rightSubmitParams.bottom) < 100) {
        console.log(1)
        // если блок дальше 48px от верха окна - зафиксировать на месте
        if (landmarkParams.top < 48) {
          amountBinding.value = CartAmountBinding.Fix
        // если блок на 48px от верха окна - зафиксировать вверху родителя
        } else {
          amountBinding.value = CartAmountBinding.FixTop
        }
      // если низ блока достиг 100px от низа окна
      } else {
        console.log(2)
        // если низ блока наравне с низом родительского блока - зафиксировать внизу родителя
        if (rightSubmitParams.bottom >= landmarkParams.bottom) {
          amountBinding.value = CartAmountBinding.FixBottom
        // если блок выше низа родителя - блок должен ездить по экрану крепясь нижней границей
        } else {
          amountBinding.value = CartAmountBinding.Bottom
        }
      }
    // если прокручивается вверх
    } else {
      // если верх блока еще не достиг 48px от верха окна
      if (rightSubmitParams.top < 48) {
        // если низ блока наравне с низом родительского блока - зафиксировать внизу родителя
        if (rightSubmitParams.bottom >= landmarkParams.bottom) {
          amountBinding.value = CartAmountBinding.FixBottom
        // если блок выше низа родителя - зафиксировать на месте
        } else {
          amountBinding.value = CartAmountBinding.Fix
        }
      } else {
        // если блок ниже верха родителя - блок должен ездить по экрану крепясь верхней границей
        if (landmarkParams.top < rightSubmitParams.top) {
          amountBinding.value = CartAmountBinding.Top
        // если верх блока наравне с верхом родительского блока - зафиксировать вверху родителя
        } else {
          amountBinding.value = CartAmountBinding.FixTop
        }
      }
    }
  } else {
    // положение при открытии страницы - прикреплен к верху родителя
    amountBinding.value = CartAmountBinding.FixTop
  }
  lastScrollY = window.scrollY
}

const amountClass = computed(() => {
  if (amountBinding.value === 'fix') {
    return 'fix'
  }
  if (amountBinding.value === 'top') {
    return 'sticky-top'
  }
  if (amountBinding.value === 'bottom') {
    return 'sticky-bottom'
  }
  if (amountBinding.value === 'fix-bottom') {
    return 'fix-bottom'
  }
  return ''
})

const amountTop = computed(() => {
  if (amountBinding.value === 'fix') {
    return ((<HTMLElement>amountRef.value).getBoundingClientRect().top -
      (<HTMLElement>wrapperRef.value).getBoundingClientRect().top) + 'px'
  }
  return ''
})

</script>

<template>
  <div
    ref="wrapperRef"
    class="total-amount-wrap"
  >
    <div
      ref="amountRef"
      class="total-amount"
      :class="amountClass"
      :style="{ top: amountTop, width: amountWidth }"
    >
      <div
        v-if="promocodeSale > 0"
        class="total-amount-row"
      >
        <div>
          <div class="total-amount-row__title">
            СКИДКА <span class="color-main-primary">{{ promocodeDiscount }}%</span>
          </div>
          <div
            v-if="promocodeCategory !== null"
            class="p-md mt-4"
          >
            на категорию «{{ BookTemplateCategoryLabels[promocodeCategory] }}»
          </div>
        </div>
        <div class="color-main-primary">
          -{{ promocodeSale }}&nbsp;₽
        </div>
      </div>
      <div
        v-if="certificateSale > 0"
        class="total-amount-row"
      >
        <div class="total-amount-row__title">
          ПОДАРОЧНЫЙ СЕРТИФИКАТ
        </div>
        <div class="color-main-primary">
          -{{ certificateSale }}&nbsp;₽
        </div>
      </div>
      <div
        v-if="deliveryCost > 0"
        class="total-amount-row"
      >
        <div class="total-amount-row__title">
          ДОСТАВКА
        </div>
        <div>{{ deliveryCost }}&nbsp;₽</div>
      </div>
      <div class="total-amount-summary">
        <div class="total-amount-summary__title">
          ИТОГО:
        </div>
        <div class="head3 color-main-black">
          {{ finalCost }}&nbsp;₽
        </div>
      </div>
      <ABaseButton
        class="w-100 mt-16"
        @click="$emit('pay')"
      >
        Оплатить
      </ABaseButton>
      <p class="mt-12 p-md">
        Нажимая кнопку оплатить я принимаю условия
        <NuxtLink
          to="/agreement"
          class="primary-link"
        >
          Согласия на обработку персональных данных
        </NuxtLink>
        и
        <NuxtLink
          to="/contract-offer"
          class="primary-link"
        >
          Договор-Оферту
        </NuxtLink>
      </p>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.total-amount-wrap {
  height: 100%;
  position: relative;
}

.total-amount {
  background: $color-background-1;
  border-radius: rem(20px);
  padding: rem(40px);

  @include breakpoints(md, min) {
    &.sticky-top {
      position: fixed;
      top: 48px;
      width: 255px;
    }

    &.sticky-bottom {
      position: fixed;
      bottom: 100px;
      // width: 255px;
    }

    &.fix-bottom {
      position: absolute;
      bottom: 0;
    }

    &.fix {
      position: absolute;
    }
  }
}

.total-amount-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: rem(16px);
  margin-bottom: rem(24px);

  &__title {
    @extend .p-lg;
    color: $color-main-black;
  }
}

.total-amount-summary {
  border-top: 1px solid $color-border;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: rem(24px);

  &__title {
    @extend .p-md;
    color: $color-text-primary;
  }
}
</style>

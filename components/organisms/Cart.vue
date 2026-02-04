<script lang="ts" setup>
import MBreadcrumbs from '~/components/molecules/Breadcrumbs.vue'
import ABaseButton from '~/components/atoms/buttons/BaseButton.vue'
import MCartItem from '~/components/molecules/CartItem.vue'
import MPackageBoxItem from '~/components/molecules/PackageBoxItem.vue'
import MTotalAmount from '~/components/molecules/TotalAmount.vue'
import AInput from '~/components/atoms/forms/Input.vue'
import RChangeCover from '~/components/organs/modals/ChangeCover.vue'
import RChangeSurface from '~/components/organs/modals/ChangeSurface.vue'
import { useCartStore } from '~/store/cart'
import { BookCoverType, BookSurfaceType, BookVariantType } from '~/static/enums/book'
import { WidjetDeliveryData } from '~/static/types/cart'
import { openModal, closeModal } from 'jenesius-vue-modal'
import { DeliveryType } from '~/static/enums/delivery'
import { PopupState } from '~/static/enums/components/popup'
import AIconBox from '~/components/atoms/icons/Box.vue'
import { useAuth } from '~/store/account/auth'

const userStore = useAuth()
const { user } = storeToRefs(userStore)

const store = useCartStore()
const {
  projects,
  userData,
  userErrors,
  certificateDepositError,
  certificateDeposit,
  certificateSale,
  delivery,
  deliveryError,
  finalCost,
  promocodeSale,
  promocodeCategory,
  promocodeDiscount,
  promocodeError,
} = storeToRefs(store)

onServerPrefetch(async () => {
  return await store.loadCart().then(() => {
    userData.value.projects = projects.value.map((project) => {
      return project.project_id
    })
  })
})

onMounted(async () => {
  await store.loadCart().then(() => {
    userData.value.projects = projects.value.map((project) => {
      return project.project_id
    })
  })
  if (projects.value.length > 0 && 'CDEKWidget' in window) {
    const config = useRuntimeConfig().public
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    new (<any>window.CDEKWidget)({
      from: 'Москва',
      root: cdekWidgetId,
      apiKey: config.ymApiKey,
      servicePath: config.cdekServiceUrl,
      defaultLocation: 'Москва',
      onChoose: (type: 'office' | 'door', _unknown: null, data: WidjetDeliveryData) => {
        userData.value.delivery_data.address = data.city + ', ' + data.name
        userData.value.delivery_data.postal_code = data.postal_code
        if ('type' in data) {
          userData.value.delivery_data.method = data.type
          userData.value.delivery_data.code = data.code
        } else if (type === 'door') {
          userData.value.delivery_data.method = DeliveryType.Door
        }
        store.calculateDelivery().then((result) => {
          if (result.projectsCountError) {
            $event('popup:show', {
              state: PopupState.Error,
              message: 'Необходимо выбрать хотя бы один проект',
            })
          }
        })
      },
    })
  }
  if (user.value) {
    userData.value.contact_data.first_name = user.value.name
    userData.value.contact_data.email = user.value.email
  }
})

const cdekWidgetId = 'widget-map'
const certificate = ref('')
const promocode = ref('')
const packageBoxRemoved = ref(false)

const promocodeDiscountPercent = computed(() => {
  if (typeof promocodeDiscount.value === 'number') {
    return promocodeDiscount.value * 100
  }
  return 0
})

const deliveryFrom = computed(() => {
  if (delivery.value.expectedDeliveryFrom !== null) {
    const parts = delivery.value.expectedDeliveryFrom.split('-')
    return parts.join('/')
  }
  return null
})

const deliveryTo = computed(() => {
  if (delivery.value.expectedDeliveryTo !== null) {
    const parts = delivery.value.expectedDeliveryTo.split('-')
    return parts.join('/')
  }
  return null
})

const selectProject = (id: number) => {
  if (!userData.value.projects.includes(id)) {
    userData.value.projects.push(id)
  }
}

const unselectProject = (id: number) => {
  const idIndex = userData.value.projects.indexOf(id)
  if (idIndex >= 0) {
    userData.value.projects.splice(idIndex, 1)
  }
}

const changeCover = async (id: number) => {
  const project = projects.value.find((item) => {
    return item.project_id === id
  })
  if (!project || project.cover_bool) {
    return
  }

  const modal = await openModal(RChangeCover, {
    cover: project.cover,
    leatherId: project.leather_id,
    bookPreview: project.front_page.creating_image_link,
    currentPrice: project.base_price,
    updatedPrice: project.updated_cover_price,
  })
  modal.on('change', (
    payload: { type: BookCoverType.Hard } | { type: BookCoverType.Leatherette, leatherId: number },
  ) => {
    store.changeCover(id, payload.type, 'leatherId' in payload ? payload.leatherId : undefined).then(() => {
      closeModal()
    })
  })
  modal.on('cancel', () => {
    closeModal()
  })
}

const changeSurface = async (id: number) => {
  const project = projects.value.find((item) => {
    return item.project_id === id
  })
  if (!project || project.variant !== BookVariantType.Premium) {
    return
  }

  const modal = await openModal(RChangeSurface, {
    surface: project.surface,
    currentPrice: project.base_price,
    updatedPrice: project.updated_pages_price,
  })
  modal.on('change', (surface: BookSurfaceType) => {
    store.changeSurface(id, surface).then(() => {
      closeModal()
    })
  })
  modal.on('cancel', () => {
    closeModal()
  })
}

const { $event } = useNuxtApp()

const deliveryElement = ref<HTMLElement | null>(null)
const order = () => {
  store.order().then((payload) => {
    if (payload.deliveryError) {
      (<HTMLElement>deliveryElement.value).scrollIntoView({ behavior: 'smooth' })
    } else if (payload.projectsCountError) {
      $event('popup:show', {
        state: PopupState.Error,
        message: 'Необходимо выбрать хотя бы один проект',
      })
    } else if (payload.unknownError) {
      $event('popup:show', {
        state: PopupState.Error,
        message: 'Произошла неизвестная ошибка, обратитесь в службу поддержки',
      })
    } else if (payload.paymentLink) {
      window.location.href = payload.paymentLink
    }
  })
}

</script>

<template>
  <div class="cart">
    <div class="container">
      <div class="breadcrumbs-container">
        <MBreadcrumbs :items="[ { link: null, text: 'Корзина' } ]" />
      </div>
      <h1 class="head2 color-main-black">
        Корзина
      </h1>
      <div
        v-if="projects.length === 0"
        class="mt-32 mt-md-40"
      >
        <p>Ваша корзина пока пуста. Создайте фотокнигу,чтобы добавить её в корзину.</p>
        <ABaseButton
          class="mt-40"
          @click="useRouter().push('/photobook')"
        >
          Создать фотокнигу
        </ABaseButton>
      </div>
      <template v-else>
        <div class="cart-items mt-32 mt-md-48">
          <MCartItem
            v-for="project in projects"
            :key="project.project_id"
            :id="project.project_id"
            :name="project.name"
            :image-link="project.front_page.creating_image_link"
            :cover="project.cover"
            :variant="project.variant"
            :size="project.size"
            :surface="project.surface"
            :price="project.base_price"
            :can-change-cover="!project.cover_bool"
            :can-change-surface="project.variant === BookVariantType.Premium"
            :is-selected="userData.projects.includes(project.project_id)"
            @select="selectProject(project.project_id)"
            @unselect="unselectProject(project.project_id)"
            @remove="store.removeProject(project.project_id)"
            @change-cover="changeCover(project.project_id)"
            @change-surface="changeSurface(project.project_id)"
          />
          <MPackageBoxItem
            v-if="!packageBoxRemoved"
            :count-packages="userData.projects.length"
            :is-selected="userData.package_box"
            @select="userData.package_box = true"
            @unselect="userData.package_box = false"
            @remove="packageBoxRemoved = true"
          />
        </div>
        <div class="cart-placing-order">
          <div class="cart-forms">
            <div class="cart-forms-group">
              <div class="cart-forms-group__title">
                Применить промокод
              </div>
              <div class="cart-forms-group__row">
                <div class="cart-forms-group__input">
                  <AInput
                    :value="promocode"
                    :text-error="promocodeError"
                    @change="promocode = $event"
                  />
                  <div
                    v-if="promocodeDiscount !== null"
                    class="p-sm mt-8"
                  >
                    Промокод на скидку {{ promocodeDiscountPercent }}% применен
                  </div>
                </div>
                <ABaseButton @click="store.applyPromocode(promocode)">
                  Применить
                </ABaseButton>
              </div>
            </div>
            <div class="cart-forms-group">
              <div class="cart-forms-group__title">
                Использовать подарочный сертификат
              </div>
              <div class="cart-forms-group__row">
                <div class="cart-forms-group__input">
                  <AInput
                    :value="certificate"
                    :text-error="certificateDepositError"
                    @change="certificate = $event"
                  />
                  <div
                    v-if="certificateDeposit !== null"
                    class="p-sm mt-8"
                  >
                    Подарочный сертификат на сумму {{ certificateSale }} применён.
                    Доступный остаток {{ certificateDeposit - certificateSale }}
                  </div>
                </div>
                <ABaseButton @click="store.applyCertficate(certificate)">
                  Применить
                </ABaseButton>
              </div>
            </div>
            <div class="cart-forms-group">
              <div class="cart-forms-group__title">
                Контактные данные
              </div>
              <AInput
                class="cart-forms-group__input mb-8"
                placeholder="Имя*"
                :value="userData.contact_data.first_name"
                :text-error="userErrors.firstName"
                @change="userData.contact_data.first_name = $event"
              />
              <AInput
                class="cart-forms-group__input mb-8"
                placeholder="Фамилия*"
                :value="userData.contact_data.last_name"
                :text-error="userErrors.lastName"
                @change="userData.contact_data.last_name = $event"
              />
              <AInput
                class="cart-forms-group__input mb-8"
                placeholder="E-mail*"
                :value="userData.contact_data.email"
                :text-error="userErrors.email"
                @change="userData.contact_data.email = $event"
              />
              <AInput
                class="cart-forms-group__input"
                placeholder="Телефон*"
                :value="userData.contact_data.phone"
                :text-error="userErrors.phone"
                @change="userData.contact_data.phone = $event"
              />
            </div>
            <div
              ref="deliveryElement"
              class="cart-forms-group"
            >
              <div class="cart-forms-group__title">
                Доставка
              </div>
              <div
                v-if="deliveryError.length > 0"
                class="mb-16 mb-lg-24 color-main-primary"
              >
                {{ deliveryError }}
              </div>
              <div
                :id="cdekWidgetId"
                class="widget-map"
              />
              <div
                v-if="delivery.deliveryCost !== null"
                class="flex-center gap-20 mb-16 mb-lg-24"
              >
                <AIconBox class="icon-box" /> Доставка ожидается между {{ deliveryFrom }} и {{ deliveryTo }}
              </div>
            </div>
          </div>
          <MTotalAmount
            :certificate-sale="certificateSale"
            :promocode-sale="promocodeSale"
            :promocode-discount="promocodeDiscountPercent"
            :promocode-category="promocodeCategory"
            :delivery-cost="delivery.deliveryCost ?? 0"
            :final-cost="finalCost"
            @pay="order"
          />
        </div>
      </template>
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

.cart {
  margin-bottom: rem(100px);

  @include breakpoints(lg, max) {
    margin-bottom: rem(80px);
  }

  @include breakpoints(md, max) {
    margin-bottom: rem(48px);
  }
}

.cart-items {
  & > div:not(:last-child) {
    margin-bottom: rem(8px);
  }
}

.cart-placing-order {
  display: grid;
  grid-template-columns: 8fr 4fr;
  align-items: start;
  gap: rem(20px);
  margin-top: rem(48px);

  @include breakpoints(xl, max) {
    grid-template-columns: 2fr minmax(335px, 1fr);
  }
  
  @include breakpoints(lg, max) {
    margin-top: rem(32px);
  }

  @include breakpoints(md, max) {
    margin-top: rem(24px);
    grid-template-columns: 1fr;
  }
}

.cart-forms-group {
  &:not(:last-child) {
    margin-bottom: rem(48px);

    @include breakpoints(lg, max) {
      margin-bottom: rem(32px);
    }
  }

  &__title {
    @extend .p-xl;
    margin-bottom: rem(24px);
  }

  &__row {
    display: flex;
    gap: rem(8px);

    @include breakpoints(sm, max) {
      flex-direction: column;
    }
  }

  &__input {
    flex: 1;
  }

  .icon-box {
    flex-shrink: 0;
    width: rem(24px);
    height: rem(24px);
  }
}

.widget-map {
  background: $color-background-1;
  width: 100%;
  height: rem(591px);

  @include breakpoints(xl, max) {
    height: rem(451px);
  }
  
  @include breakpoints(lg, max) {
    height: rem(400px);
  }
}
</style>

<script lang="ts" setup>
import MBreadcrumbs from '~/components/molecules/Breadcrumbs.vue'
import ATag from '~/components/atoms/Tag.vue'
import { TagSize } from '~/static/enums/components/tag'
import ROrderItem from '~/components/organs/personal/OrderItem.vue'
import { useMyOrderStore } from '~/store/myOrders'
import { OrderTab } from '~/static/enums/order'

const breadcrumbs = computed(() => {
  const items = []
  items.push(
    { link: null, text: 'Мои заказы' },
  )
  return items
})
const store = useMyOrderStore()
const { orders, isActive, isLoading } = storeToRefs(store)
const activeTab = ref(OrderTab.Active)
const isActiveTabSelected = computed(() => {
  return activeTab.value === OrderTab.Active
})
const isOldTabSelected = computed(() => {
  return activeTab.value === OrderTab.Old
})
const changeTab = (value: OrderTab) => {
  if (activeTab.value !== value) {
    activeTab.value = value
    isActive.value = value === OrderTab.Active
    store.loadData()
  }
}
onServerPrefetch(async () => {
  await store.loadData()
})
onMounted(async () => {
  await store.loadData()
  window.addEventListener('scroll', checkScroll)
  window.addEventListener('resize', checkScroll)
})
onBeforeUnmount( () => {
  window.removeEventListener('scroll', checkScroll)
  window.removeEventListener('resize', checkScroll)
})

onUpdated( async () => {
  await checkScroll()
})

const checkScroll = async () => {
  const element = document.querySelector('html')
  if (element !== null) {
    const { scrollTop, scrollHeight, clientHeight } = element
    if (scrollTop + clientHeight >= scrollHeight - 50 && !isLoading.value ) {
      await store.loadNextPage()
    }
  } 
}
const cancelOrder = async (id: number) => {
  await store.cancel(id)
}
</script>

<template>
  <div class="container orders">
    <div class="breadcrumbs-container">
      <MBreadcrumbs :items="breadcrumbs" />
    </div>
    <h1 class="head2 color-main-black mb-32 mb-md-48">
      Мои заказы
    </h1>
    <div class="orders__nav">
      <ATag
        value="Активные заказы"
        :tag-size="TagSize.ExtraLarge"
        :is-selected="isActiveTabSelected"
        @click="changeTab(OrderTab.Active)"
      />
      <ATag
        value="Архив"
        :is-selected="isOldTabSelected"
        :tag-size="TagSize.ExtraLarge"
        @click="changeTab(OrderTab.Old)"
      />
    </div>
    <div class="orders-list">
      <ROrderItem
        v-for="order in orders"
        :key="order.order_id"
        :order="order"
        @click-cancel="cancelOrder"
      />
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

.orders {
  margin-bottom: rem(100px);

  @include breakpoints(lg, max) {
    margin-bottom: rem(80px);
  }

  @include breakpoints(md, max) {
    margin-bottom: rem(48px);
  }
}

.orders__nav {
  display: flex;
  flex-wrap: wrap;
  gap: rem(8px);
  margin-bottom: rem(40px);

  @include breakpoints(md, max) {
    margin-bottom: rem(24px);
  }
}

.orders-list {
  @include breakpoints(lg, min) {
    max-width: rem(895px);
  }

  & > div:not(:last-child) {
    margin-bottom: rem(20px);

    @include breakpoints(md, max) {
      margin-bottom: rem(8px);
    }
  }
}
</style>

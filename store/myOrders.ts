import { defineStore } from 'pinia'
import { useApi } from "~/utils/FetchApi"
import { Order, OrderItem } from '~/static/types/order'

interface OrderState {
  orders: Order[]
  page: number
  countAll: number
  isLoading: boolean
  isActive: boolean
}
interface OrdersResponse {
  orders: Order[]
  count_all: number
}

const ENTRIES_PER_PAGE = 2

export const useMyOrderStore = defineStore('myOrders', {
  state: (): OrderState => {
    return {
      orders: [],
      page: 0,
      countAll: 0,
      isLoading: false,
      isActive: true,
    }
  },
  actions: {
    async loadData() {
      this.page = 0
      this.orders = []
      await this.loadUserOrders()
    },
    async loadNextPage() {
      if (((this.page + 1) * ENTRIES_PER_PAGE) >= this.countAll) {
        return Promise.reject()
      }
      this.page++
      await this.loadUserOrders()
    },
    async loadUserOrders() {
      this.isLoading = true
      const { response, error } = await useApi<OrdersResponse>(
        `load-orders`,
        {
          is_active: this.isActive,
          offset: this.page * ENTRIES_PER_PAGE,
          limit: ENTRIES_PER_PAGE,
        },
        HttpMethod.GET,
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        this.orders.push(...response.orders)
        this.countAll = response.count_all
      }
      this.isLoading = false
    },

    async loadOrder(id: number) {
      this.isLoading = true
      const { response, error } = await useApi<OrderItem>(
        `load-order/` + id,
        {},
        HttpMethod.GET,
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        return Promise.resolve(response)
      }
      this.isLoading = false
    },
    async cancel(id: number): Promise<boolean> {
      const { response, error } = await useApi<boolean>('cancel-order/' + id, {}, HttpMethod.POST)
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)

      } else if (response) {

        await this.loadUserOrders()
      }
      return Promise.reject()
    },
  },
})

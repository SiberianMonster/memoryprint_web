import { defineStore } from 'pinia'
import { useApi } from "~/utils/FetchApi"

export const useSubscriptionStore = defineStore('subscription', {
  actions: {
    async subscribe(code: string): Promise<boolean> {
      const { response, error } = await useApi<boolean>(
        'renew-subscription/' + code,
        {},
        HttpMethod.POST,
        {},
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
        return Promise.reject(null)
      } else if (response) {
        return Promise.resolve(true)
      }
      return Promise.reject(null)
    },
  },
})

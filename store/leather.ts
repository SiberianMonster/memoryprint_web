import { defineStore } from 'pinia'
import { useApi } from '~/utils/FetchApi'

interface LeatherState {
  colors: Colors[]
}
interface LeatherResponse {
  colors: Colors[]
}
export interface Colors {
  id: number
  leather_image: string
  hex_code: string
}

export const useLeatherStore = defineStore('leather', {
  state: (): LeatherState => {
    return {
      colors: [],
    }
  },
  actions: {
    async loadLeatherColors() {
      const { response, error } = await useApi<LeatherResponse>('load-colors', {})
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        this.colors = response.colors
      }
    },
  },
})

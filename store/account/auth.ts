import { defineStore } from 'pinia'
import { useApi } from '~/utils/FetchApi'
import { UserAuth } from '~/static/types/user'

interface AuthState {
  user: UserAuth | null
}

interface GetUserResponse {
  user: UserAuth
}

export const useAuth = defineStore('auth', {
  state: (): AuthState => {
    return {
      user: null,
    }
  },
  actions: {
    async login(token: string) {
      const cookieToken = useCookie('token', {
        path: '/',
        expires: new Date(Date.now() + 10 * 365 * 24 * 3600 * 90),
      })
      cookieToken.value = token
      await nextTick(() => {})
      await this.getUser()
    },
    async getUser() {
      const { response, error } = await useApi<GetUserResponse>('auth/get-user')
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
        const cookieToken = useCookie('token')
        cookieToken.value = null
      } else {
        this.user = response.user
      }
    },
    logout() {
      this.user = null
      const token = useCookie('token')
      token.value = null
    },
  },
  getters: {
    isAuth(state) {
      return state.user !== null && state.user !== undefined
    },
    isAdmin(state) {
      return state.user?.is_admin
    },
  },
})

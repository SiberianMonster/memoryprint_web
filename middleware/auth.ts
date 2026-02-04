import { useAuth } from '~/store/account/auth'
import { useRoute } from 'vue-router'

export default defineNuxtRouteMiddleware(() => {
  const authStore = useAuth()
  const route = useRoute()

  if (!authStore.isAuth) {
    if (route.path.startsWith('/editor')) {
      return navigateTo('/editor')
    } else {
      return navigateTo('/')
    }
  }
})

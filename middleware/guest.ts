import { useAuth } from '~/store/account/auth'

export default defineNuxtRouteMiddleware(() => {
  const authStore = useAuth()
  if (authStore.isAuth) {
    return navigateTo('/')
  }
})

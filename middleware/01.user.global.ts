import { useAuth } from '~/store/account/auth'

export default defineNuxtRouteMiddleware(async () => {
  const authCookie = useCookie('token')
  if (!authCookie.value) {
    return
  }
  const userStore = useAuth()
  await userStore.getUser()
})

<script lang="ts" setup>

import { ButtonStyle } from '~/static/enums/components/button'
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import AInput from '~/components/atoms/forms/Input.vue'
import { InputType } from '~/static/enums/components/input'
import { useSignin } from "~/store/account/signin"
import { storeToRefs } from "pinia"

interface Props {
  restorationEmail?: string
}

const props = withDefaults(defineProps<Props>(), {
  restorationEmail: '',
})

const signinStore = useSignin()
const { errors, password, email } = storeToRefs(signinStore)

const changeEmail = (value: string): void => {
  errors.value.fieldErrors.email = ''
  email.value = value
}
const changePassword = (value: string): void => {
  errors.value.fieldErrors.password = ''
  password.value = value
}
const signin = (): void => {
  signinStore.signin().then(() => {
    emit('signin')
  }).catch(() => {})
}

const emit = defineEmits<{
  (e: 'requestPasswordRestore'): void
  (e: 'signin'): void
  (e: 'error', val: boolean): void
}>()

watch(
  () => {
    return errors.value.server
  },
  (val) => {
    emit('error', val)
  }
)

onMounted(() => {
  signinStore.$reset()
  email.value = props.restorationEmail
})
</script>

<template>
  <div class="form-sign-in">
    <AInput
      :type="InputType.Text"
      placeholder="E-mail"
      :value="email"
      :text-error="errors.fieldErrors.email"
      class="mb-8"
      @change="changeEmail"
      @enter="changeEmail"
    />
    <AInput
      :type="InputType.Password"
      placeholder="Пароль"
      :value="password"
      :text-error="errors.fieldErrors.password"
      class="mb-24"
      @change="changePassword"
      @enter="changePassword"
    />
    <AButton
      @click="signin"
      :button-style="ButtonStyle.Primary"
      class="w-100 mb-8"
    >
      Войти
    </AButton>
    <div class="text-center p-md">
      <a
        href="#"
        @click.prevent="emit('requestPasswordRestore')"
        class="custom-link"
      >
        Забыли пароль?
      </a>
    </div>
  </div>
</template>

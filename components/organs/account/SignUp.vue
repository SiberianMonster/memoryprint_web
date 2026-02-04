<script lang="ts" setup>
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import AInput from '~/components/atoms/forms/Input.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import { InputType } from '~/static/enums/components/input'
import { storeToRefs } from 'pinia'
import { useSignup } from '~/store/account/signup'

const signupStore = useSignup()
const { name, email, password, password_repeat, errors } = storeToRefs(signupStore)

const changeName = (value: string): void => {
  errors.value.fieldErrors.name = ''
  name.value = value
}
const changeEmail = (value: string): void => {
  errors.value.fieldErrors.email = ''
  email.value = value
}
const changePassword = (value: string): void => {
  errors.value.fieldErrors.password = ''
  password.value = value
}
const changePasswordRepeat = (value: string): void => {
  errors.value.fieldErrors.password_repeat = ''
  password_repeat.value = value
}
const signup = (): void => {
  signupStore.signup().then(() => {
    emit('signup')
  }).catch(() => {})
}

const emit = defineEmits<{
  (e: 'error', val: boolean): void
  (e: 'signup'): void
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
  signupStore.$reset()
})
</script>

<template>
  <div class="form-sign-up">
    <AInput
      :type="InputType.Text"
      placeholder="Имя"
      :value="name"
      :text-error="errors.fieldErrors.name"
      class="mb-8"
      @change="changeName"
      @enter="changeName"
    />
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
      class="mb-8"
      @change="changePassword"
      @enter="changePassword"
    />
    <div
      v-if="!errors.fieldErrors.password"
      class="p-sm color-text-secondary mb-8"
    >
      Пароль должен содержать не менее 6 символов
    </div>
    <AInput
      :type="InputType.Password"
      placeholder="Пароль еще раз"
      :value="password_repeat"
      :text-error="errors.fieldErrors.password_repeat"
      class="mb-24"
      @change="changePasswordRepeat"
      @enter="changePasswordRepeat"
    />
    <AButton
      @click="signup"
      :button-style="ButtonStyle.Primary"
      class="w-100 mb-8"
    >
      Регистрация
    </AButton>
    <div class="p-md color-text-secondary">
      Нажимая на кнопку, вы даёте согласие на обработку своих персональных данных
    </div>
  </div>
</template>

<script lang="ts" setup>
import MBreadcrumbs from '~/components/molecules/Breadcrumbs.vue'
import AInput from '~/components/atoms/forms/Input.vue'
import { InputType } from '~/static/enums/components/input'
import ABaseButton from '~/components/atoms/buttons/BaseButton.vue'
import { useChangeNameStore } from '~/store/editProfile'
import { useChangePasswordStore } from '~/store/changePassword'
import { useAuth } from '~/store/account/auth'

onMounted(() => {
  nameStore.$reset()
  passwordStore.$reset()
  if (user.value !== null) {
    name.value = user.value.name
  }
  nameChangedSuccessMessage.value = false
  passwordChangedSuccessMessage.value = false
})

const breadcrumbs = computed(() => {
  const items = []
  items.push(
    { link: null, text: 'Настройки' },
  )
  return items
})

const authStore = useAuth()
const { user } = storeToRefs(authStore)
const nameStore = useChangeNameStore()
const passwordStore = useChangePasswordStore()
const { name, errors:nameErrors } = storeToRefs(nameStore)
const { password, newPassword, confirmPassword, errors:passwordErrors } = storeToRefs(passwordStore)

const passwordChangedSuccessMessage = ref(false)
const nameChangedSuccessMessage = ref(false)

const handleChangeName = (value: string) => {
  name.value = value
}
const handleChangePassword = (value: string) => {
  password.value = value
}
const handleChangeNewPassword = (value: string) => {
  newPassword.value = value
}
const handleChangeConfirmPassword = (value: string) => {
  confirmPassword.value = value
}

const changeName = () => {
  nameStore.update().then(() => {
    nameChangedSuccessMessage.value = true
  })
}
const changePassword = () => {
  passwordStore.update().then(() => {
    passwordChangedSuccessMessage.value = true
  })
}

</script>

<template>
  <div class="container settings">
    <div class="breadcrumbs-container">
      <MBreadcrumbs :items="breadcrumbs" />
    </div>
    <h1 class="head2 text-center color-main-black mb-32 mb-md-48 mb-lg-80">
      Настройки
    </h1>
    <div class="settings__form">
      <div class="settings__contacts">
        <div class="p-xl mb-24">
          Контактные данные
        </div>
        <div class="mb-8 mb-md-20">
          <AInput
            :type="InputType.Text"
            placeholder="Имя"
            :value="name"
            @change="handleChangeName"
            :text-error="nameErrors.name"
          />
          <div
            v-if="nameChangedSuccessMessage"
            class="p-sm mt-8"
          >
            Имя пользователя изменено
          </div>
        </div>
        <ABaseButton
          class="settings__btn"
          @click="changeName"
        >
          Изменить имя
        </ABaseButton>
      </div>
      <div class="settings__password">
        <div class="p-xl mb-24">
          Изменение пароля
        </div>
        <div class="mb-8 mb-md-20">
          <AInput
            :type="InputType.Password"
            placeholder="Текущий пароль"
            :value="password"
            @change="handleChangePassword"
            :text-error="passwordErrors.password"
            class="mb-8"
          />
          <AInput
            :type="InputType.Password"
            placeholder="Новый пароль"
            :value="newPassword"
            @change="handleChangeNewPassword"
            :text-error="passwordErrors.newPassword"

            class="mb-8"
          />
          <AInput
            :type="InputType.Password"
            placeholder="Новый пароль (повторно)"
            :value="confirmPassword"
            @change="handleChangeConfirmPassword"
            :text-error="passwordErrors.confirmPassword"
          />
          <div
            v-if="passwordChangedSuccessMessage"
            class="p-sm mt-8"
          >
            Пароль изменен
          </div>
        </div>
        <ABaseButton
          class="settings__btn"
          @click="changePassword"
        >
          Изменить пароль
        </ABaseButton>
      </div>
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

.settings {
  margin-bottom: rem(100px);

  @include breakpoints(lg, max) {
    margin-bottom: rem(80px);
  }

  @include breakpoints(md, max) {
    margin-bottom: rem(48px);
  }

  &__form {
    max-width: rem(590px);
  }

  &__password {
    margin-top: rem(40px);
  }

  &__btn {
    @include breakpoints(md, max) {
      width: 100%;
    }
  }
}
</style>

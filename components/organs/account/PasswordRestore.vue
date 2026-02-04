<script lang="ts" setup>
import { ButtonStyle } from '~/static/enums/components/button'
import { InputType } from '~/static/enums/components/input'
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import AInput from '~/components/atoms/forms/Input.vue'
import { storeToRefs } from "pinia"
import { usePasswordRestore } from "~/store/account/password-restore"

const passwordRestoreStore = usePasswordRestore()
const { errors, email } = storeToRefs(passwordRestoreStore)

const changeEmail = (value: string): void => {
  errors.value.fieldErrors.email = ''
  email.value = value
}

const emit = defineEmits<{
  (e: 'restored', val: string): void
  (e: 'error', val: boolean): void
  (e: 'goBack'): void
}>()

const restore = (): void => {
  passwordRestoreStore.restore()
    .then(()=> {
      emit('restored', email.value)
    })
    .catch(() => {})
}

watch(
  () => {
    return errors.value.server
  },
  (val) => {
    emit('error', val)
  }
)

onMounted(() => {
  passwordRestoreStore.$reset()
})

</script>

<template>
  <AInput
    :type="InputType.Text"
    placeholder="E-mail"
    :value="email"
    :text-error="errors.fieldErrors.email"
    class="mb-16"
    @change="changeEmail"
    @enter="changeEmail"
  />
  <AButton
    @click="restore"
    :button-style="ButtonStyle.Primary"
    class="w-100 mb-24"
  >
    Восстановить доступ
  </AButton>

  <div class="flex">
    <button
      class="mx-auto custom-link"
      @click.prevent="emit('goBack')"
    >
      Вернуться обратно
    </button>
  </div>
</template>

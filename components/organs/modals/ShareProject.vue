<script lang="ts" setup>
import { ModalSize } from '~/static/enums/components/modal'
import RModal from '~/components/organs/Modal.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import AInput from '~/components/atoms/forms/Input.vue'
import { InputType } from '~/static/enums/components/input'
import AIconCheck from '~/components/atoms/icons/Check.vue'
import { useShareStore } from '~/store/share'
interface Props {
  id: number
}
const props = defineProps<Props>()
const store = useShareStore()
const { name, email, errors } = storeToRefs(store)
const isShared = ref(false)
const handleButtonShare = () => {
  store.share(props.id).then(() => {
    isShared.value = true
  })

}
const handleChangeName = (value: string) => {
  name.value = value
}
const handleChangeEmail = (value: string) => {
  email.value = value
}
</script>

<template>
  <RModal :modal-size="ModalSize.Medium">
    <template #header>
      <div class="head3 mb-32">
        Поделитесь<br> проектом с <span class="color-main-primary">друзьями</span>
      </div>
    </template>
    <template
      #body
    >
      <template v-if="!isShared">
        <p class="mb-24">
          Укажите электронный адрес и мы пришлём на него ссылку, с которой пользователь сможет увидеть ваш проект
        </p>
        <AInput
          :type="InputType.Text"
          :text-error="errors.name"
          placeholder="Имя получателя"
          class="mb-8"
          :value="name"
          @change="handleChangeName"
        />
        <AInput
          :type="InputType.Text"
          placeholder="E-mail получателя"
          class="mb-16"
          :value="email"
          @change="handleChangeEmail"
          :text-error="errors.email"
        />
        <AButton
          :button-style="ButtonStyle.Primary"
          class="w-100"
          @click="handleButtonShare"
        >
          Поделиться
        </AButton>
      </template>
      <div
        class="text-center"
        v-if="isShared"
      >
        <div class="success">
          <AIconCheck class="success-icon" />
        </div>
        <p class="head3">
          Ссылка на проект успешно отправлена!
        </p>
      </div>
    </template>
  </RModal>
</template>

<style lang="scss" scoped>
.success {
  background: $color-main-primary;
  color: $color-main-white;
  border-radius: 50%;
  width: rem(80px);
  height: rem(80px);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: auto;
  margin-bottom: rem(24px);
}

.success-icon {
  width: rem(44px);
  height: rem(33px);
}
</style>

<script lang="ts" setup>
import { ModalSize } from '~/static/enums/components/modal'
import RModal from '~/components/organs/Modal.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import AInput from '~/components/atoms/forms/Input.vue'
import { InputType } from '~/static/enums/components/input'

</script>

<template>
  <RModal :modal-size="ModalSize.Medium">
    <template #header>
      <div class="head3 mb-32">
        Поделитесь<br> проектом с <span class="color-main-primary">друзьями</span>
      </div>
    </template>
    <template #body>
      <p class="mb-24">
        Укажите электронный адрес и мы пришлём на него ссылку, с которой пользователь сможет увидеть ваш проект
      </p>
      <AInput
        :type="InputType.Text"
        placeholder="E-mail"
        class="mb-16"
        value=""
      />
      <AButton
        :disabled="true"
        :button-style="ButtonStyle.Primary"
        class="w-100"
      >
        Поделиться
      </AButton>
    </template>
  </RModal>
</template>

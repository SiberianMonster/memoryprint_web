<script lang="ts" setup>
import { ModalSize } from '~/static/enums/components/modal'
import RModal from '~/components/organs/Modal.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import AInput from '~/components/atoms/forms/Input.vue'
import { InputType } from '~/static/enums/components/input'
import MSearchSelect from '~/components/molecules/forms/SearchSelect.vue'
import { BookTemplateCategory, BookTemplateCategoryLabels } from "~/static/enums/book"

const category = ref<BookTemplateCategory | undefined>(undefined)
const categoryError = ref<string>('')
const name = ref('')
const nameError = ref<string>('')

const emit = defineEmits<{
  (e: 'create', payload: { name: string, category: BookTemplateCategory }): void
}>()

const changeCategory = (value: string | number | undefined) => {
  category.value = <BookTemplateCategory | undefined>value
}
const changeName = (value: string): void => {
  name.value = value
}
const createTemplate = () => {
  let hasError = false
  if (category.value === undefined) {
    hasError = true
    categoryError.value = 'Выберите категорию'
  }
  if (name.value.length === 0) {
    hasError = true
    nameError.value = 'Введите название'
  }
  if (!hasError) {
    emit('create', { name: name.value, category: <BookTemplateCategory>category.value })
  }
}

</script>

<template>
  <RModal :modal-size="ModalSize.SaveDesign">
    <template #header>
      <div class="head3 mb-24">
        Добавить категорию и название оформления
      </div>
    </template>
    <template #body>
      <p class="mb-16">
        Категория
      </p>
      <MSearchSelect
        placeholder="Выберите категорию"
        :options="BookTemplateCategoryLabels"
        class="mb-16"
        :selected="category"
        :text-error="categoryError"
        @change="changeCategory"
      />
      <p class="mb-16">
        Задайте название
      </p>
      <AInput
        :type="InputType.Text"
        placeholder="Название"
        class="mb-24"
        :value="name"
        :text-error="nameError"
        @change="changeName"
        @enter="changeName"
      />
      <AButton
        :button-style="ButtonStyle.OutlinePrimary"
        class="w-100"
        @click="createTemplate"
      >
        Сохранить оформление
      </AButton>
    </template>
  </RModal>
</template>

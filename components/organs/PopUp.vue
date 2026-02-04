<script setup lang="ts">
import AIconClose from '~/components/atoms/icons/Close.vue'
import { PopupAction, PopupState } from '~/static/enums/components/popup'

interface Props {
  title?: string
}

const props = withDefaults(defineProps<Props>(), {
  title: 'Ошибка',
})

const isVisible = ref(false)

const state = ref(PopupState.Success)
const message = ref('')
const title = ref(props.title)
const href = ref('')
const buttonText = ref('')

const { $listen, $off } = useNuxtApp()

onMounted(() => {
  $listen('popup:show', handlePopupShow)
})
onBeforeUnmount(() => {
  $off('popup:show', handlePopupShow)
})

const handlePopupShow = (payload: { state: PopupState, message: string, title?: string, action?: PopupAction }) => {
  message.value = payload.message
  state.value = payload.state
  if (payload.title) {
    title.value = payload.title
  }
  if (payload.action) {
    href.value = payload.action.href
    buttonText.value = payload.action.buttonText
  }

  isVisible.value = true
}
</script>

<template>
  <div
    v-if="isVisible"
    class="popup-container"
  >
    <div class="pop-up">
      <div class="pop-up__head">
        {{ title }}
        <button class="color-main-white">
          <AIconClose
            @click="isVisible = false"
          />
        </button>
      </div>
      <div class="pop-up__body">
        {{ message }}
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.popup-container {
  display: flex;
  flex-direction: column;
  gap: rem(8px);
  position: fixed;
  bottom: 77px;
  right: 60px;
  z-index: 1000;
}

.pop-up {
  width: rem(265px);
  box-shadow: $box-shadow-1;

  &__head {
    @extend .p-xl;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    padding: rem(16px);
    gap: rem(16px);
    color: $color-main-white;
    background-color: $color-main-primary;
  }

  &__body {
    @extend .p-md;
    padding: rem(20px) rem(16px);
    background-color: $color-main-white;
  }
}
</style>

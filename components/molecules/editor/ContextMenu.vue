<script setup lang="ts">
import { vOnClickOutside } from '@vueuse/components'
import AListGroup from '~/components/atoms/ListGroup.vue'

interface Props {
  isDuplicateAvailable: boolean
  isCopyAvailable: boolean
  isPasteAvailable: boolean
  isRemoveAvailable: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isDuplicateAvailable: false,
  isCopyAvailable: false,
  isPasteAvailable: false,
  isRemoveAvailable: false,
})

const left = ref('')
const top = ref('')
const isOpened = ref(false)

const open = (x: number, y: number) => {
  left.value = x + 'px'
  top.value = y + 'px'
  isOpened.value = true
}
const close = () => {
  isOpened.value = false
  left.value = ''
  top.value = ''
}

const duplicate = () => {
  if (props.isDuplicateAvailable) {
    emit('duplicate')
    close()
  }
}

const copy = () => {
  if (props.isCopyAvailable) {
    emit('copy')
    close()
  }
}

const paste = () => {
  if (props.isPasteAvailable) {
    emit('paste')
    close()
  }
}

const remove = () => {
  if (props.isRemoveAvailable) {
    emit('remove')
    close()
  }
}

const emit = defineEmits<{
  (e: 'duplicate'): void
  (e: 'copy'): void
  (e: 'paste'): void
  (e: 'remove'): void
}>()

defineExpose({
  open,
})

</script>

<template>
  <AListGroup
    class="list-group prevent_unselection"
    :class="{ 'list-group_show': isOpened }"
    :style="{ top: top, left: left }"
    v-on-click-outside="close"
  >
    <button
      class="list-group__btn"
      :class="{ 'list-group__btn_disabled': !isDuplicateAvailable }"
      @click="duplicate"
    >
      Дублировать
    </button>
    <button
      class="list-group__btn"
      :class="{ 'list-group__btn_disabled': !isCopyAvailable }"
      @click="copy"
    >
      Копировать
    </button>
    <button
      class="list-group__btn"
      :class="{ 'list-group__btn_disabled': !isPasteAvailable }"
      @click="paste"
    >
      Вставить
    </button>
    <button
      class="list-group__btn"
      :class="{ 'list-group__btn_disabled': !isRemoveAvailable }"
      @click="remove"
    >
      Удалить
    </button>
  </AListGroup>
</template>

<style scoped lang="scss">
.list-group {
  position: absolute;
  z-index: 8;
  display: none;

  &_show {
    display: flex;
  }

  &__btn {
    transition: .2s ease-in-out;

    @media (any-hover: hover) {
      &:hover {
        color: $color-main-primary;
      }
    }

    &_disabled {
      color: $color-text-secondary;
      pointer-events: none;
    }
  }
}
</style>

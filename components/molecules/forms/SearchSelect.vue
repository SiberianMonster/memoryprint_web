<script setup lang="ts">
import { vOnClickOutside } from '@vueuse/components'

interface Props {
  options: { [key: number | string]: string }
  selected: number | string | undefined
  placeholder?: string
  textError?: string
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '',
  textError: '',
})
const emit = defineEmits<{
  (e: 'change', value: string | number | undefined): void
}>()

onMounted(() => {
  window.addEventListener('scroll', closeOnScrolled, true)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', closeOnScrolled, true)
})

const hasError = computed<boolean>(() => {
  return props.textError.length > 0
})

const showedOptions = computed(() => {
  if (searchText.value.length === 0) {
    return props.options
  }
  const filteredValues: { [key: number | string]: string } = {}
  for (const [ key, option ] of Object.entries(props.options)) {
    if (option.toLowerCase().includes(searchText.value.trim().toLowerCase())) {
      filteredValues[key] = option
    }
  }
  return filteredValues
})

const input: Ref = ref(null)
const itemsLeft = ref(0)
const itemsTop = ref(0)
const itemsWidth = ref(0)

const isOpen = ref<boolean>(false)
const toggle = (event: MouseEvent) => {
  if (isOpen.value) {
    close()
  } else {
    open(event)
  }
}
const open = (event: MouseEvent | FocusEvent) => {
  const targetRect = (event.target as HTMLElement).getBoundingClientRect()
  itemsLeft.value = targetRect.left
  itemsTop.value = targetRect.bottom
  itemsWidth.value = targetRect.width
  isOpen.value = true
}
const closeOnScrolled = (event: Event) => {
  if (!(event.target as HTMLElement)?.closest('.select-list')) {
    close()
  }
}
const close = () => {
  isOpen.value = false
  searchText.value = ''
  if (input.value) {
    (input.value as HTMLInputElement).blur()
  }
}

const searchText = ref('')
const changeSearchText = (event: Event) => {
  searchText.value = (event.target as HTMLInputElement).value
}

const selectItem = (key: string | number | undefined) => {
  close()
  searchText.value = ''
  emit('change', key)
}

</script>

<template>
  <div
    v-on-click-outside="close"
    class="search-select"
  >
    <div
      v-if="selected !== undefined"
      class="selected"
      @click="toggle"
    >
      {{ options[selected] }}
    </div>

    <input
      v-else
      :class="{ 'input_error': hasError }"
      ref="input"
      class="input"
      :placeholder="placeholder"
      @focusin="open"
      @input="changeSearchText"
      @change="changeSearchText"
    >

    <div
      class="items scrollbar-sm select-list"
      :class="{ 'select_hide': !isOpen }"
      :style="{
        width: itemsWidth + 'px',
        left: itemsLeft + 'px',
        top: itemsTop + 'px',
      }"
    >
      <div
        v-for="(option, key) in showedOptions"
        :key="key"
        class="select-item"
        @click="selectItem(key)"
      >
        {{ option }}
      </div>
    </div>
    <p
      v-if="hasError"
      class="error"
    >
      {{ textError }}
    </p>
  </div>
</template>

<style lang="scss" scoped>
.search-select {
  position: relative;
  width: 100%;
  @extend .p-md;

  .input {
    width: 100%;
    padding: rem(8px);
    color: $color-text-primary;
    background-color: $color-main-white;
    @include border-radius(5px);
    border: 1px solid $color-text-secondary;
    transition: all .2s ease-in-out;
    height: rem(36px);

    &::placeholder {
      color: $color-text-primary;
    }

    &_error {
      color: $color-main-primary;
      border-color: $color-main-primary;
    }
  }

  .selected {
    cursor: pointer;
    @include border-radius(5px);
    background: $color-main-primary;
    border: 1px solid $color-main-primary;
    color: $color-main-white;
    user-select: none;
    height: rem(36px);
    padding: rem(8px);
    white-space: nowrap;
    overflow: visible;
    text-overflow: ellipsis;
  }

  .items {
    color: $color-text-primary;
    background: $color-main-white;
    border: 1px solid $color-text-secondary;
    @include border-radius(5px);
    overflow: hidden;
    position: fixed;
    z-index: 2;
    // top: calc(100% + 8px);
    // left: 0;
    // right: 0;
    max-height: rem(160px);
    overflow-y: auto;

    div {
      color: $color-text-primary;
      padding: rem(10px) rem(8px);
      cursor: pointer;
      user-select: none;
      transition: .2s ease-in-out;
    }

    div:hover {
      color: $color-main-white;
      background-color: $color-main-primary;
    }
  }
}

.select_hide {
  display: none;
}

.error {
  margin-top: rem(8px);
  color: $color-main-primary;
  @extend .p-sm;
}
</style>

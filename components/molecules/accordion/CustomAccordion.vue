<script lang="ts" setup>
import AIconCaretDown from '~/components/atoms/icons/AccordionCaretDown.vue'

interface Props {
  isOpen: boolean
  title: string
  count?: number
  onlyTitle?: boolean
}

withDefaults(defineProps<Props>(), {
  onlyTitle: false,
  count: 0,
})

const emit = defineEmits<{
  (e: 'click'): void
}>()

const beforeEnter = (el: Element): void => {
  (el as HTMLElement).style.height = '0'
}
const enter = (el: Element): void => {
  (el as HTMLElement).style.height = el.scrollHeight + 'px'
}
const afterEnter = (el: Element): void => {
  (el as HTMLElement).style.height = 'auto'
}
const beforeLeave = (el: Element) => {
  (el as HTMLElement).style.height = el.scrollHeight + 'px'
}
const leave = (el: Element) => {
  (el as HTMLElement).style.height = '0'
}

</script>

<template>
  <div
    :class="{ 'show': isOpen }"
    class="accordion"
  >
    <div
      class="accordion__head"
      @click="emit('click')"
    >
      <template v-if="onlyTitle">
        {{ title }}
      </template>
      <div
        v-else
        class="flex-center gap-8"
      >
        <div class="head-icon">
          <slot name="icon" />
        </div>
        <div class="p-md">
          {{ title }}
        </div>
        <div class="p-lg color-main-black">
          {{ count }}
        </div>
      </div>
      <button class="accordion__toggle">
        <AIconCaretDown />
      </button>
    </div>
    <Transition
      name="accordion"
      @enter="enter"
      @leave="leave"
      @before-enter="beforeEnter"
      @after-enter="afterEnter"
      @before-leave="beforeLeave"
    >
      <div
        v-show="isOpen"
        class="accordion__body"
      >
        <slot name="body" />
      </div>
    </Transition>
  </div>
</template>

<style lang="scss" scoped>
.accordion {
  background: $color-background-1;
  border-bottom: 1px solid $color-border;
  transition: .3s ease;

  &__head {
    cursor: pointer;
    padding: rem(16px);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: rem(16px);

    .head-icon {
      width: rem(16px);
      height: rem(16px);
      color: $color-text-primary;
    }
  }

  &__toggle {
    cursor: pointer;
    width: rem(32px);
    height: rem(32px);
    transition: .3s ease;
    color: $color-text-primary;
  }

  &__body {
    padding: 0 rem(16px) rem(16px) rem(16px);
    transition: all .3s ease;
  }

  &.show {
    transition: all .3s ease;

    .accordion__toggle {
      color: $color-main-primary;
      transform: rotate(180deg);
    }
  }
}

.accordion-enter-active,
.accordion-leave-active {
  will-change: height, opacity;
  overflow: hidden;
  transition: all .3s ease;
}

.accordion-enter,
.accordion-leave-to {
  padding: 0;
  height: 0;
  opacity: 0;
}
</style>

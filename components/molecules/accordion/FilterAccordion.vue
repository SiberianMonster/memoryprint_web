<script lang="ts" setup>
import AIconCaretDown from '~/components/atoms/icons/AccordionCaretDown.vue'

let isOpen = ref(false)

const toggleAccordion = () => {
  isOpen.value = !isOpen.value
}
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
      @click="toggleAccordion"
    >
      Фильтры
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
.decor-type__tags {
  display: flex;
  flex-wrap: wrap;
  gap: rem(4px);
  margin-bottom: rem(32px);
}

.decor-type__tag {
  min-width: rem(78px);
}

.accordion {
  transition: .3s ease;

  &__head {
    @extend .p-xl;
    cursor: pointer;
    padding: 0 rem(16px);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: rem(16px);
  }

  &__toggle {
    cursor: pointer;
    width: rem(32px);
    height: rem(32px);
    transition: .3s ease;
    color: $color-text-primary;
  }

  &__body {
    padding: rem(18px) rem(16px) 0 rem(16px);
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
  height: 0;
  opacity: 0;
}
</style>

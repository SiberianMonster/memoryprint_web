<script setup lang="ts">
import AIconClose from '~/components/atoms/icons/Close.vue'
import { ModalSize } from '~/static/enums/components/modal'
import { closeModal as pluginCloseModal, onBeforeModalClose } from 'jenesius-vue-modal'
import { getScrollbarWidth } from "~/utils/Helpers"

interface Props {
  nameModal?: string
  modalSize?: string
  canBeClosed?: boolean
}

withDefaults(defineProps<Props>(), {
  nameModal: 'templateModal',
  modalSize: ModalSize.Medium,
  canBeClosed: true,
})
const emit = defineEmits<{
  (e: 'close'): void
}>()

const slots = useSlots()

const refModal: Ref = ref(null)

const closeModal = () => {
  pluginCloseModal().catch(() => {
    console.log("Modal window cannot be closed")
  })
  emit('close')
}

defineExpose({
  closeModal,
})

onMounted(() => {
  const scrollbarWidth = getScrollbarWidth()
  document.body.style.paddingRight = scrollbarWidth > 0 ? scrollbarWidth + 'px' : ''
})

onBeforeModalClose(() => {
  document.body.style.paddingRight = ''
})

</script>

<template>
  <div
    ref="refModal"
    :id="nameModal"
    :aria-labelledby="nameModal + 'Label'"
  >
    <transition name="modal">
      <!-- eslint-disable-next-line vue/require-toggle-inside-transition -->
      <div class="modal__mask">
        <div class="modal__scrollable">
          <div :class="`modal__wrapper ${modalSize}`">
            <div class="modal-content">
              <div class="modal__dialog">
                <div
                  v-if="slots.error"
                  class="modal__error"
                >
                  <slot name="error" />
                </div>
                <button
                  v-if="canBeClosed"
                  class="modal__close"
                  @click="closeModal"
                >
                  <AIconClose />
                </button>
                <slot name="header" />
                <div>
                  <slot name="body" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style lang="scss" scoped>
.modal {
  &__mask {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 999;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.4);
    overflow-y: auto;
    overflow-x: hidden;
  }

  &__scrollable {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    min-height: 100%;
    padding: rem(20px);
  }

  &__wrapper {
    display: flex;
    flex-direction: column;
    height: 100%;
    width: 100%;
  }

  &__dialog {
    position: relative;
    width: 100%;
    max-height: 100%;
    padding: rem(40px);
    display: flex;
    flex-direction: column;
    background-color: $color-main-white;
    @include border-radius(10px);
  }

  &__close {
    position: absolute;
    display: flex;
    align-items: center;
    justify-content: center;
    width: rem(24px);
    height: rem(24px);
    border: none;
    color: $color-text-secondary;
    background-color: $color-main-white;
    transition: all .2s ease-in-out;

    @media (any-hover: hover) {
      &:hover {
        color: $color-main-primary;
      }
    }
  }

  &__error {
    position: absolute;
    top: -8px;
    transform: translateY(-100%) translateX(-40px);
    width: 100%;
    padding: rem(10px);
    color: $color-main-white;
    background-color: $color-main-primary;
    @include border-radius(10px);
  }

  &_sm {
    max-width: rem(328px);
  }

  &_md {
    max-width: rem(416px);

    & .modal__dialog {
      @include border-radius(20px);
    }
  }

  &_save-design {
    max-width: rem(457px);
  }

  &_lg {
    max-width: rem(756px);
  }

  &_xl {
    max-width: rem(961px);
  }

  &_preview-dialog {
    max-width: rem(1024px);

    & .modal__dialog {
      padding: rem(58px) rem(68px) rem(40px);
      @include border-radius(20px);

      @include breakpoints(xl, max) {
        padding: rem(68px) rem(40px) rem(40px);
      }

      @include breakpoints(lg, max) {
        padding: rem(50px) rem(35px) rem(40px);
      }

      @include breakpoints(md, max) {
        padding: rem(32px) rem(20px);
      }

      @include breakpoints(sm, max) {
        padding: rem(32px) rem(20px) rem(24px);
      }
    }
  }

  &_param-cart {
    max-width: rem(530px);

    .modal__dialog {
      @include breakpoints(sm, max) {
        padding: rem(24px);
      }
    }
  }

  &_sm,
  &_md,
  &_preview-dialog,
  &_param-cart {
    & .modal__close {
      top: 24px;
      right: 24px;
    }
  }

  &_lg,
  &_xl,
  &_save-design {
    & .modal__close {
      top: 32px;
      right: 32px;
    }
  }
}

.modal-enter-active,
.modal-leave-active {
  will-change: opacity;
  transition: opacity .4s ease;
}

.modal-enter,
.modal-leave-to {
  opacity: 0;
}
</style>

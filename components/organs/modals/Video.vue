<script lang="ts" setup>
import AIconClose from '~/components/atoms/icons/Close.vue'
import { closeModal as pluginCloseModal, onBeforeModalClose } from 'jenesius-vue-modal'
import AIconPlay from '~/components/atoms/icons/Play.vue'
import { getScrollbarWidth } from "~/utils/Helpers"

interface Props {
  nameModal: string
}

withDefaults(defineProps<Props>(), {
  nameModal: 'templateModal',
})
const emit = defineEmits<{
  (e: 'close'): void
}>()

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

const previewShow = ref(true)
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
          <div class="modal__wrapper">
            <div class="modal-content">
              <div class="modal__dialog">
                <button
                  class="modal__close"
                  @click="closeModal"
                >
                  <AIconClose />
                </button>
                <div class="video-wrapper">
                  <div
                    v-if="previewShow"
                    class="video-preview"
                  >
                    <button
                      class="color-main-primary"
                      @click="previewShow = false"
                    >
                      <AIconPlay />
                    </button>
                  </div>
                  <video
                    v-else
                    muted
                    controls
                    width="100%"
                    height="100%"
                    autoplay
                  >
                    <source
                      src="/video/review.mp4"
                      type="video/mp4"
                    >
                  </video>
                </div>
                <h2 class="mb-24">
                  <span class="color-main-primary">Создайте</span> свою фотокнигу
                </h2>

                <p class="p-xl descr">
                  Загружайте фотографии с компьютера, выбирайте или загружайте свои фоны и декоры
                </p>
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
    padding: rem(80px) rem(40px);
  }

  &__wrapper {
    display: flex;
    flex-direction: column;
    height: 100%;
    width: 100%;
    max-width: rem(1200px);
  }

  &__dialog {
    position: relative;
    width: 100%;
    max-height: 100%;
    padding: rem(60px) rem(150px) rem(60px) rem(60px);
    display: flex;
    flex-direction: column;
    @include border-radius(10px);
    background: url('/images/bg-video-1.webp') top left/350px 490px no-repeat,
      url('/images/bg-video-2.webp') top right 220px/420px 120px no-repeat,
      url('/images/bg-video-3.webp') bottom right/280px 370px no-repeat,
      linear-gradient($color-main-white, $color-main-white);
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
    top: 32px;
    right: 32px;

    @media (any-hover: hover) {
      &:hover {
        color: $color-main-primary;
      }
    }
  }
}

.video-wrapper {
  aspect-ratio: 991 / 435;
  @include border-radius(10px);
  overflow: hidden;
  margin-bottom: rem(45px);
  box-shadow: $box-shadow-1;
}

.video-preview {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background-image: url('/images/modal-video-preview.webp');
  background-position: center;
  background-repeat: no-repeat;
  background-size: cover;
  @include border-radius(10px);
  overflow: hidden;

  & button {
    transition: .2s ease-in-out;

    @media (any-hover: hover) {
      &:hover {
        transform: scale(1.2);
      }
    }
  }
}

iframe {
  @include border-radius(10px);
  overflow: hidden;
}

.descr {
  max-width: rem(485px);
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

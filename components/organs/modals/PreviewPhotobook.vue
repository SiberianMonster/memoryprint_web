<script lang="ts" setup>
import RModal from '~/components/organs/Modal.vue'
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import ABaseImage from '~/components/atoms/BaseImage.vue'
import { ModalSize } from '~/static/enums/components/modal'
import { ButtonStyle } from '~/static/enums/components/button'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Navigation } from 'swiper/modules'
import 'swiper/scss'
import { BookConfig, SelectedBookTemplate } from '~/static/types/book'
import {
  BookCoverType,
  bookFormatFromSizeMap,
  BookFormatLabels,
  BookSizeLabels,
  BookSurfaceTypeLabels,
  BookVariantTypeLabels,
  PageType,
} from '~/static/enums/book'
import { PagesParameters } from '~/static/types/editor'

interface Props {
  basePrice: number
  extraPagePrice: number
  bookConfig: BookConfig
  template: SelectedBookTemplate | null
}

const props = withDefaults(defineProps<Props>(), {
  template: null,
})

const emit = defineEmits<{
  (e: 'createBook'): void
}>()

const photobookWrapRef: Ref = ref(null)

const prev = ref(null)
const next = ref(null)

const isMobile = ref(false)

const bookWidth = ref(0)

onMounted(() => {
  checkWindowWidth()
  const windowWidth = window.innerWidth
  const modalMaxWidth = 1024
  const modalPaddings = 20
  const modalWidth = Math.min(modalMaxWidth, windowWidth - modalPaddings * 2)
  const modalInnerPaddings = windowWidth < 768 ? 20 : (windowWidth < 1000 ? 35 : (windowWidth < 1200 ? 40 : 68))
  bookWidth.value = modalWidth - modalInnerPaddings * 2
})

const bookFormat = computed(() => {
  return bookFormatFromSizeMap[props.bookConfig.size]
})
const bookCover = computed(() => {
  return props.bookConfig.cover === BookCoverType.Hard ? 'Твёрдая обложка' : 'Экокожа'
})

const pageParams = computed(() => {
  return PagesParameters[props.bookConfig.size][props.bookConfig.variant]
})
const bookAspectRatio = ref(
  (pageParams.value[PageType.Front].width * 2) + ' / ' + pageParams.value[PageType.Front].height
)
const pageAspectRatio = ref(pageParams.value[PageType.Front].width + ' / ' + pageParams.value[PageType.Front].height)
const initialSlide = computed(() => {
  return isMobile.value ? 2 : 1
})

const pagesImageStyles = computed(() => {
  const styles: { [type in PageType]: { left: { [style: string]: string }, right: { [style: string]: string } } } = {
    [PageType.Front]: { left: {}, right: {} },
    [PageType.Page]: { left: {}, right: {} },
    [PageType.Back]: { left: {}, right: {} },
  }
  Object.values(PageType).forEach((pageType) => {
    const params = pageParams.value[pageType]
    const scale = (bookWidth.value / 2) / params.width
    styles[pageType].left = {
      'margin-top': -params.supplements.top * scale + 'px',
      'margin-left': -params.supplements.outher * scale + 'px',
      'height': (
        params.height +
        params.supplements.top +
        params.supplements.bottom
      ) * scale + 'px',
      'width': (
        params.width +
        params.supplements.inner +
        params.supplements.outher
      ) * scale + 'px',
      'object-fit': 'contain',
    }
    styles[pageType].right = {
      'margin-top': -params.supplements.top * scale + 'px',
      'margin-left': -params.supplements.inner * scale + 'px',
      'height': (
        params.height +
        params.supplements.top +
        params.supplements.bottom
      ) * scale + 'px',
      'width': (
        params.width +
        params.supplements.inner +
        params.supplements.outher
      ) * scale + 'px',
      'object-fit': 'contain',
    }
  })
  styles[PageType.Front].left.width = '0'
  styles[PageType.Front].right.width = bookWidth.value + 'px'
  styles[PageType.Back].left.width = '0'
  styles[PageType.Back].right.width = bookWidth.value + 'px'
  return styles
})

const checkWindowWidth = () => {
  isMobile.value = window.innerWidth <= 480
}

const recalculateAspectRatio = (swiper: { slides: HTMLElement[] }) => {
  nextTick(() => {
    swiper.slides.forEach((slide) => {
      if (slide.classList.contains('swiper-slide-active') && 'type' in slide.dataset) {
        bookAspectRatio.value = (pageParams.value[<PageType>slide.dataset.type].width * 2) +
          ' / ' +
          pageParams.value[<PageType>slide.dataset.type].height
        pageAspectRatio.value = pageParams.value[<PageType>slide.dataset.type].width +
          ' / ' +
          pageParams.value[<PageType>slide.dataset.type].height
      }
    })
  })
}

</script>

<template>
  <RModal :modal-size="ModalSize.PreviewDialog">
    <template #body>
      <div
        ref="photobookWrapRef"
        class="preview-photobook"
      >
        <div class="preview-photobook__head">
          <h2 class="color-main-black">
            {{ template?.name ?? 'Свой дизайн' }}
          </h2>

          <div class="preview-photobook__main">
            <AButton
              :button-style="ButtonStyle.Primary"
              class="preview-photobook__main_btn"
              @click="emit('createBook')"
            >
              Выбрать
            </AButton>

            <div class="preview-photobook__parameters">
              <p class="p-xl color-main-black">
                Параметры:
              </p>

              <p class="color-main-black">
                {{ BookFormatLabels[bookFormat] }}, {{ BookSizeLabels[bookConfig.size] }}, {{ bookCover }},
                {{ BookVariantTypeLabels[bookConfig.variant] }} + {{ BookSurfaceTypeLabels[bookConfig.surface] }} бумага
              </p>
            </div>

            <div class="preview-photobook__price-block">
              <span class="head3 color-main-black shrink-0">{{ basePrice }}&nbsp;&nbsp;₽</span>
              <span class="p-md">(за 20 страниц, + {{ extraPagePrice }} ₽ за&nbsp;дополнительный разворот)</span>
            </div>
          </div>
        </div>

        <swiper
          :modules="[Navigation]"
          :slides-per-view="1"
          :slides-per-group="1"
          :navigation="{
            prevEl: prev,
            nextEl: next,
          }"
          :initial-slide="initialSlide"
          :breakpoints="{ 480: { slidesPerView: 2, slidesPerGroup: 2 } }"
          class="preview-photobook__slider"
          :style="{ 'aspect-ratio': isMobile ? pageAspectRatio : bookAspectRatio }"
          @slide-change="recalculateAspectRatio"
        >
          <template v-if="template !== null">
            <template
              v-for="(page, index) in template.pages"
              :key="index"
            >
              <template v-if="page.type === PageType.Front">
                <swiper-slide
                  class="preview-photobook__slider_slide__empty"
                  :data-type="PageType.Front"
                />
                <swiper-slide
                  class="preview-photobook__slide-one"
                  :style="{ 'aspect-ratio': pageAspectRatio, 'width': bookWidth + 'px' }"
                  :data-type="PageType.Front"
                >
                  <ABaseImage
                    v-if="page.creating_image_link !== null"
                    :src="page.creating_image_link"
                    :alt="page.sort.toString()"
                    :style="pagesImageStyles[PageType.Front].right"
                  />
                </swiper-slide>
              </template>
              <template v-else-if="page.type === PageType.Back">
                <swiper-slide
                  class="preview-photobook__slide-one"
                  :style="{ 'aspect-ratio': pageAspectRatio, 'width': bookWidth + 'px' }"
                  :data-type="PageType.Back"
                >
                  <ABaseImage
                    v-if="page.creating_image_link !== null"
                    :src="page.creating_image_link"
                    :alt="page.sort.toString()"
                    :style="pagesImageStyles[PageType.Back].right"
                  />
                </swiper-slide>
                <swiper-slide
                  class="preview-photobook__slider_slide__empty"
                  :data-type="PageType.Back"
                />
              </template>
              <template v-else-if="page.sort === 1">
                <swiper-slide
                  class="preview-photobook__slider_slide"
                  :data-type="PageType.Page"
                />
                <swiper-slide
                  class="preview-photobook__slider_slide"
                  :data-type="PageType.Page"
                >
                  <ABaseImage
                    v-if="page.creating_image_link !== null"
                    :src="page.creating_image_link"
                    :alt="page.sort.toString()"
                    :style="pagesImageStyles[PageType.Page].right"
                  />
                </swiper-slide>
              </template>
              <template v-else>
                <swiper-slide
                  class="preview-photobook__slider_slide"
                  :data-type="PageType.Page"
                >
                  <ABaseImage
                    v-if="page.creating_image_link !== null"
                    :src="page.creating_image_link"
                    :alt="page.sort.toString()"
                    :style="
                      page.sort % 2 === 0 ? pagesImageStyles[PageType.Page].left : pagesImageStyles[PageType.Page].right
                    "
                  />
                </swiper-slide>
              </template>
            </template>
          </template>
          <!-- TODO: Предпросмотр для квадратного формата -->
          <template v-else>
            <swiper-slide class="preview-photobook__slider_slide">
              <img
                src="/images/upload-photos.webp"
                alt="Загрузите фото"
              >
            </swiper-slide>
            <swiper-slide class="preview-photobook__slider_slide">
              <img
                src="/images/choose-stickers.webp"
                alt="Выберите стикер"
              >
            </swiper-slide>
            <swiper-slide class="preview-photobook__slider_slide">
              <img
                src="/images/upload-photos.webp"
                alt="Загрузите фото"
              >
            </swiper-slide>
            <swiper-slide class="preview-photobook__slider_slide">
              <img
                src="/images/choose-stickers.webp"
                alt="Выберите стикер"
              >
            </swiper-slide>
          </template>
          <!-- TODO: Предпросмотр для панорамы -->
          <!--<template v-else>
            <swiper-slide class="preview-photobook__slider_slide">
              <img
                src="/images/upload-photos-panorama.webp"
                alt="Загрузите фото"
              >
            </swiper-slide>
            <swiper-slide class="preview-photobook__slider_slide">
              <img
                src="/images/choose-stickers-panorama.webp"
                alt="Выберите стикер"
              >
            </swiper-slide>
            <swiper-slide class="preview-photobook__slider_slide">
              <img
                src="/images/upload-photos-panorama.webp"
                alt="Загрузите фото"
              >
            </swiper-slide>
            <swiper-slide class="preview-photobook__slider_slide">
              <img
                src="/images/choose-stickers-panorama.webp"
                alt="Выберите стикер"
              >
            </swiper-slide>
          </template>-->
          <!-- TODO: Предпросмотр для квадратного формата -->
          <!--<template v-else>
            <swiper-slide class="preview-photobook__slider_slide">
              <img
                src="/images/upload-photos-portrait.webp"
                alt="Загрузите фото"
              >
            </swiper-slide>
            <swiper-slide class="preview-photobook__slider_slide">
              <img
                src="/images/choose-stickers-portrait.webp"
                alt="Выберите стикер"
              >
            </swiper-slide>
            <swiper-slide class="preview-photobook__slider_slide">
              <img
                src="/images/upload-photos-portrait.webp"
                alt="Загрузите фото"
              >
            </swiper-slide>
            <swiper-slide class="preview-photobook__slider_slide">
              <img
                src="/images/choose-stickers-portrait.webp"
                alt="Выберите стикер"
              >
            </swiper-slide>
          </template>-->
          <div
            ref="prev"
            class="swiper-button-prev"
          />
          <div
            ref="next"
            class="swiper-button-next"
          />
        </swiper>

        <p class="text-center p-md">
          Щелкните курсором по книге, чтобы перелистнуть&nbsp;страницу
        </p>
      </div>
    </template>
  </RModal>
</template>

<style lang="scss" scoped>
.preview-photobook {
  @include breakpoints(lg, max) {
    padding-top: rem(16px);
  }

  @include breakpoints(md, max) {
    padding-top: 0;
  }

  &__head {
    display: flex;
    justify-content: space-between;
    gap: rem(32px);
    margin-bottom: rem(32px);

    h2 {
      @include breakpoints(md, max) {
        padding-right: rem(48px);
      }
    }

    @include breakpoints(md, max) {
      flex-direction: column;
      margin-bottom: rem(24px);
    }
  }

  &__main {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: rem(32px);
    min-width: rem(335px);
    width: rem(335px);

    @include breakpoints(md, max) {
      width: 100%;
      align-items: flex-start;
      gap: rem(24px);
      min-width: 0;
    }

    &_btn {
      width: rem(183px);

      @include breakpoints(md, max) {
        order: 1;
        width: rem(178px);
      }
    }
  }

  &__parameters {
    display: flex;
    flex-direction: column;
    gap: rem(8px);
    align-items: flex-end;
    text-align: right;

    @include breakpoints(md, max) {
      align-items: flex-start;
      text-align: left;
      max-width: rem(334px);
    }
  }

  &__price-block {
    display: flex;
    align-items: center;
    gap: rem(24px);
    justify-content: flex-end;
    text-align: left;

    & span:last-child {
      max-width: rem(200px);

      @include breakpoints(md, max) {
        max-width: 100%;
      }
    }

    @include breakpoints(md, max) {
      flex-direction: column;
      align-items: flex-start;
      gap: rem(16px);
    }
  }

  &__slide-one {
    width: 100% !important;
    margin: auto;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  &__slider {
    width: 100%;
    background-color: $color-main-white;
    margin-bottom: rem(32px);

    @include breakpoints(md, max) {
      margin-bottom: rem(24px);
    }

    @include breakpoints(sm, max) {
      margin-bottom: rem(16px);
    }

    &_slide {
      overflow: hidden;

      &__empty {
        width: 0 !important;
      }

      &:nth-child(odd) {
        box-shadow: $box-shadow-2;

        @include breakpoints(sm, max) {
          box-shadow: none;
        }
      }

      &:nth-child(even) {
        box-shadow: $box-shadow-3;
        @include border-radius(0 0 70px 0);

        @include breakpoints(sm, max) {
          box-shadow: none;
          border-radius: none;
        }
      }

      @include breakpoints(sm, max) {
        box-shadow: $box-shadow-3;
        @include border-radius(0 0 70px 0);
      }

      & img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .swiper-button-prev,
    .swiper-button-next {
      position: absolute;
      height: 100%;
      width: 50%;
      opacity: 0;
      top: 0;
      z-index: 10;
      cursor: pointer;

      &.swiper-button-disabled {
        cursor: default;
      }
    }

    .swiper-button-next {
      right: 0;
    }
  }
}
</style>

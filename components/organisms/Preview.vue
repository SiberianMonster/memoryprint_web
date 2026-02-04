<script lang="ts" setup>
import RSpine from '~/components/organs/editor/Spine.vue'
import MPaginationBook from '~/components/molecules/pagination/PaginationBook.vue'
import ABaseImage from '~/components/atoms/BaseImage.vue'
import OLoadingPhotobook from '~/components/organisms/LoadingPhotobook.vue'
import { useBookStore } from '~/store/book'
import { PagesParameters } from '~/static/types/editor'
import {
  PageType,
  MAX_EDITOR_HEIGHT,
  SUM_HEIGHT_STATIC_ELEMENTS,
  BookSize,
  BookVariantType,
} from '~/static/enums/book'
import { generatePagePreview, generatePageImage } from '~/utils/FabricHelper'

interface Props {
  id: number
}

const props = defineProps<Props>()

const bookStore = useBookStore()
const {
  activeSpread,
  activeSpreadIndex,
  book,
  activePageId,
  spreads,
} = storeToRefs(bookStore)

const bookHeight = ref(MAX_EDITOR_HEIGHT)
const pageWidth = computed(() => {
  const params = book.value === null ?
    PagesParameters[BookSize.Horizontal][BookVariantType.Premium] :
    PagesParameters[book.value.size][book.value.variant]
  const widthHeightRatio = params[activeSpread.value.left.type].width / params[activeSpread.value.left.type].height
  return bookHeight.value * widthHeightRatio + 'px'
})

const dataLoaded = ref(false)

onServerPrefetch(() => {
  bookStore.loadBook(props.id)
})

onMounted(async () => {
  await bookStore.loadBook(props.id)
  if (book.value !== null) {
    startPagesImagesChecking()
    bookHeight.value = Math.min(window.innerHeight - SUM_HEIGHT_STATIC_ELEMENTS, MAX_EDITOR_HEIGHT)
    book.value.pages.forEach((page, index) => {
      if (page.preview_image_link === null && page.data !== null) {
        waitPageImageLoaded(page.page_id)
        generatePagePreview(page, bookParams.value[page.type], (preview) => {
          generatePageImage(page, bookParams.value[page.type], (image) => {
            if (book.value === null) {
              return
            }
            book.value.pages[index].creating_image_link = preview
            book.value.pages[index].preview_image_link = image
            finishPageImageGenerating(page.page_id)
          })
        })
      }
    })
    finishPagesImagesChecking()
  }
})

let pagesImageCheckingFinished = false
const pagesToSave: number[] = []
const waitingPagesLoaded: { [page_id: number]: boolean } = {}
const startPagesImagesChecking = () => {
  pagesImageCheckingFinished = false
}
const finishPagesImagesChecking = () => {
  pagesImageCheckingFinished = true
  finishPageImageGenerating()
}
const waitPageImageLoaded = (pageId: number) => {
  waitingPagesLoaded[pageId] = true
}
const finishPageImageGenerating = (pageId?: number) => {
  if (pageId && pageId in waitingPagesLoaded) {
    delete waitingPagesLoaded[pageId]
    pagesToSave.push(pageId)
  }
  if (pagesImageCheckingFinished) {
    if (pagesToSave.length > 0) {
      bookStore.savePagesImages(pagesToSave).then(() => {
        dataLoaded.value = true
      })
    } else {
      dataLoaded.value = true
    }
  }
}

const bookParams = computed(() => {
  if (book.value !== null) {
    return PagesParameters[book.value.size][book.value.variant]
  }
  return PagesParameters[BookSize.Horizontal][BookVariantType.Premium]
})
const activeSpreadParams = computed(() => {
  if (book.value !== null) {
    return PagesParameters[book.value.size][book.value.variant][activeSpread.value.left.type]
  }
  return PagesParameters[BookSize.Horizontal][BookVariantType.Premium][PageType.Front]
})

const rightPageImageStyles = computed(() => {
  const scale = (book.value !== null) ? bookHeight.value / activeSpreadParams.value.height : 1
  return {
    'margin-top': -activeSpreadParams.value.supplements.top * scale + 'px',
    'margin-left': -activeSpreadParams.value.supplements.inner * scale + 'px',
    'height': (
      activeSpreadParams.value.height +
      activeSpreadParams.value.supplements.top +
      activeSpreadParams.value.supplements.bottom
    ) * scale + 'px',
    'width': (
      activeSpreadParams.value.width +
      activeSpreadParams.value.supplements.inner +
      activeSpreadParams.value.supplements.outher
    ) * scale + 'px',
    'object-fit': 'contain',
  }
})

const leftPageImageStyles = computed(() => {
  const scale = (book.value !== null) ? bookHeight.value / activeSpreadParams.value.height : 1
  return {
    'margin-top': -activeSpreadParams.value.supplements.top * scale + 'px',
    'margin-left': -activeSpreadParams.value.supplements.outher * scale + 'px',
    'height': (
      activeSpreadParams.value.height +
      activeSpreadParams.value.supplements.top +
      activeSpreadParams.value.supplements.bottom
    ) * scale + 'px',
    'width': (
      activeSpreadParams.value.width +
      activeSpreadParams.value.supplements.inner +
      activeSpreadParams.value.supplements.outher
    ) * scale + 'px',
    'object-fit': 'contain',
  }
})

const setPrevPage = () => {
  const newSort = activeSpread.value.left.sort - 1
  const newPage = book.value?.pages.find((page) => {
    return page.sort === newSort
  })
  if (newPage !== undefined) {
    activePageId.value = newPage.page_id
  }
}

const setNextPage = () => {
  const newSort = (activeSpread.value.right ? activeSpread.value.right.sort : activeSpread.value.left.sort) + 1
  const newPage = book.value?.pages.find((page) => {
    return page.sort === newSort
  })
  if (newPage !== undefined) {
    activePageId.value = newPage.page_id
  }
}

</script>

<template>
  <div
    v-if="book !== null && dataLoaded"
    class="preview"
  >
    <div class="book-container">
      <div
        class="book"
        style="width: 100%;"
        :style="{ 'height': bookHeight + 'px' }"
      >
        <template v-if="activeSpread.left.type === PageType.Front">
          <div class="book__spine">
            <RSpine
              :link="book.preview_spine_link"
              :params="activeSpreadParams"
            />
          </div>
          <div
            class="book__single-page book__page"
            :style="{ width: pageWidth }"
          >
            <div class="canvas-container">
              <ABaseImage
                v-if="activeSpread.left.preview_image_link !== null"
                :src="activeSpread.left.preview_image_link"
                :style="rightPageImageStyles"
                alt="Front page"
              />
            </div>
          </div>
        </template>

        <!-- задняя обложка -->

        <div
          v-else-if="activeSpread.left.type === PageType.Back"
          class="book__single-page book__page"
          :style="{ width: pageWidth }"
        >
          <div class="canvas-container">
            <ABaseImage
              v-if="activeSpread.left.preview_image_link !== null"
              :src="activeSpread.left.preview_image_link"
              :style="leftPageImageStyles"
              alt="Front page"
            />
          </div>
        </div>

        <!-- две страницы с внутренней обложкой -->

        <template v-else-if="activeSpread.left.sort === 1">
          <div
            class="book__left book__page"
            :style="{ width: pageWidth }"
          >
            <div
              ref="leftPlug"
              class="flex h-100"
            >
              <p class="m-auto color-text-secondary text-center">
                Внутренняя обложка<br>
                не редактируется
              </p>
            </div>
          </div>
          <div
            class="book__right book__page"
            :style="{ width: pageWidth }"
          >
            <div class="canvas-container">
              <ABaseImage
                v-if="activeSpread.left.preview_image_link !== null"
                :src="activeSpread.left.preview_image_link"
                :style="rightPageImageStyles"
                alt="Front page"
              />
            </div>
          </div>
        </template>

        <!-- две страницы -->

        <template v-else-if="activeSpread.right">
          <div
            class="book__left book__page"
            :style="{ width: pageWidth }"
          >
            <div class="canvas-container">
              <ABaseImage
                v-if="activeSpread.left.preview_image_link !== null"
                :src="activeSpread.left.preview_image_link"
                :style="leftPageImageStyles"
                alt="Front page"
              />
            </div>
          </div>
          <div
            class="book__right book__page"
            :style="{ width: pageWidth }"
          >
            <div class="canvas-container">
              <ABaseImage
                v-if="activeSpread.right.preview_image_link !== null"
                :src="activeSpread.right.preview_image_link"
                :style="rightPageImageStyles"
                alt="Front page"
              />
            </div>
          </div>
        </template>

        <MPaginationBook
          :spreads="spreads"
          :active-spread-index="activeSpreadIndex"
          class="book__pagination"
          @prev="setPrevPage"
          @next="setNextPage"
        />
      </div>
    </div>
  </div>
  <OLoadingPhotobook v-else />
</template>

<style lang="scss" scoped>
.preview {
  display: flex;
  height: calc(100vh - 97px);
}

.gluing {
  z-index: 6;
  position: absolute;
  left: calc(50% - 4px);
  width: rem(7px);
  height: 100%;
  background-color: rgba(192, 23, 81, 0.2);

  &__text {
    position: absolute;
    top: 0;
    left: 0;
    padding: rem(8px);
    width: 100%;
    height: rem(35px);
    background: $color-main-primary;
    text-align: center;
    @extend .p-lg;
    color: $color-main-white;
  }
}

.book-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  height: 100%;
  padding: rem(59px);
  background-color: $color-background-1;
  overflow: hidden;
  position: relative;

  @media (min-width: 1200px) and (max-width: 1919px) {
    overflow-x: auto;
    align-items: flex-start;
  }
}

.book {
  display: flex;
  position: relative;
  justify-content: center;
  max-height: rem(612px);

  &__page {
    // width: 50%;
    height: 100%;
    position: relative;
    background-color: $color-main-white;

    .canvas-container {
      height: 100%;
      overflow: hidden;
      position: relative;
      z-index: 5;
    }

    &::before {
      position: absolute;
      display: none;
      content: "";
      top: -3px;
      left: -3px;
      right: -3px;
      bottom: -3px;
      border: 3px solid $color-main-primary;
      @include border-radius(3px);
    }
  }

  &__left {
    box-shadow: $box-shadow-2;
    position: relative;

    &::after {
      content: "";
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      border-right: 1px solid $color-border;
      z-index: 1;
    }

    &.book__page_active {
      &::before {
        display: block;
        border-right: none;
        right: 0;
      }
    }
  }

  &__right {
    box-shadow: $box-shadow-3;

    &.book__page_active {
      &::before {
        display: block;
        border-left: none;
        left: 0;
      }
    }
  }

  &__single-page {
    box-shadow: $box-shadow-1;

    &.book__page_active {
      &::before {
        display: block;
      }
    }
  }

  &__spine {
    // width: rem(30px);
    height: 100%;
    margin-right: rem(8px);
    background-color: $color-main-white;
    box-shadow: $box-shadow-1;
  }

  &__pagination {
    z-index: 6;
    position: absolute;
    bottom: 0;
    transform: translateY(calc(100% + rem(24px)));
  }
}
</style>

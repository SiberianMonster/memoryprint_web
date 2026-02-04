<script setup lang="ts">
import AIconHint from '~/components/atoms/icons/Hint.vue'
import AIconPhoto from '~/components/atoms/icons/Photo.vue'
import AIconLayouts from '~/components/atoms/icons/Layouts.vue'
import AIconBackgrounds from '~/components/atoms/icons/Backgrounds.vue'
import AIconDecor from '~/components/atoms/icons/Decor.vue'
import AIconText from '~/components/atoms/icons/Text.vue'
import AIconClose from '~/components/atoms/icons/Close.vue'
import ATab from '~/components/atoms/Tab.vue'
import MIconText from '~/components/molecules/IconText.vue'
import AIconTrash from '~/components/atoms/icons/Trash.vue'
import AIconRedo from '~/components/atoms/icons/Redo.vue'
import AIconAdd from '~/components/atoms/icons/Add.vue'
import AIconUndo from '~/components/atoms/icons/Undo.vue'
import AIconCaretDown from '~/components/atoms/icons/AccordionCaretDown.vue'
import RPhoto from '~/components/organs/editor/Photo.vue'
import RText from '~/components/organs/editor/Text.vue'
import MPaginationBook from '~/components/molecules/pagination/PaginationBook.vue'
import RLayouts from '~/components/organs/editor/Layouts.vue'
import RBackgrounds from '~/components/organs/editor/Backgrounds.vue'
import RDecor from '~/components/organs/editor/Decor.vue'
import RSpread from '~/components/organs/editor/Spread.vue'
import RModalAuthorization from '~/components/organs/modals/Authorization.vue'
import RPagesList from '~/components/organs/editor/PagesList.vue'
import RModalVideo from '~/components/organs/modals/Video.vue'
import RModalSaveDesign from '~/components/organs/modals/SaveDesign.vue'
import RPublishWarning from '~/components/organs/modals/PublishWarning.vue'
import RImageCompressor from '~/components/organs/editor/ImageCompressor.vue'
import OLoadingPhotobook from '~/components/organisms/LoadingPhotobook.vue'
import { BackgroundType, EditorTab, ObjectType } from '~/static/enums/editor'
import { useAuth } from '~/store/account/auth'
import { openModal, closeModal } from 'jenesius-vue-modal'
import { useLayoutsStore } from '~/store/layouts'
import { CanvasData, PagesParameters } from '~/static/types/editor'
import { useBookStore } from '~/store/book'
import { ChangedPageData } from '~/utils/editor/steps/changed-page-data.class'
import { BookConfig, bookLinksSet, Page, templateLinksSet } from '~/static/types/book'
import { swapPages, sortSpreads } from '~/utils/SortingHelper'
import { vOnClickOutside } from '@vueuse/components'
import {
  BookSize,
  PageType,
  MAX_EDITOR_HEIGHT,
  SUM_HEIGHT_STATIC_ELEMENTS,
  MIN_PAGE_COUNT_FOR_DELETION,
  BOOK_CONFIG_COOKIES_NAME,
  DEFAULT_SPREAD_PAGE_COUNT,
  BookVariantType,
  BookTemplateCategory,
  BookCoverType,
} from '~/static/enums/book'
import { PageAdded } from '~/utils/editor/steps/page-added.class'
import { PageRemoved } from '~/utils/editor/steps/page-removed.class'
import { PageCloned } from '~/utils/editor/steps/page-cloned.class'
import { RemoveDefaultImageFromPages, WaitingData, runCallbackAfterWaitingDataLoaded } from '~/utils/Helpers'
import { PopupState } from '~/static/enums/components/popup'

const userStore = useAuth()
const { isAuth, isAdmin } = storeToRefs(userStore)

const layoutsStore = useLayoutsStore()

const bookStore = useBookStore()
const {
  activeSpread,
  activeSpreadIndex,
  book,
  activePageId,
  steps,
  currentStep,
  spreads,
  usedPhotoIds,
} = storeToRefs(bookStore)

const bookLoaded = ref(true)
const bookLoading = ref<WaitingData<undefined>>({
  callbackData: undefined,
  waitingData: {},
  allDataExecuted: false,
  callback: () => {
    bookLoaded.value = true
  },
})

const route = useRoute()

const bookHeight = ref(MAX_EDITOR_HEIGHT)
const bookWidth = computed(() => {
  const params = book.value === null ?
    PagesParameters[BookSize.Horizontal][BookVariantType.Premium] :
    PagesParameters[book.value.size][book.value.variant]
  const widthHeightRatio = params[activeSpread.value.left.type].width / params[activeSpread.value.left.type].height
  return bookHeight.value * widthHeightRatio * 2
})

const spreadRef: Ref = ref(null)

const gluingError = ref(false)

const { $listen, $off } = useNuxtApp()
const { $event } = useNuxtApp()

onServerPrefetch(() => {
  bookLoaded.value = !isAuth.value || route.params.id === undefined
  if (isAuth.value && route.params.id !== undefined && (<string>route.params.id).length !== 0) {
    bookStore.linksSet = isAdmin.value ? templateLinksSet : bookLinksSet
    bookStore.loadBook(parseInt(<string>route.params.id))
  }
})

onMounted(async () => {
  bookLoading.value.waitingData = {}
  bookLoading.value.allDataExecuted = false

  if (!isAuth.value) {
    bookLoaded.value = true
    const authorizationModal = await openModal(RModalAuthorization, { canBeClosed: false })
    authorizationModal.on('authenticated', async () => {
      if (route.params.id !== undefined && (<string>route.params.id).length !== 0) {
        bookStore.loadBook(parseInt(<string>route.params.id))
      } else {
        closeModal()
        createBook()
      }
    })
  }

  bookHeight.value = Math.min(window.innerHeight - SUM_HEIGHT_STATIC_ELEMENTS, MAX_EDITOR_HEIGHT)
  if (route.params.id !== undefined && (<string>route.params.id).length !== 0) {
    bookLoaded.value = false
    bookStore.linksSet = isAdmin.value ? templateLinksSet : bookLinksSet
    bookStore.loadBook(parseInt(<string>route.params.id)).then(() => {
      if (book.value === null) {
        useRouter().push('/editor')
        return
      }
      book.value.pages.forEach((page) => {
        bookLoading.value.waitingData[page.page_id] = true
      })
      nextTick(() => {
        if (spreadRef.value !== null) {
          bookLoading.value.waitingData.canvas = true
          spreadRef.value.init(true, () => {
            delete bookLoading.value.waitingData.canvas
            runCallbackAfterWaitingDataLoaded(bookLoading.value)
          })
        }
        if (activeTabRef.value !== null) {
          activeTabRef.value.init()
        }
        bookLoading.value.allDataExecuted = true
        runCallbackAfterWaitingDataLoaded(bookLoading.value)
      })
    })
  } else {
    bookLoaded.value = true
    createBook()
  }
  $listen('editor:publish', publishProject)
})

const createBook = async () => {
  const bookConfigRaw = useCookie<BookConfig | null>(BOOK_CONFIG_COOKIES_NAME)
  if (bookConfigRaw.value) {
    if (isAdmin.value) {
      bookStore.linksSet = templateLinksSet
      const bookConfig: BookConfig = bookConfigRaw.value
      const modal = await openModal(RModalSaveDesign)
      modal.on('create', async (payload: { name: string, category: BookTemplateCategory }) => {
        bookStore.createTemplate(bookConfig.size, bookConfig.variant, payload.name, payload.category)
          .then(async (value: number | void) => {
            closeModal()
            useRouter().push('/editor/' + value)
          })
      })
    } else {
      bookStore.linksSet = bookLinksSet
      const bookConfig: BookConfig = bookConfigRaw.value
      bookStore.createBook(bookConfig).then(async (value: number) => {
        await bookStore.loadBook(value)
        if (book.value !== null && bookConfigRaw.value && bookConfigRaw.value.templateId !== null) {
          RemoveDefaultImageFromPages(book.value.pages)
          await bookStore.saveAllPages()
        }
        useRouter().push('/editor/' + value)
      })
    }
  } else {
    useRouter().push('/')
  }
}

const loadBookAfterAllPagesGenerated = (pageId: number) => {
  delete bookLoading.value.waitingData[pageId]
  runCallbackAfterWaitingDataLoaded(bookLoading.value)
}

onBeforeUnmount(() => {
  $off('editor:publish', publishProject)
})

const publishProject = async () => {
  if (book.value === null) {
    return
  }
  let hasEmptyPages = false
  let hasPluggedPhotos = false
  for (let i = 0; i < book.value.pages.length; i++) {
    if (hasEmptyPages && hasPluggedPhotos) {
      break
    }
    if (book.value.pages[i].data === null) {
      hasEmptyPages = true
      continue
    }
    const pageData: CanvasData = JSON.parse(<string>book.value.pages[i].data)
    for (let j = 0; j < pageData.objects.length; j++) {
      if (pageData.objects[j].type === ObjectType.Photo && JSON.parse(pageData.objects[j].data).isPlugged) {
        hasPluggedPhotos = true
        break
      }
    }
  }

  const publish = () => {
    const callback = (result?: boolean) => {
      if (result && !isAdmin.value) {
        useRouter().push('/cart')
      }
    }

    if (isAdmin.value) {
      bookStore.publish().then(callback)
    } else {
      bookStore.addToCart().then(callback)
    }
    closeModal()
  }

  if (hasEmptyPages || hasPluggedPhotos) {
    const modal = await openModal(RPublishWarning, { hasEmptyPages, hasPluggedPhotos })
    modal.on('click-apply', publish)
    modal.on('click-denied', closeModal)
  } else {
    publish()
  }
}

const currentPage = computed<Page>(() => {
  return <Page>Object.values(activeSpread.value).find((page) => {
    return page.page_id === activePageId.value
  })
})

const currentPageData = computed<CanvasData>(() => {
  return currentPage.value.data ? JSON.parse(currentPage.value.data) : { objects: [] }
})

const isCurrentSpreadGluing = computed<boolean>(() => {
  return book.value !== null &&
    book.value.variant === BookVariantType.Standard &&
    activeSpreadIndex.value === Math.trunc(spreads.value.length / 2)
})

const isActiveSpreadCanBeDeleted = computed(() => {
  return book.value !== null &&
    activeSpread.value.right !== undefined &&
    book.value.pages.length >= MIN_PAGE_COUNT_FOR_DELETION
})

const isActiveSpreadCanBeCloned = computed(() => {
  return activeSpread.value.right !== undefined
})

/** ACTIONS WITH VISUAL DISPLAY */

const showAddSpreadMenu = ref(false)
const toggleAddSpreadMenu = () => {
  showAddSpreadMenu.value = !showAddSpreadMenu.value
}

const activeTabRef: Ref = ref(null)
const activeTab = ref<EditorTab | undefined>(EditorTab.Photos)
const setActiveTab = (tab: EditorTab | undefined) => {
  activeTab.value = tab
  nextTick(() => {
    if (activeTabRef.value !== null) {
      activeTabRef.value.init()
    }
  })
}

/** ACTIONS WITH PAGES */

const setActivePage = async (pageId: number) => {
  if (activePageId.value === pageId) {
    return
  }

  const pagesToSave = [ activeSpread.value.left.page_id ]
  if (activeSpread.value.right !== undefined) {
    pagesToSave.push(activeSpread.value.right.page_id)
  }
  bookStore.savePagesImages(pagesToSave)

  const oldActiveSpreadIndex = activeSpreadIndex.value
  activePageId.value = pageId
  nextTick(() => {
    if (activeSpreadIndex.value !== oldActiveSpreadIndex) {
      spreadRef.value.init()
    }
  })
}

const setPrevPage = () => {
  const newSort = currentPage.value.sort - 1
  const newPage = book.value?.pages.find((page) => {
    return page.sort === newSort
  })
  if (newPage !== undefined) {
    setActivePage(newPage.page_id)
  }
}

const setNextPage = () => {
  const newSort = currentPage.value.sort + 1
  const newPage = book.value?.pages.find((page) => {
    return page.sort === newSort
  })
  if (newPage !== undefined) {
    setActivePage(newPage.page_id)
  }
}

const sortSpreadsHandler = (oldSpreadIndex: number, newSpreadIndex: number) => {
  if (book.value === null) {
    return
  }
  bookStore.addStep(sortSpreads(spreads.value, book.value.pages, oldSpreadIndex, newSpreadIndex))
}

const swapPagesHandler = (firstPageId: number, secondPageId: number) => {
  if (book.value === null) {
    return
  }
  bookStore.addStep(swapPages(book.value.pages, firstPageId, secondPageId))
  const isSwappedActivePages = (
    activeSpread.value.left.page_id === firstPageId ||
    activeSpread.value.right?.page_id === firstPageId ||
    activeSpread.value.left.page_id === secondPageId ||
    activeSpread.value.right?.page_id === secondPageId
  )
  nextTick(() => {
    if (isSwappedActivePages) {
      spreadRef.value.init()
    }
  })
}

/** ACTIONS WITH CHANGING PAGE DATA STEPS */

const saveSpine = (previewDataUrl: string, creatingDataUrl: string, isPreview: boolean) => {
  if (book.value === null) {
    return
  }

  book.value.preview_spine_link = previewDataUrl
  book.value.creating_spine_link = creatingDataUrl
  if (!isPreview) {
    bookStore.saveSpine()
  }
}

const addChangingDataStep = async (pageId: number, prevData: Page[], newData: Page[], isCover: boolean) => {
  await bookStore.addStep(new ChangedPageData(pageId, prevData, newData))
  if (pageId !== activePageId.value) {
    setActivePage(pageId)
  }
  if (isCover) {
    bookStore.savePagesImages(prevData.map((page) => {
      return page.page_id
    }))
  }
}

const prevStep = () => {
  if (spreadRef.value !== null) {
    bookStore.prevStep(() => {
      spreadRef.value.init(false)
    })
  }
}

const nextStep = () => {
  if (spreadRef.value !== null) {
    bookStore.nextStep(() => {
      spreadRef.value.init(false)
    })
  }
}

/** ACTIONS WITH CANVAS ON LEFT PANEL */

const addText = () => {
  spreadRef.value.addText()
}

const createLayout = (countImages: number) => {
  if (book.value === null) {
    return
  }
  spreadRef.value.exportActivePageAsLayout((canvasData: {
    data: CanvasData
    previewUrl: string
  }) => {
    layoutsStore.createLayout(canvasData.previewUrl, canvasData.data, countImages)
  })
}

const applyLayout = (data: CanvasData) => {
  spreadRef.value.applyLayout(data)
}

const changeActiveObject = (props: object, isPreview: boolean) => {
  spreadRef.value.changeActiveObject(props, isPreview)
}

const changeBackground = (type: BackgroundType, value: string, isPreview: boolean) => {
  spreadRef.value.applyBackground(type, value, isPreview)
}

/** ACTIONS WITH SPRED ON TOP EDITOR PANEL */

const addSpread = () => {
  let pages = []

  if (activeSpread.value.right === undefined) {
    if (activeSpread.value.left.type === PageType.Back) {
      pages = Object.values(spreads.value[activeSpreadIndex.value - 1]).map((page) => {
        return {
          sort: page.sort + DEFAULT_SPREAD_PAGE_COUNT,
        }
      })
    } else {
      const spread = spreads.value.find((spread) => {
        return spread.right !== undefined
      })!
      pages = Object.values(spread).map((page) => {
        return {
          sort: page.sort,
        }
      })
    }
  } else {
    pages = Object.values(activeSpread.value).map((page) => {
      return {
        sort: page.sort + DEFAULT_SPREAD_PAGE_COUNT,
      }
    })
  }
  bookStore.addStep(new PageAdded(pages))
  nextTick(() => {
    spreadRef.value.init()
  })
}

const cloneActiveSpread = () => {
  if (activeSpread.value.left !== undefined && activeSpread.value.right !== undefined) {
    bookStore.addStep(new PageCloned(activeSpread.value))
    nextTick(() => {
      spreadRef.value.init()
    })
  }
}

const removeActiveSpread = () => {
  if (
    book.value !== null &&
      activeSpread.value.left !== undefined &&
      activeSpread.value.right !== undefined &&
      book.value.pages.length >= MIN_PAGE_COUNT_FOR_DELETION
  ) {
    let pageId: number
    if (spreads.value[activeSpreadIndex.value + 1] !== undefined) {
      pageId = spreads.value[activeSpreadIndex.value + 1].left.page_id
    } else {
      pageId = spreads.value[activeSpreadIndex.value - 1].left.page_id
    }

    bookStore.addStep(new PageRemoved(activeSpread.value))

    activePageId.value = pageId

    nextTick(() => {
      spreadRef.value.init()
    })
  }
}

const teleportElement = ref<HTMLElement | null>(null)
const isTeleportVisible = ref(false)
const showTeleportBlock = (image: HTMLImageElement, link: string) => {
  isTeleportVisible.value = true
  nextTick(() => {
    if (teleportElement.value !== null) {
      const { width, top, left, height } = image.getBoundingClientRect()
      const imageTeleport = teleportElement.value.querySelector('img')
      if (imageTeleport !== null) {
        imageTeleport.src = link
        imageTeleport.className = 'full-image'
        imageTeleport.style.left = left + width + 20 + 'px'
        imageTeleport.style.visibility = 'hidden'
        imageTeleport.onload = () => {
          const teleportImageHeight = imageTeleport.getBoundingClientRect().height
          const imagePositionTop = top + (height / 2) - (teleportImageHeight / 2)
          if ((imagePositionTop + teleportImageHeight) > window.innerHeight) {
            imageTeleport.style.top = window.innerHeight - teleportImageHeight - 20 + 'px'
          } else {
            imageTeleport.style.top = imagePositionTop + 'px'
          }
          imageTeleport.style.visibility = 'visible'
          if (imageTeleport.parentElement) {
            imageTeleport.parentElement.style.position = 'relative'
          }
        }
      }
    }
  })
}
const closeTeleportBlock = () => {
  isTeleportVisible.value = false
}
const showGluingError = () => {
  $event('popup:show', {
    title: 'Возможно искажение при печати',
    message: 'При печати фотокниги Стандарт возможно искажение изображения в месте' +
             'склейки разворота. Для печати изображения по центру страницы советуем выбрать фотокнигу Премиум',
    state: PopupState.Error,
  })
}
</script>

<template>
  <OLoadingPhotobook v-if="!bookLoaded" />
  <div
    v-show="bookLoaded"
    class="editor"
  >
    <nav class="tabs prevent_unselection">
      <ATab
        name="ФОТО"
        :selected="activeTab === EditorTab.Photos"
        @click="setActiveTab(EditorTab.Photos)"
      >
        <AIconPhoto class="icon-size-32" />
      </ATab>
      <ATab
        name="МАКЕТЫ"
        :selected="activeTab === EditorTab.Layouts"
        @click="setActiveTab(EditorTab.Layouts)"
      >
        <AIconLayouts class="icon-size-32" />
      </ATab>
      <ATab
        name="ФОНЫ"
        :selected="activeTab === EditorTab.Backgrounds"
        @click="setActiveTab(EditorTab.Backgrounds)"
      >
        <AIconBackgrounds class="icon-size-32" />
      </ATab>
      <ATab
        name="ДЕКОР"
        :selected="activeTab === EditorTab.Decorations"
        @click="setActiveTab(EditorTab.Decorations)"
      >
        <AIconDecor class="icon-size-40" />
      </ATab>
      <ATab
        name="ТЕКСТ"
        :selected="activeTab === EditorTab.Text"
        @click="setActiveTab(EditorTab.Text)"
      >
        <AIconText class="icon-size-32" />
      </ATab>

      <button
        class="text-center mt-auto mb-24 pt-24"
        @click.prevent="useRouter().push('/customer-support')"
      >
        <AIconHint class="color-text-primary" />
      </button>
      <button
        class="p-md color-main-primary mb-24 text-center"
        @click="openModal(RModalVideo)"
      >
        Обзор
      </button>
    </nav>

    <div
      v-if="activeTab !== undefined"
      class="tab-content prevent_unselection"
      :style="{ width: '276px' }"
    >
      <button
        class="tab-content__close"
        @click="setActiveTab(undefined)"
      >
        <AIconClose />
      </button>
      <RPhoto
        v-if="activeTab === EditorTab.Photos"
        ref="activeTabRef"
        :used-photo-ids="usedPhotoIds"
        @image-mouseover="showTeleportBlock"
        @image-mouseout="closeTeleportBlock"
      />
      <RLayouts
        v-else-if="activeTab === EditorTab.Layouts"
        ref="activeTabRef"
        :is-admin-mode="isAdmin ?? false"
        :size="book?.size ?? BookSize.Horizontal"
        :variant="book?.variant ?? BookVariantType.Standard"
        :is-cover-selected="currentPage.type === PageType.Front || currentPage.type === PageType.Back"
        @create-layout="createLayout"
        @apply-layout="applyLayout"
        @image-mouseover="showTeleportBlock"
        @image-mouseout="closeTeleportBlock"
      />
      <RBackgrounds
        v-else-if="activeTab === EditorTab.Backgrounds"
        ref="activeTabRef"
        :background-type="currentPageData.backgroundType"
        :value="currentPageData.background"
        @change-background="(type: BackgroundType, value: string) => changeBackground(type, value, false)"
        @input-background="(type: BackgroundType, value: string) => changeBackground(type, value, true)"
        @image-mouseover="showTeleportBlock"
        @image-mouseout="closeTeleportBlock"
      />
      <RDecor
        v-else-if="activeTab === EditorTab.Decorations"
        ref="activeTabRef"
        @image-mouseover="showTeleportBlock"
        @image-mouseout="closeTeleportBlock"
      />
      <RText
        v-else-if="activeTab === EditorTab.Text"
        @add-text="addText"
        @change="changeActiveObject($event, false)"
        @input="changeActiveObject($event, true)"
      />
    </div>

    <div class="delimiter">
      <span class="delimiter__item" />
      <span class="delimiter__item" />
    </div>

    <div class="book-container">
      <nav class="book-container__nav prevent_unselection">
        <MIconText
          :disabled="!isActiveSpreadCanBeDeleted"
          name="Удалить страницу"
          @click="removeActiveSpread"
        >
          <template #icon_left>
            <AIconTrash class="icon-size-24" />
          </template>
        </MIconText>
        <MIconText
          :disabled="currentStep === 0"
          name="Отменить действие"
          @click="prevStep"
        >
          <template #icon_left>
            <AIconUndo class="icon-size-24" />
          </template>
        </MIconText>
        <MIconText
          :disabled="currentStep === steps.length"
          name="Повторить действие"
          @click="nextStep"
        >
          <template #icon_left>
            <AIconRedo class="icon-size-24" />
          </template>
        </MIconText>
        <div class="relative">
          <MIconText
            @click="toggleAddSpreadMenu"
            v-on-click-outside="() => { showAddSpreadMenu = false }"
            name="Добавить страницу"
          >
            <template #icon_left>
              <AIconAdd class="icon-size-24" />
            </template>

            <template #icon_right>
              <AIconCaretDown class="icon-size-24" />
            </template>
          </MIconText>
          <div
            class="pop-up"
            :class="{ 'pop-up_open': showAddSpreadMenu }"
          >
            <button
              :disabled="!isActiveSpreadCanBeCloned"
              class="text-center custom-link"
              @click="cloneActiveSpread"
            >
              Создать копию
            </button>
            <button
              class="text-center custom-link"
              @click="addSpread"
            >
              Чистый разворот
            </button>
          </div>
        </div>
      </nav>
      <ClientOnly v-if="book !== null">
        <RSpread
          ref="spreadRef"
          :spread="activeSpread"
          :active-page-id="activePageId"
          :gluing="isCurrentSpreadGluing"
          :params="PagesParameters[book.size][book.variant]"
          :height="bookHeight"
          :width="bookWidth"
          :spine-preview-link="book.preview_spine_link"
          :is-leather-cover="book.cover === BookCoverType.Leatherette"
          @set-active-page="setActivePage"
          @set-gluing-error="showGluingError"
          @remove-gluing-error="gluingError = false"
          @change="addChangingDataStep"
          @change-spine="saveSpine"
          @prev-step="prevStep"
          @next-step="nextStep"
        >
          <template #pagination>
            <MPaginationBook
              :spreads="spreads"
              :active-spread-index="activeSpreadIndex"
              class="book__pagination"
              @prev="setPrevPage"
              @next="setNextPage"
            />
          </template>
        </RSpread>
      </ClientOnly>
      <!-- TODO img with spread -->
    </div>

    <!-- TODO default spreads with fixed count for empty book -->
    <RPagesList
      v-if="book === null"
      :spine-preview-link="null"
      :spreads="spreads"
      :params="PagesParameters[BookSize.Horizontal][BookVariantType.Premium]"
      :active-page-id="activePageId"
    />
    <RPagesList
      v-else-if="bookLoaded || bookLoading.allDataExecuted"
      :spreads="spreads"
      :spine-preview-link="book.creating_spine_link"
      :params="PagesParameters[book.size][book.variant]"
      :active-page-id="activePageId"
      @loaded="loadBookAfterAllPagesGenerated"
      @page-clicked="setActivePage"
      @pages-swapped="swapPagesHandler"
      @spread-moved="sortSpreadsHandler"
    />

    <ClientOnly>
      <RImageCompressor />
    </ClientOnly>
  </div>
  <Teleport to="body">
    <div
      ref="teleportElement"
      style="position: absolute;"
      v-if="isTeleportVisible"
    >
      <img>
    </div>
  </Teleport>
</template>

<style lang="scss" src="~/assets/scss/components/full-image.scss" />
<style scoped lang="scss">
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

.editor {
  display: flex;
  height: calc(100vh - 97px);
}

.tabs {
  display: flex;
  flex-direction: column;
  width: rem(101px);
  height: 100%;
  border-right: 1px solid $color-border;
  background-color: $color-background-1;
}

.tab-content {
  position: relative;
  height: 100%;
  min-width: rem(276px);
  border-right: 1px solid $color-border;

  &__close {
    position: absolute;
    display: flex;
    top: 32px;
    right: 16px;
    align-items: center;
    justify-content: center;
    width: rem(24px);
    height: rem(24px);
    border: none;
    color: $color-text-secondary;
    background-color: $color-main-white;
    transition: all 0.2s ease-in-out;

    @media (any-hover: hover) {
      &:hover {
        color: $color-main-primary;
      }
    }
  }
}

.delimiter {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: rem(4px);
  width: rem(20px);
  height: 100%;
  cursor: col-resize;

  &__item {
    width: rem(2px);
    height: rem(24px);
    background-color: $color-main-primary;
  }
}

.book-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  height: 100%;
  padding: rem(55px);
  background-color: $color-background-1;
  overflow: hidden;
  position: relative;

  @media (min-width: 1200px) and (max-width: 1919px) {
    overflow-x: auto;
    align-items: flex-start;
  }

  &__nav {
    display: flex;
    justify-content: space-between;
    gap: rem(32px);
    width: 100%;
    max-width: rem(1205px);
    margin-bottom: rem(16px);

    .pop-up {
      position: absolute;
      z-index: 6;
      display: none;
      flex-direction: column;
      gap: rem(16px);
      bottom: -4px;
      right: 0;
      transform: translateY(80%);
      padding: rem(10px) rem(22px);
      @include border-radius(5px);
      border: 1px solid $color-text-secondary;
      background-color: $color-main-white;
      opacity: 0;
      visibility: hidden;
      transition: all 0.2s ease-in-out;

      &_open {
        display: flex;
        opacity: 1;
        visibility: visible;
        transform: translateY(100%);
        transition: all 0.2s ease-in-out;
      }
    }
  }
}

.book {
  display: flex;
  position: relative;
  justify-content: center;
  max-height: rem(612px);

  &__page {
    width: 50%;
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
    width: rem(30px);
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

.pages {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: rem(16px);
  margin-left: auto;
  padding: rem(27px) rem(17px) rem(27px) rem(27px);
  width: rem(200px);
  height: 100%;
  border-left: 1px solid $color-border;
  overflow-y: auto;
  overflow-x: hidden;
  background-color: $color-background-1;
  -ms-user-select: none;
  user-select: none;

  .spread {
    position: relative;

    .hover-spread {
      z-index: 1;
      width: rem(15px);
      height: rem(74px);
      position: absolute;
      left: calc(rem(74px) - rem(15px) / 2);
      cursor: grab;
    }

    &__spread_moved {
      .pages__page {
        border: 1px solid $color-main-primary;
      }
    }
  }

  &__moving_page {
    .hover-spread {
      cursor: grabbing;
    }

    .pages__page {
      cursor: grabbing;

      &:hover {
        border: 1px solid $color-main-primary;
      }
    }
  }

  &__moving_spread {
    .spread {
      .pages__page, .hover-spread {
        cursor: grabbing;
      }

      &:hover:not(.spread__spread_moved) {
        border-bottom: 1px solid $color-main-primary;
      }
    }
  }

  &__page_moved {
    border: 1px solid $color-main-primary;
  }

  &__page-label {
    @extend .p-sm;
    width: rem(73px);
    text-align: center;
  }

  &__page {
    width: rem(73px);
    margin-bottom: rem(6px);
    position: relative;
    background-color: $color-main-white;
    cursor: grab;
    overflow: hidden;
    border: 1px solid transparent;

    img {
      width: rem(73px);
      height: rem(74px);
    }
  }

  &__left {
    box-shadow: 0px 1.2px 2.8px 0px rgba(173, 173, 173, 0.1),
      0px 5.1px 5.1px 0px rgba(173, 173, 173, 0.09),
      0px 11.5px 6.9px 0px rgba(173, 173, 173, 0.05),
      0px 20.5px 8.2px 0px rgba(173, 173, 173, 0.01),
      0px 32px 8.9px 0px rgba(173, 173, 173, 0),
      -12.1px 0px 8.5px -8.6px rgba(173, 173, 173, 0.17) inset;

    &.pages__page_active {
      border-color: $color-main-primary;
      border-right: none;
    }
  }

  &__right,
  &__single-page,
  &__spine {
    box-shadow: 0px 1.2px 2.8px 0px rgba(173, 173, 173, 0.1),
      0px 5.1px 5.1px 0px rgba(173, 173, 173, 0.09),
      0px 11.5px 6.9px 0px rgba(173, 173, 173, 0.05),
      0px 20.5px 8.2px 0px rgba(173, 173, 173, 0.01),
      0px 32px 8.9px 0px rgba(173, 173, 173, 0);
  }

  &__right {
    &.pages__page_active {
      border-color: $color-main-primary;
      border-left: none;
    }
  }

  &__single-page {
    &.pages__page_active {
      border-color: $color-main-primary;
    }
  }

  &__spine {
    width: rem(3px);
    height: calc(100% - rem(6px));
    margin-left: auto;
    margin-right: rem(2px);
    background-color: $color-main-white;
  }
}

.popup-container {
  display: flex;
  flex-direction: column;
  gap: rem(8px);
  position: fixed;
  bottom: 77px;
  right: 60px;
  z-index: 1000;
}

.custom-link {
  &:disabled {
    color: $color-text-secondary;
    pointer-events: none;
  }
}
</style>

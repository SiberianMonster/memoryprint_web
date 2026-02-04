<script lang="ts" setup>
import MBreadcrumbs from '~/components/molecules/Breadcrumbs.vue'
import RPhotobookParameters from '~/components/organs/sections/PhotobookParameters.vue'
import RMainVideo from '~/components/organs/sections/MainVideo.vue'
import RFormatsPhotobook from '~/components/organs/sections/FormatsPhotobook.vue'
import RPhotobookDesign from '~/components/organs/sections/PhotobookDesign.vue'
import { storeToRefs } from 'pinia'
import {
  BOOK_CONFIG_COOKIES_NAME,
  BookCoverType,
  BookSize,
  BookSurfaceType,
  BookTemplateCategory,
  BookVariantType,
} from '~/static/enums/book'
import { openModal } from 'jenesius-vue-modal'
import RModalPreview from '~/components/organs/modals/PreviewPhotobook.vue'
import { useTemplateStore } from '~/store/templates'
import { BookConfig, PreliminaryBookConfig } from '~/static/types/book'
import { useLeatherStore } from '~/store/leather'
import { usePricesStore } from '~/store/prices'

const breadcrumbs = computed(() => {
  const items = []
  items.push(
    { link: null, text: 'Фотокниги' },
  )
  return items
})

const leatherStore = useLeatherStore()
const { colors } = storeToRefs(leatherStore)

const pricesStore = usePricesStore()
const { prices } = storeToRefs(pricesStore)

const templateStore = useTemplateStore()
const { templates, template, countTemplatesByCategory, limit } = storeToRefs(templateStore)

const selectedCategory = ref<BookTemplateCategory | null>(null)

const bookConfig = ref<BookConfig>({
  size: BookSize.Horizontal,
  cover: BookCoverType.Hard,
  surface: BookSurfaceType.Gloss,
  variant: BookVariantType.Premium,
  name: '',
  templateId: null,
  leatherId: null,
})

const limitTemplatesPerPage = computed(() => {
  if (window.innerWidth >= 1200) {
    return 8
  } else if (window.innerWidth >= 768) {
    return 7
  } else {
    return 3
  }
})

onServerPrefetch(() => {
  leatherStore.loadLeatherColors()
  pricesStore.loadPrices()
  templateStore.loadTemplates(bookConfig.value.size, bookConfig.value.variant, selectedCategory.value, 0)
})

onMounted(() => {
  leatherStore.loadLeatherColors()
  pricesStore.loadPrices()
  limit.value = limitTemplatesPerPage.value
  templateStore.loadTemplates(bookConfig.value.size, bookConfig.value.variant, selectedCategory.value, 0)
})

const bookTemplatesSectionId = "book-templates"

const applyConfig = (config: PreliminaryBookConfig) => {
  bookConfig.value = {
    ...bookConfig.value,
    ...config,
  }

  templateStore.loadTemplates(bookConfig.value.size, bookConfig.value.variant, selectedCategory.value, 0)

  const scrollSection = document.querySelector(`#${bookTemplatesSectionId}`)
  if (scrollSection) {
    scrollSection.scrollIntoView({ behavior: 'smooth' })
  }
}

const selectTemplateCategory = (val: BookTemplateCategory | null) => {
  selectedCategory.value = val
  templateStore.loadTemplates(bookConfig.value.size, bookConfig.value.variant, selectedCategory.value, 0)
}

const loadTemplatesByOffset = (val: number) => {
  templateStore.loadTemplates(bookConfig.value.size, bookConfig.value.variant, selectedCategory.value, val)
}

const selectTemplateId = async (val: number | null) => {
  if (val !== null) {
    await templateStore.loadTemplate(val)
  } else {
    template.value = null
  }
  bookConfig.value.templateId = val
  // eslint-disable-next-line max-len
  const price = prices.value[bookConfig.value.size][bookConfig.value.variant][bookConfig.value.cover][bookConfig.value.surface]

  const previewModal = await openModal(RModalPreview, {
    basePrice: price.base_price,
    extraPagePrice: price.extra_page,
    bookConfig: bookConfig.value,
    template: template,
  })
  previewModal.on('createBook', async () => {
    useCookie<BookConfig | null>(BOOK_CONFIG_COOKIES_NAME, {
      path: '/',
      expires: new Date(Date.now() + 10 * 365 * 24 * 3600),
    }).value = bookConfig.value
    window.open('/editor', '_blank')
  })
}

const parametersElement: Ref = ref(null)

const scrollToParameters = () => {
  (<HTMLElement>parametersElement.value.$el).scrollIntoView({ behavior: 'smooth' })
}

</script>

<template>
  <div>
    <div class="container">
      <div class="breadcrumbs-container">
        <MBreadcrumbs :items="breadcrumbs" />
      </div>
    </div>
    <RMainVideo @create-project="scrollToParameters" />
    <RFormatsPhotobook />
    <RPhotobookParameters
      ref="parametersElement"
      :config="bookConfig"
      :colors="colors"
      :prices="prices"
      @apply-config="applyConfig"
    />
    <div :id="bookTemplatesSectionId">
      <RPhotobookDesign
        :size="bookConfig.size"
        :templates="templates"
        :count-by-category="countTemplatesByCategory"
        :number-elements-per-page="limit"
        :selected-category="selectedCategory"
        @select-category="selectTemplateCategory"
        @select-template-id="selectTemplateId"
        @load-templates-by-offset="loadTemplatesByOffset"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.breadcrumbs-container {
  margin: rem(8px) 0 rem(20px);

  @include breakpoints(md, max) {
    margin: rem(32px) 0 rem(20px);
  }
}
</style>

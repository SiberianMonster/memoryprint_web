<script lang="ts" setup>
import { useBookStore } from '~/store/book'
import { PagesParameters } from '~/static/types/editor'
import { BookSize, BookVariantType } from '~/static/enums/book'
import { generatePagePreview, generatePageImage } from '~/utils/FabricHelper'

interface Props {
  id: number
}

const props = defineProps<Props>()

const bookStore = useBookStore()
const { book } = storeToRefs(bookStore)

onServerPrefetch(() => {
  bookStore.loadBook(props.id)
})

onMounted(async () => {
  try {
    await bookStore.loadBook(props.id).catch(() => {
      throw createError({ statusCode: 500, statusMessage: 'Failed to load book' })
    })
    if (book.value !== null) {
      startPagesImagesChecking()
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
  } catch (error) {
    // todo обдумать обработку ошибки
    showError(<Error>error)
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
  if (pagesImageCheckingFinished && pagesToSave.length > 0) {
    bookStore.savePagesImages(pagesToSave).catch(() => {
      throw createError({ statusCode: 500, statusMessage: 'Failed to save preview pages' })
    })
  }
}

const bookParams = computed(() => {
  if (book.value !== null) {
    return PagesParameters[book.value.size][book.value.variant]
  }
  return PagesParameters[BookSize.Horizontal][BookVariantType.Premium]
})

</script>

<template>
  <div />
</template>

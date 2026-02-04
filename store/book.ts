import { defineStore } from 'pinia'
import { Book, BookConfig, bookLinksSet, LinksSet, Page, Spread } from '~/static/types/book'
import { useApi } from '~/utils/FetchApi'
import {
  BookCoverType,
  BookSize,
  BookSurfaceType,
  BookTemplateCategory,
  BookVariantType,
  PageType,
} from '~/static/enums/book'
import { Step } from '~/utils/editor/steps/step.class'
import { useUploadStore } from '~/store/upload'

interface BookState {
  linksSet: LinksSet
  book: Book | null
  activePageId: number
  steps: Step[]
  currentStep: number
}

export const useBookStore = defineStore('book', {
  state: (): BookState => {
    return {
      linksSet: bookLinksSet,
      book: null,
      steps: [],
      currentStep: 0,
      activePageId: 0,
    }
  },
  actions: {
    async createBook(config: BookConfig): Promise<number> {
      const { response, error } = await useApi<{ project_id: number }>(
        this.linksSet.createProject,
        {},
        HttpMethod.POST,
        {
          name: config.name,
          size: config.size,
          cover: config.cover,
          surface: config.surface,
          variant: config.variant,
          template_id: config.templateId,
          leather_id: config.leatherId,
        },
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
        return Promise.reject()
      } else if(response) {
        return response.project_id
      }
      return Promise.reject()
    },
    async createTemplate(size: BookSize, variant: BookVariantType, name: string, category: BookTemplateCategory) {
      const { response, error } = await useApi<{ template_id: number }>(
        this.linksSet.createProject,
        {},
        HttpMethod.POST,
        {
          size,
          variant,
          name,
          category,
        }
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
        return Promise.reject()
      } else if(response) {
        return response.template_id
      }
    },
    addStep(step: Step) {
      if (this.book === null) {
        return
      }
      if (this.currentStep !== this.steps.length) {
        this.steps.splice(this.currentStep)
      }
      this.steps.push(step)
      if (this.steps.length > 20) {
        this.steps.splice(0, this.steps.length - 20)
      }
      this.currentStep = this.steps.length
      step.redo(this.book, this.linksSet, () => {})
    },
    prevStep(callback: () => void) {
      if (this.book === null) {
        return
      }
      if (this.currentStep !== 0) {
        const actionPage = this.steps[this.currentStep - 1].getActionPage()
        if (actionPage !== undefined && actionPage !== this.activePageId) {
          this.activePageId = actionPage
          callback()
          return
        }
        this.steps[this.currentStep - 1].undo(this.book, this.linksSet, () => {
          const isActiveExist = (<Book>this.book).pages.some((page) => {
            return page.page_id === this.activePageId
          })

          if (actionPage === undefined && !isActiveExist) {
            this.activePageId = (<Book>this.book).pages[0].page_id
          }

          this.currentStep--
          callback()
        })
      }
    },
    nextStep(callback: () => void) {
      if (this.book === null) {
        return
      }
      if (this.currentStep !== this.steps.length) {
        const actionPage = this.steps[this.currentStep].getActionPage()
        if (actionPage !== undefined && actionPage !== this.activePageId) {
          this.activePageId = actionPage
          callback()
          return
        }
        this.currentStep++
        this.steps[this.currentStep - 1].redo(this.book, this.linksSet, () => {
          const isActiveExist = (<Book>this.book).pages.some((page) => {
            return page.page_id === this.activePageId
          })

          if (actionPage === undefined && !isActiveExist) {
            this.activePageId = (<Book>this.book).pages[0].page_id
          }

          callback()
        })
      }
    },
    async loadBook(id: number): Promise<undefined> {
      interface LoadBookResponse {
        name: string
        size: BookSize
        variant: BookVariantType
        surface: BookSurfaceType
        cover: BookCoverType
        creating_spine_link: string
        preview_spine_link: string
        created_at: number
        updated_at: number
        pages: Page[]
      }

      const { response, error } = await useApi<LoadBookResponse>(
        this.linksSet.loadProject + id,
        {},
        HttpMethod.GET,
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        this.book = {
          ...response,
          project_id: id,
        }
        this.activePageId = this.book.pages[0].page_id
        this.steps = []
        return undefined
      }
      return Promise.reject()
    },
    async saveAllPages() {
      if (this.book === null) {
        return
      }
      const { error } = await useApi(
        this.linksSet.saveProjectPages + this.book.project_id,
        {},
        HttpMethod.POST,
        {
          pages: this.book.pages,
        },
      )
      if (error !== undefined) {
        console.log(error.error_code, error.error_msg)
      }
    },
    async savePagesImages(pageIds: number[]) {
      if (this.book === null) {
        return
      }
      if (this.activeSpread.left.page_id !== 0) {
        const uploadStore = useUploadStore()
        const pagesToSave: Page[] = []
        for (let i = 0; i < pageIds.length; i++) {
          const pageIndex = this.book?.pages.findIndex((page) => {
            return page.page_id === pageIds[i]
          }) ?? -1
          if (
            pageIndex >= 0 &&
              this.book?.pages[pageIndex].creating_image_link &&
              this.book.pages[pageIndex].creating_image_link.includes('data:') &&
              this.book.pages[pageIndex].preview_image_link &&
              this.book.pages[pageIndex].preview_image_link.includes('data:')
          ) {
            const fileList = await makeFileListFromUrls([
              this.book.pages[pageIndex].creating_image_link,
              this.book.pages[pageIndex].preview_image_link,
            ])
            const links = await uploadStore.upload(fileList, false)
            this.book.pages[pageIndex].creating_image_link = links[0]
            this.book.pages[pageIndex].preview_image_link = links[1]
            pagesToSave.push(this.book.pages[pageIndex])
          }
        }
        if (pagesToSave.length > 0) {
          const { error } = await useApi(
            this.linksSet.saveProjectPages + this.book.project_id,
            {},
            HttpMethod.POST,
            {
              pages: pagesToSave,
            },
          )
          if (error !== undefined) {
            console.log(error.error_code, error.error_msg)
          }
        }
      }
    },
    async saveSpine() {
      if (
        this.book !== null &&
          this.activeSpread.left.page_id !== 0 &&
          this.activeSpread.left.type === PageType.Front &&
          this.book.creating_spine_link &&
          this.book.creating_spine_link.includes('data:') &&
          this.book.preview_spine_link &&
          this.book.preview_spine_link.includes('data:')
      ) {
        const fileList = await makeFileListFromUrls([
          this.book.creating_spine_link,
          this.book.preview_spine_link,
        ])
        const links = await useUploadStore().upload(fileList, false)
        this.book.creating_spine_link = links[0]
        this.book.preview_spine_link = links[1]
        const { error } = await useApi(
          this.linksSet.saveSpine + this.book.project_id,
          {},
          HttpMethod.POST,
          {
            creating_spine_link: this.book.creating_spine_link,
            preview_spine_link: this.book.preview_spine_link,
          },
        )
        if (error !== undefined) {
          console.log(error.error_code, error.error_msg)
        }
      }
    },
    async addToCart() {
      if (this.book === null) {
        return
      }

      const { response, error } = await useApi<boolean>(
        this.linksSet.publishProject,
        {},
        HttpMethod.POST,
        { project_id: this.book.project_id },
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        return true
      }
    },
    async publish() {
      if (this.book === null) {
        return
      }

      const { response, error } = await useApi<boolean>(
        this.linksSet.publishProject + this.book.project_id,
        {},
        HttpMethod.POST,
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        return true
      }
    },
    async getPreviewLink() {
      if (this.book === null) {
        return
      }
      const { error, response } = await useApi<{ link: string }>(
        'create-pdf-link/' + this.book.project_id,
        {},
        HttpMethod.POST,
      )
      if (error !== undefined) {
        console.log(error.error_code, error.error_msg)
        return Promise.reject()
      } else if (response !== undefined) {
        return response.link
      }
      return Promise.reject()
    },
  },
  getters: {
    spreads(state): Spread[] {
      const spreads: Spread[] = []
      let nextSpread: Partial<Spread> = {}
      state.book?.pages.forEach((page) => {
        if (page.type === PageType.Page && page.sort !== 1) {
          if (nextSpread.left === undefined) {
            nextSpread.left = page
          } else {
            spreads.push({ left: nextSpread.left, right: page })
            nextSpread = {}
          }
        } else {
          spreads.push({ left: page })
        }
      })
      return spreads
    },
    activeSpreadIndex(): number {
      return this.spreads.findIndex((spread) => {
        return spread.left.page_id === this.activePageId || spread.right?.page_id === this.activePageId
      })
    },
    activeSpread(): Spread {
      return this.spreads[this.activeSpreadIndex] ?? {
        left: {
          page_id: 0,
          sort: 0,
          type: PageType.Front,
          creating_image_link: null,
          data: null,
          used_photo_ids: [],
        },
      }
    },
    usedPhotoIds(state): number[] {
      if (state.book === null) {
        return []
      }

      const ids: number[] = []

      for (let i = 0; i < state.book.pages.length; i++) {
        ids.push(...state.book.pages[i].used_photo_ids)
      }

      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          if (ids[i] === ids[j])
            ids.splice(j--, 1)
        }
      }

      return ids
    },
  },
})

import { Book, LinksSet, Page } from '~/static/types/book'
import { Step } from '~/utils/editor/steps/step.class'
import { DEFAULT_SPREAD_PAGE_COUNT, PageType } from '~/static/enums/book'
import { useApi } from '~/utils/FetchApi'

/**
 * Creating pages of spreads
 */
export class PageAdded extends Step {
  pages: { sort: number }[]
  addedPageIds: number[]

  constructor(pages: { sort: number }[]) {
    super()
    this.pages = pages
    this.addedPageIds = []
  }

  undo(book: Book, linksSet: LinksSet, callback: () => void): void {
    this.removeSpread(book, linksSet).then(() => {
      callback()
    })
  }

  redo(book: Book, linksSet: LinksSet, callback: () => void): void {
    this.addSpread(book, linksSet).then(() => {
      callback()
    })
  }

  async addSpread(book: Book, linksSet: LinksSet) {
    interface AddPageResponse {
      sort: number
      page_id: number
    }

    const { response, error } = await useApi<AddPageResponse[]>(
      linksSet.createPages + book.project_id,
      {},
      HttpMethod.POST,
      {
        pages: this.pages,
      },
    )
    if (error) {
      // eslint-disable-next-line no-console
      console.log(error.error_code, error.error_msg)
      return false
    } else if(response) {
      const newPages = response.map((responsePage) => {
        this.addedPageIds.push(responsePage.page_id)

        return {
          page_id: responsePage.page_id,
          sort: responsePage.sort,
          type: PageType.Page,
          creating_image_link: null,
          data: null,
          used_photo_ids: [],
        }
      })

      this.insertSpread(book, newPages)
      return true
    }
  }

  async removeSpread(book: Book, linksSet: LinksSet) {
    const { response, error } = await useApi(
      linksSet.removePages + book.project_id,
      {},
      HttpMethod.POST,
      {
        page_ids: this.addedPageIds,
      },
    )

    if (error) {
      // eslint-disable-next-line no-console
      console.log(error.error_code, error.error_msg)
      return false
    } else if (response) {
      const minDeletedSortValue = Math.min(...book.pages.filter((page) => {
        return this.addedPageIds.includes(page.page_id)
      }).map((page) => {
        return page.sort
      }))

      book.pages = book.pages.filter((page) => {
        return !this.addedPageIds.includes(page.page_id)
      })

      book.pages.forEach((page) => {
        if (page.sort > minDeletedSortValue) {
          page.sort -= DEFAULT_SPREAD_PAGE_COUNT
        }
      })

      book.pages.sort((a, b) => {
        return a.sort - b.sort
      })
      return true
    }
  }

  insertSpread(book: Book, spread: Page[]) {
    const minSpreadSort = Math.min(...spread.map((page) => {
      return page.sort
    }))
    book.pages.forEach((page) => {
      if (page.sort >= minSpreadSort) {
        page.sort += DEFAULT_SPREAD_PAGE_COUNT
      }
    })
    book.pages.push(...spread)
    book.pages.sort((a, b) => {
      return a.sort - b.sort
    })
  }

  getActionPage(): number | undefined {
    return undefined
  }
}

import { Book, LinksSet, Page, Spread } from '~/static/types/book'
import { Step } from '~/utils/editor/steps/step.class'
import { DEFAULT_SPREAD_PAGE_COUNT } from '~/static/enums/book'
import { useApi } from '~/utils/FetchApi'

/**
 * Clone pages of spreads
 */
export class PageCloned extends Step {
  addedPageIds: number[]
  spread: Spread

  constructor(spread: Spread) {
    super()
    this.addedPageIds = []
    this.spread = spread
  }

  undo(book: Book, linksSet: LinksSet, callback: () => void): void {
    this.removeSpread(book, linksSet).then(() => {
      callback()
    })
  }

  redo(book: Book, linksSet: LinksSet, callback: () => void): void {
    this.cloneSpread(book, linksSet).then(() => {
      callback()
    })
  }

  getActionPage(): number | undefined {
    return undefined
  }

  async cloneSpread(book: Book, linksSet: LinksSet) {
    interface AddedPage {
      clone_id: number | null
      sort: number
    }

    const pages: AddedPage[] = [
      {
        clone_id: this.spread.left.page_id,
        sort: this.spread.left.sort + DEFAULT_SPREAD_PAGE_COUNT,
      },
      {
        clone_id: this.spread.right!.page_id,
        sort: this.spread.right!.sort + DEFAULT_SPREAD_PAGE_COUNT,
      },
    ]

    interface AddPageResponse {
      sort: number
      page_id: number
    }

    const { response, error } = await useApi<AddPageResponse[]>(
      linksSet.createPages + book.project_id,
      {},
      HttpMethod.POST,
      {
        pages,
      },
    )
    if (error) {
      // eslint-disable-next-line no-console
      console.log(error.error_code, error.error_msg)
      return false
    } else if(response) {
      response.map((responsePage) => {
        this.addedPageIds.push(responsePage.page_id)
      })

      const newPages = [
        {
          ...this.spread.left,
          page_id: response[0].page_id,
          sort: response[0].sort,
        },
        {
          ...this.spread.right!,
          page_id: response[1].page_id,
          sort: response[1].sort,
        },
      ]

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
}

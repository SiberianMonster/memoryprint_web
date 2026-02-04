import { Book, LinksSet, Page, Spread } from "~/static/types/book"
import { Step } from "~/utils/editor/steps/step.class"
import { useApi } from "~/utils/FetchApi"
import { DEFAULT_SPREAD_PAGE_COUNT } from "~/static/enums/book"

/**
 * Removing pages of spreads
 */
export class PageRemoved extends Step {
  spread: Spread
  removedPageIds: number[]

  constructor(spread: Spread) {
    super()
    this.spread = spread
    this.removedPageIds = [ this.spread.left.page_id, this.spread.right!.page_id ]
  }

  undo(book: Book, linksSet: LinksSet, callback: () => void): void {
    this.addSpread(book, linksSet).then(() => {
      callback()
    })
  }

  redo(book: Book, linksSet: LinksSet, callback: () => void): void {
    this.removeSpread(book, linksSet).then(() => {
      callback()
    })
  }

  getActionPage(): number | undefined {
    return undefined
  }

  async removeSpread(book: Book, linksSet: LinksSet) {
    const { response, error } = await useApi(
      linksSet.removePages + book.project_id,
      {},
      HttpMethod.POST,
      {
        page_ids: this.removedPageIds,
      },
    )

    if (error) {
      // eslint-disable-next-line no-console
      console.log(error.error_code, error.error_msg)
      return false
    } else if (response) {
      const minDeletedSortValue = Math.min(...book.pages.filter((page) => {
        return this.removedPageIds.includes(page.page_id)
      }).map(page => {
        return page.sort
      }))
      book.pages = book.pages.filter((page) => {
        return !this.removedPageIds.includes(page.page_id)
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

  async addSpread(book: Book, linksSet: LinksSet) {
    interface AddPageResponse {
      sort: number
      page_id: number
    }

    const pages = Object.values(this.spread).map((page) => {
      return {
        sort: page.sort,
      }
    })

    const { response, error } = await useApi<AddPageResponse[]>(
      linksSet.createPages + book.project_id,
      {},
      HttpMethod.POST,
      {
        pages: pages,
      },
    )
    if (error) {
      // eslint-disable-next-line no-console
      console.log(error.error_code, error.error_msg)
      return false
    } else if(response) {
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
      this.savePage(book, newPages, linksSet)

      this.removedPageIds = [ newPages[0].page_id, newPages[1].page_id ]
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

  async savePage(book: Book, pages: Page[], linksSet: LinksSet) {
    const { error } = await useApi(
      linksSet.saveProjectPages + book.project_id,
      {},
      HttpMethod.POST,
      {
        pages,
      },
    )
    if (error !== undefined) {
      console.log(error.error_code, error.error_msg)
    }
  }
}

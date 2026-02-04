import { Book, LinksSet } from '~/static/types/book'
import { Step } from '~/utils/editor/steps/step.class'

export interface PagesSort {
  [page_id: number]: number
}

/**
 * Reorder pages and spreads
 */
export class Reorder extends Step {
  oldSort: PagesSort
  newSort: PagesSort

  constructor(oldSort: PagesSort, newSort: PagesSort) {
    super()
    this.oldSort = oldSort
    this.newSort = newSort
  }

  undo(book: Book, linksSet: LinksSet, callback: () => void): void {
    book.pages.forEach((page) => {
      page.sort = this.oldSort[page.page_id] ?? page.sort
    })
    book.pages.sort((a, b) => {
      return a.sort - b.sort
    })
    this.saveSort(book, this.oldSort, linksSet, callback)
  }

  redo(book: Book, linksSet: LinksSet, callback: () => void): void {
    book.pages.forEach((page) => {
      page.sort = this.newSort[page.page_id] ?? page.sort
    })
    book.pages.sort((a, b) => {
      return a.sort - b.sort
    })
    this.saveSort(book, this.newSort, linksSet, callback)
  }

  getActionPage(): number | undefined {
    return undefined
  }

  async saveSort(book: Book, sort: PagesSort, linksSet: LinksSet, callback: () => void) {
    const { error } = await useApi(
      linksSet.reorderPages + book.project_id,
      {},
      HttpMethod.POST,
      {
        pages: Object.keys(sort).map((pageId) => {
          const pageIdNum = parseInt(pageId)
          return {
            page_id: pageIdNum,
            sort: sort[pageIdNum],
          }
        }),
      },
    )
    if (error !== undefined) {
      console.log(error.error_code, error.error_msg)
    } else {
      callback()
    }
  }
}

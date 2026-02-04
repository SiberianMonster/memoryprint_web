import { Book, LinksSet, Page } from '~/static/types/book'
import { Step } from '~/utils/editor/steps/step.class'

/**
 * Any data changing on the page
 */
export class ChangedPageData extends Step {
  pageId: number
  prevData: Page[]
  data: Page[]

  constructor(pageId: number, prevData: Page[], data: Page[]) {
    super()
    this.pageId = pageId
    this.prevData = prevData
    this.data = data
  }

  undo(book: Book, linksSet: LinksSet, callback: () => void): void {
    this.prevData.forEach((page) => {
      const pageIndex = book.pages.findIndex((bookPage) => {
        return bookPage.page_id === page.page_id
      })
      if (pageIndex < 0) {
        return
      }
      book.pages[pageIndex].preview_image_link = page.preview_image_link
      book.pages[pageIndex].creating_image_link = page.creating_image_link
      book.pages[pageIndex].data = page.data
      book.pages[pageIndex].used_photo_ids = page.used_photo_ids
    })
    this.savePage(book, this.prevData, linksSet, callback)
  }

  redo(book: Book, linksSet: LinksSet, callback: () => void): void {
    this.data.forEach((page) => {
      const pageIndex = book.pages.findIndex((bookPage) => {
        return bookPage.page_id === page.page_id
      })
      if (pageIndex < 0) {
        return
      }
      book.pages[pageIndex].preview_image_link = page.preview_image_link
      book.pages[pageIndex].creating_image_link = page.creating_image_link
      book.pages[pageIndex].data = page.data
      book.pages[pageIndex].used_photo_ids = page.used_photo_ids
    })
    this.savePage(book, this.data, linksSet, callback)
  }

  getActionPage(): number | undefined {
    return this.pageId
  }

  async savePage(book: Book, pages: Page[], linksSet: LinksSet, callback: () => void) {
    const pagesWithoutImages: Page[] = JSON.parse(JSON.stringify(pages))
    for (let i = 0; i < pagesWithoutImages.length; i++) {
      pagesWithoutImages[i].creating_image_link = null
      pagesWithoutImages[i].preview_image_link = null
    }
    const { error } = await useApi(
      linksSet.saveProjectPages + book.project_id,
      {},
      HttpMethod.POST,
      {
        pages: pagesWithoutImages,
      },
    )
    if (error !== undefined) {
      console.log(error.error_code, error.error_msg)
    } else {
      callback()
    }
  }
}

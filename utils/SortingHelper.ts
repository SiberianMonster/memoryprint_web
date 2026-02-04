import { Page, Spread } from "~/static/types/book"
import { PagesSort, Reorder } from "./editor/steps/reorder.class"
import { PageType } from "~/static/enums/book"

/**
 * Generates action for moving spread to new position
 * @param spreads All book spreads
 * @param movingIndex Index of moved spread
 * @param moveToIndex New spread index
 * @returns Reoreder action
 */
export const sortSpreads = (spreads: Spread[], pages: Page[], movingIndex: number, moveToIndex: number): Reorder => {
  // Make sort objects for all pages
  const oldSort: PagesSort = {}
  const newSort: PagesSort = {}
  pages.forEach((page) => {
    if (page.type === PageType.Page) {
      oldSort[page.page_id] = page.sort
      newSort[page.page_id] = page.sort
    }
  })
  // Decrease all sorts after moving spread
  for (let i = movingIndex + 1; i < spreads.length - 1; i++) {
    // 2 - because spread has 2 pages
    newSort[spreads[i].left.page_id] = newSort[spreads[i].left.page_id] - 2
    if (spreads[i].right) {
      newSort[(<Page>spreads[i].right).page_id] = newSort[(<Page>spreads[i].right).page_id] - 2
    }
  }
  // Increase all sorts after new spread position
  for (let i = moveToIndex + 1; i < spreads.length - 1; i++) {
    // 2 - because spread has 2 pages
    newSort[spreads[i].left.page_id] = newSort[spreads[i].left.page_id] + 2
    if (spreads[i].right) {
      newSort[(<Page>spreads[i].right).page_id] = newSort[(<Page>spreads[i].right).page_id] + 2
    }
  }
  // If spread moved down, new spread sort will be old spread sort of passed position
  if (moveToIndex > movingIndex) {
    newSort[spreads[movingIndex].left.page_id] = oldSort[spreads[moveToIndex].left.page_id]
    newSort[(<Page>spreads[movingIndex].right).page_id] = oldSort[(<Page>spreads[moveToIndex].right).page_id]
  } else {
    // If spread moved up, new spread sort will be old sort of next spread of passed position
    newSort[spreads[movingIndex].left.page_id] = oldSort[spreads[moveToIndex + 1].left.page_id]
    newSort[(<Page>spreads[movingIndex].right).page_id] = oldSort[(<Page>spreads[moveToIndex + 1].right).page_id]
  }

  return new Reorder(oldSort, newSort)
}

/**
 * Generates action for swap pages sort
 * @param pages All book pages
 * @param firstPageId First swap pages page id
 * @param secondPageId Second swap pages page id
 * @returns Reorder action
 */
export const swapPages = (pages: Page[], firstPageId: number, secondPageId: number): Reorder => {
  const oldSort: PagesSort = {}
  const newSort: PagesSort = {}
  pages.forEach((page) => {
    if (page.type === PageType.Page) {
      oldSort[page.page_id] = page.sort
      newSort[page.page_id] = page.sort
    }
  })
  ;[ newSort[firstPageId], newSort[secondPageId] ] = [ newSort[secondPageId], newSort[firstPageId] ]
  return new Reorder(oldSort, newSort)
}

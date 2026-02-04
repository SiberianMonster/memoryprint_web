import { Book, LinksSet } from '~/static/types/book'

/**
 * Abstract class of changing canvas data
 */
export abstract class Step {
  /**
   * Undo step changes
   * @param book Edited book
   */
  abstract undo(book: Book, linksSet: LinksSet, callback: () => void): void

  /**
   * Redo step changes
   * @param book Edited book
   */
  abstract redo(book: Book, linksSet: LinksSet, callback: () => void): void

  /**
   * Returns page id of step data
   */
  abstract getActionPage(): number | undefined
}

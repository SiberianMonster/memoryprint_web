import { SUM_HEIGHT_STATIC_ELEMENTS, MAX_EDITOR_HEIGHT } from "~/static/enums/book"

/**
 * Calculates available book height
 * @returns Book height
 */
export const getBookHeight = () => {
  return Math.min(window.innerHeight - SUM_HEIGHT_STATIC_ELEMENTS, MAX_EDITOR_HEIGHT)
}

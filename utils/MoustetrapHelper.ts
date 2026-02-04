import Mousetrap from 'mousetrap'

/**
 * Checks is any input element is focused
 * @returns Is any input focused
 */
const isActiveElIsInput = (): boolean => {
  return document.activeElement?.tagName.toLowerCase() === 'input'
}

/**
 * Assign callback to passed keys
 * @param keys Keyword combinations
 * @param callback Function called when passed keys are handled
 */
export const bind = (keys: string | string[], callback: () => void) => {
  Mousetrap.bind(keys, (e) => {
    if (isActiveElIsInput()) {
      return
    }
    e.preventDefault()
    callback()
  })
}

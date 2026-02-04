import queryString from 'query-string'
import FontFaceObserver from 'fontfaceobserver'
import { Page } from '~/static/types/book'
import { CanvasData } from '~/static/types/editor'
import { DefaultPhotoSrc, ObjectType } from '~/static/enums/editor'
import { Photo } from './editor/objects/photo.class'

/**
 * Checks is object empty
 *
 * @param object Object for checking
 * @returns Is passed object empty
 */
export const isEmptyObject = (object: object): boolean => {
  return Object.keys(object).length === 0
}

/**
 * Convert object to string can be added to url as GET params
 *
 * @param params Query params
 * @returns Converted query params to string
 */
export const stringifyGetParams = (params: object): string => {
  return queryString.stringify(params, {
    arrayFormat: 'bracket',
    skipNull: true,
  })
}

/**
 * Splice undefined filter values
 *
 * @param params Filters object
 * @returns Part of passed filters spliced undefined values
 */
export const spliceUndefinedParams = <T extends object>(params: T): Partial<T> => {
  const result: Partial<T> = {}
  Object.keys(params).forEach((key) => {
    const paramKey: keyof T = <keyof T>key
    if (params[paramKey] !== undefined && params[paramKey] !== null) {
      result[paramKey] = params[paramKey]
    }
  })
  return result
}

/**
 * Format passed date: "7 янв."
 *
 * @param date Date for convert
 * @param format
 * @returns Formatted date
 */
export const formatDate = (
  date: string | number,
  format: Intl.DateTimeFormatOptions = {
    day: 'numeric',
    month: 'short',
  },
): string => {
  const dateInstance = new Date(date)
  return new Intl.DateTimeFormat(useCookie('i18n_redirected').value ?? 'ru', format).format(dateInstance)
}

/**
 * Generates guid
 *
 * @returns Guid
 */
export const guid = () => {
  return '10000000-1000-4000-8000-100000000000'.replace(
    /[018]/g,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (c: any) => {
      return (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)
    }
  )
}

/**
 * Calculate sin for angle in degrees
 *
 * @param angle Angle in degrees
 * @returns Sin of passed angle
 */
export const sinFromDegrees = (angle: number): number => {
  return Math.sin(angle * Math.PI / 180)
}

/**
 * Calculate cos for angle in degrees
 *
 * @param angle Angle in degrees
 * @returns Cos of passed angle
 */
export const cosFromDegrees = (angle: number): number => {
  return Math.cos(angle * Math.PI / 180)
}

/**
 * Load font using FontFaceObserver
 * @param fontName Font name
 * @param callback Callback called after font loaded
 */
export const loadFont = (fontName: string, callback?: (fontName: string) => void) => {
  document.body.style.cursor = 'progress'
  const observer = new FontFaceObserver(fontName)
  observer.load().then(() => {
    document.body.style.cursor = 'default'
    if (callback !== undefined) {
      callback(fontName)
    }
  }).catch(() => {
    throw createError({ statusCode: 500, statusMessage: 'Error on loading font ' + fontName })
  })
}

/**
 * Getting the scrollbar width to properly hide it when opening modal
 */
export const getScrollbarWidth = () => {
  if (document.documentElement.scrollHeight <= window.innerHeight) {
    return 0
  }

  const outer = document.createElement('div')
  outer.style.visibility = 'hidden'
  outer.style.overflow = 'scroll'
  document.body.appendChild(outer)
  const inner = document.createElement('div')
  outer.appendChild(inner)
  const scrollbarWidth = outer.offsetWidth - inner.offsetWidth
  outer.parentNode?.removeChild(outer)

  return scrollbarWidth
}

export const JsonStringifyWithUndefined = (obj: object): string => {
  return JSON.stringify(obj, (_key, value) => {
    return value === undefined ? null : value
  })
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const JsonParseWithUndefined = (json: string): any => {
  const parsedData = JSON.parse(json)
  Object.keys(parsedData).forEach((prop) => {
    if (parsedData[prop] === null) {
      parsedData[prop] = undefined
    }
  })
  return parsedData
}
// Remove image link and photo object from book pages
export const RemoveDefaultImageFromPages = (pages: Page[]) => {
  for (let i = 0; i < pages.length; i++) {
    const pageData: CanvasData = JSON.parse(<string>pages[i].data)
    for (let j = 0; j < pageData.objects.length; j++) {
      if (pageData.objects[j].type === ObjectType.Photo) {
        pages[i].creating_image_link = null
        pages[i].preview_image_link = null
        pageData.objects = pageData.objects.map((el, key) => {
          if (key === j) {
            const data: Photo = JsonParseWithUndefined(el.data)
            data.imageUrl = DefaultPhotoSrc
            el.data = JsonStringifyWithUndefined(data)
          }
          return el
        })
        pages[i].data = JsonStringifyWithUndefined(pageData)
      }
    }
  }
}

export interface WaitingData<CallbackDataType> {
  callbackData: CallbackDataType // will be passed to callback
  waitingData: { [key: string]: boolean } // data waiting to load (callback will not be called if any key exists)
  allDataExecuted: boolean // is all data executed (callback will not be called if not all data has beed executed)
  callback: (data: CallbackDataType) => void // callback called after all data will be executed and loaded
}

/**
 * Call callback afted all waiting data executed and loaded
 * @param data Waiting data object
 */
export const runCallbackAfterWaitingDataLoaded = <CallbackDataType>(data: WaitingData<CallbackDataType>) => {
  if (data.allDataExecuted && Object.keys(data.waitingData).length === 0) {
    data.callback(data.callbackData)
  }
}

import { BackgroundType, ObjectType } from '~/static/enums/editor'
import { BookSize, BookVariantType, PageType } from '~/static/enums/book'

export const defaultFontFamily = 'Roboto'

export interface ObjectData {
  type: ObjectType
  data: string
}

export interface CanvasData {
  backgroundType?: BackgroundType
  background?: string
  objects: ObjectData[]
}

export interface Supplements {
  top: number
  bottom: number
  inner: number
  outher: number
}

export interface PageParameters {
  height: number
  width: number
  previewHeight: number
  previewWidth: number
  supplements: Supplements
}

export type PageParameterByProps = {
  [ size in BookSize ]: {
    [ variant in BookVariantType ]: {
      [ pageType in PageType ]: PageParameters
    }
  }
}

const defaultCoverSupplements: Supplements = {
  top: 190,
  bottom: 190,
  inner: 107,
  outher: 190,
}

const standardPageSupplements: Supplements = {
  top: 60,
  bottom: 60,
  inner: 12,
  outher: 95,
}

const premiumPageSupplements: Supplements = {
  top: 83,
  bottom: 83,
  inner: 0,
  outher: 83,
}

const getPageParameters = (
  height: number,
  width: number,
  variant: BookVariantType,
  isCover: boolean,
): PageParameters => {
  let supplements: Supplements
  if (isCover) {
    supplements = defaultCoverSupplements
  } else if (variant === BookVariantType.Standard) {
    supplements = standardPageSupplements
  } else {
    supplements = premiumPageSupplements
  }
  const previewWidth = 71
  const previewHeight = previewWidth * (height / width)
  return { height, width, previewHeight, previewWidth, supplements }
}

export const PagesParameters: PageParameterByProps = {
  [BookSize.SmallSquare]: {
    [BookVariantType.Standard]: {
      [PageType.Page]: getPageParameters(2362, 2362, BookVariantType.Standard, false),
      [PageType.Back]: getPageParameters(2835, 2658, BookVariantType.Standard, true),
      [PageType.Front]: getPageParameters(2835, 2658, BookVariantType.Standard, true),
    },
    [BookVariantType.Premium]: {
      [PageType.Page]: getPageParameters(2398, 2398, BookVariantType.Premium, false),
      [PageType.Back]: getPageParameters(2835, 2658, BookVariantType.Premium, true),
      [PageType.Front]: getPageParameters(2835, 2658, BookVariantType.Premium, true),
    },
  },
  [BookSize.Square]: {
    [BookVariantType.Standard]: {
      [PageType.Page]: getPageParameters(2953, 2953, BookVariantType.Standard, false),
      [PageType.Back]: getPageParameters(3543, 3307, BookVariantType.Standard, true),
      [PageType.Front]: getPageParameters(3543, 3307, BookVariantType.Standard, true),
    },
    [BookVariantType.Premium]: {
      [PageType.Page]: getPageParameters(3000, 3000, BookVariantType.Premium, false),
      [PageType.Back]: getPageParameters(3543, 3307, BookVariantType.Premium, true),
      [PageType.Front]: getPageParameters(3543, 3307, BookVariantType.Premium, true),
    },
  },
  [BookSize.Horizontal]: {
    [BookVariantType.Standard]: {
      [PageType.Page]: getPageParameters(2480, 3508, BookVariantType.Standard, false),
      [PageType.Back]: getPageParameters(2823, 3898, BookVariantType.Standard, true),
      [PageType.Front]: getPageParameters(2823, 3898, BookVariantType.Standard, true),
    },
    [BookVariantType.Premium]: {
      [PageType.Page]: getPageParameters(2398, 3603, BookVariantType.Premium, false),
      [PageType.Back]: getPageParameters(2953, 3957, BookVariantType.Premium, true),
      [PageType.Front]: getPageParameters(2953, 3957, BookVariantType.Premium, true),
    },
  },
  [BookSize.Vertical]: {
    [BookVariantType.Standard]: {
      [PageType.Page]: getPageParameters(3508, 2480, BookVariantType.Standard, false),
      [PageType.Back]: getPageParameters(3957, 2953, BookVariantType.Standard, true),
      [PageType.Front]: getPageParameters(3957, 2953, BookVariantType.Standard, true),
    },
    [BookVariantType.Premium]: {
      [PageType.Page]: getPageParameters(3602, 2540, BookVariantType.Premium, false),
      [PageType.Back]: getPageParameters(3898, 2823, BookVariantType.Premium, true),
      [PageType.Front]: getPageParameters(3898, 2823, BookVariantType.Premium, true),
    },
  },
}

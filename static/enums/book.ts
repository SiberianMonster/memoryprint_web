export const MAX_EDITOR_HEIGHT = 612
// Sum of elements with static height on editor page
// 97 header
// 110 book container paddings
// 39 book actions panel
export const SUM_HEIGHT_STATIC_ELEMENTS = 246

export const MIN_PAGE_COUNT_FOR_DELETION = 25
export const DEFAULT_SPREAD_PAGE_COUNT = 2

export const BOOK_CONFIG_COOKIES_NAME = 'bookConfig'

export enum BookSize {
  SmallSquare = 'SMALL_SQUARE',
  Square = 'SQUARE',
  Horizontal = 'HORIZONTAL',
  Vertical = 'VERTICAL',
}

export const BookSizeLabels = {
  [BookSize.SmallSquare]: '20” х 20”',
  [BookSize.Square]: '25” х 25”',
  [BookSize.Horizontal]: '30” х 21”',
  [BookSize.Vertical]: '21” х 30”',
}

export const BookSizes = {
  [BookSize.SmallSquare]: { width: 2362, height: 2362 },
  [BookSize.Square]: { width: 2953, height: 2953 },
  [BookSize.Horizontal]: { width: 3508, height: 2480 },
  [BookSize.Vertical]: { width: 2480, height: 3508 },
}

export const BookPreviewSizes = {
  [BookSize.SmallSquare]: { width: 73, height: 73 },
  [BookSize.Square]: { width: 73, height: 73 },
  [BookSize.Horizontal]: { width: 73, height: 51 },
  [BookSize.Vertical]: { width: 73, height: 103 },
}

export const BookRatio = {
  [BookSize.SmallSquare]: BookSizes[BookSize.SmallSquare].width * 2 + '/' + BookSizes[BookSize.SmallSquare].height,
  [BookSize.Square]: BookSizes[BookSize.Square].width * 2 + '/' + BookSizes[BookSize.Square].height,
  [BookSize.Horizontal]: BookSizes[BookSize.Horizontal].width * 2 + '/' + BookSizes[BookSize.Horizontal].height,
  [BookSize.Vertical]: BookSizes[BookSize.Vertical].width * 2 + '/' + BookSizes[BookSize.Vertical].height,
}

export const BookPageRatio = {
  [BookSize.SmallSquare]: BookSizes[BookSize.SmallSquare].width + '/' + BookSizes[BookSize.SmallSquare].height,
  [BookSize.Square]: BookSizes[BookSize.Square].width + '/' + BookSizes[BookSize.Square].height,
  [BookSize.Horizontal]: BookSizes[BookSize.Horizontal].width + '/' + BookSizes[BookSize.Horizontal].height,
  [BookSize.Vertical]: BookSizes[BookSize.Vertical].width + '/' + BookSizes[BookSize.Vertical].height,
}

/**
 * Numbers by which multiply height to get width
 */
export const BookSizeWidthScalefactor = {
  [BookSize.SmallSquare]: 1,
  [BookSize.Square]: 1,
  [BookSize.Horizontal]: 1.414516129032258,
  [BookSize.Vertical]: 0.7069555302166477,
}

export enum BookFormat {
  Square = "SQUARE",
  Vertical = "VERTICAL",
  Horizontal = "HORIZONTAL",
}

export const bookFormatFromSizeMap: { [size in BookSize]: BookFormat } = {
  [BookSize.SmallSquare]: BookFormat.Square,
  [BookSize.Square]: BookFormat.Square,
  [BookSize.Vertical]: BookFormat.Vertical,
  [BookSize.Horizontal]: BookFormat.Horizontal,
}

export const BookFormatLabels = {
  [BookFormat.Square]: 'Квадратный',
  [BookFormat.Horizontal]: 'Панорама',
  [BookFormat.Vertical]: 'Портрет',
}

export enum BookCoverType {
  Hard = 'HARD',
  Leatherette = 'LEATHERETTE',
}

export const BookCoverTypeLabels = {
  [BookCoverType.Hard]: 'Твердая',
  [BookCoverType.Leatherette]: 'Экокожа',
}

export enum BookVariantType {
  Standard = 'STANDARD',
  Premium = 'PREMIUM',
}

export const BookVariantTypeLabels = {
  [BookVariantType.Standard]: 'FlexBind',
  [BookVariantType.Premium]: 'Премиум',
}

export enum BookSurfaceType {
  Gloss = 'GLOSS',
  Matte = 'MATTE',
}

export const BookSurfaceTypeLabels = {
  [BookSurfaceType.Gloss]: 'глянцевая',
  [BookSurfaceType.Matte]: 'сатиновая',
}
export const BookSurfaceTypePageLabels = {
  [BookSurfaceType.Gloss]: 'Глянцевые страницы',
  [BookSurfaceType.Matte]: 'Сатиновые страницы',
}
export enum PageType {
  Front = 'front',
  Page = 'page',
  Back = 'back',
}

export enum BookTemplateCategory {
  Vacation = "VACATION",
  Wedding = "WEDDING",
  Children = "CHILDREN",
  Animals = "ANIMALS",
  Holidays = "HOLIDAYS",
  Universal = "UNIVERSAL",
}

export const BookTemplateCategoryLabels = {
  [BookTemplateCategory.Vacation]: 'Отпуск',
  [BookTemplateCategory.Wedding]: 'Свадьба',
  [BookTemplateCategory.Children]: 'Дети',
  [BookTemplateCategory.Animals]: 'Животные',
  [BookTemplateCategory.Holidays]: 'Праздники',
  [BookTemplateCategory.Universal]: 'Универсальные',
}

export const BookTemplateCategoryImagePath = {
  [BookTemplateCategory.Vacation]: '/images/cat_vacation.jpg',
  [BookTemplateCategory.Wedding]: '/images/cat_wedding.jpg',
  [BookTemplateCategory.Children]: '/images/cat_children.jpg',
  [BookTemplateCategory.Animals]: '/images/cat_animals.jpg',
  [BookTemplateCategory.Holidays]: '/images/cat_holidays.jpg',
  [BookTemplateCategory.Universal]: '/images/cat_universal.jpg',
}

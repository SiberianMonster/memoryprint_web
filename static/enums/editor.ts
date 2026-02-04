/**
 * Tabs of editor left control panel
 */
export enum EditorTab {
  Photos = 'Photos',
  Layouts = 'Layouts',
  Backgrounds = 'Backgrounds',
  Decorations = 'Decorations',
  Text = 'Text',
}

/**
 * Page backgroud type
 */
export enum BackgroundType {
  Color = 'Color',
  Image = 'Image',
}

/**
 * Types of editor objects
 */
export enum ObjectType {
  Photo = 'photo',
  Decoration = 'decoration',
  Text = 'text',
}

/**
 * Types of editor object shadow
 */
export enum ShadowType {
  SmallBottomRight = 1,
  BigBottomRight = 2,
  Bottom = 3,
  Center = 4,
}

/**
 * Fabric props by type of editor object shadow
 */
export const ShadowPropsByType = {
  [ShadowType.SmallBottomRight]: { offsetX: 15, offsetY: 15, blur: 45 },
  [ShadowType.BigBottomRight]: { offsetX: 35, offsetY: 35, blur: 80 },
  [ShadowType.Bottom]: { offsetX: -5, offsetY: 35, blur: 45 },
  [ShadowType.Center]: { offsetX: 15, offsetY: 15, blur: 80 },
}

/**
 * Types of image form
 */
export enum ImageFormType {
  Rect = 'Rect',
  Circle = 'Circle',
  Ellipse = 'Ellipse',
  Heart = 'Heart',
  Star = 'Star',
}

export const RectFormType = [ ImageFormType.Rect, ImageFormType.Circle, ImageFormType.Ellipse ]

export const EllipseFormType = [ ImageFormType.Circle, ImageFormType.Ellipse ]
export const DefaultPhotoSrc = '/images/default.png'

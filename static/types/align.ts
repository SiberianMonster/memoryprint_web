export const DefaultMagnetizationDistance = 7
export const DefaultLineWidth = 2

export interface FabricBoundingRect {
  left: number
  top: number
  width: number
  height: number
}

export interface AlignPoints {
  left: number
  top: number
  right: number
  bottom: number
  centerX: number
  centerY: number
  availableAligns?: AlignType[]
}

export interface Align {
  target: AlignType
  reference: AlignType
  referenceRect: AlignPoints
  offset: number
}

export interface ReferenceRect {
  width: number
  height: number
  left: number
  top: number
  angle: number
  availableAligns?: AlignType[]
}

export enum AlignType {
  Left = 'left',
  Rigth = 'rigth',
  Top = 'top',
  Bottom = 'bottom',
  CenterX = 'center-x',
  CenterY = 'center-y',
}

export enum CornerType {
  BottomLeft = 'bl',
  BottomRight = 'br',
  TopLeft = 'tl',
  TopRight = 'tr',
  Bottom = 'mb',
  Left = 'ml',
  Right = 'mr',
  Top = 'mt',
}

export const AlignTypesByCornerType = {
  [CornerType.BottomLeft]: [ AlignType.Bottom, AlignType.Left ],
  [CornerType.BottomRight]: [ AlignType.Bottom, AlignType.Rigth ],
  [CornerType.TopLeft]: [ AlignType.Top, AlignType.Left ],
  [CornerType.TopRight]: [ AlignType.Top, AlignType.Rigth ],
  [CornerType.Bottom]: [ AlignType.Bottom ],
  [CornerType.Left]: [ AlignType.Left ],
  [CornerType.Right]: [ AlignType.Rigth ],
  [CornerType.Top]: [ AlignType.Top ],
}

export const OriginsByCornerType = {
  [CornerType.BottomLeft]: { x: 'left', y: 'bottom' },
  [CornerType.BottomRight]: { x: 'right', y: 'bottom' },
  [CornerType.TopLeft]: { x: 'left', y: 'top' },
  [CornerType.TopRight]: { x: 'right', y: 'top' },
  [CornerType.Bottom]: { x: 'center', y: 'bottom' },
  [CornerType.Left]: { x: 'left', y: 'center' },
  [CornerType.Right]: { x: 'right', y: 'center' },
  [CornerType.Top]: { x: 'center', y: 'top' },
}

export const OppositeCornerType = {
  [CornerType.TopRight]: CornerType.BottomLeft,
  [CornerType.TopLeft]: CornerType.BottomRight,
  [CornerType.BottomRight]: CornerType.TopLeft,
  [CornerType.BottomLeft]: CornerType.TopRight,
  [CornerType.Top]: CornerType.Bottom,
  [CornerType.Right]: CornerType.Left,
  [CornerType.Left]: CornerType.Right,
  [CornerType.Bottom]: CornerType.Top,
}

export const OppositeOriginsByCornerType = {
  [CornerType.TopRight]: { x: 'left', y: 'bottom' },
  [CornerType.TopLeft]: { x: 'right', y: 'bottom' },
  [CornerType.BottomRight]: { x: 'left', y: 'top' },
  [CornerType.BottomLeft]: { x: 'right', y: 'top' },
  [CornerType.Top]: { x: 'center', y: 'bottom' },
  [CornerType.Right]: { x: 'left', y: 'center' },
  [CornerType.Left]: { x: 'right', y: 'center' },
  [CornerType.Bottom]: { x: 'center', y: 'top' },
}

export const referenceAligns: { [ targetAlign: string ]: AlignType[] } = {
  [AlignType.Left]: [ AlignType.Left, AlignType.Rigth ],
  [AlignType.Rigth]: [ AlignType.Left, AlignType.Rigth ],
  [AlignType.CenterX]: [ AlignType.CenterX ],
  [AlignType.Top]: [ AlignType.Top, AlignType.Bottom ],
  [AlignType.Bottom]: [ AlignType.Top, AlignType.Bottom ],
  [AlignType.CenterY]: [ AlignType.CenterY ],
}

export const sideByAlignType: { [ alignType: string ]: keyof AlignPoints } = {
  [AlignType.Left]: 'left',
  [AlignType.Rigth]: 'right',
  [AlignType.CenterX]: 'centerX',
  [AlignType.Top]: 'top',
  [AlignType.Bottom]: 'bottom',
  [AlignType.CenterY]: 'centerY',
}

export const proportionalCorners = [
  CornerType.BottomLeft,
  CornerType.BottomRight,
  CornerType.TopLeft,
  CornerType.TopRight,
]

import { fabric } from 'fabric'
import { AlignService } from './align-service.class'
import {
  Align,
  AlignPoints,
  AlignType,
  DefaultLineWidth,
  DefaultMagnetizationDistance,
  FabricBoundingRect,
  referenceAligns,
  ReferenceRect,
  sideByAlignType,
} from '~/static/types/align'
import { ScaleAlign } from '~/utils/editor/aligns/scale.class'
import { DragAlign } from '~/utils/editor/aligns/drag.class'

export class AlignPlugin {
  originalPosition: FabricBoundingRect | undefined
  objects: ReferenceRect[] = []
  referenceRects: AlignPoints[] = []
  dataUpdated: boolean = false

  magnetizationDistance = DefaultMagnetizationDistance
  lineWidth = DefaultLineWidth

  alignsServices: { [ eventType: string ]: AlignService }

  constructor() {
    const scaleAlign = new ScaleAlign()
    const dragAlign = new DragAlign()
    this.alignsServices = {
      'scale': scaleAlign,
      'scaleX': scaleAlign,
      'scaleY': scaleAlign,
      'drag': dragAlign,
    }
  }

  reinit(zoom: number) {
    this.magnetizationDistance = DefaultMagnetizationDistance / zoom
    this.lineWidth = DefaultLineWidth / zoom
  }

  startAlign(target: fabric.Object, objects: ReferenceRect[]) {
    const position = target.getPointByOrigin('left', 'top')
    this.originalPosition = {
      left: position.x,
      top: position.y,
      width: target.getScaledWidth(),
      height: target.getScaledHeight(),
    }
    this.objects = objects
    this.dataUpdated = true
  }

  finishAlign() {
    this.originalPosition = undefined
  }

  align(event: fabric.IEvent): number[][] {
    if (
      !this.originalPosition ||
      !event.transform ||
      !(event.transform.action in this.alignsServices) ||
      !event.target
    ) {
      return []
    }

    const align = this.alignsServices[event.transform.action]
    const objectAfterTransform = align.getObjectAfterTransform(this.originalPosition, event)

    const aligns: { [ alignType: string ]: Align[] } = {
      [AlignType.Left]: [],
      [AlignType.Rigth]: [],
      [AlignType.CenterX]: [],
      [AlignType.Top]: [],
      [AlignType.Bottom]: [],
      [AlignType.CenterY]: [],
    }

    const targetPoints = this.calculateAlignPoints(objectAfterTransform.getBoundingRect(true))
    let alignExists = false
    this.getReferencesRects().forEach((reference) => {
      align.getAlignTypes(event).forEach((targetAlign) => {
        referenceAligns[targetAlign].forEach((referenceAlign) => {
          if (reference.availableAligns !== undefined && !reference.availableAligns.includes(referenceAlign)) {
            return
          }
          const align = this.getAlign(targetPoints, reference, targetAlign, referenceAlign)
          if (align !== undefined) {
            aligns[targetAlign].push(align)
            alignExists = true
          }
        })
      })
    })

    if (!alignExists) {
      return []
    }

    const alignByAligns = align.alignObject(objectAfterTransform, aligns, event)

    const linesCoords: number[][] = []
    alignByAligns.forEach((align) => {
      linesCoords.push(this.getAlignLineCoords(
        this.calculateAlignPoints((<fabric.Object>event.target).getBoundingRect(true)),
        align.referenceRect,
        align.reference,
      ))
    })

    return linesCoords
  }

  getAlign(
    target: AlignPoints,
    reference: AlignPoints,
    targetAlign: AlignType,
    referenceAlign: AlignType,
  ): Align | undefined {
    const targetSide = sideByAlignType[targetAlign]
    const referenceSide = sideByAlignType[referenceAlign]
    if (
      !(targetSide in target) ||
      typeof target[targetSide] !== 'number' ||
      !(referenceSide in reference) ||
      typeof reference[referenceSide] !== 'number'
    ) {
      return undefined
    }
    const diff = target[targetSide] - reference[referenceSide]
    if (Math.abs(diff) > this.magnetizationDistance) {
      return undefined
    }
    return { target: targetAlign, reference: referenceAlign, referenceRect: reference, offset: diff }
  }

  getAlignLineCoords(
    object1: AlignPoints,
    object2: AlignPoints,
    referenceAlignType: AlignType,
  ): number[] {
    let startX = 0, startY = 0, endX = 0, endY = 0
    if (referenceAlignType === AlignType.Left) {
      startX = object2.left
      endX = object2.left
      startY = Math.min(object1.top, object2.top)
      endY = Math.max(object1.bottom, object2.bottom)
    } else if (referenceAlignType === AlignType.Rigth) {
      startX = object2.right
      endX = object2.right
      startY = Math.min(object1.top, object2.top)
      endY = Math.max(object1.bottom, object2.bottom)
    } else if (referenceAlignType === AlignType.CenterX) {
      startX = object2.centerX
      endX = object2.centerX
      startY = Math.min(object1.top, object2.top)
      endY = Math.max(object1.bottom, object2.bottom)
    } else if (referenceAlignType === AlignType.Top) {
      startX = Math.min(object1.left, object2.left)
      endX = Math.max(object1.right, object2.right)
      startY = object2.top
      endY = object2.top
    } else if (referenceAlignType === AlignType.Bottom) {
      startX = Math.min(object1.left, object2.left)
      endX = Math.max(object1.right, object2.right)
      startY = object2.bottom
      endY = object2.bottom
    } else { // CenterY
      startX = Math.min(object1.left, object2.left)
      endX = Math.max(object1.right, object2.right)
      startY = object2.centerY
      endY = object2.centerY
    }
    return [ startX, startY, endX, endY ]
  }

  getAlignLine(coords: number[]): fabric.Line {
    return new fabric.Line(coords, {
      stroke: '#C01751',
      strokeWidth: this.lineWidth,
    })
  }

  getReferencesRects(): AlignPoints[] {
    if (this.dataUpdated) {
      this.referenceRects = this.objects.map((object) => {
        return this.calculateAlignPoints(new fabric.Rect(object).getBoundingRect(true), object.availableAligns)
      })
    }
    return this.referenceRects
  }

  calculateAlignPoints(rect: FabricBoundingRect, availableAligns?: AlignType[]): AlignPoints {
    return {
      left: rect.left,
      right: rect.left + rect.width,
      top: rect.top,
      bottom: rect.top + rect.height,
      centerX: rect.left + rect.width / 2,
      centerY: rect.top + rect.height / 2,
      availableAligns: availableAligns,
    }
  }
}

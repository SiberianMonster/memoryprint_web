import { fabric } from 'fabric'
import {
  Align,
  AlignType,
  FabricBoundingRect,
  CornerType,
  AlignTypesByCornerType,
  OppositeCornerType,
  OriginsByCornerType,
} from '~/static/types/align'
import { AlignService } from '~/utils/editor/align-service.class'
import {
  getVectorByTwoCoordinates,
  getHorizontalVector,
  getVericalVector,
  getParallelVector,
  getVectorsByOrigins,
} from '~/utils/VectorHelper'

export class ScaleAlign extends AlignService {
  getObjectAfterTransform(object: FabricBoundingRect, event: fabric.IEvent): fabric.Rect {
    if (!event.transform || !event.target || !event.pointer || !event.pointer.x || !event.pointer.y) {
      return new fabric.Rect()
    }
    const originalRect = new fabric.Rect({
      left: object.left,
      top: object.top,
      width: object.width,
      height: object.height,
      angle: event.target.angle,
      canvas: event.target.canvas,
    })
    const originalRectTransform = {
      ...event.transform,
      target: originalRect,
    }
    originalRect.controls[event.transform.corner].actionHandler(
      <MouseEvent>event.e,
      originalRectTransform,
      event.pointer.x,
      event.pointer.y,
    )
    return originalRect
  }

  getAlignTypes(event: fabric.IEvent): AlignType[] {
    return AlignTypesByCornerType[<CornerType>event.transform?.corner]
  }

  alignObject(
    objectAfterTransform: fabric.Object,
    alignsBySide: { [ alignType: string ]: Align[] },
    event: fabric.IEvent,
  ): Align[] {
    if (!event.transform || !objectAfterTransform.canvas || !event.target) {
      return []
    }

    const newAligns: Align[] = []
    Object.values(alignsBySide).forEach((sideAligns) => {
      newAligns.push(...sideAligns)
    })
    const align = this.getMinimalAligns(newAligns)[0] ?? undefined

    if (!align) {
      return []
    }

    const scaleToVector = this.getAlignReferenceVector(objectAfterTransform.canvas, align)
    if (!scaleToVector) {
      return []
    }

    const transformCorner = <CornerType>event.transform.corner
    const scaleToPoint = this.getScaleToPoint(objectAfterTransform, transformCorner, scaleToVector)

    if (scaleToPoint !== undefined) {
      const transformNotFireEvent = {
        ...event.transform,
        fireEvent: false,
      }
      event.target.controls[transformCorner].actionHandler(
        <MouseEvent>event.e,
        transformNotFireEvent,
        scaleToPoint.x,
        scaleToPoint.y,
      )
      return [ align ]
    }

    return []
  }

  getIntersection(vector1: Vector, vector2: Vector) {
    return fabric.Intersection.intersectLineLine(
      vector1.start,
      vector1.end,
      vector2.start,
      vector2.end,
    ).points?.[0]
  }

  getCornerPosition(object: fabric.Object, corner: CornerType) {
    return object.getPointByOrigin(
      OriginsByCornerType[corner].x,
      OriginsByCornerType[corner].y,
    )
  }

  getAlignReferenceVector(canvas: fabric.Canvas, align: Align): Vector | undefined {
    switch (align.reference) {
    case AlignType.Left:
      return getVericalVector(canvas, align.referenceRect.left)
    case AlignType.Rigth:
      return getVericalVector(canvas, align.referenceRect.right)
    case AlignType.Top:
      return getHorizontalVector(canvas, align.referenceRect.top)
    case AlignType.Bottom:
      return getHorizontalVector(canvas, align.referenceRect.bottom)
    }
  }

  getScaleToPoint(object: fabric.Object, transformCorner: CornerType, scaleTo: Vector): fabric.Point | undefined {
    if (object.angle === undefined || object.angle === 0) {
      return this.getIntersection(scaleTo, getVectorByTwoCoordinates(
        <fabric.Canvas>object.canvas,
        this.getCornerPosition(object, transformCorner),
        this.getCornerPosition(object, OppositeCornerType[transformCorner]),
      ))
    }

    const vectorsByOrigins = getVectorsByOrigins(object, transformCorner)
    if (!(transformCorner in vectorsByOrigins)) {
      return undefined
    }

    const {
      closestCorner,
      closestCornerPosition,
      closestPointOnVector,
    } = this.getClosestCornerData(object, scaleTo, vectorsByOrigins)

    if (!closestCorner) {
      return undefined
    }

    if (closestCorner === transformCorner) {
      return closestPointOnVector
    }

    const scaleToVector = getParallelVector(
      <fabric.Canvas>object.canvas,
      { start: this.getCornerPosition(object, transformCorner), end: closestCornerPosition },
      closestPointOnVector,
    )
    return this.getIntersection(scaleToVector, vectorsByOrigins[transformCorner])
  }

  getClosestCornerData(object: fabric.Object, scaleTo: Vector, vectorsByOrigins: { [corner: string]: Vector }): {
    closestCorner: CornerType
    closestCornerPosition: fabric.Point
    closestPointOnVector: fabric.Point
  } | {
    closestCorner: undefined
    closestCornerPosition: undefined
    closestPointOnVector: undefined
  } {
    let closestCornerData: {
      corner: CornerType
      cornerPosition: fabric.Point
      closestPointOnVector: fabric.Point
      distanse: number
    } | undefined

    (<CornerType[]>Object.keys(vectorsByOrigins)).forEach((corner) => {
      const closestPointOnVector = this.getIntersection(scaleTo, vectorsByOrigins[corner])

      if (closestPointOnVector !== undefined) {
        const cornerPosition = this.getCornerPosition(object, corner)
        const offsetX = closestPointOnVector.x - cornerPosition.x
        const offsetY = closestPointOnVector.y - cornerPosition.y
        const distanse = Math.round(Math.sqrt(offsetX * offsetX + offsetY * offsetY))
        if (!closestCornerData || distanse < closestCornerData.distanse) {
          closestCornerData = { corner, cornerPosition, distanse, closestPointOnVector }
        }
      }
    })

    return closestCornerData ? {
      closestCorner: closestCornerData.corner,
      closestCornerPosition: closestCornerData.cornerPosition,
      closestPointOnVector: closestCornerData.closestPointOnVector,
    } : {
      closestCorner: undefined,
      closestCornerPosition: undefined,
      closestPointOnVector: undefined,
    }
  }
}

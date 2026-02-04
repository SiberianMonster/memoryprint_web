import { fabric } from 'fabric'
import { Align, AlignType, FabricBoundingRect } from '~/static/types/align'
import { AlignService } from '~/utils/editor/align-service.class'

export class DragAlign extends AlignService {
  getObjectAfterTransform(object: FabricBoundingRect, event: fabric.IEvent): fabric.Rect {
    if (!event.target) {
      return new fabric.Rect()
    }
    const newPosition: fabric.Point = new fabric.Point(
      (event.pointer?.x ?? 0) - (event.transform?.offsetX ?? 0),
      (event.pointer?.y ?? 0) - (event.transform?.offsetY ?? 0),
    )
    return new fabric.Rect({
      width: object.width,
      height: object.height,
      left: newPosition.x,
      top: newPosition.y,
      angle: event.target.angle,
      flipX: event.target.flipX,
      flipY: event.target.flipY,
    })
  }

  getAlignTypes(): AlignType[] {
    return [ AlignType.Top, AlignType.Bottom, AlignType.CenterY, AlignType.Left, AlignType.Rigth, AlignType.CenterX ]
  }

  alignObject(
    objectAfterTransform: fabric.Object,
    alignsBySide: { [ alignType: string ]: Align[] },
    event: fabric.IEvent,
  ): Align[] {
    if (!event?.target) {
      return []
    }

    const aligns = [
      ...this.getMinimalAligns([
        ...alignsBySide[AlignType.Left],
        ...alignsBySide[AlignType.Rigth],
        ...alignsBySide[AlignType.CenterX],
      ]),
      ...this.getMinimalAligns([
        ...alignsBySide[AlignType.Top],
        ...alignsBySide[AlignType.Bottom],
        ...alignsBySide[AlignType.CenterY],
      ]),
    ]

    const targetRect = objectAfterTransform.getBoundingRect(true)
    aligns.forEach((align) => {
      switch (align.reference) {
      case AlignType.Left:
        if (align.target === AlignType.Left) {
          targetRect.left = align.referenceRect.left
        } else {
          targetRect.left = align.referenceRect.left - targetRect.width
        }
        break
      case AlignType.Rigth:
        if (align.target === AlignType.Rigth) {
          targetRect.left = align.referenceRect.right - targetRect.width
        } else {
          targetRect.left = align.referenceRect.right
        }
        break
      case AlignType.CenterX:
        targetRect.left = align.referenceRect.centerX - (targetRect.width / 2)
        break
      case AlignType.Top:
        if (align.target === AlignType.Top) {
          targetRect.top = align.referenceRect.top
        } else {
          targetRect.top = align.referenceRect.top - targetRect.height
        }
        break
      case AlignType.Bottom:
        if (align.target === AlignType.Bottom) {
          targetRect.top = align.referenceRect.bottom - targetRect.height
        } else {
          targetRect.top = align.referenceRect.bottom
        }
        break
      default: // CenterY
        targetRect.top = align.referenceRect.centerY - (targetRect.height / 2)
        break
      }
    })
    event.target.setPositionByOrigin(
      new fabric.Point(targetRect.left + targetRect.width / 2, targetRect.top + targetRect.height / 2),
      'center',
      'center',
    )
    event.target.setCoords()
    return aligns
  }
}

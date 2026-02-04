import { fabric } from 'fabric'
import { ObjectType } from '~/static/enums/editor'
import { Image } from '~/utils/editor/image.class'

export class Decoration extends Image {
  constructor(zoom: number, positionOffsetX: number, positionOffsetY: number, image: HTMLImageElement) {
    super(
      ObjectType.Decoration,
      zoom,
      positionOffsetX,
      positionOffsetY,
      image,
      (options: fabric.IObjectOptions) => {
        return new fabric.Rect({
          ...options,
          width: image.width,
          height: image.height,
          fill: undefined,
        })
      },
      (options: fabric.IObjectOptions) => {
        return new fabric.Rect({
          ...options,
          width: image.width,
          height: image.height,
          fill: undefined,
        })
      },
    )
  }
}

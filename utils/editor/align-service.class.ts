import { Align, AlignType, FabricBoundingRect } from '~/static/types/align'

export abstract class AlignService {
  abstract getObjectAfterTransform(object: FabricBoundingRect, event: fabric.IEvent): fabric.Rect

  abstract getAlignTypes(event: fabric.IEvent): AlignType[]

  abstract alignObject(
    objectAfterTransform: fabric.Rect,
    alignsBySide: { [ alignType: string ]: Align[] },
    event: fabric.IEvent,
  ): Align[]

  getMinimalAligns(aligns: Align[]): Align[] {
    let minAlign: number = aligns[0]?.offset ?? 0
    aligns.forEach((align) => {
      if (align.offset < minAlign) {
        minAlign = align.offset
      }
    })
    const resultAligns: Align[] = []
    aligns.forEach((align) => {
      if (align.offset === minAlign) {
        resultAligns.push(align)
      }
    })
    return resultAligns
  }
}

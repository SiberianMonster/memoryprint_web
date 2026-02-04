import { ObjectData } from '~/static/types/editor'
import { EditorObject } from '~/utils/editor/object.class'
import { ReferenceRect } from '~/static/types/align'

export const generateReferencesRects = (
  objects: ObjectData[],
  offsetX: number,
  offsetY: number,
  excludeId: string[],
): ReferenceRect[] => {
  return objects.map((object) => {
    return <EditorObject>JsonParseWithUndefined(object.data)
  }).filter((object) => {
    return !excludeId.includes(object.id)
  }).map((object) => {
    return {
      left: object.left + offsetX,
      top: object.top + offsetY,
      width: object.width,
      height: object.height,
      angle: object.angle,
    }
  })
}

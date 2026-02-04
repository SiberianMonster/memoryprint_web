/**
 * Note: В фабрике не существует такого объекта, как "вектор", поэтому в данном контексте
 * вектор - это линия, начало и конец которой лежат за пределами canvas
 */

import { fabric } from 'fabric'
import { CornerType, OppositeOriginsByCornerType, OriginsByCornerType } from '~/static/types/align'

export interface Vector {
  start: fabric.Point
  end: fabric.Point
}

export const getVectorsByOrigins = (object: fabric.Object, direction: CornerType): { [corner: string]: Vector } => {
  const vectorsByCorners: { [corner: string]: Vector } = {}
  const directionOrigins = OriginsByCornerType[direction]
  Object.values(CornerType).forEach((corner) => {
    const cornerOrigins = OriginsByCornerType[corner]
    if (
      corner !== direction &&
      (cornerOrigins.x === 'center' || cornerOrigins.y === 'center') ||
      (cornerOrigins.x !== directionOrigins.x && cornerOrigins.y !== directionOrigins.y)
    ) {
      return
    }

    const point = object.getPointByOrigin(cornerOrigins.x, cornerOrigins.y)
    let oppositePoint: fabric.Point
    if (corner === direction) {
      oppositePoint = object.getPointByOrigin(
        OppositeOriginsByCornerType[corner].x,
        OppositeOriginsByCornerType[corner].y,
      )
    } else if (cornerOrigins.y === directionOrigins.y) {
      oppositePoint = object.getPointByOrigin(
        cornerOrigins.x,
        OppositeOriginsByCornerType[corner].y,
      )
    } else {
      oppositePoint = object.getPointByOrigin(
        OppositeOriginsByCornerType[corner].x,
        cornerOrigins.y,
      )
    }
    vectorsByCorners[corner] = getVectorByTwoCoordinates(<fabric.Canvas>object.canvas, point, oppositePoint)
  })
  return vectorsByCorners
}

export const getVectorByTwoCoordinates = (
  canvas: fabric.Canvas,
  point1: fabric.Point,
  point2: fabric.Point,
): Vector => {
  let offsetX = point1.x - point2.x
  let offsetY = point1.y - point2.y
  if (offsetX === 0 && offsetY === 0) {
    return { start: point1, end: point2 }
  } else if (offsetX === 0) {
    offsetX = 1
  } else if (offsetY === 0) {
    offsetY = 1
  }
  const canvasWidth = canvas.getWidth()
  const canvasHeight = canvas.getHeight()

  const startMultilier = Math.ceil(Math.max(Math.abs(point1.x / offsetX), Math.abs(point1.y / offsetY)))
  const endMultilier = Math.ceil(Math.max(
    Math.abs(canvasWidth - point1.x / offsetX),
    Math.abs(canvasHeight - point1.y / offsetY),
  ))

  return {
    start: new fabric.Point(point1.x - offsetX * startMultilier, point1.y - offsetY * startMultilier),
    end: new fabric.Point(point1.x + offsetX * endMultilier, point1.y + offsetY * endMultilier),
  }
}

export const getVericalVector = (
  canvas: fabric.Canvas,
  xCoord: number,
): Vector => {
  return { start: new fabric.Point(xCoord, 0), end: new fabric.Point(xCoord, canvas.getHeight()) }
}

export const getHorizontalVector = (
  canvas: fabric.Canvas,
  yCoord: number,
): Vector => {
  return { start: new fabric.Point(0, yCoord), end: new fabric.Point(canvas.getWidth(), yCoord) }
}

export const getParallelVector = (
  canvas: fabric.Canvas,
  vector: Vector,
  point: fabric.Point,
): Vector => {
  const point2 = new fabric.Point(point.x + vector.start.x - vector.end.x, point.y + vector.start.y - vector.end.y)
  return getVectorByTwoCoordinates(canvas, point, point2)
}

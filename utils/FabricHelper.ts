import { fabric } from 'fabric'
import { BackgroundType, ObjectType } from '~/static/enums/editor'
import { EditorObject, FabricObject } from "~/utils/editor/object.class"
import { Decoration } from '~/utils/editor/objects/decoration.class'
import { Photo } from '~/utils/editor/objects/photo.class'
import { ImageFilters } from '~/utils/editor/filters'
import { Text } from '~/utils/editor/objects/text.class'
import { Image as ImageModel } from '~/utils/editor/image.class'
import { CanvasData, ObjectData, PageParameters } from '~/static/types/editor'
import { loadFont } from '~/utils/Helpers'
import { Page } from '~/static/types/book'
import { PageType } from '~/static/enums/book'
import { WaitingData, runCallbackAfterWaitingDataLoaded } from '~/utils/Helpers'

export const compressImage = (imageUrl: string, callback: (imageDataUrl: string) => void) => {
  fabric.util.loadImage(imageUrl, (image) => {
    const canvas = new fabric.StaticCanvas(document.createElement('canvas'))
    canvas.setDimensions({
      width: image.width,
      height: image.height,
    })

    const rect = new fabric.Rect({
      width: image.width,
      height: image.height,
      fill: new fabric.Pattern({
        source: image,
        repeat: 'no-repeat',
      }),
    })
    canvas.centerObject(rect)
    canvas.add(rect)
    canvas.renderAll()

    const previewHeight = 150
    const previewWidth = 150
    const previewZoom = calculateZoom(
      image.width,
      image.height,
      previewWidth,
      previewHeight,
    )
    canvas.setZoom(previewZoom)
    canvas.renderAll()

    const dataUrl = canvas.toDataURL({
      width: image.width * previewZoom,
      height: image.height * previewZoom,
      left: 0,
      top: 0,
      format: 'png',
    })
    callback(dataUrl)
  })
}

/**
 * Generates page preview
 * @param page Page data
 * @param size Book size
 * @param callback Callback called after image generated
 */
export const generatePageImage = (page: Page, params: PageParameters, callback: (imageDataUrl: string) => void) => {
  const canvas = new fabric.StaticCanvas(document.createElement('canvas'))
  const width = params.width + params.supplements.inner + params.supplements.outher
  const height = params.height + params.supplements.top + params.supplements.bottom
  canvas.setDimensions({
    width: width,
    height: height,
  })

  const leftSupplements = (page.type === PageType.Front) ?
    params.supplements.inner : (page.type === PageType.Back) ?
      params.supplements.outher : (page.sort % 2 === 1) ?
        params.supplements.inner : params.supplements.outher

  const data: CanvasData = page.data ? JSON.parse(page.data) : { objects: [] }
  applyBackground(
    canvas,
    width,
    height,
    data.backgroundType,
    data.background,
    () => {
      initObjectsFromJson(data.objects, 1, leftSupplements, params.supplements.top, true, (objects) => {
        objects.forEach((object) => {
          canvas.add(object.group)
          object.group.set({
            left: object.left + leftSupplements,
            top: object.top + params.supplements.top,
          })
          object.group.setCoords()
          object.afterModified()
        })
    
        canvas.renderAll()

        const dataUrl = canvas.toDataURL({
          width: width,
          height: height,
          left: 0,
          top: 0,
          format: 'png',
        })
        callback(dataUrl)
      })
    },
  )
}

/**
 * Generates page small preview without suppliments
 * @param page Page data
 * @param size Book size
 * @param callback Callback called after image generated
 */
export const generatePagePreview = (page: Page, params: PageParameters, callback: (imageDataUrl: string) => void) => {
  const canvas = new fabric.StaticCanvas(document.createElement('canvas'))
  const width = params.width + params.supplements.inner + params.supplements.outher
  const height = params.height + params.supplements.top + params.supplements.bottom
  canvas.setDimensions({
    width: width,
    height: height,
  })

  const zoom = calculateZoom(params.width, params.height, params.previewWidth, params.previewHeight)
  canvas.setZoom(zoom)

  const leftSupplements = (page.type === PageType.Front) ?
    params.supplements.inner : (page.type === PageType.Back) ?
      params.supplements.outher : (page.sort % 2 === 1) ?
        params.supplements.inner : params.supplements.outher

  const data: CanvasData = page.data ? JSON.parse(page.data) : { objects: [] }
  applyBackground(
    canvas,
    width,
    height,
    data.backgroundType,
    data.background,
    () => {
      initObjectsFromJson(data.objects, zoom, leftSupplements, params.supplements.top, false, (objects) => {
        objects.forEach((object) => {
          canvas.add(object.group)
          object.group.set({
            left: object.left + leftSupplements,
            top: object.top + params.supplements.top,
          })
          object.group.setCoords()
          object.afterModified()
        })
    
        canvas.renderAll()

        const dataUrl = canvas.toDataURL({
          width: params.previewWidth,
          height: params.previewHeight,
          left: leftSupplements * zoom,
          top: params.supplements.top * zoom,
          format: 'png',
        })
        callback(dataUrl)
      })
    },
  )
}

export const generateSpineImages = (
  backgroundType: BackgroundType | undefined,
  background: string | undefined,
  params: PageParameters,
  callback: (previewDataUrl: string, creatingDataUrl: string) => void,
) => {
  const canvas = new fabric.StaticCanvas(document.createElement('canvas'))
  const width = 83
  const height = params.height + params.supplements.top + params.supplements.bottom
  canvas.setDimensions({
    width: width,
    height: height,
  })

  const zoom = Math.min(params.previewHeight / height, 1)

  applyBackground(
    canvas,
    width,
    height,
    backgroundType,
    background,
    () => {
      const previewDataUrl = canvas.toDataURL({
        width: width,
        height: height,
        left: 0,
        top: 0,
        format: 'png',
      })

      canvas.setZoom(zoom)
      canvas.renderAll()

      const creatingDataUrl = canvas.toDataURL({
        width: width * zoom,
        height: height * zoom,
        left: 0,
        top: params.supplements.top * zoom,
        format: 'png',
      })
      callback(previewDataUrl, creatingDataUrl)
    },
    true,
  )
}

/**
 * Generates control for cropping image
 * @param object Editor image
 * @returns Crop control
 */
export const getCropCotrol = (object: ImageModel): fabric.Control => {
  const img = document.createElement('img')
  img.src = '/images/crop.svg'
  return new fabric.Control({
    x: 0,
    y: 0,
    cursorStyle: 'grab',
    actionName: 'crop',
    mouseDownHandler: (e, transform, x, y) => {
      if (transform.action !== 'crop') {
        return false
      }
      const bluredMatrix = object.group.calcTransformMatrix()
      const angleRadians = -object.angle * (Math.PI / 180)
      const rotatePoint = new fabric.Point(bluredMatrix[4], bluredMatrix[5])
      const eventPoint = new fabric.Point(x, y)
      const eventPointRotated = fabric.util.rotatePoint(eventPoint, rotatePoint, angleRadians)
      object.group.canvas?.fire('object:crop:before', {
        action: 'crop',
        e: e,
        transform: transform,
        target: object.group,
        x: eventPointRotated.x,
        y: eventPointRotated.y,
      })
      return true
    },
    mouseUpHandler: (e, transform) => {
      object.group.canvas?.fire('object:crop:after', { action: 'crop', e, transform, target: object.group })
      object.group.canvas?.fire('object:modified', { action: 'crop', e, transform, target: object.group })
      return false
    },
    actionHandler: (e, transform, x, y) => {
      const bluredMatrix = object.group.calcTransformMatrix()
      const angleRadians = -object.angle * (Math.PI / 180)
      const rotatePoint = new fabric.Point(bluredMatrix[4], bluredMatrix[5])
      const eventPoint = new fabric.Point(x, y)
      const eventPointRotated = fabric.util.rotatePoint(eventPoint, rotatePoint, angleRadians)
      object.group.canvas?.fire('object:crop', {
        action: 'crop',
        e: e,
        transform: transform,
        target: object.group,
        x: eventPointRotated.x,
        y: eventPointRotated.y,
      })
      return false
    },
    render: (ctx, left, top, _styleOverride, fabricObject) => {
      const size = 32
      ctx.save()
      ctx.translate(left, top)
      ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle ?? 0))
      ctx.drawImage(img, -size / 2, -size / 2, size, size)
      ctx.restore()
    },
    sizeX: 32,
    sizeY: 32,
  })
}

/**
 * Sets fabric corners
 */
export const setCorners = () => {
  fabric.Object.prototype.set('cornerColor', '#C01751')
  fabric.Object.prototype.set('cornerStrokeColor', '#C01751')
  fabric.Object.prototype.set('borderColor', '#C01751')
  fabric.Object.prototype.set('transparentCorners', false)
  fabric.Object.prototype.set('cornerSize', 9)
  fabric.Object.prototype.set('borderOpacityWhenMoving', undefined)
  const originalMtr = fabric.Object.prototype.controls.mtr
  fabric.Object.prototype.controls.mtr.positionHandler = (
    dim: { x: number, y: number },
    finalMatrix: unknown[],
    fabricObject: fabric.Object,
  ): fabric.Point => {
    const originalPoint = fabric.util.transformPoint(
      new fabric.Point(originalMtr.x * dim.x + originalMtr.offsetX, originalMtr.y * dim.y + originalMtr.offsetY),
      finalMatrix,
    )

    const aCoords = fabricObject.aCoords

    if (!aCoords) {
      return originalPoint
    }

    const zoom = fabricObject.canvas?.getZoom() ?? 1

    const getMidpoint = (point1: fabric.Point, point2: fabric.Point) => {
      return {
        x: (point1.x + point2.x) / 2 * zoom,
        y: (point1.y + point2.y) / 2 * zoom,
      }
    }

    // Containing information about the object sides: points of the sides and their midpoints
    const sides = {
      t: getMidpoint(aCoords.tl, aCoords.tr),
      r: getMidpoint(aCoords.tr, aCoords.br),
      b: getMidpoint(aCoords.br, aCoords.bl),
      l: getMidpoint(aCoords.bl, aCoords.tl),
    }

    // Calculates the angle of inclination of the "bottom" side
    let highestSide = sides.t
    let offsetX = originalPoint.x - sides.t.x
    let offsetY = originalPoint.y - sides.t.y
    ;(<(keyof typeof sides)[]>Object.keys(sides)).forEach((side) => {
      if (sides[side].y < highestSide.y) {
        highestSide = sides[side]
        if (side === 't') {
          offsetX = originalPoint.x - sides.t.x
          offsetY = originalPoint.y - sides.t.y
        } else if (side === 'b') {
          offsetX = sides.t.x - originalPoint.x
          offsetY = sides.t.y - originalPoint.y
        } else if (side === 'r') {
          offsetX = sides.t.y - originalPoint.y
          offsetY = originalPoint.x - sides.t.x
        } else if (side === 'l') {
          offsetX = originalPoint.y - sides.t.y
          offsetY = sides.t.x - originalPoint.x
        }
      }
    })

    return new fabric.Point(highestSide.x + offsetX, highestSide.y + offsetY)
  }
  fabric.Object.prototype.controls.mtr.withConnection = false
  fabric.Object.prototype.controls.mtr.offsetY = -30
  const img = new Image()
  img.src = '/images/rotate.svg'
  fabric.Object.prototype.controls.mtr.render = function renderIcon(ctx, left, top, styleOverride, fabricObject) {
    const size = 32
    ctx.save()
    ctx.translate(left, top)
    ctx.rotate(fabric.util.degreesToRadians(fabricObject.angle ?? 0))
    ctx.drawImage(img, -size / 2, -size / 2, size, size)
    ctx.restore()
  }
}

/**
 * Apply callback to object or if object is group - apply callback to every oject in group
 *
 * @param object Object to apply callback
 * @param callback Callback applies to object or every object in group
 */
export const applyToFabricObjects = (object: fabric.Object, callback: (obj: FabricObject) => void) => {
  if (object === undefined || object === null) {
    return
  }
  // if object is group will apply callback to every object in group
  if (!Object.prototype.hasOwnProperty.call(object, 'refObject')) {
    if (Object.prototype.hasOwnProperty.call(object, '_objects')) {
      (<fabric.Group>object)._objects.forEach((groupObject) => {
        applyToFabricObjects(groupObject, callback)
      })
    }
  } else {
    callback(<FabricObject>object)
  }
}

/**
 * Calculate zoom for canvas
 *
 * @param canvasWidth Width of canvas
 * @param canvasHeight Height of canvas
 * @param containerWidth Width of canvas container
 * @param containerHeight Height of canvas container
 * @returns Canvas zoom for canvas can fit in container
 */
export const calculateZoom = (
  canvasWidth: number,
  canvasHeight: number,
  containerWidth: number,
  containerHeight: number,
) => {
  const widthScaleFactor = containerWidth / canvasWidth
  const heightScaleFactor = containerHeight / canvasHeight
  if (widthScaleFactor < 1 || heightScaleFactor < 1) {
    return widthScaleFactor > heightScaleFactor ? heightScaleFactor : widthScaleFactor
  }
  return 1
}

/**
 * Makes duplicate of objects
 * @param objects Objects for cloning
 * @param callback Callback called after objects cloned
 */
export const cloneObjects = (objects: EditorObject[], callback: (newObjects: EditorObject[]) => void) => {
  const zoom = objects[0]?.zoom ?? 1
  const waitingData: WaitingData<{ [sort: number]: EditorObject }> = {
    callbackData: {},
    waitingData: {},
    allDataExecuted: false,
    callback: (objects) => {
      callback(Object.values(objects))
    },
  }
  objects.forEach((object, index) => {
    waitingData.waitingData[object.id] = true
    createObjectFromJson(
      object.type,
      object.toJson([ 'id' ]),
      zoom,
      object.positionOffsetX,
      object.positionOffsetY,
      false,
      (clonedObject) => {
        waitingData.callbackData[index] = clonedObject
        delete waitingData.waitingData[object.id]
        runCallbackAfterWaitingDataLoaded(waitingData)
      },
    )
  })
  waitingData.allDataExecuted = true
  runCallbackAfterWaitingDataLoaded(waitingData)
}

/**
 * Creates objects from json data
 * @param objects Data of objects
 * @param zoom Canvas zoom
 * @param callback Callback called after objects created
 */
export const initObjectsFromJson = (
  objects: ObjectData[],
  zoom: number,
  positionOffsetX: number,
  positionOffsetY: number,
  removePlugs: boolean,
  callback: (newObjects: EditorObject[]) => void,
) => {
  const waitingData: WaitingData<{ [sort: number]: EditorObject }> = {
    callbackData: {},
    waitingData: {},
    allDataExecuted: false,
    callback: (objects) => {
      callback(Object.values(objects))
    },
  }
  objects.forEach((object, index) => {
    const tmpId = guid()
    waitingData.waitingData[tmpId] = true
    createObjectFromJson(
      object.type,
      object.data,
      zoom,
      positionOffsetX,
      positionOffsetY,
      removePlugs,
      (clonedObject) => {
        waitingData.callbackData[index] = clonedObject
        delete waitingData.waitingData[tmpId]
        runCallbackAfterWaitingDataLoaded(waitingData)
      },
    )
  })
  waitingData.allDataExecuted = true
  runCallbackAfterWaitingDataLoaded(waitingData)
}

/**
 * Generates json data of objects
 * @param objects Objects to export
 * @returns Array of objects data
 */
export const generateJsonData = (objects: EditorObject[], propsToExclude: string[] = []): ObjectData[] => {
  const data: ObjectData[] = []
  objects.forEach((object) => {
    data.push({
      type: object.type,
      data: object.toJson(propsToExclude),
    })
  })
  return data
}

/**
 * Creates new object by type and json data
 * @param type Created object type
 * @param data JSON object data
 * @param zoom Canvas zoom
 * @param callback Callback called after object created
 */
export const createObjectFromJson = (
  type: ObjectType,
  data: string,
  zoom: number,
  positionOffsetX: number,
  positionOffsetY: number,
  removePlugs: boolean,
  callback: (object: EditorObject) => void,
) => {
  switch (type) {
  case ObjectType.Photo:
    const parsedData = JsonParseWithUndefined(data)
    if (removePlugs && parsedData.isPlugged) {
      const width = (parsedData.width ?? 100)
      const height = (parsedData.height ?? 100)
      const fakeCanvas = new fabric.StaticCanvas(null, {
        enableRetinaScaling: false,
        width: width,
        height: height,
      })
      const dataURL = fakeCanvas.toDataURL({
        width: width,
        height: height,
        left: 0,
        top: 0,
        format: 'png',
      })
      fabric.util.loadImage(dataURL, (image) => {
        if (image === null) {
          throw createError({ statusCode: 500, statusMessage: 'Error on loading image ' + dataURL })
        }
        parsedData.isPlugged = false
        parsedData.imageUrl = dataURL
        const editorObject = new Photo(zoom, positionOffsetX, positionOffsetY, image, 0)
        editorObject.fromJson(JSON.stringify(parsedData), () => {
          callback(editorObject)
        })
      })
      break
    }
    fabric.util.loadImage(parsedData.imageUrl, (image) => {
      if (image === null) {
        throw createError({ statusCode: 500, statusMessage: 'Error on loading image ' + parsedData.imageUrl })
      }
      const editorObject = new Photo(zoom, positionOffsetX, positionOffsetY, image, parsedData.imageId ?? 0)
      editorObject.fromJson(data, () => {
        callback(editorObject)
      })
    })
    break
  case ObjectType.Decoration:
    fabric.util.loadImage(JsonParseWithUndefined(data).imageUrl, (image) => {
      if (image === null) {
        throw createError({ statusCode: 500, statusMessage: 'Error on loading decoration ' + parsedData.imageUrl })
      }
      const editorObject = new Decoration(zoom, positionOffsetX, positionOffsetY, image)
      editorObject.fromJson(data, () => {
        callback(editorObject)
      })
    })
    break
  case ObjectType.Text:
    let textData = data
    const parsedTextData = JsonParseWithUndefined(textData)
    if (removePlugs && parsedTextData.isPlugMode) {
      parsedTextData.isPlugMode = false
      textData = JSON.stringify(parsedTextData)
    }
    loadFont(parsedTextData.fontFamily, () => {
      const editorObject = new Text(zoom, positionOffsetX, positionOffsetY)
      editorObject.fromJson(textData, () => {
        callback(editorObject)
      })
    })
    break
  }
}

/**
 * Convert value of correction between -100 and 100 to value between -1 and 1
 * @param value Correction value between -100 and 100
 * @returns Correction value
 */
const calculateCorrectionFromValue = (value: number) => {
  return value / 100
}

/**
 * Applies filters to image
 * @param imageSrc Image for applying filters
 * @param filter User image filter
 * @param brightness Percent of brightness
 * @param saturation Percent of saturation
 * @param contrast Percent of contrast
 * @param callback Callback called after filter applied
 */
export const applyImageFilters = (
  imageSrc: string,
  filter: keyof ImageFilters | undefined,
  brightness: number,
  saturation: number,
  contrast: number,
  callback: (image: HTMLImageElement) => void,
) => {
  const filters: fabric.IBaseFilter[] = []
  if (filter !== undefined) {
    filters.push(new fabric.Image.filters[filter as keyof fabric.IAllFilters]())
  }
  if (brightness !== 0) {
    filters.push(new fabric.Image.filters.Brightness({ brightness: calculateCorrectionFromValue(brightness) }))
  }
  if (saturation !== 0) {
    filters.push(new fabric.Image.filters.Saturation({ saturation: calculateCorrectionFromValue(saturation) }))
  }
  if (contrast !== 0) {
    filters.push(new fabric.Image.filters.Contrast({ contrast: calculateCorrectionFromValue(contrast) }))
  }
  const imgObj = new Image()
  imgObj.src = imageSrc
  imgObj.onload = function () {
    fabric.textureSize = Math.max(fabric.textureSize, imgObj.width, imgObj.height)
    const img = new fabric.Image(imgObj, {
      filters: filters,
    })
    callback(<HTMLImageElement>img.getElement())
  }
}

export const applyBackground = (
  canvas: fabric.StaticCanvas,
  canvasWidth: number,
  canvasHeight: number,
  backgroundType?: BackgroundType,
  background?: string,
  callback: () => void = () => {},
  isSpine: boolean = false,
) => {
  if (backgroundType !== undefined && background !== undefined) {
    if (backgroundType === BackgroundType.Image) {
      canvas.setBackgroundColor('', canvas.renderAll.bind(canvas))
      fabric.Image.fromURL(background, (backgroundImage) => {
        if (backgroundImage === null) {
          throw createError({ statusCode: 500, statusMessage: 'Error on loading background ' + background })
        }
        const widthScaleFactor = canvasWidth / backgroundImage.getScaledWidth()
        const heightScaleFactor = canvasHeight / backgroundImage.getScaledHeight()
        const scale = widthScaleFactor < heightScaleFactor ? heightScaleFactor : widthScaleFactor
        canvas.setBackgroundImage(
          backgroundImage,
          () => {
            canvas.renderAll.bind(canvas)()
            callback()
          },
          {
            flipX: isSpine,
            scaleX: scale,
            scaleY: scale,
            left: isSpine ? (-backgroundImage.getScaledWidth() * scale + canvasWidth) : 0,
          },
        )
      })
    } else {
      canvas.setBackgroundImage(<string><unknown>null, canvas.renderAll.bind(canvas))
      canvas.setBackgroundColor(background, () => {
        canvas.renderAll.bind(canvas)()
        callback()
      })
    }
  } else {
    canvas.setBackgroundImage(<string><unknown>null, canvas.renderAll.bind(canvas))
    canvas.setBackgroundColor('', canvas.renderAll.bind(canvas))
    callback()
  }
}

/**
 * Callback on fabric events
 */
type FabricEventCallback = (event: fabric.IEvent) => void

/**
 * Executes all callbacks with passed event
 * @param event Fabric event
 * @param callback Callback to execute
 */
const executeCallbacks = (event: fabric.IEvent, callback?: FabricEventCallback | FabricEventCallback[]) => {
  if (callback !== undefined) {
    if (Array.isArray(callback)) {
      callback.forEach((callbackItem) => {
        callbackItem(event)
      })
    } else {
      callback(event)
    }
  }
}

/**
 * Init fabric canvas and add object hooks
 * @param canvasEl HTML canvas element
 * @param additionalHooks Callbacks for call it after target object hooks
 * @returns New fabric canvas instance
 */
export const initCanvasWithListeners = (
  canvasEl: HTMLCanvasElement | null,
  additionalHooks?: {
    onModified?: FabricEventCallback | FabricEventCallback[]
    onBeforeScaling?: FabricEventCallback | FabricEventCallback[]
    onScaling?: FabricEventCallback | FabricEventCallback[]
    onResizing?: FabricEventCallback | FabricEventCallback[]
    onMoving?: FabricEventCallback | FabricEventCallback[]
    onRotating?: FabricEventCallback | FabricEventCallback[]
    onMouseOver?: FabricEventCallback | FabricEventCallback[]
    onMouseOut?: FabricEventCallback | FabricEventCallback[]
    onMouseDown?: FabricEventCallback | FabricEventCallback[]
    onMouseUp?: FabricEventCallback | FabricEventCallback[]
    onSelectionUpdated?: FabricEventCallback | FabricEventCallback[]
    onDrop?: FabricEventCallback | FabricEventCallback[]
    onDragEnter?: FabricEventCallback | FabricEventCallback[]
    onDragLeave?: FabricEventCallback | FabricEventCallback[]
    onObjectDragEnter?: FabricEventCallback | FabricEventCallback[]
    onObjectDragLeave?: FabricEventCallback | FabricEventCallback[]
    onBeforeCrop?: FabricEventCallback | FabricEventCallback[]
    onCrop?: FabricEventCallback | FabricEventCallback[]
    onAfterCrop?: FabricEventCallback | FabricEventCallback[]
  },
): fabric.Canvas => {
  const canvas = new fabric.Canvas(canvasEl, {
    selectionLineWidth: 3,
    renderOnAddRemove: false,
  })

  // Adding events with object hooks
  canvas.on('object:modified', (event: fabric.IEvent) => {
    applyToFabricObjects(<fabric.Object>event.target, (object: FabricObject) => {
      if (object.refObject.afterModified()) {
        canvas.renderAll()
      }
    })
    executeCallbacks(event, additionalHooks?.onModified)
  })
  canvas.on('object:scaling', (event: fabric.IEvent) => {
    if (event.transform && 'fireEvent' in event.transform && !event.transform.fireEvent) {
      return
    }
    executeCallbacks(event, additionalHooks?.onBeforeScaling)
    applyToFabricObjects(<fabric.Object>event.target, (object: FabricObject) => {
      if (object.refObject.onScale()) {
        canvas.renderAll()
      }
    })
    executeCallbacks(event, additionalHooks?.onScaling)
  })
  canvas.on('object:resizing', (event: fabric.IEvent) => {
    applyToFabricObjects(<fabric.Object>event.target, (object: FabricObject) => {
      if (object.refObject.onResize()) {
        canvas.renderAll()
      }
    })
    executeCallbacks(event, additionalHooks?.onResizing)
  })
  canvas.on('object:moving', (event: fabric.IEvent) => {
    applyToFabricObjects(<fabric.Object>event.target, (object: FabricObject) => {
      if (object.refObject.onMoving()) {
        canvas.renderAll()
      }
    })
    executeCallbacks(event, additionalHooks?.onMoving)
  })
  canvas.on('mouse:over', (event: fabric.IEvent) => {
    applyToFabricObjects(<fabric.Object>event.target, (object: FabricObject) => {
      if (object.refObject.onMouseOver()) {
        canvas.renderAll()
      }
    })
    executeCallbacks(event, additionalHooks?.onMouseOver)
  })
  canvas.on('mouse:out', (event: fabric.IEvent) => {
    applyToFabricObjects(<fabric.Object>event.target, (object: FabricObject) => {
      if (object.refObject.onMouseOut()) {
        canvas.renderAll()
      }
    })
    executeCallbacks(event, additionalHooks?.onMouseOut)
  })
  canvas.on('mouse:down', (event: fabric.IEvent) => {
    applyToFabricObjects(<fabric.Object>event.target, (object: FabricObject) => {
      if (object.refObject.onMouseDown()) {
        canvas.renderAll()
      }
    })
    executeCallbacks(event, additionalHooks?.onMouseDown)
  })
  canvas.on('mouse:up', (event: fabric.IEvent) => {
    applyToFabricObjects(<fabric.Object>event.target, (object: FabricObject) => {
      if (object.refObject.onMouseUp()) {
        canvas.renderAll()
      }
    })
    executeCallbacks(event, additionalHooks?.onMouseUp)
  })
  canvas.on('selection:created', (event: fabric.IEvent) => {
    event.selected?.forEach((object) => {
      (<FabricObject>object).refObject.onSelect()
    })
    if (event.e?.defaultPrevented) {
      return
    }
    executeCallbacks(event, additionalHooks?.onSelectionUpdated)
  })
  canvas.on('selection:updated', (event: fabric.IEvent) => {
    event.deselected?.forEach((object) => {
      (<FabricObject>object).refObject.onUnselect()
    })
    event.selected?.forEach((object) => {
      (<FabricObject>object).refObject.onSelect()
    })
    if (event.e?.defaultPrevented) {
      return
    }
    executeCallbacks(event, additionalHooks?.onSelectionUpdated)
  })
  canvas.on('selection:cleared', (event: fabric.IEvent) => {
    event.deselected?.forEach((object) => {
      (<FabricObject>object).refObject.onUnselect()
    })
    if (event.e?.defaultPrevented) {
      return
    }
    executeCallbacks(event, additionalHooks?.onSelectionUpdated)
  })

  // Adding events without object hooks
  canvas.on('drop', (event: fabric.IEvent) => {
    executeCallbacks(event, additionalHooks?.onDrop)
  })
  canvas.on('object:rotating', (event: fabric.IEvent) => {
    executeCallbacks(event, additionalHooks?.onRotating)
  })
  canvas.on('object:crop:before', (event: fabric.IEvent) => {
    executeCallbacks(event, additionalHooks?.onBeforeCrop)
  })
  canvas.on('object:crop', (event: fabric.IEvent) => {
    executeCallbacks(event, additionalHooks?.onCrop)
  })
  canvas.on('object:crop:after', (event: fabric.IEvent) => {
    executeCallbacks(event, additionalHooks?.onAfterCrop)
  })
  canvas.on('object:dragenter', (event: fabric.IEvent) => {
    executeCallbacks(event, additionalHooks?.onObjectDragEnter)
  })
  canvas.on('object:dragleave', (event: fabric.IEvent) => {
    executeCallbacks(event, additionalHooks?.onObjectDragLeave)
  })
  canvas.on('dragenter', (event: fabric.IEvent) => {
    executeCallbacks(event, additionalHooks?.onDragEnter)
  })
  canvas.on('dragleave', (event: fabric.IEvent) => {
    executeCallbacks(event, additionalHooks?.onDragLeave)
  })

  return canvas
}

<script setup lang="ts">
import { fabric } from 'fabric'
import { EditorObject, FabricObject } from '~/utils/editor/object.class'
import { Decoration } from '~/utils/editor/objects/decoration.class'
import { Photo, defaultPhoto } from '~/utils/editor/objects/photo.class'
import { useEditorStore } from '~/store/editor'
import { BackgroundType, ObjectType } from '~/static/enums/editor'
import { Text } from '~/utils/editor/objects/text.class'
import { Image } from '~/utils/editor/image.class'
import { defineAllFilters } from '~/utils/editor/filters'
import { CanvasData, ObjectData, PageParameters } from '~/static/types/editor'
import { AlignType } from '~/static/types/align'
import { getBookHeight } from '~/utils/BookHelper'
import {
  JsonStringifyWithUndefined,
  JsonParseWithUndefined,
  WaitingData,
  runCallbackAfterWaitingDataLoaded,
} from '~/utils/Helpers'
import {
  initCanvasWithListeners,
  cloneObjects,
  setCorners,
  initObjectsFromJson,
  generateJsonData,
  applyBackground,
} from '~/utils/FabricHelper'
import { generateReferencesRects } from '~/utils/AlignHelper'
import { AlignPlugin } from '~/utils/editor/align-plugin.class'

interface Props {
  params: PageParameters
  hasSpine?: boolean
  isSingle: boolean
  side: 'left' | 'right'
}
const props = withDefaults(defineProps<Props>(), {
  hasSpine: false,
})
const emit = defineEmits<{
  (e: 'change'): void
  (
    e: 'set-collision',
    side: 'left' | 'right',
    collision: number,
    objectData: string,
    callback?: (coalisced: boolean) => void,
  ): void
  (e: 'center-coalisced', id: string, center: boolean): void
  (e: 'start-crop', x: number, y: number): void
  (e: 'crop', x: number, y: number): void
  (e: 'finish-crop'): void
  (e: 'preview-photo', id: string): void
  (e: 'remove-preview-photo', id: string): void
  (e: 'set-image', id: string, image: HTMLImageElement): void
  (e: 'selection-updated'): void
  (e: 'hide-popover'): void
  (e: 'update-popover-position'): void
  (e: 'show', x: number, y: number): void
  (e: 'add-lines', coords: number[][]): void
}>()

const canvasEl: globalThis.Ref<HTMLCanvasElement | null> = ref(null)
let canvas = new fabric.Canvas(null)
const align = new AlignPlugin()

let objectsData: ObjectData[] = []
let additionalObjectsData: ObjectData[] = []
const objects = ref<EditorObject[]>([])
const alignLinesCoords = ref<number[][]>([])
let alignLines: fabric.Line[] = []
const backgroundType = ref<BackgroundType | undefined>(undefined)
const background = ref<string | undefined>(undefined)

const editorStore = useEditorStore()
const { activeObjects, bufferedObjects, zoom } = storeToRefs(editorStore)

const PREVIEW_HEIGHT = 246

const bookSizeScaleFactor = computed(() => {
  return props.params.width / props.params.height
})
const containerHeight = ref(getBookHeight())
const containerWidth = computed(() => {
  return containerHeight.value * bookSizeScaleFactor.value
})
const canvasWidth = computed(() => {
  return props.params.width + props.params.supplements.inner + props.params.supplements.outher
})
const canvasHeight = computed(() => {
  return props.params.height + props.params.supplements.top + props.params.supplements.bottom
})
const leftSupplements = computed(() => {
  return props.side === 'left' ? props.params.supplements.outher : props.params.supplements.inner
})

onMounted(() => {
  // Prevent default behavior for dropping files
  [ 'dragover', 'drop' ].forEach(function (event) {
    document.addEventListener(event, function (evt) {
      evt.preventDefault()
      return false
    })
  })
  // Opening custom context menu on right click on canvas
  document.addEventListener('contextmenu', (evt: MouseEvent) => {
    if ((evt.target as HTMLElement).tagName.toLowerCase() === 'canvas') {
      canvas.discardActiveObject()
      const pointer = canvas.getPointer(evt, true)
      for (let i = objects.value.length - 1; i >= 0; i--) {
        const objectId = objects.value[i].id
        const originalObject = canvas.getObjects().find((obj): obj is FabricObject => {
          return (obj as FabricObject).refObject.id === objectId
        })
        if (originalObject && originalObject.containsPoint(<fabric.Point>pointer)) {
          canvas.setActiveObject(originalObject)
          break
        }
      }
      canvas.renderAll()

      emit('show', evt.clientX, evt.clientY)
      evt.preventDefault()
      return false
    }
  })
  // Start editing if selected object is text
  document.addEventListener('keypress', () => {
    if (activeObjects.value.length === 1 && activeObjects.value[0].type === ObjectType.Text) {
      (<Text>activeObjects.value[0]).enableTextMode()
    }
  })

  defineAllFilters()
  setCorners()
  initCanvas()
})

/**
 * Hides popover
 */
const hidePopover = () => {
  emit('hide-popover')
}

/**
 * Updates popover position
 */
const recalculatePopoverPosition = (event?: fabric.IEvent) => {
  if (event === undefined || event.e !== undefined) {
    emit('update-popover-position')
  }
}

const isObjectOnCanvas = (object: EditorObject) => {
  for (let i = 0; i < objects.value.length; i++) {
    if (objects.value[i].id === object.id) {
      return true
    }
  }
  return false
}

/**
 * Updates selection in store
 */
const updateStoreSelection = (event: fabric.IEvent) => {
  event.deselected?.forEach((object) => {
    if (isObjectOnCanvas((<FabricObject>object).refObject)) {
      editorStore.unselectObject((<FabricObject>object).refObject)
    }
  })
  event.selected?.forEach((object) => {
    editorStore.selectObject((<FabricObject>object).refObject)
  })
  emit('selection-updated')
}

/**
 * Disable unproportional scaling if selected object is group of objects
 */
const disableUnproportionalScaling = (event: fabric.IEvent) => {
  if (event.selected !== undefined && event.selected.length > 1) {
    canvas.getActiveObject()?.setControlsVisibility({
      mt: false,
      mb: false,
      ml: false,
      mr: false,
    })
  }
}

/**
 * Reset scale parameters and update width and height if scaled object is group of objects
 */
const updateGroupSizes = (event: fabric.IEvent) => {
  if (event.target !== undefined && !Object.prototype.hasOwnProperty.call(event.target, 'refObject')) {
    event.target.set({
      width: event.target.getScaledWidth(),
      height: event.target.getScaledHeight(),
      scaleX: 1,
      scaleY: 1,
    })
  }
}

/**
 * Insert image in empty photo object or creates new photo/decor
 */
const insertImageHandler = (event: fabric.IEvent) => {
  if (editorStore.dropLink !== undefined) {
    fabric.util.loadImage(editorStore.dropLink, (image) => {
      if (
        editorStore.dropType === ObjectType.Photo &&
        event.target &&
        Object.prototype.hasOwnProperty.call(event.target, 'refObject') &&
        (<FabricObject>event.target).refObject.type === ObjectType.Photo &&
        (<Photo>(<FabricObject>event.target).refObject).isPlugged
      ) {
        emit('set-image', (<FabricObject>event.target).refObject.id, image)
      } else {
        const offset = fabric.util.getElementOffset(canvas.getElement())
        const localX = (<DragEvent>event.e).x - offset.left
        const localY = (<DragEvent>event.e).y - offset.top
        const object = editorStore.dropType === ObjectType.Photo ?
          new Photo(zoom.value, leftSupplements.value, props.params.supplements.top, image, editorStore.dropId ?? 0) :
          new Decoration(zoom.value, leftSupplements.value, props.params.supplements.top, image)
        addObject(object, new fabric.Point(
          localX / zoom.value - object.group.getScaledWidth() / 2,
          localY / zoom.value - object.group.getScaledHeight() / 2,
        ))
        render()
        emitCollision(object, () => {
          emitChange()
        })
      }
    })
  }
}

/**
 * Insert image in empty photo object or creates new photo/decor
 */
const insertImage = (id: string, image: HTMLImageElement) => {
  const object = objects.value.find((object) => {
    return object.id === id
  })
  if (
    object !== undefined &&
    object.type === ObjectType.Photo &&
    (<Photo>object).isPlugged
  ) {
    (<Photo>object).changePhoto(image, editorStore.dropId ?? 0, () => {
      render()
    })
  }
}

/**
 * Sets preview photo in empty photo object
 */
const previewPhotoHandler = (event: fabric.IEvent) => {
  if (
    editorStore.dropLink !== undefined &&
    editorStore.dropType === ObjectType.Photo &&
    Object.prototype.hasOwnProperty.call(event.target, 'refObject') &&
    (<FabricObject>event.target).refObject.type === ObjectType.Photo
  ) {
    emit('preview-photo', (<FabricObject>event.target).refObject.id)
  }
}

/**
 * Removes preview photo in empty photo object if exists
 */
const removePreviewPhotoHandler = (event: fabric.IEvent) => {
  if (
    editorStore.dropLink !== undefined &&
    editorStore.dropType === ObjectType.Photo &&
    Object.prototype.hasOwnProperty.call(event.target, 'refObject') &&
    (<FabricObject>event.target).refObject.type === ObjectType.Photo
  ) {
    emit('remove-preview-photo', (<FabricObject>event.target).refObject.id)
  }
}

/**
 * Removes all photo previews in empty photo objects if exists
 */
const removeAllPreviews = () => {
  if (editorStore.dropLink === undefined && editorStore.dropType !== ObjectType.Photo) {
    return
  }
  objects.value.forEach((object) => {
    if (
      object.type === ObjectType.Photo &&
      (<Photo>object).isPlugged &&
      (<Photo>object).imageUrl !== defaultPhoto.src
    ) {
      emit('remove-preview-photo', object.id)
    }
  })
}

/**
 * Sets preview photo in empty photo object
 */
const previewPhoto = (id: string) => {
  const object = objects.value.find((object) => {
    return object.id === id
  })
  if (
    object !== undefined &&
    editorStore.dropLink !== undefined &&
    object.type === ObjectType.Photo &&
    (<Photo>object).isPlugged
  ) {
    fabric.util.loadImage(editorStore.dropLink, (image) => {
      (<Photo>object).preview(image, () => {
        render()
      })
    })
  }
}

/**
 * Removes preview photo in empty photo object if exists
 */
const removePreviewPhoto = (id: string) => {
  const object = objects.value.find((object) => {
    return object.id === id
  })
  if (
    object !== undefined &&
    editorStore.dropLink !== undefined &&
    object.type === ObjectType.Photo &&
    (<Photo>object).isPlugged
  ) {
    (<Photo>object).removePreview(() => {
      render()
    })
  }
}

const emitChange = () => {
  emit('change')
}

const emitCollisionStartCrop = (event: fabric.IEvent) => {
  const typedEvent = <fabric.IEvent & { x: number, y: number }>event
  emit('start-crop', typedEvent.x, typedEvent.y)
}

const emitCollisionCrop = (event: fabric.IEvent) => {
  const typedEvent = <fabric.IEvent & { target: FabricObject, x: number, y: number }>event
  emit('crop', typedEvent.x, typedEvent.y)
}

const emitCollisionFinishCrop = () => {
  emit('finish-crop')
}

const calculateObjectCollision = (event: fabric.IEvent) => {
  if (event.target !== undefined) {
    applyToFabricObjects(event.target, (object: FabricObject) => {
      object.refObject.afterModified()
      emitCollision(object.refObject)
    })
  }
}

const getObjectCollision = (object: EditorObject) => {
  const left = object.left
  const right = props.params.width - left - object.width
  return { left, right }
}

const emitCollision = (object: EditorObject, callback?: () => void) => {
  if (props.isSingle) {
    if (callback !== undefined) {
      callback()
    }
    return
  }
  const { left, right } = getObjectCollision(object)
  if ((props.side === 'right' && left < 0) || (props.side === 'left' && right < 0)) {
    const oldCoalisced = object.coalisced
    object.coalisced = true
    const data = object.toJson()
    object.coalisced = oldCoalisced
    if (props.side === 'right' && left < 0) {
      emit('set-collision', 'left', props.params.width + left, data, (coalisced) => {
        object.coalisced = object.coalisced || coalisced
        if (callback !== undefined) {
          callback()
        }
      })
    } else if (props.side === 'left' && right < 0) {
      emit('set-collision', 'right', -object.width - right, data, (coalisced) => {
        object.coalisced = object.coalisced || coalisced
        if (callback !== undefined) {
          callback()
        }
      })
    }
  } else if (object.coalisced) {
    const data = object.toJson()
    if (props.side === 'right') {
      emit('set-collision', 'left', props.params.width + left, data, callback)
    } else {
      emit('set-collision', 'right', -object.width - right, data, callback)
    }
  } else if (callback !== undefined) {
    callback()
  }
}

let lockCoalisce = false
const addObjectWithCollision = (data: string, collision: number, callback: () => void) => {
  if (lockCoalisce || props.isSingle) {
    return
  }
  lockCoalisce = true
  const parsedData = JsonParseWithUndefined(data)
  for (let i = 0; i < objects.value.length; i++) {
    if (objects.value[i].id === parsedData.id) {
      objects.value[i].set(Object.assign({}, parsedData, { left: collision }), () => {
        objects.value[i].group.setCoords()
        objects.value[i].afterModified()
        canvas.setActiveObject(objects.value[i].group, undefined)
        render()
        lockCoalisce = false
        callback()
        if (isObjectGluing(objects.value[i])) {
          emit('center-coalisced', parsedData.id, true)
        } else {
          emit('center-coalisced', parsedData.id, false)
        }
      })
      return
    }
  }
  createObjectFromJson(
    parsedData.type,
    data,
    zoom.value,
    leftSupplements.value,
    props.params.supplements.top,
    false,
    (object) => {
      addObject(object)
      object.set(Object.assign({}, parsedData, { left: collision }), () => {
        object.group.setCoords()
        object.afterModified()
        canvas.setActiveObject(object.group, undefined)
        render()
        lockCoalisce = false
        callback()
        if (isObjectGluing(object)) {
          emit('center-coalisced', parsedData.id, true)
        } else {
          emit('center-coalisced', parsedData.id, false)
        }
      })
    },
  )
}

const getGluingIds = (): string[] => {
  const gluingIds: string[] = []
  objects.value.forEach((object) => {
    if (isObjectGluing(object)) {
      gluingIds.push(object.id)
    }
  })
  return gluingIds
}

const isObjectGluing = (object: EditorObject): boolean => {
  const rect = object.group.getBoundingRect(true)
  return (rect.left < 0 && -rect.left < rect.width) ||
    (rect.left < props.params.width && rect.left + rect.width > props.params.width)
}

const startCropActiveObject = (x: number, y: number) => {
  const selectedObjects = getSelectedObjects()
  if (
    selectedObjects.length === 1 &&
    (selectedObjects[0].type === ObjectType.Photo || selectedObjects[0].type === ObjectType.Decoration)
  ) {
    (<Photo>selectedObjects[0]).startCrop(x, y)
    render()
  }
}
const cropActiveObject = (x: number, y: number) => {
  const selectedObjects = getSelectedObjects()
  if (
    selectedObjects.length === 1 &&
    (selectedObjects[0].type === ObjectType.Photo || selectedObjects[0].type === ObjectType.Decoration)
  ) {
    (<Photo>selectedObjects[0]).processCrop(x, y)
    render()
  }
}
const finishCropActiveObject = () => {
  const selectedObjects = getSelectedObjects()
  if (
    selectedObjects.length === 1 &&
    (selectedObjects[0].type === ObjectType.Photo || selectedObjects[0].type === ObjectType.Decoration)
  ) {
    (<Photo>selectedObjects[0]).finishCrop()
    render()
  }
}

const resetCoalisceObjects = (additionalCanvasObjects: ObjectData[]) => {
  const objectsById = objects.value.reduce<{ [id: string]: EditorObject }>((objectsById, object) => {
    objectsById[object.id] = object
    return objectsById
  }, {})
  additionalCanvasObjects.forEach((objectData) => {
    createObjectFromJson(
      objectData.type,
      objectData.data,
      zoom.value,
      leftSupplements.value,
      props.params.supplements.top,
      false,
      (object) => {
        if (Object.prototype.hasOwnProperty.call(objectsById, object.id)) {
          const additionalObjectData = JsonParseWithUndefined(objectData.data)
          delete additionalObjectData.left
          delete additionalObjectData.offsetX
          const currentObjectData = JsonParseWithUndefined(objectsById[object.id].toJson())
          delete currentObjectData.left
          delete currentObjectData.offsetX
          if (JsonStringifyWithUndefined(additionalObjectData) === JsonStringifyWithUndefined(currentObjectData)) {
            objectsById[object.id].coalisced = true
          } else {
            objectsById[object.id].coalisced = false
            objectsById[object.id].resetId()
          }
        }
      },
    )
  })
}

const additionalPageOffsetX = computed(() => {
  return props.side === 'left' ?
    (props.params.width) : // for right additional page
    (-props.params.width) // for left additional page
})

const startAlign = (event: fabric.IEvent) => {
  if (event.target && 'refObject' in event.target) {
    const references = [
      ...generateReferencesRects(
        objectsData,
        leftSupplements.value,
        props.params.supplements.top,
        [ (<EditorObject>event.target.refObject).id ],
      ),
      ...generateReferencesRects(
        additionalObjectsData,
        additionalPageOffsetX.value,
        props.params.supplements.top,
        objects.value.map((object) => { return object.id }),
      ),
    ]
    if (event.transform?.action === 'drag') {
      references.push({
        left: leftSupplements.value,
        top: props.params.supplements.top,
        width: props.params.width,
        height: props.params.height,
        angle: 0,
        availableAligns: [ AlignType.CenterX, AlignType.CenterY ],
      })
    }
    align.startAlign(event.target, references)
  }
}

const finishAlign = () => {
  align.finishAlign()
}

const alignOnScale = (event: fabric.IEvent) => {
  if (event.target && 'refObject' in event.target) {
    emit('add-lines', align.align(event))
  }
}

const alignOnMove = (event: fabric.IEvent) => {
  if (event.target && 'refObject' in event.target) {
    emit('add-lines', align.align(event))
  }
}

const addLines = (coords: number[][], offsetX: number) => {
  if (alignLines.length > 0) {
    alignLines.forEach((line) => {
      canvas.remove(line)
    })
    alignLines = []
  }
  alignLinesCoords.value = coords
  alignLinesCoords.value.forEach((lineCoords) => {
    if (offsetX !== 0) {
      lineCoords[0] += offsetX
      lineCoords[2] += offsetX
    }
    const line = align.getAlignLine(lineCoords)
    canvas.add(line)
    alignLines.push(line)
  })
  canvas.renderAll()
}

const clearAlignData = () => {
  if (alignLines.length > 0) {
    emit('add-lines', [])
  }
  objectsData = generateJsonData(objects.value)
}

// const removeIfOutsideOfCanvas = (event: fabric.IEvent) => {
//   applyToFabricObjects(<fabric.Object>event.target, (object: FabricObject) => {
//     let left = object.left ?? 0
//     let top = object.top ?? 0
//     if (object.group) {
//       left += (object.group.left ?? 0)
//       top += (object.group.top ?? 0)
//     }
//     if (
//       left < -object.getScaledWidth() ||
//       left > canvasWidth.value ||
//       top < -object.getScaledHeight() ||
//       top > canvasHeight.value
//     ) {
//       const index = objects.value.indexOf(object.refObject)
//       if (index !== -1) {
//         const event = new Event('select', { cancelable: true })
//         event.preventDefault()
//         canvas.discardActiveObject(event)
//         canvas.remove(object)
//         objects.value.splice(index, 1)
//         render()
//       }
//     }
//   })
// }

/**
 * Init fabric canvas
 */
const initCanvas = () => {
  canvas = initCanvasWithListeners(canvasEl.value, {
    onModified: [ /* removeIfOutsideOfCanvas, */ clearAlignData, recalculatePopoverPosition, emitChange ],
    onSelectionUpdated: [ updateStoreSelection, recalculatePopoverPosition, disableUnproportionalScaling ],
    onBeforeScaling: alignOnScale,
    onScaling: [ updateGroupSizes, calculateObjectCollision ],
    onObjectDragEnter: previewPhotoHandler,
    onObjectDragLeave: removePreviewPhotoHandler,
    onDragLeave: removeAllPreviews,
    onDrop: insertImageHandler,
    onMoving: [ alignOnMove, calculateObjectCollision ],
    onRotating: calculateObjectCollision,
    onMouseDown: [ startAlign, hidePopover ],
    onMouseUp: [ finishAlign, recalculatePopoverPosition ],
    onBeforeCrop: emitCollisionStartCrop,
    onCrop: emitCollisionCrop,
    onAfterCrop: emitCollisionFinishCrop,
  })
  canvas.setDimensions({
    width: canvasWidth.value,
    height: canvasHeight.value,
  })

  canvas.preserveObjectStacking = true

  // Set zoom and first render canvas
  render()
  resetCanvasZoom()
}

/**
 * Render canvas
 */
const render = () => {
  canvas.renderAll()
}

/**
 * Add object on canvas
 *
 * @param object Object to add
 * @param position Position for object add (left and top)
 */
const addObject = (object: EditorObject, position: fabric.Point | undefined = undefined) => {
  canvas.add(object.group)
  if (position !== undefined) {
    object.group.set({
      left: position.x + leftSupplements.value,
      top: position.y + props.params.supplements.top,
    })
    object.group.setCoords()
    object.afterModified()
  } else {
    object.group.set({
      left: object.left + leftSupplements.value,
      top: object.top + props.params.supplements.top,
    })
    object.group.setCoords()
  }
  objects.value.push(object)
}

const isActiveObjectsSelected = computed(() => {
  return activeObjects.value.length > 0
})

const isBufferedObjectsExist = computed(() => {
  return bufferedObjects.value.length > 0
})

/**
 * Add active objects to buffer
 */
const copyActiveObjects = () => {
  if (isActiveObjectsSelected) {
    cloneObjects(activeObjects.value, (objects) => {
      bufferedObjects.value = objects
    })
  }
}

/**
 * Duplicate active objects from canvas
 */
const duplicateActiveObjects = () => {
  cloneObjects(activeObjects.value, (objects) => {
    bufferedObjects.value = objects
    pasteObjectsFromBuffer()
    editorStore.clearBuffer()
  })
}

/**
 * Add active objects from buffer and refresh buffered objects with clone
 */
const pasteBufferedObjects = () => {
  if (isBufferedObjectsExist.value) {
    pasteObjectsFromBuffer()
    refreshBufferedObjectsWithClone()
  }
}

/**
 * Refresh buffered objects with clone
 */
const refreshBufferedObjectsWithClone = () => {
  cloneObjects(bufferedObjects.value, (objects) => {
    bufferedObjects.value = objects
  })
}

/**
 * Paste objects from buffer
 */
const pasteObjectsFromBuffer = () => {
  const objectForSelect: fabric.Object[] = []
  bufferedObjects.value.forEach((object) => {
    addObject(object, new fabric.Point(object.left + 30, object.top + 30))
    objectForSelect.push(object.group)
  })
  canvas.discardActiveObject()
  canvas.setActiveObject(new fabric.ActiveSelection(objectForSelect, { canvas: canvas }))
  render()
}

/**
 * Remove active objects from canvas
 */
const removeActiveObjects = () => {
  const waitingData: WaitingData<undefined> = {
    callbackData: undefined,
    waitingData: {},
    allDataExecuted: false,
    callback: () => {
      render()
    },
  }
  const selectedObjects = canvas.getActiveObjects()
  selectedObjects.forEach((object) => {
    const editorObject = (<FabricObject>object).refObject
    const index = objects.value.indexOf(editorObject)
    if (index !== -1) {
      waitingData.waitingData[(<FabricObject>object).refObject.id] = true
      ;(<FabricObject>object).refObject.remove((removed) => {
        if (removed) {
          objects.value.splice(index, 1)
          canvas.discardActiveObject(undefined)
          editorStore.clearSelection()
        }
        delete waitingData.waitingData[(<FabricObject>object).refObject.id]
        runCallbackAfterWaitingDataLoaded(waitingData)
      })
    }
  })
  waitingData.allDataExecuted = true
  runCallbackAfterWaitingDataLoaded(waitingData)
}

/**
 * select all objects on the spread
 */
const selectAllObjects = () => {
  const event = new Event('select', { cancelable: true })
  event.preventDefault()

  canvas.discardActiveObject(event)
  const selection: fabric.Object[] = []
  objects.value.forEach((object) => {
    const { left, right } = getObjectCollision(object)
    if (!props.isSingle && ((props.side === 'left' && right < 0) || (props.side === 'right' && left < 0))) {
      return
    }
    selection.push(object.group)
  })
  canvas.setActiveObject(new fabric.ActiveSelection(selection, { canvas: canvas }))
  render()
}

/**
 * Moving active canvas objects one layer forward
 */
const moveFrontActiveObjects = () => {
  const selectedObjects = getSelectedObjects()
  selectedObjects.forEach((object) => {
    canvas.bringForward(toRaw(object.group))
  })
  resortObjects()
  render()
}

/**
 * Moving active canvas objects one layer back
 */
const moveBackActiveObjects = () => {
  const selectedObjects = getSelectedObjects()
  selectedObjects.forEach((object) => {
    canvas.sendBackwards(toRaw(object.group))
  })
  resortObjects()
  render()
}

/**
 * Resort objects ref by canvas objects sorting
 */
const resortObjects = () => {
  const newObjects: EditorObject[] = []
  canvas.getObjects().forEach((object) => {
    if (Object.prototype.hasOwnProperty.call(object, 'refObject')) {
      newObjects.push((<FabricObject>object).refObject)
    }
  })
  objects.value = newObjects
}

/**
 * Preview changes of active object
 * @returns Is object changed
 */
const previewChangesActiveObject = (data: object, callback?: () => void): boolean => {
  if (activeObjects.value.length === 1) {
    const allPositionProps = {
      width: activeObjects.value[0].width,
      height: activeObjects.value[0].height,
      left: activeObjects.value[0].left,
      top: activeObjects.value[0].top,
      angle: activeObjects.value[0].angle,
    }
    activeObjects.value[0].set(data, () => {
      activeObjects.value[0].afterModified()
      render()
      emitCollision(activeObjects.value[0], callback)
      if (
        allPositionProps.width !== activeObjects.value[0].width ||
        allPositionProps.height !== activeObjects.value[0].height ||
        allPositionProps.left !== activeObjects.value[0].left ||
        allPositionProps.top !== activeObjects.value[0].top ||
        allPositionProps.angle !== activeObjects.value[0].angle
      ) {
        recalculatePopoverPosition()
      }
    })
    return true
  }
  return false
}

/**
 * Creates new text object and add it on canvas
 */
const addText = () => {
  const text = new Text(zoom.value, leftSupplements.value, props.params.supplements.top)
  addObject(text, new fabric.Point(0, 0))
  text.afterModified()
  render()
}

/**
 * Created data for layout
 */
const exportAsLayout = (callback: (payload: { data: CanvasData, previewUrl: string }) => void) => {
  const safedData = getCanvasData()

  const waitingData: WaitingData<undefined> = {
    callbackData: undefined,
    waitingData: {},
    allDataExecuted: false,
    callback: () => {
      const exportedData = getCanvasData([ 'id' ])

      const previewWidth = PREVIEW_HEIGHT * bookSizeScaleFactor.value
      const previewZoom = calculateZoom(
        props.params.width,
        props.params.height,
        previewWidth,
        PREVIEW_HEIGHT,
      )
      canvas.setZoom(previewZoom)
      objects.value.forEach((object) => {
        object.setZoom(previewZoom)
      })

      render()

      const exportedPreviewUrl = canvas.toDataURL({
        width: previewWidth,
        height: PREVIEW_HEIGHT,
        left: 0,
        top: 0,
        format: 'png',
      })

      canvas.setZoom(zoom.value)
      objects.value.forEach((object) => {
        object.setZoom(zoom.value)
      })

      initFromCanvasData(safedData, () => {})
      callback({
        data: exportedData,
        previewUrl: exportedPreviewUrl,
      })
    },
  }

  objects.value.forEach((object) => {
    if (object.type === ObjectType.Photo && !(<Photo>object).isPlugged) {
      waitingData.waitingData[object.id] = true
      object.remove(() => {
        delete waitingData.waitingData[object.id]
        runCallbackAfterWaitingDataLoaded(waitingData)
      })
    }
  })
  waitingData.allDataExecuted = true
  runCallbackAfterWaitingDataLoaded(waitingData)
}

/**
 * Generates json data of canvas
 */
const getCanvasData = (propsToExclude: string[] = []): CanvasData => {
  return {
    backgroundType: backgroundType.value,
    background: background.value,
    objects: generateJsonData(objects.value, propsToExclude),
  }
}

const getUsedPhotoIds = (): number[] => {
  const ids: number[] = []
  objects.value.forEach((object) => {
    if (object.type === ObjectType.Photo) {
      ids.push((<Photo>object).imageId)
    }
  })
  return ids
}

/**
 * Init canvas and fill canvas from json data
 */
const initFromCanvasData = (data: CanvasData, callback: () => void) => {
  objects.value = []
  const selectedIds = activeObjects.value.map((object) => {
    return object.id
  })
  canvas.discardActiveObject()
  editorStore.clearSelection()
  canvas.dispose()
  initCanvas()
  setBackground(data.backgroundType, data.background)
  initObjectsFromJson(
    data.objects,
    zoom.value,
    leftSupplements.value,
    props.params.supplements.top,
    false,
    (objects) => {
      objects.forEach((object) => {
        addObject(object)
        if (selectedIds.includes(object.id)) {
          editorStore.selectObject(object)
        }
        if (activeObjects.value.length > 0) {
          emit('selection-updated')
        }
      })
      render()
      callback()
      objectsData = data.objects
    },
  )
}

const setAdditionalCanvasData = (additionalCanvasData: CanvasData | undefined) => {
  additionalObjectsData = additionalCanvasData?.objects ?? []
  objectsData = generateJsonData(objects.value)
}

const resetCanvasZoom = () => {
  zoom.value = calculateZoom(
    props.params.width,
    props.params.height,
    containerWidth.value,
    containerHeight.value,
  )
  canvas.setZoom(zoom.value)
  objects.value.forEach((object) => {
    object.setZoom(zoom.value)
  })
  align.reinit(zoom.value)
  render()
}

const getSelectedObjects = () => {
  const storeSelectedIds = activeObjects.value.map((object) => {
    return object.id
  })
  const selection: EditorObject[] = []
  objects.value.forEach((object) => {
    if (storeSelectedIds.includes(object.id)) {
      selection.push(object)
    }
  })
  return selection
}

const updateSelection = (deselectObjectOnUnexists: boolean = false): boolean => {
  const event = new Event('mousedown', { cancelable: true })
  event.preventDefault()

  const storeSelectedIds = activeObjects.value.map((object) => {
    return object.id
  })
  let isObjectsChanged = false
  const selection: fabric.Group[] = []
  if (deselectObjectOnUnexists) {
    editorStore.clearSelection()
  }
  canvas.discardActiveObject(event)
  objects.value.forEach((object) => {
    if (storeSelectedIds.includes(object.id)) {
      selection.push(object.group)
      if (deselectObjectOnUnexists) {
        editorStore.selectObject(object)
      }
    }
    if (object.type === ObjectType.Photo || object.type === ObjectType.Decoration) {
      if ((<Image>object).finishCrop()) {
        isObjectsChanged = true
      }
    }
  })
  if (selection.length === 1) {
    canvas.setActiveObject(selection[0], event)
  } else if (selection.length > 0) {
    canvas.setActiveObject(new fabric.ActiveSelection(selection, {
      canvas: canvas,
    }), event)
  }
  render()
  return isObjectsChanged
}

const setBackground = (type: BackgroundType | undefined, value?: string) => {
  backgroundType.value = type
  background.value = value
  applyBackground(
    canvas,
    canvasWidth.value,
    canvasHeight.value,
    backgroundType.value,
    background.value,
  )
}

// Increase image
const increaseActiveImageZoom = (callback: () => void) => {
  if (
    activeObjects.value.length === 1 &&
    [ ObjectType.Photo, ObjectType.Decoration ].includes(activeObjects.value[0].type)
  ) {
    previewChangesActiveObject({ imageZoom: (<Photo>activeObjects.value[0]).imageZoom + 1 }, callback)
  }
}
// Decrease image
const decreaseActiveImageZoom = (callback: () => void) => {
  if (
    activeObjects.value.length === 1 &&
    [ ObjectType.Photo, ObjectType.Decoration ].includes(activeObjects.value[0].type)
  ) {
    previewChangesActiveObject({ imageZoom: (<Photo>activeObjects.value[0]).imageZoom - 1 }, callback)
  }
}
// Reset image zoom
const resetActiveImageSize = (callback: () => void) => {
  if (
    activeObjects.value.length === 1 &&
    [ ObjectType.Photo, ObjectType.Decoration ].includes(activeObjects.value[0].type)
  ) {
    previewChangesActiveObject({
      imageZoom: 0,
      scaleToWidth: (<Image>activeObjects.value[0]).image.width,
      scaleToHeight: (<Image>activeObjects.value[0]).image.height,
    }, callback)
  }
}

const getElement = () => {
  return canvas.getElement()
}

defineExpose({
  addText,
  previewChangesActiveObject,
  moveFrontActiveObjects,
  moveBackActiveObjects,
  removeActiveObjects,
  getCanvasData,
  getUsedPhotoIds,
  exportAsLayout,
  initFromCanvasData,
  setAdditionalCanvasData,
  addLines,
  addObjectWithCollision,
  resetCoalisceObjects,
  getGluingIds,
  updateSelection,
  setBackground,
  copyActiveObjects,
  pasteBufferedObjects,
  selectAllObjects,
  increaseActiveImageZoom,
  decreaseActiveImageZoom,
  resetActiveImageSize,
  startCropActiveObject,
  cropActiveObject,
  finishCropActiveObject,
  previewPhoto,
  removePreviewPhoto,
  insertImage,
  duplicateActiveObjects,
  getElement,
})

</script>

<template>
  <div
    :style="{
      'margin-top': -params.supplements.top * zoom + 'px',
      'margin-left': -leftSupplements * zoom + 'px',
      'width': containerWidth,
      'height': containerHeight,
      'overflow': 'hidden'
    }"
  >
    <canvas
      ref="canvasEl"
      :width="canvasWidth"
      :height="canvasHeight"
    />
  </div>
</template>
~/utils/AlignOnMoveHelper

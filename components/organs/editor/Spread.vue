<script setup lang="ts">
import RCanvas from '~/components/organs/editor/FabricCanvas.vue'
import RSpine from '~/components/organs/editor/Spine.vue'
import MPopoverBox from '~/components/organs/editor/popovers/PopoverBox.vue'
import MContextMenu from '~/components/molecules/editor/ContextMenu.vue'
import { CanvasData, PageParameters } from '~/static/types/editor'
import { BackgroundType } from '~/static/enums/editor'
import { Page, Spread } from '~/static/types/book'
import { useEditorStore } from '~/store/editor'
import { bind } from '~/utils/MoustetrapHelper'
import { generatePagePreview, generatePageImage, generateSpineImages } from '~/utils/FabricHelper'
import { WaitingData, runCallbackAfterWaitingDataLoaded } from '~/utils/Helpers'
import { PageType } from '~/static/enums/book'
import { fabric } from 'fabric'

interface Props {
  spread: Spread
  activePageId: number
  gluing: boolean
  params: {
    [ pageType in PageType ]: PageParameters
  }
  height: number
  width: number
  spinePreviewLink: string | null
  isLeatherCover: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'set-active-page', pageId: number): void
  (e: 'set-gluing-error'): void
  (e: 'remove-gluing-error'): void
  (e: 'change', pageId: number, prevData: Page[], newData: Page[], isCover: boolean): void
  (e: 'change-spine', previewDataUrl: string, creatingDataUrl: string, isPreview: boolean): void
  (e: 'prev-step'): void
  (e: 'next-step'): void
}>()

const editorStore = useEditorStore()
const { activeObjects, bufferedObjects } = storeToRefs(editorStore)

let oldScrollX: number | undefined = undefined
let oldScrollY: number | undefined = undefined

onMounted(() => {
  document.addEventListener('mousedown', (e: MouseEvent) => {
    oldScrollX = (e.target as HTMLElement).scrollTop
    oldScrollY = (e.target as HTMLElement).scrollLeft
  })
  document.addEventListener('mouseup', (e: MouseEvent) => {
    if (
      (e.target as HTMLElement).tagName.toLowerCase() !== 'canvas' &&
      (e.target as HTMLElement).closest('.prevent_unselection') === null &&
      document.activeElement?.tagName.toLowerCase() !== 'input' &&
      oldScrollX === (e.target as HTMLElement).scrollTop &&
      oldScrollY === (e.target as HTMLElement).scrollLeft
    ) {
      editorStore.clearSelection()
      updateSelection((hasChanges) => {
        if (hasChanges) {
          addChangingDataStep(props.activePageId)
        }
      })
    }
  })
})

const canvas: Ref = ref(null)
const additionalCanvas: Ref = ref(null)
const popover: Ref = ref(null)
const leftPlug: Ref = ref(null)
const bookRef: Ref = ref(null)

const gluingObjects = ref<{ [id: string]: boolean }>({})

const popoverHidden = ref(false)

const contextmenu: globalThis.Ref = ref(null)

const currentPage = computed<Page>(() => {
  return <Page>Object.values(props.spread).find((page) => {
    return page.page_id === props.activePageId
  })
})
const additionalPage = computed<Page | undefined>(() => {
  return Object.values(props.spread).find((page) => {
    return page.page_id !== props.activePageId
  })
})
const isCurrentSpreadGluing = computed(() => {
  return props.gluing && Object.keys(gluingObjects.value).length > 0
})

watch(() => {
  return isCurrentSpreadGluing.value
}, (isCurrentSpreadGluing) => {
  if (isCurrentSpreadGluing) {
    emit('set-gluing-error')
  } else {
    emit('remove-gluing-error')
  }
})

const showContextMenu = (x: number, y: number) => {
  const RIGHT_CONTEXT_MENU_OFFSET = 65
  const BOTTOM_CONTEXT_MENU_OFFSET = 30

  let offset = {
    left: 0,
    top: 0,
  }
  if (props.spread.right === undefined) {
    if (props.spread.left.type === PageType.Page) {
      offset = fabric.util.getElementOffset(leftPlug.value)
      offset.left = bookRef.value.offsetWidth - (x - offset.left) < RIGHT_CONTEXT_MENU_OFFSET ?
        offset.left + RIGHT_CONTEXT_MENU_OFFSET : offset.left
    } else {
      offset = fabric.util.getElementOffset(bookRef.value)
    }
  } else {
    if (currentPage.value.page_id === props.spread.left.page_id && canvas.value) {
      offset = fabric.util.getElementOffset(canvas.value.getElement())
    } else if (currentPage.value.page_id === props.spread.right.page_id && additionalCanvas.value) {
      offset = fabric.util.getElementOffset(additionalCanvas.value.getElement())

      offset.left = bookRef.value.offsetWidth - (x - offset.left) < RIGHT_CONTEXT_MENU_OFFSET ?
        offset.left + RIGHT_CONTEXT_MENU_OFFSET : offset.left
    }
  }
  offset.top = bookRef.value.offsetHeight - (y - offset.top) < BOTTOM_CONTEXT_MENU_OFFSET ?
    offset.top + BOTTOM_CONTEXT_MENU_OFFSET : offset.top

  contextmenu.value?.open(x - offset.left, y - offset.top)
}

/**
 * Add changing canvas data step
 */
const addChangingDataStep = (pageId: number) => {
  if (canvas.value !== null) {
    const oldData = JSON.parse(JSON.stringify(currentPage.value))
    const data = canvas.value.getCanvasData()
    if (additionalCanvas.value !== null) {
      additionalCanvas.value.setAdditionalCanvasData(data)
    }
    const canvasData = JSON.stringify(data)
    const photoIds = canvas.value.getUsedPhotoIds()
    const prevData = [ oldData ]
    const newPage: Page = {
      ...oldData,
      data: canvasData,
      used_photo_ids: photoIds,
    }
    generatePagePreview(newPage, props.params[newPage.type], (preview) => {
      generatePageImage(newPage, props.params[newPage.type], (image) => {
        const newData: Page[] = [
          {
            ...newPage,
            creating_image_link: preview,
            preview_image_link: image,
          },
        ]
        if (additionalPage.value !== undefined) {
          const additionalOldData = JSON.parse(JSON.stringify(additionalPage.value))
          const additionalData = additionalCanvas.value.getCanvasData()
          if (canvas.value !== null) {
            canvas.value.setAdditionalCanvasData(additionalData)
          }
          const additionalCanvasData = JSON.stringify(additionalData)
          const additionalPhotoIds = additionalCanvas.value.getUsedPhotoIds()
          prevData.push(additionalOldData)
          const newAdditionalPage: Page = {
            ...additionalOldData,
            data: additionalCanvasData,
            used_photo_ids: additionalPhotoIds,
          }
          generatePagePreview(newAdditionalPage, props.params[newAdditionalPage.type], (preview) => {
            generatePageImage(newAdditionalPage, props.params[newAdditionalPage.type], (image) => {
              newData.push({
                ...newAdditionalPage,
                creating_image_link: preview,
                preview_image_link: image,
              })
              emit('change', pageId, prevData, newData, currentPage.value.type === PageType.Front)
            })
          })
        } else {
          emit('change', pageId, prevData, newData, currentPage.value.type === PageType.Front)
        }
      })
    })
  }
}

const spineChanged = (isPreview: boolean = false) => {
  if (currentPage.value.type === PageType.Front && canvas.value !== null) {
    const frontData: CanvasData = canvas.value.getCanvasData()
    generateSpineImages(
      frontData.backgroundType,
      frontData.background,
      props.params[PageType.Front],
      (previewDataUrl: string, creatingDataUrl: string) => {
        emit('change-spine', previewDataUrl, creatingDataUrl, isPreview)
      },
    )
  }
}

const setActivePage = (pageId: number) => {
  emit('set-active-page', pageId)
}

const init = (pageChanged: boolean = true, callback?: () => void) => {
  editorStore.clearSelection()
  const waitingData: WaitingData<undefined> = {
    callbackData: undefined,
    waitingData: {},
    allDataExecuted: false,
    callback: callback ?? (() => { }),
  }
  nextTick(() => {
    const currentData = currentPage.value.data ?
      JSON.parse(currentPage.value.data) : { objects: [] }
    if (canvas.value !== null) {
      waitingData.waitingData.canvas = true
      canvas.value.initFromCanvasData(currentData, () => {
        if (additionalPage.value !== undefined && additionalPage.value.data) {
          canvas.value.resetCoalisceObjects((<CanvasData>JSON.parse(additionalPage.value.data)).objects)
        }
        gluingObjects.value = {}
        const gluingIds: string[] = canvas.value.getGluingIds()
        gluingIds.forEach((id) => {
          gluingObjects.value[id] = true
        })
        delete waitingData.waitingData.canvas
        runCallbackAfterWaitingDataLoaded(waitingData)
      })
      canvas.value.setAdditionalCanvasData(undefined)
    }
    if (additionalPage.value !== undefined) {
      const additionalData = additionalPage.value.data ?
        JSON.parse(additionalPage.value.data) : { objects: [] }
      if (canvas.value !== null) {
        canvas.value.setAdditionalCanvasData(additionalData)
      }
      if (additionalCanvas.value !== null) {
        waitingData.waitingData.additionalCanvas = true
        additionalCanvas.value.initFromCanvasData(additionalData, () => {
          delete waitingData.waitingData.additionalCanvas
          runCallbackAfterWaitingDataLoaded(waitingData)
        })
        additionalCanvas.value.setAdditionalCanvasData(currentData)
      }
    }
    if (!pageChanged && currentPage.value.type === PageType.Front) {
      spineChanged()
    }
    waitingData.allDataExecuted = true
    runCallbackAfterWaitingDataLoaded(waitingData)
  })
}

const updateSelection = (callback?: (hasChanges: boolean) => void) => {
  // Нужен setTimeout, а не nextTick, так как метод ожидает переключения активной страницы, а
  // логика переключения страницы завязана не на рендеринге vue, а на событии браузера mousedown
  setTimeout(() => {
    let hasChanges = false
    if (canvas.value !== null) {
      hasChanges = canvas.value.updateSelection(true)
    }
    if (additionalCanvas.value !== null) {
      hasChanges = additionalCanvas.value.updateSelection() || hasChanges
    }
    if (callback !== undefined) {
      callback(hasChanges)
    }
  })
}

let lockCoalisce = false
const coalesceObjects = (
  pageId: number,
  side: 'left' | 'right',
  collision: number,
  objectData: string,
  callback?: (coalisced: boolean) => void,
) => {
  if (lockCoalisce) {
    return
  }
  lockCoalisce = true
  setActivePage(pageId)
  nextTick(() => {
    if (
      side === 'right' &&
      currentPage.value.page_id === props.spread.left.page_id &&
      additionalCanvas.value !== null
    ) {
      additionalCanvas.value.addObjectWithCollision(objectData, collision, () => {
        lockCoalisce = false
        if (callback !== undefined) {
          callback(true)
        }
      })
    } else if (
      side === 'left' &&
      currentPage.value.page_id === props.spread.right?.page_id &&
      additionalCanvas.value !== null
    ) {
      additionalCanvas.value.addObjectWithCollision(objectData, collision, () => {
        lockCoalisce = false
        if (callback !== undefined) {
          callback(true)
        }
      })
    } else {
      lockCoalisce = false
      if (callback !== undefined) {
        callback(false)
      }
    }
  })
}

const setGluingAlert = (objectId: string, centered: boolean) => {
  if (centered) {
    gluingObjects.value[objectId] = true
  } else if (Object.prototype.hasOwnProperty.call(gluingObjects.value, objectId)) {
    delete gluingObjects.value[objectId]
  }
}

const startCropActiveObject = (x: number, y: number) => {
  canvas.value.startCropActiveObject(x, y)
  if (additionalCanvas.value !== null) {
    additionalCanvas.value.startCropActiveObject(x, y)
  }
}
const cropActiveObject = (x: number, y: number) => {
  canvas.value.cropActiveObject(x, y)
  if (additionalCanvas.value !== null) {
    additionalCanvas.value.cropActiveObject(x, y)
  }
}
const finishCropActiveObject = () => {
  canvas.value.finishCropActiveObject()
  if (additionalCanvas.value !== null) {
    additionalCanvas.value.finishCropActiveObject()
  }
}
/**
 * Sets preview photo in empty photo object
 */
const previewPhoto = (objectId: string) => {
  canvas.value.previewPhoto(objectId)
  if (additionalCanvas.value !== null) {
    additionalCanvas.value.previewPhoto(objectId)
  }
}

/**
 * Removes preview photo in empty photo object if exists
 */
const removePreviewPhoto = (objectId: string) => {
  canvas.value.removePreviewPhoto(objectId)
  if (additionalCanvas.value !== null) {
    additionalCanvas.value.removePreviewPhoto(objectId)
  }
}

/**
 * Insert image in empty photo object or creates new photo/decor
 */
const insertImage = (objectId: string, image: HTMLImageElement) => {
  canvas.value.insertImage(objectId, image)
  if (additionalCanvas.value !== null) {
    additionalCanvas.value.insertImage(objectId, image)
  }
  addChangingDataStep(props.activePageId)
}

/**
 * Hides popover
 */
const hidePopover = () => {
  popoverHidden.value = true
}

/**
 * Updates popover position
 */
const recalculatePopoverPosition = () => {
  popoverHidden.value = false
  popover.value?.recalculatePosition()
}

/**
 * Remove active objects from canvas
 */
const removeActiveObjects = () => {
  if (canvas.value !== null) {
    canvas.value.removeActiveObjects()
  }
  if (additionalCanvas.value !== null) {
    additionalCanvas.value.removeActiveObjects()
  }
  addChangingDataStep(props.activePageId)
}

/**
 * Duplicate active objects from canvas
 */
const duplicateActiveObjects = () => {
  if (canvas.value !== null) {
    canvas.value.duplicateActiveObjects()
  }
  addChangingDataStep(props.activePageId)
}

/**
 * Paste objects from buffer
 */
const pasteBufferedObjects = () => {
  if (canvas.value !== null) {
    canvas.value.pasteBufferedObjects()
  }
  addChangingDataStep(props.activePageId)
}

/**
 * Add active objects to buffer
 */
const copyActiveObjects = () => {
  if (canvas.value !== null) {
    canvas.value.copyActiveObjects()
  }
}

/**
 * Moving active canvas objects one layer forward
 */
const moveFrontActiveObjects = () => {
  if (canvas.value !== null) {
    canvas.value.moveFrontActiveObjects()
  }
  if (additionalCanvas.value !== null) {
    additionalCanvas.value.moveFrontActiveObjects()
  }
  addChangingDataStep(props.activePageId)
}

/**
 * Moving active canvas objects one layer back
 */
const moveBackActiveObjects = () => {
  if (canvas.value !== null) {
    canvas.value.moveBackActiveObjects()
  }
  if (additionalCanvas.value !== null) {
    additionalCanvas.value.moveBackActiveObjects()
  }
  addChangingDataStep(props.activePageId)
}

const additionalPageOffsetX = computed(() => {
  return props.spread.left.page_id === props.activePageId ?
    (-props.params[PageType.Page].width - props.params[PageType.Page].supplements.outher) : // for right additional page
    (props.params[PageType.Page].width + props.params[PageType.Page].supplements.outher) // for left additional page
})

const addAlignLines = (coords: number[][]) => {
  if (canvas.value !== null) {
    canvas.value.addLines(coords, 0)
  }
  if (additionalCanvas.value !== null) {
    additionalCanvas.value.addLines(coords, additionalPageOffsetX.value)
  }
}

/**
 * Updates active object props
 */
const changeActiveObject = (properties: object, isPreview: boolean) => {
  if (canvas.value !== null) {
    canvas.value.previewChangesActiveObject(properties, () => {
      if (!isPreview) {
        addChangingDataStep(props.activePageId)
      }
    })
  }
}

const addText = () => {
  if (canvas.value !== null) {
    canvas.value.addText()
    addChangingDataStep(props.activePageId)
  }
}

/**
 * Created data for layout
 */
const exportActivePageAsLayout = (callback: (payload: { data: CanvasData, previewUrl: string }) => void) => {
  if (canvas.value !== null) {
    canvas.value.exportAsLayout(callback)
  } else {
    callback({ data: { objects: [] }, previewUrl: '' })
  }
}

const applyLayout = (data: CanvasData) => {
  if (canvas.value !== null) {
    let isChangedSpine = false
    if (currentPage.value.type === PageType.Front) {
      if (currentPage.value.data !== null) {
        const currentData: CanvasData = JSON.parse(currentPage.value.data)
        isChangedSpine = currentData.backgroundType !== data.backgroundType ||
          currentData.background === data.background
      } else {
        isChangedSpine = true
      }
    }
    canvas.value.initFromCanvasData(data, () => {
      if (isChangedSpine) {
        spineChanged()
      }
      addChangingDataStep(props.activePageId)
    })
  }
}

const applyBackground = (type: BackgroundType, value: string, isPreview: boolean) => {
  if (canvas.value !== null) {
    canvas.value.setBackground(type, value)
    if (currentPage.value.type === PageType.Front) {
      spineChanged(isPreview)
    }
    if (!isPreview) {
      addChangingDataStep(props.activePageId)
    }
  }
}

const isActiveObjectsSelected = computed(() => {
  return activeObjects.value.length > 0
})

const isBufferedObjectsExist = computed(() => {
  return bufferedObjects.value.length > 0
})

// Revert last action
bind('mod+z', () => {
  emit('prev-step')
})
// Repeat the reverted action
bind('mod+shift+z', () => {
  emit('next-step')
})
// Copy active objects
bind('mod+c', () => {
  copyActiveObjects()
})
// Past copied objects
bind('mod+v', () => {
  pasteBufferedObjects()
})
// Select all objects
bind('mod+a', () => {
  canvas.value.selectAllObjects()
})
// Increase image
bind('mod+=', () => {
  canvas.value.increaseActiveImageZoom(() => {
    addChangingDataStep(props.activePageId)
  })
})
// Decrease image
bind('mod+-', () => {
  canvas.value.decreaseActiveImageZoom(() => {
    addChangingDataStep(props.activePageId)
  })
})
// Reset image zoom
bind([ 'command+0', 'ctrl+alt+0' ], () => {
  canvas.value.resetActiveImageSize(() => {
    addChangingDataStep(props.activePageId)
  })
})

defineExpose({
  init,
  addText,
  exportActivePageAsLayout,
  applyLayout,
  changeActiveObject,
  applyBackground,
})

</script>

<template>
  <div
    class="book"
    ref="bookRef"
    :style="{
      'aspect-ratio': (params[spread.left.type].width * 2) + ' / ' + params[spread.left.type].height,
      'height': height + 'px',
      'width': width + 'px',
    }"
  >
    <MPopoverBox
      v-if="!popoverHidden && activeObjects.length === 1"
      ref="popover"
      :object="activeObjects[0]"
      :canvas-width="
        params[currentPage.type].width +
          params[currentPage.type].supplements.inner +
          params[currentPage.type].supplements.outher
      "
      :canvas-height="
        params[currentPage.type].height +
          params[currentPage.type].supplements.top +
          params[currentPage.type].supplements.bottom
      "
      @change="$event => changeActiveObject($event, false)"
      @input="$event => changeActiveObject($event, true)"
      @move-front="moveFrontActiveObjects"
      @move-back="moveBackActiveObjects"
      @remove="removeActiveObjects"
    />

    <MContextMenu
      ref="contextmenu"
      :is-copy-available="isActiveObjectsSelected"
      :is-duplicate-available="isActiveObjectsSelected"
      :is-paste-available="isBufferedObjectsExist"
      :is-remove-available="isActiveObjectsSelected"
      @duplicate="duplicateActiveObjects"
      @remove="removeActiveObjects"
      @copy="copyActiveObjects"
      @paste="pasteBufferedObjects"
    />

    <!-- передняя обложка -->

    <template v-if="currentPage.type === PageType.Front">
      <div class="book__spine">
        <RSpine
          :link="spinePreviewLink"
          :params="params[PageType.Front]"
        />
      </div>
      <div
        class="book__single-page book__page"
        v-if="isLeatherCover"
      >
        <div class="flex h-100">
          <p class="m-auto color-text-secondary text-center">
            Обложка из экокожи<br>
            не редактируется
          </p>
        </div>
      </div>
      <div
        class="book__single-page book__page book__page_active"
        v-else
      >
        <div class="canvas-container">
          <RCanvas
            ref="canvas"
            :params="params[currentPage.type]"
            :has-spine="true"
            :is-single="true"
            side="right"
            @add-lines="addAlignLines"
            @change="addChangingDataStep(currentPage.page_id)"
            @start-crop="startCropActiveObject"
            @crop="cropActiveObject"
            @finish-crop="finishCropActiveObject"
            @preview-photo="previewPhoto"
            @remove-preview-photo="removePreviewPhoto"
            @set-image="insertImage"
            @hide-popover="hidePopover"
            @update-popover-position="recalculatePopoverPosition"
            @show="showContextMenu"
          />
        </div>
      </div>
    </template>

    <!-- задняя обложка -->

    <template v-else-if="currentPage.type === PageType.Back">
      <div
        class="book__single-page book__page"
        v-if="isLeatherCover"
      >
        <div class="flex h-100">
          <p class="m-auto color-text-secondary text-center">
            Обложка из экокожи<br>
            не редактируется
          </p>
        </div>
      </div>
      <div
        class="book__single-page book__page book__page_active"
        v-else
      >
        <div class="canvas-container">
          <RCanvas
            ref="canvas"
            :params="params[currentPage.type]"
            :is-single="true"
            side="left"
            @add-lines="addAlignLines"
            @change="addChangingDataStep(currentPage.page_id)"
            @start-crop="startCropActiveObject"
            @crop="cropActiveObject"
            @finish-crop="finishCropActiveObject"
            @preview-photo="previewPhoto"
            @remove-preview-photo="removePreviewPhoto"
            @set-image="insertImage"
            @hide-popover="hidePopover"
            @update-popover-position="recalculatePopoverPosition"
            @show="showContextMenu"
          />
        </div>
      </div>
    </template>

    <!-- две страницы с внутренней обложкой -->

    <template v-else-if="currentPage.sort === 1">
      <div
        class="book__left book__page"
        :class="{ book__page_active: false }"
      >
        <div
          ref="leftPlug"
          class="flex h-100"
        >
          <p class="m-auto color-text-secondary text-center">
            Внутренняя обложка<br>
            не редактируется
          </p>
        </div>
      </div>
      <div
        class="book__right book__page"
        :class="{ book__page_active: true }"
      >
        <div class="canvas-container">
          <RCanvas
            ref="canvas"
            :params="params[currentPage.type]"
            :is-single="true"
            side="right"
            @add-lines="addAlignLines"
            @change="addChangingDataStep(currentPage.page_id)"
            @start-crop="startCropActiveObject"
            @crop="cropActiveObject"
            @finish-crop="finishCropActiveObject"
            @preview-photo="previewPhoto"
            @remove-preview-photo="removePreviewPhoto"
            @set-image="insertImage"
            @hide-popover="hidePopover"
            @update-popover-position="recalculatePopoverPosition"
            @show="showContextMenu"
          />
        </div>
      </div>
    </template>

    <!-- две страницы -->

    <template v-else>
      <div
        v-if="isCurrentSpreadGluing"
        class="gluing"
      />
      <div
        class="book__left book__page"
        :class="{ book__page_active: spread.left.page_id === activePageId }"
      >
        <div
          class="canvas-container"
          @mousedown="setActivePage(spread.left.page_id)"
        >
          <RCanvas
            :ref="spread.left.page_id === activePageId
              ? 'canvas'
              : 'additionalCanvas'
            "
            :params="params[currentPage.type]"
            :is-single="false"
            side="left"
            @change="addChangingDataStep(spread.left.page_id)"
            @set-collision="(side, collision, objectData, callback) => {
              coalesceObjects(spread.left.page_id, side, collision, objectData, callback)
            }"
            @center-coalisced="setGluingAlert"
            @add-lines="addAlignLines"
            @start-crop="startCropActiveObject"
            @crop="cropActiveObject"
            @finish-crop="finishCropActiveObject"
            @preview-photo="previewPhoto"
            @remove-preview-photo="removePreviewPhoto"
            @set-image="insertImage"
            @selection-updated="updateSelection"
            @hide-popover="hidePopover"
            @update-popover-position="recalculatePopoverPosition"
            @show="showContextMenu"
          />
        </div>
      </div>
      <div
        v-if="spread.right"
        class="book__right book__page"
        :class="{ book__page_active: spread.right.page_id === activePageId }"
      >
        <div
          class="canvas-container"
          @mousedown="setActivePage(spread.right.page_id)"
        >
          <RCanvas
            :ref="spread.right.page_id === activePageId
              ? 'canvas'
              : 'additionalCanvas'
            "
            :params="params[currentPage.type]"
            :is-single="false"
            side="right"
            @change="addChangingDataStep(spread.right.page_id)"
            @set-collision="(side, collision, objectData, callback) => {
              coalesceObjects((<Page>spread.right).page_id, side, collision, objectData, callback)
            }"
            @center-coalisced="setGluingAlert"
            @add-lines="addAlignLines"
            @start-crop="startCropActiveObject"
            @crop="cropActiveObject"
            @finish-crop="finishCropActiveObject"
            @preview-photo="previewPhoto"
            @remove-preview-photo="removePreviewPhoto"
            @set-image="insertImage"
            @selection-updated="updateSelection"
            @hide-popover="hidePopover"
            @update-popover-position="recalculatePopoverPosition"
            @show="showContextMenu"
          />
        </div>
      </div>
    </template>

    <slot name="pagination" />
  </div>
</template>

<style scoped lang="scss">
.gluing {
  z-index: 6;
  position: absolute;
  left: calc(50% - 4px);
  width: rem(7px);
  height: 100%;
  background-color: rgba(192, 23, 81, 0.2);

  &__text {
    position: absolute;
    top: 0;
    left: 0;
    padding: rem(8px);
    width: 100%;
    height: rem(35px);
    background: $color-main-primary;
    text-align: center;
    @extend .p-lg;
    color: $color-main-white;
  }
}

.book-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  height: 100%;
  padding: rem(55px);
  background-color: $color-background-1;
  overflow: hidden;
  position: relative;

  @media (min-width: 1200px) and (max-width: 1919px) {
    overflow-x: auto;
    align-items: flex-start;
  }

  &__nav {
    display: flex;
    justify-content: space-between;
    gap: rem(32px);
    width: 100%;
    max-width: rem(1205px);
    margin-bottom: rem(16px);

    .pop-up {
      position: absolute;
      z-index: 6;
      display: none;
      flex-direction: column;
      gap: rem(16px);
      bottom: -4px;
      right: 0;
      transform: translateY(80%);
      padding: rem(10px) rem(22px);
      @include border-radius(5px);
      border: 1px solid $color-text-secondary;
      background-color: $color-main-white;
      opacity: 0;
      visibility: hidden;
      transition: all 0.2s ease-in-out;

      &_open {
        display: flex;
        opacity: 1;
        visibility: visible;
        transform: translateY(100%);
        transition: all 0.2s ease-in-out;
      }
    }
  }
}

.book {
  display: flex;
  position: relative;
  justify-content: center;
  max-height: rem(612px);

  &__page {
    width: 50%;
    height: 100%;
    position: relative;
    background-color: $color-main-white;

    .canvas-container {
      height: 100%;
      overflow: hidden;
      position: relative;
      z-index: 5;
    }

    &::before {
      position: absolute;
      display: none;
      content: "";
      top: -3px;
      left: -3px;
      right: -3px;
      bottom: -3px;
      border: 3px solid $color-main-primary;
      @include border-radius(3px);
    }
  }

  &__left {
    box-shadow: $box-shadow-2;
    position: relative;

    &::after {
      content: "";
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      border-right: 1px solid $color-border;
      z-index: 1;
    }

    &.book__page_active {
      &::before {
        display: block;
        border-right: none;
        right: 0;
      }
    }
  }

  &__right {
    box-shadow: $box-shadow-3;

    &.book__page_active {
      &::before {
        display: block;
        border-left: none;
        left: 0;
      }
    }
  }

  &__single-page {
    box-shadow: $box-shadow-1;

    &.book__page_active {
      &::before {
        display: block;
      }
    }
  }

  &__spine {
    // width: rem(30px);
    height: 100%;
    margin-right: rem(8px);
    background-color: $color-main-white;
    box-shadow: $box-shadow-1;
  }

  &__pagination {
    z-index: 6;
    position: absolute;
    bottom: 0;
    transform: translateY(calc(100% + rem(24px)));
  }
}

.custom-link {
  &:disabled {
    color: $color-text-secondary;
    pointer-events: none;
  }
}
</style>

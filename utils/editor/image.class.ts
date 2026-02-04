import { fabric } from 'fabric'
import {
  EllipseFormType,
  ImageFormType,
  ObjectType,
  RectFormType,
  ShadowPropsByType,
  ShadowType,
} from '~/static/enums/editor'
import { EditorObject } from '~/utils/editor/object.class'
import { ImageFilters } from '~/utils/editor/filters'
import { generators } from '~/utils/PathGenerator'
import { applyImageFilters, getCropCotrol } from '~/utils/FabricHelper'

const IMAGE_ZOOM_SIZE_PX = 114

export interface ImageProps {
  borderWidth?: number
  borderColor?: string
  shadowType?: ShadowType | undefined
  shadowColor?: string
  filter?: keyof ImageFilters | undefined
  brightness?: number
  saturation?: number
  contrast?: number
  opacity?: number
  form?: ImageFormType
  imageZoom?: number
  flipX?: boolean
  scaleToWidth?: number
  scaleToHeight?: number
  moveToLeft?: number
  moveToTop?: number
  tiltToAngle?: number
  rotating?: number
}

export abstract class Image extends EditorObject {
  image: HTMLImageElement
  imageUrl: string
  borderWidth: number = 0
  borderColor: string = 'rgba(0,0,0,1)'
  shadowType: ShadowType | undefined = undefined
  shadowColor: string = 'rgba(0,0,0,1)'
  filter: keyof fabric.IAllFilters | undefined = undefined
  brightness: number = 0
  saturation: number = 0
  contrast: number = 0
  opacity: number = 1
  form: ImageFormType = ImageFormType.Rect
  imageZoom: number = 0
  offsetX: number = 0
  offsetY: number = 0

  clueObject: fabric.Rect | undefined = undefined
  cropStartX: number = 0
  cropStartY: number = 0

  cropControl: fabric.Control

  constructor(
    type: ObjectType,
    zoom: number,
    positionOffsetX: number,
    positionOffsetY: number,
    image: HTMLImageElement,
    objectConstructor: (options: fabric.IObjectOptions) => fabric.Object,
    refObjectsConstructor: (options: fabric.IObjectOptions) => fabric.Object,
  ) {
    super(type, zoom, positionOffsetX, positionOffsetY, objectConstructor, refObjectsConstructor)
    this.object.fill = new fabric.Pattern({
      source: image,
      repeat: 'no-repeat',
    })
    this.image = image
    this.imageUrl = image.src

    this.cropControl = getCropCotrol(this)
  }

  override set(props: ImageProps, callback: () => void): void {
    const isChangedFilter = props.filter !== this.filter
    super.set(props, callback)
    if (props.form !== undefined) {
      this.resizeTo(this.width, this.height)
    }
    if (props.imageZoom !== undefined) {
      if (this.imageZoom < 0) {
        this.imageZoom = 0
      }
      this.setImageZoom()
    }
    if (props.borderWidth !== undefined || props.borderColor !== undefined) {
      this.setBorder()
    }
    if (props.opacity !== undefined) {
      this.setOpacity()
    }
    if (props.shadowType !== undefined || props.shadowColor !== undefined) {
      this.setShadow()
    }

    if (props.scaleToWidth !== undefined || props.scaleToHeight !== undefined) {
      this.resizeTo(
        props.scaleToWidth ?? this.width,
        props.scaleToHeight ?? this.height,
      )
      this.group.set({
        left: props.moveToLeft ?? (this.left + this.positionOffsetX),
        top: props.moveToTop ?? (this.top + this.positionOffsetY),
        angle: props.tiltToAngle ?? this.angle,
      })
    } else if (props.form === undefined) {
      this.resizeTo(this.width, this.height)
    }

    if (props.rotating !== undefined) {
      this.rotateOnAngle(props.rotating)
    }

    this.group.set({
      flipX: this.flipX,
      flipY: this.flipY,
    })

    if (
      isChangedFilter ||
      props.brightness !== undefined ||
      props.saturation !== undefined ||
      props.contrast !== undefined
    ) {
      applyImageFilters(this.imageUrl, this.filter, this.brightness, this.saturation, this.contrast, (image) => {
        this.image = image
        this.resetImageSize()
        callback()
      })
    } else {
      callback()
    }
  }

  override getExportExludingProps(): string[] {
    return [
      ...super.getExportExludingProps(),
      'image',
      'scaleToWidth',
      'scaleToHeight',
      'moveToLeft',
      'moveToTop',
      'tiltToAngle',
      'rotating',
      'clueObject',
      'cropStartX',
      'cropStartY',
      'cropControl',
    ]
  }

  /**
   * Scales image object and resets scale for ref objects
   * @returns Is canvas must be rerender
   */
  onScale(): boolean {
    super.onScale()
    this.resizeTo(this.getRealGroupWidth(), this.getRealGroupHeight())
    return true
  }

  /**
   * Hook on selecting this object
   * @returns Is canvas must be rerender
   */
  onSelect(): boolean {
    super.onSelect()
    this.addCropControl()
    return true
  }

  /**
   * Hook on unselecting this object
   * @returns Is canvas must be rerender
   */
  onUnselect(): boolean {
    super.onUnselect()
    this.removeCropControl()
    return true
  }

  /**
   * Add crop control
   */
  addCropControl() {
    this.group.controls.cropControl = this.cropControl
  }

  /**
   * Remove crop control
   */
  removeCropControl() {
    if (Object.prototype.hasOwnProperty.call(this.group.controls, 'cropControl')) {
      delete this.group.controls.cropControl
    }
  }

  /**
   * Resizes group and updates objects in group
   * @param width Group width
   * @param height Group height
   */
  resizeTo(width: number, height: number) {
    this.group.set({
      width: width,
      height: height,
      scaleX: 1,
      scaleY: 1,
    })

    const realBorderWidth = this.realBorderWidth
    this.setBorderObject(width - realBorderWidth, height - realBorderWidth)
    if (this.isSelected || this.isHovered) {
      this.highlightHover()
    }

    // Update image
    this.resetImageSize()
  }

  setBorderObject(width: number, height: number) {
    if (RectFormType.includes(this.form) && this.object.type === 'rect') {
      const realBorderWidth = this.realBorderWidth
      let rx: number = 0, ry: number = 0
      if (EllipseFormType.includes(this.form)) {
        rx = width / 2
        ry = height / 2
      }
      (<fabric.Rect>this.borderObject).set({
        width: width,
        height: height,
        rx: rx,
        ry: ry,
        left: -this.width / 2,
        top: -this.height / 2,
        stroke: this.borderColor,
        strokeWidth: realBorderWidth,
        opacity: this.opacity,
      })
    } else {
      this.group.remove(this.borderObject)
  
      const realBorderWidth = this.realBorderWidth
      // Resets ref objects params
      this.borderObject = generators[this.form](width, height).set({
        left: -this.width / 2,
        top: -this.height / 2,
        stroke: this.borderColor,
        strokeWidth: realBorderWidth,
        opacity: this.opacity,
      })
  
      this.group.add(this.borderObject)
    }
  }

  /**
   * Updates object on user changed image zoom
   */
  setImageZoom() {
    this.resetImageSize()
  }

  /**
   * Updates object on user changed border color or width
   */
  setBorder() {
    this.calculateOffset(this.offsetX, this.offsetY)
    const realBorderWidth = this.realBorderWidth
    this.setBorderObject(this.getRealGroupWidth() - realBorderWidth, this.getRealGroupHeight() - realBorderWidth)
    this.hoverObject.bringToFront()

    // Update image (because inner border rect might have changed size)
    this.resetImageSize()
  }

  /**
   * Updates object on user changed shadow color or type
   */
  setShadow() {
    this.object.set({
      shadow: new fabric.Shadow({
        ...ShadowPropsByType[<ShadowType>this.shadowType],
        color: this.shadowColor,
        nonScaling: true,
      }),
    })
  }

  /**
   * Updates object on user changed opacity
   */
  setOpacity() {
    this.object.set({
      opacity: this.opacity,
    })
    this.borderObject.set({
      opacity: this.opacity,
    })
  }

  /**
   * Recalculates all image params and updates object
   */
  resetImageSize() {
    const innerBorderWidth = this.innerBorderWidth
    const innerBorderHeight = this.innerBorderHeight
    const finalObjectScale = this.finalObjectScale
    const width = innerBorderWidth / finalObjectScale
    const height = innerBorderHeight / finalObjectScale

    this.calculateOffset(this.offsetX, this.offsetY)
    if (RectFormType.includes(this.form) && this.object.type === 'rect') {
      let rx: number = 0, ry: number = 0
      if (EllipseFormType.includes(this.form)) {
        rx = width / 2
        ry = height / 2
      }
      (<fabric.Rect>this.object).set({
        width: width,
        height: height,
        rx: rx,
        ry: ry,
        scaleX: finalObjectScale,
        scaleY: finalObjectScale,
        left: -innerBorderWidth / 2,
        top: -innerBorderHeight / 2,
        opacity: this.opacity,
        fill: new fabric.Pattern({
          source: this.image,
          repeat: 'no-repeat',
          offsetX: (width - this.image.width) / 2 + this.offsetX / finalObjectScale * (this.flipX ? -1 : 1),
          offsetY: (height - this.image.height) / 2 + this.offsetY / finalObjectScale * (this.flipY ? -1 : 1),
        }),
        shadow: new fabric.Shadow({
          ...ShadowPropsByType[<ShadowType>this.shadowType],
          color: this.shadowColor,
          nonScaling: true,
        }),
      })
    } else {
      this.group.remove(this.object)
  
      this.object = generators[this.form](width, height).set({
        scaleX: finalObjectScale,
        scaleY: finalObjectScale,
        left: -innerBorderWidth / 2,
        top: -innerBorderHeight / 2,
        opacity: this.opacity,
        fill: new fabric.Pattern({
          source: this.image,
          repeat: 'no-repeat',
          offsetX: (width - this.image.width) / 2 + this.offsetX / finalObjectScale * (this.flipX ? -1 : 1),
          offsetY: (height - this.image.height) / 2 + this.offsetY / finalObjectScale * (this.flipY ? -1 : 1),
        }),
        shadow: new fabric.Shadow({
          ...ShadowPropsByType[<ShadowType>this.shadowType],
          color: this.shadowColor,
          nonScaling: true,
        }),
      })
  
      this.group.add(this.object)
    }
  }

  get realBorderWidth() {
    return this.borderWidth * 10
  }

  /**
   * Image scale multipled with all object scalefactors
   */
  get finalObjectScale() {
    return this.borderScaleFactor * this.imageZoomScaleFactor
  }

  /**
   * Available width inside border
   */
  get innerBorderWidth() {
    return this.getRealGroupWidth() - this.realBorderWidth * 2
  }

  /**
   * Available height inside border
   */
  get innerBorderHeight() {
    return this.getRealGroupHeight() - this.realBorderWidth * 2
  }

  /**
   * Scalefactor for image will scale in border
   */
  get borderScaleFactor() {
    const widthScaleFactor = this.innerBorderWidth / this.image.width
    const heightScaleFactor = this.innerBorderHeight / this.image.height
    return heightScaleFactor < widthScaleFactor ? widthScaleFactor : heightScaleFactor
  }

  /**
   * Scalefactor related of user image zoom
   */
  get imageZoomScaleFactor() {
    const fullWidth = this.image.width + this.imageZoom * IMAGE_ZOOM_SIZE_PX
    const fullHeight = this.image.height + this.imageZoom * IMAGE_ZOOM_SIZE_PX
    return fullHeight < fullWidth ? (fullWidth / this.image.width) : (fullHeight / this.image.height)
  }

  /**
   * Added angle to object angle and sets position of object safes must left/top points
   */
  rotateOnAngle(angle: number) {
    const rotating = this.angle % 360
    this.angle = (this.angle + angle) % 360
    if (rotating < 90) {
      const point = this.group.getPointByOrigin('left', 'top')
      this.group.set({
        angle: this.angle,
      })
      this.group.setPositionByOrigin(point, 'left', 'bottom')
    } else if (rotating < 180) {
      const point = this.group.getPointByOrigin('left', 'bottom')
      this.group.set({
        angle: this.angle,
      })
      this.group.setPositionByOrigin(point, 'right', 'bottom')
    } else if (rotating < 270) {
      const point = this.group.getPointByOrigin('right', 'bottom')
      this.group.set({
        angle: this.angle,
      })
      this.group.setPositionByOrigin(point, 'right', 'top')
    } else {
      const point = this.group.getPointByOrigin('right', 'top')
      this.group.set({
        angle: this.angle,
      })
      this.group.setPositionByOrigin(point, 'left', 'top')
    }
  }

  /**
   * Calculates left/top position for clue object related of object angle
   * @returns Point of left/top position of clue object
   */
  getCluePosition(): fabric.Point {
    const bluredMatrix = this.group.calcTransformMatrix()
    const angleRadians = -this.angle * (Math.PI / 180)
    const rotatePoint = new fabric.Point(bluredMatrix[4], bluredMatrix[5])
    const ltControlGroup = this.group.getPointByOrigin('left', 'top')
    const ltControlGroupRotated = fabric.util.rotatePoint(ltControlGroup, rotatePoint, angleRadians)

    const finalObjectScale = this.finalObjectScale

    const cluePositionBeforeRotate = new fabric.Point(
      ltControlGroupRotated.x - (this.image.width * finalObjectScale - this.width) / 2 + this.offsetX,
      ltControlGroupRotated.y - (this.image.height * finalObjectScale - this.height) / 2 + this.offsetY,
    )

    return fabric.util.rotatePoint(cluePositionBeforeRotate, rotatePoint, -angleRadians)
  }

  /**
   * Calculates offset for image after cropping
   * @param mouseOffsetX Offset x of mouse moving for cropping
   * @param mouseOffsetY Offset y of mouse moving for cropping
   */
  calculateOffset(mouseOffsetX: number, mouseOffsetY: number) {
    const finalObjectScale = this.finalObjectScale

    const maxOffsetX = (this.innerBorderWidth - this.image.width * finalObjectScale) / 2
    const minOffsetX = (this.image.width * finalObjectScale - this.innerBorderWidth) / 2
    const maxOffsetY = (this.innerBorderHeight - this.image.height * finalObjectScale) / 2
    const minOffsetY = (this.image.height * finalObjectScale - this.innerBorderHeight) / 2

    if (mouseOffsetX > minOffsetX) {
      this.offsetX = minOffsetX
    } else if (mouseOffsetX < maxOffsetX) {
      this.offsetX = maxOffsetX
    } else {
      this.offsetX = mouseOffsetX
    }
    if (mouseOffsetY > minOffsetY) {
      this.offsetY = minOffsetY
    } else if (mouseOffsetY < maxOffsetY) {
      this.offsetY = maxOffsetY
    } else {
      this.offsetY = mouseOffsetY
    }
  }

  startCrop(x: number, y: number) {
    if (this.clueObject !== undefined) {
      return
    }
    this.cropStartX = x - this.offsetX
    this.cropStartY = y - this.offsetY

    const position = this.getCluePosition()
    const scale = this.finalObjectScale
    this.clueObject = new fabric.Rect({
      width: this.image.width,
      height: this.image.height,
      scaleX: scale,
      scaleY: scale,
      angle: this.angle,
      left: position.x,
      top: position.y,
      flipX: this.flipX,
      flipY: this.flipY,
      opacity: 0.3,
      fill: new fabric.Pattern({
        source: this.image,
        repeat: 'no-repeat',
      }),
    })
    this.group.canvas?.add(this.clueObject)
    this.group.canvas?.renderAll()
  }

  processCrop(x: number, y: number) {
    if (this.clueObject === undefined) {
      return
    }

    this.calculateOffset(x - this.cropStartX, y - this.cropStartY)
    const position = this.getCluePosition()
    this.clueObject?.set({
      left: position.x,
      top: position.y,
    })
    this.resetImageSize()
    this.group.canvas?.renderAll()
  }

  finishCrop(): boolean {
    if (this.clueObject !== undefined) {
      this.group.canvas?.remove(this.clueObject)
      this.group.canvas?.renderAll()
      this.clueObject = undefined
      return true
    }
    return false
  }
}

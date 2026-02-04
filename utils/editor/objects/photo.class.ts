import { fabric } from 'fabric'
import { DefaultPhotoSrc, ObjectType } from '~/static/enums/editor'
import { Image } from '~/utils/editor/image.class'

export const defaultPhoto = document.createElement('img')
defaultPhoto.src = DefaultPhotoSrc

export class Photo extends Image {
  isPlugged: boolean = false
  imageId: number

  constructor(
    zoom: number,
    positionOffsetX: number,
    positionOffsetY: number,
    image: HTMLImageElement,
    imageId: number,
  ) {
    super(
      ObjectType.Photo,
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
    this.group.on('dragenter', (e) => {
      this.group.canvas?.fire('object:dragenter', e)
    })
    this.group.on('dragleave', (e) => {
      this.group.canvas?.fire('object:dragleave', e)
    })
    this.imageId = imageId
  }

  /**
   * Remove photo from object or removes object (if photo already deleted)
   * @returns Is object removed
   */
  remove(callback?: (removed: boolean) => void) {
    if (this.isPlugged) {
      super.remove(callback)
      return
    }
    delete this.group.controls.cropControl
    this.isPlugged = true
    this.imageUrl = defaultPhoto.src
    this.imageId = 0
    this.offsetX = 0
    this.offsetY = 0
    this.imageZoom = 0
    this.brightness = 0
    this.saturation = 0
    this.contrast = 0
    this.removeCropControl()
    if (this.filter !== undefined) {
      applyImageFilters(defaultPhoto.src, this.filter, this.brightness, this.saturation, this.contrast, (image) => {
        this.image = image
        this.resetImageSize()
        if (callback) {
          callback(false)
        }
      })
    } else {
      this.image = defaultPhoto
      this.resetImageSize()
      if (callback) {
        callback(false)
      }
    }
  }

  /**
   * Add crop control
   */
  addCropControl() {
    if (!this.isPlugged) {
      super.addCropControl()
    }
  }

  /**
   * If object has no photo - insert photo in object, but not changes plug mode
   * @param image Image for preview
   */
  preview(image: HTMLImageElement, callback: () => void) {
    if (!this.isPlugged) {
      return
    }

    this.object.opacity = 0.6
    this.imageUrl = image.src
    if (this.filter !== undefined) {
      applyImageFilters(image.src, this.filter, this.brightness, this.saturation, this.contrast, (filteredImg) => {
        this.image = filteredImg
        this.resetImageSize()
        callback()
      })
    } else {
      this.image = image
      this.resetImageSize()
      callback()
    }
  }

  /**
   * If object in plug mode and has photo set by preview() method - removes photo
   */
  removePreview(callback: () => void) {
    if (!this.isPlugged) {
      return
    }

    this.imageUrl = defaultPhoto.src
    if (this.filter !== undefined) {
      applyImageFilters(defaultPhoto.src, this.filter, this.brightness, this.saturation, this.contrast, (image) => {
        this.image = image
        this.resetImageSize()
        callback()
      })
    } else {
      this.image = defaultPhoto
      this.resetImageSize()
      callback()
    }
  }

  /**
   * If object in plug mode - sets new photo and changes plug mode
   * @param image Image for set
   */
  changePhoto(image: HTMLImageElement, imageId: number, callback: () => void) {
    if (!this.isPlugged) {
      return
    }

    this.isPlugged = false
    this.imageId = imageId
    this.imageUrl = image.src
    if (this.filter !== undefined) {
      applyImageFilters(image.src, this.filter, this.brightness, this.saturation, this.contrast, (filteredImg) => {
        this.image = filteredImg
        this.resetImageSize()
        callback()
      })
    } else {
      this.image = image
      this.resetImageSize()
      callback()
    }
  }
}

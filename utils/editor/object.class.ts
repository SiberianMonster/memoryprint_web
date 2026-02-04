import { fabric } from 'fabric'
import { ObjectType } from '~/static/enums/editor'
import { guid, JsonStringifyWithUndefined, JsonParseWithUndefined } from '~/utils/Helpers'

export type FabricObject = fabric.Object & { refObject: EditorObject }
export const HOVER_BORDER_WIDTH = 10

export abstract class EditorObject {
  /** Main object */
  object: fabric.Object
  /** Rect for border */
  borderObject: fabric.Object
  /** Rect for border on hover */
  hoverObject: fabric.Object

  /** Unique object id */
  id: string
  /** Group for adding to canvas (contains object, borderObject and hoverObject) */
  group: fabric.Group
  /** Type of object */
  type: ObjectType
  /** Canvas zoom */
  zoom: number
  /** Canvas suppliments */
  positionOffsetX: number = 0
  positionOffsetY: number = 0

  /** Props for fabric */
  flipX: boolean = false
  flipY: boolean = false
  angle: number = 0
  top: number = 0
  left: number = 0
  width: number = 0
  height: number = 0

  isSelected: boolean = false
  isHovered: boolean = false

  coalisced: boolean = false

  constructor(
    type: ObjectType,
    zoom: number,
    positionOffsetX: number,
    positionOffsetY: number,
    objectConstructor: (options: fabric.IObjectOptions) => fabric.Object,
    refObjectsConstructor: (options: fabric.IObjectOptions) => fabric.Object,
  ) {
    // Setting simple props
    this.type = type
    this.zoom = zoom
    this.positionOffsetX = positionOffsetX
    this.positionOffsetY = positionOffsetY

    // Generate unique object id
    this.id = guid()

    // Setting reference objects
    this.object = objectConstructor({
      lockSkewingX: true,
      lockSkewingY: true,
    })
    const refObjectsProps = {
      width: this.object.getScaledWidth(),
      height: this.object.getScaledHeight(),
      lockSkewingX: true,
      lockSkewingY: true,
    }
    this.borderObject = refObjectsConstructor(refObjectsProps)
    this.hoverObject = refObjectsConstructor(refObjectsProps)

    // Create group from object and reference objects
    this.group = new fabric.Group([ this.object, this.borderObject, this.hoverObject ])
    this.group = Object.assign(this.group, { refObject: this })
    this.group.objectCaching = false
  }

  resetId() {
    this.id = guid()
  }

  /**
   * Init object from JSON data
   * @param data JSON data
   * @param callback Callback called after all parameters will be set
   */
  fromJson(data: string, callback: () => void) {
    this.set(JsonParseWithUndefined(data), callback)
  }

  /**
   * Returns object data for initialization equals object
   */
  toJson(propsToExclude: string[] = []): string {
    const result: { [key: string]: unknown } = {}
    Object.keys(this).forEach((prop) => {
      const thisKey = <keyof typeof this>prop
      if (!this.getExportExludingProps().includes(prop) && !propsToExclude.includes(prop)) {
        result[prop] = this[thisKey]
      }
    })
    return JsonStringifyWithUndefined(result)
  }

  /**
   * Transfers values to this object from props if value key of object and props are equal
   * @param props Props to set
   * @param callback Callback called after all parameters will be set
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  set(props: object, _callback: () => void) {
    Object.keys(props).forEach((prop) => {
      const propsKey = <keyof typeof props>prop
      const thisKey = <keyof typeof this>prop
      this[thisKey] = props[propsKey]
    })
    this.group.set({
      flipX: this.flipX,
      flipY: this.flipY,
      angle: this.angle,
      top: this.top + this.positionOffsetY,
      left: this.left + this.positionOffsetX,
      width: this.width,
      height: this.height,
    })
    this.group.setCoords()
  }

  /**
   * Setting zoom for object
   * @param zoom Canvas zoom
   */
  setZoom(zoom: number) {
    this.zoom = zoom
  }

  /**
   * Hook on scale this object
   * @returns Is canvas must be rerender
   */
  onScale(): boolean {
    if (this.group.group !== undefined) {
      this.group.set({
        left: (this.group.left ?? 0) * (this.group.group.scaleX ?? 1) + this.positionOffsetX,
        top: (this.group.top ?? 0) * (this.group.group.scaleY ?? 1) + this.positionOffsetY,
      })
    }
    this.highlightHover()
    return true
  }

  /**
   * Hook on resize this object
   * @returns Is canvas must be rerender
   */
  onResize(): boolean {
    return false
  }

  /**
   * Hook called on object hover
   * @returns Is canvas must be rerender
   */
  onMouseOver(): boolean {
    return this.hover()
  }

  /**
   * Hook called on object lost hover
   * @returns Is canvas must be rerender
   */
  onMouseOut(): boolean {
    if (!this.isSelected) {
      return this.unhover()
    }
    return false
  }

  /**
   * Hook called on mouse down on object
   * @returns Is canvas must be rerender
   */
  onMouseDown(): boolean {
    return false
  }

  /**
   * Hook called on mouse up on object
   * @returns Is canvas must be rerender
   */
  onMouseUp(): boolean {
    return false
  }

  /**
   * Hook on moving this object
   * @returns Is canvas must be rerender
   */
  onMoving(): boolean {
    return false
  }

  /**
   * Hook on selecting this object
   * @returns Is canvas must be rerender
   */
  onSelect(): boolean {
    this.isSelected = true
    return this.hover()
  }

  /**
   * Hook on unselecting this object
   * @returns Is canvas must be rerender
   */
  onUnselect(): boolean {
    this.isSelected = false
    return this.unhover()
  }

  /**
   * Hook on object added on canvas first time
   * @returns Is canvas must be rerender
   */
  afterCreated(): boolean {
    return false
  }

  /**
   * Hook called after object modified
   * @returns Is canvas must be rerender
   */
  afterModified(): boolean {
    this.updatePropsByGroup()
    return false
  }

  hover(): boolean {
    if (!this.isHovered) {
      this.isHovered = true
      this.highlightHover()
      return true
    }
    return false
  }

  unhover(): boolean {
    if (this.isHovered) {
      this.isHovered = false
      this.disableHighlightHover()
      return true
    }
    return false
  }

  highlightHover() {
    const width = this.getRealGroupWidth()
    const height = this.getRealGroupHeight()
    this.hoverObject.set({
      stroke: '#C01751',
      strokeWidth: HOVER_BORDER_WIDTH,
      width: width + HOVER_BORDER_WIDTH,
      height: height + HOVER_BORDER_WIDTH,
      left: -width / 2 - HOVER_BORDER_WIDTH,
      top: -height / 2 - HOVER_BORDER_WIDTH,
    })
  }

  disableHighlightHover() {
    const width = this.getRealGroupWidth()
    const height = this.getRealGroupHeight()
    this.hoverObject.set({
      stroke: undefined,
      strokeWidth: 0,
      width: width,
      height: height,
      left: -width / 2,
      top: -height / 2,
    })
  }

  /**
   * Updates object props by group attributes
   */
  updatePropsByGroup(): void {
    if (this.group.group !== undefined) {
      const bluredMatrix = this.group.group.calcTransformMatrix()
      const angleRadians = -(this.group.group.angle ?? 0) * (Math.PI / 180)
      const rotatePoint = new fabric.Point(bluredMatrix[4], bluredMatrix[5])

      const ltControlGroupRotated = this.group.group.getPointByOrigin('left', 'top')
      const ltControlGroup = fabric.util.rotatePoint(ltControlGroupRotated, rotatePoint, angleRadians)

      const ltControlObject = new fabric.Point(
        (this.group.group.width ?? 0) / 2 + (this.group.left ?? 0) + ltControlGroup.x,
        (this.group.group.height ?? 0) / 2 + (this.group.top ?? 0) + ltControlGroup.y,
      )
      const ltControlObjectRotated = fabric.util.rotatePoint(ltControlObject, rotatePoint, -angleRadians)

      this.left = ltControlObjectRotated.x - this.positionOffsetX
      this.top = ltControlObjectRotated.y - this.positionOffsetY

      this.flipX = (this.group.flipX ?? false) !== (this.group.group.flipX ?? false)
      this.flipY = (this.group.flipY ?? false) !== (this.group.group.flipX ?? false)
      this.angle = ((this.group.angle ?? 0) + (this.group.group.angle ?? 0)) % 360
    } else {
      this.left = (this.group.left ?? 0) - this.positionOffsetX
      this.top = (this.group.top ?? 0) - this.positionOffsetY
      this.flipX = (this.group.flipX ?? false)
      this.flipY = (this.group.flipY ?? false)
      this.angle = (this.group.angle ?? 0) % 360
    }

    this.width = this.getRealGroupWidth()
    this.height = this.getRealGroupHeight()
  }

  getExportExludingProps(): string[] {
    return [
      'group',
      'object',
      'borderObject',
      'hoverObject',
      'zoom',
      'isHovered',
      'isSelected',
      'positionOffsetX',
      'positionOffsetY',
    ]
  }

  getRealGroupWidth(): number {
    return this.group.getScaledWidth() * (this.group.group?.scaleX ?? 1)
  }

  getRealGroupHeight(): number {
    return this.group.getScaledHeight() * (this.group.group?.scaleY ?? 1)
  }

  /**
   * Remove object from canvas
   * @returns Is object removed
   */
  remove(callback?: (removed: boolean) => void) {
    this.group.canvas?.remove(this.group)
    if (callback) {
      callback(true)
    }
  }

  /**
   * Manipulation with object for exporting page preview
   */
  prepareToExport() {
  }
}

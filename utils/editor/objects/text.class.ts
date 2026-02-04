import { fabric } from 'fabric'
import { ObjectType } from '~/static/enums/editor'
import { TextAlign } from '~/static/enums/text-align'
import { EditorObject } from '@/utils/editor/object.class'
import { defaultFontFamily } from '~/static/types/editor'

const defaultFontSize = 64
const defaultWidth = 960
const defaultHeight = 640
const defaultText = 'Добавьте сюда свой текст'
const defaultTextOnSelect = 'Введите любой символ или кликните для вставки текста'

export interface TextProps {
  text?: string
  fontFamily?: string
  fontSize?: number
  bold?: boolean
  italic?: boolean
  align?: TextAlign
  textColor?: string
  backgroundColor?: string
  borderColor?: string
  borderWidth?: number
}

const defaultPlugBackgroundColor = 'rgba(75,82,94,1)'
const defaultPlugWidth = 500
const plugProps: TextProps = {
  fontFamily: defaultFontFamily,
  fontSize: 64,
  bold: false,
  italic: false,
  align: TextAlign.Left,
  textColor: 'rgba(255, 255, 255, 1)',
}

export class Text extends EditorObject implements TextProps {
  text: string = ''
  fontFamily: string = defaultFontFamily
  fontSize: number = defaultFontSize
  bold: boolean = false
  italic: boolean = false
  align: TextAlign = TextAlign.Center
  textColor: string = 'rgba(0,0,0,1)'
  backgroundColor: string | undefined = undefined
  borderColor: string = 'rgba(0,0,0,1)'
  borderWidth: number = 0

  isPlugMode: boolean = true
  isEditMode: boolean = false
  selectedClickCounter: number = 0
  textEditor: fabric.Textbox | undefined = undefined
  oldFabricProps: {
    flipX: boolean
    flipY: boolean
    angle: number
    top: number
    left: number
    width: number
    height: number
  } = {
      flipX: false,
      flipY: false,
      angle: 0,
      top: 0,
      left: 0,
      width: 0,
      height: 0,
    }

  constructor(zoom: number, positionOffsetX: number, positionOffsetY: number) {
    super(
      ObjectType.Text,
      zoom,
      positionOffsetX,
      positionOffsetY,
      (options: fabric.IObjectOptions) => {
        return new fabric.Textbox(defaultText, {
          ...options,
          width: defaultPlugWidth,
          height: defaultHeight,
          fill: undefined,
        })
      },
      (options: fabric.IObjectOptions) => {
        return new fabric.Rect({
          ...options,
          width: defaultWidth,
          height: defaultHeight,
          fill: undefined,
        })
      },
    )

    this.updateTextBox()
    this.setGroupSize()
    this.object.bringToFront()
  }

  set(props: TextProps, callback: () => void) {
    super.set(props, callback)

    if (props.borderWidth !== undefined || props.borderColor !== undefined) {
      this.setBorder()
    }

    this.updateTextBox()
    this.setGroupSize()

    callback()
  }

  getExportExludingProps(): string[] {
    return [
      ...super.getExportExludingProps(),
      'isEditMode',
      'selectedClickCounter',
      'textEditor',
      'oldFabricProps',
    ]
  }

  /**
   * Sets border props
   */
  setBorder() {
    const width = this.getRealGroupWidth()
    const height = this.getRealGroupHeight()
    const realBorderWidth = this.realBorderWidth
    this.borderObject.set({
      stroke: this.borderColor,
      strokeWidth: realBorderWidth,
      width: width - realBorderWidth,
      height: height - realBorderWidth,
      left: -width / 2,
      top: -height / 2,
    })
    this.hoverObject.set({
      width: width,
      height: height,
      left: -width / 2,
      top: -height / 2,
    })
  }

  /**
   * Sets group and ref objects sizes related of group size and text height
   */
  setGroupSize(isScaleEvent = false) {
    const realBorderWidth = this.realBorderWidth
    // If group height less then text height in all cases except for group scaling - group height updates to text height
    // Width not checking because fabric must calculate text lines width based on available texbox width
    if (!isScaleEvent) {
      let textHeight: number
      if (this.textEditor !== undefined) {
        textHeight = this.textEditor.getScaledHeight()
      } else {
        textHeight = this.object.getScaledHeight()
      }
      const needUpdateHeight = textHeight > this.innerBorderHeight
      if (needUpdateHeight) {
        this.group.set({
          height: textHeight + realBorderWidth * 2,
          scaleX: 1,
          scaleY: 1,
        })
      }
    }
    // Calculating width and height of updated group and sets ref objects sizes
    const width = this.getRealGroupWidth()
    const height = this.getRealGroupHeight()

    this.hoverObject.set({
      width: width,
      height: height,
      left: -width / 2,
      top: -height / 2,
    })
    this.borderObject.set({
      width: width - realBorderWidth,
      height: height - realBorderWidth,
      left: -width / 2,
      top: -height / 2,
    })
    this.group.set({
      width: width,
      height: height,
      scaleX: 1,
      scaleY: 1,
    })

    // Updating textbox after resizes
    this.updatePropsByGroup()
  }

  /**
   * Sets all textboxes props
   */
  updateTextBox() {
    const props = this.getTextOptions()
    this.object.setOptions(props)
    this.object.setOptions(this.getTextPosition())
    if (this.textEditor !== undefined) {
      this.textEditor.set({
        ...props,
        flipX: false,
        flipY: false,
      })
      this.textEditor.hiddenTextarea?.focus()
    }
    if (this.isPlugMode && !this.isEditMode) {
      this.borderObject.setOptions({
        backgroundColor: defaultPlugBackgroundColor,
      })
    } else {
      this.borderObject.setOptions({
        backgroundColor: this.backgroundColor,
      })
    }
  }

  /**
   * Generate options for text based on object modes
   * @returns Options for text
   */
  getTextOptions(): fabric.ITextboxOptions {
    const combinatedProps: Text = this.isPlugMode ? Object.assign({}, this, plugProps) : this
    return {
      text: this.isPlugMode ? (this.isSelected ? defaultTextOnSelect : defaultText) : combinatedProps.text,
      fill: combinatedProps.textColor,
      fontWeight: combinatedProps.bold ? 'bold' : 'normal',
      fontStyle: combinatedProps.italic ? 'italic' : 'normal',
      textAlign: combinatedProps.align,
      fontSize: combinatedProps.fontSize,
      lineHeight: (combinatedProps.fontSize + 10) / combinatedProps.fontSize,
      fontFamily: combinatedProps.fontFamily,
      width: this.isPlugMode ? defaultPlugWidth : this.innerBorderWidth - 1,
      flipX: combinatedProps.flipX,
      flipY: combinatedProps.flipY,
    }
  }

  /**
   * Calculates text position based on object modes
   * @returns Text position
   */
  getTextPosition(): fabric.ITextboxOptions {
    if (this.isPlugMode) {
      return {
        left: -(this.object.width ?? 0) / 2,
        top: -(<fabric.Textbox>this.object).textLines.length * defaultFontSize / 2,
      }
    } else {
      const realBorderWidth = this.realBorderWidth
      let left = -this.getRealGroupWidth() / 2 + realBorderWidth
      let top = -this.getRealGroupHeight() / 2 + realBorderWidth

      if (this.flipX) {
        left = -left - this.getRealGroupWidth() + realBorderWidth * 2
      }
      if (this.flipY) {
        top = -top - (this.object?.height ?? 0)
      }

      return { left, top }
    }
  }

  onScale(): boolean {
    this.flipX = this.group.flipX ?? false
    this.flipY = this.group.flipY ?? false

    super.onScale()
    this.setGroupSize(true)
    this.updateTextBox()

    return true
  }

  /**
   * Updates plug text
   * @returns Is canvas must be rerender
   */
  onSelect(): boolean {
    const parentResult = super.onSelect()
    this.selectedClickCounter = 0
    if (this.isPlugMode) {
      this.updateTextBox()
      this.setGroupSize()
      return true
    }
    return parentResult
  }

  /**
   * Updates plug text
   * @returns Is canvas must be rerender
   */
  onUnselect(): boolean {
    const parentResult = super.onUnselect()
    this.selectedClickCounter = 0
    if (this.isPlugMode) {
      this.updateTextBox()
      this.setGroupSize()
      return true
    }
    return parentResult
  }

  /**
   * Saves old fabric props
   * @returns Is canvas must be rerender
   */
  onMouseDown(): boolean {
    this.oldFabricProps = {
      flipX: this.flipX,
      flipY: this.flipY,
      angle: this.angle,
      top: this.top,
      left: this.left,
      width: this.width,
      height: this.height,
    }
    return false
  }

  /**
   * Enable text editing if need
   * @returns Is canvas must be rerender
   */
  onMouseUp(): boolean {
    // If fabric props was changed - it means click is for modifying object, not for editing
    if (this.isSelected && !this.isEditMode && this.isFabricPropsNotChanged()) {
      // If click is first on object - it means click is for selecting object, not for editing
      this.selectedClickCounter++
      if (this.selectedClickCounter < 2) {
        return false
      }
      this.enableTextMode()
      return true
    }
    return false
  }

  /**
   * Creating text editor
   */
  enableTextMode() {
    if (this.isEditMode) {
      return
    }
    this.setGroupSize()

    // Creating text editor positioned on textbox position
    this.object.visible = false
    this.isPlugMode = false
    this.isEditMode = true
    this.borderObject.setOptions({
      backgroundColor: this.backgroundColor,
    })
    this.textEditor = Object.assign(new fabric.Textbox(this.text), { refObject: this })
    this.group.canvas?.add(this.textEditor)
    this.group.canvas?.setActiveObject(this.textEditor)
    this.group.canvas?.renderAll()

    const props = this.getTextOptions()
    const tlCornerInnerBorder = this.ltCornerInnerBorder
    this.textEditor.set({
      ...props,
      flipX: false,
      flipY: false,
      angle: this.angle,
      left: tlCornerInnerBorder.x,
      top: tlCornerInnerBorder.y,
    })

    this.textEditor.setCoords()
    this.textEditor.enterEditing()
    this.textEditor.setSelectionStart(this.text.length)
    // Adding hooks
    this.textEditor.on('changed', () => {
      this.updateTextByTextEditor()
    })
    this.textEditor.on('editing:exited', () => {
      this.disableTextMode()
    })
  }

  /**
   * Updates object text and calculate ref objects size if need
   */
  updateTextByTextEditor() {
    if (this.textEditor !== undefined) {
      this.text = this.textEditor.get('text') ?? ''
      this.updateTextBox()
      this.setGroupSize()
    }
  }

  /**
   * Removes text editor and show textbox in group
   */
  disableTextMode() {
    if (this.textEditor !== undefined) {
      this.text = this.textEditor.get('text') ?? ''
      this.object.visible = true
      this.isPlugMode = this.text === ''
      this.isEditMode = false
      this.updateTextBox()
      this.setGroupSize()
      this.group.setCoords()
      this.group.canvas?.remove(this.textEditor)
      this.group.canvas?.renderAll()
      this.textEditor = undefined
      this.group.canvas?.fire('object:modified', {
        action: 'edit',
        target: this.group,
      })
    }
  }

  /**
   * Checks is props before and after click was changed
   * @returns Is props changed
   */
  isFabricPropsNotChanged(): boolean {
    return this.oldFabricProps.flipX === this.flipX &&
      this.oldFabricProps.flipY === this.flipY &&
      this.oldFabricProps.angle === this.angle &&
      this.oldFabricProps.top === this.top &&
      this.oldFabricProps.left === this.left &&
      this.oldFabricProps.width === this.width &&
      this.oldFabricProps.height === this.height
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
   * Point of left/top inner border rect related of object angle
   */
  get ltCornerInnerBorder() {
    const bluredMatrix = this.group.calcTransformMatrix()
    const angleRadians = -this.angle * (Math.PI / 180)
    const rotatePoint = new fabric.Point(bluredMatrix[4], bluredMatrix[5])
    const ltControlGroup = new fabric.Point(this.left, this.top)
    const ltControlGroupRotated = fabric.util.rotatePoint(ltControlGroup, rotatePoint, angleRadians)
    const realBorderWidth = this.realBorderWidth
    const ltCornerInnerBorder = new fabric.Point(
      ltControlGroupRotated.x + realBorderWidth,
      ltControlGroupRotated.y + realBorderWidth,
    )
    return fabric.util.rotatePoint(ltCornerInnerBorder, rotatePoint, -angleRadians)
  }

  get realBorderWidth() {
    return this.borderWidth * 10
  }
}

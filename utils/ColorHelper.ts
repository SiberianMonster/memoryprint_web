import { FillType } from '~/static/enums/components/color-input'

export interface Rgba {
  r: number
  g: number
  b: number
  a: number
}

export interface ColorPickerSolidData {
  color: Rgba
  hex: string
  mode: FillType.Solid
}

/**
 * Check is passed string is hex color
 * @param color Colr for checking
 * @returns Is hex
 */
export const isHex = (color: string): boolean => {
  let hex = color
  if (color.indexOf('#') === 0) {
    hex = color.slice(1)
  }
  return /^([0-9A-F]{3}){1,2}$/i.test(hex)
}

/**
 * Normalize short hex code to standart
 * @param hex Color for normalize
 * @returns Standart hex
 */
export const normalizeHex = (hex: string): string => {
  let result = hex.replace('#', '')

  if (result.length === 3) {
    result = result[0] + result[0] + result[1] + result[1] + result[2] + result[2]
  }

  return '#' + result
}

/**
 * Convert color to rgba() format
 * @param color Color to parse
 * @returns Hex color
 */
export const rgbaToHex = (color: string): string => {
  if (isHex(color)) {
    return color
  }
  const rgb = parseColorToRgbaObject(color)
  return rgb ? '#' +
    (rgb.r | 1 << 8).toString(16).slice(1) +
    (rgb.g | 1 << 8).toString(16).slice(1) +
    (rgb.b | 1 << 8).toString(16).slice(1) : color
}

/**
 * Makes Rgba object from string color representation
 * @param color Color to parse
 * @returns Rgba object
 */
export const parseColorToRgbaObject = (color: string): Rgba => {
  // for hex
  if (isHex(color)) {
    let hex = color.replace('#', '')

    if (hex.length === 3) {
      hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2]
    }

    return {
      r: parseInt(hex.substring(0, 2), 16),
      g: parseInt(hex.substring(2, 4), 16),
      b: parseInt(hex.substring(4, 6), 16),
      a: 1,
    }
  }

  // for rgba
  const rgb = color.replace(/\s/g, '')
    .match(/^rgba?\((\d+),(\d+),(\d+),?([^,\s)]+)?/i) ?? [ '', '255', '255', '255', '1' ]
  return {
    r: parseInt(rgb[1]),
    g: parseInt(rgb[2]),
    b: parseInt(rgb[3]),
    a: parseFloat(rgb[4]),
  }
}

/**
 * Conver Rgba object to rgba() format
 * @param rgba Rgba object
 * @returns String representation
 */
export const makeRgbaString = (rgba: Rgba): string => {
  return `rgba(${rgba.r},${rgba.g},${rgba.b},${rgba.a})`
}

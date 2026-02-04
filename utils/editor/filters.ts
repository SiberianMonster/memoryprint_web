import { fabric } from 'fabric'
import { IBaseFilter } from 'fabric/fabric-impl'

export interface ImageFilters extends fabric.IAllFilters {
  Light: {
    new(options?: unknown): IBaseFilter
  }
  Dark: {
    new(options?: unknown): IBaseFilter
  }
}

export const defineAllFilters = () => {
  (<ImageFilters>fabric.Image.filters).Light = fabric.util.createClass(fabric.Image.filters.Brightness, {
    brightness: 0.1,
  })
  ;(<ImageFilters>fabric.Image.filters).Dark = fabric.util.createClass(fabric.Image.filters.Brightness, {
    brightness: -0.1,
  })
}

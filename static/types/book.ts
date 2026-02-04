import {
  BookCoverType,
  BookSize,
  BookSurfaceType,
  BookVariantType,
  PageType,
} from '~/static/enums/book'

export interface BookConfig {
  name: string
  size: BookSize
  cover: BookCoverType
  surface: BookSurfaceType
  variant: BookVariantType
  templateId: number | null
  leatherId: number | null
}

export interface PreliminaryBookConfig {
  size: BookSize
  cover: BookCoverType
  surface: BookSurfaceType
  variant: BookVariantType
  leatherId: number | null
}

export interface Page {
  page_id: number
  type: PageType
  sort: number
  creating_image_link: string | null
  preview_image_link?: string | null
  data: string | null
  used_photo_ids: number[]
}

export interface Spread {
  left: Page
  right?: Page
}

export interface PageTemplate {
  page_id: number
  type: PageType
  sort: number
  creating_image_link: string | null
}

export interface FrontPageTemplate {
  creating_image_link: string
  data: PageType
}

export interface Book {
  project_id: number
  name: string
  size: BookSize
  variant: BookVariantType
  cover: BookCoverType
  surface: BookSurfaceType
  creating_spine_link: string
  preview_spine_link: string
  created_at: number
  updated_at: number
  pages: Page[]
}

export interface BookPreview {
  project_id: number
  name: string
  size: BookSize
  variant: BookVariantType
  preview_image_link: string
  count_pages: number
}

export interface BookTemplate {
  template_id: number
  name: string
  size: BookSize
  preview_image_link: string
  front_page: FrontPageTemplate
}

export interface SelectedBookTemplate {
  name: string
  size: BookSize
  created_at: number
  updated_at: number
  preview_image_link: string
  front_page: FrontPageTemplate
  pages: Page[]
}

export interface LinksSet {
  createProject: string
  loadProject: string
  saveProjectPages: string
  reorderPages: string
  removePages: string
  createPages: string
  publishProject: string
  saveSpine: string
}

export const templateLinksSet: LinksSet = {
  createProject: 'admin/create-template',
  loadProject: 'admin/load-template/',
  saveProjectPages: 'admin/save-template-pages/',
  reorderPages: 'admin/reorder-template-pages/',
  removePages: 'admin/delete-template-pages/',
  createPages: 'admin/add-template-pages/',
  publishProject: 'admin/publish-template/',
  saveSpine: 'admin/update-template-spine/',
}

export const bookLinksSet: LinksSet = {
  createProject: 'create-project',
  loadProject: 'load-project/',
  saveProjectPages: 'save-project-pages/',
  reorderPages: 'reorder-pages/',
  removePages: 'delete-pages/',
  createPages: 'add-pages/',
  publishProject: 'publish-project',
  saveSpine: 'update-project-spine/',
}

export interface ItemPrice {
  base_price: number
  extra_page: number
}

export type SurfacePrices = {
  [surface in BookSurfaceType]: ItemPrice
}

export type CoverPrices = {
  [cover in BookCoverType]: SurfacePrices
}

export type VariantPrices = {
  [variant in BookVariantType]: CoverPrices
}

export type Prices = {
  [size in BookSize]: VariantPrices
}

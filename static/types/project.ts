import { BookCoverType, PageType } from "~/static/enums/book"
import { ProjectStatus } from "~/static/enums/project"

export interface Project {
  project_id: number
  name: string
  size: string
  cover: BookCoverType
  status: ProjectStatus
  pages: Page[]
}
export interface Page {
  page_id: number
  type: PageType
  sort: number
  creating_image_link: string | null
  data: JSON | null
  used_photo_ids: number[]
}

import { BookSize, BookVariantType, BookCoverType, BookSurfaceType, BookTemplateCategory } from '~/static/enums/book'
import { DeliveryType } from '~/static/enums/delivery'

export interface CartProject {
  project_id: number 
  name: string 
  size: BookSize 
  variant: BookVariantType
  cover: BookCoverType
  surface: BookSurfaceType
  category: BookTemplateCategory | null
  front_page: {
    creating_image_link: string
  }
  count_pages: number
  base_price: number
  updated_pages_price: number
  updated_cover_price: number
  cover_bool: boolean
  leather_id: number | null
}

interface ContactData {
  first_name: string
  last_name: string
  email: string
  phone: string
}

interface EmptyDelivery {
  method: null
  address: null
  postal_code: null
  code: null
}

interface DoorDelivery {
  method: DeliveryType.Door
  address: string
  postal_code: string
  code: null
}

interface PostamatDelivery {
  method: DeliveryType.Postamat
  address: string
  postal_code: string
  code: string
}

interface PvzDelivery {
  method: DeliveryType.Pvz
  address: string
  postal_code: string
  code: string
}

export type DeliveryData = EmptyDelivery | DoorDelivery | PostamatDelivery | PvzDelivery

interface WidjetDoorDelivery {
  bounds: number[]
  upper: number[]
  city: string
  components: {
    kind: string
    name: string
  }[]
  country_code: string
  formatted: string
  kind: string
  name: string
  position: number[]
  postal_code: string
  precision: string
}

interface WidjetPostamatDelivery {
  type: DeliveryType.Postamat
  address: string
  allowed_cod: true
  city: string
  city_code: number
  code: string
  country_code: string
  dimensions: {
    width: number
    height: number
    depth: number
  }[]
  have_cash: false
  have_cashless: true
  is_dressing_room: false
  location: number[]
  name: string
  postal_code: string
  region: string
  weight_max: number
  weight_min: number
  work_time: string
}

interface WidjetPvzDelivery {
  type: DeliveryType.Pvz
  address: string
  allowed_cod: boolean
  city: string
  city_code: number
  code: string
  country_code: string
  dimensions: null
  have_cash: true
  have_cashless: true
  is_dressing_room: true
  location: number[]
  name: string
  postal_code: string
  region: string
  weight_max: number
  weight_min: number
  work_time: string
}

export type WidjetDeliveryData = WidjetDoorDelivery | WidjetPostamatDelivery | WidjetPvzDelivery

export interface FormData {
  projects: number[]
  giftcertificate: string | null
  promocode: string | null
  package_box: boolean
  contact_data: ContactData
  delivery_data: DeliveryData
}

export interface FormErrors {
  projects: string
  firstName: string
  lastName: string
  email: string
  phone: string
}

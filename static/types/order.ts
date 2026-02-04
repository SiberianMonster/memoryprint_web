import { BookCoverType, BookSize, BookSurfaceType, BookTemplateCategory, BookVariantType } from "../enums/book"
import { OrderStatus } from "../enums/order"

export interface Order {
  order_id: number
  status: OrderStatus
  created_at: number | null
  base_price: number
  final_price: number
  tracking_number: string | null
  delivery_price: number
  promocode_discount_percent: number
  promocode_category: BookTemplateCategory
  promocode_discount: number
  certificate_deposit: number
  projects: OrderProject[]
}
export interface OrderItem {
  user_id: number
  status: OrderStatus
  promocode: string | null
  promocode_discount_percent: number | null
  giftcertificate_deposit: number | null
  transaction_id: number
  contact_data: OrderItemContact
  delivery_data: OrderItemDelivery
  projects: OrderItemProject[]
}

export interface OrderItemDelivery {
  method: string
  address: string
}
export interface OrderItemProject {
  project_id: number
  name: string
}
export interface OrderItemContact {
  first_name: string
  last_name: string
  email: string
  phone: string
}
export interface OrderProject {
  project_id: number
  name: string
  size: BookSize
  variant: BookVariantType
  cover: BookCoverType
  surface: BookSurfaceType
  front_page: {
    creating_image_link: string | null
  }
  count_pages: number
  base_price: number
}

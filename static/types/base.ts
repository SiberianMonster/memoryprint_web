import { ValidationErrorType } from "~/static/enums/error"

export type Response<R> = R

export type ErrorResponse<E = object> = {
  error_code: number
  error_msg: string
  errors?: E
}

export type CustomValidationErrorField = {
  Field: string
  Msg: ValidationErrorType
}

export type CustomErrorResponse = {
  error_code: number
  error_message: string
  data?: CustomValidationErrorField[]
}

export type ResponseResult<R = unknown, E = object> = {
  response: Response<R>
  error: undefined
} | {
  response: undefined
  error: ErrorResponse<E>
}

export type Key = string | number

export interface Option<U extends Key = Key> {
  value: U
  text: string
}

export type Options<U extends Key = Key> = Option<U>[]

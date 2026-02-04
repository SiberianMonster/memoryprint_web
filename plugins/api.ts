import { NuxtError } from 'nuxt/app'
import { ErrorCode } from '~/static/enums/error'
import { CustomErrorResponse, ErrorResponse, ResponseResult } from '~/static/types/base'
import { stringifyGetParams, isEmptyObject } from '~/utils/Helpers'

export enum HttpMethod {
  GET = 'GET',
  POST = 'POST',
}

const errorsHandling = function (ctx: { response: (Response & { _data?: { error: ErrorResponse } }) | null }) {
  if (ctx.response?.status === ErrorCode.PageNotFound) {
    throw createError({ statusCode: ErrorCode.PageNotFound, statusMessage: 'Page not found' })
  }
  if (ctx.response?.status === ErrorCode.ServerError) {
    throw createError({ statusCode: ErrorCode.ServerError, statusMessage: 'Server error' })
  }
  if (ctx.response?.status === ErrorCode.Unauthorized) {
    throw createError({ statusCode: ErrorCode.ServerError, statusMessage: 'Unauthorized' })
  }
  throw createError({
    statusCode: ctx.response?.status,
    statusMessage: ctx.response?._data?.error.error_msg,
    data: ctx.response?._data?.error.errors,
  })
}

const createUrl = (path: string, queryParams: { [key: string ]: unknown }): string => {
  const config = useRuntimeConfig()
  const url: URL = new URL(config.public.baseApiUrl + '/' + path)
  if (!isEmptyObject(queryParams)) {
    url.search = stringifyGetParams(queryParams)
  }
  return url.toString()
}

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  return {
    name: 'api',
    enforce: 'pre',
    provide: {
      useApi: async <R = unknown, E = object> (
        path: string,
        queryParams: { [key: string ]: unknown } = {},
        method: HttpMethod = HttpMethod.GET,
        body: object | null = null,
      ): Promise<ResponseResult<R, E>> => {
        const url: string = createUrl(path, queryParams)

        const headers: HeadersInit = {
          Origin: config.public.appUrl,
          Referer: config.public.appUrl,
          Authorization: `Bearer ${ useCookie('token').value }`,
        }

        let fetchBody: BodyInit | undefined = undefined
        if (body !== null) {
          if (body.constructor === FormData) {
            fetchBody = body
          } else {
            fetchBody = JSON.stringify(body)
            headers['Content-Type'] = 'application/json'
          }
        }

        let response: { response?: R, error?: CustomErrorResponse }
        try {
          response = await $fetch<{ response?: R, error?: CustomErrorResponse }>(url, {
            baseURL: config.public.baseApiUrl,
            credentials: 'include',
            method,
            headers,
            body: fetchBody,
            onResponseError: (ctx) => {
              return errorsHandling(ctx)
            },
          })
        } catch (e: unknown) {
          if (isNuxtError(<object>e)) {
            const nuxtError = <NuxtError>e
            if (nuxtError.statusCode !== ErrorCode.PageNotFound && nuxtError.statusCode !== ErrorCode.ServerError) {
              return {
                response: undefined,
                error: {
                  error_code: nuxtError.statusCode,
                  error_msg: nuxtError.statusMessage ?? nuxtError.message,
                  errors: <E | undefined>nuxtError.data,
                },
              }
            }
          }
          throw e
        }

        if (response === undefined) {
          return {
            response: undefined,
            error: {
              error_code: ErrorCode.ServerError,
              error_msg: 'Server response content does not match the expected format.',
              errors: undefined,
            },
          }
        }

        // Если во время запроса не возникла стандартная HTTP ошибка,
        // ответ сервера должен содержать или единственное поле response в случае успешного запроса,
        // или единственное поле error в случае кастомной ошибки сервера.
        if (response.error !== undefined) {
          return {
            response: undefined,
            error: {
              error_code: response.error.error_code,
              error_msg: response.error.error_message,
              errors: <E | undefined>response.error.data,
            },
          }
        } else if (response.response !== undefined) {
          return {
            response: response.response,
            error: undefined,
          }
        } else {
          return {
            response: undefined,
            error: {
              error_code: ErrorCode.ServerError,
              error_msg: 'Server response content does not match the expected format.',
              errors: undefined,
            },
          }
        }
      },
    },
  }
})

import { MaybeComputedRef } from '@vueuse/shared'
import { UseFetchOptions, UseFetchReturn } from '@vueuse/core'
import { ResponseResult } from '~/static/types/base'
import { HttpMethod } from '~/plugins/api'

declare function useFetch<T>(url: MaybeComputedRef<string>):
  UseFetchReturn<T> & PromiseLike<UseFetchReturn<T>>
declare function useFetch<T>(url: MaybeComputedRef<string>, useFetchOptions: UseFetchOptions):
  UseFetchReturn<T> & PromiseLike<UseFetchReturn<T>>
declare function useFetch<T>(url: MaybeComputedRef<string>, options: RequestInit, useFetchOptions?: UseFetchOptions):
  UseFetchReturn<T> & PromiseLike<UseFetchReturn<T>>

export {}

declare module '#app' {
  interface NuxtApp {
    $useApi <R = undefined, E = undefined> (
      path: string,
      queryParams: object = {},
      method: HttpMethod = HttpMethod.GET,
      body: object | null = null,
    ): Promise<ResponseResult<R, E>>
  }
}

declare module 'vue' {
  interface ComponentCustomProperties {
    $useApi <R = undefined, E = undefined> (
      path: string,
      queryParams: object = {},
      method: HttpMethod = HttpMethod.GET,
      body: object | null = null,
    ): Promise<ResponseResult<R, E>>
  }
}

declare module '@vue/runtime-core' {
  interface ComponentCustomProperties {
    $useApi <R = undefined, E = undefined> (
      path: string,
      queryParams: object = {},
      method: HttpMethod = HttpMethod.GET,
      body: object | null = null,
    ): Promise<ResponseResult<R, E>>
  }
}

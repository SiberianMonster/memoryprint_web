import { defineStore } from 'pinia'
import { useApi, HttpMethod } from '~/utils/FetchApi'
import Validator from "~/utils/Validator"
import { ErrorCode } from "~/static/enums/error"
import ValidationErrorsResponseParser from "~/utils/ValidationErrorsResponseParser"
import { isNuxtError } from "#app/composables/error"
import { NuxtError } from "nuxt/app"

interface FieldErrors {
  email: string
}

interface Errors {
  fieldErrors: FieldErrors
  server: boolean
}
interface PasswordRestoreStore {
  email: string
  errors: Errors
}

export const usePasswordRestore = defineStore('password-restore', {
  state: (): PasswordRestoreStore => {
    return {
      email: '',
      errors: {
        server: false,
        fieldErrors: {
          email: '',
        },
      },
    }
  },
  actions: {
    async restore() {
      const emailValidator = new Validator(this.email)
        .isEmail('Укажите действующий e-mail адрес')
      this.errors.fieldErrors.email = emailValidator.allErrorsToString()

      if (!emailValidator.hasError()) {
        try {
          const { response, error } = await useApi<object, { email: string[] }>(
            'auth/restore',
            {},
            HttpMethod.POST,
            {
              email: this.email,
            })
          if (error) {
            // eslint-disable-next-line no-console
            console.log(error.error_code, error.error_msg)
            if (error.error_code === ErrorCode.PageNotFound) {
              this.errors.fieldErrors.email = 'Проверьте, пожалуйста, электронный адрес'
            } else if (error.error_code === ErrorCode.ValidationFailed && error.errors !== undefined) {
              const emailErrorsParser = new ValidationErrorsResponseParser(error.errors.email)
                .required('Укажите действующий e-mail адрес')
                .isEmail('Укажите действующий e-mail адрес')
              this.errors.fieldErrors.email = emailErrorsParser.allErrorsToString()
            } else {
              this.errors.server = true
            }
            return Promise.reject(error.errors)
          } else if (response) {
            return Promise.resolve()
          }
        } catch (e: unknown) {
          if (isNuxtError(<object>e)) {
            const nuxtError = <NuxtError>e
            if (nuxtError.statusCode === ErrorCode.ServerError) {
              this.errors.server = true
            }
          } else {
            throw e
          }
        }
      }
      return Promise.reject()
    },
  },
})

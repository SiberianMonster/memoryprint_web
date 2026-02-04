import { useAuth } from '~/store/account/auth'
import { defineStore } from 'pinia'
import { useApi, HttpMethod } from '~/utils/FetchApi'
import { NuxtError } from 'nuxt/app'
import Validator from "~/utils/Validator"
import { ErrorCode } from "~/static/enums/error"
import ValidationErrorsResponseParser from "~/utils/ValidationErrorsResponseParser"
import { isNuxtError } from "#app/composables/error"

interface FieldErrors {
  email: string
  password: string
}

interface Errors {
  fieldErrors: FieldErrors
  server: boolean
}

interface SigninState {
  email: string
  password: string
  errors: Errors
}

export const useSignin = defineStore('signin', {
  state: (): SigninState => {
    return {
      email: '',
      password: '',
      errors: {
        server: false,
        fieldErrors: {
          email: '',
          password: '',
        },
      },
    }
  },
  actions: {
    async signin(): Promise<void> {
      this.errors.server = false

      const emailValidator = new Validator(this.email)
        .isEmail('Укажите действующий e-mail адрес')
      this.errors.fieldErrors.email = emailValidator.allErrorsToString()

      const passwordValidator = new Validator(this.password)
        .min(6, 'Пароль должен содержать не менее 6 символов')
      this.errors.fieldErrors.password = passwordValidator.allErrorsToString()

      if (!emailValidator.hasError() && !passwordValidator.hasError()) {
        interface SigninResponse {
          token: string
        }

        interface SigninErrors {
          email: string[]
          password: string[]
        }

        try {
          const { response, error } = await useApi<SigninResponse, SigninErrors>(
            'auth/login',
            {},
            HttpMethod.POST,
            {
              email: this.email,
              password: this.password,
            })
          if (error) {
            // eslint-disable-next-line no-console
            console.log(error.error_code, error.error_msg)
            if (error.error_code === ErrorCode.Unauthorized) {
              this.errors.fieldErrors.password = 'Неверный пароль'
            } else if (error.error_code === ErrorCode.PageNotFound) {
              this.errors.fieldErrors.email = 'Проверьте, пожалуйста, электронный адрес'
            } else if (error.error_code === ErrorCode.ValidationFailed && error.errors !== undefined) {
              const emailErrorsParser = new ValidationErrorsResponseParser(error.errors.email)
                .required('Укажите действующий e-mail адрес')
                .isEmail('Укажите действующий e-mail адрес')
              this.errors.fieldErrors.email = emailErrorsParser.allErrorsToString()

              const passwordErrorsParser = new ValidationErrorsResponseParser(error.errors.password)
                .required('Пароль должен содержать не менее 6 символов')
                .lengths('Пароль должен содержать не менее 6 символов')
              this.errors.fieldErrors.password = passwordErrorsParser.allErrorsToString()
            } else {
              this.errors.server = true
            }
            return Promise.reject()
          } else if (response) {
            const authStore = useAuth()
            await authStore.login(response.token)
            return Promise.resolve()
          }
        } catch (e: unknown) {
          if (isNuxtError(<object>e)) {
            const nuxtError = <NuxtError>e
            if (nuxtError.statusCode === ErrorCode.ServerError) {
              this.errors.server = true
              return Promise.reject()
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

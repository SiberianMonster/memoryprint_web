import { useAuth } from '~/store/account/auth'
import { defineStore } from 'pinia'
import { useApi, HttpMethod } from '~/utils/FetchApi'
import Validator from "~/utils/Validator"
import ValidationErrorsResponseParser from "~/utils/ValidationErrorsResponseParser"
import { ErrorCode } from "~/static/enums/error"
import { isNuxtError } from "#app/composables/error"
import { NuxtError } from "nuxt/app"

interface FieldErrors {
  name: string
  email: string
  password: string
  password_repeat: string
}

interface Errors {
  fieldErrors: FieldErrors
  server: boolean
}

interface SignupStore {
  name: string
  email: string
  password: string
  password_repeat: string
  errors: Errors
}

export const useSignup = defineStore('signup', {
  state: (): SignupStore => {
    return {
      name: '',
      email: '',
      password: '',
      password_repeat: '',
      errors: {
        server: false,
        fieldErrors: {
          name: '',
          email: '',
          password: '',
          password_repeat: '',
        },
      },
    }
  },
  actions: {
    async signup(): Promise<void> {
      this.errors.server = false

      const nameValidator = new Validator(this.name)
        .required('Подскажите, как к вам обращаться')
      this.errors.fieldErrors.name = nameValidator.allErrorsToString()

      const emailValidator = new Validator(this.email)
        .isEmail('Укажите действующий e-mail адрес')
      this.errors.fieldErrors.email = emailValidator.allErrorsToString()

      const passwordValidator = new Validator(this.password)
        .min(6, 'Пароль должен содержать не менее 6 символов')
      this.errors.fieldErrors.password = passwordValidator.allErrorsToString()

      const passwordRepeatValidator = new Validator(this.password_repeat)
        .identical(this.password, 'Повторный пароль не совпадает')
      this.errors.fieldErrors.password_repeat = passwordRepeatValidator.allErrorsToString()

      if (
        !nameValidator.hasError() &&
        !emailValidator.hasError() &&
        !passwordValidator.hasError() &&
        !passwordRepeatValidator.hasError()
      ) {
        interface SignupResponse {
          token: string
        }

        interface SignupErrors {
          name: string[]
          email: string[]
          password: string[]
        }

        try {
          const { response, error } = await useApi<SignupResponse, SignupErrors>(
            'auth/signup',
            {},
            HttpMethod.POST,
            {
              name: this.name,
              email: this.email,
              password: this.password,
            })
          if (error) {
            // eslint-disable-next-line no-console
            console.log(error.error_code, error.error_msg)
            if (error.error_code === ErrorCode.Conflict) {
              this.errors.fieldErrors.email = 'Аккаунт уже существует'
            } else if (error.error_code === ErrorCode.ValidationFailed && error.errors !== undefined) {
              const nameErrorsParser = new ValidationErrorsResponseParser(error.errors.name)
                .required('Подскажите, как к вам обращаться')
                .lengths('Слишком короткое имя')
              this.errors.fieldErrors.name = nameErrorsParser.allErrorsToString()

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

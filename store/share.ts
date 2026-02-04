import { defineStore } from 'pinia'
import { useApi } from "~/utils/FetchApi"
import { ErrorCode } from '~/static/enums/error'

interface ShareState {
  name: string
  email: string
  errors: {
    name: string
    email: string
  }
}
interface ShareErrorResponse {
  name: string[]
  email: string[]
}
enum ShareError {
  CannotSendEmail = 424,
}
export const useShareStore = defineStore('share', {
  state: (): ShareState => {
    return {
      name: '',
      email: '',
      errors: {
        name: '',
        email: '',
      },
    }
  },
  actions: {
    async share(id: number): Promise<boolean> {
      const emailValidator = new Validator(this.email)
        .isEmail('Укажите действующий e-mail адрес')
      this.errors.email = emailValidator.allErrorsToString()
      const nameValidator = new Validator(this.name)
        .required('Заполните поле')
      this.errors.name = nameValidator.allErrorsToString()
      if (!emailValidator.hasError() && !nameValidator.hasError()) {
        const { response, error } = await useApi<true, ShareErrorResponse>(
          'share-pdf-link/' + id,
          {},
          HttpMethod.POST,
          {
            name: this.name,
            email: this.email,
          },
        )
        if (error) {
          // eslint-disable-next-line no-console
          console.log(error.error_code, error.error_msg)
          if (error.error_code === ShareError.CannotSendEmail && error.errors !== undefined) {
            this.errors.email = 'Невозможно отправить ссылку на указанный адрес'
          } else if (error.error_code === ErrorCode.ValidationFailed && error.errors !== undefined) {
            const emailErrorsParser = new ValidationErrorsResponseParser(error.errors.email)
              .required('Укажите действующий e-mail адрес')
              .isEmail('Укажите действующий e-mail адрес')
            this.errors.email = emailErrorsParser.allErrorsToString()
            const nameErrorsParser = new ValidationErrorsResponseParser(error.errors.name)
              .required('Заполните поле')
            this.errors.name = nameErrorsParser.allErrorsToString()
          }
          return Promise.reject(null)
        } else if (response) {
          this.name = ''
          this.email = ''
          return Promise.resolve(true)
        }
      }
      return Promise.reject(null)
    },
  },
})

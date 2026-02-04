import { defineStore } from 'pinia'
import { useApi, HttpMethod } from '~/utils/FetchApi'
import Validator from "~/utils/Validator"

interface Error {
  name: string
}

interface ChangeNameState {
  name: string
  errors: Error
}

export const useChangeNameStore = defineStore('changeName', {
  state: (): ChangeNameState => {
    return {
      name: '',
      errors: {
        name: '',
      },
    }
  },
  actions: {
    async update(): Promise<void> {
      const nameValidator = new Validator(this.name)
        .required('Укажите имя пользователя')
      this.errors.name = nameValidator.allErrorsToString()

      if (!nameValidator.hasError()) {
        const { response, error } = await useApi<boolean>(
          'update-username',
          {},
          HttpMethod.POST,
          {
            name: this.name,
          })
        if (error) {
          // eslint-disable-next-line no-console
          console.log(error.error_code, error.error_msg)
          return Promise.reject()
        } else if (response) {
          return Promise.resolve()
        }
      }
      return Promise.reject()
    },
  },
})

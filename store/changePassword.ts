import { defineStore } from 'pinia'
import { useApi, HttpMethod } from '~/utils/FetchApi'
import Validator from "~/utils/Validator"
import { ErrorCode } from "~/static/enums/error"

interface Errors {
  password: string
  newPassword: string
  confirmPassword: string
}

interface ChangePasswordState {
  password: string
  newPassword: string
  confirmPassword: string
  errors: Errors
}

enum ChangePasswordError {
  PasswordNotConfirm = 421,
}
export const useChangePasswordStore = defineStore('changePassword', {
  state: (): ChangePasswordState => {
    return {
      password: '',
      newPassword: '',
      confirmPassword: '',
      errors: {
        password: '',
        newPassword: '',
        confirmPassword: '',
      },
    }
  },
  actions: {
    async update(): Promise<void> {
      const passwordValidator = new Validator(this.password)
        .required('Укажите текущий пароль')
      this.errors.password = passwordValidator.allErrorsToString()

      const newPasswordValidator = new Validator(this.newPassword)
        .min(6, 'Пароль должен содержать не менее 6 символов')
      this.errors.newPassword = newPasswordValidator.allErrorsToString()
      const confirmPasswordValidator = new Validator(this.confirmPassword)
        .identical(this.newPassword, 'Повторный пароль не совпадает')
      this.errors.confirmPassword = confirmPasswordValidator.allErrorsToString()
      if (!passwordValidator.hasError() && !newPasswordValidator.hasError() && !confirmPasswordValidator.hasError()) {
        const { response, error } = await useApi<boolean>(
          'update-password',
          {},
          HttpMethod.POST,
          {
            password: this.password,
            new_password: this.newPassword,
          })
        if (error) {
          // eslint-disable-next-line no-console
          console.log(error.error_code, error.error_msg)
          if (error.error_code === ErrorCode.Unauthorized) {
            this.errors.password = 'Неверный пароль'
          } else if (error.error_code === ChangePasswordError.PasswordNotConfirm) {
            this.errors.newPassword = 'Новый пароль совпадает со старым'
          }
          return Promise.reject()
        } else if (response) {
          this.password = ''
          this.confirmPassword = ''
          this.newPassword = ''
          return Promise.resolve()
        }
      }
      return Promise.reject()
    },
  },
})

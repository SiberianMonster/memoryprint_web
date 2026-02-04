import { defineStore } from 'pinia'
import { CartProject, FormData, FormErrors } from '~/static/types/cart'
import { DeliveryType } from '~/static/enums/delivery'
import { useApi } from '~/utils/FetchApi'
import Validator from '~/utils/Validator'
import { BookCoverType, BookSurfaceType, BookTemplateCategory } from '~/static/enums/book'

interface CartState {
  projects: CartProject[]
  userData: FormData
  userErrors: FormErrors
  certificateDeposit: number | null
  certificateDepositError: string
  promocodeDiscount: number | null
  promocodeCategory: BookTemplateCategory | null
  promocodeError: string
  delivery: {
    deliveryCost: number
    expectedDeliveryFrom: string
    expectedDeliveryTo: string
  } | {
    deliveryCost: null
    expectedDeliveryFrom: null
    expectedDeliveryTo: null
  }
  deliveryError: string
}

enum ApplyCertificateError {
  AlreadyUsed = 301,
  Invalid = 414,
}

enum ApplyPromocodeError {
  AlreadyUsed = 301,
  Invalid = 414,
  Expired = 410,
}

enum CalculateDeliveryError {
  InvalidProjectsCount = 413,
  Failed = 416,
}

enum OrderError {
  FailedCreatingPaymentLink = 406,
  CertificateAlreadyUsed = 301,
  CertificateInvalid = 414,
}

export const useCartStore = defineStore('cart', {
  state: (): CartState => {
    return {
      projects: [],
      userData: {
        projects: [],
        giftcertificate: null,
        promocode: null,
        package_box: true,
        contact_data: {
          first_name: '',
          last_name: '',
          email: '',
          phone: '',
        },
        delivery_data: {
          method: null,
          address: null,
          postal_code: null,
          code: null,
        },
      },
      userErrors: {
        projects: '',
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
      },
      certificateDeposit: null,
      certificateDepositError: '',
      promocodeDiscount: null,
      promocodeCategory: null,
      promocodeError: '',
      delivery: {
        deliveryCost: null,
        expectedDeliveryFrom: null,
        expectedDeliveryTo: null,
      },
      deliveryError: '',
    }
  },
  actions: {
    async loadCart() {
      interface LoadCartResponse {
        projects: CartProject[]
      }

      const { response, error } = await useApi<LoadCartResponse>('load-cart')
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        this.projects = response.projects
      }
    },
    async applyCertficate(certificate: string) {
      if (certificate.length === 0) {
        return
      }

      interface ApplyCertificateResponse {
        deposit: number
      }

      const { response, error } = await useApi<ApplyCertificateResponse>('check-certificate/' + certificate)
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
        this.userData.giftcertificate = null
        this.certificateDeposit = null
        if (error.error_code === ApplyCertificateError.AlreadyUsed) {
          this.certificateDepositError = 'Сертификат уже использован'
        } else if (error.error_code === ApplyCertificateError.Invalid) {
          this.certificateDepositError = 'Сертификат не найден'
        } else {
          this.certificateDepositError = 'Неизвестная ошибка, обратитесь в службу поддержки'
        }
      } else if (response) {
        this.userData.giftcertificate = certificate
        this.certificateDeposit = response.deposit
        this.certificateDepositError = ''
      }
    },
    async applyPromocode(promocode: string) {
      if (promocode.length === 0) {
        return
      }

      interface ApplyPromocodeResponse {
        promocode: {
          discount: number   
          category: BookTemplateCategory | null
          expires_at: number	
        }
      }

      const { response, error } = await useApi<ApplyPromocodeResponse>('check-promocode/' + promocode)
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
        this.userData.promocode = null
        this.promocodeDiscount = null
        this.promocodeCategory = null
        if (error.error_code === ApplyPromocodeError.AlreadyUsed) {
          this.promocodeError = 'Промокод уже использован'
        } else if (error.error_code === ApplyPromocodeError.Invalid) {
          this.promocodeError = 'Промокод не найден'
        } else if (error.error_code === ApplyPromocodeError.Expired) {
          this.promocodeError = 'Срок действия промокода истек'
        } else {
          this.promocodeError = 'Неизвестная ошибка, обратитесь в службу поддержки'
        }
      } else if (response) {
        this.userData.promocode = promocode
        this.promocodeDiscount = response.promocode.discount
        this.promocodeCategory = response.promocode.category
        this.promocodeError = ''
      }
    },
    async calculateDelivery(): Promise<{ projectsCountError?: boolean }> {
      if (this.userData.projects.length === 0) {
        return Promise.resolve({ projectsCountError: true })
      }

      if (this.userData.delivery_data.method === null) {
        return Promise.reject()
      }

      interface CalculateDeliveryResponse {
        amount: number
        expected_delivery_from: string
        expected_delivery_to: string
      }

      const { response, error } = await useApi<CalculateDeliveryResponse>(
        'calculate-delivery',
        {},
        HttpMethod.POST,
        {
          ...this.userData.delivery_data,
          count_projects: this.userData.projects.length,
        },
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
        this.userData.giftcertificate = null
        this.certificateDeposit = null
        if (error.error_code === CalculateDeliveryError.Failed) {
          this.deliveryError = 'Не удалось рассчитать доставку, попробуйте другой адрес или точку выдачи'
        } else if (error.error_code === CalculateDeliveryError.InvalidProjectsCount) {
          this.deliveryError = 'Не удалось рассчитать доставку, перезагрузите страницу и попробуйте снова'
        } else {
          this.deliveryError = 'Неизвестная ошибка, обратитесь в службу поддержки'
        }
      } else if (response) {
        this.delivery = {
          deliveryCost: response.amount,
          expectedDeliveryFrom: response.expected_delivery_from,
          expectedDeliveryTo: response.expected_delivery_to,
        }
        this.deliveryError = ''
        return Promise.resolve({})
      }
      return Promise.reject()
    },
    async order(): Promise<{
      deliveryError?: boolean
      projectsCountError?: boolean
      unknownError?: boolean
      paymentLink?: string
    }> {
      if (this.userData.projects.length === 0) {
        return Promise.resolve({ projectsCountError: true })
      }

      if (this.userData.delivery_data.method === null) {
        this.deliveryError = 'Пожалуйста, укажите адрес доставки'
        return Promise.resolve({
          deliveryError: true,
        })
      } else if (this.delivery.deliveryCost === null) {
        this.deliveryError = (this.userData.delivery_data.method === DeliveryType.Door) ?
          'Пожалуйста, укажите адрес доставки' :
          'Пожалуйста, выберите удобный пункт выдачи заказа'
        return Promise.resolve({
          deliveryError: true,
        })
      }

      const firstNameValidator = new Validator(this.userData.contact_data.first_name)
        .required('Подскажите, как к вам обращаться')
      this.userErrors.firstName = firstNameValidator.allErrorsToString()

      const lastNameValidator = new Validator(this.userData.contact_data.last_name)
        .required('Подскажите, как к вам обращаться')
      this.userErrors.lastName = lastNameValidator.allErrorsToString()

      const emailValidator = new Validator(this.userData.contact_data.email)
        .required('Укажите действующий e-mail адрес')
        .isEmail('Укажите действующий e-mail адрес')
      this.userErrors.email = emailValidator.allErrorsToString()

      const phoneValidator = new Validator(this.userData.contact_data.phone)
        .required('Укажите действующий номер телефона')
        .isPhone('Укажите действующий номер телефона')
      this.userErrors.phone = phoneValidator.allErrorsToString()

      if (
        firstNameValidator.hasError() ||
        lastNameValidator.hasError() ||
        emailValidator.hasError() ||
        phoneValidator.hasError()
      ) {
        return Promise.reject()
      }

      interface OrderResponse {
        payment_link: string
      }

      const { response, error } = await useApi<OrderResponse>(
        'order-payment',
        {},
        HttpMethod.POST,
        this.userData,
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
        this.userData.giftcertificate = null
        this.certificateDeposit = null
        if (error.error_code === OrderError.FailedCreatingPaymentLink) {
          return Promise.resolve({
            unknownError: true,
          })
        } else if (error.error_code === OrderError.CertificateAlreadyUsed) {
          this.certificateDepositError = 'Сертификат уже использован'
        } else if (error.error_code === OrderError.CertificateInvalid) {
          this.certificateDepositError = 'Сертификат не найден'
        } else {
          return Promise.resolve({
            unknownError: true,
          })
        }
      } else if (response) {
        return Promise.resolve({
          paymentLink: response.payment_link,
        })
      }
      return Promise.reject()
    },
    async changeCover(projectId: number, coverType: BookCoverType, leatherId?: number) {
      if (coverType === BookCoverType.Leatherette && leatherId === undefined) {
        return Promise.reject()
      }
      const projectIndex = this.projects.findIndex((project) => {
        return project.project_id === projectId
      })
      if (projectIndex < 0) {
        return Promise.reject()
      }

      const { response, error } = await useApi<number>(
        'change-project-cover/' + projectId,
        {},
        HttpMethod.POST,
        {
          cover: coverType,
          leather_id: leatherId,
        },
      )
      if (error) {
        // Все ошибки этого метода - системные, поэтому всегда одно и то же предупреждение
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        await this.loadCart()
        return Promise.resolve()
      }

      return Promise.reject()
    },
    async changeSurface(projectId: number, surface: BookSurfaceType) {
      const projectIndex = this.projects.findIndex((project) => {
        return project.project_id === projectId
      })
      if (projectIndex < 0) {
        return Promise.reject()
      }

      const { response, error } = await useApi<number>(
        'change-project-surface/' + projectId,
        {},
        HttpMethod.POST,
        { surface },
      )
      if (error) {
        // Все ошибки этого метода - системные, поэтому всегда одно и то же предупреждение
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        await this.loadCart()
        return Promise.resolve()
      }

      return Promise.reject()
    },
    async removeProject(projectId: number) {
      const projectIndex = this.projects.findIndex((project) => {
        return project.project_id === projectId
      })
      if (projectIndex < 0) {
        return Promise.reject()
      }

      const { response, error } = await useApi<number>(
        'unpublish-project/' + projectId,
        {},
        HttpMethod.POST,
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        await this.loadCart()
        return Promise.resolve()
      }

      return Promise.reject()
    },
  },
  getters: {
    cost(state): number {
      let cost = 0
      state.projects.forEach((project) => {
        if (state.userData.projects.includes(project.project_id)) {
          cost += project.base_price
        }
      })
      if (state.delivery.deliveryCost !== null) {
        cost += state.delivery.deliveryCost
      }
      return cost
    },
    finalCost(): number {
      return this.cost - this.promocodeSale - this.certificateSale
    },
    certificateSale(state): number {
      if (state.certificateDeposit !== null) {
        return Math.min(this.cost - this.promocodeSale, state.certificateDeposit)
      }
      return 0
    },
    promocodeSale(state): number {
      if (state.promocodeDiscount !== null) {
        let sale = 0
        state.projects.forEach((project) => {
          if (state.userData.projects.includes(project.project_id)) {
            if (state.promocodeCategory === null || state.promocodeCategory === project.category) {
              sale += project.base_price * <number>state.promocodeDiscount
            }
          }
        })
        return sale
      }
      return 0
    },
  },
})

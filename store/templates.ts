import { defineStore } from 'pinia'
import { BookTemplate, Page, SelectedBookTemplate } from "~/static/types/book"
import { BookSize, BookTemplateCategory, BookVariantType, PageType } from "~/static/enums/book"
import { useApi } from "~/utils/FetchApi"
import Validator from "~/utils/Validator"
import { ErrorCode } from "~/static/enums/error"
import ValidationErrorsResponseParser from "~/utils/ValidationErrorsResponseParser"

interface TemplatesState {
  currentTemplateId: number | undefined
  templates: BookTemplate[]
  template: SelectedBookTemplate | null
  countTemplatesByCategory: number
  errors: string[]
  limit: number
}

export const useTemplateStore = defineStore('templates', {
  state: (): TemplatesState => {
    return {
      currentTemplateId: undefined,
      templates: [],
      template: null,
      countTemplatesByCategory: 0,
      errors: [],
      limit: 8,
    }
  },
  actions: {
    async createTemplate(size: BookSize, name: string, category: BookTemplateCategory | undefined) {
      this.errors = []

      const nameValidator = new Validator(name)
        .required('Нет названия оформления')
      if (nameValidator.hasError()) {
        this.errors.push(nameValidator.allErrorsToString())
      }
      const categoryValidator = new Validator(category)
        .required('Не выбрана категория оформления')
      if (categoryValidator.hasError()) {
        this.errors.push(categoryValidator.allErrorsToString())
      }

      if (!nameValidator.hasError() && !categoryValidator.hasError()) {
        interface CreateTemplateErrors {
          name: string[]
          category: string[]
        }
        const { response, error } = await useApi<{ template_id: number }, CreateTemplateErrors>(
          'admin/create-template',
          {},
          HttpMethod.POST,
          {
            size,
            name,
            category,
          }
        )
        if (error) {
          console.log(error)
          // eslint-disable-next-line no-console
          console.log(error.error_code, error.error_msg)
          if (error.error_code === ErrorCode.ValidationFailed && error.errors !== undefined) {
            const nameErrorsParser = new ValidationErrorsResponseParser(error.errors.name)
              .required('Нет названия оформления')
            if (nameErrorsParser.hasError()) {
              this.errors.push(nameErrorsParser.allErrorsToString())
            }

            const categoryErrorsParser = new ValidationErrorsResponseParser(error.errors.category)
              .required('Не выбрана категория оформления')
              .isEnum('Не выбрана категория оформления')
            if (categoryErrorsParser.hasError()) {
              this.errors.push(categoryErrorsParser.allErrorsToString())
            }

          }
        } else if (response) {
          this.errors = []
          await this.loadTemplate(response.template_id)
          return response.template_id
        }
      }
    },
    async loadTemplates(
      size: BookSize,
      variant: BookVariantType,
      category: BookTemplateCategory | null = null,
      offset: number = 0,
    ) {
      this.templates = []
      await nextTick()
      interface loadTemplatesResponse {
        templates: BookTemplate[]
        count_all: number
      }
      const { response, error } = await useApi<loadTemplatesResponse>(
        'load-templates',
        {
          offset: offset,
          limit: this.limit,
          size: size,
          variant: variant,
          category: category,
        },
        HttpMethod.GET,
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        this.templates = response.templates
        this.countTemplatesByCategory = response.count_all
      }
    },
    async createPages(sorts: number[]) {
      const { response, error } = await useApi<{ page_id: number, sort: number }[]>(
        'admin/add-template-pages/' + this.currentTemplateId,
        {},
        HttpMethod.POST,
        {
          pages: sorts.map((sort) => {
            return { sort }
          }),
        }
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        this.template?.pages.push(...response.map((pagePart) => {
          return {
            page_id: pagePart.page_id,
            type: PageType.Page,
            sort: pagePart.sort,
            creating_image_link: null,
            data: null,
            used_photo_ids: [],
          }
        }))
        return true
      }
    },
    async saveTemplatePages(pages: Page[]) {
      if (this.template === undefined || this.template === null) {
        return
      }

      if (this.template.pages.length < pages.length) {
        const sorts: number[] = []
        for (let i = this.template.pages.length - 1; i < pages.length - 1; i++) {
          sorts.push(i)
        }
        await this.createPages(sorts)
      }

      const sortToPageIdMap = this.template.pages.reduce((acc: { [sort: number]: number }, cur) => {
        acc[cur.sort] = cur.page_id
        return acc
      }, {})
      const newArray = pages
        .filter((item) => {
          return Object.prototype.hasOwnProperty.call(sortToPageIdMap, item.sort)
        })
        .map((item) => {
          return { ...item, page_id: sortToPageIdMap[item.sort] }
        })

      const { response, error } = await useApi<{ template_id: number }>(
        'admin/save-template-pages/' + this.currentTemplateId,
        {},
        HttpMethod.POST,
        {
          pages: newArray,
        }
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        this.template.pages = newArray
        return true
      }
    },
    async loadTemplate(id: number) {
      const { response, error } = await useApi<SelectedBookTemplate>(
        'load-template/' + id,
        {},
        HttpMethod.GET,
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        this.currentTemplateId = id
        this.template = response
        return true
      }
    },
    async publishTemplate() {
      const { response, error } = await useApi<{ template_id: number }>(
        'admin/publish-template/' + this.currentTemplateId,
        {},
        HttpMethod.POST,
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        return true
      }
    },
  },
})

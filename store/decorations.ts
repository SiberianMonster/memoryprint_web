import { defineStore } from 'pinia'
import { useApi } from '~/utils/FetchApi'
import { spliceUndefinedParams } from '~/utils/Helpers'
import { DecorationCategory, DecorationType } from '~/static/enums/decorations'

export const DECORATIONS_PER_PAGE = 50
const BASE_BEFORE_PAGINATE = 20
const FAVOURITES_BEFORE_PAGINATE = 10
const PERSONALS_BEFORE_PAGINATE = 10

interface Decoration {
  decoration_id: number
  link: string
  small_image: string
  type: DecorationType | null
  category: DecorationCategory | null
  is_favourite: boolean
  is_personal: boolean
}

interface Filters {
  type: DecorationType | undefined
  category: DecorationCategory | undefined
}

interface DecorationsList {
  decorations: Decoration[]
  countAll: number
  isPaginated: boolean
  page: number
  countBeforePaginate: number
  countAllProp: 'count_all' | 'count_favourite' | 'count_personal'
  queryParams: { [key: string]: string | number | boolean }
}

interface DecorationsLists {
  base: DecorationsList
  favourites: DecorationsList
  personals: DecorationsList
}

interface DecorationsState {
  lists: DecorationsLists
  filters: Filters
}

interface LoadDecorationsResponse {
  decorations: Decoration[]
  count_all: number
  count_favourite: number
  count_personal: number
}

interface CreateDecorationResponse {
  decoration_id: number
}

const createDecorationsList = (
  countBeforePaginate: number,
  countAllProp: 'count_all' | 'count_favourite' | 'count_personal',
  queryParams: { [key: string]: string | number | boolean } = {},
): DecorationsList => {
  return {
    decorations: [],
    countAll: 0,
    isPaginated: false,
    page: 0,
    countBeforePaginate: countBeforePaginate,
    countAllProp: countAllProp,
    queryParams: queryParams,
  }
}

export const useDecorationsStore = defineStore('decorations', {
  state: (): DecorationsState => {
    return {
      lists: {
        base: createDecorationsList(BASE_BEFORE_PAGINATE, 'count_all', { ispersonal: false }),
        favourites: createDecorationsList(FAVOURITES_BEFORE_PAGINATE, 'count_all', { isfavourite: true }),
        personals: createDecorationsList(PERSONALS_BEFORE_PAGINATE, 'count_personal', { ispersonal: true }),
      },
      filters: {
        type: undefined,
        category: undefined,
      },
    }
  },
  actions: {
    async setFilter(filters: Partial<Filters>) {
      Object.keys(filters).forEach((key) => {
        const filterKey: keyof Filters = <keyof Filters>key
        this.filters[filterKey] = <undefined>filters[filterKey]
      })
      await this.resetList('base')
      await this.resetList('favourites')
    },
    async loadDecorationsList(currentList: DecorationsList): Promise<DecorationsList> {
      const { response, error } = await useApi<LoadDecorationsResponse>('load-decorations', {
        offset: currentList.page * DECORATIONS_PER_PAGE,
        limit: currentList.isPaginated ? DECORATIONS_PER_PAGE : currentList.countBeforePaginate,
        ...spliceUndefinedParams(this.filters),
        ...currentList.queryParams,
      })
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
        return Promise.reject()
      } else {
        const newList = createDecorationsList(
          currentList.countBeforePaginate,
          currentList.countAllProp,
          currentList.queryParams,
        )
        newList.isPaginated = response[currentList.countAllProp] > currentList.countBeforePaginate
        newList.countAll = response[currentList.countAllProp]
        newList.page = currentList.page
        newList.decorations = newList.isPaginated ?
          response.decorations.slice(0, DECORATIONS_PER_PAGE) :
          response.decorations
        return newList
      }
    },
    async loadData() {
      for (const [ key ] of Object.entries(this.lists)) {
        await this.resetList(<keyof DecorationsLists>key)
      }
    },
    async resetList(list: keyof DecorationsLists) {
      this.lists[list] = await this.loadDecorationsList(
        createDecorationsList(
          this.lists[list].countBeforePaginate,
          this.lists[list].countAllProp,
          this.lists[list].queryParams,
        ),
      )
    },
    async loadCurrentPage(list: keyof DecorationsLists) {
      this.lists[list] = await this.loadDecorationsList(this.lists[list])
    },
    async loadNextPage(list: keyof DecorationsLists) {
      if (((this.lists[list].page + 1) * DECORATIONS_PER_PAGE) >= this.lists[list].countAll) {
        return Promise.reject()
      }
      this.lists[list].page++
      this.loadCurrentPage(list)
    },
    async loadPrevPage(list: keyof DecorationsLists) {
      if (this.lists[list].page === 0) {
        return Promise.reject()
      }
      this.lists[list].page--
      this.loadCurrentPage(list)
    },
    async createDecorationByAdmin(
      link: string,
      compressedLink: string,
      type: DecorationType,
      category: DecorationCategory,
    ) {
      const { error } = await useApi<CreateDecorationResponse>(
        'admin/create-decoration',
        {},
        HttpMethod.POST,
        {
          link: link,
          small_image: compressedLink,
          type: type,
          category: category,
        },
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else {
        await this.resetList('base')
      }
    },
    async createDecoration(link: string, compressedLink: string) {
      const { error } = await useApi<CreateDecorationResponse>(
        'create-decoration',
        {},
        HttpMethod.POST,
        {
          link: link,
          small_image: compressedLink,
        },
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else {
        await this.resetList('personals')
      }
    },
    async deleteDecorationByAdmin(id: number) {
      const baseIndex = this.lists.base.decorations.findIndex((decoration) => {
        return decoration.decoration_id === id
      })
      if (baseIndex < 0) {
        return
      }

      const { error } = await useApi<CreateDecorationResponse>(
        'admin/delete-decoration/' + id,
        {},
        HttpMethod.POST,
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else {
        // Обновляем список избранных, если удаленный макет был избранным
        if (this.lists.base.decorations[baseIndex].is_favourite) {
          this.loadCurrentPage('favourites')
        }

        // Обновляем список макетов
        this.spliceDecoration(baseIndex, 'base')
      }
    },
    async deleteDecoration(id: number) {
      const personalsIndex = this.lists.personals.decorations.findIndex((decoration) => {
        return decoration.decoration_id === id
      })
      if (personalsIndex < 0) {
        return
      }

      const { error } = await useApi<CreateDecorationResponse>(
        'delete-decoration/' + id,
        {},
        HttpMethod.POST,
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else {
        // Обновляем список избранных, если удаленный макет был избранным
        if (this.lists.personals.decorations[personalsIndex].is_favourite) {
          this.loadCurrentPage('favourites')
        }

        // Обновляем список макетов
        this.spliceDecoration(personalsIndex, 'personals')
      }
    },
    async addDecorationToFavourite(id: number) {
      const baseIndex = this.lists.base.decorations.findIndex((decoration) => {
        return decoration.decoration_id === id
      })
      const personalIndex = this.lists.personals.decorations.findIndex((decoration) => {
        return decoration.decoration_id === id
      })
      if (baseIndex < 0 && personalIndex < 0) {
        return
      }

      const { error } = await useApi(
        'change-favourite-decoration/' + id,
        {},
        HttpMethod.POST,
        {
          is_favourite: true,
        },
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else {
        if (baseIndex >= 0) {
          this.lists.base.decorations[baseIndex].is_favourite = true
        }
        if (personalIndex >= 0) {
          this.lists.personals.decorations[personalIndex].is_favourite = true
        }
        await this.resetList('favourites')
      }
    },
    async removeDecorationFromFavourite(id: number) {
      const baseIndex = this.lists.base.decorations.findIndex((decoration) => {
        return decoration.decoration_id === id
      })
      const favouriteIndex = this.lists.favourites.decorations.findIndex((decoration) => {
        return decoration.decoration_id === id
      })
      const personalIndex = this.lists.personals.decorations.findIndex((decoration) => {
        return decoration.decoration_id === id
      })
      if (baseIndex < 0 && favouriteIndex < 0 && personalIndex < 0) {
        return
      }

      const { error } = await useApi(
        'change-favourite-decoration/' + id,
        {},
        HttpMethod.POST,
        {
          is_favourite: false,
        },
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else {
        if (baseIndex >= 0) {
          this.lists.base.decorations[baseIndex].is_favourite = false
        }
        if (personalIndex >= 0) {
          this.lists.personals.decorations[personalIndex].is_favourite = false
        }
        this.spliceDecoration(favouriteIndex, 'favourites')
      }
    },
    async spliceDecoration(index: number, list: keyof DecorationsLists) {
      // Если стало недостаточно декоров, чтобы отображать пагинацию
      if ((this.lists[list].countAll - 1) <= this.lists[list].countBeforePaginate) {
        if (!this.lists[list].isPaginated) {
          // Если до удаления этого декора уже не хватало
          // для пагинации, то перезагружать декоры не обязательно
          this.lists[list].countAll--
          this.lists[list].decorations.splice(index, 1)
        } else {
          // Если до удаления этого декора была пагинация, то надо загрузить все декоры
          this.resetList(list)
        }
      } else if (index >= 0) {
        // Если декоров все еще достаточно, чтобы отображать пагинацию, то надо обновить список
        if (this.lists[list].decorations.length === 1) {
          // Если удаленный декор был последним на странице (а, следовательно,
          // и последний из всех декоров), то надо загрузить предыдущую страницу
          this.loadPrevPage(list)
        } else {
          this.loadCurrentPage(list)
        }
      }
    },
  },
})

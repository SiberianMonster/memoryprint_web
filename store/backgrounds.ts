import { defineStore } from 'pinia'
import { useApi } from '~/utils/FetchApi'
import { spliceUndefinedParams } from '~/utils/Helpers'
import { BackgroundType } from '~/static/enums/backgrounds'

export const BACKGROUNDS_PER_PAGE = 50
const BASE_BEFORE_PAGINATE = 20
const FAVOURITES_BEFORE_PAGINATE = 10
const PERSONALS_BEFORE_PAGINATE = 10

interface Background {
  background_id: number
  link: string
  small_image: string
  type: BackgroundType | null
  is_favourite: boolean
  is_personal: boolean
}

interface Filters {
  type: BackgroundType | undefined
}

interface BackgroundsList {
  backgrounds: Background[]
  countAll: number
  isPaginated: boolean
  page: number
  countBeforePaginate: number
  countAllProp: 'count_all' | 'count_favourite' | 'count_personal'
  queryParams: { [key: string]: string | number | boolean }
}

interface BackgroundsLists {
  base: BackgroundsList
  favourites: BackgroundsList
  personals: BackgroundsList
}

interface BackgroundsState {
  lists: BackgroundsLists
  filters: Filters
}

interface LoadBackgroundsResponse {
  backgrounds: Background[]
  count_all: number
  count_favourite: number
  count_personal: number
}

interface CreateBackgroundResponse {
  background_id: number
}

const createBackgroundsList = (
  countBeforePaginate: number,
  countAllProp: 'count_all' | 'count_favourite' | 'count_personal',
  queryParams: { [key: string]: string | number | boolean } = {},
): BackgroundsList => {
  return {
    backgrounds: [],
    countAll: 0,
    isPaginated: false,
    page: 0,
    countBeforePaginate: countBeforePaginate,
    countAllProp: countAllProp,
    queryParams: queryParams,
  }
}

export const useBackgroundsStore = defineStore('backgrounds', {
  state: (): BackgroundsState => {
    return {
      lists: {
        base: createBackgroundsList(BASE_BEFORE_PAGINATE, 'count_all', { ispersonal: false }),
        favourites: createBackgroundsList(FAVOURITES_BEFORE_PAGINATE, 'count_all', { isfavourite: true }),
        personals: createBackgroundsList(PERSONALS_BEFORE_PAGINATE, 'count_personal', { ispersonal: true }),
      },
      filters: {
        type: undefined,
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
    async loadBackgroundsList(currentList: BackgroundsList): Promise<BackgroundsList> {
      const { response, error } = await useApi<LoadBackgroundsResponse>('load-backgrounds', {
        offset: currentList.page * BACKGROUNDS_PER_PAGE,
        limit: currentList.isPaginated ? BACKGROUNDS_PER_PAGE : currentList.countBeforePaginate,
        ...spliceUndefinedParams(this.filters),
        ...currentList.queryParams,
      })
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
        return Promise.reject()
      } else {
        const newList = createBackgroundsList(
          currentList.countBeforePaginate,
          currentList.countAllProp,
          currentList.queryParams,
        )
        newList.isPaginated = response[currentList.countAllProp] > currentList.countBeforePaginate
        newList.countAll = response[currentList.countAllProp]
        newList.page = currentList.page
        newList.backgrounds = newList.isPaginated ?
          response.backgrounds.slice(0, BACKGROUNDS_PER_PAGE) :
          response.backgrounds
        return newList
      }
    },
    async loadData() {
      for (const [ key ] of Object.entries(this.lists)) {
        await this.resetList(<keyof BackgroundsLists>key)
      }
    },
    async resetList(list: keyof BackgroundsLists) {
      this.lists[list] = await this.loadBackgroundsList(
        createBackgroundsList(
          this.lists[list].countBeforePaginate,
          this.lists[list].countAllProp,
          this.lists[list].queryParams,
        ),
      )
    },
    async loadCurrentPage(list: keyof BackgroundsLists) {
      this.lists[list] = await this.loadBackgroundsList(this.lists[list])
    },
    async loadNextPage(list: keyof BackgroundsLists) {
      if (((this.lists[list].page + 1) * BACKGROUNDS_PER_PAGE) >= this.lists[list].countAll) {
        return Promise.reject()
      }
      this.lists[list].page++
      this.loadCurrentPage(list)
    },
    async loadPrevPage(list: keyof BackgroundsLists) {
      if (this.lists[list].page === 0) {
        return Promise.reject()
      }
      this.lists[list].page--
      this.loadCurrentPage(list)
    },
    async createBackgroundByAdmin(link: string, compressedLink: string, type: BackgroundType) {
      const { error } = await useApi<CreateBackgroundResponse>(
        'admin/create-background',
        {},
        HttpMethod.POST,
        {
          link: link,
          small_image: compressedLink,
          type: type,
        },
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else {
        await this.resetList('base')
      }
    },
    async createBackground(link: string, compressedLink: string) {
      const { error } = await useApi<CreateBackgroundResponse>(
        'create-background',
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
    async deleteBackgroundByAdmin(id: number) {
      const baseIndex = this.lists.base.backgrounds.findIndex((background) => {
        return background.background_id === id
      })
      if (baseIndex < 0) {
        return
      }

      const { error } = await useApi<CreateBackgroundResponse>(
        'admin/delete-background/' + id,
        {},
        HttpMethod.POST,
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else {
        // Обновляем список избранных, если удаленный макет был избранным
        if (this.lists.base.backgrounds[baseIndex].is_favourite) {
          this.loadCurrentPage('favourites')
        }

        // Обновляем список макетов
        this.spliceBackground(baseIndex, 'base')
      }
    },
    async deleteBackground(id: number) {
      const personalsIndex = this.lists.personals.backgrounds.findIndex((background) => {
        return background.background_id === id
      })
      if (personalsIndex < 0) {
        return
      }

      const { error } = await useApi<CreateBackgroundResponse>(
        'delete-background/' + id,
        {},
        HttpMethod.POST,
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else {
        // Обновляем список избранных, если удаленный макет был избранным
        if (this.lists.personals.backgrounds[personalsIndex].is_favourite) {
          this.loadCurrentPage('favourites')
        }

        // Обновляем список макетов
        this.spliceBackground(personalsIndex, 'personals')
      }
    },
    async addBackgroundToFavourite(id: number) {
      const baseIndex = this.lists.base.backgrounds.findIndex((background) => {
        return background.background_id === id
      })
      const personalIndex = this.lists.personals.backgrounds.findIndex((background) => {
        return background.background_id === id
      })
      if (baseIndex < 0 && personalIndex < 0) {
        return
      }

      const { error } = await useApi(
        'change-favourite-background/' + id,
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
          this.lists.base.backgrounds[baseIndex].is_favourite = true
        }
        if (personalIndex >= 0) {
          this.lists.personals.backgrounds[personalIndex].is_favourite = true
        }
        await this.resetList('favourites')
      }
    },
    async removeBackgroundFromFavourite(id: number) {
      const baseIndex = this.lists.base.backgrounds.findIndex((background) => {
        return background.background_id === id
      })
      const favouriteIndex = this.lists.favourites.backgrounds.findIndex((background) => {
        return background.background_id === id
      })
      const personalIndex = this.lists.personals.backgrounds.findIndex((background) => {
        return background.background_id === id
      })
      if (baseIndex < 0 && favouriteIndex < 0 && personalIndex < 0) {
        return
      }

      const { error } = await useApi(
        'change-favourite-background/' + id,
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
          this.lists.base.backgrounds[baseIndex].is_favourite = false
        }
        if (personalIndex >= 0) {
          this.lists.personals.backgrounds[personalIndex].is_favourite = false
        }
        this.spliceBackground(favouriteIndex, 'favourites')
      }
    },
    async spliceBackground(index: number, list: keyof BackgroundsLists) {
      // Если стало недостаточно фонов, чтобы отображать пагинацию
      if ((this.lists[list].countAll - 1) <= this.lists[list].countBeforePaginate) {
        if (!this.lists[list].isPaginated) {
          // Если до удаления этого фона уже не хватало
          // для пагинации, то перезагружать фоны не обязательно
          this.lists[list].countAll--
          this.lists[list].backgrounds.splice(index, 1)
        } else {
          // Если до удаления этого фона была пагинация, то надо загрузить все фоны
          this.resetList(list)
        }
      } else if (index >= 0) {
        // Если фонов все еще достаточно, чтобы отображать пагинацию, то надо обновить список
        if (this.lists[list].backgrounds.length === 1) {
          // Если удаленный фон был последним на странице (а, следовательно,
          // и последний из всех фонов), то надо загрузить предыдущую страницу
          this.loadPrevPage(list)
        } else {
          this.loadCurrentPage(list)
        }
      }
    },
  },
})

import { defineStore } from 'pinia'
import { useApi } from '~/utils/FetchApi'
import { useUploadStore } from './upload'
import { makeFileListFromUrls } from '~/utils/FilesHelper'
import { spliceUndefinedParams } from '~/utils/Helpers'
import { CanvasData } from '~/static/types/editor'
import { BookSize, BookVariantType } from '~/static/enums/book'

export const LAYOUTS_PER_PAGE = 50
const BASE_BEFORE_PAGINATE = 20
const FAVOURITES_BEFORE_PAGINATE = 10

interface Layout {
  layout_id: number
  link: string
  count_images: number
  data: CanvasData
  is_favourite: boolean
}

interface Filters {
  count_images: number | undefined
}

interface LayoutsList {
  layouts: Layout[]
  countAll: number
  isPaginated: boolean
  page: number
  countBeforePaginate: number
  countAllProp: 'count_all' | 'count_favourite'
  queryParams: { [key: string]: string | number | boolean }
}

interface LayoutsLists {
  base: LayoutsList
  favourites: LayoutsList
}

interface LayoutsState {
  bookSize: BookSize
  bookVariant: BookVariantType
  isCover: boolean
  lists: LayoutsLists
  filters: Filters
}

interface LoadLayoutsResponse {
  layouts: Layout[]
  count_all: number
  count_favourite: number
}

interface CreateLayoutResponse {
  layout_id: number
}

const createLayoutsList = (
  countBeforePaginate: number,
  countAllProp: 'count_all' | 'count_favourite',
  queryParams: { [key: string]: string | number | boolean } = {},
): LayoutsList => {
  return {
    layouts: [],
    countAll: 0,
    isPaginated: false,
    page: 0,
    countBeforePaginate: countBeforePaginate,
    countAllProp: countAllProp,
    queryParams: queryParams,
  }
}

export const useLayoutsStore = defineStore('layouts', {
  state: (): LayoutsState => {
    return {
      bookSize: BookSize.Square,
      bookVariant: BookVariantType.Standard,
      isCover: true,
      lists: {
        base: createLayoutsList(BASE_BEFORE_PAGINATE, 'count_all'),
        favourites: createLayoutsList(FAVOURITES_BEFORE_PAGINATE, 'count_all', { isfavourite: true }),
      },
      filters: {
        count_images: undefined,
      },
    }
  },
  actions: {
    async setFilter(filters: Partial<Filters>) {
      Object.keys(filters).forEach((key) => {
        const filterKey: keyof Filters = <keyof Filters>key
        this.filters[filterKey] = filters[filterKey]
      })
      await this.resetList('base')
      await this.resetList('favourites')
    },
    async loadLayoutsList(currentList: LayoutsList): Promise<LayoutsList> {
      const { response, error } = await useApi<LoadLayoutsResponse>('load-layouts', {
        offset: currentList.page * LAYOUTS_PER_PAGE,
        limit: currentList.isPaginated ? LAYOUTS_PER_PAGE : currentList.countBeforePaginate,
        ...spliceUndefinedParams(this.filters),
        ...currentList.queryParams,
        size: this.bookSize,
        variant: this.bookVariant,
        is_cover: this.isCover,
      })
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
        return Promise.reject()
      } else {
        const newList = createLayoutsList(
          currentList.countBeforePaginate,
          currentList.countAllProp,
          currentList.queryParams,
        )
        newList.isPaginated = response[currentList.countAllProp] > currentList.countBeforePaginate
        newList.countAll = response[currentList.countAllProp]
        newList.page = currentList.page
        newList.layouts = newList.isPaginated ?
          response.layouts.slice(0, LAYOUTS_PER_PAGE) :
          response.layouts
        return newList
      }
    },
    async loadData() {
      for (const [ key ] of Object.entries(this.lists)) {
        await this.resetList(<keyof LayoutsLists>key)
      }
    },
    async resetList(list: keyof LayoutsLists) {
      this.lists[list] = await this.loadLayoutsList(
        createLayoutsList(
          this.lists[list].countBeforePaginate,
          this.lists[list].countAllProp,
          this.lists[list].queryParams,
        ),
      )
    },
    async loadCurrentPage(list: keyof LayoutsLists) {
      this.lists[list] = await this.loadLayoutsList(this.lists[list])
    },
    async loadNextPage(list: keyof LayoutsLists) {
      if (((this.lists[list].page + 1) * LAYOUTS_PER_PAGE) >= this.lists[list].countAll) {
        return Promise.reject()
      }
      this.lists[list].page++
      this.loadCurrentPage(list)
    },
    async loadPrevPage(list: keyof LayoutsLists) {
      if (this.lists[list].page === 0) {
        return Promise.reject()
      }
      this.lists[list].page--
      this.loadCurrentPage(list)
    },
    async createLayout(dataUrl: string, editorData: CanvasData, countImages: number) {
      const fileList = await makeFileListFromUrls([ dataUrl ])
      useUploadStore().upload(fileList, false, async (link: string) => {
        const { error } = await useApi<CreateLayoutResponse>(
          'admin/create-layout',
          {},
          HttpMethod.POST,
          {
            link: link,
            count_images: countImages,
            data: editorData,
            size: this.bookSize,
            variant: this.bookVariant,
            is_cover: this.isCover,
          },
        )
        if (error) {
          // eslint-disable-next-line no-console
          console.log(error.error_code, error.error_msg)
        } else {
          this.resetList('base')
        }
      })
    },
    async deleteLayout(id: number) {
      const baseIndex = this.lists.base.layouts.findIndex((layout) => {
        return layout.layout_id === id
      })
      if (baseIndex < 0) {
        return
      }

      const { error } = await useApi<CreateLayoutResponse>(
        'admin/delete-layout/' + id,
        {},
        HttpMethod.POST,
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else {
        // Обновляем список избранных, если удаленный макет был избранным
        if (this.lists.base.layouts[baseIndex].is_favourite) {
          this.loadCurrentPage('favourites')
        }

        // Обновляем список макетов
        this.spliceLayout(baseIndex, 'base')
      }
    },
    async addLayoutToFavourite(id: number) {
      const baseIndex = this.lists.base.layouts.findIndex((layout) => {
        return layout.layout_id === id
      })
      if (baseIndex < 0) {
        return
      }

      const { error } = await useApi(
        'change-favourite-layout/' + id,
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
        this.resetList('favourites')
        this.resetList('base')
      }
    },
    async removeLayoutFromFavourite(id: number) {
      const baseIndex = this.lists.base.layouts.findIndex((layout) => {
        return layout.layout_id === id
      })
      const favouriteIndex = this.lists.favourites.layouts.findIndex((layout) => {
        return layout.layout_id === id
      })
      if (baseIndex < 0 && favouriteIndex < 0) {
        return
      }

      const { error } = await useApi(
        'change-favourite-layout/' + id,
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
          this.lists.base.layouts[baseIndex].is_favourite = false
        }
        this.spliceLayout(favouriteIndex, 'favourites')
      }
    },
    async spliceLayout(index: number, list: keyof LayoutsLists) {
      // Если стало недостаточно макетов, чтобы отображать пагинацию
      if ((this.lists[list].countAll - 1) <= this.lists[list].countBeforePaginate) {
        if (!this.lists[list].isPaginated) {
          // Если до удаления этого макета уже не хватало
          // для пагинации, то перезагружать макеты не обязательно
          this.lists[list].countAll--
          this.lists[list].layouts.splice(index, 1)
        } else {
          // Если до удаления этого макета была пагинация, то надо загрузить все макеты
          this.resetList(list)
        }
      } else if (index >= 0) {
        // Если макетов все еще достаточно, чтобы отображать пагинацию, то надо обновить список
        if (this.lists[list].layouts.length === 1) {
          // Если удаленный макет был последним на странице (а, следовательно,
          // и последний из всех макетов), то надо загрузить предыдущую страницу
          this.loadPrevPage(list)
        } else {
          this.loadCurrentPage(list)
        }
      }
    },
  },
})

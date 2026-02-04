import { defineStore } from 'pinia'
import { useApi } from '~/utils/FetchApi'

const PHOTOS_PER_PAGE = 10

export interface Photo {
  photo_id: number
  link: string
  small_image: string
  uploaded_at: number

}

interface PhotosState {
  photos: Photo[]
  countAll: number
  page: number
}

interface LoadPhotosResponse {
  photos: Photo[]
  count_all: number
}

interface UploadPhotoResponse {
  photo_id: number
}

export const usePhotosStore = defineStore('photos', {
  state: (): PhotosState => {
    return {
      photos: [],
      countAll: 0,
      page: 0,
    }
  },
  actions: {
    async loadCurrentPage() {
      const { response, error } = await useApi<LoadPhotosResponse>('load-photos', {
        offset: this.page * PHOTOS_PER_PAGE,
        limit: PHOTOS_PER_PAGE,
      })
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        this.photos.push(...response.photos)
        this.countAll = response.count_all
      }
    },
    async loadData() {
      this.page = 0
      this.photos = []
      await this.loadCurrentPage()
    },
    async loadNextPage() {
      if (((this.page + 1) * PHOTOS_PER_PAGE) >= this.countAll) {
        return Promise.reject()
      }
      this.page++
      await this.loadCurrentPage()
    },
    async uploadPhotos(link: string, compressedLink: string) {
      const { response, error } = await useApi<UploadPhotoResponse>(
        'upload-photo',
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
      } else if (response) {
        this.photos = [
          {
            photo_id: response.photo_id,
            link: link,
            small_image: compressedLink,
            uploaded_at: Math.round(Date.now() / 1000),
          },
          ...this.photos,
        ]
      }
    },
    async deletePhoto(index: number) {
      const photo = this.photos[index]
      if (photo === undefined) {
        return
      }

      const { response, error } = await useApi<UploadPhotoResponse>(
        'delete-photo/' + photo.photo_id,
        {},
        HttpMethod.POST,
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        this.photos.splice(index, 1)
      }
    },
  },
  getters: {
    countPages(state) {
      return Math.ceil(state.countAll / PHOTOS_PER_PAGE)
    },
  },
})

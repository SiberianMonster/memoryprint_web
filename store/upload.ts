import { defineStore } from 'pinia'
import { ErrorCode } from '~/static/enums/error'
import { useApi } from '~/utils/FetchApi'

interface UploadFileResponse {
  link: string
}

export const useUploadStore = defineStore('upload', {
  actions: {
    async upload(
      files: FileList,
      needRemoveBackground: boolean,
      callback?: (link: string) => void,
    ): Promise<string[]> {
      const links: string[] = []
      for (let i = 0; i < files.length; i++) {
        const file = files.item(i)
        if (file === null) {
          continue
        }

        const formData = new FormData()
        formData.append('image', file)
        formData.append('extention', file.type.replace('image/', '').replace('+xml', ''))
        formData.append('remove_background', <string><unknown>needRemoveBackground)
  
        const { response, error } = await useApi<UploadFileResponse>(
          'image/save',
          {},
          HttpMethod.POST,
          formData,
        )
        if (error) {
          // eslint-disable-next-line no-console
          console.log(error.error_code, error.error_msg)
          if (error.error_code === ErrorCode.ServerError) {
            const link = await this.upload(makeFileListFromFiles([ file ]), needRemoveBackground, callback)
            links.push(link[0])
            if (typeof callback !== 'undefined') {
              callback(link[0])
            }
          }
          // todo: надо тут разобраться с кодом ошибки, здесь должна быть ошибка удаления фона
          // if (error.error_code === ErrorCode.EmailAlreadyExist) {
          //   // todo: отображать сообщение об ошибке удаления фона
          // }
        } else if (response) {
          links.push(response.link)
          if (typeof callback !== 'undefined') {
            callback(response.link)
          }
        }
      }
      return links
    },
  },
})

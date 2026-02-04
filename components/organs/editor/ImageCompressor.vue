<script setup lang="ts">
import { useUploadStore } from '~/store/upload'
import { compressImage } from '~/utils/FabricHelper'
import { makeFileListFromUrls, makeFileListFromFiles } from '~/utils/FilesHelper'

const uploadStore = useUploadStore()

const { $listen, $off } = useNuxtApp()
const config = useRuntimeConfig()

onMounted(() => {
  $listen('editor:compress-image', compressImageHandler)
})

onBeforeUnmount(() => {
  $off('editor:compress-image', compressImageHandler)
})

const compressImageHandler = (payload: {
  images: FileList
  removeBackbround: boolean
  callback: (imageUrl: string, compressedImageUrl: string) => void
  finally: () => void
}) => {
  const images: File[] = []
  for (let i = 0; i < payload.images.length; i++) {
    const image = payload.images.item(i)
    if (image && image.type.includes('image/')) {
      images.push(image)
    }
  }
  // Upload original url
  uploadStore.upload(makeFileListFromFiles(images), payload.removeBackbround, (link: string) => {
    // Compess result image
    compressImage(config.public.appUrl + '/imageserver/' + link, async (compressedDataLink) => {
      // Upload compessed image (doesnt need to remove bg because original image already miss bg if prop passed)
      const compressedFile = await makeFileListFromUrls([ compressedDataLink ])
      uploadStore.upload(compressedFile, false, (compressedLink) => {
        // Call callback function with saved images
        payload.callback(link, compressedLink)
      })
    })
  }).finally(payload.finally)
}

</script>

<template>
  <div />
</template>

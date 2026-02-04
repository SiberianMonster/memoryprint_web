<script setup lang="ts">
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import ACheckbox from '~/components/atoms/forms/Checkbox.vue'
import AIconDownloadCircle from '~/components/atoms/icons/DownloadCircle.vue'
import AIconTrashOutline from '~/components/atoms/icons/TrashOutline.vue'
import AImageLoader from '~/components/atoms/forms/ImageLoader.vue'
import { usePhotosStore, Photo } from '~/store/photos'
import { useEditorStore } from '~/store/editor'
import { ObjectType } from '~/static/enums/editor'
import MEditorImage from '~/components/molecules/EditorImage.vue'

// todo перенести в editor когда верстка будет полностью готова
const store = usePhotosStore()
const { photos } = storeToRefs(store)

const editorStore = useEditorStore()
const { dropLink, dropType, dropId } = storeToRefs(editorStore)

interface Props {
  usedPhotoIds: number[]
}

const props = defineProps<Props>()

const { $event } = useNuxtApp()
const emit = defineEmits<{
  (e: 'image-mouseover', image: HTMLImageElement, link: string): void
  (e: 'image-mouseout'): void
}>()
const init = () => {
  [ 'dragover', 'drop' ].forEach(function (event) {
    document.addEventListener(event, function (evt) {
      evt.preventDefault()
      return false
    })
  })
  store.loadData()
}

const hideUsed = ref(true)
const changeHideUsed = (value: boolean) => {
  hideUsed.value = value
}

const visiblePhotos = computed(() => {
  if (hideUsed.value) {
    const notUsedPhotos: Photo[] = []
    photos.value.forEach((photo) => {
      if (!props.usedPhotoIds.includes(photo.photo_id)) {
        notUsedPhotos.push(photo)
      }
    })
    return notUsedPhotos
  }
  return photos.value
})

const loadNextPage = (event: Event) => {
  const { scrollTop, scrollHeight, clientHeight } = (event.currentTarget as HTMLElement)
  if (scrollTop + clientHeight >= scrollHeight - 50) {
    store.loadNextPage().catch(() => { })
  }
}

const loadingPhotos = ref(false)
const uploadPhoto = (files: FileList) => {
  loadingPhotos.value = true
  $event('editor:compress-image', {
    images: files,
    removeBackbround: false,
    callback: (link: string, compressedLink: string) => {
      store.uploadPhotos(link, compressedLink)
    },
    finally: () => {
      loadingPhotos.value = false
    },
  })
}
const deletePhoto = (index: number) => {
  store.deletePhoto(index)
}
const dropFiles = (event: DragEvent) => {
  if (event.dataTransfer?.files !== undefined) {
    uploadPhoto(event.dataTransfer.files)
  }
}
const setDroppedPhoto = (link: string | undefined, id?: number) => {
  dropLink.value = link
  if (link !== undefined) {
    dropType.value = ObjectType.Photo
    dropId.value = id
  }
}

defineExpose({
  init,
})
const handleImageMouseover = (image: HTMLImageElement, link: string) => {
  emit('image-mouseover', image, link)
}
</script>

<template>
  <div class="photo">
    <h6 class="p-xl color-main-primary mb-24">
      Мои Фотографии
    </h6>

    <div class="attach-file__wrapper mb-32">
      <AImageLoader
        v-slot="scope"
        @change="uploadPhoto"
      >
        <AButton
          :button-style="ButtonStyle.OutlinePrimary"
          class="attach-file__btn"
          @click="scope.loadImage"
        >
          Загрузить фото
        </AButton>
      </AImageLoader>
    </div>

    <ACheckbox
      id="1"
      :checked="hideUsed"
      @change="changeHideUsed"
    >
      <p class="p-md mb-16">
        Скрыть использованные фото
      </p>
    </ACheckbox>

    <div
      class="photo-container"
      :class="{ 'photo-loading': loadingPhotos }"
    >
      <div class="border-dashed">
        <div class="border-dashed__rounded border-dashed__rounded--left-top" />
        <div class="border-dashed__rounded border-dashed__rounded--right-top" />
        <div class="border-dashed__rounded border-dashed__rounded--right-bottom" />
        <div class="border-dashed__rounded border-dashed__rounded--left-bottom" />
      </div>

      <div
        v-if="visiblePhotos.length === 0"
        class="photo-container__download"
        @drop="dropFiles"
      >
        <AIconDownloadCircle class="mb-16 color-border" />
        <p class="mb-8">
          Быстрая загрузка
        </p>
        <p class="p-sm">
          Выберите несколько фотографий на вашем устройстве и перетяните сюда
        </p>
      </div>

      <div
        v-else-if="!loadingPhotos"
        class="photo-container__list scrollbar-sm"
        @scroll="loadNextPage"
      >
        <div
          v-for="(photo, index) in visiblePhotos"
          :key="photo.photo_id"
          class="photo-container__list_photo"
        >
          <button @click="deletePhoto(index)">
            <AIconTrashOutline />
          </button>
          <MEditorImage
            :small-image-link="photo.small_image"
            :original-photo-link="photo.link"
            @dragstart="setDroppedPhoto($event, photo.photo_id)"
            @dragend="setDroppedPhoto(undefined)"
            @mouseout="$emit('image-mouseout')"
            @mouseover="handleImageMouseover"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.photo {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: rem(32px) rem(16px);
}

.attach-file {
  &__wrapper {
    position: relative;
    height: rem(53px);
  }

  &__input {
    opacity: 0;
    visibility: hidden;
    position: absolute;
  }

  &__label {
    min-height: 100%;
    cursor: pointer;
  }

  &__btn {
    width: 100%;
    max-width: rem(300px);
  }
}

.photo-container {
  position: relative;
  padding: rem(8px);
  height: 100%;
  @include border-radius(20px);

  &__download {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    padding: rem(20px);
    text-align: center;
  }

  &__list {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: rem(8px);
    max-height: calc(100vh - 328px);
    overflow-y: auto;

    &_photo {
      position: relative;

      @media (any-hover: hover) {
        &:hover {
          & button {
            visibility: visible;
            opacity: 1;
          }
        }
      }

      button {
        position: absolute;
        visibility: hidden;
        opacity: 0;
        top: 8px;
        left: 8px;
        width: rem(24px);
        height: rem(24px);
        transition: .2s ease-in-out;
        z-index: 1;

        @media (any-hover: hover) {
          &:hover {
            color: $color-main-primary;
          }
        }
      }

      img {
        width: 100%;
        aspect-ratio: 111 / 123;
        object-fit: cover;
      }
    }
  }

  &.photo-loading {
    &::before {
      content: 'Загрузка ...';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: $color-main-white $pink-gradient;
      border-radius: rem(20px);
      display: flex;
      justify-content: center;
      align-items: center;
      color: $color-main-primary;
      @extend .p-lg;
    }
  }
}

.border-dashed {
  border-image: url('/images/border.svg');
  border-image-slice: 1;
  border-image-width: 1px;
  border-image-outset: 0;
  border-image-repeat: round;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;

  &__rounded {
    position: absolute;
    width: 16px;
    height: 16px;
    border: 1px solid $color-border;

    &--left-top {
      top: 0;
      left: 0;
      @include border-radius(20px 0 0 0);
      border-bottom: none;
      border-right: none;
    }

    &--right-top {
      top: 0;
      right: 0;
      @include border-radius(0 20px 0 0);
      border-bottom: none;
      border-left: none;
    }

    &--right-bottom {
      bottom: 0;
      right: 0;
      @include border-radius(0 0 20px 0);
      border-top: none;
      border-left: none;
    }

    &--left-bottom {
      bottom: 0;
      left: 0;
      @include border-radius(0 0 0 20px);
      border-top: none;
      border-right: none;
    }
  }
}
</style>

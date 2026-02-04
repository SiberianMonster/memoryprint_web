<script setup lang="ts">
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import MAccordion from '~/components/molecules/accordion/CustomAccordion.vue'
import MFilterAccordion from '~/components/molecules/accordion/FilterAccordion.vue'
import ATag from '~/components/atoms/Tag.vue'
import ASelectColor from '~/components/atoms/buttons/SelectColor.vue'
import AIconHeart from '~/components/atoms/icons/Heart.vue'
import AIconDownload from '~/components/atoms/icons/Download.vue'
import MPaginationList from '~/components/molecules/pagination/PaginationList.vue'
import AIconTrashOutline from '~/components/atoms/icons/TrashOutline.vue'
import AIconFavorites from '~/components/atoms/icons/Favorites.vue'
import AIconBackgrounds from '~/components/atoms/icons/Backgrounds.vue'
import AImageLoader from '~/components/atoms/forms/ImageLoader.vue'
import RLoadingBackground from '~/components/organs/modals/LoadingBackground.vue'
import { openModal } from 'jenesius-vue-modal'
import { BACKGROUNDS_PER_PAGE, useBackgroundsStore } from '~/store/backgrounds'
import { useAuth } from '~/store/account/auth'
import { BackgroundType, BackgroundTypeLabels } from '~/static/enums/backgrounds'
import { BackgroundType as CanvasBackgroundType } from '~/static/enums/editor'
import { makeFileListFromUrls } from '~/utils/FilesHelper'
import MEditorImage from '~/components/molecules/EditorImage.vue'

enum AccordionType {
  Favorites = 1,
  Loaded = 2,
  Backgrounds = 3,
}

// todo перенести в editor когда верстка будет полностью готова
const store = useBackgroundsStore()
const { lists, filters } = storeToRefs(store)

const authStore = useAuth()
const { user } = storeToRefs(authStore)

interface Props {
  backgroundType: CanvasBackgroundType | undefined
  value: string | undefined
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'input-background', type: CanvasBackgroundType, value: string): void
  (e: 'change-background', type: CanvasBackgroundType, value: string): void
  (e: 'image-mouseover', image: HTMLImageElement, link: string): void
  (e: 'image-mouseout'): void
}>()

const { $event } = useNuxtApp()

const init = () => {
  store.loadData()
}

const emptyColor = 'rgba(255,255,255,1)'
const tmpColor = ref<string>(
  (props.backgroundType === CanvasBackgroundType.Color && props.value) ?
    props.value :
    emptyColor
)

watch(() => {
  return (props.backgroundType ?? '') + props.value
}, () => {
  tmpColor.value = (props.backgroundType === CanvasBackgroundType.Color && props.value) ?
    props.value :
    emptyColor
})

const baseCountPages = computed(() => {
  const count = Math.ceil(lists.value.base.countAll / BACKGROUNDS_PER_PAGE)
  return count === 0 ? 1 : count
})
const personalsCountPages = computed(() => {
  const count = Math.ceil(lists.value.personals.countAll / BACKGROUNDS_PER_PAGE)
  return count === 0 ? 1 : count
})
const favouritesCountPages = computed(() => {
  const count = Math.ceil(lists.value.favourites.countAll / BACKGROUNDS_PER_PAGE)
  return count === 0 ? 1 : count
})

const changeType = (type: BackgroundType | undefined) => {
  if (type === filters.value.type) {
    store.setFilter({ type: undefined })
  } else {
    store.setFilter({ type: type })
  }
}
const loadNextPage = () => {
  store.loadNextPage('base')
}
const loadPrevPage = () => {
  store.loadPrevPage('base')
}
const loadFavouriteNextPage = () => {
  store.loadNextPage('favourites')
}
const loadFavouritePrevPage = () => {
  store.loadPrevPage('favourites')
}
const loadPersonalNextPage = () => {
  store.loadNextPage('personals')
}
const loadPersonalPrevPage = () => {
  store.loadPrevPage('personals')
}
const deleteBackground = (id: number) => {
  store.deleteBackground(id)
}
const deleteBaseBackground = (id: number) => {
  store.deleteBackgroundByAdmin(id)
}
const toggleFavorite = (id: number, isFavourite: boolean) => {
  if (isFavourite) {
    store.removeBackgroundFromFavourite(id)
  } else {
    store.addBackgroundToFavourite(id)
  }
}

const loadBackgrounds = async (files: FileList) => {
  if (user.value?.is_admin) {
    const modal = await openModal(RLoadingBackground, { files })
    modal.on(
      'create',
      <(v: unknown) => Promise<void>>(async (link: string, type: BackgroundType) => {
        $event('editor:compress-image', {
          images: await makeFileListFromUrls([ link ]),
          removeBackbround: false,
          callback: (link, compressedLink) => {
            store.createBackgroundByAdmin(link, compressedLink, type)
          },
          finally: () => {},
        })
      }),
    )
  } else {
    $event('editor:compress-image', {
      images: files,
      removeBackbround: false,
      callback: (link, compressedLink) => {
        store.createBackground(link, compressedLink)
      },
      finally: () => {},
    })
  }
}

const setBackgroundImage = (imageSrc: string) => {
  emit('change-background', CanvasBackgroundType.Image, imageSrc)
}
const changeBackgroundColor = (color: string) => {
  emit('change-background', CanvasBackgroundType.Color, color)
}
const inputBackgroundColor = (color: string) => {
  tmpColor.value = color
  emit('input-background', CanvasBackgroundType.Color, color)
}

const activeAccordion = ref<AccordionType | null>(null)

const toggleAccordion = (accordionType: AccordionType) => {
  if (activeAccordion.value === accordionType) {
    activeAccordion.value = null
  } else {
    activeAccordion.value = accordionType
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
  <div class="backgrounds">
    <div class="pt-32 px-16">
      <h6 class="p-xl color-main-primary mb-32">
        Фоны
      </h6>

      <AImageLoader
        v-slot="scope"
        @change="loadBackgrounds"
      >
        <AButton
          :button-style="ButtonStyle.OutlinePrimary"
          class="mb-32 w-100"
          @click="scope.loadImage"
        >
          Загрузить фон
        </AButton>
      </AImageLoader>
    </div>

    <MFilterAccordion class="mb-32">
      <template #body>
        <p class="mb-16">
          Категории
        </p>

        <div class="flex flex-wrap gap-4">
          <ATag
            :is-selected="filters.type === undefined"
            value="Все"
            @click="changeType(undefined)"
          />
          <ATag
            v-for="backType in BackgroundType"
            :key="backType"
            :value="BackgroundTypeLabels[backType]"
            :is-selected="backType === filters.type"
            @click="changeType(backType)"
          />
        </div>
      </template>
    </MFilterAccordion>

    <div class="px-16">
      <div class="flex-center gap-20 mb-32">
        Залить цветом
        <ASelectColor
          :value="tmpColor"
          top="-120px"
          left="calc(100% + 8px)"
          @input="inputBackgroundColor"
          @change="changeBackgroundColor"
        />
      </div>
    </div>

    <div class="hr" />

    <div class="scroll-area scrollbar-sm">
      <MAccordion
        title="Избранные"
        :is-open="activeAccordion === AccordionType.Favorites"
        :count="lists.favourites.countAll"
        @click="toggleAccordion(AccordionType.Favorites)"
      >
        <template #icon>
          <AIconHeart class="icon-size-16" />
        </template>
        <template #body>
          <div class="backgrounds-list">
            <div
              v-for="background in lists.favourites.backgrounds"
              :key="background.background_id"
              class="backgrounds-list__item"
            >
              <button @click="toggleFavorite(background.background_id, true)">
                <AIconFavorites class="favorites" />
              </button>
              <MEditorImage
                :small-image-link="background.small_image"
                :original-photo-link="background.link"
                @image-click="setBackgroundImage"
                @mouseout="$emit('image-mouseout')"
                @mouseover="handleImageMouseover"
              />
            </div>
          </div>

          <div
            v-if="lists.favourites.isPaginated"
            class="flex mt-24"
          >
            <MPaginationList
              :this-page="lists.favourites.page"
              :quantity-pages="favouritesCountPages"
              class="mx-auto"
              @prev="loadFavouritePrevPage"
              @next="loadFavouriteNextPage"
            />
          </div>
        </template>
      </MAccordion>

      <MAccordion
        v-if="!user?.is_admin"
        title="Загруженные"
        :is-open="activeAccordion === AccordionType.Loaded"
        :count="lists.personals.countAll"
        @click="toggleAccordion(AccordionType.Loaded)"
      >
        <template #icon>
          <AIconDownload class="icon-size-16" />
        </template>
        <template #body>
          <div class="backgrounds-list">
            <div
              v-for="background in lists.personals.backgrounds"
              :key="background.background_id"
              class="backgrounds-list__item"
            >
              <button @click="deleteBackground(background.background_id)">
                <AIconTrashOutline />
              </button>
              <button @click="toggleFavorite(background.background_id, background.is_favourite)">
                <AIconFavorites :class="{ 'favorites': background.is_favourite }" />
              </button>
              <MEditorImage
                :small-image-link="background.small_image"
                :original-photo-link="background.link"
                @image-click="setBackgroundImage"
                @mouseout="$emit('image-mouseout')"
                @mouseover="handleImageMouseover"
              />
            </div>
          </div>

          <div
            v-if="lists.personals.isPaginated"
            class="flex mt-24"
          >
            <MPaginationList
              :this-page="lists.personals.page"
              :quantity-pages="personalsCountPages"
              class="mx-auto"
              @prev="loadPersonalPrevPage"
              @next="loadPersonalNextPage"
            />
          </div>
        </template>
      </MAccordion>

      <MAccordion
        title="Фоны"
        :count="lists.base.countAll"
        :is-open="activeAccordion === AccordionType.Backgrounds"
        @click="toggleAccordion(AccordionType.Backgrounds)"
      >
        <template #icon>
          <AIconBackgrounds class="icon-size-16" />
        </template>
        <template #body>
          <div class="backgrounds-list">
            <div
              v-for="background in lists.base.backgrounds"
              :key="background.background_id"
              class="backgrounds-list__item"
            >
              <button
                v-if="user?.is_admin"
                @click="deleteBaseBackground(background.background_id)"
              >
                <AIconTrashOutline />
              </button>
              <button @click="toggleFavorite(background.background_id, background.is_favourite)">
                <AIconFavorites :class="{ 'favorites': background.is_favourite }" />
              </button>
              <MEditorImage
                :small-image-link="background.small_image"
                :original-photo-link="background.link"
                @image-click="setBackgroundImage"
                @mouseout="$emit('image-mouseout')"
                @mouseover="handleImageMouseover"
              />
            </div>
          </div>

          <div
            v-if="lists.base.isPaginated"
            class="flex mt-24"
          >
            <MPaginationList
              :this-page="lists.base.page"
              :quantity-pages="baseCountPages"
              class="mx-auto"
              @prev="loadPrevPage"
              @next="loadNextPage"
            />
          </div>
        </template>
      </MAccordion>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.scroll-area {
  overflow-y: auto;
}

.backgrounds {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.backgrounds-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: rem(8px);

  &__item {
    position: relative;
    @include border-radius(5px);
    overflow: hidden;

    button {
      position: absolute;
      top: 8px;
      width: rem(24px);
      height: rem(24px);
      transition: .2s ease-in-out;

      @media (any-hover: hover) {
        &:hover {
          color: $color-main-primary;
        }
      }

      &:first-child {
        left: 8px;
      }

      &:last-of-type {
        right: 8px;
        color: $color-text-secondary;
      }
    }

    img {
      width: 100%;
      aspect-ratio: 119 / 123;
      object-fit: cover;
    }

    .favorites {
      color: $color-main-primary;
    }
  }
}
</style>

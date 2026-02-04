<script setup lang="ts">
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import MAccordion from '~/components/molecules/accordion/CustomAccordion.vue'
import MFilterAccordion from '~/components/molecules/accordion/FilterAccordion.vue'
import ATag from '~/components/atoms/Tag.vue'
import AIconHeart from '~/components/atoms/icons/Heart.vue'
import AIconDownload from '~/components/atoms/icons/Download.vue'
import MPaginationList from '~/components/molecules/pagination/PaginationList.vue'
import AIconTrashOutline from '~/components/atoms/icons/TrashOutline.vue'
import AIconFavorites from '~/components/atoms/icons/Favorites.vue'
import AIconDecor from '~/components/atoms/icons/Decor.vue'
import AImageLoader from '~/components/atoms/forms/ImageLoader.vue'
import RLoadingDecor from '~/components/organs/modals/LoadingDecor.vue'
import { openModal } from 'jenesius-vue-modal'
import { DECORATIONS_PER_PAGE, useDecorationsStore } from '~/store/decorations'
import { useEditorStore } from '~/store/editor'
import { useAuth } from '~/store/account/auth'
import { ObjectType } from '~/static/enums/editor'
import {
  DecorationCategory,
  DecorationType,
  DecorationTypeLabels,
  DecorationCategoryLabels,
} from '~/static/enums/decorations'
import { makeFileListFromUrls } from '~/utils/FilesHelper'
import MEditorImage from '~/components/molecules/EditorImage.vue'

enum AccordionType {
  Favorites = 1,
  Loaded = 2,
  Decor = 3,
}
const emit = defineEmits<{
  (e: 'image-mouseover', image: HTMLImageElement, link: string): void
  (e: 'image-mouseout'): void
}>()

const store = useDecorationsStore()
const { lists, filters } = storeToRefs(store)

const editorStore = useEditorStore()
const { dropLink, dropType } = storeToRefs(editorStore)

const authStore = useAuth()
const { user } = storeToRefs(authStore)

const { $event } = useNuxtApp()

const init = () => {
  store.loadData()
}

const baseCountPages = computed(() => {
  const count = Math.ceil(lists.value.base.countAll / DECORATIONS_PER_PAGE)
  return count === 0 ? 1 : count
})
const personalsCountPages = computed(() => {
  const count = Math.ceil(lists.value.personals.countAll / DECORATIONS_PER_PAGE)
  return count === 0 ? 1 : count
})
const favouritesCountPages = computed(() => {
  const count = Math.ceil(lists.value.favourites.countAll / DECORATIONS_PER_PAGE)
  return count === 0 ? 1 : count
})

const changeType = (type: DecorationType) => {
  if (type === filters.value.type) {
    store.setFilter({ type: undefined })
  } else {
    store.setFilter({ type: type })
  }
}
const changeCategory = (category: DecorationCategory | undefined) => {
  if (category === filters.value.category) {
    store.setFilter({ category: undefined })
  } else {
    store.setFilter({ category: category })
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
const deleteDecoration = (id: number) => {
  store.deleteDecoration(id)
}
const deleteBaseDecoration = (id: number) => {
  store.deleteDecorationByAdmin(id)
}
const toggleFavorite = (id: number, isFavourite: boolean) => {
  if (isFavourite) {
    store.removeDecorationFromFavourite(id)
  } else {
    store.addDecorationToFavourite(id)
  }
}

const loadDecor = async (files: FileList) => {
  if (user.value?.is_admin) {
    const modal = await openModal(RLoadingDecor, { files })
    modal.on(
      'create',
      <(v: unknown) => Promise<void>>(async (link: string, category: DecorationCategory, decorType: DecorationType) => {
        $event('editor:compress-image', {
          images: await makeFileListFromUrls([ link ]),
          removeBackbround: true,
          callback: (link, compressedLink) => {
            store.createDecorationByAdmin(link, compressedLink, decorType, category)
          },
          finally: () => {},
        })
      }),
    )
  } else {
    $event('editor:compress-image', {
      images: files,
      removeBackbround: true,
      callback: (link, compressedLink) => {
        store.createDecoration(link, compressedLink)
      },
      finally: () => {},
    })
  }
}

const setDroppedPhoto = (link: string | undefined) => {
  dropLink.value = link
  dropType.value = ObjectType.Decoration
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
  <div class="decor">
    <div class="pt-32 px-16">
      <h6 class="p-xl color-main-primary mb-32">
        Декор
      </h6>

      <AImageLoader
        v-slot="scope"
        @change="loadDecor"
      >
        <AButton
          :button-style="ButtonStyle.OutlinePrimary"
          class="mb-32 w-100"
          @click="scope.loadImage"
        >
          Загрузить декор
        </AButton>
      </AImageLoader>
    </div>

    <MFilterAccordion class="mb-32">
      <template #body>
        <p class="mb-16">
          Тип декора
        </p>

        <div class="decor-type__tags">
          <ATag
            v-for="decorType in DecorationType"
            :key="decorType"
            :value="DecorationTypeLabels[decorType]"
            :is-selected="decorType === filters.type"
            class="decor-type__tag"
            @click="changeType(decorType)"
          />
        </div>
        <p class="mb-16">
          Категории
        </p>

        <div class="flex flex-wrap gap-4">
          <ATag
            :is-selected="filters.category === undefined"
            value="Все"
            @click="changeCategory(undefined)"
          />
          <ATag
            v-for="decorCategory in DecorationCategory"
            :key="decorCategory"
            :value="DecorationCategoryLabels[decorCategory]"
            :is-selected="decorCategory === filters.category"
            @click="changeCategory(decorCategory)"
          />
        </div>
      </template>
    </MFilterAccordion>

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
          <div class="decor-list">
            <div
              v-for="decor in lists.favourites.decorations"
              :key="decor.decoration_id"
              class="decor-list__item"
            >
              <button @click="toggleFavorite(decor.decoration_id, true)">
                <AIconFavorites class="favorites" />
              </button>
              <MEditorImage
                :small-image-link="decor.small_image"
                :original-photo-link="decor.link"
                @dragstart="setDroppedPhoto"
                @dragend="setDroppedPhoto(undefined)"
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
          <div class="decor-list">
            <div
              v-for="decor in lists.personals.decorations"
              :key="decor.decoration_id"
              class="decor-list__item"
            >
              <button @click="deleteDecoration(decor.decoration_id)">
                <AIconTrashOutline />
              </button>
              <button @click="toggleFavorite(decor.decoration_id, decor.is_favourite)">
                <AIconFavorites :class="{ 'favorites': decor.is_favourite }" />
              </button>
              <MEditorImage
                :small-image-link="decor.small_image"
                :original-photo-link="decor.link"
                @dragstart="setDroppedPhoto"
                @dragend="setDroppedPhoto(undefined)"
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
        title="Декор"
        :is-open="activeAccordion === AccordionType.Decor"
        :count="lists.base.countAll"
        @click="toggleAccordion(AccordionType.Decor)"
      >
        <template #icon>
          <AIconDecor class="icon-size-16" />
        </template>
        <template #body>
          <div class="decor-list">
            <div
              v-for="decor in lists.base.decorations"
              :key="decor.decoration_id"
              class="decor-list__item"
            >
              <button
                v-if="user?.is_admin"
                @click="deleteBaseDecoration(decor.decoration_id)"
              >
                <AIconTrashOutline />
              </button>
              <button @click="toggleFavorite(decor.decoration_id, decor.is_favourite)">
                <AIconFavorites :class="{ 'favorites': decor.is_favourite }" />
              </button>
              <MEditorImage
                :small-image-link="decor.small_image"
                :original-photo-link="decor.link"
                @dragstart="setDroppedPhoto"
                @dragend="setDroppedPhoto(undefined)"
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

.decor-type__tags {
  display: flex;
  flex-wrap: wrap;
  gap: rem(4px);
  margin-bottom: rem(32px);
}

.decor-type__tag {
  min-width: rem(78px);
}

.decor {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.decor-list {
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

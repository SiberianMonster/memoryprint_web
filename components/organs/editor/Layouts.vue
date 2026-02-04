<script setup lang="ts">
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import ATag from '~/components/atoms/Tag.vue'
import MAccordion from '~/components/molecules/accordion/CustomAccordion.vue'
import AIconHeart from '~/components/atoms/icons/Heart.vue'
import AIconLayouts from '~/components/atoms/icons/Layouts.vue'
import AIconTrashOutline from '~/components/atoms/icons/TrashOutline.vue'
import AIconFavorites from '~/components/atoms/icons/Favorites.vue'
import MPaginationList from '~/components/molecules/pagination/PaginationList.vue'
import RSelectQuantityPhoto from '~/components/organs/modals/SelectQuantityPhoto.vue'
import { LAYOUTS_PER_PAGE, useLayoutsStore } from '~/store/layouts'
import { closeModal, openModal } from 'jenesius-vue-modal'
import { CanvasData } from '~/static/types/editor'
import { BookSize, BookVariantType } from '~/static/enums/book'
import MEditorImage from '~/components/molecules/EditorImage.vue'

enum AccordionType {
  Favorites = 1,
  Base = 2,
}

interface Props {
  size: BookSize
  variant: BookVariantType
  isCoverSelected: boolean
  isAdminMode: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'create-layout', countPhotos: number): void
  (e: 'apply-layout', data: CanvasData): void
  (e: 'image-mouseover', image: HTMLImageElement, link: string): void
  (e: 'image-mouseout'): void
}>()

// todo перенести в editor когда верстка будет полностью готова
const store = useLayoutsStore()
const { bookSize, bookVariant, isCover, lists, filters } = storeToRefs(store)

const init = () => {
  bookSize.value = props.size
  bookVariant.value = props.variant
  isCover.value = props.isCoverSelected
  store.loadData()
}

watch(() => {
  return props.isCoverSelected
}, (newValue, oldValue) => {
  if (newValue !== oldValue) {
    isCover.value = newValue
    store.loadData()
  }
})

const baseCountPages = computed(() => {
  const count = Math.ceil(lists.value.base.countAll / LAYOUTS_PER_PAGE)
  return count === 0 ? 1 : count
})
const favouritesCountPages = computed(() => {
  const count = Math.ceil(lists.value.favourites.countAll / LAYOUTS_PER_PAGE)
  return count === 0 ? 1 : count
})

const changeCountImages = (count: number) => {
  if (count === filters.value.count_images) {
    store.setFilter({ count_images: undefined })
  } else {
    store.setFilter({ count_images: count })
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
const deleteLayout = (id: number) => {
  if (props.isAdminMode) {
    store.deleteLayout(id)
  }
}
const toggleFavorite = (id: number, isFavourite: boolean) => {
  if (isFavourite) {
    store.removeLayoutFromFavourite(id)
  } else {
    store.addLayoutToFavourite(id)
  }
}
const createLayout = async () => {
  if (props.isAdminMode) {
    const modal = await openModal(RSelectQuantityPhoto)
    modal.on('create', (countPhotos: number) => {
      emit('create-layout', countPhotos)
      closeModal()
    })
  }
}
const applyLayout = (data: CanvasData) => {
  emit('apply-layout', data)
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
  <div class="layouts">
    <div class="pt-32 px-16">
      <h6 class="p-xl color-main-primary mb-32">
        Макеты
      </h6>

      <p class="mb-16">
        Количество фотографий
      </p>

      <div class="tags-container mb-32 gap-4">
        <ATag
          v-for="countImages in 6"
          :key="countImages"
          :value="countImages.toString()"
          :is-selected="countImages === filters.count_images"
          @click="changeCountImages(countImages)"
          class="p-lg"
        />
      </div>

      <AButton
        v-if="isAdminMode"
        :button-style="ButtonStyle.OutlinePrimary"
        class="mb-32 w-100"
        @click="createLayout"
      >
        Сохранить шаблон
      </AButton>
    </div>

    <div class="hr" />

    <div class="scroll-area scrollbar-sm">
      <MAccordion
        title="Избранные"
        :count="lists.favourites.countAll"
        :is-open="activeAccordion === AccordionType.Favorites"
        @click="toggleAccordion(AccordionType.Favorites)"
      >
        <template #icon>
          <AIconHeart class="icon-size-16" />
        </template>
        <template #body>
          <div class="layouts-list">
            <div
              v-for="layout in lists.favourites.layouts"
              :key="layout.layout_id"
              class="layouts-list__item"
            >
              <button
                @click="toggleFavorite(layout.layout_id, layout.is_favourite)"
                class="button-favorite"
              >
                <AIconFavorites class="favorites" />
              </button>
              <MEditorImage
                :small-image-link="layout.link"
                :original-photo-link="layout.link"
                alt="Макет"
                @image-click="applyLayout(layout.data)"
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
        title="Базовые"
        :count="lists.base.countAll"
        :is-open="activeAccordion === AccordionType.Base"
        @click="toggleAccordion(AccordionType.Base)"
      >
        <template #icon>
          <AIconLayouts class="icon-size-16" />
        </template>
        <template #body>
          <div class="layouts-list">
            <div
              v-for="layout in lists.base.layouts"
              :key="layout.layout_id"
              class="layouts-list__item"
            >
              <button
                v-if="isAdminMode"
                @click="deleteLayout(layout.layout_id)"
                class="button-delete"
              >
                <AIconTrashOutline />
              </button>
              <button
                @click="toggleFavorite(layout.layout_id, layout.is_favourite)"
                class="button-favorite"
              >
                <AIconFavorites :class="{ 'favorites': layout.is_favourite }" />
              </button>
              <MEditorImage
                :small-image-link="layout.link"
                :original-photo-link="layout.link"
                alt="Макет"
                @image-click="applyLayout(layout.data)"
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

.layouts {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.tags-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, rem(56px));
}

.layouts-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: rem(7px);

  &__item {
    position: relative;
    @include border-radius(5px);
    overflow: hidden;

    @media (any-hover: hover) {
      &:hover {
        & button {
          visibility: visible;
          opacity: 1;
        }
      }
    }

    .button-delete {
      left: 8px;
    }

    .button-favorite {
      right: 8px;
      color: $color-text-secondary;
    }

    button {
      position: absolute;
      visibility: hidden;
      opacity: 0;
      top: 8px;
      width: rem(24px);
      height: rem(24px);
      transition: .2s ease-in-out;

      @media (any-hover: hover) {
        &:hover {
          color: $color-main-primary;
        }
      }
    }

    img {
      width: 100%;
      // aspect-ratio: 119 / 123;
      object-fit: cover;
    }

    .favorites {
      color: $color-main-primary;
    }
  }

  // & img {
  //   width: rem(118px);
  //   aspect-ratio: 119 / 123;
  //   object-fit: cover;
  //   cursor: pointer;

  //   &:first-child {
  //     box-shadow: $box-shadow-1;
  //   }
  // }
}
</style>

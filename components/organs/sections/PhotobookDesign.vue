<script lang="ts" setup>
import MPreviewCanvas from '~/components/molecules/PreviewCanvas.vue'
import ATag from '~/components/atoms/Tag.vue'
import { TagSize } from '~/static/enums/components/tag'
import MPagination from '~/components/molecules/pagination/PaginationList2.vue'
import AIconDownload from '~/components/atoms/icons/Download2.vue'
import AIconEye from '~/components/atoms/icons/Eye.vue'
import {
  BookSize,
  BookVariantType,
  PageType,
  BookTemplateCategory,
  BookTemplateCategoryImagePath,
  BookTemplateCategoryLabels,
} from '~/static/enums/book'
import { BookTemplate } from '~/static/types/book'
import AImageLoader from '~/components/atoms/forms/ImageLoader.vue'
import { CanvasData, ObjectData, PagesParameters } from '~/static/types/editor'
import { ObjectType } from '~/static/enums/editor'
import { JsonParseWithUndefined, JsonStringifyWithUndefined } from '~/utils/Helpers'

const config = useRuntimeConfig()

interface Props {
  size: BookSize
  templates: BookTemplate[]
  numberElementsPerPage: number
  countByCategory: number
  selectedCategory: BookTemplateCategory | null
}

const props = withDefaults(defineProps<Props>(), {
  selectedCategory: null,
})

const emit = defineEmits<{
  (e: 'selectTemplateId', val: number | null): void
  (e: 'selectCategory', val: BookTemplateCategory | null): void
  (e: 'loadTemplatesByOffset', offset: number): void
}>()

const defaultImagePath = '/images/cat_all.jpg'
const selectedPaginationPage = ref(1)

const loadedCustomImage = ref(false)
const imageUrl = ref(defaultImagePath)

const isPreviewHoverMode = ref(false)
const isPreviewLoaded = ref(false)
const selectedTemplateId = ref<number | null>(null)

const canvasContainerWidth = ref(600)
const canvasContainerHeight = ref(480)

const canvasBox: Ref<HTMLElement | null> = ref(null)
const previewCanvas: Ref = ref(null)

const pageCount = computed(() => {
  return Math.ceil(props.countByCategory / props.numberElementsPerPage)
})

const frontPageParams = computed(() => {
  return PagesParameters[props.size][BookVariantType.Premium][PageType.Front]
})

const aspectRatio = computed(() => {
  return frontPageParams.value.width + ' / ' + frontPageParams.value.height
})

const selectPage = (val: number) => {
  selectedPaginationPage.value = val
  emit('loadTemplatesByOffset', (val - 1) * props.numberElementsPerPage)
}

const selectCategory = (val: BookTemplateCategory | null) => {
  emit('selectCategory', val)
  setDefaultImage(val)
}

const handleImageChange = (fileList: FileList) => {
  if (!fileList[0].type.includes('image/')) {
    return
  }
  imageUrl.value = URL.createObjectURL(fileList[0])
  loadedCustomImage.value = true
  if (selectedTemplateId.value !== null) {
    previewTemplate(props.templates.find((template) => {
      return template.template_id === selectedTemplateId.value
    }) ?? null)
  }
}

const previewTemplate = async (template: BookTemplate | null) => {
  isPreviewHoverMode.value = true
  isPreviewLoaded.value = false
  selectedTemplateId.value = template?.template_id ?? null

  const page = template?.front_page
  if (page !== undefined && page.data !== null) {
    if (canvasBox.value !== null) {
      canvasContainerWidth.value = canvasBox.value.clientWidth
      canvasContainerHeight.value = canvasBox.value.clientHeight
      await nextTick(() => {
        if (previewCanvas.value !== null) {
          previewCanvas.value.resetCanvasZoom()
        }
      })
    }

    const data: CanvasData = JSON.parse(page.data)
    const objectData: ObjectData | undefined = data.objects.find((obj: ObjectData) => {
      return obj.type === ObjectType.Photo
    })
    if (objectData !== undefined && previewCanvas.value !== null) {
      const newData = JsonParseWithUndefined(objectData.data)
      newData.imageUrl = imageUrl.value
      objectData.data = JsonStringifyWithUndefined(newData)
      previewCanvas.value.initFromCanvasData(data, () => {
        isPreviewLoaded.value = true
      })
    } else {
      isPreviewHoverMode.value = false
    }
  } else {
    isPreviewHoverMode.value = false
  }
}

const setDefaultImage = (val: BookTemplateCategory | null) => {
  if (loadedCustomImage.value) {
    return
  }
  if (val === null) {
    imageUrl.value = defaultImagePath
  } else {
    imageUrl.value = BookTemplateCategoryImagePath[val] || defaultImagePath
  }
}

</script>

<template>
  <section class="photobook-design">
    <div class="container">
      <h2 class="photobook-design__title mx-auto">
        Выберите оформление на свой вкус!
      </h2>
      <div class="photobook-design__tags">
        <ATag
          value="Все"
          :is-selected="selectedCategory === null"
          :tag-size="TagSize.Large"
          @click="selectCategory(null)"
        />
        <ATag
          v-for="(category, index) in BookTemplateCategory"
          :key="index"
          :value="BookTemplateCategoryLabels[category]"
          :is-selected="selectedCategory === category"
          @click="selectCategory(category)"
          :tag-size="TagSize.Large"
        />
      </div>

      <div class="photobook-design__grid">
        <div class="grid-preview">
          <div
            ref="canvasBox"
            class="flex mx-auto photobook-design__preview"
            :style="{ 'aspect-ratio': aspectRatio }"
          >
            <template v-if="isPreviewHoverMode">
              <div
                class="canvas-container"
                :style="isPreviewLoaded ? {} : { display: 'none' }"
              >
                <ClientOnly>
                  <MPreviewCanvas
                    ref="previewCanvas"
                    :params="frontPageParams"
                    :canvas-width="frontPageParams.width"
                    :canvas-height="frontPageParams.height"
                    :container-width="canvasContainerWidth"
                    :container-height="canvasContainerHeight"
                  />
                </ClientOnly>
              </div>
              <div
                v-if="!isPreviewLoaded"
                class="loading-preview"
              >
                Обложка загружается
              </div>
            </template>
            <img
              v-else
              :src="imageUrl"
              alt="Вариант оформления"
              class="preview-default"
            >
          </div>
          <AImageLoader
            v-slot="scope"
            @change="handleImageChange"
          >
            <div class="photobook-design__link-container">
              <a
                href="#"
                class="color-main-primary photobook-design__link"
                @click.prevent="scope.loadImage"
              >
                <AIconDownload />Загрузить свое фото
              </a>
              <a
                href="#"
                class="color-main-primary photobook-design__link"
                @click.prevent="$emit('selectTemplateId', selectedTemplateId)"
              >
                <AIconEye />Предпросмотр оформления
              </a>
            </div>
          </AImageLoader>
        </div>
        <div class="grid-list">
          <div class="photobook-design__designs">
            <div>
              <div
                :style="{ 'aspect-ratio': aspectRatio }"
                class="design-image"
                @click="$emit('selectTemplateId', null)"
              >
                <img
                  v-if="size === BookSize.Horizontal"
                  src="/images/create-design-sm.webp"
                  alt="Создайте свой дизайн"
                >
                <img
                  v-else-if="size === BookSize.Vertical"
                  src="/images/create-design-portrait.webp"
                  alt="Создайте свой дизайн"
                >
                <img
                  v-else
                  src="/images/create-design-square.webp"
                  alt="Создайте свой дизайн"
                >
              </div>
              <p class="text-center">
                Создайте свой дизайн
              </p>
            </div>
            <div
              v-for="(template, index) in templates"
              :key="index"
            >
              <div
                :style="{ 'aspect-ratio': aspectRatio }"
                class="design-image"
                @click="previewTemplate(template)"
              >
                <img
                  :src="config.public.appUrl + '/imageserver/' + template.front_page.creating_image_link"
                  :alt="'creating_image_' + template.template_id"
                >
              </div>
              <p class="text-center">
                {{ template.name }}
              </p>
            </div>
          </div>
        </div>
      </div>
      <div class="photobook-design__grid">
        <div class="grid-preview" />
        <div class="grid-list flex photobook-design__pagination">
          <MPagination
            v-if="pageCount > 1"
            class="mx-auto"
            :selected-page="selectedPaginationPage"
            :count-page="pageCount"
            @select-page="selectPage"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.canvas-container {
  overflow: hidden;
}

.photobook-design {
  padding: rem(60px) 0 rem(100px);

  @include breakpoints(xl, max) {
    padding: rem(50px) 0 rem(100px);
  }

  @include breakpoints(lg, max) {
    padding: rem(40px) 0 rem(80px);
  }

  @include breakpoints(md, max) {
    padding: rem(24px) 0 rem(48px);
  }

  &__title {
    text-align: center;
    margin-bottom: rem(80px);
    color: $color-main-black;

    @include breakpoints(lg, max) {
      margin-bottom: rem(48px);
    }

    @include breakpoints(md, max) {
      max-width: rem(300px);
      margin-bottom: rem(32px);
    }

    @include breakpoints(sm, max) {
      max-width: rem(290px);
    }
  }

  &__tags {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: rem(8px);
    margin-bottom: rem(40px);

    @include breakpoints(xl, max) {
      flex-wrap: nowrap;
      overflow-x: auto;
      margin-left: rem(-20px);
      margin-right: rem(-20px);
      padding-left: rem(20px);
      padding-right: rem(20px);
      justify-content: flex-start;
    }

    @include breakpoints(md, max) {
      margin-bottom: rem(32px);
    }

    @include breakpoints(sm, max) {
      margin-bottom: rem(24px);
    }
  }

  &__preview {
    width: 100%;
    border: 8px solid $color-main-white;
    box-shadow: 0px 4px 34.5px 0px rgba(0, 0, 0, 0.1);
    aspect-ratio: 480 / 374;
    margin-bottom: rem(48px);

    @include breakpoints(xl, max) {
      margin-bottom: rem(32px);
    }
    
    @include breakpoints(md, max) {
      margin-bottom: rem(24px);
      max-width: 100%;
    }

    .preview-default {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .loading-preview {
      @extend .color-main-primary;
      @extend .head3;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      width: 100%;
      height: 100%;
      background: $pink-gradient;

      @include breakpoints(lg, max) {
        padding: 0 calc((100% - 220px) / 2);
      }
    }
  }

  &__link-container {
    text-align: center;

    @include breakpoints(xl, min) {
      display: flex;
      align-items: center;
      gap: rem(16px);
      justify-content: center;
      padding: 0 rem(50px);
    }

    @include breakpoints(md, max) {
      margin-bottom: rem(32px);
    }

    @include breakpoints(sm, max) {
      margin-bottom: rem(24px);
    }
  }

  &__link {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: rem(16px);

    @include breakpoints(xl, min) {
      width: 50%;
    }
    
    @include breakpoints(xl, max) {
      &:not(:last-child) {
        margin-bottom: rem(16px);
      }
    }
  }

  &__grid {
    @include breakpoints(md, min) {
      display: flex;
      justify-content: space-between;
    }

    .grid-preview {
      @include breakpoints(md, min) {
        width: 49%;
      }
      
      @include breakpoints(xl, min) {
        width: 55%;
      }
    }

    .grid-list {
      @include breakpoints(md, min) {
        width: 49%;
      }

      @include breakpoints(xl, min) {
        width: 41%;
      }
    }
  }

  &__designs {
    display: grid;
    gap: rem(16px) rem(20px);
    grid-template-columns: repeat(3, 1fr);
    margin-bottom: rem(24px);

    @include breakpoints(xl, max) {
      grid-template-columns: repeat(2, 1fr);
      gap: rem(24px);
      margin-bottom: rem(32px);
    }

    @include breakpoints(md, max) {
      gap: rem(20px);
    }

    .design-image {
      cursor: pointer;
      margin-bottom: rem(16px);
      outline: 4px solid $color-main-white;

      @media (any-hover: hover) {
        &:hover {
          outline-color: $color-main-primary;
          @include border-radius(7px);
        }
      }
    }

    & img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
    }

    .design-active {
      outline-color: $color-main-primary;
      @include border-radius(7px);
    }
  }

  &__pagination {
    @include breakpoints(xl, min) {
      margin-top: rem(-32px);
    }
  }
}
</style>

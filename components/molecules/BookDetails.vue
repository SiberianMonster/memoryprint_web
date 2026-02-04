<script lang="ts" setup>
import ABaseImage from '~/components/atoms/BaseImage.vue'
import {
  BookCoverTypeLabels,
  bookFormatFromSizeMap,
  BookSizeLabels,
  BookSurfaceTypePageLabels,
  BookVariantTypeLabels,
} from '~/static/enums/book'
import { OrderProject } from '~/static/types/order'

interface Props {
  aspectRatio?: string
  project: OrderProject
}

const imageSrc = computed(() => {
  if (props.project.front_page.creating_image_link !== null) {
    return props.project.front_page.creating_image_link
  }
  return ''
})
const props = withDefaults(defineProps<Props>(), {
  aspectRatio: '1 / 1',
})

</script>

<template>
  <div class="book-details">
    <div class="book-details__photo">
      <ABaseImage
        :src="imageSrc"
        :alt="project.name"
        :style="{ aspectRatio: aspectRatio }"
      />
      <div class="book-details__category">
        {{ project.name }}
      </div>
    </div>
    <div class="book-details__parameters">
      <div class="parameter-row">
        <div class="parameter-title">
          Обложка:
        </div>
        <div class="parameter-text">
          {{ BookCoverTypeLabels[project.cover] }}
        </div>
      </div>
      <div class="parameter-row">
        <div class="parameter-title">
          Формат:
        </div>
        <div class="parameter-text">
          {{ bookFormatFromSizeMap[props.project.size] }}
        </div>
      </div>
      <div class="parameter-row">
        <div class="parameter-title">
          Размер:
        </div>
        <div class="parameter-text">
          {{ BookSizeLabels[project.size] }}
        </div>
      </div>
      <div class="parameter-row">
        <div class="parameter-title">
          Переплет:
        </div>
        <div class="parameter-text">
          {{ BookVariantTypeLabels[project.variant] }} + {{ BookSurfaceTypePageLabels[project.surface] }}
        </div>
      </div>
      <div class="parameter-row">
        <div class="parameter-title">
          Кол-во страниц:
        </div>
        <div class="parameter-text">
          {{ project.count_pages }}
        </div>
      </div>
    </div>
    <div class="book-details__price">
      {{ project.base_price }}&nbsp;₽
    </div>
  </div>
</template>

<style lang="scss" scoped>
.book-details {
  display: flex;
  gap: rem(24px) rem(40px);

  @include breakpoints(md, max) {
    flex-wrap: wrap;
    gap: rem(24px) rem(32px);
  }

  @include breakpoints(sm, max) {
    flex-direction: column;
  }

  &__photo {
    width: rem(116px);
    text-align: center;

    @include breakpoints(sm, max) {
      margin: auto;
    }

    img {
      width: 100%;
      object-fit: cover;
    }
  }

  &__category {
    margin-top: rem(12px);
  }

  &__parameters {
    flex: 1;

    .parameter-row {
      display: flex;
      justify-content: space-between;
      gap: rem(16px);
      
      &:not(:last-child) {
        margin-bottom: rem(4px);
      }
    }

    .parameter-title {
      color: $color-text-third;
    }

    .parameter-text {
      text-align: right;
    }
  }

  &__price {
    @extend .p-xl;
    color: $color-main-black;
    flex: 0 0 100%;
    width: 100%;
    align-self: center;
    text-align: right;

    @include breakpoints(md, min) {
      flex: 1 1 auto;
      max-width: rem(85px);
    }
    
    @include breakpoints(lg, min) {
      max-width: rem(245px);
    }

    @include breakpoints(xl, min) {
      max-width: rem(180px);
    }
  }
}
</style>

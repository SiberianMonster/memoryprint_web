<script setup lang="ts">
import ABaseImage from '~/components/atoms/BaseImage.vue'
import RPagesDataPreview from '~/components/organs/editor/PagesDataPreview.vue'
import { Spread } from '~/static/types/book'
import { PageType } from '~/static/enums/book'
import { PageParameters } from '~/static/types/editor'

interface Props {
  params: {
    [ pageType in PageType ]: PageParameters
  }
  spinePreviewLink: string | null
  spread: Spread
  activePageId: number
  movingPageId: number | undefined
  isMovingSpread: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'loaded', pageId: number): void
  (e: 'page-mousedown', pageId: number): void
  (e: 'page-mouseup', pageId: number): void
  (e: 'page-click', pageId: number): void
  (e: 'spread-mousedown'): void
  (e: 'spread-mouseup'): void
}>()

onMounted(() => {
  if (props.spread.left.creating_image_link !== null || props.spread.left.data === null) {
    emit('loaded', props.spread.left.page_id)
  }
  if (props.spread.right && (props.spread.right.creating_image_link !== null || props.spread.right.data === null)) {
    emit('loaded', props.spread.right.page_id)
  }
})

const containerWidth = props.params[props.spread.left.type].previewWidth + 'px'
const containerHeight = props.params[props.spread.left.type].previewHeight + 'px'

const spreadMousedown = () => {
  emit('spread-mousedown')
}

const spreadMouseup = () => {
  emit('spread-mouseup')
}

const pageMousedown = (pageId: number) => {
  emit('page-mousedown', pageId)
}

const pageMouseup = (pageId: number) => {
  emit('page-mouseup', pageId)
}

const pageClick = (pageId: number) => {
  emit('page-click', pageId)
}

</script>

<template>
  <div
    v-if="spread.right !== undefined"
    :key="spread.left.page_id + '-' + spread.right.page_id"
    class="flex spread"
    :class="{ 'spread__spread_moved': isMovingSpread }"
    @mouseup="spreadMouseup"
  >
    <div
      class="hover-spread"
      @mousedown="spreadMousedown"
      @click="pageClick(spread.left.page_id)"
    />
    <div class="flex-column">
      <div
        class="pages__left pages__page"
        :class="{
          'pages__page_active': spread.left.page_id === activePageId,
          'pages__page_moved': movingPageId === spread.left.page_id,
        }"
        :style="{ 'height': params[spread.left.type].previewHeight + 2 + 'px' }"
        @mousedown="pageMousedown(spread.left.page_id)"
        @mouseup="pageMouseup(spread.left.page_id)"
        @drop="pageMouseup(spread.left.page_id)"
        @click="pageClick(spread.left.page_id)"
      >
        <ABaseImage
          v-if="spread.left.creating_image_link !== null"
          :src="spread.left.creating_image_link"
          :style="{ width: containerWidth, height: containerHeight }"
          alt="Page preview"
        />
        <ClientOnly v-else-if="spread.left.data !== null">
          <RPagesDataPreview
            :page="spread.left"
            :params="params[spread.left.type]"
            :style="{ width: containerWidth, height: containerHeight }"
            @loaded="$emit('loaded', spread.left.page_id)"
          />
        </ClientOnly>
      </div>
      <p class="pages__page-label">
        {{ spread.left.sort }}
      </p>
    </div>
    <div class="flex-column">
      <div
        class="pages__right pages__page"
        :class="{
          'pages__page_active': spread.right.page_id === activePageId,
          'pages__page_moved': movingPageId === spread.right.page_id,
        }"
        :style="{ 'height': params[spread.left.type].previewHeight + 2 + 'px' }"
        @mousedown="pageMousedown(spread.right.page_id)"
        @mouseup="pageMouseup(spread.right.page_id)"
        @drop="pageMouseup(spread.right.page_id)"
        @click="pageClick(spread.right.page_id)"
      >
        <ABaseImage
          v-if="spread.right.creating_image_link !== null"
          :src="spread.right.creating_image_link"
          :style="{ width: containerWidth, height: containerHeight }"
          alt="Page preview"
        />
        <ClientOnly v-else-if="spread.right.data !== null">
          <RPagesDataPreview
            :page="spread.right"
            :params="params[spread.right.type]"
            :style="{ width: containerWidth, height: containerHeight }"
            @loaded="$emit('loaded', spread.right.page_id)"
          />
        </ClientOnly>
      </div>
      <p class="pages__page-label">
        {{ spread.right.sort }}
      </p>
    </div>
  </div>

  <div
    v-else-if="spread.left.type === PageType.Front"
    :key="'front-' + spread.left.page_id"
    class="flex-column"
  >
    <div class="flex spread">
      <div
        class="pages__spine"
        :style="{ overflow: 'hidden', height: params[spread.left.type].previewHeight + 2 + 'px' }"
      >
        <ABaseImage
          v-if="spinePreviewLink !== null"
          :src="spinePreviewLink"
          :style="{
            'width': (83 / (params[PageType.Front].height / params[PageType.Front].previewHeight)) + 'px',
            'object-fit': 'contain',
          }"
          alt="Spine preview"
        />
      </div>
      <div
        class="pages__single-page pages__page"
        :class="{
          'pages__page_active': spread.left.page_id === activePageId,
          'pages__page_moved': movingPageId === spread.left.page_id,
        }"
        :style="{
          'cursor': movingPageId === undefined ? 'pointer' : 'not-allowed',
          'height': params[spread.left.type].previewHeight + 2 + 'px',
        }"
        @mousedown="pageMousedown(spread.left.page_id)"
        @mouseup="pageMouseup(spread.left.page_id)"
        @drop="pageMouseup(spread.left.page_id)"
        @click="pageClick(spread.left.page_id)"
      >
        <ABaseImage
          v-if="spread.left.creating_image_link !== null"
          :src="spread.left.creating_image_link"
          :style="{ width: containerWidth, height: containerHeight }"
          alt="Page preview"
        />
        <ClientOnly v-else-if="spread.left.data !== null">
          <RPagesDataPreview
            :page="spread.left"
            :params="params[spread.left.type]"
            :style="{ width: containerWidth, height: containerHeight }"
            @loaded="$emit('loaded', spread.left.page_id)"
          />
        </ClientOnly>
      </div>
    </div>
    <p class="pages__page-label">
      Передняя обложка
    </p>
  </div>

  <div
    v-else-if="spread.left.sort === 1"
    :key="'first-' + spread.left.page_id"
    class="flex spread"
    @mouseup="spreadMouseup"
  >
    <div class="flex-column">
      <div
        class="pages__left pages__page"
        @click="pageClick(spread.left.page_id)"
        :style="{
          'cursor': movingPageId === undefined ? 'auto' : 'not-allowed',
          'height': params[spread.left.type].previewHeight + 2 + 'px',
        }"
      />
      <p class="pages__page-label">
        Внутренняя обложка
      </p>
    </div>
    <div class="flex-column">
      <div
        class="pages__right pages__page"
        :class="{
          'pages__page_active': spread.left.page_id === activePageId,
          'pages__page_moved': movingPageId === spread.left.page_id,
        }"
        :style="{ 'height': params[spread.left.type].previewHeight + 2 + 'px' }"
        @mousedown="pageMousedown(spread.left.page_id)"
        @mouseup="pageMouseup(spread.left.page_id)"
        @drop="pageMouseup(spread.left.page_id)"
        @click="pageClick(spread.left.page_id)"
      >
        <ABaseImage
          v-if="spread.left.creating_image_link !== null"
          :src="spread.left.creating_image_link"
          :style="{ width: containerWidth, height: containerHeight }"
          alt="Page preview"
        />
        <ClientOnly v-else-if="spread.left.data !== null">
          <RPagesDataPreview
            :page="spread.left"
            :params="params[spread.left.type]"
            :style="{ width: containerWidth, height: containerHeight }"
            @loaded="$emit('loaded', spread.left.page_id)"
          />
        </ClientOnly>
      </div>
      <p class="pages__page-label">
        1
      </p>
    </div>
  </div>

  <div
    v-else-if="spread.left.type === PageType.Back"
    :key="'back-' + spread.left.page_id"
    class="flex-column"
  >
    <div
      class="pages__single-page pages__page"
      :class="{
        'pages__page_active': spread.left.page_id === activePageId,
        'pages__page_moved': movingPageId === spread.left.page_id,
      }"
      :style="{
        'cursor': movingPageId === undefined ? 'pointer' : 'not-allowed',
        'height': params[spread.left.type].previewHeight + 2 + 'px',
      }"
      @mousedown="pageMousedown(spread.left.page_id)"
      @mouseup="pageMouseup(spread.left.page_id)"
      @drop="pageMouseup(spread.left.page_id)"
      @click="pageClick(spread.left.page_id)"
    >
      <ABaseImage
        v-if="spread.left.creating_image_link !== null"
        :src="spread.left.creating_image_link"
        :style="{ width: containerWidth, height: containerHeight }"
        alt="Page preview"
      />
      <ClientOnly v-else-if="spread.left.data !== null">
        <RPagesDataPreview
          :page="spread.left"
          :params="params[spread.left.type]"
          :style="{ width: containerWidth, height: containerHeight }"
          @loaded="$emit('loaded', spread.left.page_id)"
        />
      </ClientOnly>
    </div>
    <p class="pages__page-label">
      Задняя обложка
    </p>
  </div>
</template>

<style scoped lang="scss">
.gluing {
  z-index: 6;
  position: absolute;
  left: calc(50% - 4px);
  width: rem(7px);
  height: 100%;
  background-color: rgba(192, 23, 81, 0.2);

  &__text {
    position: absolute;
    top: 0;
    left: 0;
    padding: rem(8px);
    width: 100%;
    height: rem(35px);
    background: $color-main-primary;
    text-align: center;
    @extend .p-lg;
    color: $color-main-white;
  }
}

.editor {
  display: flex;
  height: calc(100vh - 97px);
}

.tabs {
  display: flex;
  flex-direction: column;
  width: rem(101px);
  height: 100%;
  border-right: 1px solid $color-border;
  background-color: $color-background-1;
}

.tab-content {
  position: relative;
  height: 100%;
  min-width: rem(276px);
  border-right: 1px solid $color-border;

  &__close {
    position: absolute;
    display: flex;
    top: 32px;
    right: 16px;
    align-items: center;
    justify-content: center;
    width: rem(24px);
    height: rem(24px);
    border: none;
    color: $color-text-secondary;
    background-color: $color-main-white;
    transition: all 0.2s ease-in-out;

    @media (any-hover: hover) {
      &:hover {
        color: $color-main-primary;
      }
    }
  }
}

.delimiter {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: rem(4px);
  width: rem(20px);
  height: 100%;
  cursor: col-resize;

  &__item {
    width: rem(2px);
    height: rem(24px);
    background-color: $color-main-primary;
  }
}

.book-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  height: 100%;
  padding: rem(55px);
  background-color: $color-background-1;
  overflow: hidden;
  position: relative;

  @media (min-width: 1200px) and (max-width: 1919px) {
    overflow-x: auto;
    align-items: flex-start;
  }

  &__nav {
    display: flex;
    justify-content: space-between;
    gap: rem(32px);
    width: 100%;
    max-width: rem(1205px);
    margin-bottom: rem(16px);

    .pop-up {
      position: absolute;
      z-index: 6;
      display: none;
      flex-direction: column;
      gap: rem(16px);
      bottom: -4px;
      right: 0;
      transform: translateY(80%);
      padding: rem(10px) rem(22px);
      @include border-radius(5px);
      border: 1px solid $color-text-secondary;
      background-color: $color-main-white;
      opacity: 0;
      visibility: hidden;
      transition: all 0.2s ease-in-out;

      &_open {
        display: flex;
        opacity: 1;
        visibility: visible;
        transform: translateY(100%);
        transition: all 0.2s ease-in-out;
      }
    }
  }
}

.book {
  display: flex;
  position: relative;
  justify-content: center;
  max-height: rem(612px);

  &__page {
    width: 50%;
    height: 100%;
    position: relative;
    background-color: $color-main-white;

    .canvas-container {
      height: 100%;
      overflow: hidden;
      position: relative;
      z-index: 5;
    }

    &::before {
      position: absolute;
      display: none;
      content: "";
      top: -3px;
      left: -3px;
      right: -3px;
      bottom: -3px;
      border: 3px solid $color-main-primary;
      @include border-radius(3px);
    }
  }

  &__left {
    box-shadow: $box-shadow-2;
    position: relative;

    &::after {
      content: "";
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      border-right: 1px solid $color-border;
      z-index: 1;
    }

    &.book__page_active {
      &::before {
        display: block;
        border-right: none;
        right: 0;
      }
    }
  }

  &__right {
    box-shadow: $box-shadow-3;

    &.book__page_active {
      &::before {
        display: block;
        border-left: none;
        left: 0;
      }
    }
  }

  &__single-page {
    box-shadow: $box-shadow-1;

    &.book__page_active {
      &::before {
        display: block;
      }
    }
  }

  &__spine {
    width: rem(30px);
    height: 100%;
    margin-right: rem(8px);
    background-color: $color-main-white;
    box-shadow: $box-shadow-1;
  }

  &__pagination {
    z-index: 6;
    position: absolute;
    bottom: 0;
    transform: translateY(calc(100% + rem(24px)));
  }
}

.pages {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: rem(16px);
  margin-left: auto;
  padding: rem(27px) rem(17px) rem(27px) rem(27px);
  width: rem(200px);
  height: 100%;
  border-left: 1px solid $color-border;
  overflow-y: auto;
  overflow-x: hidden;
  background-color: $color-background-1;
  -ms-user-select: none;
  user-select: none;

  .spread {
    position: relative;

    .hover-spread {
      z-index: 1;
      width: rem(15px);
      height: rem(74px);
      position: absolute;
      left: calc(rem(74px) - rem(15px) / 2);
      cursor: grab;
    }

    &__spread_moved {
      .pages__page {
        border: 1px solid $color-main-primary;
      }
    }
  }

  &__moving_page {
    .hover-spread {
      cursor: grabbing;
    }

    .pages__page {
      cursor: grabbing;

      &:hover {
        border: 1px solid $color-main-primary;
      }
    }
  }

  &__moving_spread {
    .spread {
      .pages__page, .hover-spread {
        cursor: grabbing;
      }

      &:hover:not(.spread__spread_moved) {
        border-bottom: 1px solid $color-main-primary;
      }
    }
  }

  &__page_moved {
    border: 1px solid $color-main-primary;
  }

  &__page-label {
    @extend .p-sm;
    width: rem(73px);
    text-align: center;
  }

  &__page {
    width: rem(73px);
    margin-bottom: rem(6px);
    position: relative;
    background-color: $color-main-white;
    cursor: grab;
    overflow: hidden;
    border: 1px solid transparent;

    img {
      width: rem(73px);
      height: rem(74px);
    }
  }

  &__left {
    box-shadow: 0px 1.2px 2.8px 0px rgba(173, 173, 173, 0.1),
      0px 5.1px 5.1px 0px rgba(173, 173, 173, 0.09),
      0px 11.5px 6.9px 0px rgba(173, 173, 173, 0.05),
      0px 20.5px 8.2px 0px rgba(173, 173, 173, 0.01),
      0px 32px 8.9px 0px rgba(173, 173, 173, 0),
      -12.1px 0px 8.5px -8.6px rgba(173, 173, 173, 0.17) inset;

    &.pages__page_active {
      border-color: $color-main-primary;
      border-right: none;
    }
  }

  &__right,
  &__single-page,
  &__spine {
    box-shadow: 0px 1.2px 2.8px 0px rgba(173, 173, 173, 0.1),
      0px 5.1px 5.1px 0px rgba(173, 173, 173, 0.09),
      0px 11.5px 6.9px 0px rgba(173, 173, 173, 0.05),
      0px 20.5px 8.2px 0px rgba(173, 173, 173, 0.01),
      0px 32px 8.9px 0px rgba(173, 173, 173, 0);
  }

  &__right {
    &.pages__page_active {
      border-color: $color-main-primary;
      border-left: none;
    }
  }

  &__single-page {
    &.pages__page_active {
      border-color: $color-main-primary;
    }
  }

  &__spine {
    // width: rem(3px);
    height: calc(100% - rem(6px));
    margin-left: auto;
    margin-right: rem(2px);
    background-color: $color-main-white;
  }
}

.popup-container {
  display: flex;
  flex-direction: column;
  gap: rem(8px);
  position: fixed;
  bottom: 77px;
  right: 60px;
  z-index: 1000;
}

.custom-link {
  &:disabled {
    color: $color-text-secondary;
    pointer-events: none;
  }
}
</style>

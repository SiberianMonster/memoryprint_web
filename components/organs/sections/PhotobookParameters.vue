<script lang="ts" setup>
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import AIconHelp from '~/components/atoms/icons/Help.vue'
import MToolTippy from '~/components/molecules/ToolTippy.vue'
import {
  BookCoverType,
  BookCoverTypeLabels,
  BookFormat,
  bookFormatFromSizeMap,
  BookFormatLabels,
  BookSize,
  BookSizeLabels,
  BookSurfaceType,
  BookVariantType,
  BookVariantTypeLabels,
  BookSurfaceTypeLabels,
} from "~/static/enums/book"
import { PreliminaryBookConfig } from "~/static/types/book"
import { Colors } from '~/store/leather'
import { Prices } from '~/static/types/book'

interface Props {
  config: PreliminaryBookConfig
  colors: Colors[]
  prices: Prices
}

const props = defineProps<Props>()

const localConfig = ref({ ...props.config })

const emit = defineEmits<{
  (e: 'apply-config', val: PreliminaryBookConfig): void
}>()

const bookFormat = computed(() => {
  return bookFormatFromSizeMap[localConfig.value.size]
})

const isSquareFormat = computed(() => {
  return bookFormat.value === BookFormat.Square
})

const isHorizontalFormat = computed(() => {
  return bookFormat.value === BookFormat.Horizontal
})

const isVerticalFormat = computed(() => {
  return bookFormat.value === BookFormat.Vertical
})

const selectBinding = (variant: BookVariantType, surface: BookSurfaceType) => {
  localConfig.value.variant = variant
  localConfig.value.surface = surface
}

watch(
  () => {
    return isHorizontalFormat.value
  },
  () => {
    if (localConfig.value.variant === BookVariantType.Standard && localConfig.value.surface === BookSurfaceType.Gloss) {
      selectBinding(BookVariantType.Premium, BookSurfaceType.Gloss)
    }
  }
)

watch(
  () => {
    return props.config
  },
  (val) => {
    localConfig.value = { ...val }
  }
)
watch(
  () => {
    return localConfig.value.cover
  },
  (value) => {
    if (value === BookCoverType.Hard) {
      localConfig.value.leatherId = null
    } else {
      localConfig.value.leatherId = props.colors[0]?.id ?? null
    }
  }
)
</script>

<template>
  <section class="photobook-parameters">
    <div class="container">
      <h2 class="photobook-parameters__title">
        Параметры фотокниги
      </h2>
      <p class="photobook-parameters__subtitle p-lg">
        Пожалуйста, выберите подходящие параметры. После начала работы над фотокнигой у вас не будет возможности их
        изменить
      </p>
      <div class="photobook-parameters__filter">
        <div class="photobook-parameters__grid">
          <div class="photobook-parameters__grid-item">
            <div class="grid-item grid-item_square">
              <div class="grid-item__title p-xl">
                Формат
              </div>
              <ul class="grid-item__list">
                <li>
                  <div
                    class="grid-item__box"
                    :class="{ 'grid-item__box_full-active': isSquareFormat}"
                    @click="localConfig.size = BookSize.SmallSquare"
                  >
                    <div class="pic" />
                  </div>
                  <div class="p-lg">
                    {{ BookFormatLabels[BookFormat.Square] }}
                  </div>
                </li>
                <li>
                  <div
                    class="grid-item__box"
                    :class="{ 'grid-item__box_full-active': isHorizontalFormat} "
                    @click="localConfig.size = BookSize.Horizontal"
                  >
                    <div class="pic pic_panorama" />
                  </div>
                  <div class="p-lg">
                    {{ BookFormatLabels[BookFormat.Horizontal] }}
                  </div>
                </li>
                <li>
                  <div
                    class="grid-item__box"
                    :class="{ 'grid-item__box_full-active': isVerticalFormat}"
                    @click="localConfig.size = BookSize.Vertical"
                  >
                    <div class="pic pic_portrait" />
                  </div>
                  <div class="p-lg">
                    {{ BookFormatLabels[BookFormat.Vertical] }}
                  </div>
                </li>
              </ul>
            </div>
          </div>
          <div class="photobook-parameters__grid-item">
            <div class="grid-item grid-item_square">
              <div class="grid-item__title p-xl">
                Размер
              </div>
              <ul class="grid-item__list">
                <template v-if="isSquareFormat">
                  <li>
                    <div
                      class="grid-item__box"
                      :class=" { 'grid-item__box_full-active': localConfig.size === BookSize.SmallSquare}"
                      @click="localConfig.size = BookSize.SmallSquare"
                    >
                      <div class="pic pic_size-20" />
                    </div>
                    <div class="p-lg">
                      {{ BookSizeLabels[BookSize.SmallSquare] }}
                    </div>
                  </li>
                  <li>
                    <div
                      class="grid-item__box"
                      :class=" { 'grid-item__box_full-active': localConfig.size === BookSize.Square}"
                      @click="localConfig.size = BookSize.Square"
                    >
                      <div class="pic pic_size-25" />
                    </div>
                    <div class="p-lg">
                      {{ BookSizeLabels[BookSize.Square] }}
                    </div>
                  </li>
                </template>
                <template v-else-if="isHorizontalFormat">
                  <li>
                    <div
                      class="grid-item__box"
                      :class=" { 'grid-item__box_full-active': localConfig.size === BookSize.Horizontal}"
                      @click="localConfig.size = BookSize.Horizontal"
                    >
                      <div class="pic pic_size-30_21" />
                    </div>
                    <div class="p-lg">
                      {{ BookSizeLabels[BookSize.Horizontal] }}
                    </div>
                  </li>
                </template>
                <template v-else-if="isVerticalFormat">
                  <li>
                    <div
                      class="grid-item__box"
                      :class=" { 'grid-item__box_full-active': localConfig.size === BookSize.Vertical}"
                      @click="localConfig.size = BookSize.Vertical"
                    >
                      <div class="pic pic_size-21_30" />
                    </div>
                    <div class="p-lg">
                      {{ BookSizeLabels[BookSize.Vertical] }}
                    </div>
                  </li>
                </template>
              </ul>
            </div>
          </div>
          <div class="photobook-parameters__grid-item">
            <div class="grid-item grid-item_square">
              <div class="grid-item__title grid-item__title_help p-xl">
                Обложка
                <MToolTippy
                  placement="bottom-start"
                  :max-width="187"
                >
                  <template #content>
                    Во время оформления заказа вы сможете выбрать цвет кожаной обложки из ассортимента
                  </template>
                  <template #default>
                    <AIconHelp class="ml-4" />
                  </template>
                </MToolTippy>
              </div>
              <ul class="grid-item__list">
                <li>
                  <div
                    class="grid-item__box grid-item__box_img "
                    :class="{ 'grid-item__box_border-active': localConfig.cover === BookCoverType.Hard }"
                    @click="localConfig.cover = BookCoverType.Hard"
                  >
                    <img
                      src="/images/cover_1.webp"
                      alt="1"
                    >
                  </div>
                  <div class="p-lg">
                    {{ BookCoverTypeLabels[BookCoverType.Hard] }}
                  </div>
                </li>
                <li class="grid-item__choice-colors">
                  <div>
                    <div
                      class="grid-item__box grid-item__box_img "
                      :class="{ 'grid-item__box_border-active': localConfig.cover === BookCoverType.Leatherette }"
                      @click="localConfig.cover = BookCoverType.Leatherette"
                    >
                      <img
                        src="/images/cover_2.webp"
                        alt="2"
                      >
                    </div>
                    <div class="p-lg">
                      {{ BookCoverTypeLabels[BookCoverType.Leatherette] }}
                    </div>
                  </div>
                  <div
                    v-show="localConfig.cover === BookCoverType.Leatherette"
                    class="colors-list"
                  >
                    <button
                      class="colors-list__item color-brown"
                      v-for="color in colors"
                      :key="color.id"
                      :class="{'color-active': localConfig.leatherId === color.id}"
                      :style="{background: color.hex_code}"
                      @click="localConfig.leatherId = color.id"
                    />
                  </div>
                </li>
              </ul>
            </div>
          </div>
          <div class="photobook-parameters__grid-item">
            <div class="grid-item grid-item_rect">
              <div class="grid-item__title grid-item__title_help p-xl">
                Переплёт
                <MToolTippy
                  placement="bottom-start"
                  :max-width="279"
                >
                  <template #content>
                    FlexBind – цифровая печать<br>
                    Premium – печать химическим способом на фотобумаге<br>
                    Fujicolor с максимальным разрешением
                  </template>
                  <template #default>
                    <AIconHelp class="ml-4" />
                  </template>
                </MToolTippy>
              </div>
              <ul class="grid-item__list">
                <li v-if="isVerticalFormat || isSquareFormat">
                  <div
                    class="grid-item__box grid-item__box_img"
                    :class="{ 'grid-item__box_border-active':
                      localConfig.variant === BookVariantType.Standard &&
                      localConfig.surface === BookSurfaceType.Gloss }"
                    @click="selectBinding(BookVariantType.Standard, BookSurfaceType.Gloss)"
                  >
                    <img
                      src="/images/binding-1.webp"
                      alt="1"
                    >
                  </div>
                  <div class="p-lg">
                    {{ BookVariantTypeLabels[BookVariantType.Standard] }} +<br>
                    {{ BookSurfaceTypeLabels[BookSurfaceType.Gloss] }} бумага
                  </div>
                </li>
                <li>
                  <div
                    class="grid-item__box grid-item__box_img"
                    :class="{ 'grid-item__box_border-active':
                      localConfig.variant === BookVariantType.Premium &&
                      localConfig.surface === BookSurfaceType.Gloss }"
                    @click="selectBinding(BookVariantType.Premium, BookSurfaceType.Gloss)"
                  >
                    <img
                      src="/images/binding-2.webp"
                      alt="2"
                    >
                  </div>
                  <div class="p-lg">
                    <div class="p-lg">
                      {{ BookVariantTypeLabels[BookVariantType.Premium] }} +<br>
                      {{ BookSurfaceTypeLabels[BookSurfaceType.Gloss] }} бумага
                    </div>
                  </div>
                </li>
                <li>
                  <div
                    class="grid-item__box grid-item__box_img"
                    :class="{ 'grid-item__box_border-active':
                      localConfig.variant === BookVariantType.Premium &&
                      localConfig.surface === BookSurfaceType.Matte }"
                    @click="selectBinding(BookVariantType.Premium, BookSurfaceType.Matte)"
                  >
                    <img
                      src="/images/binding-3.webp"
                      alt="2"
                    >
                  </div>
                  <div class="p-lg">
                    {{ BookVariantTypeLabels[BookVariantType.Premium] }} +<br>
                    {{ BookSurfaceTypeLabels[BookSurfaceType.Matte] }} бумага
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
        <div class="photobook-parameters__details">
          <div class="details-top">
            <div class="details-row">
              <div class="details-row__title p-lg">
                Формат:
              </div>
              <div class="details-row__desc">
                {{ BookFormatLabels[bookFormat] }}
              </div>
            </div>
            <div class="details-row">
              <div class="details-row__title p-lg">
                Размер:
              </div>
              <div class="details-row__desc">
                {{ BookSizeLabels[localConfig.size] }}
              </div>
            </div>
            <div class="details-row">
              <div class="details-row__title p-lg">
                Обложка:
              </div>
              <div class="details-row__desc">
                {{ BookCoverTypeLabels[localConfig.cover] }}
              </div>
            </div>
            <div class="details-row">
              <div class="details-row__title p-lg">
                Переплет:
              </div>
              <div class="details-row__desc">
                {{ BookVariantTypeLabels[localConfig.variant] }} + {{ BookSurfaceTypeLabels[localConfig.surface] }}
                бумага
              </div>
            </div>
          </div>
          <div class="details-bottom">
            <div class="flex-center mb-24">
              <div class="details-bottom__price head3">
                <!-- eslint-disable-next-line max-len -->
                {{ prices[localConfig.size][localConfig.variant][localConfig.cover][localConfig.surface].base_price }}&nbsp;₽
              </div>
              <p class="color-text-primary p-md">
                (за 20 страниц, +
                {{ prices[localConfig.size][localConfig.variant][localConfig.cover][localConfig.surface].extra_page }}
                ₽ за дополнительный разворот)
              </p>
            </div>
            <AButton
              class="w-100"
              @click="emit('apply-config', localConfig)"
            >
              Выбрать дизайн
            </AButton>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.photobook-parameters {
  padding: rem(60px) 0;

  @include breakpoints(xl, max) {
    padding: rem(50px) 0;
  }

  @include breakpoints(lg, max) {
    padding: rem(40px) 0;
  }

  @include breakpoints(md, max) {
    padding: rem(24px) 0;
  }

  &__title {
    color: $color-main-black;
    text-align: center;
    margin-bottom: rem(48px);

    @include breakpoints(md, max) {
      margin-bottom: rem(32px);
    }
  }

  &__subtitle {
    text-align: center;
    max-width: rem(794px);
    margin: auto;
    margin-bottom: rem(40px);

    @include breakpoints(lg, max) {
      max-width: rem(520px);
    }

    @include breakpoints(md, max) {
      margin-bottom: rem(24px);
    }
  }

  &__filter {
    @include breakpoints(xl, min) {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: rem(75px);
    }
  }

  &__grid {
    display: grid;
    grid-template-columns: auto;
    gap: 24px;

    @include breakpoints(sm, min) {
      gap: rem(32px);
    }

    @include breakpoints(md, min) {
      grid-template-columns: repeat(4, 1fr);
      gap: rem(24px);
    }

    @include breakpoints(lg, min) {
      gap: rem(80px);
    }

    @include breakpoints(xl, min) {
      width: rem(696px);
    }
  }

  &__details {
    background: $color-background-2;
    @include border-radius(20px);
    width: 100%;
    padding: rem(40px);

    @include breakpoints(xl, max) {
      display: flex;
      align-items: center;
      gap: rem(24px);
      margin-top: rem(16px);
    }

    @include breakpoints(lg, max) {
      margin-top: rem(8px);
    }

    @include breakpoints(md, max) {
      flex-direction: column;
      align-items: flex-start;
      gap: 0;
      padding: rem(24px);
      margin-top: rem(40px);
    }

    @include breakpoints(sm, max) {
      margin-top: rem(32px);
    }

    .details-row {
      display: flex;
      align-items: baseline;
      margin-bottom: rem(24px);

      &:last-child {
        @include breakpoints(xl, max) {
          margin-bottom: 0;
        }

        @include breakpoints(md, max) {
          margin-bottom: rem(24px);
        }
      }

      &__title {
        width: rem(140px);
        color: $color-main-black;
      }

      &__desc {
        flex: 1;
        color: $color-text-primary;
      }
    }

    .details-top {
      @include breakpoints(xl, max) {
        width: 50%;
      }

      @include breakpoints(lg, max) {
        width: 100%;
      }
    }

    .details-bottom {
      @include breakpoints(xl, min) {
        border-top: 1px solid $color-border;
        padding: 24px 0 0;
      }

      @include breakpoints(md, max) {
        border-top: 1px solid $color-border;
        padding: 24px 0 0;
      }

      @extend .details-top;

      &__price {
        color: $color-main-black;
        margin-right: rem(32px);
      }
    }
  }

  &__grid-item {
    $s-square: rem(100px);
    $s-rect: rem(156px);
    color: $color-main-black;

    @include breakpoints(md, min) {
      justify-self: center;
    }

    .grid-item {
      &_square {
        text-align: center;

        @include breakpoints(md, min) {
          width: $s-square;
        }

        .grid-item {
          &__list {
            li {
              max-width: $s-square;
              width: 100%;

              &.grid-item__choice-colors {
                @include breakpoints(md, max) {
                  display: flex;
                  align-items: flex-start;
                  justify-content: space-between;
                  gap: rem(12px);
                  max-width: rem(208px);
                }
              }

              @media (any-hover: hover) {
                &:hover {
                  .grid-item__box {
                    background: $color-main-primary;

                    .pic {
                      border-color: $color-main-white;

                      &::after {
                        background-color: $color-main-white;
                      }
                    }
                  }

                  .grid-item__box_img {
                    &::after {
                      border-color: $color-main-primary;
                    }
                  }
                }
              }
            }
          }
        }
      }

      &_rect {
        @include breakpoints(md, min) {
          width: $s-rect;
        }

        .grid-item {
          &__list {
            li {
              max-width: $s-rect;
              width: 100%;

              @media (any-hover: hover) {
                &:hover {
                  .grid-item__box {
                    &::after {
                      border-color: $color-main-primary;
                    }
                  }
                }
              }
            }
          }
        }
      }

      &__title {
        text-align: center;
        margin-bottom: rem(40px);

        @include breakpoints(md, max) {
          margin-bottom: rem(24px);
          text-align: left;
        }

        @include breakpoints(sm, max) {
          margin-bottom: rem(16px);
        }

        &_help {
          display: flex;
          align-items: center;

          @include breakpoints(md, min) {
            justify-content: center;
          }
        }
      }

      &__list {
        @include breakpoints(md, max) {
          display: flex;
          gap: rem(24px);
        }

        @include breakpoints(sm, max) {
          gap: rem(16px);
        }

        li {
          cursor: pointer;

          @include breakpoints(md, min) {
            margin-bottom: rem(24px);
          }
        }
      }

      &__box {
        border: 1px solid $color-border;
        width: 100%;
        height: rem(100px);
        @include border-radius(10px);
        margin-bottom: rem(12px);
        overflow: hidden;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: .2s ease;

        .pic {
          border: 1px solid $color-main-black;
          position: relative;
          width: rem(48px);
          height: rem(48px);

          &::after {
            content: '';
            position: absolute;
            top: 0;
            left: rem(5px);
            height: 100%;
            width: 1px;
            background: $color-main-black;
          }

          &_panorama {
            width: rem(63px);
          }

          &_portrait {
            height: rem(64px);
          }

          &_size-21_30 {
            width: rem(36px);
            height: rem(44px);
          }

          &_size-30_21 {
            width: rem(44px);
            height: rem(36px);
          }

          &_size-20 {
            width: rem(35px);
            height: rem(35px);
          }

          &_size-25 {
            width: rem(40px);
            height: rem(40px);
          }
        }

        &_full-active {
          border-color: $color-main-primary;
          background: $color-main-primary;

          .pic {
            border-color: $color-main-white;

            &::after {
              background: $color-main-white;
            }
          }
        }

        &_img {
          background: $color-background-5;
          border: none;
          position: relative;

          &::after {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            @include border-radius(10px);
            border: 4px solid transparent;
            transition: .2s ease;
          }

          img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
        }

        &_border-active {
          &::after {
            border-color: $color-main-primary;
          }
        }
      }

      .colors-list {
        display: grid;
        grid-template-columns: repeat(3, 24px);
        gap: rem(8px);
        justify-self: center;
        @include breakpoints(md, min) {
          margin-top: rem(12px);
        }

        &__item {
          background: transparent;
          width: rem(24px);
          height: rem(24px);
          border-radius: 50%;
          cursor: pointer;
          position: relative;

          &::before {
            content: '';
            border-radius: 50%;
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            border: 3px solid transparent;
          }

          &:hover::before, &.color-active::before {
            border-color: $color-main-primary;
          }

          &.color-gray {
            background: $color-border;
          }

          &.color-dark-gray {
            background: $color-text-secondary;
          }

          &.color-black {
            background: $color-main-black;
          }

          &.color-light-black {
            background: $color-text-primary;
          }

          &.color-bej {
            background: $color-background-5;
          }

          &.color-malina {
            background: $color-main-primary;
          }

          &.color-light-bg {
            background: $color-background-2;
          }

          &.color-dark-brown {
            background: $color-main-dark-brown;
          }

          &.color-brown {
            background: $color-main-brown;
          }
        }
      }
    }
  }
}
</style>

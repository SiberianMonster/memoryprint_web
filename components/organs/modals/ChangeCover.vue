<script lang="ts" setup>
import RModal from '~/components/organs/Modal.vue'
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import ARadio from '~/components/atoms/forms/BaseRadio.vue'
import ABaseImage from '~/components/atoms/BaseImage.vue'
import { ModalSize } from '~/static/enums/components/modal'
import { ButtonStyle } from '~/static/enums/components/button'
import { BookCoverType } from '~/static/enums/book'
import { useLeatherStore } from '~/store/leather'

interface Props {
  cover: BookCoverType
  leatherId: number | null
  currentPrice: number
  updatedPrice: number
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'change', payload: { type: BookCoverType.Hard } | { type: BookCoverType.Leatherette, leatherId: number }): void
  (e: 'cancel'): void
}>()

const store = useLeatherStore()
const { colors } = storeToRefs(store)

const updatedCover = ref(props.cover)
const updatedLeatherId = ref(props.leatherId)

onMounted(async () => {
  store.loadLeatherColors().then(() => {
    if (updatedLeatherId.value === null && colors.value.length > 0) {
      updatedLeatherId.value = colors.value[0].id
    }
  })
})

const activeLeatheretteImage = computed(() => {
  if (updatedLeatherId.value === null) {
    return null
  }

  return colors.value.find((color) => {
    return color.id === updatedLeatherId.value
  })?.leather_image ?? null
})

const hardPrice = computed(() => {
  return props.cover === BookCoverType.Hard ? props.currentPrice : props.updatedPrice
})
const leatherPrice = computed(() => {
  return props.cover === BookCoverType.Leatherette ? props.currentPrice : props.updatedPrice
})

const selectLeatherId = (leatherId: number) => {
  updatedCover.value = BookCoverType.Leatherette
  updatedLeatherId.value = leatherId
}

const changeCover = () => {
  if (updatedCover.value === BookCoverType.Hard || updatedLeatherId.value === null) {
    if (props.cover === BookCoverType.Hard) {
      emit('cancel')
    } else {
      emit('change', { type: BookCoverType.Hard })
    }
  } else if (props.cover === BookCoverType.Leatherette && props.leatherId === updatedLeatherId.value) {
    emit('cancel')
  } else {
    emit('change', { type: BookCoverType.Leatherette, leatherId: updatedLeatherId.value })
  }
}

</script>

<template>
  <RModal :modal-size="ModalSize.ParamCart">
    <template #header>
      <div class="head3 mb-32">
        Обложка
      </div>
    </template>
    <template #body>
      <div class="cover-list">
        <div class="cover-item">
          <div class="flex-center gap-24 gap-md-40">
            <ARadio
              id="hardCover"
              :checked="updatedCover === BookCoverType.Hard"
              @change="updatedCover = BookCoverType.Hard"
            />
            <div class="cover-item__cover">
              <img
                src="/images/cover_1.webp"
                alt="Hard cover"
              >
              <div class="mt-12 p-xl">
                Твёрдая
              </div>
            </div>
          </div>
          <div>{{ hardPrice }}&nbsp;₽</div>
        </div>
        <div
          v-if="colors.length > 0"
          class="cover-item"
        >
          <div class="flex-center gap-24 gap-md-40">
            <ARadio
              id="leatherCover"
              :checked="updatedCover === BookCoverType.Leatherette"
              @change="updatedCover = BookCoverType.Leatherette"
            />
            <div class="cover-item__cover">
              <ABaseImage
                :src="activeLeatheretteImage"
                alt="Leatherette cover"
              />
              <div class="mt-12 p-xl">
                Экокожа
              </div>
            </div>
          </div>
          <div class="cover-item__colors">
            <div class="p-xl mb-24 text-center">
              Цвет
            </div>
            <div class="colors-list">
              <button
                v-for="color in colors"
                :key="color.id"
                class="colors-list__item"
                :class="{ 'color-active': color.id === updatedLeatherId }"
                :style="{ background: color.hex_code }"
                @click="selectLeatherId(color.id)"
              />
            </div>
          </div>
          <div class="cover-item__price">
            {{ leatherPrice }}&nbsp;₽
          </div>
        </div>
      </div>
      <AButton
        :button-style="ButtonStyle.Primary"
        class="w-100"
        @click="changeCover"
      >
        Применить
      </AButton>
    </template>
  </RModal>
</template>

<style lang="scss" scoped>
.cover-list {
  margin-bottom: rem(24px);
}

.cover-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: rem(24px);

  &:not(:last-child) {
    margin-bottom: rem(32px);
  }

  &__cover {
    text-align: center;

    img {
      border-radius: rem(10px);
      width: rem(116px);
      height: rem(116px);
      object-fit: cover;

      @include breakpoints(md, max) {
        width: rem(80px);
        height: rem(80px);
      }
    }
  }

  .colors-list {
    display: grid;
    grid-template-columns: repeat(3, minmax(24px, 1fr));
    gap: rem(12px);

    @include breakpoints(md, min) {
      gap: rem(8px);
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

  &__price {
    @include breakpoints(sm, max) {
      width: 100%;
      text-align: center;
    }
  }
}
</style>

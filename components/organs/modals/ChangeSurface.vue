<script lang="ts" setup>
import RModal from '~/components/organs/Modal.vue'
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import ARadio from '~/components/atoms/forms/BaseRadio.vue'
import { ModalSize } from '~/static/enums/components/modal'
import { ButtonStyle } from '~/static/enums/components/button'
import { BookSurfaceType } from '~/static/enums/book'

interface Props {
  surface: BookSurfaceType
  currentPrice: number
  updatedPrice: number
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'change', surface: BookSurfaceType): void
  (e: 'cancel'): void
}>()

const updatedSurface = ref(props.surface)

const glossPrice = computed(() => {
  return props.surface === BookSurfaceType.Gloss ? props.currentPrice : props.updatedPrice
})
const matePrice = computed(() => {
  return props.surface === BookSurfaceType.Matte ? props.currentPrice : props.updatedPrice
})

const changeSurface = () => {
  if (updatedSurface.value === props.surface) {
    emit('cancel')
  } else {
    emit('change', updatedSurface.value)
  }
}

</script>

<template>
  <RModal :modal-size="ModalSize.ParamCart">
    <template #header>
      <div class="head3 mb-32">
        Переплёт
      </div>
    </template>
    <template #body>
      <div class="binding-list">
        <div class="binding-item">
          <div class="flex-center gap-16 gap-sm-24 gap-md-40">
            <ARadio
              id="glossSurface"
              :checked="updatedSurface === BookSurfaceType.Gloss"
              @change="updatedSurface = BookSurfaceType.Gloss"
            />
            <div class="binding-item__img-wrap">
              <div class="binding-item__img">
                <img
                  src="/images/binding-2.webp"
                  alt="Gloss surface"
                >
              </div>
              <div class="mt-12 p-xl">
                Премиум + глянцевая бумага
              </div>
            </div>
          </div>
          <div>
            {{ glossPrice }}&nbsp;₽
          </div>
        </div>
        <div class="binding-item">
          <div class="flex-center gap-16 gap-sm-24 gap-md-40">
            <ARadio
              id="matteSurface"
              :checked="updatedSurface === BookSurfaceType.Matte"
              @change="updatedSurface = BookSurfaceType.Matte"
            />
            <div class="binding-item__img-wrap">
              <div class="binding-item__img">
                <img
                  src="/images/binding-3.webp"
                  alt="Matte surface"
                >
              </div>
              <div class="mt-12 p-xl">
                Премиум + сатиновая бумага
              </div>
            </div>
          </div>
          <div>
            {{ matePrice }}&nbsp;₽
          </div>
        </div>
      </div>
      <AButton
        :button-style="ButtonStyle.Primary"
        class="w-100"
        @click="changeSurface"
      >
        Применить
      </AButton>
    </template>
  </RModal>
</template>

<style lang="scss" scoped>
.binding-list {
  margin-bottom: rem(24px);
}

.binding-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: rem(24px);

  &:not(:last-child) {
    margin-bottom: rem(32px);
  }

  &__img-wrap {
    text-align: center;
    max-width: rem(203px);

    @include breakpoints(sm, max) {
      max-width: rem(154px);
    }

    .binding-item__img {
      overflow: hidden;
      border-radius: rem(10px);
      width: 100%;
      height: rem(116px);

      @include breakpoints(sm, max) {
        height: rem(88px);
      }
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
}
</style>

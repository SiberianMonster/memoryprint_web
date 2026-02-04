<script setup lang="ts">
import AButtonPopover from '~/components/atoms/buttons/PopoverButton.vue'
import AIconArrowLeftBack from '~/components/atoms/icons/ArrowLeftBack.vue'
import AIconHeart from '~/components/atoms/icons/Heart.vue'
import AIconSquare from '~/components/atoms/icons/Square.vue'
import AIconCircle from '~/components/atoms/icons/Circle.vue'
import AIconEllipse from '~/components/atoms/icons/Ellipse.vue'
import AIconStar from '~/components/atoms/icons/Star.vue'
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import { ImageFormType } from '~/static/enums/editor'

interface Props {
  form: ImageFormType
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'back'): void
  (e: 'change-form', value: ImageFormType): void
  (e: 'make-circle'): void
}>()

const returnBack = () => {
  emit('back')
}
const changeForm = (form: ImageFormType) => {
  emit('change-form', form)
}
const makeCircle = () => {
  emit('make-circle')
}

const isDefaultState = computed(() => {
  return props.form === ImageFormType.Rect
})

</script>

<template>
  <div class="flex gap-16 prevent_unselection">
    <AButtonPopover
      name="Назад"
      class="btn-back"
      @click="returnBack"
    >
      <AIconArrowLeftBack />
    </AButtonPopover>
    <div class="wr" />
    <AButtonPopover
      name="Квадрат"
      class="btn-popover"
      @click="changeForm(ImageFormType.Rect)"
    >
      <AIconSquare />
    </AButtonPopover>
    <AButtonPopover
      name="Круг"
      class="btn-popover"
      @click="makeCircle"
    >
      <AIconCircle />
    </AButtonPopover>
    <AButtonPopover
      name="Овал"
      class="btn-popover"
      @click="changeForm(ImageFormType.Ellipse)"
    >
      <AIconEllipse />
    </AButtonPopover>
    <AButtonPopover
      name="Сердце"
      class="btn-popover"
      @click="changeForm(ImageFormType.Heart)"
    >
      <AIconHeart class="icon-size-24" />
    </AButtonPopover>
    <AButtonPopover
      name="Звезда"
      class="btn-popover"
      @click="changeForm(ImageFormType.Star)"
    >
      <AIconStar />
    </AButtonPopover>
    <div class="flex-center my-auto gap-8">
      <AButton
        :disabled="isDefaultState"
        :button-style="ButtonStyle.OutlineSecondary"
        @click="changeForm(ImageFormType.Rect)"
      >
        Сбросить
      </AButton>
      <AButton
        :button-style="ButtonStyle.Secondary"
        @click="returnBack"
      >
        Применить
      </AButton>
    </div>
  </div>
</template>

<style scoped lang="scss">
.btn-back {
  min-width: rem(64px);
}

.btn-popover {
  min-width: rem(58px);
}
</style>

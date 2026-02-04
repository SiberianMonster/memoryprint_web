<script lang="ts" setup>
import AIconTrash from '~/components/atoms/icons/Trash.vue'
import ABaseCheckbox from '~/components/atoms/forms/Checkbox.vue'

interface Props {
  countPackages: number
  isSelected: boolean
}

defineProps<Props>()
const emit = defineEmits<{
  (e: 'select'): void
  (e: 'unselect'): void
  (e: 'remove'): void
}>()

const selectingChanged = (selected: boolean) => {
  if (selected) {
    emit('select')
  } else {
    emit('unselect')
  }
}
const remove = () => {
  emit('remove')
}
</script>

<template>
  <div
    class="cart-item"
  >
    <div class="cart-item__checkbox">
      <ABaseCheckbox
        id="packagebox-selection"
        :checked="isSelected"
        @change="selectingChanged"
      />
    </div>
    <div
      class="cart-item__img-wrap flex-start"
    >
      <div class="cart-item__img">
        <img
          src="/images/packing-box.png"
          style="aspect-ratio: 1 / 1;"
        >
      </div>
      <div class="tablet-d-none p-xl text-left mt-12">
        Упаковочная<br>коробка х{{ countPackages }}
      </div>
    </div>
    <div class="cart-item__text-row">
      Упаковочная коробка х{{ countPackages }}
    </div>
    <div class="cart-item__price">
      0&nbsp;₽
    </div>
    <button
      type="button"
      class="cart-item__remove"
      @click="remove"
    >
      <AIconTrash class="icon" />
    </button>
  </div>
</template>

<style lang="scss" scoped>
.cart-item {
  background: $color-background-1;
  border-radius: rem(20px);
  padding: rem(20px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: rem(32px) rem(16px);
  position: relative;

  @include breakpoints(sm, min) {
    gap: rem(32px);
  }
  
  @include breakpoints(lg, min) {
    gap: rem(36px);
  }

  @include breakpoints(xl, min) {
    gap: rem(64px);
    padding: rem(24px);
  }

  @include breakpoints(lg, max) {
    flex-wrap: wrap;
  }

  &__checkbox {
    flex: 0 0 rem(24px);

    @include breakpoints(lg, max) {
      order: 1;
    }

    @media screen and (max-width: 999px) and (min-width: 768px) {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
    }

    :deep(.checkbox label::before) {
      margin-right: 0;
    }
  }

  &__img-wrap {
    text-align: center;
    flex-direction: column;

    @media screen and (max-width: 999px) and (min-width: 768px) {
      margin-left: rem(56px);
      align-items: center;
      flex-direction: row;
    }

    @include breakpoints(lg, max) {
      order: 2;
    }
  }

  &__category {
    margin-top: rem(12px);

    @media screen and (max-width: 999px) and (min-width: 768px) {
      margin-top: 0;
    }
  }

  &__img {
    width: rem(116px);

    @include breakpoints(lg, max) {
      margin-right: rem(12px);
    }

    @include breakpoints(md, max) {
      margin-right: 0;
    }

    img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      object-position: center;
    }
  }

  &__details {
    display: flex;
    flex-wrap: wrap;
    flex: 1;
    justify-content: space-between;
    gap: rem(24px);

    @media screen and (max-width: 999px) and (min-width: 768px) {
      flex: 0 0 calc(100% - 56px);
      margin-left: rem(56px);
    }

    @include breakpoints(lg, max) {
      order: 5;
    }

    @include breakpoints(md, max) {
      justify-content: space-around;
      flex: 0 0 100%;
      margin-left: 0;
      gap: rem(24px);
      padding: 0 rem(56px);
    }

    @include breakpoints(sm, max) {
      gap: rem(16px);
      padding: 0;
    }

    .details-title {
      @extend .p-xl;
      color: $color-main-black;
      margin-bottom: rem(24px);

      @include breakpoints(md, max) {
        margin-bottom: rem(8px);
      }
    }

    .details-param {
      @extend .p-lg;
      white-space: nowrap;
    }
  }

  &__price {
    @include breakpoints(lg, max) {
      order: 3;
      flex: 1;
      text-align: center;
    }
  }

  &__remove {
    color: $color-text-secondary;

    .icon {
      width: rem(32px);
      height: rem(32px);
    }

    @include breakpoints(lg, max) {
      order: 4;
    }
  }

  &__col {
    text-align: center;
  }

  &__text-row {
    @extend .p-xl;
    flex: 1;
    
    @include breakpoints(lg, max) {
      order: 3;
    }

    @include breakpoints(md, max) {
      display: none;
    }
  }

  .tablet-d-none {
    @include breakpoints(md, min) {
      display: none;
    }
  }
}
</style>

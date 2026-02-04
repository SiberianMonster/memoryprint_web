<script lang="ts" setup>
import { vOnClickOutside } from '@vueuse/components'
import { OnClickOutsideHandler, OnClickOutsideOptions } from '@vueuse/core/index.cjs'

enum Items {
  First = 1,
  Second = 2,
  Third = 3,
}

const firstIgnoreElRef = ref(null)
const secondIgnoreElRef = ref(null)
const thirdIgnoreElRef = ref(null)

const selectedItem = ref<null | Items>(null)

const togglePopUpFirst = () => {
  selectedItem.value = selectedItem.value === Items.First ? null : Items.First
}

const togglePopUpSecond = () => {
  selectedItem.value = selectedItem.value === Items.Second ? null : Items.Second
}

const togglePopUpThird = () => {
  selectedItem.value = selectedItem.value === Items.Third ? null : Items.Third
}

const closeAll: [OnClickOutsideHandler, OnClickOutsideOptions] = [
  (): void => {
    selectedItem.value = null
  },
  { ignore: [ firstIgnoreElRef, secondIgnoreElRef, thirdIgnoreElRef ] },
]
</script>

<template>
  <div class="container">
    <section class="formats-photobook">
      <div class="formats-photobook__text">
        <h2 class="formats-photobook__title mb-24 color-main-black">
          Высокое качество<br> фотопечати и переплёта
        </h2>
        <p class="formats-photobook__subtitle p-lg">
          Фотокниги форматов Premium и FlexBind будут радовать вас и ваших близких на протяжении долгих лет
        </p>
      </div>

      <div class="formats-photobook__book">
        <img
          src="/images/book.webp"
          alt="Изображение книги"
        >
        <button
          ref="firstIgnoreElRef"
          @click="togglePopUpFirst"
          class="formats-photobook__img-btn"
          :class="{ 'formats-photobook__img-btn_active': selectedItem === Items.First }"
        >
          <div class="relative">
            <div
              v-if="selectedItem === Items.First"
              v-on-click-outside="closeAll"
              class="pop-up"
            >
              FlexBind + глянцевая бумага
            </div>
          </div>
          <span class="formats-photobook__img-btn_line" />
          <span class="formats-photobook__img-btn_line" />
        </button>
        <button
          ref="secondIgnoreElRef"
          @click="togglePopUpSecond"
          class="formats-photobook__img-btn"
          :class="{ 'formats-photobook__img-btn_active': selectedItem === Items.Second }"
        >
          <div class="relative">
            <div
              v-if="selectedItem === Items.Second"
              v-on-click-outside="closeAll"
              class="pop-up"
            >
              Премиум + глянцевая бумага
            </div>
          </div>
          <span class="formats-photobook__img-btn_line" />
          <span class="formats-photobook__img-btn_line" />
        </button>
        <button
          ref="thirdIgnoreElRef"
          @click="togglePopUpThird"
          class="formats-photobook__img-btn"
          :class="{ 'formats-photobook__img-btn_active': selectedItem === Items.Third }"
        >
          <div class="relative">
            <div
              v-if="selectedItem === Items.Third"
              v-on-click-outside="closeAll"
              class="pop-up"
            >
              Премиум + сатиновая бумага
            </div>
          </div>
          <span class="formats-photobook__img-btn_line" />
          <span class="formats-photobook__img-btn_line" />
        </button>
      </div>
    </section>
  </div>
</template>

<style lang="scss" scoped>
.formats-photobook {
  display: flex;
  gap: rem(20px);
  padding: rem(80px) rem(25px) rem(50px) rem(70px);
  background-color: $color-background-5;
  @include border-radius(50px);
  margin: rem(60px) 0;

  @include breakpoints(xl, max) {
    flex-direction: column;
    padding: rem(45px) rem(120px) rem(65px);
    gap: rem(60px);
    margin: rem(50px) 0;
  }

  @include breakpoints(lg, max) {
    padding: rem(35px) rem(20px) rem(70px);
    gap: rem(75px);
    margin: rem(40px) 0;
  }

  @include breakpoints(md, max) {
    padding: rem(40px) rem(8px) rem(50px);
    gap: rem(65px);
    margin: rem(24px) 0;
  }

  @include breakpoints(sm, max) {
    padding: rem(24px) rem(8px) rem(40px);
    gap: rem(50px);
  }

  &__text {
    min-width: rem(370px);

    @include breakpoints(xl, max) {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      min-width: 0;
      max-width: 100%;
    }
  }

  &__title {
    @include breakpoints(md, max) {
      font-size: rem(24px);
      line-height: rem(29px);
    }

    @include breakpoints(sm, max) {
      max-width: rem(250px);
    }
  }

  &__subtitle {
    max-width: rem(344px);

    @include breakpoints(xl, max) {
      max-width: rem(630px);
    }

    @include breakpoints(xl, max) {
      max-width: rem(600px);
    }

    @include breakpoints(md, max) {
      max-width: rem(350px);
    }

    @include breakpoints(sm, max) {
      max-width: rem(244px);
    }
  }

  &__book {
    position: relative;
    padding-top: rem(10px);

    @include breakpoints(xl, max) {
      padding-top: 0;
    }

    & img {
      width: 100%;
      aspect-ratio: 715 / 240;
    }
  }

  &__img-btn {
    position: absolute;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: rgba(255, 255, 255, 0.5);
    @include border-radius(50%);
    width: rem(35px);
    height: rem(35px);
    transition: background-color .2s ease-in-out;

    @media (any-hover: hover) {
      &:hover {
        background-color: $color-main-white;
      }
    }

    &_active {
      background-color: $color-main-white;

      & .formats-photobook__img-btn_line:last-child {
        transform: translateX(-50%) rotate(360deg);
      }
    }

    &_line {
      display: block;
      width: rem(16px);
      height: rem(2px);
      background-color: $color-main-black;
      @include border-radius(1px);
      transition: transform .5s ease-in-out;

      &:first-of-type {
        transform: translateX(50%);
      }

      &:last-of-type {
        transform: translateX(-50%) rotate(90deg);
      }
    }

    &:first-of-type {
      top: 17%;
      left: 37%;

      @include breakpoints(xl, max) {
        top: 20%;
      }

      @include breakpoints(lg, max) {
        top: 14%;
      }

      @include breakpoints(md, max) {
        top: 4%;
        left: 31%;
      }

      @include breakpoints(sm, max) {
        top: -7%;
        left: 25%;
      }
    }

    &:first-of-type .pop-up {
      @include breakpoints(md, max) {
        left: 16px;
        bottom: 0;
      }
    }

    &:nth-of-type(2) {
      top: 63%;
      left: 68%;

      @include breakpoints(xl, max) {
        top: 67%;
        left: 67%;
      }

      @include breakpoints(lg, max) {
        top: 64%;
        left: 69%;
      }

      @include breakpoints(md, max) {
        top: 61%;
        left: 79%;
      }

      @include breakpoints(sm, max) {
        top: 58%;
        left: 83%;
      }
    }

    &:last-of-type {
      top: 85%;
      left: 30%;

      @include breakpoints(xl, max) {
        top: 90%;
      }

      @include breakpoints(lg, max) {
        top: 88%;
      }

      @include breakpoints(md, max) {
        top: 82%;
        left: 42%;
      }

      @include breakpoints(sm, max) {
        top: 75%;
        left: 56%;
      }
    }

    .relative {
      position: relative;
    }

    .pop-up {
      position: absolute;
      padding: rem(16px);
      right: -16px;
      bottom: 0;
      width: rem(187px);
      background-color: $color-main-white;
      @include border-radius(10px);
      pointer-events: none;
    }
  }
}
</style>

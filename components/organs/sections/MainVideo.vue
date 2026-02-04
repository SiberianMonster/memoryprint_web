<script lang="ts" setup>
import AIconPlay from '~/components/atoms/icons/Play.vue'
import ABaseButton from '~/components/atoms/buttons/BaseButton.vue'

const previewShow = ref(true)

defineEmits<{
  (e: 'create-project'): void
}>()

</script>

<template>
  <section class="main-video">
    <div class="container">
      <h1 class="main-video__title head2">
        <span class="color-main-black">Каждая история</span> <span class="color-main-primary">неповторима</span>
      </h1>
      <p class="main-video__subtitle p-lg">
        Начните с готового оформления или создайте уникальный дизайн с чистого листа!<br>
        Онлайн-редактор MemoryPrint дает возможность загружать с компьютера фоны и декоры, а также настраивать цвета,
        шрифты, параметры фотографий, чтобы получить идеальный результат
      </p>
      <div class="wrapper">
        <div
          v-if="previewShow"
          class="video-preview"
        >
          <button
            class="color-main-primary"
            @click="previewShow = false"
          >
            <AIconPlay />
          </button>
        </div>
        <video
          v-else
          muted
          controls
          width="100%"
          height="100%"
          autoplay
        >
          <source
            src="/video/main.mp4"
            type="video/mp4"
          >
        </video>
      </div>
      <div class="btn-create-photobook">
        <ABaseButton @click="$emit('create-project')">
          Создать фотокнигу
        </ABaseButton>
      </div>
    </div>
  </section>
</template>

<style lang="scss" scoped>
.main-video {
  padding: rem(20px) 0 rem(60px);

  @include breakpoints(xl, max) {
    padding-bottom: rem(50px);
  }

  @include breakpoints(lg, max) {
    padding-bottom: rem(40px);
  }

  @include breakpoints(md, max) {
    padding-bottom: rem(24px);
  }

  &__title {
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

    @include breakpoints(md, max) {
      margin-bottom: rem(24px);
    }
  }

  .wrapper {
    padding: rem(40px);
    aspect-ratio: 1200 / 605;
    background-color: $color-background-2;
    @include border-radius(50px);
    overflow: hidden;

    @include breakpoints(xl, max) {
      padding: rem(34px);
      aspect-ratio: 960 / 486;
    }

    @include breakpoints(lg, max) {
      padding: rem(28px);
      aspect-ratio: 728 / 371;
    }

    @include breakpoints(md, max) {
      padding: rem(12px);
      aspect-ratio: 440 / 219;
      @include border-radius(20px);
    }

    @include breakpoints(sm, max) {
      padding: rem(20px);
      aspect-ratio: 320 / 171;
    }
  }

  .video-preview {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    background-image: url('/images/main-video.webp');
    background-position: center;
    background-repeat: no-repeat;
    background-size: cover;
    @include border-radius(40px);
    overflow: hidden;

    @include breakpoints(md, max) {
      @include border-radius(10px);
    }

    button {
      transition: .2s ease-in-out;

      svg {
        @include breakpoints(lg, max) {
          width: rem(38px);
          height: rem(43px);
        }
      }

      @media (any-hover: hover) {
        &:hover {
          transform: scale(1.2);
        }
      }
    }
  }

  iframe {
    @include border-radius(40px);
    overflow: hidden;

    @include breakpoints(md, max) {
      @include border-radius(10px);
    }
  }

  .btn-create-photobook {
    text-align: center;
    margin-top: rem(32px);

    button {
      width: 100%;
    }

    @include breakpoints(md, min) {
      margin-top: rem(40px);

      button {
        width: rem(349px);
      }
    }
    
    @include breakpoints(xl, min) {
      margin-top: rem(48px);
    }
  }
}
</style>

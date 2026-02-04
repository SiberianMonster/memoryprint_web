<script lang="ts" setup>
import MBreadcrumbs from '~/components/molecules/Breadcrumbs.vue'
import AIconSmile from '~/components/atoms/icons/Smile.vue'
import MContacts from '~/components/molecules/Contacts.vue'
</script>

<template>
  <div class="about">
    <div class="container">
      <div class="breadcrumbs-container">
        <MBreadcrumbs :items="[ { link: null, text: 'О компании' } ]" />
      </div>
      <h1 class="head2 color-main-primary text-center mb-32 mb-md-48 mb-lg-80">
        О MemoryPrint
      </h1>
      <div class="about__content">
        <div class="about__desc">
          <div class="desc-text mt-lg-24 mb-32">
            <p>
              В MemoryPrint мы убеждены, что каждое фото несёт в себе особую ценность и напоминает нам о важном моменте.
            </p>
            <p>
              Мы верим, что в каждом из нас живёт талантливый рассказчик, и цель нашего сервиса — дать людям 
              возможность делиться своими историями через красивые и персонализированные фотокниги.
            </p>
          </div>
          <div class="desc-grid">
            <div class="desc-grid__item">
              <div class="desc-grid__item-title mb-12 mb-sm-16 mb-md-24">
                500+
              </div>
              <div class="p-xl">
                Созданных<br> фотокниг
              </div>
            </div>
            <div class="desc-grid__item">
              <div class="desc-grid__item-title mb-12 mb-sm-16 mb-md-24">
                500+
              </div>
              <div class="p-xl flex-content-center">
                Счастливых<br> клиентов
                <AIconSmile class="ml-8" />
              </div>
            </div>
          </div>
        </div>
        <div class="about__img">
          <div class="about__img-wrap">
            <img
              src="/images/about.webp"
              alt="О MemoryPrint"
            >
          </div>
        </div>
      </div>
      <MContacts class="pt-48 pt-md-100" />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.breadcrumbs-container {
  margin: rem(8px) 0 rem(40px);

  @include breakpoints(md, max) {
    margin: rem(32px) 0 rem(40px);
  }
}

.about {
  padding-bottom: rem(48px);

  @include breakpoints(md, min) {
    padding-bottom: rem(80px);
  }

  @include breakpoints(lg, min) {
    padding-bottom: rem(100px);
  }
  
  &__content {
    @extend .p-lg;
    text-align: center;
    display: flex;
    flex-direction: column;
    flex-direction: column-reverse;

    @include breakpoints(lg, min) {
      flex-direction: row;
      gap: rem(40px);
    }

    @include breakpoints(lg, max) {
      max-width: rem(576px);
      margin: auto;
    }
  }

  &__desc {
    @include breakpoints(lg, min) {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      flex: 1;
    }

    .desc-text {
      max-width: rem(475px);
      margin-left: auto;
      margin-right: auto;

      P {
        &:not(:last-child) {
          margin-bottom: rem(24px);
        }
      }
    }

    .desc-grid {
      @include breakpoints(sm, min) {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: rem(8px);
      }

      &__item {
        background: $color-background-2;
        color: $color-main-primary;
        border-radius: rem(20px);
        padding: rem(36px) 0;

        @include breakpoints(md, max) {
          padding: rem(28px) 0;
        }

        @include breakpoints(sm, max) {
          padding: rem(20px) 0;

          &:not(:last-child) {
            margin-bottom: rem(8px);
          }
        }

        &-title {
          @extend .head1;

          @include breakpoints(sm, max) {
            font-size: rem(24px);
          }
        }
      }
    }
  }

  &__img {
    margin-bottom: rem(32px);

    @include breakpoints(sm, min) {
      margin-bottom: rem(40px);
    }

    @include breakpoints(lg, min) {
      flex: 0 1 rem(389px);
      max-width: rem(389px);
      margin-bottom: 0;
    }

    @include breakpoints(xl, min) {
      flex: 0 1 rem(629px);
      max-width: rem(629px);
    }

    @include breakpoints(lg, max) {
      width: 100%;
      max-width: 500px;
      margin-left: auto;
      margin-right: auto;
    }
  }

  &__img-wrap {
    @include breakpoints(lg, min) {
      height: rem(419px);
    }

    @include breakpoints(lg, max) {
      padding-bottom: 68%;
      position: relative;
    }

    img {
      border-radius: rem(20px);
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
      
      @include breakpoints(lg, max) {
        position: absolute;
        top: 0;
        left: 0;
      }
    }
  }
}
</style>

<script setup lang="ts">
import { useAuth } from '~/store/account/auth'
import { closeModal, container as ModalsContainer, openModal } from 'jenesius-vue-modal'
import AIconLogo from '~/components/atoms/icons/Logo.vue'
import AIconCart from '~/components/atoms/icons/Cart.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import AButton from '~/components/atoms/buttons/BaseButton.vue'
import AIconShare from '~/components/atoms/icons/Share.vue'
import { storeToRefs } from 'pinia'
import RModalShare from '~/components/organs/modals/ShareProject.vue'
import { useBookStore } from '~/store/book'

const userStore = useAuth()
const { isAdmin } = storeToRefs(userStore)

const bookStore = useBookStore()
const { book } = storeToRefs(bookStore)

const { $event } = useNuxtApp()

const closeModals = (e: MouseEvent) => {
  const component = (e.target as HTMLElement)
  if (!component.closest('.modal-content')) {
    closeModal().catch(() => {
      console.log('Modal window cannot be closed')
    })
  }
}

const publish = () => {
  $event('editor:publish', null)
}

const openShareModal = async () => {
  await openModal(RModalShare, {
    id: book.value?.project_id,
  })
}

</script>

<template>
  <header class="header">
    <AIconLogo class="mr-auto" />
    <button
      v-if="!isAdmin"
      class="flex-center mr-40 header__btn"
      @click="openShareModal"
    >
      <AIconShare class="mr-8" />
      Поделиться
    </button>
    <a
      :href="'/preview/' + book?.project_id"
      target="_blank"
      class="mr-40 header__btn"
    >
      Предпросмотр
    </a>
    <div class="flex-center gap-16">
      <template v-if="!isAdmin">
        <AButton :button-style="ButtonStyle.OutlinePrimary">
          Сохранить
        </AButton>
        <AButton @click="publish">
          <AIconCart class="icon-size-24 mr-12" />
          Заказать
        </AButton>
      </template>
      <template v-else>
        <AButton :button-style="ButtonStyle.OutlinePrimary">
          Сохранить оформление
        </AButton>
        <AButton @click="publish">
          Опубликовать
        </AButton>
      </template>
    </div>
  </header>
  <ClientOnly>
    <Teleport to="body">
      <div @click.capture="closeModals">
        <ModalsContainer />
      </div>
    </Teleport>
  </ClientOnly>
</template>

<style lang="scss" scoped>
.header {
  display: flex;
  align-items: center;
  padding: rem(20px) rem(60px);
  border-bottom: 1px solid $color-border;

  &__btn {
    position: relative;
    color: $color-text-primary;
    padding: rem(16px) 0;
    font-size: rem(18px);
    font-weight: 500;
    line-height: rem(22px);

    &::after {
      position: absolute;
      bottom: 0;
      content: '';
      display: block;
      width: 0;
      height: rem(3px);
      background-color: $color-main-primary;
      transition: .2s ease-in-out;
    }

    @media (any-hover: hover) {
      &:hover {
        &::after {
          width: 100%;
        }
      }
    }
  }
}

.pop-up {
  position: absolute;
  z-index: 6;
  display: none;
  flex-direction: column;
  gap: rem(16px);
  bottom: 0;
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

.custom-link {
  &:disabled {
    color: $color-text-secondary;
    pointer-events: none;
  }
}
</style>

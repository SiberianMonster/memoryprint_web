<script setup lang="ts">
import AIconLogo from '~/components/atoms/icons/Logo.vue'
import AIconCart from '~/components/atoms/icons/Cart.vue'
import AIconCaretDown from '~/components/atoms/icons/CaretDown.vue'
import RModalAuthorization from '~/components/organs/modals/Authorization.vue'
import MNav from '~/components/molecules/Nav.vue'
import { vOnClickOutside } from '@vueuse/components'
import { openModal, closeModal, container as ModalsContainer } from 'jenesius-vue-modal'
import { AuthActionType } from '~/static/enums/authorization'
import { useAuth } from '~/store/account/auth'

const userStore = useAuth()
const { isAuth, isAdmin, user } = storeToRefs(userStore)

onMounted(() => {
  window.addEventListener('click', closeProfileMenu)
})

onBeforeUnmount(() => {
  window.removeEventListener('click', closeProfileMenu)
})

const closeModals = (e: MouseEvent) => {
  const component = (e.target as HTMLElement)
  if (!component.closest('.modal-content')) {
    closeModal().catch(() => {
      console.log("Modal window cannot be closed")
    })
  }
}

const menu = computed(() => {
  const links = []
  links.push(
    { urlLink: '/photobook', nameLink: 'Фотокниги' },
    // { urlLink: '#', nameLink: 'Подарочные сертификаты' },
    // { urlLink: '#', nameLink: 'Промокоды' },
  )
  return links
})

const isMenuActive = ref<boolean>(false)
const isProfileMenuVisible = ref<boolean>(false)

const toggleMenu = () => {
  isMenuActive.value = !isMenuActive.value
}

const toggleProfileMenu = () => {
  isProfileMenuVisible.value = !isProfileMenuVisible.value
}

const closeProfileMenu = (event: Event) => {
  if (event.target && (<HTMLElement>event.target).closest('.menu_opener')) {
    return
  }
  setTimeout(() => {
    isProfileMenuVisible.value = false
    isMenuActive.value = false
  })
}

const showSignin = async () => {
  const authorizationModal = await openModal(RModalAuthorization, {
    canBeClosed: true,
    actionType: AuthActionType.Signin,
  })
  authorizationModal.on('authenticated', async () => {
    closeModal()
  })
  isMenuActive.value = false
}

const showSignup = async () => {
  const authorizationModal = await openModal(RModalAuthorization, {
    canBeClosed: true,
    actionType: AuthActionType.Signup,
  })
  authorizationModal.on('authenticated', async () => {
    closeModal()
  })
  isMenuActive.value = false
}

const logout = () => {
  userStore.logout()
  useRouter().push('/')
}

watch(
  () => {
    return isMenuActive.value
  },
  (newValue) => {
    if (newValue) {
      document.body.classList.add('_lock')
    } else {
      document.body.classList.remove('_lock')
    }
  }
)

</script>

<template>
  <div class="header-wrapper">
    <header class="header">
      <div class="container">
        <div class="flex-center">
          <AIconLogo class="header__logo mr-auto" />
          <div
            class="header__menu"
            :class="{ 'header__menu_active': isMenuActive }"
          >
            <div
              v-if="!isAuth"
              class="header__auth"
            >
              <a
                @click.prevent="showSignup"
                href="#"
                class="primary-link"
              >
                Регистрация
              </a>
              <span>/</span>
              <a
                @click.prevent="showSignin"
                href="#"
              >
                Войти
              </a>
            </div>
            <ul
              v-else-if="!isAdmin"
              class="header__menu-user"
            >
              <li>
                <NuxtLink to="/projects">
                  Мои проекты
                </NuxtLink>
              </li>
              <!-- <li><a href="#">Мои фотографии</a></li> -->
              <li>
                <a
                  href="#"
                  @click.prevent="toggleProfileMenu"
                  class="menu_opener"
                  :class="{ 'show': isProfileMenuVisible }"
                >
                  Мой профиль
                  <AIconCaretDown class="icon-caret-down" />
                </a>
                <ul
                  class="header__submenu-user"
                  :class="{ 'header__submenu-user_active': isProfileMenuVisible }"
                >
                  <li>
                    <NuxtLink to="/personal/settings">
                      Настройки
                    </NuxtLink>
                  </li>
                  <li>
                    <NuxtLink to="/orders">
                      Мои Заказы
                    </NuxtLink>
                  </li>
                  <li>
                    <a
                      href="#"
                      @click.prevent="logout"
                    >
                      Выйти
                    </a>
                  </li>
                </ul>
              </li>
            </ul>
            <ul
              v-else
              class="header__menu-user"
            >
              <li>
                <a
                  href="/projects"
                  disabled
                >
                  Мои проекты
                </a>
              </li>
              <!-- <li><a href="#">Мои фотографии</a></li> -->
              <li>
                <a
                  href="#"
                  @click.prevent="toggleProfileMenu"
                  :class="{ 'show': isProfileMenuVisible }"
                >
                  Мой профиль
                  <AIconCaretDown class="icon-caret-down" />
                </a>
                <ul
                  class="header__submenu-user"
                  :class="{ 'header__submenu-user_active': isProfileMenuVisible }"
                  v-on-click-outside="() => { isProfileMenuVisible = false }"
                >
                  <li>
                    <NuxtLink to="/personal/settings">
                      Настройки
                    </NuxtLink>
                  </li>
                  <li>
                    <a
                      href="/orders"
                      disabled
                    >
                      Мои Заказы
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      @click.prevent="logout"
                    >
                      Выйти
                    </a>
                  </li>
                </ul>
              </li>
            </ul>
            <MNav
              :links="menu"
              class="mobile-menu"
            />
          </div>
          <NuxtLink
            v-if="isAuth && user"
            to="/cart"
            class="header__cart flex-center"
          >
            <div
              v-if="user.count_published && user.count_published > 0"
              class="header__count"
            >
              {{ user.count_published }}
            </div>
            <AIconCart class="icon-size-24" />
          </NuxtLink>
          <button
            class="burger menu_opener"
            :class="{ 'burger_active': isMenuActive }"
            @click="toggleMenu"
          >
            <span class="burger__line" />
            <span class="burger__line burger__line_center" />
            <span class="burger__line" />
          </button>
        </div>
      </div>
    </header>
    <div class="container desktop-menu">
      <MNav
        :links="menu"
        class="my-32"
      />
    </div>
    <ClientOnly>
      <Teleport to="body">
        <div @click.capture="closeModals">
          <ModalsContainer />
        </div>
      </Teleport>
    </ClientOnly>
  </div>
</template>

<style lang="scss" scoped>
a[disabled] {
  pointer-events: none;
  cursor: default;
}

.header-wrapper {
  .desktop-menu {
    @include breakpoints(md, max) {
      display: none;
    }
  }

  .mobile-menu {
    @include breakpoints(md, min) {
      display: none;
    }
  }
}

.header {
  $heigth-header: rem(97px);
  display: flex;
  align-items: center;
  height: $heigth-header;
  border-bottom: 1px solid $color-border;

  &__logo {
    width: rem(242px);

    @include breakpoints(md, max) {
      width: rem(239px);
    }

    @include breakpoints(sm, max) {
      width: rem(155px);
    }
  }

  &__menu {
    display: flex;
    align-items: center;

    @include breakpoints(md, max) {
      background: $color-main-white;
      flex-direction: column;
      align-items: flex-start;
      position: fixed;
      top: $heigth-header;
      left: 0;
      width: 100%;
      height: calc(100vh - #{$heigth-header});
      z-index: 1000;
      padding: rem(32px) rem(20px);
      overflow-y: auto;
      overflow-x: hidden;
      transform: translateX(100%);
      transition: transform .3s ease-out;
    }

    &_active {
      transform: translateX(0%);
    }
  }

  &__auth {
    @extend .p-md;
    display: flex;
    align-items: center;
    gap: 0 8px;

    @include breakpoints(md, max) {
      font-weight: 500;
      font-size: rem(23px);
      line-height: 1.2;
      padding: rem(8px) 0;
      margin-bottom: rem(32px);
    }
  }

  &__menu-user {
    display: flex;
    flex-direction: column;
    font-weight: 500;
    font-size: rem(24px);
    line-height: rem(28px);
    width: 100%;
    margin-bottom: rem(32px);

    @include breakpoints(md, min) {
      font-weight: 400;
      font-size: rem(14px);
      line-height: rem(20px);
      flex-direction: row;
      align-items: center;
      gap: 0 24px;
      margin-bottom: 0;
    }

   & > li {
      position: relative;

      @include breakpoints(md, max) {
        margin-bottom: rem(16px);

        &:nth-child(1) {
          order: 2;
          margin-bottom: rem(32px);
        }

        &:nth-child(2) {
          order: 1;
        }

        /*&:nth-child(3) {
          order: 1;
        }*/
      }

      a {
        &.show {
          .icon-caret-down {
            transform: rotate(180deg);
          }
        }
      }
    }

    .icon-caret-down {
      width: rem(10px);
      height: rem(6px);
      margin-left: rem(2px);
      margin-bottom: rem(2px);
      transition: transform .3s;

      @include breakpoints(md, max) {
        width: rem(21px);
        height: rem(13px);
      }
    }
  }

  &__submenu-user {
    width: 100%;
    padding: 0 rem(16px);
    font-weight: 500;
    font-size: rem(18px);
    line-height: rem(22px);
    margin-top: rem(8px);
    opacity: 0;
    visibility: hidden;

    li {
      margin-bottom: 0;

      &:not(:last-child) {
        border-bottom: 1px solid $color-border;
      }

      a {
        display: block;
        padding: rem(16px) 0;

        &:hover,
        &.active {
          color: $color-main-primary
        }
      }
    }

    @include breakpoints(md, min) {
      position: absolute;
      top: calc(100% + 20px);
      left: 0;
      width: rem(160px);
      background: $color-main-white;
      border: 1px solid $color-border;
      @include border-radius(5px);
      padding: 0;
      z-index: 1;
      font-weight: 400;
      font-size: rem(14px);
      line-height: rem(20px);
      transition: top .3s, opacity .3s;

      li {
        a {
          padding: rem(16px);
        }
      }

      &_active {
        top: 100%;
      }
    }

    &_active {
      opacity: 1;
      visibility: visible;
    }

    @include breakpoints(md, max) {
      height: 0;
      transition: height .3s;

      &_active {
        height: auto;
      }
    }
  }

  .burger {
    display: none;
    --time-animation: .2s;

    position: relative;
    justify-content: space-between;
    align-items: center;
    width: rem(35px);
    height: rem(24px);
    cursor: pointer;

    @include breakpoints(md, max) {
      display: flex;
    }

    &__line {
      position: absolute;
      width: 100%;
      height: 1px;
      background-color: $color-text-primary;
      transform-origin: center;
      transition: transform var(--time-animation) ease-in-out,
        top var(--time-animation) ease-in-out var(--time-animation),
        bottom var(--time-animation) ease-in-out var(--time-animation);

      &:first-child {
        top: 0;
      }

      &:last-child {
        bottom: 0;
      }

      &_center {
        top: 50%;
        transition: opacity;
        transition-delay: var(--time-animation);
      }
    }

    &_active {
      .burger {
        &__line {
          transition-delay: var(--time-animation), 0s, 0s;

          &:first-child {
            top: calc(50% - 1px/2);
            transform: rotate(45deg);
          }

          &:last-child {
            bottom: calc(50% - 1px/2);
            transform: rotate(-45deg);
          }

          &_center {
            opacity: 0;
          }
        }
      }
    }
  }

  &__cart {
    color: $color-main-primary;
    margin-left: rem(32px);
    position: relative;

    @include breakpoints(md, max) {
      margin: 0 rem(32px);
    }
  }

  &__count {
    display: flex;
    align-items: center;
    justify-content: center;
    color: $color-main-white;
    width: rem(16px);
    height: rem(16px);
    border-radius: 50%;
    background: $color-main-primary;
    font-size: rem(12px);
    line-height: rem(16px);
    position: absolute;
    top: rem(-4px);
    right: rem(-4px);
  }
}
</style>

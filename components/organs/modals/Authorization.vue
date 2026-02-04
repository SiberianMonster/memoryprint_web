<script lang="ts" setup>
import { AuthActionType, AuthMessageType } from "~/static/enums/authorization"
import { onBeforeModalClose } from 'jenesius-vue-modal'
import RModal from '~/components/organs/Modal.vue'
import RSignUp from '~/components/organs/account/SignUp.vue'
import RSignIn from '~/components/organs/account/SignIn.vue'
import RPasswordRestore from "~/components/organs/account/PasswordRestore.vue"

interface Props {
  canBeClosed?: boolean
  actionType?: AuthActionType
}

const props = withDefaults(defineProps<Props>(), {
  canBeClosed: true,
  actionType: AuthActionType.Signup,
})

const emit = defineEmits<{
  (e: 'authenticated'): void
}>()

const refCanBeClosed = ref(props.canBeClosed)
const activeActionType = ref(props.actionType)
const restorationEmail = ref('')
const messageType = ref<AuthMessageType | null>(null)

const isSignup = computed<boolean>(() => {
  return activeActionType.value === AuthActionType.Signup
})
const isSignin = computed<boolean>(() => {
  return activeActionType.value === AuthActionType.Signin
})
const isPasswordRestore = computed<boolean>(() => {
  return activeActionType.value === AuthActionType.PasswordRestore
})

const restored = (email: string): void => {
  messageType.value = AuthMessageType.RestoreInfo
  activeActionType.value = AuthActionType.Signin
  restorationEmail.value = email
}

const changeAction = (type: AuthActionType): void => {
  if (activeActionType.value !== type) {
    messageType.value = null
    restorationEmail.value = ''
    activeActionType.value = type
  }
}

const authenticated = () => {
  refCanBeClosed.value = true
  nextTick(() => {
    emit('authenticated')
  })
}

onBeforeModalClose(() => {
  return refCanBeClosed.value
})

const updateErrorMessage = (val: boolean): void => {
  if (val) {
    messageType.value = AuthMessageType.Error
  } else {
    messageType.value = null
  }
}

</script>

<template>
  <RModal
    :can-be-closed="canBeClosed"
  >
    <template
      #error
      v-if="messageType"
    >
      <div class="text-center">
        <template v-if="messageType === AuthMessageType.Error">
          Произошла техническая ошибка. Пожалуйста, обратитесь в <a
            href="#"
            class="link-error"
          >Службу поддержки</a>
        </template>
        <template v-else-if="messageType === AuthMessageType.RestoreInfo">
          На указанную почту отправлен временный пароль. Пожалуйста, используйте его для входа
        </template>
      </div>
    </template>
    <template #header>
      <template v-if="isPasswordRestore">
        <div class="head3 mb-24">
          Забыли пароль?
        </div>
      </template>
      <template v-else>
        <div class="modal-tabs">
          <button
            class="modal-tabs__tab"
            :class="{'active' : isSignup}"
            @click="changeAction(AuthActionType.Signup)"
          >
            Регистрация
          </button>
          <button
            class="modal-tabs__tab"
            :class="{'active' : isSignin}"
            @click="changeAction(AuthActionType.Signin)"
          >
            Вход
          </button>
        </div>
      </template>
    </template>
    <template #body>
      <RSignUp
        v-if="isSignup"
        @error="updateErrorMessage"
        @signup="authenticated"
      />
      <RSignIn
        v-else-if="isSignin"
        :restoration-email="restorationEmail"
        @request-password-restore="changeAction(AuthActionType.PasswordRestore)"
        @error="updateErrorMessage"
        @signin="authenticated"
      />
      <RPasswordRestore
        v-else-if="isPasswordRestore"
        @restored="restored"
        @error="updateErrorMessage"
        @go-back="changeAction(AuthActionType.Signin)"
      />
    </template>
  </RModal>
</template>

<style lang="scss" scoped>
.link-error {
  color: $color-main-white;
  text-decoration: underline;

  &:hover {
    text-decoration: none;
  }
}

.modal-tabs {
  display: flex;
  align-items: center;
  margin-bottom: rem(32px);

  &__tab {
    font-weight: 500;
    font-size: rem(18px);
    line-height: rem(22px);
    color: $color-text-primary;

    &:hover, &.active {
      color: $color-main-primary;
    }

    &:first-child {
      margin-right: rem(16px);
      position: relative;

      &::after {
        content: '';
        position: absolute;
        top: 0;
        right: rem(-16px);
        height: rem(22px);
        width: rem(1px);
        background: $color-border;
        pointer-events: none;
      }
    }

    &:last-child {
      margin-left: rem(16px);
    }
  }
}
</style>

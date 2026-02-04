<script lang="ts" setup>
import ABaseButton from '~/components/atoms/buttons/BaseButton.vue'
import AIconShare from '~/components/atoms/icons/Share.vue'
import AIconCopy from '~/components/atoms/icons/Copy.vue'
import AIconCart from '~/components/atoms/icons/Cart.vue'
import AIconTrash from '~/components/atoms/icons/Trash.vue'
import RModalShareProject from '~/components/organs/modals/ShareProject.vue'
import RModalDeleteProject from '~/components/organs/modals/DeleteProject.vue'
import ABaseImage from '~/components/atoms/BaseImage.vue'
import { ButtonStyle } from '~/static/enums/components/button'
import { closeModal, openModal } from 'jenesius-vue-modal'
import { ProjectStatus } from '~/static/enums/project'
import { Page } from '~/static/types/project'
import { PageType } from '~/static/enums/book'

interface Props {
  id: number
  status: ProjectStatus
  pages: Page[]
  nameProject?: string
}

const props = withDefaults(defineProps<Props>(), {
  nameProject: '',
})
const emit = defineEmits<{
    (e: 'delete-project', id: number): void
    (e: 'copy-project', id: number): void
    (e: 'publicate-project', id: number): void
}>()

const openShareModal = async () => {
  await openModal(RModalShareProject, { id: props.id })
}

const openDeleteProjectModal = async () => {
  const modal = await openModal(RModalDeleteProject)
  modal.on('click-apply', () => {
    emit('delete-project', props.id)
  })
  modal.on('click-denied', () => {
    closeModal()
  })
}
const handleCopy = () => {
  emit('copy-project', props.id)
}
const handlePublicate = () => {
  emit('publicate-project', props.id)
}
const isEdit = computed(() => {
  if (props.status === ProjectStatus.Edited) {
    return true
  }
  return false
})
const imageSrc = computed(() => {
  const page = props.pages.find((el) => {
    return el.type === PageType.Front
  })
  if (page !== undefined && page.creating_image_link !== null) {
    return page.creating_image_link
  }
  return ''
})

const linkComponent = computed(() => {
  return isEdit.value ? resolveComponent('NuxtLink') : 'div'
})
</script>

<template>
  <div class="project-item">
    <button
      type="button"
      class="project-item__trash"
      @click="openDeleteProjectModal"
    >
      <AIconTrash />
    </button>
    <component
      :is="linkComponent"
      class="project-item__img"
      :to="'/editor/' + id"
    >
      <ABaseImage
        :src="imageSrc"
        :alt="nameProject"
      />
    </component>
    <div class="project-item__details">
      <div class="project-item__name">
        <component
          :is="linkComponent"
          :to="'/editor/' + id"
          class="head3"
        >
          {{ nameProject }}
        </component>
      </div>
      <div class="project-item__action">
        <a
          href="#"
          class="project-item__link"
          @click.prevent="openShareModal"
        >
          <AIconShare />
          Поделиться
        </a>
        <a
          href="#"
          class="project-item__link"
          @click.prevent="handleCopy"
        >
          <AIconCopy />
          Сделать копию
        </a>
      </div>
    </div>
    <ABaseButton  
      v-if="isEdit"
      :button-style="ButtonStyle.OutlinePrimary"
      @click="handlePublicate"
      class="w-100"
    >
      <AIconCart class="icon-cart" /> Заказать
    </ABaseButton>
    <ABaseButton
      v-if="!isEdit"
      :button-style="ButtonStyle.Primary"
      class="w-100"
      :disabled="true"
    >
      Опубликовано
    </ABaseButton>
  </div>
</template>

<style lang="scss" scoped>
.project-item {
  width: 100%;
  position: relative;

  @include breakpoints(lg, min) {
    &:hover .project-item__trash {
      opacity: 1;
      visibility: visible;
    }
  }
}

.project-item__trash {
  position: absolute;
  top: rem(16px);
  left: rem(16px);
  transition: all .3s ease-in-out;

  @include breakpoints(lg, min) {
    opacity: 0;
    visibility: hidden;
  }
}

.project-item__img {
  display: block;
  width: 100%;
  height: 240px;

  @include breakpoints(md, min) {
    height: 300px;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: contain;
    object-position: center;
  }
}

.project-item__details {
  padding: rem(16px) rem(8px) rem(32px);
  
  @include breakpoints(md, min) {
    padding: rem(16px) rem(24px) rem(32px);
  }
}

.project-item__name {
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: center;
  overflow: hidden;
  margin-bottom: rem(24px);
}

.project-item__action {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: rem(12px);
}

.project-item__link {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: rem(12px);
}

.icon-cart {
  margin-right: rem(12px);
  width: rem(24px);
  height: rem(24px);
}
</style>

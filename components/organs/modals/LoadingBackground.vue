<script lang="ts" setup>
import { ModalSize } from '~/static/enums/components/modal'
import RModal from '~/components/organs/Modal.vue'
import MBackgroundItem from '~/components/molecules/BackgroundItem.vue'
import { BackgroundType } from '~/static/enums/backgrounds'
import { closeModal } from "jenesius-vue-modal"

interface Props {
  files: FileList
}

const props = defineProps<Props>()
const emit = defineEmits<{
  (e: 'create', link: string, type: BackgroundType): void
}>()

const localLinks = ref<string[]>([])
for (let i = 0; i < props.files.length; i++) {
  const file = props.files.item(i)
  if (file !== null) {
    const reader = new FileReader()
    reader.addEventListener('load', () => {
      if (typeof reader.result === 'string') {
        localLinks.value.push(reader.result)
      }
    })
    reader.readAsDataURL(file)
  }
}

const removeLink = (index: number) => {
  localLinks.value.splice(index, 1)
}
const createDecoration = (index: number, type: BackgroundType) => {
  emit('create', localLinks.value[index], type)
  removeLink(index)
}

watch(
  () => {
    return localLinks.value.length
  },
  (val) => {
    if (val === 0) {
      closeModal()
    }
  }
)

</script>

<template>
  <RModal :modal-size="ModalSize.Large">
    <template #header>
      <div class="head3 mb-24">
        Выберите категорию фонов
      </div>
    </template>
    <template #body>
      <div class="backgrounds-list scrollbar-lg">
        <MBackgroundItem
          v-for="(link, index) in localLinks"
          :key="link"
          :link="link"
          @delete="removeLink(index)"
          @save="(cat) => { createDecoration(index, cat) }"
        />
      </div>
    </template>
  </RModal>
</template>

<style lang="scss" scoped>
.backgrounds-list {
  display: flex;
  flex-direction: column;
  gap: rem(8px);
  overflow-y: auto;
  max-height: calc(100vh - rem(324px));
}
</style>

<script lang="ts" setup>

import ABaseImage from '~/components/atoms/BaseImage.vue'

interface Props {
  smallImageLink: string
  originalPhotoLink: string
  alt?: string
}

withDefaults(defineProps<Props>(), {
  withOverlay: true,
  alt: '',
})
const emit = defineEmits<{
  (e: 'dragstart', link: string): void
  (e: 'dragend'): void
  (e: 'mouseout'): void
  (e: 'mouseover', image: HTMLImageElement, link: string): void
  (e: 'image-click', link: string): void
}>()
const handleMouseOver = (image: HTMLImageElement, link: string)=>{
  emit('mouseover', image, link)
}
</script>
<template>
  <div class="hovered">
    <div class="overlay" />
    <ABaseImage
      :src="smallImageLink ?? originalPhotoLink"
      :emit-src="originalPhotoLink"
      :alt="alt ?? originalPhotoLink"
      @mousedown="$emit('mouseout')"
      @dragstart="[$emit('dragstart', $event), $emit('mouseout')]"
      @dragend="$emit('dragend')"
      @mouseout="$emit('mouseout')"
      @mouseover="handleMouseOver"
      @click="$emit('image-click', $event)"
    />
  </div>
</template>

<style lang="scss" scoped>
.hovered {
  .overlay {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(255, 255, 255, .5);
    opacity: 0;
    visibility: hidden;
    transition: background-color .3s ease;
    pointer-events: none;
  }

  @media (any-hover: hover) {
    &:hover {
      .overlay {
        opacity: 1;
        visibility: visible;
      }
    }
  }

  img {
    width: 100%;
    aspect-ratio: 111 / 123;
    object-fit: cover;
  }
}

</style>


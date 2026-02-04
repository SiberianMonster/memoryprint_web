<script setup lang="ts">
import OHeader from '~/components/organisms/EditorHeader.vue'
import RPopup from '~/components/organs/PopUp.vue'
</script>

<template>
  <div class="wrapper">
    <OHeader />
    <main>
      <slot />
      <RPopup />
    </main>
  </div>
</template>

<style lang="scss" scoped>
.wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  overflow: hidden;

  main {
    background-color: $color-main-white;
  }
}
</style>

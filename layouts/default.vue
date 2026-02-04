<script setup lang="ts">
import OHeader from '~/components/organisms/BaseHeader.vue'
import OFooter from '~/components/organisms/TheFooter.vue'
import RPopup from '~/components/organs/PopUp.vue'
</script>

<template>
  <div class="wrapper">
    <OHeader />
    <main>
      <RPopup />
      <slot />
    </main>
    <OFooter />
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

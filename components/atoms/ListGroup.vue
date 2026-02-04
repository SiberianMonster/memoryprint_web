<script setup lang="ts">

</script>

<template>
  <div class="list-group">
    <slot />
  </div>
</template>

<style scoped lang="scss">
.list-group {
  display: flex;
  flex-direction: column;
  gap: rem(16px);
  padding: rem(16px);
  background-color: $color-main-white;
  border: 1px solid $color-border;
  @include border-radius(5px);
}
</style>

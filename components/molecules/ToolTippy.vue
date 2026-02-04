<script setup lang="ts">
import { Tippy, setDefaultProps } from 'vue-tippy'
import 'tippy.js/dist/tippy.css'

setDefaultProps({
  appendTo: () => {
    return document.body
  },
  trigger: 'mouseenter',
  placement: 'bottom-start',
  interactive: true,
  arrow: false,
  maxWidth: 150,
})

</script>

<template>
  <Tippy
    tag="div"
    class="tippi"
  >
    <template #default>
      <slot name="default" />
    </template>
    <template #content>
      <slot name="content" />
    </template>
  </Tippy>
</template>

<style scoped lang="scss">

.tippi {
  cursor: pointer;
}

:global(.tippy-box) {
  border: 1px solid $color-border;
  background-color: $color-main-white;
  color: $color-text-primary;
  border-radius: 10px;
}

:global(.tippy-box .tippy-content) {
  padding: 16px;
}
</style>

<script setup lang="ts">

interface Props {
  name: string
  selected: boolean
}

withDefaults(defineProps<Props>(), {
  name: '',
  selected: false,
})

</script>

<template>
  <a
    href="#"
    class="tab"
    :class="{ 'tab_active': selected }"
  >
    <slot name="default" />
    {{ name }}
  </a>
</template> 

<style scoped lang="scss">
.tab {
  @extend .p-md;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: rem(8px);
  height: rem(103px);
  margin: rem(-1px) rem(-1px) 0 0;
  border-right: 1px solid transparent;
  border-top: 1px solid transparent;
  border-bottom: 1px solid transparent;

  &_active {
    background: $color-main-white;
    color: $color-main-primary;
    border-right: 1px solid $color-main-white;
    border-top: 1px solid $color-border;
    border-bottom: 1px solid $color-border;
  }
}
</style>

<script lang="ts" setup>
import OMyProjects from '~/components/organisms/MyProjects.vue'

definePageMeta({
  middleware: [ 'auth', 'not-admin' ],
})

</script>

<template>
  <OMyProjects />
</template>

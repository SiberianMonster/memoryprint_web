<script lang="ts" setup>
import { closeModal } from 'jenesius-vue-modal'
import MBreadcrumbs from '~/components/molecules/Breadcrumbs.vue'
import ProjectItem from '~/components/molecules/ProjectItem.vue'
import { useProjectsStore } from '~/store/projects'

const breadcrumbs = computed(() => {
  const items = []
  items.push(
    { link: null, text: 'Мои проекты' },
  )
  return items
})
const store = useProjectsStore()
const { projects, isLoading, page, countAll } = storeToRefs(store)
const deleteProject = (id: number)=>{
  store.delete(id)
  closeModal()
}
const copyProject = (id: number)=>{
  store.copy(id)
}
const publicateProject = (id: number) => {
  store.addToCart(id).then(() => {
    useRouter().push('/cart')
  })
}
onServerPrefetch(async () => {
  await store.loadData()
})
onMounted(async () => {
  await store.loadData()
  window.addEventListener('scroll', checkScroll)
  window.addEventListener('resize', checkScroll)
})
onBeforeUnmount( () => {
  window.removeEventListener('scroll', checkScroll)
  window.removeEventListener('resize', checkScroll)
})

onUpdated( async () => {
  await checkScroll()
})

const checkScroll = async () => {
  const element = document.querySelector('html')
  if (element !== null) {
    const { scrollTop, scrollHeight, clientHeight } = element
    if (scrollTop + clientHeight >= scrollHeight - 50 && !isLoading.value && page.value + 1 <= countAll.value ) {
      await store.loadNextPage()
    }
  } 
}
</script>

<template>
  <div class="container">
    <div class="breadcrumbs-container">
      <MBreadcrumbs :items="breadcrumbs" />
    </div>
    <h1 class="head2 text-center color-main-black mb-32 mb-md-48 mb-lg-64">
      Мои проекты
    </h1>
    <div class="project-list">
      <ProjectItem
        v-for="project in projects"
        :key="project.project_id"
        :status="project.status"
        :name-project="project.name"
        :pages="project.pages"
        :id="project.project_id"
        @delete-project="deleteProject"
        @copy-project="copyProject"
        @publicate-project="publicateProject"
      />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.breadcrumbs-container {
  margin: rem(8px) 0 rem(40px);

  @include breakpoints(md, max) {
    margin: rem(32px) 0 rem(40px);
  }
}

.project-list {
  margin-bottom: rem(72px);
  
  @include breakpoints(md, min) {
    display: flex;
    flex-wrap: wrap;
    margin: 0 rem(-10px);
    margin-bottom: rem(104px);
  }

  @include breakpoints(lg, min) {
    margin-bottom: rem(124px);
  }

  & > div {
    @include breakpoints(md, min) {
      flex-basis: 50%;
      width: 50%;
      padding: 0 rem(10px);
    }

    @include breakpoints(lg, min) {
      flex-basis: 33.333333%;
      width: 33.333333%;
    }

    &:not(:last-child) {
      margin-bottom: rem(32px);

      @include breakpoints(md, min) {
        margin-bottom: rem(44px);
      }
    }
  }
}
</style>

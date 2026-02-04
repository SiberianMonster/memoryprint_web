import { defineStore } from 'pinia'
import { useApi } from "~/utils/FetchApi"
import { Project } from '~/static/types/project'
import { ProjectStatus } from '~/static/enums/project'

interface ProjectsState {
  projects: Project[]
  page: number
  countAll: number
  isLoading: boolean
}
interface ProjectResponse {
  projects: Project[]
  count_all: number
}
enum AddCartError {
  AlreadyAdd = 426,
}
const ENTRIES_PER_PAGE = 9

export const useProjectsStore = defineStore('projects', {
  state: (): ProjectsState => {
    return {
      projects: [],
      page: 0,
      countAll: 0,
      isLoading: false,
    }
  },
  actions: {
    async loadData() {
      this.page = 0
      this.projects = []
      await this.loadUserProjects()
    },
    async loadNextPage() {
      if (this.isLoading || this.projects.length >= this.countAll) {
        return
      }
      this.page++
      await this.loadUserProjects()
    },

    async loadUserProjects() {
      if (this.isLoading) {
        return
      }

      this.isLoading = true
      const { response, error } = await useApi<ProjectResponse>(
        `load-projects`,
        {
          offset: this.page * ENTRIES_PER_PAGE,
          limit: ENTRIES_PER_PAGE,
        },
        HttpMethod.GET,
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
      } else if (response) {
        this.projects.push(...response.projects)
        this.countAll = response.count_all
      }
      this.isLoading = false
    },
    async delete(id: number): Promise<boolean> {
      const { response, error } = await useApi<boolean>('delete-project/' + id, {}, HttpMethod.POST)
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)

      } else if (response) {
        this.projects = this.projects.filter((el) => {
          el.project_id !== id
        })
        await this.loadUserProjects()
      }
      return Promise.reject()
    },
    async copy(id: number): Promise<void> {
      const { response, error } = await useApi<boolean>('duplicate-project/' + id, {}, HttpMethod.POST)
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)

      } else if (response) {
        await this.loadData()
        return Promise.resolve()
      }
      return Promise.reject()
    },
    async addToCart(id: number): Promise<void> {
      const { response, error } = await useApi<boolean>(
        'publish-project',
        {},
        HttpMethod.POST,
        { project_id: id },
      )
      if (error) {
        // eslint-disable-next-line no-console
        console.log(error.error_code, error.error_msg)
        if (error.error_code === AddCartError.AlreadyAdd) {
          return Promise.resolve()
        }
        return Promise.reject()
      } else if (response) {
        this.projects = this.projects.map((el) => {
          if (el.project_id === id) {
            el.status = ProjectStatus.Published
          }
          return el
        })
        return Promise.resolve()
      }
      return Promise.reject()
    },
  },
})

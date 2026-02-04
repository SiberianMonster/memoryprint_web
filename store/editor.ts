import { defineStore } from 'pinia'
import { ObjectType } from '~/static/enums/editor'
import { EditorObject } from '~/utils/editor/object.class'

interface EditorState {
  activeObjects: EditorObject[]
  bufferedObjects: EditorObject[]
  dropLink: string | undefined
  dropType: ObjectType
  dropId: number | undefined
  zoom: number
}

export const useEditorStore = defineStore('editor', {
  state: (): EditorState => {
    return {
      activeObjects: [],
      bufferedObjects: [],
      dropLink: undefined,
      dropType: ObjectType.Photo,
      dropId: undefined,
      zoom: 1,
    }
  },
  actions: {
    selectObject(object: EditorObject) {
      const index = this.activeObjects.findIndex((activeObject) => {
        return activeObject.id === object.id
      })
      if (index < 0) {
        this.activeObjects.push(object)
      }
    },
    unselectObject(object: EditorObject) {
      const index = this.activeObjects.findIndex((activeObject) => {
        return activeObject.id === object.id
      })
      if (index >= 0) {
        this.activeObjects.splice(index, 1)
      }
    },
    clearSelection() {
      this.activeObjects = []
    },
    clearBuffer() {
      this.bufferedObjects = []
    },
  },
})

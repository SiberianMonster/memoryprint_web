import mitt from 'mitt'
import { PopupState, PopupAction } from '~/static/enums/components/popup'

type ApplicationEvents = {
  'popup:show': {
    state: PopupState
    message: string
    title?: string
    action?: PopupAction
  }
  'editor:publish': null
  'editor:compress-image': {
    images: FileList
    removeBackbround: boolean
    callback: (imageUrl: string, compressedImageUrl: string) => void
    finally: () => void
  }
}

export default defineNuxtPlugin(() => {
  const emitter = mitt<ApplicationEvents>()

  return {
    provide: {
      event: emitter.emit,
      listen: emitter.on,
      off: emitter.off,
    },
  }
})

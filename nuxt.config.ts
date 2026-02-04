import fontsConfig from './fonts.config'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  ssr: true,
  runtimeConfig: {
    public: {
      baseApiUrl: process.env.BASE_API_URL,
      appUrl: process.env.APP_URL,
      cdekServiceUrl: process.env.CDEK_SERVICE_URL,
      ymApiKey: process.env.YM_API_KEY,
    },
  },

  app: {
    head: {
      script: [
        { src: 'https://cdn.jsdelivr.net/npm/@cdek-it/widget@3' },
      ],
    },
  },

  modules: [
    [ '@nuxtjs/google-fonts', fontsConfig ],
    '@pinia/nuxt',
  ],

  components: true,

  postcss: {
    plugins: {
      autoprefixer: {},
    },
  },

  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@import "~/assets/scss/tools.scss";',
        },
      },
    },
  },

  css: [
    '~/assets/css/normalize.css',
    '~/assets/scss/base.scss',
  ],

  plugins: [
    { src: '~/plugins/api.ts' },
    { src: '~/plugins/emitter.ts' },
  ],
})

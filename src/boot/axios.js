import { defineBoot } from '#q-app'
import { api } from '@/api/http'

export default defineBoot(({ app }) => {
  app.config.globalProperties.$api = api
})

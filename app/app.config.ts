import { site } from '#shared/site'

export default defineAppConfig({
  site,
  ui: {
    colors: { primary: 'electric', error: 'danger', warning: 'gold', neutral: 'steel' },
    button: { slots: { base: 'font-semibold rounded-lg min-h-11 justify-center' } },
  },
})

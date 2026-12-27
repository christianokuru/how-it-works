import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  { ignores: ['prototype/**'] },
  // Every sim's folder already says what it is, so its files are simply called Sim.vue and Demo.vue.
  { files: ['app/sims/*/{Sim,Demo}.vue'], rules: { 'vue/multi-word-component-names': 'off' } },
)

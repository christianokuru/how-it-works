import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt(
  { ignores: ['prototype/**'] },
  // Every sim's folder already says what it is, so its main file is simply called Sim.vue.
  { files: ['app/sims/*/Sim.vue'], rules: { 'vue/multi-word-component-names': 'off' } },
)

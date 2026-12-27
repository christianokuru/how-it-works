export default defineAppConfig({
  site: {
    // Working name. Change it here and it changes everywhere.
    name: 'How it works',
    promise: 'You were taught the theory. Now go inside and see it happen.',
    description: 'Learn how deep learning really works by going inside a real neural network, step by step. Free during early access, and made for beginners.',
  },
  ui: {
    colors: { primary: 'electric', error: 'danger', warning: 'gold', neutral: 'steel' },
    button: { slots: { base: 'font-semibold rounded-lg min-h-11 justify-center' } },
  },
})

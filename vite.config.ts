import { defineConfig } from 'vite'

export default defineConfig({
  slidev: {
    components: {
      // Only .vue files are components. The .ts files next to them hold layout
      // numbers and would otherwise be registered under clashing names.
      extensions: ['vue'],
    },
  },
})

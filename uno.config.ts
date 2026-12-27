import { defineConfig } from 'unocss'

export default defineConfig({
  // Slidev turns on attribute mode, which reads SVG attributes such as
  // `font-size="50"` as utility classes (50 → 12.5rem). Class names still work.
  blocklist: [/^\[[\w:-]+~?=/],
})

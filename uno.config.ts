import { defineConfig } from 'unocss'

export default defineConfig({
  // Slidev turns on attribute mode, which reads SVG attributes such as
  // `font-size="50"` as utility classes (50 → 12.5rem). Class names still work.
  // Slidev's own interface (presenter mode, dialogs) needs attribute mode, so
  // attributes without a value and the few names it uses with one are kept.
  blocklist: [/^\[(?!(?:dark:)?(?:b|bg|border|flex|hover|p|shadow)~=)[\w:-]+~=/],
})

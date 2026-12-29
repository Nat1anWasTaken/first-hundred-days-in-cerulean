# First hundred days in Cerulean

Nathan's semester report as a [Slidev](https://sli.dev) deck: September to December 2026, from implementing GPT-2 to the "Seen Through Geometry" experiments.

```sh
pnpm install
pnpm dev           # preview, presenter view at /presenter
pnpm build         # build to dist/
pnpm export        # PDF, one page per slide
pnpm export --with-clicks   # PDF, one page per click
```

## Where things are

| Path | Content |
|---|---|
| `slides.md` | Deck settings and the order of the sections |
| `pages/*.md` | One file per section: slides, step ranges and presenter notes |
| `components/scenes/<section>/` | The animated scenes and the parts only that section uses |
| `components/scenes/shared/` | Pictures, charts and positions used by more than one section |
| `components/geometry/` | Drawing vocabulary: model, embedding table, 「書、雨、書」, arrows, point clouds, probability band, filmstrip |
| `components/charts/` | `ScoreChart`, `TranslationChart` (its English-score version), standard placement and scales |
| `components/stage/` | Slide canvas, fades, small print |
| `composables/` | `useScene` (steps), `useTween` (moving values), `useSlideChange` (between slides), `motion.ts` (durations) |
| `data/` | Results, experiment setup, prompts, label lists and the open questions of the ending |
| `setup/shortcuts.ts` | Keys: `v` opens the Q&A backup, and the last slide ignores "next" |
| `styles/stage.css` | Colours by meaning, type sizes |
| `theme/` | The Google-inspired theme (layouts, fonts) |

## How the animation works

A **scene** is one continuous picture with a list of named steps:

```ts
const STEPS = ['original', 'expectation', 'shuffled'] as const
const scene = useScene(STEPS, props)
```

A slide shows a range of them, and each click moves one step:

```md
<MyScene from="original" to="shuffled" />
```

Inside a scene, everything is described by the step it belongs to:

```ts
scene.since('shuffled')                                  // reached yet?
scene.keyframes({ original: 'a', shuffled: 'b' })        // value per step, held until the next one
scene.tween({ original: 0, shuffled: 1 })                // the same, moving smoothly
scene.beats('shuffled', [400, 900])                      // timed parts inside one step
```

One scene can span several slides. A slide entered from its neighbour starts in the state just outside its own range and animates into it, so a slide change looks like a click, forwards and backwards. A step commented as *prelude* is never rested on; it repeats the last picture of the scene before and lets the new scene move on from there. A *postlude* is the same at the other end: the next scene's first picture, where stepping back starts from.

### Between slides

`composables/useSlideChange.ts` picks the transition from the two slides, and plays it backwards when stepping back:

- **Door:** a slide with `inside: read` in its frontmatter opens out of the element with `data-door="read"` on the slide before it, and closes back into it on the slide after it. On the question map every card is a door; after closing, the highlight moves on to the next question.
- **Morph:** elements with the same `data-morph` on two neighbouring slides travel from one place to the other. Use it only for the same thing, such as the same measured value, and give it the same look on both.
- **Fade:** everything else, and every jump.

`transition: cut` in the frontmatter turns this off between a slide and the next one, for slides that share a scene.

### Common edits

- **Change a number:** `data/geometry.ts` (November), `data/labs.ts` (October, with the day of every score), `data/attention.ts` (September). `about()` adds 「約」. Model sizes, token amounts and sample counts: `data/experiments.ts`.
- **Change what a click does:** move the step name in the scene's `keyframes`, or change `from` / `to` in `pages/`.
- **Split or join slides:** give the same scene two ranges on two slides, or one longer range on one slide. Then check that the notes have one `[click]` per click.
- **Change the pace:** `composables/motion.ts` holds the default durations (`fade`, `base`, `move`, `slow`), in CSS available as `--motion-fade` and `--motion-move`. Slide changes are in `SLIDE_CHANGE` in the same file. Timings that belong to one moment, such as `beats` and delays, are in the scene; the pace of the prompt cursor is in `components/scenes/shared/promptScan.ts`.
- **Change the time line of the agenda:** `data/journey.ts`, one entry per event. Entries with `lab: true` stay lit at the end.
- **Change the map of the three labs and the midterm:** captions in `components/scenes/labs/LabStrip.vue`. It and the filmstrip share `components/stage/PictureStrip.vue`, which takes any number of cells and is empty with `:done="0"`.
- **Change the question below a filmstrip picture:** `FILM_QUESTIONS` in `components/geometry/filmstrip.ts`.
- **Change a colour:** `styles/stage.css`. Chinese is blue, English green, Spanish yellow, German red, Russian grey, Fake-French purple, everywhere.

### Good to know

- UnoCSS attribute mode is off (`uno.config.ts`), because it reads SVG attributes such as `font-size="50"` as utility classes. Class names work as usual.
- Never set `clicks:` in a slide's frontmatter; scenes register their own.
- Positions marked 示意 are drawings, not measurements.
- The talk stops on slide 88, Q&A: `lastOfTalk: true` in its frontmatter makes `setup/shortcuts.ts` ignore "next" there. The `v` key opens the Q&A backup behind it.
- Presenter notes are part of the web build. Use `pnpm build --without-notes` to publish without them.

## CI

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) builds the site and exports the PDF on every push to `main` and every pull request, and deploys `main` to GitHub Pages. Node comes from `.node-version` and pnpm from `packageManager` in `package.json`. [`renovate.json`](renovate.json) keeps dependencies current.

## Theme

Google's four colours and Google Sans on a fixed 980px 16:9 canvas; tokens are in [`theme/styles/theme.css`](theme/styles/theme.css). Google Sans has no CJK glyphs, so Chinese text uses Noto Sans TC and Noto Serif TC from [Fontsource](https://fontsource.org), split into slices the browser loads on demand. The deck uses the layouts `cover` and `stage` (an empty canvas for scenes); the others (`section`, `figure`, `fact`, `quote`, …) are still available.

## License

[MIT](LICENSE). See [`theme/assets/fonts/SOURCE.md`](theme/assets/fonts/SOURCE.md) for the font licences.

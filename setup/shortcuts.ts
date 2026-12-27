import type { NavOperations, ShortcutOptions } from '@slidev/types'
import { useNav } from '@slidev/client'
import { defineShortcutsSetup } from '@slidev/types'

/** `routeAlias` of the Q&A backup slide */
const BACKUP_SLIDE = 'vectors'

/**
 * The talk ends on the star field, and one press too many must not leave it.
 * A slide with `lastOfTalk: true` ignores "next" after its last click; the
 * backup slide behind it opens with the `v` key. "Previous" returns.
 */
export default defineShortcutsSetup((_: NavOperations, shortcuts: ShortcutOptions[]) => {
  const { go, currentFrontmatter, clicks, clicksTotal } = useNav()
  const isAtEnd = () => currentFrontmatter.value.lastOfTalk && clicks.value >= clicksTotal.value

  return [
    ...shortcuts.map((shortcut) => {
      if (!shortcut.name?.startsWith('next_'))
        return shortcut
      return { ...shortcut, fn: () => isAtEnd() ? undefined : shortcut.fn?.() }
    }),
    { name: 'open_backup', key: 'v', fn: () => go(BACKUP_SLIDE) },
  ]
})

/** The slide canvas in SVG units (`canvasWidth: 980`, 16:9) */
export const STAGE = { width: 980, height: 551 } as const

/** Outer margin, equal to the theme's slide padding */
export const MARGIN = 64

export const CENTER = { x: STAGE.width / 2, y: STAGE.height / 2 } as const

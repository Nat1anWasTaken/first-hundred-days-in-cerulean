import { FILM_PICTURES } from '../../geometry/filmstrip'

/** Angles and lengths of 「書」 and book, the same as in the filmstrip picture */
const { bookAngle, shuAngle, bookLength, shuLength } = FILM_PICTURES.arrows

/** 「書」 and book during the lookup */
export const ARROWS = { x: 240, y: 400, scale: 1.35, bookAngle, shuAngle, labelScale: 1.3 }
export const LENGTH = { book: bookLength, shu: shuLength, unit: 100 }

/** 「書」 and book during training with fixed lengths */
export const TRAINING_ARROWS = { x: 490, y: 336, scale: 1.3, shuAngle, labelScale: 1.2 }

/** Directions book takes, one after the other */
export const BOOK_ANGLE = { start: bookAngle, turned: 8, firstUpdate: 0, secondUpdate: -20 }

/** Share of the training line covered after the two updates */
export const TRAINING_PROGRESS = { firstUpdate: 0.06, secondUpdate: 0.12 }

/** Lengths while the training with fixed lengths is explained */
export const TRAINING_LENGTH = { unit: 110, shu: 70, book: 125, trained: 210, pushedOff: 165 }

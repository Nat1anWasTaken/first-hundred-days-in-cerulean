/**
 * The questions of "Seen Through Geometry" and how they grow out of each other,
 * drawn by `components/map/QuestionMap.vue`. In the order they are told.
 *
 * Labels are questions, never results; the pictures are in `components/map/MapIcon.vue`.
 * The results are in `answer`, which only the summary slide shows.
 */
export interface MapNode {
  id: string
  label: string
  /** Questions this one grows out of */
  from: string[]
  /** Place on the map; rows may be fractions */
  column: number
  row: number
  /** Takes the place of the picture on the summary slide; `note` is a small second line, only where the short answer alone would mislead */
  answer: { short: string, note?: string }
}

export const QUESTION_MAP: MapNode[] = [
  { id: 'root', label: '只有 Embedding 學過中文，模型還用得上嗎？', from: [], column: 0, row: 1.5, answer: { short: '用得上' } },
  { id: 'read', label: '讀得到中文的資訊嗎？', from: ['root'], column: 1, row: 0, answer: { short: '讀得到' } },
  { id: 'write', label: '選得對中文字嗎？', from: ['root'], column: 1, row: 1.5, answer: { short: '還不太準' } },
  { id: 'align', label: '靠的是跨語言對齊嗎？', from: ['read', 'write'], column: 2, row: 0.75, answer: { short: '是', note: '但光有對齊還不夠' } },
  { id: 'break', label: '破壞對齊，幫助還在嗎？', from: ['align'], column: 3, row: 0, answer: { short: '幾乎消失' } },
  { id: 'keep', label: '保住對齊，模型會用嗎？', from: ['align'], column: 3, row: 1.5, answer: { short: '幾乎沒在用' } },
  { id: 'length', label: '是向量長度的影響嗎？', from: ['keep'], column: 4, row: 0.75, answer: { short: '是原因之一' } },
  { id: 'direction', label: '是方向偏移的影響嗎？', from: ['keep'], column: 4, row: 2.25, answer: { short: '也是原因之一' } },
  { id: 'source', label: '能借現成的 Embedding 嗎？', from: ['root'], column: 1, row: 3, answer: { short: '可以' } },
  { id: 'center', label: '整群平移，補得回來嗎？', from: ['source'], column: 2, row: 3, answer: { short: '選字補得回來', note: '但略傷跨語言' } },
]

/**
 * The order in which the summary answers them, one per click: a question comes
 * after the ones that settle it, so the first question of all is answered last.
 */
export const ANSWER_ORDER = ['read', 'write', 'break', 'keep', 'length', 'direction', 'align', 'source', 'center', 'root']

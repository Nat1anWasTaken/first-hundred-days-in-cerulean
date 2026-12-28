/**
 * The questions of "Seen Through Geometry" and how they grow out of each other,
 * drawn by `components/map/QuestionMap.vue`. In the order they are told.
 *
 * Labels are questions, never results; the pictures are in `components/map/MapIcon.vue`.
 */
export interface MapNode {
  id: string
  label: string
  /** Questions this one grows out of */
  from: string[]
  /** Place on the map; rows may be fractions */
  column: number
  row: number
}

export const QUESTION_MAP: MapNode[] = [
  { id: 'root', label: '只有 Embedding 學過中文，模型還用得上嗎？', from: [], column: 0, row: 1.5 },
  { id: 'read', label: '讀得到中文的資訊嗎？', from: ['root'], column: 1, row: 0 },
  { id: 'write', label: '選得對中文字嗎？', from: ['root'], column: 1, row: 1 },
  { id: 'align', label: '靠的是跨語言對齊嗎？', from: ['read', 'write'], column: 2, row: 0.5 },
  { id: 'break', label: '破壞對齊，幫助還在嗎？', from: ['align'], column: 3, row: 0 },
  { id: 'keep', label: '保住對齊，模型會用嗎？', from: ['align'], column: 3, row: 1 },
  { id: 'length', label: '是向量長度的影響嗎？', from: ['keep'], column: 4, row: 0.5 },
  { id: 'direction', label: '是方向偏移的影響嗎？', from: ['keep'], column: 4, row: 1.5 },
  { id: 'experience', label: '一定要讀過多種語言嗎？', from: ['root'], column: 1, row: 2 },
  { id: 'source', label: '能借現成的 Embedding 嗎？', from: ['root'], column: 1, row: 3 },
  { id: 'center', label: '整群平移，補得回來嗎？', from: ['source'], column: 2, row: 3 },
]

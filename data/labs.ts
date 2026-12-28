import { day } from './days'

/** October: how the scores of two labs moved from day to day, and the midterm project */

/** A score on the study group's leaderboard. Dates are those of the announcements or submissions. */
export interface StoryScore {
  at: number
  /** Kept as text so that every digit is projected as written */
  value: string
  /** Who made it, as named on the leaderboard; only set when it was not us */
  by?: string
  /** Side of the point its number stands on */
  side?: 'left' | 'right'
}

export interface StoryMoment {
  date: string
  text: string
  scores: StoryScore[]
}

export interface LabStoryData {
  model: string
  limit: string
  /** First and last day on the axis, and the days written below it */
  days: [number, number]
  ticks: { at: number, label: string }[]
  /** Perplexity at the bottom and at the top */
  scale: [number, number]
  reference: { name: string, value: string }
  /** Two clicks each, text and then scores; the first one opens the lab */
  moments: StoryMoment[]
}

const ticks = (month: number, dates: number[]) => dates.map(date => ({ at: day(month, date), label: `${month}/${date}` }))

export const GPT2_STORY: LabStoryData = {
  model: 'GPT-2 Small',
  limit: '2 × H200 · 每次 30 分鐘',
  days: [day(9, 30), day(10, 4)],
  ticks: [...ticks(9, [30]), ...ticks(10, [1, 2, 3])],
  scale: [26, 32.6],
  reference: { name: 'OpenAI GPT-2 Small', value: '31.75' },
  moments: [
    { date: '9/30', text: '凌晨題目上線，當晚寫出第一版訓練程式', scores: [] },
    { date: '10/1', text: '一天開了 43 個實驗版本', scores: [{ at: day(10, 1, 15), value: '29.12' }] },
    { date: '10/2', text: 'Muon 加上 FlashAttention-2', scores: [{ at: day(10, 2, 14), value: '28.04', side: 'left' }, { at: day(10, 2, 18), value: '27.04' }] },
  ],
}

export const LLAMA_STORY: LabStoryData = {
  model: 'Llama 3.2 1B',
  limit: '上限 6B tokens',
  days: [day(10, 7), day(10, 22, 12)],
  ticks: ticks(10, [7, 10, 14, 17, 20]),
  scale: [8.8, 18.2],
  // Meta's model card: "Up to 9T tokens"
  reference: { name: 'Meta Llama 3.2 1B（大約 9T tokens）', value: '9.78' },
  moments: [
    { date: '10/7', text: '第一版訓練程式，隔天送評直接失敗', scores: [] },
    { date: '10/10', text: '第一次領先', scores: [{ at: day(10, 10, 16), value: '17.08' }] },
    { date: '10/14–15', text: '被 Yoru 超過，隔天追回來', scores: [{ at: day(10, 14, 12), value: '16.48', by: 'Yoru' }, { at: day(10, 15, 14), value: '14.32', side: 'left' }] },
    { date: '10/17', text: '海鷗讀滿 6B tokens，我們掉到第三', scores: [{ at: day(10, 17), value: '12.74', by: '海鷗', side: 'left' }] },
    { date: '10/20', text: '截止日，第二名', scores: [{ at: day(10, 19, 19), value: '11.52', by: 'Yoru & 海鷗', side: 'left' }, { at: day(10, 20, 23), value: '12.44' }] },
  ],
}

export const MIDTERM = {
  title: 'modded-nanogpt · Track 3',
  rules: '固定架構、資料集、batch size　｜　達到同一個驗證門檻，步數越少越好',
  techniques: [
    { name: 'Tail-EMA、RowFloor、Cautious Weight Decay', pr: 'PR #328' },
    { name: 'Muon · Bi-Maxwell 雙時間尺度動量', pr: 'PR #339', emphasis: true },
    { name: 'Spectral annealing、Head eigen-Adam、Anchor gradient', pr: 'PR #384' },
    { name: 'SOAP-Shampoo', pr: 'PR #388' },
    { name: '整合 #384 與 #388，Head 和 Scalar 的 Adam 學習率 ×1.5', pr: 'PR #395' },
  ],
  reproduced: { pr: 'PR #395', metric: '達標步數（越少越好）', steps: '2,450 步', runs: '6 次重訓全部達標' },
}

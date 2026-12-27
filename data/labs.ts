/** October: what each lab tried, how it scored, and the midterm project */

export interface TechniqueColumn {
  name: string
  techniques: string[]
}

export interface Highlight {
  technique: string
  note: string
}

export interface ScoreRow {
  name: string
  /** Kept as text so that every digit is projected as written */
  value: string
  ours?: boolean
}

interface LabInfo {
  label: string
  model: string
  columns: TechniqueColumn[]
  /** The two techniques the talk stops at */
  highlights: Highlight[]
  benchmark: string
  scores: ScoreRow[]
  footnote?: string
}

export const LAB_4: LabInfo = {
  label: 'Lab 4',
  model: 'GPT-2 Small',
  columns: [
    { name: '參數更新', techniques: ['AdamW', 'Muon', 'QKV 分開更新', 'Polar Express'] },
    { name: '執行效率', techniques: ['torch.compile', 'FlashAttention-2', '詞表大小補齊', 'Cut Cross-Entropy'] },
    { name: '訓練設定', techniques: ['Batch Size', 'LR Warmup', 'WSD / Cosine', '後段權重平均'] },
  ],
  highlights: [
    { technique: 'Muon', note: '讓模型從每一批資料學得更好' },
    { technique: 'FlashAttention-2', note: '讓模型在半小時內多讀幾批' },
  ],
  benchmark: 'C4 Test · Perplexity（PPL，越低越好）',
  scores: [
    { name: 'OpenAI GPT-2 Small', value: '31.75' },
    { name: '我們的送評版本', value: '27.04', ours: true },
  ],
  footnote: '兩個模型的訓練資料不同',
}

export const LAB_5: LabInfo = {
  label: 'Lab 5',
  model: 'Llama 3.2 1B',
  columns: [
    { name: '參數更新', techniques: ['Muon', 'SOAP', 'NorMuon', 'Cautious Weight Decay'] },
    { name: '資料與上下文', techniques: ['Document Packing', 'Document Masking', 'Position ID Reset', '長文件截斷'] },
    { name: '訓練設定與目標', techniques: ['EMA', 'Distillation', 'Z-loss', '零初始化'] },
  ],
  highlights: [
    { technique: 'Document Masking', note: '決定每篇文章能看到哪些前文' },
    { technique: 'Distillation', note: '讓相同的文字提供更多學習訊號' },
  ],
  benchmark: 'Lab 5 · Perplexity（PPL，越低越好）',
  scores: [
    { name: 'Meta Llama 3.2 1B', value: '9.78' },
    { name: '我們的送評版本', value: '12.44', ours: true },
  ],
}

/** What was limited in each lab. 「每次」 is only shown beside the other lab. */
export const LAB_4_LIMIT = { hardware: '2 × H200 · ', each: '每次 ', time: '30 分鐘' }
export const LAB_5_LIMIT = '上限 6B tokens'
/** Meta's model card: "Up to 9T tokens" */
export const LLAMA_TOKENS = '大約 9T tokens'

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

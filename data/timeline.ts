/** The ten stops of the semester, in order. Line breaks are set by hand. */
export interface TimelineNode {
  id: string
  label: string
  title: string[]
  /** Techniques or work, in lighter type below the title */
  work: string[]
}

export const TIMELINE = [
  { id: 'start', label: '9/22', title: ['加入 Cerulean'], work: [] },
  { id: 'lab1', label: 'Lab 1', title: ['GPT-2', 'From Scratch'], work: ['PyTorch、', 'Transformer'] },
  { id: 'lab2', label: 'Lab 2', title: ['MMLU', 'Evaluation'], work: ['Evaluation Harness'] },
  { id: 'lab3', label: 'Lab 3', title: ['What Does', 'GPT-2 Look At?'], work: ['Attention Analysis'] },
  { id: 'lab4', label: 'Lab 4', title: ['Training', 'GPT-2'], work: ['Muon、', 'FlashAttention-2'] },
  { id: 'lab5', label: 'Lab 5', title: ['Training', 'Llama 3.2'], work: ['Document Masking、', 'Distillation'] },
  { id: 'midterm', label: '期中', title: ['modded-nanogpt'], work: ['Bi-Maxwell、', 'SOAP-Shampoo'] },
  { id: 'lab6', label: 'Lab 6', title: ['Scaling Laws'], work: ['μP、Hyperparameter', 'Transfer'] },
  { id: 'lab7', label: 'Lab 7', title: ['Data Curation'], work: ['Data Selection、', 'Data Mixing'] },
  { id: 'lab8', label: 'Lab 8', title: ['Model', 'Architecture'], work: ['Mixture of Experts、', 'Routing'] },
] as const satisfies readonly TimelineNode[]

export type TimelineId = typeof TIMELINE[number]['id']

/**
 * What happened when, for the agenda. From the study group's Notion, its Slack
 * and the commits of the labs. The entries stand at equal distances. Titles sit
 * at three heights on each side of the line; those next to it have room for
 * about twelve Latin letters or six Chinese characters.
 */
export interface JourneyEvent {
  date: string
  title: string
  /** One of the three labs the talk goes into */
  lab?: boolean
}

export const JOURNEY: { label: string, events: JourneyEvent[] }[] = [
  {
    label: '九月',
    events: [
      { date: '9/22', title: '第一次讀書會' },
      { date: '9/23', title: '寫出 GPT-2 的推論' },
      { date: '9/26', title: '用 MMLU 評測' },
      { date: '9/28', title: 'What Does GPT-2 Look At?', lab: true },
      { date: '9/30', title: 'GPT-2 Small', lab: true },
    ],
  },
  {
    label: '十月',
    events: [
      { date: '10/1', title: '贏過 OpenAI' },
      { date: '10/6', title: '交出第一份研究報告' },
      { date: '10/7', title: 'Llama 3.2 1B', lab: true },
      { date: '10/8', title: '讀 Muon 的論文' },
      { date: '10/20', title: '期中 modded-nanogpt' },
    ],
  },
  {
    label: '十一月',
    events: [
      { date: '11/1', title: '重現紀錄' },
      { date: '11/3', title: 'Scaling Laws' },
      { date: '11/8', title: '自己寫訓練框架' },
      { date: '11/17', title: 'Data Curation' },
    ],
  },
  {
    label: '十二月',
    events: [
      { date: '12/1', title: 'Mixture of Experts' },
      { date: '12/8', title: '報告 MoE routing' },
      { date: '12/22', title: '獨立研究' },
    ],
  },
]

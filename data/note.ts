/** The original 11/20 entries of the lab note, wording and typos unchanged */
export interface NoteEntry {
  date: string
  text: string
  sub?: string[]
}

/** Written above the idea on the same day: results and the plan */
export const DATA_CURATION_ENTRIES: NoteEntry[] = [
  {
    date: '11/20',
    text: 'The first Dolma run turns out suprisingly well, archieved 1.04 BPB with 30B training tokens, I assume fewer tokens can already reach 1.25 BPB, so I’m taking 6 checkpoints during the training, measure their BPB, find some promising ones that might reach 1.25 BPB, then continue training from those points for the decay stage',
  },
  {
    date: '11/20',
    text: 'Found out that our checkpoint from about 4.4B of the training tokens (even without decay) already reaches <1.25 BPB, submitting that to the leaderboard first, then try the same endpoint with decay',
  },
  {
    date: '11/20',
    text: 'Plan',
    sub: ['The authors of PreSelect very kindly open sourced their trained classifier, we’re gonna try it first'],
  },
]

export const SHOWER_IDEA: NoteEntry = {
  date: '11/20',
  text: 'While taking a shower, an idea popped out, it’s not really that related to data curation but I find it interesting',
  sub: [
    'In multilingual language models, we typically include the foreign languages’ token in the embedding right at the start of training',
    'But since a properly trained embedding should present related meaning between tokens, even when the tokens are not the primary language the embedding is trained in, what if we use a pre-existing embedding, with a tied-embedding model architecture, then ban a language in the training data, then put those tokens back when inferencing? Can the model do this kind of transfer?',
  ],
}

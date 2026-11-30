import type { TrainingTask } from '../types/training'

/**
 * 内置训练任务模板 —— 演示「初始化布局 + 训练倾向 + 自动化执行策略」三要素。
 * 首次进入策略训练页时，若无任务则以此模板建库。
 */

export const TRAINING_PRESETS: Omit<TrainingTask, 'id' | 'createdAt'>[] = [
  {
    name: '意大利开局练习',
    initialFen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3',
    tendency: {
      category: 'opening',
      focus: '意大利开局',
      description: '从意大利开局（1.e4 e5 2.Nf3 Nc6 3.Bc4）出发，练习开局原则：快速出子、抢占中心。',
    },
    execution: { side: 'human-white', difficulty: 'easy', moveMode: 'engine', feedbackTiming: 'immediate' },
  },
  {
    name: '马的双叉战术',
    initialFen: '4k3/8/q7/3N4/8/8/8/4K3 w - - 0 1',
    tendency: {
      category: 'tactics',
      focus: '马的双叉',
      description: '白方先行，用马同时攻击王和后，赢得子力优势。',
    },
    execution: { side: 'human-white', difficulty: 'medium', moveMode: 'engine', feedbackTiming: 'immediate' },
  },
  {
    name: '王兵残局入门',
    initialFen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1',
    tendency: {
      category: 'endgame',
      focus: '王兵残局',
      description: '王+兵对孤王，练习兵的推进与王的对位（关键格）技术。',
    },
    execution: { side: 'human-white', difficulty: 'hard', moveMode: 'engine', feedbackTiming: 'end' },
  },
]

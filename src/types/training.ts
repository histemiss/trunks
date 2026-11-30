import type { Difficulty } from '../lib/stockfish'

/** 训练倾向分类 */
export type TendencyCategory = 'opening' | 'tactics' | 'endgame' | 'positional' | 'custom'

/** 训练倾向：本次训练想练什么 */
export interface TrainingTendency {
  category: TendencyCategory
  focus: string // 具体训练点，如「意大利开局」「马的双叉」「车兵残局」
  description?: string
}

/** 自动化执行策略：训练如何自动进行 */
export interface ExecutionStrategy {
  /** 训练者执子方（AI 执另一方；ai-vs-ai 观战属后续阶段） */
  side: 'human-white' | 'human-black'
  /** AI 难度 */
  difficulty: Difficulty
  /** AI 走子方式：engine=引擎最佳 / book=开局库 / random=随机（book/random 预留） */
  moveMode: 'engine' | 'book' | 'random'
  /** 反馈时机：immediate=每步即时 / end=终局统一 */
  feedbackTiming: 'immediate' | 'end'
}

/** 训练任务（核心三要素：初始化布局 + 训练倾向 + 自动化执行策略） */
export interface TrainingTask {
  id?: number
  name: string
  /** 初始化布局（FEN） */
  initialFen: string
  /** 训练倾向 */
  tendency: TrainingTendency
  /** 自动化执行策略 */
  execution: ExecutionStrategy
  createdAt: number
}

export const TENDENCY_LABEL: Record<TendencyCategory, string> = {
  opening: '开局',
  tactics: '战术',
  endgame: '残局',
  positional: '局面',
  custom: '自定义',
}

export const SIDE_LABEL: Record<ExecutionStrategy['side'], string> = {
  'human-white': '我执白',
  'human-black': '我执黑',
}

export const MOVEMODE_LABEL: Record<ExecutionStrategy['moveMode'], string> = {
  engine: '引擎最佳',
  book: '开局库',
  random: '随机',
}

export const FEEDBACK_LABEL: Record<ExecutionStrategy['feedbackTiming'], string> = {
  immediate: '即时反馈',
  end: '终局反馈',
}

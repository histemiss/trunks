import { useCallback, useEffect, useState } from 'react'
import { stockfish, type Difficulty } from '../lib/stockfish'

export type EngineStatus = 'idle' | 'loading' | 'ready' | 'thinking'

/** 管理 Stockfish 引擎生命周期与思考状态 */
export function useStockfish() {
  const [status, setStatus] = useState<EngineStatus>('idle')
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')

  useEffect(() => {
    setStatus('loading')
    stockfish
      .init()
      .then(() => setStatus((s) => (s === 'thinking' ? s : 'ready')))
      .catch(() => setStatus('idle'))
    return () => {
      /* 引擎单例，应用卸载时由顶层清理 */
    }
  }, [])

  const getBestMove = useCallback(
    async (fen: string): Promise<string> => {
      setStatus('thinking')
      try {
        const move = await stockfish.getBestMove(fen, difficulty)
        setStatus('ready')
        return move
      } catch {
        setStatus('ready')
        return ''
      }
    },
    [difficulty],
  )

  return { status, difficulty, setDifficulty, getBestMove }
}

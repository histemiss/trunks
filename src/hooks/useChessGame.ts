import { useCallback, useMemo, useState } from 'react'
import { Chess, Move, Square } from 'chess.js'

const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'

/** 游戏状态快照 —— 供 UI 纯展示，避免直接操作可变对象 */
export interface GameSnapshot {
  fen: string
  turn: 'w' | 'b'
  inCheck: boolean
  isCheckmate: boolean
  isStalemate: boolean
  isDraw: boolean
  isGameOver: boolean
  history: Move[]
  pgn: string
  startMoveNumber: number
}

/**
 * 棋盘与规则核心 Hook。
 * 支持自定义初始布局（训练任务）；不可变更新通过「从初始局面重放着法历史」克隆，
 * 因为 `new Chess(fen)` 会丢失着法历史。
 */
export function useChessGame(initialFen?: string) {
  const startFen = useMemo(() => {
    if (!initialFen) return START_FEN
    try {
      new Chess(initialFen)
      return initialFen
    } catch {
      return START_FEN
    }
  }, [initialFen])

  const [game, setGame] = useState<Chess>(() => new Chess(startFen))

  /** 初始 FEN 的 fullmove number（用于着法记录编号，处理黑方先行的训练局面） */
  const startMoveNumber = useMemo(() => {
    const parts = startFen.split(' ')
    const n = parts.length >= 6 ? parseInt(parts[5], 10) : NaN
    return Number.isFinite(n) && n >= 1 ? n : 1
  }, [startFen])

  const cloneGame = useCallback(
    (g: Chess): Chess => {
      const clone = new Chess(startFen)
      for (const san of g.history()) clone.move(san)
      return clone
    },
    [startFen],
  )

  const snapshot: GameSnapshot = useMemo(
    () => ({
      fen: game.fen(),
      turn: game.turn(),
      inCheck: game.inCheck(),
      isCheckmate: game.isCheckmate(),
      isStalemate: game.isStalemate(),
      isDraw: game.isDraw(),
      isGameOver: game.isGameOver(),
      history: game.history({ verbose: true }),
      pgn: game.pgn(),
      startMoveNumber,
    }),
    [game, startMoveNumber],
  )

  /** 走子：合法返回 Move，非法返回 null。默认升变为后。 */
  const makeMove = useCallback(
    (from: Square, to: Square, promotion = 'q'): Move | null => {
      const next = cloneGame(game)
      let result: Move | null = null
      try {
        result = next.move({ from, to, promotion })
      } catch {
        return null
      }
      if (!result) return null
      setGame(next)
      return result
    },
    [game, cloneGame],
  )

  /** 某个格子上所有合法着法的目标格（用于高亮） */
  const legalMoves = useCallback(
    (square: Square): Square[] => {
      return game.moves({ square, verbose: true }).map((m) => m.to as Square)
    },
    [game],
  )

  /** 重置回初始布局 */
  const reset = useCallback(() => setGame(new Chess(startFen)), [startFen])

  /** 悔棋：默认回退 1 步，可指定回退 n 步 */
  const undo = useCallback(
    (n = 1) => {
      const next = cloneGame(game)
      for (let i = 0; i < n; i++) {
        if (next.history().length === 0) break
        next.undo()
      }
      setGame(next)
    },
    [game, cloneGame],
  )

  return { snapshot, makeMove, legalMoves, reset, undo }
}

import { useEffect, useState } from 'react'
import type { Square } from 'chess.js'
import GameBoard from '../components/GameBoard'
import GameStatus from '../components/GameStatus'
import MoveHistory from '../components/MoveHistory'
import ControlBar from '../components/ControlBar'
import CheckmateOverlay from '../components/CheckmateOverlay'
import { useChessGame } from '../hooks/useChessGame'
import { useStockfish } from '../hooks/useStockfish'
import { parseUci, DIFFICULTIES, type Difficulty } from '../lib/stockfish'
import type { GameMode } from '../components/ModeSelector'

const MODE_LABEL: Record<GameMode, string> = {
  pvp: '双人对战',
  'ai-black': '人机·你执白',
  'ai-white': '人机·你执黑',
}

interface BoardPageProps {
  mode: GameMode
  difficulty: Difficulty
  initialFen?: string
  onExit: () => void
}

export default function BoardPage({ mode, difficulty, initialFen, onExit }: BoardPageProps) {
  const { snapshot, makeMove, legalMoves, reset, undo } = useChessGame(initialFen)
  const { status, getBestMove } = useStockfish()
  const [orientation, setOrientation] = useState<'white' | 'black'>('white')

  const aiColor: 'w' | 'b' | null = mode === 'ai-black' ? 'b' : mode === 'ai-white' ? 'w' : null
  const aiThinking = status === 'thinking'
  const humanToMove = !aiColor || snapshot.turn !== aiColor

  const handleMove = (from: Square, to: Square, promotion?: string): boolean =>
    makeMove(from, to, promotion) !== null

  // AI 回合：轮到 AI 且未终局时，计算并落子
  useEffect(() => {
    if (!aiColor || snapshot.isGameOver || snapshot.turn !== aiColor) return
    let cancelled = false
    const timer = setTimeout(async () => {
      const uci = await getBestMove(snapshot.fen)
      if (cancelled || !uci || uci === '(none)') return
      const { from, to, promotion } = parseUci(uci)
      makeMove(from as Square, to as Square, promotion)
    }, 250)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [snapshot.fen, snapshot.turn, snapshot.isGameOver, aiColor, getBestMove, makeMove])

  // 悔棋：人机模式回退 2 步（回到人走子前），双人回退 1 步
  const handleUndo = () => undo(mode === 'pvp' ? 1 : 2)

  return (
    <div className="app">
      <header className="app-header">
        <button className="exit-btn" onClick={onExit} aria-label="返回首页">
          ← 首页
        </button>
        <h1>Family Chess Tutor</h1>
        <span className="version">
          {MODE_LABEL[mode]} · {DIFFICULTIES[difficulty].label}
        </span>
      </header>

      <main className="app-main">
        <div className="board-wrap">
          <GameBoard
            snapshot={snapshot}
            onMove={handleMove}
            legalMoves={legalMoves}
            orientation={orientation}
            disabled={!humanToMove || aiThinking}
          />
        </div>

        <GameStatus snapshot={snapshot} aiThinking={aiThinking} />

        <ControlBar
          onNewGame={reset}
          onUndo={handleUndo}
          onFlip={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}
          canUndo={snapshot.history.length > 0}
        />

        <MoveHistory history={snapshot.history} startMoveNumber={snapshot.startMoveNumber} />
      </main>

      <footer className="app-footer">
        双人同屏 · 人机对战（Stockfish 本地引擎，WASM）· 拖拽或点选走子
      </footer>

      {snapshot.isCheckmate && (
        <CheckmateOverlay
          winner={snapshot.turn === 'w' ? '黑方' : '白方'}
          onRematch={reset}
          onHome={onExit}
        />
      )}
    </div>
  )
}
